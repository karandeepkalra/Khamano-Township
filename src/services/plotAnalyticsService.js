import { getVisitorId, getSessionId } from '../utils/visitorUtils';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

/**
 * Records a visitor plot click to the separate "Interaction Logs" worksheet
 * via the backend API. Never modifies plot availability.
 * @param {Object} plot
 * @param {string} [eventType]
 */
export async function logPlotInteraction(plot, eventType = 'PLOT_CLICKED') {
  if (!plot || !plot.plotId) return { ok: false, skipped: true };

  const payload = {
    timestamp: new Date().toISOString(),
    visitorId: getVisitorId(),
    sessionId: getSessionId(),
    block: plot.block || '',
    plotNumber: plot.plotNumber || '',
    plotId: plot.plotId,
    eventType,
  };

  try {
    const response = await fetch(`${API_BASE}/api/plots/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`Interaction log failed (${response.status})`);
    }
    return await response.json();
  } catch (err) {
    console.warn('[plotAnalyticsService] Unable to log plot interaction:', err.message);
    return { ok: false, error: err.message };
  }
}
