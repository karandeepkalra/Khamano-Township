import { generatePlotId } from './generatePlotId.js';
import { normalizePlotStatus } from './getPlotStatusColor.js';

/**
 * Normalizes a raw plot record (from Google Sheets or local inventory)
 * into a consistent frontend shape.
 * @param {Object} raw
 * @returns {Object|null}
 */
export function normalizePlotData(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const block = String(raw.block ?? raw.Block ?? '').trim();
  const plotNumber = String(raw.plotNumber ?? raw['Plot Number'] ?? '').trim();
  const rawId = String(raw.plotId ?? raw.id ?? raw['Plot ID'] ?? '').trim().toUpperCase();

  let plotId = rawId;
  if (!plotId && block && plotNumber) {
    plotId = generatePlotId(block, plotNumber);
  }
  if (!plotId) return null;

  const status = normalizePlotStatus(raw.status ?? raw.Status) || 'Unavailable';

  return {
    plotId,
    id: plotId,
    block,
    plotNumber,
    status,
    needsVerification: Boolean(raw.needsVerification),
  };
}

/**
 * Indexes an array of plot records by Plot ID for O(1) lookup.
 * @param {Array<Object>} records
 * @returns {Record<string, Object>}
 */
export function indexPlotsById(records = []) {
  const map = {};
  for (const item of records) {
    const normalized = normalizePlotData(item);
    if (normalized && !map[normalized.plotId]) {
      map[normalized.plotId] = normalized;
    }
  }
  return map;
}
