import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', branch: 'CSE', graduationYear: 2027 });
  const [err, setErr] = useState('');
  const { login } = useAuth(); const nav = useNavigate();
  const { toast } = useToast();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const d = await api('/api/auth/register', { method: 'POST', body: form });
      login(d.token, d.user);
      toast('Account created — welcome aboard! 🎉');
      nav(d.user.role === 'mentor' ? '/mentor/profile' : d.user.role === 'admin' ? '/admin' : '/student');
    } catch (e2) { setErr(e2.message); toast(e2.message, 'error'); }
  };
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-7 text-white">
          <h1 className="text-2xl font-extrabold tracking-tight">Create your account ✨</h1>
          <p className="text-indigo-100 text-sm mt-1">Join as a student to learn, or as an alumnus to mentor.</p>
        </div>
        <div className="p-6">
          {err && <p className="alert-error mb-4">{err}</p>}
          <form onSubmit={submit} className="space-y-4">
            <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" value={form.name} onChange={set('name')} required /></div>
            <div><label className="label" htmlFor="email">Email</label><input id="email" className="input" type="email" value={form.email} onChange={set('email')} required /></div>
            <div><label className="label" htmlFor="password">Password (min 6 characters)</label><input id="password" className="input" type="password" value={form.password} onChange={set('password')} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="role">I am a…</label><select id="role" className="input" value={form.role} onChange={set('role')}><option value="student">Student</option><option value="mentor">Alumni Mentor</option></select></div>
              <div><label className="label" htmlFor="branch">Branch</label><select id="branch" className="input" value={form.branch} onChange={set('branch')}>{['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE'].map((b) => <option key={b}>{b}</option>)}</select></div>
            </div>
            <div><label className="label" htmlFor="graduationYear">Graduation year {form.role === 'mentor' ? '(your batch)' : '(expected)'}</label><input id="graduationYear" className="input" type="number" value={form.graduationYear} onChange={set('graduationYear')} required /></div>
            <button className="btn-primary w-full">Create account →</button>
          </form>
          <p className="mt-4 text-sm text-center text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Login</Link></p>
        </div>
      </div>
    </div>
  );
}
