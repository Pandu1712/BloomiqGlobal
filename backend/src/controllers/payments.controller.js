import { PaymentsModel } from '../models/payments.model.js';
import { AuthModel } from '../models/auth.model.js';
import { RazorpayService } from '../services/razorpay.service.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const PaymentsController = {
  createOrder: asyncHandler(async (req, res) => {
    const orderData = await PaymentsModel.createOrderAndPayment({
      userId: req.user.id,
      serviceIds: req.body.service_ids,
      bookingId: req.body.booking_id,
      couponCode: req.body.coupon_code
    });

    return sendCreated(res, {
      message: 'Payment order created',
      data: orderData
    });
  }),

  verifyPayment: asyncHandler(async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, payment_method } = req.body;

    const isValid = RazorpayService.verifyPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature
    });

    if (!isValid) {
      throw new AppError('Invalid Razorpay payment signature', 400);
    }

    const result = await PaymentsModel.markPaymentCaptured({
      gatewayOrderId: razorpay_order_id,
      gatewayPaymentId: razorpay_payment_id,
      gatewaySignature: razorpay_signature,
      paymentMethod: payment_method || null
    });

    return sendSuccess(res, {
      message: 'Payment verified and invoice generated',
      data: result
    });
  }),

  recordFailure: asyncHandler(async (req, res) => {
    await PaymentsModel.markPaymentFailed({
      gatewayOrderId: req.body.razorpay_order_id,
      payload: { reason: req.body.reason || 'Checkout payment failed' }
    });
    return sendSuccess(res, { message: 'Payment failure recorded' });
  }),

  retryOrder: asyncHandler(async (req, res) => {
    const retryData = await PaymentsModel.retryPaymentForOrder({
      userId: req.user.id,
      orderId: Number(req.params.orderId)
    });
    return sendCreated(res, {
      message: 'Retry payment order created',
      data: retryData
    });
  }),

  handleWebhook: asyncHandler(async (req, res) => {
    const signature = req.get('x-razorpay-signature');
    const rawBody =
      req.rawBody ||
      (Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body));

    const isValid = RazorpayService.verifyWebhookSignature({ rawBody, signature });
    if (!isValid) {
      throw new AppError('Invalid Razorpay webhook signature', 400);
    }

    const payload = Buffer.isBuffer(req.body) ? JSON.parse(rawBody) : req.body;
    const eventType = payload.event || 'unknown';
    const eventId =
      req.get('x-razorpay-event-id') ||
      `${eventType}:${payload.payload?.payment?.entity?.id || payload.created_at || Date.now()}`;

    const isNew = await PaymentsModel.recordWebhookEventIfNew({
      eventId,
      eventType,
      payload
    });

    if (!isNew) {
      return sendSuccess(res, {
        message: 'Duplicate webhook event ignored',
        data: { duplicate: true }
      });
    }

    const paymentEntity = payload.payload?.payment?.entity;
    if (eventType === 'payment.captured' && paymentEntity?.order_id) {
      await PaymentsModel.markPaymentCaptured({
        gatewayOrderId: paymentEntity.order_id,
        gatewayPaymentId: paymentEntity.id,
        paymentMethod: paymentEntity.method || null,
        payload
      });
    } else if (eventType === 'payment.failed' && paymentEntity?.order_id) {
      await PaymentsModel.markPaymentFailed({
        gatewayOrderId: paymentEntity.order_id,
        payload
      });
    }

    return sendSuccess(res, { message: 'Webhook processed', data: { eventId, eventType } });
  }),

  processRefund: asyncHandler(async (req, res) => {
    const refund = await PaymentsModel.processRefund({
      paymentId: Number(req.params.paymentId),
      amount: req.body.amount,
      reason: req.body.reason,
      actorUserId: req.user.id
    });

    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'PAYMENT_REFUND_PROCESSED',
      entityType: 'payments',
      entityId: req.params.paymentId,
      newValues: refund,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    return sendCreated(res, { message: 'Refund processed', data: refund });
  }),

  getReconciliationReport: asyncHandler(async (_req, res) => {
    const report = await PaymentsModel.getReconciliationReport();
    return sendSuccess(res, { message: 'Reconciliation report fetched', data: report });
  })
};
