import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SkeletonTile, SkeletonRow } from '../components/Skeleton.jsx';
import CountUp from '../components/CountUp.jsx';
import { useToast } from '../components/Toast.jsx';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null); const [users, setUsers] = useState([]); const [bookings, setBookings] = useState([]);
  const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const load = async () => {
    try {
      setStats(await api('/api/admin/stats'));
      setUsers(await api('/api/admin/users'));
      setBookings(await api('/api/admin/bookings'));
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const toggleUser = async (u) => {
    setErr(''); setOk('');
    try { await api(`/api/admin/users/${u._id}/deactivate`, { method: 'PUT' }); setOk(`${u.name} ${u.isActive ? 'deactivated' : 'reactivated'}.`); toast(`${u.name} ${u.isActive ? 'deactivated' : 'reactivated'}.`); load(); }
    catch (e) { setErr(e.message); toast(e.message, 'error'); }
  };
  const deleteBooking = async (id) => {
    if (!window.confirm('Delete this booking permanently? Its messages and review will also be deleted.')) return;
    setErr(''); setOk('');
    try { await api(`/api/admin/bookings/${id}`, { method: 'DELETE' }); setOk('Booking deleted.'); toast('Booking deleted.'); load(); }
    catch (e) { setErr(e.message); toast(e.message, 'error'); }
  };

  const tiles = stats ? [
    ['Total users', stats.totalUsers, 'text-brand-600'], ['Students', stats.totalStudents, 'text-emerald-600'],
    ['Mentors', stats.totalMentors, 'text-indigo-600'], ['Mentor profiles', stats.totalProfiles, 'text-violet-600'],
    ['Total bookings', stats.totalBookings, 'text-slate-900'], ['Pending requests', stats.pendingBookings, 'text-amber-600'],
    ['Messages', stats.totalMessages, 'text-sky-600'], ['Reviews', stats.totalReviews, 'text-amber-500'],
  ] : [];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="section-title">Admin Dashboard</h1>
      <p className="text-slate-500 mt-1">Platform overview, user management and booking moderation.</p>
      {err && <p className="alert-error mt-4">{err}</p>}
      {ok && <p className="alert-success mt-4">{ok}</p>}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {loading ? (
          <><SkeletonTile /><SkeletonTile /><SkeletonTile /><SkeletonTile /><SkeletonTile /><SkeletonTile /><SkeletonTile /><SkeletonTile /></>
        ) : tiles.map(([label, value, cls]) => (
          <div key={label} className="stat-tile"><p className={`text-2xl font-extrabold ${cls}`}><CountUp value={value} /></p><p className="text-xs font-semibold text-slate-500">{label}</p></div>
        ))}
      </div>

      <h2 className="text-xl font-bold text-slate-900 mt-8 mb-3">Users ({users.length})</h2>
      {loading ? <div><SkeletonRow /><SkeletonRow /><SkeletonRow /></div> : (
      <div className="card overflow-hidden">
        {users.map((u) => (
          <div key={u._id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-slate-100 last:border-0">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900 truncate">{u.name} <span className="text-slate-400 font-normal text-sm">· {u.email}</span></p>
              <p className="text-xs text-slate-500">{u.role} {u.branch ? `· ${u.branch}` : ''} {u.graduationYear ? `· ${u.graduationYear}` : ''}</p>
            </div>
            <span className={u.isActive ? 'badge badge-green' : 'badge badge-red'}>{u.isActive ? 'Active' : 'Deactivated'}</span>
            {u.role !== 'admin' && <button onClick={() => toggleUser(u)} className="btn-ghost !px-3 !py-1.5 text-sm">{u.isActive ? 'Deactivate' : 'Reactivate'}</button>}
          </div>
        ))}
      </div>
      )}

      <h2 className="text-xl font-bold text-slate-900 mt-8 mb-3">All bookings ({bookings.length})</h2>
      <div className="card overflow-hidden">
        {bookings.length === 0 ? <p className="p-5 text-sm text-slate-500">No bookings yet.</p> : bookings.map((b) => (
          <div key={b._id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-slate-100 last:border-0">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900 truncate">{b.topic}</p>
              <p className="text-xs text-slate-500">{b.student?.name} → {b.mentor?.name} · {new Date(b.date).toLocaleDateString('en-IN')} · {b.timeSlot} · {b.status}</p>
            </div>
            <button onClick={() => deleteBooking(b._id)} className="btn-danger">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
