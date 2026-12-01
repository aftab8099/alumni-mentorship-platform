import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, initials, avatarClass, stars } from '../api.js';
import { SkeletonCard } from '../components/Skeleton.jsx';
import CountUp from '../components/CountUp.jsx';

const BRANCHES = ['', 'CSE', 'IT', 'ECE', 'EE', 'ME', 'CE'];

export default function Mentors() {
  const [mentors, setMentors] = useState([]); const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState('');
  const [f, setF] = useState({ q: '', branch: '', company: '', expertise: '', minRating: '' });
  const firstLoad = useRef(true);

  const load = async (filters = f, silent = false) => {
    if (silent) setRefreshing(true); else setLoading(true);
    setErr('');
    try {
      const params = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '')));
      const d = await api(`/api/mentors?${params}`);
      setMentors(d.mentors || []); setTotal(d.total ?? 0);
    } catch (e) { setErr(e.message); }
    setLoading(false); setRefreshing(false);
  };
  useEffect(() => { load(); }, []);
  // Live search: typing in the search box (or any filter) refetches, debounced ~300ms.
  useEffect(() => {
    if (firstLoad.current) { firstLoad.current = false; return undefined; }
    const t = setTimeout(() => load(f, true), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const search = (e) => { e.preventDefault(); load(); };
  const clear = () => { const empty = { q: '', branch: '', company: '', expertise: '', minRating: '' }; setF(empty); load(empty); };

  const companies = [...new Set(mentors.map((m) => m.company))];
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-14 sm:py-16">
          <p className="inline-flex badge bg-white/15 text-white ring-1 ring-inset ring-white/25 mb-4">🎓 Learn from alumni who made it</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">Find your mentor.<br />Book a 1:1 session.</h1>
          <p className="text-indigo-100 mt-3 max-w-2xl text-base sm:text-lg">Alumni from Google, Amazon, Microsoft, Flipkart and more — for interview prep, career roadmaps and honest guidance.</p>
          <form onSubmit={search} className="mt-7 bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-lift max-w-2xl">
            <input className="flex-1 rounded-xl px-4 py-3 text-slate-800 text-sm outline-none" placeholder="Search name, skill or company — e.g. Python, Google…" value={f.q} onChange={set('q')} />
            <button className="btn-primary !py-3">Search mentors →</button>
          </form>
          <p className="text-indigo-200 text-xs mt-2">Live search — results update as you type, no need to press Search.</p>
          <div className="flex gap-6 mt-7 text-sm">
            <span><span className="font-extrabold text-xl"><CountUp value={total} /></span> <span className="text-indigo-200">mentors</span></span>
            <span><span className="font-extrabold text-xl">6</span> <span className="text-indigo-200">top companies</span></span>
            <span><span className="font-extrabold text-xl">1:1</span> <span className="text-indigo-200">live sessions</span></span>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="card p-4 grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <select className="input" value={f.branch} onChange={set('branch')}>
            <option value="">All branches</option>
            {BRANCHES.filter(Boolean).map((b) => <option key={b}>{b}</option>)}
          </select>
          <input className="input" placeholder="Company" value={f.company} onChange={set('company')} />
          <input className="input" placeholder="Expertise (e.g. SDE Interviews)" value={f.expertise} onChange={set('expertise')} />
          <select className="input" value={f.minRating} onChange={set('minRating')}>
            <option value="">Any rating</option><option value="4">4★ &amp; above</option><option value="4.5">4.5★ &amp; above</option><option value="5">5★ only</option>
          </select>
          <div className="flex gap-2">
            <button onClick={() => load()} className="btn-primary flex-1">Filter</button>
            <button onClick={clear} className="btn-ghost">Clear</button>
          </div>
        </div>

        {err && <p className="alert-error mb-4">{err}</p>}
        {refreshing && !loading && <p className="text-xs text-slate-400 mb-3 animate-pulse">Updating results…</p>}
        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : mentors.length === 0 ? (
          <div className="card p-10 text-center animate-pop"><p className="text-4xl mb-2">🔍</p><p className="font-bold text-slate-900">No mentors match these filters</p><p className="text-slate-500 text-sm mt-1">Try clearing a filter or searching a different skill.</p><button onClick={clear} className="btn-primary mt-4">Clear all filters</button></div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {mentors.map((m, i) => (
              <Link key={m._id} to={`/mentors/${m._id}`} className="card card-hover p-5 block animate-fade-in" style={{ animationDelay: `${Math.min(i, 5) * 60}ms` }}>
                <div className="flex gap-4">
                  <span className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${avatarClass(m.mentor?.name)} text-white grid place-items-center text-lg font-extrabold shrink-0`}>{initials(m.mentor?.name)}</span>
                  <div className="min-w-0">
                    <h2 className="font-bold text-lg text-slate-900 truncate">{m.mentor?.name}</h2>
                    <p className="text-sm text-slate-600 truncate">{m.currentRole} · {m.company}</p>
                    <p className="text-xs text-amber-500 font-semibold mt-0.5">{m.ratingCount ? `${stars(m.ratingAvg)} ${m.ratingAvg} (${m.ratingCount} review${m.ratingCount > 1 ? 's' : ''})` : '★ New mentor'}</p>
                  </div>
                  <span className="ml-auto badge badge-indigo h-fit shrink-0">{m.branch} ’{String(m.graduationYear).slice(2)}</span>
                </div>
                <p className="text-sm text-slate-600 mt-3 line-clamp-2">{m.bio}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(m.expertise || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3).map((s) => <span key={s} className="chip">{s}</span>)}
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-sm">
                  <span className="text-slate-500">🕐 {m.availability}</span>
                  <span className="font-semibold text-brand-600">View profile →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
        {companies.length > 0 && <p className="text-center text-xs text-slate-400 mt-8">Mentors from {companies.join(' • ')}</p>}
      </div>
    </div>
  );
}
