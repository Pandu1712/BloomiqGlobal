import { BookingsModel } from '../models/bookings.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const BookingsController = {
  listAvailableSlots: asyncHandler(async (req, res) => {
    const slots = await BookingsModel.listAvailableSlots({
      date: req.query.date,
      mode: req.query.mode
    });
    return sendSuccess(res, { message: 'Available slots fetched', data: { slots } });
  }),

  validateCoupon: asyncHandler(async (req, res) => {
    const result = await BookingsModel.validateCoupon(req.body);
    return sendSuccess(res, {
      message: 'Coupon applied',
      data: {
        code: result.coupon.code,
        discountAmount: result.discountAmount,
        totalAmount: result.totalAmount
      }
    });
  }),

  createBooking: asyncHandler(async (req, res) => {
    const result = await BookingsModel.createBookingAtomic({
      userId: req.user?.id || null,
      slotId: req.body.slot_id,
      serviceIds: req.body.service_ids,
      consultationMode: req.body.consultation_mode,
      customerName: req.body.customer_name,
      customerEmail: req.body.customer_email,
      customerPhone: req.body.customer_phone,
      couponCode: req.body.coupon_code,
      notes: req.body.notes
    });

    return sendCreated(res, {
      message: result.requiresPayment
        ? 'Booking created. Complete payment to confirm your slot.'
        : 'Consultation booking confirmed.',
      data: result
    });
  })
};
