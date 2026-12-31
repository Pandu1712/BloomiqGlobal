import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import * as db from '../src/config/db.js';

describe('BloomIQ Global API Health & Error Handling', () => {
  it('GET / returns API running status', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('BloomIQ Global API');
  });

  it('GET /api/v1/health returns service and database status', async () => {
    vi.spyOn(db, 'checkDatabaseConnection').mockResolvedValueOnce({
      connected: true,
      message: 'MySQL connection healthy'
    });

    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('BloomIQ Global API');
    expect(res.body.database).toEqual({
      connected: true,
      message: 'MySQL connection healthy'
    });
  });

  it('returns structured 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });
});
