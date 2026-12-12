import { useState, useEffect } from 'react';
import { ANIMATION_CONFIG } from '../constants/animationConfig';
import { getNextSlideIndex } from '../utils/backgroundAnimationUtils';

/**
 * Manages the active background slide index on an interval,
 * respecting prefers-reduced-motion.
 * @param {number} totalSlides
 * @returns {number} activeIndex
 */
export function useBackgroundAnimation(totalSlides) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (totalSlides <= 1) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const intervalId = setInterval(() => {
      setActiveIndex((prev) => getNextSlideIndex(prev, totalSlides));
    }, ANIMATION_CONFIG.SLIDE_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [totalSlides]);

  return activeIndex;
}
