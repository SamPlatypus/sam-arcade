// Settings: preferences, categories, backup/restore, install & storage info.

import { html, icon, setHTML, toast, confirmSheet } from '../ui.js';
import { CURRENCIES, formatMoney } from '../money.js';
import { toCSV, toBackup } from '../model.js';
import { todayISO } from '../dates.js';
import * as store from '../store.js';
import { catChip } from '../components.js';
import { openCategoryForm } from '../forms.js';
import { pwa } from '../pwa.js';

export const APP_VERSION = '1.0.0';

function row({ iconName, label, sub = '', action, attrs = '', tone = '', trailing = null }) {
  return html`
    <button type="button" class="list-row ${tone ? `list-row--${tone}` : ''}" data-action="${action}" ${attrs}>
      <span class="list-row__icon">${icon(iconName, { size: 20 })}</span>
      <span class="list-row__body">
        <span class="list-row__label">${label}</span>
        ${sub ? html`<span class="list-row__sub">${sub}</span>` : ''}
      </span>
      ${trailing ?? icon('right', { size: 18, cls: 'list-row__chev' })}
    </button>`;
}

function storageText(ctx) {
  const n = ctx.state.transactions.length;
  const bits = [`${n} transaction${n === 1 ? '' : 's'} saved on this device`];
  if (pwa.persisted === true) bits.push('protected from cleanup');
  return bits.join(' · ');
}

export function mount(root, ctx) {
  update(root, ctx);
}

export function update(root, ctx) {
  const s = ctx.state.settings;
  const catType = ctx.ui.settingsCatType;
  const cats = ctx.state.categories.filter((c) => c.type === catType);
  const sample = formatMoney(123456, { currency: s.currency });

  setHTML(root, html`
    <header class="topbar topbar--sub">
      <button type="button" class="icon-btn" data-action="back" aria-label="Back">${icon('left')}</button>
      <h1 class="topbar__title">Settings</h1>
      <span class="topbar__spacer"></span>
    </header>

    <section class="settings-group" aria-labelledby="pref-h">
      <h2 class="settings-group__title" id="pref-h">Preferences</h2>
      <div class="card card--flush">
        <label class="list-row list-row--static">
          <span class="list-row__icon">${icon('wallet', { size: 20 })}</span>
          <span class="list-row__body">
            <span class="list-row__label">Currency</span>
            <span class="list-row__sub">Shown as ${sample}</span>
          </span>
          <select class="select" id="currency-select" aria-label="Currency">
            ${CURRENCIES.map(([code, name]) => html`<option value="${code}" ${code === s.currency ? 'selected' : ''}>${code} · ${name}</option>`)}
            ${CURRENCIES.some(([c]) => c === s.currency) ? '' : html`<option value="${s.currency}" selected>${s.currency}</option>`}
          </select>
        </label>
        <div class="list-row list-row--static">
          <span class="list-row__icon">${icon(s.theme === 'dark' ? 'moon' : 'sun', { size: 20 })}</span>
          <span class="list-row__body"><span class="list-row__label">Appearance</span></span>
          <div class="seg seg--sm" role="radiogroup" aria-label="Appearance">
            ${[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => html`
              <button type="button" role="radio" data-action="set-theme" data-value="${v}" aria-checked="${s.theme === v}">${l}</button>`)}
          </div>
        </div>
        <label class="list-row list-row--static">
          <span class="list-row__icon">${icon('refresh', { size: 20 })}</span>
          <span class="list-row__body">
            <span class="list-row__label">Carry over balance</span>
            <span class="list-row__sub">Add what's left (or overspent) from earlier months to this month's balance</span>
          </span>
          <input type="checkbox" class="switch" id="carry-toggle" ${s.carryOver ? 'checked' : ''}>
        </label>
      </div>
    </section>

    <section class="settings-group" aria-labelledby="cat-h">
      <div class="settings-group__head">
        <h2 class="settings-group__title" id="cat-h">Categories</h2>
        <div class="seg seg--sm" role="radiogroup" aria-label="Category type">
          <button type="button" role="radio" data-action="settings-cat-type" data-value="expense" aria-checked="${catType === 'expense'}">Expenses</button>
          <button type="button" role="radio" data-action="settings-cat-type" data-value="income" aria-checked="${catType === 'income'}">Income</button>
        </div>
      </div>
      <div class="card card--flush">
        <ul class="cat-manage" role="list">
          ${cats.map((c) => html`
            <li>
              <button type="button" class="list-row" data-action="edit-category" data-id="${c.id}">
                ${catChip(c, { size: 'sm' })}
                <span class="list-row__body">
                  <span class="list-row__label">${c.name}</span>
                  <span class="list-row__sub">${c.type === 'expense' ? (c.budget ? `Budget ${ctx.money(c.budget, { whole: true })}/month` : 'No budget') : 'Income'} · ${store.countTransactionsInCategory(c.id)} used</span>
                </span>
                ${icon('right', { size: 18, cls: 'list-row__chev' })}
              </button>
            </li>`)}
        </ul>
        <button type="button" class="list-row list-row--add" data-action="add-category" data-type="${catType}">
          <span class="list-row__icon">${icon('plus', { size: 20 })}</span>
          <span class="list-row__body"><span class="list-row__label">Add ${catType === 'expense' ? 'expense' : 'income'} category</span></span>
        </button>
      </div>
    </section>

    <section class="settings-group" aria-labelledby="data-h">
      <h2 class="settings-group__title" id="data-h">Your data</h2>
      <div class="card card--flush">
        ${row({ iconName: 'download', label: 'Back up data', sub: 'Save a .json file you can restore later', action: 'export-json' })}
        ${row({ iconName: 'upload', label: 'Restore from backup', sub: 'Replaces what is on this device', action: 'import-json' })}
        ${row({ iconName: 'list', label: 'Export transactions (CSV)', sub: 'Opens in Excel, Numbers or Sheets', action: 'export-csv' })}
        ${row({ iconName: 'sparkle', label: 'Load sample data', sub: 'Explore the app with six months of examples', action: 'load-sample' })}
        ${row({ iconName: 'trash', label: 'Erase all data', sub: 'Start over with an empty budget', action: 'erase-all', tone: 'danger' })}
      </div>
      <input type="file" id="import-file" accept="application/json,.json" hidden>
    </section>

    <section class="settings-group" aria-labelledby="app-h">
      <h2 class="settings-group__title" id="app-h">App</h2>
      <div class="card card--flush">
        ${pwa.installed
          ? row({ iconName: 'install', label: 'Installed', sub: 'Running as an app on this device', action: 'noop', trailing: icon('check', { size: 18, cls: 'list-row__ok' }) })
          : pwa.canPrompt
            ? row({ iconName: 'install', label: 'Install app', sub: 'Add Budget to your home screen', action: 'install' })
            : row({ iconName: 'install', label: 'Add to home screen', sub: pwa.isIOS ? 'In Safari tap Share, then "Add to Home Screen"' : 'Use your browser menu, then "Install app" or "Add to Home screen"', action: 'noop', trailing: '' })}
        ${row({
          iconName: 'shield',
          label: pwa.offlineReady ? 'Works offline' : 'Preparing offline mode',
          sub: storageText(ctx),
          action: 'noop',
          trailing: pwa.offlineReady ? icon('check', { size: 18, cls: 'list-row__ok' }) : '',
        })}
        ${row({ iconName: 'info', label: `Version ${APP_VERSION}`, sub: 'No accounts, no tracking. Nothing leaves your device.', action: 'noop', trailing: '' })}
      </div>
    </section>
  `);

  root.querySelector('#currency-select').addEventListener('change', (e) => {
    store.updateSettings({ currency: e.target.value });
    toast(`Currency set to ${e.target.value}`);
  });
  root.querySelector('#carry-toggle').addEventListener('change', (e) => {
    store.updateSettings({ carryOver: e.target.checked });
  });
  root.querySelector('#import-file').addEventListener('change', onImportFile);
}

async function shareOrDownload(filename, mime, text) {
  const blob = new Blob([text], { type: mime });
  try {
    const file = new File([blob], filename, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ files: [file], title: filename });
      return true;
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return false;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

async function onImportFile(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.size > 20 * 1024 * 1024) {
    toast('That file is too large to be a backup.', { tone: 'error' });
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    toast("That file isn't a valid backup.", { tone: 'error' });
    return;
  }
  const ok = await confirmSheet({
    title: 'Restore this backup?',
    message: 'Everything currently on this device will be replaced by the backup. Consider backing up first.',
    confirmLabel: 'Restore',
  });
  if (!ok) return;
  try {
    const { warnings, count } = store.importState(parsed);
    toast(`Restored ${count} transaction${count === 1 ? '' : 's'}${warnings.length ? `. ${warnings[0]}` : ''}`, { duration: 5000 });
  } catch (err) {
    toast(err.message || 'Could not restore that file.', { tone: 'error' });
  }
}

export const actions = {
  'set-theme': (el) => store.updateSettings({ theme: el.dataset.value }),
  'settings-cat-type': (el, ctx) => {
    ctx.ui.settingsCatType = el.dataset.value;
    ctx.refresh();
  },
  'add-category': (el) => openCategoryForm({ type: el.dataset.type }),
  'edit-category': (el, ctx) => {
    const cat = ctx.cats.get(el.dataset.id);
    if (cat) openCategoryForm({ category: cat });
  },
  'export-json': async (el, ctx) => {
    const text = JSON.stringify(toBackup(ctx.state), null, 2);
    if (await shareOrDownload(`budget-backup-${todayISO()}.json`, 'application/json', text)) toast('Backup saved');
  },
  'export-csv': async (el, ctx) => {
    if (!ctx.state.transactions.length) {
      toast('There are no transactions to export yet.');
      return;
    }
    if (await shareOrDownload(`budget-transactions-${todayISO()}.csv`, 'text/csv', toCSV(ctx.state))) toast('CSV exported');
  },
  'import-json': () => document.getElementById('import-file').click(),
  'erase-all': async () => {
    const ok = await confirmSheet({
      title: 'Erase all data?',
      message: 'This deletes every transaction, category budget and your savings goal from this device. It cannot be undone.',
      confirmLabel: 'Erase everything',
    });
    if (!ok) return;
    store.resetAll();
    toast('All data erased');
  },
  install: async () => {
    const outcome = await pwa.promptInstall();
    if (outcome === 'accepted') toast('Installing…');
  },
  noop: () => {},
};
