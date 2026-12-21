// Home: the month at a glance — live remaining balance, savings goal,
// where the money went, and the latest activity.

import { html, icon, setHTML, animateNumber } from '../ui.js';
import {
  summarizeMonth, breakdownByCategory, goalProgress, dailyAllowance, budgetStatus, inMonth,
} from '../model.js';
import { daysLeftInMonth, monthLabel, currentMonthKey } from '../dates.js';
import {
  monthSwitcher, txRow, emptyState, sectionHead, catChip, pct,
} from '../components.js';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Good evening';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function categoryRanks(ctx, rows, { limit = Infinity, total } = {}) {
  const shown = rows.slice(0, limit);
  const max = shown.length ? shown[0].amount : 0;
  return html`<ul class="rank-list" role="list">
    ${shown.map((r) => html`
      <li>
        <button type="button" class="rank-row" data-action="cat-detail" data-id="${r.category.id}"
          aria-label="${r.category.name}: ${ctx.money(r.amount)}, ${pct(r.share)} of ${total ? ctx.money(total) : 'total'}. Show details.">
          ${catChip(r.category)}
          <span class="rank-row__body">
            <span class="rank-row__top">
              <span class="rank-row__name">${r.category.name}</span>
              <span class="rank-row__amt">${ctx.money(r.amount)}</span>
            </span>
            <span class="rank-row__bottom">
              <span class="rank-bar" aria-hidden="true"><span style="width:${max ? ((r.amount / max) * 100).toFixed(2) : 0}%"></span></span>
              <span class="rank-row__share">${pct(r.share)}</span>
            </span>
          </span>
        </button>
      </li>`)}
  </ul>`;
}

function hero(ctx, s) {
  const isCurrent = ctx.ui.month === currentMonthKey();
  const daysLeft = daysLeftInMonth(ctx.ui.month, ctx.today);
  const allowance = dailyAllowance(s, daysLeft);
  const overspent = s.remaining < 0;
  const outflow = s.expense + s.saved;
  const usedRatio = s.income > 0 ? outflow / s.income : 0;

  let sub;
  if (overspent) sub = html`${icon('alert', { size: 15 })}<span>You've spent ${ctx.money(-s.remaining)} more than you have</span>`;
  else if (isCurrent && allowance != null) sub = html`<span>About <strong>${ctx.money(allowance, { whole: allowance >= 1000 })}</strong> a day for the ${daysLeft} day${daysLeft === 1 ? '' : 's'} left</span>`;
  else if (ctx.ui.month < currentMonthKey()) sub = s.count ? `What was left at the end of ${monthLabel(ctx.ui.month, { withYear: false })}` : 'Nothing recorded this month';
  else sub = 'Plan ahead: add expected income and bills';

  return html`
    <section class="hero ${overspent ? 'hero--over' : ''}" aria-labelledby="hero-label">
      <div class="hero__glow" aria-hidden="true"></div>
      <p class="hero__label" id="hero-label">${overspent ? 'Overspent' : 'Remaining balance'}</p>
      <p class="hero__value" data-hero>${ctx.money(s.remaining)}</p>
      <p class="hero__sub">${sub}</p>
      ${s.rollover ? html`<p class="hero__note">Includes ${ctx.money(s.rollover, { sign: 'always' })} carried over</p>` : ''}
      ${s.income > 0 ? html`
        <div class="hero__meter" role="meter" aria-label="Share of income used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(usedRatio, 1) * 100)}">
          <span style="width:${(Math.min(usedRatio, 1) * 100).toFixed(1)}%"></span>
        </div>
        <p class="hero__meter-label">${pct(usedRatio)} of income spent or saved</p>` : ''}
      <dl class="hero__stats">
        <div class="hero-stat">
          <dt>${icon('arrowIn', { size: 15 })} Income</dt>
          <dd>${ctx.money(s.income)}</dd>
        </div>
        <div class="hero-stat">
          <dt>${icon('arrowOut', { size: 15 })} Spent</dt>
          <dd>${ctx.money(s.expense)}</dd>
        </div>
        <div class="hero-stat">
          <dt>${icon('piggy', { size: 15 })} Saved</dt>
          <dd>${ctx.money(s.saved)}</dd>
        </div>
      </dl>
    </section>`;
}

function quickActions() {
  return html`
    <div class="quick" role="group" aria-label="Quick add">
      <button type="button" class="quick__btn quick__btn--expense" data-action="add" data-type="expense">
        <span class="quick__icon">${icon('arrowOut', { size: 18 })}</span>Expense
      </button>
      <button type="button" class="quick__btn quick__btn--income" data-action="add" data-type="income">
        <span class="quick__icon">${icon('arrowIn', { size: 18 })}</span>Income
      </button>
      <button type="button" class="quick__btn quick__btn--savings" data-action="add" data-type="savings">
        <span class="quick__icon">${icon('piggy', { size: 18 })}</span>Save
      </button>
    </div>`;
}

function goalCard(ctx) {
  const g = goalProgress(ctx.state, ctx.today);
  if (!g) {
    return html`
      <button type="button" class="card card--cta" data-action="edit-goal">
        <span class="cta__icon" aria-hidden="true">🎯</span>
        <span class="cta__body">
          <span class="cta__title">Set a savings goal</span>
          <span class="cta__text">Pick a target and watch your progress grow.</span>
        </span>
        ${icon('right', { size: 18 })}
      </button>`;
  }
  return html`
    <button type="button" class="card goal-mini" data-action="go" data-route="goal" aria-label="Savings goal ${g.goal.name}: ${ctx.money(g.saved)} of ${ctx.money(g.goal.target)}, ${pct(g.ratio)}. Open goal.">
      <span class="goal-mini__icon" aria-hidden="true">${g.goal.icon}</span>
      <span class="goal-mini__body">
        <span class="goal-mini__top">
          <span class="goal-mini__name">${g.goal.name}</span>
          <span class="goal-mini__pct">${g.complete ? 'Reached!' : pct(g.ratio)}</span>
        </span>
        <span class="meter meter--accent" aria-hidden="true"><span class="meter__fill" style="width:${(Math.min(g.ratio, 1) * 100).toFixed(1)}%"></span></span>
        <span class="goal-mini__amts"><strong>${ctx.money(g.saved, { whole: true })}</strong> of ${ctx.money(g.goal.target, { whole: true })}</span>
      </span>
    </button>`;
}

function budgetAlert(ctx) {
  const b = budgetStatus(ctx.state, ctx.ui.month);
  const over = b.rows.filter((r) => r.status === 'over');
  const warn = b.rows.filter((r) => r.status === 'warning');
  if (!over.length && !warn.length) return '';
  const tone = over.length ? 'over' : 'warning';
  const list = over.length ? over : warn;
  const names = list.map((r) => r.category.name);
  const who = names.length === 1 ? names[0]
    : names.length === 2 ? `${names[0]} and ${names[1]}`
      : `${names[0]}, ${names[1]} and ${names.length - 2} more`;
  const text = over.length
    ? `${who} ${names.length === 1 ? 'is' : 'are'} over budget`
    : `${who} ${names.length === 1 ? 'is' : 'are'} close to the limit`;
  return html`
    <button type="button" class="alert alert--${tone}" data-action="go" data-route="insights">
      ${icon(over.length ? 'alert' : 'info', { size: 18 })}
      <span>${text}</span>
      ${icon('right', { size: 16 })}
    </button>`;
}

export function mount(root, ctx) {
  update(root, ctx, true);
}

export function update(root, ctx) {
  const s = summarizeMonth(ctx.state, ctx.ui.month);
  const breakdown = breakdownByCategory(ctx.state, ctx.ui.month, 'expense');
  const recent = ctx.state.transactions.filter((t) => inMonth(t, ctx.ui.month)).slice(0, 5);
  const firstRun = !ctx.state.meta.onboarded && ctx.state.transactions.length === 0;
  const heroEl = root.querySelector('[data-hero]');
  const prevValue = heroEl ? Number(heroEl.dataset.value) : null;

  setHTML(root, html`
    <header class="topbar">
      <div class="topbar__brand">
        <img src="icons/icon.svg" alt="" width="36" height="36" class="topbar__logo">
        <div>
          <p class="topbar__eyebrow">${greeting()}</p>
          <h1 class="topbar__title">Budget</h1>
        </div>
      </div>
      <button type="button" class="icon-btn" data-action="go" data-route="settings" aria-label="Settings">${icon('settings')}</button>
    </header>

    ${firstRun ? html`
      <section class="card welcome">
        <p class="welcome__kicker">${icon('sparkle', { size: 16 })} Welcome</p>
        <h2 class="welcome__title">Plan every dollar, offline.</h2>
        <p class="welcome__text">Log income and expenses, set limits per category and track a savings goal. Everything stays on this device.</p>
        <div class="btn-row">
          <button type="button" class="btn btn--primary" data-action="add" data-type="income">Add your income</button>
          <button type="button" class="btn btn--ghost" data-action="load-sample">Try sample data</button>
        </div>
      </section>` : ''}

    ${monthSwitcher(ctx)}
    ${hero(ctx, s)}
    ${quickActions()}
    ${budgetAlert(ctx)}
    ${goalCard(ctx)}

    <section class="card">
      ${sectionHead('Spending by category', {
        sub: breakdown.total ? `${ctx.money(breakdown.total)} across ${breakdown.rows.length} categor${breakdown.rows.length === 1 ? 'y' : 'ies'}` : '',
        action: breakdown.rows.length ? html`<button type="button" class="link-btn" data-action="go" data-route="insights">Insights</button>` : '',
      })}
      ${breakdown.rows.length
        ? categoryRanks(ctx, breakdown.rows, { limit: 5, total: breakdown.total })
        : emptyState({ art: 'chart', title: 'No spending yet', text: `Expenses you add for ${monthLabel(ctx.ui.month, { withYear: false })} show up here.` })}
      ${breakdown.rows.length > 5 ? html`<button type="button" class="more-btn" data-action="go" data-route="insights">See all ${breakdown.rows.length} categories ${icon('right', { size: 16 })}</button>` : ''}
    </section>

    <section class="card">
      ${sectionHead('Recent activity', {
        action: recent.length ? html`<button type="button" class="link-btn" data-action="go" data-route="activity">See all</button>` : '',
      })}
      ${recent.length
        ? html`<ul class="tx-list" role="list">${recent.map((tx) => txRow(ctx, tx, { showDate: true }))}</ul>`
        : emptyState({
          art: 'list',
          title: 'No transactions this month',
          text: 'Tap + to add your first one.',
        })}
    </section>
  `);

  const newHero = root.querySelector('[data-hero]');
  if (prevValue != null && Number.isFinite(prevValue)) {
    newHero.dataset.value = String(prevValue);
    animateNumber(newHero, s.remaining, (v) => ctx.money(v));
  } else {
    newHero.dataset.value = String(s.remaining);
  }
}
