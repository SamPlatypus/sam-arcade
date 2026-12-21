// Pointer input: one unified path for touch, pen and mouse.
//
//  * One finger / pen / left mouse draws. Every coalesced pointer sample is
//    used, so fast strokes stay smooth even when the browser batches events.
//  * Two fingers pinch-zoom and pan. If the second finger lands moments after
//    the first, the accidental dab from the first finger is rolled back.
//  * A quick two-finger tap undoes, a three-finger tap redoes.
//  * While a pen is down, touches are ignored (palm rejection).
//  * Mouse: wheel zooms at the cursor, middle-drag or Space+drag pans,
//    right-drag erases.

const CANCEL_WINDOW_MS = 220; // second finger within this → treat first touch as part of a gesture
const TAP_MAX_MS = 320;
const TAP_SLOP_PX = 12;
const WHEEL_SETTLE_MS = 180;

export class PointerInput {
  constructor(el, viewport, app) {
    this.el = el;
    this.vp = viewport;
    this.app = app;
    this.pointers = new Map();
    this.mode = 'idle'; // idle | draw | gesture | pan
    this.action = null;
    this.drawId = null;
    this.gesture = null;
    this.spaceDown = false;
    this.penDown = false;
    this.rect = el.getBoundingClientRect();
    this.lastCell = null;
    this.wheelTimer = 0;

    el.addEventListener('pointerdown', (e) => this.onDown(e));
    el.addEventListener('pointermove', (e) => this.onMove(e));
    el.addEventListener('pointerup', (e) => this.onUp(e, false));
    el.addEventListener('pointercancel', (e) => this.onUp(e, true));
    el.addEventListener('pointerleave', (e) => {
      if (!this.pointers.has(e.pointerId)) this.app.setHover(null);
    });
    el.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    // iOS Safari: block the native pinch-zoom of the page itself.
    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
      el.addEventListener(type, (e) => e.preventDefault());
    }
  }

  updateRect() {
    this.rect = this.el.getBoundingClientRect();
  }

  local(e) {
    return { x: e.clientX - this.rect.left, y: e.clientY - this.rect.top };
  }

  cellAt(e) {
    const p = this.local(e);
    return this.vp.toCell(p.x, p.y);
  }

  get isBusy() {
    return this.mode !== 'idle';
  }

  touchPoints() {
    const pts = [];
    for (const p of this.pointers.values()) if (p.type === 'touch') pts.push(p);
    return pts;
  }

  onDown(e) {
    if (e.pointerType === 'touch' && this.penDown) return; // palm rejection
    if (e.pointerType === 'mouse' && e.button > 2) return;
    e.preventDefault();
    this.updateRect();
    const p = this.local(e);
    this.pointers.set(e.pointerId, { ...p, sx: p.x, sy: p.y, type: e.pointerType, id: e.pointerId });
    try { this.el.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }

    if (e.pointerType === 'mouse') {
      if (this.mode !== 'idle') return;
      if (e.button === 1 || this.spaceDown) return this.startPan(e.pointerId);
      return this.startDraw(e, { erase: e.button === 2 });
    }

    if (e.pointerType === 'pen') {
      if (this.mode === 'draw' || this.mode === 'gesture') this.abortCurrent();
      this.penDown = true;
      return this.startDraw(e, { erase: (e.buttons & 32) !== 0 });
    }

    // Touch.
    const touches = this.touchPoints().length;
    if (this.mode === 'idle' && touches === 1) return this.startDraw(e, {});
    if (this.mode === 'pan') return;
    if (this.mode === 'draw') {
      const a = this.action;
      this.action = null;
      this.drawId = null;
      if (a) {
        if (a.age < CANCEL_WINDOW_MS) this.app.cancelAction(a);
        else this.app.endAction(a);
      }
    }
    if (this.mode !== 'gesture') this.startGesture(e.timeStamp);
    else this.rebaseline();
    this.gesture.maxCount = Math.max(this.gesture.maxCount, this.touchPoints().length);
  }

  startDraw(e, opts) {
    this.mode = 'draw';
    this.drawId = e.pointerId;
    const cell = this.cellAt(e);
    this.lastCell = cell;
    const alt = e.pointerType === 'mouse' && e.altKey; // Alt+click samples a color
    this.action = this.app.beginAction(cell, { ...opts, alt, pointerType: e.pointerType });
    if (e.pointerType !== 'touch') this.app.setHover(cell);
    this.app.showPosition(cell);
  }

  startPan(id) {
    this.mode = 'pan';
    this.panId = id;
    this.el.classList.add('is-panning');
  }

  startGesture(t) {
    this.mode = 'gesture';
    this.app.setHover(null);
    this.gesture = { t0: t, maxCount: this.touchPoints().length, moved: false, base: null };
    this.rebaseline();
  }

  /** Capture the current finger positions as the reference for pinch/pan math. */
  rebaseline() {
    const pts = this.touchPoints();
    const g = this.gesture;
    if (pts.length >= 2) {
      const [a, b] = pts;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      g.base = {
        kind: 'pinch', ids: [a.id, b.id], mid, dist, scale: this.vp.scale,
        ax: (mid.x - this.vp.ox) / this.vp.scale,
        ay: (mid.y - this.vp.oy) / this.vp.scale,
      };
    } else if (pts.length === 1) {
      g.base = { kind: 'pan', id: pts[0].id, x: pts[0].x, y: pts[0].y };
    } else {
      g.base = null;
    }
  }

  onMove(e) {
    const ptr = this.pointers.get(e.pointerId);
    if (!ptr) {
      // Hover (mouse / hovering pen) — preview the brush.
      if (e.pointerType !== 'touch' && this.mode === 'idle') {
        this.updateRect();
        const cell = this.cellAt(e);
        this.app.setHover(cell);
        this.app.showPosition(cell);
      }
      return;
    }
    const p = this.local(e);
    const prevX = ptr.x;
    const prevY = ptr.y;
    ptr.x = p.x;
    ptr.y = p.y;

    if (this.mode === 'draw' && e.pointerId === this.drawId && this.action) {
      const samples = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
      const list = samples.length ? samples : [e];
      for (const s of list) {
        const cell = this.cellAt(s);
        if (cell.x === this.lastCell.x && cell.y === this.lastCell.y) continue;
        this.lastCell = cell;
        this.action.move(cell);
      }
      if (e.pointerType !== 'touch') this.app.setHover(this.lastCell);
      this.app.showPosition(this.lastCell);
      return;
    }

    if (this.mode === 'pan' && e.pointerId === this.panId) {
      const dx = p.x - prevX;
      const dy = p.y - prevY;
      if (dx || dy) {
        this.vp.panBy(dx, dy);
        this.app.viewChanged();
      }
      return;
    }

    if (this.mode === 'gesture') {
      const g = this.gesture;
      if (Math.hypot(ptr.x - ptr.sx, ptr.y - ptr.sy) > TAP_SLOP_PX) g.moved = true;
      const base = g.base;
      if (!base) return;
      if (base.kind === 'pinch') {
        const a = this.pointers.get(base.ids[0]);
        const b = this.pointers.get(base.ids[1]);
        if (!a || !b) return;
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        const vp = this.vp;
        vp.scale = vp.clampScale(base.scale * (dist / base.dist));
        vp.ox = mid.x - base.ax * vp.scale;
        vp.oy = mid.y - base.ay * vp.scale;
        vp.fitted = false;
        vp.clamp();
        this.app.viewChanged();
      } else if (base.kind === 'pan' && e.pointerId === base.id) {
        this.vp.panBy(ptr.x - base.x, ptr.y - base.y);
        base.x = ptr.x;
        base.y = ptr.y;
        this.app.viewChanged();
      }
    }
  }

  onUp(e, cancelled) {
    const ptr = this.pointers.get(e.pointerId);
    if (!ptr) return;
    this.pointers.delete(e.pointerId);
    try { this.el.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    if (e.pointerType === 'pen') this.penDown = false;

    if (this.mode === 'draw' && e.pointerId === this.drawId) {
      const a = this.action;
      this.action = null;
      this.drawId = null;
      this.mode = 'idle';
      if (a) this.app.endAction(a, { cancelled });
      if (e.pointerType === 'touch') {
        this.app.setHover(null);
        this.app.showPosition(null);
      }
      return;
    }

    if (this.mode === 'pan' && e.pointerId === this.panId) {
      this.mode = 'idle';
      this.el.classList.remove('is-panning');
      this.vp.settle();
      this.app.viewChanged();
      return;
    }

    if (this.mode === 'gesture') {
      if (this.touchPoints().length > 0) {
        this.rebaseline();
        return;
      }
      const g = this.gesture;
      const quick = e.timeStamp - g.t0 < TAP_MAX_MS;
      this.mode = 'idle';
      this.gesture = null;
      this.vp.settle();
      this.app.viewChanged();
      if (!cancelled && quick && !g.moved) {
        if (g.maxCount === 2) this.app.undo({ viaGesture: true });
        else if (g.maxCount >= 3) this.app.redo({ viaGesture: true });
      }
    }
  }

  abortCurrent() {
    if (this.mode === 'draw' && this.action) this.app.endAction(this.action);
    this.action = null;
    this.drawId = null;
    this.gesture = null;
    this.mode = 'idle';
    for (const [id, p] of this.pointers) if (p.type === 'touch') this.pointers.delete(id);
  }

  onWheel(e) {
    e.preventDefault();
    this.updateRect();
    const p = this.local(e);
    let dy = e.deltaY;
    let dx = e.deltaX;
    if (e.deltaMode === 1) { dy *= 16; dx *= 16; } else if (e.deltaMode === 2) { dy *= 400; dx *= 400; }
    if (e.shiftKey && !e.ctrlKey) {
      this.vp.panBy(-(dx || dy), 0);
    } else {
      const k = e.ctrlKey ? 0.012 : 0.0022; // ctrlKey = trackpad pinch
      this.vp.zoomAt(Math.exp(-dy * k), p.x, p.y);
    }
    this.app.viewChanged();
    clearTimeout(this.wheelTimer);
    this.wheelTimer = setTimeout(() => {
      this.vp.settle();
      this.app.viewChanged();
    }, WHEEL_SETTLE_MS);
  }
}
