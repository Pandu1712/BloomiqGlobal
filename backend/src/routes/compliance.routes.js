import { z } from 'zod';
import { Router } from 'express';
import { pool } from '../config/db.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';
import { AuthModel } from '../models/auth.model.js';

export const ComplianceModel = {
  async recordConsent({
    userId = null,
    email = null,
    consentType,
    policyVersion,
    isGranted,
    ipAddress
  }) {
    const [res] = await pool.query(
      `INSERT INTO consent_records (user_id, email, consent_type, policy_version, is_granted, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, email, consentType, policyVersion, isGranted, ipAddress || null]
    );
    return res.insertId;
  },

  async listConsentsForUser(userId) {
    const [rows] = await pool.query(
      `SELECT id, consent_type, policy_version, is_granted, granted_at, revoked_at
       FROM consent_records
       WHERE user_id = ?
       ORDER BY granted_at DESC`,
      [userId]
    );
    return rows;
  },

  async submitDataRequest({ userId, fullName, email, requestType, details }) {
    const [res] = await pool.query(
      `INSERT INTO contact_messages (full_name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [fullName, email, `DATA_REQUEST:${requestType}`, details]
    );
    await AuthModel.recordAuditLog({
      actorUserId: userId,
      action: 'STUDENT_DATA_REQUEST_SUBMITTED',
      entityType: 'contact_messages',
      entityId: res.insertId,
      newValues: { requestType }
    });
    return res.insertId;
  }
};

const consentSchema = {
  body: z.object({
    email: z.string().trim().email().optional(),
    consent_type: z.enum([
      'terms_of_service',
      'privacy_policy',
      'marketing_emails',
      'whatsapp_updates',
      'data_processing'
    ]),
    policy_version: z.string().trim().min(1).max(32).default('1.0'),
    is_granted: z.boolean().default(true)
  })
};

const dataRequestSchema = {
  body: z.object({
    request_type: z.enum(['correction', 'export', 'deletion']),
    details: z.string().trim().min(10).max(2000)
  })
};

const router = Router();

router.post(
  '/consents',
  validateRequest(consentSchema),
  asyncHandler(async (req, res) => {
    const id = await ComplianceModel.recordConsent({
      userId: req.user?.id || null,
      email: req.body.email || null,
      consentType: req.body.consent_type,
      policyVersion: req.body.policy_version,
      isGranted: req.body.is_granted,
      ipAddress: req.ip
    });
    return sendCreated(res, { message: 'Consent recorded', data: { id } });
  })
);

router.get(
  '/consents',
  authenticate,
  asyncHandler(async (req, res) => {
    const consents = await ComplianceModel.listConsentsForUser(req.user.id);
    return sendSuccess(res, { message: 'Consents fetched', data: { consents } });
  })
);

router.post(
  '/data-requests',
  authenticate,
  validateRequest(dataRequestSchema),
  asyncHandler(async (req, res) => {
    const id = await ComplianceModel.submitDataRequest({
      userId: req.user.id,
      fullName: req.user.full_name,
      email: req.user.email,
      requestType: req.body.request_type,
      details: req.body.details
    });
    return sendCreated(res, {
      message: 'Your data request has been logged for review by our compliance team.',
      data: { id }
    });
  })
);

export default router;
