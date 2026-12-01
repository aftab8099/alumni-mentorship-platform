import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate, initials, avatarClass, stars } from '../api.js';
import { useAuth } from '../auth.jsx';
import { SkeletonRow, SkeletonTile } from '../components/Skeleton.jsx';
import CountUp from '../components/CountUp.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]); const [mentors, setMentors] = useState([]);
  const [notes, setNotes] = useState([]); const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        setBookings(await api('/api/bookings/my'));
        setMentors((await api('/api/mentors?limit=3')).mentors || []);
        setNotes(await api('/api/auth/notifications'));
      } catch (e) { setErr(e.message); }
      setLoading(false);
    })();
  }, []);

  const upcoming = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Pending');
  const done = bookings.filter((b) => b.status === 'Completed');
  const markRead = async (id) => {
    try { await api(`/api/auth/notifications/${id}/read`, { method: 'POST' }); setNotes(notes.map((n) => (n._id === id ? { ...n, isRead: true } : n))); } catch { /* ignore */ }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="section-title">Hi, {user?.name?.split(' ')[0]} 👋</h1>
      <p className="text-slate-500 mt-1">Your mentorship journey — upcoming sessions, top mentors and notifications.</p>
      {err && <p className="alert-error mt-4">{err}</p>}
      <div className="grid grid-cols-3 gap-3 mt-6 max-w-xl">
        {loading ? <><SkeletonTile /><SkeletonTile /><SkeletonTile /></> : (<>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-brand-600"><CountUp value={upcoming.length} /></p><p className="text-xs font-semibold text-slate-500">Upcoming</p></div>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-emerald-600"><CountUp value={done.length} /></p><p className="text-xs font-semibold text-slate-500">Completed</p></div>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-amber-600"><CountUp value={bookings.length} /></p><p className="text-xs font-semibold text-slate-500">Total bookings</p></div>
        </>)}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-slate-900">Upcoming sessions</h2>
            <Link to="/my-bookings" className="text-sm font-semibold text-brand-600 hover:underline">All bookings →</Link>
          </div>
          {loading ? (
            <div><SkeletonRow /><SkeletonRow /></div>
          ) : upcoming.length === 0 ? (
            <div className="card p-6 text-center"><p className="text-3xl mb-2">📅</p><p className="font-semibold text-slate-800">No upcoming sessions</p><p className="text-sm text-slate-500 mt-1">Book your first mentor session to get started.</p><Link to="/" className="btn-primary mt-4">Find mentors →</Link></div>
          ) : upcoming.slice(0, 4).map((b) => (
            <div key={b._id} className="card p-4 mb-3 flex gap-3 items-center">
              <span className={`w-11 h-11 rounded-xl bg-gradient-to-br ${avatarClass(b.mentor?.name)} text-white grid place-items-center font-extrabold shrink-0`}>{initials(b.mentor?.name)}</span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 truncate">{b.topic}</p>
                <p className="text-sm text-slate-500">with {b.mentor?.name} · {fmtDate(b.date)} · {b.timeSlot}</p>
              </div>
              <span className={b.status === 'Confirmed' ? 'badge badge-green' : 'badge badge-amber'}>{b.status}</span>
              {b.status === 'Confirmed' && <Link to={`/chat/${b._id}`} className="btn-primary !px-3 !py-1.5 text-xs">Chat</Link>}
            </div>
          ))}
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold text-slate-900">Top-rated mentors</h2>
            <Link to="/" className="text-sm font-semibold text-brand-600 hover:underline">Browse all →</Link>
          </div>
          {mentors.map((m) => (
            <Link key={m._id} to={`/mentors/${m._id}`} className="card card-hover p-4 mb-3 flex gap-3 items-center">
              <span className={`w-11 h-11 rounded-xl bg-gradient-to-br ${avatarClass(m.mentor?.name)} text-white grid place-items-center font-extrabold shrink-0`}>{initials(m.mentor?.name)}</span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 truncate">{m.mentor?.name}</p>
                <p className="text-sm text-slate-500 truncate">{m.currentRole} · {m.company}</p>
              </div>
              <span className="text-amber-500 font-semibold text-sm whitespace-nowrap">{m.ratingCount ? `${stars(m.ratingAvg)} ${m.ratingAvg}` : '★ New'}</span>
            </Link>
          ))}
          <h2 className="text-xl font-bold text-slate-900 mt-6 mb-3">Notifications</h2>
          {notes.length === 0 ? <p className="text-sm text-slate-400">No notifications yet.</p> : notes.slice(0, 5).map((n) => (
            <button key={n._id} onClick={() => markRead(n._id)} className={`block w-full text-left card p-3 mb-2 ${n.isRead ? 'opacity-60' : ''}`}>
              <p className="font-semibold text-sm text-slate-800">{n.title}</p>
              <p className="text-sm text-slate-500">{n.message}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
