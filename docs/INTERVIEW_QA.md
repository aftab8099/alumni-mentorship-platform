# Alumni Mentorship Platform — Interview / Viva Q&A

Short answers you can actually say in a placement interview. All grounded in this project's real code.

## 1. What does this project do?
A full-stack MERN app where students find alumni mentors, book 1:1 sessions, chat with them, and leave reviews. Three roles — Student, Mentor, Admin — each with its own dashboard. Mentors are alumni from companies like Google, Amazon and Microsoft (demo data).

## 2. What is the tech stack, and why MERN?
MongoDB + Express + React + Node.js. One language (JavaScript) end to end, JSON everywhere so frontend/backend talk easily, and MongoDB's flexible documents fit mentor profiles (skills/expertise as comma-separated strings) without migrations. JWT for stateless auth.

## 3. How does login / auth work?
Register hashes the password with bcrypt (10 rounds) and returns a JWT (7-day expiry, signed with `JWT_SECRET`). The frontend stores the token in localStorage and sends it as `Authorization: Bearer <token>`. Backend `protect` middleware verifies the token, loads the user, and rejects deactivated accounts. `requireRole('mentor')` etc. enforces roles — e.g. only students can book, only mentors can confirm.

## 4. How do you stop two students booking the same mentor slot?
Two layers. (1) The booking route checks for an existing booking with the same mentor + date + time slot in an active status (Pending/Confirmed/Completed) and returns 400. (2) A unique Mongoose compound index on `{student, mentor, date, timeSlot}` stops the same student re-booking the same slot even under a race. The test proves it: second booking of the same slot returns 400, a different slot returns 201.

## 5. How does the chat stay private?
Messages belong to a booking. A shared `loadBookingFor` middleware loads the booking and checks `booking.student == you OR booking.mentor == you` — anyone else (including admins) gets 403. Verified in tests: a third student gets 403 on read and send, participants get 201/200.

## 6. How do reviews and ratings work?
Only after a session is Completed, and only the booking's student can review it — one review per booking (unique index on `booking`). On review creation the backend recomputes the mentor's average from all their reviews and stores `ratingAvg` + `ratingCount` on the profile, so browse lists can sort/filter by rating without aggregating every time. A review on a Pending booking returns 400.

## 7. What is the booking status flow?
Pending → Confirmed / Cancelled → Completed. The mentor confirms or declines a Pending request and marks a Confirmed session Completed; the student can only cancel. Invalid transitions are rejected (e.g. completing a Pending booking returns 400, student confirming returns 403). Each change creates an in-app notification for the other person.

## 8. How is the data seeded, and what is demo vs real?
`utils/seed.js` runs once on first backend start (only if the users collection is empty): 3 demo accounts, 6 alumni mentor profiles + a demo mentor profile, sample bookings (Confirmed/Completed/Pending), sample messages and reviews. All seeded data is clearly labelled demo in the README — never present the mentors as real people.

## 9. What are the honest limits of this project?
Chat is in-app messaging with 5-second polling, not a real-time WebSocket (Socket.io would be the upgrade). No real email — notifications are in-app only, no SMTP configured. No photo/file uploads in v1 — profiles are text-only. On the free Render tier the backend sleeps after ~15 min idle, so the first load is slow. Saying these unprompted shows you understand the difference between a demo and production.

## 10. How would you scale this to production?
Move chat to Socket.io rooms per booking; store uploads (profile photos) in S3/Cloudinary instead of local disk; add rate-limiting + refresh tokens; index mentor search fields (and move search to Atlas Search); add pagination + caching on the mentors list; run the backend behind a load balancer with the free tier replaced by a paid always-on instance.
