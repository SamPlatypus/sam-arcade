// Activity: every transaction, searchable and filterable, grouped by day.
// Swipe a row left to delete, tap it to edit.

import { html, icon, setHTML } from '../ui.js';
import { filterTransactions, getCategory } from '../model.js';
import { monthLabel } from '../dates.js';
import { monthSwitcher, txGroups, emptyState, catChip } from '../components.js';
import { openCategoryPicker } from '../forms.js';

const TYPE_FILTERS = [
  ['all', 'All'],
  ['expense', 'Expenses'],
  ['income', 'Income'],
  ['savings', 'Savings'],
];

const PAGE = 120;
let limit = PAGE;

export function mount(root, ctx) {
  const f = ctx.ui.activity;
  setHTML(root, html`
    <header class="topbar">
      <h1 class="topbar__title">Activity</h1>
      <div class="seg seg--sm" role="radiogroup" aria-label="Time range">
        <button type="button" role="radio" data-action="activity-scope" data-value="month" aria-checked="${f.scope === 'month'}">Month</button>
        <button type="button" role="radio" data-action="activity-scope" data-value="all" aria-checked="${f.scope === 'all'}">All time</button>
      </div>
    </header>
    <div data-slot="month"></div>
    <div class="search">
      ${icon('search', { size: 18, cls: 'search__icon' })}
      <input type="search" class="search__input" id="activity-search" placeholder="Search notes, categories, amounts"
        value="${f.query}" autocomplete="off" enterkeyhint="search" aria-label="Search transactions">
      <button type="button" class="search__clear" data-action="activity-clear" aria-label="Clear search" ${f.query ? '' : 'hidden'}>${icon('close', { size: 16 })}</button>
    </div>
    <div class="chips" role="toolbar" aria-label="Filters" data-slot="chips"></div>
    <div data-slot="summary"></div>
    <div data-slot="list" class="activity-list"></div>
  `);

  const input = root.querySelector('#activity-search');
  input.addEventListener('input', () => {
    ctx.ui.activity.query = input.value;
    root.querySelector('.search__clear').hidden = !input.value;
    limit = PAGE;
    update(root, ctx.fresh());
  });
  update(root, ctx);
}

export function update(root, ctx) {
  const f = ctx.ui.activity;
  const month = f.scope === 'month' ? ctx.ui.month : null;
  const list = filterTransactions(ctx.state, { query: f.query, type: f.type, categoryId: f.categoryId, month });
  const cat = f.categoryId ? getCategory(ctx.state, f.categoryId, ctx.cats) : null;

  root.querySelectorAll('[data-action="activity-scope"]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === f.scope)));
  setHTML(root.querySelector('[data-slot="month"]'), f.scope === 'month' ? monthSwitcher(ctx) : '');
  setHTML(root.querySelector('[data-slot="chips"]'), html`
    ${TYPE_FILTERS.map(([value, label]) => html`
      <button type="button" class="chip ${f.type === value ? 'is-on' : ''}" aria-pressed="${f.type === value}"
        data-action="activity-type" data-value="${value}">${label}</button>`)}
    <button type="button" class="chip chip--select ${cat ? 'is-on' : ''}" data-action="activity-category" aria-haspopup="dialog">
      ${cat ? html`${catChip(cat, { size: 'xs' })}${cat.name}` : 'Category'} ${icon('down', { size: 14 })}
    </button>
    ${cat ? html`<button type="button" class="chip chip--icon" data-action="activity-category-clear" aria-label="Clear category filter">${icon('close', { size: 14 })}</button>` : ''}
  `);

  let income = 0;
  let out = 0;
  for (const tx of list) {
    if (tx.type === 'income') income += tx.amount;
    else out += tx.amount;
  }
  setHTML(root.querySelector('[data-slot="summary"]'), list.length ? html`
    <div class="summary-strip" aria-live="polite">
      <span><strong>${list.length}</strong> transaction${list.length === 1 ? '' : 's'}</span>
      <span class="summary-strip__nums">
        <span class="amt amt--income">${icon('arrowIn', { size: 14 })}${ctx.money(income)}</span>
        <span class="amt">${icon('arrowOut', { size: 14 })}${ctx.money(out)}</span>
      </span>
    </div>` : '');

  const filtered = f.query || f.type !== 'all' || f.categoryId;
  const shown = list.slice(0, limit);
  setHTML(root.querySelector('[data-slot="list"]'), list.length
    ? html`${txGroups(ctx, shown)}
      ${list.length > limit ? html`<button type="button" class="more-btn" data-action="activity-more">Show more (${list.length - limit} left)</button>` : ''}
      <p class="hint">${icon('info', { size: 14 })} Tap to edit · swipe left to delete</p>`
    : emptyState(filtered
      ? { art: 'search', title: 'No matches', text: 'Try a different search or clear the filters.', action: html`<button type="button" class="btn btn--ghost btn--sm" data-action="activity-reset">Clear filters</button>` }
      : { art: 'list', title: month ? `Nothing in ${monthLabel(month)}` : 'No transactions yet', text: 'Tap + to add income, an expense or savings.' }));
}

export const actions = {
  'activity-scope': (el, ctx) => {
    ctx.ui.activity.scope = el.dataset.value;
    limit = PAGE;
    ctx.refresh();
  },
  'activity-type': (el, ctx) => {
    ctx.ui.activity.type = el.dataset.value;
    const cat = ctx.ui.activity.categoryId && ctx.cats.get(ctx.ui.activity.categoryId);
    if (cat && el.dataset.value !== 'all' && cat.type !== el.dataset.value) ctx.ui.activity.categoryId = null;
    limit = PAGE;
    ctx.refresh();
  },
  'activity-category': (el, ctx) => {
    openCategoryPicker({
      type: ctx.ui.activity.type,
      selected: ctx.ui.activity.categoryId,
      onPick: (id) => {
        ctx.ui.activity.categoryId = id;
        limit = PAGE;
        ctx.refresh();
      },
    });
  },
  'activity-category-clear': (el, ctx) => {
    ctx.ui.activity.categoryId = null;
    ctx.refresh();
  },
  'activity-clear': (el, ctx) => {
    ctx.ui.activity.query = '';
    const input = document.getElementById('activity-search');
    input.value = '';
    el.hidden = true;
    input.focus();
    ctx.refresh();
  },
  'activity-reset': (el, ctx) => {
    Object.assign(ctx.ui.activity, { query: '', type: 'all', categoryId: null });
    const input = document.getElementById('activity-search');
    if (input) input.value = '';
    ctx.refresh();
  },
  'activity-more': (el, ctx) => {
    limit += PAGE;
    ctx.refresh();
  },
};
