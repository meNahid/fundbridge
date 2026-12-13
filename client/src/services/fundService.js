import { api, unwrapData } from './api.js';

/** Remove empty filter values so optional enums are not sent as ''. */
export function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  );
}

export const fundService = {
  async list(params) {
    const res = await api.get('/funds', { params: cleanParams(params) });
    return { items: unwrapData(res), meta: res.data.meta };
  },
  async filters() {
    const res = await api.get('/funds/meta/filters');
    return unwrapData(res);
  },
  async detail(id) {
    const res = await api.get(`/funds/${id}`);
    return unwrapData(res);
  },
  async nav(id, range = '1Y') {
    const res = await api.get(`/funds/${id}/nav`, { params: { range } });
    return unwrapData(res);
  },
  async compare(ids) {
    const res = await api.get('/funds/compare', { params: { ids: ids.join(',') } });
    return unwrapData(res);
  },
  async watchlist() {
    const res = await api.get('/funds/me/watchlist');
    return unwrapData(res);
  },
  async addWatch(fundId) {
    const res = await api.post('/funds/me/watchlist', { fundId });
    return unwrapData(res);
  },
  async removeWatch(fundId) {
    const res = await api.delete(`/funds/me/watchlist/${fundId}`);
    return unwrapData(res);
  },
  async create(payload) {
    const res = await api.post('/funds', payload);
    return unwrapData(res);
  },
  async update(id, payload) {
    const res = await api.patch(`/funds/${id}`, payload);
    return unwrapData(res);
  },
  async addNav(id, payload) {
    const res = await api.post(`/funds/${id}/nav`, payload);
    return unwrapData(res);
  },
  async uploadDocument(id, formData) {
    const res = await api.post(`/funds/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapData(res);
  },
};
