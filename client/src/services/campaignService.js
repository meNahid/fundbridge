import { api, unwrapData } from './api.js';
import { cleanParams } from './fundService.js';

export const campaignService = {
  async list(params) {
    const res = await api.get('/campaigns', { params: cleanParams(params) });
    return { items: unwrapData(res), meta: res.data.meta };
  },
  async categories() {
    const res = await api.get('/campaigns/meta/categories');
    return unwrapData(res);
  },
  async detail(id) {
    const res = await api.get(`/campaigns/${id}`);
    return unwrapData(res);
  },
  async create(payload) {
    const res = await api.post('/campaigns', payload);
    return unwrapData(res);
  },
  async update(id, payload) {
    const res = await api.patch(`/campaigns/${id}`, payload);
    return unwrapData(res);
  },
  async submit(id) {
    const res = await api.post(`/campaigns/${id}/submit`);
    return unwrapData(res);
  },
  async review(id, payload) {
    const res = await api.patch(`/campaigns/${id}/review`, payload);
    return unwrapData(res);
  },
  async addUpdate(id, payload) {
    const res = await api.post(`/campaigns/${id}/updates`, payload);
    return unwrapData(res);
  },
  async uploadDocument(id, formData) {
    const res = await api.post(`/campaigns/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapData(res);
  },
  async contribute(id, payload) {
    const res = await api.post(`/campaigns/${id}/contributions`, payload);
    return unwrapData(res);
  },
  async mine() {
    const res = await api.get('/campaigns/me');
    return unwrapData(res);
  },
};
