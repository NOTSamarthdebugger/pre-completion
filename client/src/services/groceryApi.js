import api from './api';

export const groceryApi = {
  getItems: () => api.get('/grocery'),
  createItem: (data) => api.post('/grocery', data),
  updateItem: (id, data) => api.put(`/grocery/${id}`, data),
  togglePurchased: (id) => api.patch(`/grocery/${id}/purchased`),
  deleteItem: (id) => api.delete(`/grocery/${id}`),
  checkoutToPantry: (all = false) => api.post('/grocery/checkout-to-pantry', { all }),
};
