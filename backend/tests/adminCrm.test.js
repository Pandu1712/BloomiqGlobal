import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { AdminCrmModel } from '../src/models/adminCrm.model.js';
import { AdminWorkflowModel } from '../src/models/adminWorkflow.model.js';
import { NotificationService } from '../src/services/notification.service.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

async function loginStaff({ id, email, role, permissions }) {
  const passwordHash = await hashPassword('StaffPass123');
  vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
    id,
    email,
    password_hash: passwordHash,
    status: 'active'
  });
  vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
    id,
    email,
    status: 'active',
    roles: [role],
    permissions
  });
  vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
  vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
  vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
    id: 500 + id,
    user_id: id,
    jti: `jti-${id}`
  });

  const agent = request.agent(app);
  const loginRes = await agent.post('/api/v1/auth/admin/login').send({
    email,
    password: 'StaffPass123'
  });
  return { agent, csrf: loginRes.body.data.csrfToken };
}

describe('Phase 10 Admin Dashboard, CRM & RBAC', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects unauthenticated requests to admin CRM analytics', async () => {
    const res = await request(app).get('/api/v1/admin/crm/analytics');
    expect(res.status).toBe(401);
  });

  it('restricts sensitive finance/permission endpoints from COUNSELLOR role', async () => {
    const { agent } = await loginStaff({
      id: 30,
      email: 'counsellor@bloomiqglobal.com',
      role: ROLES.COUNSELLOR,
      permissions: ['crm.manage', 'students.view']
    });

    vi.spyOn(AdminCrmModel, 'listLeads').mockResolvedValueOnce([
      { id: 1, full_name: 'Lead One', status: 'new' }
    ]);
    const leadsRes = await agent.get('/api/v1/admin/crm/leads');
    expect(leadsRes.status).toBe(200);
    expect(leadsRes.body.data.leads).toHaveLength(1);

    const financeRes = await agent.get('/api/v1/admin/crm/payments');
    expect(financeRes.status).toBe(403);
  });

  it('allows ADMIN to view analytics, convert leads, and update application statuses', async () => {
    const { agent, csrf } = await loginStaff({
      id: 2,
      email: 'admin@bloomiqglobal.com',
      role: ROLES.ADMIN,
      permissions: ['analytics.view', 'crm.manage', 'applications.manage', 'documents.review']
    });

    vi.spyOn(AdminCrmModel, 'getDashboardAnalytics').mockResolvedValueOnce({
      totalLeads: 10,
      newEnquiries: 3,
      convertedLeads: 2,
      registeredStudents: 5,
      activeApplications: 4,
      completedApplications: 1,
      applicationConversionRate: 20
    });
    const analyticsRes = await agent.get('/api/v1/admin/crm/analytics');
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.totalLeads).toBe(10);

    vi.spyOn(AdminCrmModel, 'convertLeadToStudent').mockResolvedValueOnce({ userId: 44 });
    const convertRes = await agent
      .post('/api/v1/admin/crm/leads/1/convert')
      .set('x-csrf-token', csrf);
    expect(convertRes.status).toBe(200);
    expect(convertRes.body.data.userId).toBe(44);

    vi.spyOn(AdminWorkflowModel, 'transitionApplicationStatus').mockResolvedValueOnce({
      id: 5,
      application_number: 'BLQ-APP-005',
      student_user_id: 20,
      student_email: 'student@example.com'
    });
    vi.spyOn(NotificationService, 'notifyUser').mockResolvedValueOnce(1);
    const appStatusRes = await agent
      .patch('/api/v1/admin/crm/applications/5/status')
      .set('x-csrf-token', csrf)
      .send({ status: 'UNIVERSITY_REVIEW', remarks: 'Documents checked' });
    expect(appStatusRes.status).toBe(200);

    vi.spyOn(AdminCrmModel, 'reviewDocument').mockResolvedValueOnce();
    const docReviewRes = await agent
      .patch('/api/v1/admin/crm/documents/8/review')
      .set('x-csrf-token', csrf)
      .send({ decision: 'reupload_required', comments: 'Scan is blurry' });
    expect(docReviewRes.status).toBe(200);
  });
});
