/**
 * Formats duration in seconds into a human-readable travel time string.
 * @param {number} seconds
 * @returns {string}
 */
export function formatTravelTime(seconds) {
  if (!seconds || seconds < 60) return '1 min';
  const totalMinutes = Math.round(seconds / 60);
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`;
}
