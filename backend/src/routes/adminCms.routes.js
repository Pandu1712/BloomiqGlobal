import { Router } from 'express';
import { AdminCmsController } from '../controllers/adminCms.controller.js';
import { authenticate, requirePermissions, requireRoles } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES } from '../utils/authTokens.js';
import {
  bannerCreateSchema,
  bannerUpdateSchema,
  createBlogSchema,
  createFaqSchema,
  createTestimonialSchema,
  featuredToggleSchema,
  pageContentSchema
} from '../validators/public.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER));
router.use(requirePermissions('content.manage'));

router.get('/banners', AdminCmsController.listBanners);
router.post('/banners', validateRequest(bannerCreateSchema), AdminCmsController.createBanner);
router.patch('/banners/:id', validateRequest(bannerUpdateSchema), AdminCmsController.updateBanner);
router.delete('/banners/:id', AdminCmsController.deleteBanner);
router.put('/pages/:key', validateRequest(pageContentSchema), AdminCmsController.updatePageContent);
router.patch('/featured', validateRequest(featuredToggleSchema), AdminCmsController.toggleFeatured);

router.get('/blogs', AdminCmsController.listBlogs);
router.post('/blogs', validateRequest(createBlogSchema), AdminCmsController.createBlog);
router.delete('/blogs/:id', AdminCmsController.deleteBlog);

router.get('/testimonials', AdminCmsController.listTestimonials);
router.post(
  '/testimonials',
  validateRequest(createTestimonialSchema),
  AdminCmsController.createTestimonial
);
router.delete('/testimonials/:id', AdminCmsController.deleteTestimonial);

router.get('/faqs', AdminCmsController.listFaqs);
router.post('/faqs', validateRequest(createFaqSchema), AdminCmsController.createFaq);
router.delete('/faqs/:id', AdminCmsController.deleteFaq);

export default router;
