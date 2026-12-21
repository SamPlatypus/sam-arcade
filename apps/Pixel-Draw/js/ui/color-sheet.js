// Colour sheet: palette browser + HSV editor + custom/recent colours.
// The saturation/value field and hue strip are drawn as chunky blocks to
// match the retro UI, while picking itself stays continuous.

import { hsvToRgb, rgbToHsv, rgbToHex, hexToRgb, normalizeHex } from '../core/color.js';
import { PALETTES, CUSTOM_PALETTE_ID, getPalette } from '../core/palettes.js';
import { openDialog } from './dialogs.js';
import { toast } from './toast.js';

const BLOCK = 8; // CSS px per block in the SV field / hue strip

export class ColorSheet {
  constructor(app) {
    this.app = app;
    this.dlg = document.getElementById('dlg-color');
    this.tabs = document.getElementById('palette-tabs');
    this.grid = document.getElementById('palette-grid');
    this.customActions = document.getElementById('custom-actions');
    this.sv = document.getElementById('sv-canvas');
    this.hue = document.getElementById('hue-canvas');
    this.hex = document.getElementById('hex-input');
    this.oldEl = document.getElementById('color-old');
    this.newEl = document.getElementById('color-new');
    this.recentRow = document.getElementById('recent-row');
    this.h = 0;
    this.s = 0;
    this.v = 0;
    this.oldColor = null;

    this.tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-palette]');
      if (b) this.app.setPalette(b.dataset.palette);
    });
    const pick = (e) => {
      const b = e.target.closest('[data-c]');
      if (b) this.app.setColor(b.dataset.c);
    };
    this.grid.addEventListener('click', pick);
    this.recentRow.addEventListener('click', pick);
    this.oldEl.addEventListener('click', () => this.oldColor && this.app.setColor(this.oldColor));

    document.getElementById('btn-save-custom').addEventListener('click', () => this.saveCurrent());
    document.getElementById('btn-custom-add').addEventListener('click', () => this.saveCurrent());
    document.getElementById('btn-custom-remove').addEventListener('click', () => {
      this.app.removeCustomColor(this.app.color);
    });

    // `typing` is true only while the field holds user edits that haven't been
    // superseded by picking a colour some other way — so blurring the field
    // can never revert a colour chosen from the picker or a swatch.
    this.typing = false;
    this.hex.addEventListener('input', () => {
      this.typing = true;
      const v = normalizeHex(this.hex.value);
      this.hex.classList.toggle('is-invalid', !v && this.hex.value.trim() !== '');
      if (v && this.hex.value.replace('#', '').length >= 6) this.app.setColor(v, { source: 'hex' });
    });
    this.hex.addEventListener('change', () => {
      const v = normalizeHex(this.hex.value);
      if (v && this.typing) this.app.setColor(v, { source: 'hex' });
      this.typing = false;
      this.hex.classList.remove('is-invalid');
      this.hex.value = this.app.color.slice(1);
    });
    this.hex.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.hex.blur();
    });

    this.bindDrag(this.sv, (x, y, w, h) => {
      this.s = clamp01(x / w);
      this.v = 1 - clamp01(y / h);
      this.commitHSV();
    });
    this.bindDrag(this.hue, (x, y, w) => {
      this.h = clamp01(x / w) * 359.999;
      this.commitHSV();
    });

    this.dlg.addEventListener('sheetclose', () => this.app.afterColorSheetClosed());
    new ResizeObserver(() => this.dlg.open && this.drawPicker()).observe(this.sv);
  }

  get isOpen() {
    return this.dlg.open;
  }

  open() {
    this.oldColor = this.app.color;
    this.syncFromHex(this.app.color);
    this.renderTabs();
    this.renderGrid();
    this.renderRecent();
    this.updateSwatches();
    openDialog(this.dlg);
    requestAnimationFrame(() => {
      this.drawPicker();
      this.grid.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    });
  }

  bindDrag(canvas, fn) {
    let active = null;
    const update = (e) => {
      const r = canvas.getBoundingClientRect();
      fn(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
    };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (document.activeElement === this.hex) this.hex.blur();
      active = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      update(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId === active) update(e);
    });
    const end = (e) => {
      if (e.pointerId === active) active = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  commitHSV() {
    const hex = rgbToHex(...hsvToRgb(this.h, this.s, this.v));
    this.app.setColor(hex, { source: 'editor' });
    this.drawPicker();
  }

  /** Called by the app whenever the current colour changes. */
  onColorChanged(hex, source) {
    if (!this.isOpen) return;
    if (source !== 'hex') this.typing = false;
    if (source !== 'editor') {
      this.syncFromHex(hex);
      this.drawPicker();
    }
    this.updateSwatches();
  }

  syncFromHex(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    const [h, s, v] = rgbToHsv(...rgb);
    // Greys and black have no hue — keep the current hue so the strip doesn't jump.
    if (s > 0 && v > 0) this.h = h;
    if (v > 0) this.s = s;
    this.v = v;
  }

  updateSwatches() {
    const hex = this.app.color;
    for (const el of this.dlg.querySelectorAll('[data-c]')) {
      el.setAttribute('aria-selected', String(el.dataset.c === hex));
    }
    this.newEl.style.background = hex;
    this.oldEl.style.background = this.oldColor || hex;
    if (document.activeElement !== this.hex || !this.typing) {
      this.hex.value = hex.slice(1);
      this.hex.classList.remove('is-invalid');
    }
    const id = this.app.settings.paletteId;
    const inCustom = this.app.settings.custom.includes(hex);
    this.customActions.classList.toggle('is-visible', id === CUSTOM_PALETTE_ID);
    document.getElementById('btn-custom-remove').disabled = !inCustom;
    document.getElementById('btn-custom-add').disabled = inCustom;
  }

  saveCurrent() {
    if (this.app.addCustomColor(this.app.color)) toast(`Saved ${this.app.color} to Custom`);
    else toast('Already in Custom');
  }

  renderTabs() {
    const id = this.app.settings.paletteId;
    const all = [...PALETTES, { id: CUSTOM_PALETTE_ID, name: 'Custom' }];
    this.tabs.innerHTML = all
      .map((p) => `<button class="chip" role="tab" data-palette="${p.id}" aria-selected="${p.id === id}">${p.name}</button>`)
      .join('');
  }

  renderGrid() {
    const { paletteId, custom } = this.app.settings;
    const pal = getPalette(paletteId, custom);
    const sw = (c) => `<button class="swatch" role="option" data-c="${c}" style="--c:${c}" aria-label="${c}"></button>`;
    if (pal.ramps) {
      // One column per ramp, lightest shade on top.
      const rows = pal.ramps[0].length;
      this.grid.style.setProperty('--cols', pal.ramps.length);
      this.grid.classList.add('is-ramps');
      let html = '';
      for (let r = rows - 1; r >= 0; r--) for (const ramp of pal.ramps) html += sw(ramp[r]);
      this.grid.innerHTML = html;
    } else {
      this.grid.style.setProperty('--cols', pal.columns || 8);
      this.grid.classList.remove('is-ramps');
      this.grid.innerHTML = pal.colors.length
        ? pal.colors.map(sw).join('')
        : '<div class="empty-note">No custom colors yet — mix one below and tap Save.</div>';
    }
    this.renderTabs();
    this.updateSwatches();
  }

  renderRecent() {
    this.recentRow.innerHTML = this.app.settings.recent
      .map((c) => `<button class="swatch" data-c="${c}" style="--c:${c}" aria-label="Recent ${c}"></button>`)
      .join('');
    this.updateSwatches();
  }

  drawPicker() {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    this.drawSV(dpr);
    this.drawHue(dpr);
  }

  drawSV(dpr) {
    const c = this.sv;
    const r = c.getBoundingClientRect();
    if (!r.width) return;
    const cols = Math.max(8, Math.round(r.width / BLOCK));
    const rows = Math.max(6, Math.round(r.height / BLOCK));
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const ctx = c.getContext('2d');
    const bw = c.width / cols;
    const bh = c.height / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const s = (x + 0.5) / cols;
        const v = 1 - (y + 0.5) / rows;
        ctx.fillStyle = rgbToHex(...hsvToRgb(this.h, s, v));
        ctx.fillRect(Math.floor(x * bw), Math.floor(y * bh), Math.ceil(bw), Math.ceil(bh));
      }
    }
    marker(ctx, this.s * c.width, (1 - this.v) * c.height, dpr);
  }

  drawHue(dpr) {
    const c = this.hue;
    const r = c.getBoundingClientRect();
    if (!r.width) return;
    const cols = Math.max(12, Math.round(r.width / BLOCK));
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    const ctx = c.getContext('2d');
    const bw = c.width / cols;
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = rgbToHex(...hsvToRgb(((x + 0.5) / cols) * 360, 1, 1));
      ctx.fillRect(Math.floor(x * bw), 0, Math.ceil(bw), c.height);
    }
    marker(ctx, (this.h / 360) * c.width, c.height / 2, dpr, c.height - 4 * dpr);
  }
}

function marker(ctx, x, y, dpr, size = 12 * dpr) {
  const s = Math.round(size);
  const t = Math.max(1, Math.round(dpr));
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  const x0 = Math.round(Math.min(W - s - t, Math.max(t, x - s / 2)));
  const y0 = Math.round(Math.min(H - s - t, Math.max(t, y - s / 2)));
  ctx.fillStyle = '#141320';
  ring(ctx, x0 - t, y0 - t, s + 2 * t, s + 2 * t, t);
  ctx.fillStyle = '#f2ead7';
  ring(ctx, x0, y0, s, s, t * 2);
  ctx.fillStyle = '#141320';
  ring(ctx, x0 + 2 * t, y0 + 2 * t, s - 4 * t, s - 4 * t, t);
}

function ring(ctx, x, y, w, h, t) {
  ctx.fillRect(x, y, w, t);
  ctx.fillRect(x, y + h - t, w, t);
  ctx.fillRect(x, y, t, h);
  ctx.fillRect(x + w - t, y, t, h);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
