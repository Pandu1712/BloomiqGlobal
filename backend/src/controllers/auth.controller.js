import { AuthService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';
import {
  CSRF_COOKIE_NAME,
  clearAuthCookies,
  generateRandomToken,
  getCookieOptions,
  setAuthCookies
} from '../utils/authTokens.js';

export const AuthController = {
  getCsrfToken: asyncHandler(async (_req, res) => {
    const csrfToken = generateRandomToken(24);
    res.cookie(CSRF_COOKIE_NAME, csrfToken, getCookieOptions({ httpOnly: false }));
    return sendSuccess(res, { message: 'CSRF token issued', data: { csrfToken } });
  }),

  registerStudent: asyncHandler(async (req, res) => {
    const result = await AuthService.registerStudent(req.body);
    return sendCreated(res, {
      message: 'Registration successful. Please verify your email address.',
      data: result
    });
  }),

  loginStudent: asyncHandler(async (req, res) => {
    const { user, jwtToken } = await AuthService.login({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      requireStaff: false
    });
    const csrfToken = setAuthCookies(res, jwtToken);
    return sendSuccess(res, {
      message: 'Login successful',
      data: { user, csrfToken }
    });
  }),

  loginAdminOrStaff: asyncHandler(async (req, res) => {
    const { user, jwtToken } = await AuthService.login({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      requireStaff: true
    });
    const csrfToken = setAuthCookies(res, jwtToken);
    return sendSuccess(res, {
      message: 'Staff login successful',
      data: { user, csrfToken }
    });
  }),

  logout: asyncHandler(async (req, res) => {
    await AuthService.logout({ jti: req.session?.jti });
    clearAuthCookies(res);
    return sendSuccess(res, { message: 'Logged out successfully' });
  }),

  verifyEmail: asyncHandler(async (req, res) => {
    const token = req.body?.token || req.query?.token;
    await AuthService.verifyEmail({ token });
    return sendSuccess(res, { message: 'Email verified successfully' });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const result = await AuthService.forgotPassword(req.body);
    return sendSuccess(res, {
      message: 'If an account exists for that email, password reset instructions have been sent.',
      data: result
    });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await AuthService.resetPassword(req.body);
    return sendSuccess(res, { message: 'Password reset successful. Please log in.' });
  }),

  getMe: asyncHandler(async (req, res) => {
    return sendSuccess(res, {
      message: 'Authenticated user profile',
      data: { user: req.user }
    });
  }),

  updateMyProfile: asyncHandler(async (req, res) => {
    const user = await AuthService.updateProfile({
      userId: req.user.id,
      ...req.body
    });
    return sendSuccess(res, {
      message: 'Profile updated successfully',
      data: { user }
    });
  }),

  changePassword: asyncHandler(async (req, res) => {
    await AuthService.changePassword({
      userId: req.user.id,
      currentJti: req.session?.jti,
      ...req.body
    });
    return sendSuccess(res, { message: 'Password changed successfully' });
  }),

  listMySessions: asyncHandler(async (req, res) => {
    const sessions = await AuthService.listSessions({ userId: req.user.id });
    return sendSuccess(res, {
      message: 'Active and recent sessions',
      data: { sessions }
    });
  }),

  revokeMySession: asyncHandler(async (req, res) => {
    await AuthService.revokeSession({
      sessionId: req.params.sessionId,
      userId: req.user.id,
      actorUserId: req.user.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Session revoked successfully' });
  })
};
