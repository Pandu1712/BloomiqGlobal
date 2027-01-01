import { api } from './api';

export const adminCrmApi = {
  adminLogin: (payload) => api.post('/api/v1/auth/admin/login', payload).then((r) => r.data.data),
  getAnalytics: () => api.get('/api/v1/admin/crm/analytics').then((r) => r.data.data),

  listLeads: (params) =>
    api.get('/api/v1/admin/crm/leads', { params }).then((r) => r.data.data.leads),
  getLeadDetail: (id) => api.get(`/api/v1/admin/crm/leads/${id}`).then((r) => r.data.data.lead),
  updateLead: (id, payload) =>
    api.patch(`/api/v1/admin/crm/leads/${id}`, payload).then((r) => r.data),
  addLeadActivity: (id, payload) =>
    api.post(`/api/v1/admin/crm/leads/${id}/activities`, payload).then((r) => r.data),
  addFollowUp: (id, payload) =>
    api.post(`/api/v1/admin/crm/leads/${id}/follow-ups`, payload).then((r) => r.data),
  convertLead: (id) => api.post(`/api/v1/admin/crm/leads/${id}/convert`).then((r) => r.data),

  listApplications: () =>
    api.get('/api/v1/admin/crm/applications').then((r) => r.data.data.applications),
  listWorkflowStages: () =>
    api.get('/api/v1/admin/crm/workflow-stages').then((r) => r.data.data.stages),
  updateApplicationStatus: (id, payload) =>
    api.patch(`/api/v1/admin/crm/applications/${id}/status`, payload).then((r) => r.data),
  assignApplicationManager: (id, manager_user_id) =>
    api
      .patch(`/api/v1/admin/crm/applications/${id}/assign`, { manager_user_id })
      .then((r) => r.data),
  createChecklistTask: (appId, payload) =>
    api.post(`/api/v1/admin/crm/applications/${appId}/checklists`, payload).then((r) => r.data),
  notifyOverdueTasks: () =>
    api.post('/api/v1/admin/crm/checklists/notify-overdue').then((r) => r.data),

  listDocuments: () => api.get('/api/v1/admin/crm/documents').then((r) => r.data.data.documents),
  previewDocument: (id) =>
    api.get(`/api/v1/admin/crm/documents/${id}/preview`).then((r) => r.data.data),
  getDocumentVersions: (id) =>
    api.get(`/api/v1/admin/crm/documents/${id}/versions`).then((r) => r.data.data),
  reviewDocument: (id, payload) =>
    api.patch(`/api/v1/admin/crm/documents/${id}/review`, payload).then((r) => r.data),

  listStaff: () => api.get('/api/v1/admin/staff').then((r) => r.data.data.staff),
  createStaff: (payload) => api.post('/api/v1/admin/staff', payload).then((r) => r.data.data.user),
  updateStaffStatus: (id, status) =>
    api.patch(`/api/v1/admin/staff/${id}/status`, { status }).then((r) => r.data),

  listStudents: () => api.get('/api/v1/admin/crm/students').then((r) => r.data.data.students),
  listAppointments: () =>
    api.get('/api/v1/admin/crm/appointments').then((r) => r.data.data.appointments),
  listPayments: () => api.get('/api/v1/admin/crm/payments').then((r) => r.data.data.payments),
  listRefunds: () => api.get('/api/v1/admin/crm/refunds').then((r) => r.data.data.refunds),
  listCoupons: () => api.get('/api/v1/admin/crm/coupons').then((r) => r.data.data.coupons),
  listBanners: () => api.get('/api/v1/admin/cms/banners').then((r) => r.data.data.banners),
  listPermissions: () => api.get('/api/v1/admin/crm/permissions').then((r) => r.data.data),
  listSettings: () => api.get('/api/v1/admin/crm/settings').then((r) => r.data.data.settings),
  upsertSetting: (payload) => api.put('/api/v1/admin/crm/settings', payload).then((r) => r.data),
  listAuditLogs: () => api.get('/api/v1/admin/crm/audit-logs').then((r) => r.data.data.logs)
};
