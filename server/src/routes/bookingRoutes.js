import { Router } from 'express';
import { createBooking, getBookings, cancelBooking } from '../controllers/bookingController.js';

const router = Router();

router.route('/').get(getBookings).post(createBooking);
router.patch('/:id/cancel', cancelBooking);

export default router;
