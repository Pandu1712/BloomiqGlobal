import crypto from 'node:crypto';
import { AuthModel } from '../models/auth.model.js';
import { AppError } from '../middlewares/errorHandler.js';
import {
  ROLES,
  STAFF_ROLES,
  comparePassword,
  generateRandomToken,
  hashOpaqueToken,
  hashPassword,
  signJwtToken
} from '../utils/authTokens.js';
import { sendMail } from '../utils/mailer.js';
import { env } from '../config/env.js';

function getSessionExpiryDate() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

export const AuthService = {
  async registerStudent({ full_name, email, phone, password }) {
    const existing = await AuthModel.findUserForAuthByEmail(email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const passwordHash = await hashPassword(password);
    const rawToken = generateRandomToken(32);
    const verificationTokenHash = hashOpaqueToken(rawToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const created = await AuthModel.createStudentAccount({
      fullName: full_name,
      email,
      phone,
      passwordHash,
      verificationTokenHash,
      expiresAt
    });

    await sendMail({
      to: email,
      subject: 'Verify your BloomIQ Global account',
      text: `Welcome to BloomIQ Global! Verify your email using token: ${rawToken}`,
      html: `<p>Welcome to BloomIQ Global!</p><p>Verify your email using token: <strong>${rawToken}</strong></p>`
    });

    return {
      user: {
        id: created.id,
        uuid: created.uuid,
        full_name,
        email,
        status: 'pending_verification',
        roles: [ROLES.STUDENT]
      },
      ...(env.NODE_ENV === 'test' ? { verificationToken: rawToken } : {})
    };
  },

  async login({ email, password, ipAddress, userAgent, requireStaff = false }) {
    const userAuth = await AuthModel.findUserForAuthByEmail(email);
    if (!userAuth) {
      throw new AppError('Invalid email or password', 401);
    }

    const passwordValid = await comparePassword(password, userAuth.password_hash);
    if (!passwordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    if (userAuth.status === 'pending_verification') {
      throw new AppError('Please verify your email address before logging in', 403);
    }

    if (userAuth.status !== 'active') {
      throw new AppError(`Account is ${userAuth.status}`, 403);
    }

    const userWithAccess = await AuthModel.findUserWithAccessById(userAuth.id);
    if (!userWithAccess) {
      throw new AppError('Account not found', 401);
    }

    const isStaff = userWithAccess.roles.some((r) => STAFF_ROLES.includes(r));
    if (requireStaff && !isStaff) {
      throw new AppError('Forbidden: staff or admin role required', 403);
    }

    const jti = crypto.randomUUID();
    const expiresAt = getSessionExpiryDate();
    await AuthModel.createSession({
      userId: userWithAccess.id,
      jti,
      ipAddress,
      userAgent,
      expiresAt
    });

    if (requireStaff) {
      await AuthModel.recordAuditLog({
        actorUserId: userWithAccess.id,
        action: 'STAFF_LOGIN',
        entityType: 'users',
        entityId: userWithAccess.id,
        ipAddress,
        userAgent
      });
    }

    const jwtToken = signJwtToken({
      userId: userWithAccess.id,
      jti,
      roles: userWithAccess.roles
    });

    return { user: userWithAccess, jwtToken };
  },

  async logout({ jti }) {
    if (jti) {
      await AuthModel.revokeSessionByJti(jti);
    }
  },

  async verifyEmail({ token }) {
    const tokenHash = hashOpaqueToken(token);
    const userId = await AuthModel.verifyEmailByTokenHash(tokenHash);
    if (!userId) {
      throw new AppError('Invalid or expired email verification token', 400);
    }
    return { userId };
  },

  async forgotPassword({ email }) {
    const user = await AuthModel.findUserForAuthByEmail(email);
    if (!user) {
      return { sent: true };
    }

    const rawToken = generateRandomToken(32);
    const tokenHash = hashOpaqueToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await AuthModel.createPasswordReset({
      userId: user.id,
      tokenHash,
      expiresAt
    });

    await sendMail({
      to: email,
      subject: 'Reset your BloomIQ Global password',
      text: `Use this password reset token within 1 hour: ${rawToken}`,
      html: `<p>Use this password reset token within 1 hour: <strong>${rawToken}</strong></p>`
    });

    return {
      sent: true,
      ...(env.NODE_ENV === 'test' ? { resetToken: rawToken } : {})
    };
  },

  async resetPassword({ token, password }) {
    const tokenHash = hashOpaqueToken(token);
    const newPasswordHash = await hashPassword(password);
    const userId = await AuthModel.resetPasswordByTokenHash({ tokenHash, newPasswordHash });
    if (!userId) {
      throw new AppError('Invalid or expired password reset token', 400);
    }
    return { userId };
  },

  async updateProfile({ userId, full_name, phone }) {
    await AuthModel.updateUserProfile(userId, { fullName: full_name, phone });
    return AuthModel.findUserWithAccessById(userId);
  },

  async changePassword({ userId, current_password, new_password, currentJti }) {
    const currentHash = await AuthModel.getUserPasswordHashById(userId);
    if (!currentHash) {
      throw new AppError('Account not found', 404);
    }

    const matches = await comparePassword(current_password, currentHash);
    if (!matches) {
      throw new AppError('Current password is incorrect', 400);
    }

    const newPasswordHash = await hashPassword(new_password);
    await AuthModel.updateUserPassword({
      userId,
      newPasswordHash,
      keepJti: currentJti
    });
  },

  async listSessions({ userId }) {
    return AuthModel.listUserSessions(userId);
  },

  async revokeSession({ sessionId, userId = null, actorUserId, ipAddress, userAgent }) {
    const revoked = await AuthModel.revokeSessionById({ sessionId, userId });
    if (!revoked) {
      throw new AppError('Active session not found', 404);
    }
    await AuthModel.recordAuditLog({
      actorUserId,
      action: 'SESSION_REVOKED',
      entityType: 'user_sessions',
      entityId: sessionId,
      ipAddress,
      userAgent
    });
  },

  async listStaff() {
    return AuthModel.listStaffUsers();
  },

  async createStaff({ actor, payload, ipAddress, userAgent }) {
    const isSuperAdmin = actor.roles.includes(ROLES.SUPER_ADMIN);
    if ((payload.role === ROLES.SUPER_ADMIN || payload.role === ROLES.ADMIN) && !isSuperAdmin) {
      throw new AppError('Forbidden: only SUPER_ADMIN can assign ADMIN or SUPER_ADMIN roles', 403);
    }

    const existing = await AuthModel.findUserForAuthByEmail(payload.email);
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const passwordHash = await hashPassword(payload.password);
    const created = await AuthModel.createStaffOrAdminAccount({
      fullName: payload.full_name,
      email: payload.email,
      phone: payload.phone,
      passwordHash,
      roleSlug: payload.role,
      createdByUserId: actor.id
    });

    await AuthModel.recordAuditLog({
      actorUserId: actor.id,
      action: 'STAFF_CREATED',
      entityType: 'users',
      entityId: created.id,
      newValues: { email: payload.email, role: payload.role },
      ipAddress,
      userAgent
    });

    return AuthModel.findUserWithAccessById(created.id);
  },

  async updateStaffStatus({ actor, targetUserId, status, ipAddress, userAgent }) {
    if (actor.id === targetUserId) {
      throw new AppError('You cannot change your own account status', 400);
    }

    const target = await AuthModel.findUserWithAccessById(targetUserId);
    if (!target) {
      throw new AppError('Staff user not found', 404);
    }

    if (target.roles.includes(ROLES.SUPER_ADMIN) && !actor.roles.includes(ROLES.SUPER_ADMIN)) {
      throw new AppError('Forbidden: cannot modify SUPER_ADMIN account', 403);
    }

    await AuthModel.updateUserStatus({ userId: targetUserId, status });

    await AuthModel.recordAuditLog({
      actorUserId: actor.id,
      action: 'STAFF_STATUS_UPDATED',
      entityType: 'users',
      entityId: targetUserId,
      oldValues: { status: target.status },
      newValues: { status },
      ipAddress,
      userAgent
    });

    return AuthModel.findUserWithAccessById(targetUserId);
  }
};
