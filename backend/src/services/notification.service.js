import { pool } from '../config/db.js';
import { sendMail } from '../utils/mailer.js';
import { EmailTemplates } from './emailTemplates.js';
import { WhatsAppService, WHATSAPP_TEMPLATES } from './whatsapp.service.js';

export const NotificationService = {
  async notifyUser({
    userId,
    title,
    message,
    category = 'application',
    actionUrl = null,
    email = null
  }) {
    if (!userId) return null;

    const [res] = await pool.query(
      `INSERT INTO notifications (user_id, title, message, channel, category, action_url)
       VALUES (?, ?, ?, 'in_app', ?, ?)`,
      [userId, title, message, category, actionUrl]
    );

    let emailResult = { delivered: false, reason: 'No email provided' };
    if (email) {
      emailResult = await sendMail({
        to: email,
        subject: `BloomIQ Global: ${title}`,
        text: message,
        html: `<p>${message}</p>`
      }).catch((err) => ({ delivered: false, reason: err.message }));
    }

    return { notificationId: res.insertId, emailResult };
  },

  async sendEnquiryConfirmation({ fullName, email, phone, leadCode }) {
    const tpl = EmailTemplates.enquiryConfirmation({ fullName, leadCode });
    const emailResult = await sendMail({ to: email, ...tpl });
    const whatsappResult = phone
      ? await WhatsAppService.sendTemplateMessage({
          to: phone,
          templateName: WHATSAPP_TEMPLATES.ENQUIRY_CONFIRMATION,
          bodyParams: [fullName, leadCode]
        })
      : { delivered: false, reason: 'No phone number' };

    return { emailResult, whatsappResult };
  },

  async sendBookingConfirmation({
    userId = null,
    fullName,
    email,
    phone,
    bookingReference,
    scheduledStart
  }) {
    if (userId) {
      await this.notifyUser({
        userId,
        title: `Booking Confirmed (${bookingReference})`,
        message: `Your consultation is scheduled for ${scheduledStart}.`,
        category: 'booking',
        actionUrl: '/student'
      });
    }
    const tpl = EmailTemplates.consultationBookingConfirmation({
      fullName,
      bookingReference,
      scheduledStart
    });
    const emailResult = await sendMail({ to: email, ...tpl });
    const whatsappResult = phone
      ? await WhatsAppService.sendTemplateMessage({
          to: phone,
          templateName: WHATSAPP_TEMPLATES.BOOKING_CONFIRMATION,
          bodyParams: [fullName, bookingReference, scheduledStart]
        })
      : { delivered: false, reason: 'No phone number' };

    return { emailResult, whatsappResult };
  },

  async sendPaymentAndInvoiceEmail({
    userId,
    fullName,
    email,
    paymentReference,
    invoiceNumber,
    amount,
    currency
  }) {
    if (userId) {
      await this.notifyUser({
        userId,
        title: `Payment Confirmed (${paymentReference})`,
        message: `Invoice ${invoiceNumber} for ${currency} ${amount} is ready.`,
        category: 'payment',
        actionUrl: '/student/payments'
      });
    }
    const payTpl = EmailTemplates.paymentConfirmation({
      fullName,
      paymentReference,
      amount,
      currency
    });
    const invTpl = EmailTemplates.invoiceEmail({
      fullName,
      invoiceNumber,
      totalAmount: amount,
      currency
    });
    const paymentEmail = await sendMail({ to: email, ...payTpl });
    const invoiceEmail = await sendMail({ to: email, ...invTpl });
    return { paymentEmail, invoiceEmail };
  },

  async sendDocumentCorrectionNotification({ userId, fullName, email, fileName, reason }) {
    if (userId) {
      await this.notifyUser({
        userId,
        title: `Document Correction Required: ${fileName}`,
        message: reason,
        category: 'document',
        actionUrl: '/student/documents'
      });
    }
    const tpl = EmailTemplates.documentCorrection({ fullName, fileName, reason });
    return sendMail({ to: email, ...tpl });
  },

  async sendAppointmentReminder({
    userId = null,
    fullName,
    email,
    phone,
    scheduledStart,
    meetingMode
  }) {
    if (userId) {
      await this.notifyUser({
        userId,
        title: 'Consultation Reminder',
        message: `Reminder: ${meetingMode} consultation at ${scheduledStart}.`,
        category: 'appointment',
        actionUrl: '/student'
      });
    }
    const tpl = EmailTemplates.appointmentReminder({ fullName, scheduledStart, meetingMode });
    const emailResult = await sendMail({ to: email, ...tpl });
    const whatsappResult = phone
      ? await WhatsAppService.sendTemplateMessage({
          to: phone,
          templateName: WHATSAPP_TEMPLATES.APPOINTMENT_REMINDER,
          bodyParams: [fullName, scheduledStart, meetingMode]
        })
      : { delivered: false, reason: 'No phone number' };

    return { emailResult, whatsappResult };
  },

  async notifyAdminsOverdueTasks() {
    const [overdue] = await pool.query(
      `SELECT ac.id, ac.title, ac.due_date, sa.application_number
       FROM application_checklists ac
       INNER JOIN student_applications sa ON sa.id = ac.application_id
       WHERE ac.is_completed = FALSE AND ac.due_date IS NOT NULL AND ac.due_date < CURDATE()
         AND sa.deleted_at IS NULL`
    );

    if (overdue.length === 0) return { overdueCount: 0, notifiedAdmins: 0 };

    const [admins] = await pool.query(
      `SELECT DISTINCT u.id, u.email
       FROM users u
       INNER JOIN user_roles ur ON ur.user_id = u.id
       INNER JOIN roles r ON r.id = ur.role_id
       WHERE r.slug IN ('SUPER_ADMIN', 'ADMIN') AND u.status = 'active' AND u.deleted_at IS NULL`
    );

    for (const admin of admins) {
      await this.notifyUser({
        userId: admin.id,
        title: `${overdue.length} Overdue Application Task(s)`,
        message: `There are ${overdue.length} overdue checklist task(s) across active applications.`,
        category: 'checklist_overdue',
        actionUrl: '/admin/applications',
        email: admin.email
      });
    }

    return { overdueCount: overdue.length, notifiedAdmins: admins.length };
  }
};
