import express from 'express';
import {
  createBooking,
  getBookings,
  getBookingById,
  checkInAttendee
} from '../controllers/bookingController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createBooking)
  .get(getBookings);

router.route('/:id')
  .get(getBookingById);

router.post('/:id/checkin', authorizeRoles('organizer', 'admin'), checkInAttendee);

export default router;
