// Local persistence: settings, the last shape and the user's saved drawings.
// Everything lives in localStorage on the device — no network, no account.

const KEY_SETTINGS = 'fourierdraw.settings.v1';
const KEY_SESSION = 'fourierdraw.session.v1';
const KEY_DRAWINGS = 'fourierdraw.drawings.v1';
export const MAX_DRAWINGS = 24;

export const DEFAULT_SETTINGS = Object.freeze({
  circles: true,
  arms: true,
  trail: true,
  ghost: false,
  spectrum: true,
  trailLen: 'full',   // 'comet' | 'half' | 'full'
  order: 'size',      // 'size' | 'freq'
  glow: true,
  smooth: true,
  retrace: false,
});

export const DEFAULT_SESSION = Object.freeze({
  shapeId: 'heart',
  count: 24,
  speed: 1,
});

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Merge stored values over defaults, keeping only known keys of the same type. */
function merge(defaults, stored) {
  const out = { ...defaults };
  if (stored && typeof stored === 'object') {
    for (const k of Object.keys(defaults)) {
      if (k in stored && typeof stored[k] === typeof defaults[k]) out[k] = stored[k];
    }
  }
  return out;
}

export function loadSettings() {
  return merge(DEFAULT_SETTINGS, read(KEY_SETTINGS));
}

export function saveSettings(s) {
  write(KEY_SETTINGS, s);
}

export function loadSession() {
  return merge(DEFAULT_SESSION, read(KEY_SESSION));
}

export function saveSession(s) {
  write(KEY_SESSION, s);
}

/** Saved drawings: [{ id, name, created, retrace, strokes: [{ pts, closed }] }] */
export function loadDrawings() {
  const list = read(KEY_DRAWINGS);
  if (!Array.isArray(list)) return [];
  return list.filter((d) => d && typeof d.id === 'string' && Array.isArray(d.strokes)
    && d.strokes.every((s) => s && Array.isArray(s.pts) && s.pts.every(Number.isFinite)));
}

export function saveDrawings(list) {
  // If storage is full, drop the oldest drawings until it fits.
  let l = list.slice(0, MAX_DRAWINGS);
  while (!write(KEY_DRAWINGS, l) && l.length) l = l.slice(0, -1);
  return l;
}

/** Round coordinates so saved drawings stay small. */
export function compactStrokes(strokes, decimals = 4) {
  const f = 10 ** decimals;
  return strokes.map((s) => ({
    pts: s.pts.map((v) => Math.round(v * f) / f),
    closed: !!s.closed,
  }));
}
