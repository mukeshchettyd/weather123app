import axios from 'axios';

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
    baseURL: BASE_URL,
});

// Mock data for demo purposes if API key is not provided
const MOCK_WEATHER = {
    location: {
        name: 'Demo City',
        region: 'London',
        country: 'United Kingdom',
        localtime: new Date().toISOString()
    },
    current: {
        temp_c: 22,
        feelslike_c: 24,
        condition: {
            text: 'Partly cloudy',
            icon: '//cdn.weatherapi.com/weather/64x64/day/116.png'
        },
        wind_kph: 15,
        humidity: 45,
        uv: 5,
    },
    forecast: {
        forecastday: Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() + i);
            return {
                date: d.toISOString().split('T')[0],
                day: {
                    maxtemp_c: 22 + Math.floor(Math.random() * 5),
                    mintemp_c: 15 + Math.floor(Math.random() * 5),
                    condition: {
                        text: 'Sunny',
                        icon: '//cdn.weatherapi.com/weather/64x64/day/113.png'
                    },
                },
            };
        }),
    },
};

export const getWeatherData = async (city) => {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        console.warn('Using mock data: Please provide a valid API key in .env');
        return MOCK_WEATHER;
    }
    try {
        const response = await api.get('/forecast.json', {
            params: {
                key: API_KEY,
                q: city,
                days: 7,
                aqi: 'yes',
                alerts: 'yes'
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching weather data:', error);
        throw error;
    }
};

export const getWeatherHistory = async (city, date) => {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        return {
            ...MOCK_WEATHER,
            forecast: {
                forecastday: [{
                    date,
                    day: {
                        avgtemp_c: 18,
                        maxwind_kph: 12,
                        totalprecip_mm: 0.5,
                        condition: {
                            text: 'Clear',
                            icon: '//cdn.weatherapi.com/weather/64x64/day/113.png'
                        }
                    }
                }]
            }
        };
    }
    try {
        const response = await api.get('/history.json', {
            params: {
                key: API_KEY,
                q: city,
                dt: date
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching weather history:', error);
        throw error;
    }
};

export const searchCities = async (query) => {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        return [
            { id: 1, name: 'London', country: 'UK', region: 'City of London' },
            { id: 2, name: 'New York', country: 'USA', region: 'New York' },
            { id: 3, name: 'Tokyo', country: 'Japan', region: 'Tokyo' }
        ];
    }
    try {
        const response = await api.get('/search.json', {
            params: {
                key: API_KEY,
                q: query
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error searching cities:', error);
        throw error;
    }
};
