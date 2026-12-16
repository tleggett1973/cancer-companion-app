// Calendar-day helpers. Dates are 'YYYY-MM-DD' strings in local time, parsed at noon to dodge DST edges.
import type { Reminder } from '../data/types';

export const isoDate = (d: Date) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export const parseDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };

export const addDays = (s: string, n: number) => { const d = parseDate(s); d.setDate(d.getDate() + n); return isoDate(d); };

export const dayDiff = (a: string, b: string) => Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 864e5);

export const fmtDate = (s: string, o: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  parseDate(s).toLocaleDateString('en-US', o);

export const fmtTime = (t: string) => {
  if (!t) return '';
  const [h0, m] = t.split(':').map(Number);
  const ap = h0 >= 12 ? 'pm' : 'am', h = h0 % 12 || 12;
  return h + ':' + String(m).padStart(2, '0') + ' ' + ap;
};

export const occurs = (r: Reminder, day: string) => {
  const d = dayDiff(r.date, day);
  if (d < 0) return false;
  if (r.repeat === 'daily') return true;
  if (r.repeat === 'weekly') return d % 7 === 0;
  if (r.repeat === '3weeks') return d % 21 === 0;
  return d === 0;
};

export const nextOccurrence = (r: Reminder, from: string, max = 30) => {
  for (let i = 1; i <= max; i++) { const d = addDays(from, i); if (occurs(r, d)) return d; }
  return null;
};

export const relDay = (today: string, s: string) => {
  const d = dayDiff(today, s);
  return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d < 7 ? fmtDate(s, { weekday: 'long' }) : 'In ' + d + ' days';
};
