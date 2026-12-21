// App shell: routing, rendering, global actions, theme and lifecycle.

import * as store from './store.js';
import { $, $$, toast, haptic, isSheetOpen, confirmSheet } from './ui.js';
import { formatMoney } from './money.js';
import { categoryMap } from './model.js';
import { todayISO, currentMonthKey, addMonths, daysInMonth } from './dates.js';
import { setContextFactory } from './context.js';
import {
  openTransactionForm, openGoalForm, openBudgetsForm, openMonthPicker, openCategoryDetail,
} from './forms.js';
import { initSwipe } from './swipe.js';
import { initPWA, requestPersistence, pwa } from './pwa.js';
import * as home from './views/home.js';
import * as activity from './views/activity.js';
import * as insights from './views/insights.js';
import * as goal from './views/goal.js';
import * as settings from './views/settings.js';

const VIEWS = { home, activity, insights, goal, settings };
const TITLES = {
  home: 'Budget', activity: 'Activity', insights: 'Insights', goal: 'Savings goal', settings: 'Settings',
};

const ui = {
  route: 'home',
  month: currentMonthKey(),
  activity: { query: '', type: 'all', categoryId: null, scope: 'month' },
  insightsType: 'expense',
  settingsCatType: 'expense',
};

let mounted = null;
let pushedFromHome = false;
const scrollMemory = {};

function makeCtx() {
  const state = store.getState();
  const currency = state.settings.currency;
  const ctx = {
    state,
    ui,
    today: todayISO(),
    currency,
    cats: categoryMap(state),
    money: (cents, opts = {}) => formatMoney(cents, { currency, ...opts }),
    refresh: render,
    navigate,
    fresh: () => makeCtx(),
  };
  return ctx;
}
setContextFactory(makeCtx);

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------

function routeFromHash() {
  const name = location.hash.replace(/^#\/?/, '').split('?')[0];
  return VIEWS[name] ? name : 'home';
}

function navigate(route) {
  if (route === ui.route) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  if (route === 'home' && pushedFromHome) {
    pushedFromHome = false;
    history.back();
    return;
  }
  const url = `#/${route}`;
  if (ui.route === 'home' && route !== 'home') {
    pushedFromHome = true;
    location.hash = url;
  } else {
    location.replace(url);
  }
}

window.addEventListener('hashchange', () => {
  const route = routeFromHash();
  if (route === 'home') pushedFromHome = false;
  if (route !== ui.route) {
    ui.route = route;
    render();
  }
});

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function render() {
  const ctx = makeCtx();
  const root = $('#view');
  const view = VIEWS[ui.route];
  if (mounted !== ui.route) {
    if (mounted) {
      scrollMemory[mounted] = window.scrollY;
      VIEWS[mounted].unmount?.();
    }
    root.dataset.route = ui.route;
    view.mount(root, ctx);
    mounted = ui.route;
    window.scrollTo(0, scrollMemory[ui.route] || 0);
    root.classList.remove('view-enter');
    void root.offsetWidth;
    root.classList.add('view-enter');
    document.title = ui.route === 'home' ? 'Budget Planner' : `${TITLES[ui.route]} · Budget Planner`;
  } else {
    view.update(root, ctx);
  }
  $$('.tab').forEach((t) => {
    const on = t.dataset.route === ui.route;
    t.classList.toggle('is-active', on);
    if (on) t.setAttribute('aria-current', 'page');
    else t.removeAttribute('aria-current');
  });
  document.body.dataset.route = ui.route;
}

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme() {
  const pref = store.getState().settings.theme;
  const rootEl = document.documentElement;
  if (pref === 'system') delete rootEl.dataset.theme;
  else rootEl.dataset.theme = pref;
  const dark = pref === 'dark' || (pref === 'system' && darkQuery.matches);
  const meta = document.querySelector('meta[name="theme-color"]:not([media])');
  if (meta) meta.setAttribute('content', dark ? '#0c0e14' : '#f3f4f8');
  try {
    localStorage.setItem('budget-planner/theme', pref);
  } catch { /* ignore */ }
}
darkQuery.addEventListener?.('change', applyTheme);

// ---------------------------------------------------------------------------
// Actions (data-action="…" anywhere in the page)
// ---------------------------------------------------------------------------

function deleteWithUndo(id) {
  const tx = store.deleteTransaction(id);
  if (!tx) return;
  haptic([6, 30, 6]);
  toast('Transaction deleted', { action: 'Undo', onAction: () => store.restoreTransaction(tx) });
}

const globalActions = {
  go: (el) => navigate(el.dataset.route),
  back: () => {
    if (pushedFromHome) {
      pushedFromHome = false;
      history.back();
    } else {
      navigate('home');
    }
  },
  add: (el) => {
    const type = el.dataset.type || (ui.route === 'goal' ? 'savings' : 'expense');
    // When looking at another month, default the date into that month.
    let date;
    if (ui.month !== currentMonthKey()) {
      const day = Math.min(Number(todayISO().slice(8, 10)), daysInMonth(ui.month));
      date = `${ui.month}-${String(day).padStart(2, '0')}`;
    }
    openTransactionForm({ type, date });
  },
  'edit-tx': (el) => {
    const tx = store.getState().transactions.find((t) => t.id === el.dataset.id);
    if (tx) openTransactionForm({ tx });
  },
  'delete-tx': (el) => deleteWithUndo(el.dataset.id),
  'month-prev': () => { ui.month = addMonths(ui.month, -1); render(); },
  'month-next': () => { ui.month = addMonths(ui.month, 1); render(); },
  'month-pick': () => openMonthPicker(),
  'cat-detail': (el) => openCategoryDetail(el.dataset.id),
  'edit-goal': () => openGoalForm(),
  'edit-budgets': () => openBudgetsForm(),
  'load-sample': async () => {
    const s = store.getState();
    if (s.transactions.length) {
      const ok = await confirmSheet({
        title: 'Replace with sample data?',
        message: 'Your current transactions, budgets and goal will be replaced by example data. Back up first if you want to keep them.',
        confirmLabel: 'Load sample data',
      });
      if (!ok) return;
    }
    store.loadSampleData(todayISO());
    ui.month = currentMonthKey();
    toast('Sample data loaded. Explore away!');
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const name = el.dataset.action;
  const viewActions = VIEWS[ui.route].actions || {};
  const fn = viewActions[name] || globalActions[name];
  if (!fn) return;
  e.preventDefault();
  fn(el, makeCtx(), e);
});

// Keyboard shortcuts for desktop use.
document.addEventListener('keydown', (e) => {
  if (isSheetOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest('input, textarea, select, [contenteditable]')) return;
  if (e.key === 'n' || e.key === '+') {
    e.preventDefault();
    globalActions.add({ dataset: {} });
  } else if (e.key === 'ArrowLeft' && ui.route !== 'settings') {
    globalActions['month-prev']();
  } else if (e.key === 'ArrowRight' && ui.route !== 'settings') {
    globalActions['month-next']();
  } else if (e.key === '/' && ui.route === 'activity') {
    e.preventDefault();
    document.getElementById('activity-search')?.focus();
  }
});

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------

function boot() {
  applyTheme();
  ui.route = routeFromHash();

  store.subscribe((state, change) => {
    if (change && change.type === 'settings') applyTheme();
    if (change && change.type === 'replace') applyTheme();
    if (change && (change.type === 'tx-add' || change.type === 'replace')) requestPersistence();
    if (change && change.type === 'tx-add' && !state.meta.onboarded) store.markOnboarded();
    render();
  });
  store.onPersistError(() => {
    toast("Couldn't save. Your device storage may be full.", { tone: 'error', duration: 8000 });
  });

  initSwipe($('#view'), { onDelete: deleteWithUndo });
  initPWA();
  pwa.onChange(() => { if (ui.route === 'settings') render(); });
  if (store.getState().transactions.length) requestPersistence();

  render();
  document.body.classList.add('is-ready');

  // Home-screen shortcuts: ?action=add-expense etc.
  const params = new URLSearchParams(location.search);
  const action = params.get('action');
  if (action && /^add-(expense|income|savings)$/.test(action)) {
    history.replaceState(history.state, '', location.pathname + location.hash);
    openTransactionForm({ type: action.slice(4) });
  }

  // Keep "Today", greetings and the current month honest after the app sleeps.
  let lastDay = todayISO();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const now = todayISO();
    if (now !== lastDay) {
      if (ui.month === lastDay.slice(0, 7)) ui.month = currentMonthKey();
      lastDay = now;
      render();
    }
  });
}

boot();
