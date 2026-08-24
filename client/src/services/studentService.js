import api from './api';

export const studentService = {
  getStudents: async (params = {}) => {
    const res = await api.get('/students', { params });
    return res.data;
  },

  getMyProfile: async () => {
    const res = await api.get('/students/profile/me');
    return res.data;
  },

  updateMyProfile: async (profileData) => {
    const res = await api.put('/students/profile/me', profileData);
    return res.data;
  },

  uploadResume: async (formData) => {
    const res = await api.post('/students/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  getStudentById: async (id) => {
    const res = await api.get(`/students/${id}`);
    return res.data;
  },

  updateStudent: async (id, studentData) => {
    const res = await api.put(`/students/${id}`, studentData);
    return res.data;
  },

  deleteStudent: async (id) => {
    const res = await api.delete(`/students/${id}`);
    return res.data;
  },

  getStudentApplications: async (id) => {
    const res = await api.get(`/students/${id}/applications`);
    return res.data;
  },

  getStudentInterviews: async (id) => {
    const res = await api.get(`/students/${id}/interviews`);
    return res.data;
  },
};
