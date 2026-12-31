import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { StudentPortalModel } from '../src/models/studentPortal.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

async function loginAsStudent(userId = 20) {
  const passwordHash = await hashPassword('StudentPass123');
  vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
    id: userId,
    email: 'student20@example.com',
    password_hash: passwordHash,
    status: 'active'
  });
  vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
    id: userId,
    email: 'student20@example.com',
    status: 'active',
    roles: [ROLES.STUDENT],
    permissions: []
  });
  vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
  vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
    id: 200,
    user_id: userId,
    jti: 'jti-200'
  });
  vi.spyOn(StudentPortalModel, 'getOrCreateStudentProfile').mockResolvedValue({
    id: 2000,
    user_id: userId,
    student_code: 'BLQ-000020',
    profile_completion_pct: 60
  });

  const agent = request.agent(app);
  const loginRes = await agent.post('/api/v1/auth/login').send({
    email: 'student20@example.com',
    password: 'StudentPass123'
  });
  return { agent, csrf: loginRes.body.data.csrfToken };
}

describe('Phase 09 Student Portal & Security', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks unauthenticated access to /api/v1/student/dashboard', async () => {
    const res = await request(app).get('/api/v1/student/dashboard');
    expect(res.status).toBe(401);
  });

  it('returns dashboard, applications, and enforces ownership on document download', async () => {
    const { agent } = await loginAsStudent(20);

    vi.spyOn(StudentPortalModel, 'getDashboardSummary').mockResolvedValueOnce({
      profile: { full_name: 'Student 20', student_code: 'BLQ-000020', profile_completion_pct: 60 },
      preferences: null,
      preferredUniversities: [],
      applications: [],
      appointments: [],
      pendingTasks: [],
      recentPayments: [],
      notifications: []
    });

    const dashRes = await agent.get('/api/v1/student/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.profile.student_code).toBe('BLQ-000020');

    // Another student's document -> returns null -> 404 access denied
    vi.spyOn(StudentPortalModel, 'getDocumentForStudent').mockResolvedValueOnce(null);
    const forbiddenDocRes = await agent.get('/api/v1/student/documents/999/download');
    expect(forbiddenDocRes.status).toBe(404);
  });

  it('validates uploaded file MIME type and stores valid PDF privately', async () => {
    const { agent, csrf } = await loginAsStudent(20);

    // Reject invalid executable file
    const badRes = await agent
      .post('/api/v1/student/documents')
      .set('x-csrf-token', csrf)
      .field('document_type', 'passport')
      .attach('file', Buffer.from('MZ...'), {
        filename: 'malware.exe',
        contentType: 'application/x-msdownload'
      });
    expect(badRes.status).toBe(400);
    expect(badRes.body.message).toContain('Invalid file type');

    // Accept valid PDF
    vi.spyOn(StudentPortalModel, 'createDocument').mockResolvedValueOnce({
      document: {
        id: 1,
        document_type: 'passport',
        file_name: 'passport.pdf',
        verification_status: 'pending'
      },
      assignedCounsellor: null
    });
    const okRes = await agent
      .post('/api/v1/student/documents')
      .set('x-csrf-token', csrf)
      .field('document_type', 'passport')
      .attach('file', Buffer.from('%PDF-1.4 mock'), {
        filename: 'passport.pdf',
        contentType: 'application/pdf'
      });
    expect(okRes.status).toBe(201);
    expect(okRes.body.data.document.file_name).toBe('passport.pdf');
  });
});
