const express = require('express');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const MentorProfile = require('../models/MentorProfile');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/reviews — student reviews a Completed booking (one per booking)
router.post('/', protect, requireRole('student'), async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    if (!bookingId || !rating) return res.status(400).json({ message: 'Booking and rating are required' });
    if (rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1–5' });
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (!booking.student.equals(req.user._id)) return res.status(403).json({ message: 'Only the student of this booking can review it' });
    if (booking.status !== 'Completed') return res.status(400).json({ message: 'You can only review a Completed session' });
    if (await Review.findOne({ booking: bookingId })) return res.status(400).json({ message: 'You already reviewed this session' });
    const review = await Review.create({ booking: bookingId, student: req.user._id, mentor: booking.mentor, mentorProfile: booking.mentorProfile, rating, comment: comment || '' });
    // Recompute mentor average rating from all reviews
    const all = await Review.find({ mentorProfile: booking.mentorProfile });
    const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
    await MentorProfile.updateOne({ _id: booking.mentorProfile }, { ratingAvg: Math.round(avg * 10) / 10, ratingCount: all.length });
    res.status(201).json(review);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
