import { BUILDING_COORDINATES } from '../constants/mapConfig';
import { NEARBY_CATEGORIES, NEARBY_PLACES_FALLBACK } from '../data/nearbyPlacesData';
import { calculateDistance } from '../utils/calculateDistance';

const placesCache = new Map();

/**
 * Returns nearby places for a category immediately from curated data
 * (with in-memory caching) so sidebar expansion is instant.
 * @param {string} categoryId
 * @returns {Promise<Array<{ id: string, name: string, lat: number, lng: number, distanceKm: number }>>}
 */
export async function fetchNearbyPlaces(categoryId) {
  if (placesCache.has(categoryId)) {
    return placesCache.get(categoryId);
  }

  const category = NEARBY_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return [];

  const { lat, lng } = BUILDING_COORDINATES;
  const fallback = NEARBY_PLACES_FALLBACK[categoryId] || [];
  const results = fallback.map((place) => ({
    ...place,
    distanceKm: calculateDistance(lat, lng, place.lat, place.lng),
  }));

  placesCache.set(categoryId, results);
  return results;
}
