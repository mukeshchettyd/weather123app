import axios from 'axios';

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
    baseURL: BASE_URL,
});

// Mock database of global cities for Demo Mode
const MOCK_DATABASE = {
    'London': { temp: 15, condition: 'Cloudy', icon: '116' },
    'New York': { temp: 22, condition: 'Sunny', icon: '113' },
    'Tokyo': { temp: 28, condition: 'Hot', icon: '113' },
    'Paris': { temp: 19, condition: 'Light Rain', icon: '266' },
    'Sydney': { temp: 24, condition: 'Clear', icon: '113' },
    'Dubai': { temp: 35, condition: 'Sunny', icon: '113' },
    'London, UK': { temp: 15, condition: 'Cloudy', icon: '116' },
    'New York, USA': { temp: 22, condition: 'Sunny', icon: '113' },
    'Tokyo, Japan': { temp: 28, condition: 'Hot', icon: '113' },
};

const getDynamicMockData = (cityName) => {
    const data = MOCK_DATABASE[cityName] || {
        temp: 10 + Math.floor(Math.random() * 20),
        condition: 'Clear',
        icon: '113'
    };

    return {
        location: {
            name: cityName,
            region: 'Regional Area',
            country: 'Global',
            localtime: new Date().toISOString()
        },
        current: {
            temp_c: data.temp,
            feelslike_c: data.temp + 2,
            condition: {
                text: data.condition,
                icon: `//cdn.weatherapi.com/weather/64x64/day/${data.icon}.png`
            },
            wind_kph: 12,
            humidity: 60,
            uv: 4,
            air_quality: { pm2_5: 12.5 }
        },
        forecast: {
            forecastday: Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i);
                return {
                    date: d.toISOString().split('T')[0],
                    day: {
                        maxtemp_c: data.temp + 3,
                        mintemp_c: data.temp - 3,
                        condition: {
                            text: data.condition,
                            icon: `//cdn.weatherapi.com/weather/64x64/day/${data.icon}.png`
                        },
                    },
                };
            }),
        },
        alerts: { alert: [] }
    };
};

export const getWeatherData = async (city) => {
    // If we are in demo mode, generate dynamic mock data for EACH unique city
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        console.warn('Demo Mode: Generating dynamic weather for', city);
        if (city.includes(',')) {
            const cityName = city.split(',')[0].trim() || 'Current Location';
            return getDynamicMockData(cityName);
        }
        return getDynamicMockData(city);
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
        const data = getDynamicMockData(city);
        return {
            ...data,
            forecast: {
                forecastday: [{
                    date,
                    day: {
                        avgtemp_c: 18,
                        maxwind_kph: 12,
                        totalprecip_mm: 0.5,
                        condition: data.current.condition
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
        const allCities = [
            { id: 1, name: 'London', country: 'UK', region: 'City of London' },
            { id: 2, name: 'New York', country: 'USA', region: 'New York' },
            { id: 3, name: 'Tokyo', country: 'Japan', region: 'Tokyo' },
            { id: 4, name: 'Paris', country: 'France', region: 'Ile-de-France' },
            { id: 5, name: 'Sydney', country: 'Australia', region: 'New South Wales' },
            { id: 6, name: 'Dubai', country: 'UAE', region: 'Dubai' },
            { id: 7, name: 'Mumbai', country: 'India', region: 'Maharashtra' },
            { id: 8, name: 'Berlin', country: 'Germany', region: 'Berlin' },
            { id: 9, name: 'Toronto', country: 'Canada', region: 'Ontario' }
        ];
        return allCities.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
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
