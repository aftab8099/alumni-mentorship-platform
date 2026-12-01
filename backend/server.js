require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const seed = require('./utils/seed');

const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await seed();
  // Bind 0.0.0.0 so Render (and Docker) can reach the server.
  // Render sets PORT itself — never hardcode it.
  app.listen(PORT, '0.0.0.0', () => console.log(`Alumni Mentorship API running on port ${PORT}`));
})().catch((e) => { console.error(e); process.exit(1); });
