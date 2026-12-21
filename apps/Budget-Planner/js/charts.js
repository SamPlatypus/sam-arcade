// Lightweight, dependency-free charts (SVG + CSS). Built to the house mark
// specs: thin marks, 4px rounded data-ends square at the baseline, hairline
// solid gridlines, a 2px surface gap between neighbouring bars, values in
// text tokens (never in the series colour) and a tooltip on hover/focus/tap.

import { html, raw, esc } from './ui.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function niceStep(max, count = 4) {
  if (max <= 0) return 1;
  const rough = max / count;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return nice * mag;
}

/** Column path with 4px rounded top and a square base. */
function columnPath(x, y, w, h, r = 4) {
  if (h <= 0) return '';
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

/**
 * Grouped column chart (1–2 series) drawn at the container's real width so
 * text never stretches.
 *
 * @param {HTMLElement} host
 * @param {object} o
 * @param {Array<{label:string, fullLabel:string, values:number[]}>} o.rows
 * @param {Array<{name:string, color:string}>} o.series  colour = CSS var reference
 * @param {(v:number)=>string} o.format       full value for tooltips
 * @param {(v:number)=>string} o.formatAxis   compact value for ticks
 * @param {number} [o.highlight]              index of the row to emphasise
 * @param {(row)=>Array<[string,string]>} [o.extraRows] extra tooltip lines
 */
export function columnChart(host, o) {
  const width = Math.max(host.clientWidth || 320, 240);
  const height = 188;
  const top = 12;
  const bottom = 26;
  const plotH = height - top - bottom;
  const max = Math.max(0, ...o.rows.flatMap((r) => r.values));
  const step = niceStep(max || 1);
  const yMax = Math.max(step * Math.ceil((max || 1) / step), step);
  const ticks = [];
  for (let v = 0; v <= yMax + 1e-9; v += step) ticks.push(v);

  // Measure the widest tick label to size the left gutter.
  const labelW = Math.max(...ticks.map((t) => o.formatAxis(t).length)) * 6.6 + 10;
  const left = Math.ceil(labelW);
  const right = 4;
  const plotW = width - left - right;
  const n = o.rows.length;
  const band = plotW / n;
  const sCount = o.series.length;
  const gap = 2;
  const barW = Math.max(6, Math.min(24, (band * 0.62 - gap * (sCount - 1)) / sCount));
  const groupW = barW * sCount + gap * (sCount - 1);
  const y = (v) => top + plotH - (v / yMax) * plotH;

  let svg = `<svg class="chart-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(o.label || 'Chart')}">`;
  // gridlines + y ticks
  for (const t of ticks) {
    const yy = Math.round(y(t)) + 0.5;
    svg += `<line class="${t === 0 ? 'chart-axis' : 'chart-grid'}" x1="${left}" x2="${width - right}" y1="${yy}" y2="${yy}"/>`;
    svg += `<text class="chart-tick" x="${left - 8}" y="${yy + 4}" text-anchor="end">${esc(o.formatAxis(t))}</text>`;
  }
  o.rows.forEach((row, i) => {
    const cx = left + band * i + band / 2;
    if (i === o.highlight) {
      svg += `<rect class="chart-band" x="${left + band * i + 2}" y="${top - 6}" width="${band - 4}" height="${plotH + 6}" rx="8"/>`;
    }
    row.values.forEach((v, s) => {
      const x = cx - groupW / 2 + s * (barW + gap);
      const h = (v / yMax) * plotH;
      const d = columnPath(x, top + plotH - h, barW, h);
      if (d) svg += `<path class="chart-col" data-i="${i}" d="${d}" style="fill:${o.series[s].color}"/>`;
    });
    svg += `<text class="chart-xlabel${i === o.highlight ? ' is-strong' : ''}" x="${cx}" y="${height - 8}" text-anchor="middle">${esc(row.label)}</text>`;
  });
  // hit targets: the whole band, larger than the marks
  o.rows.forEach((row, i) => {
    const aria = [row.fullLabel, ...o.series.map((s, k) => `${s.name} ${o.format(row.values[k])}`)].join(', ');
    svg += `<rect class="chart-hit" data-i="${i}" x="${left + band * i}" y="0" width="${band}" height="${height}" tabindex="0" role="button" aria-label="${esc(aria)}"/>`;
  });
  svg += '</svg>';

  host.classList.add('chart');
  host.innerHTML = `${svg}<div class="chart-tip" role="status" aria-live="polite"></div>`;
  const svgEl = host.querySelector('svg');
  const tip = host.querySelector('.chart-tip');

  function show(i) {
    const row = o.rows[i];
    if (!row) return;
    svgEl.querySelectorAll('.chart-col').forEach((p) => p.classList.toggle('is-dim', Number(p.dataset.i) !== i));
    tip.replaceChildren();
    const title = document.createElement('div');
    title.className = 'chart-tip__title';
    title.textContent = row.fullLabel;
    tip.append(title);
    const lines = o.series.map((s, k) => [s.name, o.format(row.values[k]), s.color]);
    if (o.extraRows) lines.push(...o.extraRows(row).map(([a, b]) => [a, b, null]));
    for (const [name, value, color] of lines) {
      const line = document.createElement('div');
      line.className = 'chart-tip__row';
      const key = document.createElement('span');
      key.className = 'chart-tip__key';
      if (color) key.style.background = color;
      else key.classList.add('is-blank');
      const val = document.createElement('strong');
      val.textContent = value;
      const lab = document.createElement('span');
      lab.className = 'chart-tip__name';
      lab.textContent = name;
      line.append(key, val, lab);
      tip.append(line);
    }
    tip.classList.add('is-on');
    const cx = left + band * i + band / 2;
    const tw = tip.offsetWidth;
    const x = Math.min(Math.max(cx - tw / 2, 0), width - tw);
    tip.style.transform = `translate(${x}px, 0)`;
  }
  function hide() {
    tip.classList.remove('is-on');
    svgEl.querySelectorAll('.chart-col').forEach((p) => p.classList.remove('is-dim'));
  }

  svgEl.addEventListener('pointerover', (e) => {
    const hit = e.target.closest('.chart-hit');
    if (hit) show(Number(hit.dataset.i));
  });
  svgEl.addEventListener('pointerdown', (e) => {
    const hit = e.target.closest('.chart-hit');
    if (hit) show(Number(hit.dataset.i));
  });
  svgEl.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') hide();
  });
  svgEl.addEventListener('focusin', (e) => {
    const hit = e.target.closest('.chart-hit');
    if (hit) show(Number(hit.dataset.i));
  });
  svgEl.addEventListener('focusout', hide);
  return { hide };
}

/** Redraw a chart whenever its container changes width. */
export function autoResize(host, draw) {
  draw();
  if (!('ResizeObserver' in window)) return () => {};
  let lastW = host.clientWidth;
  let raf = 0;
  const ro = new ResizeObserver(() => {
    const w = host.clientWidth;
    if (Math.abs(w - lastW) < 2) return;
    lastW = w;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  });
  ro.observe(host);
  return () => ro.disconnect();
}

/** Circular meter for a single ratio against a target. */
export function progressRing(ratio, { size = 148, stroke = 12, label = '' } = {}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(ratio, 1));
  const dash = c * clamped;
  return raw(`<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(label)}">
    <circle class="ring__track" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" fill="none"/>
    <circle class="ring__fill" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" fill="none"
      stroke-linecap="round" stroke-dasharray="${dash} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"
      style="--ring-c:${c};--ring-dash:${dash}"/>
  </svg>`);
}

/** A thin horizontal meter. status: ok | warning | over | accent */
export function meter(ratio, status = 'ok', { label = '' } = {}) {
  const pct = Math.max(0, Math.min(ratio, 1)) * 100;
  return html`<div class="meter meter--${status}" role="meter" aria-valuemin="0" aria-valuemax="100"
    aria-valuenow="${Math.round(Math.min(ratio, 9.99) * 100)}" aria-label="${label}">
    <span class="meter__fill" style="width:${pct.toFixed(2)}%"></span></div>`;
}

export { SVG_NS };
