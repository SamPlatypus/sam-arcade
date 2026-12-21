// Swipe-left-to-delete for transaction rows (touch and mouse/pen).
// A short swipe reveals the Delete button; a long one deletes straight away.

import { haptic } from './ui.js';

const REVEAL = 92;

export function initSwipe(root, { onDelete }) {
  let drag = null;
  let openItem = null;
  let suppressClick = false;

  const setX = (item, x, animate) => {
    const row = item.querySelector('.tx-swipe');
    row.style.transition = animate ? '' : 'none';
    row.style.transform = x ? `translateX(${x}px)` : '';
    item.style.setProperty('--reveal', String(Math.min(1, -x / REVEAL)));
    item.classList.toggle('is-open', x !== 0);
  };

  const close = (item) => {
    if (!item) return;
    setX(item, 0, true);
    if (openItem === item) openItem = null;
  };

  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const item = e.target.closest('.tx-item');
    if (openItem && openItem !== item) close(openItem);
    if (!item || !root.contains(item) || e.target.closest('.tx-item__delete')) return;
    drag = {
      item,
      startX: e.clientX,
      startY: e.clientY,
      base: item === openItem ? -REVEAL : 0,
      x: 0,
      locked: false,
      id: e.pointerId,
      width: item.offsetWidth,
    };
  });

  root.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        drag.locked = true;
        drag.item.classList.add('is-swiping');
        try { drag.item.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      } else if (Math.abs(dy) > 10) {
        drag = null;
        return;
      } else {
        return;
      }
    }
    e.preventDefault();
    let x = drag.base + dx;
    if (x > 0) x = x / 4; // rubber band to the right
    drag.x = x;
    setX(drag.item, x, false);
    const pastDelete = x < -drag.width * 0.55;
    if (pastDelete !== drag.item.classList.contains('is-armed')) {
      drag.item.classList.toggle('is-armed', pastDelete);
      if (pastDelete) haptic(8);
    }
  });

  const end = (e) => {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    if (!d.locked) return;
    d.item.classList.remove('is-swiping', 'is-armed');
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 50);
    if (d.x < -d.width * 0.55) {
      setX(d.item, -d.width, true);
      d.item.classList.add('is-leaving');
      const id = d.item.dataset.id;
      setTimeout(() => onDelete(id), 180);
      openItem = null;
    } else if (d.x < -REVEAL / 2) {
      setX(d.item, -REVEAL, true);
      openItem = d.item;
    } else {
      close(d.item);
    }
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', (e) => {
    if (drag && drag.locked) end(e);
    else drag = null;
  });

  // A swipe must not also count as a tap on the row.
  root.addEventListener('click', (e) => {
    if (suppressClick) {
      e.stopPropagation();
      e.preventDefault();
      suppressClick = false;
      return;
    }
    if (openItem && !e.target.closest('.tx-item__delete')) {
      e.stopPropagation();
      e.preventDefault();
      close(openItem);
    }
  }, true);

  return { closeAll: () => close(openItem) };
}
