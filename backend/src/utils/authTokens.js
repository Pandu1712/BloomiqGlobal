import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  COUNSELLOR: 'COUNSELLOR',
  APPLICATION_MANAGER: 'APPLICATION_MANAGER',
  DOCUMENT_VERIFIER: 'DOCUMENT_VERIFIER',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  STUDENT: 'STUDENT'
});

export const STAFF_ROLES = Object.freeze([
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.COUNSELLOR,
  ROLES.APPLICATION_MANAGER,
  ROLES.DOCUMENT_VERIFIER,
  ROLES.FINANCE_MANAGER,
  ROLES.CONTENT_MANAGER
]);

export const AUTH_COOKIE_NAME = 'bloomiq_token';
export const CSRF_COOKIE_NAME = 'bloomiq_csrf';

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, env.BCRYPT_ROUNDS);
}

export async function comparePassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashOpaqueToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signJwtToken({ userId, jti, roles }) {
  return jwt.sign({ sub: String(userId), jti, roles }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN
  });
}

export function verifyJwtToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

export function getCookieOptions({ httpOnly = true, maxAgeMs = 7 * 24 * 60 * 60 * 1000 } = {}) {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: maxAgeMs
  };
}

export function setAuthCookies(res, jwtToken, csrfToken = generateRandomToken(24)) {
  res.cookie(AUTH_COOKIE_NAME, jwtToken, getCookieOptions({ httpOnly: true }));
  res.cookie(CSRF_COOKIE_NAME, csrfToken, getCookieOptions({ httpOnly: false }));
  return csrfToken;
}

export function clearAuthCookies(res) {
  const clearOpts = getCookieOptions({ httpOnly: true, maxAgeMs: 0 });
  res.clearCookie(AUTH_COOKIE_NAME, clearOpts);
  res.clearCookie(CSRF_COOKIE_NAME, getCookieOptions({ httpOnly: false, maxAgeMs: 0 }));
}
