const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'MentorProfile', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true, trim: true }, // e.g. "10:00 AM"
  topic: { type: String, required: true, trim: true },
  message: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], default: 'Pending' },
}, { timestamps: true });

// One booking per student + mentor + date + slot (extra safety; the route
// also blocks any double-booking of the same mentor slot).
bookingSchema.index({ student: 1, mentor: 1, date: 1, timeSlot: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
