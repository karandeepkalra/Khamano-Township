import { useWeather } from '../../hooks/useWeather';
import './WeatherWidget.css';

export function WeatherWidget() {
  const { weather, isLoading, error } = useWeather();

  return (
    <div className="weather-widget">
      {isLoading && <p>Fetching weather data...</p>}
      {!isLoading && error && <p className="weather-error">⚠️ {error}</p>}
      {!isLoading && !error && weather && (
        <>
          <p>
            📍 Location: <strong>{weather.location}</strong>
          </p>
          <p>
            🌡️ Temperature: <strong>{weather.temperature} °C</strong>
          </p>
          <p>
            ☁️ Weather: {weather.weatherMain} ({weather.weatherDescription})
          </p>
          <p>💧 Humidity: {weather.humidity}%</p>
          <p>🌬️ Wind Speed: {weather.windSpeed} m/s</p>
        </>
      )}
    </div>
  );
}
