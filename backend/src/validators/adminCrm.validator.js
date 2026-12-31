import { z } from 'zod';

export const updateLeadSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    status: z
      .enum(['new', 'contacted', 'qualified', 'consultation_booked', 'converted', 'lost'])
      .optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    assigned_staff_id: z.coerce.number().int().positive().optional()
  })
};

export const addLeadActivitySchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    activity_type: z.enum(['status_change', 'call', 'email', 'whatsapp', 'note', 'meeting']),
    summary: z.string().trim().min(2).max(255)
  })
};

export const addFollowUpSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    assigned_to_user_id: z.coerce.number().int().positive(),
    due_at: z.string().min(4),
    channel: z.enum(['call', 'email', 'whatsapp', 'video']).default('call'),
    notes: z.string().trim().max(1000).optional()
  })
};

export const updateApplicationStatusSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    status: z.string().trim().min(2).max(50),
    remarks: z.string().trim().max(1000).optional(),
    confirm_university_submission: z.boolean().optional()
  })
};

export const createWorkflowStageSchema = {
  body: z.object({
    code: z.string().trim().min(2).max(50),
    label: z.string().trim().min(2).max(100),
    description: z.string().trim().max(255).optional(),
    display_order: z.coerce.number().int().min(0).default(0),
    requires_staff_submission_confirmation: z.boolean().optional(),
    is_terminal: z.boolean().optional(),
    is_active: z.boolean().optional()
  })
};

export const createChecklistTaskSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    title: z.string().trim().min(2).max(180),
    description: z.string().trim().max(500).optional(),
    assigned_staff_id: z.coerce.number().int().positive().optional(),
    due_date: z.string().optional()
  })
};

export const updateChecklistTaskSchema = {
  params: z.object({ taskId: z.coerce.number().int().positive() }),
  body: z.object({
    is_completed: z.boolean().optional(),
    assigned_staff_id: z.coerce.number().int().positive().optional(),
    due_date: z.string().optional()
  })
};

export const assignApplicationManagerSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    manager_user_id: z.coerce.number().int().positive()
  })
};

export const reviewDocumentSchema = {
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({
    decision: z.enum(['approved', 'rejected', 'reupload_required', 'comment_only']),
    comments: z.string().trim().max(1000).optional()
  })
};

export const createCouponSchema = {
  body: z.object({
    code: z.string().trim().min(3).max(50),
    description: z.string().trim().max(255).optional(),
    discount_type: z.enum(['percentage', 'fixed_amount']),
    discount_value: z.coerce.number().positive(),
    max_discount_amount: z.coerce.number().positive().optional(),
    min_order_amount: z.coerce.number().nonnegative().optional(),
    usage_limit: z.coerce.number().int().positive().optional()
  })
};

export const updateRolePermissionsSchema = {
  params: z.object({ roleId: z.coerce.number().int().positive() }),
  body: z.object({
    permission_ids: z.array(z.coerce.number().int().positive())
  })
};

export const upsertSettingSchema = {
  body: z.object({
    key: z.string().trim().min(2).max(120),
    value: z.string().max(5000),
    group: z.string().trim().max(64).optional(),
    is_public: z.boolean().optional()
  })
};
