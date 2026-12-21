import Booking from '../models/Booking.js';
import Comment from '../models/Comment.js';
import Event from '../models/Event.js';
import Rating from '../models/Rating.js';
import { httpError } from '../utils/httpError.js';

// PUT /api/events/:eventId/rating (attendee who booked, once the event has started)
export async function rateEvent(req, res) {
  const mine = { event: req.params.eventId, attendee: req.user.id };
  const event = await Event.findById(mine.event);
  if (!event) throw httpError(404, 'Event not found.');
  if (event.status === 'cancelled') throw httpError(409, 'This event was cancelled.');
  if (!(await Booking.exists({ ...mine, status: 'confirmed' }))) {
    throw httpError(403, 'Only people who booked this event can rate it.');
  }
  if (event.dateTime > new Date()) throw httpError(409, 'You can rate this event once it starts.');

  const rating = await Rating.findOneAndUpdate(
    mine,
    { rating: req.body?.rating ?? null },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  res.json(rating);
}

// GET /api/events/:eventId/comments
export async function listComments(req, res) {
  res.json(
    await Comment.find({ event: req.params.eventId })
      .populate('attendee', 'name')
      .sort({ createdAt: -1 })
      .limit(100),
  );
}

// POST /api/events/:eventId/comments (attendee)
export async function addComment(req, res) {
  if (!(await Event.exists({ _id: req.params.eventId }))) throw httpError(404, 'Event not found.');
  const comment = await Comment.create({
    event: req.params.eventId,
    attendee: req.user.id,
    text: req.body?.text,
  });
  res.status(201).json(await comment.populate('attendee', 'name'));
}
