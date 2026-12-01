const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

const router = express.Router();
const sign = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'change-me-to-a-long-random-secret-in-production', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, branch, graduationYear } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (!['student', 'mentor', 'admin'].includes(role || 'student')) return res.status(400).json({ message: 'Role must be student, mentor or admin' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: role || 'student', branch: branch || '', graduationYear: graduationYear || undefined });
    res.json({ token: sign(user), user: user.toJSON() });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
    if (!user.isActive) return res.status(403).json({ message: 'Account deactivated. Contact admin.' });
    res.json({ token: sign(user), user: user.toJSON() });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/me', protect, (req, res) => res.json(req.user.toJSON()));

router.get('/notifications', protect, async (req, res) => {
  const notes = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json(notes);
});

router.post('/notifications/:id/read', protect, async (req, res) => {
  const n = await Notification.findOne({ _id: req.params.id, user: req.user._id });
  if (!n) return res.status(404).json({ message: 'Notification not found' });
  n.isRead = true; await n.save();
  res.json({ ok: true });
});

module.exports = router;
