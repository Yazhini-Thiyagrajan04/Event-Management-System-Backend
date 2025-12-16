import express from 'express';
import Booking from '../models/Booking.js';
import Venue from '../models/Venue.js';
import { protect, admin, eventManager } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/bookings
// @desc    Get all bookings for logged in user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('venue', 'name location images')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/bookings/all
// @desc    Get all bookings (admin only)
// @access  Private/Admin
router.get('/all', protect, admin, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('venue', 'name location')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/bookings/venue/:venueId
// @desc    Get all bookings for a specific venue
// @access  Private/EventManager
router.get('/venue/:venueId', protect, eventManager, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.venueId);
    
    if (!venue) {
      return res.status(404).json({ message: 'Venue not found' });
    }

    // Check if user is the manager or admin
    if (venue.manager.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view these bookings' });
    }

    const bookings = await Booking.find({ venue: req.params.venueId })
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/bookings/manager
// @desc    Get all bookings for venues managed by logged in event manager
// @access  Private/EventManager
router.get('/manager', protect, eventManager, async (req, res) => {
  try {
    const venues = await Venue.find({ manager: req.user._id });
    const venueIds = venues.map(venue => venue._id);

    const bookings = await Booking.find({ venue: { $in: venueIds } })
      .populate('venue', 'name location')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get booking by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('venue', 'name location images manager')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to view this booking
    if (booking.user._id.toString() !== req.user._id.toString() && 
        req.user.role !== 'admin' &&
        (req.user.role !== 'eventManager' || booking.venue.manager.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const {
      venue,
      eventName,
      eventType,
      eventDate,
      guests,
      totalPrice,
      specialRequests,
      contactName,
      contactEmail,
      contactPhone
    } = req.body;

    // Check if venue exists and is approved
    const venueExists = await Venue.findById(venue);
    if (!venueExists) {
      return res.status(404).json({ message: 'Venue not found' });
    }
    if (venueExists.status !== 'approved') {
      return res.status(400).json({ message: 'Venue is not approved for bookings' });
    }

    // Check if venue is available on the requested date
    const existingBooking = await Booking.findOne({
      venue,
      eventDate: new Date(eventDate),
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'Venue is already booked for this date' });
    }

    const booking = await Booking.create({
      venue,
      user: req.user._id,
      eventName,
      eventType,
      eventDate,
      guests,
      totalPrice,
      specialRequests,
      contactName,
      contactEmail,
      contactPhone
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('venue', 'name location images');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/bookings/:id/status
// @desc    Update booking status
// @access  Private/EventManager/Admin
router.put('/:id/status', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('venue');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check authorization
    const isManager = req.user.role === 'eventManager' && 
                     booking.venue.manager.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isManager && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    booking.status = req.body.status;
    const updatedBooking = await booking.save();

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Cancel a booking
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized to cancel this booking
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
