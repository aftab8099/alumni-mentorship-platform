const express = require('express');
const Booking = require('../models/Booking');
const MentorProfile = require('../models/MentorProfile');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();
const ACTIVE = ['Pending', 'Confirmed', 'Completed'];

// Participant check shared by booking detail + messages
async function loadBookingFor(req, res, next) {
  const b = await Booking.findById(req.params.id).populate('student', 'name email').populate('mentor', 'name email').populate('mentorProfile');
  if (!b) return res.status(404).json({ message: 'Booking not found' });
  // Strict: only the two participants — even admins cannot read a private chat.
  const isParticipant = b.student._id.equals(req.user._id) || b.mentor._id.equals(req.user._id);
  if (!isParticipant) return res.status(403).json({ message: 'Not a participant of this booking' });
  req.booking = b;
  next();
}

// POST /api/bookings — student books a session
router.post('/', protect, requireRole('student'), async (req, res) => {
  try {
    const { mentorProfileId, date, timeSlot, topic, message } = req.body;
    if (!mentorProfileId || !date || !timeSlot || !topic) return res.status(400).json({ message: 'Mentor, date, time slot and topic are required' });
    const profile = await MentorProfile.findById(mentorProfileId).populate('mentor', 'name isActive');
    if (!profile || !profile.mentor || !profile.mentor.isActive) return res.status(404).json({ message: 'Mentor not found' });
    const day = new Date(date);
    if (isNaN(day)) return res.status(400).json({ message: 'Invalid date' });
    day.setHours(0, 0, 0, 0);
    // Double-booking guard: same mentor + same date + same slot already taken
    const clash = await Booking.findOne({ mentor: profile.mentor._id, date: day, timeSlot, status: { $in: ACTIVE } });
    if (clash) return res.status(400).json({ message: 'This slot is already booked for this mentor. Pick another date or time.' });
    const booking = await Booking.create({ student: req.user._id, mentor: profile.mentor._id, mentorProfile: profile._id, date: day, timeSlot, topic, message: message || '' });
    await Notification.create({ user: profile.mentor._id, title: 'New session request', message: `${req.user.name} booked a session on "${topic}" (${date}, ${timeSlot}).` });
    res.status(201).json(booking);
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'You already have a booking with this mentor at this slot.' });
    res.status(500).json({ message: e.message });
  }
});

// GET /api/bookings/my — student's bookings, or mentor's incoming requests
router.get('/my', protect, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = req.user.role === 'mentor' ? { mentor: req.user._id } : { student: req.user._id };
    if (status) filter.status = status;
    const bookings = await Booking.find(filter).populate('student', 'name email').populate('mentor', 'name email').populate('mentorProfile', 'company currentRole').sort({ date: 1, createdAt: -1 });
    res.json(bookings);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// GET /api/bookings/:id — participants (or admin) only
router.get('/:id', protect, loadBookingFor, (req, res) => res.json(req.booking));

// PUT /api/bookings/:id/status — mentor confirms/cancels/completes, student can cancel
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Confirmed', 'Cancelled', 'Completed'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const b = await Booking.findById(req.params.id).populate('student', 'name').populate('mentor', 'name');
    if (!b) return res.status(404).json({ message: 'Booking not found' });
    const isMentor = b.mentor._id.equals(req.user._id);
    const isStudent = b.student._id.equals(req.user._id);
    if (!isMentor && !isStudent) return res.status(403).json({ message: 'Not a participant of this booking' });
    if (isStudent && status !== 'Cancelled') return res.status(403).json({ message: 'Students can only cancel a booking' });
    if (isMentor && status === 'Completed' && b.status !== 'Confirmed') return res.status(400).json({ message: 'Only a Confirmed session can be marked Completed' });
    if (isMentor && status === 'Confirmed' && b.status !== 'Pending') return res.status(400).json({ message: 'Only a Pending request can be Confirmed' });
    if (b.status === 'Completed') return res.status(400).json({ message: 'Session is already Completed' });
    b.status = status;
    await b.save();
    if (status === 'Completed') await MentorProfile.updateOne({ _id: b.mentorProfile }, { $inc: { sessionsCompleted: 1 } });
    const other = isMentor ? b.student : b.mentor;
    await Notification.create({ user: other._id, title: `Session ${status}`, message: `Your session "${b.topic}" is now ${status}.` });
    res.json(b);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// GET /api/bookings/:id/messages — participants only
router.get('/:id/messages', protect, loadBookingFor, async (req, res) => {
  const msgs = await Message.find({ booking: req.booking._id }).populate('sender', 'name role').sort({ createdAt: 1 });
  res.json(msgs);
});

// POST /api/bookings/:id/messages — participants only
router.post('/:id/messages', protect, loadBookingFor, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Message text is required' });
    if (req.booking.status === 'Cancelled') return res.status(400).json({ message: 'Cannot message on a cancelled booking' });
    const msg = await Message.create({ booking: req.booking._id, sender: req.user._id, text: text.trim() });
    const other = req.booking.student._id.equals(req.user._id) ? req.booking.mentor : req.booking.student;
    await Notification.create({ user: other._id, title: 'New message', message: `${req.user.name}: ${text.trim().slice(0, 80)}` });
    res.status(201).json(await msg.populate('sender', 'name role'));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
