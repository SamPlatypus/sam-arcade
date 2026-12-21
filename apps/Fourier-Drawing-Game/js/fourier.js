// Fourier maths for the epicycle toy. Pure functions, no DOM, so it runs in
// Node for the unit tests as well as in the app.
//
// A closed path is treated as a complex signal z(t) = x(t) + i·y(t), t ∈ [0,1).
// Its Fourier series is z(t) = Σ c_k · e^{2πikt}. Each term is one epicycle:
// a circle of radius |c_k| that turns k times per loop, starting at angle
// arg(c_k). Positive k turns one way, negative k the other.

const TAU = Math.PI * 2;

export function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}

/**
 * In-place iterative radix-2 FFT.
 * forward:  X_k = Σ x_n e^{-2πikn/N}
 * inverse:  x_n = Σ X_k e^{+2πikn/N}   (no 1/N scaling — callers decide)
 */
export function fft(re, im, inverse = false) {
  const n = re.length;
  if (!isPowerOfTwo(n) || im.length !== n) {
    throw new Error(`fft: length must be a power of two (got ${n})`);
  }
  // Bit-reversal permutation.
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const step = (sign * TAU) / len;
    for (let j = 0; j < half; j++) {
      // Direct trig per twiddle keeps rounding error flat for big N.
      const wr = Math.cos(step * j);
      const wi = Math.sin(step * j);
      for (let i = j; i < n; i += len) {
        const k = i + half;
        const br = re[k] * wr - im[k] * wi;
        const bi = re[k] * wi + im[k] * wr;
        re[k] = re[i] - br;
        im[k] = im[i] - bi;
        re[i] += br;
        im[i] += bi;
      }
    }
  }
}

/** Reference O(N²) DFT, used by the tests to check the FFT. */
export function naiveDft(xs, ys) {
  const n = xs.length;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    let sr = 0, si = 0;
    for (let j = 0; j < n; j++) {
      const a = (-TAU * k * j) / n;
      const c = Math.cos(a), s = Math.sin(a);
      sr += xs[j] * c - ys[j] * s;
      si += xs[j] * s + ys[j] * c;
    }
    re[k] = sr;
    im[k] = si;
  }
  return { re, im };
}

/** Map an FFT bin index to its signed frequency. Bin N/2 is reported as −N/2. */
export function binToFreq(idx, n) {
  return idx < n / 2 ? idx : idx - n;
}

/**
 * Fourier coefficients of N evenly spaced samples of a closed path.
 * Returns every term except k = 0 (the centre — paths are centred before this
 * is called, so it is ~0 anyway) plus the DC term separately.
 */
export function computeTerms(xs, ys) {
  const n = xs.length;
  const re = Float64Array.from(xs);
  const im = Float64Array.from(ys);
  fft(re, im, false);
  const terms = [];
  for (let idx = 1; idx < n; idx++) {
    const cr = re[idx] / n;
    const ci = im[idx] / n;
    const amp = Math.hypot(cr, ci);
    terms.push({ k: binToFreq(idx, n), re: cr, im: ci, amp, phase: Math.atan2(ci, cr) });
  }
  return { dc: { re: re[0] / n, im: im[0] / n }, terms };
}

/**
 * Order the terms for the epicycle chain.
 *  'size' — biggest circle first. Taking the first M of these gives the best
 *           possible M-circle approximation (least squares, by Parseval).
 *  'freq' — slowest first: 1, −1, 2, −2, … like a classic Fourier series.
 */
export function orderTerms(terms, mode = 'size') {
  const out = terms.slice();
  if (mode === 'freq') {
    out.sort((a, b) => {
      const d = Math.abs(a.k) - Math.abs(b.k);
      if (d !== 0) return d;
      return b.k - a.k; // +k before −k
    });
  } else {
    out.sort((a, b) => b.amp - a.amp || Math.abs(a.k) - Math.abs(b.k) || b.k - a.k);
  }
  return out;
}

/** Cumulative energy Σ|c|² of the first m ordered terms, m = 0..len. */
export function cumulativeEnergy(ordered) {
  const cum = new Float64Array(ordered.length + 1);
  for (let i = 0; i < ordered.length; i++) cum[i + 1] = cum[i] + ordered[i].amp * ordered[i].amp;
  return cum;
}

/**
 * How closely M terms match the sampled path: 1 − relative RMS error.
 * By Parseval the squared error is exactly the energy of the terms left out.
 */
export function fitQuality(cumEnergy, m) {
  const total = cumEnergy[cumEnergy.length - 1];
  if (total <= 0) return 1;
  const mm = Math.max(0, Math.min(m, cumEnergy.length - 1));
  const missing = Math.max(0, total - cumEnergy[mm]);
  return 1 - Math.sqrt(missing / total);
}

/**
 * Positions of every joint in the epicycle chain at time t (loops).
 * out must hold 2·(m+1) numbers; joint 0 is the origin (x0, y0).
 * Returns out for chaining.
 */
export function evalChain(ordered, m, t, out, x0 = 0, y0 = 0) {
  let x = x0, y = y0;
  out[0] = x;
  out[1] = y;
  const count = Math.min(m, ordered.length);
  for (let i = 0; i < count; i++) {
    const c = ordered[i];
    const a = TAU * c.k * t;
    const cs = Math.cos(a), sn = Math.sin(a);
    x += c.re * cs - c.im * sn;
    y += c.re * sn + c.im * cs;
    out[2 * i + 2] = x;
    out[2 * i + 3] = y;
  }
  return out;
}

/** Point on the M-term reconstruction at time t (no joints). */
export function evalPoint(ordered, m, t) {
  let x = 0, y = 0;
  const count = Math.min(m, ordered.length);
  for (let i = 0; i < count; i++) {
    const c = ordered[i];
    const a = TAU * c.k * t;
    const cs = Math.cos(a), sn = Math.sin(a);
    x += c.re * cs - c.im * sn;
    y += c.re * sn + c.im * cs;
  }
  return [x, y];
}

/**
 * The whole M-term reconstruction sampled at P evenly spaced times, using a
 * zero-padded inverse FFT (O(P log P) whatever M is). P must be a power of two
 * larger than twice the highest |k| used, or frequencies alias.
 */
export function reconstruct(ordered, m, p = 2048) {
  const re = new Float64Array(p);
  const im = new Float64Array(p);
  const count = Math.min(m, ordered.length);
  for (let i = 0; i < count; i++) {
    const c = ordered[i];
    const idx = ((c.k % p) + p) % p;
    re[idx] += c.re;
    im[idx] += c.im;
  }
  fft(re, im, true);
  return { xs: re, ys: im };
}

/** Largest |k| among the first m ordered terms. */
export function maxFrequency(ordered, m) {
  let best = 0;
  const count = Math.min(m, ordered.length);
  for (let i = 0; i < count; i++) best = Math.max(best, Math.abs(ordered[i].k));
  return best;
}
