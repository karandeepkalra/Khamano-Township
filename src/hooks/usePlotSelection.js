import { useState, useCallback } from 'react';
import { fetchPlotById } from '../services/plotInventoryService';
import { logPlotInteraction } from '../services/plotAnalyticsService';

/**
 * Manages plot selection, fetches the latest record from Google Sheets via backend,
 * and logs visitor interactions to the separate Interaction Logs sheet.
 */
export function usePlotSelection({ inventoryById = {}, onRecordSynced } = {}) {
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [isLoadingPlot, setIsLoadingPlot] = useState(false);
  const [plotError, setPlotError] = useState(null);

  const selectPlot = useCallback(
    async (polygonPlot) => {
      if (!polygonPlot || !polygonPlot.plotId) return;

      const cachedRecord = inventoryById[polygonPlot.plotId];
      setSelectedPlot({
        ...polygonPlot,
        status: cachedRecord?.status || 'Loading...',
        recordMissing: false,
      });
      setPlotError(null);
      setIsLoadingPlot(true);

      // Fire-and-forget visitor interaction log (never mutates plot status)
      logPlotInteraction(polygonPlot, 'PLOT_CLICKED');

      try {
        const result = await fetchPlotById(polygonPlot.plotId, { forceRefresh: true });
        if (result.notFound || !result.plot) {
          setSelectedPlot({
            ...polygonPlot,
            status: 'Unavailable',
            recordMissing: true,
          });
        } else {
          if (onRecordSynced) onRecordSynced(result.plot);
          setSelectedPlot({
            ...polygonPlot,
            ...result.plot,
            recordMissing: false,
          });
        }
      } catch (err) {
        setPlotError(err.message || 'Could not fetch latest plot status.');
        setSelectedPlot((prev) =>
          prev
            ? {
                ...prev,
                status: cachedRecord?.status || 'Unavailable',
              }
            : null
        );
      } finally {
        setIsLoadingPlot(false);
      }
    },
    [inventoryById, onRecordSynced]
  );

  const clearSelection = useCallback(() => {
    setSelectedPlot(null);
    setPlotError(null);
  }, []);

  return {
    selectedPlot,
    isLoadingPlot,
    plotError,
    selectPlot,
    clearSelection,
  };
}
