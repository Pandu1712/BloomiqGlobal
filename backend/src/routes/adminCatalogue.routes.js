import { Router } from 'express';
import { AdminCatalogueController } from '../controllers/adminCatalogue.controller.js';
import { authenticate, requirePermissions, requireRoles } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES } from '../utils/authTokens.js';
import {
  createCountrySchema,
  createCourseSchema,
  createIntakeSchema,
  createRequirementSchema,
  createUniversitySchema,
  publishToggleSchema,
  updateCountrySchema,
  updateCourseSchema,
  updateUniversitySchema
} from '../validators/adminCatalogue.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER));
router.use(requirePermissions('catalogue.manage'));

router.get('/countries', AdminCatalogueController.listCountries);
router.post(
  '/countries',
  validateRequest(createCountrySchema),
  AdminCatalogueController.createCountry
);
router.patch(
  '/countries/:id',
  validateRequest(updateCountrySchema),
  AdminCatalogueController.updateCountry
);
router.patch(
  '/countries/:id/publish',
  validateRequest(publishToggleSchema),
  AdminCatalogueController.publishCountry
);

router.get('/universities', AdminCatalogueController.listUniversities);
router.post(
  '/universities',
  validateRequest(createUniversitySchema),
  AdminCatalogueController.createUniversity
);
router.patch(
  '/universities/:id',
  validateRequest(updateUniversitySchema),
  AdminCatalogueController.updateUniversity
);
router.patch(
  '/universities/:id/publish',
  validateRequest(publishToggleSchema),
  AdminCatalogueController.publishUniversity
);

router.get('/courses', AdminCatalogueController.listCourses);
router.post('/courses', validateRequest(createCourseSchema), AdminCatalogueController.createCourse);
router.patch(
  '/courses/:id',
  validateRequest(updateCourseSchema),
  AdminCatalogueController.updateCourse
);
router.patch(
  '/courses/:id/publish',
  validateRequest(publishToggleSchema),
  AdminCatalogueController.publishCourse
);

router.post(
  '/courses/:courseId/intakes',
  validateRequest(createIntakeSchema),
  AdminCatalogueController.createIntake
);
router.delete('/intakes/:id', AdminCatalogueController.deleteIntake);

router.post(
  '/courses/:courseId/requirements',
  validateRequest(createRequirementSchema),
  AdminCatalogueController.createRequirement
);
router.delete('/requirements/:id', AdminCatalogueController.deleteRequirement);

export default router;
