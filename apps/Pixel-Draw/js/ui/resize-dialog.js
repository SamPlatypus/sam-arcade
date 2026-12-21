// Canvas-size sheet: presets, W/H steppers (hold to repeat), aspect lock,
// crop/extend with a 9-way anchor, or nearest-neighbour scaling.

import { MAX_SIZE, MIN_SIZE } from '../core/pixel-doc.js';
import { openDialog, closeDialog } from './dialogs.js';

const PRESETS = [8, 16, 24, 32, 48, 64, 128, 256];

export class ResizeDialog {
  constructor(app) {
    this.app = app;
    this.dlg = document.getElementById('dlg-resize');
    this.wIn = document.getElementById('rs-w');
    this.hIn = document.getElementById('rs-h');
    this.lockBtn = document.getElementById('rs-lock');
    this.modeSeg = document.getElementById('rs-mode');
    this.anchorEl = document.getElementById('rs-anchor');
    this.note = document.getElementById('rs-note');
    this.presetsEl = document.getElementById('rs-presets');
    this.state = { w: 16, h: 16, lock: false, ratio: 1, mode: 'anchor', ax: 1, ay: 1 };

    this.presetsEl.innerHTML = PRESETS.map(
      (n) => `<button class="chip" role="radio" data-preset="${n}" aria-checked="false">${n}×${n}</button>`,
    ).join('');
    this.presetsEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-preset]');
      if (!b) return;
      const n = Number(b.dataset.preset);
      this.state.w = n;
      this.state.h = n;
      this.state.ratio = 1;
      this.render();
    });

    this.anchorEl.innerHTML = Array.from({ length: 9 }, (_, i) => {
      const names = ['top left', 'top', 'top right', 'left', 'center', 'right', 'bottom left', 'bottom', 'bottom right'];
      return `<button role="radio" data-a="${i}" aria-label="Anchor ${names[i]}" aria-checked="false"></button>`;
    }).join('');
    this.anchorEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      const i = Number(b.dataset.a);
      this.state.ax = i % 3;
      this.state.ay = Math.floor(i / 3);
      this.render();
    });

    this.modeSeg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (!b) return;
      this.state.mode = b.dataset.mode;
      this.render();
    });

    this.lockBtn.addEventListener('click', () => {
      this.state.lock = !this.state.lock;
      this.state.ratio = this.state.w / this.state.h;
      this.render();
    });

    const onInput = (key) => (e) => {
      const v = parseInt(e.target.value, 10);
      if (Number.isFinite(v)) this.set(key, v, false);
    };
    this.wIn.addEventListener('input', onInput('w'));
    this.hIn.addEventListener('input', onInput('h'));
    for (const inp of [this.wIn, this.hIn]) {
      inp.addEventListener('change', () => this.render());
      inp.addEventListener('focus', () => inp.select());
    }

    for (const btn of this.dlg.querySelectorAll('[data-step]')) this.bindStepper(btn);

    document.getElementById('rs-apply').addEventListener('click', () => this.apply());
  }

  bindStepper(btn) {
    const key = btn.dataset.step;
    const dir = Number(btn.dataset.dir);
    let delay = 0;
    let timer = 0;
    const step = () => this.set(key, this.state[key] + dir);
    const stop = () => {
      clearTimeout(delay);
      clearInterval(timer);
    };
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      step();
      delay = setTimeout(() => { timer = setInterval(step, 60); }, 380);
    });
    for (const t of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(t, stop);
    btn.addEventListener('click', (e) => {
      // Keyboard activation (pointer clicks are handled on pointerdown).
      if (e.detail === 0) step();
    });
  }

  set(key, value, rerenderInputs = true) {
    const s = this.state;
    s[key] = clampSize(value);
    if (s.lock) {
      if (key === 'w') s.h = clampSize(Math.round(s.w / s.ratio));
      else s.w = clampSize(Math.round(s.h * s.ratio));
    }
    this.render(rerenderInputs ? null : key);
  }

  open() {
    const { width, height } = this.app.doc;
    Object.assign(this.state, { w: width, h: height, ratio: width / height, mode: 'anchor', ax: 1, ay: 1 });
    this.render();
    openDialog(this.dlg);
  }

  render(skipInput = null) {
    const s = this.state;
    if (skipInput !== 'w') this.wIn.value = s.w;
    if (skipInput !== 'h') this.hIn.value = s.h;
    this.lockBtn.setAttribute('aria-pressed', String(s.lock));
    for (const b of this.presetsEl.children) {
      const n = Number(b.dataset.preset);
      b.setAttribute('aria-checked', String(n === s.w && n === s.h));
    }
    for (const b of this.modeSeg.children) b.setAttribute('aria-checked', String(b.dataset.mode === s.mode));
    for (const b of this.anchorEl.children) {
      const i = Number(b.dataset.a);
      b.setAttribute('aria-checked', String(i === s.ay * 3 + s.ax));
    }
    this.anchorEl.classList.toggle('is-disabled', s.mode !== 'anchor');
    const doc = this.app.doc;
    let msg = `${doc.width}×${doc.height} → ${s.w}×${s.h}`;
    if (s.mode === 'anchor' && this.wouldCrop()) msg += ' · some pixels will be cropped';
    if (s.mode === 'scale' && (s.w < doc.width || s.h < doc.height)) msg += ' · shrinking loses detail';
    msg += ' · undoable';
    this.note.textContent = msg;
  }

  /** True if any non-transparent pixel falls outside the new bounds. */
  wouldCrop() {
    const doc = this.app.doc;
    const { w, h, ax, ay } = this.state;
    if (w >= doc.width && h >= doc.height) return false;
    const offX = Math.floor(((w - doc.width) * ax) / 2);
    const offY = Math.floor(((h - doc.height) * ay) / 2);
    for (let y = 0; y < doc.height; y++) {
      const ny = y + offY;
      for (let x = 0; x < doc.width; x++) {
        const nx = x + offX;
        if ((nx < 0 || ny < 0 || nx >= w || ny >= h) && doc.data[y * doc.width + x] !== 0) return true;
      }
    }
    return false;
  }

  apply() {
    const { w, h, mode, ax, ay } = this.state;
    closeDialog(this.dlg, 'apply');
    this.app.resizeCanvas(w, h, { mode, ax, ay });
  }
}

function clampSize(v) {
  return Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(v) || MIN_SIZE));
}
