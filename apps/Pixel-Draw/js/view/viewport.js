// Zoom & pan state.
//
// `scale` is CSS px per art pixel and (ox, oy) is where the art's top-left
// corner sits in the stage, in CSS px. For rendering, the cell size is
// snapped to a whole number of *device* pixels so every art pixel and grid
// line is perfectly crisp at any zoom — no uneven blurry columns.

export const MAX_CELL_CSS = 96;

export class Viewport {
  constructor() {
    this.scale = 16;
    this.ox = 0;
    this.oy = 0;
    this.viewW = 1;
    this.viewH = 1;
    this.dpr = 1;
    this.docW = 16;
    this.docH = 16;
    this.fitted = true; // true until the user zooms/pans manually
  }

  setView(w, h, dpr) {
    const prevW = this.viewW;
    const prevH = this.viewH;
    this.viewW = Math.max(1, w);
    this.viewH = Math.max(1, h);
    this.dpr = dpr;
    if (this.fitted) {
      this.fit();
    } else {
      // Keep the same art point at the centre of the stage.
      this.ox += (this.viewW - prevW) / 2;
      this.oy += (this.viewH - prevH) / 2;
      this.clamp();
    }
  }

  setDoc(w, h, { refit = true } = {}) {
    this.docW = w;
    this.docH = h;
    if (refit) this.fit();
    else this.clamp();
  }

  get fitScale() {
    const pad = Math.min(24, Math.min(this.viewW, this.viewH) * 0.06);
    const s = Math.min((this.viewW - pad * 2) / this.docW, (this.viewH - pad * 2) / this.docH);
    // Snap down to whole device pixels per cell so the fitted view is crisp.
    const cell = Math.max(1, Math.floor(s * this.dpr));
    return cell / this.dpr;
  }

  get minScale() {
    // Half the fitted size, but never below one device pixel per cell.
    return Math.max(1 / this.dpr, this.fitScale * 0.5);
  }

  get maxScale() {
    return Math.max(MAX_CELL_CSS, this.fitScale * 2);
  }

  fit() {
    this.scale = this.fitScale;
    this.ox = (this.viewW - this.docW * this.scale) / 2;
    this.oy = (this.viewH - this.docH * this.scale) / 2;
    this.fitted = true;
  }

  /** Device-pixel layout used for drawing AND hit-testing, so they always agree. */
  layout() {
    const dpr = this.dpr;
    const cell = Math.max(1, Math.round(this.scale * dpr));
    return {
      cell,
      x: Math.round(this.ox * dpr),
      y: Math.round(this.oy * dpr),
      w: cell * this.docW,
      h: cell * this.docH,
      dpr,
    };
  }

  /** CSS px (relative to the stage) -> fractional art coordinates. */
  toArt(sx, sy) {
    const L = this.layout();
    return { x: (sx * L.dpr - L.x) / L.cell, y: (sy * L.dpr - L.y) / L.cell };
  }

  toCell(sx, sy) {
    const p = this.toArt(sx, sy);
    return { x: Math.floor(p.x), y: Math.floor(p.y) };
  }

  clampScale(s) {
    return Math.min(this.maxScale, Math.max(this.minScale, s));
  }

  /** Zoom by `factor`, keeping the art point under (sx, sy) fixed. */
  zoomAt(factor, sx, sy) {
    const ax = (sx - this.ox) / this.scale;
    const ay = (sy - this.oy) / this.scale;
    this.scale = this.clampScale(this.scale * factor);
    this.ox = sx - ax * this.scale;
    this.oy = sy - ay * this.scale;
    this.fitted = false;
    this.clamp();
  }

  /** Step zoom to the next whole-pixel cell size (for buttons / keys). */
  zoomStep(dir, sx = this.viewW / 2, sy = this.viewH / 2) {
    const cell = Math.round(this.scale * this.dpr);
    const next = dir > 0 ? Math.max(cell + 1, Math.round(cell * 1.5)) : Math.min(cell - 1, Math.round(cell / 1.5));
    this.zoomAt(Math.max(1, next) / this.dpr / this.scale, sx, sy);
  }

  panBy(dx, dy) {
    this.ox += dx;
    this.oy += dy;
    this.fitted = false;
    this.clamp();
  }

  /** Keep at least part of the artwork on screen. */
  clamp() {
    const w = this.docW * this.scale;
    const h = this.docH * this.scale;
    const keepX = Math.min(w, 48);
    const keepY = Math.min(h, 48);
    this.ox = Math.min(this.viewW - keepX, Math.max(keepX - w, this.ox));
    this.oy = Math.min(this.viewH - keepY, Math.max(keepY - h, this.oy));
  }

  /** Snap continuous gesture state to what is actually displayed. */
  settle() {
    const L = this.layout();
    this.scale = L.cell / L.dpr;
    this.ox = L.x / L.dpr;
    this.oy = L.y / L.dpr;
  }

  get zoomPercent() {
    return Math.round((this.scale / this.fitScale) * 100);
  }
}
