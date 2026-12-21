// Set GRIDWATCH_API_URL before this script to override the default API.
const localHosts = ['localhost', '127.0.0.1', '::1'];
const defaultApiUrl = localHosts.includes(window.location.hostname)
    ? 'http://localhost:3000/api'
    : 'https://gridwatch-gh-backend-r968.onrender.com/api';

window.GRIDWATCH_API_URL = window.GRIDWATCH_API_URL || defaultApiUrl;
