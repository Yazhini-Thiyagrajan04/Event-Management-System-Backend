import express from 'express';
import Venue from '../models/Venue.js';
import { protect, admin, eventManager } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/venues
// @desc    Get all approved venues
// @access  Public
router.get('/', async (req, res) => {
  try {
    const venues = await Venue.find({ status: 'approved' })
      .populate('manager', 'name email businessName')
      .sort({ createdAt: -1 });
    res.json(venues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/venues/all
// @desc    Get all venues (admin only)
// @access  Private/Admin
router.get('/all', protect, admin, async (req, res) => {
  try {
    const venues = await Venue.find()
      .populate('manager', 'name email businessName')
      .sort({ createdAt: -1 });
    res.json(venues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/venues/my-venues
// @desc    Get venues created by logged in event manager
// @access  Private/EventManager
router.get('/my-venues', protect, eventManager, async (req, res) => {
  try {
    const venues = await Venue.find({ manager: req.user._id })
      .sort({ createdAt: -1 });
    res.json(venues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/venues/:id
// @desc    Get venue by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id)
      .populate('manager', 'name email businessName phone');
    
    if (venue) {
      res.json(venue);
    } else {
      res.status(404).json({ message: 'Venue not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/venues
// @desc    Create a new venue
// @access  Private/EventManager
router.post('/', protect, eventManager, async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      capacity,
      price,
      amenities,
      images
    } = req.body;

    const venue = await Venue.create({
      name,
      description,
      location,
      capacity,
      price,
      amenities,
      images,
      manager: req.user._id,
      status: 'pending'
    });

    res.status(201).json(venue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/venues/:id
// @desc    Update a venue
// @access  Private/EventManager
router.put('/:id', protect, eventManager, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);

    if (venue) {
      // Check if user is the manager or admin
      if (venue.manager.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to update this venue' });
      }

      venue.name = req.body.name || venue.name;
      venue.description = req.body.description || venue.description;
      venue.location = req.body.location || venue.location;
      venue.capacity = req.body.capacity || venue.capacity;
      venue.price = req.body.price || venue.price;
      venue.amenities = req.body.amenities || venue.amenities;
      venue.images = req.body.images || venue.images;

      const updatedVenue = await venue.save();
      res.json(updatedVenue);
    } else {
      res.status(404).json({ message: 'Venue not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/venues/:id/status
// @desc    Update venue status (approve/reject)
// @access  Private/Admin
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);

    if (venue) {
      venue.status = req.body.status;
      const updatedVenue = await venue.save();
      res.json(updatedVenue);
    } else {
      res.status(404).json({ message: 'Venue not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/venues/:id
// @desc    Delete a venue
// @access  Private/EventManager/Admin
router.delete('/:id', protect, eventManager, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);

    if (venue) {
      // Check if user is the manager or admin
      if (venue.manager.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to delete this venue' });
      }

      await venue.deleteOne();
      res.json({ message: 'Venue removed' });
    } else {
      res.status(404).json({ message: 'Venue not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/venues/:id/reviews
// @desc    Add a review to a venue
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const venue = await Venue.findById(req.params.id);

    if (venue) {
      const review = {
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment
      };

      venue.reviews.push(review);
      venue.rating = venue.reviews.reduce((acc, item) => item.rating + acc, 0) / venue.reviews.length;

      await venue.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Venue not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
