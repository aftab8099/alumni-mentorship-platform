# Alumni Mentorship Platform 🎓

A full-stack **MERN** web app where college students find alumni mentors, book 1:1 sessions, chat with them, and leave reviews — built for college placement demos and interviews.

> **Stack:** MongoDB + Express + React + Node.js (MERN). JWT auth. No Python, no SQL.

## Features

| Area | What works |
|---|---|
| **Auth** | Register / login with 3 roles — Student, Mentor (alumni), Admin. bcrypt password hashing, JWT valid for 7 days, role middleware on every protected route. |
| **Mentor profiles** | Alumni mentors with company, current role, graduation year, branch, skills, expertise, experience, bio, availability, rating. Mentors create/edit their own profile. |
| **Browse & search** | Search by name / company / skill, filter by branch, company, expertise, min rating. Pagination. |
| **Session booking** | Student books a date + time slot + topic. Status flow: Pending → Confirmed / Cancelled → Completed. Double-booking the same mentor slot is blocked (API check + unique index). |
| **Chat** | In-app messages linked to a booking. **Only the two participants can read/send** — enforced in the API (even admins get 403). Messages auto-refresh every 5 seconds. |
| **Reviews & ratings** | After a Completed session, the student leaves a 1–5★ review + comment. One review per booking. The mentor's average rating updates and shows in browse + profile. |
| **Dashboards** | Student (upcoming sessions, top mentors, notifications), Mentor (requests to confirm/decline/complete, sessions done, average rating), Admin (stats, users, deactivate user, delete booking). |
| **Notifications** | In-app notifications on booking requests, status changes and new messages (click to mark read). |
| **Interactive UI** | Live search (mentors filter as you type, ~300 ms debounce), shimmer loading skeletons, toast notifications on every action (auto-dismiss ~3 s), hover-lift cards + press-scale buttons, fade-in page transitions, star-rating hover preview, chat with optimistic send + auto-scroll, animated count-up dashboard numbers. No extra dependencies — CSS/Tailwind + tiny React helpers only. |

## Demo accounts (seeded automatically on first backend start)

| Role | Email | Password |
|---|---|---|
| Student | student@alumni.com | Student@123 |
| Mentor | mentor@alumni.com | Mentor@123 |
| Admin | admin@alumni.com | Admin@123 |

**Seeded demo data** (clearly demo, not real people): 6 alumni mentors — Priya Sharma (Google, SDE II), Rahul Verma (Amazon, Data Engineer), Ananya Gupta (Microsoft, Product Manager), Vikram Singh (Flipkart, SDE III), Neha Patel (TCS, Data Analyst), Arjun Mehta (Infosys, ML Engineer) — plus sample bookings, messages and reviews so the demo looks alive.

## 30-second demo order (placement interviews)

1. Open the site → hero search "Python" → mentor cards with ratings.
2. Login as **Student** → open Rahul Verma (Amazon, Data Engineer) → book a session for tomorrow.
3. Login as **Mentor** (mentor@alumni.com) → Mentor Dashboard → Confirm the request → open Chat → send a message.
4. Mark the session Completed → login back as Student → My Bookings → leave a 5★ review → rating updates on the mentor's profile.
5. Login as **Admin** → stats, users, deactivate / delete actions.

## Run locally

```bash
# 1. MongoDB (local mongod on 27017, or set MONGODB_URI in backend/.env)
# 2. Backend
cd backend && cp .env.example .env   # edit MONGODB_URI / JWT_SECRET if needed
npm install && npm start             # http://localhost:5000  (health: /api/health)
# 3. Frontend (new terminal)
cd frontend && npm install && npm run dev   # http://localhost:5173 (proxies /api to :5000)
```

## Tests

```bash
cd backend && npm test   # Jest + Supertest + MongoDB Memory Server — 7 tests, all passing
cd frontend && npm run build   # Vite production build — passes
```

Verified live flow on the VM (mongod + backend + Vite dev server): login (all 3 roles), mentor search/filter, booking + double-booking blocked (400), student confirm blocked (403), mentor confirm → chat send/read → complete → review → rating updated, admin stats/users/bookings, admin chat access blocked (403). 20/20 checks passed.

## Project structure

```
alumni-mentorship-platform/
├── backend/            # Express + Mongoose API
│   ├── config/db.js    # MongoDB connection
│   ├── middleware/auth.js  # JWT protect + requireRole
│   ├── models/         # User, MentorProfile, Booking, Message, Review, Notification
│   ├── routes/         # auth, mentors, bookings, reviews, admin
│   ├── utils/seed.js   # demo users + 6 mentors + sample bookings/messages/reviews
│   └── tests/platform.test.js
├── frontend/           # React 18 + Vite + Tailwind
│   └── src/            # api.js, auth.jsx, components/Navbar, pages/ (Mentors, MentorDetail,
│                       #   Login, Register, MyBookings, Chat, MentorDashboard,
│                       #   MentorProfileForm, StudentDashboard, AdminDashboard)
├── docs/               # DEPLOY.md (Atlas → Render → Vercel), INTERVIEW_QA.md
└── render.yaml         # Render Blueprint (service: alumni-mentorship-api)
```

## Honest limits (say these in interviews if asked)

- **Chat is in-app messaging, not real-time WebSocket** — messages refresh by polling every 5 seconds. For true real-time you'd add Socket.io (not built here).
- **No real email / SMTP** — notifications are in-app only (+ console log). No email is ever sent.
- **No file uploads in v1** — mentor profiles are text-only (no photo upload).
- **Seeded mentors are demo data** — realistic Indian names/companies for demo purposes, not real people.
- **Render free tier sleeps** after ~15 min idle — first load after sleep takes 30–60s (see docs/DEPLOY.md).
- Change `JWT_SECRET` in production — never use the `.env.example` value.

## Deploy

See [docs/DEPLOY.md](docs/DEPLOY.md) — MongoDB Atlas (free M0) → Render backend (free) → Vercel frontend (free), about 15 minutes.
