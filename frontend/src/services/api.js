import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000', timeout: 20000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401 && localStorage.getItem('token') && !err.config?.url?.includes('/auth/google')) {
    localStorage.removeItem('token'); localStorage.removeItem('webiii.usuario');
    window.dispatchEvent(new Event('webiii:logout'));
  }
  return Promise.reject(err);
});
export default api;
