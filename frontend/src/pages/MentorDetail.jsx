import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api, initials, avatarClass, stars, fmtDate } from '../api.js';
import { useAuth } from '../auth.jsx';
import { SkeletonCard } from '../components/Skeleton.jsx';
import { useToast } from '../components/Toast.jsx';

const SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'];

export default function MentorDetail() {
  const { id } = useParams(); const nav = useNavigate(); const { user } = useAuth();
  const { toast } = useToast();
  const [m, setM] = useState(null); const [reviews, setReviews] = useState([]);
  const [err, setErr] = useState(''); const [ok, setOk] = useState('');
  const [date, setDate] = useState(''); const [slot, setSlot] = useState('10:00 AM');
  const [topic, setTopic] = useState(''); const [message, setMessage] = useState('');
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setM(await api(`/api/mentors/${id}`));
        setReviews(await api(`/api/mentors/${id}/reviews`));
      } catch (e) { setErr(e.message); }
    })();
  }, [id]);

  const book = async (e) => {
    e.preventDefault(); setErr(''); setOk('');
    if (!user) return nav('/login');
    if (user.role !== 'student') return setErr('Only students can book a session. Login as a student to book.');
    try {
      const b = await api('/api/bookings', { method: 'POST', body: { mentorProfileId: id, date, timeSlot: slot, topic, message } });
      setBooking(b); setOk('Session requested! The mentor will confirm it — track it under My Bookings.');
      toast('Session requested! The mentor will confirm it.');
    } catch (e2) { setErr(e2.message); toast(e2.message, 'error'); }
  };

  if (err && !m) return <div className="max-w-3xl mx-auto px-4 py-16"><p className="alert-error">{err}</p><Link to="/" className="btn-ghost mt-4">← Back to mentors</Link></div>;
  if (!m) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="skeleton h-4 w-24 mb-4" />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6"><SkeletonCard /><SkeletonCard /></div>
        <SkeletonCard />
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/" className="text-sm font-semibold text-brand-600 hover:underline">← All mentors</Link>
      <div className="grid lg:grid-cols-3 gap-6 mt-4">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap gap-5 items-start">
              <span className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${avatarClass(m.mentor?.name)} text-white grid place-items-center text-2xl font-extrabold`}>{initials(m.mentor?.name)}</span>
              <div className="min-w-0 flex-1">
                <h1 className="section-title">{m.mentor?.name}</h1>
                <p className="text-slate-600 font-medium">{m.currentRole} · {m.company}</p>
                <p className="text-sm text-slate-500 mt-1">{m.branch} · Class of {m.graduationYear} · {m.experienceYears} yrs experience</p>
                <p className="text-amber-500 font-semibold mt-1">{m.ratingCount ? `${stars(m.ratingAvg)} ${m.ratingAvg} · ${m.ratingCount} review${m.ratingCount > 1 ? 's' : ''}` : '★ New mentor — no reviews yet'}</p>
              </div>
              <div className="flex gap-2">
                <span className="badge badge-indigo">{m.sessionsCompleted} sessions done</span>
              </div>
            </div>
            <p className="text-slate-700 mt-5 leading-relaxed">{m.bio}</p>
            <div className="mt-5">
              <p className="label">Skills</p>
              <div className="flex flex-wrap gap-1.5">{(m.skills || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </div>
            <div className="mt-4">
              <p className="label">Expertise</p>
              <div className="flex flex-wrap gap-1.5">{(m.expertise || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => <span key={s} className="badge badge-indigo">{s}</span>)}</div>
            </div>
            <p className="text-sm text-slate-500 mt-5">🕐 Usually available: <span className="font-semibold text-slate-700">{m.availability}</span></p>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? <p className="text-slate-500 text-sm">No reviews yet — be the first to book a session and review it.</p> : reviews.map((r) => (
              <div key={r._id} className="border-b border-slate-100 last:border-0 py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 grid place-items-center text-xs font-bold">{initials(r.student?.name)}</span>
                  <span className="font-semibold text-sm text-slate-800">{r.student?.name}</span>
                  <span className="text-amber-500 text-sm">{stars(r.rating)}</span>
                  <span className="text-xs text-slate-400 ml-auto">{fmtDate(r.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600 mt-2">{r.comment || '—'}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="card p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-slate-900">Book a session</h2>
            <p className="text-sm text-slate-500 mb-4">Free 1:1 mentorship session. The mentor confirms your request.</p>
            {ok && <p className="alert-success mb-4">{ok} <Link to="/my-bookings" className="font-semibold underline">View My Bookings →</Link></p>}
            {err && <p className="alert-error mb-4">{err}</p>}
            {booking ? (
              <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 text-sm">
                <p className="font-bold text-brand-800">Request sent — {booking.status}</p>
                <p className="text-brand-700 mt-1">{fmtDate(booking.date)} · {booking.timeSlot}</p>
                <p className="text-brand-700">Topic: {booking.topic}</p>
                <button onClick={() => setBooking(null)} className="btn-ghost mt-3 text-sm">Book another slot</button>
              </div>
            ) : (
              <form onSubmit={book} className="space-y-4">
                <div><label className="label" htmlFor="date">Date</label><input id="date" className="input" type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} required /></div>
                <div><label className="label" htmlFor="slot">Time slot</label><select id="slot" className="input" value={slot} onChange={(e) => setSlot(e.target.value)}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></div>
                <div><label className="label" htmlFor="topic">Topic</label><input id="topic" className="input" placeholder="e.g. SDE interview preparation" value={topic} onChange={(e) => setTopic(e.target.value)} required /></div>
                <div><label className="label" htmlFor="message">Message to mentor (optional)</label><textarea id="message" className="input" rows="3" placeholder="What do you want to learn in this session?" value={message} onChange={(e) => setMessage(e.target.value)} /></div>
                <button className="btn-primary w-full">{user ? 'Request session →' : 'Login to book →'}</button>
                {!user && <p className="text-xs text-center text-slate-500">You will be asked to login first.</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
