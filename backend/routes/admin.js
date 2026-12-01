const express = require('express');
const User = require('../models/User');
const MentorProfile = require('../models/MentorProfile');
const Booking = require('../models/Booking');
const Message = require('../models/Message');
const Review = require('../models/Review');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(protect, requireRole('admin'));

router.get('/stats', async (req, res) => {
  const [totalUsers, totalStudents, totalMentors, totalProfiles, totalBookings, pendingBookings, totalMessages, totalReviews] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'student' }), User.countDocuments({ role: 'mentor' }),
    MentorProfile.countDocuments(), Booking.countDocuments(), Booking.countDocuments({ status: 'Pending' }),
    Message.countDocuments(), Review.countDocuments(),
  ]);
  res.json({ totalUsers, totalStudents, totalMentors, totalProfiles, totalBookings, pendingBookings, totalMessages, totalReviews });
});

router.get('/bookings', async (req, res) => {
  const bookings = await Booking.find().populate('student', 'name').populate('mentor', 'name').sort({ createdAt: -1 });
  res.json(bookings);
});

router.get('/users', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

router.put('/users/:id/deactivate', async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: 'User not found' });
  if (u.role === 'admin') return res.status(400).json({ message: 'Cannot deactivate an admin' });
  u.isActive = !u.isActive;
  await u.save();
  res.json(u);
});

router.delete('/bookings/:id', async (req, res) => {
  const b = await Booking.findByIdAndDelete(req.params.id);
  if (!b) return res.status(404).json({ message: 'Booking not found' });
  await Message.deleteMany({ booking: b._id });
  await Review.deleteMany({ booking: b._id });
  res.json({ ok: true });
});

module.exports = router;
