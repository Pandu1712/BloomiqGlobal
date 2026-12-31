function wrapHtml(title, bodyHtml) {
  return `
    <div style="font-family: Arial, sans-serif; color: #1A2340; max-width: 600px; margin: 0 auto; padding: 24px; background: #FCFBF9; border: 1px solid #DCD0F5; border-radius: 12px;">
      <h2 style="color: #6D5BD0; margin-top: 0;">BloomIQ Global</h2>
      <h3 style="margin-bottom: 12px;">${title}</h3>
      <div style="font-size: 14px; line-height: 1.6;">${bodyHtml}</div>
      <hr style="border: none; border-top: 1px solid #E6E8F0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #4D5875;">BloomIQ Global — International Education Consultancy</p>
    </div>
  `;
}

export const EmailTemplates = {
  welcome({ fullName }) {
    const subject = 'Welcome to BloomIQ Global';
    const text = `Hi ${fullName}, welcome to BloomIQ Global! Your student portal is ready.`;
    const html = wrapHtml(
      'Welcome to BloomIQ Global',
      `<p>Hi ${fullName},</p><p>Welcome to BloomIQ Global! Your student portal is ready for exploring universities and managing applications.</p>`
    );
    return { subject, text, html };
  },

  emailVerification({ fullName, token }) {
    const subject = 'Verify your BloomIQ Global email';
    const text = `Hi ${fullName || 'Student'}, verify your email using token: ${token}`;
    const html = wrapHtml(
      'Verify Your Email',
      `<p>Hi ${fullName || 'Student'},</p><p>Please verify your email address using token: <strong>${token}</strong></p>`
    );
    return { subject, text, html };
  },

  passwordReset({ token }) {
    const subject = 'Reset your BloomIQ Global password';
    const text = `Use this password reset token within 1 hour: ${token}`;
    const html = wrapHtml(
      'Password Reset Request',
      `<p>Use this password reset token within 1 hour:</p><p><strong>${token}</strong></p>`
    );
    return { subject, text, html };
  },

  enquiryConfirmation({ fullName, leadCode }) {
    const subject = `Enquiry Received (${leadCode})`;
    const text = `Hi ${fullName}, we received your study abroad enquiry (${leadCode}). A counsellor will reach out shortly.`;
    const html = wrapHtml(
      'Enquiry Received',
      `<p>Hi ${fullName},</p><p>Thank you for contacting BloomIQ Global. Your enquiry reference is <strong>${leadCode}</strong>.</p>`
    );
    return { subject, text, html };
  },

  consultationBookingConfirmation({ fullName, bookingReference, scheduledStart }) {
    const subject = `Consultation Confirmed (${bookingReference})`;
    const text = `Hi ${fullName}, your consultation (${bookingReference}) is scheduled for ${scheduledStart}.`;
    const html = wrapHtml(
      'Consultation Booking Confirmed',
      `<p>Hi ${fullName},</p><p>Your consultation <strong>${bookingReference}</strong> is scheduled for <strong>${scheduledStart}</strong>.</p>`
    );
    return { subject, text, html };
  },

  paymentConfirmation({ fullName, paymentReference, amount, currency }) {
    const subject = `Payment Confirmed (${paymentReference})`;
    const text = `Hi ${fullName}, we received your payment of ${currency} ${amount} (Ref: ${paymentReference}).`;
    const html = wrapHtml(
      'Payment Confirmed',
      `<p>Hi ${fullName},</p><p>We received your payment of <strong>${currency} ${amount}</strong> (Reference: <strong>${paymentReference}</strong>).</p>`
    );
    return { subject, text, html };
  },

  invoiceEmail({ fullName, invoiceNumber, totalAmount, currency }) {
    const subject = `BloomIQ Global Invoice ${invoiceNumber}`;
    const text = `Hi ${fullName}, your invoice ${invoiceNumber} for ${currency} ${totalAmount} has been issued.`;
    const html = wrapHtml(
      `Invoice ${invoiceNumber}`,
      `<p>Hi ${fullName},</p><p>Your invoice <strong>${invoiceNumber}</strong> for <strong>${currency} ${totalAmount}</strong> has been generated and is available in your Student Portal.</p>`
    );
    return { subject, text, html };
  },

  applicationStatusUpdate({ fullName, applicationNumber, status }) {
    const subject = `Application ${applicationNumber} Status: ${status}`;
    const text = `Hi ${fullName}, your application ${applicationNumber} status is now ${status}.`;
    const html = wrapHtml(
      'Application Status Update',
      `<p>Hi ${fullName},</p><p>Your application <strong>${applicationNumber}</strong> status is now <strong>${status}</strong>.</p>`
    );
    return { subject, text, html };
  },

  documentCorrection({ fullName, fileName, reason }) {
    const subject = `Document Action Required: ${fileName}`;
    const text = `Hi ${fullName}, please review and re-upload "${fileName}". Note: ${reason}`;
    const html = wrapHtml(
      'Document Correction Requested',
      `<p>Hi ${fullName},</p><p>Our verification team requested a correction for <strong>${fileName}</strong>.</p><p>Reason: ${reason}</p>`
    );
    return { subject, text, html };
  },

  appointmentReminder({ fullName, scheduledStart, meetingMode }) {
    const subject = 'Upcoming Consultation Reminder — BloomIQ Global';
    const text = `Hi ${fullName}, reminder for your ${meetingMode} consultation at ${scheduledStart}.`;
    const html = wrapHtml(
      'Appointment Reminder',
      `<p>Hi ${fullName},</p><p>This is a reminder for your upcoming <strong>${meetingMode}</strong> consultation scheduled at <strong>${scheduledStart}</strong>.</p>`
    );
    return { subject, text, html };
  }
};
