import { Router } from 'express';
import { AdminCrmController } from '../controllers/adminCrm.controller.js';
import { authenticate, requirePermissions, requireRoles } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES, STAFF_ROLES } from '../utils/authTokens.js';
import {
  addFollowUpSchema,
  addLeadActivitySchema,
  assignApplicationManagerSchema,
  createChecklistTaskSchema,
  createCouponSchema,
  createWorkflowStageSchema,
  reviewDocumentSchema,
  updateApplicationStatusSchema,
  updateChecklistTaskSchema,
  updateLeadSchema,
  updateRolePermissionsSchema,
  upsertSettingSchema
} from '../validators/adminCrm.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(...STAFF_ROLES));

router.get('/analytics', requirePermissions('analytics.view'), AdminCrmController.getAnalytics);

router.get('/leads', requirePermissions('crm.manage'), AdminCrmController.listLeads);
router.get('/leads/:id', requirePermissions('crm.manage'), AdminCrmController.getLeadDetail);
router.patch(
  '/leads/:id',
  requirePermissions('crm.manage'),
  validateRequest(updateLeadSchema),
  AdminCrmController.updateLead
);
router.post(
  '/leads/:id/activities',
  requirePermissions('crm.manage'),
  validateRequest(addLeadActivitySchema),
  AdminCrmController.addLeadActivity
);
router.post(
  '/leads/:id/follow-ups',
  requirePermissions('crm.manage'),
  validateRequest(addFollowUpSchema),
  AdminCrmController.addFollowUp
);
router.post('/leads/:id/convert', requirePermissions('crm.manage'), AdminCrmController.convertLead);

router.get(
  '/applications',
  requirePermissions('applications.view'),
  AdminCrmController.listApplications
);
router.get(
  '/workflow-stages',
  requirePermissions('applications.view'),
  AdminCrmController.listWorkflowStages
);
router.post(
  '/workflow-stages',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  validateRequest(createWorkflowStageSchema),
  AdminCrmController.createWorkflowStage
);
router.patch(
  '/workflow-stages/:id',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  AdminCrmController.updateWorkflowStage
);
router.post(
  '/applications/:id/checklists',
  requirePermissions('applications.manage'),
  validateRequest(createChecklistTaskSchema),
  AdminCrmController.createChecklistTask
);
router.patch(
  '/checklists/:taskId',
  requirePermissions('applications.manage'),
  validateRequest(updateChecklistTaskSchema),
  AdminCrmController.updateChecklistTask
);
router.post(
  '/checklists/:taskId/remind',
  requirePermissions('applications.manage'),
  AdminCrmController.remindChecklistTask
);
router.post(
  '/checklists/notify-overdue',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  AdminCrmController.notifyOverdueTasks
);
router.patch(
  '/applications/:id/status',
  requirePermissions('applications.manage'),
  validateRequest(updateApplicationStatusSchema),
  AdminCrmController.updateApplicationStatus
);
router.patch(
  '/applications/:id/assign',
  requirePermissions('applications.manage'),
  validateRequest(assignApplicationManagerSchema),
  AdminCrmController.assignApplicationManager
);

router.get('/documents', requirePermissions('documents.review'), AdminCrmController.listDocuments);
router.get(
  '/documents/expiring',
  requirePermissions('documents.review'),
  AdminCrmController.listExpiringDocuments
);
router.get(
  '/documents/:id/preview',
  requirePermissions('documents.review'),
  AdminCrmController.previewDocument
);
router.get(
  '/documents/:id/versions',
  requirePermissions('documents.review'),
  AdminCrmController.getDocumentVersions
);
router.patch(
  '/documents/:id/review',
  requirePermissions('documents.review'),
  validateRequest(reviewDocumentSchema),
  AdminCrmController.reviewDocument
);

router.get('/students', requirePermissions('students.view'), AdminCrmController.listStudents);
router.get(
  '/appointments',
  requirePermissions('services.manage'),
  AdminCrmController.listAppointments
);

router.get('/payments', requirePermissions('finance.manage'), AdminCrmController.listPayments);
router.get('/refunds', requirePermissions('finance.manage'), AdminCrmController.listRefunds);
router.get('/coupons', requirePermissions('finance.manage'), AdminCrmController.listCoupons);
router.post(
  '/coupons',
  requirePermissions('finance.manage'),
  validateRequest(createCouponSchema),
  AdminCrmController.createCoupon
);

router.get('/permissions', requirePermissions('users.manage'), AdminCrmController.listPermissions);
router.put(
  '/roles/:roleId/permissions',
  requireRoles(ROLES.SUPER_ADMIN),
  validateRequest(updateRolePermissionsSchema),
  AdminCrmController.updateRolePermissions
);

router.get('/settings', requirePermissions('settings.manage'), AdminCrmController.listSettings);
router.put(
  '/settings',
  requirePermissions('settings.manage'),
  validateRequest(upsertSettingSchema),
  AdminCrmController.upsertSetting
);

router.get('/audit-logs', requirePermissions('analytics.view'), AdminCrmController.listAuditLogs);

export default router;
