import { Router } from 'express';
import { PublicController } from '../controllers/public.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  contactMessageSchema,
  freeConsultationSchema,
  newsletterSchema,
  studyEnquirySchema
} from '../validators/public.validator.js';

const router = Router();

router.get('/home', PublicController.getHomeData);
router.get('/countries', PublicController.listCountries);
router.get('/countries/:slug', PublicController.getCountry);
router.get('/universities', PublicController.listUniversities);
router.get('/universities/compare', PublicController.compareUniversities);
router.get('/universities/:slug', PublicController.getUniversity);
router.get('/courses', PublicController.listCourses);
router.get('/courses/:slug', PublicController.getCourse);
router.get('/service-categories', PublicController.listServiceCategories);
router.get('/services', PublicController.listServices);
router.get('/services/:slug', PublicController.getService);
router.get('/scholarships', PublicController.listScholarships);
router.get('/testimonials', PublicController.listTestimonials);
router.get('/blogs', PublicController.listBlogs);
router.get('/blogs/:slug', PublicController.getBlog);
router.get('/faqs', PublicController.listFaqs);
router.get('/pages/:key', PublicController.getPageContent);

router.post('/contact', validateRequest(contactMessageSchema), PublicController.submitContact);
router.post('/newsletter', validateRequest(newsletterSchema), PublicController.subscribeNewsletter);
router.post(
  '/consultations/free',
  validateRequest(freeConsultationSchema),
  PublicController.bookFreeConsultation
);
router.post('/enquiries', validateRequest(studyEnquirySchema), PublicController.submitEnquiry);

export default router;
