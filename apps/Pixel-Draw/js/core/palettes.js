// Built-in colour palettes.
//
// "Spectrum" is generated as hue-shifted ramps: shadows drift toward cool
// blue/violet and highlights toward warm yellow, the way pixel artists
// hand-build ramps, so neighbouring shades read as natural light.

import { hslToHex, rgbToHex } from './color.js';

const LIGHTNESS = [0.16, 0.25, 0.35, 0.46, 0.57, 0.68, 0.79, 0.89];
const SATURATION = [0.5, 0.6, 0.7, 0.78, 0.84, 0.86, 0.84, 0.8];

function shiftToward(h, target, amount) {
  let delta = ((target - h + 540) % 360) - 180;
  if (Math.abs(delta) < amount) return target;
  return h + Math.sign(delta) * amount;
}

function ramp(hue, satScale = 1, { lightBias = 0, shift = 16 } = {}) {
  return LIGHTNESS.map((l, i) => {
    const t = (i - 3.5) / 3.5; // -1 (dark) .. 1 (light)
    const h = t < 0 ? shiftToward(hue, 245, -t * shift * 0.8) : shiftToward(hue, 60, t * shift);
    const light = Math.min(0.95, l + lightBias * (1 - Math.abs(t)));
    return hslToHex(h, Math.min(1, SATURATION[i] * satScale), light);
  });
}

const GRAY_RAMP = [0, 36, 73, 109, 146, 182, 219, 255].map((v) => rgbToHex(v, v, v));

const SPECTRUM_RAMPS = [
  GRAY_RAMP,
  ramp(355),          // red
  ramp(18),           // orange
  ramp(38),           // amber
  ramp(54, 1.05),     // yellow
  ramp(84, 0.9),      // lime
  ramp(128, 0.85),    // green
  ramp(165, 0.85),    // teal
  ramp(190, 0.9),     // cyan
  ramp(218, 0.95),    // blue
  ramp(246, 0.9),     // indigo
  ramp(274, 0.85),    // violet
  ramp(308, 0.85),    // magenta
  ramp(336, 0.9),     // pink
  ramp(24, 0.5, { shift: 10 }),               // brown
  ramp(22, 0.62, { lightBias: 0.06, shift: 8 }), // skin
];

const RETRO = [
  '#0d0b14', '#26213b', '#45405e', '#6e6a85', '#a29fb5', '#d6d3e0', '#ffffff',
  '#3b1a2a', '#7a2638', '#c23a3a', '#f0703c', '#f9a84a', '#ffd86b', '#fff4b8',
  '#1f3a2c', '#2f6b3e', '#4fa04a', '#94d16a', '#d4f08e',
  '#16334f', '#1f5f8b', '#2e9bd6', '#6cd3f2', '#bff2ff',
  '#3a2160', '#6b3fa0', '#a46ad9', '#e3a6f5',
  '#5c3a24', '#8f5c38', '#c99263', '#f2c9a0',
];

// The 16 basic HTML colour keywords.
const CLASSIC = [
  '#000000', '#808080', '#c0c0c0', '#ffffff',
  '#800000', '#ff0000', '#808000', '#ffff00',
  '#008000', '#00ff00', '#008080', '#00ffff',
  '#000080', '#0000ff', '#800080', '#ff00ff',
];

const EARTH = [
  [20, 0.45], [32, 0.5], [46, 0.45], [78, 0.3], [100, 0.25], [10, 0.55],
].flatMap(([h, s]) => [0.18, 0.34, 0.52, 0.72].map((l) => hslToHex(h, s, l)));

const PASTEL = Array.from({ length: 24 }, (_, i) => hslToHex(i * 15, 0.7, i % 2 ? 0.78 : 0.86));

const GRAYS = Array.from({ length: 16 }, (_, i) => {
  const v = Math.round((i * 255) / 15);
  return rgbToHex(v, v, v);
});

export const PALETTES = [
  { id: 'spectrum', name: 'Spectrum', ramps: SPECTRUM_RAMPS, colors: SPECTRUM_RAMPS.flat() },
  { id: 'retro', name: 'Retro 32', columns: 8, colors: RETRO },
  { id: 'classic', name: 'Classic 16', columns: 8, colors: CLASSIC },
  { id: 'earth', name: 'Earth 24', columns: 8, colors: EARTH },
  { id: 'pastel', name: 'Pastel 24', columns: 8, colors: PASTEL },
  { id: 'grays', name: 'Grays 16', columns: 8, colors: GRAYS },
];

export const CUSTOM_PALETTE_ID = 'custom';
export const MAX_CUSTOM_COLORS = 64;
export const MAX_RECENT_COLORS = 12;

export function getPalette(id, customColors = []) {
  if (id === CUSTOM_PALETTE_ID) {
    return { id, name: 'Custom', columns: 8, colors: customColors };
  }
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}
