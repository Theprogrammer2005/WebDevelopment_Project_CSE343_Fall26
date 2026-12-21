import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Flag from '../models/Flag.js';
import Rating from '../models/Rating.js';
import { httpError } from '../utils/httpError.js';

function readEvent(body) {
  const { title, description, category, dateTime, venue, image } = body ?? {};
  return { title, description, category, dateTime, venue, image };
}

function readTicketTypes(body) {
  return Array.isArray(body?.ticketTypes) ? body.ticketTypes : [];
}

export async function findOwnEvent(eventId, organizerId) {
  const event = await Event.findById(eventId);
  if (!event) throw httpError(404, 'Event not found.');
  if (String(event.organizer) !== organizerId) {
    throw httpError(403, 'This event belongs to another organizer.');
  }
  return event;
}

// Events can be edited or cancelled until they start.
async function findOpenEvent(eventId, organizerId) {
  const event = await findOwnEvent(eventId, organizerId);
  if (event.status === 'cancelled') throw httpError(409, 'This event was cancelled.');
  if (event.dateTime <= new Date()) throw httpError(409, 'This event has already started.');
  return event;
}

function checkDate(event) {
  if (event.dateTime <= new Date()) throw httpError(400, 'Choose a date in the future.');
}

// GET /api/events?search=&category=&from=&to=
export async function listEvents(req, res) {
  const { search, category, from, to } = req.query;
  const filter = { status: 'published', dateTime: { $gte: from ? new Date(from) : new Date() } };

  if (to) filter.dateTime.$lte = new Date(to);
  if (category) filter.category = String(category);
  if (search) {
    const text = new RegExp(RegExp.escape(String(search).trim()), 'i');
    filter.$or = [{ title: text }, { venue: text }, { description: text }];
  }

  res.json(await Event.find(filter).sort({ dateTime: 1 }).limit(100));
}

// GET /api/events/:eventId
export async function getEvent(req, res) {
  const { eventId } = req.params;
  const event = await Event.findById(eventId).populate('organizer', 'name').lean();
  if (!event) throw httpError(404, 'Event not found.');

  const [ratings, organizerFlags] = await Promise.all([
    Rating.aggregate([
      { $match: { event: event._id } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
    Flag.countDocuments({ targetUser: event.organizer._id }),
  ]);
  event.averageRating = Math.round((ratings[0]?.average ?? 0) * 10) / 10;
  event.ratingCount = ratings[0]?.count ?? 0;
  event.organizer.flagCount = organizerFlags;

  // What this attendee already did, so the page knows which actions to offer.
  if (req.user?.role === 'attendee') {
    const mine = { event: event._id, attendee: req.user.id };
    const [booking, rating, flag] = await Promise.all([
      Booking.exists({ ...mine, status: 'confirmed' }),
      Rating.findOne(mine),
      Flag.exists({ event: event._id, reporter: req.user.id }),
    ]);
    event.mine = { hasBooking: !!booking, rating: rating?.rating ?? null, hasFlagged: !!flag };
  }

  res.json(event);
}

// GET /api/events/mine (organizer)
export async function listMyEvents(req, res) {
  res.json(await Event.find({ organizer: req.user.id }).sort({ dateTime: -1 }));
}

// POST /api/events (organizer)
export async function createEvent(req, res) {
  const event = new Event({
    ...readEvent(req.body),
    organizer: req.user.id,
    ticketTypes: readTicketTypes(req.body).map(({ name, price, quantity }) => ({
      name,
      price,
      quantity,
    })),
  });
  checkDate(event);
  await event.save();
  res.status(201).json(event);
}

// PUT /api/events/:eventId (organizer)
export async function updateEvent(req, res) {
  const event = await findOpenEvent(req.params.eventId, req.user.id);

  const incoming = readTicketTypes(req.body);
  const kept = new Set(incoming.map((type) => String(type?._id)));
  const removed = event.ticketTypes.find(
    (type) => !kept.has(String(type._id)) && type.remaining < type.quantity,
  );
  if (removed) {
    throw httpError(409, `You can't remove "${removed.name}": some tickets are already sold.`);
  }

  event.set(readEvent(req.body));
  checkDate(event);
  event.ticketTypes = incoming.map(({ _id, name, price, quantity }) => {
    const current = event.ticketTypes.id(_id);
    if (!current) return { name, price, quantity };

    const sold = current.quantity - current.remaining;
    if (quantity < sold) {
      throw httpError(400, `${sold} "${current.name}" tickets are sold. Enter ${sold} or more.`);
    }
    return { _id, name, price, quantity, remaining: quantity - sold };
  });
  await event.save();
  res.json(event);
}

// POST /api/events/:eventId/cancel (organizer)
export async function cancelEvent(req, res) {
  await findOpenEvent(req.params.eventId, req.user.id);
  res.json(
    await Event.findByIdAndUpdate(
      req.params.eventId,
      { status: 'cancelled', $inc: { __v: 1 } },
      { returnDocument: 'after' },
    ),
  );
}
