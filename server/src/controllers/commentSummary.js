import { demoId, demoFeedback } from '@app/shared/demoFeedback';
import mongoose from 'mongoose';
import { makeSummary } from '../services/commentSummary.js';

// Restrict the proposed data contract to published events and visible feedback.
async function readVisible(id, _user, limit) {
  const eventId = new mongoose.Types.ObjectId(id);
  const db = mongoose.connection.db;
  const event = await db
    .collection('events')
    .findOne({ _id: eventId, status: 'published' }, { projection: { _id: 1 } });
  if (!event) return null;
  return db
    .collection('comments')
    .find({ eventId, status: 'visible', deletedAt: null }, { projection: { eventId: 1, text: 1 } })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .toArray();
}

const demo = process.env.NODE_ENV === 'development' && process.env.SUMMARY_DEMO === '1';
const liveSummary = makeSummary(readVisible);
const sampleSummary = makeSummary(
  async () => demoFeedback.map((text) => ({ eventId: demoId, text })),
  process.env.GROQ_API_KEY
    ? undefined
    : async () => 'Guests praised the sound and staff. One guest reported slow entry.',
);

const cooldowns = new Map();
export async function commentSummary(req, res) {
  res.set('Cache-Control', 'no-store');
  const { eventId } = req.params;
  const sample = demo && eventId === demoId;
  const user = sample ? { role: 'attendee', _id: 'sample' } : req.user;
  if (user?.role === 'attendee') {
    const key = String(user._id ?? user.id ?? req.ip);
    const now = Date.now();
    for (const [id, expiry] of cooldowns) if (expiry <= now) cooldowns.delete(id);
    if (cooldowns.has(key))
      return res.status(429).json({ message: 'Wait 5 seconds and try again.' });
    cooldowns.set(key, now + 5000);
  }
  const [status, result] = await (sample ? sampleSummary : liveSummary)({ user, eventId });
  if (sample)
    result.source = process.env.GROQ_API_KEY ? 'Groq on sample data' : 'Static example • AI off';
  res.status(status).json(result);
}
