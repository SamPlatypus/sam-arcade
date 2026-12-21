import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  parseAmount, formatMoney, centsToDecimal, centsToInput, guessCurrency, currencyDecimals,
} from '../js/money.js';
import {
  addMonths, daysInMonth, daysLeftInMonth, isValidISODate, monthsBetween, addDays,
} from '../js/dates.js';
import {
  createInitialState, normalizeState, summarizeMonth, breakdownByCategory, budgetStatus,
  monthlyTrend, goalProgress, groupByDay, filterTransactions, toCSV, validateTransactionInput,
  dailyAllowance, suggestedCategory, sortTransactions,
} from '../js/model.js';
import { buildSampleState } from '../js/sample.js';

let n = 0;
const tx = (type, amount, date, categoryId, note = '') => ({
  id: `t${(n += 1)}`, type, amount, date, categoryId, note,
  createdAt: `${date}T10:00:00.000Z`, updatedAt: `${date}T10:00:00.000Z`,
});

function stateWith(transactions, patch = {}) {
  const s = createInitialState({ locale: 'en-US' });
  s.transactions = sortTransactions(transactions);
  return { ...s, ...patch, settings: { ...s.settings, ...(patch.settings || {}) } };
}

// ---------------------------------------------------------------- money --

test('parseAmount reads the ways people type money', () => {
  assert.equal(parseAmount('12'), 1200);
  assert.equal(parseAmount('12.5'), 1250);
  assert.equal(parseAmount('12,5'), 1250);
  assert.equal(parseAmount('12.34'), 1234);
  assert.equal(parseAmount('1,234.56'), 123456);
  assert.equal(parseAmount('1.234,56'), 123456);
  assert.equal(parseAmount('1,250'), 125000);
  assert.equal(parseAmount('$ 45.00'), 4500);
  assert.equal(parseAmount('12.'), 1200);
  assert.equal(parseAmount('.5'), 50);
  assert.equal(parseAmount('0.005'), 1, 'rounds half up on digits, not floats');
  assert.equal(parseAmount('1.005'), 101);
  assert.ok(Number.isNaN(parseAmount('')));
  assert.ok(Number.isNaN(parseAmount('abc')));
  assert.equal(parseAmount(19.99), 1999);
});

test('formatMoney uses a true minus and optional sign', () => {
  const neg = formatMoney(-1234, { currency: 'USD' });
  assert.ok(neg.includes('−'), neg);
  assert.ok(neg.includes('12.34'));
  assert.ok(formatMoney(500, { currency: 'USD', sign: 'always' }).startsWith('+'));
  assert.ok(!formatMoney(0, { currency: 'USD', sign: 'always' }).startsWith('+'));
  assert.ok(!formatMoney(123456, { currency: 'USD', whole: true }).includes('.'));
  assert.match(formatMoney(1250000, { currency: 'USD', compact: true }), /12\.5K/);
});

test('currency helpers', () => {
  assert.equal(currencyDecimals('JPY'), 0);
  assert.equal(currencyDecimals('USD'), 2);
  assert.equal(centsToDecimal(-123456), '-1234.56');
  assert.equal(centsToDecimal(5), '0.05');
  assert.equal(centsToInput(4500, 'USD'), '45');
  assert.equal(centsToInput(4550, 'USD'), '45.50');
  assert.equal(guessCurrency('en-GB'), 'GBP');
  assert.equal(guessCurrency('de-DE'), 'EUR');
  assert.equal(guessCurrency('xx'), 'USD');
});

// ---------------------------------------------------------------- dates --

test('date helpers handle month edges', () => {
  assert.equal(addMonths('2026-01', -1), '2025-12');
  assert.equal(addMonths('2026-11', 3), '2027-02');
  assert.equal(daysInMonth('2028-02'), 29);
  assert.equal(daysLeftInMonth('2026-11', '2026-11-21'), 10);
  assert.equal(daysLeftInMonth('2026-10', '2026-11-21'), 0);
  assert.equal(daysLeftInMonth('2026-12', '2026-11-21'), 31);
  assert.equal(monthsBetween('2026-11', '2027-02'), 3);
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.ok(isValidISODate('2026-02-28'));
  assert.ok(!isValidISODate('2026-02-30'));
  assert.ok(!isValidISODate('26-2-1'));
});

// ---------------------------------------------------------------- model --

test('summarizeMonth computes the live remaining balance', () => {
  const s = stateWith([
    tx('income', 300000, '2026-11-01', 'salary'),
    tx('expense', 120000, '2026-11-02', 'housing'),
    tx('expense', 4550, '2026-11-05', 'groceries'),
    tx('savings', 50000, '2026-11-15', 'savings'),
    tx('expense', 9999, '2026-10-30', 'dining'),
  ]);
  const m = summarizeMonth(s, '2026-11');
  assert.equal(m.income, 300000);
  assert.equal(m.expense, 124550);
  assert.equal(m.saved, 50000);
  assert.equal(m.remaining, 125450);
  assert.equal(m.rollover, 0);
  assert.equal(m.count, 4);
});

test('carry-over adds earlier months to the balance', () => {
  const s = stateWith([
    tx('income', 100000, '2026-10-01', 'salary'),
    tx('expense', 30000, '2026-10-03', 'groceries'),
    tx('expense', 10000, '2026-11-03', 'groceries'),
  ], { settings: { carryOver: true } });
  const m = summarizeMonth(s, '2026-11');
  assert.equal(m.rollover, 70000);
  assert.equal(m.remaining, 60000);
});

test('dailyAllowance only applies with money left', () => {
  assert.equal(dailyAllowance({ remaining: 10000 }, 10), 1000);
  assert.equal(dailyAllowance({ remaining: -5 }, 10), null);
  assert.equal(dailyAllowance({ remaining: 500 }, 0), null);
});

test('breakdownByCategory ranks categories and tracks last month', () => {
  const s = stateWith([
    tx('expense', 1000, '2026-11-01', 'dining'),
    tx('expense', 5000, '2026-11-02', 'groceries'),
    tx('expense', 2000, '2026-11-03', 'groceries'),
    tx('expense', 3000, '2026-10-03', 'groceries'),
    tx('income', 9000, '2026-11-03', 'salary'),
  ]);
  const b = breakdownByCategory(s, '2026-11');
  assert.equal(b.total, 8000);
  assert.deepEqual(b.rows.map((r) => r.category.id), ['groceries', 'dining']);
  assert.equal(b.rows[0].amount, 7000);
  assert.equal(b.rows[0].prevAmount, 3000);
  assert.equal(b.rows[0].count, 2);
  assert.equal(b.rows[0].share, 7000 / 8000);
});

test('budgetStatus flags warning and over', () => {
  const s = stateWith([
    tx('expense', 9000, '2026-11-02', 'groceries'),
    tx('expense', 12000, '2026-11-02', 'dining'),
    tx('expense', 1000, '2026-11-02', 'transport'),
    tx('expense', 500, '2026-11-02', 'fun'),
  ]);
  s.categories = s.categories.map((c) => ({
    ...c, budget: { groceries: 10000, dining: 10000, transport: 10000 }[c.id] ?? null,
  }));
  const b = budgetStatus(s, '2026-11');
  const by = Object.fromEntries(b.rows.map((r) => [r.category.id, r]));
  assert.equal(by.dining.status, 'over');
  assert.equal(by.groceries.status, 'warning');
  assert.equal(by.transport.status, 'ok');
  assert.equal(b.budgeted, 30000);
  assert.equal(b.unbudgetedSpent, 500);
  assert.equal(b.overCount, 1);
  assert.equal(b.rows[0].category.id, 'dining', 'sorted by how used the budget is');
});

test('monthlyTrend returns consecutive months including empty ones', () => {
  const s = stateWith([
    tx('income', 1000, '2026-09-01', 'salary'),
    tx('expense', 400, '2026-11-01', 'dining'),
  ]);
  const t = monthlyTrend(s, '2026-11', 4);
  assert.deepEqual(t.map((r) => r.key), ['2026-08', '2026-09', '2026-10', '2026-11']);
  assert.equal(t[1].income, 1000);
  assert.equal(t[3].expense, 400);
  assert.equal(t[2].net, 0);
});

test('goalProgress projects a finish date from recent pace', () => {
  const s = stateWith([
    tx('savings', 50000, '2026-09-15', 'savings'),
    tx('savings', 50000, '2026-10-15', 'savings'),
    tx('savings', 50000, '2026-11-15', 'savings'),
  ], {
    goal: { name: 'Trip', icon: '✈️', target: 500000, startingAmount: 100000, deadline: '2027-12-01', createdAt: '' },
  });
  const g = goalProgress(s, '2026-11-21');
  assert.equal(g.saved, 250000);
  assert.equal(g.remaining, 250000);
  assert.equal(g.ratio, 0.5);
  assert.equal(g.thisMonth, 50000);
  assert.ok(g.monthlyPace > 45000 && g.monthlyPace < 60000, String(g.monthlyPace));
  assert.ok(g.projectedDate > '2027-03-01' && g.projectedDate < '2027-05-15', g.projectedDate);
  assert.equal(g.status, 'on-track');
  assert.ok(g.neededPerMonth > 0);
});

test('goalProgress reports behind, complete and no-goal', () => {
  const base = { name: 'Car', icon: '🚗', target: 1000000, startingAmount: 0, deadline: '2027-02-01', createdAt: '' };
  const behind = goalProgress(stateWith([tx('savings', 10000, '2026-11-01', 'savings')], { goal: base }), '2026-11-21');
  assert.equal(behind.status, 'behind');
  const done = goalProgress(stateWith([], { goal: { ...base, startingAmount: 1000000 } }), '2026-11-21');
  assert.equal(done.status, 'complete');
  assert.equal(done.neededPerMonth, 0);
  assert.equal(goalProgress(stateWith([]), '2026-11-21'), null);
});

test('groupByDay groups sorted transactions with a net per day', () => {
  const list = sortTransactions([
    tx('expense', 500, '2026-11-02', 'dining'),
    tx('income', 2000, '2026-11-02', 'salary'),
    tx('expense', 300, '2026-11-01', 'dining'),
  ]);
  const groups = groupByDay(list);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].date, '2026-11-02');
  assert.equal(groups[0].net, 1500);
  assert.equal(groups[1].net, -300);
});

test('filterTransactions searches notes, categories and amounts', () => {
  const s = stateWith([
    tx('expense', 4550, '2026-11-02', 'dining', 'Ramen with Ana'),
    tx('expense', 12000, '2026-11-03', 'groceries', 'Market'),
    tx('income', 300000, '2026-11-01', 'salary', ''),
    tx('expense', 999, '2026-10-01', 'dining', 'Old coffee'),
  ]);
  assert.equal(filterTransactions(s, { query: 'ramen' }).length, 1);
  assert.equal(filterTransactions(s, { query: 'grocer' }).length, 1);
  assert.equal(filterTransactions(s, { query: '45.5' }).length, 1);
  assert.equal(filterTransactions(s, { type: 'income' }).length, 1);
  assert.equal(filterTransactions(s, { categoryId: 'dining' }).length, 2);
  assert.equal(filterTransactions(s, { categoryId: 'dining', month: '2026-11' }).length, 1);
});

test('validateTransactionInput catches bad input', () => {
  const s = stateWith([]);
  const ok = validateTransactionInput({ type: 'expense', amount: 100, date: '2026-11-01', categoryId: 'dining' }, s);
  assert.ok(ok.ok);
  const bad = validateTransactionInput({ type: 'expense', amount: 0, date: '2026-13-01', categoryId: 'salary' }, s);
  assert.ok(!bad.ok);
  assert.ok(bad.errors.amount && bad.errors.date && bad.errors.categoryId);
  assert.ok(validateTransactionInput({ type: 'savings', amount: 1, date: '2026-11-01' }, s).ok);
});

test('suggestedCategory prefers the most used recent category', () => {
  const s = stateWith([
    tx('expense', 100, '2026-11-01', 'dining'),
    tx('expense', 100, '2026-11-02', 'dining'),
    tx('expense', 100, '2026-11-03', 'groceries'),
  ]);
  assert.equal(suggestedCategory(s, 'expense', '2026-11-21'), 'dining');
  assert.equal(suggestedCategory(s, 'income', '2026-11-21'), null);
  assert.equal(suggestedCategory(s, 'savings', '2026-11-21'), 'savings');
});

test('normalizeState repairs and validates imported data', () => {
  const raw = {
    version: 1,
    settings: { currency: 'EUR', theme: 'dark', carryOver: true },
    categories: [{ id: 'food', name: 'Food', icon: '🍕', type: 'expense', color: 3, budget: 20000 }],
    transactions: [
      { id: 'a', type: 'expense', amount: 1234, date: '2026-11-01', categoryId: 'food', note: 'Pizza' },
      { id: 'b', type: 'expense', amount: -5, date: '2026-11-01', categoryId: 'food' },
      { id: 'c', type: 'income', amount: 500, date: 'nope', categoryId: 'food' },
      { id: 'd', type: 'expense', amount: 700, date: '2026-11-02', categoryId: 'missing' },
      { id: 'a', type: 'income', amount: 800, date: '2026-11-03', categoryId: 'food' },
    ],
    goal: { name: 'Bike', target: 90000, startingAmount: 1000, deadline: 'bad' },
  };
  const { state, warnings } = normalizeState(raw);
  assert.equal(state.settings.currency, 'EUR');
  assert.equal(state.transactions.length, 3);
  assert.match(warnings[0], /2 unreadable/);
  const d = state.transactions.find((t) => t.amount === 700);
  assert.equal(d.categoryId, 'other', 'unknown category falls back to Other');
  const dup = state.transactions.find((t) => t.amount === 800);
  assert.notEqual(dup.id, 'a', 'duplicate ids are re-issued');
  assert.equal(dup.categoryId, 'other-in', 'income in an expense category is re-homed');
  assert.ok(state.categories.some((c) => c.id === 'savings'));
  assert.equal(state.goal.deadline, null);
  assert.throws(() => normalizeState({ hello: 1 }));
  assert.throws(() => normalizeState({ version: 99, transactions: [] }), /newer version/);
});

test('normalizeState accepts the export envelope', () => {
  const s = stateWith([tx('expense', 100, '2026-11-01', 'dining')]);
  const { state } = normalizeState({ app: 'budget-planner', exportedAt: 'x', data: JSON.parse(JSON.stringify(s)) });
  assert.equal(state.transactions.length, 1);
});

test('toCSV escapes quotes and neutralises formulas', () => {
  const s = stateWith([
    tx('expense', 1050, '2026-11-01', 'dining', 'Lunch, "fancy"'),
    tx('income', 99, '2026-11-02', 'salary', '=HYPERLINK("x")'),
  ]);
  const csv = toCSV(s);
  const lines = csv.trim().split('\r\n');
  assert.equal(lines[0], 'Date,Type,Category,Amount,Signed amount,Currency,Note');
  assert.ok(lines.some((l) => l.includes('"Lunch, ""fancy"""')));
  assert.ok(lines.some((l) => l.includes(`"'=HYPERLINK(""x"")"`)));
  assert.ok(lines.some((l) => l.includes(',-10.50,')));
});

test('sample data is realistic and internally valid', () => {
  const s = buildSampleState({ today: '2026-11-21', currency: 'USD', locale: 'en-US' });
  const { state, warnings } = normalizeState(JSON.parse(JSON.stringify(s)));
  assert.equal(warnings.length, 0);
  assert.ok(state.transactions.length > 100);
  assert.ok(state.transactions.every((t) => t.date <= '2026-11-21'), 'no future transactions');
  const m = summarizeMonth(state, '2026-10');
  assert.ok(m.income > m.expense, 'sample months end positive');
  assert.ok(goalProgress(state, '2026-11-21').ratio > 0.2);
});
