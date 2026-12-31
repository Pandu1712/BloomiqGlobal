import { PublicModel } from '../models/public.model.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendPaginated, sendSuccess } from '../utils/apiResponse.js';

export const PublicController = {
  getHomeData: asyncHandler(async (_req, res) => {
    const [
      banners,
      countries,
      universities,
      coursesRes,
      services,
      testimonials,
      scholarships,
      settings
    ] = await Promise.all([
      PublicModel.getActiveBanners(),
      PublicModel.listCountries({ featuredOnly: true }),
      PublicModel.listUniversities({ featuredOnly: true, page: 1, limit: 6 }),
      PublicModel.listCourses({ page: 1, limit: 6 }),
      PublicModel.listServices({ featuredOnly: true }),
      PublicModel.listTestimonials({ featuredOnly: true }),
      PublicModel.listScholarships(),
      PublicModel.getPublicSettings()
    ]);

    return sendSuccess(res, {
      message: 'Home data fetched',
      data: {
        banners,
        countries,
        universities: universities.items,
        courses: coursesRes.items,
        services,
        testimonials,
        scholarships: scholarships.slice(0, 4),
        settings
      }
    });
  }),

  listCountries: asyncHandler(async (req, res) => {
    const countries = await PublicModel.listCountries({
      q: req.query.q,
      region: req.query.region
    });
    return sendSuccess(res, { message: 'Countries fetched', data: { countries } });
  }),

  compareUniversities: asyncHandler(async (req, res) => {
    const slugs = String(req.query.slugs || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    const universities = await PublicModel.compareUniversities(slugs);
    return sendSuccess(res, { message: 'University comparison fetched', data: { universities } });
  }),

  getCountry: asyncHandler(async (req, res) => {
    const country = await PublicModel.getCountryBySlug(req.params.slug);
    if (!country) throw new AppError('Country not found', 404);
    return sendSuccess(res, { message: 'Country fetched', data: { country } });
  }),

  listUniversities: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const { items, total } = await PublicModel.listUniversities({
      countrySlug: req.query.country,
      q: req.query.q,
      partner: req.query.partner,
      page,
      limit
    });
    return sendPaginated(res, { message: 'Universities fetched', data: items, page, limit, total });
  }),

  getUniversity: asyncHandler(async (req, res) => {
    const university = await PublicModel.getUniversityBySlug(req.params.slug);
    if (!university) throw new AppError('University not found', 404);
    return sendSuccess(res, { message: 'University fetched', data: { university } });
  }),

  listCourses: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const { items, total } = await PublicModel.listCourses({
      countrySlug: req.query.country,
      universitySlug: req.query.university,
      level: req.query.level,
      subject: req.query.subject,
      minTuition: req.query.minTuition,
      maxTuition: req.query.maxTuition,
      intake: req.query.intake,
      q: req.query.q,
      page,
      limit
    });
    return sendPaginated(res, { message: 'Courses fetched', data: items, page, limit, total });
  }),

  getCourse: asyncHandler(async (req, res) => {
    const course = await PublicModel.getCourseBySlug(req.params.slug);
    if (!course) throw new AppError('Course not found', 404);
    return sendSuccess(res, { message: 'Course fetched', data: { course } });
  }),

  listServiceCategories: asyncHandler(async (_req, res) => {
    const categories = await PublicModel.listServiceCategories();
    return sendSuccess(res, { message: 'Service categories fetched', data: { categories } });
  }),

  listServices: asyncHandler(async (_req, res) => {
    const services = await PublicModel.listServices();
    return sendSuccess(res, { message: 'Services fetched', data: { services } });
  }),

  getService: asyncHandler(async (req, res) => {
    const service = await PublicModel.getServiceBySlug(req.params.slug);
    if (!service) throw new AppError('Service not found', 404);
    return sendSuccess(res, { message: 'Service fetched', data: { service } });
  }),

  listScholarships: asyncHandler(async (_req, res) => {
    const scholarships = await PublicModel.listScholarships();
    return sendSuccess(res, { message: 'Scholarships fetched', data: { scholarships } });
  }),

  listTestimonials: asyncHandler(async (_req, res) => {
    const testimonials = await PublicModel.listTestimonials();
    return sendSuccess(res, { message: 'Testimonials fetched', data: { testimonials } });
  }),

  listBlogs: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 9));
    const { items, total } = await PublicModel.listBlogs({ page, limit });
    return sendPaginated(res, { message: 'Blog posts fetched', data: items, page, limit, total });
  }),

  getBlog: asyncHandler(async (req, res) => {
    const post = await PublicModel.getBlogBySlug(req.params.slug);
    if (!post) throw new AppError('Blog post not found', 404);
    return sendSuccess(res, { message: 'Blog post fetched', data: { post } });
  }),

  listFaqs: asyncHandler(async (_req, res) => {
    const faqs = await PublicModel.listFaqs();
    return sendSuccess(res, { message: 'FAQs fetched', data: { faqs } });
  }),

  getPageContent: asyncHandler(async (req, res) => {
    const record = await PublicModel.getPageContent(req.params.key);
    const content = record?.setting_value ? JSON.parse(record.setting_value) : null;
    return sendSuccess(res, { message: 'Page content fetched', data: { content } });
  }),

  submitContact: asyncHandler(async (req, res) => {
    const id = await PublicModel.createContactMessage(req.body);
    return sendCreated(res, {
      message: 'Thank you for contacting BloomIQ Global. Our team will respond shortly.',
      data: { id }
    });
  }),

  subscribeNewsletter: asyncHandler(async (req, res) => {
    await PublicModel.subscribeNewsletter(req.body);
    return sendCreated(res, { message: 'Subscribed to BloomIQ Global updates.' });
  }),

  bookFreeConsultation: asyncHandler(async (req, res) => {
    const result = await PublicModel.createFreeConsultation(req.body);
    return sendCreated(res, {
      message: 'Your free consultation request has been booked.',
      data: result
    });
  }),

  submitEnquiry: asyncHandler(async (req, res) => {
    const result = await PublicModel.createStudyEnquiry(req.body);
    return sendCreated(res, {
      message: 'Your study abroad enquiry has been submitted.',
      data: result
    });
  })
};
