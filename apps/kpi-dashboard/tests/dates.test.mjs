import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dayFromParts, toYMD, parseYMD, addMonths, startOfWeek, weekdayOf, resolveRange,
  comparisonRange, bucketize, resolveGranularity, granularityAllowed,
} from '../src/lib/dates.js';

const D = (s) => parseYMD(s);
const bounds = { min: D('2024-01-01'), max: D('2026-12-08') };
const fmt = (r) => r && `${toYMD(r.start)}..${toYMD(r.end)}`;

test('parse / format round trip and validation', () => {
  assert.equal(toYMD(D('2026-02-28')), '2026-02-28');
  assert.equal(parseYMD('2026-02-30'), null);
  assert.equal(parseYMD('2026-13-01'), null);
  assert.equal(parseYMD('nope'), null);
  assert.equal(toYMD(dayFromParts(2024, 2, 29)), '2024-02-29');
});

test('weeks start on Monday', () => {
  assert.equal(weekdayOf(D('2026-12-07')), 1); // Monday
  assert.equal(toYMD(startOfWeek(D('2026-12-13'))), '2026-12-07'); // Sunday → previous Monday
  assert.equal(toYMD(startOfWeek(D('2026-12-07'))), '2026-12-07');
});

test('addMonths clamps the day of month', () => {
  assert.equal(toYMD(addMonths(D('2026-03-31'), -1)), '2026-02-28');
  assert.equal(toYMD(addMonths(D('2024-03-31'), -1)), '2024-02-29');
  assert.equal(toYMD(addMonths(D('2026-01-15'), -13)), '2024-12-15');
});

test('presets resolve against the data end', () => {
  assert.equal(fmt(resolveRange({ preset: '30d' }, bounds)), '2026-11-09..2026-12-08');
  assert.equal(fmt(resolveRange({ preset: 'mtd' }, bounds)), '2026-12-01..2026-12-08');
  assert.equal(fmt(resolveRange({ preset: 'lastmonth' }, bounds)), '2026-11-01..2026-11-30');
  assert.equal(fmt(resolveRange({ preset: 'qtd' }, bounds)), '2026-10-01..2026-12-08');
  assert.equal(fmt(resolveRange({ preset: 'ytd' }, bounds)), '2026-01-01..2026-12-08');
  assert.equal(fmt(resolveRange({ preset: '12m' }, bounds)), '2025-12-09..2026-12-08');
  assert.equal(fmt(resolveRange({ preset: 'all' }, bounds)), '2024-01-01..2026-12-08');
  // custom ranges are clamped and ordered
  assert.equal(fmt(resolveRange({ preset: 'custom', start: D('2027-01-01'), end: D('2023-01-01') }, bounds)), '2024-01-01..2026-12-08');
});

test('last month uses the current month when the data ends on its last day', () => {
  const b = { min: D('2024-01-01'), max: D('2026-11-30') };
  assert.equal(fmt(resolveRange({ preset: 'lastmonth' }, b)), '2026-11-01..2026-11-30');
});

test('comparison windows', () => {
  const r30 = resolveRange({ preset: '30d' }, bounds);
  assert.equal(fmt(comparisonRange(r30, 'prev', bounds)), '2026-10-10..2026-11-08');
  const mtd = resolveRange({ preset: 'mtd' }, bounds);
  assert.equal(fmt(comparisonRange(mtd, 'prev', bounds)), '2026-11-01..2026-11-08');
  const lm = resolveRange({ preset: 'lastmonth' }, bounds);
  assert.equal(fmt(comparisonRange(lm, 'prev', bounds)), '2026-10-01..2026-10-31');
  const qtd = resolveRange({ preset: 'qtd' }, bounds);
  assert.equal(fmt(comparisonRange(qtd, 'prev', bounds)), '2026-07-01..2026-09-08');
  assert.equal(fmt(comparisonRange(r30, 'yoy', bounds)), '2025-11-09..2025-12-08');
  // Feb (28 days) last month compares with all of January
  const feb = resolveRange({ preset: 'custom', start: D('2026-02-01'), end: D('2026-02-28') }, bounds);
  assert.equal(fmt(comparisonRange(feb, 'prev', bounds)), '2026-01-01..2026-01-31');
  assert.equal(comparisonRange(resolveRange({ preset: 'all' }, bounds), 'prev', bounds), null);
  assert.equal(comparisonRange(r30, 'off', bounds), null);
});

test('buckets cover the range exactly and flag partial edges', () => {
  const b = bucketize(D('2026-11-09'), D('2026-12-08'), 'week');
  assert.equal(b[0].start, D('2026-11-09'));
  assert.equal(b.at(-1).end, D('2026-12-08'));
  assert.equal(b.reduce((a, x) => a + x.days, 0), 30);
  for (let i = 1; i < b.length; i++) assert.equal(b[i].start, b[i - 1].end + 1);
  assert.equal(b[0].partial, false); // Nov 9 2026 is a Monday
  assert.equal(b.at(-1).partial, true);
  const m = bucketize(D('2026-01-15'), D('2026-03-10'), 'month');
  assert.deepEqual(m.map((x) => [x.days, x.partial]), [[17, true], [28, false], [10, true]]);
});

test('granularity rules', () => {
  assert.equal(resolveGranularity('auto', 30), 'day');
  assert.equal(resolveGranularity('auto', 90), 'week');
  assert.equal(resolveGranularity('auto', 365), 'month');
  assert.equal(resolveGranularity('day', 365), 'month'); // not allowed → auto
  assert.equal(granularityAllowed('day', 120), true);
  assert.equal(granularityAllowed('day', 121), false);
});
