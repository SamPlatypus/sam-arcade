// Revenue over time (stacked by app / platform / stream, with the
// comparison period as a line) and the "what moved it" driver bars.

import { h } from './dom.js';
import { ChartCard } from './chartcard.js';
import { drawStackedColumns } from '../charts/columns.js';
import { drawDriverBars } from '../charts/bars.js';
import { change } from '../metrics/engine.js';
import * as fmt from '../lib/format.js';
import { bucketTitle } from '../lib/dates.js';

function segmented(options, current, onPick, label) {
  return h('div', { class: 'segmented', role: 'group', 'aria-label': label },
    ...options.map((o) => h('button', {
      type: 'button', 'aria-pressed': String(o.value === current), onclick: () => onPick(o.value),
    }, o.label)));
}

export function createRevenueSection(ctx) {
  const splitCtl = h('div');
  const metricCtl = h('div');
  const head = h('div', { class: 'section-head' }, h('h2', { id: 'revenue' }, 'Revenue'), splitCtl, metricCtl);

  const trend = new ChartCard({ title: 'Revenue over time' });
  const drivers = new ChartCard({ title: 'What moved revenue' });
  const grid = h('div', { class: 'grid-2 grid-2-wide' }, trend.el, drivers.el);
  const el = h('div', { class: 'stack' }, head, grid);

  function update(view) {
    const { state, cur, prev, buckets, dims, gran } = view;
    splitCtl.replaceChildren(segmented(
      [{ value: 'app', label: 'App' }, { value: 'platform', label: 'Platform' }, { value: 'stream', label: 'Stream' }],
      state.split, (v) => ctx.update({ split: v }), 'Split revenue by'));
    metricCtl.replaceChildren(segmented(
      [{ value: 'net', label: 'Net' }, { value: 'gross', label: 'Gross' }],
      state.revMetric, (v) => ctx.update({ revMetric: v }), 'Revenue measure'));

    // ---- stacked trend ----------------------------------------------------
    const metric = state.revMetric;
    const splitArr = metric === 'net' ? cur.splitNet : cur.splitGross;
    const totalsArr = metric === 'net' ? cur.B.net : cur.B.gross;
    const nk = cur.keys.length;
    const n = buckets.length;
    // Only series with money in range; colour still follows the entity.
    const active = dims.series.filter((s) => s.keys.some((k) => {
      for (let b = 0; b < n; b++) if (splitArr[b * nk + k] !== 0) return true;
      return false;
    }));
    const value = (b, si) => active[si].keys.reduce((a, k) => a + splitArr[b * nk + k], 0);
    const totals = Array.from(totalsArr);
    let compare = null;
    if (prev) {
      const pArr = metric === 'net' ? prev.B.net : prev.B.gross;
      compare = Array.from({ length: n }, (_, i) => (i < prev.buckets.length ? pArr[i] : null));
    }
    const label = metric === 'net' ? 'Net revenue' : 'Gross revenue';
    trend.setTitle(`${label} by ${view.splitLabel}`, `${view.rangeText}${prev ? ` · line = ${view.compareLabel.replace('vs ', '')}` : ''}`);
    const legend = active.map((s) => ({ name: s.name, color: s.color }));
    if (compare) legend.push({ name: view.state.compare === 'yoy' ? 'Last year' : 'Previous period', color: 'var(--compare)', type: 'line' });
    trend.setLegend(legend);
    const partial = buckets.filter((b) => b.partial);
    const notes = [];
    if (partial.length) notes.push(`Faded ${gran === 'week' ? 'weeks' : 'months'} are partial.`);
    if (view.events.length) notes.push(`Dots under the axis mark ${view.events.length} milestone${view.events.length > 1 ? 's' : ''}.`);
    trend.setNote(notes.join(' '));
    trend.setEmpty(totals.every((v) => v === 0) ? 'No revenue in this range for the current filters.' : null);

    const evByIndex = new Map();
    for (const e of view.events) {
      if (e.index < 0) continue;
      if (!evByIndex.has(e.index)) evByIndex.set(e.index, []);
      evByIndex.get(e.index).push(e.label);
    }

    const tooltip = (i) => {
      const b = buckets[i];
      const rows = active.map((s, si) => ({ value: fmt.money(value(i, si)), label: s.name, color: s.color, key: 'rect', muted: value(i, si) === 0 })).reverse();
      const footer = [{ value: fmt.money(totals[i]), label: `${label.toLowerCase()}` }];
      if (compare && compare[i] != null) {
        const d = change(totals[i], compare[i]);
        footer.push({
          value: d == null ? '—' : fmt.signedPct(d), tone: d == null ? null : d >= 0 ? 'good' : 'bad',
          label: `vs ${fmt.money(compare[i])} (${bucketTitle(prev.buckets[i], gran)})`,
        });
      }
      return {
        title: b.title,
        sub: b.partial ? `Partial: ${b.days} of ${b.natDays} days` : null,
        rows, footer, notes: evByIndex.get(i) || [],
      };
    };
    trend.draw((host) => drawStackedColumns(host, {
      buckets, series: active, value, totals, compare,
      formatAxis: fmt.moneyAxis, height: window.innerWidth < 720 ? 220 : 270,
      events: view.events.filter((e) => e.index >= 0),
      tooltip,
      describe: (i) => `${buckets[i].title}: ${fmt.money(totals[i])}`,
    }), `${label} by ${view.splitLabel}, ${view.rangeText}. Use arrow keys to read each ${gran}.`);
    trend.setTable(
      [{ label: gran === 'day' ? 'Day' : gran === 'week' ? 'Week of' : 'Month' }, ...active.map((s) => ({ label: s.name })), { label: 'Total' }, ...(compare ? [{ label: 'Comparison' }] : [])],
      buckets.map((b, i) => [b.title, ...active.map((_, si) => fmt.money(value(i, si))), fmt.money(totals[i]), ...(compare ? [compare[i] == null ? '—' : fmt.money(compare[i])] : [])]),
    );

    // ---- drivers -------------------------------------------------------------
    drivers.setTitle(`What moved net revenue`, prev ? `Change by ${view.splitLabel}, ${view.compareLabel}` : '');
    if (!prev) {
      drivers.setEmpty(view.state.compare === 'off' ? 'Turn on a comparison to see what changed.' : 'No earlier data to compare this range with.');
      return;
    }
    const rows = view.rows
      .filter((r) => r.deltaAbs != null && (r.net !== 0 || r.prevNet !== 0))
      .sort((a, b) => b.deltaAbs - a.deltaAbs)
      .map((r) => ({ ...r, value: r.deltaAbs, color: dims.series[dims.keyToSeries[r.key]].color }));
    drivers.setEmpty(rows.length ? null : 'Nothing to compare.');
    drivers.setLegend([
      { name: 'Grew', color: 'var(--div-pos)' },
      { name: 'Shrank', color: 'var(--div-neg)' },
    ]);
    const total = view.k.net - view.kp.net;
    drivers.setNote(`Net change ${fmt.signedMoney(total, { cents: false })} (${fmt.signedPct(change(view.k.net, view.kp.net))}).`);
    drivers.draw((host) => drawDriverBars(host, rows, {
      format: (v) => fmt.signedMoney(v, { cents: false }),
      tooltip: (i) => {
        const r = rows[i];
        return {
          title: r.name,
          rows: [
            { value: fmt.money(r.net), label: 'this period', key: 'none', strong: true },
            { value: fmt.money(r.prevNet), label: view.state.compare === 'yoy' ? 'last year' : 'previous period', key: 'none' },
          ],
          footer: [{ value: fmt.signedMoney(r.deltaAbs), label: r.delta == null ? 'new' : fmt.signedPct(r.delta), tone: r.deltaAbs >= 0 ? 'good' : 'bad' }],
        };
      },
      describe: (i) => `${rows[i].name}: ${fmt.signedMoney(rows[i].deltaAbs)}`,
    }), `Change in net revenue by ${view.splitLabel}. Use arrow keys to read each row.`);
    drivers.setTable(
      [{ label: view.splitTitle }, { label: 'This period' }, { label: 'Comparison' }, { label: 'Change' }, { label: '%' }],
      rows.map((r) => [r.name, fmt.money(r.net), fmt.money(r.prevNet), fmt.signedMoney(r.deltaAbs), r.delta == null ? '—' : fmt.signedPct(r.delta)]),
    );
  }
  return { el, update };
}
