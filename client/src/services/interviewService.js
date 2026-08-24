import api from './api';

export const interviewService = {
  getInterviews: async (params = {}) => {
    const res = await api.get('/interviews', { params });
    return res.data;
  },

  getInterviewById: async (id) => {
    const res = await api.get(`/interviews/${id}`);
    return res.data;
  },

  createInterview: async (interviewData) => {
    const res = await api.post('/interviews', interviewData);
    return res.data;
  },

  updateInterview: async (id, interviewData) => {
    const res = await api.put(`/interviews/${id}`, interviewData);
    return res.data;
  },

  deleteInterview: async (id) => {
    const res = await api.delete(`/interviews/${id}`);
    return res.data;
  },
};
