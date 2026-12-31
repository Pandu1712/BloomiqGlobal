import crypto from 'node:crypto';
import { pool, withTransaction } from '../config/db.js';
import { AppError } from '../middlewares/errorHandler.js';

export const BookingsModel = {
  async listAvailableSlots({ date, mode } = {}) {
    const conditions = ['is_active = TRUE', 'booked_count < max_bookings'];
    const params = [];

    if (date) {
      conditions.push('slot_date = ?');
      params.push(date);
    } else {
      conditions.push('slot_date >= CURDATE()');
    }

    if (mode) {
      conditions.push('consultation_mode = ?');
      params.push(mode);
    }

    const [rows] = await pool.query(
      `SELECT id, counsellor_user_id, slot_date, start_time, end_time, consultation_mode, max_bookings, booked_count
       FROM appointment_slots
       WHERE ${conditions.join(' AND ')}
       ORDER BY slot_date ASC, start_time ASC`,
      params
    );
    return rows;
  },

  async validateCoupon({ code, subtotal }) {
    const [rows] = await pool.query(
      `SELECT * FROM coupons
       WHERE code = ? AND is_active = TRUE
         AND (valid_from IS NULL OR valid_from <= NOW())
         AND (valid_until IS NULL OR valid_until >= NOW())
       LIMIT 1`,
      [code.toUpperCase()]
    );
    const coupon = rows[0];
    if (!coupon) {
      throw new AppError('Invalid or expired coupon code', 400);
    }
    if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
      throw new AppError('Coupon usage limit reached', 400);
    }
    if (Number(subtotal) < Number(coupon.min_order_amount)) {
      throw new AppError(`Minimum order amount for this coupon is ${coupon.min_order_amount}`, 400);
    }

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (Number(subtotal) * Number(coupon.discount_value)) / 100;
      if (coupon.max_discount_amount !== null) {
        discount = Math.min(discount, Number(coupon.max_discount_amount));
      }
    } else {
      discount = Math.min(Number(subtotal), Number(coupon.discount_value));
    }

    discount = Number(discount.toFixed(2));
    const total = Math.max(0, Number((Number(subtotal) - discount).toFixed(2)));

    return { coupon, discountAmount: discount, totalAmount: total };
  },

  async createBookingAtomic({
    userId = null,
    slotId,
    serviceIds,
    consultationMode,
    customerName,
    customerEmail,
    customerPhone,
    couponCode,
    notes
  }) {
    return withTransaction(async (connection) => {
      // 1. Lock slot row to prevent double booking
      const [slotRows] = await connection.query(
        `SELECT id, counsellor_user_id, slot_date, start_time, end_time, consultation_mode, max_bookings, booked_count, is_active
         FROM appointment_slots
         WHERE id = ?
         FOR UPDATE`,
        [slotId]
      );
      const slot = slotRows[0];
      if (!slot || !slot.is_active) {
        throw new AppError('Selected appointment slot is no longer available', 409);
      }
      if (slot.booked_count >= slot.max_bookings) {
        throw new AppError(
          'This time slot is already fully booked. Please choose another slot.',
          409
        );
      }

      // 2. Fetch active, bookable services
      const placeholders = serviceIds.map(() => '?').join(', ');
      const [serviceRows] = await connection.query(
        `SELECT id, title, service_type, price_amount, discount_price, currency_code
         FROM services
         WHERE id IN (${placeholders}) AND deleted_at IS NULL AND is_active = TRUE AND is_bookable = TRUE`,
        serviceIds
      );
      if (serviceRows.length !== serviceIds.length) {
        throw new AppError('One or more selected services are unavailable for booking', 400);
      }

      let subtotal = 0;
      const currencyCode = serviceRows[0].currency_code || 'INR';
      const lineItems = serviceRows.map((svc) => {
        const effectivePrice =
          svc.discount_price !== null && Number(svc.discount_price) >= 0
            ? Number(svc.discount_price)
            : Number(svc.price_amount);
        subtotal += effectivePrice;
        return { serviceId: svc.id, title: svc.title, unitPrice: effectivePrice };
      });
      subtotal = Number(subtotal.toFixed(2));

      // 3. Apply coupon if provided
      let couponId = null;
      let discountAmount = 0;
      let totalAmount = subtotal;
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
        if (!coupon) throw new AppError('Invalid or expired coupon code', 400);
        if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
          throw new AppError('Coupon usage limit reached', 400);
        }
        if (subtotal < Number(coupon.min_order_amount)) {
          throw new AppError(
            `Minimum order amount for this coupon is ${coupon.min_order_amount}`,
            400
          );
        }

        if (coupon.discount_type === 'percentage') {
          discountAmount = (subtotal * Number(coupon.discount_value)) / 100;
          if (coupon.max_discount_amount !== null) {
            discountAmount = Math.min(discountAmount, Number(coupon.max_discount_amount));
          }
        } else {
          discountAmount = Math.min(subtotal, Number(coupon.discount_value));
        }
        discountAmount = Number(discountAmount.toFixed(2));
        totalAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
        couponId = coupon.id;

        await connection.query(`UPDATE coupons SET used_count = used_count + 1 WHERE id = ?`, [
          coupon.id
        ]);
      }

      // 4. Increment slot booked_count
      await connection.query(
        `UPDATE appointment_slots SET booked_count = booked_count + 1 WHERE id = ?`,
        [slot.id]
      );

      // 5. Create service_booking + booking_items
      const bookingReference = `BKG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const requiresPayment = totalAmount > 0;
      const bookingStatus = requiresPayment ? 'pending' : 'confirmed';

      const [bookingRes] = await connection.query(
        `INSERT INTO service_bookings (
          booking_reference, user_id, customer_name, customer_email, customer_phone,
          booking_status, total_amount, currency_code, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          bookingReference,
          userId,
          customerName,
          customerEmail,
          customerPhone,
          bookingStatus,
          totalAmount,
          currencyCode,
          notes || null
        ]
      );
      const bookingId = bookingRes.insertId;

      for (const item of lineItems) {
        await connection.query(
          `INSERT INTO booking_items (booking_id, service_id, quantity, unit_price, line_total)
           VALUES (?, ?, 1, ?, ?)`,
          [bookingId, item.serviceId, item.unitPrice, item.unitPrice]
        );
      }

      // 6. Create appointment linked to slot_id
      const scheduledStart = new Date(`${String(slot.slot_date).slice(0, 10)}T${slot.start_time}`);
      const scheduledEnd = new Date(`${String(slot.slot_date).slice(0, 10)}T${slot.end_time}`);
      const appointmentType = requiresPayment ? 'paid_counselling' : 'free_discovery';

      const [apptRes] = await connection.query(
        `INSERT INTO appointments (
          booking_id, slot_id, counsellor_user_id, guest_name, guest_email, guest_phone,
          appointment_type, scheduled_start, scheduled_end, meeting_mode, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled')`,
        [
          bookingId,
          slot.id,
          slot.counsellor_user_id || null,
          customerName,
          customerEmail,
          customerPhone,
          appointmentType,
          scheduledStart,
          scheduledEnd,
          consultationMode || slot.consultation_mode
        ]
      );

      // 7. Create pending order if payment is required (and user is known or guest order)
      let orderNumber = null;
      let orderId = null;
      if (requiresPayment && userId) {
        orderNumber = `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
        const [orderRes] = await connection.query(
          `INSERT INTO orders (
            order_number, user_id, booking_id, coupon_id, subtotal_amount, discount_amount,
            tax_amount, total_amount, currency_code, order_status
          ) VALUES (?, ?, ?, ?, ?, ?, 0.00, ?, ?, 'pending')`,
          [
            orderNumber,
            userId,
            bookingId,
            couponId,
            subtotal,
            discountAmount,
            totalAmount,
            currencyCode
          ]
        );
        orderId = orderRes.insertId;

        for (const item of lineItems) {
          await connection.query(
            `INSERT INTO order_items (order_id, service_id, item_title, quantity, unit_price, tax_amount, line_total)
             VALUES (?, ?, ?, 1, ?, 0.00, ?)`,
            [orderId, item.serviceId, item.title, item.unitPrice, item.unitPrice]
          );
        }
      }

      return {
        bookingId,
        bookingReference,
        bookingStatus,
        appointmentId: apptRes.insertId,
        requiresPayment,
        subtotalAmount: subtotal,
        discountAmount,
        totalAmount,
        currencyCode,
        orderId,
        orderNumber
      };
    });
  }
};
