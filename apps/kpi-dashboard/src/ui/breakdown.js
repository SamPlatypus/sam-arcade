// Sortable breakdown table: one row per app / platform / stream with
// revenue, share, change, subscription health and a trend sparkline.

import { h, icon, downloadFile, toast } from './dom.js';
import { drawSpark } from '../charts/spark.js';
import { toCSV } from '../lib/csv.js';
import { toYMD } from '../lib/dates.js';
import * as fmt from '../lib/format.js';

const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'net', label: 'Net revenue', sortable: true },
  { key: 'share', label: 'Share', sortable: true },
  { key: 'delta', label: 'Change', sortable: true, needsComp: true },
  { key: 'mrr', label: 'MRR', sortable: true, needsSubs: true },
  { key: 'active', label: 'Subscribers', sortable: true, needsSubs: true },
  { key: 'churnRate', label: 'Churn /mo', sortable: true, needsChurn: true },
  { key: 'arpu', label: 'ARPU', sortable: true, needsSubs: true },
  { key: 'trend', label: 'Trend', sortable: false },
];

export function createBreakdown(ctx) {
  const title = h('h3', { class: 'card-title', id: 'breakdown-title' });
  const sub = h('div', { class: 'card-sub' });
  const exportBtn = h('button', { class: 'tool-btn', type: 'button', onclick: () => exportCSV() }, icon('download', 'icon-sm'), 'CSV');
  const scroll = h('div', { class: 'table-scroll', tabindex: '0', role: 'region', 'aria-labelledby': 'breakdown-title' });
  const el = h('section', { class: 'card' },
    h('div', { class: 'card-head' }, h('div', { class: 'titles' }, title, sub), h('div', { class: 'card-tools' }, exportBtn)),
    scroll);
  let current = null;

  function sortedRows(view) {
    const { key, dir } = view.state.sort;
    const mult = dir === 'asc' ? 1 : -1;
    return [...view.rows].sort((a, b) => {
      if (key === 'name') return mult * a.name.localeCompare(b.name);
      const av = a[key], bv = b[key];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return mult * (av - bv);
    });
  }

  function visibleColumns(view) {
    const f = view.ds.flags;
    return COLUMNS.filter((c) => (!c.needsComp || view.prev) && (!c.needsSubs || f.hasSubs) && (!c.needsChurn || f.hasChurn));
  }

  function cell(c, r, view) {
    switch (c.key) {
      case 'name': {
        const s = view.dims.series[view.dims.keyToSeries[r.key]];
        return h('span', { class: 'name' }, h('span', { class: 'swatch swatch-dot', style: { '--c': s.color } }), h('span', null, r.name));
      }
      case 'net': return fmt.money(r.net, { cents: false });
      case 'share': return h('span', { class: 'share-cell' },
        r.share == null ? '—' : fmt.pct(r.share, 0),
        h('span', { class: 'share-bar', 'aria-hidden': 'true' }, h('span', { style: { width: `${Math.max(0, Math.min(1, r.share || 0)) * 100}%` } })));
      case 'delta': {
        if (r.deltaAbs == null) return '—';
        if (r.delta == null) return h('span', { class: 'muted' }, r.net ? 'new' : '—');
        const good = r.delta >= 0;
        return h('span', { class: `delta ${Math.abs(r.delta) < 0.0005 ? 'is-flat' : good ? 'is-good' : 'is-bad'}` },
          h('span', { class: 'arrow', 'aria-hidden': 'true' }, r.delta >= 0 ? '▲' : '▼'), fmt.signedPct(r.delta, 1));
      }
      case 'mrr': return r.mrr == null ? h('span', { class: 'muted' }, '—') : fmt.money(r.mrr, { cents: false });
      case 'active': return r.active == null ? h('span', { class: 'muted' }, '—') : fmt.int(r.active);
      case 'churnRate': return r.churnRate == null ? h('span', { class: 'muted' }, '—') : fmt.pct(r.churnRate);
      case 'arpu': return r.arpu == null ? h('span', { class: 'muted' }, '—') : fmt.money(r.arpu, { cents: true });
      case 'trend': {
        const host = h('div', { class: 'spark-cell chart-host', tabindex: '-1', 'aria-hidden': 'true', dataset: { key: r.key } });
        return host;
      }
      default: return '';
    }
  }

  function update(view) {
    current = view;
    title.textContent = `Breakdown by ${view.splitLabel}`;
    sub.textContent = `${view.rangeText}${view.prev ? ` · change ${view.compareLabel}` : ''}`;
    const cols = visibleColumns(view);
    const rows = sortedRows(view);
    const { key, dir } = view.state.sort;
    const thead = h('thead', null, h('tr', null, ...cols.map((c) => {
      const isSorted = c.key === key;
      const th = h('th', { scope: 'col', 'aria-sort': isSorted ? (dir === 'asc' ? 'ascending' : 'descending') : null });
      if (!c.sortable) { th.textContent = c.label; return th; }
      th.appendChild(h('button', {
        class: 'th-btn', type: 'button',
        onclick: () => ctx.update({ sort: { key: c.key, dir: isSorted && dir === 'desc' ? 'asc' : isSorted ? 'desc' : c.key === 'name' ? 'asc' : 'desc' } }),
      }, c.label, h('span', { class: 'sort-ind', 'aria-hidden': 'true' }, isSorted ? (dir === 'asc' ? '▲' : '▼') : '')));
      return th;
    })));
    const tbody = h('tbody', null, ...rows.map((r) => h('tr', null, ...cols.map((c, i) => (i === 0 ? h('th', { scope: 'row' }, cell(c, r, view)) : h('td', null, cell(c, r, view)))))));
    const { k, kp } = view;
    const totals = {
      name: 'Total', net: fmt.money(k.net, { cents: false }), share: k.net > 0 ? '100%' : '—',
      delta: kp ? fmt.signedPct((k.net - kp.net) / Math.abs(kp.net || 1)) : '—',
      mrr: fmt.money(k.mrrEnd, { cents: false }), active: fmt.int(k.activeEnd), churnRate: fmt.pct(k.churnRate),
      arpu: fmt.money(k.arpu, { cents: true }), trend: '',
    };
    const tfoot = h('tfoot', null, h('tr', null, ...cols.map((c, i) => (i === 0 ? h('th', { scope: 'row' }, totals[c.key]) : h('td', null, totals[c.key])))));
    const table = h('table', { class: 'data-table' }, h('caption', { class: 'visually-hidden' }, `Breakdown by ${view.splitLabel}, ${view.rangeText}`), thead, tbody, tfoot);
    scroll.replaceChildren(table);
    if (!rows.length) scroll.replaceChildren(h('div', { class: 'chart-empty' }, 'No data for the current filters.'));
    requestAnimationFrame(() => {
      for (const host of scroll.querySelectorAll('.spark-cell')) {
        const r = view.rows.find((x) => String(x.key) === host.dataset.key);
        if (!r) continue;
        drawSpark(host, r.spark, {
          height: 26,
          tooltip: (i) => ({ title: view.buckets[i].title, rows: [{ value: fmt.money(r.spark[i]), label: `${r.name} net`, key: 'none' }] }),
        });
      }
    });
  }

  function exportCSV() {
    if (!current) return;
    const view = current;
    const header = ['name', 'net_revenue', 'gross_revenue', 'fees', 'refunds', 'share', 'previous_net', 'change_pct', 'mrr', 'active_subscribers', 'new_subscribers', 'churned_subscribers', 'churn_rate_monthly', 'arpu'];
    const n2 = (v, d = 2) => (v == null || !Number.isFinite(v) ? '' : v.toFixed(d));
    const lines = sortedRows(view).map((r) => [
      r.name, n2(r.net), n2(r.gross), n2(r.fees), n2(r.refunds), n2(r.share, 4), n2(r.prevNet), n2(r.delta, 4),
      n2(r.mrr), n2(r.active, 0), n2(r.newSubs, 0), n2(r.churned, 0), n2(r.churnRate, 4), n2(r.arpu),
    ]);
    const name = `breakdown-by-${view.split}-${toYMD(view.range.start)}_${toYMD(view.range.end)}.csv`;
    downloadFile(name, toCSV([header, ...lines]));
    toast(`Exported ${lines.length} rows`);
  }

  return { el, update };
}
