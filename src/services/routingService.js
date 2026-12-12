import { ENVIRONMENT } from '../config/environment';

/**
 * Fetches a real road route between two coordinates using OSRM.
 * @param {{ lat: number, lng: number }} origin
 * @param {{ lat: number, lng: number }} destination
 * @param {'driving' | 'walking' | 'cycling'} [mode='driving']
 * @returns {Promise<{ coordinates: Array<[number, number]>, distanceKm: number, durationSec: number }>}
 */
export async function fetchRoute(origin, destination, mode = 'driving') {
  const profile = mode === 'walking' ? 'foot' : mode === 'cycling' ? 'bike' : 'driving';
  const url = `${ENVIRONMENT.OSRM_BASE_URL}/${profile}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Routing service unavailable.');
  }

  const data = await response.json();
  if (!data.routes || data.routes.length === 0) {
    throw new Error('No route found between these points.');
  }

  const route = data.routes[0];
  const distanceKm = Number((route.distance / 1000).toFixed(2));

  // Ensure realistic travel times for Indian road conditions & modes
  let durationSec = route.duration;
  if (mode === 'walking') {
    durationSec = (distanceKm / 5) * 3600;
  } else if (mode === 'cycling') {
    durationSec = (distanceKm / 15) * 3600;
  } else {
    durationSec = Math.max(route.duration, (distanceKm / 45) * 3600);
  }

  // GeoJSON is [lng, lat]; Leaflet expects [lat, lng]
  // Include exact origin and destination pins so the line connects all the way to the markers
  const coordinates = [
    [origin.lat, origin.lng],
    ...route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    [destination.lat, destination.lng],
  ];

  return {
    coordinates,
    distanceKm,
    durationSec,
  };
}
