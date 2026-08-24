import api from './api';

export const reportService = {
  getPlacementReports: async (params = {}) => {
    const res = await api.get('/reports/overview', { params });
    return res.data;
  },
};
