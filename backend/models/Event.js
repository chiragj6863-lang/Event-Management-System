import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add a description']
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      trim: true
    },
    bannerImage: {
      type: String,
      default: ''
    },
    venue: {
      type: String,
      required: [true, 'Please add a venue']
    },
    date: {
      type: Date,
      required: [true, 'Please add a date']
    },
    time: {
      type: String,
      required: [true, 'Please add a time']
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Please add a ticket price'],
      min: [0, 'Ticket price cannot be negative'],
      default: 0
    },
    totalSeats: {
      type: Number,
      required: [true, 'Please add total seats'],
      min: [1, 'Event must have at least 1 seat']
    },
    availableSeats: {
      type: Number,
      required: true
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'cancelled'],
      default: 'published'
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to ensure availableSeats defaults to totalSeats if not provided
eventSchema.pre('validate', function (next) {
  if (this.totalSeats && this.availableSeats === undefined) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

const Event = mongoose.model('Event', eventSchema);
export default Event;
