import { useMemo } from 'react';
import { PLOT_COORDINATES } from '../data/plotCoordinates';
import { getPlotStatusColor } from '../utils/getPlotStatusColor';

/**
 * Merges static site plan SVG coordinates with live Google Sheets inventory
 * and resolves visual status colors for each plot.
 */
export function usePlotStatus(inventoryById = {}) {
  return useMemo(() => {
    const counts = {
      Available: 0,
      Sold: 0,
      Booked: 0,
      'On Hold': 0,
      Unavailable: 0,
    };

    const plotsWithStatus = PLOT_COORDINATES.map((plot) => {
      const sheetRecord = inventoryById[plot.plotId];
      const status = sheetRecord?.status || 'Unavailable';
      const style = getPlotStatusColor(status);

      if (Object.prototype.hasOwnProperty.call(counts, status)) {
        counts[status] += 1;
      } else {
        counts.Unavailable += 1;
      }

      return {
        ...plot,
        status,
        style,
        hasSheetRecord: Boolean(sheetRecord),
      };
    });

    return { plotsWithStatus, counts };
  }, [inventoryById]);
}
