// Application controller: owns the document, history, view and settings,
// turns pointer input into tool actions, and keeps the UI in sync.

import { PixelDoc, resizeData } from './core/pixel-doc.js';
import { History, Transaction, SnapshotEntry } from './core/history.js';
import { Stroke, fillWithSymmetry } from './core/tools.js';
import { hexToPacked, packedToHex, normalizeHex, TRANSPARENT } from './core/color.js';
import { getPalette, PALETTES, CUSTOM_PALETTE_ID, MAX_RECENT_COLORS, MAX_CUSTOM_COLORS } from './core/palettes.js';
import { Viewport } from './view/viewport.js';
import { Renderer } from './view/renderer.js';
import { PointerInput } from './input/pointer.js';
import { hydrateIcons, icon } from './ui/icons.js';
import { hydratePixelText, setPixelText } from './ui/pixel-font.js';
import { confirmDialog, isAnyDialogOpen } from './ui/dialogs.js';
import { toast } from './ui/toast.js';
import { ColorSheet } from './ui/color-sheet.js';
import { ResizeDialog } from './ui/resize-dialog.js';
import { ExportDialog } from './ui/export-dialog.js';
import { HelpDialog } from './ui/help-dialog.js';
import * as storage from './storage.js';

const TOOLS = ['pencil', 'eraser', 'fill', 'picker'];
const PAINT_TOOLS = ['pencil', 'fill'];
const STRIP_RECENT = 6;
const LANDSCAPE_QUERY = '(orientation: landscape) and (max-height: 560px)';

const DEFAULTS = {
  tool: 'pencil',
  color: '#000000',
  size: 1,
  mirrorX: false,
  mirrorY: false,
  pixelPerfect: true,
  fillMode: 'area',
  grid: true,
  paletteId: 'spectrum',
  recent: [],
  custom: [],
  exportScale: 16,
  exportBg: 'none',
};

function sanitizeSettings(raw) {
  const s = { ...DEFAULTS, ...raw };
  if (!TOOLS.includes(s.tool)) s.tool = DEFAULTS.tool;
  s.color = normalizeHex(s.color) || DEFAULTS.color;
  s.size = Math.min(4, Math.max(1, Number(s.size) | 0 || 1));
  s.fillMode = s.fillMode === 'all' ? 'all' : 'area';
  for (const k of ['mirrorX', 'mirrorY', 'pixelPerfect', 'grid']) s[k] = !!s[k];
  const validPalette = s.paletteId === CUSTOM_PALETTE_ID || PALETTES.some((p) => p.id === s.paletteId);
  if (!validPalette) s.paletteId = DEFAULTS.paletteId;
  const hexList = (list, max) => [...new Set((Array.isArray(list) ? list : []).map(normalizeHex).filter(Boolean))].slice(0, max);
  s.recent = hexList(s.recent, MAX_RECENT_COLORS);
  s.custom = hexList(s.custom, MAX_CUSTOM_COLORS);
  if (!['none', '#ffffff', '#000000'].includes(s.exportBg)) s.exportBg = 'none';
  return s;
}

const $ = (sel) => document.querySelector(sel);

export class App {
  constructor() {
    this.root = $('#app');
    this.settings = sanitizeSettings(storage.loadSettings());
    const saved = storage.loadDoc();
    this.firstRun = !saved;
    this.doc = saved ?? new PixelDoc(16, 16);
    this.history = new History();
    this.packed = hexToPacked(this.settings.color);
    this.lastPaintTool = PAINT_TOOLS.includes(this.settings.tool) ? this.settings.tool : 'pencil';
    this.installPrompt = null;
    this.saveTimer = 0;
    this.settingsTimer = 0;
    this.docDirty = false;
    this.warnedSave = false;
    this.hoverCell = null;

    hydrateIcons();
    hydratePixelText();

    this.stage = $('#stage');
    this.canvas = $('#canvas');
    this.vp = new Viewport();
    this.vp.setDoc(this.doc.width, this.doc.height);
    this.renderer = new Renderer(this.canvas, this.vp);
    this.renderer.bind(this.doc);
    this.input = new PointerInput(this.canvas, this.vp, this);

    this.colorSheet = new ColorSheet(this);
    this.resizeDialog = new ResizeDialog(this);
    this.exportDialog = new ExportDialog(this);
    this.helpDialog = new HelpDialog(this);

    this.landscape = matchMedia(LANDSCAPE_QUERY);
    this.landscape.addEventListener?.('change', () => this.renderStrip());

    this.bindUI();
    this.bindKeys();
    this.bindLifecycle();
    this.observeStage();
    this.history.onChange(() => this.refreshHistoryButtons());

    this.renderStrip();
    this.syncAll();

    if (this.firstRun) {
      setTimeout(() => toast('Tap to draw · pinch to zoom · 2-finger tap to undo', { duration: 4200 }), 400);
    }
  }

  get color() {
    return this.settings.color;
  }

  // ------------------------------------------------------------------
  // Tool actions (called by PointerInput)
  // ------------------------------------------------------------------

  beginAction(cell, { erase = false, alt = false } = {}) {
    let tool = this.settings.tool;
    if (erase) tool = 'eraser';
    if (alt) tool = 'picker';
    const startedAt = performance.now();
    const action = (impl) => Object.assign(impl, { get age() { return performance.now() - startedAt; } });

    if (tool === 'pencil' || tool === 'eraser') {
      const s = this.settings;
      const stroke = new Stroke(this.doc, {
        color: tool === 'eraser' ? TRANSPARENT : this.packed,
        size: s.size,
        mirrorX: s.mirrorX,
        mirrorY: s.mirrorY,
        pixelPerfect: s.pixelPerfect,
        label: tool === 'eraser' ? 'Erase' : 'Draw',
      });
      stroke.begin(cell.x, cell.y);
      this.renderer.markDirty(stroke.takeDirty());
      if (tool === 'pencil') this.noteColorUsed(s.color);
      return action({
        move: (c) => {
          stroke.moveTo(c.x, c.y);
          this.renderer.markDirty(stroke.takeDirty());
        },
        end: () => this.commit(stroke.commit()),
        cancel: () => this.renderer.markDirty(stroke.cancel()),
      });
    }

    if (tool === 'fill') {
      const tx = new Transaction(this.doc, 'Fill');
      if (this.doc.inBounds(cell.x, cell.y)) {
        fillWithSymmetry(this.doc, cell.x, cell.y, this.packed, tx, {
          contiguous: this.settings.fillMode === 'area',
          mirrorX: this.settings.mirrorX,
          mirrorY: this.settings.mirrorY,
        });
        this.renderer.markDirty(tx.takeDirty());
        if (tx.touched) this.noteColorUsed(this.settings.color);
      }
      return action({
        move: () => {},
        end: () => this.commit(tx.commit()),
        cancel: () => this.renderer.markDirty(tx.rollback()),
      });
    }

    // Picker: live-sample while dragging, then hop back to the drawing tool.
    const before = this.settings.color;
    const returnTo = this.settings.tool === 'picker' ? this.toolBeforePicker || 'pencil' : this.settings.tool;
    let pickedTransparent = false;
    const sample = (c) => {
      if (!this.doc.inBounds(c.x, c.y)) return;
      const hex = packedToHex(this.doc.get(c.x, c.y));
      pickedTransparent = !hex;
      if (hex) this.setColor(hex, { fromPicker: true });
    };
    sample(cell);
    return action({
      move: sample,
      end: () => {
        if (pickedTransparent) {
          this.setTool('eraser');
          toast('Transparent pixel — switched to Eraser');
        } else if (this.settings.tool === 'picker') {
          this.setTool(returnTo === 'eraser' ? 'pencil' : returnTo);
        }
      },
      cancel: () => this.setColor(before, { fromPicker: true }),
    });
  }

  endAction(action) {
    action.end();
  }

  cancelAction(action) {
    action.cancel();
  }

  commit(entry) {
    if (!entry) return;
    this.history.push(entry);
    this.docChanged();
  }

  setHover(cell) {
    const s = this.settings;
    const prev = this.renderer.hover;
    if (!cell || !this.doc.inBounds(cell.x, cell.y)) {
      if (prev) {
        this.renderer.hover = null;
        this.renderer.request();
      }
      return;
    }
    const brush = s.tool === 'pencil' || s.tool === 'eraser';
    const next = {
      x: cell.x,
      y: cell.y,
      size: brush ? s.size : 1,
      color: s.tool === 'pencil' || s.tool === 'fill' ? s.color : null,
    };
    if (prev && prev.x === next.x && prev.y === next.y && prev.size === next.size && prev.color === next.color) return;
    this.renderer.hover = next;
    this.renderer.request();
  }

  showPosition(cell) {
    const el = $('#hud-pos');
    if (!cell || !this.doc.inBounds(cell.x, cell.y)) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.textContent = `${cell.x}, ${cell.y}`;
  }

  viewChanged() {
    this.renderer.request();
    this.updateZoomLabel();
  }

  // ------------------------------------------------------------------
  // Commands
  // ------------------------------------------------------------------

  undo({ viaGesture = false } = {}) {
    if (this.input.isBusy && !viaGesture) return;
    const r = this.history.undo(this.doc);
    if (!r) {
      if (viaGesture) toast('Nothing to undo');
      return;
    }
    this.afterHistoryStep(r);
    if (viaGesture) {
      buzz(12);
      toast(`Undo ${r.entry.label.toLowerCase()}`);
    }
  }

  redo({ viaGesture = false } = {}) {
    if (this.input.isBusy && !viaGesture) return;
    const r = this.history.redo(this.doc);
    if (!r) {
      if (viaGesture) toast('Nothing to redo');
      return;
    }
    this.afterHistoryStep(r);
    if (viaGesture) {
      buzz(12);
      toast(`Redo ${r.entry.label.toLowerCase()}`);
    }
  }

  afterHistoryStep(r) {
    if (r.resized) this.docResized();
    else if (r.bounds) this.renderer.markDirty(r.bounds);
    else this.renderer.markAllDirty();
    this.docChanged();
  }

  async clearCanvas() {
    if (this.doc.isEmpty()) {
      toast('Canvas is already empty');
      return;
    }
    const ok = await confirmDialog({
      title: 'Clear canvas?',
      message: 'Every pixel will be erased. You can undo this.',
      confirmLabel: 'Clear',
    });
    if (!ok) return;
    const tx = new Transaction(this.doc, 'Clear');
    const d = this.doc.data;
    for (let i = 0; i < d.length; i++) if (d[i] !== TRANSPARENT) tx.paint(i, TRANSPARENT);
    this.commit(tx.commit());
    this.renderer.markAllDirty();
    toast('Canvas cleared', { action: { label: 'Undo', run: () => this.undo() } });
  }

  resizeCanvas(w, h, opts) {
    const doc = this.doc;
    if (w === doc.width && h === doc.height) return;
    const before = doc.snapshot();
    const data = resizeData(doc, w, h, opts);
    doc.restore({ width: w, height: h, data });
    this.history.push(new SnapshotEntry('Resize', before, doc.snapshot()));
    this.docResized();
    this.docChanged();
    toast(`Canvas is now ${w}×${h}`, { action: { label: 'Undo', run: () => this.undo() } });
  }

  docResized() {
    this.vp.setDoc(this.doc.width, this.doc.height, { refit: true });
    this.renderer.majorEvery = Math.max(this.doc.width, this.doc.height) <= 12 ? 4 : 8;
    this.renderer.bind(this.doc);
    this.updateSizeLabel();
    this.updateZoomLabel();
  }

  fitView() {
    this.vp.fit();
    this.viewChanged();
  }

  // ------------------------------------------------------------------
  // Settings
  // ------------------------------------------------------------------

  updateSettings(patch) {
    Object.assign(this.settings, patch);
    this.saveSettingsSoon();
  }

  setTool(tool) {
    if (!TOOLS.includes(tool)) return;
    const prev = this.settings.tool;
    if (tool === 'picker' && prev !== 'picker') this.toolBeforePicker = prev;
    if (PAINT_TOOLS.includes(tool)) this.lastPaintTool = tool;
    this.updateSettings({ tool });
    this.syncTool();
    this.refreshHover();
  }

  setColor(hex, { fromPicker = false, source = '' } = {}) {
    const c = normalizeHex(hex);
    if (!c) return;
    const changed = c !== this.settings.color;
    this.settings.color = c;
    this.packed = hexToPacked(c);
    // Choosing a colour means you want to paint with it.
    const tool = this.settings.tool;
    if (tool === 'eraser' || (tool === 'picker' && !fromPicker)) this.setTool(this.lastPaintTool);
    this.syncColor();
    this.colorSheet.onColorChanged(c, source);
    this.refreshHover();
    if (changed) this.saveSettingsSoon();
  }

  setPalette(id) {
    this.updateSettings({ paletteId: id });
    this.renderStrip();
    this.colorSheet.renderGrid();
    $('#swatch-scroller').scrollTo({ left: 0, top: 0 });
  }

  noteColorUsed(hex) {
    const recent = this.settings.recent;
    if (recent[0] === hex) return;
    this.settings.recent = [hex, ...recent.filter((c) => c !== hex)].slice(0, MAX_RECENT_COLORS);
    this.renderRecentStrip();
    this.saveSettingsSoon();
  }

  addCustomColor(hex) {
    const list = this.settings.custom;
    if (list.includes(hex)) return false;
    this.settings.custom = [...list, hex].slice(-MAX_CUSTOM_COLORS);
    this.saveSettingsSoon();
    if (this.settings.paletteId === CUSTOM_PALETTE_ID) this.renderStrip();
    this.colorSheet.renderGrid();
    return true;
  }

  removeCustomColor(hex) {
    this.settings.custom = this.settings.custom.filter((c) => c !== hex);
    this.saveSettingsSoon();
    if (this.settings.paletteId === CUSTOM_PALETTE_ID) this.renderStrip();
    this.colorSheet.renderGrid();
  }

  afterColorSheetClosed() {
    this.syncColor();
  }

  toggleGrid() {
    this.updateSettings({ grid: !this.settings.grid });
    this.syncOptions();
  }

  setSize(n) {
    this.updateSettings({ size: Math.min(4, Math.max(1, n)) });
    this.syncOptions();
    this.refreshHover();
  }

  // ------------------------------------------------------------------
  // UI wiring
  // ------------------------------------------------------------------

  bindUI() {
    for (const btn of document.querySelectorAll('.tools [data-tool]')) {
      btn.addEventListener('click', () => this.setTool(btn.dataset.tool));
    }
    $('#btn-undo').addEventListener('click', () => this.undo());
    $('#btn-redo').addEventListener('click', () => this.redo());
    $('#btn-grid').addEventListener('click', () => this.toggleGrid());
    $('#btn-clear').addEventListener('click', () => this.clearCanvas());
    $('#btn-resize').addEventListener('click', () => this.resizeDialog.open());
    $('#btn-export').addEventListener('click', () => this.exportDialog.open());
    $('#btn-help').addEventListener('click', () => this.helpDialog.open());
    $('#btn-zoom').addEventListener('click', () => this.fitView());
    $('#btn-palette').addEventListener('click', () => this.colorSheet.open());
    $('#color-well').addEventListener('click', () => this.colorSheet.open());

    $('#opt-size').addEventListener('click', (e) => {
      const b = e.target.closest('[data-size]');
      if (b) this.setSize(Number(b.dataset.size));
    });
    $('#opt-fill').addEventListener('click', (e) => {
      const b = e.target.closest('[data-fill]');
      if (!b) return;
      this.updateSettings({ fillMode: b.dataset.fill });
      this.syncOptions();
    });
    $('#opt-mirror-x').addEventListener('click', () => {
      this.updateSettings({ mirrorX: !this.settings.mirrorX });
      this.syncOptions();
    });
    $('#opt-mirror-y').addEventListener('click', () => {
      this.updateSettings({ mirrorY: !this.settings.mirrorY });
      this.syncOptions();
    });
    $('#opt-perfect').addEventListener('click', () => {
      this.updateSettings({ pixelPerfect: !this.settings.pixelPerfect });
      this.syncOptions();
    });

    // Swatches: use click (not pointerdown) so scrolling the strip never picks a colour.
    const pick = (e) => {
      const b = e.target.closest('[data-c]');
      if (b) this.setColor(b.dataset.c);
    };
    $('#palette-swatches').addEventListener('click', pick);
    $('#recent-swatches').addEventListener('click', pick);
    $('#palette-swatches').addEventListener('click', (e) => {
      if (e.target.closest('[data-open-sheet]')) this.colorSheet.open();
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.installPrompt = e;
    });
    window.addEventListener('appinstalled', () => {
      this.installPrompt = null;
      toast('Installed — Pixel Draw now works offline from your home screen');
    });
  }

  async promptInstall() {
    const p = this.installPrompt;
    if (!p) return;
    this.installPrompt = null;
    p.prompt();
    try {
      await p.userChoice;
    } finally {
      this.helpDialog.render();
    }
  }

  bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (isAnyDialogOpen()) return;
      if (e.target instanceof HTMLElement && e.target.matches('input, textarea, select')) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (mod) {
        if (key === 'z') {
          e.preventDefault();
          e.shiftKey ? this.redo() : this.undo();
        } else if (key === 'y') {
          e.preventDefault();
          this.redo();
        } else if (key === 's') {
          e.preventDefault();
          this.exportDialog.open();
        }
        return;
      }
      if (e.altKey) return;
      const handled = {
        b: () => this.setTool('pencil'),
        p: () => this.setTool('pencil'),
        e: () => this.setTool('eraser'),
        g: () => this.setTool('fill'),
        f: () => this.setTool('fill'),
        i: () => this.setTool('picker'),
        '#': () => this.toggleGrid(),
        '[': () => this.setSize(this.settings.size - 1),
        ']': () => this.setSize(this.settings.size + 1),
        '+': () => { this.vp.zoomStep(1); this.vp.settle(); this.viewChanged(); },
        '=': () => { this.vp.zoomStep(1); this.vp.settle(); this.viewChanged(); },
        '-': () => { this.vp.zoomStep(-1); this.vp.settle(); this.viewChanged(); },
        0: () => this.fitView(),
        ' ': () => {
          this.input.spaceDown = true;
          this.root.classList.add('space-pan');
        },
      }[e.key === ' ' ? ' ' : key];
      if (handled) {
        e.preventDefault();
        handled();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === ' ') {
        this.input.spaceDown = false;
        this.root.classList.remove('space-pan');
      }
    });
    window.addEventListener('blur', () => {
      this.input.spaceDown = false;
      this.root.classList.remove('space-pan');
    });
  }

  bindLifecycle() {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flushSave();
    });
    window.addEventListener('pagehide', () => this.flushSave());
  }

  observeStage() {
    const apply = (cssW, cssH, devW, devH) => {
      if (!cssW || !cssH) return;
      const dpr = devW / cssW;
      this.canvas.width = devW;
      this.canvas.height = devH;
      this.vp.setView(cssW, cssH, dpr);
      this.input.updateRect();
      this.renderer.draw(); // draw now so a resize never flashes an empty canvas
      this.updateZoomLabel();
    };
    const ro = new ResizeObserver((entries) => {
      const e = entries[entries.length - 1];
      const css = e.contentBoxSize?.[0];
      const dev = e.devicePixelContentBoxSize?.[0];
      const cssW = css ? css.inlineSize : e.contentRect.width;
      const cssH = css ? css.blockSize : e.contentRect.height;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const devW = dev && dpr === (window.devicePixelRatio || 1) ? dev.inlineSize : Math.round(cssW * dpr);
      const devH = dev && dpr === (window.devicePixelRatio || 1) ? dev.blockSize : Math.round(cssH * dpr);
      apply(cssW, cssH, devW, devH);
    });
    try {
      ro.observe(this.stage, { box: 'device-pixel-content-box' });
    } catch {
      ro.observe(this.stage);
    }
  }

  // ------------------------------------------------------------------
  // Rendering the chrome
  // ------------------------------------------------------------------

  syncAll() {
    this.syncTool();
    this.syncOptions();
    this.syncColor();
    this.updateSizeLabel();
    this.updateZoomLabel();
    this.refreshHistoryButtons();
    this.renderer.majorEvery = Math.max(this.doc.width, this.doc.height) <= 12 ? 4 : 8;
  }

  syncTool() {
    const tool = this.settings.tool;
    this.root.dataset.tool = tool;
    for (const b of document.querySelectorAll('.tools [data-tool]')) {
      b.setAttribute('aria-checked', String(b.dataset.tool === tool));
    }
  }

  syncOptions() {
    const s = this.settings;
    for (const b of document.querySelectorAll('#opt-size [data-size]')) {
      b.setAttribute('aria-checked', String(Number(b.dataset.size) === s.size));
    }
    for (const b of document.querySelectorAll('#opt-fill [data-fill]')) {
      b.setAttribute('aria-checked', String(b.dataset.fill === s.fillMode));
    }
    $('#opt-mirror-x').setAttribute('aria-pressed', String(s.mirrorX));
    $('#opt-mirror-y').setAttribute('aria-pressed', String(s.mirrorY));
    const perfect = $('#opt-perfect');
    perfect.setAttribute('aria-pressed', String(s.pixelPerfect));
    perfect.disabled = s.size > 1;
    perfect.title = s.size > 1 ? 'Pixel-perfect works with the 1px brush' : 'Pixel-perfect lines: removes doubled corner pixels from 1px strokes';
    $('#btn-grid').setAttribute('aria-pressed', String(s.grid));
    this.renderer.showGrid = s.grid;
    this.renderer.mirrorX = s.mirrorX;
    this.renderer.mirrorY = s.mirrorY;
    this.renderer.request();
  }

  syncColor() {
    const c = this.settings.color;
    $('#color-well').style.setProperty('--current', c);
    $('#color-well').setAttribute('aria-label', `Current color ${c}. Open color editor`);
    for (const el of document.querySelectorAll('.palette-bar [data-c]')) {
      el.setAttribute('aria-selected', String(el.dataset.c === c));
    }
  }

  refreshHover() {
    if (this.renderer.hover) {
      const { x, y } = this.renderer.hover;
      this.renderer.hover = null;
      this.setHover({ x, y });
    }
  }

  refreshHistoryButtons() {
    $('#btn-undo').disabled = !this.history.canUndo;
    $('#btn-redo').disabled = !this.history.canRedo;
  }

  updateSizeLabel() {
    const { width, height } = this.doc;
    setPixelText($('#size-label'), `${width}x${height}`, 2);
    $('#btn-resize').setAttribute('aria-label', `Canvas size ${width} by ${height}. Change size`);
  }

  updateZoomLabel() {
    const s = this.vp.scale;
    const text = s >= 1 ? `${Math.round(s)}×` : `${Math.round(s * 100) / 100}×`;
    const el = $('#zoom-label');
    if (el.textContent !== text) el.textContent = text;
  }

  swatchHtml(c) {
    const sel = c === this.settings.color;
    return `<button class="swatch" role="option" data-c="${c}" style="--c:${c}" aria-label="${c}" aria-selected="${sel}"></button>`;
  }

  renderStrip() {
    const { paletteId, custom } = this.settings;
    const pal = getPalette(paletteId, custom);
    let colors = pal.colors;
    if (pal.ramps) {
      // Two-row strip (or four-column column in landscape): lighter half above darker half.
      const landscape = this.landscape.matches;
      colors = pal.ramps.flatMap((r) => {
        const half = r.length / 2;
        const lo = r.slice(0, half);
        const hi = r.slice(half);
        return landscape ? [...hi, ...lo] : hi.flatMap((c, i) => [c, lo[i]]);
      });
    }
    const el = $('#palette-swatches');
    el.innerHTML = colors.length
      ? colors.map((c) => this.swatchHtml(c)).join('')
      : `<button class="swatch swatch-add" data-open-sheet aria-label="Add custom colors" title="Add custom colors">${icon('plus')}</button>`;
    this.renderRecentStrip();
  }

  renderRecentStrip() {
    $('#recent-swatches').innerHTML = this.settings.recent.slice(0, STRIP_RECENT).map((c) => this.swatchHtml(c)).join('');
    this.colorSheet.renderRecent?.();
  }

  // ------------------------------------------------------------------
  // Persistence
  // ------------------------------------------------------------------

  docChanged() {
    this.docDirty = true;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.flushSave(), 400);
  }

  saveSettingsSoon() {
    clearTimeout(this.settingsTimer);
    this.settingsTimer = setTimeout(() => storage.saveSettings(this.settings), 250);
  }

  flushSave() {
    clearTimeout(this.saveTimer);
    clearTimeout(this.settingsTimer);
    storage.saveSettings(this.settings);
    if (!this.docDirty) return;
    const ok = storage.saveDoc(this.doc);
    this.docDirty = !ok;
    if (!ok && storage.storageAvailable && !this.warnedSave) {
      this.warnedSave = true;
      toast('Could not autosave — export a PNG to keep your work');
    }
  }
}

function buzz(ms) {
  try {
    navigator.vibrate?.(ms);
  } catch { /* unsupported */ }
}
