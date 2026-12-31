import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const WHATSAPP_TEMPLATES = Object.freeze({
  ENQUIRY_CONFIRMATION: 'bloomiq_enquiry_confirmation',
  BOOKING_CONFIRMATION: 'bloomiq_booking_confirmation',
  APPOINTMENT_REMINDER: 'bloomiq_appointment_reminder',
  APPLICATION_UPDATE: 'bloomiq_application_update',
  SUPPORT_FOLLOWUP: 'bloomiq_support_followup'
});

export const WhatsAppService = {
  isConfigured() {
    return Boolean(env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_ACCESS_TOKEN);
  },

  buildClickToChatUrl({ phone = env.WHATSAPP_BUSINESS_NUMBER, text = '' } = {}) {
    const digits = String(phone || '').replace(/[^0-9]/g, '');
    if (!digits) return null;
    const query = text ? `?text=${encodeURIComponent(text)}` : '';
    return `https://wa.me/${digits}${query}`;
  },

  /**
   * Sends an approved WhatsApp Business Cloud API template message.
   * Never simulates successful delivery when credentials are not configured.
   */
  async sendTemplateMessage({ to, templateName, languageCode = 'en', bodyParams = [] }) {
    if (!this.isConfigured()) {
      return { delivered: false, reason: 'WhatsApp Cloud API not configured' };
    }

    const recipient = String(to || '').replace(/[^0-9]/g, '');
    if (!recipient) {
      return { delivered: false, reason: 'Invalid recipient phone number' };
    }

    const endpoint = `${env.WHATSAPP_API_URL}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const components =
      bodyParams.length > 0
        ? [
            {
              type: 'body',
              parameters: bodyParams.map((val) => ({ type: 'text', text: String(val) }))
            }
          ]
        : [];

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: { code: languageCode },
          ...(components.length > 0 ? { components } : {})
        }
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      logger.error('WhatsApp Cloud API delivery failed', {
        status: response.status,
        error: data.error
      });
      return {
        delivered: false,
        reason: data.error?.message || `HTTP ${response.status}`
      };
    }

    return {
      delivered: true,
      messageId: data.messages?.[0]?.id || null
    };
  }
};
