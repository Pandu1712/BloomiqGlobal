import { AuthService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const AdminStaffController = {
  listStaff: asyncHandler(async (_req, res) => {
    const staff = await AuthService.listStaff();
    return sendSuccess(res, { message: 'Staff list fetched', data: { staff } });
  }),

  createStaff: asyncHandler(async (req, res) => {
    const staffUser = await AuthService.createStaff({
      actor: req.user,
      payload: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendCreated(res, {
      message: 'Staff account created successfully',
      data: { user: staffUser }
    });
  }),

  updateStaffStatus: asyncHandler(async (req, res) => {
    const updatedUser = await AuthService.updateStaffStatus({
      actor: req.user,
      targetUserId: req.params.id,
      status: req.body.status,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, {
      message: 'Staff status updated successfully',
      data: { user: updatedUser }
    });
  }),

  revokeAnySession: asyncHandler(async (req, res) => {
    await AuthService.revokeSession({
      sessionId: req.params.sessionId,
      userId: null,
      actorUserId: req.user.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'User session revoked by administrator' });
  })
};
