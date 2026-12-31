import { Router } from 'express';
import { PaymentsController } from '../controllers/payments.controller.js';
import { authenticate, requirePermissions, requireRoles } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { ROLES } from '../utils/authTokens.js';
import { processRefundSchema } from '../validators/payments.validator.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.FINANCE_MANAGER));
router.use(requirePermissions('finance.manage'));

router.get('/reconciliation', PaymentsController.getReconciliationReport);
router.post(
  '/:paymentId/refund',
  validateRequest(processRefundSchema),
  PaymentsController.processRefund
);

export default router;
