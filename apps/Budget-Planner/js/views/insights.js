// Insights: spending (or income) by category, budget meters, and a six-month
// income-vs-expenses trend.

import { html, icon, setHTML } from '../ui.js';
import { breakdownByCategory, budgetStatus, monthlyTrend } from '../model.js';
import { monthLabel, shortMonthLabel, addMonths } from '../dates.js';
import { monthSwitcher, emptyState, sectionHead, catChip, statusBadge, pct } from '../components.js';
import { columnChart, autoResize, meter } from '../charts.js';
import { categoryRanks } from './home.js';

let stopResize = null;

function deltaText(ctx, cur, prev) {
  if (!prev) return '';
  const diff = cur - prev;
  if (Math.abs(diff) < 100) return 'same as last month';
  const ratio = Math.abs(diff) / prev;
  return `${diff > 0 ? '▲' : '▼'} ${ratio >= 10 ? '10×+' : pct(ratio)} vs ${shortMonthLabel(addMonths(ctx.ui.month, -1))}`;
}

function breakdownCard(ctx) {
  const type = ctx.ui.insightsType;
  const b = breakdownByCategory(ctx.state, ctx.ui.month, type);
  const prevTotal = b.rows.reduce((s, r) => s + r.prevAmount, 0);
  const title = type === 'expense' ? 'By category' : 'By source';
  return html`
    <section class="card" aria-labelledby="bd-title">
      <div class="section-head">
        <div>
          <h2 class="section-head__title section-head__title--nowrap" id="bd-title">${title}</h2>
        </div>
        <div class="seg seg--sm" role="radiogroup" aria-label="Breakdown type">
          <button type="button" role="radio" data-action="insights-type" data-value="expense" aria-checked="${type === 'expense'}">Spending</button>
          <button type="button" role="radio" data-action="insights-type" data-value="income" aria-checked="${type === 'income'}">Income</button>
        </div>
      </div>
      ${b.rows.length ? html`
        <div class="total-line">
          <span class="total-line__value">${ctx.money(b.total)}</span>
          <span class="total-line__delta">${deltaText(ctx, b.total, prevTotal)}</span>
        </div>
        ${categoryRanks(ctx, b.rows, { total: b.total })}
        <p class="hint">${icon('info', { size: 14 })} Bars compare each category with the largest. Tap one for details.</p>`
      : emptyState({
        art: 'chart',
        title: type === 'expense' ? 'No spending this month' : 'No income this month',
        text: 'Your breakdown appears as soon as you add a transaction.',
        action: html`<button type="button" class="btn btn--ghost btn--sm" data-action="add" data-type="${type}">Add ${type === 'expense' ? 'an expense' : 'income'}</button>`,
      })}
    </section>`;
}

function budgetsCard(ctx) {
  const b = budgetStatus(ctx.state, ctx.ui.month);
  const edit = html`<button type="button" class="link-btn" data-action="edit-budgets">${b.rows.length ? 'Edit' : 'Set up'}</button>`;
  if (!b.rows.length) {
    return html`
      <section class="card">
        ${sectionHead('Budgets', { action: edit })}
        ${emptyState({
          art: 'target',
          title: 'No monthly limits yet',
          text: 'Give categories a monthly budget to see how much is left as you spend.',
          action: html`<button type="button" class="btn btn--primary btn--sm" data-action="edit-budgets">Set budgets</button>`,
        })}
      </section>`;
  }
  const left = b.budgeted - b.spentInBudgets;
  return html`
    <section class="card">
      ${sectionHead('Budgets', { sub: `${b.rows.length} categor${b.rows.length === 1 ? 'y' : 'ies'} with a monthly limit`, action: edit })}
      <dl class="kpis">
        <div class="kpi"><dt>Planned</dt><dd>${ctx.money(b.budgeted, { whole: true })}</dd></div>
        <div class="kpi"><dt>Spent</dt><dd>${ctx.money(b.spentInBudgets, { whole: true })}</dd></div>
        <div class="kpi"><dt>${left >= 0 ? 'Left' : 'Over'}</dt><dd class="${left < 0 ? 'is-over' : ''}">${ctx.money(Math.abs(left), { whole: true })}</dd></div>
      </dl>
      <ul class="budget-list" role="list">
        ${b.rows.map((r) => html`
          <li>
            <button type="button" class="budget-row" data-action="cat-detail" data-id="${r.category.id}">
              ${catChip(r.category, { size: 'sm' })}
              <span class="budget-row__body">
                <span class="budget-row__top">
                  <span class="budget-row__name">${r.category.name}</span>
                  <span class="budget-row__amt"><strong>${ctx.money(r.spent, { whole: true })}</strong> / ${ctx.money(r.budget, { whole: true })}</span>
                </span>
                ${meter(r.ratio, r.status, { label: `${r.category.name} budget used` })}
                <span class="budget-row__foot">
                  ${r.status === 'over'
                    ? statusBadge('over', `Over by ${ctx.money(-r.left)}`)
                    : r.status === 'warning'
                      ? statusBadge('warning', `${ctx.money(r.left)} left`)
                      : html`<span class="budget-row__left">${ctx.money(r.left)} left</span>`}
                  <span class="budget-row__pct">${pct(r.ratio)}</span>
                </span>
              </span>
            </button>
          </li>`)}
      </ul>
      ${b.unbudgetedSpent > 0 ? html`<p class="hint">${icon('info', { size: 14 })} ${ctx.money(b.unbudgetedSpent)} was spent in categories without a budget.</p>` : ''}
    </section>`;
}

function trendCard(ctx, trend) {
  const hasData = trend.some((r) => r.income || r.expense);
  const avgSpend = Math.round(trend.reduce((s, r) => s + r.expense, 0) / trend.length);
  return html`
    <section class="card">
      ${sectionHead('Income vs expenses', { sub: `Last 6 months · avg spend ${ctx.money(avgSpend, { whole: true })}/mo` })}
      ${hasData ? html`
        <ul class="legend" aria-label="Legend">
          <li><span class="legend__swatch" style="background:var(--series-income)"></span>Income</li>
          <li><span class="legend__swatch" style="background:var(--series-expense)"></span>Expenses</li>
        </ul>
        <div class="chart-host" id="trend-chart"></div>
        <details class="table-toggle">
          <summary>Show as table</summary>
          <table class="data-table">
            <thead><tr><th scope="col">Month</th><th scope="col">Income</th><th scope="col">Expenses</th><th scope="col">Net</th></tr></thead>
            <tbody>
              ${trend.map((r) => html`<tr class="${r.key === ctx.ui.month ? 'is-current' : ''}">
                <th scope="row">${monthLabel(r.key, { short: true })}</th>
                <td>${ctx.money(r.income, { whole: true })}</td>
                <td>${ctx.money(r.expense, { whole: true })}</td>
                <td class="${r.income - r.expense < 0 ? 'is-over' : ''}">${ctx.money(r.income - r.expense, { whole: true, sign: 'always' })}</td>
              </tr>`)}
            </tbody>
          </table>
        </details>`
      : emptyState({ art: 'chart', title: 'No history yet', text: 'Your monthly trend fills in as you add transactions.' })}
    </section>`;
}

export function mount(root, ctx) {
  update(root, ctx);
}

export function update(root, ctx) {
  const trend = monthlyTrend(ctx.state, ctx.ui.month, 6);
  setHTML(root, html`
    <header class="topbar"><h1 class="topbar__title">Insights</h1></header>
    ${monthSwitcher(ctx)}
    ${breakdownCard(ctx)}
    ${budgetsCard(ctx)}
    ${trendCard(ctx, trend)}
  `);

  stopResize?.();
  stopResize = null;
  const host = root.querySelector('#trend-chart');
  if (host) {
    stopResize = autoResize(host, () => columnChart(host, {
      label: 'Income and expenses for the last six months',
      rows: trend.map((r) => ({
        label: shortMonthLabel(r.key),
        fullLabel: monthLabel(r.key),
        values: [r.income, r.expense],
        net: r.income - r.expense,
      })),
      series: [
        { name: 'Income', color: 'var(--series-income)' },
        { name: 'Expenses', color: 'var(--series-expense)' },
      ],
      highlight: trend.length - 1,
      format: (v) => ctx.money(v),
      formatAxis: (v) => ctx.money(v, { compact: true }),
      extraRows: (row) => [['Net', ctx.money(row.net, { sign: 'always' })]],
    }));
  }
}

export function unmount() {
  stopResize?.();
  stopResize = null;
}

export const actions = {
  'insights-type': (el, ctx) => {
    ctx.ui.insightsType = el.dataset.value;
    ctx.refresh();
  },
};
