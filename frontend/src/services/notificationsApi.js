import { api } from './api';

export const notificationsApi = {
  listMine: () => api.get('/api/v1/notifications').then((r) => r.data.data),
  markRead: (id) => api.patch(`/api/v1/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch('/api/v1/notifications/read-all').then((r) => r.data)
};
