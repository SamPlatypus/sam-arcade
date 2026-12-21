/*
 * Fluid Ripple — numerics shared by the GPU and CPU engines.
 *
 * The surface obeys a damped, viscous wave equation on a height field h:
 *
 *     ∂²h/∂t² = c²∇²h + ν∇²(∂h/∂t) − k ∂h/∂t − λh
 *
 *   c  wave speed       – how fast rings expand
 *   ν  viscosity        – damps short wavelengths (∝ ν·k²), so thick fluids
 *                         turn sharp ripples into soft, slow swells
 *   k  damping          – uniform decay of all motion
 *   λ  leak             – a tiny pull back to the rest level so pushes do not
 *                         leave a permanent dent in a closed basin
 *
 * It is integrated with symplectic (semi-implicit) Euler on a grid using a
 * 9-point isotropic Laplacian, which keeps rings round instead of diamond-ish.
 * Each frame is split into as many substeps as the stability limits need:
 *
 *     c·τ/Δx ≤ CFL           (wave term)
 *     ν·τ/Δx² ≤ VISC_LIMIT   (explicit viscous term)
 *
 * so the simulation runs at the same physical speed at 30, 60 or 120 Hz.
 */
(function (FR) {
  'use strict';

  const CFL = 0.62;
  const VISC_LIMIT = 0.15;
  const MAX_STEPS = 28;

  /**
   * Plan the substeps for one frame.
   * @param {number} dt   frame time in seconds
   * @param {object} P    physical parameters (speed px/s, nu px²/s)
   * @param {number} cell CSS px per grid cell
   */
  function planFrame(dt, P, cell, groups) {
    const c = P.speed / cell;                 // cells / s
    const nu = P.nu / (cell * cell);          // cells² / s
    let steps = Math.ceil(Math.max(1, (c * dt) / CFL, (nu * dt) / VISC_LIMIT));
    steps = Math.min(steps, MAX_STEPS);
    // If the step cap is hit the simulation slows down slightly rather than blowing up.
    const tau = Math.min(dt / steps, CFL / Math.max(c, 1e-6), VISC_LIMIT / Math.max(nu, 1e-6));
    // Pending touch deposits drain with a time constant of about one deposit
    // window (a frame, or a fraction of one when drags are split up).
    const releaseTime = Math.max(0.006, (dt * 0.85) / (groups || 1));
    const release = 1 - Math.exp(-tau / releaseTime);
    return { steps, tau, c2: c * c, nu, simDt: tau * steps, release };
  }

  /**
   * Damping is applied once per frame (operator splitting) rather than per
   * substep. With half-float storage a per-substep factor like 0.9997 would be
   * rounded away entirely, so decay is accumulated until it is large enough to
   * survive the storage precision (quantum), then applied in one go.
   */
  class DecayAccumulator {
    constructor(quantum) { this.quantum = quantum; this.v = 0; this.h = 0; }
    /** Returns multiplicative factors {v, h} to apply this frame (1 = none). */
    take(velocityRate, heightRate, simDt) {
      this.v += velocityRate * simDt;
      this.h += heightRate * simDt;
      const out = { v: 1, h: 1 };
      if (this.v >= this.quantum) { out.v = Math.exp(-this.v); this.v = 0; }
      if (this.h >= this.quantum) { out.h = Math.exp(-this.h); this.h = 0; }
      return out;
    }
    reset() { this.v = 0; this.h = 0; }
  }

  /**
   * Drag segments are cut into `groups` consecutive pieces, each deposited just
   * before its share of the frame's substeps. A fast swipe then lays its wake
   * down continuously inside the frame instead of in one chunk per frame. The
   * line-integral splat is additive, so the pieces sum exactly to the whole.
   */
  const SUBFRAME_GROUPS = 4;
  function splitSplats(splats, groups) {
    const parts = [];
    for (let g = 0; g < groups; g++) parts.push([]);
    if (!splats) return parts;
    for (let i = 0; i < splats.length; i++) {
      const s = splats[i];
      if (s.type !== 1 || groups === 1) { parts[0].push(s); continue; }
      const dx = s.x1 - s.x0, dy = s.y1 - s.y0;
      for (let g = 0; g < groups; g++) {
        const a = g / groups, b = (g + 1) / groups;
        parts[g].push({ type: 1, x0: s.x0 + dx * a, y0: s.y0 + dy * a, x1: s.x0 + dx * b, y1: s.y0 + dy * b, amp: s.amp, sigma: s.sigma });
      }
    }
    return parts;
  }

  /** Plans a frame and its deposit groups in one go (shared by both engines). */
  function planWithSplats(dt, P, cell, splats) {
    let hasSegment = false;
    if (splats) for (let i = 0; i < splats.length; i++) if (splats[i].type === 1) { hasSegment = true; break; }
    const first = planFrame(dt, P, cell, 1);
    const groups = hasSegment ? Math.min(first.steps, SUBFRAME_GROUPS) : 1;
    const plan = groups === 1 ? first : planFrame(dt, P, cell, groups);
    plan.groups = groups;
    plan.parts = splitSplats(splats, groups);
    return plan;
  }

  /** Maps CSS-pixel splats (y down) into grid space (y up, top-aligned). */
  function splatToGrid(s, cell, gridH, out, o) {
    out[o] = s.x0 / cell;
    out[o + 1] = gridH - s.y0 / cell;
    out[o + 2] = s.x1 / cell;
    out[o + 3] = gridH - s.y1 / cell;
  }

  // Abramowitz & Stegun 7.1.26 (|error| < 1.5e-7) — mirrors the GLSL version.
  function erf(x) {
    const sgn = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sgn * y;
  }

  FR.engineCommon = { CFL, VISC_LIMIT, MAX_STEPS, SUBFRAME_GROUPS, planFrame, planWithSplats, splitSplats, DecayAccumulator, splatToGrid, erf };
})(window.FR = window.FR || {});
