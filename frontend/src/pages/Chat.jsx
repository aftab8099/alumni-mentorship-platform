import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, fmtTime, initials } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Chat() {
  const { bookingId } = useParams(); const { user } = useAuth();
  const { toast } = useToast();
  const [booking, setBooking] = useState(null); const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState(''); const [err, setErr] = useState('');
  const bottom = useRef(null);

  const load = async (silent = false) => {
    try {
      setBooking(await api(`/api/bookings/${bookingId}`));
      const fresh = await api(`/api/bookings/${bookingId}/messages`);
      setMsgs((prev) => {
        const pending = prev.filter((m) => String(m._id).startsWith('temp-'));
        const stillPending = pending.filter((p) => !fresh.some((m) => m.text === p.text && (m.sender?._id || m.sender) === user?._id));
        return [...fresh, ...stillPending];
      });
      if (!silent) setErr('');
    } catch (e) { setErr(e.message); }
  };
  useEffect(() => { load(); const t = setInterval(() => load(true), 5000); return () => clearInterval(t); }, [bookingId]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const t = text; setText('');
    // Optimistic UI: show the message instantly, mark it as sending.
    const temp = { _id: `temp-${Date.now()}`, text: t, sender: { _id: user?._id, name: user?.name }, createdAt: new Date().toISOString(), pending: true };
    setMsgs((prev) => [...prev, temp]);
    try {
      const m = await api(`/api/bookings/${bookingId}/messages`, { method: 'POST', body: { text: t } });
      setMsgs((prev) => prev.map((x) => (x._id === temp._id ? m : x)));
    } catch (e2) {
      setMsgs((prev) => prev.filter((x) => x._id !== temp._id));
      setErr(e2.message); setText(t);
      toast('Message could not be sent. Try again.', 'error');
    }
  };

  if (err && !booking) return <div className="max-w-3xl mx-auto px-4 py-16"><p className="alert-error">{err}</p><Link to="/my-bookings" className="btn-ghost mt-4">← Back to bookings</Link></div>;
  const other = booking && (booking.student?._id === user?._id || booking.student === user?._id ? booking.mentor : booking.student);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to={user?.role === 'mentor' ? '/mentor' : '/my-bookings'} className="text-sm font-semibold text-brand-600 hover:underline">← Back</Link>
      <div className="card mt-4 overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-4 text-white flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-white/20 grid place-items-center font-bold">{initials(other?.name)}</span>
          <div>
            <h1 className="font-bold leading-tight">{other?.name || '…'}</h1>
            <p className="text-indigo-100 text-xs">{booking?.topic} · {booking?.status} · messages refresh automatically</p>
          </div>
        </div>
        <div className="h-[420px] overflow-y-auto p-4 space-y-3 bg-slate-50">
          {msgs.length === 0 ? <p className="text-center text-slate-400 text-sm py-10">No messages yet — say hello 👋</p> : msgs.map((m) => {
            const mine = (m.sender?._id || m.sender) === user?._id;
            return (
              <div key={m._id} className={`flex animate-pop ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${mine ? 'bg-brand-600 text-white rounded-br-md' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-md'} ${m.pending ? 'opacity-70' : ''}`}>
                  <p className={`text-[11px] font-semibold mb-0.5 ${mine ? 'text-indigo-200' : 'text-slate-400'}`}>{mine ? 'You' : m.sender?.name}</p>
                  <p className="leading-relaxed">{m.text}</p>
                  <p className={`text-[10px] mt-1 ${mine ? 'text-indigo-200' : 'text-slate-400'}`}>{m.pending ? 'Sending…' : fmtTime(m.createdAt)}</p>
                </div>
              </div>
            );
          })}
          <div ref={bottom} />
        </div>
        {err && <p className="alert-error mx-4 mt-3">{err}</p>}
        <form onSubmit={send} className="flex gap-2 p-4 border-t border-slate-100 bg-white">
          <input className="input" placeholder="Type your message… (Enter to send)" value={text} onChange={(e) => setText(e.target.value)} disabled={booking?.status === 'Cancelled'} />
          <button className="btn-primary shrink-0" disabled={booking?.status === 'Cancelled'}>Send →</button>
        </form>
        {booking?.status === 'Cancelled' && <p className="text-xs text-slate-400 px-4 pb-3">This booking was cancelled — messaging is closed.</p>}
      </div>
    </div>
  );
}
