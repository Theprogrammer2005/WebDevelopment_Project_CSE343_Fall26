import { Router } from 'express';
import { login, register } from '../controllers/auth.js';
import {
  bookTickets,
  cancelMyBooking,
  getMyBooking,
  listEventBookings,
  listMyBookings,
} from '../controllers/bookings.js';
import { commentSummary } from '../controllers/commentSummary.js';
import {
  cancelEvent,
  createEvent,
  getEvent,
  listEvents,
  listMyEvents,
  updateEvent,
} from '../controllers/events.js';
import { addComment, listComments, rateEvent } from '../controllers/feedback.js';
import { createFlag } from '../controllers/flags.js';
import {
  checkInByQR,
  checkInTicket,
  getEventAttendees,
  getTicketQR,
} from '../controllers/tickets.js';
import { identify, requireRole } from '../middleware/auth.js';

const router = Router();
const attendee = requireRole('attendee');
const organizer = requireRole('organizer');

router.use(identify);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.post('/auth/register', register);
router.post('/auth/login', login);

// Events
router.get('/events', listEvents);
router.get('/events/mine', organizer, listMyEvents);
router.get('/events/:eventId', getEvent);
router.post('/events', organizer, createEvent);
router.put('/events/:eventId', organizer, updateEvent);
router.post('/events/:eventId/cancel', organizer, cancelEvent);

// Bookings and tickets
router.post('/events/:eventId/bookings', attendee, bookTickets);
router.get('/bookings', attendee, listMyBookings);
router.get('/bookings/:bookingId', attendee, getMyBooking);
router.post('/bookings/:bookingId/cancel', attendee, cancelMyBooking);
router.get('/tickets/:ticketId/qr', attendee, getTicketQR);

// Event day
router.get('/events/:eventId/bookings', organizer, listEventBookings);
router.get('/events/:eventId/attendees', organizer, getEventAttendees);
router.post('/events/:eventId/check-in', organizer, checkInByQR);
router.patch('/tickets/:ticketId/check-in', organizer, checkInTicket);

// Feedback
router.put('/events/:eventId/rating', attendee, rateEvent);
router.get('/events/:eventId/comments', listComments);
router.post('/events/:eventId/comments', attendee, addComment);
router.post('/events/:eventId/comments/summary', commentSummary);
router.post('/flags', requireRole('attendee', 'organizer'), createFlag);

export default router;
