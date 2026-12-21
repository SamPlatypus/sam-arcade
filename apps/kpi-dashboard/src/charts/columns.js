// Column charts over time: stacked (revenue by app/platform/stream) and
// diverging (MRR movements: gains up, losses down).

import { svgEl, createSvg, niceDomain, linear, barPath, drawYAxis, drawXAxis, textWidth, bindScrub, r1 } from './core.js';

const GAP = 2;
const MAX_BAR = 24;

function layout(host, n, height, ticks, formatAxis, maxAbs, rightPad = 6) {
  const width = Math.max(240, host.clientWidth || 320);
  const labelW = Math.max(...ticks.map((t) => textWidth(formatAxis(t, maxAbs), 11)), 10);
  const m = { top: 12, right: rightPad, bottom: 26, left: Math.ceil(labelW) + 12 };
  const pw = width - m.left - m.right;
  const ph = height - m.top - m.bottom;
  const slot = pw / n;
  const bw = slot - GAP >= 1 ? Math.min(MAX_BAR, slot - GAP) : Math.max(0.6, slot * 0.7);
  const xOf = (i) => m.left + slot * (i + 0.5);
  return { width, height, m, pw, ph, slot, bw, xOf };
}

function hitLayer(svg, L, n) {
  const g = svgEl('g', { class: 'hit' }, svg);
  for (let i = 0; i < n; i++) {
    svgEl('rect', { x: r1(L.m.left + L.slot * i), y: L.m.top, width: r1(L.slot + 0.5), height: L.ph, fill: 'transparent' }, g);
  }
}

function eventMarks(svg, L, events) {
  if (!events?.length) return;
  const g = svgEl('g', { class: 'events' }, svg);
  const seen = new Set();
  for (const e of events) {
    if (seen.has(e.index)) continue;
    seen.add(e.index);
    const x = r1(L.xOf(e.index));
    svgEl('line', { x1: x, x2: x, y1: L.m.top + L.ph + 1, y2: L.m.top + L.ph + 5, class: 'event-tick' }, g);
    svgEl('circle', { cx: x, cy: L.m.top + L.ph + 8.5, r: 3, class: 'event-dot' }, g);
  }
}

/**
 * opts: {
 *   buckets: [{ tick, partial }], series: [{ name, color }],
 *   value(b, s) → number, totals: number[], compare: (number|null)[] | null,
 *   formatAxis(v, maxAbs), height, events: [{ index }],
 *   tooltip(i) → content, describe(i) → string
 * }
 */
export function drawStackedColumns(host, opts) {
  const { buckets, series, value, totals, compare, formatAxis, height = 240 } = opts;
  const n = buckets.length;
  let max = 0;
  for (let i = 0; i < n; i++) {
    let pos = 0;
    for (let s = 0; s < series.length; s++) pos += Math.max(0, value(i, s));
    max = Math.max(max, pos, compare?.[i] ?? 0);
  }
  const dom = niceDomain(0, max, 4);
  const maxAbs = Math.max(Math.abs(dom.min), Math.abs(dom.max));
  const L = layout(host, n, height, dom.ticks, formatAxis, maxAbs);
  const svg = createSvg(host, L.width, L.height);
  const y = linear(dom.min, dom.max, L.m.top + L.ph, L.m.top);
  drawYAxis(svg, { ticks: dom.ticks, y, left: L.m.left, right: L.width - L.m.right, format: formatAxis, maxAbs });

  const cols = svgEl('g', { class: 'cols' }, svg);
  const colEls = [];
  for (let i = 0; i < n; i++) {
    const g = svgEl('g', { class: `col${buckets[i].partial ? ' is-partial' : ''}` }, cols);
    colEls.push(g);
    const x = L.xOf(i) - L.bw / 2;
    let acc = 0;
    const segs = [];
    for (let s = 0; s < series.length; s++) {
      const v = Math.max(0, value(i, s));
      if (v <= 0) continue;
      segs.push({ s, y0: y(acc), y1: y(acc + v) });
      acc += v;
    }
    segs.forEach((seg, k) => {
      const bottom = k === 0 ? seg.y0 : seg.y0 - GAP;
      const h = bottom - seg.y1;
      if (h < 0.4) return;
      const isTop = k === segs.length - 1;
      svgEl('path', {
        d: isTop ? barPath(x, seg.y1, L.bw, h, 'up') : `M${r1(x)},${r1(seg.y1)}h${r1(L.bw)}v${r1(h)}h${-r1(L.bw)}Z`,
        style: { fill: series[seg.s].color },
      }, g);
    });
  }

  svgEl('line', { x1: L.m.left, x2: L.width - L.m.right, y1: r1(y(0)) + 0.5, y2: r1(y(0)) + 0.5, class: 'baseline' }, svg);

  let compDot = null;
  if (compare) {
    let d = '';
    let pen = false;
    for (let i = 0; i < n; i++) {
      if (compare[i] == null) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${r1(L.xOf(i))},${r1(y(compare[i]))}`;
      pen = true;
    }
    if (n === 1 && compare[0] != null) {
      d = `M${r1(L.xOf(0) - L.bw)},${r1(y(compare[0]))}H${r1(L.xOf(0) + L.bw)}`;
    }
    svgEl('path', { d, class: 'compare-line' }, svg);
    compDot = svgEl('circle', { r: 4, class: 'compare-dot', visibility: 'hidden' }, svg);
  }

  drawXAxis(svg, {
    labels: buckets.map((b) => b.tick), xOf: L.xOf, slot: L.slot,
    y: L.height - 6, left: L.m.left, right: L.width - L.m.right,
  });
  eventMarks(svg, L, opts.events);
  hitLayer(svg, L, n);

  bindScrub(host, {
    count: n,
    indexAt: (e) => Math.max(0, Math.min(n - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left - L.m.left) / L.slot))),
    anchorAt: (i) => {
      const r = svg.getBoundingClientRect();
      return { x: r.left + L.xOf(i), y: r.top + y(totals[i] || 0) };
    },
    onActive: (i) => {
      svg.classList.toggle('has-active', i != null);
      colEls.forEach((g, k) => g.classList.toggle('is-active', k === i));
      if (compDot) {
        if (i != null && compare[i] != null) {
          compDot.setAttribute('cx', r1(L.xOf(i)));
          compDot.setAttribute('cy', r1(y(compare[i])));
          compDot.setAttribute('visibility', 'visible');
        } else compDot.setAttribute('visibility', 'hidden');
      }
    },
    content: opts.tooltip,
    describe: opts.describe,
  });
}

/**
 * opts: {
 *   buckets, pos: [{ name, color, values }], neg: [{ name, color, values }] (values positive = loss),
 *   net: number[], formatAxis, height, tooltip(i), describe(i)
 * }
 */
export function drawDivergingColumns(host, opts) {
  const { buckets, pos, neg, net, formatAxis, height = 220 } = opts;
  const n = buckets.length;
  let max = 0, min = 0;
  for (let i = 0; i < n; i++) {
    let up = 0, down = 0;
    for (const s of pos) up += Math.max(0, s.values[i] || 0);
    for (const s of neg) down += Math.max(0, s.values[i] || 0);
    max = Math.max(max, up, net[i] ?? 0);
    min = Math.min(min, -down, net[i] ?? 0);
  }
  const dom = niceDomain(min, max, 4);
  const maxAbs = Math.max(Math.abs(dom.min), Math.abs(dom.max));
  const L = layout(host, n, height, dom.ticks, formatAxis, maxAbs);
  const svg = createSvg(host, L.width, L.height);
  const y = linear(dom.min, dom.max, L.m.top + L.ph, L.m.top);
  drawYAxis(svg, { ticks: dom.ticks, y, left: L.m.left, right: L.width - L.m.right, format: formatAxis, maxAbs });

  const cols = svgEl('g', { class: 'cols' }, svg);
  const colEls = [];
  const y0 = y(0);
  for (let i = 0; i < n; i++) {
    const g = svgEl('g', { class: `col${buckets[i].partial ? ' is-partial' : ''}` }, cols);
    colEls.push(g);
    const x = L.xOf(i) - L.bw / 2;
    const stack = (list, dir) => {
      let acc = 0;
      const segs = [];
      for (const s of list) {
        const v = Math.max(0, s.values[i] || 0);
        if (v <= 0) continue;
        segs.push({ s, a: acc, b: acc + v });
        acc += v;
      }
      segs.forEach((seg, k) => {
        const isEnd = k === segs.length - 1;
        const inset = k === 0 ? 1 : GAP; // keep a hairline of air at zero
        if (dir === 'up') {
          const top = y(seg.b), bottom = y(seg.a) - inset;
          const h = bottom - top;
          if (h < 0.4) return;
          svgEl('path', { d: isEnd ? barPath(x, top, L.bw, h, 'up') : `M${r1(x)},${r1(top)}h${r1(L.bw)}v${r1(h)}h${-r1(L.bw)}Z`, style: { fill: seg.s.color } }, g);
        } else {
          const top = y(-seg.a) + inset, bottom = y(-seg.b);
          const h = bottom - top;
          if (h < 0.4) return;
          svgEl('path', { d: isEnd ? barPath(x, top, L.bw, h, 'down') : `M${r1(x)},${r1(top)}h${r1(L.bw)}v${r1(h)}h${-r1(L.bw)}Z`, style: { fill: seg.s.color } }, g);
        }
      });
    };
    stack(pos, 'up');
    stack(neg, 'down');
  }
  svgEl('line', { x1: L.m.left, x2: L.width - L.m.right, y1: r1(y0) + 0.5, y2: r1(y0) + 0.5, class: 'baseline' }, svg);

  // Net new MRR: a 2px ink line with ringed markers.
  let d = '';
  for (let i = 0; i < n; i++) d += `${i ? 'L' : 'M'}${r1(L.xOf(i))},${r1(y(net[i] || 0))}`;
  if (n === 1) d = `M${r1(L.xOf(0) - L.bw)},${r1(y(net[0] || 0))}H${r1(L.xOf(0) + L.bw)}`;
  svgEl('path', { d, class: 'net-line' }, svg);
  const showDots = L.slot >= 10;
  const dots = svgEl('g', { class: 'net-dots' }, svg);
  const dotEls = [];
  for (let i = 0; i < n; i++) {
    const c = svgEl('circle', { cx: r1(L.xOf(i)), cy: r1(y(net[i] || 0)), r: 4, class: 'net-dot', visibility: showDots || i === n - 1 ? 'visible' : 'hidden' }, dots);
    dotEls.push(c);
  }

  drawXAxis(svg, {
    labels: buckets.map((b) => b.tick), xOf: L.xOf, slot: L.slot,
    y: L.height - 6, left: L.m.left, right: L.width - L.m.right,
  });
  hitLayer(svg, L, n);

  bindScrub(host, {
    count: n,
    indexAt: (e) => Math.max(0, Math.min(n - 1, Math.floor((e.clientX - svg.getBoundingClientRect().left - L.m.left) / L.slot))),
    anchorAt: (i) => {
      const r = svg.getBoundingClientRect();
      return { x: r.left + L.xOf(i), y: r.top + L.m.top + 10 };
    },
    onActive: (i) => {
      svg.classList.toggle('has-active', i != null);
      colEls.forEach((g, k) => g.classList.toggle('is-active', k === i));
      dotEls.forEach((c, k) => {
        c.setAttribute('visibility', showDots || k === n - 1 || k === i ? 'visible' : 'hidden');
        c.classList.toggle('is-active', k === i);
      });
    },
    content: opts.tooltip,
    describe: opts.describe,
  });
}
