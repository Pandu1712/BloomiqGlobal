import { api } from './api';

export const bookingsApi = {
  getServiceCategories: () =>
    api.get('/api/v1/public/service-categories').then((r) => r.data.data.categories),
  getAvailableSlots: (params) =>
    api.get('/api/v1/bookings/slots', { params }).then((r) => r.data.data.slots),
  validateCoupon: (payload) =>
    api.post('/api/v1/bookings/validate-coupon', payload).then((r) => r.data.data),
  createBooking: (payload) => api.post('/api/v1/bookings', payload).then((r) => r.data)
};
