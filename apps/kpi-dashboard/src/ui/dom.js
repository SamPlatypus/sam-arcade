// Tiny DOM helpers. Text always goes in via textContent (never innerHTML)
// because names can come from imported files.

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style') {
        if (typeof v === 'string') el.style.cssText = v;
        else for (const [sk, sv] of Object.entries(v)) sk.startsWith('--') ? el.style.setProperty(sk, sv) : (el.style[sk] = sv);
      } else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value' && 'value' in el) el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, children);
  return el;
}

/** replaceChildren that skips null/false (the native one prints "null"). */
export function setKids(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

const ICONS = {
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  compare: '<path d="M7 7.5h12l-3.5-3.5M17 16.5H5l3.5 3.5"/>',
  interval: '<path d="M5 20v-6M12 20V8M19 20V4"/>',
  apps: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  device: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  chevron: '<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8l1.6 2.3 2.8-.6.9 2.7 2.6 1.2-.6 2.8L21.2 13l-2.3 1.6.6 2.8-2.7.9-1.2 2.6-2.8-.6L11 21.2l-1.6-2.3-2.8.6-.9-2.7-2.6-1.2.6-2.8L2.8 11l2.3-1.6-.6-2.8 2.7-.9 1.2-2.6 2.8.6z"/>',
  table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
  chart: '<path d="M4 4v16h16"/><path d="M8 15l3.5-4 3 2.5L19 8"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.4"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  install: '<path d="M12 3.5v11M7.5 10L12 14.5 16.5 10M4.5 16.5V20h15v-3.5"/>',
  offline: '<path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4.2-2.5M19 13a10 10 0 0 0-2.7-1.9M2 9.5a15 15 0 0 1 4.5-2.8M22 9.5A15 15 0 0 0 10.6 5.7M12 20h.01"/>',
};

export function icon(name, cls = '') {
  const span = document.createElement('span');
  span.innerHTML = `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  return span.firstChild;
}

export const BRAND_MARK = '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#257de0"/><path d="M9 22v-4M14 22v-8M19 22v-6M24 22V10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';

let toastTimer = null;
export function toast(message, ms = 2600) {
  document.querySelector('.toast')?.remove();
  const t = h('div', { class: 'toast', role: 'status' }, message);
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), ms);
}

export function downloadFile(name, text, type = 'text/csv') {
  // Embedded previews often block downloads; hand over the text another way.
  let embedded = false;
  try { embedded = window.top !== window.self; } catch { embedded = true; }
  if (embedded && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => toast(`Copied ${name} to the clipboard, in case downloads are blocked here.`, 4000))
      .catch(() => {});
  }
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name, style: 'display:none' });
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}

/** Delta badge: arrow + signed text; colour = direction × whether up is good. */
export function deltaEl(value, text, { goodWhenUp = true, flatBelow = 0.0005 } = {}) {
  if (value == null || !Number.isFinite(value)) return h('span', { class: 'delta is-flat' }, '—');
  const flat = Math.abs(value) < flatBelow;
  const good = flat ? null : (value > 0) === goodWhenUp;
  const cls = flat ? 'is-flat' : good ? 'is-good' : 'is-bad';
  const arrow = flat ? '■' : value > 0 ? '▲' : '▼';
  return h('span', { class: `delta ${cls}` },
    h('span', { class: 'arrow', 'aria-hidden': 'true' }, arrow),
    h('span', { class: 'visually-hidden' }, flat ? 'Unchanged ' : value > 0 ? 'Up ' : 'Down '),
    text);
}
