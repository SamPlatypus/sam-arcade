// Path utilities: turn strokes (from presets or a finger) into N evenly spaced
// samples of one closed loop, ready for the FFT. Pure functions, no DOM.
//
// A stroke is { pts: [x0, y0, x1, y1, …], closed?: boolean }.
// Several strokes are joined into one loop with "pen-up" connector segments;
// the samples remember which parts were real ink (pen = 1) and which were
// connectors (pen = 0), so the trail can draw the connectors faintly.

export const SAMPLE_COUNT = 1024;

/** Drop points closer than minDist to the previous kept point. */
export function dedupe(pts, minDist = 1e-6) {
  if (pts.length <= 2) return pts.slice();
  const out = [pts[0], pts[1]];
  const m2 = minDist * minDist;
  for (let i = 2; i < pts.length; i += 2) {
    const dx = pts[i] - out[out.length - 2];
    const dy = pts[i + 1] - out[out.length - 1];
    if (dx * dx + dy * dy >= m2) out.push(pts[i], pts[i + 1]);
  }
  // Always keep the true end of the stroke.
  const lx = pts[pts.length - 2], ly = pts[pts.length - 1];
  if (out[out.length - 2] !== lx || out[out.length - 1] !== ly) {
    if (out.length >= 4) {
      out[out.length - 2] = lx;
      out[out.length - 1] = ly;
    } else {
      out.push(lx, ly);
    }
  }
  return out;
}

/**
 * Light smoothing for hand-drawn strokes: a few passes of a [1 2 1]/4
 * filter. Open strokes keep their end points; closed strokes wrap around.
 */
export function smoothStroke(pts, passes = 2, closed = false) {
  const n = pts.length / 2;
  if (n < 3) return pts.slice();
  let cur = Float64Array.from(pts);
  let nxt = new Float64Array(cur.length);
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < n; i++) {
      let a = i - 1, b = i + 1;
      if (closed) {
        a = (a + n) % n;
        b = b % n;
      } else if (i === 0 || i === n - 1) {
        nxt[2 * i] = cur[2 * i];
        nxt[2 * i + 1] = cur[2 * i + 1];
        continue;
      }
      nxt[2 * i] = (cur[2 * a] + 2 * cur[2 * i] + cur[2 * b]) / 4;
      nxt[2 * i + 1] = (cur[2 * a + 1] + 2 * cur[2 * i + 1] + cur[2 * b + 1]) / 4;
    }
    [cur, nxt] = [nxt, cur];
  }
  return Array.from(cur);
}

/** Chaikin corner cutting, used to round polygon presets into soft shapes. */
export function chaikin(pts, iterations = 2, closed = true) {
  let cur = pts.slice();
  for (let it = 0; it < iterations; it++) {
    const n = cur.length / 2;
    const out = [];
    const last = closed ? n : n - 1;
    if (!closed) out.push(cur[0], cur[1]);
    for (let i = 0; i < last; i++) {
      const j = (i + 1) % n;
      const ax = cur[2 * i], ay = cur[2 * i + 1];
      const bx = cur[2 * j], by = cur[2 * j + 1];
      out.push(0.75 * ax + 0.25 * bx, 0.75 * ay + 0.25 * by);
      out.push(0.25 * ax + 0.75 * bx, 0.25 * ay + 0.75 * by);
    }
    if (!closed) out.push(cur[2 * n - 2], cur[2 * n - 1]);
    cur = out;
  }
  return cur;
}

/**
 * Join strokes into one closed polyline.
 * Returns { pts, pen } where pen[i] describes the segment from point i to
 * point i+1 (the last one closes the loop back to point 0).
 *
 * retrace: instead of jumping straight back to the start, run the whole path
 * backwards. Open strokes (a signature, a squiggle) then need no closing line.
 */
export function joinStrokes(strokes, { retrace = false } = {}) {
  const pts = [];
  const pen = [];
  for (const s of strokes) {
    const p = s.pts;
    if (!p || p.length < 2) continue;
    for (let i = 0; i < p.length; i += 2) {
      if (pts.length > 0) pen.push(i === 0 ? 0 : 1);
      pts.push(p[i], p[i + 1]);
    }
    if (s.closed && p.length >= 4) {
      pen.push(1);
      pts.push(p[0], p[1]);
    }
  }
  if (pts.length === 0) return { pts: [], pen: [] };
  if (retrace && pts.length >= 4) {
    const n = pts.length / 2;
    for (let i = n - 2; i >= 0; i--) {
      pen.push(pen[i]);
      pts.push(pts[2 * i], pts[2 * i + 1]);
    }
  }
  pen.push(0); // closing connector (zero length after a retrace)
  return { pts, pen };
}

/** Total length of a closed polyline (including the closing segment). */
export function polylineLength(pts) {
  const n = pts.length / 2;
  let len = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    len += Math.hypot(pts[2 * j] - pts[2 * i], pts[2 * j + 1] - pts[2 * i + 1]);
  }
  return len;
}

/**
 * N samples evenly spaced by arc length around the closed polyline, starting
 * at its first point. Returns null for a degenerate (zero-length) path.
 */
export function resampleClosed(pts, pen, count = SAMPLE_COUNT) {
  const n = pts.length / 2;
  if (n < 2) return null;
  const segLen = new Float64Array(n);
  let total = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    segLen[i] = Math.hypot(pts[2 * j] - pts[2 * i], pts[2 * j + 1] - pts[2 * i + 1]);
    total += segLen[i];
  }
  if (!(total > 1e-12)) return null;
  const xs = new Float64Array(count);
  const ys = new Float64Array(count);
  const pf = new Uint8Array(count);
  const step = total / count;
  let seg = 0;
  let segStart = 0; // arc length at the start of `seg`
  for (let s = 0; s < count; s++) {
    const target = s * step;
    while (seg < n - 1 && segStart + segLen[seg] <= target) {
      segStart += segLen[seg];
      seg++;
    }
    const L = segLen[seg];
    const f = L > 0 ? Math.min(1, Math.max(0, (target - segStart) / L)) : 0;
    const j = (seg + 1) % n;
    xs[s] = pts[2 * seg] + (pts[2 * j] - pts[2 * seg]) * f;
    ys[s] = pts[2 * seg + 1] + (pts[2 * j + 1] - pts[2 * seg + 1]) * f;
    pf[s] = pen[seg] ? 1 : 0;
  }
  return { xs, ys, pen: pf };
}

/**
 * Centre samples on their mean and scale so the farthest point sits at
 * radius 1. Mutates and returns the sample object.
 */
export function normalizeSamples(samples) {
  const { xs, ys } = samples;
  const n = xs.length;
  let mx = 0, my = 0;
  for (let i = 0; i < n; i++) {
    mx += xs[i];
    my += ys[i];
  }
  mx /= n;
  my /= n;
  let r = 0;
  for (let i = 0; i < n; i++) {
    xs[i] -= mx;
    ys[i] -= my;
    r = Math.max(r, Math.hypot(xs[i], ys[i]));
  }
  const k = r > 1e-12 ? 1 / r : 1;
  for (let i = 0; i < n; i++) {
    xs[i] *= k;
    ys[i] *= k;
  }
  samples.scale = k;
  samples.offset = [mx, my];
  return samples;
}

/** Strokes → normalized, arc-length samples. Null if there's nothing to draw. */
export function samplesFromStrokes(strokes, { retrace = false, count = SAMPLE_COUNT } = {}) {
  const { pts, pen } = joinStrokes(strokes, { retrace });
  const s = resampleClosed(pts, pen, count);
  return s ? normalizeSamples(s) : null;
}

/** A parametric closed curve f(u), u ∈ [0,1) → [x, y], sampled evenly in u. */
export function samplesFromParametric(fn, count = SAMPLE_COUNT) {
  const xs = new Float64Array(count);
  const ys = new Float64Array(count);
  const pen = new Uint8Array(count).fill(1);
  for (let i = 0; i < count; i++) {
    const [x, y] = fn(i / count);
    xs[i] = x;
    ys[i] = y;
  }
  return normalizeSamples({ xs, ys, pen });
}

/** Axis-aligned bounds of a flat point list. */
export function bounds(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    minX = Math.min(minX, pts[i]);
    maxX = Math.max(maxX, pts[i]);
    minY = Math.min(minY, pts[i + 1]);
    maxY = Math.max(maxY, pts[i + 1]);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

/** Total ink length of a set of strokes (ignores connectors). */
export function inkLength(strokes) {
  let len = 0;
  for (const s of strokes) {
    const p = s.pts;
    for (let i = 2; i < p.length; i += 2) len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  }
  return len;
}
