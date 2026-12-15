import { generatePlotId } from '../utils/generatePlotId.js';

export const SITE_PLAN_DIMENSIONS = {
  width: 7017,
  height: 9925,
};

function createGridPlots({
  block,
  count,
  cols,
  rows,
  x1,
  y1,
  x2,
  y2,
  startNumber = 1,
  needsVerification = false,
}) {
  const plots = [];
  const colW = (x2 - x1) / cols;
  const rowH = (y2 - y1) / rows;

  for (let i = 0; i < count; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const px1 = Math.round(x1 + col * colW);
    const py1 = Math.round(y1 + row * rowH);
    const px2 = Math.round(px1 + colW);
    const py2 = Math.round(py1 + rowH);
    const plotNumber = String(startNumber + i);
    const plotId = generatePlotId(block, plotNumber);

    plots.push({
      id: plotId,
      plotId,
      block,
      plotNumber,
      points: `${px1},${py1} ${px2},${py1} ${px2},${py2} ${px1},${py2}`,
      needsVerification,
    });
  }
  return plots;
}

/**
 * Master SVG polygon coordinates extracted from Site Plan Full.
 * Every plot has a unique Plot ID matching the Google Sheets "Plot Inventory" tab.
 */
export const PLOT_COORDINATES = [
  // Commercial Front-Left (1-6)
  ...createGridPlots({ block: 'Commercial', count: 6, cols: 6, rows: 1, x1: 1450, y1: 8650, x2: 2050, y2: 9000 }),
  // Block A (1-6)
  ...createGridPlots({ block: 'A', count: 6, cols: 6, rows: 1, x1: 2350, y1: 8650, x2: 3450, y2: 9000 }),
  // Block B (1-10, 2 rows x 5 cols)
  ...createGridPlots({ block: 'B', count: 10, cols: 5, rows: 2, x1: 2200, y1: 7450, x2: 3150, y2: 8170 }),
  // Block C (1-3)
  ...createGridPlots({ block: 'C', count: 3, cols: 1, rows: 3, x1: 3360, y1: 7450, x2: 3860, y2: 8170 }),
  // Block D (1-12, 2 rows x 6 cols)
  ...createGridPlots({ block: 'D', count: 12, cols: 6, rows: 2, x1: 2200, y1: 6480, x2: 3320, y2: 7200 }),
  // Block E (1-22, vertical strip along 52' wide road)
  ...createGridPlots({ block: 'E', count: 22, cols: 1, rows: 22, x1: 1450, y1: 4320, x2: 1940, y2: 8050 }),
  // Block F (1-12, 2 rows x 6 cols)
  ...createGridPlots({ block: 'F', count: 12, cols: 6, rows: 2, x1: 2200, y1: 4940, x2: 3320, y2: 5660 }),
  // Block G (1-4 bottom row, 5-14 top row)
  ...createGridPlots({ block: 'G', startNumber: 1, count: 4, cols: 4, rows: 1, x1: 2520, y1: 4270, x2: 3240, y2: 4620 }),
  ...createGridPlots({ block: 'G', startNumber: 5, count: 10, cols: 10, rows: 1, x1: 2520, y1: 3920, x2: 4320, y2: 4270 }),
  // Block H (1-11, 1 row x 11 cols)
  ...createGridPlots({ block: 'H', count: 11, cols: 11, rows: 1, x1: 2750, y1: 3400, x2: 4700, y2: 3850 }),
  // Block J (1-12, east strip; lower 3 plots near park flagged for manual verification)
  ...createGridPlots({ block: 'J', startNumber: 1, count: 3, cols: 1, rows: 3, x1: 5000, y1: 3400, x2: 5350, y2: 3950, needsVerification: true }),
  ...createGridPlots({ block: 'J', startNumber: 4, count: 9, cols: 1, rows: 9, x1: 5000, y1: 1750, x2: 5350, y2: 3400 }),
  // Block K (1-15, 1 row x 15 cols)
  ...createGridPlots({ block: 'K', count: 15, cols: 15, rows: 1, x1: 2750, y1: 3000, x2: 4700, y2: 3400 }),
  // Block L (1-26, 2 rows x 13 cols)
  ...createGridPlots({ block: 'L', count: 26, cols: 13, rows: 2, x1: 2750, y1: 2150, x2: 4700, y2: 2750 }),
  // Block M (1-16, 2 cols x 8 rows)
  ...createGridPlots({ block: 'M', count: 16, cols: 2, rows: 8, x1: 3350, y1: 850, x2: 4150, y2: 1900 }),
  // Block N (1-10, 1 col x 10 rows; lower L-return flagged for manual verification)
  ...createGridPlots({ block: 'N', count: 10, cols: 1, rows: 10, x1: 4250, y1: 850, x2: 4650, y2: 1900, needsVerification: true }),
  // Block O (1-10, 1 row x 10 cols)
  ...createGridPlots({ block: 'O', count: 10, cols: 10, rows: 1, x1: 3350, y1: 300, x2: 4650, y2: 650 }),
];
