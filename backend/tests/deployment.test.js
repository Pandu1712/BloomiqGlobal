import { describe, it, expect, afterEach } from 'vitest';
import request from 'supertest';
import { env } from '../src/config/env.js';
import { createApp } from '../src/app.js';

describe('Phase 16 Production Deployment & SPA Fallback', () => {
  const originalServe = env.SERVE_CLIENT_DIST;

  afterEach(() => {
    env.SERVE_CLIENT_DIST = originalServe;
  });

  it('serves client/dist/index.html for SPA routes while keeping API 404s as JSON', async () => {
    env.SERVE_CLIENT_DIST = 'true';
    const prodApp = createApp();

    const spaRes = await request(prodApp).get('/countries/united-kingdom');
    expect(spaRes.status).toBe(200);
    expect(spaRes.headers['content-type']).toContain('text/html');
    expect(spaRes.text).toContain('BloomIQ Global');

    const api404 = await request(prodApp).get('/api/v1/unknown-endpoint-16');
    expect(api404.status).toBe(404);
    expect(api404.headers['content-type']).toContain('application/json');
    expect(api404.body.success).toBe(false);

    const apiRoot404 = await request(prodApp).get('/api/other-unmatched');
    expect(apiRoot404.status).toBe(404);
    expect(apiRoot404.headers['content-type']).toContain('application/json');
    expect(apiRoot404.body.success).toBe(false);
  });
});
