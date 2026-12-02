import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

// @desc    Create a pending booking (seat check)
// @route   POST /api/bookings
// @access  Private (Attendee/User only)
export const createBooking = async (req, res, next) => {
  try {
    const { eventId, ticketCount } = req.body;

    if (!eventId || !ticketCount || ticketCount < 1) {
      res.status(400);
      throw new Error('Please specify a valid event and ticket count');
    }

    const event = await Event.findById(eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.status === 'cancelled') {
      res.status(400);
      throw new Error('Cannot book tickets for a cancelled event');
    }

    if (event.availableSeats < ticketCount) {
      res.status(400);
      throw new Error(`Only ${event.availableSeats} seats are available for this event`);
    }

    const totalAmount = event.ticketPrice * ticketCount;

    const booking = await Booking.create({
      userId: req.user.id,
      eventId: event._id,
      ticketCount: Number(ticketCount),
      totalAmount,
      paymentStatus: 'pending'
    });

    res.status(201).json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all booking records based on User Role
// @route   GET /api/bookings
// @access  Private
export const getBookings = async (req, res, next) => {
  try {
    let bookings;

    if (req.user.role === 'admin') {
      bookings = await Booking.find()
        .populate('userId', 'name email phone')
        .populate('eventId', 'title date venue ticketPrice bannerImage')
        .sort({ createdAt: -1 });
    } else if (req.user.role === 'organizer') {
      const myEvents = await Event.find({ organizerId: req.user.id }).select('_id');
      const myEventIds = myEvents.map(evt => evt._id);

      bookings = await Booking.find({ eventId: { $in: myEventIds } })
        .populate('userId', 'name email phone')
        .populate('eventId', 'title date venue ticketPrice bannerImage')
        .sort({ createdAt: -1 });
    } else {
      bookings = await Booking.find({ userId: req.user.id })
        .populate('eventId', 'title date time venue ticketPrice bannerImage status')
        .sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single booking record
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate({
        path: 'eventId',
        populate: { path: 'organizerId', select: 'name email phone' }
      });

    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    const isOwner = booking.userId._id.toString() === req.user.id;
    const isEventOrganizer = booking.eventId.organizerId._id.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isEventOrganizer && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this booking');
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify QR Code entry & perform attendee check-in
// @route   POST /api/bookings/:id/checkin
// @access  Private (Organizer/Admin only)
export const checkInAttendee = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('eventId');

    if (!booking) {
      res.status(404).json({ success: false, message: 'Invalid Ticket ID (Ticket not found)' });
      return;
    }

    const isOrganizer = booking.eventId.organizerId.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOrganizer && !isAdmin) {
      res.status(403).json({ success: false, message: 'Not authorized to perform check-ins for this event' });
      return;
    }

    if (booking.paymentStatus !== 'success') {
      res.status(400).json({
        success: false,
        message: `Invalid Ticket. Payment status is '${booking.paymentStatus}'`
      });
      return;
    }

    if (booking.checkInStatus) {
      res.status(400).json({
        success: false,
        message: `Ticket Already Used. Checked-in at: ${new Date(booking.checkInTime).toLocaleString()}`
      });
      return;
    }

    booking.checkInStatus = true;
    booking.checkInTime = new Date();
    await booking.save();

    const attendee = await User.findById(booking.userId).select('name email phone');

    res.status(200).json({
      success: true,
      message: 'Check-In Verified Successfully!',
      checkInDetails: {
        ticketId: booking._id,
        bookingId: booking._id,
        attendeeName: attendee ? attendee.name : 'Unknown',
        checkInTime: booking.checkInTime,
        status: 'Valid Ticket'
      }
    });
  } catch (error) {
    next(error);
  }
};
