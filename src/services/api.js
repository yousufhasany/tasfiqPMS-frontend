import axios from 'axios';

const baseURL = (import.meta && import.meta.env && import.meta.env.VITE_API_URL) || 'http://localhost:5000/api'
const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' }
});

export const setAuthToken = (token) => {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete api.defaults.headers.common['Authorization'];
};

export default api;
