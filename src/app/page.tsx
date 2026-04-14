'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [city, setCity] = useState('Ruili');
  const [country, setCountry] = useState('China');
  const [temp, setTemp] = useState<number | null>(null);
  const [windSpeed, setWindSpeed] = useState<number | null>(null);
  const [humidity, setHumidity] = useState<number | null>(null);
  const [uvIndex, setUvIndex] = useState<number | null>(null);
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inputCity, setInputCity] = useState('');

  useEffect(() => {
    fetchWeather(city);
    const interval = setInterval(() => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));
    }, 1000);
    return () => clearInterval(interval);
  }, [city]);

  async function fetchWeather(cityName: string) {
    setLoading(true);
    setError('');
    try {
      // Geocoding API to get coordinates
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError('City not found');
        setLoading(false);
        return;
      }

      const location = geoData.results[0];
      setCity(location.name);
      setCountry(location.country);

      // Weather API
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,uv_index`);
      const weatherData = await weatherRes.json();

      setTemp(Math.round(weatherData.current.temperature_2m));
      setWindSpeed(Math.round(weatherData.current.wind_speed_10m));
      setHumidity(Math.round(weatherData.current.relative_humidity_2m));
      setUvIndex(Math.round(weatherData.current.uv_index));
      setLoading(false);
    } catch (err) {
      setError('Failed to load weather');
      setLoading(false);
    }
  }

  function handleCityChange(e: React.FormEvent) {
    e.preventDefault();
    if (inputCity.trim()) {
      fetchWeather(inputCity.trim());
      setInputCity('');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-8">
      <div className="relative w-[280px] h-[280px] rounded-3xl overflow-hidden shadow-2xl">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(/mountain-bg.jpg)' }}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />

        {/* Content */}
        <div className="relative h-full flex flex-col justify-between p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-sm font-medium">Today</div>
              <div className="text-xs opacity-90">{time}</div>
              <div className="mt-3 space-y-1">
                <div className="text-xs opacity-80">Wind: {loading ? '—' : `${windSpeed} km/h`}</div>
                <div className="text-xs opacity-80">Humidity: {loading ? '—' : `${humidity}%`}</div>
                <div className="text-xs opacity-80">UV Index: {loading ? '—' : uvIndex}</div>
              </div>
            </div>
            <div className="text-5xl font-light">
              {loading ? '—' : error ? '—' : `${temp}°`}
            </div>
          </div>

          <div>
            <div className="text-sm font-medium">{city}</div>
            <div className="text-xs opacity-90">{country}</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-red-500/90 text-white text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
