import express from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import {
  getEventAttendees,
  checkInTicket,
  getTicketQR,
  checkInByQR,
  getEventReviews,
  upsertReview,
  createFlag,
} from '../controllers/task5Controller.js';

const router = express.Router();

router.get('/events/:eventId/attendees', protect, requireRole('organizer'), getEventAttendees);
router.patch('/tickets/:ticketId/check-in', protect, requireRole('organizer'), checkInTicket);
router.post('/tickets/check-in/qr', protect, requireRole('organizer'), checkInByQR);
router.get('/tickets/:ticketId/qr', protect, requireRole('attendee'), getTicketQR);

router.get('/events/:eventId/reviews', getEventReviews);
router.post('/events/:eventId/reviews', protect, requireRole('attendee'), upsertReview);

router.post('/flags', protect, createFlag);

export default router;