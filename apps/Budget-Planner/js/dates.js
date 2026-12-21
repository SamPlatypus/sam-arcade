// Date helpers. Dates are stored as local calendar days ("YYYY-MM-DD") and
// months as "YYYY-MM", so nothing shifts when the device changes time zone.

const pad = (n) => String(n).padStart(2, '0');

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(now = new Date()) {
  return toISODate(now);
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = parseISODate(value);
  return toISODate(d) === value;
}

/** "2026-11-21" -> local Date at midnight. */
export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function monthKey(iso) {
  return iso.slice(0, 7);
}

export function currentMonthKey(now = new Date()) {
  return monthKey(toISODate(now));
}

export function addMonths(key, n) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function addDays(iso, n) {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

export function daysInMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** Days left in the month including today; 0 for past months, the full month for future ones. */
export function daysLeftInMonth(key, today) {
  const current = monthKey(today);
  if (key < current) return 0;
  if (key > current) return daysInMonth(key);
  return daysInMonth(key) - Number(today.slice(8, 10)) + 1;
}

/** Whole days from a to b (b - a). */
export function daysBetween(a, b) {
  const ms = parseISODate(b) - parseISODate(a);
  return Math.round(ms / 86_400_000);
}

/** Calendar months from key a to key b (b - a). */
export function monthsBetween(a, b) {
  const [ay, am] = a.split('-').map(Number);
  const [by, bm] = b.split('-').map(Number);
  return (by - ay) * 12 + (bm - am);
}

const cache = new Map();
function fmt(options) {
  const key = JSON.stringify(options);
  if (!cache.has(key)) cache.set(key, new Intl.DateTimeFormat(undefined, options));
  return cache.get(key);
}

export function monthLabel(key, { short = false, withYear = true } = {}) {
  const d = parseISODate(`${key}-01`);
  return fmt({ month: short ? 'short' : 'long', ...(withYear ? { year: 'numeric' } : {}) }).format(d);
}

export function shortMonthLabel(key) {
  return monthLabel(key, { short: true, withYear: false });
}

/** "Today", "Yesterday", or "Mon, Nov 17" (with the year when it isn't this year). */
export function dayLabel(iso, today) {
  if (iso === today) return 'Today';
  if (iso === addDays(today, -1)) return 'Yesterday';
  if (iso === addDays(today, 1)) return 'Tomorrow';
  const d = parseISODate(iso);
  const sameYear = iso.slice(0, 4) === today.slice(0, 4);
  return fmt({ weekday: 'short', month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) }).format(d);
}

export function longDate(iso) {
  return fmt({ month: 'long', day: 'numeric', year: 'numeric' }).format(parseISODate(iso));
}

export function mediumDate(iso) {
  return fmt({ month: 'short', day: 'numeric', year: 'numeric' }).format(parseISODate(iso));
}
