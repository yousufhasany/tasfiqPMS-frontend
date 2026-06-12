import axios from 'axios';

function normalizeApiUrl(url) {
  if (!url) return 'https://tasfiqpms-backend-3ksp.vercel.app/api';
  const trimmed = url.trim();
  if (trimmed.endsWith('/api')) return trimmed;
  if (trimmed.endsWith('/api/')) return trimmed.slice(0, -1);
  if (trimmed.endsWith('/')) return `${trimmed}api`;
  return `${trimmed}/api`;
}

const baseURL = normalizeApiUrl(import.meta.env.VITE_API_URL);
const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
});

export const setAuthToken = (token) => {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete api.defaults.headers.common['Authorization'];
};

export default api;
