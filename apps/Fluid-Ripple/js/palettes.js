/*
 * Fluid Ripple — color maps.
 *
 * Each palette is a list of gradient stops plus a few lighting hints that the
 * renderers use. Two mapping modes exist:
 *
 *   signed  – color follows surface height: troughs → start of the ramp,
 *             the calm surface → middle, crests → end.
 *   energy  – color follows wave energy (slope + |height|): the calm surface is
 *             the darkest color and moving wavefronts light up.
 *
 * Ramps are interpolated in OKLab so gradients stay perceptually even (no muddy
 * midpoints), then baked into a 256-entry RGBA lookup table.
 */
(function (FR) {
  'use strict';

  const PALETTES = [
    {
      id: 'lagoon', name: 'Lagoon', mode: 'signed',
      stops: [[0, '#01101d'], [0.22, '#043552'], [0.5, '#0a6c7f'], [0.68, '#25a9ab'], [0.84, '#8fe3d6'], [1, '#f3fffb']],
      gain: 2.2, normal: 21, diffuse: 0.95, spec: 1.0, shine: 80, caustic: 11, fresnel: 0.35, vignette: 0.32,
      specColor: '#ffffff', accent: '#7cf2e4', sky: '#c4f3ff', ui: '#5fe1d4', theme: '#04303d'
    },
    {
      id: 'midnight', name: 'Midnight', mode: 'energy',
      stops: [[0, '#02040d'], [0.25, '#071a45'], [0.55, '#2253c4'], [0.8, '#86b9ff'], [1, '#f2f8ff']],
      gain: 1.6, slopeGain: 24, normal: 19, diffuse: 0.7, spec: 0.9, shine: 90, caustic: 8, fresnel: 0.2, vignette: 0.4,
      specColor: '#dbe9ff', accent: '#6fa8ff', sky: '#1a3a7a', ui: '#7fb0ff', theme: '#02040d'
    },
    {
      id: 'magma', name: 'Magma', mode: 'energy',
      stops: [[0, '#060208'], [0.22, '#2b0a3c'], [0.45, '#7b1d5e'], [0.66, '#d1443a'], [0.85, '#f9a23f'], [1, '#fff3b8']],
      gain: 1.7, slopeGain: 26, normal: 17, diffuse: 0.6, spec: 0.75, shine: 60, caustic: 8, fresnel: 0.15, vignette: 0.4,
      specColor: '#ffe2b0', accent: '#ff8a3d', sky: '#3a0d2a', ui: '#ff9a52', theme: '#060208'
    },
    {
      id: 'aurora', name: 'Aurora', mode: 'energy',
      stops: [[0, '#01070b'], [0.28, '#043a3a'], [0.52, '#0fa07a'], [0.74, '#69eec0'], [0.9, '#b591ff'], [1, '#f4ebff']],
      gain: 1.6, slopeGain: 24, normal: 19, diffuse: 0.65, spec: 0.8, shine: 80, caustic: 8, fresnel: 0.2, vignette: 0.4,
      specColor: '#e8fff6', accent: '#59f0b8', sky: '#0e2f3a', ui: '#62f0bd', theme: '#01070b'
    },
    {
      id: 'sunset', name: 'Sunset', mode: 'signed',
      stops: [[0, '#10071f'], [0.26, '#321649'], [0.5, '#6a2a5d'], [0.7, '#d45f60'], [0.86, '#ffb48a'], [1, '#fff3e3']],
      gain: 2.0, normal: 19, diffuse: 0.9, spec: 0.9, shine: 70, caustic: 10, fresnel: 0.3, vignette: 0.32,
      specColor: '#fff1dc', accent: '#ffb08a', sky: '#ffd7c2', ui: '#ff8f7a', theme: '#2e1238'
    },
    {
      id: 'mercury', name: 'Mercury', mode: 'signed',
      stops: [[0, '#06080b'], [0.3, '#272c33'], [0.5, '#5c636c'], [0.7, '#aab2bc'], [1, '#ffffff']],
      gain: 1.4, normal: 27, diffuse: 1.25, spec: 1.6, shine: 140, caustic: 6, fresnel: 0.6, vignette: 0.38,
      specColor: '#ffffff', accent: '#dfe7f2', sky: '#e9eef5', ui: '#cfd8e3', theme: '#1d2127'
    },
    {
      id: 'neon', name: 'Neon', mode: 'energy',
      stops: [[0, '#000000'], [0.3, '#2a0640'], [0.55, '#c4148e'], [0.78, '#1fd2ff'], [1, '#ecffff']],
      gain: 1.7, slopeGain: 28, normal: 17, diffuse: 0.5, spec: 0.8, shine: 70, caustic: 10, fresnel: 0.15, vignette: 0.45,
      specColor: '#ffffff', accent: '#ff3fb4', sky: '#1a0630', ui: '#ff5ec4', theme: '#000000'
    },
    {
      id: 'ink', name: 'Ink', mode: 'signed',
      stops: [[0, '#141b26'], [0.3, '#76839a'], [0.5, '#e9ecef'], [0.66, '#f6f7f8'], [1, '#ffffff']],
      gain: 2.0, normal: 19, diffuse: 0.55, spec: 0.35, shine: 60, caustic: 0, fresnel: 0.1, vignette: 0.12,
      specColor: '#ffffff', accent: '#2a3446', sky: '#ffffff', ui: '#3c4a63', theme: '#e9ecef', light: true
    },
    {
      id: 'thermal', name: 'Thermal', mode: 'signed',
      stops: [[0, '#a6e1ff'], [0.22, '#2f7fe6'], [0.42, '#0d2140'], [0.5, '#0b0f16'], [0.58, '#3f1410'], [0.78, '#e8562d'], [1, '#ffd9a0']],
      gain: 2.2, normal: 15, diffuse: 0.45, spec: 0.6, shine: 70, caustic: 6, fresnel: 0.1, vignette: 0.3,
      specColor: '#ffffff', accent: '#ff7a45', sky: '#14202e', ui: '#ff8a5c', theme: '#0b0f16'
    }
  ];

  const byId = Object.create(null);
  PALETTES.forEach(p => { byId[p.id] = p; });

  // ---- color math -----------------------------------------------------------

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  const toLinear = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const toSrgb = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

  function rgbToOklab(rgb) {
    const r = toLinear(rgb[0]), g = toLinear(rgb[1]), b = toLinear(rgb[2]);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    ];
  }

  function oklabToRgb(lab) {
    const l_ = lab[0] + 0.3963377774 * lab[1] + 0.2158037573 * lab[2];
    const m_ = lab[0] - 0.1055613458 * lab[1] - 0.0638541728 * lab[2];
    const s_ = lab[0] - 0.0894841775 * lab[1] - 1.2914855480 * lab[2];
    const l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    const clamp01 = v => Math.min(1, Math.max(0, v));
    return [
      clamp01(toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
      clamp01(toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
      clamp01(toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s))
    ];
  }

  /** Bake a palette into a size×1 RGBA8 lookup table. */
  function buildLUT(palette, size) {
    size = size || 256;
    const stops = palette.stops.map(([pos, hex]) => ({ pos, lab: rgbToOklab(hexToRgb(hex)) }));
    const out = new Uint8Array(size * 4);
    let k = 0;
    for (let i = 0; i < size; i++) {
      const t = i / (size - 1);
      while (k < stops.length - 2 && t > stops[k + 1].pos) k++;
      const a = stops[k], b = stops[k + 1];
      const span = Math.max(1e-6, b.pos - a.pos);
      let u = Math.min(1, Math.max(0, (t - a.pos) / span));
      u = u * u * (3 - 2 * u) * 0.35 + u * 0.65; // soften the joints between stops
      const lab = [0, 1, 2].map(j => a.lab[j] + (b.lab[j] - a.lab[j]) * u);
      const rgb = oklabToRgb(lab);
      out[i * 4] = Math.round(rgb[0] * 255);
      out[i * 4 + 1] = Math.round(rgb[1] * 255);
      out[i * 4 + 2] = Math.round(rgb[2] * 255);
      out[i * 4 + 3] = 255;
    }
    return out;
  }

  /** CSS gradient for swatches in the UI. */
  function cssGradient(palette, angle) {
    const parts = palette.stops.map(([pos, hex]) => `${hex} ${(pos * 100).toFixed(1)}%`);
    return `linear-gradient(${angle || 90}deg, ${parts.join(', ')})`;
  }

  FR.palettes = { list: PALETTES, byId, buildLUT, cssGradient, hexToRgb };
})(window.FR = window.FR || {});
