import { api, unwrapData } from './api.js';

export const authService = {
  async register(payload) {
    const res = await api.post('/auth/register', payload);
    return unwrapData(res);
  },
  async login(payload) {
    const res = await api.post('/auth/login', payload);
    return unwrapData(res);
  },
  async me() {
    const res = await api.get('/auth/me');
    return unwrapData(res);
  },
  async updateMe(payload) {
    const res = await api.patch('/auth/me', payload);
    return unwrapData(res);
  },
};
