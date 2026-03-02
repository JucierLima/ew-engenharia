import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:8002'
});

export const clientesAPI = {
  getAll: () => api.get('/api/clientes'),
  create: (data) => api.post('/api/clientes', data),
  update: (id, data) => api.put(`/api/clientes/${id}`, data),
  delete: (id) => api.delete(`/api/clientes/${id}`)
};

export const sitesAPI = {
  getAll: () => api.get('/api/sites'),
  create: (data) => api.post('/api/sites', data),
  update: (id, data) => api.put(`/api/sites/${id}`, data),
  delete: (id) => api.delete(`/api/sites/${id}`)
};

export const aquisicoesAPI = {
  getAll: () => api.get('/api/aquisicoes'),
  create: (data) => api.post('/api/aquisicoes', data),
  update: (id, data) => api.put(`/api/aquisicoes/${id}`, data),
  delete: (id) => api.delete(`/api/aquisicoes/${id}`)
};

export const licenciamentosAPI = {
  getAll: () => api.get('/api/licenciamentos'),
  create: (data) => api.post('/api/licenciamentos', data),
  update: (id, data) => api.put(`/api/licenciamentos/${id}`, data),
  delete: (id) => api.delete(`/api/licenciamentos/${id}`)
};

export const taxasAPI = {
  getAll: () => api.get('/api/taxas'),
  create: (data) => api.post('/api/taxas', data),
  update: (id, data) => api.put(`/api/taxas/${id}`, data),
  delete: (id) => api.delete(`/api/taxas/${id}`)
};

export const financeiroAPI = {
  getAll: () => api.get('/api/financeiro'),
  create: (data) => api.post('/api/financeiro', data),
  update: (id, data) => api.put(`/api/financeiro/${id}`, data),
  delete: (id) => api.delete(`/api/financeiro/${id}`)
};

export const dashboardAPI = {
  getStats: () => api.get('/api/dashboard/stats')
};

export default api;
