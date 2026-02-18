import React, { useState, useEffect } from 'react';
import { Search, MapPin, Wind, Droplets, Sun, Calendar, Clock, History as HistoryIcon, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getWeatherData, searchCities, getWeatherHistory } from './services/api';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [view, setView] = useState('current'); // 'current' or 'history'
  const [historyData, setHistoryData] = useState(null);
  const [historyDate, setHistoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [worldCities, setWorldCities] = useState([]);

  const GLOBAL_CITIES = ['New York', 'London', 'Tokyo', 'Paris', 'Sydney', 'Dubai'];

  const fetchWorldWeather = async () => {
    try {
      const results = await Promise.all(
        GLOBAL_CITIES.map(city => getWeatherData(city))
      );
      setWorldCities(results);
    } catch (err) {
      console.error('Failed to fetch world weather', err);
    }
  };

  const fetchWeather = async (city) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWeatherData(city);
      setWeather(data);
      setQuery('');
      setSuggestions([]);
      if (view === 'history') fetchHistory(city, historyDate);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch weather data. Please check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (city, date) => {
    try {
      const data = await getWeatherHistory(city, date);
      setHistoryData(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) fetchWeather(query);
  };

  const handleInputChange = async (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.length > 2) {
      const res = await searchCities(val);
      setSuggestions(res);
    } else {
      setSuggestions([]);
    }
  };

  useEffect(() => {
    // Try to get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeather(`${latitude},${longitude}`);
        },
        () => {
          // Fallback to default city if permission denied or error
          fetchWeather('London');
        }
      );
    } else {
      // Fallback if geolocation not supported
      fetchWeather('London');
    }

    fetchWorldWeather();
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-section">
          <Sun className="logo-icon" />
          <h1>Weather<span>Pro</span></h1>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              className="premium-input"
              placeholder="Search for a city..."
              value={query}
              onChange={handleInputChange}
            />
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="suggestions-list glass-card"
                >
                  {suggestions.map((city) => (
                    <li key={city.id} onClick={() => fetchWeather(city.name)}>
                      {city.name}, {city.country}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </form>

        <div className="view-toggle glass-card">
          <button
            className={view === 'current' ? 'active' : ''}
            onClick={() => setView('current')}
          >
            Current
          </button>
          <button
            className={view === 'history' ? 'active' : ''}
            onClick={() => setView('history')}
          >
            History
          </button>
        </div>
      </header>

      <main className="app-content">
        {loading && (
          <div className="loader">
            <Loader2 className="animate-spin" size={48} />
            <p>Gathering atmospheric data...</p>
          </div>
        )}

        {error && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="error-card glass-card"
          >
            <AlertCircle size={40} color="var(--danger)" />
            <p>{error}</p>
            <button onClick={() => setError(null)}>Dismiss</button>
          </motion.div>
        )}

        {weather && !loading && !error && (
          <div className="dashboard-grid">
            <AnimatePresence mode="wait">
              {view === 'current' ? (
                <motion.div
                  key="current-view"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="main-view"
                >
                  <section className="current-weather glass-card">
                    <div className="weather-header">
                      <div className="location">
                        <h2>{weather.location.name}</h2>
                        <p><MapPin size={14} /> {weather.location.region}, {weather.location.country}</p>
                      </div>
                      <div className="date-time">
                        <Clock size={14} /> {new Date(weather.location.localtime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    <div className="weather-main">
                      <div className="temp-section">
                        <img src={weather.current.condition.icon} alt={weather.current.condition.text} />
                        <div className="temp-info">
                          <span className="temp">{Math.round(weather.current.temp_c)}°</span>
                          <span className="condition">{weather.current.condition.text}</span>
                        </div>
                      </div>
                      <div className="feels-like">
                        Feels like {Math.round(weather.current.feelslike_c)}°
                      </div>
                    </div>

                    <div className="weather-footer">
                      <div className="stat">
                        <Wind size={18} />
                        <span>{weather.current.wind_kph} km/h</span>
                        <label>Wind</label>
                      </div>
                      <div className="stat">
                        <Droplets size={18} />
                        <span>{weather.current.humidity}%</span>
                        <label>Humidity</label>
                      </div>
                      <div className="stat">
                        <Sun size={18} />
                        <span>{weather.current.uv}</span>
                        <label>UV Index</label>
                      </div>
                    </div>

                    {(weather.current.air_quality || (weather.alerts && weather.alerts.alert.length > 0)) && (
                      <div className="additional-info">
                        {weather.current.air_quality && (
                          <div className="aqi-badge">
                            AQI: {Math.round(weather.current.air_quality.pm2_5)} (PM2.5)
                          </div>
                        )}
                        {weather.alerts && weather.alerts.alert.map((alert, idx) => (
                          <div key={idx} className="alert-badge">
                            <AlertCircle size={14} /> {alert.event}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="forecast-section">
                    <h3>7-Day Forecast</h3>
                    <div className="forecast-grid">
                      {weather.forecast.forecastday.map((day) => (
                        <div key={day.date} className="forecast-item glass-card">
                          <span className="day">
                            {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                          </span>
                          <img src={day.day.condition.icon} alt={day.day.condition.text} />
                          <div className="temps">
                            <span className="max">{Math.round(day.day.maxtemp_c)}°</span>
                            <span className="min">{Math.round(day.day.mintemp_c)}°</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="world-weather-section">
                    <h3>Global Weather Hub</h3>
                    <div className="world-grid">
                      {worldCities.map((cityData, idx) => (
                        <div
                          key={idx}
                          className="world-card glass-card"
                          onClick={() => fetchWeather(cityData.location.name)}
                        >
                          <div className="world-card-info">
                            <h4>{cityData.location.name}</h4>
                            <span>{cityData.location.country}</span>
                          </div>
                          <div className="world-card-temp">
                            <img src={cityData.current.condition.icon} alt="weather" />
                            <span className="temp">{Math.round(cityData.current.temp_c)}°</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </motion.div>
              ) : (
                <motion.div
                  key="history-view"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="history-view"
                >
                  <div className="history-controls glass-card">
                    <h3>Weather History</h3>
                    <div className="date-selector">
                      <Calendar size={18} />
                      <input
                        type="date"
                        value={historyDate}
                        onChange={(e) => {
                          setHistoryDate(e.target.value);
                          fetchHistory(weather.location.name, e.target.value);
                        }}
                        max={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>

                  {historyData ? (
                    <div className="history-details glass-card">
                      <div className="history-header">
                        <h4>{new Date(historyDate).toLocaleDateString('en-US', { dateStyle: 'long' })}</h4>
                        <span>{weather.location.name}</span>
                      </div>
                      <div className="history-stats">
                        <div className="h-stat">
                          <label>Avg Temp</label>
                          <span>{historyData.forecast.forecastday[0].day.avgtemp_c}°C</span>
                        </div>
                        <div className="h-stat">
                          <label>Condition</label>
                          <span>{historyData.forecast.forecastday[0].day.condition.text}</span>
                        </div>
                        <div className="h-stat">
                          <label>Max Wind</label>
                          <span>{historyData.forecast.forecastday[0].day.maxwind_kph} kph</span>
                        </div>
                        <div className="h-stat">
                          <label>Total Precip</label>
                          <span>{historyData.forecast.forecastday[0].day.totalprecip_mm} mm</span>
                        </div>
                      </div>
                      <img className="h-icon" src={historyData.forecast.forecastday[0].day.condition.icon} alt="condition" />
                    </div>
                  ) : (
                    <div className="empty-history glass-card">
                      <HistoryIcon size={48} />
                      <p>Select a date to view historical weather data for this city.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      <footer className="footer-credits">
        <p>Powered by WeatherAPI.com • Designed with ❤️ by Antigravity</p>
      </footer>
    </div>
  );
}

export default App;
