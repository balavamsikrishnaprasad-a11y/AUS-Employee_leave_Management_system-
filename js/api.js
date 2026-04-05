function getApiUrl() {
    // Allow manual override before loading this script.
    if (window.API_URL) {
        return window.API_URL.replace(/\/$/, '');
    }

    const { protocol, hostname, port, origin } = window.location;

    // Common local setup: opening html directly from file explorer.
    if (protocol === 'file:') {
        return 'http://localhost:5000/api';
    }

    // If running locally, use backend on port 5000 unless already on it.
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        if (port === '5000') {
            return `${origin}/api`;
        }
        return `${protocol}//${hostname}:5000/api`;
    }

    // Default for deployed setup where API is served from same host.
    return `${origin}/api`;
}

const API_URL = getApiUrl();

async function apiCall(endpoint, method = 'GET', data = null) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method,
        headers
    };

    if (data) {
        config.body = JSON.stringify(data);
    }

    let response;
    try {
        response = await fetch(`${API_URL}${endpoint}`, config);
    } catch (err) {
        throw new Error(`Cannot reach backend (${API_URL}). Start backend server and try again.`);
    }

    const contentType = response.headers.get('content-type') || '';
    const result = contentType.includes('application/json') ? await response.json() : {};

    if (!response.ok) {
        throw new Error(result.message || 'Something went wrong');
    }

    return result;
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}
