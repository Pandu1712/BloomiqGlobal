import { Router } from 'express';
import { PaymentsController } from '../controllers/payments.controller.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createPaymentOrderSchema,
  paymentFailureSchema,
  verifyPaymentSchema
} from '../validators/payments.validator.js';

const router = Router();

router.use(authenticate);
router.post(
  '/create-order',
  validateRequest(createPaymentOrderSchema),
  PaymentsController.createOrder
);
router.post('/verify', validateRequest(verifyPaymentSchema), PaymentsController.verifyPayment);
router.post('/failure', validateRequest(paymentFailureSchema), PaymentsController.recordFailure);
router.post('/retry/:orderId', PaymentsController.retryOrder);

export default router;
