import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateSample } from '../src/data/sample.js';
import { createDataset, Columns, MONEY_FIELDS, ACTIVITY_FIELDS } from '../src/data/dataset.js';
import { aggregate, kpis, breakdown, makeFilter, goalProgress, series, MONTH_DAYS } from '../src/metrics/engine.js';
import { parseYMD } from '../src/lib/dates.js';

const END = parseYMD('2026-12-08');
const ds = generateSample({ endDay: END });
const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('sample data is deterministic', () => {
  const again = generateSample({ endDay: END });
  assert.equal(again.money.length, ds.money.length);
  assert.deepEqual(Array.from(again.money.gross.slice(0, 500)), Array.from(ds.money.gross.slice(0, 500)));
  // generating further does not change history
  const longer = generateSample({ endDay: END + 40 });
  const n = ds.activity.length;
  assert.deepEqual(Array.from(longer.activity.mrr.slice(0, n)), Array.from(ds.activity.mrr));
});

test('sample data invariants', () => {
  const { money: M, activity: A } = ds;
  for (let i = 0; i < M.length; i++) {
    assert.ok(M.gross[i] > 0 && M.fees[i] >= 0 && M.refunds[i] >= 0);
    assert.ok(M.fees[i] + M.refunds[i] < M.gross[i]);
    if (i) assert.ok(M.day[i] >= M.day[i - 1], 'money sorted by day');
  }
  for (let i = 0; i < A.length; i++) {
    assert.ok(A.active[i] >= 0 && A.mrr[i] >= -0.01, 'stocks never negative');
  }
});

test('MRR movements reconcile with the MRR stock', () => {
  for (const [s, e] of [['2025-01-01', '2025-03-31'], ['2026-11-09', '2026-12-08']]) {
    const agg = aggregate(ds, { start: parseYMD(s), end: parseYMD(e), gran: 'month' });
    const k = kpis(agg);
    close(k.mrrEnd - k.mrrStart, k.newMrr + k.expMrr - k.lostMrr, 0.5);
    close(k.activeEnd - k.activeStart, k.newSubs - k.churned, 0.001);
  }
});

test('buckets, splits and totals agree', () => {
  for (const split of ['app', 'platform', 'stream']) {
    const agg = aggregate(ds, { start: END - 89, end: END, gran: 'week', split });
    const sumBuckets = Array.from(agg.B.net).reduce((a, b) => a + b, 0);
    const sumKeys = Array.from(agg.K.net).reduce((a, b) => a + b, 0);
    const sumSplit = Array.from(agg.splitNet).reduce((a, b) => a + b, 0);
    close(sumBuckets, agg.T.net); close(sumKeys, agg.T.net); close(sumSplit, agg.T.net);
    const daily = Array.from(agg.dailyNet).reduce((a, b) => a + b, 0);
    close(daily, agg.T.net);
    const rows = breakdown(agg, null);
    close(rows.reduce((a, r) => a + (r.share || 0), 0), 1, 1e-9);
  }
  // per-app MRR sums to the total
  const agg = aggregate(ds, { start: END - 29, end: END, gran: 'day', split: 'app' });
  close(Array.from(agg.K.mrrEnd).reduce((a, b) => a + b, 0), agg.T.mrrEnd);
  close(agg.B.mrrEnd.at(-1), agg.T.mrrEnd);
});

test('filters restrict to the chosen apps/platforms', () => {
  const all = aggregate(ds, { start: END - 29, end: END, gran: 'day', split: 'app' });
  const hex = aggregate(ds, { start: END - 29, end: END, gran: 'day', split: 'app', filter: makeFilter(ds, ['hexhopper'], null) });
  const idx = ds.dims.app.findIndex((a) => a.id === 'hexhopper');
  close(hex.T.net, all.K.net[idx]);
  assert.equal(hex.T.mrrEnd, 0, 'the game has no subscriptions');
  const web = aggregate(ds, { start: END - 29, end: END, gran: 'day', split: 'platform', filter: makeFilter(ds, null, ['web']) });
  const widx = ds.dims.platform.findIndex((p) => p.id === 'web');
  close(web.T.net, all.T.net - (all.T.net - web.T.net));
  const byPlat = aggregate(ds, { start: END - 29, end: END, gran: 'day', split: 'platform' });
  close(web.T.net, byPlat.K.net[widx]);
});

// A tiny hand-checked dataset: one app, one platform, 30 days.
function tinyDataset() {
  const money = new Columns(MONEY_FIELDS);
  const act = new Columns(ACTIVITY_FIELDS);
  const start = parseYMD('2026-01-01');
  let active = 100, mrr = 500;
  for (let d = 0; d < 30; d++) {
    const day = start + d;
    money.push({ day, app: 0, platform: 0, stream: 0, gross: 20, fees: 3, refunds: 1, units: 4 });
    const churned = d % 10 === 0 ? 3 : 0; // 9 lost over 30 days
    const added = 1;
    active += added - churned;
    mrr += added * 5 - churned * 5;
    act.push({ day, app: 0, platform: 0, installs: 50, trials: 5, trialConv: 2, newSubs: added, churned, active, mrr, newMrr: added * 5, churnMrr: churned * 5 });
  }
  return createDataset({
    source: 'test', name: 'tiny',
    dims: { app: [{ id: 'a', name: 'A' }], platform: [{ id: 'p', name: 'P' }], stream: [{ id: 'subscriptions', name: 'Subscriptions' }] },
    money, activity: act,
  });
}

test('KPI formulas on a hand-built dataset', () => {
  const t = tinyDataset();
  const agg = aggregate(t, { start: t.minDay, end: t.maxDay, gran: 'week' });
  const k = kpis(agg, { dailyCost: 2, taxRate: 0.25 });
  close(k.gross, 600); close(k.fees, 90); close(k.refunds, 30); close(k.net, 480);
  close(k.feeRate, 0.15);
  // opening stock is backed out of the first day's flows
  assert.equal(k.activeStart, 100);
  close(k.mrrStart, 500);
  assert.equal(k.activeEnd, 121);
  close(k.mrrEnd, 605);
  close(k.growth, Math.pow(605 / 500, MONTH_DAYS / 30) - 1, 1e-9);
  // churn = lost ÷ average active, scaled to a month
  const avgActive = agg.T.activeDaySum / 30;
  close(k.churnRate, (9 / avgActive) * (MONTH_DAYS / 30), 1e-9);
  close(k.arpu, 5);
  close(k.ltv, (5 * (480 / 600)) / k.churnRate, 1e-9);
  close(k.costs, 60); close(k.profit, 420); close(k.taxReserve, 105); close(k.takeHome, 315);
  close(k.trialConvRate, 0.4);
  const netSeries = series(agg, 'net');
  close(netSeries.reduce((a, b) => a + b, 0), 480);
});

test('goal projection uses the 28-day pace', () => {
  const t = tinyDataset(); // 16 net per day through Jan 30
  const g = goalProgress(t, 500);
  close(g.mtd, 480); close(g.runRate, 16);
  close(g.projected, 480 + 16 * 1);
  assert.equal(g.status, 'warning'); // 496 ≥ 90% of 500
  assert.equal(g.remaining, 1);
});
