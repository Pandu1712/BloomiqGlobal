import { AdminCatalogueModel } from '../models/adminCatalogue.model.js';
import { AuthModel } from '../models/auth.model.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const AdminCatalogueController = {
  listCountries: asyncHandler(async (_req, res) => {
    const countries = await AdminCatalogueModel.listCountries();
    return sendSuccess(res, { message: 'Admin countries fetched', data: { countries } });
  }),

  createCountry: asyncHandler(async (req, res) => {
    const country = await AdminCatalogueModel.createCountry(req.body);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CATALOGUE_COUNTRY_CREATED',
      entityType: 'countries',
      entityId: country.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendCreated(res, { message: 'Country created', data: { country } });
  }),

  updateCountry: asyncHandler(async (req, res) => {
    const country = await AdminCatalogueModel.updateCountry(req.params.id, req.body);
    if (!country) throw new AppError('Country not found', 404);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CATALOGUE_COUNTRY_UPDATED',
      entityType: 'countries',
      entityId: country.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Country updated', data: { country } });
  }),

  publishCountry: asyncHandler(async (req, res) => {
    const ok = await AdminCatalogueModel.setPublishState({
      table: 'countries',
      id: req.params.id,
      isActive: req.body.is_active
    });
    if (!ok) throw new AppError('Country not found', 404);
    return sendSuccess(res, { message: 'Country publish status updated' });
  }),

  listUniversities: asyncHandler(async (_req, res) => {
    const universities = await AdminCatalogueModel.listUniversities();
    return sendSuccess(res, { message: 'Admin universities fetched', data: { universities } });
  }),

  createUniversity: asyncHandler(async (req, res) => {
    const university = await AdminCatalogueModel.createUniversity(req.body);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CATALOGUE_UNIVERSITY_CREATED',
      entityType: 'universities',
      entityId: university.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendCreated(res, { message: 'University created', data: { university } });
  }),

  updateUniversity: asyncHandler(async (req, res) => {
    const university = await AdminCatalogueModel.updateUniversity(req.params.id, req.body);
    if (!university) throw new AppError('University not found', 404);
    return sendSuccess(res, { message: 'University updated', data: { university } });
  }),

  publishUniversity: asyncHandler(async (req, res) => {
    const ok = await AdminCatalogueModel.setPublishState({
      table: 'universities',
      id: req.params.id,
      isActive: req.body.is_active
    });
    if (!ok) throw new AppError('University not found', 404);
    return sendSuccess(res, { message: 'University publish status updated' });
  }),

  listCourses: asyncHandler(async (_req, res) => {
    const courses = await AdminCatalogueModel.listCourses();
    return sendSuccess(res, { message: 'Admin courses fetched', data: { courses } });
  }),

  createCourse: asyncHandler(async (req, res) => {
    const course = await AdminCatalogueModel.createCourse(req.body);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'CATALOGUE_COURSE_CREATED',
      entityType: 'courses',
      entityId: course.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendCreated(res, { message: 'Course created', data: { course } });
  }),

  updateCourse: asyncHandler(async (req, res) => {
    const course = await AdminCatalogueModel.updateCourse(req.params.id, req.body);
    if (!course) throw new AppError('Course not found', 404);
    return sendSuccess(res, { message: 'Course updated', data: { course } });
  }),

  publishCourse: asyncHandler(async (req, res) => {
    const ok = await AdminCatalogueModel.setPublishState({
      table: 'courses',
      id: req.params.id,
      isActive: req.body.is_active
    });
    if (!ok) throw new AppError('Course not found', 404);
    return sendSuccess(res, { message: 'Course publish status updated' });
  }),

  createIntake: asyncHandler(async (req, res) => {
    const intake = await AdminCatalogueModel.createIntake(req.params.courseId, req.body);
    return sendCreated(res, { message: 'Intake added', data: { intake } });
  }),

  deleteIntake: asyncHandler(async (req, res) => {
    const ok = await AdminCatalogueModel.deleteIntake(req.params.id);
    if (!ok) throw new AppError('Intake not found', 404);
    return sendSuccess(res, { message: 'Intake deleted' });
  }),

  createRequirement: asyncHandler(async (req, res) => {
    const requirement = await AdminCatalogueModel.createRequirement(req.params.courseId, req.body);
    return sendCreated(res, { message: 'Requirement added', data: { requirement } });
  }),

  deleteRequirement: asyncHandler(async (req, res) => {
    const ok = await AdminCatalogueModel.deleteRequirement(req.params.id);
    if (!ok) throw new AppError('Requirement not found', 404);
    return sendSuccess(res, { message: 'Requirement deleted' });
  })
};
