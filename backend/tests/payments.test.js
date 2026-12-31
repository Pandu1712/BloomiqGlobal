import crypto from 'node:crypto';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { PaymentsModel } from '../src/models/payments.model.js';
import { AuthModel } from '../src/models/auth.model.js';
import { ROLES, hashPassword } from '../src/utils/authTokens.js';

async function loginAs(role, permissions, id = 20) {
  const passwordHash = await hashPassword('Pass1234');
  vi.spyOn(AuthModel, 'findUserForAuthByEmail').mockResolvedValueOnce({
    id,
    email: 'user@bloomiqglobal.com',
    password_hash: passwordHash,
    status: 'active'
  });
  vi.spyOn(AuthModel, 'findUserWithAccessById').mockResolvedValue({
    id,
    email: 'user@bloomiqglobal.com',
    status: 'active',
    roles: [role],
    permissions
  });
  vi.spyOn(AuthModel, 'createSession').mockResolvedValueOnce();
  vi.spyOn(AuthModel, 'recordAuditLog').mockResolvedValue();
  vi.spyOn(AuthModel, 'findActiveSessionByJti').mockResolvedValue({
    id: 800 + id,
    user_id: id,
    jti: `jti-${id}`
  });

  const agent = request.agent(app);
  const url = role === ROLES.STUDENT ? '/api/v1/auth/login' : '/api/v1/auth/admin/login';
  const loginRes = await agent.post(url).send({
    email: 'user@bloomiqglobal.com',
    password: 'Pass1234'
  });
  return { agent, csrf: loginRes.body.data.csrfToken };
}

describe('Phase 12 Razorpay Payment Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    env.RAZORPAY_KEY_ID = 'rzp_test_key';
    env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_12345';
    env.RAZORPAY_WEBHOOK_SECRET = 'rzp_webhook_secret_12345';
  });

  it('creates a payment order and verifies valid vs invalid Razorpay signatures', async () => {
    const { agent, csrf } = await loginAs(ROLES.STUDENT, [], 20);

    vi.spyOn(PaymentsModel, 'createOrderAndPayment').mockResolvedValueOnce({
      orderId: 10,
      orderNumber: 'ORD-1001',
      paymentId: 50,
      razorpayOrderId: 'order_test_123',
      razorpayKeyId: 'rzp_test_key',
      amount: 1180,
      amountPaise: 118000,
      currency: 'INR',
      taxAmount: 180,
      taxRatePercent: 18
    });

    const createRes = await agent
      .post('/api/v1/payments/create-order')
      .set('x-csrf-token', csrf)
      .send({ service_ids: [1] });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.razorpayKeyId).toBe('rzp_test_key');
    expect(JSON.stringify(createRes.body)).not.toContain('rzp_test_secret_12345');

    // Invalid signature -> 400
    const badVerify = await agent.post('/api/v1/payments/verify').set('x-csrf-token', csrf).send({
      razorpay_order_id: 'order_test_123',
      razorpay_payment_id: 'pay_test_999',
      razorpay_signature: 'invalid_sig'
    });
    expect(badVerify.status).toBe(400);

    // Valid HMAC-SHA256 signature -> 200
    const validSig = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
      .update('order_test_123|pay_test_999')
      .digest('hex');

    vi.spyOn(PaymentsModel, 'markPaymentCaptured').mockResolvedValueOnce({
      alreadyCaptured: false,
      paymentId: 50,
      invoice: { invoice_number: 'INV-2026-ABC123' }
    });

    const okVerify = await agent.post('/api/v1/payments/verify').set('x-csrf-token', csrf).send({
      razorpay_order_id: 'order_test_123',
      razorpay_payment_id: 'pay_test_999',
      razorpay_signature: validSig,
      payment_method: 'upi'
    });
    expect(okVerify.status).toBe(200);
    expect(okVerify.body.data.invoice.invoice_number).toBe('INV-2026-ABC123');
  });

  it('verifies webhook signatures and prevents duplicate webhook events', async () => {
    const payload = {
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_wh_1',
            order_id: 'order_wh_1',
            method: 'upi'
          }
        }
      }
    };
    const rawBody = JSON.stringify(payload);
    const sig = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest('hex');

    // Invalid signature -> 400
    const badWh = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'bad_sig')
      .send(rawBody);
    expect(badWh.status).toBe(400);

    // Valid first delivery -> processed
    vi.spyOn(PaymentsModel, 'recordWebhookEventIfNew').mockResolvedValueOnce(true);
    const captureSpy = vi.spyOn(PaymentsModel, 'markPaymentCaptured').mockResolvedValueOnce({
      alreadyCaptured: false,
      paymentId: 51
    });

    const okWh = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', sig)
      .set('x-razorpay-event-id', 'evt_unique_1')
      .send(rawBody);
    expect(okWh.status).toBe(200);
    expect(captureSpy).toHaveBeenCalledTimes(1);

    // Duplicate delivery -> ignored
    vi.spyOn(PaymentsModel, 'recordWebhookEventIfNew').mockResolvedValueOnce(false);
    const dupWh = await request(app)
      .post('/api/v1/payments/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', sig)
      .set('x-razorpay-event-id', 'evt_unique_1')
      .send(rawBody);
    expect(dupWh.status).toBe(200);
    expect(dupWh.body.data.duplicate).toBe(true);
    expect(captureSpy).toHaveBeenCalledTimes(1);
  });

  it('allows FINANCE_MANAGER to view reconciliation report and process refunds', async () => {
    const { agent, csrf } = await loginAs(ROLES.FINANCE_MANAGER, ['finance.manage'], 9);

    vi.spyOn(PaymentsModel, 'getReconciliationReport').mockResolvedValueOnce({
      summary: { capturedAmount: 5000, totalTaxCollected: 900, totalRefunded: 0, netRevenue: 5000 },
      recentPayments: []
    });

    const reportRes = await agent.get('/api/v1/admin/payments/reconciliation');
    expect(reportRes.status).toBe(200);
    expect(reportRes.body.data.summary.netRevenue).toBe(5000);

    vi.spyOn(PaymentsModel, 'processRefund').mockResolvedValueOnce({
      refundId: 1,
      refundReference: 'RFD-ABCD1234',
      amount: 1000,
      isFullRefund: false
    });

    const refundRes = await agent
      .post('/api/v1/admin/payments/50/refund')
      .set('x-csrf-token', csrf)
      .send({ amount: 1000, reason: 'Partial service cancellation' });
    expect(refundRes.status).toBe(201);
    expect(refundRes.body.data.refundReference).toBe('RFD-ABCD1234');
  });
});
