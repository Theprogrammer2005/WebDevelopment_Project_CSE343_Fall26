import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: {
      type: String,
      required: [true, 'Write a comment first.'],
      trim: true,
      maxlength: [1000, 'Keep your comment under 1,000 characters.'],
    },
  },
  { timestamps: true },
);

commentSchema.index({ event: 1, createdAt: -1 });

export default mongoose.model('Comment', commentSchema);
