import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate, initials, avatarClass, stars } from '../api.js';
import { SkeletonRow, SkeletonTile } from '../components/Skeleton.jsx';
import CountUp from '../components/CountUp.jsx';
import { useToast } from '../components/Toast.jsx';

const statusBadge = (s) =>
  s === 'Confirmed' ? 'badge badge-green' : s === 'Completed' ? 'badge badge-indigo' : s === 'Cancelled' ? 'badge badge-red' : 'badge badge-amber';

export default function MentorDashboard() {
  const [bookings, setBookings] = useState([]); const [profile, setProfile] = useState(null);
  const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const load = async () => {
    try {
      setBookings(await api('/api/bookings/my'));
      setProfile(await api('/api/mentors/me/profile'));
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const change = async (id, status) => {
    setErr(''); setOk('');
    try { await api(`/api/bookings/${id}/status`, { method: 'PUT', body: { status } }); setOk(`Session marked ${status}.`); toast(`Session marked ${status}.`); load(); }
    catch (e) { setErr(e.message); toast(e.message, 'error'); }
  };

  const pending = bookings.filter((b) => b.status === 'Pending');
  const upcoming = bookings.filter((b) => b.status === 'Confirmed');
  const done = bookings.filter((b) => b.status === 'Completed');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="section-title">Mentor Dashboard</h1>
          <p className="text-slate-500 mt-1">Requests from students, your upcoming sessions and your rating.</p>
        </div>
        <Link to="/mentor/profile" className="btn-primary">✏️ Edit my profile</Link>
      </div>

      {!profile && (
        <p className="alert-info mt-6">You have no mentor profile yet — students can’t find you until you create one. <Link to="/mentor/profile" className="font-semibold underline">Create profile →</Link></p>
      )}
      {profile && (
        <div className="card p-5 mt-6 flex flex-wrap gap-4 items-center">
          <span className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center font-extrabold`}>{initials(profile.mentor?.name)}</span>
          <div>
            <p className="font-bold text-slate-900">{profile.currentRole} · {profile.company}</p>
            <p className="text-sm text-slate-500">{profile.branch} ’{String(profile.graduationYear).slice(2)} · {profile.experienceYears} yrs · {profile.availability}</p>
          </div>
          <span className="ml-auto text-amber-500 font-bold">{profile.ratingCount ? `${stars(profile.ratingAvg)} ${profile.ratingAvg} (${profile.ratingCount})` : '★ No reviews yet'}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {loading ? <><SkeletonTile /><SkeletonTile /><SkeletonTile /><SkeletonTile /></> : (<>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-amber-600"><CountUp value={pending.length} /></p><p className="text-xs font-semibold text-slate-500">Pending requests</p></div>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-emerald-600"><CountUp value={upcoming.length} /></p><p className="text-xs font-semibold text-slate-500">Upcoming sessions</p></div>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-brand-600"><CountUp value={profile?.sessionsCompleted || done.length} /></p><p className="text-xs font-semibold text-slate-500">Sessions completed</p></div>
          <div className="stat-tile"><p className="text-2xl font-extrabold text-amber-500">{profile?.ratingAvg ? `${profile.ratingAvg} ★` : '—'}</p><p className="text-xs font-semibold text-slate-500">Average rating</p></div>
        </>)}
      </div>

      {err && <p className="alert-error mt-4">{err}</p>}
      {ok && <p className="alert-success mt-4">{ok}</p>}

      <h2 className="text-xl font-bold text-slate-900 mt-8 mb-3">Session requests</h2>
      {loading ? (
        <div><SkeletonRow /><SkeletonRow /></div>
      ) : bookings.length === 0 ? (
        <div className="card p-10 text-center"><p className="text-4xl mb-2">📬</p><p className="font-bold text-slate-900">No requests yet</p><p className="text-slate-500 text-sm mt-1">Once students book you, their requests will appear here.</p></div>
      ) : bookings.map((b) => (
        <div key={b._id} className="card p-5 mb-3">
          <div className="flex flex-wrap gap-4 items-start">
            <span className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${avatarClass(b.student?.name)} text-white grid place-items-center font-extrabold shrink-0`}>{initials(b.student?.name)}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-slate-900">{b.topic}</h3>
                <span className={statusBadge(b.status)}>{b.status}</span>
              </div>
              <p className="text-sm text-slate-600 mt-0.5">from <span className="font-semibold">{b.student?.name}</span> · {b.student?.email}</p>
              <p className="text-sm text-slate-500 mt-0.5">📅 {fmtDate(b.date)} · {b.timeSlot}</p>
              {b.message && <p className="text-sm text-slate-500 mt-1 italic">“{b.message}”</p>}
            </div>
            <div className="flex gap-2 flex-wrap">
              {(b.status === 'Confirmed' || b.status === 'Completed') && <Link to={`/chat/${b._id}`} className="btn-primary !px-3.5 !py-2 text-sm">💬 Chat</Link>}
              {b.status === 'Pending' && (<>
                <button onClick={() => change(b._id, 'Confirmed')} className="btn-success">✓ Confirm</button>
                <button onClick={() => change(b._id, 'Cancelled')} className="btn-danger">✕ Decline</button>
              </>)}
              {b.status === 'Confirmed' && <button onClick={() => change(b._id, 'Completed')} className="btn-primary !px-3.5 !py-2 text-sm">✓ Mark completed</button>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
