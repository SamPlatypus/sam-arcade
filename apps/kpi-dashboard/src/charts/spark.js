// Sparklines for stat tiles: de-emphasis line, latest point in the accent.

import { svgEl, createSvg, bindScrub, r1 } from './core.js';

/**
 * values: (number|null)[] · opts: { height, tooltip(i), color, accent, zero }
 */
export function drawSpark(host, values, opts = {}) {
  const width = Math.max(60, host.clientWidth || 120);
  const height = opts.height || 34;
  const svg = createSvg(host, width, height);
  const pts = values.map((v, i) => (v == null || !Number.isFinite(v) ? null : [i, v])).filter(Boolean);
  if (pts.length < 2) {
    svgEl('line', { x1: 0, x2: width, y1: height - 1.5, y2: height - 1.5, class: 'spark-empty' }, svg);
    return;
  }
  let min = Math.min(...pts.map((p) => p[1]));
  let max = Math.max(...pts.map((p) => p[1]));
  if (opts.zero && min > 0) min = 0;
  if (max === min) { max += 1; min -= 1; }
  const pad = 5;
  const n = values.length;
  const xOf = (i) => pad + (n > 1 ? (i / (n - 1)) * (width - pad * 2) : (width - pad * 2) / 2);
  const yOf = (v) => pad + (1 - (v - min) / (max - min)) * (height - pad * 2);
  let d = '', pen = false;
  values.forEach((v, i) => {
    if (v == null || !Number.isFinite(v)) { pen = false; return; }
    d += `${pen ? 'L' : 'M'}${r1(xOf(i))},${r1(yOf(v))}`;
    pen = true;
  });
  if (opts.zero && min < 0 && max > 0) {
    svgEl('line', { x1: 0, x2: width, y1: r1(yOf(0)) + 0.5, y2: r1(yOf(0)) + 0.5, class: 'spark-zero' }, svg);
  }
  svgEl('path', { d, class: 'spark-line' }, svg);
  const last = pts[pts.length - 1];
  svgEl('circle', { cx: r1(xOf(last[0])), cy: r1(yOf(last[1])), r: 3.5, class: 'spark-dot' }, svg);
  const hover = svgEl('circle', { r: 3.5, class: 'spark-hover', visibility: 'hidden' }, svg);

  if (!opts.tooltip) return;
  bindScrub(host, {
    count: n,
    indexAt: (e) => {
      const x = e.clientX - svg.getBoundingClientRect().left;
      return Math.max(0, Math.min(n - 1, Math.round(((x - pad) / (width - pad * 2)) * (n - 1))));
    },
    anchorAt: (i) => {
      const r = svg.getBoundingClientRect();
      return { x: r.left + xOf(i), y: r.top };
    },
    onActive: (i) => {
      if (i == null || values[i] == null) { hover.setAttribute('visibility', 'hidden'); return; }
      hover.setAttribute('cx', r1(xOf(i)));
      hover.setAttribute('cy', r1(yOf(values[i])));
      hover.setAttribute('visibility', 'visible');
    },
    content: opts.tooltip,
    describe: opts.describe,
  });
}
