// Columnar, day-sorted fact tables. Two tables cover everything the
// dashboard shows:
//
//   money    — one row per (day, app, platform, stream): gross, fees, refunds, units
//   activity — one row per (day, app, platform): installs, trials, subscriber
//              flows and end-of-day stocks (active subs, MRR)
//
// Typed arrays keep ~30k rows small and fast to scan on a phone, and
// `offsets` lets the engine jump straight to the first row of any day.

export const MONEY_FIELDS = ['day', 'app', 'platform', 'stream', 'gross', 'fees', 'refunds', 'units'];
export const ACTIVITY_FIELDS = [
  'day', 'app', 'platform',
  'installs', 'trials', 'trialConv',
  'newSubs', 'churned', 'active',
  'mrr', 'newMrr', 'expMrr', 'conMrr', 'churnMrr',
];

const INDEX_FIELDS = new Set(['app', 'platform', 'stream']);

/** Row collector used by the sample generator and the CSV importer. */
export class Columns {
  constructor(fields) {
    this.fields = fields;
    this.data = Object.fromEntries(fields.map((f) => [f, []]));
    this.length = 0;
  }
  push(row) {
    for (const f of this.fields) this.data[f].push(row[f] ?? 0);
    this.length++;
  }
}

function toTable(cols, fields) {
  const n = cols.length;
  const days = cols.data.day;
  let sorted = true;
  for (let i = 1; i < n; i++) if (days[i] < days[i - 1]) { sorted = false; break; }
  const order = sorted ? null : Array.from({ length: n }, (_, i) => i).sort((a, b) => days[a] - days[b] || a - b);
  const table = { length: n };
  for (const f of fields) {
    const Type = f === 'day' ? Int32Array : INDEX_FIELDS.has(f) ? Uint16Array : Float64Array;
    const src = cols.data[f];
    const arr = new Type(n);
    for (let i = 0; i < n; i++) arr[i] = src[order ? order[i] : i];
    table[f] = arr;
  }
  return table;
}

function buildOffsets(table, minDay, maxDay) {
  const span = maxDay - minDay + 2;
  const off = new Int32Array(Math.max(span, 1));
  let r = 0;
  for (let d = 0; d < span; d++) {
    while (r < table.length && table.day[r] < minDay + d) r++;
    off[d] = r;
  }
  table.offsets = off;
}

/** Index of the first row whose day is >= `day`. */
export function rowAt(table, ds, day) {
  if (day <= ds.minDay) return 0;
  if (day > ds.maxDay) return table.length;
  return table.offsets[day - ds.minDay];
}

function anyNonZero(arr) {
  for (let i = 0; i < arr.length; i++) if (arr[i] !== 0) return true;
  return false;
}

/**
 * Build a dataset.
 * dims: { app: [{id, name}], platform: [...], stream: [...] }
 * money / activity: Columns instances, or plain { field: array } objects with `length`
 */
export function createDataset({ source, name, dims, money, activity, events = [], generatedAt = null }) {
  const moneyTable = toTable(money, MONEY_FIELDS);
  const activityTable = toTable(activity, ACTIVITY_FIELDS);
  let minDay = Infinity, maxDay = -Infinity;
  for (const t of [moneyTable, activityTable]) {
    if (t.length) {
      minDay = Math.min(minDay, t.day[0]);
      maxDay = Math.max(maxDay, t.day[t.length - 1]);
    }
  }
  if (!Number.isFinite(minDay)) throw new Error('The dataset has no rows.');
  buildOffsets(moneyTable, minDay, maxDay);
  buildOffsets(activityTable, minDay, maxDay);

  const subsStream = dims.stream.findIndex((s) => s.id === 'subscriptions' || /subscri/i.test(s.name));

  return {
    source, name, dims, events, generatedAt,
    minDay, maxDay,
    money: moneyTable,
    activity: activityTable,
    subsStream,
    flags: {
      hasSubs: anyNonZero(activityTable.active) || anyNonZero(activityTable.mrr),
      hasMovements: anyNonZero(activityTable.newMrr) || anyNonZero(activityTable.churnMrr),
      hasChurn: anyNonZero(activityTable.churned),
      hasTrials: anyNonZero(activityTable.trials),
      hasInstalls: anyNonZero(activityTable.installs),
    },
  };
}

/** Plain-object snapshot for IndexedDB (typed arrays survive structured clone). */
export function serializeDataset(ds) {
  const pick = (t, fields) => ({ length: t.length, data: Object.fromEntries(fields.map((f) => [f, t[f]])) });
  return {
    v: 1, source: ds.source, name: ds.name, dims: ds.dims, events: ds.events,
    money: pick(ds.money, MONEY_FIELDS),
    activity: pick(ds.activity, ACTIVITY_FIELDS),
  };
}

export function deserializeDataset(obj) {
  if (!obj || obj.v !== 1) return null;
  return createDataset({
    source: obj.source, name: obj.name, dims: obj.dims, events: obj.events || [],
    money: obj.money, activity: obj.activity,
  });
}
