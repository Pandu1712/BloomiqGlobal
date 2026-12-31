import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { PublicModel } from '../src/models/public.model.js';
import { AdminCmsModel } from '../src/models/adminCms.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

describe('Phase 06 Public Website & Admin CMS APIs', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/v1/public/home returns MySQL-backed home sections', async () => {
    vi.spyOn(PublicModel, 'getActiveBanners').mockResolvedValueOnce([]);
    vi.spyOn(PublicModel, 'listCountries').mockResolvedValueOnce([]);
    vi.spyOn(PublicModel, 'listUniversities').mockResolvedValueOnce({ items: [], total: 0 });
    vi.spyOn(PublicModel, 'listCourses').mockResolvedValueOnce({ items: [], total: 0 });
    vi.spyOn(PublicModel, 'listServices').mockResolvedValueOnce([]);
    vi.spyOn(PublicModel, 'listTestimonials').mockResolvedValueOnce([]);
    vi.spyOn(PublicModel, 'listScholarships').mockResolvedValueOnce([]);
    vi.spyOn(PublicModel, 'getPublicSettings').mockResolvedValueOnce({});

    const res = await request(app).get('/api/v1/public/home');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('countries');
    expect(res.body.data).toHaveProperty('universities');
    expect(res.body.data).toHaveProperty('courses');
  });

  it('validates and stores free consultation booking, contact, and newsletter', async () => {
    vi.spyOn(PublicModel, 'createFreeConsultation').mockResolvedValueOnce({
      leadId: 1,
      leadCode: 'LEAD-ABCD1234',
      appointmentId: 1
    });

    const consultRes = await request(app).post('/api/v1/public/consultations/free').send({
      full_name: 'Diya Nair',
      email: 'diya@example.com',
      phone: '+919876543210',
      preferred_country: 'Germany'
    });
    expect(consultRes.status).toBe(201);
    expect(consultRes.body.data.leadCode).toBe('LEAD-ABCD1234');

    vi.spyOn(PublicModel, 'createContactMessage').mockResolvedValueOnce(5);
    const contactRes = await request(app).post('/api/v1/public/contact').send({
      full_name: 'Diya Nair',
      email: 'diya@example.com',
      subject: 'Admission enquiry',
      message: 'Please share details about upcoming fall intakes.'
    });
    expect(contactRes.status).toBe(201);

    vi.spyOn(PublicModel, 'subscribeNewsletter').mockResolvedValueOnce();
    const newsRes = await request(app).post('/api/v1/public/newsletter').send({
      email: 'diya@example.com'
    });
    expect(newsRes.status).toBe(201);
  });

  it('protects Admin CMS banner & page endpoints with RBAC', async () => {
    const unauth = await request(app).get('/api/v1/admin/cms/banners');
    expect(unauth.status).toBe(401);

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
      id: 12,
      user_id: 4,
      jti: 'jti-12'
    });
    vi.spyOn(AdminCmsModel, 'createBanner').mockResolvedValueOnce({
      id: 1,
      title: 'Fall Intake Open',
      placement: 'announcement'
    });

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/admin/login').send({
      email: 'cms@bloomiqglobal.com',
      password: 'ContentPass123'
    });
    const csrfToken = loginRes.body.data.csrfToken;

    const createBannerRes = await agent
      .post('/api/v1/admin/cms/banners')
      .set('x-csrf-token', csrfToken)
      .send({
        title: 'Fall Intake Open',
        placement: 'announcement'
      });
    expect(createBannerRes.status).toBe(201);
    expect(createBannerRes.body.data.banner.title).toBe('Fall Intake Open');
  });
});
