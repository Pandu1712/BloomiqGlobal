import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { AdminWorkflowModel } from '../src/models/adminWorkflow.model.js';
import { NotificationService } from '../src/services/notification.service.js';
import { StudentPortalModel } from '../src/models/studentPortal.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { pool } from '../src/config/db.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

async function loginAs(role, permissions, id = 2) {
  const passwordHash = await hashPassword('Pass1234');
  vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
    id,
    full_name: 'Staff User',
    email: 'staff@bloomiqglobal.com',
    password_hash: passwordHash,
    status: 'active'
  });
  vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
    id,
    full_name: 'Staff User',
    email: 'staff@bloomiqglobal.com',
    status: 'active',
    roles: [role],
    permissions
  });
  vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
  vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
  vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
    id: 700 + id,
    user_id: id,
    jti: `jti-${id}`
  });

  const agent = request.agent(app);
  const url = role === ROLES.STUDENT ? '/api/v1/auth/login' : '/api/v1/auth/admin/login';
  const loginRes = await agent.post(url).send({
    email: 'staff@bloomiqglobal.com',
    password: 'Pass1234'
  });
  return { agent, csrf: loginRes.body.data.csrfToken };
}

describe('Phase 11 Application Process Management & Notifications', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('requires explicit staff confirmation before marking APPLICATION_SUBMITTED', async () => {
    const { agent, csrf } = await loginAs(ROLES.APPLICATION_MANAGER, ['applications.manage'], 5);

    const mockConn = {
      beginTransaction: vi.fn().mockResolvedValue(),
      commit: vi.fn().mockResolvedValue(),
      rollback: vi.fn().mockResolvedValue(),
      release: vi.fn(),
      query: vi.fn().mockResolvedValueOnce([
        [
          {
            id: 1,
            application_number: 'BLQ-APP-001',
            current_status: 'APPLICATION_READY',
            student_user_id: 20,
            student_email: 'student@example.com'
          }
        ]
      ])
    };
    vi.spyOn(pool, 'getConnection').mockResolvedValueOnce(mockConn);

    // Without confirm_university_submission -> 400
    const unconfirmed = await agent
      .patch('/api/v1/admin/crm/applications/1/status')
      .set('x-csrf-token', csrf)
      .send({ status: 'APPLICATION_SUBMITTED' });
    expect(unconfirmed.status).toBe(400);
    expect(unconfirmed.body.message).toContain('explicitly confirm actual university submission');

    // With confirm_university_submission: true -> 200 + notifies student
    vi.spyOn(AdminWorkflowModel, 'transitionApplicationStatus').mockResolvedValueOnce({
      id: 1,
      application_number: 'BLQ-APP-001',
      student_user_id: 20,
      student_email: 'student@example.com'
    });
    const notifySpy = vi.spyOn(NotificationService, 'notifyUser').mockResolvedValueOnce(1);

    const confirmed = await agent
      .patch('/api/v1/admin/crm/applications/1/status')
      .set('x-csrf-token', csrf)
      .send({ status: 'APPLICATION_SUBMITTED', confirm_university_submission: true });
    expect(confirmed.status).toBe(200);
    expect(notifySpy).toHaveBeenCalledTimes(1);
  });

  it('creates checklist tasks, sends reminders, and previews documents', async () => {
    const { agent, csrf } = await loginAs(
      ROLES.ADMIN,
      ['applications.manage', 'documents.review'],
      2
    );

    vi.spyOn(AdminWorkflowModel, 'createChecklistTask').mockResolvedValueOnce({
      id: 9,
      title: 'Verify Passport Expiry'
    });
    const taskRes = await agent
      .post('/api/v1/admin/crm/applications/1/checklists')
      .set('x-csrf-token', csrf)
      .send({ title: 'Verify Passport Expiry', due_date: '2026-06-01' });
    expect(taskRes.status).toBe(201);

    vi.spyOn(AdminWorkflowModel, 'getChecklistTaskContext').mockResolvedValueOnce({
      id: 9,
      title: 'Verify Passport Expiry',
      application_number: 'BLQ-APP-001',
      student_user_id: 20,
      student_email: 'student@example.com'
    });
    vi.spyOn(NotificationService, 'notifyUser').mockResolvedValueOnce(2);
    const remindRes = await agent
      .post('/api/v1/admin/crm/checklists/9/remind')
      .set('x-csrf-token', csrf);
    expect(remindRes.status).toBe(200);

    vi.spyOn(AdminWorkflowModel, 'getDocumentForAdmin').mockResolvedValueOnce({
      id: 3,
      file_name: 'transcript.pdf',
      cloudinary_public_id: 'private/doc-3',
      mime_type: 'application/pdf'
    });
    const previewRes = await agent.get('/api/v1/admin/crm/documents/3/preview');
    expect(previewRes.status).toBe(200);
    expect(previewRes.body.data.previewUrl).toBeTruthy();
  });

  it('notifies assigned counsellor when student uploads a document', async () => {
    const { agent, csrf } = await loginAs(ROLES.STUDENT, [], 20);
    vi.spyOn(StudentPortalModel, 'getOrCreateStudentProfile').mockResolvedValueOnce({
      id: 200,
      user_id: 20
    });
    vi.spyOn(StudentPortalModel, 'createDocument').mockResolvedValueOnce({
      document: { id: 12, file_name: 'sop_v2.pdf', version_number: 2 },
      assignedCounsellor: {
        id: 1,
        application_number: 'BLQ-APP-001',
        assigned_counsellor_id: 7,
        counsellor_email: 'counsellor@bloomiqglobal.com'
      }
    });
    const notifySpy = vi.spyOn(NotificationService, 'notifyUser').mockResolvedValueOnce(5);

    const res = await agent
      .post('/api/v1/student/documents')
      .set('x-csrf-token', csrf)
      .field('document_type', 'sop')
      .field('application_id', '1')
      .attach('file', Buffer.from('%PDF-1.4 sop'), {
        filename: 'sop_v2.pdf',
        contentType: 'application/pdf'
      });

    expect(res.status).toBe(201);
    expect(notifySpy).toHaveBeenCalledTimes(1);
    expect(notifySpy.mock.calls[0][0].userId).toBe(7);
  });
});
