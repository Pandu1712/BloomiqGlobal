import { api } from './api';

export const authApi = {
  login: (payload) => api.post('/api/v1/auth/login', payload).then((r) => r.data.data),
  register: (payload) => api.post('/api/v1/auth/register', payload).then((r) => r.data),
  logout: () => api.post('/api/v1/auth/logout').then((r) => r.data),
  getMe: () => api.get('/api/v1/auth/me').then((r) => r.data.data.user)
};

export const studentApi = {
  getDashboard: () => api.get('/api/v1/student/dashboard').then((r) => r.data.data),
  getProfile: () => api.get('/api/v1/student/profile').then((r) => r.data.data),
  updateProfile: (payload) => api.put('/api/v1/student/profile', payload).then((r) => r.data.data),
  addEducation: (payload) => api.post('/api/v1/student/education', payload).then((r) => r.data),
  addWorkExperience: (payload) =>
    api.post('/api/v1/student/work-experience', payload).then((r) => r.data),
  addTestScore: (payload) => api.post('/api/v1/student/test-scores', payload).then((r) => r.data),

  listApplications: () =>
    api.get('/api/v1/student/applications').then((r) => r.data.data.applications),
  createApplication: (payload) =>
    api.post('/api/v1/student/applications', payload).then((r) => r.data.data.application),
  submitApplication: (id) =>
    api.post(`/api/v1/student/applications/${id}/submit`).then((r) => r.data),
  getApplicationDetail: (id) =>
    api.get(`/api/v1/student/applications/${id}`).then((r) => r.data.data.application),

  listDocuments: () => api.get('/api/v1/student/documents').then((r) => r.data.data.documents),
  uploadDocument: (formData) =>
    api
      .post('/api/v1/student/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      .then((r) => r.data.data.document),
  getDocumentDownloadUrl: (id) =>
    api.get(`/api/v1/student/documents/${id}/download`).then((r) => r.data.data),

  getPayments: () => api.get('/api/v1/student/payments').then((r) => r.data.data),
  downloadInvoice: (id) =>
    api.get(`/api/v1/student/invoices/${id}/download`).then((r) => r.data.data.invoice)
};
