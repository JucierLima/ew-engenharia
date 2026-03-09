import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001'
});

export const clientesAPI = {
  getAll: () => api.get('/api/clientes'),
  create: (data) => api.post('/api/clientes', data),
  update: (id, data) => api.put(`/api/clientes/${id}`, data),
  delete: (id) => api.delete(`/api/clientes/${id}`)
};

export const sitesAPI = {
  getAll: (q) => api.get('/api/sites', { params: { q } }),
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
  delete: (id) => api.delete(`/api/financeiro/${id}`),
  getSiteCompleto: (siteId) => api.get(`/api/financeiro/site/${siteId}/completo`)
};

export const hunterAPI = {
  getAll: () => api.get('/api/hunter-pagamento'),
  getBySite: (siteId) => api.get(`/api/hunter-pagamento/site/${siteId}`),
  create: (data) => api.post('/api/hunter-pagamento', data),
  update: (id, data) => api.put(`/api/hunter-pagamento/${id}`, data),
  delete: (id) => api.delete(`/api/hunter-pagamento/${id}`)
};

export const custosAdicionaisAPI = {
  getAll: () => api.get('/api/custos-adicionais'),
  getBySite: (siteId) => api.get(`/api/custos-adicionais/site/${siteId}`),
  create: (data) => api.post('/api/custos-adicionais', data),
  update: (id, data) => api.put(`/api/custos-adicionais/${id}`, data),
  delete: (id) => api.delete(`/api/custos-adicionais/${id}`)
};

export const adiantamentosAPI = {
  getAll: () => api.get('/api/adiantamentos'),
  getBySite: (siteId) => api.get(`/api/adiantamentos/site/${siteId}`),
  create: (data) => api.post('/api/adiantamentos', data),
  update: (id, data) => api.put(`/api/adiantamentos/${id}`, data),
  delete: (id) => api.delete(`/api/adiantamentos/${id}`)
};

export const dashboardAPI = {
  getStats: () => api.get('/api/dashboard/stats')
};

export default api;
