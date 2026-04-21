import { useEffect, useState } from "react";

const weatherCodeMap = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Depositing rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Moderate drizzle", icon: "🌦️" },
  55: { label: "Dense drizzle", icon: "🌧️" },
  61: { label: "Slight rain", icon: "🌦️" },
  63: { label: "Moderate rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  71: { label: "Slight snow", icon: "🌨️" },
  73: { label: "Moderate snow", icon: "🌨️" },
  75: { label: "Heavy snow", icon: "❄️" },
  80: { label: "Rain showers", icon: "🌦️" },
  81: { label: "Moderate showers", icon: "🌧️" },
  82: { label: "Violent showers", icon: "⛈️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
};

function formatDay(dateString) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function WeatherCard({ destination }) {
  const [weatherState, setWeatherState] = useState({
    loading: true,
    error: "",
    locationName: "",
    current: null,
    forecast: [],
  });

  useEffect(() => {
    let ignore = false;

    async function fetchWeather() {
      try {
        setWeatherState({
          loading: true,
          error: "",
          locationName: "",
          current: null,
          forecast: [],
        });

        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            destination
          )}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
          throw new Error("Unable to fetch destination coordinates.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
          throw new Error("No weather location found for this destination.");
        }

        const place = geoData.results[0];
        const { latitude, longitude, name, country } = place;

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`
        );

        if (!weatherResponse.ok) {
          throw new Error("Unable to fetch weather forecast.");
        }

        const weatherData = await weatherResponse.json();

        const currentCode = weatherData.current?.weather_code;
        const currentInfo =
          weatherCodeMap[currentCode] || { label: "Weather unavailable", icon: "🌍" };

        const forecastItems = (weatherData.daily?.time || []).map((date, index) => {
          const code = weatherData.daily.weather_code[index];
          const info = weatherCodeMap[code] || {
            label: "Weather unavailable",
            icon: "🌍",
          };

          return {
            date,
            icon: info.icon,
            label: info.label,
            max: weatherData.daily.temperature_2m_max[index],
            min: weatherData.daily.temperature_2m_min[index],
          };
        });

        if (!ignore) {
          setWeatherState({
            loading: false,
            error: "",
            locationName: `${name}${country ? `, ${country}` : ""}`,
            current: {
              temperature: weatherData.current?.temperature_2m,
              windSpeed: weatherData.current?.wind_speed_10m,
              label: currentInfo.label,
              icon: currentInfo.icon,
            },
            forecast: forecastItems,
          });
        }
      } catch (error) {
        if (!ignore) {
          setWeatherState({
            loading: false,
            error: error.message || "Failed to load weather.",
            locationName: "",
            current: null,
            forecast: [],
          });
        }
      }
    }

    if (destination?.trim()) {
      fetchWeather();
    }

    return () => {
      ignore = true;
    };
  }, [destination]);

  return (
    <div className="weather-card">
      <div className="weather-card-header">
        <div>
          <p className="section-tag">Weather Forecast</p>
          <h3>Weather in {destination}</h3>
        </div>
      </div>

      {weatherState.loading ? (
        <div className="weather-status-box">
          <p>Loading weather forecast...</p>
        </div>
      ) : weatherState.error ? (
        <div className="weather-status-box weather-error-box">
          <p>{weatherState.error}</p>
        </div>
      ) : (
        <>
          <div className="weather-current-card">
            <div className="weather-current-left">
              <span className="weather-big-icon">{weatherState.current.icon}</span>
              <div>
                <h4>{weatherState.locationName}</h4>
                <p>{weatherState.current.label}</p>
              </div>
            </div>

            <div className="weather-current-right">
              <strong>{weatherState.current.temperature}°C</strong>
              <span>Wind: {weatherState.current.windSpeed} km/h</span>
            </div>
          </div>

          <div className="forecast-grid">
            {weatherState.forecast.map((item) => (
              <div className="forecast-item" key={item.date}>
                <p className="forecast-day">{formatDay(item.date)}</p>
                <span className="forecast-icon">{item.icon}</span>
                <p className="forecast-label">{item.label}</p>
                <strong>
                  {item.max}° / {item.min}°
                </strong>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default WeatherCard;