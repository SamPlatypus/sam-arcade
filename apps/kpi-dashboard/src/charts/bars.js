// Horizontal diverging bars: what moved revenue, item by item.

import { svgEl, createSvg, textWidth, fitText, barPath, bindScrub, r1 } from './core.js';

/**
 * rows: [{ name, value, color (identity swatch) }]
 * opts: { format(v), tooltip(i), describe(i) }
 */
export function drawDriverBars(host, rows, opts) {
  const width = Math.max(240, host.clientWidth || 320);
  const rowH = 34;
  const height = rows.length * rowH + 8;
  const svg = createSvg(host, width, height);
  const nameW = Math.min(width * 0.38, Math.max(...rows.map((r) => textWidth(r.name, 12))) + 22);
  const labels = rows.map((r) => opts.format(r.value));
  const labelW = Math.max(...labels.map((l) => textWidth(l, 11, 600))) + 8;
  const minV = Math.min(0, ...rows.map((r) => r.value));
  const maxV = Math.max(0, ...rows.map((r) => r.value));
  const left = nameW + (minV < 0 ? labelW : 4);
  const right = width - (maxV > 0 ? labelW : 4);
  const span = (maxV - minV) || 1;
  const xOf = (v) => left + ((v - minV) / span) * (right - left);
  const x0 = xOf(0);
  const thick = 14;

  const g = svgEl('g', {}, svg);
  const rowEls = [];
  rows.forEach((r, i) => {
    const cy = 4 + i * rowH + rowH / 2;
    const rg = svgEl('g', { class: 'driver' }, g);
    rowEls.push(rg);
    svgEl('circle', { cx: 5, cy: r1(cy), r: 4, style: { fill: r.color } }, rg);
    const name = svgEl('text', { x: 16, y: r1(cy), class: 'row-label', 'dominant-baseline': 'middle' }, rg);
    name.textContent = fitText(r.name, nameW - 22, 12);
    const xv = xOf(r.value);
    const w = Math.abs(xv - x0);
    if (w >= 0.5) {
      const up = r.value >= 0;
      svgEl('path', {
        d: barPath(up ? x0 + 1 : xv, cy - thick / 2, Math.max(0.5, w - 1), thick, up ? 'right' : 'left'),
        class: up ? 'bar-pos' : 'bar-neg',
      }, rg);
    }
    const lab = svgEl('text', {
      x: r1(r.value >= 0 ? xv + 6 : xv - 6), y: r1(cy), class: 'bar-label',
      'text-anchor': r.value >= 0 ? 'start' : 'end', 'dominant-baseline': 'middle',
    }, rg);
    lab.textContent = labels[i];
  });
  svgEl('line', { x1: r1(x0) + 0.5, x2: r1(x0) + 0.5, y1: 2, y2: height - 2, class: 'baseline' }, svg);
  const hit = svgEl('g', { class: 'hit' }, svg);
  rows.forEach((_, i) => svgEl('rect', { x: 0, y: 4 + i * rowH, width, height: rowH, fill: 'transparent' }, hit));

  bindScrub(host, {
    count: rows.length,
    indexAt: (e) => Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientY - svg.getBoundingClientRect().top - 4) / rowH))),
    anchorAt: (i) => {
      const r = svg.getBoundingClientRect();
      return { x: r.left + xOf(rows[i].value), y: r.top + 4 + i * rowH };
    },
    onActive: (i) => {
      svg.classList.toggle('has-active', i != null);
      rowEls.forEach((el, k) => el.classList.toggle('is-active', k === i));
    },
    content: opts.tooltip,
    describe: opts.describe,
  });
}
