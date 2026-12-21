// The metrics engine: one pass over the fact tables per query, producing
// bucketed series, per-dimension totals and the KPI definitions used by
// every card, chart and table — so all numbers on screen agree.

import { bucketize, startOfMonth, endOfMonth, daysInMonth, fmtDay, fmtDayLong, fmtRange } from '../lib/dates.js';
import { rowAt } from '../data/dataset.js';
import * as fmt from '../lib/format.js';

export const MONTH_DAYS = 30.4375;

const BUCKET_FIELDS = [
  'gross', 'fees', 'refunds', 'net', 'units', 'subsGross', 'subsNet',
  'installs', 'trials', 'trialConv', 'newSubs', 'churned',
  'newMrr', 'expMrr', 'conMrr', 'churnMrr',
  'activeEnd', 'mrrEnd', 'activeDaySum', 'mrrDaySum',
];
const KEY_FIELDS = [
  'gross', 'fees', 'refunds', 'net',
  'installs', 'newSubs', 'churned', 'newMrr', 'expMrr', 'lostMrr',
  'activeStart', 'mrrStart', 'activeEnd', 'mrrEnd', 'activeDaySum', 'mrrDaySum',
];

/** App/platform masks. `apps` / `platforms` are arrays of ids, or null for all. */
export function makeFilter(ds, apps, platforms) {
  const mask = (dim, ids) => {
    const m = new Uint8Array(dim.length);
    if (!ids) m.fill(1);
    else dim.forEach((d, i) => { if (ids.includes(d.id)) m[i] = 1; });
    return m;
  };
  return {
    appMask: mask(ds.dims.app, apps),
    platMask: mask(ds.dims.platform, platforms),
    active: !!(apps || platforms),
  };
}

/**
 * Aggregate [start, end] into buckets of `gran`, split by `split`
 * ('app' | 'platform' | 'stream').
 */
export function aggregate(ds, { start, end, gran, filter, split = 'app' }) {
  filter = filter || makeFilter(ds, null, null);
  const buckets = bucketize(start, end, gran);
  const nb = buckets.length;
  const nDays = end - start + 1;
  const bucketOfDay = new Int32Array(nDays);
  buckets.forEach((b, i) => { for (let d = b.start; d <= b.end; d++) bucketOfDay[d - start] = i; });

  const keys = ds.dims[split];
  const nk = keys.length;
  const B = Object.fromEntries(BUCKET_FIELDS.map((f) => [f, new Float64Array(nb)]));
  const K = Object.fromEntries(KEY_FIELDS.map((f) => [f, new Float64Array(nk)]));
  const splitNet = new Float64Array(nb * nk);
  const splitGross = new Float64Array(nb * nk);
  const dailyNet = new Float64Array(nDays);
  const { appMask, platMask } = filter;
  const subsStream = ds.subsStream;

  // ---- money -------------------------------------------------------------
  const M = ds.money;
  const splitCol = M[split];
  for (let i = rowAt(M, ds, start), iEnd = rowAt(M, ds, end + 1); i < iEnd; i++) {
    if (!appMask[M.app[i]] || !platMask[M.platform[i]]) continue;
    const di = M.day[i] - start;
    const bi = bucketOfDay[di];
    const k = splitCol[i];
    const g = M.gross[i], f = M.fees[i], r = M.refunds[i];
    const net = g - f - r;
    B.gross[bi] += g; B.fees[bi] += f; B.refunds[bi] += r; B.net[bi] += net; B.units[bi] += M.units[i];
    if (M.stream[i] === subsStream) { B.subsGross[bi] += g; B.subsNet[bi] += net; }
    dailyNet[di] += net;
    splitNet[bi * nk + k] += net;
    splitGross[bi * nk + k] += g;
    K.gross[k] += g; K.fees[k] += f; K.refunds[k] += r; K.net[k] += net;
  }

  // ---- activity (flows + carried-forward stocks) -------------------------
  const A = ds.activity;
  const nPlat = ds.dims.platform.length;
  const nCombo = ds.dims.app.length * nPlat;
  const curActive = new Float64Array(nCombo);
  const curMrr = new Float64Array(nCombo);
  const kActive = new Float64Array(nk);
  const kMrr = new Float64Array(nk);
  let totActive = 0, totMrr = 0;
  const keyOf = (a, p) => (split === 'app' ? a : split === 'platform' ? p : subsStream);

  const lookback = Math.max(ds.minDay, start - 62);
  const startKnown = start - 1 >= ds.minDay;
  let activeStart = 0, mrrStart = 0;
  let first = null; // flows on the first day, to back out the opening stock
  let i = rowAt(A, ds, lookback);
  for (let day = lookback; day <= end; day++) {
    const iEnd = rowAt(A, ds, day + 1);
    const inRange = day >= start;
    const bi = inRange ? bucketOfDay[day - start] : -1;
    if (day === start && !startKnown) first = { newSubs: 0, churned: 0, mrrNet: 0, kActive: null, kMrr: null };
    for (; i < iEnd; i++) {
      const a = A.app[i], p = A.platform[i];
      if (!appMask[a] || !platMask[p]) continue;
      const c = a * nPlat + p;
      const k = keyOf(a, p);
      const dA = A.active[i] - curActive[c];
      const dM = A.mrr[i] - curMrr[c];
      curActive[c] = A.active[i];
      curMrr[c] = A.mrr[i];
      totActive += dA; totMrr += dM;
      if (k >= 0) { kActive[k] += dA; kMrr[k] += dM; }
      if (!inRange) continue;
      const lost = A.churnMrr[i] + A.conMrr[i];
      B.installs[bi] += A.installs[i];
      B.trials[bi] += A.trials[i];
      B.trialConv[bi] += A.trialConv[i];
      B.newSubs[bi] += A.newSubs[i];
      B.churned[bi] += A.churned[i];
      B.newMrr[bi] += A.newMrr[i];
      B.expMrr[bi] += A.expMrr[i];
      B.conMrr[bi] += A.conMrr[i];
      B.churnMrr[bi] += A.churnMrr[i];
      if (k >= 0) {
        K.installs[k] += A.installs[i];
        K.newSubs[k] += A.newSubs[i];
        K.churned[k] += A.churned[i];
        K.newMrr[k] += A.newMrr[i];
        K.expMrr[k] += A.expMrr[i];
        K.lostMrr[k] += lost;
      }
      if (first) {
        first.newSubs += A.newSubs[i];
        first.churned += A.churned[i];
        first.mrrNet += A.newMrr[i] + A.expMrr[i] - lost;
      }
    }
    if (day === start - 1) {
      activeStart = totActive; mrrStart = totMrr;
      K.activeStart.set(kActive); K.mrrStart.set(kMrr);
    }
    if (first && day === start) {
      activeStart = totActive - first.newSubs + first.churned;
      mrrStart = totMrr - first.mrrNet;
      K.activeStart.set(kActive); K.mrrStart.set(kMrr);
      first = null;
    }
    if (inRange) {
      B.activeDaySum[bi] += totActive;
      B.mrrDaySum[bi] += totMrr;
      for (let k = 0; k < nk; k++) { K.activeDaySum[k] += kActive[k]; K.mrrDaySum[k] += kMrr[k]; }
      if (day === buckets[bi].end) { B.activeEnd[bi] = totActive; B.mrrEnd[bi] = totMrr; }
    }
  }
  K.activeEnd.set(kActive);
  K.mrrEnd.set(kMrr);

  const T = {};
  for (const f of BUCKET_FIELDS) {
    if (f === 'activeEnd' || f === 'mrrEnd') continue;
    let s = 0;
    for (let b = 0; b < nb; b++) s += B[f][b];
    T[f] = s;
  }
  Object.assign(T, { activeStart, mrrStart, activeEnd: totActive, mrrEnd: totMrr });

  return { start, end, days: nDays, gran, split, keys, buckets, B, K, T, splitNet, splitGross, dailyNet };
}

const safeDiv = (a, b) => (b > 0 && Number.isFinite(a) ? a / b : null);

/** Monthly-normalised rate from a count over `days` against an average base. */
function monthlyRate(count, avgBase, days) {
  const r = safeDiv(count, avgBase);
  return r == null ? null : r * (MONTH_DAYS / days);
}

/** KPI definitions (documented in the README). */
export function kpis(agg, { dailyCost = 0, taxRate = 0 } = {}) {
  const { T, days } = agg;
  const activeAvg = T.activeDaySum / days;
  const mrrAvg = T.mrrDaySum / days;
  const churnRate = monthlyRate(T.churned, activeAvg, days);
  const mrrChurnRate = monthlyRate(T.churnMrr + T.conMrr, mrrAvg, days);
  const growth = T.mrrStart > 0 && T.mrrEnd > 0 ? Math.pow(T.mrrEnd / T.mrrStart, MONTH_DAYS / days) - 1 : null;
  const arpu = safeDiv(T.mrrEnd, T.activeEnd);
  const subsNetRatio = safeDiv(T.subsNet, T.subsGross) ?? safeDiv(T.net, T.gross) ?? 1;
  const ltv = arpu != null && churnRate > 0 ? (arpu * subsNetRatio) / churnRate : null;
  const costs = dailyCost * days;
  const profit = T.net - costs;
  return {
    days,
    gross: T.gross, fees: T.fees, refunds: T.refunds, net: T.net,
    feeRate: safeDiv(T.fees, T.gross),
    refundRate: safeDiv(T.refunds, T.gross),
    avgDailyNet: T.net / days,
    mrrStart: T.mrrStart, mrrEnd: T.mrrEnd, arr: T.mrrEnd * 12,
    netNewMrr: T.mrrEnd - T.mrrStart,
    newMrr: T.newMrr, expMrr: T.expMrr, lostMrr: T.churnMrr + T.conMrr,
    growth,
    activeStart: T.activeStart, activeEnd: T.activeEnd, netSubs: T.activeEnd - T.activeStart,
    newSubs: T.newSubs, churned: T.churned,
    churnRate, mrrChurnRate,
    arpu, ltv, subsNetRatio,
    installs: T.installs, trials: T.trials,
    trialConvRate: safeDiv(T.trialConv, T.trials),
    costs, profit,
    margin: T.net > 0 ? profit / T.net : null,
    taxReserve: Math.max(0, profit) * taxRate,
    takeHome: profit - Math.max(0, profit) * taxRate,
  };
}

/** Relative change, or null when the base is missing/zero. */
export function change(cur, prev) {
  if (cur == null || prev == null || !Number.isFinite(cur) || !Number.isFinite(prev) || prev === 0) return null;
  return (cur - prev) / Math.abs(prev);
}

/** Per-bucket series for sparklines and charts. */
export function series(agg, metric, { dailyCost = 0 } = {}) {
  const { B, buckets, T } = agg;
  const n = buckets.length;
  const out = new Array(n);
  for (let b = 0; b < n; b++) {
    const days = buckets[b].days;
    const prevMrr = b === 0 ? T.mrrStart : B.mrrEnd[b - 1];
    switch (metric) {
      case 'net': out[b] = B.net[b]; break;
      case 'gross': out[b] = B.gross[b]; break;
      case 'profit': out[b] = B.net[b] - dailyCost * days; break;
      case 'mrr': out[b] = B.mrrEnd[b]; break;
      case 'netNewMrr': out[b] = B.mrrEnd[b] - prevMrr; break;
      case 'active': out[b] = B.activeEnd[b]; break;
      case 'arpu': out[b] = B.activeEnd[b] > 0 ? B.mrrEnd[b] / B.activeEnd[b] : null; break;
      case 'churnRate': out[b] = monthlyRate(B.churned[b], B.activeDaySum[b] / days, days); break;
      case 'mrrChurnRate': out[b] = monthlyRate(B.churnMrr[b] + B.conMrr[b], B.mrrDaySum[b] / days, days); break;
      case 'growth': out[b] = prevMrr > 0 && B.mrrEnd[b] > 0 ? Math.pow(B.mrrEnd[b] / prevMrr, MONTH_DAYS / days) - 1 : null; break;
      default: out[b] = B[metric] ? B[metric][b] : null;
    }
  }
  return out;
}

/**
 * Trailing-window monthly churn per bucket (for daily views, where a single
 * day's churn is mostly noise). `wide` must be a daily aggregate that starts
 * `window - 1` days before `agg` where data allows.
 */
export function rollingChurn(wide, agg, window = 7) {
  const offset = agg.start - wide.start;
  const W = wide.B;
  const subs = [], mrr = [];
  for (let b = 0; b < agg.buckets.length; b++) {
    const hi = b + offset;
    const lo = Math.max(0, hi - window + 1);
    let lost = 0, lostMrr = 0, activeSum = 0, mrrSum = 0;
    for (let i = lo; i <= hi; i++) {
      lost += W.churned[i]; lostMrr += W.churnMrr[i] + W.conMrr[i];
      activeSum += W.activeDaySum[i]; mrrSum += W.mrrDaySum[i];
    }
    const days = hi - lo + 1;
    subs.push(monthlyRate(lost, activeSum / days, days));
    mrr.push(monthlyRate(lostMrr, mrrSum / days, days));
  }
  return { subs, mrr };
}

/** Rows for the breakdown table / change drivers. */
export function breakdown(cur, prev) {
  const { K, keys, days, buckets, splitNet } = cur;
  const nk = keys.length, nb = buckets.length;
  const totalNet = cur.T.net;
  const rows = [];
  for (let k = 0; k < nk; k++) {
    const prevNet = prev ? prev.K.net[k] : null;
    const hasAny = K.gross[k] !== 0 || K.activeEnd[k] !== 0 || K.activeDaySum[k] !== 0 || (prevNet != null && prevNet !== 0);
    if (!hasAny) continue;
    const spark = new Array(nb);
    for (let b = 0; b < nb; b++) spark[b] = splitNet[b * nk + k];
    const activeAvg = K.activeDaySum[k] / days;
    rows.push({
      key: k, id: keys[k].id, name: keys[k].name,
      net: K.net[k], gross: K.gross[k], fees: K.fees[k], refunds: K.refunds[k],
      share: totalNet > 0 ? K.net[k] / totalNet : null,
      prevNet,
      delta: prev ? change(K.net[k], prevNet) : null,
      deltaAbs: prev ? K.net[k] - prevNet : null,
      mrr: K.mrrEnd[k] || (K.activeDaySum[k] ? 0 : null),
      active: K.activeEnd[k] || (K.activeDaySum[k] ? 0 : null),
      newSubs: K.newSubs[k],
      churned: K.churned[k],
      churnRate: activeAvg > 0 ? monthlyRate(K.churned[k], activeAvg, days) : null,
      arpu: K.activeEnd[k] > 0 ? K.mrrEnd[k] / K.activeEnd[k] : null,
      installs: K.installs[k],
      spark,
    });
  }
  return rows;
}

/** Monthly goal progress, studio-wide (ignores app/platform filters). */
export function goalProgress(ds, goal) {
  const end = ds.maxDay;
  const mStart = Math.max(startOfMonth(end), ds.minDay);
  const dim = daysInMonth(end);
  const elapsed = end - startOfMonth(end) + 1;
  const mtd = aggregate(ds, { start: mStart, end, gran: 'month' }).T.net;
  const lookStart = Math.max(ds.minDay, end - 27);
  const recent = aggregate(ds, { start: lookStart, end, gran: 'month' });
  const runRate = recent.T.net / recent.days;
  const remaining = dim - elapsed;
  const projected = mtd + runRate * remaining;
  const lmEnd = startOfMonth(end) - 1;
  const lastMonth = lmEnd >= ds.minDay
    ? aggregate(ds, { start: Math.max(ds.minDay, startOfMonth(lmEnd)), end: lmEnd, gran: 'month' }).T.net
    : null;
  const needed = goal > 0 && remaining > 0 ? Math.max(0, goal - mtd) / remaining : null;
  let status = 'none';
  if (goal > 0) status = projected >= goal ? 'good' : projected >= goal * 0.9 ? 'warning' : 'serious';
  return {
    goal, mtd, projected, runRate, elapsed, dim, remaining, lastMonth, needed,
    monthStart: startOfMonth(end), monthEnd: endOfMonth(end), status,
    complete: remaining === 0,
  };
}

/**
 * Plain-language observations. Each item:
 *   { tone: 'good'|'bad'|'info', dir: 'up'|'down'|null, text }
 * Text only (rendered with textContent).
 */
export function insights({ ds, cur, prev, kCur, kPrev, rows, platformRows, splitLabel, compareLabel, events }) {
  const out = [];
  if (prev && kPrev && kPrev.net !== 0) {
    const d = change(kCur.net, kPrev.net);
    const dir = kCur.net >= kPrev.net ? 'up' : 'down';
    out.push({
      tone: dir === 'up' ? 'good' : 'bad', dir,
      text: `Net revenue is ${dir} ${fmt.pct(Math.abs(d))} (${fmt.signedMoney(kCur.net - kPrev.net)}) ${compareLabel}.`,
    });
    const movers = rows.filter((r) => r.deltaAbs != null && Math.abs(r.deltaAbs) >= 1);
    if (movers.length > 1) {
      const up = movers.reduce((a, r) => (r.deltaAbs > (a?.deltaAbs ?? 0) ? r : a), null);
      const down = movers.reduce((a, r) => (r.deltaAbs < (a?.deltaAbs ?? 0) ? r : a), null);
      const parts = [];
      if (up) parts.push(`${up.name} added the most (${fmt.signedMoney(up.deltaAbs)})`);
      if (down) parts.push(`${down.name} fell the most (${fmt.signedMoney(down.deltaAbs)}${down.delta != null ? `, ${fmt.signedPct(down.delta, 0)}` : ''})`);
      if (parts.length) out.push({ tone: 'info', dir: null, text: `By ${splitLabel}: ${parts.join('; ')}.` });
    }
  }
  if (ds.flags.hasChurn && kCur.churnRate != null) {
    if (kPrev?.churnRate != null) {
      const diff = kCur.churnRate - kPrev.churnRate;
      if (Math.abs(diff) >= 0.001) {
        out.push({
          tone: diff < 0 ? 'good' : 'bad', dir: diff < 0 ? 'down' : 'up',
          text: `Subscriber churn ${diff < 0 ? 'improved' : 'worsened'} to ${fmt.pct(kCur.churnRate)}/mo (${fmt.signedPp(diff)}).`,
        });
      }
    }
    const withChurn = (platformRows || []).filter((r) => r.churnRate != null && r.active > 20);
    if (withChurn.length > 1) {
      withChurn.sort((a, b) => b.churnRate - a.churnRate);
      const hi = withChurn[0], lo = withChurn[withChurn.length - 1];
      if (hi.churnRate - lo.churnRate >= 0.01) {
        out.push({ tone: 'info', dir: null, text: `${hi.name} churns fastest: ${fmt.pct(hi.churnRate)}/mo vs ${fmt.pct(lo.churnRate)} on ${lo.name}.` });
      }
    }
  }
  if (cur.days >= 7) {
    let best = 0;
    for (let i = 1; i < cur.dailyNet.length; i++) if (cur.dailyNet[i] > cur.dailyNet[best]) best = i;
    out.push({
      tone: 'info', dir: null,
      text: `Best day: ${fmtDayLong(cur.start + best)}, ${fmt.money(cur.dailyNet[best])} net (average ${fmt.money(kCur.avgDailyNet)}/day).`,
    });
  }
  if (events?.length) {
    const shown = events.slice(-2).map((e) => `${e.label} (${fmtDay(e.day)})`);
    out.push({ tone: 'info', dir: null, text: `In this range: ${shown.join('; ')}${events.length > 2 ? ` and ${events.length - 2} more` : ''}.` });
  }
  return out;
}

export function rangeLabel(r) {
  return fmtRange(r.start, r.end);
}
