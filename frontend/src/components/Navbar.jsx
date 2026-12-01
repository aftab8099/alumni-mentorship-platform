import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useToast } from './Toast.jsx';

const linkCls = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`;

const roleBadge = (role) =>
  role === 'admin' ? 'badge badge-red' : role === 'mentor' ? 'badge badge-indigo' : 'badge badge-green';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const doLogout = () => { logout(); toast('Logged out. See you soon!'); nav('/login'); };
  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2.5 mr-2 shrink-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white grid place-items-center text-lg font-black shadow-sm">A</span>
          <span className="leading-tight">
            <span className="block font-extrabold tracking-tight text-slate-900 text-[17px]">Alumni Mentorship</span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-400 -mt-0.5">Learn • Book • Grow</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/" className={linkCls}>Find Mentors</NavLink>
          {user?.role === 'student' && (<>
            <NavLink to="/my-bookings" className={linkCls}>My Bookings</NavLink>
            <NavLink to="/student" className={linkCls}>My Dashboard</NavLink>
          </>)}
          {user?.role === 'mentor' && (<>
            <NavLink to="/mentor" className={linkCls}>Mentor Dashboard</NavLink>
            <NavLink to="/mentor/profile" className={linkCls}>My Profile</NavLink>
          </>)}
          {user?.role === 'admin' && <NavLink to="/admin" className={linkCls}>Admin Dashboard</NavLink>}
        </div>
        <span className="flex-1" />
        {user ? (<>
          <span className="hidden lg:flex items-center gap-2 text-sm">
            <span className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 grid place-items-center font-bold">{user.name?.[0]?.toUpperCase() || 'U'}</span>
            <span className="font-semibold text-slate-700 max-w-[140px] truncate">{user.name}</span>
            <span className={roleBadge(user.role)}>{user.role}</span>
          </span>
          <button onClick={doLogout} className="btn-ghost !px-3.5 !py-2 text-sm">Logout</button>
        </>) : (<>
          <Link to="/login" className="btn-ghost !px-4 !py-2 text-sm">Login</Link>
          <Link to="/register" className="btn-primary !px-4 !py-2 text-sm">Register</Link>
        </>)}
      </nav>
      {user && (
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex gap-1 overflow-x-auto text-sm">
          <NavLink to="/" className={linkCls}>Find Mentors</NavLink>
          {user.role === 'student' && (<>
            <NavLink to="/my-bookings" className={linkCls}>My Bookings</NavLink>
            <NavLink to="/student" className={linkCls}>Dashboard</NavLink>
          </>)}
          {user.role === 'mentor' && (<>
            <NavLink to="/mentor" className={linkCls}>Dashboard</NavLink>
            <NavLink to="/mentor/profile" className={linkCls}>My Profile</NavLink>
          </>)}
          {user.role === 'admin' && <NavLink to="/admin" className={linkCls}>Admin</NavLink>}
        </div>
      )}
    </header>
  );
}
