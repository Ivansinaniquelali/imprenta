// axios con la url del backend y el token puesto solo
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

// saca el mensaje de error del backend
export function mensajeError(e) {
  return e.response?.data?.error || 'No se pudo conectar con el servidor';
}

export default api;
