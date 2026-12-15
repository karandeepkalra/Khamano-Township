import dotenv from 'dotenv';
import { PLOT_COORDINATES } from '../src/data/plotCoordinates.js';
import { isValidPlotId } from '../src/utils/generatePlotId.js';
import { isSheetsConfigured } from '../backend/config/sheetsConfig.js';
import { seedInventory } from '../backend/services/googleSheetsService.js';

dotenv.config();

function validateLocalInventory(plots) {
  const seen = new Set();
  const duplicates = [];
  const invalid = [];
  const flagged = [];

  for (const plot of plots) {
    if (!isValidPlotId(plot.plotId)) {
      invalid.push(plot.plotId);
    }
    if (seen.has(plot.plotId)) {
      duplicates.push(plot.plotId);
    }
    seen.add(plot.plotId);
    if (plot.needsVerification) {
      flagged.push(plot.plotId);
    }
  }

  return { duplicates, invalid, flagged, total: plots.length };
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const validation = validateLocalInventory(PLOT_COORDINATES);

  console.log(`[seedPlotInventory] Total plots in site plan: ${validation.total}`);
  if (validation.invalid.length > 0) {
    console.error('[seedPlotInventory] Invalid Plot IDs:', validation.invalid);
    process.exit(1);
  }
  if (validation.duplicates.length > 0) {
    console.error('[seedPlotInventory] Duplicate Plot IDs:', validation.duplicates);
    process.exit(1);
  }
  if (validation.flagged.length > 0) {
    console.warn(
      `[seedPlotInventory] Plots flagged for manual verification (${validation.flagged.length}): ${validation.flagged.join(', ')}`
    );
  }

  if (isDryRun) {
    console.log('[seedPlotInventory] Dry run complete. No changes written to Google Sheets.');
    return;
  }

  if (!isSheetsConfigured()) {
    console.error(
      '[seedPlotInventory] Google Sheets credentials are not configured in .env. Run with --dry-run to validate locally.'
    );
    process.exit(1);
  }

  const result = await seedInventory(PLOT_COORDINATES);
  console.log('[seedPlotInventory] Sync complete:', result);
}

main().catch((err) => {
  console.error('[seedPlotInventory] Failed:', err.message);
  process.exit(1);
});
