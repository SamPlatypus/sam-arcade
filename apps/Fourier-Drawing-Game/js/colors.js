// A gentle rainbow: pastel hues at equal perceived lightness (OKLCH), so no
// colour shouts louder than another. Converted to sRGB once into a lookup
// table, so drawing only does array reads and cached string lookups.

const L = 0.82;      // lightness: soft and bright on the dark sky
const C_MAX = 0.115; // chroma: pastel, reduced further where sRGB can't reach

function oklchToLinearRgb(l, c, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L3 = l_ * l_ * l_, M3 = m_ * m_ * m_, S3 = s_ * s_ * s_;
  return [
    4.0767416621 * L3 - 3.3077115913 * M3 + 0.2309699292 * S3,
    -1.2684380046 * L3 + 2.6097574011 * M3 - 0.3413193965 * S3,
    -0.0041960863 * L3 - 0.7034186147 * M3 + 1.707614701 * S3,
  ];
}

const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

function toSrgb8(v) {
  const x = Math.min(1, Math.max(0, v));
  const g = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  return Math.round(g * 255);
}

/** Pastel colour for an OKLCH hue, chroma clipped into sRGB. Returns [r,g,b]. */
export function pastel(hueDeg, lightness = L, maxChroma = C_MAX) {
  let lo = 0, hi = maxChroma;
  if (inGamut(oklchToLinearRgb(lightness, hi, hueDeg))) lo = hi;
  else {
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinearRgb(lightness, mid, hueDeg))) lo = mid;
      else hi = mid;
    }
  }
  return oklchToLinearRgb(lightness, lo, hueDeg).map(toSrgb8);
}

const LUT_SIZE = 360;
const LUT = new Array(LUT_SIZE);
for (let i = 0; i < LUT_SIZE; i++) LUT[i] = pastel(i);

const ALPHA_STEPS = 50;
const strCache = new Map();

/** Cached 'rgba(…)' string; hue in degrees (wraps), alpha 0–1 (quantised). */
export function hueRgba(hueDeg, alpha = 1) {
  const h = ((Math.round(hueDeg) % LUT_SIZE) + LUT_SIZE) % LUT_SIZE;
  const a = Math.max(0, Math.min(ALPHA_STEPS, Math.round(alpha * ALPHA_STEPS)));
  const key = h * 64 + a;
  let s = strCache.get(key);
  if (!s) {
    const [r, g, b] = LUT[h];
    s = `rgba(${r},${g},${b},${(a / ALPHA_STEPS).toFixed(2)})`;
    strCache.set(key, s);
  }
  return s;
}

export function hueRgb(hueDeg) {
  const h = ((Math.round(hueDeg) % LUT_SIZE) + LUT_SIZE) % LUT_SIZE;
  return LUT[h];
}

// The epicycle chain runs red → violet (not wrapping, so the first and last
// circles look different). The trail wraps the full wheel so the loop is seamless.
export const CHAIN_HUE_START = 18;
export const CHAIN_HUE_SPAN = 290;

/**
 * Hue for circle `rank` (0 = first) in a chain of `count`. Log-spaced so the
 * few big, visible circles get well separated colours and the swarm of tiny
 * ones shares the cool end.
 */
export function chainHue(rank, count) {
  if (count <= 1) return CHAIN_HUE_START;
  const u = Math.log1p(rank) / Math.log1p(count - 1);
  return CHAIN_HUE_START + CHAIN_HUE_SPAN * u;
}

/** Trail hue at loop time t ∈ [0,1). */
export function trailHue(t) {
  return CHAIN_HUE_START + 360 * (t - Math.floor(t));
}

/** CSS linear-gradient of the gentle rainbow, for sliders and accents. */
export function rainbowGradient(stops = 7, startHue = CHAIN_HUE_START, span = 300) {
  const parts = [];
  for (let i = 0; i < stops; i++) {
    const [r, g, b] = hueRgb(startHue + (span * i) / (stops - 1));
    parts.push(`rgb(${r},${g},${b}) ${((i / (stops - 1)) * 100).toFixed(1)}%`);
  }
  return `linear-gradient(90deg, ${parts.join(', ')})`;
}
