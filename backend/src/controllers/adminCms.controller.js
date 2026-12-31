import { AdminCmsModel } from '../models/adminCms.model.js';
import { AuthModel } from '../models/auth.model.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const AdminCmsController = {
  listBanners: asyncHandler(async (_req, res) => {
    const banners = await AdminCmsModel.listBanners();
    return sendSuccess(res, { message: 'Banners fetched', data: { banners } });
  }),

  createBanner: asyncHandler(async (req, res) => {
    const banner = await AdminCmsModel.createBanner(req.body);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CMS_BANNER_CREATED',
      entityType: 'banners',
      entityId: banner.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendCreated(res, { message: 'Banner created', data: { banner } });
  }),

  updateBanner: asyncHandler(async (req, res) => {
    const banner = await AdminCmsModel.updateBanner(req.params.id, req.body);
    if (!banner) throw new AppError('Banner not found', 404);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CMS_BANNER_UPDATED',
      entityType: 'banners',
      entityId: banner.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Banner updated', data: { banner } });
  }),

  deleteBanner: asyncHandler(async (req, res) => {
    const deleted = await AdminCmsModel.deleteBanner(req.params.id);
    if (!deleted) throw new AppError('Banner not found', 404);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CMS_BANNER_DELETED',
      entityType: 'banners',
      entityId: req.params.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Banner deleted' });
  }),

  updatePageContent: asyncHandler(async (req, res) => {
    await AdminCmsModel.upsertPageContent({
      pageKey: req.params.key,
      contentJson: req.body,
      updatedByUserId: req.user.id
    });
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CMS_PAGE_UPDATED',
      entityType: 'admin_settings',
      entityId: `page.${req.params.key}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Page content updated', data: { content: req.body } });
  }),

  toggleFeatured: asyncHandler(async (req, res) => {
    const updated = await AdminCmsModel.setFeaturedFlag({
      entity: req.body.entity,
      id: req.body.id,
      isFeatured: req.body.is_featured
    });
    if (!updated) throw new AppError('Record not found', 404);
    return sendSuccess(res, { message: 'Featured status updated' });
  }),

  listBlogs: asyncHandler(async (_req, res) => {
    const blogs = await AdminCmsModel.listBlogs();
    return sendSuccess(res, { message: 'Blogs fetched', data: { blogs } });
  }),

  createBlog: asyncHandler(async (req, res) => {
    const blog = await AdminCmsModel.createBlog({ authorUserId: req.user.id, ...req.body });
    return sendCreated(res, { message: 'Blog post created', data: { blog } });
  }),

  deleteBlog: asyncHandler(async (req, res) => {
    const ok = await AdminCmsModel.deleteBlog(Number(req.params.id));
    if (!ok) throw new AppError('Blog post not found', 404);
    return sendSuccess(res, { message: 'Blog post deleted' });
  }),

  listTestimonials: asyncHandler(async (_req, res) => {
    const testimonials = await AdminCmsModel.listTestimonials();
    return sendSuccess(res, { message: 'Testimonials fetched', data: { testimonials } });
  }),

  createTestimonial: asyncHandler(async (req, res) => {
    const testimonial = await AdminCmsModel.createTestimonial(req.body);
    return sendCreated(res, { message: 'Testimonial created', data: { testimonial } });
  }),

  deleteTestimonial: asyncHandler(async (req, res) => {
    const ok = await AdminCmsModel.deleteTestimonial(Number(req.params.id));
    if (!ok) throw new AppError('Testimonial not found', 404);
    return sendSuccess(res, { message: 'Testimonial deleted' });
  }),

  listFaqs: asyncHandler(async (_req, res) => {
    const faqs = await AdminCmsModel.listFaqs();
    return sendSuccess(res, { message: 'FAQs fetched', data: { faqs } });
  }),

  createFaq: asyncHandler(async (req, res) => {
    const faq = await AdminCmsModel.createFaq(req.body);
    return sendCreated(res, { message: 'FAQ created', data: { faq } });
  }),

  deleteFaq: asyncHandler(async (req, res) => {
    const ok = await AdminCmsModel.deleteFaq(Number(req.params.id));
    if (!ok) throw new AppError('FAQ not found', 404);
    return sendSuccess(res, { message: 'FAQ deleted' });
  })
};
