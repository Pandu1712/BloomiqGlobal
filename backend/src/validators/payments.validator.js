import { z } from 'zod';

export const createPaymentOrderSchema = {
  body: z
    .object({
      service_ids: z.array(z.coerce.number().int().positive()).optional(),
      booking_id: z.coerce.number().int().positive().optional(),
      coupon_code: z.string().trim().max(50).optional()
    })
    .refine((d) => (d.service_ids && d.service_ids.length > 0) || d.booking_id, {
      message: 'Provide service_ids or booking_id'
    })
};

export const verifyPaymentSchema = {
  body: z.object({
    razorpay_order_id: z.string().min(4),
    razorpay_payment_id: z.string().min(4),
    razorpay_signature: z.string().min(8),
    payment_method: z.string().max(64).optional()
  })
};

export const paymentFailureSchema = {
  body: z.object({
    razorpay_order_id: z.string().min(4),
    reason: z.string().max(500).optional()
  })
};

export const processRefundSchema = {
  params: z.object({ paymentId: z.coerce.number().int().positive() }),
  body: z.object({
    amount: z.coerce.number().positive().optional(),
    reason: z.string().trim().max(255).optional()
  })
};
