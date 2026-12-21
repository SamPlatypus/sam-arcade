// Local persistence (works fully offline). The drawing and preferences are
// kept in localStorage; a 256x256 canvas is ~350 KB encoded, well within quota.

import { PixelDoc } from './core/pixel-doc.js';

const DOC_KEY = 'pixeldraw.doc.v1';
const SETTINGS_KEY = 'pixeldraw.settings.v1';

function storage() {
  try {
    const s = window.localStorage;
    const probe = '__pd_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null; // private mode / blocked storage: app still works, just no autosave
  }
}

const store = storage();

export const storageAvailable = !!store;

export function bytesToBase64(bytes) {
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function saveDoc(doc) {
  if (!store) return false;
  try {
    store.setItem(DOC_KEY, JSON.stringify({
      v: 1,
      w: doc.width,
      h: doc.height,
      px: bytesToBase64(doc.toBytes()),
      t: Date.now(),
    }));
    return true;
  } catch (err) {
    console.warn('Pixel Draw: could not save drawing', err);
    return false;
  }
}

export function loadDoc() {
  if (!store) return null;
  try {
    const raw = store.getItem(DOC_KEY);
    if (!raw) return null;
    const { w, h, px } = JSON.parse(raw);
    return PixelDoc.fromBytes(w, h, base64ToBytes(px));
  } catch (err) {
    console.warn('Pixel Draw: saved drawing unreadable, starting fresh', err);
    return null;
  }
}

export function saveSettings(settings) {
  if (!store) return;
  try {
    store.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch { /* quota: settings are small, ignore */ }
}

export function loadSettings() {
  if (!store) return {};
  try {
    return JSON.parse(store.getItem(SETTINGS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}
