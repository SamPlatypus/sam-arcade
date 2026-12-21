// View state ↔ URL hash, so any view can be bookmarked, shared or
// restored after the app is closed.

import { parseYMD, toYMD, presetById } from './lib/dates.js';

export const DEFAULT_STATE = Object.freeze({
  range: { preset: '30d' },
  compare: 'prev',      // 'prev' | 'yoy' | 'off'
  gran: 'auto',         // 'auto' | 'day' | 'week' | 'month'
  apps: null,           // null = all, else array of ids
  platforms: null,
  split: 'app',         // 'app' | 'platform' | 'stream'
  revMetric: 'net',     // 'net' | 'gross'
  sort: { key: 'net', dir: 'desc' },
});

const COMPARE = ['prev', 'yoy', 'off'];
const GRANS = ['auto', 'day', 'week', 'month'];
const SPLITS = ['app', 'platform', 'stream'];
const METRICS = ['net', 'gross'];

export function cloneState(s) {
  return {
    ...s,
    range: { ...s.range },
    apps: s.apps ? [...s.apps] : null,
    platforms: s.platforms ? [...s.platforms] : null,
    sort: { ...s.sort },
  };
}

export function stateToHash(s) {
  const p = new URLSearchParams();
  p.set('r', s.range.preset === 'custom' ? `${toYMD(s.range.start)}~${toYMD(s.range.end)}` : s.range.preset);
  if (s.compare !== DEFAULT_STATE.compare) p.set('c', s.compare);
  if (s.gran !== DEFAULT_STATE.gran) p.set('g', s.gran);
  if (s.apps) p.set('a', s.apps.join(','));
  if (s.platforms) p.set('p', s.platforms.join(','));
  if (s.split !== DEFAULT_STATE.split) p.set('s', s.split);
  if (s.revMetric !== DEFAULT_STATE.revMetric) p.set('m', s.revMetric);
  if (s.sort.key !== 'net' || s.sort.dir !== 'desc') p.set('o', `${s.sort.key}.${s.sort.dir}`);
  return '#' + p.toString().replace(/%2C/g, ',').replace(/%7E/g, '~');
}

/** Parse a hash; unknown or malformed values fall back to `base`. */
export function stateFromHash(hash, base = DEFAULT_STATE) {
  const s = cloneState(base);
  const p = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const r = p.get('r');
  if (r) {
    if (presetById(r)) s.range = { preset: r };
    else {
      const [a, b] = r.split('~').map(parseYMD);
      if (a != null && b != null) s.range = { preset: 'custom', start: Math.min(a, b), end: Math.max(a, b) };
    }
  }
  const pick = (key, allowed, field) => { const v = p.get(key); if (v && allowed.includes(v)) s[field] = v; };
  pick('c', COMPARE, 'compare');
  pick('g', GRANS, 'gran');
  pick('s', SPLITS, 'split');
  pick('m', METRICS, 'revMetric');
  const list = (key) => {
    const v = p.get(key);
    return v ? v.split(',').map((x) => x.trim()).filter(Boolean) : null;
  };
  if (p.has('a')) s.apps = list('a');
  if (p.has('p')) s.platforms = list('p');
  const o = p.get('o');
  if (o) {
    const [key, dir] = o.split('.');
    if (key && (dir === 'asc' || dir === 'desc')) s.sort = { key, dir };
  }
  return s;
}

/** Drop filter ids that don't exist in the dataset (e.g. after an import). */
export function sanitizeState(s, ds) {
  const fix = (ids, dim) => {
    if (!ids) return null;
    const valid = ids.filter((id) => ds.dims[dim].some((d) => d.id === id));
    return valid.length && valid.length < ds.dims[dim].length ? valid : null;
  };
  return { ...s, apps: fix(s.apps, 'app'), platforms: fix(s.platforms, 'platform') };
}
