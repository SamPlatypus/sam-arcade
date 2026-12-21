/*
 * Fluid Ripple — pointer input.
 *
 * Turns pointer events into stroke events for the simulation:
 *   tap    – finger/pen/mouse goes down: a single drop
 *   drag   – motion while down: a continuous segment (uses coalesced events,
 *            so 120–240 Hz touch sampling is not thrown away between frames)
 *   hover  – mouse motion without a button: a light wake (desktop only)
 *   pulse  – a finger held still emits a rhythmic drop
 *
 * Every pointer is tracked independently, so multi-touch just works.
 * Events are queued and drained once per animation frame.
 */
(function (FR) {
  'use strict';

  const STILL_RADIUS = 6;      // px of drift still counted as "holding still"
  const PULSE_DELAY = 320;     // ms of stillness before pulsing starts
  const PULSE_EVERY = 420;     // ms between pulses
  const MAX_SEGMENT = 400;     // px; longer jumps are treated as glitches and split

  class InputController {
    constructor(target, hooks) {
      this.target = target;
      this.hooks = hooks || {};
      this.queue = [];
      this.pointers = new Map();
      this.hover = null;
      this.options = { pulse: true, hover: true };
      this._bind();
    }

    get activeCount() { return this.pointers.size; }

    _bind() {
      const t = this.target;
      this._down = this._down.bind(this);
      this._move = this._move.bind(this);
      this._up = this._up.bind(this);
      this._leave = this._leave.bind(this);
      t.addEventListener('pointerdown', this._down, { passive: false });
      t.addEventListener('pointermove', this._move, { passive: true });
      t.addEventListener('pointerup', this._up, { passive: true });
      t.addEventListener('pointercancel', this._up, { passive: true });
      t.addEventListener('lostpointercapture', this._up, { passive: true });
      t.addEventListener('pointerleave', this._leave, { passive: true });
      t.addEventListener('contextmenu', e => e.preventDefault());
    }

    _local(e) {
      const r = this.target.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    /** Touch contact size → brush scale; pen pressure → force. */
    _shape(e) {
      let size = 1, force = 1;
      if (e.pointerType === 'touch' && e.width > 2 && e.height > 2) {
        size = Math.min(1.7, Math.max(0.8, Math.sqrt(e.width * e.height) / 26));
      }
      if (e.pointerType === 'pen' && e.pressure > 0) {
        force = 0.35 + e.pressure * 1.3;
        size = 0.8 + e.pressure * 0.5;
      }
      return { size, force };
    }

    _down(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { this.target.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const p = this._local(e);
      const shape = this._shape(e);
      const now = performance.now();
      this.pointers.set(e.pointerId, {
        x: p.x, y: p.y, ax: p.x, ay: p.y, t: e.timeStamp || now,
        stillSince: now, lastPulse: now,
        type: e.pointerType, size: shape.size, force: shape.force
      });
      this.hover = null;
      this.queue.push({ kind: 'tap', x0: p.x, y0: p.y, x1: p.x, y1: p.y, force: shape.force, size: shape.size });
      if (this.hooks.onStart) this.hooks.onStart(e);
      if (this.hooks.onActivity) this.hooks.onActivity();
    }

    _move(e) {
      const ptr = this.pointers.get(e.pointerId);
      if (!ptr) {
        if (e.pointerType === 'mouse' && e.buttons === 0 && this.options.hover) this._hover(e);
        return;
      }
      const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const list = samples && samples.length ? samples : [e];
      const r = this.target.getBoundingClientRect();
      for (let i = 0; i < list.length; i++) {
        const ev = list[i];
        const x = ev.clientX - r.left, y = ev.clientY - r.top;
        this._segment(ptr, x, y, 'drag', ptr.force, ptr.size, ev.timeStamp);
      }
      // Restart the "held still" timer once the finger has really moved.
      if (Math.hypot(ptr.x - ptr.ax, ptr.y - ptr.ay) > STILL_RADIUS) {
        ptr.ax = ptr.x;
        ptr.ay = ptr.y;
        ptr.stillSince = performance.now();
      }
      if (e.pointerType === 'pen' && e.pressure > 0) ptr.force = 0.35 + e.pressure * 1.3;
      if (this.hooks.onActivity) this.hooks.onActivity();
    }

    _segment(ptr, x, y, kind, force, size, stamp) {
      const dx = x - ptr.x, dy = y - ptr.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.25) return;
      const t = stamp || performance.now();
      if (dist > MAX_SEGMENT) {
        // A teleport (e.g. a dropped event burst) – start fresh from the new spot.
        ptr.x = x;
        ptr.y = y;
        ptr.t = t;
        return;
      }
      // Smoothed pointer speed (px/s): faster strokes push harder.
      const elapsed = Math.max(1, t - (ptr.t || t - 16));
      const inst = Math.min(4000, (dist / elapsed) * 1000);
      ptr.speed = ptr.speed === undefined ? inst : ptr.speed + (inst - ptr.speed) * 0.35;
      ptr.t = t;
      this.queue.push({ kind, x0: ptr.x, y0: ptr.y, x1: x, y1: y, force, size, speed: ptr.speed });
      ptr.x = x;
      ptr.y = y;
    }

    _hover(e) {
      const p = this._local(e);
      if (!this.hover) { this.hover = { x: p.x, y: p.y, t: e.timeStamp }; return; }
      const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const list = samples && samples.length ? samples : [e];
      const r = this.target.getBoundingClientRect();
      for (let i = 0; i < list.length; i++) {
        this._segment(this.hover, list[i].clientX - r.left, list[i].clientY - r.top, 'hover', 1, 1, list[i].timeStamp);
      }
      if (this.hooks.onActivity) this.hooks.onActivity();
    }

    _leave(e) {
      if (e.pointerType === 'mouse') this.hover = null;
    }

    _up(e) {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.delete(e.pointerId);
      if (this.hooks.onActivity) this.hooks.onActivity();
    }

    /** Emits pulses for held pointers. Call once per frame. */
    update(now) {
      if (!this.options.pulse) return;
      this.pointers.forEach(ptr => {
        if (now - ptr.stillSince < PULSE_DELAY) return;
        if (now - ptr.lastPulse < PULSE_EVERY) return;
        ptr.lastPulse = now;
        this.queue.push({ kind: 'pulse', x0: ptr.x, y0: ptr.y, x1: ptr.x, y1: ptr.y, force: ptr.force, size: ptr.size });
        if (this.hooks.onPulse) this.hooks.onPulse();
      });
    }

    drain() {
      if (!this.queue.length) return null;
      const q = this.queue;
      this.queue = [];
      return q;
    }

    cancelAll() {
      this.pointers.clear();
      this.hover = null;
      this.queue.length = 0;
    }
  }

  FR.InputController = InputController;
})(window.FR = window.FR || {});
