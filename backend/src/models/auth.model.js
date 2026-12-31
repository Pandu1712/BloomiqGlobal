import crypto from 'node:crypto';
import { pool, withTransaction } from '../config/db.js';

export const AuthModel = {
  async findUserForAuthByEmail(email) {
    const [rows] = await pool.query(
      `SELECT id, uuid, full_name, email, phone, password_hash, status, is_email_verified, deleted_at
       FROM users
       WHERE email = ? AND deleted_at IS NULL
       LIMIT 1`,
      [email]
    );
    return rows[0] || null;
  },

  async findUserWithAccessById(userId) {
    const [users] = await pool.query(
      `SELECT id, uuid, full_name, email, phone, status, is_email_verified, email_verified_at, last_login_at, created_at, deleted_at
       FROM users
       WHERE id = ? AND deleted_at IS NULL
       LIMIT 1`,
      [userId]
    );
    const user = users[0];
    if (!user) return null;

    const [roleRows] = await pool.query(
      `SELECT r.slug
       FROM user_roles ur
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ?`,
      [userId]
    );

    const [permRows] = await pool.query(
      `SELECT DISTINCT p.slug
       FROM user_roles ur
       INNER JOIN role_permissions rp ON rp.role_id = ur.role_id
       INNER JOIN permissions p ON p.id = rp.permission_id
       WHERE ur.user_id = ?`,
      [userId]
    );

    return {
      ...user,
      roles: roleRows.map((r) => r.slug),
      permissions: permRows.map((p) => p.slug)
    };
  },

  async createStudentAccount({
    fullName,
    email,
    phone,
    passwordHash,
    verificationTokenHash,
    expiresAt
  }) {
    return withTransaction(async (connection) => {
      const uuid = crypto.randomUUID();
      const [userResult] = await connection.query(
        `INSERT INTO users (uuid, full_name, email, phone, password_hash, status, is_email_verified)
         VALUES (?, ?, ?, ?, ?, 'pending_verification', FALSE)`,
        [uuid, fullName, email, phone || null, passwordHash]
      );
      const userId = userResult.insertId;

      const [roleRows] = await connection.query(
        `SELECT id FROM roles WHERE slug = 'STUDENT' LIMIT 1`
      );
      if (!roleRows[0]) {
        throw new Error('STUDENT role is not seeded in database');
      }
      await connection.query(`INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`, [
        userId,
        roleRows[0].id
      ]);

      const studentCode = `BLQ-${String(userId).padStart(6, '0')}`;
      await connection.query(`INSERT INTO student_profiles (user_id, student_code) VALUES (?, ?)`, [
        userId,
        studentCode
      ]);

      await connection.query(
        `INSERT INTO email_verifications (user_id, token_hash, expires_at) VALUES (?, ?, ?)`,
        [userId, verificationTokenHash, expiresAt]
      );

      return { id: userId, uuid, studentCode };
    });
  },

  async createStaffOrAdminAccount({
    fullName,
    email,
    phone,
    passwordHash,
    roleSlug,
    createdByUserId
  }) {
    return withTransaction(async (connection) => {
      const uuid = crypto.randomUUID();
      const [userResult] = await connection.query(
        `INSERT INTO users (uuid, full_name, email, phone, password_hash, status, is_email_verified, email_verified_at)
         VALUES (?, ?, ?, ?, ?, 'active', TRUE, NOW())`,
        [uuid, fullName, email, phone || null, passwordHash]
      );
      const userId = userResult.insertId;

      const [roleRows] = await connection.query(`SELECT id FROM roles WHERE slug = ? LIMIT 1`, [
        roleSlug
      ]);
      if (!roleRows[0]) {
        throw new Error(`Role ${roleSlug} is not seeded in database`);
      }

      await connection.query(
        `INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES (?, ?, ?)`,
        [userId, roleRows[0].id, createdByUserId || null]
      );

      return { id: userId, uuid };
    });
  },

  async verifyEmailByTokenHash(tokenHash) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT id, user_id, expires_at, verified_at
         FROM email_verifications
         WHERE token_hash = ?
         LIMIT 1`,
        [tokenHash]
      );
      const record = rows[0];
      if (!record || record.verified_at || new Date(record.expires_at) < new Date()) {
        return null;
      }

      await connection.query(`UPDATE email_verifications SET verified_at = NOW() WHERE id = ?`, [
        record.id
      ]);
      await connection.query(
        `UPDATE users
         SET is_email_verified = TRUE, email_verified_at = NOW(), status = 'active'
         WHERE id = ? AND status = 'pending_verification'`,
        [record.user_id]
      );
      return record.user_id;
    });
  },

  async createPasswordReset({ userId, tokenHash, expiresAt }) {
    await pool.query(
      `INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)`,
      [userId, tokenHash, expiresAt]
    );
  },

  async resetPasswordByTokenHash({ tokenHash, newPasswordHash }) {
    return withTransaction(async (connection) => {
      const [rows] = await connection.query(
        `SELECT id, user_id, expires_at, used_at
         FROM password_resets
         WHERE token_hash = ?
         LIMIT 1`,
        [tokenHash]
      );
      const record = rows[0];
      if (!record || record.used_at || new Date(record.expires_at) < new Date()) {
        return null;
      }

      await connection.query(`UPDATE password_resets SET used_at = NOW() WHERE id = ?`, [
        record.id
      ]);
      await connection.query(`UPDATE users SET password_hash = ? WHERE id = ?`, [
        newPasswordHash,
        record.user_id
      ]);
      await connection.query(
        `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL`,
        [record.user_id]
      );
      return record.user_id;
    });
  },

  async createSession({ userId, jti, ipAddress, userAgent, expiresAt }) {
    await pool.query(
      `INSERT INTO user_sessions (user_id, jti, ip_address, user_agent, expires_at)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, jti, ipAddress || null, userAgent || null, expiresAt]
    );
    await pool.query(`UPDATE users SET last_login_at = NOW() WHERE id = ?`, [userId]);
  },

  async findActiveSessionByJti(jti) {
    const [rows] = await pool.query(
      `SELECT id, user_id, jti, expires_at
       FROM user_sessions
       WHERE jti = ? AND revoked_at IS NULL AND expires_at > NOW()
       LIMIT 1`,
      [jti]
    );
    return rows[0] || null;
  },

  async listUserSessions(userId) {
    const [rows] = await pool.query(
      `SELECT id, jti, ip_address, user_agent, expires_at, revoked_at, last_active_at, created_at
       FROM user_sessions
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 25`,
      [userId]
    );
    return rows;
  },

  async revokeSessionById({ sessionId, userId = null }) {
    const query = userId
      ? `UPDATE user_sessions SET revoked_at = NOW() WHERE id = ? AND user_id = ? AND revoked_at IS NULL`
      : `UPDATE user_sessions SET revoked_at = NOW() WHERE id = ? AND revoked_at IS NULL`;
    const params = userId ? [sessionId, userId] : [sessionId];
    const [result] = await pool.query(query, params);
    return result.affectedRows > 0;
  },

  async revokeSessionByJti(jti) {
    await pool.query(
      `UPDATE user_sessions SET revoked_at = NOW() WHERE jti = ? AND revoked_at IS NULL`,
      [jti]
    );
  },

  async updateUserProfile(userId, { fullName, phone }) {
    await pool.query(
      `UPDATE users
       SET full_name = COALESCE(?, full_name),
           phone = COALESCE(?, phone)
       WHERE id = ? AND deleted_at IS NULL`,
      [fullName ?? null, phone ?? null, userId]
    );
  },

  async getUserPasswordHashById(userId) {
    const [rows] = await pool.query(
      `SELECT password_hash FROM users WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
      [userId]
    );
    return rows[0]?.password_hash || null;
  },

  async updateUserPassword({ userId, newPasswordHash, keepJti = null }) {
    return withTransaction(async (connection) => {
      await connection.query(`UPDATE users SET password_hash = ? WHERE id = ?`, [
        newPasswordHash,
        userId
      ]);
      if (keepJti) {
        await connection.query(
          `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND jti <> ? AND revoked_at IS NULL`,
          [userId, keepJti]
        );
      }
    });
  },

  async listStaffUsers() {
    const [rows] = await pool.query(
      `SELECT u.id, u.uuid, u.full_name, u.email, u.phone, u.status, u.is_email_verified, u.last_login_at, u.created_at,
              GROUP_CONCAT(r.slug ORDER BY r.slug SEPARATOR ',') AS roles_csv
       FROM users u
       INNER JOIN user_roles ur ON ur.user_id = u.id
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE u.deleted_at IS NULL AND r.slug <> 'STUDENT'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    );
    return rows.map(({ roles_csv, ...user }) => ({
      ...user,
      roles: roles_csv ? roles_csv.split(',') : []
    }));
  },

  async updateUserStatus({ userId, status }) {
    return withTransaction(async (connection) => {
      const [result] = await connection.query(
        `UPDATE users SET status = ? WHERE id = ? AND deleted_at IS NULL`,
        [status, userId]
      );
      if (status !== 'active') {
        await connection.query(
          `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL`,
          [userId]
        );
      }
      return result.affectedRows > 0;
    });
  },

  async recordAuditLog({
    actorUserId,
    action,
    entityType,
    entityId,
    oldValues = null,
    newValues = null,
    ipAddress = null,
    userAgent = null
  }) {
    await pool.query(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        actorUserId || null,
        action,
        entityType,
        entityId ? String(entityId) : null,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress || null,
        userAgent || null
      ]
    );
  }
};
