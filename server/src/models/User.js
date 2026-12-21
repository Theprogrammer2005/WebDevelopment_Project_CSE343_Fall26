import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Enter your name.'], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, 'Enter your email.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email, like name@example.com.'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['organizer', 'attendee'], required: true },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
