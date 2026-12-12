import { useState, useEffect } from 'react';
import { fetchCurrentWeather } from '../services/weatherService';

/**
 * Fetches and returns current weather state for the configured location.
 */
export function useWeather() {
  const [weather, setWeather] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    fetchCurrentWeather()
      .then((data) => {
        if (isMounted) setWeather(data);
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Failed to load weather');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { weather, isLoading, error };
}
