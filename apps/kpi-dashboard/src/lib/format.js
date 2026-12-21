// Number formatting. All money values are plain numbers in the display
// currency (no FX conversion happens anywhere in the app).

let currency = 'USD';
const cache = new Map();

function nf(opts) {
  const key = currency + JSON.stringify(opts);
  if (!cache.has(key)) {
    try {
      cache.set(key, new Intl.NumberFormat(undefined, opts));
    } catch {
      cache.set(key, new Intl.NumberFormat(undefined, { ...opts, currency: 'USD' }));
    }
  }
  return cache.get(key);
}

export function setCurrency(code) {
  currency = /^[A-Z]{3}$/.test(code || '') ? code : 'USD';
}

export function getCurrency() {
  return currency;
}

const MINUS = '−';
const fixMinus = (s) => s.replace('-', MINUS);

/** $12,431 · $86.20 under $100 · compact ($12.9K) when compact=true and ≥ 10,000 */
export function money(v, { compact = false, cents = null } = {}) {
  if (v == null || !Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  if (compact && abs >= 10_000) {
    return fixMinus(nf({ style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(v));
  }
  const useCents = cents ?? abs < 100;
  return fixMinus(nf({
    style: 'currency', currency,
    minimumFractionDigits: useCents ? 2 : 0,
    maximumFractionDigits: useCents ? 2 : 0,
  }).format(v));
}

export function signedMoney(v, opts) {
  if (v == null || !Number.isFinite(v)) return '—';
  const s = money(Math.abs(v), opts);
  return (v > 0 ? '+' : v < 0 ? MINUS : '') + s;
}

/** Axis ticks: full under 10,000, compact above (one style per axis). */
export function moneyAxis(v, maxAbs) {
  if (maxAbs >= 10_000) {
    return fixMinus(nf({ style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(v));
  }
  return fixMinus(nf({ style: 'currency', currency, maximumFractionDigits: maxAbs < 10 ? 2 : 0 }).format(v));
}

export function int(v) {
  if (v == null || !Number.isFinite(v)) return '—';
  return fixMinus(nf({ maximumFractionDigits: 0 }).format(Math.round(v)));
}

export function compact(v) {
  if (v == null || !Number.isFinite(v)) return '—';
  if (Math.abs(v) < 10_000) return int(v);
  return fixMinus(nf({ notation: 'compact', maximumFractionDigits: 1 }).format(v));
}

export function countAxis(v, maxAbs) {
  return maxAbs >= 10_000 ? compact(v) : int(v);
}

export function signedInt(v) {
  if (v == null || !Number.isFinite(v)) return '—';
  return (v > 0 ? '+' : v < 0 ? MINUS : '') + int(Math.abs(v));
}

/** v is a fraction: 0.051 → "5.1%" */
export function pct(v, digits = 1) {
  if (v == null || !Number.isFinite(v)) return '—';
  return fixMinus(nf({ style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v));
}

export function signedPct(v, digits = 1) {
  if (v == null || !Number.isFinite(v)) return '—';
  const body = pct(Math.abs(v), digits);
  return (v > 0.00005 ? '+' : v < -0.00005 ? MINUS : '') + body;
}

/** Percentage-point delta: 0.004 → "+0.4 pts" */
export function signedPp(v, digits = 1) {
  if (v == null || !Number.isFinite(v)) return '—';
  const n = Math.abs(v * 100).toFixed(digits);
  const sign = v * 100 > 0.05 ? '+' : v * 100 < -0.05 ? MINUS : '';
  return `${sign}${n} pts`;
}
