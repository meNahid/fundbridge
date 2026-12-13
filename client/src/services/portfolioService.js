import { api, unwrapData } from './api.js';

export const portfolioService = {
  async portfolio() {
    const res = await api.get('/me/portfolio');
    return unwrapData(res);
  },
  async transactions() {
    const res = await api.get('/me/transactions');
    return unwrapData(res);
  },
  async requests() {
    const res = await api.get('/me/investments');
    return unwrapData(res);
  },
  async createRequest(payload) {
    const res = await api.post('/me/investments', payload);
    return unwrapData(res);
  },
  async cancelRequest(id) {
    const res = await api.patch(`/me/investments/${id}/cancel`);
    return unwrapData(res);
  },
  async contributions() {
    const res = await api.get('/me/contributions');
    return unwrapData(res);
  },
  async notifications() {
    const res = await api.get('/me/notifications');
    return unwrapData(res);
  },
  async markNotificationRead(id) {
    const res = await api.patch(`/me/notifications/${id}/read`);
    return unwrapData(res);
  },
  async markAllNotificationsRead() {
    const res = await api.patch('/me/notifications/read-all');
    return unwrapData(res);
  },
  async complaints() {
    const res = await api.get('/me/complaints');
    return unwrapData(res);
  },
  async createComplaint(payload) {
    const res = await api.post('/me/complaints', payload);
    return unwrapData(res);
  },
  reportUrl() {
    return `${api.defaults.baseURL}/me/portfolio/report`;
  },
  async downloadReport() {
    const res = await api.get('/me/portfolio/report', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fundbridge-simulated-portfolio.csv';
    link.click();
    URL.revokeObjectURL(url);
  },
};
