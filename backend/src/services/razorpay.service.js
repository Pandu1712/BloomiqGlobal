import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';

let razorpayInstance = null;

function getClient() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET
    });
  }
  return razorpayInstance;
}

export const RazorpayService = {
  getPublicKeyId() {
    return env.RAZORPAY_KEY_ID || '';
  },

  async createOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
    const client = getClient();
    if (!client) {
      return {
        id: `order_sandbox_${crypto.randomBytes(6).toString('hex')}`,
        amount: amountPaise,
        currency,
        receipt,
        status: 'created',
        isSandbox: true
      };
    }

    return client.orders.create({
      amount: amountPaise,
      currency,
      receipt,
      notes
    });
  },

  verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
    if (!env.RAZORPAY_KEY_SECRET) {
      return false;
    }
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expected = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpaySignature || ''));
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  },

  verifyWebhookSignature({ rawBody, signature }) {
    if (!env.RAZORPAY_WEBHOOK_SECRET || !rawBody || !signature) {
      return false;
    }
    const expected = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    const a = Buffer.from(expected);
    const b = Buffer.from(String(signature));
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  },

  async createRefund({ gatewayPaymentId, amountPaise, notes = {} }) {
    const client = getClient();
    if (!client) {
      return {
        id: `rfnd_sandbox_${crypto.randomBytes(6).toString('hex')}`,
        payment_id: gatewayPaymentId,
        amount: amountPaise,
        status: 'processed'
      };
    }

    return client.payments.refund(gatewayPaymentId, {
      amount: amountPaise,
      notes
    });
  }
};
