import { api } from './api';

export const adminServicesApi = {
  listServices: () => api.get('/api/v1/admin/services').then((r) => r.data.data.services),
  createService: (payload) =>
    api.post('/api/v1/admin/services', payload).then((r) => r.data.data.service),
  updateService: (id, payload) =>
    api.patch(`/api/v1/admin/services/${id}`, payload).then((r) => r.data.data.service),

  listSlots: () => api.get('/api/v1/admin/services/slots').then((r) => r.data.data.slots),
  createSlot: (payload) =>
    api.post('/api/v1/admin/services/slots', payload).then((r) => r.data.data.slot),
  updateSlot: (id, payload) =>
    api.patch(`/api/v1/admin/services/slots/${id}`, payload).then((r) => r.data.data.slot),
  deleteSlot: (id) => api.delete(`/api/v1/admin/services/slots/${id}`).then((r) => r.data)
};
