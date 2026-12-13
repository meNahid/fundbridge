import { api, unwrapData } from './api.js';
import { cleanParams } from './fundService.js';

export const adminService = {
  async stats() {
    const res = await api.get('/admin/stats');
    return unwrapData(res);
  },
  async users(params) {
    const res = await api.get('/admin/users', { params: cleanParams(params) });
    return { items: unwrapData(res), meta: res.data.meta };
  },
  async changeRole(id, role) {
    const res = await api.patch(`/admin/users/${id}/role`, { role });
    return unwrapData(res);
  },
  async changeStatus(id, status) {
    const res = await api.patch(`/admin/users/${id}/status`, { status });
    return unwrapData(res);
  },
  async assignFundManager(id, payload) {
    const res = await api.patch(`/admin/users/${id}/fund-manager`, payload);
    return unwrapData(res);
  },
  async organizers() {
    const res = await api.get('/admin/organizers');
    return unwrapData(res);
  },
  async verifyOrganizer(id, payload) {
    const res = await api.patch(`/admin/organizers/${id}/verify`, payload);
    return unwrapData(res);
  },
  async auditLogs(params) {
    const res = await api.get('/admin/audit-logs', { params: cleanParams(params) });
    return { items: unwrapData(res), meta: res.data.meta };
  },
  async reviewCampaigns(params) {
    const res = await api.get('/admin/campaigns', { params: cleanParams(params) });
    return { items: unwrapData(res), meta: res.data.meta };
  },
  async investments(params) {
    const res = await api.get('/admin/investments', { params: cleanParams(params) });
    return unwrapData(res);
  },
  async decideInvestment(id, payload) {
    const res = await api.patch(`/admin/investments/${id}`, payload);
    return unwrapData(res);
  },
  async complaints(params) {
    const res = await api.get('/admin/complaints', { params: cleanParams(params) });
    return unwrapData(res);
  },
  async resolveComplaint(id, payload) {
    const res = await api.patch(`/admin/complaints/${id}`, payload);
    return unwrapData(res);
  },
};
