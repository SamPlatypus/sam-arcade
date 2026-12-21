import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, toCSV, parseNumber } from '../src/lib/csv.js';
import { importCSV, exportDatasetCSV, templateCSV } from '../src/data/importer.js';
import { generateSample } from '../src/data/sample.js';
import { aggregate, kpis } from '../src/metrics/engine.js';
import { parseYMD } from '../src/lib/dates.js';
import { stateFromHash, stateToHash, DEFAULT_STATE, sanitizeState } from '../src/state.js';
import { DEFAULT_SETTINGS } from '../src/data/settings.js';

const fees = DEFAULT_SETTINGS.fees;

test('CSV parsing handles quotes, CRLF, BOM and delimiters', () => {
  const rows = parseCSV('﻿a,b,c\r\n"x, y","he said ""hi""",3\r\n\r\n');
  assert.deepEqual(rows, [['a', 'b', 'c'], ['x, y', 'he said "hi"', '3']]);
  assert.deepEqual(parseCSV('a;b\n1,5;2'), [['a', 'b'], ['1,5', '2']]);
  assert.deepEqual(parseCSV(toCSV([['=SUM(A1)', 'ok']])), [["'=SUM(A1)", 'ok']]);
});

test('number parsing', () => {
  assert.equal(parseNumber('$1,234.50'), 1234.5);
  assert.equal(parseNumber('(12.00)'), -12);
  assert.equal(parseNumber('1.234,50'), 1234.5);
  assert.equal(parseNumber('12,5'), 12.5);
  assert.equal(parseNumber(''), null);
  assert.ok(Number.isNaN(parseNumber('abc')));
});

test('template imports cleanly, estimating missing fees', () => {
  const { dataset, summary } = importCSV(templateCSV(), { feeSettings: fees });
  assert.equal(summary.rows, 4);
  assert.equal(summary.apps, 2);
  assert.equal(summary.feesEstimated, 1); // the Google Play row has no fees
  const gp = dataset.dims.platform.findIndex((p) => p.name === 'Google Play');
  const M = dataset.money;
  let gpFees = 0;
  for (let i = 0; i < M.length; i++) if (M.platform[i] === gp && M.stream[i] === 0) gpFees += M.fees[i];
  assert.equal(gpFees, 120 * 0.15);
  assert.ok(dataset.flags.hasSubs);
});

test('import reports bad rows and missing columns', () => {
  assert.throws(() => importCSV('day,amount\n2026-01-01,5', { feeSettings: fees }), /Missing required column: app/);
  const { summary } = importCSV('date,app,gross\n2026-01-01,A,10\nnot-a-date,A,5\n2026-01-02,A,abc\n03/01/2026,A,7', { feeSettings: fees });
  assert.equal(summary.rows, 2);
  assert.equal(summary.skipped, 2);
  assert.match(summary.errors[0], /Line 3/);
  assert.equal(summary.to, '2026-03-01');
});

test('day-first dates are detected from the column', () => {
  const { summary } = importCSV('date,app,gross\n25/12/2025,A,10\n01/02/2026,A,5', { feeSettings: fees });
  assert.equal(summary.from, '2025-12-25');
  assert.equal(summary.to, '2026-02-01');
});

test('export → import round-trips revenue and subscriber metrics', () => {
  const end = parseYMD('2026-12-08');
  const ds = generateSample({ endDay: end });
  const range = { start: end - 59, end };
  const csv = exportDatasetCSV(ds, range);
  const { dataset } = importCSV(csv, { feeSettings: fees });
  const a = kpis(aggregate(ds, { start: range.start + 1, end, gran: 'week' }));
  const b = kpis(aggregate(dataset, { start: range.start + 1, end, gran: 'week' }));
  for (const key of ['gross', 'fees', 'refunds', 'net', 'mrrEnd', 'mrrStart', 'activeEnd', 'newSubs', 'churned', 'newMrr', 'lostMrr', 'installs']) {
    assert.ok(Math.abs(a[key] - b[key]) < 0.05, `${key}: ${a[key]} vs ${b[key]}`);
  }
  assert.ok(Math.abs(a.churnRate - b.churnRate) < 1e-9);
});

test('URL state round-trips and rejects junk', () => {
  const s = { ...DEFAULT_STATE, range: { preset: 'custom', start: parseYMD('2026-01-01'), end: parseYMD('2026-03-31') }, compare: 'yoy', gran: 'week', apps: ['burrow', 'snipbox'], split: 'platform', revMetric: 'gross', sort: { key: 'mrr', dir: 'asc' } };
  const back = stateFromHash(stateToHash(s));
  assert.deepEqual(back, s);
  const junk = stateFromHash('#r=forever&c=sideways&g=hourly&s=planet&o=x');
  assert.deepEqual(junk.range, DEFAULT_STATE.range);
  assert.equal(junk.compare, 'prev');
  assert.equal(junk.gran, 'auto');
  assert.equal(junk.split, 'app');
  const ds = generateSample({ endDay: parseYMD('2026-12-08') });
  assert.equal(sanitizeState({ ...DEFAULT_STATE, apps: ['ghost'] }, ds).apps, null);
  assert.deepEqual(sanitizeState({ ...DEFAULT_STATE, apps: ['ghost', 'burrow'] }, ds).apps, ['burrow']);
});
