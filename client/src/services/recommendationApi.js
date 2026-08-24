import api from './api';

export const recommendationApi = {
  getRecommendations: () => api.get('/recommendations'),
  generate: () => api.post('/recommendations/generate'),
  accept: (id) => api.post(`/recommendations/${id}/accept`),
  dismiss: (id) => api.post(`/recommendations/${id}/dismiss`),
  smartPair: (itemName) => api.post('/recommendations/smart-pair', { itemName }),
  getHealthyAlternatives: () => api.get('/recommendations/healthy-alternatives'),
};
