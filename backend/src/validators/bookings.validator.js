import { z } from 'zod';

export const validateCouponSchema = {
  body: z.object({
    code: z.string().trim().min(2).max(50),
    subtotal: z.coerce.number().nonnegative()
  })
};

export const createBookingSchema = {
  body: z.object({
    slot_id: z.coerce.number().int().positive(),
    service_ids: z.array(z.coerce.number().int().positive()).min(1, 'Select at least one service'),
    consultation_mode: z.enum(['online', 'phone', 'in_person']).default('online'),
    customer_name: z.string().trim().min(2).max(150),
    customer_email: z.string().trim().email().max(191).toLowerCase(),
    customer_phone: z.string().trim().min(7).max(30),
    coupon_code: z.string().trim().max(50).optional(),
    notes: z.string().trim().max(2000).optional()
  })
};
