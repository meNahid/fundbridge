import { api } from './api.js';

export const documentService = {
  async download(document) {
    const res = await api.get(`/documents/${document.id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = document.fileName || `document-${document.id}`;
    link.click();
    URL.revokeObjectURL(url);
  },
  async remove(id) {
    const res = await api.delete(`/documents/${id}`);
    return res.data?.data;
  },
};
