import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { EmailTemplates } from '../src/services/emailTemplates.js';
import { WhatsAppService, WHATSAPP_TEMPLATES } from '../src/services/whatsapp.service.js';
import { sendMail } from '../src/utils/mailer.js';
import { NotificationsModel } from '../src/models/notifications.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

describe('Phase 13 Communication Integrations', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('generates all 10 Nodemailer email templates and never simulates SMTP delivery', async () => {
    const templates = [
      EmailTemplates.welcome({ fullName: 'Aarav' }),
      EmailTemplates.emailVerification({ fullName: 'Aarav', token: 'tok1' }),
      EmailTemplates.passwordReset({ token: 'tok2' }),
      EmailTemplates.enquiryConfirmation({ fullName: 'Aarav', leadCode: 'LEAD-1' }),
      EmailTemplates.consultationBookingConfirmation({
        fullName: 'Aarav',
        bookingReference: 'BKG-1',
        scheduledStart: '2026-06-01 10:00'
      }),
      EmailTemplates.paymentConfirmation({
        fullName: 'Aarav',
        paymentReference: 'PAY-1',
        amount: '1000.00',
        currency: 'INR'
      }),
      EmailTemplates.invoiceEmail({
        fullName: 'Aarav',
        invoiceNumber: 'INV-1',
        totalAmount: '1180.00',
        currency: 'INR'
      }),
      EmailTemplates.applicationStatusUpdate({
        fullName: 'Aarav',
        applicationNumber: 'BLQ-APP-1',
        status: 'APPLICATION_SUBMITTED'
      }),
      EmailTemplates.documentCorrection({
        fullName: 'Aarav',
        fileName: 'passport.pdf',
        reason: 'Blurry scan'
      }),
      EmailTemplates.appointmentReminder({
        fullName: 'Aarav',
        scheduledStart: '2026-06-01 10:00',
        meetingMode: 'online'
      })
    ];

    expect(templates).toHaveLength(10);
    for (const tpl of templates) {
      expect(tpl.subject).toBeTruthy();
      expect(tpl.text).toBeTruthy();
      expect(tpl.html).toContain('BloomIQ Global');
    }

    const res = await sendMail({ to: 'aarav@example.com', ...templates[0] });
    expect(res.delivered).toBe(false);
    expect(res.reason).toContain('SMTP not configured');
  });

  it('never simulates WhatsApp Cloud API delivery when unconfigured and builds click-to-chat URLs', async () => {
    const waRes = await WhatsAppService.sendTemplateMessage({
      to: '+919876543210',
      templateName: WHATSAPP_TEMPLATES.ENQUIRY_CONFIRMATION,
      bodyParams: ['Aarav', 'LEAD-1']
    });
    expect(waRes.delivered).toBe(false);
    expect(waRes.reason).toContain('not configured');

    const url = WhatsAppService.buildClickToChatUrl({
      phone: '+91 98765-43210',
      text: 'Hello BloomIQ Global'
    });
    expect(url).toBe('https://wa.me/919876543210?text=Hello%20BloomIQ%20Global');
  });

  it('supports authenticated in-app notification listing and read/unread updates', async () => {
    const unauth = await request(app).get('/api/v1/notifications');
    expect(unauth.status).toBe(401);

    const passwordHash = await hashPassword('Pass1234');
    vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
      id: 20,
      email: 'student@example.com',
      password_hash: passwordHash,
      status: 'active'
    });
    vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
      id: 20,
      email: 'student@example.com',
      status: 'active',
      roles: [ROLES.STUDENT],
      permissions: []
    });
    vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
    vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
      id: 901,
      user_id: 20,
      jti: 'jti-901'
    });

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/v1/auth/login').send({
      email: 'student@example.com',
      password: 'Pass1234'
    });
    const csrf = loginRes.body.data.csrfToken;

    vi.spyOn(NotificationsModel, 'listForUser').mockResolvedValueOnce({
      notifications: [{ id: 1, title: 'Status Update', is_read: false }],
      unreadCount: 1
    });
    const listRes = await agent.get('/api/v1/notifications');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.unreadCount).toBe(1);

    vi.spyOn(NotificationsModel, 'markRead').mockResolvedValueOnce(true);
    const markRes = await agent.patch('/api/v1/notifications/1/read').set('x-csrf-token', csrf);
    expect(markRes.status).toBe(200);

    vi.spyOn(NotificationsModel, 'markAllRead').mockResolvedValueOnce();
    const markAllRes = await agent
      .patch('/api/v1/notifications/read-all')
      .set('x-csrf-token', csrf);
    expect(markAllRes.status).toBe(200);
  });
});
