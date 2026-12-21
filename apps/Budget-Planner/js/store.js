// App state container: holds the single source of truth, persists every
// change to localStorage immediately, and notifies the UI.

import {
  createInitialState, normalizeState, normalizeTransaction, sortTransactions, uid,
  validateTransactionInput, SAVINGS_CATEGORY_ID, NAME_MAX, COLOR_SLOTS,
} from './model.js';
import { buildSampleState } from './sample.js';
import { MAX_AMOUNT } from './money.js';

const STORAGE_KEY = 'budget-planner/state/v1';
const locale = typeof navigator !== 'undefined' ? navigator.language : 'en-US';

const listeners = new Set();
const errorListeners = new Set();
let state = load();

function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function load() {
  const ls = storage();
  let raw = null;
  try {
    raw = ls && ls.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (!raw) return createInitialState({ locale });
  try {
    return normalizeState(JSON.parse(raw), { locale }).state;
  } catch (err) {
    // Keep the unreadable copy so nothing is silently lost.
    try {
      ls.setItem(`${STORAGE_KEY}/unreadable-${Date.now()}`, raw);
    } catch { /* ignore */ }
    console.error('Saved data could not be read; starting fresh.', err);
    return createInitialState({ locale });
  }
}

function persist() {
  const ls = storage();
  if (!ls) return;
  try {
    ls.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    errorListeners.forEach((fn) => fn(err));
  }
}

function commit(next, change) {
  state = next;
  persist();
  listeners.forEach((fn) => fn(state, change));
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function onPersistError(fn) {
  errorListeners.add(fn);
}

// Keep several open tabs/windows in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    try {
      state = normalizeState(JSON.parse(e.newValue), { locale }).state;
      listeners.forEach((fn) => fn(state, { type: 'sync' }));
    } catch { /* ignore a bad write from elsewhere */ }
  });
}

// ---------------------------------------------------------------------------
// Transactions
// ---------------------------------------------------------------------------

function buildTx(input, existing) {
  const now = new Date().toISOString();
  return {
    id: existing ? existing.id : uid(),
    type: input.type,
    amount: input.amount,
    categoryId: input.type === 'savings' ? SAVINGS_CATEGORY_ID : input.categoryId,
    date: input.date,
    note: String(input.note || '').trim().slice(0, 120),
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now,
  };
}

export function addTransaction(input) {
  const check = validateTransactionInput(input, state);
  if (!check.ok) return check;
  const tx = buildTx(input);
  commit({ ...state, transactions: sortTransactions([tx, ...state.transactions]) }, { type: 'tx-add', tx });
  return { ok: true, tx };
}

export function updateTransaction(id, input) {
  const existing = state.transactions.find((t) => t.id === id);
  if (!existing) return { ok: false, errors: { form: 'That transaction no longer exists.' } };
  const check = validateTransactionInput(input, state);
  if (!check.ok) return check;
  const tx = buildTx(input, existing);
  commit({
    ...state,
    transactions: sortTransactions(state.transactions.map((t) => (t.id === id ? tx : t))),
  }, { type: 'tx-update', tx });
  return { ok: true, tx };
}

export function deleteTransaction(id) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return null;
  commit({ ...state, transactions: state.transactions.filter((t) => t.id !== id) }, { type: 'tx-delete', tx });
  return tx;
}

export function restoreTransaction(tx) {
  if (state.transactions.some((t) => t.id === tx.id)) return;
  const ids = new Set(state.categories.map((c) => c.id));
  const clean = normalizeTransaction(tx, ids);
  if (!clean) return;
  commit({ ...state, transactions: sortTransactions([clean, ...state.transactions]) }, { type: 'tx-restore', tx: clean });
}

// ---------------------------------------------------------------------------
// Categories & budgets
// ---------------------------------------------------------------------------

function cleanCategoryInput(input) {
  const name = String(input.name || '').trim().slice(0, NAME_MAX);
  const icon = String(input.icon || '').trim().slice(0, 16);
  const color = Number.isInteger(input.color) && input.color >= 0 && input.color < COLOR_SLOTS ? input.color : 0;
  const budget = Number.isInteger(input.budget) && input.budget > 0 && input.budget <= MAX_AMOUNT ? input.budget : null;
  return { name, icon, color, budget };
}

export function saveCategory(input) {
  const clean = cleanCategoryInput(input);
  if (!clean.name) return { ok: false, errors: { name: 'Give the category a name.' } };
  const type = input.type === 'income' ? 'income' : 'expense';
  const duplicate = state.categories.find((c) => c.type === type && c.id !== input.id
    && c.name.toLowerCase() === clean.name.toLowerCase());
  if (duplicate) return { ok: false, errors: { name: 'You already have a category with that name.' } };

  if (input.id) {
    const categories = state.categories.map((c) => (c.id === input.id
      ? { ...c, ...clean, icon: clean.icon || c.icon, budget: c.type === 'expense' ? clean.budget : null }
      : c));
    commit({ ...state, categories }, { type: 'category-update' });
    return { ok: true };
  }
  const cat = {
    id: uid('c'), type, ...clean,
    icon: clean.icon || (type === 'income' ? '💰' : '📦'),
    budget: type === 'expense' ? clean.budget : null,
  };
  commit({ ...state, categories: [...state.categories, cat] }, { type: 'category-add' });
  return { ok: true, category: cat };
}

/** Delete a category; its transactions move to the fallback category. */
export function deleteCategory(id) {
  const cat = state.categories.find((c) => c.id === id);
  if (!cat || cat.system || id === 'other' || id === 'other-in') return false;
  const fallback = cat.type === 'income' ? 'other-in' : 'other';
  commit({
    ...state,
    categories: state.categories.filter((c) => c.id !== id),
    transactions: state.transactions.map((t) => (t.categoryId === id ? { ...t, categoryId: fallback } : t)),
  }, { type: 'category-delete' });
  return true;
}

export function setBudgets(budgets) {
  const categories = state.categories.map((c) => {
    if (c.type !== 'expense' || !(c.id in budgets)) return c;
    const v = budgets[c.id];
    return { ...c, budget: Number.isInteger(v) && v > 0 && v <= MAX_AMOUNT ? v : null };
  });
  commit({ ...state, categories }, { type: 'budgets' });
}

export function countTransactionsInCategory(id) {
  return state.transactions.reduce((n, t) => n + (t.categoryId === id ? 1 : 0), 0);
}

// ---------------------------------------------------------------------------
// Goal
// ---------------------------------------------------------------------------

export function saveGoal(input) {
  const errors = {};
  const name = String(input.name || '').trim().slice(0, NAME_MAX);
  if (!name) errors.name = 'Name your goal.';
  if (!Number.isInteger(input.target) || input.target <= 0) errors.target = 'Enter a target above zero.';
  else if (input.target > MAX_AMOUNT) errors.target = 'That target is too large.';
  const starting = Number.isInteger(input.startingAmount) ? input.startingAmount : 0;
  if (starting < 0 || starting > MAX_AMOUNT) errors.startingAmount = 'Enter a valid amount.';
  if (Object.keys(errors).length) return { ok: false, errors };
  const goal = {
    name,
    icon: String(input.icon || '🎯').slice(0, 16),
    target: input.target,
    startingAmount: starting,
    deadline: input.deadline || null,
    createdAt: state.goal ? state.goal.createdAt : new Date().toISOString(),
  };
  commit({ ...state, goal }, { type: 'goal' });
  return { ok: true };
}

export function deleteGoal() {
  const previous = state.goal;
  commit({ ...state, goal: null }, { type: 'goal' });
  return previous;
}

export function restoreGoal(goal) {
  commit({ ...state, goal }, { type: 'goal' });
}

// ---------------------------------------------------------------------------
// Settings & data
// ---------------------------------------------------------------------------

export function updateSettings(patch) {
  commit({ ...state, settings: { ...state.settings, ...patch } }, { type: 'settings', patch });
}

export function markOnboarded() {
  commit({ ...state, meta: { ...state.meta, onboarded: true } }, { type: 'meta' });
}

export function loadSampleData(today) {
  const sample = buildSampleState({ today, currency: state.settings.currency, locale });
  sample.settings = { ...sample.settings, theme: state.settings.theme };
  commit(sample, { type: 'replace' });
}

export function importState(raw) {
  const { state: next, warnings } = normalizeState(raw, { locale });
  next.meta.onboarded = true;
  commit(next, { type: 'replace' });
  return { warnings, count: next.transactions.length };
}

export function resetAll() {
  const fresh = createInitialState({ locale });
  fresh.settings.theme = state.settings.theme;
  fresh.settings.currency = state.settings.currency;
  fresh.meta.onboarded = true;
  commit(fresh, { type: 'replace' });
}
