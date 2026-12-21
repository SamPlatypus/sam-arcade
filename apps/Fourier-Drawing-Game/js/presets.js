// Built-in shapes. Two kinds:
//  - 'param'   : a closed parametric curve sampled evenly in its parameter.
//                Many of these are *exact* sums of a few circles, so the
//                match jumps to 100 % at a small circle count.
//  - 'strokes' : polylines in a 0–100 box (y down), sampled by arc length,
//                like a finger drawing. Multi-stroke shapes have pen-up jumps.

import { chaikin, samplesFromParametric, samplesFromStrokes, SAMPLE_COUNT } from './path.js';

const TAU = Math.PI * 2;

function ellipse(cx, cy, rx, ry, n = 28, start = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = start + (i / n) * TAU;
    pts.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
  }
  return pts;
}

function rotate(x, y, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
}

function crescent() {
  // Outer circle radius 1 at the origin, bitten by a circle radius r at (d, 0).
  const d = 0.55, r = 0.85;
  const ix = (1 - r * r + d * d) / (2 * d);
  const iy = Math.sqrt(1 - ix * ix);
  const a0 = Math.atan2(iy, ix);
  const b0 = Math.atan2(iy, ix - d);
  const pts = [];
  const n = 90;
  // Outer arc: round the far (left) side.
  for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * (TAU - 2 * a0);
    pts.push(Math.cos(a), Math.sin(a));
  }
  // Inner arc back along the bite.
  for (let i = 1; i < n; i++) {
    const a = -b0 + (i / n) * (2 * b0 - TAU);
    pts.push(d + r * Math.cos(a), r * Math.sin(a));
  }
  const out = [];
  for (let i = 0; i < pts.length; i += 2) {
    const [x, y] = rotate(pts[i], pts[i + 1], -0.45);
    out.push(50 + 40 * x, 50 + 40 * y);
  }
  return out;
}

export const PRESETS = [
  {
    id: 'heart',
    name: 'Heart',
    kind: 'param',
    fact: 'This classic heart curve is exactly 8 circles — try 3, 5, then 8.',
    fn(u) {
      const t = u * TAU;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return [x, -y];
    },
  },
  {
    id: 'star',
    name: 'Star',
    kind: 'strokes',
    fact: 'Sharp points are hard: corners need many fast little circles.',
    strokes() {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 48 : 20;
        pts.push(50 + r * Math.cos(a), 52 + r * Math.sin(a));
      }
      return [{ pts, closed: true }];
    },
  },
  {
    id: 'cat',
    name: 'Cat',
    kind: 'strokes',
    fact: 'Five strokes in one loop — faint lines are the pen-up jumps.',
    strokes() {
      const outline = chaikin([
        50, 90, 30, 87, 17, 78, 11, 63, 12, 48, 17, 36,
        13, 5, 13, 5, 36, 24, 50, 22, 64, 24, 87, 5, 87, 5,
        83, 36, 88, 48, 89, 63, 83, 78, 70, 87,
      ], 3, true);
      const nose = chaikin([45.5, 65.5, 54.5, 65.5, 50, 71], 1, true);
      const mouth = chaikin([41, 73, 45.5, 78, 50, 72.5, 54.5, 78, 59, 73], 2, false);
      return [
        { pts: outline, closed: true },
        { pts: ellipse(35.5, 54, 5, 6.5), closed: true },
        { pts: ellipse(64.5, 54, 5, 6.5), closed: true },
        { pts: nose, closed: true },
        { pts: mouth, closed: false },
      ];
    },
  },
  {
    id: 'fish',
    name: 'Fish',
    kind: 'param',
    fact: 'The “fish curve” is exactly 4 circles: two big, two small.',
    fn(u) {
      const t = u * TAU;
      const s = Math.sin(t), c = Math.cos(t);
      return [c - (s * s) / Math.SQRT2, -c * s];
    },
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    kind: 'param',
    fact: 'Temple Fay’s butterfly loops six times, yet about 20 circles nail it.',
    fn(u) {
      const t = u * 12 * Math.PI;
      const f = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.sin(t / 12) ** 5;
      return [Math.sin(t) * f, -Math.cos(t) * f];
    },
  },
  {
    id: 'rose',
    name: 'Rose',
    kind: 'param',
    fact: 'A five-petal rose is exactly 2 circles turning in opposite directions.',
    fn(u) {
      const th = u * Math.PI;
      const r = Math.cos(5 * th);
      return rotate(r * Math.cos(th), r * Math.sin(th), -Math.PI / 2);
    },
  },
  {
    id: 'spiro',
    name: 'Spiro',
    kind: 'param',
    fact: 'A spirograph pattern is just 2 circles — try 1, then 2.',
    fn(u) {
      const t = u * 4 * Math.PI;
      const R = 7, r = 2, d = 4.2;
      const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      return [x, -y];
    },
  },
  {
    id: 'bloom',
    name: 'Bloom',
    kind: 'param',
    fact: 'Exactly 3 circles, at speeds 1, −6 and 13, grow this flower.',
    fn(u) {
      const a = u * TAU;
      const x = Math.cos(a) + 0.42 * Math.cos(-6 * a) + 0.17 * Math.cos(13 * a);
      const y = Math.sin(a) + 0.42 * Math.sin(-6 * a) + 0.17 * Math.sin(13 * a);
      return rotate(x, y, -Math.PI / 2);
    },
  },
  {
    id: 'infinity',
    name: 'Infinity',
    kind: 'param',
    fact: 'The lemniscate looks simple but never quite finishes: each circle helps.',
    fn(u) {
      const t = u * TAU;
      const s = Math.sin(t), c = Math.cos(t);
      const k = 1 + s * s;
      return [c / k, (s * c) / k];
    },
  },
  {
    id: 'square',
    name: 'Square',
    kind: 'strokes',
    fact: 'Watch the corners overshoot and ring — the Gibbs phenomenon.',
    strokes() {
      return [{ pts: [15, 15, 85, 15, 85, 85, 15, 85], closed: true }];
    },
  },
  {
    id: 'bolt',
    name: 'Bolt',
    kind: 'strokes',
    fact: 'Zig-zags are all corners: few circles give a soft, wobbly bolt.',
    strokes() {
      return [{ pts: [56, 2, 20, 55, 45, 55, 35, 98, 80, 40, 55, 40, 70, 2], closed: true }];
    },
  },
  {
    id: 'moon',
    name: 'Moon',
    kind: 'strokes',
    fact: 'Two arcs of different circles meet at sharp horns.',
    strokes() {
      return [{ pts: crescent(), closed: true }];
    },
  },
  {
    id: 'pi',
    name: 'π',
    kind: 'strokes',
    fact: 'Three strokes become one loop; the jumps between them are faint.',
    strokes() {
      return [
        { pts: chaikin([10, 37, 16, 29, 30, 27, 55, 27, 80, 26, 92, 23], 2, false) },
        { pts: chaikin([37, 28, 37, 50, 34, 68, 27, 82], 2, false) },
        { pts: chaikin([64, 28, 63, 52, 64, 70, 69, 80, 78, 80, 84, 73], 2, false) },
      ];
    },
  },
  {
    id: 'hi',
    name: 'Hi',
    kind: 'strokes',
    fact: 'Writing works too: every stroke is stitched into one long loop.',
    strokes() {
      return [
        { pts: [16, 18, 16, 82] },
        { pts: [16, 50, 48, 50] },
        { pts: [48, 18, 48, 82] },
        { pts: [72, 42, 72, 82] },
        { pts: ellipse(72, 25, 4, 4, 18), closed: true },
      ];
    },
  },
];

/** Normalized samples for a preset (cached — presets never change). */
const cache = new Map();
export function presetSamples(preset, count = SAMPLE_COUNT) {
  const key = `${preset.id}:${count}`;
  if (!cache.has(key)) {
    const s = preset.kind === 'param'
      ? samplesFromParametric(preset.fn, count)
      : samplesFromStrokes(preset.strokes(), { count });
    cache.set(key, s);
  }
  return cache.get(key);
}

export function findPreset(id) {
  return PRESETS.find((p) => p.id === id) || null;
}
