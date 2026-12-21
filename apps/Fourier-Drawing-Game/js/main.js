// Fourier Draw — app controller: state, UI wiring, gestures and the frame loop.

import { PRESETS, presetSamples, findPreset } from './presets.js';
import { Figure, MAX_CIRCLES } from './figure.js';
import { Camera, clampZoom } from './camera.js';
import { Renderer, drawSpectrum, drawThumb, trailLength } from './renderer.js';
import { rainbowGradient, hueRgb, CHAIN_HUE_START } from './colors.js';
import { samplesFromStrokes, dedupe, smoothStroke, inkLength, bounds } from './path.js';
import * as store from './storage.js';

const BASE_PERIOD = 12;          // seconds per loop at 1×
const SPEED_MIN = 0.1, SPEED_MAX = 4;
const DOUBLE_TAP_MS = 300;
const TAP_SLOP = 9;              // px a finger may wander and still count as a tap

const $ = (id) => document.getElementById(id);
const els = {
  stage: $('stage'), topbar: $('topbar'), hud: $('hud'), hudName: $('hudName'),
  hudStats: $('hudStats'), hudFact: $('hudFact'), spectrum: $('spectrum'),
  hudSlotTop: $('hudSlotTop'), hudSlotSide: $('hudSlotSide'), panel: $('panel'),
  modePlay: $('modePlay'), modeDraw: $('modeDraw'), chips: $('chips'),
  scrub: $('scrub'), scrubFill: $('scrubFill'), scrubThumb: $('scrubThumb'),
  btnPlay: $('btnPlay'), terms: $('terms'), termsOut: $('termsOut'),
  termsMinus: $('termsMinus'), termsPlus: $('termsPlus'), btnGrow: $('btnGrow'),
  speed: $('speed'), speedOut: $('speedOut'), btnFollow: $('btnFollow'),
  btnHome: $('btnHome'), btnSettings: $('btnSettings'), btnInfo: $('btnInfo'),
  settingsSheet: $('settingsSheet'), infoSheet: $('infoSheet'), scrim: $('scrim'),
  drawHint: $('drawHint'), tapFlash: $('tapFlash'), toast: $('toast'),
  btnUndo: $('btnUndo'), btnClear: $('btnClear'), btnCancel: $('btnCancel'),
  btnSpin: $('btnSpin'), closeLine: $('closeLine'), closeRetrace: $('closeRetrace'),
  confirm: $('confirm'), confirmText: $('confirmText'), confirmYes: $('confirmYes'),
  confirmNo: $('confirmNo'), orderNote: $('orderNote'), btnResetSettings: $('btnResetSettings'),
};

const settings = store.loadSettings();
const session = store.loadSession();
let drawings = store.loadDrawings();
const drawingSamples = new Map();

const cam = new Camera();
const renderer = new Renderer(els.stage);
const sideLayout = window.matchMedia('(orientation: landscape) and (min-aspect-ratio: 4/3)');

const state = {
  fig: null,
  count: clampInt(session.count, 1, MAX_CIRCLES),
  speed: Math.min(SPEED_MAX, Math.max(SPEED_MIN, session.speed || 1)),
  playing: true,
  T: 0,              // time in loops, unwrapped
  trailFrom: 0,      // T when the trail last started
  mode: 'play',      // 'play' | 'draw'
  follow: false,
  followZoom: 4,
  followGlide: null, // { t, from: {cx, cy, zoom} } while easing into follow mode
  pendingChipScroll: null,
  grow: null,
  scrubbing: false,
  dirty: true,
  spectrumDirty: true,
  resumePlaying: true,
  dpr: 1,
  sketch: { strokes: [], current: null, pointerId: null },
};

function clampInt(v, lo, hi) {
  v = Math.round(Number(v));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;
}

const frac = (x) => x - Math.floor(x);

/* ------------------------------------------------------------------ */
/* Colour accents                                                      */
/* ------------------------------------------------------------------ */

function applyRainbowCss() {
  const root = document.documentElement.style;
  root.setProperty('--rainbow', rainbowGradient(9));
  const stops = [];
  for (let i = 0; i <= 12; i++) {
    const [r, g, b] = hueRgb(CHAIN_HUE_START + i * 30);
    stops.push(`rgb(${r},${g},${b})`);
  }
  root.setProperty('--rainbow-conic', `conic-gradient(${stops.join(',')})`);
}

/* ------------------------------------------------------------------ */
/* Slider mappings (both logarithmic so small values get room)         */
/* ------------------------------------------------------------------ */

const LOG_MAX = Math.log(MAX_CIRCLES);
const countFromPos = (pos) => Math.max(1, Math.round(Math.exp((pos / 1000) * LOG_MAX)));
const posFromCount = (c) => Math.round((1000 * Math.log(Math.max(1, c))) / LOG_MAX);
const SPEED_SPAN = Math.log(SPEED_MAX / SPEED_MIN);
function speedFromPos(pos) {
  const s = SPEED_MIN * Math.exp((pos / 1000) * SPEED_SPAN);
  return Math.abs(s - 1) < 0.06 ? 1 : s; // gentle snap to 1×
}
const posFromSpeed = (s) => Math.round((1000 * Math.log(s / SPEED_MIN)) / SPEED_SPAN);

function paintRange(input) {
  const p = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
  input.style.setProperty('--fill', `calc(12px + (100% - 24px) * ${p.toFixed(4)})`);
}

/* ------------------------------------------------------------------ */
/* Shapes                                                              */
/* ------------------------------------------------------------------ */

function samplesForDrawing(d) {
  if (!drawingSamples.has(d.id)) {
    drawingSamples.set(d.id, samplesFromStrokes(d.strokes, { retrace: !!d.retrace }));
  }
  return drawingSamples.get(d.id);
}

function drawingFact(d) {
  const n = d.strokes.length;
  const how = d.retrace ? ' traced there and back' : '';
  return `Your drawing: ${n} stroke${n === 1 ? '' : 's'}${how}. Slide the circles down to watch it simplify.`;
}

function selectShape(id, { restart = true } = {}) {
  let fig = null;
  const preset = findPreset(id);
  if (preset) {
    fig = new Figure({ id, name: preset.name, fact: preset.fact, samples: presetSamples(preset) });
  } else {
    const d = drawings.find((x) => x.id === id);
    const samples = d && samplesForDrawing(d);
    if (samples) fig = new Figure({ id, name: d.name, fact: drawingFact(d), samples, kind: 'drawing' });
  }
  if (!fig) return false;
  fig.setOrder(settings.order);
  fig.setCount(state.count);
  state.fig = fig;
  if (restart) {
    state.T = 0;
    state.trailFrom = 0;
  }
  session.shapeId = id;
  saveSessionSoon();
  markChips();
  updateHud();
  state.spectrumDirty = true;
  state.dirty = true;
  return true;
}

function makeChip({ id, name, samples, mine = false }) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = mine ? 'chip mine' : 'chip';
  b.dataset.id = id;
  b.setAttribute('role', 'listitem');
  b.setAttribute('aria-pressed', 'false');
  b.setAttribute('aria-label', mine ? `${name} (your drawing, long-press to delete)` : name);
  const c = document.createElement('canvas');
  c.className = 'thumb';
  const label = document.createElement('span');
  label.textContent = name;
  b.append(c, label);
  b.addEventListener('click', () => {
    if (state.fig && state.fig.id === id) {
      restartLoop();
    } else {
      selectShape(id);
    }
    if (!state.playing) setPlaying(true);
  });
  if (mine) attachLongPress(b, () => askDeleteDrawing(id));
  b._samples = samples;
  return b;
}

function buildChips() {
  els.chips.textContent = '';
  const draw = document.createElement('button');
  draw.type = 'button';
  draw.className = 'chip draw-chip';
  draw.setAttribute('role', 'listitem');
  draw.innerHTML = '<svg aria-hidden="true"><use href="#i-pencil"/></svg><span>Draw</span>';
  draw.setAttribute('aria-label', 'Draw your own shape');
  draw.addEventListener('click', enterDraw);
  els.chips.append(draw);
  for (const p of PRESETS) {
    els.chips.append(makeChip({ id: p.id, name: p.name, samples: presetSamples(p) }));
  }
  const mine = drawings.filter((d) => samplesForDrawing(d));
  if (mine.length) {
    const div = document.createElement('div');
    div.className = 'chip-divider';
    div.setAttribute('aria-hidden', 'true');
    els.chips.append(div);
    for (const d of mine) {
      els.chips.append(makeChip({ id: d.id, name: d.name, samples: samplesForDrawing(d), mine: true }));
    }
  }
  paintThumbs();
  markChips();
}

function paintThumbs() {
  for (const b of els.chips.querySelectorAll('.chip[data-id]')) {
    drawThumb(b.querySelector('canvas'), b._samples, state.dpr);
  }
}

function markChips() {
  const id = state.fig && state.fig.id;
  for (const b of els.chips.querySelectorAll('.chip[data-id]')) {
    b.setAttribute('aria-pressed', String(b.dataset.id === id));
  }
}

function scrollChipIntoView(id) {
  const b = els.chips.querySelector(`.chip[data-id="${CSS.escape(id)}"]`);
  if (b) b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

function restartLoop() {
  state.T = 0;
  state.trailFrom = 0;
  state.dirty = true;
}

/* ------------------------------------------------------------------ */
/* HUD                                                                 */
/* ------------------------------------------------------------------ */

function formatMatch(m) {
  const pct = m * 100;
  if (pct >= 99.95) return '100%';
  return `${pct >= 10 ? pct.toFixed(1) : pct.toFixed(2)}%`;
}

function updateHud() {
  const fig = state.fig;
  if (!fig) return;
  els.hudName.textContent = fig.name;
  const n = fig.count;
  els.hudStats.innerHTML = `<b>${n}</b> circle${n === 1 ? '' : 's'} · <b>${formatMatch(fig.match)}</b> match`;
  els.hudFact.textContent = fig.fact;
  els.termsOut.textContent = String(n);
}

function placeHud() {
  const slot = sideLayout.matches ? els.hudSlotSide : els.hudSlotTop;
  if (els.hud.parentElement !== slot) slot.append(els.hud);
  els.hud.classList.toggle('no-spectrum', !settings.spectrum);
  els.hud.hidden = state.mode === 'draw';
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

function setCount(c, { fromSlider = false } = {}) {
  state.count = clampInt(c, 1, MAX_CIRCLES);
  if (state.fig) state.fig.setCount(state.count);
  if (!fromSlider) els.terms.value = String(posFromCount(state.count));
  paintRange(els.terms);
  els.terms.setAttribute('aria-valuetext', `${state.count} circles`);
  updateHud();
  session.count = state.count;
  saveSessionSoon();
  state.spectrumDirty = true;
  state.dirty = true;
}

function nudgeCount(dir) {
  stopGrow();
  setCount(state.count + dir);
}

function setSpeed(s, { fromSlider = false } = {}) {
  state.speed = Math.min(SPEED_MAX, Math.max(SPEED_MIN, s));
  if (!fromSlider) els.speed.value = String(posFromSpeed(state.speed));
  paintRange(els.speed);
  const txt = state.speed < 0.995 ? state.speed.toFixed(2) : state.speed.toFixed(1);
  els.speedOut.textContent = `${txt}×`;
  els.speed.setAttribute('aria-valuetext', `${txt} times`);
  session.speed = state.speed;
  saveSessionSoon();
}

function setPlaying(on, { flash = false } = {}) {
  state.playing = on;
  const icon = on ? '#i-pause' : '#i-play';
  els.btnPlay.querySelector('use').setAttribute('href', icon);
  els.btnPlay.setAttribute('aria-label', on ? 'Pause' : 'Play');
  if (flash) {
    els.tapFlash.querySelector('use').setAttribute('href', on ? '#i-play' : '#i-pause');
    els.tapFlash.classList.remove('show');
    void els.tapFlash.offsetWidth; // restart the animation
    els.tapFlash.classList.add('show');
  }
  state.dirty = true;
}

function toggleGrow() {
  if (state.grow) {
    stopGrow();
    return;
  }
  const max = state.fig ? state.fig.maxCount : MAX_CIRCLES;
  const target = state.count >= 4 ? state.count : Math.min(100, max);
  state.grow = { target, value: 1 };
  setCount(1);
  els.btnGrow.setAttribute('aria-pressed', 'true');
  if (!state.playing) setPlaying(true);
}

function stepGrow(dt) {
  const g = state.grow;
  g.value += dt * (0.9 + g.value * 0.45);
  const c = Math.min(g.target, Math.floor(g.value));
  if (c !== state.count) setCount(c);
  if (c >= g.target) stopGrow();
}

function stopGrow() {
  if (!state.grow) return;
  state.grow = null;
  els.btnGrow.setAttribute('aria-pressed', 'false');
}

function setFollow(on) {
  if (state.follow === on) return;
  state.follow = on;
  els.btnFollow.setAttribute('aria-pressed', String(on));
  if (on) {
    state.followZoom = clampZoom(Math.max(state.followZoom, 2));
    state.followGlide = { t: 0, from: { cx: cam.cx, cy: cam.cy, zoom: cam.zoom } };
    toast('Following the pen — pinch to zoom');
  } else {
    state.followGlide = null;
    cam.reset();
  }
  updateHomeButton();
  state.dirty = true;
}

function resetView() {
  setFollow(false);
  cam.reset();
  state.dirty = true;
}

let homeShown = false;
function updateHomeButton() {
  const show = state.mode === 'play' && (state.follow || !cam.isHome());
  if (show !== homeShown) {
    homeShown = show;
    els.btnHome.hidden = !show;
  }
}

/** Hold-to-repeat for the ± buttons. */
function attachRepeat(btn, fn) {
  let timer = null;
  let delay = 0;
  const tick = () => {
    fn();
    delay = Math.max(40, delay * 0.8);
    timer = setTimeout(tick, delay);
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.setPointerCapture?.(e.pointerId);
    fn();
    delay = 380;
    timer = setTimeout(tick, delay);
  });
  const stop = () => {
    clearTimeout(timer);
    timer = null;
  };
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('lostpointercapture', stop);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fn();
    }
  });
}

function attachLongPress(el, fn) {
  let timer = null, sx = 0, sy = 0, fired = false;
  const cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  el.addEventListener('pointerdown', (e) => {
    fired = false;
    sx = e.clientX;
    sy = e.clientY;
    cancel();
    timer = setTimeout(() => {
      fired = true;
      fn();
    }, 550);
  });
  el.addEventListener('pointermove', (e) => {
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel();
  });
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('pointerleave', cancel);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('click', (e) => {
    if (fired) {
      fired = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
}

/* ------------------------------------------------------------------ */
/* Back-button aware layers (sheets, draw mode)                        */
/* ------------------------------------------------------------------ */

const layers = [];
function pushLayer(name, close) {
  layers.push({ name, close });
  history.pushState({ layer: name, depth: layers.length }, '');
}
function popLayer(name) {
  const top = layers[layers.length - 1];
  if (top && top.name === name) history.back();
}
window.addEventListener('popstate', () => {
  const top = layers.pop();
  if (top) top.close();
});

/* ------------------------------------------------------------------ */
/* Sheets, confirm, toast                                              */
/* ------------------------------------------------------------------ */

let openSheetEl = null;
let sheetTimer = null;

function openSheet(sheet) {
  if (openSheetEl) return;
  clearTimeout(sheetTimer);
  openSheetEl = sheet;
  sheet.hidden = false;
  els.scrim.hidden = false;
  requestAnimationFrame(() => {
    sheet.classList.add('open');
    els.scrim.classList.add('open');
  });
  pushLayer('sheet', () => closeSheetNow());
  const first = sheet.querySelector('[data-close]');
  if (first) first.focus({ preventScroll: true });
}

function closeSheetNow() {
  const sheet = openSheetEl;
  if (!sheet) return;
  openSheetEl = null;
  sheet.classList.remove('open');
  els.scrim.classList.remove('open');
  sheetTimer = setTimeout(() => {
    sheet.hidden = true;
    els.scrim.hidden = true;
  }, 260);
}

let confirmResolve = null;
function confirmBox(text, yes = 'Delete') {
  els.confirmText.textContent = text;
  els.confirmYes.textContent = yes;
  els.confirm.hidden = false;
  els.scrim.hidden = false;
  els.scrim.classList.add('open');
  els.confirmNo.focus({ preventScroll: true });
  return new Promise((resolve) => {
    confirmResolve = resolve;
  });
}

function finishConfirm(answer) {
  els.confirm.hidden = true;
  if (!openSheetEl) {
    els.scrim.classList.remove('open');
    els.scrim.hidden = true;
  }
  const r = confirmResolve;
  confirmResolve = null;
  if (r) r(answer);
}

let toastTimer = null;
function toast(msg, ms = 2400) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), ms);
}

async function askDeleteDrawing(id) {
  const d = drawings.find((x) => x.id === id);
  if (!d) return;
  if (navigator.vibrate) navigator.vibrate(12);
  const ok = await confirmBox(`Delete “${d.name}”?`);
  if (!ok) return;
  drawings = store.saveDrawings(drawings.filter((x) => x.id !== id));
  drawingSamples.delete(id);
  if (state.fig && state.fig.id === id) selectShape('heart');
  buildChips();
  toast('Drawing deleted');
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

function syncSettingsUi() {
  for (const input of document.querySelectorAll('[data-setting]')) {
    input.checked = !!settings[input.dataset.setting];
  }
  for (const group of document.querySelectorAll('[data-choice]')) {
    const key = group.dataset.choice;
    for (const b of group.querySelectorAll('[data-value]')) {
      b.setAttribute('aria-pressed', String(b.dataset.value === settings[key]));
    }
  }
  els.closeLine.setAttribute('aria-pressed', String(!settings.retrace));
  els.closeRetrace.setAttribute('aria-pressed', String(settings.retrace));
  els.orderNote.textContent = settings.order === 'size'
    ? 'Biggest first gives the closest match for any number of circles.'
    : 'Slowest first is the classic textbook order: speeds ±1, ±2, ±3…';
}

function applySetting(key) {
  store.saveSettings(settings);
  if (key === 'order' && state.fig) {
    state.fig.setOrder(settings.order);
    state.fig.setCount(state.count);
    updateHud();
    state.spectrumDirty = true;
  }
  if (key === 'spectrum') {
    placeHud();
    scheduleLayout();
    state.spectrumDirty = true;
  }
  if (key === 'trailLen') state.trailFrom = Math.min(state.trailFrom, state.T);
  syncSettingsUi();
  state.dirty = true;
}

function bindSettings() {
  for (const input of document.querySelectorAll('[data-setting]')) {
    input.addEventListener('change', () => {
      settings[input.dataset.setting] = input.checked;
      applySetting(input.dataset.setting);
    });
  }
  for (const group of document.querySelectorAll('[data-choice]')) {
    const key = group.dataset.choice;
    group.addEventListener('click', (e) => {
      const b = e.target.closest('[data-value]');
      if (!b) return;
      settings[key] = b.dataset.value;
      applySetting(key);
    });
  }
  els.closeLine.addEventListener('click', () => {
    settings.retrace = false;
    applySetting('retrace');
  });
  els.closeRetrace.addEventListener('click', () => {
    settings.retrace = true;
    applySetting('retrace');
  });
  els.btnResetSettings.addEventListener('click', () => {
    Object.assign(settings, store.DEFAULT_SETTINGS);
    for (const k of Object.keys(settings)) applySetting(k);
    toast('Settings reset');
  });
}

/* ------------------------------------------------------------------ */
/* Draw mode                                                           */
/* ------------------------------------------------------------------ */

function enterDraw() {
  if (state.mode === 'draw') return;
  stopGrow();
  setFollow(false);
  state.resumePlaying = state.playing;
  state.playing = false;
  state.mode = 'draw';
  els.modePlay.hidden = true;
  els.modeDraw.hidden = false;
  els.btnFollow.hidden = true;
  updateHomeButton();
  els.drawHint.hidden = state.sketch.strokes.length > 0;
  placeHud();
  layoutNow();
  cam.reset(true);
  updateDrawButtons();
  pushLayer('draw', exitDrawNow);
  state.dirty = true;
}

function exitDrawNow() {
  if (state.mode !== 'draw') return;
  state.mode = 'play';
  state.sketch.current = null;
  state.sketch.pointerId = null;
  els.modePlay.hidden = false;
  els.modeDraw.hidden = true;
  els.btnFollow.hidden = false;
  els.drawHint.hidden = true;
  placeHud();
  layoutNow();
  cam.reset(true);
  setPlaying(state.resumePlaying);
  paintThumbs();
  updateHomeButton();
  if (state.pendingChipScroll) {
    const id = state.pendingChipScroll;
    state.pendingChipScroll = null;
    requestAnimationFrame(() => scrollChipIntoView(id));
  }
  state.spectrumDirty = true;
  state.dirty = true;
}

function updateDrawButtons() {
  const has = state.sketch.strokes.length > 0;
  els.btnUndo.disabled = !has;
  els.btnClear.disabled = !has;
  els.btnSpin.disabled = !has;
}

function sketchDown(e) {
  if (state.sketch.pointerId !== null || !e.isPrimary) return;
  state.sketch.pointerId = e.pointerId;
  const [x, y] = cam.toWorld(e.clientX, e.clientY);
  state.sketch.current = [x, y];
  els.drawHint.hidden = true;
  state.dirty = true;
}

function sketchMove(e) {
  if (e.pointerId !== state.sketch.pointerId || !state.sketch.current) return;
  const cur = state.sketch.current;
  const list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
  const evs = list.length ? list : [e];
  const minD = 1.2 / cam.scale;
  for (const ev of evs) {
    const [x, y] = cam.toWorld(ev.clientX, ev.clientY);
    const dx = x - cur[cur.length - 2], dy = y - cur[cur.length - 1];
    if (dx * dx + dy * dy >= minD * minD) cur.push(x, y);
  }
  state.dirty = true;
}

function sketchUp(e) {
  if (e.pointerId !== state.sketch.pointerId) return;
  state.sketch.pointerId = null;
  const cur = state.sketch.current;
  state.sketch.current = null;
  if (cur && cur.length >= 4) state.sketch.strokes.push({ pts: cur });
  updateDrawButtons();
  state.dirty = true;
}

function nextDrawingNumber() {
  let n = 0;
  for (const d of drawings) {
    const m = /^Drawing (\d+)$/.exec(d.name);
    if (m) n = Math.max(n, Number(m[1]));
  }
  return n + 1;
}

function spin() {
  const strokes = state.sketch.strokes;
  if (!strokes.length || inkLength(strokes) < 0.2) {
    toast('Draw a little more first');
    return;
  }
  const minDist = 1.5 / cam.base;
  const processed = strokes
    .map((s) => {
      let p = dedupe(s.pts, minDist);
      if (settings.smooth && p.length >= 6) p = smoothStroke(p, 2, false);
      return { pts: p, closed: false };
    })
    .filter((s) => s.pts.length >= 4);
  if (!processed.length) {
    toast('Draw a little more first');
    return;
  }
  // A single stroke that ends near where it began is meant to be closed.
  if (processed.length === 1) {
    const p = processed[0].pts;
    const b = bounds(p);
    const gap = Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]);
    if (gap < 0.15 * Math.max(b.w, b.h)) processed[0].closed = true;
  }
  const retrace = settings.retrace && !(processed.length === 1 && processed[0].closed);
  const d = {
    id: `d${Date.now().toString(36)}`,
    name: `Drawing ${nextDrawingNumber()}`,
    created: Date.now(),
    retrace,
    strokes: store.compactStrokes(processed),
  };
  if (!samplesForDrawing(d)) {
    toast('That shape is too small — try a bigger one');
    return;
  }
  drawings = store.saveDrawings([d, ...drawings]);
  state.sketch.strokes = [];
  buildChips();
  state.resumePlaying = true;
  state.pendingChipScroll = d.id;
  popLayer('draw');
  selectShape(d.id);
  toast('Saved to your drawings');
}

/* ------------------------------------------------------------------ */
/* Canvas gestures                                                     */
/* ------------------------------------------------------------------ */

const pointers = new Map();
let gesture = null;
let lastTap = { t: 0, x: 0, y: 0 };
let tapTimer = null;

function pinchInfo() {
  const [a, b] = [...pointers.values()];
  return {
    d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    mx: (a.x + b.x) / 2,
    my: (a.y + b.y) / 2,
  };
}

function onStageDown(e) {
  try {
    els.stage.setPointerCapture(e.pointerId);
  } catch { /* ignore */ }
  if (state.mode === 'draw') {
    sketchDown(e);
    return;
  }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp });
  if (pointers.size === 1) {
    gesture = { type: 'maybeTap' };
  } else if (pointers.size === 2) {
    gesture = { type: 'pinch', ...pinchInfo() };
  } else {
    gesture = { type: 'none' };
  }
}

function onStageMove(e) {
  if (state.mode === 'draw') {
    sketchMove(e);
    return;
  }
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const px = p.x, py = p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  if (!gesture) return;
  if (gesture.type === 'maybeTap' && Math.hypot(p.x - p.x0, p.y - p.y0) > TAP_SLOP) {
    gesture = { type: 'pan' };
    if (state.follow) setFollow(false);
  }
  if (gesture.type === 'pan') {
    cam.panBy(p.x - px, p.y - py);
    state.dirty = true;
  } else if (gesture.type === 'pinch' && pointers.size === 2) {
    const now = pinchInfo();
    const factor = now.d / gesture.d;
    if (state.follow) {
      state.followZoom = clampZoom(state.followZoom * factor);
      if (state.followGlide) state.followGlide.from.zoom = clampZoom(state.followGlide.from.zoom * factor);
    } else {
      cam.panBy(now.mx - gesture.mx, now.my - gesture.my);
      cam.zoomAt(now.mx, now.my, factor);
    }
    Object.assign(gesture, now);
    state.dirty = true;
  }
  updateHomeButton();
}

function onStageUp(e) {
  if (state.mode === 'draw') {
    sketchUp(e);
    return;
  }
  const p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (!p) return;
  if (gesture && gesture.type === 'maybeTap' && e.type === 'pointerup' && pointers.size === 0
      && e.timeStamp - p.t0 < 400) {
    handleTap(e.clientX, e.clientY, e.timeStamp);
  }
  if (pointers.size === 0) gesture = null;
  else if (gesture && gesture.type === 'pinch') gesture = { type: 'none' };
}

function handleTap(x, y, t) {
  if (t - lastTap.t < DOUBLE_TAP_MS && Math.hypot(x - lastTap.x, y - lastTap.y) < 40) {
    clearTimeout(tapTimer);
    lastTap.t = 0;
    resetView();
    return;
  }
  lastTap = { t, x, y };
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => setPlaying(!state.playing, { flash: true }), DOUBLE_TAP_MS - 40);
}

function onWheel(e) {
  if (state.mode !== 'play') return;
  e.preventDefault();
  const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016));
  if (state.follow) {
    state.followZoom = clampZoom(state.followZoom * factor);
  } else {
    cam.zoomAt(e.clientX, e.clientY, factor);
  }
  updateHomeButton();
  state.dirty = true;
}

/* ------------------------------------------------------------------ */
/* Scrub bar                                                           */
/* ------------------------------------------------------------------ */

let scrubW = 1;
let lastScrubT = -1;

function seekFromEvent(e) {
  const r = els.scrub.getBoundingClientRect();
  const f = Math.min(0.99999, Math.max(0, (e.clientX - r.left - 4) / Math.max(1, r.width - 8)));
  seekTo(f);
}

function seekTo(f) {
  const T = Math.floor(state.T) + f;
  if (T < state.trailFrom) state.trailFrom = T;
  state.T = T;
  state.dirty = true;
}

function updateScrub() {
  const t = frac(state.T);
  if (Math.abs(t - lastScrubT) < 1e-4) return;
  lastScrubT = t;
  els.scrubFill.style.transform = `scaleX(${t.toFixed(4)})`;
  els.scrubThumb.style.transform = `translateX(${(4 + t * (scrubW - 8)).toFixed(1)}px)`;
  els.scrub.setAttribute('aria-valuenow', String(Math.round(t * 100)));
}

function bindScrub() {
  els.scrub.addEventListener('pointerdown', (e) => {
    els.scrub.setPointerCapture(e.pointerId);
    state.scrubbing = true;
    els.scrub.classList.add('dragging');
    seekFromEvent(e);
  });
  els.scrub.addEventListener('pointermove', (e) => {
    if (state.scrubbing) seekFromEvent(e);
  });
  const end = () => {
    state.scrubbing = false;
    els.scrub.classList.remove('dragging');
  };
  els.scrub.addEventListener('pointerup', end);
  els.scrub.addEventListener('pointercancel', end);
  els.scrub.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    if (e.key === 'ArrowRight') seekTo(Math.min(0.99999, frac(state.T) + step));
    else if (e.key === 'ArrowLeft') seekTo(Math.max(0, frac(state.T) - step));
    else return;
    e.preventDefault();
  });
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

let layoutQueued = false;
function scheduleLayout() {
  if (layoutQueued) return;
  layoutQueued = true;
  requestAnimationFrame(() => {
    layoutQueued = false;
    layoutNow();
  });
}

function layoutNow() {
  const w = document.documentElement.clientWidth || window.innerWidth;
  const h = document.documentElement.clientHeight || window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const dprChanged = dpr !== state.dpr;
  state.dpr = dpr;
  renderer.resize(w, h, dpr);
  placeHud();

  const side = sideLayout.matches;
  const top = els.topbar.getBoundingClientRect().bottom;
  const panel = els.panel.getBoundingClientRect();
  let x = 0, y = top, vw = w, vh;
  if (side) {
    vw = panel.left;
    vh = h - top - 10;
  } else {
    if (!els.hud.hidden) y = Math.max(top, els.hud.getBoundingClientRect().bottom + 6);
    vh = panel.top - y - 6;
  }
  cam.setView(x, y, vw, Math.max(60, vh));

  const cx = x + vw / 2, cy = y + Math.max(60, vh) / 2;
  for (const el of [els.drawHint, els.tapFlash]) {
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
  }
  scrubW = els.scrub.clientWidth || scrubW;
  lastScrubT = -1;
  updateScrub();
  if (dprChanged) paintThumbs();
  state.spectrumDirty = true;
  state.dirty = true;
}

/* ------------------------------------------------------------------ */
/* Frame loop                                                          */
/* ------------------------------------------------------------------ */

let lastFrame = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;

  if (state.mode === 'play' && state.fig) {
    if (state.playing && !state.scrubbing) {
      state.T += (dt * state.speed) / BASE_PERIOD;
      state.dirty = true;
    }
    if (state.grow) stepGrow(dt);
    if (state.follow) {
      // Glide in, then lock exactly onto the pen so the tiny circles stay centred.
      const j = state.fig.chainAt(frac(state.T));
      const k = 2 * state.fig.count;
      const g = state.followGlide;
      let e = 1;
      if (g) {
        g.t = Math.min(1, g.t + dt / 0.8);
        e = g.t * g.t * (3 - 2 * g.t);
        if (g.t >= 1) state.followGlide = null;
      }
      const from = g ? g.from : { cx: j[k], cy: j[k + 1], zoom: state.followZoom };
      const z = Math.exp(Math.log(from.zoom) + (Math.log(state.followZoom) - Math.log(from.zoom)) * e);
      cam.set(from.cx + (j[k] - from.cx) * e, from.cy + (j[k + 1] - from.cy) * e, z);
      state.dirty = true;
    }
  }
  if (!state.follow && cam.step(dt, 7)) {
    state.dirty = true;
    updateHomeButton();
  }

  if (state.spectrumDirty && state.mode === 'play') {
    state.spectrumDirty = false;
    if (settings.spectrum) drawSpectrum(els.spectrum, state.fig, state.dpr);
  }

  if (state.dirty) {
    state.dirty = false;
    if (state.mode === 'draw') {
      renderer.sketch({
        cam,
        strokes: state.sketch.strokes,
        current: state.sketch.current,
        retrace: settings.retrace,
      });
    } else {
      const L = trailLength(settings);
      const coverage = Math.min(L, Math.max(0, state.T - state.trailFrom));
      renderer.scene({ fig: state.fig, cam, T: state.T, coverage, settings });
      updateScrub();
    }
  }
  requestAnimationFrame(frame);
}

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

let saveTimer = null;
function saveSessionSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => store.saveSession(session), 400);
}

/* ------------------------------------------------------------------ */
/* Wiring                                                              */
/* ------------------------------------------------------------------ */

function bindUi() {
  els.stage.addEventListener('pointerdown', onStageDown);
  els.stage.addEventListener('pointermove', onStageMove);
  els.stage.addEventListener('pointerup', onStageUp);
  els.stage.addEventListener('pointercancel', onStageUp);
  els.stage.addEventListener('wheel', onWheel, { passive: false });
  els.stage.addEventListener('contextmenu', (e) => e.preventDefault());

  els.btnPlay.addEventListener('click', () => setPlaying(!state.playing));
  els.terms.addEventListener('input', () => {
    stopGrow();
    setCount(countFromPos(Number(els.terms.value)), { fromSlider: true });
  });
  els.terms.addEventListener('change', () => setCount(state.count));
  attachRepeat(els.termsMinus, () => nudgeCount(-1));
  attachRepeat(els.termsPlus, () => nudgeCount(1));
  els.btnGrow.addEventListener('click', toggleGrow);
  els.speed.addEventListener('input', () => setSpeed(speedFromPos(Number(els.speed.value)), { fromSlider: true }));
  els.speed.addEventListener('change', () => setSpeed(state.speed));

  els.btnFollow.addEventListener('click', () => setFollow(!state.follow));
  els.btnHome.addEventListener('click', resetView);
  els.btnSettings.addEventListener('click', () => openSheet(els.settingsSheet));
  els.btnInfo.addEventListener('click', () => openSheet(els.infoSheet));
  els.scrim.addEventListener('click', () => {
    if (!els.confirm.hidden) finishConfirm(false);
    else popLayer('sheet');
  });
  for (const b of document.querySelectorAll('[data-close]')) {
    b.addEventListener('click', () => popLayer('sheet'));
  }
  els.confirmYes.addEventListener('click', () => finishConfirm(true));
  els.confirmNo.addEventListener('click', () => finishConfirm(false));

  els.btnUndo.addEventListener('click', () => {
    state.sketch.strokes.pop();
    updateDrawButtons();
    if (!state.sketch.strokes.length) els.drawHint.hidden = false;
    state.dirty = true;
  });
  els.btnClear.addEventListener('click', () => {
    state.sketch.strokes = [];
    updateDrawButtons();
    els.drawHint.hidden = false;
    state.dirty = true;
  });
  els.btnCancel.addEventListener('click', () => popLayer('draw'));
  els.btnSpin.addEventListener('click', spin);

  bindScrub();
  bindSettings();

  window.addEventListener('keydown', (e) => {
    if (e.target && /input|textarea/i.test(e.target.tagName) && e.target.type !== 'range') return;
    if (state.mode !== 'play' || openSheetEl || !els.confirm.hidden) return;
    if (e.key === ' ' && e.target === document.body) {
      e.preventDefault();
      setPlaying(!state.playing);
    } else if (e.key === '+' || e.key === '=') nudgeCount(1);
    else if (e.key === '-') nudgeCount(-1);
    else if (e.key === 'f') setFollow(!state.follow);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openSheetEl) popLayer('sheet');
  });

  window.addEventListener('resize', scheduleLayout);
  window.addEventListener('orientationchange', scheduleLayout);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleLayout);
  sideLayout.addEventListener?.('change', scheduleLayout);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(scheduleLayout);
    ro.observe(els.panel);
    ro.observe(els.hud);
    ro.observe(els.topbar);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) store.saveSession(session);
    lastFrame = performance.now();
  });
}

function registerServiceWorker() {
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (native || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline cache is optional */ });
  });
}

function init() {
  applyRainbowCss();
  bindUi();
  syncSettingsUi();
  setSpeed(state.speed);
  els.terms.value = String(posFromCount(state.count));
  paintRange(els.terms);
  layoutNow();
  buildChips();
  if (!selectShape(session.shapeId)) selectShape('heart');
  setCount(state.count);
  setPlaying(true);
  requestAnimationFrame(() => {
    layoutNow();
    scrollChipIntoView(state.fig.id);
  });
  requestAnimationFrame(frame);
  registerServiceWorker();
  // Exposed for automated tests and curious console users.
  window.fourierDraw = { state, cam, settings, selectShape, setCount, setPlaying, PRESETS };
}

init();
