import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

// One rating/review per attendee per event
reviewSchema.index({ event: 1, attendee: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);