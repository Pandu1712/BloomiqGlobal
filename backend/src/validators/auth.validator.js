import { z } from 'zod';
import { STAFF_ROLES } from '../utils/authTokens.js';

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerStudentSchema = {
  body: z
    .object({
      full_name: z.string().trim().min(2).max(150),
      email: z.string().trim().email().max(191).toLowerCase(),
      phone: z.string().trim().min(7).max(30).optional(),
      password: strongPassword
    })
    .strict()
};

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1)
  })
};

export const forgotPasswordSchema = {
  body: z.object({
    email: z.string().trim().email().toLowerCase()
  })
};

export const resetPasswordSchema = {
  body: z.object({
    token: z.string().min(16),
    password: strongPassword
  })
};

export const verifyEmailSchema = {
  body: z.object({
    token: z.string().min(16)
  })
};

export const updateProfileSchema = {
  body: z
    .object({
      full_name: z.string().trim().min(2).max(150).optional(),
      phone: z.string().trim().min(7).max(30).optional()
    })
    .refine((data) => data.full_name !== undefined || data.phone !== undefined, {
      message: 'Provide at least one field to update'
    })
};

export const changePasswordSchema = {
  body: z.object({
    current_password: z.string().min(1),
    new_password: strongPassword
  })
};

export const createStaffSchema = {
  body: z.object({
    full_name: z.string().trim().min(2).max(150),
    email: z.string().trim().email().max(191).toLowerCase(),
    phone: z.string().trim().min(7).max(30).optional(),
    password: strongPassword,
    role: z.enum(STAFF_ROLES)
  })
};

export const updateStaffStatusSchema = {
  params: z.object({
    id: z.coerce.number().int().positive()
  }),
  body: z.object({
    status: z.enum(['active', 'inactive', 'suspended'])
  })
};

export const sessionIdParamsSchema = {
  params: z.object({
    sessionId: z.coerce.number().int().positive()
  })
};
