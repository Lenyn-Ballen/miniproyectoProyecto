import axios from 'axios';

const API_BASE = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
});

// Interceptor para agregar token de autenticación
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  logout: () => api.post('/logout'),
};

export const usuariosAPI = {
  getAll: () => api.get('/usuarios'),
  getById: (id) => api.get(`/usuarios/${id}`),
  create: (usuario) => api.post('/usuarios', usuario),
  update: (id, usuario) => api.put(`/usuarios/${id}`, usuario),
  disable: (id) => api.patch(`/usuarios/${id}`, { estado: false }),
  activate: (id) => api.patch(`/usuarios/${id}`, { estado: true }),
  getInactivos: () => api.get('/usuarios?estado=false'),
};

export const rolesAPI = {
  getAll: () => api.get('/roles'),
  getById: (id) => api.get(`/roles/${id}`),
  create: (rol) => api.post('/roles', rol),
  update: (id, rol) => api.put(`/roles/${id}`, rol),
  disable: (id) => api.patch(`/roles/${id}`, { estado: false }),
  activate: (id) => api.patch(`/roles/${id}`, { estado: true }),
  getInactivos: () => api.get('/roles?estado=false'),
};

export const tiposDocumentoAPI = {
  getAll: () => api.get('/tiposDocumento'),
  getById: (id) => api.get(`/tiposDocumento/${id}`),
  create: (tipoDoc) => api.post('/tiposDocumento', tipoDoc),
  update: (id, tipoDoc) => api.put(`/tiposDocumento/${id}`, tipoDoc),
  disable: (id) => api.patch(`/tiposDocumento/${id}`, { estado: false }),
  activate: (id) => api.patch(`/tiposDocumento/${id}`, { estado: true }),
  getInactivos: () => api.get('/tiposDocumento?estado=false'),
};

export default api;