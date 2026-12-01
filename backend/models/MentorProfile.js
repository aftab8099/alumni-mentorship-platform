const mongoose = require('mongoose');

const mentorProfileSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  company: { type: String, required: true, trim: true },
  currentRole: { type: String, required: true, trim: true },
  graduationYear: { type: Number, required: true },
  branch: { type: String, required: true, trim: true },
  skills: { type: String, default: '' }, // comma-separated, e.g. "Python, SQL, Spark"
  expertise: { type: String, default: '' }, // comma-separated, e.g. "Data Engineering, ETL"
  experienceYears: { type: Number, default: 0 },
  bio: { type: String, default: '' },
  availability: { type: String, default: 'Weekends, 10 AM – 1 PM' },
  sessionsCompleted: { type: Number, default: 0 },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('MentorProfile', mentorProfileSchema);
