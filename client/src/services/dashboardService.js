import api from './api';

export const dashboardService = {
  getAdminDashboard: async () => {
    const res = await api.get('/dashboard/admin');
    return res.data;
  },

  getStudentDashboard: async () => {
    const res = await api.get('/dashboard/student');
    return res.data;
  },

  getRecruiterDashboard: async () => {
    const res = await api.get('/dashboard/recruiter');
    return res.data;
  },
};
