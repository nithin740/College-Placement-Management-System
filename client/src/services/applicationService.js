import api from './api';

export const applicationService = {
  applyForJob: async (jobId) => {
    const res = await api.post('/applications', { jobId });
    return res.data;
  },

  getApplications: async (params = {}) => {
    const res = await api.get('/applications', { params });
    return res.data;
  },

  getApplicationById: async (id) => {
    const res = await api.get(`/applications/${id}`);
    return res.data;
  },

  updateStatus: async (id, statusData) => {
    const res = await api.put(`/applications/${id}/status`, statusData);
    return res.data;
  },

  withdrawApplication: async (id) => {
    const res = await api.put(`/applications/${id}/withdraw`);
    return res.data;
  },

  deleteApplication: async (id) => {
    const res = await api.delete(`/applications/${id}`);
    return res.data;
  },
};
