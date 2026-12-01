import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SkeletonCard } from '../components/Skeleton.jsx';
import { useToast } from '../components/Toast.jsx';

const empty = { company: '', currentRole: '', graduationYear: 2021, branch: 'CSE', skills: '', expertise: '', experienceYears: 0, bio: '', availability: 'Weekends, 10 AM – 1 PM' };

export default function MentorProfileForm() {
  const [form, setForm] = useState(empty); const [err, setErr] = useState(''); const [ok, setOk] = useState(''); const [loaded, setLoaded] = useState(false);
  const { toast } = useToast();
  useEffect(() => {
    (async () => {
      try { const p = await api('/api/mentors/me/profile'); if (p) setForm({ ...empty, ...p }); } catch (e) { setErr(e.message); }
      setLoaded(true);
    })();
  }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setOk('');
    try { await api('/api/mentors/profile', { method: 'POST', body: { ...form, graduationYear: Number(form.graduationYear), experienceYears: Number(form.experienceYears) } }); setOk('Profile saved! Students can now find you in Find Mentors.'); toast('Profile saved! 🎉'); }
    catch (e2) { setErr(e2.message); toast(e2.message, 'error'); }
  };
  if (!loaded) return <div className="max-w-2xl mx-auto px-4 py-8"><div className="skeleton h-8 w-56 mb-2" /><div className="skeleton h-4 w-96 mb-6" /><SkeletonCard /></div>;
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="section-title">My Mentor Profile</h1>
      <p className="text-slate-500 mt-1 mb-6">This is what students see when they browse mentors. Keep it honest and specific.</p>
      {err && <p className="alert-error mb-4">{err}</p>}
      {ok && <p className="alert-success mb-4">{ok}</p>}
      <form onSubmit={submit} className="card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label" htmlFor="company">Company</label><input id="company" className="input" placeholder="e.g. Google" value={form.company} onChange={set('company')} required /></div>
          <div><label className="label" htmlFor="currentRole">Current role</label><input id="currentRole" className="input" placeholder="e.g. Software Engineer II" value={form.currentRole} onChange={set('currentRole')} required /></div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><label className="label" htmlFor="graduationYear">Graduation year</label><input id="graduationYear" className="input" type="number" value={form.graduationYear} onChange={set('graduationYear')} required /></div>
          <div><label className="label" htmlFor="branch">Branch</label><select id="branch" className="input" value={form.branch} onChange={set('branch')}>{['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE'].map((b) => <option key={b}>{b}</option>)}</select></div>
          <div><label className="label" htmlFor="experienceYears">Experience (years)</label><input id="experienceYears" className="input" type="number" min="0" value={form.experienceYears} onChange={set('experienceYears')} /></div>
        </div>
        <div><label className="label" htmlFor="skills">Skills (comma-separated)</label><input id="skills" className="input" placeholder="e.g. Python, SQL, Spark" value={form.skills} onChange={set('skills')} /></div>
        <div><label className="label" htmlFor="expertise">Expertise areas (comma-separated)</label><input id="expertise" className="input" placeholder="e.g. Data Engineering, ETL" value={form.expertise} onChange={set('expertise')} /></div>
        <div><label className="label" htmlFor="bio">Bio</label><textarea id="bio" className="input" rows="4" placeholder="What do you mentor on? What should students expect?" value={form.bio} onChange={set('bio')} /></div>
        <div><label className="label" htmlFor="availability">Availability</label><input id="availability" className="input" placeholder="e.g. Weekends, 10 AM – 1 PM" value={form.availability} onChange={set('availability')} /></div>
        <button className="btn-primary w-full">Save profile →</button>
      </form>
    </div>
  );
}
