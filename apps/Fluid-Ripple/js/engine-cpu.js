/*
 * Fluid Ripple — CPU fallback engine.
 *
 * Same physics and shading model as the WebGL2 engine, computed in typed arrays
 * at a coarser grid and drawn through a 2D canvas (the browser's bilinear
 * upscale smooths the cells). Used when WebGL2 or float render targets are not
 * available, or when forced with ?engine=cpu.
 */
(function (FR) {
  'use strict';

  const { planWithSplats, DecayAccumulator, splatToGrid, erf } = FR.engineCommon;
  const MAX_CELLS = 46000;
  const L = [-0.4364, 0.6110, 0.6604];
  const HV = [-0.2296, 0.3214, 0.9187];

  class CpuEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.kind = 'cpu';
      this.lost = false;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Canvas 2D is not available');
      this.ctx = ctx;
      this.off = document.createElement('canvas');
      this.offCtx = this.off.getContext('2d');
      this.decay = new DecayAccumulator(0);
      this.lut = new Uint8Array(256 * 4);
      this.gw = 0;
      this.gh = 0;
      this.cell = 4;
      this._seg = new Float32Array(4);
      this._spongeBand = -1;
    }

    get info() {
      return { backend: 'CPU', format: 'Float32', grid: `${this.gw}×${this.gh}`, cells: this.gw * this.gh, cell: +this.cell.toFixed(2) };
    }

    resize(cssW, cssH, renderScale, cell) {
      cell = Math.max(cell, 3, Math.sqrt((cssW * cssH) / MAX_CELLS));
      this.renderScale = Math.min(renderScale, 1.5);
      const cw = Math.max(1, Math.round(cssW * this.renderScale));
      const ch = Math.max(1, Math.round(cssH * this.renderScale));
      if (this.canvas.width !== cw) this.canvas.width = cw;
      if (this.canvas.height !== ch) this.canvas.height = ch;
      this.cssW = cssW;
      this.cssH = cssH;

      const gw = Math.max(8, Math.ceil(cssW / cell));
      const gh = Math.max(8, Math.ceil(cssH / cell));
      if (this.h && gw === this.gw && gh === this.gh && cell === this.cell) return;

      const SW = gw + 2, SH = gh + 2;
      const h = new Float32Array(SW * SH);
      const v = new Float32Array(SW * SH);
      const pend = new Float32Array(SW * SH);
      if (this.h) {
        // Resample, keeping the top-left corner anchored (matches the GPU engine).
        const s = cell / this.cell, oSW = this.SW, oh = this.gh, ow = this.gw;
        for (let j = 0; j < gh; j++) {
          const qy = Math.floor(oh - (gh - (j + 0.5)) * s);
          if (qy < 0 || qy >= oh) continue;
          for (let i = 0; i < gw; i++) {
            const qx = Math.floor((i + 0.5) * s);
            if (qx >= ow) continue;
            const src = (qy + 1) * oSW + qx + 1, dst = (j + 1) * SW + i + 1;
            h[dst] = this.h[src];
            v[dst] = this.v[src];
            pend[dst] = this.pend[src];
          }
        }
      }
      this.h = h;
      this.v = v;
      this.pend = pend;
      this.vn = new Float32Array(SW * SH);
      this.SW = SW;
      this.gw = gw;
      this.gh = gh;
      this.cell = cell;
      this.off.width = gw;
      this.off.height = gh;
      this.image = this.offCtx.createImageData(gw, gh);
      this._spongeBand = -1;
    }

    setPalette(lut) { this.lut = lut; }

    clear() {
      if (!this.h) return;
      this.h.fill(0);
      this.v.fill(0);
      this.pend.fill(0);
      this.decay.reset();
    }

    _ghost(a) {
      const SW = this.SW, gw = this.gw, gh = this.gh;
      for (let y = 1; y <= gh; y++) {
        const r = y * SW;
        a[r] = a[r + 1];
        a[r + gw + 1] = a[r + gw];
      }
      const top = (gh + 1) * SW, last = gh * SW;
      for (let x = 0; x < SW; x++) {
        a[x] = a[SW + x];
        a[top + x] = a[last + x];
      }
    }

    _splat(s) {
      const cell = this.cell, gw = this.gw, gh = this.gh, SW = this.SW, h = this.pend;
      const g = this._seg;
      splatToGrid(s, cell, gh, g, 0);
      const sig = Math.max(0.6, s.sigma / cell);
      const reach = 4 * sig;
      const inv2s2 = 1 / (2 * sig * sig);
      const x0 = Math.max(0, Math.floor(Math.min(g[0], g[2]) - reach));
      const x1 = Math.min(gw - 1, Math.ceil(Math.max(g[0], g[2]) + reach));
      const y0 = Math.max(0, Math.floor(Math.min(g[1], g[3]) - reach));
      const y1 = Math.min(gh - 1, Math.ceil(Math.max(g[1], g[3]) + reach));
      const ax = g[0], ay = g[1];
      const dx = g[2] - ax, dy = g[3] - ay;
      const len = Math.hypot(dx, dy);
      const segment = s.type === 1;
      if (segment && len < 1e-4) return;
      const ux = segment ? dx / len : 0, uy = segment ? dy / len : 0;
      const k = Math.SQRT1_2 / sig;
      for (let j = y0; j <= y1; j++) {
        const py = j + 0.5;
        const row = (j + 1) * SW + 1;
        for (let i = x0; i <= x1; i++) {
          const px = i + 0.5;
          const qx = px - ax, qy = py - ay;
          if (!segment) {
            const r2 = qx * qx + qy * qy;
            if (r2 > reach * reach) continue;
            h[row + i] += s.amp * Math.exp(-r2 * inv2s2);
          } else {
            const t = qx * ux + qy * uy;
            if (t < -reach || t > len + reach) continue;
            const d2 = Math.max(qx * qx + qy * qy - t * t, 0);
            if (d2 > reach * reach) continue;
            const along = 0.5 * (erf((len - t) * k) + erf(t * k));
            h[row + i] += s.amp * Math.exp(-d2 * inv2s2) * along;
          }
        }
      }
    }

    _sponge(bandCells) {
      if (this._spongeBand === bandCells && this.spongeT) return this.spongeT;
      const gw = this.gw, gh = this.gh;
      const out = new Float32Array(gw * gh);
      for (let j = 0; j < gh; j++) {
        for (let i = 0; i < gw; i++) {
          const d = Math.min(i + 0.5, gw - i - 0.5, j + 0.5, gh - j - 0.5);
          const t = Math.max(0, Math.min(1, 1 - d / bandCells));
          out[j * gw + i] = t * t;
        }
      }
      this._spongeBand = bandCells;
      this.spongeT = out;
      return out;
    }

    step(dt, splats, P) {
      if (!this.h) return null;
      const plan = planWithSplats(dt, P, this.cell, splats);
      const decay = this.decay.take(P.decay + P.calm, P.leak + P.calm, plan.simDt);
      const SW = this.SW, gw = this.gw, gh = this.gh;
      const tau = plan.tau, c2 = plan.c2, nu = plan.nu;
      const useVisc = nu * tau > 1e-5;
      this._group = 0;
      const sixth = 1 / 6;
      let h = this.h, v = this.v, vn = this.vn;

      for (let s = 0; s < plan.steps; s++) {
        // Deposit each group's share of the touches before its substeps.
        if (s === Math.floor((this._group * plan.steps) / plan.groups) && this._group < plan.groups) {
          const part = plan.parts[this._group++];
          for (let k = 0; k < part.length; k++) this._splat(part[k]);
        }
        this._ghost(h);
        if (useVisc) this._ghost(v);
        for (let y = 1; y <= gh; y++) {
          let i = y * SW + 1;
          const end = i + gw;
          for (; i < end; i++) {
            const lh = (4 * (h[i - 1] + h[i + 1] + h[i - SW] + h[i + SW]) +
              (h[i - SW - 1] + h[i - SW + 1] + h[i + SW - 1] + h[i + SW + 1]) - 20 * h[i]) * sixth;
            let acc = c2 * lh;
            if (useVisc) {
              const lv = (4 * (v[i - 1] + v[i + 1] + v[i - SW] + v[i + SW]) +
                (v[i - SW - 1] + v[i - SW + 1] + v[i + SW - 1] + v[i + SW + 1]) - 20 * v[i]) * sixth;
              acc += nu * lv;
            }
            vn[i] = v[i] + tau * acc;
          }
        }
        const t = v; v = vn; vn = t;
        const pend = this.pend, rf = plan.release;
        for (let y = 1; y <= gh; y++) {
          let i = y * SW + 1;
          const end = i + gw;
          for (; i < end; i++) {
            const rel = pend[i] * rf;
            pend[i] -= rel;
            h[i] += tau * v[i] + rel;
          }
        }
      }

      // Per-frame decay (+ optional absorbing sponge at the edges).
      const absorb = P.absorb ? P.absorbRate * plan.simDt : 0;
      if (decay.v !== 1 || decay.h !== 1 || absorb > 0) {
        const sponge = absorb > 0 ? this._sponge(Math.max(2, P.band / this.cell)) : null;
        for (let y = 1; y <= gh; y++) {
          const row = y * SW + 1, srow = (y - 1) * gw;
          for (let x = 0; x < gw; x++) {
            let fv = decay.v, fh = decay.h;
            if (sponge) {
              const st = sponge[srow + x];
              if (st > 0) { const a = Math.exp(-absorb * st); fv *= a; fh *= a; }
            }
            v[row + x] *= fv;
            h[row + x] *= fh;
          }
        }
      }
      this.h = h;
      this.v = v;
      this.vn = vn;
      return plan;
    }

    render(look) {
      if (!this.h) return;
      const h = this.h, SW = this.SW, gw = this.gw, gh = this.gh, cell = this.cell;
      this._ghost(h);
      const data = this.image.data;
      const lut = this.lut;
      const inv = 1 / cell, inv2 = inv * inv;
      const light = look.light;
      const sc = look.specColor, ac = look.accent, sky = look.sky;
      const specFlat = Math.pow(HV[2], look.shine);
      const signed = look.mode < 0.5;
      const ny0 = 1 / Math.max(1, gh - 1), nx0 = 1 / Math.max(1, gw - 1);

      for (let j = 0; j < gh; j++) {
        const y = j + 1;
        const imgRow = (gh - 1 - j) * gw;
        const qy = (j * ny0 - 0.5) * 2;
        for (let x = 1; x <= gw; x++) {
          const i = y * SW + x;
          const c = h[i];
          const n = h[i + SW], s = h[i - SW], e = h[i + 1], w = h[i - 1];
          const ne = h[i + SW + 1], nw = h[i + SW - 1], se = h[i - SW + 1], sw = h[i - SW - 1];
          const gx = ((ne + 2 * e + se) - (nw + 2 * w + sw)) * 0.125 * inv;
          const gy = ((ne + 2 * n + nw) - (se + 2 * s + sw)) * 0.125 * inv;
          const lap = (4 * (n + s + e + w) + (ne + nw + se + sw) - 20 * c) * (inv2 / 6);

          let t;
          if (signed) t = 0.5 + 0.5 * Math.tanh(c * look.gain);
          else {
            const en = Math.hypot(gx, gy) * look.slopeGain + Math.abs(c) * look.gain;
            t = 1 - Math.exp(-en * en * 0.6 - en * 0.4);
          }
          const li = Math.min(255, Math.max(0, (t * 255 + 0.5) | 0)) * 4;
          let r = lut[li] / 255, g = lut[li + 1] / 255, b = lut[li + 2] / 255;

          const tx = -gx * look.normal, ty = -gy * look.normal;
          const nz = 1 / Math.sqrt(1 + tx * tx + ty * ty);
          const nx = tx * nz, ny = ty * nz;
          const diff = nx * L[0] + ny * L[1] + nz * L[2] - L[2];
          const ndh = Math.max(nx * HV[0] + ny * HV[1] + nz * HV[2], 0);
          const sp = Math.max(Math.pow(ndh, look.shine) - specFlat, 0) * look.spec * light;
          const rim = Math.min(1, (1 - nz) * 4) * look.fresnel * light;
          const ca = Math.max(-lap, 0) * look.caustic * light;
          const shade = Math.min(2, Math.max(0.38, 1 + diff * look.diffuse * light));

          r = r * shade + ac[0] * ca; g = g * shade + ac[1] * ca; b = b * shade + ac[2] * ca;
          r += (sky[0] - r) * rim; g += (sky[1] - g) * rim; b += (sky[2] - b) * rim;
          r += sc[0] * sp; g += sc[1] * sp; b += sc[2] * sp;

          const qx = ((x - 1) * nx0 - 0.5) * 2;
          const vig = 1 - look.vignette * (qx * qx + qy * qy) * 0.5;
          const o = (imgRow + x - 1) * 4;
          data[o] = r * vig * 255;
          data[o + 1] = g * vig * 255;
          data[o + 2] = b * vig * 255;
          data[o + 3] = 255;
        }
      }
      this.offCtx.putImageData(this.image, 0, 0);
      const ctx = this.ctx;
      const k = cell * this.renderScale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.off, 0, 0, gw, gh, 0, 0, gw * k, gh * k);
    }

    readStats() {
      if (!this.h) return null;
      let maxH = 0, maxV = 0, sum = 0, bad = 0;
      const SW = this.SW;
      for (let y = 1; y <= this.gh; y++) {
        for (let x = 1; x <= this.gw; x++) {
          const i = y * SW + x, h = this.h[i], v = this.v[i];
          if (!isFinite(h) || !isFinite(v)) { bad++; continue; }
          maxH = Math.max(maxH, Math.abs(h));
          maxV = Math.max(maxV, Math.abs(v));
          sum += h;
        }
      }
      return { maxH, maxV, meanH: sum / (this.gw * this.gh), nonFinite: bad };
    }

    destroy() {}
  }

  FR.CpuEngine = CpuEngine;
})(window.FR = window.FR || {});
