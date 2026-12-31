import { AdminCrmModel } from '../models/adminCrm.model.js';
import { AdminWorkflowModel } from '../models/adminWorkflow.model.js';
import { AuthModel } from '../models/auth.model.js';
import { NotificationService } from '../services/notification.service.js';
import { getSignedDocumentUrl } from '../utils/cloudinaryStorage.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';

export const AdminCrmController = {
  getAnalytics: asyncHandler(async (_req, res) => {
    const analytics = await AdminCrmModel.getDashboardAnalytics();
    return sendSuccess(res, { message: 'Analytics fetched', data: analytics });
  }),

  listLeads: asyncHandler(async (req, res) => {
    const leads = await AdminCrmModel.listLeads({ status: req.query.status, q: req.query.q });
    return sendSuccess(res, { message: 'Leads fetched', data: { leads } });
  }),

  getLeadDetail: asyncHandler(async (req, res) => {
    const lead = await AdminCrmModel.getLeadDetail(Number(req.params.id));
    if (!lead) throw new AppError('Lead not found', 404);
    return sendSuccess(res, { message: 'Lead details fetched', data: { lead } });
  }),

  updateLead: asyncHandler(async (req, res) => {
    await AdminCrmModel.updateLead({
      leadId: Number(req.params.id),
      actorUserId: req.user.id,
      status: req.body.status,
      priority: req.body.priority,
      assignedStaffId: req.body.assigned_staff_id
    });
    return sendSuccess(res, { message: 'Lead updated' });
  }),

  addLeadActivity: asyncHandler(async (req, res) => {
    await AdminCrmModel.addLeadActivity({
      leadId: Number(req.params.id),
      actorUserId: req.user.id,
      activityType: req.body.activity_type,
      summary: req.body.summary
    });
    return sendCreated(res, { message: 'Lead activity logged' });
  }),

  addFollowUp: asyncHandler(async (req, res) => {
    const id = await AdminCrmModel.addFollowUp({
      leadId: Number(req.params.id),
      assignedToUserId: req.body.assigned_to_user_id,
      dueAt: req.body.due_at,
      channel: req.body.channel,
      notes: req.body.notes
    });
    return sendCreated(res, { message: 'Follow-up scheduled', data: { id } });
  }),

  convertLead: asyncHandler(async (req, res) => {
    const result = await AdminCrmModel.convertLeadToStudent({
      leadId: Number(req.params.id),
      actorUserId: req.user.id
    });
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'LEAD_CONVERTED_TO_STUDENT',
      entityType: 'leads',
      entityId: req.params.id,
      newValues: result,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Lead converted to student account', data: result });
  }),

  listApplications: asyncHandler(async (_req, res) => {
    const applications = await AdminCrmModel.listApplications();
    return sendSuccess(res, { message: 'Applications fetched', data: { applications } });
  }),

  updateApplicationStatus: asyncHandler(async (req, res) => {
    const appRow = await AdminWorkflowModel.transitionApplicationStatus({
      applicationId: Number(req.params.id),
      actorUserId: req.user.id,
      newStatus: req.body.status,
      remarks: req.body.remarks,
      confirmUniversitySubmission: Boolean(req.body.confirm_university_submission)
    });

    await NotificationService.notifyUser({
      userId: appRow.student_user_id,
      title: `Application ${appRow.application_number} Updated`,
      message: `Your application status is now ${req.body.status.replace(/_/g, ' ')}.`,
      category: 'application_status',
      actionUrl: '/student/applications',
      email: appRow.student_email
    });

    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'APPLICATION_STATUS_UPDATED',
      entityType: 'student_applications',
      entityId: req.params.id,
      newValues: {
        status: req.body.status,
        confirm_university_submission: Boolean(req.body.confirm_university_submission)
      },
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Application status updated' });
  }),

  listWorkflowStages: asyncHandler(async (_req, res) => {
    const stages = await AdminWorkflowModel.listWorkflowStages();
    return sendSuccess(res, { message: 'Workflow stages fetched', data: { stages } });
  }),

  createWorkflowStage: asyncHandler(async (req, res) => {
    const stage = await AdminWorkflowModel.createWorkflowStage(req.body);
    return sendCreated(res, { message: 'Workflow stage created', data: { stage } });
  }),

  updateWorkflowStage: asyncHandler(async (req, res) => {
    const stage = await AdminWorkflowModel.updateWorkflowStage(Number(req.params.id), req.body);
    if (!stage) throw new AppError('Workflow stage not found', 404);
    return sendSuccess(res, { message: 'Workflow stage updated', data: { stage } });
  }),

  createChecklistTask: asyncHandler(async (req, res) => {
    const task = await AdminWorkflowModel.createChecklistTask({
      applicationId: Number(req.params.id),
      title: req.body.title,
      description: req.body.description,
      assignedStaffId: req.body.assigned_staff_id,
      dueDate: req.body.due_date
    });
    return sendCreated(res, { message: 'Checklist task created', data: { task } });
  }),

  updateChecklistTask: asyncHandler(async (req, res) => {
    const task = await AdminWorkflowModel.updateChecklistTask({
      taskId: Number(req.params.taskId),
      isCompleted: req.body.is_completed,
      assignedStaffId: req.body.assigned_staff_id,
      dueDate: req.body.due_date,
      actorUserId: req.user.id
    });
    if (!task) throw new AppError('Checklist task not found', 404);
    return sendSuccess(res, { message: 'Checklist task updated', data: { task } });
  }),

  remindChecklistTask: asyncHandler(async (req, res) => {
    const ctx = await AdminWorkflowModel.getChecklistTaskContext(Number(req.params.taskId));
    if (!ctx) throw new AppError('Checklist task not found', 404);

    await NotificationService.notifyUser({
      userId: ctx.student_user_id,
      title: `Task Reminder: ${ctx.title}`,
      message: `Please complete "${ctx.title}" for application ${ctx.application_number}.`,
      category: 'checklist_reminder',
      actionUrl: '/student/applications',
      email: ctx.student_email
    });

    return sendSuccess(res, { message: 'Reminder sent' });
  }),

  notifyOverdueTasks: asyncHandler(async (_req, res) => {
    const result = await NotificationService.notifyAdminsOverdueTasks();
    return sendSuccess(res, { message: 'Overdue task check completed', data: result });
  }),

  previewDocument: asyncHandler(async (req, res) => {
    const doc = await AdminWorkflowModel.getDocumentForAdmin(Number(req.params.id));
    if (!doc) throw new AppError('Document not found', 404);
    const previewUrl = getSignedDocumentUrl(doc.cloudinary_public_id, doc.mime_type);
    return sendSuccess(res, {
      message: 'Preview URL generated',
      data: { fileName: doc.file_name, mimeType: doc.mime_type, previewUrl }
    });
  }),

  getDocumentVersions: asyncHandler(async (req, res) => {
    const data = await AdminWorkflowModel.getDocumentVersionsAndReviews(Number(req.params.id));
    return sendSuccess(res, { message: 'Document history fetched', data });
  }),

  listExpiringDocuments: asyncHandler(async (req, res) => {
    const days = Number(req.query.days) || 30;
    const documents = await AdminWorkflowModel.listExpiringDocuments(days);
    return sendSuccess(res, { message: 'Expiring documents fetched', data: { documents } });
  }),

  assignApplicationManager: asyncHandler(async (req, res) => {
    const ok = await AdminCrmModel.assignApplicationManager({
      applicationId: Number(req.params.id),
      managerUserId: req.body.manager_user_id
    });
    if (!ok) throw new AppError('Application not found', 404);
    return sendSuccess(res, { message: 'Application manager assigned' });
  }),

  listDocuments: asyncHandler(async (_req, res) => {
    const documents = await AdminCrmModel.listDocuments();
    return sendSuccess(res, { message: 'Documents fetched', data: { documents } });
  }),

  reviewDocument: asyncHandler(async (req, res) => {
    await AdminCrmModel.reviewDocument({
      documentId: Number(req.params.id),
      reviewerUserId: req.user.id,
      decision: req.body.decision,
      comments: req.body.comments
    });
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'DOCUMENT_REVIEWED',
      entityType: 'application_documents',
      entityId: req.params.id,
      newValues: { decision: req.body.decision },
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Document review recorded' });
  }),

  listStudents: asyncHandler(async (_req, res) => {
    const students = await AdminCrmModel.listStudents();
    return sendSuccess(res, { message: 'Students fetched', data: { students } });
  }),

  listAppointments: asyncHandler(async (_req, res) => {
    const appointments = await AdminCrmModel.listAppointments();
    return sendSuccess(res, { message: 'Appointments fetched', data: { appointments } });
  }),

  listPayments: asyncHandler(async (_req, res) => {
    const payments = await AdminCrmModel.listPayments();
    return sendSuccess(res, { message: 'Payments fetched', data: { payments } });
  }),

  listRefunds: asyncHandler(async (_req, res) => {
    const refunds = await AdminCrmModel.listRefunds();
    return sendSuccess(res, { message: 'Refunds fetched', data: { refunds } });
  }),

  listCoupons: asyncHandler(async (_req, res) => {
    const coupons = await AdminCrmModel.listCoupons();
    return sendSuccess(res, { message: 'Coupons fetched', data: { coupons } });
  }),

  createCoupon: asyncHandler(async (req, res) => {
    const coupon = await AdminCrmModel.createCoupon(req.body);
    return sendCreated(res, { message: 'Coupon created', data: { coupon } });
  }),

  listPermissions: asyncHandler(async (_req, res) => {
    const data = await AdminCrmModel.listPermissionsAndRoles();
    return sendSuccess(res, { message: 'Roles and permissions fetched', data });
  }),

  updateRolePermissions: asyncHandler(async (req, res) => {
    await AdminCrmModel.updateRolePermissions(Number(req.params.roleId), req.body.permission_ids);
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'ROLE_PERMISSIONS_UPDATED',
      entityType: 'roles',
      entityId: req.params.roleId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Role permissions updated' });
  }),

  listSettings: asyncHandler(async (_req, res) => {
    const settings = await AdminCrmModel.listSettings();
    return sendSuccess(res, { message: 'Settings fetched', data: { settings } });
  }),

  upsertSetting: asyncHandler(async (req, res) => {
    await AdminCrmModel.upsertSetting({
      ...req.body,
      updatedByUserId: req.user.id
    });
    await AuthModel.recordAuditLog({
      actorUserId: req.user.id,
      action: 'ADMIN_SETTING_UPDATED',
      entityType: 'admin_settings',
      entityId: req.body.key,
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    return sendSuccess(res, { message: 'Setting saved' });
  }),

  listAuditLogs: asyncHandler(async (_req, res) => {
    const logs = await AdminCrmModel.listAuditLogs();
    return sendSuccess(res, { message: 'Audit logs fetched', data: { logs } });
  })
};
