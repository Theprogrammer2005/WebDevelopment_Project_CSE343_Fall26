import mongoose from 'mongoose';
import { MAX_TICKETS_PER_BOOKING } from '@app/shared';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import { httpError } from '../utils/httpError.js';

// Checks the request body: [{ ticketTypeId, quantity }]
export function readItems(body) {
  const items = Array.isArray(body?.items) ? body.items : [];
  const ids = items.map((item) => String(item?.ticketTypeId));
  const total = items.reduce((sum, item) => sum + item?.quantity, 0);

  const valid =
    items.length > 0 &&
    ids.every((id) => mongoose.isObjectIdOrHexString(id)) &&
    new Set(ids).size === ids.length &&
    items.every((item) => Number.isInteger(item.quantity) && item.quantity > 0);

  if (!valid) throw httpError(400, 'Choose at least one ticket.');
  if (total > MAX_TICKETS_PER_BOOKING) {
    throw httpError(400, `You can book up to ${MAX_TICKETS_PER_BOOKING} tickets at a time.`);
  }
  return items.map((item) => ({
    ticketTypeId: new mongoose.Types.ObjectId(String(item.ticketTypeId)),
    quantity: item.quantity,
  }));
}

// Adds (sign = 1) or takes (sign = -1) seats. __v goes up so an organizer who is saving an edit
// at the same moment gets a conflict instead of overwriting the new number.
function seatChange(items, sign) {
  const update = { $inc: { __v: 1 } };
  items.forEach((item, i) => {
    update.$inc[`ticketTypes.$[t${i}].remaining`] = sign * item.quantity;
  });
  return [update, { arrayFilters: items.map((item, i) => ({ [`t${i}._id`]: item.ticketTypeId })) }];
}

/*
 * Capacity rule: never sell more tickets than the organizer defined.
 *
 * MongoDB runs updates to one document one at a time. The filter ("enough seats remain") and the
 * change ("take them") are the same operation, so two people can never both get the last ticket:
 * the second update no longer matches the filter and returns null.
 */
async function takeSeats(eventId, items) {
  const [update, options] = seatChange(items, -1);
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      status: 'published',
      dateTime: { $gt: new Date() },
      $and: items.map((item) => ({
        ticketTypes: {
          $elemMatch: { _id: item.ticketTypeId, remaining: { $gte: item.quantity } },
        },
      })),
    },
    update,
    options,
  );
  if (event) return event;

  // Nothing was taken. Find out why, to give a useful message.
  const current = await Event.findById(eventId);
  if (!current) throw httpError(404, 'Event not found.');
  if (current.status === 'cancelled') throw httpError(409, 'This event was cancelled.');
  if (current.dateTime <= new Date()) throw httpError(409, 'This event has already started.');
  throw httpError(409, 'Not enough tickets left. Choose fewer tickets or another type.');
}

function returnSeats(eventId, items) {
  return Event.updateOne({ _id: eventId }, ...seatChange(items, 1));
}

export async function createBooking(attendeeId, eventId, items) {
  const event = await takeSeats(eventId, items);
  const bookingId = new mongoose.Types.ObjectId();

  try {
    const lines = items.map(({ ticketTypeId, quantity }) => {
      const { name, price } = event.ticketTypes.id(ticketTypeId);
      return { ticketTypeId, name, price, quantity };
    });
    await Ticket.insertMany(
      lines.flatMap((line) =>
        Array.from({ length: line.quantity }, () => ({
          booking: bookingId,
          event: eventId,
          attendee: attendeeId,
          ticketType: line.name,
        })),
      ),
    );
    return await Booking.create({
      _id: bookingId,
      attendee: attendeeId,
      event: eventId,
      items: lines,
      total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    });
  } catch (err) {
    // The booking could not be saved, so put the seats back on sale.
    await Ticket.deleteMany({ booking: bookingId });
    await returnSeats(eventId, items);
    throw err;
  }
}

export async function cancelBooking(attendeeId, bookingId) {
  const booking = await Booking.findOne({ _id: bookingId, attendee: attendeeId }).populate('event');
  if (!booking) throw httpError(404, 'Booking not found.');
  if (booking.event.status === 'cancelled') {
    throw httpError(409, 'The organizer already cancelled this event.');
  }
  if (booking.event.dateTime <= new Date()) {
    throw httpError(409, 'This event has started, so the booking can no longer be cancelled.');
  }
  if (await Ticket.exists({ booking: bookingId, status: 'checked_in' })) {
    throw httpError(409, 'A ticket in this booking was already used.');
  }

  // Only one request can change confirmed to cancelled, so seats are never returned twice.
  const { modifiedCount } = await Booking.updateOne(
    { _id: bookingId, status: 'confirmed' },
    { status: 'cancelled' },
  );
  if (!modifiedCount) throw httpError(409, 'This booking is already cancelled.');

  await Ticket.updateMany({ booking: bookingId }, { status: 'cancelled' });
  await returnSeats(booking.event._id, booking.items);
}
