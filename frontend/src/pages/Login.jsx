import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/Toast.jsx';

const DEMO = [
  ['Student', 'student@alumni.com', 'Student@123'],
  ['Mentor', 'mentor@alumni.com', 'Mentor@123'],
  ['Admin', 'admin@alumni.com', 'Admin@123'],
];

export default function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const { login } = useAuth(); const nav = useNavigate();
  const { toast } = useToast();
  const submit = async (e, em, pw) => {
    e?.preventDefault(); setErr('');
    try {
      const d = await api('/api/auth/login', { method: 'POST', body: { email: em || email, password: pw || password } });
      login(d.token, d.user);
      toast(`Welcome back, ${d.user.name?.split(' ')[0] || 'friend'}! 👋`);
      nav(d.user.role === 'mentor' ? '/mentor' : d.user.role === 'admin' ? '/admin' : '/student');
    } catch (e2) { setErr(e2.message); toast(e2.message, 'error'); }
  };
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-7 text-white">
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome back 👋</h1>
          <p className="text-indigo-100 text-sm mt-1">Login to book sessions, chat with mentors and track your bookings.</p>
        </div>
        <div className="p-6">
          {err && <p className="alert-error mb-4">{err}</p>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label" htmlFor="email">Email</label><input id="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div><label className="label" htmlFor="password">Password</label><input id="password" className="input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            <button className="btn-primary w-full">Login →</button>
          </form>
          <p className="mt-4 text-sm text-center text-slate-500">No account? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Register</Link></p>
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="font-semibold text-sm text-slate-700 mb-2">Demo accounts (one click):</p>
            {DEMO.map(([role, em, pw]) => (
              <button key={em} onClick={(e) => submit(e, em, pw)} className="block w-full text-left bg-slate-50 hover:bg-brand-50 hover:border-brand-200 border border-slate-200 px-3 py-2.5 rounded-xl mb-2 text-sm transition-colors">
                <span className="font-semibold text-slate-800">{role}</span> <span className="text-slate-500">{em} / {pw}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
