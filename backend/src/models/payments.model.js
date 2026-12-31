import crypto from 'node:crypto';
import { pool, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../middlewares/errorHandler.js';
import { RazorpayService } from '../services/razorpay.service.js';

export const PaymentsModel = {
  async getTaxRatePercent(connection = pool) {
    const [rows] = await connection.query(
      `SELECT setting_value FROM admin_settings WHERE setting_key = 'tax.gst_percent' LIMIT 1`
    );
    if (rows[0]?.setting_value !== undefined) {
      const val = Number(rows[0].setting_value);
      if (!Number.isNaN(val) && val >= 0) return val;
    }
    return env.TAX_RATE_PERCENT;
  },

  async createOrderAndPayment({ userId, serviceIds = [], bookingId = null, couponCode = null }) {
    return withTransaction(async (connection) => {
      let subtotal = 0;
      let currencyCode = 'INR';
      let lineItems = [];
      let couponId = null;
      let discountAmount = 0;

      if (bookingId) {
        const [bookingRows] = await connection.query(
          `SELECT id, total_amount, currency_code FROM service_bookings
           WHERE id = ? AND deleted_at IS NULL FOR UPDATE`,
          [bookingId]
        );
        const booking = bookingRows[0];
        if (!booking) throw new AppError('Booking not found', 404);
        subtotal = Number(booking.total_amount);
        currencyCode = booking.currency_code || 'INR';
        lineItems = [
          { serviceId: null, title: `Service Booking #${booking.id}`, unitPrice: subtotal }
        ];
      } else {
        if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
          throw new AppError('Select at least one service or booking', 400);
        }
        const placeholders = serviceIds.map(() => '?').join(', ');
        const [serviceRows] = await connection.query(
          `SELECT id, title, price_amount, discount_price, currency_code
           FROM services
           WHERE id IN (${placeholders}) AND deleted_at IS NULL AND is_active = TRUE`,
          serviceIds
        );
        if (serviceRows.length !== serviceIds.length) {
          throw new AppError('One or more selected services are unavailable', 400);
        }

        currencyCode = serviceRows[0].currency_code || 'INR';
        lineItems = serviceRows.map((s) => {
          const price =
            s.discount_price !== null && Number(s.discount_price) >= 0
              ? Number(s.discount_price)
              : Number(s.price_amount);
          subtotal += price;
          return { serviceId: s.id, title: s.title, unitPrice: price };
        });
        subtotal = Number(subtotal.toFixed(2));

        if (couponCode) {
          const [couponRows] = await connection.query(
            `SELECT * FROM coupons
             WHERE code = ? AND is_active = TRUE
               AND (valid_from IS NULL OR valid_from <= NOW())
               AND (valid_until IS NULL OR valid_until >= NOW())
             FOR UPDATE`,
            [couponCode.toUpperCase()]
          );
          const coupon = couponRows[0];
          if (!coupon) throw new AppError('Invalid or expired coupon', 400);
          if (subtotal < Number(coupon.min_order_amount)) {
            throw new AppError(`Minimum amount for coupon is ${coupon.min_order_amount}`, 400);
          }
          discountAmount =
            coupon.discount_type === 'percentage'
              ? (subtotal * Number(coupon.discount_value)) / 100
              : Number(coupon.discount_value);
          if (coupon.max_discount_amount !== null) {
            discountAmount = Math.min(discountAmount, Number(coupon.max_discount_amount));
          }
          discountAmount = Number(Math.min(subtotal, discountAmount).toFixed(2));
          couponId = coupon.id;
        }
      }

      const taxableAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
      const taxRate = await this.getTaxRatePercent(connection);
      const taxAmount = Number(((taxableAmount * taxRate) / 100).toFixed(2));
      const totalAmount = Number((taxableAmount + taxAmount).toFixed(2));

      if (totalAmount <= 0) {
        throw new AppError('Order total must be greater than zero for online payment', 400);
      }

      const orderNumber = `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const [orderRes] = await connection.query(
        `INSERT INTO orders (
          order_number, user_id, booking_id, coupon_id, subtotal_amount, discount_amount,
          tax_amount, total_amount, currency_code, order_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          orderNumber,
          userId,
          bookingId,
          couponId,
          subtotal,
          discountAmount,
          taxAmount,
          totalAmount,
          currencyCode
        ]
      );
      const orderId = orderRes.insertId;

      for (const item of lineItems) {
        await connection.query(
          `INSERT INTO order_items (order_id, service_id, item_title, quantity, unit_price, tax_amount, line_total)
           VALUES (?, ?, ?, 1, ?, 0.00, ?)`,
          [orderId, item.serviceId, item.title, item.unitPrice, item.unitPrice]
        );
      }

      const amountPaise = Math.round(totalAmount * 100);
      const rzpOrder = await RazorpayService.createOrder({
        amountPaise,
        currency: currencyCode,
        receipt: orderNumber,
        notes: { orderId: String(orderId), userId: String(userId) }
      });

      const paymentReference = `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const [payRes] = await connection.query(
        `INSERT INTO payments (
          order_id, user_id, payment_reference, gateway, gateway_order_id,
          amount, currency_code, status
        ) VALUES (?, ?, ?, 'razorpay', ?, ?, ?, 'created')`,
        [orderId, userId, paymentReference, rzpOrder.id, totalAmount, currencyCode]
      );

      return {
        orderId,
        orderNumber,
        paymentId: payRes.insertId,
        paymentReference,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: RazorpayService.getPublicKeyId(),
        amount: totalAmount,
        amountPaise,
        currency: currencyCode,
        taxAmount,
        taxRatePercent: taxRate
      };
    });
  },

  async retryPaymentForOrder({ userId, orderId }) {
    return withTransaction(async (connection) => {
      const [orderRows] = await connection.query(
        `SELECT * FROM orders WHERE id = ? AND user_id = ? AND deleted_at IS NULL FOR UPDATE`,
        [orderId, userId]
      );
      const order = orderRows[0];
      if (!order) throw new AppError('Order not found', 404);
      if (order.order_status === 'paid') {
        throw new AppError('Order is already paid', 400);
      }

      const totalAmount = Number(order.total_amount);
      const amountPaise = Math.round(totalAmount * 100);
      const rzpOrder = await RazorpayService.createOrder({
        amountPaise,
        currency: order.currency_code,
        receipt: `${order.order_number}-R`,
        notes: { orderId: String(order.id), retry: 'true' }
      });

      const paymentReference = `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await connection.query(`UPDATE orders SET order_status = 'pending' WHERE id = ?`, [order.id]);
      const [payRes] = await connection.query(
        `INSERT INTO payments (
          order_id, user_id, payment_reference, gateway, gateway_order_id,
          amount, currency_code, status
        ) VALUES (?, ?, ?, 'razorpay', ?, ?, ?, 'created')`,
        [order.id, userId, paymentReference, rzpOrder.id, totalAmount, order.currency_code]
      );

      return {
        orderId: order.id,
        orderNumber: order.order_number,
        paymentId: payRes.insertId,
        paymentReference,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: RazorpayService.getPublicKeyId(),
        amount: totalAmount,
        amountPaise,
        currency: order.currency_code
      };
    });
  },

  async markPaymentCaptured({
    gatewayOrderId,
    gatewayPaymentId,
    gatewaySignature = null,
    paymentMethod = null,
    payload = null
  }) {
    return withTransaction(async (connection) => {
      const [payRows] = await connection.query(
        `SELECT p.*, o.booking_id, o.subtotal_amount, o.tax_amount, o.total_amount, u.full_name, u.email
         FROM payments p
         INNER JOIN orders o ON o.id = p.order_id
         INNER JOIN users u ON u.id = p.user_id
         WHERE p.gateway_order_id = ?
         FOR UPDATE`,
        [gatewayOrderId]
      );
      const payment = payRows[0];
      if (!payment) throw new AppError('Payment order not found', 404);

      if (payment.status === 'captured') {
        const [invRows] = await connection.query(
          `SELECT * FROM invoices WHERE order_id = ? LIMIT 1`,
          [payment.order_id]
        );
        return { alreadyCaptured: true, paymentId: payment.id, invoice: invRows[0] || null };
      }

      await connection.query(
        `UPDATE payments SET
          gateway_payment_id = ?,
          gateway_signature = COALESCE(?, gateway_signature),
          payment_method = COALESCE(?, payment_method),
          status = 'captured',
          paid_at = NOW(),
          gateway_payload = COALESCE(?, gateway_payload)
         WHERE id = ?`,
        [
          gatewayPaymentId,
          gatewaySignature,
          paymentMethod,
          payload ? JSON.stringify(payload) : null,
          payment.id
        ]
      );

      await connection.query(`UPDATE orders SET order_status = 'paid' WHERE id = ?`, [
        payment.order_id
      ]);

      if (payment.booking_id) {
        await connection.query(
          `UPDATE service_bookings SET booking_status = 'confirmed' WHERE id = ?`,
          [payment.booking_id]
        );
      }

      const invoiceNumber = `INV-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      await connection.query(
        `INSERT IGNORE INTO invoices (
          invoice_number, order_id, user_id, billing_name, billing_email,
          subtotal_amount, tax_amount, total_amount, currency_code
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          invoiceNumber,
          payment.order_id,
          payment.user_id,
          payment.full_name,
          payment.email,
          payment.subtotal_amount,
          payment.tax_amount,
          payment.total_amount,
          payment.currency_code
        ]
      );

      const [invRows] = await connection.query(
        `SELECT * FROM invoices WHERE order_id = ? LIMIT 1`,
        [payment.order_id]
      );

      return { alreadyCaptured: false, paymentId: payment.id, invoice: invRows[0] || null };
    });
  },

  async markPaymentFailed({ gatewayOrderId, payload = null }) {
    return withTransaction(async (connection) => {
      const [payRows] = await connection.query(
        `SELECT id, order_id, status FROM payments WHERE gateway_order_id = ? FOR UPDATE`,
        [gatewayOrderId]
      );
      const payment = payRows[0];
      if (!payment || payment.status === 'captured') return;

      await connection.query(
        `UPDATE payments SET status = 'failed', gateway_payload = COALESCE(?, gateway_payload) WHERE id = ?`,
        [payload ? JSON.stringify(payload) : null, payment.id]
      );
      await connection.query(`UPDATE orders SET order_status = 'failed' WHERE id = ?`, [
        payment.order_id
      ]);
    });
  },

  async recordWebhookEventIfNew({ eventId, eventType, payload }) {
    const [res] = await pool.query(
      `INSERT IGNORE INTO payment_webhook_events (event_id, event_type, payload)
       VALUES (?, ?, ?)`,
      [eventId, eventType, JSON.stringify(payload)]
    );
    return res.affectedRows > 0;
  },

  async processRefund({ paymentId, amount, reason, actorUserId }) {
    return withTransaction(async (connection) => {
      const [payRows] = await connection.query(`SELECT * FROM payments WHERE id = ? FOR UPDATE`, [
        paymentId
      ]);
      const payment = payRows[0];
      if (!payment) throw new AppError('Payment not found', 404);
      if (payment.status !== 'captured') {
        throw new AppError('Only captured payments are eligible for refund', 400);
      }

      const [[{ refundedTotal }]] = await connection.query(
        `SELECT COALESCE(SUM(amount), 0) AS refundedTotal
         FROM refunds WHERE payment_id = ? AND status IN ('processed', 'processing')`,
        [paymentId]
      );

      const refundAmount = amount !== undefined ? Number(amount) : Number(payment.amount);
      const remaining = Number(payment.amount) - Number(refundedTotal || 0);
      if (refundAmount <= 0 || refundAmount > remaining) {
        throw new AppError(`Refund amount exceeds eligible balance (${remaining.toFixed(2)})`, 400);
      }

      const rzpRefund = await RazorpayService.createRefund({
        gatewayPaymentId: payment.gateway_payment_id,
        amountPaise: Math.round(refundAmount * 100),
        notes: { reason: reason || 'Admin refund' }
      });

      const refundReference = `RFD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const [refRes] = await connection.query(
        `INSERT INTO refunds (
          payment_id, order_id, refund_reference, gateway_refund_id, amount,
          currency_code, reason, status, processed_by_user_id, processed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'processed', ?, NOW())`,
        [
          payment.id,
          payment.order_id,
          refundReference,
          rzpRefund.id,
          refundAmount,
          payment.currency_code,
          reason || null,
          actorUserId
        ]
      );

      const isFullRefund = Number(refundedTotal || 0) + refundAmount >= Number(payment.amount);
      await connection.query(`UPDATE orders SET order_status = ? WHERE id = ?`, [
        isFullRefund ? 'refunded' : 'partially_refunded',
        payment.order_id
      ]);
      if (isFullRefund) {
        await connection.query(`UPDATE payments SET status = 'refunded' WHERE id = ?`, [
          payment.id
        ]);
      }

      return {
        refundId: refRes.insertId,
        refundReference,
        gatewayRefundId: rzpRefund.id,
        amount: refundAmount,
        isFullRefund
      };
    });
  },

  async getReconciliationReport() {
    const [[summary]] = await pool.query(`
      SELECT
        COUNT(*) AS totalTransactions,
        SUM(status = 'captured') AS capturedCount,
        SUM(status = 'failed') AS failedCount,
        SUM(status = 'created') AS pendingCount,
        COALESCE(SUM(CASE WHEN status = 'captured' THEN amount ELSE 0 END), 0) AS capturedAmount,
        COALESCE((SELECT SUM(tax_amount) FROM orders WHERE order_status IN ('paid', 'partially_refunded', 'refunded')), 0) AS totalTaxCollected,
        COALESCE((SELECT SUM(amount) FROM refunds WHERE status = 'processed'), 0) AS totalRefunded
      FROM payments
    `);

    const [recentPayments] = await pool.query(`
      SELECT p.id, p.payment_reference, p.gateway_order_id, p.gateway_payment_id,
             p.amount, p.currency_code, p.status, p.paid_at, p.created_at,
             o.order_number, u.full_name, u.email
      FROM payments p
      INNER JOIN orders o ON o.id = p.order_id
      INNER JOIN users u ON u.id = p.user_id
      ORDER BY p.created_at DESC
      LIMIT 50
    `);

    return {
      summary: {
        totalTransactions: Number(summary.totalTransactions || 0),
        capturedCount: Number(summary.capturedCount || 0),
        failedCount: Number(summary.failedCount || 0),
        pendingCount: Number(summary.pendingCount || 0),
        capturedAmount: Number(summary.capturedAmount || 0),
        totalTaxCollected: Number(summary.totalTaxCollected || 0),
        totalRefunded: Number(summary.totalRefunded || 0),
        netRevenue: Number(
          (Number(summary.capturedAmount || 0) - Number(summary.totalRefunded || 0)).toFixed(2)
        )
      },
      recentPayments
    };
  }
};
