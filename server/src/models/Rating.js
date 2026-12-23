import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: {
      type: Number,
      required: [true, 'Choose a rating between 1 and 5.'],
      min: [1, 'Choose a rating between 1 and 5.'],
      max: [5, 'Choose a rating between 1 and 5.'],
      validate: { validator: Number.isInteger, message: 'Choose a rating between 1 and 5.' },
    },
  },
  { timestamps: true },
);

// One rating per attendee per event
ratingSchema.index({ event: 1, attendee: 1 }, { unique: true });

export default mongoose.model('Rating', ratingSchema);
