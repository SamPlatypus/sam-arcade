/*
 * Fluid Ripple — interface: floating buttons, the controls sheet, toasts.
 * The UI never touches the simulation directly; it reports intent to the app
 * through a small set of callbacks (set / clear / reset / toggleRain).
 */
(function (FR) {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  class UI {
    constructor(api) {
      this.api = api;
      this.body = document.body;
      this.sheet = $('#sheet');
      this.btnControls = $('#btn-controls');
      this.btnClear = $('#btn-clear');
      this.btnFullscreen = $('#btn-fullscreen');
      this.hint = $('#hint');
      this.stats = $('#stats');
      this.toastEl = $('#toast');
      this.toastMsg = $('#toast-msg');
      this.toastAction = $('#toast-action');
      this.ranges = $$('input[type="range"][data-key]');
      this.switches = $$('.switch input[data-key]');
      this.segments = $$('.segmented[data-key]');
      this.sideMQ = window.matchMedia('(orientation: landscape) and (max-height: 540px)');
      this._toastTimer = 0;
      this._dimTimer = 0;
      this._installEvent = null;
      this._buildSwatches();
      this._bind();
    }

    // ------------------------------------------------------------ building
    _buildSwatches() {
      const wrap = $('#swatches');
      wrap.textContent = '';
      FR.palettes.list.forEach((p, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch';
        b.setAttribute('role', 'radio');
        b.dataset.value = p.id;
        b.title = `${p.name} (${i + 1})`;
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.style.background = FR.palettes.cssGradient(p, 120);
        const label = document.createElement('span');
        label.textContent = p.name;
        b.append(chip, label);
        wrap.appendChild(b);
      });
      this.swatches = $$('.swatch', wrap);
    }

    _bind() {
      this.btnControls.addEventListener('click', (e) => this.openSheet(e.detail === 0));
      $('#sheet-close').addEventListener('click', () => this.closeSheet());
      this.btnClear.addEventListener('click', () => { this._pop(this.btnClear); this.api.clear(); });
      $('#sheet-clear').addEventListener('click', () => this.api.clear());
      $('#tgl-rain').addEventListener('click', () => this.api.toggleRain());
      $('#btn-reset').addEventListener('click', () => this.api.reset());
      this.toastAction.addEventListener('click', () => {
        const fn = this._toastHandler;
        this.hideToast();
        if (fn) fn();
      });

      this.ranges.forEach(input => {
        input.addEventListener('input', () => {
          const v = parseFloat(input.value);
          this._paintRange(input);
          this.api.set(input.dataset.key, v, { preview: true });
        });
      });

      this.switches.forEach(input => {
        input.addEventListener('change', () => this.api.set(input.dataset.key, input.checked));
      });

      this._radioGroup(this.swatches, (value) => this.api.set('palette', value, { preview: true }));
      this.segments.forEach(seg => {
        this._radioGroup($$('button', seg), (value) => this.api.set(seg.dataset.key, value));
      });

      this._bindSheetDrag();
      this._bindFullscreen();
      this._bindInstall();

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isSheetOpen()) { e.preventDefault(); this.closeSheet(); }
      });
    }

    /** Accessible radio group: arrow keys move, roving tabindex. */
    _radioGroup(buttons, onPick) {
      buttons.forEach((b, i) => {
        b.addEventListener('click', () => onPick(b.dataset.value));
        b.addEventListener('keydown', (e) => {
          const horizontal = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
          if (!(e.key in horizontal)) return;
          e.preventDefault();
          const next = buttons[(i + horizontal[e.key] + buttons.length) % buttons.length];
          next.focus();
          onPick(next.dataset.value);
        });
      });
    }

    _paintRange(input) {
      const pct = ((parseFloat(input.value) - input.min) / (input.max - input.min)) * 100;
      input.style.setProperty('--fill', pct.toFixed(2) + '%');
    }

    _pop(el) {
      el.classList.remove('pop');
      void el.offsetWidth; // restart the animation
      el.classList.add('pop');
    }

    // ------------------------------------------------------------- syncing
    /** Reflect the full settings object in every control. */
    sync(s, extra) {
      const labels = FR.settings.labels;
      this.ranges.forEach(input => {
        const key = input.dataset.key;
        if (document.activeElement !== input || input.value !== String(s[key])) input.value = s[key];
        this._paintRange(input);
        const out = document.getElementById('out-' + key);
        if (out && labels[key]) out.textContent = labels[key](s[key]);
      });
      this.switches.forEach(input => { input.checked = !!s[input.dataset.key]; });
      this.segments.forEach(seg => this._setRadio($$('button', seg), s[seg.dataset.key]));
      this._setRadio(this.swatches, s.palette);
      const pal = FR.palettes.byId[s.palette];
      $('#out-palette').textContent = pal.name;
      const rain = $('#tgl-rain');
      rain.setAttribute('aria-pressed', String(!!s.rain));
      const q = $('#out-quality');
      if (q) q.textContent = extra && extra.qualityLabel ? extra.qualityLabel : '';
      this.stats.hidden = !s.showStats;
    }

    _setRadio(buttons, value) {
      let any = false;
      buttons.forEach(b => {
        const on = b.dataset.value === value;
        any = any || on;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      if (!any && buttons[0]) buttons[0].tabIndex = 0;
    }

    /** Re-theme the chrome to match the active color map. */
    applyTheme(palette) {
      const root = document.documentElement.style;
      root.setProperty('--accent', palette.ui);
      root.setProperty('--bg', palette.theme);
      const rgb = FR.palettes.hexToRgb(palette.ui);
      const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      root.setProperty('--accent-ink', lum > 0.45 ? '#0b1418' : '#ffffff');
      this.body.classList.toggle('light-map', !!palette.light);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', palette.theme);
    }

    // --------------------------------------------------------------- sheet
    isSheetOpen() { return this.sheet.classList.contains('open'); }

    openSheet(viaKeyboard) {
      if (this.isSheetOpen()) return;
      this.sheet.removeAttribute('inert');
      this.sheet.style.removeProperty('--drag');
      this.sheet.style.removeProperty('--drag-x');
      this.sheet.classList.add('open');
      this.body.classList.add('sheet-open');
      this.btnControls.setAttribute('aria-expanded', 'true');
      if (viaKeyboard) {
        const first = $('#ctl-viscosity');
        setTimeout(() => first.focus({ preventScroll: true }), 60);
      }
      this.hideHint();
    }

    closeSheet() {
      if (!this.isSheetOpen()) return;
      const hadFocus = this.sheet.contains(document.activeElement);
      this.sheet.classList.remove('open', 'dragging');
      this.sheet.style.removeProperty('--drag');
      this.sheet.style.removeProperty('--drag-x');
      this.sheet.setAttribute('inert', '');
      this.body.classList.remove('sheet-open');
      this.btnControls.setAttribute('aria-expanded', 'false');
      if (hadFocus) this.btnControls.focus({ preventScroll: true });
    }

    toggleSheet(viaKeyboard) { this.isSheetOpen() ? this.closeSheet() : this.openSheet(viaKeyboard); }

    /** Where a preview drop should land: the middle of the uncovered water. */
    previewPoint(w, h) {
      if (!this.isSheetOpen()) return { x: w / 2, y: h / 2 };
      const r = this.sheet.getBoundingClientRect();
      if (this.sideMQ.matches) return { x: Math.max(40, r.left / 2), y: h / 2 };
      return { x: w / 2, y: Math.max(40, r.top / 2) };
    }

    /** Swipe the sheet away by its grab area (down in portrait, right in landscape). */
    _bindSheetDrag() {
      const grab = $('#sheet-grab');
      let start = null;
      grab.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        start = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
        try { grab.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        this.sheet.classList.add('dragging');
      });
      grab.addEventListener('pointermove', (e) => {
        if (!start || e.pointerId !== start.id) return;
        if (this.sideMQ.matches) {
          const dx = Math.max(0, e.clientX - start.x);
          this.sheet.style.setProperty('--drag-x', dx + 'px');
        } else {
          const dy = e.clientY - start.y;
          const eased = dy < 0 ? dy * 0.2 : dy; // resist upward pulls
          this.sheet.style.setProperty('--drag', eased + 'px');
        }
      });
      const end = (e) => {
        if (!start || e.pointerId !== start.id) return;
        const dt = Math.max(1, performance.now() - start.t);
        const d = this.sideMQ.matches ? e.clientX - start.x : e.clientY - start.y;
        const velocity = d / dt;
        start = null;
        this.sheet.classList.remove('dragging');
        if (d > 90 || velocity > 0.55) this.closeSheet();
        else {
          this.sheet.style.removeProperty('--drag');
          this.sheet.style.removeProperty('--drag-x');
        }
      };
      grab.addEventListener('pointerup', end);
      grab.addEventListener('pointercancel', end);
    }

    // ---------------------------------------------------------- fullscreen
    _bindFullscreen() {
      const d = document;
      const enabled = d.fullscreenEnabled || d.webkitFullscreenEnabled;
      const standaloneFs = window.matchMedia('(display-mode: fullscreen)').matches;
      if (!enabled || standaloneFs) return;
      this.btnFullscreen.hidden = false;
      this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
      const onChange = () => {
        const on = !!(d.fullscreenElement || d.webkitFullscreenElement);
        this.body.classList.toggle('is-fullscreen', on);
        this.btnFullscreen.setAttribute('aria-label', on ? 'Exit full screen' : 'Enter full screen');
      };
      d.addEventListener('fullscreenchange', onChange);
      d.addEventListener('webkitfullscreenchange', onChange);
    }

    toggleFullscreen() {
      const d = document, el = d.documentElement;
      if (this.btnFullscreen.hidden) return;
      try {
        if (d.fullscreenElement || d.webkitFullscreenElement) {
          (d.exitFullscreen || d.webkitExitFullscreen).call(d);
        } else {
          const req = el.requestFullscreen || el.webkitRequestFullscreen;
          const p = req.call(el, { navigationUI: 'hide' });
          if (p && p.catch) p.catch(() => {});
        }
      } catch (e) { /* not allowed here */ }
    }

    // ------------------------------------------------------------- install
    _bindInstall() {
      const btn = $('#btn-install');
      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        this._installEvent = e;
        btn.hidden = false;
      });
      btn.addEventListener('click', async () => {
        const ev = this._installEvent;
        if (!ev) return;
        this._installEvent = null;
        btn.hidden = true;
        ev.prompt();
        try { await ev.userChoice; } catch (err) { /* ignore */ }
      });
      window.addEventListener('appinstalled', () => {
        btn.hidden = true;
        this.toast('Installed — find Fluid Ripple on your home screen');
      });

      const ua = navigator.userAgent;
      const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
      if (iOS && !standalone && location.protocol.startsWith('http')) $('#ios-hint').hidden = false;
      if (!('vibrate' in navigator)) $('#row-haptics').hidden = true;
    }

    setOfflineStatus(text, ok) {
      $('#offline-status').textContent = text;
      $('#offline-dot').classList.toggle('ok', !!ok);
    }

    // ---------------------------------------------------------- feedback
    toast(message, opts) {
      opts = opts || {};
      clearTimeout(this._toastTimer);
      this.toastMsg.textContent = message;
      this._toastHandler = opts.onAction || null;
      this.toastAction.hidden = !opts.action;
      this.toastAction.textContent = opts.action || '';
      this.toastEl.classList.add('show');
      const duration = opts.duration || (opts.action ? 9000 : 2600);
      this._toastTimer = setTimeout(() => this.hideToast(), duration);
    }

    hideToast() {
      clearTimeout(this._toastTimer);
      this.toastEl.classList.remove('show');
    }

    hideHint() {
      if (this.hint.classList.contains('gone')) return;
      this.hint.classList.add('gone');
      setTimeout(() => { this.hint.hidden = true; }, 1000);
    }

    /** Controls fade back while the user is playing with the water. */
    touchActivity(active) {
      clearTimeout(this._dimTimer);
      if (active) this.body.classList.add('dim');
      else this._dimTimer = setTimeout(() => this.body.classList.remove('dim'), 900);
    }

    setStats(text) {
      if (!this.stats.hidden) this.stats.textContent = text;
    }

    fatal(message) {
      const el = $('#fatal');
      $('#fatal-msg').textContent = message;
      el.hidden = false;
    }
  }

  FR.UI = UI;
})(window.FR = window.FR || {});
