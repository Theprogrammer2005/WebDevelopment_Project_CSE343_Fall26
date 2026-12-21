import mongoose from 'mongoose';
import { CATEGORIES } from '@app/shared';

const wholeNumber = { validator: Number.isInteger, message: 'Use whole numbers only.' };

// Ticket types live inside the event, so one update can check and take tickets of every type at once.
const ticketTypeSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Enter a ticket type name.'], trim: true, maxlength: 60 },
  price: {
    type: Number,
    required: [true, 'Enter a price of 0 or more.'],
    min: [0, 'Enter a price of 0 or more.'],
  },
  quantity: {
    type: Number,
    required: [true, 'Enter a quantity of 1 or more.'],
    min: [1, 'Enter a quantity of 1 or more.'],
    validate: wholeNumber,
  },
  // Tickets still for sale. Tickets sold = quantity - remaining.
  remaining: {
    type: Number,
    min: 0,
    default() {
      return this.quantity;
    },
  },
});

const eventSchema = new mongoose.Schema(
  {
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: {
      type: String,
      required: [true, 'Enter an event title.'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Enter an event description.'],
      trim: true,
      maxlength: 3000,
    },
    category: {
      type: String,
      required: [true, 'Select a category.'],
      enum: { values: CATEGORIES, message: 'Select a category from the list.' },
    },
    dateTime: { type: Date, required: [true, 'Enter a date and time.'] },
    venue: { type: String, required: [true, 'Enter a venue.'], trim: true, maxlength: 160 },
    image: {
      type: String,
      trim: true,
      default: '',
      match: [/^(https?:\/\/\S+)?$/, 'Enter an image URL starting with http:// or https://.'],
    },
    status: { type: String, enum: ['published', 'cancelled'], default: 'published' },
    ticketTypes: {
      type: [ticketTypeSchema],
      validate: [
        { validator: (types) => types.length > 0, message: 'Add at least one ticket type.' },
        {
          validator: (types) =>
            new Set(types.map((type) => type.name?.toLowerCase())).size === types.length,
          message: 'Ticket type names must be unique.',
        },
      ],
    },
  },
  // save() fails if someone booked or edited since the event was loaded, instead of undoing their change.
  { timestamps: true, optimisticConcurrency: true },
);

eventSchema.index({ status: 1, dateTime: 1, category: 1 });

export default mongoose.model('Event', eventSchema);
