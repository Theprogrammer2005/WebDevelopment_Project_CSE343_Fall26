import { demoId, demoFeedback } from '@app/shared/demoFeedback';
import Comment from '../models/Comment.js';
import Event from '../models/Event.js';
import { generate, makeSummary } from '../services/commentSummary.js';

// Returns the newest comments of one event, or null when the event does not exist.
async function readComments(eventId, _user, limit) {
  if (!(await Event.exists({ _id: eventId }))) return null;
  const comments = await Comment.find({ event: eventId }).sort({ createdAt: -1 }).limit(limit);
  return comments.map((comment) => ({ eventId: comment.event, text: comment.text }));
}

const summarizeComments = makeSummary(readComments);

// `npm run demo:summary` shows the feature on sample comments, without a database or an account.
const isDemo = (eventId) =>
  process.env.NODE_ENV === 'development' && process.env.SUMMARY_DEMO === '1' && eventId === demoId;

const summarizeSample = makeSummary(
  async () => demoFeedback.map((text) => ({ eventId: demoId, text })),
  async (texts) =>
    process.env.OPENROUTER_API_KEY
      ? generate(texts)
      : 'Guests praised the sound and staff. One guest reported slow entry.',
);

// POST /api/events/:eventId/comments/summary (attendee)
const cooldowns = new Map();
export async function commentSummary(req, res) {
  res.set('Cache-Control', 'no-store');
  const { eventId } = req.params;
  const sample = isDemo(eventId);
  const user = sample ? { role: 'attendee', id: 'sample' } : req.user;

  // One request per attendee every 5 seconds, because each one calls the AI provider.
  if (user?.role === 'attendee') {
    const now = Date.now();
    for (const [id, expiry] of cooldowns) if (expiry <= now) cooldowns.delete(id);
    if (cooldowns.has(user.id)) {
      return res.status(429).json({ message: 'Wait 5 seconds and try again.' });
    }
    cooldowns.set(user.id, now + 5000);
  }

  const [status, result] = await (sample ? summarizeSample : summarizeComments)({ user, eventId });
  if (sample) {
    result.source = process.env.OPENROUTER_API_KEY
      ? 'AI on sample data'
      : 'Static example • AI off';
  }
  res.status(status).json(result);
}
