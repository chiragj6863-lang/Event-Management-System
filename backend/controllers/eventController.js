import Event from '../models/Event.js';

// @desc    Get all events (with filters and sorting)
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res, next) => {
  try {
    const { search, category, venue, date, minPrice, maxPrice, sortBy, status } = req.query;

    let query = {};

    if (status && status !== 'all') {
      query.status = status;
    } else if (!status) {
      query.status = 'published';
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (venue) {
      query.venue = { $regex: venue, $options: 'i' };
    }

    if (date) {
      const selectedDate = new Date(date);
      const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));

      query.date = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.ticketPrice = {};
      if (minPrice !== undefined && minPrice !== '') {
        query.ticketPrice.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        query.ticketPrice.$lte = Number(maxPrice);
      }
    }

    let sortQuery = {};
    if (sortBy === 'priceAsc') {
      sortQuery.ticketPrice = 1;
    } else if (sortBy === 'priceDesc') {
      sortQuery.ticketPrice = -1;
    } else if (sortBy === 'dateAsc') {
      sortQuery.date = 1;
    } else if (sortBy === 'dateDesc') {
      sortQuery.date = -1;
    } else if (sortBy === 'popularity') {
      sortQuery.availableSeats = 1;
    } else {
      sortQuery.date = 1;
    }

    const events = await Event.find(query).populate('organizerId', 'name email phone').sort(sortQuery);

    res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizerId', 'name email phone profileImage');

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Organizer/Admin only)
export const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, bannerImage, venue, date, time, ticketPrice, totalSeats, status } = req.body;

    const event = await Event.create({
      title,
      description,
      category,
      bannerImage: bannerImage || '',
      venue,
      date: new Date(date),
      time,
      ticketPrice: Number(ticketPrice),
      totalSeats: Number(totalSeats),
      availableSeats: Number(totalSeats),
      organizerId: req.user.id,
      status: status || 'published'
    });

    res.status(201).json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private (Organizer/Admin/Owner only)
export const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organizerId.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this event');
    }

    const updateData = { ...req.body };
    delete updateData.availableSeats;
    delete updateData.organizerId;

    if (updateData.totalSeats !== undefined) {
      const difference = Number(updateData.totalSeats) - event.totalSeats;
      const newAvailable = event.availableSeats + difference;

      if (newAvailable < 0) {
        res.status(400);
        throw new Error('Cannot reduce total seats below already booked tickets');
      }

      updateData.availableSeats = newAvailable;
    }

    event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      event
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private (Organizer/Admin/Owner only)
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      res.status(404);
      throw new Error('Event not found');
    }

    if (event.organizerId.toString() !== req.user.id && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this event');
    }

    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event successfully removed'
    });
  } catch (error) {
    next(error);
  }
};
