import {
  getVisitorId,
  getSessionId,
  getDeviceType,
  createEventId,
} from '../utils/visitorUtils';

const WEBHOOK_URL = import.meta.env.VITE_SHEETS_WEBHOOK_URL || '';

/**
 * Sends a plot click event to the Google Sheets Apps Script webhook
 * with retry handling and unique eventId deduplication.
 */
export async function logPlotClick(plot, retries = 2) {
  if (!plot || !plot.id || !plot.block || !plot.plotNumber) {
    throw new Error('Invalid plot data.');
  }

  const payload = {
    eventId: createEventId(),
    timestamp: new Date().toISOString(),
    visitorId: getVisitorId(),
    sessionId: getSessionId(),
    block: plot.block,
    plotNumber: plot.plotNumber,
    plotId: plot.id,
    eventType: 'PLOT_CLICKED',
    pageUrl: window.location.href,
    deviceType: getDeviceType(),
  };

  if (!WEBHOOK_URL) {
    console.warn('[sheetsService] VITE_SHEETS_WEBHOOK_URL is not configured.', payload);
    return { status: 'unconfigured', payload };
  }

  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      return { status: 'logged', payload };
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }

  console.error('[sheetsService] Failed to log plot click:', lastError);
  throw lastError || new Error('Failed to log plot click');
}
