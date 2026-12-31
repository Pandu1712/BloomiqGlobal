import { Router } from 'express';
import { AdminServicesController } from '../controllers/adminServices.controller.js';
import { authenticate, requirePermissions, requireRoles } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES } from '../utils/authTokens.js';
import {
  createServiceSchema,
  createSlotSchema,
  updateServiceSchema,
  updateSlotSchema
} from '../validators/adminServices.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN));
router.use(requirePermissions('services.manage'));

router.get('/', AdminServicesController.listServices);
router.post('/', validateRequest(createServiceSchema), AdminServicesController.createService);
router.patch('/:id', validateRequest(updateServiceSchema), AdminServicesController.updateService);

router.get('/slots', AdminServicesController.listSlots);
router.post('/slots', validateRequest(createSlotSchema), AdminServicesController.createSlot);
router.patch('/slots/:id', validateRequest(updateSlotSchema), AdminServicesController.updateSlot);
router.delete('/slots/:id', AdminServicesController.deleteSlot);

export default router;
