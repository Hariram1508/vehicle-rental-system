import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookings,
  cancelBooking,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, optionalAuth, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/my', protect, getMyBookings);
router.route('/').get(optionalAuth, getBookings).post(optionalAuth, createBooking);
router.patch('/:id/cancel', optionalAuth, cancelBooking);
router.patch('/:id/status', protect, adminOnly, updateBookingStatus);

export default router;
