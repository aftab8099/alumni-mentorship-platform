const express = require('express');
const MentorProfile = require('../models/MentorProfile');
const Review = require('../models/Review');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/mentors — public browse/search with filters + pagination
router.get('/', async (req, res) => {
  try {
    const { q, branch, company, expertise, minRating, page = 1, limit = 12 } = req.query;
    const match = {};
    if (branch) match.branch = new RegExp(branch, 'i');
    if (company) match.company = new RegExp(company, 'i');
    if (expertise) match.expertise = new RegExp(expertise, 'i');
    if (minRating) match.ratingAvg = { $gte: Number(minRating) };
    let profiles = await MentorProfile.find(match).populate('mentor', 'name email branch graduationYear isActive').sort({ ratingAvg: -1, createdAt: -1 });
    profiles = profiles.filter((p) => p.mentor && p.mentor.isActive);
    if (q) {
      const s = q.toLowerCase();
      profiles = profiles.filter((p) =>
        p.mentor.name.toLowerCase().includes(s) ||
        p.company.toLowerCase().includes(s) ||
        (p.skills || '').toLowerCase().includes(s) ||
        (p.expertise || '').toLowerCase().includes(s) ||
        (p.currentRole || '').toLowerCase().includes(s));
    }
    const total = profiles.length;
    const start = (Number(page) - 1) * Number(limit);
    res.json({ total, page: Number(page), mentors: profiles.slice(start, start + Number(limit)) });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// GET /api/mentors/me/profile — mentor's own profile
router.get('/me/profile', protect, requireRole('mentor'), async (req, res) => {
  const p = await MentorProfile.findOne({ mentor: req.user._id }).populate('mentor', 'name email branch graduationYear');
  res.json(p || null);
});

// POST /api/mentors/profile — mentor creates or updates their own profile
router.post('/profile', protect, requireRole('mentor'), async (req, res) => {
  try {
    const { company, currentRole, graduationYear, branch, skills, expertise, experienceYears, bio, availability } = req.body;
    if (!company || !currentRole || !graduationYear || !branch) {
      return res.status(400).json({ message: 'Company, current role, graduation year and branch are required' });
    }
    const data = { company, currentRole, graduationYear, branch, skills: skills || '', expertise: expertise || '', experienceYears: experienceYears || 0, bio: bio || '', availability: availability || 'Weekends, 10 AM – 1 PM' };
    const profile = await MentorProfile.findOneAndUpdate({ mentor: req.user._id }, data, { new: true, upsert: true, runValidators: true });
    res.status(201).json(profile);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// GET /api/mentors/:id — public profile detail (id = MentorProfile _id)
router.get('/:id', async (req, res) => {
  try {
    const p = await MentorProfile.findById(req.params.id).populate('mentor', 'name email branch graduationYear isActive');
    if (!p || !p.mentor || !p.mentor.isActive) return res.status(404).json({ message: 'Mentor not found' });
    res.json(p);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// GET /api/mentors/:id/reviews — public reviews for a mentor profile
router.get('/:id/reviews', async (req, res) => {
  try {
    const reviews = await Review.find({ mentorProfile: req.params.id }).populate('student', 'name').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
