import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

describe('Phase 04 Authentication & Authorization', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('prevents public admin registration by rejecting role fields on /register', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      full_name: 'Attacker User',
      email: 'attacker@example.com',
      password: 'Password123',
      role: 'SUPER_ADMIN'
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('registers a student, hashes password, and never exposes password_hash', async () => {
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce(null);
    const createSpy = vi.spyOn(AuthModel, 'createStudentAccount').mockResolvedValueOnce({
      id: 10,
      uuid: 'uuid-10',
      studentCode: 'BLQ-000010'
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      full_name: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '+919876543210',
      password: 'Password123'
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.roles).toEqual([ROLES.STUDENT]);
    expect(res.body.data.user.password_hash).toBeUndefined();
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(createSpy.mock.calls[0][0].passwordHash).not.toBe('Password123');
    expect(createSpy.mock.calls[0][0].passwordHash.startsWith('$2')).toBe(true);
  });

  it('logs in an active student with HTTP-only JWT cookie and CSRF cookie', async () => {
    const passwordHash = await hashPassword('Password123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 10,
      uuid: 'uuid-10',
      full_name: 'Aarav Sharma',
      email: 'aarav@example.com',
      password_hash: passwordHash,
      status: 'active',
      is_email_verified: true
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValueOnce({
      id: 10,
      uuid: 'uuid-10',
      full_name: 'Aarav Sharma',
      email: 'aarav@example.com',
      status: 'active',
      roles: [ROLES.STUDENT],
      permissions: []
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'aarav@example.com',
      password: 'Password123'
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.csrfToken).toBeTruthy();

    const cookies = res.headers['set-cookie'];
    expect(cookies.some((c) => c.startsWith('bloomiq_token=') && c.includes('HttpOnly'))).toBe(
      true
    );
    expect(cookies.some((c) => c.startsWith('bloomiq_csrf='))).toBe(true);
  });

  it('rejects student accounts on /api/v1/auth/admin/login', async () => {
    const passwordHash = await hashPassword('Password123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 10,
      email: 'aarav@example.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValueOnce({
      id: 10,
      email: 'aarav@example.com',
      status: 'active',
      roles: [ROLES.STUDENT],
      permissions: []
    });

    const res = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'aarav@example.com',
      password: 'Password123'
    });

    expect(res.status).toBe(403);
    expect(res.body.message).toContain('staff or admin role required');
  });

  it('enforces CSRF protection and RBAC on protected admin routes', async () => {
    const passwordHash = await hashPassword('AdminPass123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 2,
      email: 'admin@bloomiqglobal.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
      id: 2,
      email: 'admin@bloomiqglobal.com',
      status: 'active',
      roles: [ROLES.ADMIN],
      permissions: ['users.manage', 'sessions.manage']
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 99,
      user_id: 2,
      jti: 'jti-99'
    });

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/admin/login').send({
      email: 'admin@bloomiqglobal.com',
      password: 'AdminPass123'
    });
    const csrfToken = loginRes.body.data.csrfToken;

    // Missing CSRF header -> 403
    const noCsrfRes = await agent.post('/api/v1/admin/staff').send({
      full_name: 'Counsellor One',
      email: 'counsellor@bloomiqglobal.com',
      password: 'Password123',
      role: ROLES.COUNSELLOR
    });
    expect(noCsrfRes.status).toBe(403);
    expect(noCsrfRes.body.message).toContain('CSRF');

    // Privilege escalation: ADMIN cannot create SUPER_ADMIN -> 403
    const escalateRes = await agent
      .post('/api/v1/admin/staff')
      .set('x-csrf-token', csrfToken)
      .send({
        full_name: 'Rogue Super',
        email: 'rogue@bloomiqglobal.com',
        password: 'Password123',
        role: ROLES.SUPER_ADMIN
      });
    expect(escalateRes.status).toBe(403);

    // Self-deactivation blocked -> 400
    const selfDeactivateRes = await agent
      .patch('/api/v1/admin/staff/2/status')
      .set('x-csrf-token', csrfToken)
      .send({ status: 'inactive' });
    expect(selfDeactivateRes.status).toBe(400);
  });

  it('supports email verification and password reset flows', async () => {
    vi.spyOn(AuthModel, 'verifyEmailByTokenHash').mockResolvedValueOnce(10);
    const verifyRes = await request(app)
      .post('/api/v1/auth/verify-email')
      .send({
        token: 'a'.repeat(32)
      });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.message).toContain('Email verified');

    vi.spyOn(AuthModel, 'resetPasswordByTokenHash').mockResolvedValueOnce(10);
    const resetRes = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({
        token: 'b'.repeat(32),
        password: 'NewPassword123'
      });
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.message).toContain('Password reset successful');
  });
});
