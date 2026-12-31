import { Router } from 'express';
import { NotificationsController } from '../controllers/notifications.controller.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.get('/', NotificationsController.listMine);
router.patch('/read-all', NotificationsController.markAllRead);
router.patch('/:id/read', NotificationsController.markRead);

export default router;
