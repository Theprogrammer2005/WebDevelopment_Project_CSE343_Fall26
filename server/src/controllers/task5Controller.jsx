import QRCode from 'qrcode';
import Ticket from '../models/TicketCheckIn.js';
import Review from '../models/Review.js';
import Flag from '../models/Flag.js';
import Event from '../models/Event.js';

// GET /api/events/:eventId/attendees (Organizer only)
export async function getEventAttendees(req, res) {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    if (String(event.organizer) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to view this attendee list.' });
    }

    const tickets = await Ticket.find({ event: eventId, status: { $ne: 'cancelled' } })
      .populate('attendee', 'name email')
      .sort({ createdAt: -1 });

    res.json({ eventTitle: event.title, count: tickets.length, attendees: tickets });
  } catch (err) {
    res.status(500).json({ message: "We couldn't load the attendee list.", error: err.message });
  }
}

// PATCH /api/tickets/:ticketId/check-in (Organizer manual check-in)
export async function checkInTicket(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.ticketId).populate('event');
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
    if (String(ticket.event.organizer) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Only the event organizer can check in attendees.' });
    }
    if (ticket.status === 'cancelled') {
      return res.status(400).json({ message: 'This ticket has been cancelled.' });
    }
    if (ticket.status === 'checked_in') {
      return res.status(409).json({ message: 'Attendee is already checked in.', ticket });
    }

    ticket.status = 'checked_in';
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = req.user.id;
    await ticket.save();

    res.json({ message: 'Attendee checked in.', ticket });
  } catch (err) {
    res.status(500).json({ message: 'Check-in failed.', error: err.message });
  }
}

// GET /api/tickets/:ticketId/qr (Attendee retrieves unique QR code)
export async function getTicketQR(req, res) {
  try {
    const ticket = await Ticket.findById(req.params.ticketId);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
    if (String(ticket.attendee) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to view this ticket QR code.' });
    }

    const payload = JSON.stringify({ ticketId: ticket._id, token: ticket.qrToken });
    const qrDataUrl = await QRCode.toDataURL(payload, { width: 280, margin: 2 });
    res.json({ qrDataUrl, status: ticket.status });
  } catch (err) {
    res.status(500).json({ message: 'Could not generate QR code.', error: err.message });
  }
}

// POST /api/tickets/check-in/qr (Organizer scans QR payload)
export async function checkInByQR(req, res) {
  try {
    const { qrToken } = req.body;
    if (!qrToken) return res.status(400).json({ message: 'Provide a valid QR token.' });

    const ticket = await Ticket.findOne({ qrToken }).populate('event attendee', 'title organizer name email');
    if (!ticket) return res.status(404).json({ message: 'Invalid QR code.' });
    if (String(ticket.event.organizer) !== String(req.user.id)) {
      return res.status(403).json({ message: 'This ticket belongs to another organizer.' });
    }
    if (ticket.status === 'checked_in') {
      return res.status(409).json({ message: 'Ticket was already used.', ticket });
    }
    if (ticket.status === 'cancelled') {
      return res.status(400).json({ message: 'Ticket was cancelled.', ticket });
    }

    ticket.status = 'checked_in';
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = req.user.id;
    await ticket.save();

    res.json({ message: 'QR check-in confirmed.', ticket });
  } catch (err) {
    res.status(500).json({ message: 'QR check-in failed.', error: err.message });
  }
}

// GET /api/events/:eventId/reviews
export async function getEventReviews(req, res) {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('attendee', 'name')
      .sort({ createdAt: -1 });

    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
        : 0;

    res.json({ averageRating: avgRating, count: reviews.length, reviews });
  } catch (err) {
    res.status(500).json({ message: "We couldn't load the reviews.", error: err.message });
  }
}

// POST /api/events/:eventId/reviews (Attendee only)
export async function upsertReview(req, res) {
  try {
    const { eventId } = req.params;
    const { rating, comment = '' } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Choose a rating between 1 and 5.' });
    }

    const review = await Review.findOneAndUpdate(
      { event: eventId, attendee: req.user.id },
      { rating: Number(rating), comment: comment.trim() },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json({ message: 'Review saved.', review });
  } catch (err) {
    res.status(500).json({ message: 'Could not save review.', error: err.message });
  }
}

// POST /api/flags (Organizer flags attendee OR Attendee flags organizer)
export async function createFlag(req, res) {
  try {
    const { targetUser, event, reason, details = '' } = req.body;
    if (!targetUser || !event || !reason) {
      return res.status(400).json({ message: 'Target user, event, and reason are required.' });
    }

    const flag = await Flag.create({
      reporter: req.user.id,
      reporterRole: req.user.role,
      targetUser,
      event,
      reason,
      details,
    });

    res.status(201).json({ message: 'Flag submitted.', flag });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You have already flagged this user for this event.' });
    }
    res.status(500).json({ message: 'Could not submit flag.', error: err.message });
  }
}