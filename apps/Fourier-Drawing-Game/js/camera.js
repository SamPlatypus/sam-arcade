// World ↔ screen mapping. World units: shapes fit inside radius 1 around the
// origin, y pointing down like the screen. The camera eases toward a target
// so "follow the pen" and "reset view" glide instead of jumping.

export const MIN_ZOOM = 0.35;
export const MAX_ZOOM = 80;

export class Camera {
  constructor() {
    this.view = { x: 0, y: 0, w: 1, h: 1 }; // visible region, CSS px
    this.base = 1;  // px per world unit at zoom 1
    this.cx = 0;    // world point at the view centre
    this.cy = 0;
    this.zoom = 1;
    this.target = { cx: 0, cy: 0, zoom: 1 };
  }

  setView(x, y, w, h) {
    this.view = { x, y, w: Math.max(1, w), h: Math.max(1, h) };
    this.base = 0.43 * Math.min(this.view.w, this.view.h);
  }

  get scale() {
    return this.base * this.zoom;
  }

  get originX() {
    return this.view.x + this.view.w / 2;
  }

  get originY() {
    return this.view.y + this.view.h / 2;
  }

  sx(wx) {
    return this.originX + (wx - this.cx) * this.scale;
  }

  sy(wy) {
    return this.originY + (wy - this.cy) * this.scale;
  }

  toWorld(px, py) {
    const s = this.scale;
    return [this.cx + (px - this.originX) / s, this.cy + (py - this.originY) / s];
  }

  /** Jump straight to a pose (used by gestures) and keep the target in sync. */
  set(cx, cy, zoom) {
    this.cx = cx;
    this.cy = cy;
    this.zoom = clampZoom(zoom);
    this.target = { cx: this.cx, cy: this.cy, zoom: this.zoom };
  }

  /** Zoom by `factor` keeping the world point under (px, py) fixed. */
  zoomAt(px, py, factor) {
    const [wx, wy] = this.toWorld(px, py);
    const z = clampZoom(this.zoom * factor);
    const s = this.base * z;
    this.set(wx - (px - this.originX) / s, wy - (py - this.originY) / s, z);
  }

  panBy(dx, dy) {
    const s = this.scale;
    this.set(this.cx - dx / s, this.cy - dy / s, this.zoom);
  }

  aim(cx, cy, zoom) {
    this.target = { cx, cy, zoom: clampZoom(zoom) };
  }

  reset(immediate = false) {
    if (immediate) this.set(0, 0, 1);
    else this.aim(0, 0, 1);
  }

  /** Ease toward the target. Returns true while still moving. */
  step(dt, rate = 7) {
    const k = 1 - Math.exp(-rate * dt);
    const t = this.target;
    const dz = Math.log(t.zoom) - Math.log(this.zoom);
    const moving = Math.abs(dz) > 1e-4
      || Math.abs(t.cx - this.cx) * this.scale > 0.05
      || Math.abs(t.cy - this.cy) * this.scale > 0.05;
    if (!moving) {
      this.cx = t.cx;
      this.cy = t.cy;
      this.zoom = t.zoom;
      return false;
    }
    this.zoom = Math.exp(Math.log(this.zoom) + dz * k);
    this.cx += (t.cx - this.cx) * k;
    this.cy += (t.cy - this.cy) * k;
    return true;
  }

  isHome() {
    return Math.abs(this.zoom - 1) < 1e-3 && Math.abs(this.cx) < 1e-3 && Math.abs(this.cy) < 1e-3;
  }
}

export function clampZoom(z) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
}
