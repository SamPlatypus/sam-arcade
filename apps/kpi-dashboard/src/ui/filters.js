// The one filter row that scopes everything below it:
// date range · comparison · interval · apps · platforms.

import { h, icon } from './dom.js';
import { openSheet, optionList, closeSheet } from './sheet.js';
import { PRESETS, resolveRange, autoGranularity, fmtRange, toYMD, parseYMD, GRANULARITIES } from '../lib/dates.js';
import { slotColor } from '../view.js';

export function createFilterBar(container, ctx) {
  const chips = {};
  const mk = (key, iconName, onClick) => {
    const label = h('span', { class: 'chip-label' });
    const sub = h('span', { class: 'chip-sub' });
    const btn = h('button', { class: 'chip', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: () => onClick(btn) },
      icon(iconName), label, sub, icon('chevron', 'icon-sm chev'));
    btn.classList.add(`chip-${key}`);
    chips[key] = { btn, label, sub };
    return btn;
  };
  const reset = h('button', { class: 'chip chip-reset', type: 'button', onclick: () => ctx.resetFilters() }, icon('reset', 'icon-sm'), 'Reset');

  container.append(
    mk('range', 'calendar', openRange),
    mk('compare', 'compare', openCompare),
    mk('gran', 'interval', openGran),
    mk('apps', 'apps', (b) => openMulti(b, 'app')),
    mk('platforms', 'device', (b) => openMulti(b, 'platform')),
    reset,
    h('span', { class: 'spacer', 'aria-hidden': 'true' }),
  );

  function openRange(anchor) {
    const { view } = ctx;
    const { state } = view;
    const bounds = view.bounds;
    const options = PRESETS.map((p) => {
      const r = resolveRange({ preset: p.id }, bounds);
      return { value: p.id, label: p.label, sub: fmtRange(r.start, r.end) };
    });
    const startIn = h('input', { class: 'input', type: 'date', min: toYMD(bounds.min), max: toYMD(bounds.max), value: toYMD(view.range.start), 'aria-label': 'Start date' });
    const endIn = h('input', { class: 'input', type: 'date', min: toYMD(bounds.min), max: toYMD(bounds.max), value: toYMD(view.range.end), 'aria-label': 'End date' });
    const apply = h('button', {
      class: 'btn btn-primary', type: 'button',
      onclick: () => {
        const s = parseYMD(startIn.value), e = parseYMD(endIn.value);
        if (s == null || e == null) { startIn.focus(); return; }
        closeSheet();
        ctx.update({ range: { preset: 'custom', start: Math.min(s, e), end: Math.max(s, e) } });
      },
    }, 'Apply custom range');
    const custom = h('div', { class: 'custom-range' },
      h('div', { class: 'row' },
        h('label', { class: 'field' }, 'From', startIn),
        h('label', { class: 'field' }, 'To', endIn)),
      apply);
    openSheet({
      title: 'Date range',
      anchor,
      content: h('div', null,
        optionList(options, state.range.preset, (id) => { closeSheet(); ctx.update({ range: { preset: id } }); }),
        h('hr', { class: 'hairline' }),
        h('div', { class: 'mini-title', style: 'padding: 0 10px' }, 'Custom range', state.range.preset === 'custom' ? h('b', null, 'Selected') : null),
        custom),
    });
  }

  function openCompare(anchor) {
    const { view } = ctx;
    const opts = [
      { value: 'prev', label: 'Previous period', desc: 'Same length, just before. Month-aligned ranges compare whole months.' },
      { value: 'yoy', label: 'Same period last year', desc: 'Strips out seasonality.' },
      { value: 'off', label: 'No comparison' },
    ];
    openSheet({
      title: 'Compare with',
      anchor,
      content: optionList(opts, view.state.compare, (v) => { closeSheet(); ctx.update({ compare: v }); }),
    });
  }

  function openGran(anchor) {
    const { view } = ctx;
    const auto = GRANULARITIES.find((g) => g.id === autoGranularity(view.range.days));
    const opts = [
      { value: 'auto', label: `Automatic`, sub: auto.label },
      ...GRANULARITIES.map((g) => ({
        value: g.id, label: g.label, disabled: !view.granAllowed[g.id],
        sub: view.granAllowed[g.id] ? '' : 'Not for this range',
      })),
    ];
    openSheet({
      title: 'Interval',
      anchor,
      content: optionList(opts, view.state.gran, (v) => { closeSheet(); ctx.update({ gran: v }); }),
    });
  }

  function openMulti(anchor, dim) {
    const field = dim === 'app' ? 'apps' : 'platforms';
    const title = dim === 'app' ? 'Apps' : 'Platforms';
    const list = h('ul', { class: 'option-list' });
    const render = () => {
      const { view } = ctx;
      const items = view.ds.dims[dim];
      const selected = view.state[field] || items.map((d) => d.id);
      list.replaceChildren(...items.map((d, i) => {
        const on = selected.includes(d.id);
        const btn = h('button', {
          class: 'option', type: 'button', role: 'checkbox', 'aria-checked': String(on),
          onclick: () => {
            const next = on ? selected.filter((x) => x !== d.id) : [...selected, d.id];
            if (!next.length) return; // keep at least one
            ctx.update({ [field]: next.length === items.length ? null : items.filter((x) => next.includes(x.id)).map((x) => x.id) });
            render();
          },
        },
          h('span', { class: `cb${on ? ' is-on' : ''}` }, on ? icon('check') : null),
          h('span', { class: 'o-label' },
            h('span', { class: 'swatch swatch-dot', style: { '--c': slotColor(i) } }), d.name,
            d.blurb ? h('span', { class: 'option-desc' }, d.blurb) : null),
          h('span'));
        const only = h('button', {
          class: 'link-btn', type: 'button', 'aria-label': `Only ${d.name}`,
          onclick: () => { ctx.update({ [field]: items.length === 1 ? null : [d.id] }); render(); },
        }, 'Only');
        return h('li', { class: 'option-row' }, btn, only);
      }));
    };
    render();
    openSheet({
      title,
      anchor,
      content: h('div', null, list,
        h('div', { class: 'inline-actions' },
          h('button', { class: 'btn btn-sm', type: 'button', onclick: () => { ctx.update({ [field]: null }); render(); } }, `All ${title.toLowerCase()}`))),
    });
  }

  function sync(view) {
    const { state, ds } = view;
    chips.range.label.textContent = view.rangeTitle;
    chips.range.sub.textContent = view.rangeText;
    chips.range.btn.setAttribute('aria-label', `Date range: ${view.rangeTitle}, ${view.rangeText}`);
    chips.compare.label.textContent = state.compare === 'off' ? 'No comparison' : state.compare === 'yoy' ? 'vs last year' : 'vs previous';
    chips.compare.sub.textContent = view.comp ? '' : state.compare === 'off' ? '' : 'n/a';
    const gl = GRANULARITIES.find((g) => g.id === view.gran).label;
    chips.gran.label.textContent = gl;
    chips.gran.sub.textContent = state.gran === 'auto' ? 'auto' : '';
    const label = (field, dim, allText) => {
      const ids = state[field];
      if (!ids) return allText;
      if (ids.length === 1) return ds.dims[dim].find((d) => d.id === ids[0])?.name || allText;
      return `${ids.length} ${dim === 'app' ? 'apps' : 'platforms'}`;
    };
    chips.apps.label.textContent = label('apps', 'app', 'All apps');
    chips.platforms.label.textContent = label('platforms', 'platform', 'All platforms');
    chips.apps.btn.classList.toggle('is-set', !!state.apps);
    chips.platforms.btn.classList.toggle('is-set', !!state.platforms);
    chips.apps.btn.hidden = ds.dims.app.length < 2;
    chips.platforms.btn.hidden = ds.dims.platform.length < 2;
    reset.hidden = !(state.apps || state.platforms || state.range.preset !== '30d' || state.compare !== 'prev' || state.gran !== 'auto');
  }

  return { sync };
}
