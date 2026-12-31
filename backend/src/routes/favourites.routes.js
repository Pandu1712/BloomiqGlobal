import { Router } from 'express';
import { FavouritesController, favouriteSchema } from '../controllers/favourites.controller.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';

const router = Router();

router.use(authenticate);
router.get('/', FavouritesController.list);
router.post('/', validateRequest(favouriteSchema), FavouritesController.add);
router.delete('/:entityType/:entityId', FavouritesController.remove);

export default router;
