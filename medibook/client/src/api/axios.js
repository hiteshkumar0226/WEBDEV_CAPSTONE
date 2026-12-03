import axios from 'axios';

// Single axios instance used across the app
const api = axios.create({
  // In production (Netlify) the API is on the same domain under /api.
  // Locally it defaults to the Express server on port 5000.
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api'),
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medibook_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token expires, log the user out automatically
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('medibook_token')) {
      localStorage.removeItem('medibook_token');
      localStorage.removeItem('medibook_user');
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Pull a readable message out of any API error
export const getErrorMessage = (err) => {
  const data = err?.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join(', ');
  return data?.message || err?.message || 'Something went wrong';
};

export default api;
