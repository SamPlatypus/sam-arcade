// Line chart over time with optional area wash, end labels and a
// crosshair that snaps to the nearest bucket.

import { svgEl, createSvg, niceDomain, linear, drawYAxis, drawXAxis, textWidth, bindScrub, r1 } from './core.js';

/**
 * opts: {
 *   buckets: [{ tick }], series: [{ name, color, values, area }],
 *   compare: { values } | null, yZero, formatAxis(v, maxAbs), formatEnd(v),
 *   height, tooltip(i), describe(i),
 *   dashPartial — for rates measured over each bucket: segments that reach a
 *   partial (cut-short) bucket are dashed, since a few days make a noisy rate
 * }
 */
export function drawLines(host, opts) {
  const { buckets, series, compare, formatAxis, formatEnd, height = 200, yZero = true, dashPartial = false } = opts;
  const n = buckets.length;
  let min = Infinity, max = -Infinity;
  const consider = (vals) => vals?.forEach((v) => {
    if (v == null || !Number.isFinite(v)) return;
    min = Math.min(min, v); max = Math.max(max, v);
  });
  series.forEach((s) => consider(s.values));
  consider(compare?.values);
  if (!Number.isFinite(min)) { min = 0; max = 1; }
  if (yZero) min = Math.min(0, min);
  else {
    const pad = (max - min) * 0.12 || Math.abs(max) * 0.1 || 1;
    min -= pad; max += pad;
    if (min < 0 && Math.min(...series.flatMap((s) => s.values.filter((v) => v != null))) >= 0) min = 0;
  }
  const dom = niceDomain(min, max, 4);
  const maxAbs = Math.max(Math.abs(dom.min), Math.abs(dom.max));

  const width = Math.max(240, host.clientWidth || 320);
  const labelW = Math.max(...dom.ticks.map((t) => textWidth(formatAxis(t, maxAbs), 11)), 10);
  const lastVals = series.map((s) => [...s.values].reverse().find((v) => v != null));
  const endW = formatEnd ? Math.max(0, ...lastVals.map((v) => (v == null ? 0 : textWidth(formatEnd(v), 11, 600)))) : 0;
  const m = { top: 14, right: endW ? endW + 14 : 10, bottom: 26, left: Math.ceil(labelW) + 12 };
  const pw = width - m.left - m.right;
  const ph = height - m.top - m.bottom;
  const step = n > 1 ? pw / (n - 1) : 0;
  const xOf = (i) => (n > 1 ? m.left + step * i : m.left + pw / 2);
  const y = linear(dom.min, dom.max, m.top + ph, m.top);

  const svg = createSvg(host, width, height);
  drawYAxis(svg, { ticks: dom.ticks, y, left: m.left, right: width - m.right, format: formatAxis, maxAbs });
  if (dom.min < 0 && dom.max > 0) {
    svgEl('line', { x1: m.left, x2: width - m.right, y1: r1(y(0)) + 0.5, y2: r1(y(0)) + 0.5, class: 'baseline' }, svg);
  } else {
    svgEl('line', { x1: m.left, x2: width - m.right, y1: m.top + ph + 0.5, y2: m.top + ph + 0.5, class: 'baseline' }, svg);
  }

  const pathFor = (vals, from = 0, to = vals.length - 1) => {
    let d = '', pen = false;
    for (let i = Math.max(0, from); i <= Math.min(vals.length - 1, to); i++) {
      const v = vals[i];
      if (v == null || !Number.isFinite(v)) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${r1(xOf(i))},${r1(y(v))}`;
      pen = true;
    }
    return d;
  };
  // Partial buckets only ever sit at the edges of a range.
  let solidFrom = 0, solidTo = n - 1;
  if (dashPartial && n > 2) {
    if (buckets[0].partial) solidFrom = 1;
    if (buckets[n - 1].partial) solidTo = n - 2;
  }
  const drawLine = (vals, cls, style) => {
    svgEl('path', { d: pathFor(vals, solidFrom, solidTo), class: cls, style }, svg);
    if (solidFrom > 0) svgEl('path', { d: pathFor(vals, 0, solidFrom), class: `${cls} is-partial`, style }, svg);
    if (solidTo < n - 1) svgEl('path', { d: pathFor(vals, solidTo, n - 1), class: `${cls} is-partial`, style }, svg);
  };

  if (compare?.values) drawLine(compare.values, 'compare-line');

  series.forEach((s) => {
    if (s.area) {
      const pts = s.values.map((v, i) => (v == null ? null : [xOf(i), y(v)])).filter(Boolean);
      if (pts.length > 1) {
        const base = y(Math.max(dom.min, 0));
        const d = `M${r1(pts[0][0])},${r1(base)}` + pts.map((p) => `L${r1(p[0])},${r1(p[1])}`).join('') + `L${r1(pts[pts.length - 1][0])},${r1(base)}Z`;
        svgEl('path', { d, class: 'area', style: { fill: s.color } }, svg);
      }
    }
    drawLine(s.values, 'line', { stroke: s.color });
  });

  // End markers + end labels (value at the end of the line).
  const ends = svgEl('g', { class: 'ends' }, svg);
  series.forEach((s, k) => {
    const idx = s.values.length - 1 - [...s.values].reverse().findIndex((v) => v != null);
    if (idx < 0 || idx >= n) return;
    const v = s.values[idx];
    const cut = dashPartial && idx > solidTo;
    svgEl('circle', { cx: r1(xOf(idx)), cy: r1(y(v)), r: 4, class: cut ? 'dot is-partial' : 'dot', style: cut ? { stroke: s.color } : { fill: s.color } }, ends);
    if (formatEnd) {
      const t = svgEl('text', { x: r1(xOf(idx) + 9), y: r1(y(v)), class: 'end-label', 'dominant-baseline': 'middle' }, ends);
      t.textContent = formatEnd(lastVals[k]);
    }
  });

  drawXAxis(svg, {
    labels: buckets.map((b) => b.tick), xOf, slot: n > 1 ? step : pw,
    y: height - 6, left: m.left, right: width - m.right,
  });

  const cross = svgEl('line', { y1: m.top, y2: m.top + ph, class: 'crosshair', visibility: 'hidden' }, svg);
  const hover = svgEl('g', { class: 'hover-dots' }, svg);
  svgEl('rect', { x: m.left - 6, y: m.top, width: pw + 12, height: ph, fill: 'transparent' }, svg);

  bindScrub(host, {
    count: n,
    indexAt: (e) => {
      const x = e.clientX - svg.getBoundingClientRect().left;
      return n > 1 ? Math.max(0, Math.min(n - 1, Math.round((x - m.left) / step))) : 0;
    },
    anchorAt: (i) => {
      const r = svg.getBoundingClientRect();
      const v = series[0]?.values[i];
      return { x: r.left + xOf(i), y: r.top + (v != null ? y(v) : m.top) };
    },
    onActive: (i) => {
      hover.replaceChildren();
      if (i == null) { cross.setAttribute('visibility', 'hidden'); return; }
      const x = r1(xOf(i)) + 0.5;
      cross.setAttribute('x1', x); cross.setAttribute('x2', x);
      cross.setAttribute('visibility', 'visible');
      if (compare?.values?.[i] != null) svgEl('circle', { cx: r1(xOf(i)), cy: r1(y(compare.values[i])), r: 4, class: 'compare-dot' }, hover);
      series.forEach((s) => {
        const v = s.values[i];
        if (v == null) return;
        svgEl('circle', { cx: r1(xOf(i)), cy: r1(y(v)), r: 4, class: 'dot', style: { fill: s.color } }, hover);
      });
    },
    content: opts.tooltip,
    describe: opts.describe,
  });
}
