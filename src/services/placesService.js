import { ENVIRONMENT } from '../config/environment';
import { BUILDING_COORDINATES } from '../constants/mapConfig';
import { NEARBY_CATEGORIES, NEARBY_PLACES_FALLBACK } from '../data/nearbyPlacesData';
import { calculateDistance } from '../utils/calculateDistance';

const INSTANT_FALLBACK_CATEGORIES = new Set(['airport', 'railway', 'landmark']);

/**
 * Fetches nearby places for a category via Overpass API (with 2.5s timeout),
 * falling back to curated data immediately for regional/distant categories.
 * @param {string} categoryId
 * @returns {Promise<Array<{ id: string, name: string, lat: number, lng: number, distanceKm: number }>>}
 */
export async function fetchNearbyPlaces(categoryId) {
  const category = NEARBY_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return [];

  const { lat, lng } = BUILDING_COORDINATES;

  if (!INSTANT_FALLBACK_CATEGORIES.has(categoryId)) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const query = `[out:json][timeout:5];(node[${category.overpassTag}](around:5000,${lat},${lng});way[${category.overpassTag}](around:5000,${lat},${lng}););out center 10;`;

    try {
      const response = await fetch(ENVIRONMENT.OVERPASS_API_URL, {
        method: 'POST',
        body: query,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error('Overpass request failed');

      const data = await response.json();
      const elements = (data.elements || [])
        .map((el) => {
          const elLat = el.lat ?? el.center?.lat;
          const elLng = el.lon ?? el.center?.lon;
          const name = el.tags?.name;
          if (!elLat || !elLng || !name) return null;
          return {
            id: String(el.id),
            name,
            lat: elLat,
            lng: elLng,
            category: categoryId,
            distanceKm: calculateDistance(lat, lng, elLat, elLng),
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 8);

      if (elements.length > 0) return elements;
    } catch {
      clearTimeout(timeoutId);
      // Fallback to curated nearby data
    }
  }

  const fallback = NEARBY_PLACES_FALLBACK[categoryId] || [];
  return fallback.map((place) => ({
    ...place,
    distanceKm: calculateDistance(lat, lng, place.lat, place.lng),
  }));
}
