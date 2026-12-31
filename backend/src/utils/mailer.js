import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

let transporter = null;

function getTransporter() {
  if (!env.SMTP_HOST || !env.SMTP_USER) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS
      }
    });
  }
  return transporter;
}

export async function sendMail({ to, subject, html, text }) {
  const mailer = getTransporter();
  if (!mailer) {
    if (env.NODE_ENV !== 'test') {
      logger.info('Email delivery skipped (SMTP not configured)', { to, subject });
    }
    return { delivered: false, reason: 'SMTP not configured' };
  }

  const info = await mailer.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html
  });

  return { delivered: true, messageId: info.messageId };
}
