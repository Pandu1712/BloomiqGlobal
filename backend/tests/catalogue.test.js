import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { PublicModel } from '../src/models/public.model.js';
import { FavouritesModel } from '../src/models/favourites.model.js';
import { AdminCatalogueModel } from '../src/models/adminCatalogue.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

describe('Phase 07 Study Abroad Catalogue, Compare, Favourites & Admin', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('compares universities by slugs and submits study enquiries', async () => {
    const compareSpy = vi.spyOn(PublicModel, 'compareUniversities').mockResolvedValueOnce([
      { id: 1, name: 'Uni A', slug: 'uni-a', country_name: 'UK' },
      { id: 2, name: 'Uni B', slug: 'uni-b', country_name: 'Canada' }
    ]);

    const res = await request(app).get('/api/v1/public/universities/compare?slugs=uni-a,uni-b');
    expect(res.status).toBe(200);
    expect(compareSpy).toHaveBeenCalledWith(['uni-a', 'uni-b']);
    expect(res.body.data.universities).toHaveLength(2);

    vi.spyOn(PublicModel, 'createStudyEnquiry').mockResolvedValueOnce({
      leadId: 22,
      leadCode: 'LEAD-9988AA'
    });
    const enquiryRes = await request(app).post('/api/v1/public/enquiries').send({
      full_name: 'Meera Iyer',
      email: 'meera@example.com',
      phone: '+919876543210',
      preferred_country: 'United Kingdom'
    });
    expect(enquiryRes.status).toBe(201);
    expect(enquiryRes.body.data.leadCode).toBe('LEAD-9988AA');
  });

  it('allows authenticated students to save and list favourites', async () => {
    const passwordHash = await hashPassword('StudentPass123');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 11,
      email: 'student@example.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
      id: 11,
      email: 'student@example.com',
      status: 'active',
      roles: [ROLES.STUDENT],
      permissions: []
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 50,
      user_id: 11,
      jti: 'jti-50'
    });
    vi.spyOn(FavouritesModel, 'add').mockResolvedValueOnce();
    vi.spyOn(FavouritesModel, 'listByUser').mockResolvedValueOnce([
      { id: 1, entity_type: 'course', entity_id: 7 }
    ]);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: 'student@example.com',
      password: 'StudentPass123'
    });
    const csrf = loginRes.body.data.csrfToken;

    const addRes = await agent
      .post('/api/v1/favourites')
      .set('x-csrf-token', csrf)
      .send({ entity_type: 'course', entity_id: 7 });
    expect(addRes.status).toBe(201);

    const listRes = await agent.get('/api/v1/favourites');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.favourites).toHaveLength(1);
  });

  it('allows CONTENT_MANAGER/ADMIN to create and publish catalogue countries with source verification', async () => {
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
      permissions: ['catalogue.manage']
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 12,
      user_id: 4,
      jti: 'jti-12'
    });
    vi.spyOn(AdminCatalogueModel, 'createCountry').mockResolvedValueOnce({
      id: 1,
      name: 'Ireland',
      slug: 'ireland',
      iso_code: 'IE',
      information_source: 'educationinireland.com'
    });
    vi.spyOn(AdminCatalogueModel, 'setPublishState').mockResolvedValueOnce(true);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/admin/login').send({
      email: 'cms@bloomiqglobal.com',
      password: 'ContentPass123'
    });
    const csrf = loginRes.body.data.csrfToken;

    const createRes = await agent
      .post('/api/v1/admin/catalogue/countries')
      .set('x-csrf-token', csrf)
      .send({
        name: 'Ireland',
        slug: 'ireland',
        iso_code: 'IE',
        currency_code: 'EUR',
        information_source: 'educationinireland.com'
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.country.information_source).toBe('educationinireland.com');

    const pubRes = await agent
      .patch('/api/v1/admin/catalogue/countries/1/publish')
      .set('x-csrf-token', csrf)
      .send({ is_active: true });
    expect(pubRes.status).toBe(200);
  });
});
