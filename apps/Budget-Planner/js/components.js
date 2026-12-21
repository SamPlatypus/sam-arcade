// Shared view fragments.

import { html, icon } from './ui.js';
import { getCategory, groupByDay } from './model.js';
import { dayLabel, monthLabel, currentMonthKey } from './dates.js';

export function catColorVar(category) {
  return category.color >= 0 ? `var(--cat-${category.color})` : 'var(--muted)';
}

export function catChip(category, { size = 'md' } = {}) {
  return html`<span class="cat-chip cat-chip--${size}" style="--c:${catColorVar(category)}" aria-hidden="true">${category.icon}</span>`;
}

export function amountText(ctx, tx, { towardGoal = false } = {}) {
  if (tx.type === 'income' || (towardGoal && tx.type === 'savings')) return ctx.money(tx.amount, { sign: 'always' });
  return ctx.money(-tx.amount, { sign: 'always' });
}

export function monthSwitcher(ctx, { compact = false } = {}) {
  const isCurrent = ctx.ui.month === currentMonthKey();
  return html`
    <div class="month-switch ${compact ? 'month-switch--compact' : ''}">
      <button type="button" class="icon-btn icon-btn--sm" data-action="month-prev" aria-label="Previous month">${icon('left', { size: 18 })}</button>
      <button type="button" class="month-switch__label" data-action="month-pick" aria-label="Choose month, currently ${monthLabel(ctx.ui.month)}">
        ${monthLabel(ctx.ui.month)}${isCurrent ? '' : html`<span class="dot-hint" aria-hidden="true"></span>`}
      </button>
      <button type="button" class="icon-btn icon-btn--sm" data-action="month-next" aria-label="Next month">${icon('right', { size: 18 })}</button>
    </div>`;
}

export function txRow(ctx, tx, { showDate = false, towardGoal = false } = {}) {
  const cat = getCategory(ctx.state, tx.categoryId, ctx.cats);
  const title = tx.note || cat.name;
  const subParts = [];
  if (tx.note) subParts.push(cat.name);
  if (showDate) subParts.push(dayLabel(tx.date, ctx.today));
  if (!subParts.length) subParts.push(tx.type === 'income' ? 'Income' : tx.type === 'savings' ? 'To savings' : 'Expense');
  const aria = `${title}, ${cat.name}, ${amountText(ctx, tx, { towardGoal })}, ${dayLabel(tx.date, ctx.today)}. Tap to edit.`;
  return html`
    <li class="tx-item" data-id="${tx.id}">
      <div class="tx-swipe">
        <button type="button" class="tx-row" data-action="edit-tx" data-id="${tx.id}" aria-label="${aria}">
          ${catChip(cat)}
          <span class="tx-row__main">
            <span class="tx-row__title">${title}</span>
            <span class="tx-row__sub">${subParts.join(' · ')}</span>
          </span>
          <span class="tx-row__amt amt amt--${tx.type}">${amountText(ctx, tx, { towardGoal })}</span>
        </button>
      </div>
      <button type="button" class="tx-item__delete" data-action="delete-tx" data-id="${tx.id}" tabindex="-1" aria-hidden="true">
        ${icon('trash', { size: 20 })}<span>Delete</span>
      </button>
    </li>`;
}

export function txGroups(ctx, list) {
  return groupByDay(list).map((g) => html`
    <section class="day-group" aria-label="${dayLabel(g.date, ctx.today)}">
      <h3 class="day-group__head">
        <span>${dayLabel(g.date, ctx.today)}</span>
        <span class="day-group__net amt">${ctx.money(g.net, { sign: 'always' })}</span>
      </h3>
      <ul class="tx-list" role="list">${g.items.map((tx) => txRow(ctx, tx))}</ul>
    </section>`);
}

export function emptyState({ art = 'wallet', title, text, action = '' }) {
  return html`
    <div class="empty">
      <div class="empty__art" aria-hidden="true">${icon(art, { size: 30 })}</div>
      <p class="empty__title">${title}</p>
      ${text ? html`<p class="empty__text">${text}</p>` : ''}
      ${action}
    </div>`;
}

export function sectionHead(title, { action = '', sub = '' } = {}) {
  return html`
    <div class="section-head">
      <div>
        <h2 class="section-head__title">${title}</h2>
        ${sub ? html`<p class="section-head__sub">${sub}</p>` : ''}
      </div>
      ${action}
    </div>`;
}

export function statusBadge(status, label) {
  const ico = status === 'over' || status === 'behind' || status === 'overdue' ? 'alert'
    : status === 'warning' ? 'info' : 'check';
  return html`<span class="badge badge--${status}">${icon(ico, { size: 14 })}${label}</span>`;
}

export function pct(ratio, digits = 0) {
  if (!Number.isFinite(ratio)) return '—';
  return `${(ratio * 100).toFixed(digits)}%`;
}
