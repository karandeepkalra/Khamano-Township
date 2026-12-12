import { useState, useCallback } from 'react';
import { BUILDING_COORDINATES } from '../constants/mapConfig';
import { MAP_ANIMATION_CONFIG } from '../constants/mapAnimationConfig';

/**
 * Manages map camera target state for smooth animated transitions.
 */
export function useMapCamera() {
  const [cameraTarget, setCameraTarget] = useState(null);

  const flyToDestination = useCallback((destination) => {
    if (!destination || typeof destination.lat !== 'number' || typeof destination.lng !== 'number') {
      return;
    }
    setCameraTarget({
      lat: destination.lat,
      lng: destination.lng,
      zoom: destination.zoom,
      category: destination.category,
      _ts: Date.now(),
    });
  }, []);

  const returnToBuilding = useCallback(() => {
    setCameraTarget({
      lat: BUILDING_COORDINATES.lat,
      lng: BUILDING_COORDINATES.lng,
      zoom: MAP_ANIMATION_CONFIG.BUILDING_ZOOM,
      _ts: Date.now(),
    });
  }, []);

  return { cameraTarget, flyToDestination, returnToBuilding };
}
