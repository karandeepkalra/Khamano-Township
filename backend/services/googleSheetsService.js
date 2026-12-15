import fs from 'node:fs';
import { google } from 'googleapis';
import { sheetsConfig, isSheetsConfigured } from '../config/sheetsConfig.js';
import { isValidPlotId } from '../../src/utils/generatePlotId.js';
import {
  VALID_PLOT_STATUSES,
  normalizePlotStatus,
} from '../../src/utils/getPlotStatusColor.js';

const INVENTORY_HEADERS = ['Block', 'Plot Number', 'Plot ID', 'Status'];
const LOG_HEADERS = [
  'Timestamp',
  'Visitor ID',
  'Session ID',
  'Block',
  'Plot Number',
  'Plot ID',
  'Event Type',
];

let cachedInventory = null;
let cacheTimestamp = 0;

function getSheetsClient() {
  if (!isSheetsConfigured()) {
    const err = new Error(
      'Google Sheets backend is not configured. Set GOOGLE_SPREADSHEET_ID and service account credentials in .env.'
    );
    err.code = 'SHEETS_NOT_CONFIGURED';
    throw err;
  }

  const hasKeyFile = Boolean(sheetsConfig.keyFile && fs.existsSync(sheetsConfig.keyFile));
  const auth = hasKeyFile
    ? new google.auth.GoogleAuth({
        keyFile: sheetsConfig.keyFile,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      })
    : new google.auth.JWT({
        email: sheetsConfig.serviceAccountEmail,
        key: sheetsConfig.privateKey,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

  return google.sheets({ version: 'v4', auth });
}

function sheetRange(sheetName, range) {
  const escaped = `'${sheetName.replace(/'/g, "''")}'`;
  return range ? `${escaped}!${range}` : escaped;
}

export async function ensureSheetExists(sheets, sheetName, headers) {
  const meta = await sheets.spreadsheets.get({
    spreadsheetId: sheetsConfig.spreadsheetId,
    fields: 'sheets.properties.title',
  });

  const exists = (meta.data.sheets || []).some(
    (s) => s.properties?.title === sheetName
  );

  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: sheetsConfig.spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: sheetName } } }],
      },
    });
  }

  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetsConfig.spreadsheetId,
    range: sheetRange(sheetName, 'A1:Z1'),
  });

  const firstRow = headerRes.data.values?.[0] || [];
  if (firstRow.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetsConfig.spreadsheetId,
      range: sheetRange(sheetName, 'A1'),
      valueInputOption: 'RAW',
      requestBody: { values: [headers] },
    });
  }
}

export function invalidateInventoryCache() {
  cachedInventory = null;
  cacheTimestamp = 0;
}

/**
 * Fetches all plot records from the "Plot Inventory" worksheet.
 * Uses short-lived in-memory caching to avoid unnecessary Google Sheets API calls.
 */
export async function getInventory({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedInventory &&
    now - cacheTimestamp < sheetsConfig.cacheTtlMs
  ) {
    return {
      plots: cachedInventory,
      updatedAt: new Date(cacheTimestamp).toISOString(),
      cached: true,
    };
  }

  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetsConfig.spreadsheetId,
    range: sheetRange(sheetsConfig.inventorySheetName, 'A2:D'),
  });

  const rows = res.data.values || [];
  const seenIds = new Set();
  const plots = [];

  rows.forEach((row, index) => {
    const block = String(row[0] || '').trim();
    const plotNumber = String(row[1] || '').trim();
    const plotId = String(row[2] || '').trim().toUpperCase();
    const rawStatus = String(row[3] || '').trim();
    const status = normalizePlotStatus(rawStatus) || rawStatus || 'Available';

    if (!plotId || !isValidPlotId(plotId) || seenIds.has(plotId)) {
      return;
    }

    seenIds.add(plotId);
    plots.push({
      rowNumber: index + 2,
      block,
      plotNumber,
      plotId,
      status,
    });
  });

  cachedInventory = plots;
  cacheTimestamp = now;

  return {
    plots,
    updatedAt: new Date(now).toISOString(),
    cached: false,
  };
}

export async function getPlotById(plotId, { forceRefresh = false } = {}) {
  const cleanId = String(plotId || '').trim().toUpperCase();
  if (!isValidPlotId(cleanId)) {
    const err = new Error(`Invalid Plot ID format: "${plotId}"`);
    err.statusCode = 400;
    throw err;
  }

  const { plots, updatedAt, cached } = await getInventory({ forceRefresh });
  const plot = plots.find((item) => item.plotId === cleanId) || null;
  return { plot, updatedAt, cached };
}

/**
 * One-time safe seed: appends missing plots with status "Available"
 * without overwriting or duplicating any existing Plot IDs.
 */
export async function seedInventory(plotsToSeed = []) {
  const sheets = getSheetsClient();
  await ensureSheetExists(
    sheets,
    sheetsConfig.inventorySheetName,
    INVENTORY_HEADERS
  );

  const { plots: existing } = await getInventory({ forceRefresh: true });
  const existingIds = new Set(existing.map((p) => p.plotId));

  const seenInBatch = new Set();
  const rowsToAppend = [];

  for (const plot of plotsToSeed) {
    const plotId = String(plot.plotId || plot.id || '').trim().toUpperCase();
    if (!isValidPlotId(plotId)) {
      throw new Error(`Invalid Plot ID in seed data: "${plotId}"`);
    }
    if (seenInBatch.has(plotId)) {
      throw new Error(`Duplicate Plot ID in seed data: "${plotId}"`);
    }
    seenInBatch.add(plotId);

    if (!existingIds.has(plotId)) {
      rowsToAppend.push([
        String(plot.block || '').trim(),
        String(plot.plotNumber || '').trim(),
        plotId,
        'Available',
      ]);
    }
  }

  if (rowsToAppend.length > 0) {
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetsConfig.spreadsheetId,
      range: sheetRange(sheetsConfig.inventorySheetName, 'A:D'),
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: rowsToAppend },
    });
    invalidateInventoryCache();
  }

  return {
    totalInSitePlan: plotsToSeed.length,
    existingCount: existing.length,
    insertedCount: rowsToAppend.length,
    skippedCount: plotsToSeed.length - rowsToAppend.length,
  };
}

/**
 * Admin-only status update for a single plot in "Plot Inventory".
 */
export async function updatePlotStatus(plotId, newStatus) {
  const cleanId = String(plotId || '').trim().toUpperCase();
  if (!isValidPlotId(cleanId)) {
    const err = new Error(`Invalid Plot ID format: "${plotId}"`);
    err.statusCode = 400;
    throw err;
  }

  const normalizedStatus = normalizePlotStatus(newStatus);
  if (!normalizedStatus || !VALID_PLOT_STATUSES.includes(normalizedStatus)) {
    const err = new Error(
      `Invalid status "${newStatus}". Allowed: ${VALID_PLOT_STATUSES.join(', ')}`
    );
    err.statusCode = 400;
    throw err;
  }

  const sheets = getSheetsClient();
  const { plots } = await getInventory({ forceRefresh: true });
  const target = plots.find((p) => p.plotId === cleanId);

  if (!target) {
    const err = new Error(`Plot "${cleanId}" not found in Plot Inventory.`);
    err.statusCode = 404;
    throw err;
  }

  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetsConfig.spreadsheetId,
    range: sheetRange(sheetsConfig.inventorySheetName, `D${target.rowNumber}`),
    valueInputOption: 'RAW',
    requestBody: { values: [[normalizedStatus]] },
  });

  invalidateInventoryCache();
  return { ...target, status: normalizedStatus };
}

/**
 * Appends a visitor click event to the separate "Interaction Logs" worksheet.
 * Never modifies Plot Inventory.
 */
export async function appendInteractionLog(entry) {
  const plotId = String(entry.plotId || '').trim().toUpperCase();
  if (!isValidPlotId(plotId)) {
    const err = new Error(`Invalid Plot ID format: "${entry.plotId}"`);
    err.statusCode = 400;
    throw err;
  }

  const sheets = getSheetsClient();
  await ensureSheetExists(
    sheets,
    sheetsConfig.logsSheetName,
    LOG_HEADERS
  );

  const row = [
    entry.timestamp || new Date().toISOString(),
    String(entry.visitorId || '').trim(),
    String(entry.sessionId || '').trim(),
    String(entry.block || '').trim(),
    String(entry.plotNumber || '').trim(),
    plotId,
    String(entry.eventType || 'PLOT_CLICKED').trim(),
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetsConfig.spreadsheetId,
    range: sheetRange(sheetsConfig.logsSheetName, 'A:G'),
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });

  return { ok: true, plotId };
}
