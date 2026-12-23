import QRCode from 'qrcode';
import Flag from '../models/Flag.js';
import Ticket from '../models/Ticket.js';
import { httpError } from '../utils/httpError.js';
import { findOwnEvent } from './events.js';

// GET /api/events/:eventId/attendees (organizer)
export async function getEventAttendees(req, res) {
  const event = await findOwnEvent(req.params.eventId, req.user.id);

  const tickets = await Ticket.find({ event: event._id, status: { $ne: 'cancelled' } })
    .select('attendee ticketType status checkedInAt')
    .populate('attendee', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  const flags = await Flag.find({ targetUser: { $in: tickets.map((t) => t.attendee._id) } });
  for (const ticket of tickets) {
    const about = flags.filter((flag) => flag.targetUser.equals(ticket.attendee._id));
    ticket.attendeeFlags = about.length;
    ticket.flaggedByMe = about.some((flag) => flag.event.equals(event._id));
  }

  res.json({ event, tickets });
}

async function checkIn(ticket, organizerId) {
  if (String(ticket.event.organizer) !== organizerId) {
    throw httpError(403, 'This ticket belongs to another organizer.');
  }
  if (ticket.event.status === 'cancelled') throw httpError(409, 'This event was cancelled.');
  if (ticket.status === 'cancelled') throw httpError(409, 'This ticket was cancelled.');

  // Only a valid ticket matches, so scanning it on two phones at once checks it in once.
  const checkedIn = await Ticket.findOneAndUpdate(
    { _id: ticket._id, status: 'valid' },
    { status: 'checked_in', checkedInAt: new Date(), checkedInBy: organizerId },
    { returnDocument: 'after' },
  )
    .select('attendee ticketType status checkedInAt')
    .populate('attendee', 'name email');
  if (!checkedIn) throw httpError(409, 'This ticket was already used.');
  return checkedIn;
}

// PATCH /api/tickets/:ticketId/check-in (organizer, from the attendee list)
export async function checkInTicket(req, res) {
  const ticket = await Ticket.findById(req.params.ticketId).populate('event');
  if (!ticket) throw httpError(404, 'Ticket not found.');
  res.json(await checkIn(ticket, req.user.id));
}

// POST /api/events/:eventId/check-in (organizer, from a scanned QR code)
export async function checkInByQR(req, res) {
  const qrToken = String(req.body?.qrToken ?? '').trim();
  const ticket = await Ticket.findOne({ qrToken }).populate('event');
  if (!ticket) throw httpError(404, 'This is not a valid ticket.');
  if (String(ticket.event._id) !== req.params.eventId) {
    throw httpError(409, 'This ticket is for a different event.');
  }
  res.json(await checkIn(ticket, req.user.id));
}

// GET /api/tickets/:ticketId/qr (attendee)
export async function getTicketQR(req, res) {
  const ticket = await Ticket.findOne({ _id: req.params.ticketId, attendee: req.user.id });
  if (!ticket) throw httpError(404, 'Ticket not found.');
  res.json({ qrDataUrl: await QRCode.toDataURL(ticket.qrToken, { width: 280, margin: 2 }) });
}
