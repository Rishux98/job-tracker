// Small helpers shared by the pages: colours, labels and dates.

export const STATUS_META = {
  wishlist: { label: 'Wishlist', color: 'var(--st-wishlist)' },
  applied: { label: 'Applied', color: 'var(--st-applied)' },
  interview: { label: 'Interview', color: 'var(--st-interview)' },
  offer: { label: 'Offer', color: 'var(--st-offer)' },
  rejected: { label: 'Rejected', color: 'var(--st-rejected)' },
};

export const JOB_TYPE_LABELS = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  contract: 'Contract',
  remote: 'Remote',
};

const LOGO_COLORS = ['#5b4ef0', '#2b59c3', '#14866d', '#d6303f', '#e8641b', '#635bd6', '#3a8a3e', '#b9583a', '#1f5fd1'];

// The same company always gets the same colour.
export function logoColor(name = '') {
  let h = 0;
  for (const c of name.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return LOGO_COLORS[h % LOGO_COLORS.length];
}
export const initial = (name = '') => (name.trim()[0] || '?').toUpperCase();

export const tier = (score) => (score >= 75 ? 'hi' : score >= 50 ? 'mid' : 'lo');
export const tierLabel = { hi: 'Strong match', mid: 'Partial match', lo: 'Weak match' };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthName = (i) => MON[i];

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
// Whole calendar days from a to b.
export const dayDiff = (a, b) => Math.round((startOfDay(new Date(b)) - startOfDay(new Date(a))) / 864e5);

export const shortDate = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  return `${x.getDate()} ${MON[x.getMonth()]}`;
};

export const time12 = (d) =>
  new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export function daysAgo(d) {
  if (!d) return '';
  const n = dayDiff(d, new Date());
  if (n <= 0) return 'Today';
  if (n === 1) return 'Yesterday';
  if (n < 31) return `${n} days ago`;
  const m = Math.round(n / 30);
  return m === 1 ? '1 month ago' : `${m} months ago`;
}

export function timeAgo(d) {
  const mins = (Date.now() - new Date(d)) / 6e4;
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${Math.round(mins)} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return daysAgo(d);
}

export const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0);

// Value for <input type="datetime-local"> in the user's own time zone.
export function toLocalInput(d) {
  if (!d) return '';
  const x = new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`;
}
