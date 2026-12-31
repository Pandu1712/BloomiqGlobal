import { Router } from 'express';
import { BookingsController } from '../controllers/bookings.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createBookingSchema, validateCouponSchema } from '../validators/bookings.validator.js';

const router = Router();

router.get('/slots', BookingsController.listAvailableSlots);
router.post(
  '/validate-coupon',
  validateRequest(validateCouponSchema),
  BookingsController.validateCoupon
);
router.post('/', validateRequest(createBookingSchema), BookingsController.createBooking);

export default router;
