import { ENV } from '../config/env';

/**
 * Centralized HTTP client wrapping fetch with base URL and error handling.
 * @param {string} endpoint
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
export async function apiClient(endpoint, options = {}) {
  const url = `${ENV.API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`[apiClient] ${options.method || 'GET'} ${endpoint} failed:`, error);
    throw error;
  }
}
