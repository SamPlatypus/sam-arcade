// Savings goal: progress ring, pace and projection, monthly contributions
// and the full contribution history.

import { html, icon, setHTML } from '../ui.js';
import { goalProgress, monthlyTrend } from '../model.js';
import {
  mediumDate, monthLabel, shortMonthLabel, currentMonthKey, monthKey,
} from '../dates.js';
import { txRow, emptyState, sectionHead, statusBadge, pct } from '../components.js';
import { progressRing, columnChart, autoResize } from '../charts.js';

let stopResize = null;

function monthsText(n) {
  if (n == null) return '';
  const m = Math.round(n);
  if (m <= 0) return 'this month';
  if (m < 12) return `${m} month${m === 1 ? '' : 's'}`;
  const y = Math.floor(m / 12);
  const r = m % 12;
  return `${y} yr${y === 1 ? '' : 's'}${r ? ` ${r} mo` : ''}`;
}

function projection(ctx, g) {
  if (g.complete) return html`<p class="projection projection--good">${icon('sparkle', { size: 16 })}<span> You reached your goal. Nice work!</span></p>`;
  if (!g.contributionCount) return html`<p class="projection">${icon('info', { size: 16 })}<span> Add your first contribution to see when you'll get there.</span></p>`;
  if (!g.projectedDate) return html`<p class="projection">${icon('info', { size: 16 })}<span> No savings in the last 3 months, so there's no pace to project yet.</span></p>`;
  const when = monthLabel(monthKey(g.projectedDate));
  if (!g.goal.deadline) return html`<p class="projection">${icon('flag', { size: 16 })}<span> At ${ctx.money(g.monthlyPace, { whole: true })}/month you'll get there around <strong>${when}</strong>.</span></p>`;
  if (g.status === 'on-track') return html`<p class="projection projection--good">${icon('check', { size: 16 })}<span> On track: at your pace you'll finish around <strong>${when}</strong>, before your ${mediumDate(g.goal.deadline)} target.</span></p>`;
  return html`<p class="projection projection--warn">${icon('alert', { size: 16 })}<span> At ${ctx.money(g.monthlyPace, { whole: true })}/month you'd finish around <strong>${when}</strong>. Save ${ctx.money(g.neededPerMonth, { whole: true })}/month to hit ${mediumDate(g.goal.deadline)}.</span></p>`;
}

const STATUS_LABEL = {
  complete: 'Goal reached',
  'on-track': 'On track',
  behind: 'Behind pace',
  overdue: 'Past target date',
};

export function mount(root, ctx) {
  update(root, ctx);
}

export function update(root, ctx) {
  const g = goalProgress(ctx.state, ctx.today);
  stopResize?.();
  stopResize = null;

  if (!g) {
    setHTML(root, html`
      <header class="topbar"><h1 class="topbar__title">Savings goal</h1></header>
      <section class="card goal-empty">
        <div class="goal-empty__art" aria-hidden="true">🎯</div>
        <h2 class="goal-empty__title">What are you saving for?</h2>
        <p class="goal-empty__text">An emergency fund, a trip, a new laptop. Set a target and an optional date and the app works out how much to set aside each month.</p>
        <button type="button" class="btn btn--primary" data-action="edit-goal">${icon('plus', { size: 18 })} Create a goal</button>
        <ul class="goal-empty__points">
          <li>${icon('check', { size: 16 })} Money you save is set aside from your remaining balance</li>
          <li>${icon('check', { size: 16 })} See your pace and a projected finish date</li>
        </ul>
      </section>`);
    return;
  }

  const contributions = ctx.state.transactions.filter((t) => t.type === 'savings');
  const trend = monthlyTrend(ctx.state, currentMonthKey(), 6);
  const statusKey = g.status === 'none' ? null : g.status;

  setHTML(root, html`
    <header class="topbar">
      <h1 class="topbar__title">Savings goal</h1>
      <button type="button" class="icon-btn" data-action="edit-goal" aria-label="Edit goal">${icon('edit')}</button>
    </header>

    <section class="card goal-hero ${g.complete ? 'is-complete' : ''}">
      <div class="goal-hero__ring">
        ${progressRing(g.ratio, { size: 168, stroke: 14, label: `${pct(g.ratio)} of goal saved` })}
        <div class="goal-hero__center">
          <span class="goal-hero__emoji" aria-hidden="true">${g.goal.icon}</span>
          <span class="goal-hero__pct">${pct(Math.min(g.ratio, 9.99))}</span>
        </div>
      </div>
      <h2 class="goal-hero__name">${g.goal.name}</h2>
      <p class="goal-hero__amounts"><strong>${ctx.money(g.saved)}</strong> of ${ctx.money(g.goal.target)}</p>
      ${statusKey ? statusBadge(statusKey === 'on-track' || statusKey === 'complete' ? 'ok' : statusKey, STATUS_LABEL[statusKey]) : ''}
      <div class="btn-row btn-row--center">
        <button type="button" class="btn btn--primary" data-action="add" data-type="savings">${icon('plus', { size: 18 })} Add to savings</button>
      </div>
    </section>

    <dl class="stat-grid">
      <div class="stat-tile">
        <dt>Left to save</dt>
        <dd>${ctx.money(g.remaining, { whole: true })}</dd>
      </div>
      <div class="stat-tile">
        <dt>Target date</dt>
        <dd>${g.goal.deadline ? mediumDate(g.goal.deadline) : 'None'}</dd>
        ${g.goal.deadline && g.daysLeft >= 0 ? html`<span class="stat-tile__foot">in ${monthsText(g.monthsLeft)}</span>` : ''}
      </div>
      <div class="stat-tile">
        <dt>Needed per month</dt>
        <dd>${g.neededPerMonth != null ? ctx.money(g.neededPerMonth, { whole: true }) : '—'}</dd>
        ${g.neededPerMonth == null ? html`<span class="stat-tile__foot">Set a date to see this</span>` : ''}
      </div>
      <div class="stat-tile">
        <dt>Your pace</dt>
        <dd>${g.monthlyPace ? ctx.money(g.monthlyPace, { whole: true }) : '—'}</dd>
        <span class="stat-tile__foot">avg per month, last 3 months</span>
      </div>
    </dl>

    ${projection(ctx, g)}

    <section class="card">
      ${sectionHead('Saved per month', { sub: `${ctx.money(g.thisMonth)} so far in ${monthLabel(currentMonthKey(), { withYear: false })}` })}
      <div class="chart-host" id="savings-chart"></div>
    </section>

    <section class="card">
      ${sectionHead('Contributions', { sub: `${contributions.length} total${g.goal.startingAmount ? ` · started with ${ctx.money(g.goal.startingAmount, { whole: true })}` : ''}` })}
      ${contributions.length
        ? html`<ul class="tx-list" role="list">${contributions.slice(0, 30).map((tx) => txRow(ctx, tx, { showDate: true, towardGoal: true }))}</ul>
          ${contributions.length > 30 ? html`<button type="button" class="more-btn" data-action="activity-savings">See all ${contributions.length} in Activity ${icon('right', { size: 16 })}</button>` : ''}`
        : emptyState({ art: 'piggy', title: 'No contributions yet', text: 'Each time you set money aside, add it here.' })}
    </section>
  `);

  const host = root.querySelector('#savings-chart');
  stopResize = autoResize(host, () => columnChart(host, {
    label: 'Amount saved in each of the last six months',
    rows: trend.map((r) => ({ label: shortMonthLabel(r.key), fullLabel: monthLabel(r.key), values: [r.saved] })),
    series: [{ name: 'Saved', color: 'var(--accent)' }],
    highlight: trend.length - 1,
    format: (v) => ctx.money(v),
    formatAxis: (v) => ctx.money(v, { compact: true }),
  }));
}

export function unmount() {
  stopResize?.();
  stopResize = null;
}

export const actions = {
  'activity-savings': (el, ctx) => {
    Object.assign(ctx.ui.activity, { type: 'savings', scope: 'all', query: '', categoryId: null });
    ctx.navigate('activity');
  },
};
