import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchPlotInventory } from '../services/plotInventoryService';

const DEFAULT_SYNC_INTERVAL_MS = 30000;

/**
 * Loads and periodically synchronizes the master plot inventory from Google Sheets.
 * @param {{ enabled?: boolean, pollIntervalMs?: number }} [options]
 */
export function usePlotInventory({
  enabled = true,
  pollIntervalMs = DEFAULT_SYNC_INTERVAL_MS,
} = {}) {
  const [inventoryById, setInventoryById] = useState({});
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const abortRef = useRef(null);

  const loadInventory = useCallback(async ({ forceRefresh = false } = {}) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchPlotInventory({
        forceRefresh,
        signal: controller.signal,
      });
      setPlots(data.plots);
      setInventoryById(data.byId);
      setLastSyncedAt(data.updatedAt);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to sync plot inventory from Google Sheets.');
      }
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    loadInventory({ forceRefresh: false });

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadInventory({ forceRefresh: false });
      }
    }, pollIntervalMs);

    return () => {
      window.clearInterval(intervalId);
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [enabled, pollIntervalMs, loadInventory]);

  const refresh = useCallback(() => loadInventory({ forceRefresh: true }), [loadInventory]);

  const upsertPlotRecord = useCallback((record) => {
    if (!record || !record.plotId) return;
    setInventoryById((prev) => ({ ...prev, [record.plotId]: record }));
  }, []);

  return {
    plots,
    inventoryById,
    loading,
    error,
    lastSyncedAt,
    refresh,
    upsertPlotRecord,
  };
}
