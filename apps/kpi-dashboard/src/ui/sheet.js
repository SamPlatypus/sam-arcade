// Bottom sheet on phones; anchored popover or centred dialog on wider
// screens. Focus is trapped while open and returned to the opener.

import { h, icon } from './dom.js';

let current = null;

export function closeSheet() {
  current?.close();
}

/**
 * opts: { title, content: Node, footer?: Node, anchor?: Element,
 *         mode?: 'popover' | 'dialog', full?: boolean, onClose?: fn }
 */
export function openSheet({ title, content, footer = null, anchor = null, mode = 'popover', full = false, onClose }) {
  current?.close(false);
  const opener = document.activeElement;
  const titleId = `sheet-title-${Math.random().toString(36).slice(2, 8)}`;
  const closeBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close' }, icon('x'));
  const head = h('div', { class: 'sheet-head' }, h('h2', { id: titleId }, title), closeBtn);
  const body = h('div', { class: 'sheet-body' }, content);
  const sheet = h('div', {
    class: `sheet${full ? ' is-full' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId,
  }, h('div', { class: 'sheet-handle', 'aria-hidden': 'true' }), head, body, footer ? h('div', { class: 'sheet-foot' }, footer) : null);
  const backdrop = h('div', { class: 'sheet-backdrop' });
  const layer = h('div', { class: `sheet-layer ${anchor && mode === 'popover' ? 'is-popover' : 'is-dialog'}` }, backdrop, sheet);

  if (anchor && mode === 'popover') {
    const r = anchor.getBoundingClientRect();
    const x = Math.max(12, Math.min(r.left, window.innerWidth - 352));
    layer.style.setProperty('--pop-x', `${x}px`);
    layer.style.setProperty('--pop-y', `${r.bottom + 8}px`);
    anchor.setAttribute('aria-expanded', 'true');
  }

  document.body.appendChild(layer);
  const narrow = window.matchMedia('(max-width: 719px)').matches;
  if (narrow || mode === 'dialog') document.documentElement.classList.add('sheet-open');

  function focusables() {
    return [...sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  let closed = false;
  function close(restoreFocus = true) {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    layer.remove();
    document.documentElement.classList.remove('sheet-open');
    anchor?.setAttribute('aria-expanded', 'false');
    if (current?.layer === layer) current = null;
    if (restoreFocus && opener && document.contains(opener)) opener.focus({ preventScroll: true });
    onClose?.();
  }

  // Drag the handle/header down to dismiss (phones).
  let startY = null, dy = 0;
  head.addEventListener('pointerdown', (e) => {
    if (!narrow || e.target.closest('button')) return;
    startY = e.clientY; dy = 0;
    head.setPointerCapture(e.pointerId);
    sheet.style.transition = 'none';
  });
  head.addEventListener('pointermove', (e) => {
    if (startY == null) return;
    dy = Math.max(0, e.clientY - startY);
    sheet.style.transform = `translateY(${dy}px)`;
  });
  const endDrag = () => {
    if (startY == null) return;
    startY = null;
    sheet.style.transition = 'transform .18s ease-out';
    if (dy > 90) close();
    else sheet.style.transform = '';
  };
  head.addEventListener('pointerup', endDrag);
  head.addEventListener('pointercancel', endDrag);

  closeBtn.addEventListener('click', () => close());
  backdrop.addEventListener('click', () => close());
  document.addEventListener('keydown', onKey, true);

  requestAnimationFrame(() => {
    const preferred = sheet.querySelector('[data-autofocus]') || sheet.querySelector('[aria-checked="true"], [aria-pressed="true"]') || focusables()[0];
    preferred?.focus({ preventScroll: true });
  });

  current = { layer, close, body };
  return current;
}

/** A list of single-choice rows with a bold check on the selected one. */
export function optionList(options, selected, onPick) {
  const list = h('ul', { class: 'option-list', role: 'listbox' });
  for (const o of options) {
    const isSel = o.value === selected;
    const btn = h('button', {
      class: 'option', type: 'button', role: 'option', 'aria-selected': String(isSel), 'aria-checked': String(isSel),
      disabled: o.disabled || null,
      onclick: () => onPick(o.value),
    },
      isSel ? icon('check', 'check') : h('span'),
      h('span', { class: 'o-label' }, o.label, o.desc ? h('span', { class: 'option-desc' }, o.desc) : null),
      o.sub ? h('span', { class: 'o-sub' }, o.sub) : h('span'));
    list.appendChild(h('li', null, btn));
  }
  return list;
}
