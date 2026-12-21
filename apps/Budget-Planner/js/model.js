// Pure data model: defaults, validation, migration and every number the UI
// shows. Nothing in here touches the DOM or storage, so it is unit-tested
// directly with `node --test`.

import { MAX_AMOUNT, centsToDecimal, guessCurrency } from './money.js';
import {
  isValidISODate, monthKey, addMonths, daysBetween, addDays, parseISODate, toISODate,
} from './dates.js';

export const SCHEMA_VERSION = 1;
export const TYPES = ['expense', 'income', 'savings'];
export const SAVINGS_CATEGORY_ID = 'savings';
export const COLOR_SLOTS = 8;
export const NOTE_MAX = 120;
export const NAME_MAX = 32;

export const DEFAULT_CATEGORIES = [
  { id: 'housing', name: 'Housing', icon: '🏠', type: 'expense', color: 6 },
  { id: 'groceries', name: 'Groceries', icon: '🛒', type: 'expense', color: 2 },
  { id: 'dining', name: 'Dining out', icon: '🍜', type: 'expense', color: 1 },
  { id: 'transport', name: 'Transport', icon: '🚌', type: 'expense', color: 0 },
  { id: 'utilities', name: 'Utilities', icon: '💡', type: 'expense', color: 3 },
  { id: 'health', name: 'Health', icon: '🩺', type: 'expense', color: 7 },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', type: 'expense', color: 4 },
  { id: 'fun', name: 'Entertainment', icon: '🎬', type: 'expense', color: 5 },
  { id: 'subscriptions', name: 'Subscriptions', icon: '📱', type: 'expense', color: 0 },
  { id: 'travel', name: 'Travel', icon: '✈️', type: 'expense', color: 2 },
  { id: 'gifts', name: 'Gifts', icon: '🎁', type: 'expense', color: 4 },
  { id: 'other', name: 'Other', icon: '📦', type: 'expense', color: 7 },
  { id: 'salary', name: 'Salary', icon: '💼', type: 'income', color: 2 },
  { id: 'freelance', name: 'Freelance', icon: '💻', type: 'income', color: 0 },
  { id: 'investments', name: 'Investments', icon: '📈', type: 'income', color: 6 },
  { id: 'gifts-in', name: 'Gifts received', icon: '🎉', type: 'income', color: 4 },
  { id: 'other-in', name: 'Other income', icon: '💰', type: 'income', color: 3 },
  { id: SAVINGS_CATEGORY_ID, name: 'Savings', icon: '🐷', type: 'savings', color: 6, system: true },
];

export const FALLBACK_CATEGORY = {
  id: '__none__', name: 'Uncategorized', icon: '❔', type: 'expense', color: -1,
};

let idCounter = 0;
export function uid(prefix = 't') {
  idCounter = (idCounter + 1) % 1e6;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${rand}`;
}

export function createInitialState({ locale = 'en-US', now = new Date() } = {}) {
  return {
    version: SCHEMA_VERSION,
    settings: { currency: guessCurrency(locale), theme: 'system', carryOver: false },
    categories: DEFAULT_CATEGORIES.map((c) => ({ budget: null, ...c })),
    transactions: [],
    goal: null,
    meta: { createdAt: now.toISOString(), onboarded: false },
  };
}

// ---------------------------------------------------------------------------
// Validation & migration
// ---------------------------------------------------------------------------

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const cleanText = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const isAmount = (v) => Number.isInteger(v) && v > 0 && v <= MAX_AMOUNT;

function normalizeCategory(raw) {
  if (!isObj(raw)) return null;
  const id = cleanText(raw.id, 64);
  const type = TYPES.includes(raw.type) ? raw.type : null;
  const name = cleanText(raw.name, NAME_MAX);
  if (!id || !type || !name) return null;
  const color = Number.isInteger(raw.color) && raw.color >= 0 && raw.color < COLOR_SLOTS ? raw.color : 0;
  const budget = type === 'expense' && isAmount(raw.budget) ? raw.budget : null;
  const icon = cleanText(raw.icon, 16) || (type === 'income' ? '💰' : '📦');
  const cat = { id, name, icon, type, color, budget };
  if (id === SAVINGS_CATEGORY_ID) cat.system = true;
  return cat;
}

export function normalizeTransaction(raw, categoryIds) {
  if (!isObj(raw)) return null;
  const type = TYPES.includes(raw.type) ? raw.type : null;
  const amount = typeof raw.amount === 'number' ? Math.round(raw.amount) : NaN;
  if (!type || !isAmount(amount) || !isValidISODate(raw.date)) return null;
  let categoryId = type === 'savings' ? SAVINGS_CATEGORY_ID : cleanText(raw.categoryId, 64);
  if (categoryIds && !categoryIds.has(categoryId)) {
    categoryId = type === 'income' ? 'other-in' : 'other';
    if (!categoryIds.has(categoryId)) categoryId = FALLBACK_CATEGORY.id;
  }
  const now = new Date().toISOString();
  return {
    id: cleanText(raw.id, 64) || uid(),
    type,
    amount,
    categoryId,
    date: raw.date,
    note: cleanText(raw.note, NOTE_MAX),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

function normalizeGoal(raw) {
  if (!isObj(raw)) return null;
  const target = Math.round(Number(raw.target));
  if (!isAmount(target)) return null;
  const starting = Math.round(Number(raw.startingAmount));
  return {
    name: cleanText(raw.name, NAME_MAX) || 'Savings goal',
    icon: cleanText(raw.icon, 16) || '🎯',
    target,
    startingAmount: Number.isInteger(starting) && starting >= 0 && starting <= MAX_AMOUNT ? starting : 0,
    deadline: isValidISODate(raw.deadline) ? raw.deadline : null,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

/**
 * Turn anything (saved state, an imported backup, an older schema) into a
 * valid state. Invalid rows are dropped and counted in `warnings`.
 */
export function normalizeState(raw, { locale } = {}) {
  if (!isObj(raw)) throw new Error('This file is not a Budget Planner backup.');
  if (raw.app === 'budget-planner' && isObj(raw.data)) raw = raw.data; // export envelope
  if (typeof raw.version === 'number' && raw.version > SCHEMA_VERSION) {
    throw new Error('This backup was made by a newer version of the app.');
  }
  if (!Array.isArray(raw.transactions) && !Array.isArray(raw.categories)) {
    throw new Error('This file is not a Budget Planner backup.');
  }
  const base = createInitialState({ locale });
  const warnings = [];

  const settingsIn = isObj(raw.settings) ? raw.settings : {};
  const settings = {
    currency: /^[A-Z]{3}$/.test(settingsIn.currency) ? settingsIn.currency : base.settings.currency,
    theme: ['system', 'light', 'dark'].includes(settingsIn.theme) ? settingsIn.theme : 'system',
    carryOver: settingsIn.carryOver === true,
  };

  let categories = Array.isArray(raw.categories)
    ? raw.categories.map(normalizeCategory).filter(Boolean)
    : base.categories;
  // de-duplicate ids, keep first
  const seen = new Set();
  categories = categories.filter((c) => (seen.has(c.id) ? false : seen.add(c.id)));
  if (!seen.has(SAVINGS_CATEGORY_ID)) {
    categories.push({ ...DEFAULT_CATEGORIES.find((c) => c.id === SAVINGS_CATEGORY_ID), budget: null });
  }
  for (const fallback of ['other', 'other-in']) {
    if (!categories.some((c) => c.id === fallback)) {
      categories.push({ budget: null, ...DEFAULT_CATEGORIES.find((c) => c.id === fallback) });
    }
  }
  const categoryIds = new Set(categories.map((c) => c.id));

  const txIn = Array.isArray(raw.transactions) ? raw.transactions : [];
  const txIds = new Set();
  const transactions = [];
  for (const row of txIn) {
    const tx = normalizeTransaction(row, categoryIds);
    if (!tx) continue;
    if (txIds.has(tx.id)) tx.id = uid();
    txIds.add(tx.id);
    // A category of the wrong kind (e.g. an income tx in an expense category) gets re-homed.
    const cat = categories.find((c) => c.id === tx.categoryId);
    if (cat && cat.type !== tx.type) tx.categoryId = tx.type === 'income' ? 'other-in' : tx.type === 'savings' ? SAVINGS_CATEGORY_ID : 'other';
    transactions.push(tx);
  }
  const dropped = txIn.length - transactions.length;
  if (dropped > 0) warnings.push(`${dropped} unreadable transaction${dropped === 1 ? ' was' : 's were'} skipped.`);

  const meta = isObj(raw.meta) ? raw.meta : {};
  const state = {
    version: SCHEMA_VERSION,
    settings,
    categories,
    transactions: sortTransactions(transactions),
    goal: normalizeGoal(raw.goal),
    meta: {
      createdAt: typeof meta.createdAt === 'string' ? meta.createdAt : base.meta.createdAt,
      onboarded: meta.onboarded !== false || transactions.length > 0,
    },
  };
  return { state, warnings };
}

/** Validate what the transaction form produced. */
export function validateTransactionInput(input, state) {
  const errors = {};
  if (!TYPES.includes(input.type)) errors.type = 'Choose expense, income or savings.';
  if (!Number.isInteger(input.amount) || input.amount <= 0) errors.amount = 'Enter an amount above zero.';
  else if (input.amount > MAX_AMOUNT) errors.amount = 'That amount is too large.';
  if (!isValidISODate(input.date)) errors.date = 'Pick a valid date.';
  if (input.type !== 'savings') {
    const cat = state.categories.find((c) => c.id === input.categoryId);
    if (!cat || cat.type !== input.type) errors.categoryId = 'Pick a category.';
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function sortTransactions(list) {
  return [...list].sort((a, b) => (a.date === b.date
    ? (b.createdAt > a.createdAt ? 1 : b.createdAt < a.createdAt ? -1 : 0)
    : a.date < b.date ? 1 : -1));
}

// ---------------------------------------------------------------------------
// Derived numbers
// ---------------------------------------------------------------------------

export function categoryMap(state) {
  return new Map(state.categories.map((c) => [c.id, c]));
}

export function getCategory(state, id, map) {
  return (map || categoryMap(state)).get(id) || FALLBACK_CATEGORY;
}

export function inMonth(tx, key) {
  return tx.date.startsWith(key);
}

/** Signed effect of a transaction on the spendable balance. */
export function balanceEffect(tx) {
  return tx.type === 'income' ? tx.amount : -tx.amount;
}

export function summarizeMonth(state, key) {
  let income = 0;
  let expense = 0;
  let saved = 0;
  let count = 0;
  let rollover = 0;
  const start = `${key}-01`;
  for (const tx of state.transactions) {
    if (inMonth(tx, key)) {
      count += 1;
      if (tx.type === 'income') income += tx.amount;
      else if (tx.type === 'expense') expense += tx.amount;
      else saved += tx.amount;
    } else if (state.settings.carryOver && tx.date < start) {
      rollover += balanceEffect(tx);
    }
  }
  const remaining = rollover + income - expense - saved;
  return { key, income, expense, saved, rollover, remaining, net: income - expense - saved, count };
}

/** How much can be spent per remaining day, or null when it doesn't apply. */
export function dailyAllowance(summary, daysLeft) {
  if (!daysLeft || summary.remaining <= 0) return null;
  return Math.floor(summary.remaining / daysLeft);
}

/**
 * Totals per category for a month, largest first. Includes the previous
 * month's amount so the UI can show movement.
 */
export function breakdownByCategory(state, key, type = 'expense') {
  const map = categoryMap(state);
  const prevKey = addMonths(key, -1);
  const rows = new Map();
  let total = 0;
  for (const tx of state.transactions) {
    if (tx.type !== type) continue;
    const isCurrent = inMonth(tx, key);
    const isPrev = inMonth(tx, prevKey);
    if (!isCurrent && !isPrev) continue;
    let row = rows.get(tx.categoryId);
    if (!row) {
      row = { category: getCategory(state, tx.categoryId, map), amount: 0, prevAmount: 0, count: 0 };
      rows.set(tx.categoryId, row);
    }
    if (isCurrent) {
      row.amount += tx.amount;
      row.count += 1;
      total += tx.amount;
    } else {
      row.prevAmount += tx.amount;
    }
  }
  const list = [...rows.values()]
    .filter((r) => r.amount > 0)
    .map((r) => ({ ...r, share: total ? r.amount / total : 0 }))
    .sort((a, b) => b.amount - a.amount || a.category.name.localeCompare(b.category.name));
  return { total, rows: list };
}

export const BUDGET_WARNING_RATIO = 0.85;

export function budgetStatus(state, key) {
  const spentBy = new Map();
  for (const tx of state.transactions) {
    if (tx.type === 'expense' && inMonth(tx, key)) {
      spentBy.set(tx.categoryId, (spentBy.get(tx.categoryId) || 0) + tx.amount);
    }
  }
  const rows = state.categories
    .filter((c) => c.type === 'expense' && c.budget > 0)
    .map((category) => {
      const spent = spentBy.get(category.id) || 0;
      const ratio = spent / category.budget;
      const status = ratio > 1 ? 'over' : ratio >= BUDGET_WARNING_RATIO ? 'warning' : 'ok';
      return { category, budget: category.budget, spent, left: category.budget - spent, ratio, status };
    })
    .sort((a, b) => b.ratio - a.ratio);
  const budgeted = rows.reduce((s, r) => s + r.budget, 0);
  const spentInBudgets = rows.reduce((s, r) => s + r.spent, 0);
  let totalSpent = 0;
  for (const v of spentBy.values()) totalSpent += v;
  return {
    rows,
    budgeted,
    spentInBudgets,
    unbudgetedSpent: totalSpent - spentInBudgets,
    overCount: rows.filter((r) => r.status === 'over').length,
  };
}

export function monthlyTrend(state, endKey, count = 6) {
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) keys.push(addMonths(endKey, -i));
  const byKey = new Map(keys.map((k) => [k, { key: k, income: 0, expense: 0, saved: 0 }]));
  for (const tx of state.transactions) {
    const row = byKey.get(monthKey(tx.date));
    if (!row) continue;
    if (tx.type === 'income') row.income += tx.amount;
    else if (tx.type === 'expense') row.expense += tx.amount;
    else row.saved += tx.amount;
  }
  return keys.map((k) => {
    const r = byKey.get(k);
    return { ...r, net: r.income - r.expense - r.saved };
  });
}

/** Everything the savings-goal screen needs. */
export function goalProgress(state, today) {
  const goal = state.goal;
  if (!goal) return null;
  let contributed = 0;
  let thisMonth = 0;
  let firstDate = null;
  const curKey = monthKey(today);
  // Pace: average saved per month over the last three calendar months
  // (fewer if saving started more recently, so a new goal isn't judged unfairly).
  const windowKeys = [addMonths(curKey, -2), addMonths(curKey, -1), curKey];
  const recentByMonth = new Map(windowKeys.map((k) => [k, 0]));
  let contributionCount = 0;
  for (const tx of state.transactions) {
    if (tx.type !== 'savings') continue;
    contributionCount += 1;
    contributed += tx.amount;
    if (!firstDate || tx.date < firstDate) firstDate = tx.date;
    if (inMonth(tx, curKey)) thisMonth += tx.amount;
    const k = monthKey(tx.date);
    if (recentByMonth.has(k) && tx.date <= today) recentByMonth.set(k, recentByMonth.get(k) + tx.amount);
  }
  const saved = goal.startingAmount + contributed;
  const remaining = Math.max(goal.target - saved, 0);
  const ratio = goal.target ? saved / goal.target : 0;
  const complete = saved >= goal.target;

  const activeKeys = firstDate ? windowKeys.filter((k) => k >= monthKey(firstDate)) : [];
  const recent = activeKeys.reduce((sum, k) => sum + recentByMonth.get(k), 0);
  const monthlyPace = activeKeys.length ? Math.round(recent / activeKeys.length) : 0;

  let daysLeft = null;
  let monthsLeft = null;
  let neededPerMonth = null;
  if (goal.deadline) {
    daysLeft = daysBetween(today, goal.deadline);
    monthsLeft = Math.max(daysLeft / 30.44, 0);
    neededPerMonth = complete ? 0 : daysLeft > 0 ? Math.ceil(remaining / Math.max(monthsLeft, 1)) : remaining;
  }

  let projectedDate = null;
  if (!complete && monthlyPace > 0) {
    const days = Math.ceil((remaining / monthlyPace) * 30.44);
    projectedDate = addDays(today, days);
  }

  let status = 'none';
  if (complete) status = 'complete';
  else if (goal.deadline && daysLeft < 0) status = 'overdue';
  else if (goal.deadline && projectedDate) status = projectedDate <= goal.deadline ? 'on-track' : 'behind';
  else if (goal.deadline) status = 'behind';

  return {
    goal, saved, contributed, remaining, ratio, complete, thisMonth, monthlyPace,
    daysLeft, monthsLeft, neededPerMonth, projectedDate, status, contributionCount,
  };
}

/** Group a (sorted) list of transactions into days with totals. */
export function groupByDay(list) {
  const groups = [];
  let current = null;
  for (const tx of list) {
    if (!current || current.date !== tx.date) {
      current = { date: tx.date, items: [], net: 0 };
      groups.push(current);
    }
    current.items.push(tx);
    current.net += balanceEffect(tx);
  }
  return groups;
}

export function filterTransactions(state, { query = '', type = 'all', categoryId = null, month = null } = {}) {
  const map = categoryMap(state);
  const q = query.trim().toLowerCase();
  const qDigits = q.replace(/[^\d.]/g, '');
  return state.transactions.filter((tx) => {
    if (month && !inMonth(tx, month)) return false;
    if (type !== 'all' && tx.type !== type) return false;
    if (categoryId && tx.categoryId !== categoryId) return false;
    if (!q) return true;
    const cat = getCategory(state, tx.categoryId, map);
    if (tx.note.toLowerCase().includes(q) || cat.name.toLowerCase().includes(q)) return true;
    return qDigits.length > 0 && qDigits === q && centsToDecimal(tx.amount).includes(qDigits);
  });
}

/** The category used most in the last 60 days for a type, for smart defaults. */
export function suggestedCategory(state, type, today) {
  if (type === 'savings') return SAVINGS_CATEGORY_ID;
  const since = addDays(today, -60);
  const counts = new Map();
  for (const tx of state.transactions) {
    if (tx.type === type && tx.date >= since) counts.set(tx.categoryId, (counts.get(tx.categoryId) || 0) + 1);
  }
  const valid = new Set(state.categories.filter((c) => c.type === type).map((c) => c.id));
  let best = null;
  let bestCount = 0;
  for (const [id, n] of counts) if (valid.has(id) && n > bestCount) { best = id; bestCount = n; }
  return best;
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

function csvCell(value) {
  let s = String(value ?? '');
  // Neutralise spreadsheet formulas in free text.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(state) {
  const map = categoryMap(state);
  const header = ['Date', 'Type', 'Category', 'Amount', 'Signed amount', 'Currency', 'Note'];
  const lines = [header.join(',')];
  for (const tx of state.transactions) {
    const cat = getCategory(state, tx.categoryId, map);
    lines.push([
      tx.date,
      tx.type,
      csvCell(cat.name),
      centsToDecimal(tx.amount),
      centsToDecimal(balanceEffect(tx)),
      state.settings.currency,
      csvCell(tx.note),
    ].join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

export function toBackup(state, now = new Date()) {
  return {
    app: 'budget-planner',
    exportedAt: now.toISOString(),
    data: state,
  };
}

/** Months (newest first) that have any transactions, plus the current one. */
export function activeMonths(state, today) {
  const set = new Set([monthKey(today)]);
  for (const tx of state.transactions) set.add(monthKey(tx.date));
  return [...set].sort().reverse();
}

export { toISODate, parseISODate };
