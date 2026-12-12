/**
 * Returns the next slide index, wrapping around to 0 at the end.
 * @param {number} currentIndex
 * @param {number} totalSlides
 * @returns {number}
 */
export function getNextSlideIndex(currentIndex, totalSlides) {
  if (totalSlides <= 0) return 0;
  return (currentIndex + 1) % totalSlides;
}
