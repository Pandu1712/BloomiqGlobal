import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerStudentSchema,
  resetPasswordSchema,
  sessionIdParamsSchema,
  updateProfileSchema,
  verifyEmailSchema
} from '../validators/auth.validator.js';

const router = Router();

router.get('/csrf-token', AuthController.getCsrfToken);

router.post(
  '/register',
  authLimiter,
  validateRequest(registerStudentSchema),
  AuthController.registerStudent
);
router.post('/login', authLimiter, validateRequest(loginSchema), AuthController.loginStudent);
router.post(
  '/admin/login',
  authLimiter,
  validateRequest(loginSchema),
  AuthController.loginAdminOrStaff
);

router.post('/verify-email', validateRequest(verifyEmailSchema), AuthController.verifyEmail);
router.post(
  '/forgot-password',
  authLimiter,
  validateRequest(forgotPasswordSchema),
  AuthController.forgotPassword
);
router.post(
  '/reset-password',
  authLimiter,
  validateRequest(resetPasswordSchema),
  AuthController.resetPassword
);

router.use(authenticate);

router.post('/logout', AuthController.logout);
router.get('/me', AuthController.getMe);
router.patch('/me/profile', validateRequest(updateProfileSchema), AuthController.updateMyProfile);
router.patch(
  '/change-password',
  validateRequest(changePasswordSchema),
  AuthController.changePassword
);
router.get('/sessions', AuthController.listMySessions);
router.delete(
  '/sessions/:sessionId',
  validateRequest(sessionIdParamsSchema),
  AuthController.revokeMySession
);

export default router;
