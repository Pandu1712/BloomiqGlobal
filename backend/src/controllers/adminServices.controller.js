import { AdminServicesModel } from '../models/adminServices.model.js';
import { AuthModel } from '../models/auth.model.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const AdminServicesController = {
  listServices: asyncHandler(async (_req, res) => {
    const services = await AdminServicesModel.listServices();
    return sendSuccess(res, { message: 'Admin services fetched', data: { services } });
  }),

  createService: asyncHandler(async (req, res) => {
    const service = await AdminServicesModel.createService(req.body);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'SERVICE_CREATED',
      entityType: 'services',
      entityId: service.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendCreated(res, { message: 'Service created', data: { service } });
  }),

  updateService: asyncHandler(async (req, res) => {
    const service = await AdminServicesModel.updateService(req.params.id, req.body);
    if (!service) throw new AppError('Service not found', 404);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'SERVICE_UPDATED',
      entityType: 'services',
      entityId: service.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Service updated', data: { service } });
  }),

  listSlots: asyncHandler(async (_req, res) => {
    const slots = await AdminServicesModel.listSlots();
    return sendSuccess(res, { message: 'Appointment slots fetched', data: { slots } });
  }),

  createSlot: asyncHandler(async (req, res) => {
    const slot = await AdminServicesModel.createSlot(req.body);
    return sendCreated(res, { message: 'Appointment slot created', data: { slot } });
  }),

  updateSlot: asyncHandler(async (req, res) => {
    const slot = await AdminServicesModel.updateSlot(req.params.id, req.body);
    if (!slot) throw new AppError('Appointment slot not found', 404);
    return sendSuccess(res, { message: 'Appointment slot updated', data: { slot } });
  }),

  deleteSlot: asyncHandler(async (req, res) => {
    const deleted = await AdminServicesModel.deleteSlot(req.params.id);
    if (!deleted) {
      throw new AppError('Cannot delete slot (not found or already has bookings)', 400);
    }
    return sendSuccess(res, { message: 'Appointment slot deleted' });
  })
};
