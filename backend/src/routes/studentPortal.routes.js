import { Router } from 'express';
import { StudentPortalController } from '../controllers/studentPortal.controller.js';
import { authenticate, requireRoles } from '../middlewares/authMiddleware.js';
import { documentUpload } from '../middlewares/uploadMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES } from '../utils/authTokens.js';
import {
  addEducationSchema,
  addTestScoreSchema,
  addWorkExperienceSchema,
  createApplicationSchema,
  updateStudentProfileSchema,
  uploadDocumentSchema
} from '../validators/studentPortal.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(ROLES.STUDENT));

router.get('/dashboard', StudentPortalController.getDashboard);
router.get('/profile', StudentPortalController.getProfile);
router.put(
  '/profile',
  validateRequest(updateStudentProfileSchema),
  StudentPortalController.updateProfile
);
router.post(
  '/education',
  validateRequest(addEducationSchema),
  StudentPortalController.addEducation
);
router.post(
  '/work-experience',
  validateRequest(addWorkExperienceSchema),
  StudentPortalController.addWorkExperience
);
router.post(
  '/test-scores',
  validateRequest(addTestScoreSchema),
  StudentPortalController.addTestScore
);

router.get('/applications', StudentPortalController.listApplications);
router.post(
  '/applications',
  validateRequest(createApplicationSchema),
  StudentPortalController.createApplication
);
router.post('/applications/:id/submit', StudentPortalController.submitApplication);
router.get('/applications/:id', StudentPortalController.getApplicationDetail);

router.get('/documents', StudentPortalController.listDocuments);
router.post(
  '/documents',
  documentUpload.single('file'),
  validateRequest(uploadDocumentSchema),
  StudentPortalController.uploadDocument
);
router.get('/documents/:id/download', StudentPortalController.downloadDocument);
router.get('/documents/:id/versions', StudentPortalController.listDocumentVersions);

router.get('/payments', StudentPortalController.getPayments);
router.get('/invoices/:id/download', StudentPortalController.downloadInvoice);

export default router;
