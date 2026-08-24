import api from './api';

export const companyService = {
  getCompanies: async (params = {}) => {
    const res = await api.get('/companies', { params });
    return res.data;
  },

  getMyCompanyProfile: async () => {
    const res = await api.get('/companies/profile/me');
    return res.data;
  },

  updateMyCompanyProfile: async (companyData) => {
    const res = await api.put('/companies/profile/me', companyData);
    return res.data;
  },

  getCompanyById: async (id) => {
    const res = await api.get(`/companies/${id}`);
    return res.data;
  },

  createCompany: async (companyData) => {
    const res = await api.post('/companies', companyData);
    return res.data;
  },

  updateCompany: async (id, companyData) => {
    const res = await api.put(`/companies/${id}`, companyData);
    return res.data;
  },

  toggleVerifyCompany: async (id, verified) => {
    const res = await api.put(`/companies/${id}/verify`, { verified });
    return res.data;
  },

  deleteCompany: async (id) => {
    const res = await api.delete(`/companies/${id}`);
    return res.data;
  },
};
