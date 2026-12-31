import { StudentPortalModel } from '../models/studentPortal.model.js';
import { AppError } from '../middlewares/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/apiResponse.js';
import { getSignedDocumentUrl, uploadPrivateDocument } from '../utils/cloudinaryStorage.js';
import { NotificationService } from '../services/notification.service.js';

export const StudentPortalController = {
  getDashboard: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const summary = await StudentPortalModel.getDashboardSummary({
      userId: req.user.id,
      studentId: profile.id
    });
    return sendSuccess(res, { message: 'Student dashboard fetched', data: summary });
  }),

  getProfile: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const data = await StudentPortalModel.getFullProfile({
      userId: req.user.id,
      studentId: profile.id
    });
    return sendSuccess(res, { message: 'Student profile fetched', data });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    await StudentPortalModel.updateFullProfile({
      userId: req.user.id,
      studentId: profile.id,
      payload: req.body
    });
    const updated = await StudentPortalModel.getFullProfile({
      userId: req.user.id,
      studentId: profile.id
    });
    return sendSuccess(res, { message: 'Profile updated successfully', data: updated });
  }),

  addEducation: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const id = await StudentPortalModel.addEducation(profile.id, req.body);
    return sendCreated(res, { message: 'Education record added', data: { id } });
  }),

  addWorkExperience: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const id = await StudentPortalModel.addWorkExperience(profile.id, req.body);
    return sendCreated(res, { message: 'Work experience added', data: { id } });
  }),

  addTestScore: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const id = await StudentPortalModel.addTestScore(profile.id, req.body);
    return sendCreated(res, { message: 'Test score added', data: { id } });
  }),

  listApplications: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const applications = await StudentPortalModel.listApplications(profile.id);
    return sendSuccess(res, { message: 'Applications fetched', data: { applications } });
  }),

  createApplication: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const created = await StudentPortalModel.createApplication({
      studentId: profile.id,
      userId: req.user.id,
      universityId: req.body.university_id,
      courseId: req.body.course_id,
      intakeId: req.body.intake_id,
      notes: req.body.notes
    });
    return sendCreated(res, { message: 'Application created', data: { application: created } });
  }),

  submitApplication: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    await StudentPortalModel.submitApplication({
      studentId: profile.id,
      applicationId: Number(req.params.id),
      userId: req.user.id
    });
    return sendSuccess(res, { message: 'Application submitted successfully' });
  }),

  getApplicationDetail: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const application = await StudentPortalModel.getApplicationDetail({
      studentId: profile.id,
      applicationId: Number(req.params.id)
    });
    if (!application) throw new AppError('Application not found', 404);
    return sendSuccess(res, { message: 'Application details fetched', data: { application } });
  }),

  listDocuments: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const documents = await StudentPortalModel.listDocuments(profile.id);
    return sendSuccess(res, { message: 'Documents fetched', data: { documents } });
  }),

  uploadDocument: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please attach a document file (PDF, JPG, PNG, or WEBP)', 400);
    }

    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const uploaded = await uploadPrivateDocument({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      studentId: profile.id
    });

    const result = await StudentPortalModel.createDocument({
      studentId: profile.id,
      applicationId: req.body.application_id ? Number(req.body.application_id) : null,
      parentDocumentId: req.body.parent_document_id ? Number(req.body.parent_document_id) : null,
      expiryDate: req.body.expiry_date || null,
      userId: req.user.id,
      documentType: req.body.document_type,
      fileName: req.file.originalname,
      publicId: uploaded.publicId,
      fileUrl: uploaded.url,
      mimeType: req.file.mimetype,
      fileSizeBytes: req.file.size
    });

    const document = result?.document || result;
    if (result?.assignedCounsellor?.assigned_counsellor_id) {
      await NotificationService.notifyUser({
        userId: result.assignedCounsellor.assigned_counsellor_id,
        title: 'New Student Document Uploaded',
        message: `${req.user.full_name} uploaded ${req.file.originalname} for ${result.assignedCounsellor.application_number}.`,
        category: 'document_upload',
        actionUrl: '/admin/documents',
        email: result.assignedCounsellor.counsellor_email
      });
    }

    return sendCreated(res, {
      message: 'Document uploaded to private storage',
      data: { document }
    });
  }),

  listDocumentVersions: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const versions = await StudentPortalModel.listDocumentVersions({
      studentId: profile.id,
      documentId: Number(req.params.id)
    });
    return sendSuccess(res, { message: 'Document versions fetched', data: { versions } });
  }),

  downloadDocument: asyncHandler(async (req, res) => {
    const profile = await StudentPortalModel.getOrCreateStudentProfile(req.user.id);
    const doc = await StudentPortalModel.getDocumentForStudent({
      studentId: profile.id,
      documentId: Number(req.params.id)
    });
    if (!doc) throw new AppError('Document not found or access denied', 404);

    const signedUrl = getSignedDocumentUrl(doc.cloudinary_public_id, doc.mime_type);
    return sendSuccess(res, {
      message: 'Signed private download URL generated',
      data: { fileName: doc.file_name, signedUrl }
    });
  }),

  getPayments: asyncHandler(async (req, res) => {
    const overview = await StudentPortalModel.getPaymentsOverview(req.user.id);
    return sendSuccess(res, { message: 'Payment history fetched', data: overview });
  }),

  downloadInvoice: asyncHandler(async (req, res) => {
    const invoice = await StudentPortalModel.getInvoiceForUser({
      userId: req.user.id,
      invoiceId: Number(req.params.id)
    });
    if (!invoice) throw new AppError('Invoice not found or access denied', 404);
    return sendSuccess(res, { message: 'Invoice fetched', data: { invoice } });
  })
};
