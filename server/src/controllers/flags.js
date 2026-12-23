import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Flag from '../models/Flag.js';
import Ticket from '../models/Ticket.js';
import { httpError } from '../utils/httpError.js';
import { findOwnEvent } from './events.js';

// An attendee flags the organizer of an event they booked.
async function readAttendeeFlag(attendeeId, { event: eventId, reason, details }) {
  if (!(await Booking.exists({ event: eventId, attendee: attendeeId, status: 'confirmed' }))) {
    throw httpError(403, 'You can only flag the organizer of an event you booked.');
  }
  const event = await Event.findById(eventId);
  if (!['cancelled_without_notice', 'misrepresentation', 'other'].includes(reason)) {
    throw httpError(400, 'Choose a reason.');
  }
  if (reason === 'cancelled_without_notice' && event.status !== 'cancelled') {
    throw httpError(409, 'This event was not cancelled. Choose another reason.');
  }
  return { event: eventId, targetUser: event.organizer, reason, details };
}

// An organizer flags someone who booked their event and did not show up.
async function readOrganizerFlag(organizerId, { event: eventId, targetUser, details }) {
  const event = await findOwnEvent(eventId, organizerId);
  if (event.status === 'cancelled' || event.dateTime > new Date()) {
    throw httpError(409, 'You can flag no-shows once the event has started.');
  }
  if (!(await Ticket.exists({ event: eventId, attendee: targetUser, status: 'valid' }))) {
    throw httpError(409, 'This person has no unused ticket for the event.');
  }
  return { event: eventId, targetUser, reason: 'no_show', details };
}

// POST /api/flags (attendee or organizer)
export async function createFlag(req, res) {
  const { id, role } = req.user;
  const read = role === 'organizer' ? readOrganizerFlag : readAttendeeFlag;

  try {
    const flag = await Flag.create({
      ...(await read(id, req.body ?? {})),
      reporter: id,
      reporterRole: role,
    });
    res.status(201).json(flag);
  } catch (err) {
    if (err.code === 11000) throw httpError(409, 'You already flagged this person for this event.');
    throw err;
  }
}
