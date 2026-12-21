// App bootstrap: load settings + data (all local), build the layout once,
// then re-render from (dataset, state, settings) on every change.

import { generateSample } from './data/sample.js';
import { serializeDataset, deserializeDataset } from './data/dataset.js';
import { idbGet, idbSet, idbDelete, loadJSON, saveJSON } from './data/storage.js';
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from './data/settings.js';
import { DEFAULT_STATE, stateFromHash, stateToHash, sanitizeState, cloneState } from './state.js';
import { computeView } from './view.js';
import { setCurrency } from './lib/format.js';
import { localToday, fmtDay } from './lib/dates.js';
import { h, icon, BRAND_MARK, toast, setKids } from './ui/dom.js';
import { createFilterBar } from './ui/filters.js';
import { createHero, createGoal, createTiles, createInsights } from './ui/overview.js';
import { createRevenueSection } from './ui/revenue.js';
import { createSubscriptionSection } from './ui/subscriptions.js';
import { createBreakdown } from './ui/breakdown.js';
import { openSettings, openDefinitions } from './ui/settings.js';

export const APP_VERSION = '1.0.0';

let deferredInstall = null;
let lastHash = '';

const ctx = {
  ds: null,
  settings: null,
  state: null,
  view: null,
  offlineReady: false,

  update(patch) {
    ctx.state = { ...ctx.state, ...patch };
    persistState();
    render();
  },

  setSettings(patch) {
    ctx.settings = { ...ctx.settings, ...patch };
    saveSettings(ctx.settings);
    if ('theme' in patch) applyTheme();
    if ('currency' in patch) setCurrency(ctx.settings.currency);
    scheduleRender();
  },

  resetSettings() {
    ctx.settings = structuredClone(DEFAULT_SETTINGS);
    saveSettings(ctx.settings);
    applyTheme();
    setCurrency(ctx.settings.currency);
    render();
  },

  resetFilters() {
    ctx.update({ range: { preset: '30d' }, compare: 'prev', gran: 'auto', apps: null, platforms: null });
  },

  async useDataset(ds) {
    try {
      await idbSet('dataset', serializeDataset(ds));
    } catch {
      toast('Could not save the import on this device — it will be lost on reload.', 4000);
    }
    saveJSON('source', 'import');
    ctx.ds = ds;
    ctx.state = sanitizeState({ ...ctx.state, range: { preset: '30d' } }, ds);
    persistState();
    render();
  },

  async useSample() {
    try { await idbDelete('dataset'); } catch { /* nothing stored */ }
    saveJSON('source', 'sample');
    ctx.ds = generateSample();
    ctx.state = sanitizeState(ctx.state, ctx.ds);
    persistState();
    render();
  },

  canInstall: () => !!deferredInstall,
  async install() {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice.catch(() => null);
    deferredInstall = null;
    ui.installBtn.hidden = true;
  },
};

// ---------------------------------------------------------------------------
// Persistence

function persistState() {
  lastHash = stateToHash(ctx.state);
  if (location.hash !== lastHash) {
    try { history.replaceState(null, '', lastHash); } catch { /* sandboxed */ }
  }
  saveJSON('view', lastHash);
}

function initialState() {
  if (location.hash.length > 1) return stateFromHash(location.hash);
  const saved = loadJSON('view', null);
  return saved ? stateFromHash(saved) : cloneState(DEFAULT_STATE);
}

async function loadDataset() {
  if (loadJSON('source', 'sample') === 'import') {
    try {
      const stored = deserializeDataset(await idbGet('dataset'));
      if (stored) return stored;
    } catch { /* fall back to sample */ }
  }
  return generateSample();
}

// ---------------------------------------------------------------------------
// Theme

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = ctx.settings.theme;
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  const dark = t === 'dark' || (t !== 'light' && darkQuery.matches);
  document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute('content', dark ? '#0b0b0b' : '#f9f9f9');
}

// ---------------------------------------------------------------------------
// Layout

const ui = {};

function buildLayout() {
  const root = document.getElementById('app');
  root.replaceChildren();

  ui.studioName = h('div', { class: 'brand-name' });
  ui.dataStatus = h('span');
  ui.netDot = h('span', { class: 'status-dot', 'aria-hidden': 'true' });
  ui.samplePill = h('button', { class: 'pill pill-sample', type: 'button', onclick: () => openSettings(ctx, { focus: 'data' }) }, 'Sample data');
  ui.installBtn = h('button', { class: 'icon-btn install-btn', type: 'button', 'aria-label': 'Install app', title: 'Install app', hidden: true, onclick: () => ctx.install() }, icon('install'));
  const settingsBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Settings', title: 'Settings', onclick: () => openSettings(ctx) }, icon('gear'));
  const brand = h('div', { class: 'brand' });
  brand.innerHTML = BRAND_MARK;
  brand.append(h('div', { class: 'brand-text' }, ui.studioName, h('div', { class: 'brand-sub' }, ui.netDot, ui.dataStatus)));

  const filterbar = h('div', { class: 'filterbar', role: 'toolbar', 'aria-label': 'Filters' });
  ui.header = h('header', { class: 'app-header' },
    h('div', { class: 'topbar' }, brand, ui.samplePill, ui.installBtn, settingsBtn),
    filterbar);
  ui.filters = createFilterBar(filterbar, ctx);

  ui.rangeLine = h('p', { class: 'range-line', 'aria-live': 'polite' });
  ui.hero = createHero(openDefinitions);
  ui.goal = createGoal(() => openSettings(ctx, { focus: 'goal' }));
  ui.tiles = createTiles();
  ui.insights = createInsights();
  ui.revenue = createRevenueSection(ctx);
  ui.subs = createSubscriptionSection();
  ui.breakdown = createBreakdown(ctx);

  const main = h('main', { id: 'main', tabindex: '-1' },
    ui.rangeLine,
    h('div', { class: 'overview' }, h('h2', { class: 'visually-hidden' }, 'Key metrics'), ui.hero.el, ui.goal.el, ui.tiles.el),
    ui.insights.el,
    ui.revenue.el,
    ui.subs.el,
    h('div', { class: 'section-head' }, h('h2', { id: 'breakdown' }, 'Breakdown')),
    ui.breakdown.el);

  ui.footerText = h('span');
  const footer = h('footer', { class: 'app-footer' },
    ui.footerText,
    h('button', { class: 'link-btn', type: 'button', onclick: openDefinitions }, 'How metrics are calculated'),
    h('button', { class: 'link-btn', type: 'button', onclick: () => openSettings(ctx, { focus: 'data' }) }, 'Use your own data'),
    h('span', null, `v${APP_VERSION}`));

  root.append(h('a', { class: 'skip-link', href: '#main' }, 'Skip to dashboard'), ui.header, main, footer);
}

// ---------------------------------------------------------------------------
// Render

let renderQueued = false;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; render(); });
}

function render() {
  const view = computeView(ctx.ds, ctx.state, ctx.settings);
  ctx.view = view;
  const { ds } = view;

  document.title = `${ctx.settings.studioName} · Revenue`;
  ui.studioName.textContent = ctx.settings.studioName;
  ui.dataStatus.textContent = `Data through ${fmtDay(ds.maxDay)}${navigator.onLine ? '' : ' · offline'}`;
  ui.netDot.classList.toggle('is-offline', !navigator.onLine);
  ui.netDot.title = navigator.onLine ? (ctx.offlineReady ? 'Online · cached for offline use' : 'Online') : 'Offline — everything still works';
  ui.samplePill.hidden = ds.source !== 'sample';

  const filters = [];
  if (ctx.state.apps) filters.push(ctx.state.apps.map((id) => ds.dims.app.find((a) => a.id === id)?.name).filter(Boolean).join(', '));
  if (ctx.state.platforms) filters.push(ctx.state.platforms.map((id) => ds.dims.platform.find((a) => a.id === id)?.name).filter(Boolean).join(', '));
  setKids(ui.rangeLine,
    h('span', null, h('strong', null, view.rangeText), ` · ${view.range.days} day${view.range.days === 1 ? '' : 's'}`),
    view.compText ? h('span', null, `compared with ${view.compText}`) : null,
    filters.length ? h('span', null, `filtered to ${filters.join(' · ')}`) : null);

  ui.filters.sync(view);
  ui.hero.update(view);
  ui.goal.update(view);
  ui.tiles.update(view);
  ui.insights.update(view);
  ui.revenue.update(view);
  ui.subs.update(view);
  ui.breakdown.update(view);

  ui.footerText.textContent = ds.source === 'sample'
    ? 'Sample data: a simulated studio, generated on this device.'
    : `Your data (${ds.name}), stored on this device.`;
}

// ---------------------------------------------------------------------------
// Offline / install

function registerServiceWorker() {
  let container;
  // Reading navigator.serviceWorker throws in sandboxed (opaque-origin) frames.
  try { container = navigator.serviceWorker; } catch { return; }
  if (!container || !/^https?:$/.test(location.protocol)) return;
  container.register('./sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing;
      sw?.addEventListener('statechange', () => {
        if (sw.state === 'installed' && container.controller) {
          toast('An update is ready — reopen the app to use it.', 5000);
        }
      });
    });
  }).catch(() => { /* e.g. sandboxed preview: app still works, just not cached */ });
  container.ready.then(() => {
    ctx.offlineReady = true;
    if (ctx.view) render();
  }).catch(() => {});
}

function wireGlobalEvents() {
  window.addEventListener('hashchange', () => {
    if (location.hash === lastHash) return;
    ctx.state = sanitizeState(stateFromHash(location.hash), ctx.ds);
    lastHash = location.hash;
    saveJSON('view', lastHash);
    render();
  });
  window.addEventListener('online', () => { render(); toast('Back online'); });
  window.addEventListener('offline', () => { render(); toast('Offline — everything still works'); });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    ui.installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => { deferredInstall = null; ui.installBtn.hidden = true; });
  darkQuery.addEventListener?.('change', applyTheme);
  const onScroll = () => ui.header.classList.toggle('is-scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true });
  // Sample data runs through "yesterday": refresh it when the app is reopened on a new day.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx.ds?.source === 'sample' && ctx.ds.maxDay < localToday() - 1) {
      ctx.ds = generateSample();
      render();
    }
  });
}

async function boot() {
  ctx.settings = loadSettings();
  setCurrency(ctx.settings.currency);
  applyTheme();
  ctx.ds = await loadDataset();
  ctx.state = sanitizeState(initialState(), ctx.ds);
  buildLayout();
  wireGlobalEvents();
  persistState();
  render();
  registerServiceWorker();
  document.documentElement.classList.add('is-ready');
}

boot().catch((err) => {
  console.error(err);
  const root = document.getElementById('app');
  root.replaceChildren(h('div', { class: 'card', style: 'margin:24px' },
    h('h2', null, 'Something went wrong'),
    h('p', null, String(err?.message || err)),
    h('button', { class: 'btn', type: 'button', onclick: () => { try { localStorage.clear(); } catch { /* unavailable */ } location.reload(); } }, 'Reset and reload')));
});
