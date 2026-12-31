import { AuthModel } from '../models/auth.model.js';
import { AUTH_COOKIE_NAME, verifyJwtToken } from '../utils/authTokens.js';
import { AppError } from './errorHandler.js';

/**
 * Verifies HTTP-only JWT cookie, active DB session, and user account status.
 */
export async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return next(new AppError('Authentication required', 401));
    }

    let decoded;
    try {
      decoded = verifyJwtToken(token);
    } catch {
      return next(new AppError('Invalid or expired authentication token', 401));
    }

    const session = await AuthModel.findActiveSessionByJti(decoded.jti);
    if (!session) {
      return next(new AppError('Session has been revoked or expired', 401));
    }

    const user = await AuthModel.findUserWithAccessById(Number(decoded.sub));
    if (!user || user.deleted_at) {
      return next(new AppError('Account not found', 401));
    }

    if (user.status !== 'active') {
      return next(new AppError(`Account is ${user.status}`, 403));
    }

    req.user = user;
    req.session = { id: session.id, jti: session.jti };
    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Ensures the authenticated user holds at least one of the allowed roles.
 */
export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    const hasRole = req.user.roles.some((role) => allowedRoles.includes(role));
    if (!hasRole) {
      return next(new AppError('Forbidden: insufficient role privileges', 403));
    }

    return next();
  };
}

/**
 * Ensures the authenticated user holds all required permissions (SUPER_ADMIN bypasses).
 */
export function requirePermissions(...requiredPermissions) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (req.user.roles.includes('SUPER_ADMIN')) {
      return next();
    }

    const hasAll = requiredPermissions.every((perm) => req.user.permissions.includes(perm));
    if (!hasAll) {
      return next(new AppError('Forbidden: missing required permissions', 403));
    }

    return next();
  };
}
