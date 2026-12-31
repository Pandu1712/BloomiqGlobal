import { Router } from 'express';
import { getHealthStatus } from '../controllers/health.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { healthQuerySchema } from '../validators/health.validator.js';

const router = Router();

router.get('/', validateRequest(healthQuerySchema), getHealthStatus);

export default router;
