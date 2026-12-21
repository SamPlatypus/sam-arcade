/*
 * Fluid Ripple — application shell.
 *
 * Owns the frame loop and glues together settings → physics, input → splats,
 * engine selection (WebGL2 with a CPU fallback), adaptive quality, idle
 * sleeping, and offline support.
 */
(function (FR) {
  'use strict';

  const S = FR.settings;
  const params = new URLSearchParams(location.search);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const MAX_GPU_CELLS = 620000;
  const CALM_DURATION = 0.42;    // s — the "clear" animation
  const CALM_RATE = 13;          // 1/s extra damping while calming
  const IDLE_EPSILON = 0.006;    // amplitude below which the loop may sleep
  const DRAG_RATIO = 0.8;       // drag trench depth relative to a tap

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  class App {
    constructor() {
      this.stage = document.getElementById('stage');
      this.settings = S.load();
      if (params.get('stats') === '1') this.settings.showStats = true;
      this.autoLevel = S.loadAutoLevel() || this._defaultAutoLevel();
      this.engine = null;
      this.running = false;
      this.raf = 0;
      this.last = 0;
      this.dt = 1 / 60;
      this.activity = 0;
      this.calmT = 0;
      this.forceFrames = 0;
      this.timed = [];
      this.nextRain = 0;
      this.cssW = 0;
      this.cssH = 0;
      this.needsResize = true;
      this.lastPreview = 0;
      this.lastHaptic = 0;
      this.hoverUntil = 0;
      this.wasTouching = false;
      this.statsWin = { frames: 0, time: 0, steps: 0, splats: 0, last: performance.now() };
      this.gov = { frames: 0, time: 0, sq: 0, bad: 0 };
      this.lastPlan = null;
      this._saveTimer = 0;
      this._frame = this._frame.bind(this);
    }

    // ------------------------------------------------------------ start-up
    start() {
      this.ui = new FR.UI({
        set: (k, v, o) => this.set(k, v, o),
        clear: () => this.clear(),
        reset: () => this.reset(),
        toggleRain: () => this.set('rain', !this.settings.rain)
      });

      if (!this._createEngine()) {
        this.ui.fatal('This browser could not start the simulation. Try a recent version of Safari, Chrome, Firefox or Edge.');
        return;
      }

      this.input = new FR.InputController(this.stage, {
        onStart: (e) => {
          this.ui.hideHint();
          if (e.pointerType !== 'mouse') this._haptic(7);
          this.wake();
        },
        onActivity: () => this.wake(),
        onPulse: () => this._haptic(4)
      });

      this._applySettings(true);
      this._bindGlobal();
      this._registerServiceWorker();

      if (!reducedMotion) this._scheduleWelcome();
      setTimeout(() => this.ui.hideHint(), 7000);
      this.wake();
    }

    _defaultAutoLevel() {
      const mem = navigator.deviceMemory || 4;
      const cores = navigator.hardwareConcurrency || 4;
      if (mem <= 2 || cores <= 2) return 'medium';
      return 'high';
    }

    _createEngine() {
      const force = params.get('engine');
      const make = (Kind) => {
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        this.stage.appendChild(canvas);
        try {
          return new Kind(canvas, {
            format: params.get('format'),
            onLost: () => { this.ui.toast('Graphics paused by the system…'); },
            onRestored: () => { this.needsResize = true; this._applySettings(); this.wake(); }
          });
        } catch (err) {
          console.warn(`[fluid-ripple] ${Kind.name} unavailable:`, err && err.message);
          canvas.remove();
          return null;
        }
      };
      if (force !== 'cpu' && FR.WebGLEngine) this.engine = make(FR.WebGLEngine);
      if (!this.engine && FR.CpuEngine) this.engine = make(FR.CpuEngine);
      return !!this.engine;
    }

    _bindGlobal() {
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => { this.needsResize = true; this.wake(); }).observe(this.stage);
      }
      window.addEventListener('resize', () => { this.needsResize = true; this.wake(); });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.input.cancelAll();
          this._flushSave();
        } else {
          this.last = 0;
          this.wake();
        }
      });
      window.addEventListener('pagehide', () => this._flushSave());

      // iOS Safari: stop pinch-zoom and double-tap zoom on the chrome.
      ['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
      document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });

      document.addEventListener('keydown', (e) => this._onKey(e));
    }

    _onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
      const k = e.key.toLowerCase();
      if (k === 'c') this.clear();
      else if (k === 's') this.ui.toggleSheet(true);
      else if (k === 'r') this.set('rain', !this.settings.rain);
      else if (k === 'f') this.ui.toggleFullscreen();
      else if (k === 'h') document.body.classList.toggle('zen');
      else if (k === ' ' && tag !== 'BUTTON') { e.preventDefault(); this.dropAt(this.cssW / 2, this.cssH / 2, 1); }
      else if (/^[1-9]$/.test(k)) {
        const p = FR.palettes.list[parseInt(k, 10) - 1];
        if (p) this.set('palette', p.id, { preview: true });
      } else return;
      this.ui.hideHint();
    }

    // ------------------------------------------------------------- settings
    get qualityLevel() {
      return this.settings.quality === 'auto' ? this.autoLevel : this.settings.quality;
    }

    set(key, value, opts) {
      if (!(key in S.DEFAULTS) || this.settings[key] === value) return;
      this.settings[key] = value;
      this._applySettings(key === 'quality' || key === 'palette');
      this._queueSave();
      if (opts && opts.preview) this._previewDrop();
      if (key === 'rain') {
        this.nextRain = 0;
        if (value) this.ui.hideHint();
      }
      this.wake();
    }

    reset() {
      this.settings = S.sanitize(null);
      this._applySettings(true);
      this._queueSave();
      this.ui.toast('Defaults restored');
      this.wake();
    }

    _applySettings(full) {
      const s = this.settings;
      const m = S.map;
      const pal = FR.palettes.byId[s.palette];
      const q = S.QUALITY[this.qualityLevel];

      this.amp = m.tapAmplitude(s.strength);
      this.sigma = m.size(s.size);
      const decay = m.decay(s.decay);
      this.phys = {
        speed: m.speed(s.speed) * m.viscousSlowdown(s.viscosity),
        nu: m.viscosity(s.viscosity),
        decay,
        leak: 0.05 + decay * 0.12,
        calm: 0,
        absorb: s.edges === 'absorb',
        absorbRate: 28,
        band: clamp(Math.min(this.cssW || 400, this.cssH || 400) * 0.14, 40, 120)
      };

      const rgb = FR.palettes.hexToRgb;
      this.look = {
        mode: pal.mode === 'energy' ? 1 : 0,
        gain: pal.gain,
        slopeGain: pal.slopeGain || 0,
        normal: pal.normal,
        light: s.lighting,
        diffuse: pal.diffuse,
        spec: pal.spec,
        shine: pal.shine,
        caustic: pal.caustic,
        fresnel: pal.fresnel,
        vignette: pal.vignette,
        specColor: rgb(pal.specColor),
        accent: rgb(pal.accent),
        sky: rgb(pal.sky),
        bicubic: q.bicubic
      };

      if (full) {
        this.engine.setPalette(FR.palettes.buildLUT(pal, 256));
        this.ui.applyTheme(pal);
        this.needsResize = true;
      }
      if (this.input) {
        this.input.options.pulse = s.pulse;
        this.input.options.hover = s.hover;
      }
      this.ui.sync(s, { qualityLabel: this._qualityLabel() });
      this.forceFrames = Math.max(this.forceFrames, 2);
    }

    _qualityLabel() {
      const q = S.QUALITY[this.qualityLevel].label;
      if (this.engine && this.engine.kind === 'cpu') return 'CPU mode';
      return this.settings.quality === 'auto' ? `Auto · ${q}` : q;
    }

    _queueSave() {
      clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => this._flushSave(), 300);
    }

    _flushSave() {
      clearTimeout(this._saveTimer);
      S.save(this.settings);
    }

    // --------------------------------------------------------------- actions
    clear() {
      this.calmT = CALM_DURATION;
      this.timed.length = 0;
      this._haptic([8, 40, 8]);
      this.ui.hideHint();
      this.wake();
    }

    dropAt(x, y, force, sizeScale) {
      this.timed.push({ at: 0, x, y, force: force || 1, size: sizeScale || 1 });
      this.wake();
    }

    _previewDrop() {
      const now = performance.now();
      if (now - this.lastPreview < 550) return;
      this.lastPreview = now;
      const p = this.ui.previewPoint(this.cssW, this.cssH);
      this.dropAt(p.x, p.y, 0.9);
    }

    _scheduleWelcome() {
      const t0 = performance.now();
      const w = () => this.cssW, h = () => this.cssH;
      this.timed.push(
        { at: t0 + 450, fx: 0.5, fy: 0.46, force: 1, size: 1.2 },
        { at: t0 + 1250, fx: 0.3, fy: 0.64, force: 0.6, size: 1 },
        { at: t0 + 1800, fx: 0.72, fy: 0.3, force: 0.5, size: 1 }
      );
      this._resolveTimed = (ev) => {
        if (ev.fx !== undefined) { ev.x = ev.fx * w(); ev.y = ev.fy * h(); }
      };
    }

    _haptic(pattern) {
      if (!this.settings.haptics || !('vibrate' in navigator)) return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      const now = performance.now();
      if (now - this.lastHaptic < 45) return;
      this.lastHaptic = now;
      try { navigator.vibrate(pattern); } catch (e) { /* ignore */ }
    }

    // ------------------------------------------------------------ frame loop
    wake() {
      this.forceFrames = Math.max(this.forceFrames, 1);
      if (this.running) return;
      this.running = true;
      this.last = 0;
      this.raf = requestAnimationFrame(this._frame);
    }

    _resize() {
      const rect = this.stage.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const q = S.QUALITY[this.qualityLevel];
      const dpr = window.devicePixelRatio || 1;
      const renderScale = Math.min(dpr, q.dpr);
      const cell = Math.max(q.cell, Math.sqrt((w * h) / MAX_GPU_CELLS));
      this.cssW = w;
      this.cssH = h;
      this.engine.resize(w, h, renderScale, cell);
      this.phys.band = clamp(Math.min(w, h) * 0.14, 40, 120);
      this.needsResize = false;
    }

    _toSplat(ev) {
      const sig = this.sigma * (ev.size || 1);
      const base = { x0: ev.x0, y0: ev.y0, x1: ev.x1, y1: ev.y1 };
      switch (ev.kind) {
        case 'tap':
          return Object.assign(base, { type: 0, amp: this.amp * ev.force, sigma: sig * 1.3 });
        case 'pulse':
          return Object.assign(base, { type: 0, amp: this.amp * 0.65 * ev.force, sigma: sig * 1.15 });
        case 'hover':
          return Object.assign(base, { type: 1, amp: this.amp * DRAG_RATIO * 0.32, sigma: sig * 0.9 });
        default: {
          const boost = 0.75 + 0.6 * smoothstep(80, 1600, ev.speed || 0);
          return Object.assign(base, { type: 1, amp: this.amp * DRAG_RATIO * ev.force * boost, sigma: sig });
        }
      }
    }

    _collectSplats(now, dt) {
      const out = [];
      const events = this.input.drain();
      if (events) {
        for (let i = 0; i < events.length; i++) {
          out.push(this._toSplat(events[i]));
          if (events[i].kind === 'hover') this.hoverUntil = now + 1500;
        }
      }
      // Timed drops (welcome, previews, keyboard).
      if (this.timed.length) {
        const keep = [];
        for (const ev of this.timed) {
          if (ev.at > now) { keep.push(ev); continue; }
          if (this._resolveTimed) this._resolveTimed(ev);
          out.push({ type: 0, x0: ev.x, y0: ev.y, x1: ev.x, y1: ev.y, amp: this.amp * ev.force, sigma: this.sigma * 1.3 * (ev.size || 1) });
        }
        this.timed = keep;
      }
      // Rain: a Poisson process scaled to the screen area.
      if (this.settings.rain) {
        const rate = clamp((this.cssW * this.cssH) / (390 * 844) * 3, 2, 9);
        if (!this.nextRain) this.nextRain = now + 120;
        let guard = 0;
        while (now >= this.nextRain && guard++ < 6) {
          const r = Math.random();
          const x = 12 + Math.random() * (this.cssW - 24);
          const y = 12 + Math.random() * (this.cssH - 24);
          out.push({ type: 0, x0: x, y0: y, x1: x, y1: y, amp: this.amp * (0.3 + 0.6 * r * r), sigma: this.sigma * (0.6 + 0.6 * Math.random()) });
          this.nextRain += (-Math.log(1 - Math.random()) / rate) * 1000;
        }
        if (now - this.nextRain > 1000) this.nextRain = now;
      }
      return out;
    }

    _frame(now) {
      this.raf = 0;
      let rawDt = this.last ? (now - this.last) / 1000 : 1 / 60;
      const resumed = !this.last;
      const wallDt = Math.min(rawDt, 0.1);
      this.last = now;
      rawDt = clamp(rawDt, 1 / 240, 1 / 24);
      // Light smoothing of the frame time keeps wave speed steady through jitter.
      this.dt += (rawDt - this.dt) * 0.25;
      const dt = this.dt;

      if (this.needsResize) this._resize();

      this.input.update(now);
      const splats = this._collectSplats(now, dt);

      // Clear-surface animation: heavy damping, then an exact zero.
      if (this.calmT > 0) {
        this.calmT -= wallDt; // wall-clock, so clearing feels instant even on slow devices
        this.phys.calm = CALM_RATE;
        if (this.calmT <= 0) {
          this.calmT = 0;
          this.phys.calm = 0;
          this.engine.clear();
          this.activity = 0;
        }
      }

      const plan = this.engine.lost ? null : this.engine.step(dt, splats, this.phys);
      if (!this.engine.lost) this.engine.render(this.look);

      // Track how much motion is left so the loop can sleep when the water is still.
      for (let i = 0; i < splats.length; i++) this.activity = Math.max(this.activity, Math.abs(splats[i].amp));
      const P = this.phys;
      const wavelength = Math.max(20, this.sigma * 6);
      const kw = (2 * Math.PI) / wavelength;
      const rate = 0.5 * (P.decay + P.leak + P.calm + P.nu * kw * kw);
      this.activity *= Math.exp(-rate * dt);

      // Controls step back while fingers are on the water.
      const touching = this.input.activeCount > 0;
      if (touching !== this.wasTouching) {
        this.ui.touchActivity(touching);
        this.wasTouching = touching;
      }

      this._stats(now, dt, plan, splats.length, resumed);
      if (!resumed) this._govern(rawDt * 1000);

      if (this.forceFrames > 0) this.forceFrames--;
      const keepGoing = touching || this.settings.rain || this.calmT > 0 || this.timed.length > 0 ||
        this.activity > IDLE_EPSILON || this.forceFrames > 0 || now < this.hoverUntil;
      if (keepGoing) {
        this.raf = requestAnimationFrame(this._frame);
      } else {
        this.running = false;
        this.gov.frames = 0; this.gov.time = 0; this.gov.sq = 0;
        this._stats(now, dt, plan, 0, false, true);
      }
    }

    // ---------------------------------------------------- adaptive quality
    _govern(frameMs) {
      if (this.settings.quality !== 'auto' || this.engine.kind === 'cpu' || document.hidden) return;
      const g = this.gov;
      g.frames++;
      g.time += frameMs;
      g.sq += frameMs * frameMs;
      if (g.time < 2000) return;
      const avg = g.time / g.frames;
      const sd = Math.sqrt(Math.max(0, g.sq / g.frames - avg * avg));
      // A rock-steady 30 fps is a power-saving cap, not overload: leave it alone.
      const capped30 = Math.abs(avg - 33.3) < 1.5 && sd < 2.5;
      g.bad = avg > 21.5 && !capped30 ? g.bad + 1 : 0;
      g.frames = 0; g.time = 0; g.sq = 0;
      if (g.bad >= 2) {
        g.bad = 0;
        const idx = S.QUALITY_ORDER.indexOf(this.autoLevel);
        if (idx > 0) {
          this.autoLevel = S.QUALITY_ORDER[idx - 1];
          S.saveAutoLevel(this.autoLevel);
          this._applySettings(true);
        }
      }
    }

    _stats(now, dt, plan, nSplats, resumed, idle) {
      const w = this.statsWin;
      if (!resumed) { w.frames++; w.time += dt; }
      if (plan) { w.steps += plan.steps; this.lastPlan = plan; }
      w.splats += nSplats;
      if (!this.settings.showStats) return;
      if (!idle && now - w.last < 500) return;
      const info = this.engine.info;
      const fps = w.time > 0 ? w.frames / w.time : 0;
      const lines = [
        `${idle ? 'idle' : fps.toFixed(0) + ' fps'}  ${info.backend} ${info.format}`,
        `grid ${info.grid} @ ${(+info.cell).toFixed(2)}px`,
        `substeps ${w.frames ? (w.steps / w.frames).toFixed(1) : '-'}  quality ${this._qualityLabel()}`,
        `touches ${this.input.activeCount}  splats/s ${w.time > 0 ? Math.round(w.splats / w.time) : 0}`
      ];
      this.ui.setStats(lines.join('\n'));
      w.frames = 0; w.time = 0; w.steps = 0; w.splats = 0; w.last = now;
    }

    // ----------------------------------------------------------- offline
    _registerServiceWorker() {
      const ui = this.ui;
      if (FR.singleFile || location.protocol === 'file:') {
        ui.setOfflineStatus('Self-contained — runs fully offline', true);
        return;
      }
      if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
      let userAskedReload = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (userAskedReload) location.reload();
      });
      const offerUpdate = (worker) => {
        ui.toast('A new version is ready', {
          action: 'Update',
          onAction: () => { userAskedReload = true; worker.postMessage({ type: 'SKIP_WAITING' }); }
        });
      };
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').then((reg) => {
          if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state !== 'installed') return;
              if (navigator.serviceWorker.controller) offerUpdate(worker);
              else {
                ui.setOfflineStatus('Saved for offline use', true);
                ui.toast('Ready to work offline');
              }
            });
          });
          return navigator.serviceWorker.ready;
        }).then(() => {
          ui.setOfflineStatus('Available offline', true);
        }).catch((err) => {
          console.warn('[fluid-ripple] service worker registration failed', err);
        });
      });
    }
  }

  function boot() {
    const app = new App();
    FR.app = app;
    // Small hook for automated tests and tinkering from the console.
    FR.debug = {
      info: () => Object.assign({ quality: app.qualityLevel, kind: app.engine && app.engine.kind }, app.engine && app.engine.info),
      stats: () => app.engine && app.engine.readStats(),
      drop: (x, y, f) => app.dropAt(x, y, f),
      settings: () => Object.assign({}, app.settings),
      running: () => app.running
    };
    try {
      app.start();
    } catch (err) {
      console.error(err);
      const el = document.getElementById('fatal');
      if (el) {
        document.getElementById('fatal-msg').textContent = 'Something went wrong starting the simulation: ' + (err && err.message);
        el.hidden = false;
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.FR = window.FR || {});
