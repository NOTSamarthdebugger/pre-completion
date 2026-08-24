import api from './api';

export const pantryApi = {
  getItems: (params) => api.get('/pantry', { params }),
  getSummary: () => api.get('/pantry/summary'),
  getExpiring: () => api.get('/pantry/expiring'),
  getLowStock: () => api.get('/pantry/low-stock'),
  createItem: (data) => api.post('/pantry', data),
  updateItem: (id, data) => api.put(`/pantry/${id}`, data),
  adjustQuantity: (id, delta) => api.patch(`/pantry/${id}/quantity`, { delta }),
  deleteItem: (id) => api.delete(`/pantry/${id}`),
};
