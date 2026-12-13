import { api, unwrapData } from './api.js';

export const publicService = {
  async overview() {
    const res = await api.get('/public/overview');
    return unwrapData(res);
  },
  async amcs() {
    const res = await api.get('/public/amcs');
    return unwrapData(res);
  },
  async amcDetail(id) {
    const res = await api.get(`/public/amcs/${id}`);
    return unwrapData(res);
  },
  async subscribeNewsletter(email, source = 'footer') {
    const res = await api.post('/public/newsletter', { email, source });
    return unwrapData(res);
  },
};

export default publicService;
