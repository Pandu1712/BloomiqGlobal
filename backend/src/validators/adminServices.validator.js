import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createServiceSchema = {
  body: z.object({
    category_id: z.coerce.number().int().positive(),
    title: z.string().trim().min(2).max(180),
    slug: z.string().trim().regex(slugRegex),
    service_type: z.enum(['free_consultation', 'paid_consultation', 'package', 'addon']),
    short_description: z.string().trim().max(300).optional(),
    full_description: z.string().trim().optional(),
    price_amount: z.coerce.number().nonnegative(),
    discount_price: z.coerce.number().nonnegative().nullable().optional(),
    currency_code: z.string().trim().length(3).optional(),
    duration_minutes: z.coerce.number().int().positive().optional(),
    delivery_method: z.enum(['online', 'phone', 'in_person', 'hybrid']).optional(),
    eligibility: z.string().trim().optional(),
    required_documents: z.array(z.string().trim()).optional(),
    deliverables: z.array(z.string().trim()).optional(),
    is_featured: z.boolean().optional(),
    is_bookable: z.boolean().optional(),
    is_active: z.boolean().optional()
  })
};

export const updateServiceSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: createServiceSchema.body.partial()
};

export const createSlotSchema = {
  body: z.object({
    counsellor_user_id: z.coerce.number().int().positive().optional(),
    slot_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
    start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    consultation_mode: z.enum(['online', 'phone', 'in_person']).default('online'),
    max_bookings: z.coerce.number().int().min(1).max(20).default(1),
    is_active: z.boolean().default(true)
  })
};

export const updateSlotSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    is_active: z.boolean().optional(),
    max_bookings: z.coerce.number().int().min(1).max(20).optional(),
    consultation_mode: z.enum(['online', 'phone', 'in_person']).optional()
  })
};
