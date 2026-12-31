import { api } from './api';

export const publicApi = {
  getHomeData: () => api.get('/api/v1/public/home').then((r) => r.data.data),
  getCountries: (params) =>
    api.get('/api/v1/public/countries', { params }).then((r) => r.data.data.countries),
  getCountryBySlug: (slug) =>
    api.get(`/api/v1/public/countries/${slug}`).then((r) => r.data.data.country),
  getUniversities: (params) =>
    api.get('/api/v1/public/universities', { params }).then((r) => r.data),
  compareUniversities: (slugs) =>
    api
      .get('/api/v1/public/universities/compare', { params: { slugs: slugs.join(',') } })
      .then((r) => r.data.data.universities),
  getUniversityBySlug: (slug) =>
    api.get(`/api/v1/public/universities/${slug}`).then((r) => r.data.data.university),
  getCourses: (params) => api.get('/api/v1/public/courses', { params }).then((r) => r.data),
  getCourseBySlug: (slug) =>
    api.get(`/api/v1/public/courses/${slug}`).then((r) => r.data.data.course),
  getServices: () => api.get('/api/v1/public/services').then((r) => r.data.data.services),
  getServiceBySlug: (slug) =>
    api.get(`/api/v1/public/services/${slug}`).then((r) => r.data.data.service),
  getScholarships: () =>
    api.get('/api/v1/public/scholarships').then((r) => r.data.data.scholarships),
  getTestimonials: () =>
    api.get('/api/v1/public/testimonials').then((r) => r.data.data.testimonials),
  getBlogs: (params) => api.get('/api/v1/public/blogs', { params }).then((r) => r.data),
  getBlogBySlug: (slug) => api.get(`/api/v1/public/blogs/${slug}`).then((r) => r.data.data.post),
  getFaqs: () => api.get('/api/v1/public/faqs').then((r) => r.data.data.faqs),
  getPageContent: (key) => api.get(`/api/v1/public/pages/${key}`).then((r) => r.data.data.content),
  submitContact: (payload) => api.post('/api/v1/public/contact', payload).then((r) => r.data),
  subscribeNewsletter: (payload) =>
    api.post('/api/v1/public/newsletter', payload).then((r) => r.data),
  bookFreeConsultation: (payload) =>
    api.post('/api/v1/public/consultations/free', payload).then((r) => r.data),
  submitEnquiry: (payload) => api.post('/api/v1/public/enquiries', payload).then((r) => r.data)
};

export const favouritesApi = {
  list: () => api.get('/api/v1/favourites').then((r) => r.data.data.favourites),
  add: (entity_type, entity_id) =>
    api.post('/api/v1/favourites', { entity_type, entity_id }).then((r) => r.data),
  remove: (entity_type, entity_id) =>
    api.delete(`/api/v1/favourites/${entity_type}/${entity_id}`).then((r) => r.data)
};
