const API = import.meta.env.VITE_API_URL || '';

export function getToken() { return localStorage.getItem('token'); }
export function getUser() { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; } }

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const t = token || getToken();
  if (t) headers['Authorization'] = `Bearer ${t}`;
  const res = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
export function fmtTime(ts) {
  return new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
export function initials(name) {
  return (name || 'U').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}
export const AVATARS = [
  'from-indigo-600 to-violet-600', 'from-emerald-500 to-teal-500', 'from-rose-500 to-orange-500',
  'from-sky-500 to-indigo-500', 'from-amber-500 to-red-500', 'from-fuchsia-500 to-purple-600',
];
export function avatarClass(name) {
  let h = 0; for (const c of (name || 'U')) h = (h * 31 + c.charCodeAt(0)) % 997;
  return AVATARS[h % AVATARS.length];
}
export function stars(rating) {
  const full = Math.round(rating || 0);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}
