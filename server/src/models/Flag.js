import mongoose from 'mongoose';

const flagSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reporterRole: { type: String, enum: ['organizer', 'attendee'], required: true },
    targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    reason: {
      type: String,
      enum: ['no_show', 'cancelled_without_notice', 'misrepresentation', 'other'],
      required: true,
    },
    details: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true },
);

// One flag per reporter, person and event
flagSchema.index({ reporter: 1, targetUser: 1, event: 1 }, { unique: true });

export default mongoose.model('Flag', flagSchema);
