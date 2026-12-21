import Booking from '../models/Booking.js';
import Ticket from '../models/Ticket.js';
import { cancelBooking, createBooking, readItems } from '../services/bookings.js';
import { httpError } from '../utils/httpError.js';
import { findOwnEvent } from './events.js';

const EVENT_FIELDS = 'title dateTime venue image status';

// POST /api/events/:eventId/bookings (attendee). The payment step is simulated.
export async function bookTickets(req, res) {
  const items = readItems(req.body);
  res.status(201).json(await createBooking(req.user.id, req.params.eventId, items));
}

// GET /api/bookings (attendee)
export async function listMyBookings(req, res) {
  res.json(
    await Booking.find({ attendee: req.user.id })
      .populate('event', EVENT_FIELDS)
      .sort({ createdAt: -1 }),
  );
}

// GET /api/bookings/:bookingId (attendee)
export async function getMyBooking(req, res) {
  const booking = await Booking.findOne({ _id: req.params.bookingId, attendee: req.user.id })
    .populate('event', EVENT_FIELDS)
    .lean();
  if (!booking) throw httpError(404, 'Booking not found.');
  booking.tickets = await Ticket.find({ booking: booking._id }).select('ticketType status');
  res.json(booking);
}

// POST /api/bookings/:bookingId/cancel (attendee)
export async function cancelMyBooking(req, res) {
  await cancelBooking(req.user.id, req.params.bookingId);
  res.json({ message: 'Booking cancelled.' });
}

// GET /api/events/:eventId/bookings (organizer)
export async function listEventBookings(req, res) {
  await findOwnEvent(req.params.eventId, req.user.id);
  res.json(
    await Booking.find({ event: req.params.eventId })
      .populate('attendee', 'name email')
      .sort({ createdAt: -1 }),
  );
}
