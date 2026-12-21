// Derive everything the screen needs from (dataset, state, settings).
// Pure and DOM-free so it can be unit tested in Node.

import {
  resolveRange, comparisonRange, resolveGranularity, granularityAllowed,
  bucketTick, bucketTitle, fmtRange, parseYMD, presetById,
} from './lib/dates.js';
import { aggregate, kpis, breakdown, series, goalProgress, insights, makeFilter, rollingChurn } from './metrics/engine.js';
import { dailyCost as dailyCostOf } from './data/settings.js';

export const SPLIT_LABELS = { app: 'app', platform: 'platform', stream: 'revenue stream' };
export const SPLIT_TITLES = { app: 'App', platform: 'Platform', stream: 'Stream' };

/** Colour follows the entity (dimension order), never its rank. */
export function slotColor(index) {
  return index < 8 ? `var(--s${index + 1})` : 'var(--s-other)';
}

/**
 * Chart series for a dimension: one per entity, folding the tail into
 * "Other" past eight so no ninth hue is ever generated.
 */
export function seriesForDim(keys) {
  const fold = keys.length > 8;
  const series = [];
  const keyToSeries = new Int32Array(keys.length);
  keys.forEach((k, i) => {
    if (fold && i >= 7) {
      if (series.length === 7) series.push({ name: 'Other', color: 'var(--s-other)', keys: [] });
      series[7].keys.push(i);
      keyToSeries[i] = 7;
    } else {
      keyToSeries[i] = series.length;
      series.push({ name: k.name, color: slotColor(i), keys: [i] });
    }
  });
  return { series, keyToSeries };
}

function bucketIndexOf(buckets, day) {
  let lo = 0, hi = buckets.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (day < buckets[mid].start) hi = mid - 1;
    else if (day > buckets[mid].end) lo = mid + 1;
    else return mid;
  }
  return -1;
}

export function compareLabelFor(mode) {
  return mode === 'yoy' ? 'vs same period last year' : 'vs previous period';
}

export function computeView(ds, state, settings) {
  const bounds = { min: ds.minDay, max: ds.maxDay };
  const range = resolveRange(state.range, bounds);
  const gran = resolveGranularity(state.gran, range.days);
  const granAllowed = {
    day: granularityAllowed('day', range.days),
    week: granularityAllowed('week', range.days),
    month: granularityAllowed('month', range.days),
  };
  const comp = comparisonRange(range, state.compare, bounds);
  const filter = makeFilter(ds, state.apps, state.platforms);
  const split = state.split;
  const dailyCost = dailyCostOf(settings);
  const kctx = { dailyCost, taxRate: settings.taxRate || 0 };

  const cur = aggregate(ds, { start: range.start, end: range.end, gran, filter, split });
  const prev = comp ? aggregate(ds, { start: comp.start, end: comp.end, gran, filter, split }) : null;
  const k = kpis(cur, kctx);
  const kp = prev ? kpis(prev, kctx) : null;
  const rows = breakdown(cur, prev);

  let platformRows = rows;
  if (split !== 'platform') {
    const pc = aggregate(ds, { start: range.start, end: range.end, gran, filter, split: 'platform' });
    platformRows = breakdown(pc, null);
  }

  const buckets = cur.buckets.map((b, i) => ({
    ...b,
    tick: bucketTick(b, gran, i === 0),
    title: bucketTitle(b, gran),
  }));

  // Milestones: dataset events + the user's own notes.
  const appIdx = new Set(ds.dims.app.map((_, i) => i).filter((i) => filter.appMask[i]));
  const allEvents = [
    ...ds.events.filter((e) => e.app == null || appIdx.has(e.app)),
    ...(settings.notes || []).map((n) => ({ day: parseYMD(n.date), label: n.label, kind: 'note', app: null })).filter((e) => e.day != null),
  ].sort((a, b) => a.day - b.day);
  const events = allEvents
    .filter((e) => e.day >= range.start && e.day <= range.end)
    .map((e) => ({ ...e, index: bucketIndexOf(cur.buckets, e.day) }));

  const compareLabel = compareLabelFor(state.compare);
  const preset = presetById(range.preset);

  const sparks = {
    net: series(cur, 'net'),
    profit: series(cur, 'profit', kctx),
    mrr: series(cur, 'mrr'),
    netNewMrr: series(cur, 'netNewMrr'),
    growth: series(cur, 'growth'),
    active: series(cur, 'active'),
    churnRate: series(cur, 'churnRate'),
    arpu: series(cur, 'arpu'),
  };

  // Churn per bucket; daily views use a trailing 7-day window.
  let churn;
  if (gran === 'day') {
    const wide = aggregate(ds, { start: Math.max(ds.minDay, range.start - 6), end: range.end, gran: 'day', filter, split });
    const r = rollingChurn(wide, cur, 7);
    churn = { subs: r.subs, mrr: r.mrr, rolling: true };
  } else {
    churn = { subs: series(cur, 'churnRate'), mrr: series(cur, 'mrrChurnRate'), rolling: false };
  }
  sparks.churnRate = churn.subs;

  const view = {
    ds, state, settings, churn,
    bounds, range, comp, gran, granAllowed, filter, split,
    splitLabel: SPLIT_LABELS[split], splitTitle: SPLIT_TITLES[split],
    rangeTitle: preset ? preset.label : 'Custom range',
    rangeText: fmtRange(range.start, range.end),
    compText: comp ? fmtRange(comp.start, comp.end) : null,
    compareLabel,
    cur, prev, k, kp, rows, platformRows, buckets,
    dims: seriesForDim(cur.keys),
    events,
    dailyCost,
    sparks,
    goal: goalProgress(ds, Number(settings.monthlyGoal) || 0),
  };
  view.insights = insights({
    ds, cur, prev, kCur: k, kPrev: kp, rows, platformRows,
    splitLabel: SPLIT_LABELS[split], compareLabel, events,
  });
  return view;
}
