import { api, unwrapData } from './api.js';

export const aiService = {
  async publicChat(payload) {
    const res = await api.post('/ai/public-chat', payload);
    return unwrapData(res);
  },
  async chat(payload) {
    const res = await api.post('/ai/chat', payload);
    return unwrapData(res);
  },
  async sessions() {
    const res = await api.get('/ai/sessions');
    return unwrapData(res);
  },
  async session(id) {
    const res = await api.get(`/ai/sessions/${id}`);
    return unwrapData(res);
  },
};
