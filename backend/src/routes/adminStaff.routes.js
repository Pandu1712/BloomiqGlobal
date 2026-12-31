import { Router } from 'express';
import { AdminStaffController } from '../controllers/adminStaff.controller.js';
import { authenticate, requirePermissions, requireRoles } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES } from '../utils/authTokens.js';
import {
  createStaffSchema,
  sessionIdParamsSchema,
  updateStaffStatusSchema
} from '../validators/auth.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN));

router.get('/staff', requirePermissions('users.manage'), AdminStaffController.listStaff);
router.post(
  '/staff',
  requirePermissions('users.manage'),
  validateRequest(createStaffSchema),
  AdminStaffController.createStaff
);
router.patch(
  '/staff/:id/status',
  requirePermissions('users.manage'),
  validateRequest(updateStaffStatusSchema),
  AdminStaffController.updateStaffStatus
);
router.delete(
  '/sessions/:sessionId',
  requirePermissions('sessions.manage'),
  validateRequest(sessionIdParamsSchema),
  AdminStaffController.revokeAnySession
);

export default router;
