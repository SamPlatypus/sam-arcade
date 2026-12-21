// Canvas renderer.
//
// The artwork lives in an offscreen canvas at 1 pixel per art pixel, fed
// straight from the document's pixel buffer (shared memory, no copies). Each
// frame it is scaled onto the visible canvas with smoothing disabled, over a
// transparency checkerboard, with the grid and brush preview on top. Only the
// region touched since the last frame is re-uploaded, and frames are only
// drawn when something changed.

import { boundsIsEmpty } from '../core/history.js';

const STAGE_BG = '#141320';
const FRAME = '#3a3854';
const SHADOW = 'rgba(0,0,0,0.45)';
const CHECK_A = '#d9d6e3';
const CHECK_B = '#c3c0d2';
const GRID_MINOR = 'rgba(20,19,32,0.22)';
const GRID_MAJOR = 'rgba(20,19,32,0.55)';
const AXIS = '#ffb84d';
const GRID_MIN_CELL = 6; // device px; below this the grid would just be noise

export class Renderer {
  constructor(canvas, viewport) {
    this.canvas = canvas;
    // `desynchronized` lets Chrome/Android present strokes with lower latency.
    this.ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    this.vp = viewport;
    this.art = document.createElement('canvas');
    this.artCtx = this.art.getContext('2d');
    this.checker = document.createElement('canvas');
    this.checkerK = 0;
    this.doc = null;
    this.boundData = null;
    this.dirty = null;
    this.frameRequested = false;
    this.showGrid = true;
    this.mirrorX = false;
    this.mirrorY = false;
    this.majorEvery = 8;
    /** Brush preview: { x, y, size, color (css) | null } in art coordinates, or null. */
    this.hover = null;
    this.onFrame = null;
  }

  bind(doc) {
    this.doc = doc;
    this.boundData = doc.data;
    this.art.width = doc.width;
    this.art.height = doc.height;
    const bytes = new Uint8ClampedArray(doc.data.buffer, doc.data.byteOffset, doc.data.byteLength);
    this.image = new ImageData(bytes, doc.width, doc.height);
    this.artCtx.putImageData(this.image, 0, 0);
    this.checkerK = 0;
    this.dirty = null;
    this.request();
  }

  /** Mark an art-space rectangle { x0, y0, x1, y1 } (inclusive) as changed. */
  markDirty(b) {
    if (boundsIsEmpty(b)) return;
    if (!this.dirty) this.dirty = { ...b };
    else {
      const d = this.dirty;
      d.x0 = Math.min(d.x0, b.x0);
      d.y0 = Math.min(d.y0, b.y0);
      d.x1 = Math.max(d.x1, b.x1);
      d.y1 = Math.max(d.y1, b.y1);
    }
    this.request();
  }

  markAllDirty() {
    if (!this.doc) return;
    this.markDirty({ x0: 0, y0: 0, x1: this.doc.width - 1, y1: this.doc.height - 1 });
  }

  request() {
    if (this.frameRequested) return;
    this.frameRequested = true;
    requestAnimationFrame(() => {
      this.frameRequested = false;
      this.draw();
    });
  }

  /** Draw immediately (used by tests and resize handling). */
  draw() {
    const doc = this.doc;
    if (!doc) return;
    if (doc.data !== this.boundData || this.art.width !== doc.width || this.art.height !== doc.height) {
      this.bind(doc);
    }
    if (this.dirty) {
      const d = this.dirty;
      const x0 = Math.max(0, d.x0);
      const y0 = Math.max(0, d.y0);
      const x1 = Math.min(doc.width - 1, d.x1);
      const y1 = Math.min(doc.height - 1, d.y1);
      if (x1 >= x0 && y1 >= y0) this.artCtx.putImageData(this.image, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
      this.dirty = null;
    }

    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;
    const L = this.vp.layout();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = STAGE_BG;
    ctx.fillRect(0, 0, cw, ch);

    // Chunky pixel frame + drop shadow around the artboard.
    const f = Math.max(1, Math.round(2 * L.dpr));
    const s = Math.max(2, Math.round(5 * L.dpr));
    ctx.fillStyle = SHADOW;
    ctx.fillRect(L.x - f + s, L.y - f + s, L.w + 2 * f, L.h + 2 * f);
    ctx.fillStyle = FRAME;
    ctx.fillRect(L.x - f, L.y - f, L.w + 2 * f, L.h + 2 * f);

    this.ensureChecker(L.cell);
    ctx.drawImage(this.checker, L.x, L.y, L.w, L.h);
    ctx.drawImage(this.art, L.x, L.y, L.w, L.h);

    if (this.showGrid && L.cell >= GRID_MIN_CELL) this.drawGrid(L, cw, ch);
    if (this.mirrorX || this.mirrorY) this.drawAxes(L);
    if (this.hover) this.drawHover(L);
    this.onFrame?.();
  }

  ensureChecker(cell) {
    // One check per art pixel when zoomed in; coarser when zoomed out to avoid moiré.
    const k = cell >= 8 ? 1 : Math.ceil(8 / cell);
    const { width: w, height: h } = this.doc;
    if (k === this.checkerK && this.checker.width === w && this.checker.height === h) return;
    this.checkerK = k;
    this.checker.width = w;
    this.checker.height = h;
    const c = this.checker.getContext('2d');
    c.fillStyle = CHECK_A;
    c.fillRect(0, 0, w, h);
    c.fillStyle = CHECK_B;
    for (let y = 0; y < h; y += k) {
      for (let x = 0; x < w; x += k) {
        if (((x / k) + (y / k)) % 2 === 1) c.fillRect(x, y, k, k);
      }
    }
  }

  drawGrid(L, cw, ch) {
    const ctx = this.ctx;
    const { width: w, height: h } = this.doc;
    const x0 = Math.max(0, Math.floor(-L.x / L.cell));
    const x1 = Math.min(w, Math.ceil((cw - L.x) / L.cell));
    const y0 = Math.max(0, Math.floor(-L.y / L.cell));
    const y1 = Math.min(h, Math.ceil((ch - L.y) / L.cell));
    const top = Math.max(0, L.y);
    const bottom = Math.min(ch, L.y + L.h);
    const left = Math.max(0, L.x);
    const right = Math.min(cw, L.x + L.w);
    const major = this.majorEvery;
    const lw = L.cell >= 24 && L.dpr >= 2 ? 2 : 1;

    for (const pass of [0, 1]) {
      ctx.fillStyle = pass ? GRID_MAJOR : GRID_MINOR;
      for (let x = Math.max(1, x0); x <= Math.min(w - 1, x1); x++) {
        const isMajor = x % major === 0;
        if (isMajor !== !!pass) continue;
        ctx.fillRect(L.x + x * L.cell - (lw >> 1), top, lw, bottom - top);
      }
      for (let y = Math.max(1, y0); y <= Math.min(h - 1, y1); y++) {
        const isMajor = y % major === 0;
        if (isMajor !== !!pass) continue;
        ctx.fillRect(left, L.y + y * L.cell - (lw >> 1), right - left, lw);
      }
    }
  }

  drawAxes(L) {
    const ctx = this.ctx;
    const lw = Math.max(2, Math.round(2 * L.dpr));
    ctx.fillStyle = AXIS;
    ctx.globalAlpha = 0.85;
    if (this.mirrorX) ctx.fillRect(L.x + Math.round(L.w / 2) - (lw >> 1), L.y, lw, L.h);
    if (this.mirrorY) ctx.fillRect(L.x, L.y + Math.round(L.h / 2) - (lw >> 1), L.w, lw);
    ctx.globalAlpha = 1;
  }

  drawHover(L) {
    const ctx = this.ctx;
    const { x, y, size, color } = this.hover;
    const { width: w, height: h } = this.doc;
    const lo = 0 - Math.floor((size - 1) / 2);
    const rects = [[x + lo, y + lo]];
    if (this.mirrorX) rects.push([w - (x + lo) - size, y + lo]);
    if (this.mirrorY) rects.push([x + lo, h - (y + lo) - size]);
    if (this.mirrorX && this.mirrorY) rects.push([w - (x + lo) - size, h - (y + lo) - size]);
    const t = Math.max(1, Math.round(L.dpr));
    rects.forEach(([rx, ry], i) => {
      const px = L.x + rx * L.cell;
      const py = L.y + ry * L.cell;
      const pw = size * L.cell;
      ctx.globalAlpha = i === 0 ? 1 : 0.5;
      if (color) {
        ctx.globalAlpha *= 0.55;
        ctx.fillStyle = color;
        ctx.fillRect(px, py, pw, pw);
        ctx.globalAlpha = i === 0 ? 1 : 0.5;
      }
      ctx.fillStyle = '#141320';
      outline(ctx, px - t, py - t, pw + 2 * t, t);
      ctx.fillStyle = '#f2ead7';
      outline(ctx, px, py, pw, t);
    });
    ctx.globalAlpha = 1;
  }
}

function outline(ctx, x, y, size, t) {
  ctx.fillRect(x, y, size, t);
  ctx.fillRect(x, y + size - t, size, t);
  ctx.fillRect(x, y, t, size);
  ctx.fillRect(x + size - t, y, t, size);
}
