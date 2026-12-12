import { LOCATION_CONFIG } from '../constants/locationConfig';

const WEATHER_CODE_MAP = {
  0: { main: 'Clear', description: 'clear sky' },
  1: { main: 'Clear', description: 'mainly clear' },
  2: { main: 'Clouds', description: 'few clouds' },
  3: { main: 'Clouds', description: 'overcast clouds' },
  45: { main: 'Fog', description: 'fog' },
  48: { main: 'Fog', description: 'depositing rime fog' },
  51: { main: 'Drizzle', description: 'light drizzle' },
  53: { main: 'Drizzle', description: 'moderate drizzle' },
  55: { main: 'Drizzle', description: 'dense drizzle' },
  61: { main: 'Rain', description: 'slight rain' },
  63: { main: 'Rain', description: 'moderate rain' },
  65: { main: 'Rain', description: 'heavy rain' },
  71: { main: 'Snow', description: 'slight snow' },
  80: { main: 'Rain', description: 'slight rain showers' },
  95: { main: 'Thunderstorm', description: 'thunderstorm' },
};

/**
 * Fetches current weather for the configured location using Open-Meteo,
 * with 10-minute localStorage caching.
 */
export async function fetchCurrentWeather() {
  const { lat, lon, name, cacheKey, cacheDurationMs } = LOCATION_CONFIG;
  const now = Date.now();

  try {
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (now - cached.timestamp < cacheDurationMs) {
        return cached.data;
      }
    }
  } catch {
    // Ignore invalid cache
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&wind_speed_unit=ms`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch weather data.');
  }

  const json = await response.json();
  const current = json.current;
  const condition = WEATHER_CODE_MAP[current.weather_code] || {
    main: 'Clear',
    description: 'clear sky',
  };

  const weatherData = {
    location: name,
    temperature: current.temperature_2m,
    weatherMain: condition.main,
    weatherDescription: condition.description,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
  };

  try {
    localStorage.setItem(
      cacheKey,
      JSON.stringify({ timestamp: now, data: weatherData })
    );
  } catch {
    // Ignore storage quota errors
  }

  return weatherData;
}
