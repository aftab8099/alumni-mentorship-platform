const express = require('express');
const cors = require('cors');

const app = express();
// CORS: if FRONTEND_URL is set (e.g. the Vercel URL in production),
// only allow that origin. Otherwise (local dev) allow all origins.
const FRONTEND_URL = (process.env.FRONTEND_URL || '').replace(/\/$/, '');
app.use(cors(FRONTEND_URL ? { origin: FRONTEND_URL } : undefined));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/mentors', require('./routes/mentors'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', require('./routes/admin'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'alumni-mentorship-platform' }));
app.get('/', (req, res) => res.json({ message: 'Alumni Mentorship Platform API (MERN) — React frontend calls /api/*' }));

module.exports = app;
