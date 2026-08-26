import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("Mumbai");
  const [searchCity, setSearchCity] = useState("Mumbai");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
  const WEATHER_URL = import.meta.env.VITE_WEATHER_API_URL;
  const FORECAST_URL = import.meta.env.VITE_WEATHER_FORECAST_URL;

  useEffect(() => {
    const fetchWeather = async () => {
      if (!city) return;

      setLoading(true);
      setError("");

      try {
        const weatherResponse = await fetch(
          `${WEATHER_URL}?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!weatherResponse.ok) {
          throw new Error("City not found");
        }

        const weatherData = await weatherResponse.json();
        setWeather(weatherData);

        const forecastResponse = await fetch(
          `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!forecastResponse.ok) {
          throw new Error("Forecast unavailable");
        }

        const forecastData = await forecastResponse.json();

        // Get one forecast for each day
        const dailyForecast = forecastData.list.filter(
          (item) => item.dt_txt.includes("12:00:00")
        );

        setForecast(dailyForecast.slice(0, 5));
      } catch (err) {
        setWeather(null);
        setForecast([]);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city, API_KEY, WEATHER_URL, FORECAST_URL]);

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchCity.trim()) {
      setError("Please enter a city name");
      return;
    }

    setCity(searchCity.trim());
  };

  return (
    <div className="app">
      <div className="weather-container">
        <h1>🌤️ Weather App</h1>
        <p className="subtitle">Check current weather and forecast</p>

        <form onSubmit={handleSearch} className="search-box">
          <input
            type="text"
            placeholder="Enter city name..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        {loading && <div className="message">Loading weather...</div>}

        {error && !loading && (
          <div className="error">
            ❌ {error}
          </div>
        )}

        {weather && !loading && !error && (
          <>
            <div className="current-weather">
              <div>
                <h2>
                  {weather.name}, {weather.sys.country}
                </h2>

                <p className="description">
                  {weather.weather[0].description}
                </p>
              </div>

              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
              />

              <div className="temperature">
                {Math.round(weather.main.temp)}°C
              </div>

              <p>
                Feels like {Math.round(weather.main.feels_like)}°C
              </p>
            </div>

            <div className="details">
              <div className="detail-card">
                💧
                <span>Humidity</span>
                <strong>{weather.main.humidity}%</strong>
              </div>

              <div className="detail-card">
                💨
                <span>Wind</span>
                <strong>{weather.wind.speed} m/s</strong>
              </div>

              <div className="detail-card">
                🌡️
                <span>Pressure</span>
                <strong>{weather.main.pressure} hPa</strong>
              </div>

              <div className="detail-card">
                👁️
                <span>Visibility</span>
                <strong>
                  {(weather.visibility / 1000).toFixed(1)} km
                </strong>
              </div>
            </div>

            <h2 className="forecast-title">5-Day Forecast</h2>

            <div className="forecast-container">
              {forecast.map((day) => (
                <div className="forecast-card" key={day.dt}>
                  <h3>
                    {new Date(day.dt * 1000).toLocaleDateString("en-US", {
                      weekday: "short",
                    })}
                  </h3>

                  <img
                    src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                    alt={day.weather[0].description}
                  />

                  <h2>{Math.round(day.main.temp)}°C</h2>

                  <p>{day.weather[0].description}</p>

                  <small>
                    💧 {day.main.humidity}% humidity
                  </small>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;