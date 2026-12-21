// Every editing surface: transactions, categories, the savings goal,
// budgets, plus the month / category pickers and the category detail sheet.

import {
  html, icon, setHTML, openSheet, toast, haptic, confirmSheet, closeAllSheets, $$,
} from './ui.js';
import * as store from './store.js';
import {
  summarizeMonth, goalProgress, suggestedCategory, getCategory, inMonth, activeMonths,
  breakdownByCategory, COLOR_SLOTS, NOTE_MAX, NAME_MAX, SAVINGS_CATEGORY_ID,
} from './model.js';
import {
  parseAmount, centsToInput, currencySymbol, symbolAfterNumber, currencyDecimals, formatMoney,
} from './money.js';
import {
  todayISO, addDays, monthKey, monthLabel, addMonths, isValidISODate, longDate, currentMonthKey,
} from './dates.js';
import { catChip, txRow, statusBadge, pct } from './components.js';
import { meter } from './charts.js';
import { getCtx } from './context.js';

const TYPE_META = {
  expense: { label: 'Expense', icon: 'arrowOut', cta: 'Add expense', done: 'Expense added' },
  income: { label: 'Income', icon: 'arrowIn', cta: 'Add income', done: 'Income added' },
  savings: { label: 'Savings', icon: 'piggy', cta: 'Add to savings', done: 'Added to savings' },
};

// ---------------------------------------------------------------------------
// Amount inputs
// ---------------------------------------------------------------------------

function amountField({ id, value = '', currency, big = false, placeholder, label }) {
  const symbol = currencySymbol(currency);
  const after = symbolAfterNumber(currency);
  const decimals = currencyDecimals(currency);
  const ph = placeholder ?? (decimals ? '0.00' : '0');
  return html`
    <label class="amount-field ${big ? 'amount-field--big' : ''}" for="${id}">
      <span class="sr-only">${label}</span>
      ${after ? '' : html`<span class="amount-field__cur" aria-hidden="true">${symbol}</span>`}
      <input id="${id}" class="amount-field__input" type="text" inputmode="decimal" autocomplete="off"
        enterkeyhint="done" placeholder="${ph}" value="${value}" aria-describedby="${id}-err">
      ${after ? html`<span class="amount-field__cur" aria-hidden="true">${symbol}</span>` : ''}
    </label>
    <p class="field-error" id="${id}-err" role="alert"></p>`;
}

/** Keep an amount input to digits plus one decimal separator. */
function sanitizeAmountInput(input, currency) {
  const decimals = currencyDecimals(currency);
  input.addEventListener('input', () => {
    const before = input.value;
    const m = before.replace(/[^\d.,]/g, '').match(/^(\d*)([.,]?)(\d*)/);
    let intPart = m[1].replace(/^0+(?=\d)/, '').slice(0, 9);
    let out = intPart;
    if (m[2] && decimals > 0) out += (intPart ? '' : (intPart = '0')) + m[2] + m[3].slice(0, decimals);
    if (out !== before) input.value = out;
    autosize(input);
  });
  autosize(input);
}

/** The big amount field grows with its content so the symbol hugs the number. */
function autosize(input) {
  if (!input.closest('.amount-field--big')) return;
  const len = Math.max(input.value.length || input.placeholder.length, 1);
  input.style.width = `${len + 0.4}ch`;
}

function setError(root, id, message) {
  const el = root.querySelector(`#${id}-err`);
  if (el) el.textContent = message || '';
  const input = root.querySelector(`#${id}`);
  if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  haptic([10, 40, 10]);
}

// ---------------------------------------------------------------------------
// Transaction form
// ---------------------------------------------------------------------------

/**
 * @param {object} o
 * @param {object} [o.tx]          transaction to edit
 * @param {object} [o.copyOf]      transaction to duplicate
 * @param {'expense'|'income'|'savings'} [o.type]
 * @param {string} [o.date]
 */
export function openTransactionForm({ tx = null, copyOf = null, type, date } = {}) {
  const state = store.getState();
  const today = todayISO();
  const currency = state.settings.currency;
  const editing = Boolean(tx);
  const src = tx || copyOf;
  const initialType = src ? src.type : type || 'expense';

  const f = {
    type: initialType,
    amount: src ? centsToInput(src.amount, currency) : '',
    categoryId: src ? src.categoryId : suggestedCategory(state, initialType, today),
    date: copyOf ? today : (src ? src.date : date || today),
    note: src ? src.note : '',
  };
  const rememberedCat = { [initialType]: f.categoryId };

  const footer = editing
    ? html`
      <div class="btn-row">
        <button type="button" class="icon-btn icon-btn--outline icon-btn--danger" data-f="delete" aria-label="Delete transaction">${icon('trash')}</button>
        <button type="button" class="icon-btn icon-btn--outline" data-f="duplicate" aria-label="Duplicate transaction">${icon('copy')}</button>
        <button type="button" class="btn btn--primary btn--grow" data-f="save">Save changes</button>
      </div>`
    : html`
      <div class="btn-row">
        <button type="button" class="btn btn--ghost" data-f="save-new">Save &amp; new</button>
        <button type="button" class="btn btn--primary btn--grow" data-f="save" data-cta>${TYPE_META[f.type].cta}</button>
      </div>`;

  const sheet = openSheet({
    title: editing ? 'Edit transaction' : copyOf ? 'Duplicate transaction' : 'New transaction',
    className: 'sheet-layer--form',
    body: html`
      <form class="tx-form" data-type="${f.type}" novalidate autocomplete="off">
        <div class="seg seg--type" role="radiogroup" aria-label="Transaction type">
          ${Object.entries(TYPE_META).map(([t, m]) => html`
            <button type="button" role="radio" data-t="${t}" aria-checked="${t === f.type}">
              ${icon(m.icon, { size: 16 })}${m.label}
            </button>`)}
        </div>
        <div class="amount-wrap">
          ${amountField({ id: 'tx-amount', value: f.amount, currency, big: true, label: 'Amount' })}
        </div>
        <div class="impact" data-slot="impact" aria-live="polite"></div>
        <fieldset class="field" data-slot="cat-field">
          <legend class="field__label">Category</legend>
          <div class="cat-grid" role="radiogroup" aria-label="Category" data-slot="cats"></div>
          <p class="field-error" id="tx-cat-err" role="alert"></p>
        </fieldset>
        <div data-slot="savings"></div>
        <div class="field">
          <span class="field__label" id="tx-date-label">Date</span>
          <div class="date-row" role="group" aria-labelledby="tx-date-label">
            <button type="button" class="chip" data-date="${today}">Today</button>
            <button type="button" class="chip" data-date="${addDays(today, -1)}">Yesterday</button>
            <label class="date-input chip">
              ${icon('calendar', { size: 16 })}
              <span class="date-input__text" data-slot="date-text"></span>
              <input type="date" id="tx-date" value="${f.date}" aria-label="Pick a date">
            </label>
          </div>
          <p class="field-error" id="tx-date-err" role="alert"></p>
        </div>
        <label class="field" for="tx-note">
          <span class="field__label">Note <span class="field__opt">optional</span></span>
          <input class="input" id="tx-note" maxlength="${NOTE_MAX}" placeholder="What was it for?" value="${f.note}" enterkeyhint="done">
        </label>
        <button type="submit" hidden></button>
      </form>`,
    footer,
    onMount: (s) => bind(s.el),
  });

  function bind(root) {
    const form = root.querySelector('.tx-form');
    const amountInput = root.querySelector('#tx-amount');
    const dateInput = root.querySelector('#tx-date');
    const noteInput = root.querySelector('#tx-note');
    sanitizeAmountInput(amountInput, currency);

    const renderType = () => {
      form.dataset.type = f.type;
      $$('[data-t]', root).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.t === f.type)));
      const cta = root.querySelector('[data-cta]');
      if (cta) cta.textContent = TYPE_META[f.type].cta;
      root.querySelector('[data-slot="cat-field"]').hidden = f.type === 'savings';
      renderCats();
      renderSavings();
      renderImpact();
    };

    const renderCats = () => {
      if (f.type === 'savings') return;
      const s = store.getState();
      const cats = s.categories.filter((c) => c.type === f.type);
      setHTML(root.querySelector('[data-slot="cats"]'), html`
        ${cats.map((c) => html`
          <button type="button" class="cat-option" role="radio" data-cat="${c.id}" aria-checked="${c.id === f.categoryId}">
            ${catChip(c, { size: 'sm' })}<span class="cat-option__name">${c.name}</span>
          </button>`)}
        <button type="button" class="cat-option cat-option--new" data-f="new-cat">
          <span class="cat-chip cat-chip--sm cat-chip--add" aria-hidden="true">${icon('plus', { size: 16 })}</span><span class="cat-option__name">New</span>
        </button>`);
    };

    const renderSavings = () => {
      const slot = root.querySelector('[data-slot="savings"]');
      if (f.type !== 'savings') {
        setHTML(slot, '');
        return;
      }
      const g = goalProgress(store.getState(), today);
      setHTML(slot, g
        ? html`<div class="savings-target">
            <span class="savings-target__icon" aria-hidden="true">${g.goal.icon}</span>
            <span><span class="savings-target__label">Goes toward</span><strong>${g.goal.name}</strong></span>
          </div>`
        : html`<div class="savings-target savings-target--none">
            ${icon('info', { size: 18 })}
            <span>Savings are set aside from your balance. <button type="button" class="link-btn" data-f="create-goal">Create a goal</button> to track progress.</span>
          </div>`);
    };

    const renderDate = () => {
      $$('[data-date]', root).forEach((b) => b.classList.toggle('is-on', b.dataset.date === f.date));
      const custom = f.date !== today && f.date !== addDays(today, -1);
      root.querySelector('.date-input').classList.toggle('is-on', custom);
      root.querySelector('[data-slot="date-text"]').textContent = custom && isValidISODate(f.date) ? longDate(f.date) : 'Other date';
    };

    const renderImpact = () => {
      const s = store.getState();
      const cents = parseAmount(f.amount);
      const amt = Number.isFinite(cents) && cents > 0 ? cents : 0;
      if (!isValidISODate(f.date)) {
        setHTML(root.querySelector('[data-slot="impact"]'), '');
        return;
      }
      const key = monthKey(f.date);
      const without = { ...s, transactions: s.transactions.filter((t) => !tx || t.id !== tx.id) };
      const draft = { id: '__draft__', type: f.type, amount: amt, categoryId: f.type === 'savings' ? SAVINGS_CATEGORY_ID : f.categoryId, date: f.date, note: '', createdAt: '' };
      const before = summarizeMonth(s, key).remaining;
      const afterState = { ...without, transactions: amt ? [draft, ...without.transactions] : without.transactions };
      const after = summarizeMonth(afterState, key).remaining;
      const fmt = (v) => formatMoney(v, { currency });
      const changed = before !== after;
      const lines = [html`
        <div class="impact__row ${after < 0 ? 'is-over' : ''}">
          <span class="impact__label">Left in ${monthLabel(key, { withYear: key.slice(0, 4) !== today.slice(0, 4) })}</span>
          <span class="impact__nums">
            ${changed ? html`<span class="impact__before">${fmt(before)}</span>${icon('right', { size: 14 })}` : ''}
            <strong>${fmt(after)}</strong>
          </span>
        </div>`];

      if (f.type === 'expense') {
        const cat = s.categories.find((c) => c.id === f.categoryId);
        if (cat && cat.budget) {
          const spentOf = (st) => st.transactions.reduce((n, t) => n + (t.type === 'expense' && t.categoryId === cat.id && inMonth(t, key) ? t.amount : 0), 0);
          const leftAfter = cat.budget - spentOf(afterState);
          lines.push(html`
            <div class="impact__row ${leftAfter < 0 ? 'is-over' : ''}">
              <span class="impact__label">${cat.name} budget</span>
              <span class="impact__nums"><strong>${leftAfter < 0 ? `${fmt(-leftAfter)} over` : `${fmt(leftAfter)} left`}</strong></span>
            </div>`);
        }
      }
      if (f.type === 'savings') {
        const gBefore = goalProgress(s, today);
        if (gBefore) {
          const gAfter = goalProgress(afterState, today);
          lines.push(html`
            <div class="impact__row">
              <span class="impact__label">${gBefore.goal.name}</span>
              <span class="impact__nums">
                ${gAfter.ratio !== gBefore.ratio ? html`<span class="impact__before">${pct(gBefore.ratio)}</span>${icon('right', { size: 14 })}` : ''}
                <strong>${pct(gAfter.ratio)}</strong>
              </span>
            </div>`);
        }
      }
      setHTML(root.querySelector('[data-slot="impact"]'), html`${lines}`);
    };

    const collect = () => ({
      type: f.type,
      amount: parseAmount(f.amount),
      categoryId: f.type === 'savings' ? SAVINGS_CATEGORY_ID : f.categoryId,
      date: f.date,
      note: f.note,
    });

    const showErrors = (errors) => {
      setError(root, 'tx-amount', errors.amount);
      setError(root, 'tx-cat', errors.categoryId);
      setError(root, 'tx-date', errors.date);
      if (errors.amount) {
        shake(root.querySelector('.amount-field'));
        amountInput.focus();
      } else if (errors.categoryId) {
        shake(root.querySelector('.cat-grid'));
      }
    };

    const save = (keepOpen) => {
      const input = collect();
      if (!Number.isFinite(input.amount)) input.amount = 0;
      const res = editing ? store.updateTransaction(tx.id, input) : store.addTransaction(input);
      if (!res.ok) {
        showErrors(res.errors || {});
        return;
      }
      haptic(12);
      const amountLabel = formatMoney(res.tx.amount, { currency });
      if (editing) {
        toast('Changes saved');
        sheet.close();
        return;
      }
      const added = res.tx;
      toast(`${TYPE_META[added.type].done} · ${amountLabel}`, {
        action: 'Undo',
        onAction: () => store.deleteTransaction(added.id),
      });
      if (keepOpen) {
        f.amount = '';
        f.note = '';
        amountInput.value = '';
        amountInput.dispatchEvent(new Event('input'));
        noteInput.value = '';
        showErrors({});
        renderImpact();
        amountInput.focus();
      } else {
        sheet.close();
      }
    };

    root.addEventListener('click', async (e) => {
      const t = e.target.closest('[data-t]');
      if (t && t.dataset.t !== f.type) {
        rememberedCat[f.type] = f.categoryId;
        f.type = t.dataset.t;
        f.categoryId = rememberedCat[f.type] || suggestedCategory(store.getState(), f.type, today);
        setError(root, 'tx-cat', '');
        renderType();
        return;
      }
      const cat = e.target.closest('[data-cat]');
      if (cat) {
        f.categoryId = cat.dataset.cat;
        $$('[data-cat]', root).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.cat === f.categoryId)));
        setError(root, 'tx-cat', '');
        renderImpact();
        return;
      }
      const d = e.target.closest('[data-date]');
      if (d) {
        f.date = d.dataset.date;
        dateInput.value = f.date;
        renderDate();
        renderImpact();
        return;
      }
      const act = e.target.closest('[data-f]');
      if (!act) return;
      const a = act.dataset.f;
      if (a === 'save') save(false);
      else if (a === 'save-new') save(true);
      else if (a === 'new-cat') {
        openCategoryForm({
          type: f.type,
          onSaved: (c) => {
            f.categoryId = c.id;
            renderCats();
            renderImpact();
          },
        });
      } else if (a === 'create-goal') {
        openGoalForm({ onSaved: () => { renderSavings(); renderImpact(); } });
      } else if (a === 'delete') {
        const removed = store.deleteTransaction(tx.id);
        sheet.close();
        haptic([6, 30, 6]);
        if (removed) toast('Transaction deleted', { action: 'Undo', onAction: () => store.restoreTransaction(removed) });
      } else if (a === 'duplicate') {
        const copy = { ...tx, type: f.type, amount: parseAmount(f.amount) || tx.amount, categoryId: f.categoryId, note: f.note };
        sheet.close();
        openTransactionForm({ copyOf: copy });
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      save(false);
    });
    amountInput.addEventListener('input', () => {
      f.amount = amountInput.value;
      if (Number.isFinite(parseAmount(f.amount))) setError(root, 'tx-amount', '');
      renderImpact();
    });
    amountInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        save(false);
      }
    });
    dateInput.addEventListener('click', () => {
      try { dateInput.showPicker?.(); } catch { /* not allowed here */ }
    });
    dateInput.addEventListener('change', () => {
      if (isValidISODate(dateInput.value)) {
        f.date = dateInput.value;
        setError(root, 'tx-date', '');
      }
      renderDate();
      renderImpact();
    });
    noteInput.addEventListener('input', () => { f.note = noteInput.value; });
    noteInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        save(false);
      }
    });

    renderType();
    renderDate();
    if (!editing) {
      // Focus once the sheet has slid in so mobile keyboards open smoothly.
      setTimeout(() => amountInput.focus({ preventScroll: true }), 260);
    }
  }
}

// ---------------------------------------------------------------------------
// Category form
// ---------------------------------------------------------------------------

const EMOJI = {
  expense: ['🏠', '🛒', '🍜', '☕', '🍺', '🚌', '🚗', '⛽', '💡', '📶', '🩺', '💊', '🏋️', '🛍️', '👕', '💇', '🎬', '🎮', '🎵', '📱', '✈️', '🏖️', '🎁', '📚', '🎓', '👶', '🐶', '🧾', '🏦', '🔧', '🧹', '🌱', '❤️', '📦'],
  income: ['💼', '💻', '📈', '🎉', '💰', '🏦', '🧾', '🛠️', '🎨', '📦', '🏠', '🎁', '💵', '🪙', '🤝', '⭐'],
};

export function openCategoryForm({ category = null, type = 'expense', onSaved } = {}) {
  const state = store.getState();
  const currency = state.settings.currency;
  const editing = Boolean(category);
  const catType = editing ? category.type : type;
  const f = {
    name: editing ? category.name : '',
    icon: editing ? category.icon
      : EMOJI[catType].find((e) => !state.categories.some((c) => c.icon === e)) || EMOJI[catType][0],
    color: editing ? category.color : (state.categories.filter((c) => c.type === catType).length) % COLOR_SLOTS,
    budget: editing && category.budget ? centsToInput(category.budget, currency) : '',
  };
  const canDelete = editing && !category.system && category.id !== 'other' && category.id !== 'other-in';
  const icons = EMOJI[catType].includes(f.icon) ? EMOJI[catType] : [f.icon, ...EMOJI[catType]];

  const sheet = openSheet({
    title: editing ? 'Edit category' : `New ${catType} category`,
    body: html`
      <form class="cat-form" novalidate>
        <div class="cat-preview" data-slot="preview"></div>
        <label class="field" for="cat-name">
          <span class="field__label">Name</span>
          <input class="input" id="cat-name" maxlength="${NAME_MAX}" value="${f.name}" placeholder="${catType === 'expense' ? 'e.g. Pets' : 'e.g. Side hustle'}" aria-describedby="cat-name-err">
          <p class="field-error" id="cat-name-err" role="alert"></p>
        </label>
        <fieldset class="field">
          <legend class="field__label">Icon</legend>
          <div class="emoji-grid" role="radiogroup" aria-label="Icon">
            ${icons.map((e) => html`<button type="button" role="radio" class="emoji-opt" data-emoji="${e}" aria-checked="${e === f.icon}" aria-label="${e}">${e}</button>`)}
          </div>
          <label class="emoji-custom">
            <span>Or type any emoji</span>
            <input class="input input--sm" id="cat-emoji" maxlength="8" placeholder="🙂" aria-label="Custom emoji">
          </label>
        </fieldset>
        <fieldset class="field">
          <legend class="field__label">Color</legend>
          <div class="swatches" role="radiogroup" aria-label="Color">
            ${Array.from({ length: COLOR_SLOTS }, (_, i) => html`<button type="button" role="radio" class="swatch" data-color="${i}" style="--c:var(--cat-${i})" aria-checked="${i === f.color}" aria-label="Color ${i + 1}"></button>`)}
          </div>
        </fieldset>
        ${catType === 'expense' ? html`
          <div class="field">
            <span class="field__label">Monthly budget <span class="field__opt">optional</span></span>
            ${amountField({ id: 'cat-budget', value: f.budget, currency, label: 'Monthly budget' })}
            <p class="field__help">Leave empty for no limit.</p>
          </div>` : ''}
      </form>`,
    footer: html`
      <div class="btn-row">
        ${canDelete ? html`<button type="button" class="icon-btn icon-btn--outline icon-btn--danger" data-f="delete" aria-label="Delete category">${icon('trash')}</button>` : ''}
        <button type="button" class="btn btn--primary btn--grow" data-f="save">${editing ? 'Save category' : 'Create category'}</button>
      </div>`,
    onMount: (s) => bind(s.el),
  });

  function bind(root) {
    const nameInput = root.querySelector('#cat-name');
    const budgetInput = root.querySelector('#cat-budget');
    const emojiInput = root.querySelector('#cat-emoji');
    if (budgetInput) sanitizeAmountInput(budgetInput, currency);

    const renderPreview = () => {
      setHTML(root.querySelector('[data-slot="preview"]'), html`
        ${catChip({ icon: f.icon, color: f.color }, { size: 'lg' })}
        <span class="cat-preview__name">${f.name || 'Category name'}</span>`);
    };
    const save = () => {
      const budget = budgetInput && budgetInput.value ? parseAmount(budgetInput.value) : null;
      const res = store.saveCategory({
        id: editing ? category.id : undefined,
        type: catType,
        name: nameInput.value,
        icon: f.icon,
        color: f.color,
        budget: Number.isFinite(budget) ? budget : null,
      });
      if (!res.ok) {
        setError(root, 'cat-name', res.errors.name);
        shake(nameInput);
        nameInput.focus();
        return;
      }
      haptic(10);
      toast(editing ? 'Category saved' : 'Category created');
      sheet.close();
      onSaved?.(res.category || category);
    };

    root.addEventListener('click', async (e) => {
      const em = e.target.closest('[data-emoji]');
      if (em) {
        f.icon = em.dataset.emoji;
        emojiInput.value = '';
        $$('[data-emoji]', root).forEach((b) => b.setAttribute('aria-checked', String(b === em)));
        renderPreview();
        return;
      }
      const sw = e.target.closest('[data-color]');
      if (sw) {
        f.color = Number(sw.dataset.color);
        $$('[data-color]', root).forEach((b) => b.setAttribute('aria-checked', String(b === sw)));
        renderPreview();
        return;
      }
      const act = e.target.closest('[data-f]');
      if (!act) return;
      if (act.dataset.f === 'save') save();
      if (act.dataset.f === 'delete') {
        const n = store.countTransactionsInCategory(category.id);
        const fallback = category.type === 'income' ? 'Other income' : 'Other';
        const ok = await confirmSheet({
          title: `Delete "${category.name}"?`,
          message: n ? `${n} transaction${n === 1 ? '' : 's'} will move to "${fallback}".` : 'This category has no transactions.',
          confirmLabel: 'Delete category',
        });
        if (!ok) return;
        store.deleteCategory(category.id);
        sheet.close();
        toast('Category deleted');
      }
    });
    nameInput.addEventListener('input', () => {
      f.name = nameInput.value;
      setError(root, 'cat-name', '');
      renderPreview();
    });
    emojiInput.addEventListener('input', () => {
      const value = emojiInput.value.trim();
      if (!value) return;
      // Keep just the first grapheme the person typed.
      const seg = typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)][0].segment
        : [...value][0];
      f.icon = seg;
      $$('[data-emoji]', root).forEach((b) => b.setAttribute('aria-checked', 'false'));
      renderPreview();
    });
    root.querySelector('.cat-form').addEventListener('submit', (e) => { e.preventDefault(); save(); });
    renderPreview();
    if (!editing) setTimeout(() => nameInput.focus({ preventScroll: true }), 260);
  }
}

// ---------------------------------------------------------------------------
// Savings goal form
// ---------------------------------------------------------------------------

const GOAL_ICONS = ['🎯', '🛟', '✈️', '🏠', '🚗', '💻', '🎓', '💍', '👶', '🏝️', '📱', '🎸'];

export function openGoalForm({ onSaved } = {}) {
  const state = store.getState();
  const currency = state.settings.currency;
  const goal = state.goal;
  const today = todayISO();
  const f = {
    icon: goal ? goal.icon : GOAL_ICONS[0],
    deadline: goal ? goal.deadline || '' : '',
  };
  const presets = [
    ['6 months', `${addMonths(monthKey(today), 6)}-01`],
    ['1 year', `${addMonths(monthKey(today), 12)}-01`],
    ['2 years', `${addMonths(monthKey(today), 24)}-01`],
  ];

  const sheet = openSheet({
    title: goal ? 'Edit savings goal' : 'New savings goal',
    body: html`
      <form class="goal-form" novalidate>
        <div class="emoji-row" role="radiogroup" aria-label="Goal icon">
          ${(GOAL_ICONS.includes(f.icon) ? GOAL_ICONS : [f.icon, ...GOAL_ICONS]).map((e) => html`
            <button type="button" role="radio" class="emoji-opt" data-emoji="${e}" aria-checked="${e === f.icon}" aria-label="${e}">${e}</button>`)}
        </div>
        <label class="field" for="goal-name">
          <span class="field__label">Goal name</span>
          <input class="input" id="goal-name" maxlength="${NAME_MAX}" value="${goal ? goal.name : ''}" placeholder="e.g. Emergency fund" aria-describedby="goal-name-err">
          <p class="field-error" id="goal-name-err" role="alert"></p>
        </label>
        <div class="field">
          <span class="field__label">Target amount</span>
          ${amountField({ id: 'goal-target', value: goal ? centsToInput(goal.target, currency) : '', currency, label: 'Target amount' })}
        </div>
        <div class="field">
          <span class="field__label">Already saved <span class="field__opt">optional</span></span>
          ${amountField({ id: 'goal-start', value: goal && goal.startingAmount ? centsToInput(goal.startingAmount, currency) : '', currency, label: 'Already saved' })}
          <p class="field__help">Money you'd put aside before using the app.</p>
        </div>
        <div class="field">
          <span class="field__label" id="goal-date-label">Target date <span class="field__opt">optional</span></span>
          <div class="date-row" role="group" aria-labelledby="goal-date-label">
            ${presets.map(([label, d]) => html`<button type="button" class="chip" data-deadline="${d}">${label}</button>`)}
            <button type="button" class="chip" data-deadline="">No date</button>
          </div>
          <input type="date" class="input" id="goal-date" value="${f.deadline}" min="${addDays(today, 1)}" aria-label="Target date">
        </div>
      </form>`,
    footer: html`
      <div class="btn-row">
        ${goal ? html`<button type="button" class="icon-btn icon-btn--outline icon-btn--danger" data-f="delete" aria-label="Delete goal">${icon('trash')}</button>` : ''}
        <button type="button" class="btn btn--primary btn--grow" data-f="save">${goal ? 'Save goal' : 'Create goal'}</button>
      </div>`,
    onMount: (s) => bind(s.el),
  });

  function bind(root) {
    const name = root.querySelector('#goal-name');
    const target = root.querySelector('#goal-target');
    const start = root.querySelector('#goal-start');
    const dateInput = root.querySelector('#goal-date');
    sanitizeAmountInput(target, currency);
    sanitizeAmountInput(start, currency);

    const renderDeadline = () => {
      $$('[data-deadline]', root).forEach((b) => b.classList.toggle('is-on', b.dataset.deadline === f.deadline));
      dateInput.value = f.deadline;
    };

    const save = () => {
      const t = parseAmount(target.value);
      const st = start.value ? parseAmount(start.value) : 0;
      const res = store.saveGoal({
        name: name.value,
        icon: f.icon,
        target: Number.isFinite(t) ? t : 0,
        startingAmount: Number.isFinite(st) ? st : -1,
        deadline: isValidISODate(f.deadline) ? f.deadline : null,
      });
      if (!res.ok) {
        setError(root, 'goal-name', res.errors.name);
        setError(root, 'goal-target', res.errors.target);
        setError(root, 'goal-start', res.errors.startingAmount);
        shake(root.querySelector('.goal-form'));
        return;
      }
      haptic(12);
      toast(goal ? 'Goal updated' : 'Goal created');
      sheet.close();
      onSaved?.();
    };

    root.addEventListener('click', async (e) => {
      const em = e.target.closest('[data-emoji]');
      if (em) {
        f.icon = em.dataset.emoji;
        $$('[data-emoji]', root).forEach((b) => b.setAttribute('aria-checked', String(b === em)));
        return;
      }
      const dl = e.target.closest('[data-deadline]');
      if (dl) {
        f.deadline = dl.dataset.deadline;
        renderDeadline();
        return;
      }
      const act = e.target.closest('[data-f]');
      if (!act) return;
      if (act.dataset.f === 'save') save();
      if (act.dataset.f === 'delete') {
        const ok = await confirmSheet({
          title: 'Delete this goal?',
          message: 'Your savings transactions stay in Activity. Only the goal and its target are removed.',
          confirmLabel: 'Delete goal',
        });
        if (!ok) return;
        const previous = store.deleteGoal();
        sheet.close();
        toast('Goal deleted', { action: 'Undo', onAction: () => store.restoreGoal(previous) });
      }
    });
    dateInput.addEventListener('change', () => {
      f.deadline = isValidISODate(dateInput.value) ? dateInput.value : '';
      renderDeadline();
    });
    root.querySelector('.goal-form').addEventListener('submit', (e) => { e.preventDefault(); save(); });
    renderDeadline();
    if (!goal) setTimeout(() => name.focus({ preventScroll: true }), 260);
  }
}

// ---------------------------------------------------------------------------
// Budgets editor
// ---------------------------------------------------------------------------

export function openBudgetsForm() {
  const ctx = getCtx();
  const { state } = ctx;
  const currency = state.settings.currency;
  const month = ctx.ui.month;
  const prev = addMonths(month, -1);
  const cats = state.categories.filter((c) => c.type === 'expense');
  const lastMonth = new Map(breakdownByCategory(state, prev, 'expense').rows.map((r) => [r.category.id, r.amount]));
  const income = summarizeMonth(state, month).income || summarizeMonth(state, prev).income;
  const roundUp = (cents) => Math.ceil(cents / 1000) * 1000; // to the next 10

  const sheet = openSheet({
    title: 'Monthly budgets',
    className: 'sheet-layer--form',
    body: html`
      <div class="budget-sum" data-slot="sum" aria-live="polite"></div>
      <button type="button" class="btn btn--ghost btn--sm btn--block" data-f="fill">${icon('sparkle', { size: 16 })} Fill empty ones from ${monthLabel(prev, { withYear: false })}'s spending</button>
      <ul class="budget-edit" role="list">
        ${cats.map((c) => html`
          <li class="budget-edit__row">
            ${catChip(c, { size: 'sm' })}
            <label class="budget-edit__label" for="b-${c.id}">
              <span class="budget-edit__name">${c.name}</span>
              <span class="budget-edit__hint">${lastMonth.get(c.id) ? `${formatMoney(lastMonth.get(c.id), { currency, whole: true })} last month` : 'Nothing last month'}</span>
            </label>
            <span class="budget-edit__input">
              <input id="b-${c.id}" class="input input--amount" type="text" inputmode="decimal" autocomplete="off"
                data-budget="${c.id}" placeholder="—" value="${c.budget ? centsToInput(c.budget, currency) : ''}" aria-label="${c.name} monthly budget">
            </span>
          </li>`)}
      </ul>`,
    footer: html`<div class="btn-row"><button type="button" class="btn btn--primary btn--grow" data-f="save">Save budgets</button></div>`,
    onMount: (s) => bind(s.el),
  });

  function bind(root) {
    const inputs = $$('[data-budget]', root);
    inputs.forEach((i) => sanitizeAmountInput(i, currency));
    const renderSum = () => {
      const total = inputs.reduce((n, i) => {
        const v = parseAmount(i.value);
        return n + (Number.isFinite(v) ? v : 0);
      }, 0);
      const fmt = (v) => formatMoney(v, { currency, whole: true });
      const unplanned = income - total;
      setHTML(root.querySelector('[data-slot="sum"]'), html`
        <div class="budget-sum__main">
          <span class="budget-sum__label">Total planned</span>
          <span class="budget-sum__value">${fmt(total)}</span>
        </div>
        ${income ? html`
          ${meter(total / income, total > income ? 'over' : 'accent', { label: 'Planned share of income' })}
          <p class="budget-sum__foot ${unplanned < 0 ? 'is-over' : ''}">
            ${unplanned >= 0
              ? `${fmt(unplanned)} of ${fmt(income)} income not yet planned`
              : `${fmt(-unplanned)} more than your ${fmt(income)} income`}
          </p>` : html`<p class="budget-sum__foot">Add income to compare your plan against it.</p>`}`);
    };
    root.addEventListener('input', (e) => {
      if (e.target.matches('[data-budget]')) renderSum();
    });
    root.addEventListener('click', (e) => {
      const act = e.target.closest('[data-f]');
      if (!act) return;
      if (act.dataset.f === 'fill') {
        let filled = 0;
        for (const i of inputs) {
          const spent = lastMonth.get(i.dataset.budget);
          if (!i.value && spent) {
            i.value = centsToInput(roundUp(spent), currency);
            filled += 1;
          }
        }
        renderSum();
        toast(filled ? `Filled ${filled} budget${filled === 1 ? '' : 's'}` : 'Nothing to fill');
      }
      if (act.dataset.f === 'save') {
        const budgets = {};
        for (const i of inputs) {
          const v = i.value ? parseAmount(i.value) : null;
          budgets[i.dataset.budget] = Number.isFinite(v) && v > 0 ? v : null;
        }
        store.setBudgets(budgets);
        haptic(12);
        toast('Budgets saved');
        sheet.close();
      }
    });
    renderSum();
  }
}

// ---------------------------------------------------------------------------
// Pickers & detail
// ---------------------------------------------------------------------------

export function openMonthPicker() {
  const ctx = getCtx();
  const current = currentMonthKey();
  const months = new Set(activeMonths(ctx.state, ctx.today));
  months.add(ctx.ui.month);
  months.add(addMonths(current, 1));
  const list = [...months].sort().reverse();
  const sheet = openSheet({
    title: 'Choose month',
    className: 'sheet-layer--compact',
    body: html`
      <ul class="pick-list" role="list">
        ${list.map((key) => {
          const s = summarizeMonth(ctx.state, key);
          return html`
            <li>
              <button type="button" class="pick-row ${key === ctx.ui.month ? 'is-on' : ''}" data-month="${key}" aria-current="${key === ctx.ui.month}">
                <span class="pick-row__main">
                  <span class="pick-row__label">${monthLabel(key)}${key === current ? html` <span class="tag">Now</span>` : ''}</span>
                  <span class="pick-row__sub">${s.count ? `${s.count} transaction${s.count === 1 ? '' : 's'}` : 'No transactions'}</span>
                </span>
                <span class="pick-row__amt amt">${s.count ? formatMoney(s.net, { currency: ctx.currency, sign: 'always', whole: true }) : ''}</span>
                ${key === ctx.ui.month ? icon('check', { size: 18, cls: 'pick-row__check' }) : ''}
              </button>
            </li>`;
        })}
      </ul>`,
  });
  sheet.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-month]');
    if (!b) return;
    ctx.ui.month = b.dataset.month;
    sheet.close();
    ctx.refresh();
  });
}

export function openCategoryPicker({ type = 'all', selected = null, onPick }) {
  const state = store.getState();
  const groups = type === 'all' ? ['expense', 'income'] : type === 'savings' ? [] : [type];
  const sheet = openSheet({
    title: 'Filter by category',
    className: 'sheet-layer--compact',
    body: html`
      <ul class="pick-list" role="list">
        <li><button type="button" class="pick-row ${selected ? '' : 'is-on'}" data-pick="">
          <span class="pick-row__main"><span class="pick-row__label">All categories</span></span>
          ${selected ? '' : icon('check', { size: 18, cls: 'pick-row__check' })}
        </button></li>
        ${groups.map((g) => html`
          <li class="pick-list__head">${g === 'expense' ? 'Expenses' : 'Income'}</li>
          ${state.categories.filter((c) => c.type === g).map((c) => html`
            <li><button type="button" class="pick-row ${selected === c.id ? 'is-on' : ''}" data-pick="${c.id}">
              ${catChip(c, { size: 'sm' })}
              <span class="pick-row__main"><span class="pick-row__label">${c.name}</span></span>
              ${selected === c.id ? icon('check', { size: 18, cls: 'pick-row__check' }) : ''}
            </button></li>`)}`)}
      </ul>`,
  });
  sheet.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    sheet.close();
    onPick(b.dataset.pick || null);
  });
}

export function openCategoryDetail(categoryId) {
  const month = getCtx().ui.month;

  function body(ctx) {
    const cat = getCategory(ctx.state, categoryId, ctx.cats);
    const list = ctx.state.transactions.filter((t) => t.categoryId === categoryId && inMonth(t, month));
    const b = breakdownByCategory(ctx.state, month, cat.type === 'income' ? 'income' : 'expense');
    const row = b.rows.find((r) => r.category.id === categoryId);
    const total = row ? row.amount : 0;
    const prevTotal = ctx.state.transactions
      .filter((t) => t.categoryId === categoryId && inMonth(t, addMonths(month, -1)))
      .reduce((n, t) => n + t.amount, 0);
    const diff = total - prevTotal;
    const budget = cat.type === 'expense' && cat.budget ? cat.budget : null;
    const ratio = budget ? total / budget : 0;
    const status = ratio > 1 ? 'over' : ratio >= 0.85 ? 'warning' : 'ok';
    return html`
      <p class="detail-month">${monthLabel(month)}</p>
      <dl class="kpis">
        <div class="kpi"><dt>Total</dt><dd>${ctx.money(total)}</dd></div>
        <div class="kpi"><dt>Share</dt><dd>${row ? pct(row.share) : '0%'}</dd></div>
        <div class="kpi"><dt>vs last month</dt><dd>${prevTotal ? `${diff >= 0 ? '+' : '−'}${ctx.money(Math.abs(diff), { whole: true })}` : '—'}</dd></div>
      </dl>
      ${budget ? html`
        <div class="detail-budget">
          <div class="budget-row__top">
            <span class="budget-row__name">Budget</span>
            <span class="budget-row__amt"><strong>${ctx.money(total, { whole: true })}</strong> / ${ctx.money(budget, { whole: true })}</span>
          </div>
          ${meter(ratio, status, { label: `${cat.name} budget used` })}
          <div class="budget-row__foot">
            ${status === 'over' ? statusBadge('over', `Over by ${ctx.money(total - budget)}`)
              : status === 'warning' ? statusBadge('warning', `${ctx.money(budget - total)} left`)
                : html`<span class="budget-row__left">${ctx.money(budget - total)} left</span>`}
            <span class="budget-row__pct">${pct(ratio)}</span>
          </div>
        </div>` : ''}
      ${list.length
        ? html`<ul class="tx-list" role="list">${list.map((tx) => txRow(ctx, tx, { showDate: true }))}</ul>`
        : html`<p class="hint">No transactions in this category this month.</p>`}`;
  }

  const ctx0 = getCtx();
  const cat0 = getCategory(ctx0.state, categoryId, ctx0.cats);
  let unsubscribe = null;
  const sheet = openSheet({
    title: html`<span class="title-with-chip">${catChip(cat0, { size: 'sm' })}${cat0.name}</span>`,
    body: body(ctx0),
    footer: html`
      <div class="btn-row">
        ${cat0.id !== '__none__' && cat0.type !== 'savings' ? html`<button type="button" class="btn btn--ghost" data-f="edit">${icon('edit', { size: 16 })} Edit</button>` : ''}
        <button type="button" class="btn btn--primary btn--grow" data-f="activity">See in Activity</button>
      </div>`,
    onClose: () => unsubscribe?.(),
  });
  unsubscribe = store.subscribe(() => {
    const ctx = getCtx();
    if (!ctx.state.categories.some((c) => c.id === categoryId)) {
      sheet.close();
      return;
    }
    setHTML(sheet.el.querySelector('.sheet__body'), body(ctx));
  });

  sheet.el.addEventListener('click', (e) => {
    const editTx = e.target.closest('[data-action="edit-tx"]');
    if (editTx) {
      e.stopPropagation();
      const tx = store.getState().transactions.find((t) => t.id === editTx.dataset.id);
      if (tx) openTransactionForm({ tx });
      return;
    }
    const act = e.target.closest('[data-f]');
    if (!act) return;
    if (act.dataset.f === 'edit') {
      const cat = store.getState().categories.find((c) => c.id === categoryId);
      if (cat) openCategoryForm({ category: cat });
    }
    if (act.dataset.f === 'activity') {
      closeAllSheets().then(() => {
        const ctx = getCtx();
        Object.assign(ctx.ui.activity, { categoryId, type: cat0.type, scope: 'month', query: '' });
        ctx.navigate('activity');
      });
    }
  });
}
