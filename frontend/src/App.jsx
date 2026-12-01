import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Mentors from './pages/Mentors.jsx';
import MentorDetail from './pages/MentorDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import MyBookings from './pages/MyBookings.jsx';
import Chat from './pages/Chat.jsx';
import MentorDashboard from './pages/MentorDashboard.jsx';
import MentorProfileForm from './pages/MentorProfileForm.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { useAuth } from './auth.jsx';

function Guard({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="card p-8 text-center">
        <p className="text-4xl mb-3">🔒</p>
        <h1 className="text-xl font-bold text-slate-900">Access denied</h1>
        <p className="text-slate-500 mt-1 text-sm">This page is not available for the role: <span className="font-semibold text-slate-700">{user.role}</span></p>
      </div>
    </div>
  );
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div key={pathname} className="animate-fade-in">
      <Routes>
        <Route path="/" element={<Mentors />} />
        <Route path="/mentors/:id" element={<MentorDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/my-bookings" element={<Guard roles={['student']}><MyBookings /></Guard>} />
        <Route path="/chat/:bookingId" element={<Guard roles={['student', 'mentor']}><Chat /></Guard>} />
        <Route path="/mentor" element={<Guard roles={['mentor']}><MentorDashboard /></Guard>} />
        <Route path="/mentor/profile" element={<Guard roles={['mentor']}><MentorProfileForm /></Guard>} />
        <Route path="/student" element={<Guard roles={['student']}><StudentDashboard /></Guard>} />
        <Route path="/admin" element={<Guard roles={['admin']}><AdminDashboard /></Guard>} />
      </Routes>
      </div>
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row gap-2 items-center justify-between text-sm text-slate-500">
          <span><span className="font-bold text-slate-700">Alumni Mentorship Platform</span> — learn from alumni, book 1:1 sessions, grow faster.</span>
          <span>Students • Mentors • Admins</span>
        </div>
      </footer>
    </div>
  );
}
