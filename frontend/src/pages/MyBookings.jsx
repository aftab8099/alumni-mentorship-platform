import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate, initials, avatarClass } from '../api.js';
import { SkeletonRow } from '../components/Skeleton.jsx';
import CountUp from '../components/CountUp.jsx';
import { useToast } from '../components/Toast.jsx';

const statusBadge = (s) =>
  s === 'Confirmed' ? 'badge badge-green' : s === 'Completed' ? 'badge badge-indigo' : s === 'Cancelled' ? 'badge badge-red' : 'badge badge-amber';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]); const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [review, setReview] = useState({}); // bookingId -> { rating, comment, done }
  const [hoverStar, setHoverStar] = useState({}); // bookingId -> hovered star (preview)
  const { toast } = useToast();
  const load = async () => {
    setLoading(true);
    try { setBookings(await api(`/api/bookings/my${filter ? `?status=${filter}` : ''}`)); } catch (e) { setErr(e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, [filter]);

  const cancel = async (id) => {
    setErr(''); setOk('');
    try { await api(`/api/bookings/${id}/status`, { method: 'PUT', body: { status: 'Cancelled' } }); setOk('Booking cancelled.'); toast('Booking cancelled.'); load(); }
    catch (e) { setErr(e.message); toast(e.message, 'error'); }
  };
  const submitReview = async (b) => {
    const r = review[b._id] || {};
    if (!r.rating) return setErr('Pick a star rating first.');
    setErr(''); setOk('');
    try {
      await api('/api/reviews', { method: 'POST', body: { bookingId: b._id, rating: Number(r.rating), comment: r.comment || '' } });
      setReview({ ...review, [b._id]: { ...r, done: true } });
      setOk('Thanks! Your review is live on the mentor’s profile.');
      toast('Review submitted — thank you! ⭐');
    } catch (e) { setErr(e.message); toast(e.message, 'error'); }
  };

  const counts = { Pending: bookings.filter((b) => b.status === 'Pending').length, Confirmed: bookings.filter((b) => b.status === 'Confirmed').length, Completed: bookings.filter((b) => b.status === 'Completed').length };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="page-head">
        <h1 className="section-title">My Bookings</h1>
        <p className="text-slate-500 mt-1">Your mentorship sessions — request, confirm, chat and review, all in one place.</p>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6 max-w-xl">
        <div className="stat-tile"><p className="text-2xl font-extrabold text-amber-600"><CountUp value={counts.Pending} /></p><p className="text-xs font-semibold text-slate-500">Pending</p></div>
        <div className="stat-tile"><p className="text-2xl font-extrabold text-emerald-600"><CountUp value={counts.Confirmed} /></p><p className="text-xs font-semibold text-slate-500">Confirmed</p></div>
        <div className="stat-tile"><p className="text-2xl font-extrabold text-brand-600"><CountUp value={counts.Completed} /></p><p className="text-xs font-semibold text-slate-500">Completed</p></div>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {['', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
          <button key={s || 'all'} onClick={() => setFilter(s)} className={filter === s ? 'btn-primary !px-4 !py-2 text-sm' : 'btn-ghost !px-4 !py-2 text-sm'}>{s || 'All'}</button>
        ))}
        <Link to="/" className="btn-ghost !px-4 !py-2 text-sm ml-auto">+ Book a new session</Link>
      </div>
      {err && <p className="alert-error mb-4">{err}</p>}
      {ok && <p className="alert-success mb-4">{ok}</p>}
      {loading ? (
        <div>{[0, 1, 2].map((i) => <SkeletonRow key={i} />)}</div>
      ) : bookings.length === 0 ? (
        <div className="card p-10 text-center"><p className="text-4xl mb-2">📅</p><p className="font-bold text-slate-900">No bookings yet</p><p className="text-slate-500 text-sm mt-1">Browse mentors and book your first 1:1 session.</p><Link to="/" className="btn-primary mt-4">Find mentors →</Link></div>
      ) : bookings.map((b) => (
        <div key={b._id} className="card card-hover p-5 mb-3 animate-fade-in">
          <div className="flex flex-wrap gap-4 items-start">
            <span className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${avatarClass(b.mentor?.name)} text-white grid place-items-center font-extrabold shrink-0`}>{initials(b.mentor?.name)}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-slate-900">{b.topic}</h2>
                <span className={statusBadge(b.status)}>{b.status}</span>
              </div>
              <p className="text-sm text-slate-600 mt-0.5">with <Link to={`/mentors/${b.mentorProfile?._id || b.mentorProfile}`} className="font-semibold text-brand-600 hover:underline">{b.mentor?.name}</Link> · {b.mentorProfile?.currentRole} @ {b.mentorProfile?.company}</p>
              <p className="text-sm text-slate-500 mt-0.5">📅 {fmtDate(b.date)} · {b.timeSlot}</p>
              {b.message && <p className="text-sm text-slate-500 mt-1 italic">“{b.message}”</p>}
            </div>
            <div className="flex gap-2 flex-wrap">
              {(b.status === 'Confirmed' || b.status === 'Completed') && <Link to={`/chat/${b._id}`} className="btn-primary !px-3.5 !py-2 text-sm">💬 Chat</Link>}
              {(b.status === 'Pending' || b.status === 'Confirmed') && <button onClick={() => cancel(b._id)} className="btn-danger">Cancel</button>}
            </div>
          </div>
          {b.status === 'Completed' && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              {review[b._id]?.done ? (
                <p className="alert-success">✓ Review submitted — thank you!</p>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                  <span className="text-sm font-semibold text-slate-700 shrink-0">Rate this session:</span>
                  <div className="flex gap-1" onMouseLeave={() => setHoverStar({ ...hoverStar, [b._id]: 0 })}>
                    {[1, 2, 3, 4, 5].map((n) => {
                      const shown = hoverStar[b._id] || review[b._id]?.rating || 0;
                      return (
                        <button
                          key={n}
                          type="button"
                          aria-label={`${n} star${n > 1 ? 's' : ''}`}
                          onMouseEnter={() => setHoverStar({ ...hoverStar, [b._id]: n })}
                          onClick={() => setReview({ ...review, [b._id]: { ...(review[b._id] || {}), rating: n } })}
                          className={`text-2xl transition-transform hover:scale-125 ${shown >= n ? 'text-amber-400' : 'text-slate-300'} hover:text-amber-400`}
                        >★</button>
                      );
                    })}
                  </div>
                  <input className="input flex-1" placeholder="What did you learn? (optional)" value={review[b._id]?.comment || ''} onChange={(e) => setReview({ ...review, [b._id]: { ...(review[b._id] || {}), comment: e.target.value } })} />
                  <button onClick={() => submitReview(b)} className="btn-success">Submit review</button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
