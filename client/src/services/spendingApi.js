import api from './api';

export const spendingApi = {
  getSpending: () => api.get('/spending'),
  addPurchase: (data) => api.post('/spending/purchase', data),
};
