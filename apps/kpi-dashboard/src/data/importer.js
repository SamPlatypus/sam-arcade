// Turn a CSV export into a dataset.
//
// One row per day × app × platform × revenue stream. Only `date`, `app` and
// `gross` are required; everything else is optional and the dashboard hides
// what the file doesn't provide (e.g. no subscriber columns → no churn).

import { parseCSV, parseNumber, toCSV } from '../lib/csv.js';
import { parseYMD, dayFromParts, toYMD } from '../lib/dates.js';
import { Columns, MONEY_FIELDS, ACTIVITY_FIELDS, createDataset } from './dataset.js';

export const COLUMN_SPEC = [
  { key: 'date', required: true, aliases: ['day', 'transaction_date', 'begin_date'], help: 'YYYY-MM-DD' },
  { key: 'app', required: true, aliases: ['app_name', 'product', 'title', 'project'], help: 'App name' },
  { key: 'platform', aliases: ['store', 'channel', 'source'], help: 'e.g. App Store, Google Play, Web' },
  { key: 'stream', aliases: ['type', 'revenue_type', 'category', 'product_type'], help: 'Subscriptions, In-app & one-time, Ads…' },
  { key: 'gross', required: true, aliases: ['revenue', 'sales', 'amount', 'gross_revenue', 'customer_price'], help: 'Gross sales (what customers paid)' },
  { key: 'fees', aliases: ['commission', 'store_fees', 'fee', 'platform_fees'], help: 'Store / payment fees. Blank = estimated' },
  { key: 'refunds', aliases: ['refund', 'refunded'], help: 'Refunded amount (positive number)' },
  { key: 'units', aliases: ['transactions', 'quantity', 'qty', 'charges'], help: 'Number of charges' },
  { key: 'installs', aliases: ['downloads', 'first_time_downloads', 'signups'], help: 'Installs / sign-ups' },
  { key: 'trials', aliases: ['trial_starts', 'new_trials'], help: 'Trials started' },
  { key: 'trial_conversions', aliases: ['trial_converted', 'conversions'], help: 'Trials converted to paid' },
  { key: 'new_subs', aliases: ['new_subscribers', 'new_subscriptions'], help: 'New paid subscribers' },
  { key: 'churned_subs', aliases: ['cancellations', 'churned', 'churned_subscribers', 'expired'], help: 'Subscribers lost' },
  { key: 'active_subs', aliases: ['active_subscribers', 'subscribers', 'active_subscriptions', 'paid_subscribers'], help: 'Active paid subscribers at end of day' },
  { key: 'mrr', aliases: ['monthly_recurring_revenue'], help: 'MRR at end of day' },
  { key: 'new_mrr', aliases: [], help: 'MRR added by new subscribers' },
  { key: 'expansion_mrr', aliases: ['upgrade_mrr'], help: 'MRR added by upgrades' },
  { key: 'contraction_mrr', aliases: ['downgrade_mrr'], help: 'MRR lost to downgrades' },
  { key: 'churned_mrr', aliases: ['lost_mrr', 'churn_mrr'], help: 'MRR lost to cancellations' },
];

const norm = (h) => String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

function mapHeader(header) {
  const map = {};
  const normalized = header.map(norm);
  for (const spec of COLUMN_SPEC) {
    const names = [spec.key, ...spec.aliases];
    const idx = normalized.findIndex((h) => names.includes(h));
    if (idx >= 0) map[spec.key] = idx;
  }
  return map;
}

/** Day-first or month-first slash dates are detected from the whole column. */
function makeDateParser(samples) {
  let dayFirst = false;
  for (const s of samples) {
    const m = /^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})$/.exec(s.trim());
    if (m && +m[1] > 12) { dayFirst = true; break; }
  }
  return (raw) => {
    const s = String(raw).trim();
    const iso = parseYMD(s.slice(0, 10));
    if (iso != null) return iso;
    const m = /^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})$/.exec(s);
    if (!m) return null;
    let [a, b, y] = [+m[1], +m[2], +m[3]];
    if (y < 100) y += 2000;
    const [mo, d] = dayFirst ? [b, a] : [a, b];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return dayFromParts(y, mo, d);
  };
}

/** Guess store fees for rows that don't state them. */
export function estimateFees(platformName, gross, units, feeSettings) {
  const p = platformName.toLowerCase();
  if (/app ?store|apple|ios|mac/.test(p)) return gross * feeSettings.appStore;
  if (/google|play|android/.test(p)) return gross * feeSettings.googlePlay;
  if (/stripe|web|paddle|lemon|gumroad/.test(p)) return gross * feeSettings.web + (units || 0) * feeSettings.webFixed;
  return 0;
}

const DEFAULT_STREAM = 'Revenue';

/**
 * Parse CSV text into { dataset, summary } or throw an Error with a helpful
 * message. Row-level problems are collected (first 8 shown) rather than
 * aborting on the first bad line.
 */
export function importCSV(text, { feeSettings, fileName = 'import.csv' } = {}) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('The file has no data rows.');
  const header = rows[0];
  const col = mapHeader(header);
  const missing = COLUMN_SPEC.filter((s) => s.required && col[s.key] == null).map((s) => s.key);
  if (missing.length) {
    throw new Error(`Missing required column${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}. Found: ${header.join(', ')}`);
  }
  const parseDate = makeDateParser(rows.slice(1, 200).map((r) => r[col.date] ?? ''));

  const dimIndex = { app: new Map(), platform: new Map(), stream: new Map() };
  const dims = { app: [], platform: [], stream: [] };
  const idOf = (dim, rawName) => {
    const name = String(rawName || '').trim() || (dim === 'platform' ? 'Unspecified' : dim === 'stream' ? DEFAULT_STREAM : 'Unnamed app');
    const key = name.toLowerCase();
    if (!dimIndex[dim].has(key)) {
      dimIndex[dim].set(key, dims[dim].length);
      dims[dim].push({ id: `${dim}-${dims[dim].length}-${norm(name).slice(0, 24)}`, name });
    }
    return dimIndex[dim].get(key);
  };

  const errors = [];
  const money = new Columns(MONEY_FIELDS);
  const activityMap = new Map(); // `${day}|${a}|${p}` → row
  const has = (k) => col[k] != null;
  const num = (r, k) => (has(k) ? parseNumber(r[col[k]]) : null);
  let feesEstimated = 0, used = 0;
  const activityKeys = ['installs', 'trials', 'trial_conversions', 'new_subs', 'churned_subs', 'active_subs', 'mrr', 'new_mrr', 'expansion_mrr', 'contraction_mrr', 'churned_mrr'];
  const anyActivityCols = activityKeys.some(has);

  for (let li = 1; li < rows.length; li++) {
    const r = rows[li];
    const line = li + 1;
    const day = parseDate(r[col.date] ?? '');
    if (day == null) { errors.push(`Line ${line}: can't read date "${r[col.date] ?? ''}"`); continue; }
    const gross = num(r, 'gross');
    if (Number.isNaN(gross)) { errors.push(`Line ${line}: gross "${r[col.gross]}" is not a number`); continue; }
    const a = idOf('app', r[col.app]);
    const p = idOf('platform', has('platform') ? r[col.platform] : '');
    const units = num(r, 'units');
    let fees = num(r, 'fees');
    let refunds = num(r, 'refunds');
    if (Number.isNaN(fees) || Number.isNaN(refunds) || Number.isNaN(units)) {
      errors.push(`Line ${line}: fees/refunds/units must be numbers`); continue;
    }
    if (gross != null && gross !== 0) {
      if (fees == null) { fees = estimateFees(dims.platform[p].name, gross, units, feeSettings); feesEstimated++; }
      const s = idOf('stream', has('stream') ? r[col.stream] : '');
      money.push({
        day, app: a, platform: p, stream: s,
        gross, fees: Math.abs(fees), refunds: Math.abs(refunds || 0), units: units || 0,
      });
    }
    if (anyActivityCols) {
      const key = `${day}|${a}|${p}`;
      let act = activityMap.get(key);
      if (!act) {
        act = { day, app: a, platform: p, installs: 0, trials: 0, trialConv: 0, newSubs: 0, churned: 0, active: 0, mrr: 0, newMrr: 0, expMrr: 0, conMrr: 0, churnMrr: 0 };
        activityMap.set(key, act);
      }
      const add = (field, k) => { const v = num(r, k); if (v != null && !Number.isNaN(v)) act[field] += Math.abs(v); };
      add('installs', 'installs'); add('trials', 'trials'); add('trialConv', 'trial_conversions');
      add('newSubs', 'new_subs'); add('churned', 'churned_subs'); add('active', 'active_subs');
      add('mrr', 'mrr'); add('newMrr', 'new_mrr'); add('expMrr', 'expansion_mrr');
      add('conMrr', 'contraction_mrr'); add('churnMrr', 'churned_mrr');
    }
    used++;
  }

  if (!used) throw new Error(`No usable rows. ${errors.slice(0, 3).join(' · ')}`);
  const activity = new Columns(ACTIVITY_FIELDS);
  for (const act of activityMap.values()) activity.push(act);
  if (!money.length && !activity.length) throw new Error('No revenue or subscriber values found.');

  const dataset = createDataset({
    source: 'import',
    name: fileName.replace(/\.[^.]+$/, '') || 'Imported data',
    dims, money, activity, events: [],
  });

  return {
    dataset,
    summary: {
      rows: used,
      skipped: errors.length,
      errors: errors.slice(0, 8),
      apps: dims.app.length,
      platforms: dims.platform.length,
      streams: dims.stream.length,
      from: toYMD(dataset.minDay),
      to: toYMD(dataset.maxDay),
      feesEstimated,
      columns: Object.keys(col),
    },
  };
}

export function templateCSV() {
  return toCSV([
    ['date', 'app', 'platform', 'stream', 'gross', 'fees', 'refunds', 'units', 'installs', 'trials', 'trial_conversions', 'new_subs', 'churned_subs', 'active_subs', 'mrr', 'new_mrr', 'churned_mrr'],
    ['2026-11-01', 'My App', 'App Store', 'Subscriptions', '412.50', '61.88', '4.99', '96', '180', '22', '9', '11', '6', '1240', '3720.00', '37.40', '19.95'],
    ['2026-11-01', 'My App', 'App Store', 'In-app & one-time', '74.85', '11.23', '', '15', '', '', '', '', '', '', '', '', ''],
    ['2026-11-01', 'My App', 'Google Play', 'Subscriptions', '120.00', '', '', '30', '95', '8', '2', '3', '2', '380', '1140.00', '9.97', '6.98'],
    ['2026-11-01', 'My Game', 'Google Play', 'Ads', '38.20', '0', '', '', '410', '', '', '', '', '', '', '', ''],
  ]);
}

/**
 * Daily rows for the current slice, in the import format, so an export can
 * be edited in a spreadsheet and imported again. Subscriber columns ride on
 * the subscription row of each day × app × platform.
 */
export function exportDatasetCSV(ds, { start, end, filter }) {
  const header = ['date', 'app', 'platform', 'stream', 'gross', 'fees', 'refunds', 'net', 'units',
    'installs', 'trials', 'trial_conversions', 'new_subs', 'churned_subs', 'active_subs',
    'mrr', 'new_mrr', 'expansion_mrr', 'contraction_mrr', 'churned_mrr'];
  const keep = (a, p) => !filter || (filter.appMask[a] && filter.platMask[p]);
  const A = ds.activity, M = ds.money;
  const acts = new Map();
  for (let i = 0; i < A.length; i++) {
    const d = A.day[i];
    if (d < start || d > end || !keep(A.app[i], A.platform[i])) continue;
    acts.set(`${d}|${A.app[i]}|${A.platform[i]}`, i);
  }
  const actCells = (i) => i == null ? Array(11).fill('') : [
    A.installs[i], A.trials[i], A.trialConv[i], A.newSubs[i], A.churned[i], A.active[i],
    A.mrr[i].toFixed(2), A.newMrr[i].toFixed(2), A.expMrr[i].toFixed(2), A.conMrr[i].toFixed(2), A.churnMrr[i].toFixed(2),
  ];
  const lines = [];
  const name = (dim, i) => ds.dims[dim][i]?.name ?? '';
  for (let i = 0; i < M.length; i++) {
    const d = M.day[i];
    if (d < start || d > end || !keep(M.app[i], M.platform[i])) continue;
    const key = `${d}|${M.app[i]}|${M.platform[i]}`;
    let ai = null;
    if (acts.has(key) && (M.stream[i] === ds.subsStream || ds.subsStream < 0)) { ai = acts.get(key); acts.delete(key); }
    const net = M.gross[i] - M.fees[i] - M.refunds[i];
    lines.push([d, [toYMD(d), name('app', M.app[i]), name('platform', M.platform[i]), name('stream', M.stream[i]),
      M.gross[i].toFixed(2), M.fees[i].toFixed(2), M.refunds[i].toFixed(2), net.toFixed(2), M.units[i], ...actCells(ai)]]);
  }
  for (const [key, ai] of acts) {
    const [d, a, p] = key.split('|').map(Number);
    lines.push([d, [toYMD(d), name('app', a), name('platform', p), '', '0', '0', '0', '0', '0', ...actCells(ai)]]);
  }
  lines.sort((x, y) => x[0] - y[0]);
  return toCSV([header, ...lines.map((l) => l[1])]);
}
