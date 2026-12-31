import { api } from './api';

export const adminCatalogueApi = {
  listCountries: () =>
    api.get('/api/v1/admin/catalogue/countries').then((r) => r.data.data.countries),
  createCountry: (payload) =>
    api.post('/api/v1/admin/catalogue/countries', payload).then((r) => r.data.data.country),
  publishCountry: (id, is_active) =>
    api.patch(`/api/v1/admin/catalogue/countries/${id}/publish`, { is_active }).then((r) => r.data),

  listUniversities: () =>
    api.get('/api/v1/admin/catalogue/universities').then((r) => r.data.data.universities),
  createUniversity: (payload) =>
    api.post('/api/v1/admin/catalogue/universities', payload).then((r) => r.data.data.university),
  publishUniversity: (id, is_active) =>
    api
      .patch(`/api/v1/admin/catalogue/universities/${id}/publish`, { is_active })
      .then((r) => r.data),

  listCourses: () => api.get('/api/v1/admin/catalogue/courses').then((r) => r.data.data.courses),
  createCourse: (payload) =>
    api.post('/api/v1/admin/catalogue/courses', payload).then((r) => r.data.data.course),
  publishCourse: (id, is_active) =>
    api.patch(`/api/v1/admin/catalogue/courses/${id}/publish`, { is_active }).then((r) => r.data)
};
