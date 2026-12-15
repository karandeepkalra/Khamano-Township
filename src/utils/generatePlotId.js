/**
 * Normalizes a block name to its canonical prefix for Plot ID generation.
 * @param {string} block
 * @returns {string}
 */
export function getBlockPrefix(block) {
  const clean = String(block || '').trim().toUpperCase();
  if (clean === 'COMMERCIAL' || clean === 'COM') return 'COM';
  return clean.replace(/^BLOCK[\s-]*/i, '');
}

/**
 * Generates a canonical Plot ID (e.g. A-01, B-02, COM-01).
 * @param {string} block
 * @param {string|number} plotNumber
 * @returns {string}
 */
export function generatePlotId(block, plotNumber) {
  const prefix = getBlockPrefix(block);
  const numStr = String(plotNumber ?? '').trim();
  if (!prefix || !numStr) {
    throw new Error(`Invalid block ("${block}") or plotNumber ("${plotNumber}")`);
  }
  const padded = /^\d+$/.test(numStr) ? numStr.padStart(2, '0') : numStr.toUpperCase();
  return `${prefix}-${padded}`;
}

/**
 * Validates that a Plot ID matches the canonical format (e.g. A-01, COM-06).
 * @param {string} plotId
 * @returns {boolean}
 */
export function isValidPlotId(plotId) {
  return /^[A-Z0-9]+-\d{2,3}[A-Z]?$/.test(String(plotId || '').trim().toUpperCase());
}

/**
 * Converts a 3D mesh name (e.g. "A1", "B10", "C1-1") into a canonical Plot ID ("A-01", "B-10", "COM-01").
 * Returns null if the mesh name does not represent a plot.
 * @param {string} meshName
 * @returns {string|null}
 */
export function meshNameToPlotId(meshName) {
  const clean = String(meshName || '').trim().toUpperCase();
  if (!clean) return null;

  // Commercial plots in 3D model: C1-1 .. C1-6 -> COM-01 .. COM-06
  const comMatch = clean.match(/^C1-(\d+)$/);
  if (comMatch) {
    return `COM-${comMatch[1].padStart(2, '0')}`;
  }

  // Standard block plots: A1 -> A-01, B10 -> B-10, C1 -> C-01
  const blockMatch = clean.match(/^([A-Z]+)-?(\d+)$/);
  if (blockMatch) {
    return `${blockMatch[1]}-${blockMatch[2].padStart(2, '0')}`;
  }

  return null;
}
