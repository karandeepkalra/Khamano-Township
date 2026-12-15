import dotenv from 'dotenv';

dotenv.config();

export const sheetsConfig = {
  port: Number(process.env.BACKEND_PORT || process.env.PORT || 3001),
  spreadsheetId: process.env.GOOGLE_SPREADSHEET_ID || '',
  serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '',
  privateKey: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
  keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS || '',
  inventorySheetName: process.env.PLOT_INVENTORY_SHEET_NAME || 'Plot Inventory',
  logsSheetName: process.env.INTERACTION_LOGS_SHEET_NAME || 'Interaction Logs',
  cacheTtlMs: Number(process.env.INVENTORY_CACHE_TTL_MS || 15000),
  adminApiKey: process.env.ADMIN_API_KEY || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

export function isSheetsConfigured() {
  const hasAuth =
    Boolean(sheetsConfig.keyFile) ||
    (Boolean(sheetsConfig.serviceAccountEmail) && Boolean(sheetsConfig.privateKey));
  return Boolean(sheetsConfig.spreadsheetId && hasAuth);
}
