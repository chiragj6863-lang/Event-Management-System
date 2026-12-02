import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true
    },
    ticketCount: {
      type: Number,
      required: [true, 'Please specify number of tickets'],
      min: [1, 'Must book at least 1 ticket']
    },
    totalAmount: {
      type: Number,
      required: true
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'success', 'failed', 'refunded'],
      default: 'pending'
    },
    qrCode: {
      type: String
    },
    bookingDate: {
      type: Date,
      default: Date.now
    },
    checkInStatus: {
      type: Boolean,
      default: false
    },
    checkInTime: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
