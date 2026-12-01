const bcrypt = require('bcryptjs');
const User = require('../models/User');
const MentorProfile = require('../models/MentorProfile');
const Booking = require('../models/Booking');
const Message = require('../models/Message');
const Review = require('../models/Review');

const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(0, 0, 0, 0); return d; };

const MENTORS = [
  { name: 'Priya Sharma', email: 'priya.sharma@alumni.com', company: 'Google', currentRole: 'Software Engineer II', graduationYear: 2021, branch: 'CSE', skills: 'DSA, System Design, Java', expertise: 'SDE Interviews, System Design', experienceYears: 5, bio: 'Google SDE helping juniors crack product-company interviews — DSA, system design and mock interviews.', availability: 'Weekends, 10 AM – 1 PM' },
  { name: 'Rahul Verma', email: 'rahul.verma@alumni.com', company: 'Amazon', currentRole: 'Data Engineer', graduationYear: 2020, branch: 'CSE', skills: 'Python, SQL, Spark, Airflow', expertise: 'Data Engineering, ETL', experienceYears: 6, bio: 'Data Engineer at Amazon. I mentor on ETL pipelines, SQL, Spark and breaking into data engineering as a fresher.', availability: 'Weekdays, 7 – 9 PM' },
  { name: 'Ananya Gupta', email: 'ananya.gupta@alumni.com', company: 'Microsoft', currentRole: 'Product Manager', graduationYear: 2019, branch: 'ECE', skills: 'Product Strategy, SQL, Analytics', expertise: 'Product Management, Case Interviews', experienceYears: 7, bio: 'PM at Microsoft. I help students understand product thinking, case interviews and PM resumes.', availability: 'Sundays, 11 AM – 2 PM' },
  { name: 'Vikram Singh', email: 'vikram.singh@alumni.com', company: 'Flipkart', currentRole: 'SDE III', graduationYear: 2018, branch: 'CSE', skills: 'React, Node.js, Microservices', expertise: 'Full-Stack Development, Backend', experienceYears: 8, bio: 'Full-stack engineer at Flipkart. Mentoring on React, Node.js, backend design and scaling real products.', availability: 'Saturdays, 4 – 7 PM' },
  { name: 'Neha Patel', email: 'neha.patel@alumni.com', company: 'TCS', currentRole: 'Data Analyst', graduationYear: 2022, branch: 'IT', skills: 'SQL, Power BI, Python', expertise: 'Data Analytics, SQL Interviews', experienceYears: 4, bio: 'Data Analyst at TCS. I guide freshers on SQL, dashboards and analytics portfolios.', availability: 'Weekdays, 6 – 8 PM' },
  { name: 'Arjun Mehta', email: 'arjun.mehta@alumni.com', company: 'Infosys', currentRole: 'ML Engineer', graduationYear: 2021, branch: 'CSE', skills: 'Python, ML, Deep Learning', expertise: 'Machine Learning, AI Interviews', experienceYears: 5, bio: 'ML Engineer at Infosys. Mentoring on ML fundamentals, projects and AI interview prep.', availability: 'Weekends, 5 – 8 PM' },
];

async function seed() {
  if (await User.countDocuments()) return;
  const hash = (p) => bcrypt.hash(p, 10);

  const student = await User.create({ name: 'Demo Student', email: 'student@alumni.com', password: await hash('Student@123'), role: 'student', branch: 'CSE', graduationYear: 2027 });
  const demoMentor = await User.create({ name: 'Demo Mentor', email: 'mentor@alumni.com', password: await hash('Mentor@123'), role: 'mentor', branch: 'CSE', graduationYear: 2020 });
  await User.create({ name: 'Demo Admin', email: 'admin@alumni.com', password: await hash('Admin@123'), role: 'admin' });

  await MentorProfile.create({ mentor: demoMentor._id, company: 'Google', currentRole: 'Software Engineer', graduationYear: 2020, branch: 'CSE', skills: 'DSA, Java, System Design', expertise: 'SDE Interviews', experienceYears: 6, bio: 'Demo mentor profile — edit it from the mentor dashboard.', availability: 'Weekends, 10 AM – 1 PM' });

  const profiles = [];
  for (const m of MENTORS) {
    const user = await User.create({ name: m.name, email: m.email, password: await hash('Mentor@123'), role: 'mentor', branch: m.branch, graduationYear: m.graduationYear });
    const profile = await MentorProfile.create({ mentor: user._id, company: m.company, currentRole: m.currentRole, graduationYear: m.graduationYear, branch: m.branch, skills: m.skills, expertise: m.expertise, experienceYears: m.experienceYears, bio: m.bio, availability: m.availability });
    profiles.push({ user, profile });
  }
  const [priya, rahul, ananya] = profiles;

  // Sample bookings: one Confirmed (upcoming), two Completed with reviews, one Pending for the demo mentor
  const confirmed = await Booking.create({ student: student._id, mentor: priya.user._id, mentorProfile: priya.profile._id, date: day(2), timeSlot: '10:00 AM', topic: 'SDE interview preparation', message: 'I want to prepare for product-company SDE interviews. Please guide me on DSA + system design.', status: 'Confirmed' });
  await Message.create({ booking: confirmed._id, sender: student._id, text: 'Hi Priya ma’am! Excited for the session. Should I bring my resume?' });
  await Message.create({ booking: confirmed._id, sender: priya.user._id, text: 'Hi! Yes, please bring your resume and one DSA problem you found hard. See you on the call.' });

  const done1 = await Booking.create({ student: student._id, mentor: rahul.user._id, mentorProfile: rahul.profile._id, date: day(-3), timeSlot: '11:00 AM', topic: 'Data Engineering career roadmap', message: 'How do I start in data engineering as a fresher?', status: 'Completed' });
  await Review.create({ booking: done1._id, student: student._id, mentor: rahul.user._id, mentorProfile: rahul.profile._id, rating: 5, comment: 'Excellent session — clear roadmap for Python, SQL and Spark. Highly recommended!' });
  await MentorProfile.updateOne({ _id: rahul.profile._id }, { ratingAvg: 5, ratingCount: 1, sessionsCompleted: 1 });

  const done2 = await Booking.create({ student: student._id, mentor: ananya.user._id, mentorProfile: ananya.profile._id, date: day(-5), timeSlot: '11:00 AM', topic: 'Product management basics', message: 'Want to understand what PMs actually do day to day.', status: 'Completed' });
  await Review.create({ booking: done2._id, student: student._id, mentor: ananya.user._id, mentorProfile: ananya.profile._id, rating: 4, comment: 'Very helpful intro to product thinking and case interviews.' });
  await MentorProfile.updateOne({ _id: ananya.profile._id }, { ratingAvg: 4, ratingCount: 1, sessionsCompleted: 1 });

  const done3 = await Booking.create({ student: student._id, mentor: priya.user._id, mentorProfile: priya.profile._id, date: day(-7), timeSlot: '10:00 AM', topic: 'DSA mock interview', message: 'Mock interview for SDE roles.', status: 'Completed' });
  await Review.create({ booking: done3._id, student: student._id, mentor: priya.user._id, mentorProfile: priya.profile._id, rating: 5, comment: 'Great mock interview with honest feedback on my approach.' });
  await MentorProfile.updateOne({ _id: priya.profile._id }, { ratingAvg: 5, ratingCount: 1, sessionsCompleted: 1 });

  await Booking.create({ student: student._id, mentor: demoMentor._id, mentorProfile: (await MentorProfile.findOne({ mentor: demoMentor._id }))._id, date: day(3), timeSlot: '6:00 PM', topic: 'Resume review', message: 'Please review my resume for SDE roles.', status: 'Pending' });

  console.log('[SEED] Created demo users + 6 mentors + sample bookings/messages/reviews');
}

module.exports = seed;
