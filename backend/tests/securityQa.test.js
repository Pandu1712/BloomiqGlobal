import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { pool } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { getCookieOptions } from '../src/utils/authTokens.js';

describe('Phase 15 Security & Hardening QA', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('prevents SQL injection via parameterized queries on search endpoints', async () => {
    const querySpy = vi
      .spyOn(pool, 'query')
      .mockResolvedValueOnce([[{ total: 0 }]])
      .mockResolvedValueOnce([[]]);

    const sqliPayload = "' OR '1'='1'; DROP TABLE users; --";
    const res = await request(app).get(
      `/api/v1/public/universities?q=${encodeURIComponent(sqliPayload)}`
    );

    expect(res.status).toBe(200);
    expect(querySpy).toHaveBeenCalledTimes(2);
    // Verify SQL string uses ? placeholder and payload is passed in params array
    const [sqlString, params] = querySpy.mock.calls[0];
    expect(sqlString).toContain('LIKE ?');
    expect(sqlString).not.toContain('DROP TABLE');
    expect(params).toContain(`%${sqliPayload}%`);
  });

  it('sets Helmet security headers and never leaks secrets on health or error responses', async () => {
    const res = await request(app).get('/api/v1/nonexistent-route-qa');
    expect(res.status).toBe(404);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-type']).toContain('application/json');

    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain(env.JWT_SECRET);
  });

  it('enforces Secure and SameSite=Strict cookie flags in production', () => {
    const originalEnv = env.NODE_ENV;
    env.NODE_ENV = 'production';
    const opts = getCookieOptions({ httpOnly: true });
    env.NODE_ENV = originalEnv;

    expect(opts.httpOnly).toBe(true);
    expect(opts.secure).toBe(true);
    expect(opts.sameSite).toBe('strict');
  });
});
