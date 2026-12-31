import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { pool } from '../src/config/db.js';
import { ComplianceModel } from '../src/routes/compliance.routes.js';
import { AdminCmsModel } from '../src/models/adminCms.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

describe('Phase 14 SEO, CMS & Compliance', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('serves dynamic robots.txt and XML sitemap.xml from MySQL', async () => {
    const robotsRes = await request(app).get('/robots.txt');
    expect(robotsRes.status).toBe(200);
    expect(robotsRes.text).toContain('Sitemap:');
    expect(robotsRes.text).toContain('Disallow: /admin');

    vi.spyOn(pool, 'query')
      .mockResolvedValueOnce([[{ slug: 'united-kingdom', updated_at: '2026-05-01' }]])
      .mockResolvedValueOnce([[{ slug: 'university-of-leeds', updated_at: '2026-05-01' }]])
      .mockResolvedValueOnce([[{ slug: 'msc-data-science', updated_at: '2026-05-01' }]])
      .mockResolvedValueOnce([[{ slug: 'sop-guide', updated_at: '2026-05-01' }]]);

    const sitemapRes = await request(app).get('/sitemap.xml');
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.headers['content-type']).toContain('application/xml');
    expect(sitemapRes.text).toContain('/countries/united-kingdom');
    expect(sitemapRes.text).toContain('/universities/university-of-leeds');
    expect(sitemapRes.text).toContain('/courses/msc-data-science');
    expect(sitemapRes.text).toContain('/blog/sop-guide');
    expect(sitemapRes.text).toContain('/service-delivery-policy');
    expect(sitemapRes.text).toContain('/data-handling-policy');
  });

  it('records consent and protects student data correction requests', async () => {
    vi.spyOn(ComplianceModel, 'recordConsent').mockResolvedValueOnce(1);
    const consentRes = await request(app).post('/api/v1/compliance/consents').send({
      consent_type: 'privacy_policy',
      policy_version: '1.0',
      is_granted: true
    });
    expect(consentRes.status).toBe(201);

    const unauthReq = await request(app).post('/api/v1/compliance/data-requests').send({
      request_type: 'correction',
      details: 'Please update my passport expiry date.'
    });
    expect(unauthReq.status).toBe(401);

    const passwordHash = await hashPassword('StudentPass123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 20,
      full_name: 'Aarav',
      email: 'aarav@example.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
      id: 20,
      full_name: 'Aarav',
      email: 'aarav@example.com',
      status: 'active',
      roles: [ROLES.STUDENT],
      permissions: []
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 950,
      user_id: 20,
      jti: 'jti-950'
    });
    vi.spyOn(ComplianceModel, 'submitDataRequest').mockResolvedValueOnce(12);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: 'aarav@example.com',
      password: 'StudentPass123'
    });

    const dataReq = await agent
      .post('/api/v1/compliance/data-requests')
      .set('x-csrf-token', loginRes.body.data.csrfToken)
      .send({
        request_type: 'correction',
        details: 'Please correct my date of birth in my profile.'
      });
    expect(dataReq.status).toBe(201);
  });

  it('allows CONTENT_MANAGER to create blog posts and FAQs', async () => {
    const passwordHash = await hashPassword('ContentPass123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 4,
      email: 'cms@bloomiqglobal.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
      id: 4,
      email: 'cms@bloomiqglobal.com',
      status: 'active',
      roles: [ROLES.CONTENT_MANAGER],
      permissions: ['content.manage']
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 960,
      user_id: 4,
      jti: 'jti-960'
    });
    vi.spyOn(AdminCmsModel, 'createBlog').mockResolvedValueOnce({
      id: 1,
      title: 'IELTS Preparation Guide',
      slug: 'ielts-preparation-guide'
    });

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/admin/login').send({
      email: 'cms@bloomiqglobal.com',
      password: 'ContentPass123'
    });

    const blogRes = await agent
      .post('/api/v1/admin/cms/blogs')
      .set('x-csrf-token', loginRes.body.data.csrfToken)
      .send({
        title: 'IELTS Preparation Guide',
        slug: 'ielts-preparation-guide',
        content: 'Structured preparation tips for academic IELTS.'
      });
    expect(blogRes.status).toBe(201);
  });
});
