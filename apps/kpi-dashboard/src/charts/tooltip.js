// One tooltip for the whole app. Content is built with textContent only —
// series names can come from imported CSV files.

let el = null;

function ensure() {
  if (el) return el;
  el = document.createElement('div');
  el.className = 'tooltip';
  el.setAttribute('role', 'presentation');
  el.hidden = true;
  document.body.appendChild(el);
  return el;
}

function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/**
 * content: {
 *   title, sub,
 *   rows: [{ value, label, color, key: 'line'|'rect'|'none', muted, strong }],
 *   footer: [{ value, label, tone }], notes: [string]
 * }
 */
function render(content) {
  const root = ensure();
  root.replaceChildren();
  if (content.title) root.appendChild(node('div', 'tt-title', content.title));
  if (content.sub) root.appendChild(node('div', 'tt-sub', content.sub));
  if (content.rows?.length) {
    const list = node('div', 'tt-rows');
    for (const r of content.rows) {
      const row = node('div', `tt-row${r.muted ? ' is-muted' : ''}${r.strong ? ' is-strong' : ''}`);
      const key = node('span', `tt-key tt-key-${r.key || 'line'}`);
      if (r.color) key.style.setProperty('--c', r.color);
      row.appendChild(key);
      row.appendChild(node('span', 'tt-val', r.value));
      row.appendChild(node('span', 'tt-lab', r.label));
      list.appendChild(row);
    }
    root.appendChild(list);
  }
  if (content.footer?.length) {
    const f = node('div', 'tt-footer');
    for (const r of content.footer) {
      const row = node('div', 'tt-foot-row');
      row.appendChild(node('span', `tt-val${r.tone ? ` tone-${r.tone}` : ''}`, r.value));
      row.appendChild(node('span', 'tt-lab', r.label));
      f.appendChild(row);
    }
    root.appendChild(f);
  }
  for (const n of content.notes || []) root.appendChild(node('div', 'tt-note', n));
}

export const tooltip = {
  show(content, anchor, { touch = false } = {}) {
    render(content);
    const root = ensure();
    root.hidden = false;
    root.classList.toggle('is-touch', touch);
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const rect = root.getBoundingClientRect();
    const gap = touch ? 28 : 14;
    let x = anchor.x + 14;
    if (x + rect.width > vw - 8) x = anchor.x - 14 - rect.width;
    if (touch) x = anchor.x - rect.width / 2;
    x = Math.max(8, Math.min(x, vw - rect.width - 8));
    let y = anchor.y - rect.height - gap;
    if (y < 8) y = anchor.y + gap;
    y = Math.max(8, Math.min(y, vh - rect.height - 8));
    root.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  },
  hide() {
    if (el) el.hidden = true;
  },
};
