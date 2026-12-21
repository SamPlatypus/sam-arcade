// Top of the dashboard: hero net revenue, monthly goal meter, KPI tiles
// and plain-language insights.

import { h, deltaEl, setKids } from './dom.js';
import { drawSpark } from '../charts/spark.js';
import { onWidthChange } from './chartcard.js';
import { change } from '../metrics/engine.js';
import * as fmt from '../lib/format.js';
import { fmtMonth, fmtDay } from '../lib/dates.js';

function vsText(view) {
  return view.comp ? view.compareLabel : '';
}

// ---------------------------------------------------------------------------

export function createHero(openDefs) {
  const value = h('div', { class: 'hero-value' });
  const meta = h('div', { class: 'hero-meta' });
  const bar = h('div', { class: 'splitbar', role: 'img' });
  const legend = h('div', { class: 'split-legend' });
  const el = h('section', { class: 'card hero', 'aria-labelledby': 'hero-label' },
    h('div', { class: 'hero-label', id: 'hero-label' }, 'Net revenue',
      h('button', { class: 'link-btn', type: 'button', onclick: openDefs, style: 'font-weight:500' }, 'after store fees & refunds')),
    value, meta, bar, legend);

  function update(view) {
    const { k, kp } = view;
    value.textContent = fmt.money(k.net, { cents: false });
    meta.replaceChildren();
    if (kp) {
      meta.append(
        deltaEl(change(k.net, kp.net), `${fmt.signedPct(change(k.net, kp.net))} (${fmt.signedMoney(k.net - kp.net, { cents: false })})`),
        h('span', { class: 'delta-vs' }, `${vsText(view)} · ${fmt.money(kp.net, { cents: false })}`));
    } else {
      meta.append(h('span', { class: 'delta-vs' }, view.state.compare === 'off' ? 'Comparison off' : 'No earlier data to compare'));
    }
    meta.append(h('span', { class: 'delta-vs' }, `· ${fmt.money(k.avgDailyNet)}/day`));

    const gross = k.gross || 0;
    const parts = [
      { name: 'Net', v: Math.max(0, k.net), c: 'var(--s1)' },
      { name: 'Store & payment fees', v: k.fees, c: 'var(--s2)' },
      { name: 'Refunds', v: k.refunds, c: 'var(--s3)' },
    ];
    bar.replaceChildren(...parts.map((p) => h('span', { style: { flex: `${Math.max(p.v, 0)} 0 0`, background: p.c } })));
    bar.setAttribute('aria-label', `Of ${fmt.money(gross)} gross: ${parts.map((p) => `${p.name} ${fmt.money(p.v)}`).join(', ')}`);
    legend.replaceChildren(
      h('span', null, 'Gross ', h('b', null, fmt.money(gross, { cents: false }))),
      ...parts.map((p) => h('span', null,
        h('span', { class: 'swatch', style: { '--c': p.c } }),
        `${p.name} `, h('b', null, gross > 0 ? fmt.pct(p.v / gross, 0) : '—'))));
  }
  return { el, update };
}

// ---------------------------------------------------------------------------

export function createGoal(openSettings) {
  const el = h('section', { class: 'card goal', 'aria-labelledby': 'goal-title' });

  function update(view) {
    const g = view.goal;
    const month = fmtMonth(g.monthStart, true).split(' ')[0];
    el.replaceChildren();
    const title = h('h3', { class: 'card-title', id: 'goal-title' }, `${month} goal`);
    if (!(g.goal > 0)) {
      el.append(title, h('p', { class: 'goal-empty' }, 'Set a monthly net revenue goal to track progress and a month-end projection. ',
        h('button', { class: 'link-btn', type: 'button', onclick: openSettings }, 'Set a goal')));
      return;
    }
    const statusMap = {
      good: ['✓', g.complete ? 'Goal met' : 'On track'],
      warning: ['!', g.complete ? 'Just short' : 'Close'],
      serious: ['↓', g.complete ? 'Missed' : 'Behind'],
    };
    const done = g.complete && g.mtd >= g.goal;
    const [ic, label] = done ? ['✓', 'Goal met'] : statusMap[g.status];
    const status = h('span', { class: `status status-${done ? 'good' : g.status}` }, h('span', { class: 'status-icon', 'aria-hidden': 'true' }, ic), label);
    const pctDone = Math.min(1, g.mtd / g.goal);
    const projPct = Math.min(1, g.projected / g.goal);
    const timePct = g.elapsed / g.dim;
    const meter = h('div', {
      class: 'meter', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': String(Math.round(g.goal)), 'aria-valuenow': String(Math.round(g.mtd)),
      'aria-label': `${fmt.money(g.mtd)} of ${fmt.money(g.goal)} goal`,
    },
      h('div', { class: 'meter-fill', style: { width: `${pctDone * 100}%` } }),
      g.complete ? null : h('div', { class: 'meter-proj', title: 'Projected month end', style: { left: `calc(${projPct * 100}% - 1px)` } }),
      g.complete ? null : h('div', { class: 'meter-time', title: 'Today', style: { left: `${timePct * 100}%` } }));
    const notes = h('div', { class: 'goal-notes' });
    if (!g.complete) {
      notes.append(
        h('div', null, 'Projected ', h('b', null, fmt.money(g.projected, { cents: false })), ` by ${fmtDay(g.monthEnd)} at the 28-day pace of ${fmt.money(g.runRate)}/day`),
        g.needed != null && g.mtd < g.goal
          ? h('div', null, 'Needs ', h('b', null, `${fmt.money(g.needed)}/day`), ` for the remaining ${g.remaining} day${g.remaining === 1 ? '' : 's'}`)
          : h('div', null, 'Already past the goal — nice.'),
      );
    }
    if (g.lastMonth != null) {
      notes.append(h('div', null, 'Last month ', h('b', null, fmt.money(g.lastMonth, { cents: false })),
        g.lastMonth >= g.goal ? ' · goal met' : ` · ${fmt.pct(g.lastMonth / g.goal, 0)} of goal`));
    }
    el.append(
      h('div', { class: 'goal-head' }, title, status),
      h('div', { class: 'goal-figure' }, fmt.money(g.mtd, { cents: false }), h('small', null, ` of ${fmt.money(g.goal, { cents: false })} · ${fmt.pct(g.mtd / g.goal, 0)}`)),
      meter, notes,
      h('div', { class: 'chart-note' }, 'Studio-wide, ignores app & platform filters.'));
  }
  return { el, update };
}

// ---------------------------------------------------------------------------

const TILE_DEFS = [
  {
    id: 'growth', label: 'Growth', needs: 'hasSubs',
    value: (k) => (k.growth == null ? '—' : `${fmt.signedPct(k.growth)}`), unit: '/mo',
    delta: (k, kp) => (k.growth != null && kp?.growth != null ? k.growth - kp.growth : null),
    deltaText: (d) => fmt.signedPp(d), goodWhenUp: true,
    sub: (k) => `MRR ${fmt.signedMoney(k.netNewMrr, { cents: false })} net new`,
    spark: 'netNewMrr', sparkFmt: (v) => `${fmt.signedMoney(v)} net new MRR`, zero: true,
  },
  {
    id: 'churn', label: 'Churn', needs: 'hasChurn',
    value: (k) => fmt.pct(k.churnRate), unit: '/mo',
    delta: (k, kp) => (k.churnRate != null && kp?.churnRate != null ? k.churnRate - kp.churnRate : null),
    deltaText: (d) => fmt.signedPp(d), goodWhenUp: false,
    sub: (k) => `${fmt.int(k.churned)} lost · MRR churn ${fmt.pct(k.mrrChurnRate)}`,
    spark: 'churnRate', sparkFmt: (v) => `${fmt.pct(v)}/mo churn`,
  },
  {
    id: 'mrr', label: 'MRR', needs: 'hasSubs',
    value: (k) => fmt.money(k.mrrEnd, { compact: true, cents: false }),
    delta: (k, kp) => (kp ? change(k.mrrEnd, kp.mrrEnd) : null),
    deltaText: (d) => fmt.signedPct(d), goodWhenUp: true,
    sub: (k) => `ARR ${fmt.money(k.arr, { compact: true, cents: false })} · before store fees`,
    spark: 'mrr', sparkFmt: (v) => `${fmt.money(v, { cents: false })} MRR`,
  },
  {
    id: 'subs', label: 'Subscribers', needs: 'hasSubs',
    value: (k) => fmt.compact(k.activeEnd),
    delta: (k, kp) => (kp ? change(k.activeEnd, kp.activeEnd) : null),
    deltaText: (d) => fmt.signedPct(d), goodWhenUp: true,
    sub: (k) => `${fmt.signedInt(k.netSubs)} net · ${fmt.int(k.newSubs)} new`,
    spark: 'active', sparkFmt: (v) => `${fmt.int(v)} active`,
  },
  {
    id: 'arpu', label: 'ARPU', needs: 'hasSubs',
    value: (k) => fmt.money(k.arpu, { cents: true }), unit: '/mo',
    delta: (k, kp) => (kp ? change(k.arpu, kp.arpu) : null),
    deltaText: (d) => fmt.signedPct(d), goodWhenUp: true,
    sub: (k) => (k.ltv != null ? `LTV ≈ ${fmt.money(k.ltv, { cents: false })} after fees` : 'LTV needs churn data'),
    spark: 'arpu', sparkFmt: (v) => `${fmt.money(v, { cents: true })} per subscriber`,
  },
  {
    id: 'profit', label: 'Profit', needs: null,
    value: (k) => fmt.money(k.profit, { compact: true, cents: false }),
    delta: (k, kp) => (kp ? change(k.profit, kp.profit) : null),
    deltaText: (d) => fmt.signedPct(d), goodWhenUp: true,
    sub: (k, view) => `${fmt.money(k.costs, { cents: false })} costs${view.filter.active ? ' (studio-wide)' : ''} · keep ${fmt.money(k.takeHome, { compact: true, cents: false })} after ${fmt.pct(view.settings.taxRate || 0, 0)} tax`,
    spark: 'profit', sparkFmt: (v) => `${fmt.money(v, { cents: false })} profit`, zero: true,
  },
];

export function createTiles() {
  const el = h('div', { class: 'tiles' });
  const tiles = TILE_DEFS.map((def) => {
    const value = h('div', { class: 'tile-value' });
    const delta = h('div');
    const sub = h('div', { class: 'tile-sub' });
    const spark = h('div', { class: 'tile-spark chart-host', tabindex: '-1', 'aria-hidden': 'true' });
    const tile = h('section', { class: 'card tile', 'aria-label': def.label },
      h('div', { class: 'tile-label' }, h('span', null, def.label)), value, delta, sub, spark);
    el.appendChild(tile);
    const t = { def, tile, value, delta, sub, spark, draw: null };
    onWidthChange(spark, () => t.draw?.());
    return t;
  });

  function update(view) {
    const { k, kp, ds } = view;
    for (const t of tiles) {
      const { def } = t;
      const na = def.needs && !ds.flags[def.needs];
      t.tile.classList.toggle('is-na', !!na);
      if (na) {
        t.value.textContent = '—';
        t.delta.replaceChildren();
        t.sub.textContent = 'Needs subscriber columns in your data';
        t.spark.replaceChildren();
        t.draw = null;
        continue;
      }
      const v = def.value(k);
      setKids(t.value, v, def.unit && v !== '—' ? h('small', null, def.unit) : null);
      const d = def.delta(k, kp);
      t.delta.replaceChildren(kp && d != null
        ? h('span', null, deltaEl(d, def.deltaText(d), { goodWhenUp: def.goodWhenUp }), ' ', h('span', { class: 'delta-vs', style: 'font-size:12px' }, view.state.compare === 'yoy' ? 'vs last year' : 'vs prev'))
        : h('span', { class: 'delta-vs', style: 'font-size:12px' }, kp ? 'No comparison' : ' '));
      t.sub.textContent = def.sub(k, view);
      const values = view.sparks[def.spark];
      t.draw = () => drawSpark(t.spark, values, {
        zero: def.zero,
        tooltip: (i) => ({ title: view.buckets[i].title, rows: [{ value: values[i] == null ? '—' : def.sparkFmt(values[i]), label: '', key: 'none' }] }),
      });
      t.draw();
    }
  }
  return { el, update };
}

// ---------------------------------------------------------------------------

export function createInsights() {
  const list = h('ul', { class: 'insights' });
  const el = h('section', { class: 'card', 'aria-labelledby': 'insights-title' },
    h('div', { class: 'card-head' }, h('div', { class: 'titles' },
      h('h3', { class: 'card-title', id: 'insights-title' }, 'What changed'),
      h('div', { class: 'card-sub' }, 'Generated from the numbers below'))),
    list);
  function update(view) {
    const items = view.insights;
    el.hidden = items.length === 0;
    list.replaceChildren(...items.map((it) => h('li', { class: `i-${it.tone}` },
      h('span', { class: 'i-icon', 'aria-hidden': 'true' }, it.dir === 'up' ? '▲' : it.dir === 'down' ? '▼' : '●'),
      h('span', null, it.text))));
  }
  return { el, update };
}
