// Pure drawing algorithms: line rasterisation, brush stamping with symmetry,
// "pixel-perfect" stroke cleanup, and scanline flood fill. No DOM here.

import { Transaction } from './history.js';

/** Integer Bresenham line, calls fn(x, y) for every cell from (x0,y0) to (x1,y1) inclusive. */
export function bresenham(x0, y0, x1, y1, fn) {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    fn(x0, y0);
    if (x0 === x1 && y0 === y1) return;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

/** Square brush footprint, centred on the cursor (odd sizes) or biased down-right (even sizes). */
export function brushOffsets(size) {
  const s = Math.max(1, Math.min(8, size | 0));
  const lo = 0 - Math.floor((s - 1) / 2); // `0 -` avoids -0 offsets
  const out = [];
  for (let y = lo; y < lo + s; y++) for (let x = lo; x < lo + s; x++) out.push([x, y]);
  return out;
}

/** Every pixel a brush dab at (x,y) touches, including mirrored copies (deduplicated, in-bounds). */
export function footprint(doc, x, y, offsets, mirrorX, mirrorY) {
  const { width: w, height: h } = doc;
  const seen = new Set();
  const out = [];
  const add = (px, py) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return;
    const i = py * w + px;
    if (seen.has(i)) return;
    seen.add(i);
    out.push(i);
  };
  for (const [ox, oy] of offsets) {
    const px = x + ox;
    const py = y + oy;
    add(px, py);
    if (mirrorX) add(w - 1 - px, py);
    if (mirrorY) add(px, h - 1 - py);
    if (mirrorX && mirrorY) add(w - 1 - px, h - 1 - py);
  }
  return out;
}

/**
 * A freehand stroke (pencil or eraser). Feed it cell coordinates as the
 * pointer moves; gaps between samples are filled with Bresenham lines so fast
 * drags never leave holes.
 *
 * Pixel-perfect mode (1px brush only) removes the "L-shaped" corner pixels
 * that freehand lines produce, giving clean single-pixel diagonals.
 */
export class Stroke {
  constructor(doc, { color, size = 1, mirrorX = false, mirrorY = false, pixelPerfect = false, label = 'Draw' }) {
    this.doc = doc;
    this.color = color;
    this.mirrorX = mirrorX;
    this.mirrorY = mirrorY;
    this.offsets = brushOffsets(size);
    this.pixelPerfect = pixelPerfect && size === 1;
    this.tx = new Transaction(doc, label);
    this.trail = [];
    this.last = null;
    this.startedAt = Date.now();
  }

  begin(x, y) {
    this.last = { x, y };
    this.plot(x, y);
  }

  moveTo(x, y) {
    if (!this.last) return this.begin(x, y);
    const { x: lx, y: ly } = this.last;
    if (lx === x && ly === y) return;
    let first = true;
    bresenham(lx, ly, x, y, (px, py) => {
      if (first) { first = false; return; }
      this.plot(px, py);
    });
    this.last = { x, y };
  }

  plot(x, y) {
    const saved = this.stamp(x, y);
    this.trail.push({ x, y, saved });
    if (this.pixelPerfect) this.cleanCorner();
  }

  stamp(x, y) {
    const saved = [];
    const d = this.doc.data;
    for (const i of footprint(this.doc, x, y, this.offsets, this.mirrorX, this.mirrorY)) {
      const prev = d[i];
      if (this.tx.paint(i, this.color)) saved.push([i, prev]);
    }
    return saved;
  }

  cleanCorner() {
    const t = this.trail;
    const n = t.length;
    if (n < 3) return;
    const a = t[n - 3];
    const b = t[n - 2];
    const c = t[n - 1];
    const diagonal = Math.abs(a.x - c.x) === 1 && Math.abs(a.y - c.y) === 1;
    const corner = (b.x === a.x && b.y === c.y) || (b.y === a.y && b.x === c.x);
    if (!diagonal || !corner) return;
    for (let i = b.saved.length - 1; i >= 0; i--) this.tx.paint(b.saved[i][0], b.saved[i][1]);
    t.splice(n - 2, 1);
    // A mirrored copy of the removed corner can coincide with a neighbour's
    // pixel near the symmetry axis — repaint the neighbours to be safe.
    a.saved.push(...this.stamp(a.x, a.y));
    c.saved.push(...this.stamp(c.x, c.y));
  }

  takeDirty() {
    return this.tx.takeDirty();
  }

  get age() {
    return Date.now() - this.startedAt;
  }

  cancel() {
    return this.tx.rollback();
  }

  commit() {
    return this.tx.commit();
  }
}

/**
 * Scanline flood fill. Fills the 4-connected region of the seed's colour, or
 * — with contiguous=false — every pixel of that colour on the canvas.
 * Writes go through the transaction so the fill is a single undo step.
 * Returns the number of pixels changed.
 */
export function floodFill(doc, x, y, color, tx, { contiguous = true } = {}) {
  if (!doc.inBounds(x, y)) return 0;
  const { width: w, height: h, data: d } = doc;
  const target = d[y * w + x];
  if (target === color) return 0;
  let count = 0;

  if (!contiguous) {
    for (let i = 0; i < d.length; i++) {
      if (d[i] === target) { tx.paint(i, color); count++; }
    }
    return count;
  }

  const stack = [x, y];
  while (stack.length) {
    const cy = stack.pop();
    const cx = stack.pop();
    const row = cy * w;
    if (d[row + cx] !== target) continue;
    let lx = cx;
    while (lx > 0 && d[row + lx - 1] === target) lx--;
    let rx = cx;
    while (rx < w - 1 && d[row + rx + 1] === target) rx++;
    for (let i = lx; i <= rx; i++) { tx.paint(row + i, color); count++; }
    for (const ny of [cy - 1, cy + 1]) {
      if (ny < 0 || ny >= h) continue;
      const nrow = ny * w;
      let inSpan = false;
      for (let i = lx; i <= rx; i++) {
        if (d[nrow + i] === target) {
          if (!inSpan) { stack.push(i, ny); inSpan = true; }
        } else {
          inSpan = false;
        }
      }
    }
  }
  return count;
}

/** Fill from the seed and from each of its mirrored positions. */
export function fillWithSymmetry(doc, x, y, color, tx, { contiguous = true, mirrorX = false, mirrorY = false } = {}) {
  const seeds = [[x, y]];
  if (mirrorX) seeds.push([doc.width - 1 - x, y]);
  if (mirrorY) seeds.push([x, doc.height - 1 - y]);
  if (mirrorX && mirrorY) seeds.push([doc.width - 1 - x, doc.height - 1 - y]);
  let n = 0;
  for (const [sx, sy] of seeds) n += floodFill(doc, sx, sy, color, tx, { contiguous });
  return n;
}
