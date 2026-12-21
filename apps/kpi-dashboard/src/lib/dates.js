// Calendar math on integer "day numbers" (days since 1970-01-01, UTC).
// Working in whole UTC days keeps bucketing free of DST and timezone drift:
// a revenue day is a calendar date, not an instant.

export const DAY_MS = 86_400_000;

export function dayFromParts(y, m, d) {
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function partsFromDay(day) {
  const dt = new Date(day * DAY_MS);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

export function toYMD(day) {
  const { y, m, d } = partsFromDay(day);
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Parse YYYY-MM-DD (also accepts YYYY/MM/DD). Returns a day number or null. */
export function parseYMD(text) {
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(String(text).trim());
  if (!match) return null;
  const y = +match[1], m = +match[2], d = +match[3];
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const day = dayFromParts(y, m, d);
  const back = partsFromDay(day);
  return back.m === m && back.d === d ? day : null;
}

/** Today's calendar date on the user's device, as a day number. */
export function localToday(now = new Date()) {
  return dayFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** 0 = Sunday … 6 = Saturday (1970-01-01 was a Thursday). */
export function weekdayOf(day) {
  return (((day + 4) % 7) + 7) % 7;
}

/** ISO weeks: Monday starts the week. */
export function startOfWeek(day) {
  return day - ((weekdayOf(day) + 6) % 7);
}

export function startOfMonth(day) {
  const { y, m } = partsFromDay(day);
  return dayFromParts(y, m, 1);
}

export function endOfMonth(day) {
  const { y, m } = partsFromDay(day);
  return dayFromParts(y, m + 1, 1) - 1;
}

export function daysInMonth(day) {
  return endOfMonth(day) - startOfMonth(day) + 1;
}

export function startOfQuarter(day) {
  const { y, m } = partsFromDay(day);
  return dayFromParts(y, Math.floor((m - 1) / 3) * 3 + 1, 1);
}

export function startOfYear(day) {
  return dayFromParts(partsFromDay(day).y, 1, 1);
}

/** Add calendar months, clamping the day of month (Mar 31 − 1 month = Feb 28/29). */
export function addMonths(day, n) {
  const { y, m, d } = partsFromDay(day);
  const first = dayFromParts(y, m + n, 1);
  return first + Math.min(d, daysInMonth(first)) - 1;
}

export function isFirstOfMonth(day) {
  return partsFromDay(day).d === 1;
}

export function isLastOfMonth(day) {
  return endOfMonth(day) === day;
}

function monthsSpanned(start, end) {
  const a = partsFromDay(start), b = partsFromDay(end);
  return (b.y - a.y) * 12 + (b.m - a.m) + 1;
}

// ---------------------------------------------------------------------------
// Range presets

export const PRESETS = [
  { id: '7d', label: 'Last 7 days', short: '7D' },
  { id: '30d', label: 'Last 30 days', short: '30D' },
  { id: '90d', label: 'Last 90 days', short: '90D' },
  { id: 'mtd', label: 'Month to date', short: 'MTD' },
  { id: 'lastmonth', label: 'Last month', short: 'Last month' },
  { id: 'qtd', label: 'Quarter to date', short: 'QTD' },
  { id: 'ytd', label: 'Year to date', short: 'YTD' },
  { id: '12m', label: 'Last 12 months', short: '12M' },
  { id: 'all', label: 'All time', short: 'All time' },
];

export function presetById(id) {
  return PRESETS.find((p) => p.id === id) || null;
}

/**
 * Resolve a range selection against the data bounds.
 * sel: { preset: '30d' } or { preset: 'custom', start, end }
 * Returns { start, end, preset, days } clamped to [min, max].
 */
export function resolveRange(sel, bounds) {
  const { min, max } = bounds;
  let start, end = max;
  switch (sel?.preset) {
    case '7d': start = max - 6; break;
    case '30d': start = max - 29; break;
    case '90d': start = max - 89; break;
    case 'mtd': start = startOfMonth(max); break;
    case 'lastmonth': {
      // If the data ends on a month's last day, that month is complete: use it.
      end = isLastOfMonth(max) ? max : startOfMonth(max) - 1;
      start = startOfMonth(end);
      break;
    }
    case 'qtd': start = startOfQuarter(max); break;
    case 'ytd': start = startOfYear(max); break;
    case '12m': start = max - 364; break;
    case 'all': start = min; break;
    case 'custom': {
      start = Number.isFinite(sel.start) ? sel.start : max - 29;
      end = Number.isFinite(sel.end) ? sel.end : max;
      if (start > end) [start, end] = [end, start];
      break;
    }
    default: start = max - 29;
  }
  start = Math.max(min, Math.min(start, max));
  end = Math.max(start, Math.min(end, max));
  const preset = presetById(sel?.preset) ? sel.preset : 'custom';
  return { start, end, preset, days: end - start + 1 };
}

/**
 * Comparison window for a range.
 *  - 'prev': the period immediately before. Month-aligned ranges (MTD, last
 *    month, QTD, YTD, custom ranges starting on the 1st) shift by whole
 *    months so "Dec 1–8" compares with "Nov 1–8", not "Nov 23–30".
 *  - 'yoy': same dates one year earlier.
 * Returns null when the comparison window would start before the data.
 */
export function comparisonRange(range, mode, bounds) {
  if (!range || mode === 'off' || !mode) return null;
  let start, end;
  const monthAligned = isFirstOfMonth(range.start) &&
    (isLastOfMonth(range.end) || range.end === bounds.max) && range.preset !== 'all';
  if (mode === 'yoy') {
    start = addMonths(range.start, -12);
    end = isLastOfMonth(range.end) ? endOfMonth(addMonths(range.end, -12)) : addMonths(range.end, -12);
  } else if (monthAligned) {
    const k = monthsSpanned(range.start, range.end);
    start = addMonths(range.start, -k);
    end = isLastOfMonth(range.end) ? endOfMonth(addMonths(range.end, -k)) : addMonths(range.end, -k);
  } else {
    start = range.start - range.days;
    end = range.start - 1;
  }
  if (start < bounds.min) return null;
  return { start, end, days: end - start + 1, mode };
}

// ---------------------------------------------------------------------------
// Granularity & buckets

export const GRANULARITIES = [
  { id: 'day', label: 'Daily' },
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
];

export function granularityAllowed(gran, days) {
  if (gran === 'day') return days <= 120;
  if (gran === 'week') return days >= 14 && days <= 735;
  if (gran === 'month') return days >= 56;
  return false;
}

export function autoGranularity(days) {
  if (days <= 45) return 'day';
  if (days <= 210) return 'week';
  return 'month';
}

export function resolveGranularity(pref, days) {
  if (pref && pref !== 'auto' && granularityAllowed(pref, days)) return pref;
  return autoGranularity(days);
}

/**
 * Split [start, end] into calendar buckets. Edge buckets may be partial
 * (e.g. the current month so far); `partial` flags them so charts can say so
 * instead of showing a misleading drop.
 */
export function bucketize(start, end, gran) {
  const out = [];
  let s = start;
  while (s <= end) {
    let natStart, natEnd;
    if (gran === 'week') { natStart = startOfWeek(s); natEnd = natStart + 6; }
    else if (gran === 'month') { natStart = startOfMonth(s); natEnd = endOfMonth(s); }
    else { natStart = s; natEnd = s; }
    const e = Math.min(natEnd, end);
    out.push({
      start: s, end: e, natStart, natEnd,
      days: e - s + 1,
      natDays: natEnd - natStart + 1,
      partial: s !== natStart || e !== natEnd,
    });
    s = e + 1;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Labels (formatted in UTC because day numbers are UTC dates)

const fmtCache = new Map();
function dtf(opts) {
  const key = JSON.stringify(opts);
  if (!fmtCache.has(key)) fmtCache.set(key, new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', ...opts }));
  return fmtCache.get(key);
}
const asDate = (day) => new Date(day * DAY_MS);

export function fmtDay(day, opts = { month: 'short', day: 'numeric' }) {
  return dtf(opts).format(asDate(day));
}

export function fmtDayLong(day) {
  return dtf({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(asDate(day));
}

export function fmtMonth(day, long = false) {
  return dtf(long ? { month: 'long', year: 'numeric' } : { month: 'short' }).format(asDate(day));
}

export function fmtRange(start, end) {
  const a = partsFromDay(start), b = partsFromDay(end);
  if (start === end) return fmtDay(start, { month: 'short', day: 'numeric', year: 'numeric' });
  if (a.y === b.y) {
    return `${fmtDay(start)} – ${fmtDay(end, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }
  const o = { month: 'short', day: 'numeric', year: 'numeric' };
  return `${fmtDay(start, o)} – ${fmtDay(end, o)}`;
}

/** Short axis label for a bucket. */
export function bucketTick(bucket, gran, isFirst) {
  if (gran === 'month') {
    const { m, y } = partsFromDay(bucket.natStart);
    const mon = fmtMonth(bucket.natStart);
    return m === 1 || isFirst ? `${mon} ’${String(y).slice(2)}` : mon;
  }
  return fmtDay(gran === 'week' ? bucket.natStart : bucket.start);
}

/** Full tooltip title for a bucket. */
export function bucketTitle(bucket, gran) {
  if (gran === 'day') return fmtDayLong(bucket.start);
  if (gran === 'month') return fmtMonth(bucket.natStart, true);
  return `Week of ${fmtRange(bucket.natStart, bucket.natEnd)}`;
}
