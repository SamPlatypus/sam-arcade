// A card that owns one chart: title, legend, the chart itself and its
// accessible twin — a plain table of the same numbers behind a toggle.

import { h, icon } from './dom.js';

const watchers = new Map();
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((entries) => {
  for (const entry of entries) {
    const w = watchers.get(entry.target);
    if (!w) continue;
    const width = Math.round(entry.contentRect.width);
    if (width && width !== w.width) {
      w.width = width;
      w.fn();
    }
  }
}) : null;

/** Re-run `fn` whenever the element's width changes. */
export function onWidthChange(el, fn) {
  watchers.set(el, { width: Math.round(el.getBoundingClientRect().width), fn });
  ro?.observe(el);
}

export class ChartCard {
  constructor({ title, sub = '', tools = [], tableToggle = true, className = '' }) {
    this.showTable = false;
    this.drawFn = null;
    this.table = null;
    this.titleEl = h('h3', { class: 'card-title' }, title);
    this.subEl = h('div', { class: 'card-sub' }, sub);
    this.toggle = tableToggle
      ? h('button', {
        class: 'tool-btn', type: 'button', 'aria-pressed': 'false', title: 'Show the numbers as a table',
        onclick: () => this.setTableMode(!this.showTable),
      }, icon('table', 'icon-sm'), h('span', null, 'Table'))
      : null;
    this.legendEl = h('ul', { class: 'legend', hidden: true });
    this.host = h('div', { class: 'chart-host', role: 'group' });
    this.tableHost = h('div', { class: 'table-view', hidden: true });
    this.noteEl = h('div', { class: 'chart-note', hidden: true });
    this.emptyEl = h('div', { class: 'chart-empty', hidden: true });
    this.el = h('section', { class: `card ${className}` },
      h('div', { class: 'card-head' },
        h('div', { class: 'titles' }, this.titleEl, this.subEl),
        h('div', { class: 'card-tools' }, ...tools, this.toggle)),
      this.legendEl, this.host, this.tableHost, this.emptyEl, this.noteEl);
    onWidthChange(this.host, () => this.redraw());
  }

  setTitle(title, sub) {
    this.titleEl.textContent = title;
    if (sub != null) this.subEl.textContent = sub;
  }

  setLegend(items) {
    this.legendEl.replaceChildren(...items.map((it) => h('li', null,
      h('span', { class: `swatch${it.type === 'line' ? ' swatch-line' : it.type === 'dot' ? ' swatch-dot' : ''}`, style: { '--c': it.color } }),
      it.name)));
    this.legendEl.hidden = items.length === 0;
  }

  setNote(text) {
    this.noteEl.textContent = text || '';
    this.noteEl.hidden = !text;
  }

  setEmpty(message) {
    this.empty = !!message;
    this.emptyEl.textContent = message || '';
    this.emptyEl.hidden = !message;
    this.host.hidden = !!message || this.showTable;
    this.tableHost.hidden = !!message || !this.showTable;
    this.legendEl.hidden = !!message || !this.legendEl.children.length;
    if (this.toggle) this.toggle.hidden = !!message;
  }

  /** columns: [{ label, align }], rows: [[cell, …]] */
  setTable(columns, rows) {
    this.table = { columns, rows };
    if (this.showTable) this.renderTable();
  }

  setTableMode(on) {
    this.showTable = on;
    this.toggle?.setAttribute('aria-pressed', String(on));
    this.host.hidden = on || this.empty;
    this.tableHost.hidden = !on || this.empty;
    if (on) this.renderTable(); else this.redraw();
  }

  renderTable() {
    if (!this.table) return;
    const { columns, rows } = this.table;
    const table = h('table', { class: 'data-table' },
      h('thead', null, h('tr', null, ...columns.map((c) => h('th', { scope: 'col' }, c.label)))),
      h('tbody', null, ...rows.map((r) => h('tr', null, ...r.map((cell, i) => (i === 0 ? h('th', { scope: 'row' }, cell) : h('td', null, cell)))))));
    this.tableHost.replaceChildren(table);
  }

  draw(fn, ariaLabel) {
    this.drawFn = fn;
    if (ariaLabel) this.host.setAttribute('aria-label', ariaLabel);
    this.redraw();
  }

  redraw() {
    if (!this.drawFn || this.showTable || this.empty) return;
    if (!this.host.isConnected || this.host.clientWidth === 0) return;
    this.drawFn(this.host);
  }
}
