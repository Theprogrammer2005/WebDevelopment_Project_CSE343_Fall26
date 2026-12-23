import crypto from 'node:crypto';
import mongoose from 'mongoose';

// One document per seat, so every ticket has its own QR code and is checked in once.
const ticketSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ticketType: { type: String, required: true },
    qrToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(24).toString('hex'),
    },
    status: {
      type: String,
      enum: ['valid', 'checked_in', 'cancelled'],
      default: 'valid',
    },
    checkedInAt: { type: Date, default: null },
    checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

export default mongoose.model('Ticket', ticketSchema);
