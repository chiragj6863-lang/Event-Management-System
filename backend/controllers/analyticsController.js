import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';

// @desc    Get dashboard analytics based on User Role (Admin / Organizer)
// @route   GET /api/analytics
// @access  Private (Organizer/Admin only)
export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const isOrganizer = req.user.role === 'organizer';
    const isAdmin = req.user.role === 'admin';

    if (!isOrganizer && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to access analytics');
    }

    let eventQuery = {};
    if (isOrganizer) {
      eventQuery.organizerId = req.user.id;
    }

    const totalEvents = await Event.countDocuments(eventQuery);
    const activeEvents = await Event.countDocuments({ ...eventQuery, status: 'published' });
    const cancelledEvents = await Event.countDocuments({ ...eventQuery, status: 'cancelled' });
    const draftEvents = await Event.countDocuments({ ...eventQuery, status: 'draft' });

    let targetEventIds = [];
    if (isOrganizer) {
      const myEvents = await Event.find({ organizerId: req.user.id }).select('_id');
      targetEventIds = myEvents.map(e => e._id);
    }

    let bookingQuery = {};
    if (isOrganizer) {
      bookingQuery.eventId = { $in: targetEventIds };
    }

    const totalBookings = await Booking.countDocuments(bookingQuery);
    const successfulBookingsCount = await Booking.countDocuments({ ...bookingQuery, paymentStatus: 'success' });
    const checkedInBookingsCount = await Booking.countDocuments({ ...bookingQuery, paymentStatus: 'success', checkInStatus: true });

    const checkInRate = successfulBookingsCount > 0 ? Math.round((checkedInBookingsCount / successfulBookingsCount) * 100) || 0 : 0;
    const conversionRate = totalBookings > 0 ? Math.round((successfulBookingsCount / totalBookings) * 100) || 0 : 0;

    let paymentsQuery = {};
    if (isOrganizer) {
      const bookingsForMyEvents = await Booking.find({ eventId: { $in: targetEventIds }, paymentStatus: 'success' }).select('_id');
      const bookingIds = bookingsForMyEvents.map(b => b._id);
      paymentsQuery.bookingId = { $in: bookingIds };
    } else {
      paymentsQuery.paymentStatus = 'success';
    }

    const payments = await Payment.find(paymentsQuery);
    const totalRevenue = payments.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    let revenueByEvent = [];
    if (isAdmin) {
      revenueByEvent = await Booking.aggregate([
        { $match: { paymentStatus: 'success' } },
        { $group: { _id: '$eventId', totalSales: { $sum: '$totalAmount' }, count: { $sum: '$ticketCount' } } },
        { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'eventDetails' } },
        { $unwind: '$eventDetails' },
        { $project: { title: '$eventDetails.title', ticketPrice: '$eventDetails.ticketPrice', totalSales: 1, count: 1 } },
        { $sort: { totalSales: -1 } },
        { $limit: 5 }
      ]);
    } else {
      revenueByEvent = await Booking.aggregate([
        { $match: { eventId: { $in: targetEventIds }, paymentStatus: 'success' } },
        { $group: { _id: '$eventId', totalSales: { $sum: '$totalAmount' }, count: { $sum: '$ticketCount' } } },
        { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'eventDetails' } },
        { $unwind: '$eventDetails' },
        { $project: { title: '$eventDetails.title', ticketPrice: '$eventDetails.ticketPrice', totalSales: 1, count: 1 } },
        { $sort: { totalSales: -1 } }
      ]);
    }

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    let monthlyRevenue = [];
    if (isAdmin) {
      monthlyRevenue = await Payment.aggregate([
        { $match: { paymentStatus: 'success', createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            revenue: { $sum: '$amount' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
    } else {
      const bookingsForMyEvents = await Booking.find({ eventId: { $in: targetEventIds }, paymentStatus: 'success' }).select('_id');
      const bookingIds = bookingsForMyEvents.map(b => b._id);

      monthlyRevenue = await Payment.aggregate([
        { $match: { bookingId: { $in: bookingIds }, paymentStatus: 'success', createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            revenue: { $sum: '$amount' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
    }

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedMonthlyRevenue = Array.from({ length: 6 }).map((_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - 5 + i);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;

      const matched = monthlyRevenue.find(m => m._id.year === year && m._id.month === month);
      return {
        month: `${monthNames[d.getMonth()]} ${year}`,
        revenue: matched ? matched.revenue : 0
      };
    });

    let userStats = {
      totalUsers: 0,
      newRegistrations: 0,
      activeUsers: 0
    };

    if (isAdmin) {
      userStats.totalUsers = await User.countDocuments();

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      userStats.newRegistrations = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

      const activeUsersList = await Booking.distinct('userId', { paymentStatus: 'success' });
      userStats.activeUsers = activeUsersList.length;
    } else {
      const myAttendees = await Booking.distinct('userId', { eventId: { $in: targetEventIds }, paymentStatus: 'success' });
      userStats.totalUsers = myAttendees.length;
      userStats.activeUsers = myAttendees.length;
      userStats.newRegistrations = 0;
    }

    let categoryBreakdown = [];
    if (isAdmin) {
      categoryBreakdown = await Event.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);
    } else {
      categoryBreakdown = await Event.aggregate([
        { $match: { organizerId: new mongoose.Types.ObjectId(req.user.id) } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]);
    }

    res.status(200).json({
      success: true,
      analytics: {
        summary: {
          totalRevenue,
          totalEvents,
          activeEvents,
          cancelledEvents,
          draftEvents,
          totalBookings,
          checkedInCount: checkedInBookingsCount,
          checkInRate,
          conversionRate,
          totalUsers: userStats.totalUsers,
          newRegistrations: userStats.newRegistrations,
          activeUsers: userStats.activeUsers
        },
        monthlyRevenue: formattedMonthlyRevenue,
        revenueByEvent,
        categoryBreakdown: categoryBreakdown.map(c => ({ name: c._id || 'Uncategorized', count: c.count }))
      }
    });
  } catch (error) {
    next(error);
  }
};
