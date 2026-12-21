// Small UI toolkit: safe HTML templating, icons, bottom sheets, toasts,
// confirm dialogs and a couple of motion helpers.

// ---------------------------------------------------------------------------
// Templating. Every interpolated value is escaped unless wrapped in raw(),
// so user text (notes, category names, imported files) can never inject markup.
// ---------------------------------------------------------------------------

class Raw {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}

export const raw = (s) => new Raw(String(s));

export function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderValue(v) {
  if (v == null) return '';
  // Booleans render as text so aria-checked="${on}" works as expected.
  if (typeof v === 'boolean') return String(v);
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(renderValue).join('');
  return esc(v);
}

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i += 1) out += renderValue(values[i]) + strings[i + 1];
  return new Raw(out);
}

export function setHTML(el, content) {
  el.innerHTML = String(content);
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------------------------------------------------------------------------
// Icons (24px, 2px stroke, round caps)
// ---------------------------------------------------------------------------

const PATHS = {
  home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v10.5a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1V9"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="17.5" r="1.2"/>',
  chart: '<path d="M3.5 20.5h17"/><rect x="5" y="11" width="3.2" height="6.5" rx="1"/><rect x="10.4" y="5" width="3.2" height="12.5" rx="1"/><rect x="15.8" y="13.5" width="3.2" height="4" rx="1"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  settings: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
  left: '<path d="m14.5 18-6-6 6-6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  down: '<path d="m6 9.5 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7M9.5 7V4.5h5V7"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  edit: '<path d="M4.5 19.5h3.8L19 8.8a2.1 2.1 0 0 0 0-3l-.8-.8a2.1 2.1 0 0 0-3 0L4.5 15.7v3.8Z"/><path d="m13.5 6.5 4 4"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
  upload: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 20h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.2M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
  arrowIn: '<path d="M17 7 7 17M7 9.5V17h7.5"/>',
  arrowOut: '<path d="M7 17 17 7M9.5 7H17v7.5"/>',
  piggy: '<path d="M5 11.5a6.5 5.5 0 0 1 11.6-3.3L19 7.5v3l1.5.8v3l-2 .7a6 6 0 0 1-2.5 2.6V20h-2.5v-1.6a8 8 0 0 1-3 0V20H8v-2.4a5.4 5.4 0 0 1-3-4.6Z"/><path d="M15 11.5h.01M10 7.5h3"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
  wallet: '<path d="M19 8V6a2 2 0 0 0-2-2H5.5A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20H19a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2H5.5A2.5 2.5 0 0 1 3 6.5"/><path d="M16.5 14h.01"/>',
  sparkle: '<path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2L12 3.5Z"/>',
  flag: '<path d="M5 21V4.5M5 4.5h11.5l-2 4 2 4H5"/>',
  install: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M12 7.5v7M9 11.5l3 3 3-3M10.5 18.5h3"/>',
  refresh: '<path d="M20 11.5A8 8 0 0 0 6.3 6.3L4 8.5M4 4v4.5h4.5M4 12.5a8 8 0 0 0 13.7 5.2L20 15.5M20 20v-4.5h-4.5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.7 7 9 4-1.3 7-4.7 7-9V6l-7-2.5Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  more: '<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>',
};

export function icon(name, { size = 22, cls = '', label = '' } = {}) {
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return raw(`<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${PATHS[name] || ''}</svg>`);
}

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function haptic(pattern = 8) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch { /* not supported */ }
}

let toastTimer = null;
export function toast(message, { action, onAction, duration = 4000, tone = 'default' } = {}) {
  const host = document.getElementById('toast-host');
  clearTimeout(toastTimer);
  host.innerHTML = '';
  const el = document.createElement('div');
  el.className = `toast toast--${tone}`;
  el.setAttribute('role', 'status');
  const text = document.createElement('span');
  text.className = 'toast__text';
  text.textContent = message;
  el.append(text);
  if (action) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast__action';
    btn.textContent = action;
    btn.addEventListener('click', () => {
      dismiss();
      onAction?.();
    });
    el.append(btn);
  }
  host.append(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  function dismiss() {
    el.classList.remove('is-in');
    setTimeout(() => el.remove(), 250);
  }
  toastTimer = setTimeout(dismiss, duration);
  return dismiss;
}

/** Tween a number displayed in `el` from its last value to `to`. */
export function animateNumber(el, to, format, duration = 650) {
  const from = Number(el.dataset.value ?? to);
  el.dataset.value = String(to);
  if (from === to || prefersReducedMotion()) {
    el.textContent = format(to);
    return;
  }
  const start = performance.now();
  const ease = (t) => 1 - (1 - t) ** 3;
  cancelAnimationFrame(Number(el.dataset.raf || 0));
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = format(Math.round(from + (to - from) * ease(t)));
    if (t < 1) el.dataset.raf = String(requestAnimationFrame(step));
  };
  el.dataset.raf = String(requestAnimationFrame(step));
}

// ---------------------------------------------------------------------------
// Bottom sheets. They stack (a form can open a sub-form), each owns one
// history entry, so the Android / browser back gesture closes the top sheet.
// ---------------------------------------------------------------------------

const stack = [];
let historyDepth = 0; // sheet entries we have pushed onto history
let pendingBacks = 0; // history.go() calls whose popstate hasn't arrived
const afterSettle = [];

function syncHistory() {
  if (pendingBacks > 0) return;
  while (historyDepth < stack.length) {
    historyDepth += 1;
    history.pushState({ ...(history.state || {}), sheetDepth: historyDepth }, '');
  }
}

window.addEventListener('popstate', (e) => {
  const depth = (e.state && e.state.sheetDepth) || 0;
  if (pendingBacks > 0) {
    pendingBacks -= 1;
    historyDepth = depth;
    if (pendingBacks === 0) {
      syncHistory();
      afterSettle.splice(0).forEach((fn) => fn());
    }
    return;
  }
  historyDepth = depth;
  if (stack.length > depth) closeFrom(depth, { fromHistory: true });
});

function closeFrom(index, { fromHistory = false, silent = false } = {}) {
  if (index < 0 || index >= stack.length) return;
  const removed = stack.splice(index);
  if (!fromHistory) {
    const pops = Math.max(historyDepth - index, 0);
    if (pops > 0) {
      pendingBacks += 1;
      historyDepth = index;
      history.go(-pops);
    }
  }
  removed.reverse().forEach((s) => s.teardown({ silent }));
  if (!stack.length) document.body.classList.remove('has-sheet');
}

/** Resolves once every sheet is closed and history has settled. */
export function closeAllSheets() {
  return new Promise((resolve) => {
    if (stack.length) closeFrom(0);
    if (pendingBacks > 0) afterSettle.push(resolve);
    else resolve();
  });
}

export function isSheetOpen() {
  return stack.length > 0;
}

/**
 * Open a bottom sheet.
 * @param {object} o
 * @param {*} o.title
 * @param {*} o.body      html`` content
 * @param {*} [o.footer]  html`` content pinned to the bottom
 * @param {(sheet) => void} [o.onMount]
 * @param {() => void} [o.onClose]
 * @param {string} [o.className]
 */
export function openSheet({ title, body, footer = '', onMount, onClose, className = '' }) {
  const root = document.getElementById('sheet-host');
  const wrap = document.createElement('div');
  wrap.className = `sheet-layer ${className}`;
  wrap.style.zIndex = String(100 + stack.length * 2);
  const titleId = `sheet-title-${Date.now()}-${stack.length}`;
  wrap.innerHTML = String(html`
    <div class="sheet-backdrop" data-sheet-close></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-labelledby="${titleId}">
      <div class="sheet__grab" aria-hidden="true"><span></span></div>
      <header class="sheet__header">
        <h2 class="sheet__title" id="${titleId}">${title}</h2>
        <button type="button" class="icon-btn" data-sheet-close aria-label="Close">${icon('close')}</button>
      </header>
      <div class="sheet__body">${body}</div>
      ${footer ? html`<footer class="sheet__footer">${footer}</footer>` : ''}
    </section>`);
  root.append(wrap);
  const sheetEl = wrap.querySelector('.sheet');
  const previouslyFocused = document.activeElement;
  document.body.classList.add('has-sheet');
  stack.forEach((s) => s.layer.classList.add('is-covered'));

  let closed = false;
  const sheet = {
    el: sheetEl,
    layer: wrap,
    close() {
      const i = stack.indexOf(sheet);
      if (i > -1) closeFrom(i);
    },
    teardown({ silent = false } = {}) {
      if (closed) return;
      closed = true;
      wrap.classList.remove('is-open');
      const below = stack[stack.length - 1];
      if (below) below.layer.classList.remove('is-covered');
      document.removeEventListener('keydown', onKey, true);
      const done = () => wrap.remove();
      if (prefersReducedMotion() || silent) done();
      else setTimeout(done, 320);
      if (!silent) onClose?.();
      if (previouslyFocused && previouslyFocused.focus && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    },
  };

  function onKey(e) {
    if (stack[stack.length - 1] !== sheet) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      sheet.close();
    } else if (e.key === 'Tab') {
      // keep focus inside the dialog
      const focusables = $$('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', sheetEl)
        .filter((n) => n.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  document.addEventListener('keydown', onKey, true);
  wrap.addEventListener('click', (e) => {
    if (e.target.closest('[data-sheet-close]')) sheet.close();
  });
  enableDragToClose(sheet);

  stack.push(sheet);
  syncHistory();
  onMount?.(sheet);
  requestAnimationFrame(() => {
    wrap.classList.add('is-open');
    if (!sheetEl.contains(document.activeElement)) {
      sheetEl.setAttribute('tabindex', '-1');
      sheetEl.focus({ preventScroll: true });
    }
  });
  return sheet;
}

function enableDragToClose(sheet) {
  const targets = [sheet.el.querySelector('.sheet__grab'), sheet.el.querySelector('.sheet__header')];
  let startY = 0;
  let dy = 0;
  let dragging = false;
  const down = (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    startY = e.clientY;
    dy = 0;
    sheet.el.style.transition = 'none';
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!dragging) return;
    dy = Math.max(0, e.clientY - startY);
    sheet.el.style.transform = `translateY(${dy}px)`;
  };
  const up = () => {
    if (!dragging) return;
    dragging = false;
    sheet.el.style.transition = '';
    sheet.el.style.transform = '';
    if (dy > 110) sheet.close();
  };
  for (const el of targets) {
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
}

/** Promise-based confirm, stacked on top of whatever is open. */
export function confirmSheet({ title, message, confirmLabel = 'Confirm', tone = 'danger' }) {
  return new Promise((resolve) => {
    let answered = false;
    const s = openSheet({
      title,
      className: 'sheet-layer--compact',
      body: html`<p class="confirm-text">${message}</p>`,
      footer: html`
        <div class="btn-row">
          <button type="button" class="btn btn--ghost" data-answer="no">Cancel</button>
          <button type="button" class="btn ${tone === 'danger' ? 'btn--danger' : 'btn--primary'}" data-answer="yes">${confirmLabel}</button>
        </div>`,
      onClose: () => { if (!answered) resolve(false); },
    });
    s.el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-answer]');
      if (!btn) return;
      answered = true;
      s.close();
      resolve(btn.dataset.answer === 'yes');
    });
  });
}
