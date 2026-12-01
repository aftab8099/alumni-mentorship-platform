const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo, app;
const login = async (email, password) => {
  const r = await request(app).post('/api/auth/login').send({ email, password });
  expect(r.status).toBe(200);
  return r.body.token;
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });
const future = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.JWT_SECRET = 'test-secret';
  await mongoose.connect(mongo.getUri());
  app = require('../app');
  await require('../utils/seed')();
}, 120000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('Alumni Mentorship Platform API', () => {
  test('register + login works and rejects bad password', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Test Student', email: 'tstudent@test.com', password: 'Pass@123', role: 'student', branch: 'CSE' });
    expect(r.status).toBe(200);
    expect(r.body.user.role).toBe('student');
    expect(r.body.token).toBeTruthy();
    const bad = await request(app).post('/api/auth/login').send({ email: 'tstudent@test.com', password: 'wrong' });
    expect(bad.status).toBe(401);
  });

  test('seeded mentors exist and search/filter works (skill, minRating)', async () => {
    const all = await request(app).get('/api/mentors');
    expect(all.status).toBe(200);
    expect(all.body.total).toBe(7); // 6 mentors + demo mentor
    const py = await request(app).get('/api/mentors').query({ q: 'Python' });
    expect(py.body.mentors.length).toBeGreaterThanOrEqual(2);
    expect(py.body.mentors.every((m) => `${m.skills} ${m.expertise}`.toLowerCase().includes('python') || m.mentor.name.toLowerCase().includes('python'))).toBe(true);
    const top = await request(app).get('/api/mentors').query({ minRating: 4 });
    expect(top.body.mentors.length).toBeGreaterThanOrEqual(3);
    expect(top.body.mentors.every((m) => m.ratingAvg >= 4)).toBe(true);
  });

  test('student books a session, double-booking the same slot is blocked', async () => {
    const stu = await login('student@alumni.com', 'Student@123');
    const mentors = (await request(app).get('/api/mentors')).body.mentors;
    const vikram = mentors.find((m) => m.company === 'Flipkart');
    const first = await request(app).post('/api/bookings').set(auth(stu)).send({ mentorProfileId: vikram._id, date: future(5), timeSlot: '10:00 AM', topic: 'Backend design', message: 'Hi!' });
    expect(first.status).toBe(201);
    expect(first.body.status).toBe('Pending');
    const dup = await request(app).post('/api/bookings').set(auth(stu)).send({ mentorProfileId: vikram._id, date: future(5), timeSlot: '10:00 AM', topic: 'Again', message: 'Hi!' });
    expect(dup.status).toBe(400);
    const otherSlot = await request(app).post('/api/bookings').set(auth(stu)).send({ mentorProfileId: vikram._id, date: future(5), timeSlot: '11:00 AM', topic: 'Different slot', message: 'Hi!' });
    expect(otherSlot.status).toBe(201);
  });

  test('mentor confirms a request; student cannot change status (403)', async () => {
    const stu = await login('student@alumni.com', 'Student@123');
    const my = await request(app).get('/api/bookings/my').set(auth(stu));
    const pending = my.body.find((b) => b.status === 'Pending');
    expect(pending).toBeTruthy();
    const denied = await request(app).put(`/api/bookings/${pending._id}/status`).set(auth(stu)).send({ status: 'Confirmed' });
    expect(denied.status).toBe(403);
    const mentorToken = await login('mentor@alumni.com', 'Mentor@123');
    const ok = await request(app).put(`/api/bookings/${pending._id}/status`).set(auth(mentorToken)).send({ status: 'Confirmed' });
    expect(ok.status).toBe(200);
    expect(ok.body.status).toBe('Confirmed');
  });

  test('chat access control: third user gets 403, participants can send/read', async () => {
    const stu = await login('student@alumni.com', 'Student@123');
    const my = await request(app).get('/api/bookings/my').set(auth(stu));
    const booking = my.body.find((b) => b.status === 'Confirmed');
    const third = await login('tstudent@test.com', 'Pass@123');
    expect((await request(app).get(`/api/bookings/${booking._id}/messages`).set(auth(third))).status).toBe(403);
    expect((await request(app).post(`/api/bookings/${booking._id}/messages`).set(auth(third)).send({ text: 'sneaky' })).status).toBe(403);
    const sent = await request(app).post(`/api/bookings/${booking._id}/messages`).set(auth(stu)).send({ text: 'Hello from the test!' });
    expect(sent.status).toBe(201);
    const list = await request(app).get(`/api/bookings/${booking._id}/messages`).set(auth(stu));
    expect(list.body.some((m) => m.text === 'Hello from the test!')).toBe(true);
  });

  test('review only after completion; second review blocked; rating updates', async () => {
    const stu = await login('student@alumni.com', 'Student@123');
    const my = await request(app).get('/api/bookings/my').set(auth(stu));
    const pending = my.body.find((b) => b.status === 'Pending' && b.mentorProfile?.company === 'Flipkart');
    // Cannot review a Pending booking
    const early = await request(app).post('/api/reviews').set(auth(stu)).send({ bookingId: pending._id, rating: 5, comment: 'too early' });
    expect(early.status).toBe(400);
    // Mentor confirms then completes it
    const mentorToken = await login('vikram.singh@alumni.com', 'Mentor@123');
    await request(app).put(`/api/bookings/${pending._id}/status`).set(auth(mentorToken)).send({ status: 'Confirmed' });
    const done = await request(app).put(`/api/bookings/${pending._id}/status`).set(auth(mentorToken)).send({ status: 'Completed' });
    expect(done.status).toBe(200);
    const rev = await request(app).post('/api/reviews').set(auth(stu)).send({ bookingId: pending._id, rating: 4, comment: 'Very useful session!' });
    expect(rev.status).toBe(201);
    const dup = await request(app).post('/api/reviews').set(auth(stu)).send({ bookingId: pending._id, rating: 5, comment: 'again' });
    expect(dup.status).toBe(400);
    const mentors = (await request(app).get('/api/mentors')).body.mentors;
    const vikram = mentors.find((m) => m.company === 'Flipkart');
    expect(vikram.ratingAvg).toBe(4);
    expect(vikram.ratingCount).toBe(1);
  });

  test('admin stats work, student gets 403', async () => {
    const adm = await login('admin@alumni.com', 'Admin@123');
    const r = await request(app).get('/api/admin/stats').set(auth(adm));
    expect(r.status).toBe(200);
    expect(r.body.totalUsers).toBeGreaterThanOrEqual(10);
    expect(r.body.totalProfiles).toBe(7);
    expect(r.body.totalBookings).toBeGreaterThanOrEqual(5);
    const stu = await login('student@alumni.com', 'Student@123');
    expect((await request(app).get('/api/admin/stats').set(auth(stu))).status).toBe(403);
  });
});
