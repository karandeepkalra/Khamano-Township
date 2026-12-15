import { normalizePlotData, indexPlotsById } from '../utils/normalizePlotData';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function buildApiUrl(path) {
  return `${API_BASE}/api${path}`;
}

/**
 * Fetches the full master plot inventory from the backend Google Sheets proxy.
 * @param {{ forceRefresh?: boolean, signal?: AbortSignal }} [options]
 */
export async function fetchPlotInventory({ forceRefresh = false, signal } = {}) {
  const query = forceRefresh ? '?refresh=true' : '';
  const response = await fetch(buildApiUrl(`/plots${query}`), { signal });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.ok) {
    throw new Error(data.error || `Failed to load plot inventory (${response.status})`);
  }

  const plots = (data.plots || []).map(normalizePlotData).filter(Boolean);
  return {
    plots,
    byId: indexPlotsById(plots),
    updatedAt: data.updatedAt || new Date().toISOString(),
    cached: Boolean(data.cached),
  };
}

/**
 * Fetches a single plot record by Plot ID from Google Sheets via backend.
 * @param {string} plotId
 * @param {{ forceRefresh?: boolean, signal?: AbortSignal }} [options]
 */
export async function fetchPlotById(plotId, { forceRefresh = true, signal } = {}) {
  const query = forceRefresh ? '?refresh=true' : '';
  const response = await fetch(
    buildApiUrl(`/plots/${encodeURIComponent(plotId)}${query}`),
    { signal }
  );
  const data = await response.json().catch(() => ({}));

  if (response.status === 404) {
    return { plot: null, notFound: true, updatedAt: new Date().toISOString() };
  }

  if (!response.ok || !data.ok) {
    throw new Error(data.error || `Failed to load plot ${plotId} (${response.status})`);
  }

  return {
    plot: normalizePlotData(data.plot),
    notFound: false,
    updatedAt: data.updatedAt || new Date().toISOString(),
  };
}
