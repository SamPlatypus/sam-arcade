// SVG primitives shared by every chart: element creation, nice ticks,
// text measurement, rounded data-end bars, and the scrub controller that
// gives mouse, touch and keyboard users the same tooltip.

import { tooltip } from './tooltip.js';

const NS = 'http://www.w3.org/2000/svg';

export function svgEl(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v);
  }
  if (parent) parent.appendChild(el);
  return el;
}

export function createSvg(host, width, height) {
  host.replaceChildren();
  return svgEl('svg', {
    width, height, viewBox: `0 0 ${width} ${height}`,
    class: 'chart-svg', 'aria-hidden': 'true', focusable: 'false',
  }, host);
}

export const r1 = (v) => Math.round(v * 10) / 10;

function niceStep(span, count) {
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * mag;
}

/** Round a [min, max] extent out to clean tick values. */
export function niceDomain(min, max, count = 4) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) { min = 0; max = 1; }
  if (min === max) {
    if (max === 0) max = 1;
    else if (max > 0) min = 0;
    else max = 0;
  }
  const step = niceStep(max - min, count);
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step);
  return { min: lo, max: hi, ticks, step };
}

export function linear(d0, d1, r0, r1) {
  const k = (r1 - r0) / ((d1 - d0) || 1);
  return (v) => r0 + (v - d0) * k;
}

let ctx2d = null;
let fontFamily = null;
export function textWidth(text, size = 11, weight = 400) {
  if (!ctx2d) ctx2d = document.createElement('canvas').getContext('2d');
  if (!fontFamily) fontFamily = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  ctx2d.font = `${weight} ${size}px ${fontFamily}`;
  // Axis and value labels use tabular figures, which canvas can't switch on;
  // every tabular digit is as wide as a zero, so measure them that way.
  return ctx2d.measureText(String(text).replace(/[0-9]/g, '0')).width;
}

/** Truncate with an ellipsis to fit `max` px. */
export function fitText(text, max, size = 12, weight = 400) {
  if (textWidth(text, size, weight) <= max) return text;
  let lo = 0, hi = text.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (textWidth(text.slice(0, mid) + '…', size, weight) <= max) lo = mid; else hi = mid - 1;
  }
  return text.slice(0, Math.max(1, lo)) + '…';
}

/**
 * A bar with a 4px rounded data-end and a square baseline end.
 * `dir`: 'up' | 'down' | 'right' | 'left' — which end is the data end.
 */
export function barPath(x, y, w, h, dir = 'up', radius = 4) {
  if (w <= 0 || h <= 0) return '';
  const r = Math.min(radius, (dir === 'up' || dir === 'down' ? w : h) / 2, dir === 'up' || dir === 'down' ? h : w);
  const X = r1(x), Y = r1(y), W = r1(w), H = r1(h);
  switch (dir) {
    case 'up':
      return `M${X},${Y + H}V${r1(Y + r)}Q${X},${Y} ${r1(X + r)},${Y}H${r1(X + W - r)}Q${X + W},${Y} ${X + W},${r1(Y + r)}V${Y + H}Z`;
    case 'down':
      return `M${X},${Y}H${X + W}V${r1(Y + H - r)}Q${X + W},${Y + H} ${r1(X + W - r)},${Y + H}H${r1(X + r)}Q${X},${Y + H} ${X},${r1(Y + H - r)}Z`;
    case 'right':
      return `M${X},${Y}H${r1(X + W - r)}Q${X + W},${Y} ${X + W},${r1(Y + r)}V${r1(Y + H - r)}Q${X + W},${Y + H} ${r1(X + W - r)},${Y + H}H${X}Z`;
    case 'left':
      return `M${X + W},${Y}V${Y + H}H${r1(X + r)}Q${X},${Y + H} ${X},${r1(Y + H - r)}V${r1(Y + r)}Q${X},${Y} ${r1(X + r)},${Y}Z`;
    default:
      return '';
  }
}

/** Horizontal gridlines + left tick labels. Returns nothing; draws into g. */
export function drawYAxis(svg, { ticks, y, left, right, format, maxAbs }) {
  const g = svgEl('g', { class: 'axis axis-y' }, svg);
  for (const t of ticks) {
    const yy = r1(y(t)) + 0.5;
    if (t !== 0) svgEl('line', { x1: left, x2: right, y1: yy, y2: yy, class: 'grid' }, g);
    const label = svgEl('text', { x: left - 8, y: yy, class: 'tick', 'text-anchor': 'end', 'dominant-baseline': 'middle' }, g);
    label.textContent = format(t, maxAbs);
  }
  return g;
}

/** Bottom tick labels, thinned so they never collide; anchored on the latest bucket. */
export function drawXAxis(svg, { labels, xOf, slot, y, left, right }) {
  const g = svgEl('g', { class: 'axis axis-x' }, svg);
  const n = labels.length;
  if (!n) return g;
  const widest = Math.max(...labels.map((l) => textWidth(l, 11))) + 10;
  const every = Math.max(1, Math.ceil(widest / Math.max(slot, 1)));
  let limit = Infinity; // left edge of the label placed just to the right
  for (let i = n - 1; i >= 0; i -= every) {
    const x = xOf(i);
    const w = textWidth(labels[i], 11);
    let anchor = 'middle';
    let tx = x;
    let x0 = x - w / 2, x1 = x + w / 2;
    if (x0 < left - 4) { anchor = 'start'; tx = Math.max(left - 4, x - 6); x0 = tx; x1 = tx + w; }
    if (x1 > right + 4) { anchor = 'end'; tx = Math.min(right + 4, x + 6); x0 = tx - w; x1 = tx; }
    if (x1 > limit - 6) continue;
    limit = x0;
    const t = svgEl('text', { x: r1(tx), y, class: 'tick', 'text-anchor': anchor }, g);
    t.textContent = labels[i];
  }
  return g;
}

// ---------------------------------------------------------------------------
// Scrub controller

let activeController = null;

function clearActive() {
  if (activeController) activeController.clear();
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => {
    if (activeController?.touch) clearActive();
  }, { passive: true, capture: true });
  window.addEventListener('resize', clearActive);
  document.addEventListener('pointerdown', (e) => {
    if (activeController && !activeController.host.contains(e.target)) clearActive();
  }, true);
}

/**
 * Make `host` scrubbable across `count` positions.
 *  indexAt(pointerEvent) → index · anchorAt(i) → {x, y} client coords for keyboard
 *  onActive(i | null) draws the highlight · content(i) → tooltip content
 *  describe(i) → plain-text summary for screen readers
 */
export function bindScrub(host, { count, indexAt, anchorAt, onActive, content, describe }) {
  if (activeController?.host === host) { tooltip.hide(); activeController = null; }
  let active = null;
  let scrubbing = false;
  const live = host.querySelector(':scope > .sr-live') || (() => {
    const el = document.createElement('div');
    el.className = 'sr-live visually-hidden';
    el.setAttribute('aria-live', 'polite');
    host.appendChild(el);
    return el;
  })();

  const ctl = {
    host, touch: false,
    clear() {
      if (active === null) return;
      active = null;
      onActive(null);
      tooltip.hide();
      if (activeController === ctl) activeController = null;
    },
  };

  function set(i, pos, fromKeyboard = false) {
    if (i == null || i < 0 || i >= count) { ctl.clear(); return; }
    if (activeController && activeController !== ctl) activeController.clear();
    activeController = ctl;
    if (i !== active) {
      active = i;
      onActive(i);
    }
    const anchor = pos || anchorAt(i);
    tooltip.show(content(i), anchor, { touch: ctl.touch });
    if (fromKeyboard && describe) live.textContent = describe(i);
  }

  host.onpointerdown = (e) => {
    ctl.touch = e.pointerType !== 'mouse';
    if (ctl.touch) { scrubbing = true; set(indexAt(e), { x: e.clientX, y: e.clientY }); }
  };
  host.onpointermove = (e) => {
    if (e.pointerType === 'mouse') { ctl.touch = false; set(indexAt(e), { x: e.clientX, y: e.clientY }); }
    else if (scrubbing) set(indexAt(e), { x: e.clientX, y: e.clientY });
  };
  host.onpointerup = host.onpointercancel = () => { scrubbing = false; };
  host.onpointerleave = (e) => { if (e.pointerType === 'mouse') ctl.clear(); };
  host.onkeydown = (e) => {
    let i = active;
    switch (e.key) {
      case 'ArrowRight': i = i == null ? 0 : Math.min(count - 1, i + 1); break;
      case 'ArrowLeft': i = i == null ? count - 1 : Math.max(0, i - 1); break;
      case 'Home': i = 0; break;
      case 'End': i = count - 1; break;
      case 'Escape': ctl.clear(); return;
      default: return;
    }
    e.preventDefault();
    ctl.touch = false;
    set(i, null, true);
  };
  host.onblur = () => { if (!ctl.touch) ctl.clear(); };
  if (!host.hasAttribute('tabindex')) host.tabIndex = 0;
  return ctl;
}
