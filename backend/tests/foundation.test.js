import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { z } from 'zod';
import app from '../src/app.js';
import { parseDatabaseConfig } from '../src/config/db.js';
import { sendSuccess, sendCreated, sendPaginated, sendError } from '../src/utils/apiResponse.js';
import { validateRequest } from '../src/middlewares/validateRequest.js';

describe('Phase 03 Express Backend Foundation', () => {
  it('parses DATABASE_URL when provided', () => {
    const cfg = parseDatabaseConfig({
      DATABASE_URL: 'mysql://bloom_user:secret%40123@db.hostinger.local:3307/bloomiq_prod',
      DB_HOST: '127.0.0.1',
      DB_PORT: 3306,
      DB_NAME: 'ignored',
      DB_USER: 'ignored',
      DB_PASSWORD: 'ignored',
      DB_CONNECTION_LIMIT: 15
    });

    expect(cfg.host).toBe('db.hostinger.local');
    expect(cfg.port).toBe(3307);
    expect(cfg.user).toBe('bloom_user');
    expect(cfg.password).toBe('secret@123');
    expect(cfg.database).toBe('bloomiq_prod');
    expect(cfg.connectionLimit).toBe(15);
  });

  it('uses 127.0.0.1 default for manual Hostinger MySQL configuration', () => {
    const cfg = parseDatabaseConfig({
      DATABASE_URL: '',
      DB_HOST: '127.0.0.1',
      DB_PORT: 3306,
      DB_NAME: 'bloomiq_global',
      DB_USER: 'root',
      DB_PASSWORD: '',
      DB_CONNECTION_LIMIT: 10
    });

    expect(cfg.host).toBe('127.0.0.1');
    expect(cfg.port).toBe(3306);
    expect(cfg.database).toBe('bloomiq_global');
  });

  it('sets security headers via Helmet and validates query params on /api/v1/health', async () => {
    const invalidRes = await request(app).get('/api/v1/health?verbose=invalid');
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);
    expect(invalidRes.body.message).toBe('Validation failed');
    expect(invalidRes.headers['x-content-type-options']).toBe('nosniff');
  });

  it('formats standardized API responses via apiResponse helpers', () => {
    const makeRes = () => {
      const res = {
        statusCode: 200,
        body: null,
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(payload) {
          this.body = payload;
          return this;
        }
      };
      return res;
    };

    const res1 = makeRes();
    sendSuccess(res1, { message: 'Fetched', data: { id: 1 } });
    expect(res1.statusCode).toBe(200);
    expect(res1.body).toEqual({ success: true, message: 'Fetched', data: { id: 1 } });

    const res2 = makeRes();
    sendCreated(res2, { message: 'Created', data: { id: 2 } });
    expect(res2.statusCode).toBe(201);

    const res3 = makeRes();
    sendPaginated(res3, { data: ['a', 'b'], page: 1, limit: 2, total: 5 });
    expect(res3.body.meta).toEqual({ page: 1, limit: 2, total: 5, totalPages: 3 });

    const res4 = makeRes();
    sendError(res4, { statusCode: 422, message: 'Unprocessable' });
    expect(res4.statusCode).toBe(422);
    expect(res4.body).toEqual({ success: false, message: 'Unprocessable' });
  });

  it('validates body schemas cleanly in validateRequest middleware', () => {
    const middleware = validateRequest({
      body: z.object({ email: z.string().email() })
    });
    const next = vi.fn();

    middleware({ body: { email: 'not-an-email' }, query: {}, params: {} }, {}, next);
    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(400);
    expect(err.details.body.email).toBeDefined();
  });
});
