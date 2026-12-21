/*
 * Fluid Ripple — settings model.
 *
 * UI controls are normalized to 0..1 and mapped onto physical quantities here,
 * using exponential curves so each slider feels even across its whole range.
 * All physical units are in CSS pixels and seconds, which keeps the look
 * identical across screen densities and quality levels.
 */
(function (FR) {
  'use strict';

  const STORAGE_KEY = 'fluid-ripple.settings.v1';

  const DEFAULTS = Object.freeze({
    viscosity: 0.28,   // Water … Honey
    strength: 0.55,    // Whisper … Storm
    palette: 'lagoon',
    speed: 0.5,        // wave propagation speed
    size: 0.42,        // ripple (brush) size
    decay: 0.4,        // how fast motion dies out
    lighting: 0.8,     // flat color map … glossy liquid
    edges: 'reflect',  // reflect | absorb
    quality: 'auto',   // auto | low | medium | high | ultra
    rain: false,
    pulse: true,       // holding a finger still emits rhythmic rings
    hover: true,       // mouse hover leaves a light wake (desktop)
    haptics: true,
    showStats: false
  });

  /* Quality presets: sim cell size in CSS px, max render scale, filtering. */
  const QUALITY = Object.freeze({
    low:    { cell: 4,   dpr: 1,   bicubic: false, label: 'Low' },
    medium: { cell: 3,   dpr: 1.5, bicubic: true,  label: 'Medium' },
    high:   { cell: 2,   dpr: 2,   bicubic: true,  label: 'High' },
    ultra:  { cell: 1.5, dpr: 3,   bicubic: true,  label: 'Ultra' }
  });
  const QUALITY_ORDER = ['low', 'medium', 'high', 'ultra'];

  const expMap = (lo, hi) => s => lo * Math.pow(hi / lo, s);

  const map = {
    /** Kinematic viscosity in px²/s — damps short ripples far more than long swells. */
    viscosity: expMap(1.5, 320),
    /** Thick fluids also carry waves more slowly (0..1 viscosity → speed factor). */
    viscousSlowdown: s => 1 - 0.42 * s * s,
    /** Peak displacement of a tap (negative = pushes the surface down). */
    tapAmplitude: s => -expMap(0.25, 6)(s),
    /** Wave speed in px/s. */
    speed: expMap(110, 900),
    /** Gaussian radius (σ) of a touch, in px. */
    size: expMap(3, 18),
    /** Velocity damping rate in 1/s. */
    decay: expMap(0.04, 4)
  };

  const bands = (labels) => s => labels[Math.min(labels.length - 1, Math.floor(s * labels.length))];
  const labels = {
    viscosity: bands(['Water', 'Light oil', 'Oil', 'Syrup', 'Honey']),
    strength: bands(['Whisper', 'Gentle', 'Lively', 'Strong', 'Storm']),
    speed: s => `${Math.round(map.speed(s))} px/s`,
    size: s => `${map.size(s).toFixed(1)} px`,
    decay: s => {
      const halfLife = (2 * Math.LN2) / map.decay(s); // amplitude half-life
      return halfLife >= 10 ? `${Math.round(halfLife)} s` : `${halfLife.toFixed(1)} s`;
    },
    lighting: s => (s < 0.05 ? 'Flat' : `${Math.round(s * 100)}%`)
  };

  function sanitize(raw) {
    const out = Object.assign({}, DEFAULTS);
    if (!raw || typeof raw !== 'object') return out;
    for (const key of Object.keys(DEFAULTS)) {
      const def = DEFAULTS[key];
      const val = raw[key];
      if (typeof def === 'number' && typeof val === 'number' && isFinite(val)) out[key] = Math.min(1, Math.max(0, val));
      else if (typeof def === 'boolean' && typeof val === 'boolean') out[key] = val;
      else if (typeof def === 'string' && typeof val === 'string') out[key] = val;
    }
    if (!FR.palettes.byId[out.palette]) out.palette = DEFAULTS.palette;
    if (!['reflect', 'absorb'].includes(out.edges)) out.edges = DEFAULTS.edges;
    if (out.quality !== 'auto' && !QUALITY[out.quality]) out.quality = DEFAULTS.quality;
    return out;
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return sanitize(raw ? JSON.parse(raw) : null);
    } catch (e) {
      return sanitize(null);
    }
  }

  function save(settings) {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (e) { /* private mode */ }
  }

  /* The auto-quality governor remembers what this device can sustain. */
  const AUTO_KEY = 'fluid-ripple.auto-quality.v1';
  function loadAutoLevel() {
    try { const v = window.localStorage.getItem(AUTO_KEY); return QUALITY[v] ? v : null; } catch (e) { return null; }
  }
  function saveAutoLevel(level) {
    try { window.localStorage.setItem(AUTO_KEY, level); } catch (e) { /* ignore */ }
  }

  FR.settings = { DEFAULTS, QUALITY, QUALITY_ORDER, map, labels, load, save, sanitize, loadAutoLevel, saveAutoLevel };
})(window.FR = window.FR || {});
