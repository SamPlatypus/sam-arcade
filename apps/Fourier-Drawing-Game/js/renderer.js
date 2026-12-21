// Canvas drawing: background, guide grid, the ghost of the target shape, the
// epicycles (circles + arms), the reconstructed trail and the pen tip.
// Everything is drawn in CSS pixels; the context is pre-scaled by the DPR so
// line widths stay crisp and consistent on every screen.

import { hueRgba, chainHue, trailHue } from './colors.js';
import { TRAIL_SAMPLES } from './figure.js';

const TAU = Math.PI * 2;
const BG = '#060a16';

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
    this.w = 1;
    this.h = 1;
    this.dpr = 1;
    this.trailBuf = new Float64Array(3 * (TRAIL_SAMPLES + 8));
    this.trailPen = new Uint8Array(TRAIL_SAMPLES + 8);
    this.bgKey = '';
    this.bgGrad = null;
  }

  resize(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (this.canvas.width !== pw) this.canvas.width = pw;
    if (this.canvas.height !== ph) this.canvas.height = ph;
    this.bgKey = '';
  }

  begin() {
    const { ctx } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.setLineDash([]);
  }

  background(cam) {
    const { ctx } = this;
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, this.w, this.h);
    const ox = cam.view.x + cam.view.w / 2;
    const oy = cam.view.y + cam.view.h / 2;
    const key = `${this.w}x${this.h}:${ox | 0},${oy | 0}`;
    if (key !== this.bgKey) {
      const r = Math.hypot(this.w, this.h) * 0.62;
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      g.addColorStop(0, 'rgba(58,72,140,0.30)');
      g.addColorStop(0.45, 'rgba(30,38,86,0.16)');
      g.addColorStop(1, 'rgba(6,10,22,0)');
      this.bgGrad = g;
      this.bgKey = key;
    }
    ctx.fillStyle = this.bgGrad;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  /** Faint dot grid in world space; spacing adapts to the zoom level. */
  grid(cam) {
    const { ctx } = this;
    const s = cam.scale;
    let g = 0.125;
    while (g * s < 34) g *= 2;
    while (g * s > 90) g /= 2;
    const [wl, wt] = cam.toWorld(0, 0);
    const [wr, wb] = cam.toWorld(this.w, this.h);
    const x0 = Math.floor(wl / g) * g;
    const y0 = Math.floor(wt / g) * g;
    ctx.beginPath();
    let n = 0;
    for (let wy = y0; wy <= wb && n < 4000; wy += g) {
      const py = cam.sy(wy);
      for (let wx = x0; wx <= wr && n < 4000; wx += g, n++) {
        ctx.rect(cam.sx(wx) - 0.7, py - 0.7, 1.4, 1.4);
      }
    }
    ctx.fillStyle = 'rgba(170,185,255,0.085)';
    ctx.fill();
  }

  /** The target shape as a faint dashed outline (pen-up jumps left out). */
  ghost(fig, cam) {
    const { ctx } = this;
    const { xs, ys, pen } = fig.samples;
    const n = xs.length;
    ctx.beginPath();
    let down = false;
    for (let i = 0; i <= n; i++) {
      const j = i % n;
      const x = cam.sx(xs[j]), y = cam.sy(ys[j]);
      if (!down) {
        ctx.moveTo(x, y);
        down = true;
      } else {
        ctx.lineTo(x, y);
      }
      if (!pen[j]) down = false;
    }
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(225,232,255,0.22)';
    ctx.stroke();
    ctx.setLineDash([]);
  }

  /** Circles (faint fills for the big ones, then thin strokes). */
  circles(fig, cam, joints) {
    const { ctx } = this;
    const count = fig.count;
    const s = cam.scale;
    const W = this.w, H = this.h;

    // Soft lens fill on the few large circles gives the chain some depth.
    for (let i = 0; i < Math.min(count, 6); i++) {
      const r = fig.terms[i].amp * s;
      if (r < 22) continue;
      const x = cam.sx(joints[2 * i]), y = cam.sy(joints[2 * i + 1]);
      if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = hueRgba(chainHue(i, count), 0.04);
      ctx.fill();
    }

    ctx.lineWidth = 1.15;
    let style = '';
    let open = false;
    for (let i = 0; i < count; i++) {
      const r = fig.terms[i].amp * s;
      if (r < 0.6) continue;
      const x = cam.sx(joints[2 * i]), y = cam.sy(joints[2 * i + 1]);
      if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) continue;
      const alpha = 0.09 + 0.33 * smoothstep(1.5, 60, r);
      const st = hueRgba(chainHue(i, count), alpha);
      if (st !== style) {
        if (open) ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = st;
        style = st;
        open = true;
      }
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, TAU);
    }
    if (open) ctx.stroke();
  }

  /** Radius arms joining the circle centres, with small joint beads. */
  arms(fig, cam, joints) {
    const { ctx } = this;
    const count = fig.count;
    const s = cam.scale;
    ctx.lineCap = 'round';
    let style = '';
    let width = 0;
    let open = false;
    for (let i = 0; i < count; i++) {
      const r = fig.terms[i].amp * s;
      if (r < 0.35) continue;
      const w = r > 10 ? 1.7 : 1.1;
      const st = hueRgba(chainHue(i, count), r > 3 ? 0.92 : 0.6);
      if (st !== style || w !== width) {
        if (open) ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = st;
        ctx.lineWidth = w;
        style = st;
        width = w;
        open = true;
      }
      ctx.moveTo(cam.sx(joints[2 * i]), cam.sy(joints[2 * i + 1]));
      ctx.lineTo(cam.sx(joints[2 * i + 2]), cam.sy(joints[2 * i + 3]));
    }
    if (open) ctx.stroke();

    // Joint beads on the visibly large circles.
    for (let i = 1; i < count; i++) {
      const r = fig.terms[i].amp * s;
      if (r < 7) continue;
      ctx.beginPath();
      ctx.arc(cam.sx(joints[2 * i]), cam.sy(joints[2 * i + 1]), r > 30 ? 2.4 : 1.8, 0, TAU);
      ctx.fillStyle = hueRgba(chainHue(i - 1, count), 1);
      ctx.fill();
    }

    // The fixed pivot at the centre.
    const ox = cam.sx(joints[0]), oy = cam.sy(joints[1]);
    ctx.beginPath();
    ctx.arc(ox, oy, 4.2, 0, TAU);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(235,240,255,0.65)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ox, oy, 1.6, 0, TAU);
    ctx.fillStyle = 'rgba(235,240,255,0.85)';
    ctx.fill();
  }

  /**
   * The reconstructed path drawn so far: from T − coverage up to T, taken from
   * the cached reconstruction (so it is smooth at any speed and updates
   * instantly when the circle count changes). Coloured along the loop with
   * the gentle rainbow and faded by age.
   */
  trail(fig, cam, T, coverage, length, settings, tip) {
    if (coverage <= 1e-6) return;
    const { ctx } = this;
    const { xs, ys } = fig.recon;
    const P = xs.length;
    const buf = this.trailBuf;
    const pen = this.trailPen;
    const t0 = T - coverage;
    const i0 = Math.ceil(t0 * P);
    const i1 = Math.floor(T * P - 1e-9);
    let n = 0;
    const push = (x, y, t) => {
      buf[3 * n] = cam.sx(x);
      buf[3 * n + 1] = cam.sy(y);
      buf[3 * n + 2] = t;
      n++;
    };
    for (let i = i0; i <= i1 && n < P + 4; i++) {
      const j = ((i % P) + P) % P;
      push(xs[j], ys[j], i / P);
    }
    push(tip[0], tip[1], T);
    if (n < 2) return;
    for (let k = 0; k < n - 1; k++) {
      pen[k] = fig.penAt(0.5 * (buf[3 * k + 2] + buf[3 * k + 5])) ? 1 : 0;
    }

    const fade = settings.trailLen === 'comet'
      ? (age) => Math.pow(Math.max(0, 1 - age), 1.6)
      : settings.trailLen === 'half'
        ? (age) => 0.08 + 0.92 * Math.max(0, 1 - age)
        : (age) => 0.34 + 0.66 * Math.pow(Math.max(0, 1 - age), 0.8);

    const passes = settings.glow
      ? [{ w: 7.5, a: 0.11 }, { w: 2.3, a: 1 }]
      : [{ w: 2.3, a: 1 }];
    const CH = 10;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    for (const pass of passes) {
      ctx.lineWidth = pass.w;
      let k = 0;
      while (k < n - 1) {
        const p = pen[k];
        let end = k + 1;
        while (end < n - 1 && end - k < CH && pen[end] === p) end++;
        const tm = 0.5 * (buf[3 * k + 2] + buf[3 * end + 2]);
        const age = (T - tm) / length;
        let a = fade(age) * pass.a;
        if (!p) a *= 0.3;
        if (a > 0.004) {
          ctx.beginPath();
          ctx.moveTo(buf[3 * k], buf[3 * k + 1]);
          for (let q = k + 1; q <= end; q++) ctx.lineTo(buf[3 * q], buf[3 * q + 1]);
          ctx.strokeStyle = hueRgba(trailHue(tm), a);
          if (!p) ctx.setLineDash([2, 5]);
          ctx.stroke();
          if (!p) ctx.setLineDash([]);
        }
        k = end;
      }
    }
  }

  tip(cam, tip, T) {
    const { ctx } = this;
    const x = cam.sx(tip[0]), y = cam.sy(tip[1]);
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, TAU);
    ctx.fillStyle = hueRgba(trailHue(T), 0.22);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  /** One full frame of the epicycle animation. */
  scene({ fig, cam, T, coverage, settings }) {
    this.begin();
    this.background(cam);
    this.grid(cam);
    if (!fig) return;
    const t = T - Math.floor(T);
    const joints = fig.chainAt(t);
    const tip = [joints[2 * fig.count], joints[2 * fig.count + 1]];
    if (settings.ghost) this.ghost(fig, cam);
    if (settings.circles) this.circles(fig, cam, joints);
    if (settings.trail) this.trail(fig, cam, T, coverage, trailLength(settings), settings, tip);
    if (settings.arms) this.arms(fig, cam, joints);
    this.tip(cam, tip, T);
  }

  /**
   * Draw mode: the user's strokes in rainbow ink, faint dashed pen-up jumps
   * between them, a preview of how the loop will close, and a start marker.
   */
  sketch({ cam, strokes, current, retrace }) {
    this.begin();
    this.background(cam);
    this.grid(cam);
    const { ctx } = this;
    const all = current && current.length >= 2 ? strokes.concat([{ pts: current }]) : strokes;
    if (all.length === 0) return;

    // Pen-up jumps and the closing segment.
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(225,232,255,0.28)';
    ctx.beginPath();
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1].pts, b = all[i].pts;
      ctx.moveTo(cam.sx(a[a.length - 2]), cam.sy(a[a.length - 1]));
      ctx.lineTo(cam.sx(b[0]), cam.sy(b[1]));
    }
    if (!retrace && !current) {
      const a = all[all.length - 1].pts, b = all[0].pts;
      ctx.moveTo(cam.sx(a[a.length - 2]), cam.sy(a[a.length - 1]));
      ctx.lineTo(cam.sx(b[0]), cam.sy(b[1]));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Ink, hue flowing with distance travelled.
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const hueScale = 220; // degrees of hue per world unit of ink
    for (const pass of [{ w: 9, a: 0.1 }, { w: 3.2, a: 1 }]) {
      ctx.lineWidth = pass.w;
      ctx.lineCap = pass.a < 1 ? 'butt' : 'round';
      let dist = 0;
      for (const s of all) {
        const p = s.pts;
        // Chunks of a few segments share one colour: smooth enough, far fewer strokes.
        for (let i = 2; i < p.length; i += 12) {
          const end = Math.min(p.length, i + 12);
          ctx.beginPath();
          ctx.moveTo(cam.sx(p[i - 2]), cam.sy(p[i - 1]));
          ctx.strokeStyle = hueRgba(18 + dist * hueScale, pass.a);
          for (let q = i; q < end; q += 2) {
            ctx.lineTo(cam.sx(p[q]), cam.sy(p[q + 1]));
            dist += Math.hypot(p[q] - p[q - 2], p[q + 1] - p[q - 1]);
          }
          ctx.stroke();
        }
      }
    }

    // Where the loop starts.
    const p0 = all[0].pts;
    ctx.beginPath();
    ctx.arc(cam.sx(p0[0]), cam.sy(p0[1]), 6, 0, TAU);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.stroke();
  }
}

export function trailLength(settings) {
  return settings.trailLen === 'comet' ? 0.2 : settings.trailLen === 'half' ? 0.5 : 1;
}

/**
 * The frequency spectrum strip: one bar per frequency k (−K…K), height ∝
 * √|c_k|. Negative k turn anticlockwise on screen (y points down), positive
 * k clockwise. Bars in use wear the colour of their circle in the chain; unused
 * ones are grey. Static — redrawn only when the shape, order or count changes.
 */
export function drawSpectrum(canvas, fig, dpr) {
  const ctx = canvas.getContext('2d');
  const w = canvas.clientWidth || 1;
  const h = canvas.clientHeight || 1;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (canvas.width !== pw) canvas.width = pw;
  if (canvas.height !== ph) canvas.height = ph;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (!fig) return;

  const labelH = 11;
  const barArea = h - labelH - 2;
  const slot = 5;
  const K = Math.max(8, Math.min(64, Math.floor((w / slot - 1) / 2)));
  const bw = w / (2 * K + 1);
  const amps = new Map();
  for (const t of fig.allTerms) if (Math.abs(t.k) <= K) amps.set(t.k, t.amp);
  const maxA = fig.maxAmp || 1;

  // Baseline.
  ctx.fillStyle = 'rgba(200,210,255,0.12)';
  ctx.fillRect(0, barArea + 0.5, w, 1);

  for (let k = -K; k <= K; k++) {
    if (k === 0) continue;
    const a = amps.get(k) || 0;
    const bh = Math.max(a > 1e-9 ? 1.5 : 0, Math.sqrt(a / maxA) * (barArea - 2));
    if (bh <= 0) continue;
    const rank = fig.rankByFreq.get(k);
    const used = rank !== undefined && rank < fig.count;
    ctx.fillStyle = used ? hueRgba(chainHue(rank, fig.count), 0.95) : 'rgba(200,210,255,0.16)';
    const x = (k + K) * bw;
    const gap = bw > 3 ? 1 : 0.4;
    ctx.fillRect(x + gap / 2, barArea - bh, Math.max(0.8, bw - gap), bh);
  }

  // Centre marker (k = 0 is the fixed pivot).
  ctx.fillStyle = 'rgba(235,240,255,0.5)';
  ctx.fillRect(K * bw + bw / 2 - 0.5, barArea - 5, 1, 6);

  ctx.font = '10px system-ui, -apple-system, Roboto, sans-serif';
  ctx.fillStyle = 'rgba(205,214,245,0.55)';
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText(`−${K} ↺`, 0, h);
  ctx.textAlign = 'center';
  ctx.fillText('0', K * bw + bw / 2, h);
  ctx.textAlign = 'right';
  ctx.fillText(`↻ +${K}`, w, h);
}

/** Small preview of a shape for the picker chips. */
export function drawThumb(canvas, samples, dpr) {
  const ctx = canvas.getContext('2d');
  const w = canvas.clientWidth || 40;
  const h = canvas.clientHeight || 40;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const { xs, ys, pen } = samples;
  const n = xs.length;
  const r = Math.min(w, h) * 0.42;
  const cx = w / 2, cy = h / 2;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const step = Math.max(1, Math.floor(n / 256));
  const chunk = 8 * step;
  for (let i = 0; i < n; i += chunk) {
    ctx.beginPath();
    for (let j = i; j < Math.min(n, i + chunk); j += step) {
      if (!pen[j]) continue;
      const q = (j + step) % n;
      ctx.moveTo(cx + xs[j] * r, cy + ys[j] * r);
      ctx.lineTo(cx + xs[q] * r, cy + ys[q] * r);
    }
    ctx.strokeStyle = hueRgba(trailHue(i / n), 1);
    ctx.stroke();
  }
}
