import { MAP_ANIMATION_CONFIG } from '../constants/mapAnimationConfig';

/**
 * Smoothly animates the Leaflet map camera to a destination,
 * cancelling any in-flight animation to handle rapid/interrupted clicks.
 *
 * @param {import('leaflet').Map | null} map
 * @param {{ lat: number, lng: number, zoom?: number, category?: string }} destination
 */
export function flyToDestination(map, destination) {
  if (!map || !destination) return;

  const { lat, lng, zoom, category } = destination;
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    console.warn('[mapCameraService] Invalid destination coordinates:', destination);
    return;
  }

  const targetZoom =
    zoom ??
    (category === 'airport'
      ? MAP_ANIMATION_CONFIG.AIRPORT_ZOOM
      : MAP_ANIMATION_CONFIG.DEFAULT_DESTINATION_ZOOM);

  map.stop();
  map.flyTo([lat, lng], targetZoom, {
    animate: true,
    duration: MAP_ANIMATION_CONFIG.FLY_DURATION_SEC,
    easeLinearity: MAP_ANIMATION_CONFIG.EASE_LINEARITY,
  });
}
