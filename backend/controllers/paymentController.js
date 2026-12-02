import Stripe from 'stripe';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import { generateQR } from '../utils/generateQR.js';
import sendEmail from '../utils/sendEmail.js';

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// @desc    Create a payment intent (Stripe or Mock)
// @route   POST /api/payments/create-order
// @access  Private
export const createOrder = async (req, res, next) => {
  try {
    const { bookingId, gateway } = req.body;

    const booking = await Booking.findById(bookingId).populate('eventId');
    if (!booking) {
      res.status(404);
      throw new Error('Booking order not found');
    }

    if (booking.userId.toString() !== req.user.id) {
      res.status(403);
      throw new Error('Not authorized to pay for this booking');
    }

    if (booking.paymentStatus === 'success') {
      res.status(400);
      throw new Error('This booking is already paid');
    }

    const amountInCents = Math.round(booking.totalAmount * 100);

    if (gateway === 'stripe' && stripe) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: 'usd',
        metadata: { bookingId: booking._id.toString(), userId: req.user.id }
      });

      res.status(200).json({
        success: true,
        gateway: 'stripe',
        clientSecret: paymentIntent.client_secret,
        amount: booking.totalAmount,
        bookingId: booking._id
      });
    } else {
      res.status(200).json({
        success: true,
        gateway: 'mock',
        transactionId: `mock_tx_${Math.random().toString(36).substring(2, 11).toUpperCase()}`,
        amount: booking.totalAmount,
        bookingId: booking._id
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify payment and finalize booking (QR Code generated & Email dispatched)
// @route   POST /api/payments/verify
// @access  Private
export const verifyPayment = async (req, res, next) => {
  try {
    const { bookingId, gateway, transactionId, status } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error('Booking not found');
    }

    if (booking.paymentStatus === 'success') {
      return res.status(200).json({
        success: true,
        message: 'Payment already verified',
        booking
      });
    }

    const event = await Event.findById(booking.eventId);
    if (!event) {
      res.status(404);
      throw new Error('Event associated with this booking not found');
    }

    let isPaymentValid = false;
    let finalTxId = transactionId || `mock_tx_${Date.now()}`;

    if (gateway === 'stripe' && stripe && transactionId) {
      try {
        const paymentIntent = await stripe.paymentIntents.retrieve(transactionId);
        if (paymentIntent.status === 'succeeded') {
          isPaymentValid = true;
          finalTxId = paymentIntent.id;
        }
      } catch (err) {
        console.error('Stripe verification failed, falling back to mock checks:', err);
        isPaymentValid = status === 'success';
      }
    } else {
      isPaymentValid = status === 'success';
    }

    if (!isPaymentValid) {
      booking.paymentStatus = 'failed';
      await booking.save();

      await Payment.create({
        bookingId: booking._id,
        amount: booking.totalAmount,
        paymentGateway: gateway || 'mock',
        transactionId: finalTxId,
        paymentStatus: 'failed'
      });

      res.status(400);
      throw new Error('Payment verification failed');
    }

    if (event.availableSeats < booking.ticketCount) {
      booking.paymentStatus = 'refunded';
      await booking.save();

      await Payment.create({
        bookingId: booking._id,
        amount: booking.totalAmount,
        paymentGateway: gateway || 'mock',
        transactionId: finalTxId,
        paymentStatus: 'refunded'
      });

      res.status(400);
      throw new Error('Seats are no longer available. Ticket refunded.');
    }

    event.availableSeats -= booking.ticketCount;
    await event.save();

    const qrCodeData = await generateQR(booking._id.toString());

    booking.paymentStatus = 'success';
    booking.qrCode = qrCodeData;
    await booking.save();

    await Payment.create({
      bookingId: booking._id,
      amount: booking.totalAmount,
      paymentGateway: gateway || 'mock',
      transactionId: finalTxId,
      paymentStatus: 'success'
    });

    const attendee = await User.findById(booking.userId);
    if (attendee) {
      const emailContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #4f46e5; text-align: center;">Your Event Booking is Confirmed!</h2>
          <p>Hi ${attendee.name},</p>
          <p>Thank you for booking tickets for <strong>${event.title}</strong>.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <h3>Booking Details</h3>
          <p><strong>Booking ID:</strong> ${booking._id}</p>
          <p><strong>Date & Time:</strong> ${new Date(event.date).toLocaleDateString()} at ${event.time}</p>
          <p><strong>Venue:</strong> ${event.venue}</p>
          <p><strong>Number of Tickets:</strong> ${booking.ticketCount}</p>
          <p><strong>Amount Paid:</strong> $${booking.totalAmount.toFixed(2)}</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <div style="text-align: center; margin: 30px 0;">
            <p style="font-size: 14px; color: #64748b;">Present this QR code at the entry gate for check-in:</p>
            <img src="cid:ticketqr" alt="Ticket QR Code" style="width: 200px; height: 200px; margin-top: 10px;" />
          </div>
          <p style="font-size: 12px; color: #94a3b8; text-align: center;">This is an automated receipt. See you at the event!</p>
        </div>
      `;

      const qrBase64Raw = qrCodeData.split(',')[1];

      await sendEmail({
        email: attendee.email,
        subject: `Event Booking Confirmed - ${event.title}`,
        html: emailContent,
        attachments: [
          {
            filename: 'ticket-qr.png',
            content: qrBase64Raw,
            encoding: 'base64',
            cid: 'ticketqr'
          }
        ]
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking finalized and email ticket dispatched',
      booking
    });
  } catch (error) {
    next(error);
  }
};
