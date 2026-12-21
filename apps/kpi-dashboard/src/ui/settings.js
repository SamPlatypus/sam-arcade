// Settings sheet: studio assumptions, costs, data import/export, milestones.

import { h, icon, downloadFile, toast, setKids } from './dom.js';
import { openSheet, closeSheet } from './sheet.js';
import { importCSV, templateCSV, exportDatasetCSV, COLUMN_SPEC } from '../data/importer.js';
import { monthlyCost, DEFAULT_SETTINGS } from '../data/settings.js';
import { toYMD, parseYMD, fmtDay, fmtRange } from '../lib/dates.js';
import * as fmt from '../lib/format.js';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'JPY', 'KRW', 'INR', 'BRL', 'MXN', 'SGD', 'ZAR'];

function field(label, control, hint) {
  return h('label', { class: 'field' }, label, control, hint ? h('span', { style: 'font-size:12px' }, hint) : null);
}

function numberInput(value, { step = '1', min = '0', onInput }) {
  return h('input', { class: 'input', type: 'number', inputmode: 'decimal', step, min, value: String(value ?? ''), oninput: (e) => onInput(e.target.value) });
}

export function openSettings(ctx, { focus } = {}) {
  const s = ctx.settings;
  const body = h('div');

  // ---- studio -------------------------------------------------------------
  const themeSeg = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Theme' });
  const renderTheme = () => themeSeg.replaceChildren(...['system', 'light', 'dark'].map((t) => h('button', {
    type: 'button', 'aria-pressed': String(ctx.settings.theme === t),
    onclick: () => { ctx.setSettings({ theme: t }); renderTheme(); },
  }, t[0].toUpperCase() + t.slice(1))));
  renderTheme();
  body.append(h('section', { class: 'settings-section' },
    h('h3', null, 'Studio'),
    h('div', { class: 'form-grid' },
      h('div', { class: 'span-2' }, field('Studio name', h('input', { class: 'input', type: 'text', value: s.studioName, maxlength: '60', oninput: (e) => ctx.setSettings({ studioName: e.target.value || DEFAULT_SETTINGS.studioName }) }))),
      field('Currency', h('select', { class: 'select', onchange: (e) => ctx.setSettings({ currency: e.target.value }) },
        ...CURRENCIES.map((c) => h('option', { value: c, selected: c === s.currency || null }, c))), 'Display only — no conversion'),
      h('div', { class: 'field' }, 'Theme', themeSeg))));

  // ---- goal & tax -----------------------------------------------------------
  body.append(h('section', { class: 'settings-section', id: 'settings-goal' },
    h('h3', null, 'Goal & taxes'),
    h('div', { class: 'form-grid' },
      field('Monthly net revenue goal', numberInput(s.monthlyGoal, { step: '100', onInput: (v) => ctx.setSettings({ monthlyGoal: Math.max(0, +v || 0) }) }), 'After store fees & refunds. 0 hides the goal.'),
      field('Set aside for tax (%)', numberInput(Math.round((s.taxRate || 0) * 1000) / 10, { step: '1', onInput: (v) => ctx.setSettings({ taxRate: Math.max(0, Math.min(90, +v || 0)) / 100 }) }), 'Used for "keep after tax" on Profit.'))));

  // ---- costs ----------------------------------------------------------------
  const costList = h('div', { style: 'display:grid; gap:8px' });
  const costTotal = h('p');
  const renderCosts = () => {
    const costs = ctx.settings.costs;
    costList.replaceChildren(...costs.map((c, i) => h('div', { class: 'cost-row' },
      h('input', { class: 'input', type: 'text', value: c.name, 'aria-label': 'Cost name', oninput: (e) => { costs[i].name = e.target.value; ctx.setSettings({ costs }); } }),
      h('input', { class: 'input', type: 'number', inputmode: 'decimal', min: '0', step: '1', value: String(c.amount), 'aria-label': `${c.name} amount`, oninput: (e) => { costs[i].amount = Math.max(0, +e.target.value || 0); ctx.setSettings({ costs }); updTotal(); } }),
      h('select', { class: 'select', 'aria-label': `${c.name} billing`, onchange: (e) => { costs[i].cadence = e.target.value; ctx.setSettings({ costs }); updTotal(); } },
        h('option', { value: 'monthly', selected: c.cadence !== 'yearly' || null }, 'monthly'),
        h('option', { value: 'yearly', selected: c.cadence === 'yearly' || null }, 'yearly')),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Remove ${c.name}`, onclick: () => { costs.splice(i, 1); ctx.setSettings({ costs }); renderCosts(); } }, icon('trash')))));
    updTotal();
  };
  const updTotal = () => { costTotal.textContent = `${fmt.money(monthlyCost(ctx.settings), { cents: false })} per month, spread daily across every chart and the Profit tile.`; };
  renderCosts();
  body.append(h('section', { class: 'settings-section' },
    h('h3', null, 'Running costs'), costTotal, costList,
    h('div', { class: 'btn-row' }, h('button', {
      class: 'btn btn-sm', type: 'button',
      onclick: () => { ctx.settings.costs.push({ name: 'New cost', amount: 0, cadence: 'monthly' }); ctx.setSettings({ costs: ctx.settings.costs }); renderCosts(); costList.lastChild?.querySelector('input')?.select(); },
    }, icon('plus', 'icon-sm'), 'Add cost'))));

  // ---- data -------------------------------------------------------------------
  const ds = ctx.ds;
  const result = h('div', { hidden: true });
  const fileInput = h('input', { type: 'file', accept: '.csv,text/csv,text/plain', hidden: true, onchange: (e) => handleFile(e.target.files?.[0]) });
  async function handleFile(file) {
    if (!file) return;
    result.hidden = false;
    result.className = 'import-result';
    result.replaceChildren('Reading…');
    try {
      if (file.size > 40 * 1024 * 1024) throw new Error('File is larger than 40 MB.');
      const text = await file.text();
      const { dataset, summary } = importCSV(text, { feeSettings: ctx.settings.fees, fileName: file.name });
      await ctx.useDataset(dataset);
      setKids(result,
        h('strong', null, `Imported ${fmt.int(summary.rows)} rows`),
        h('span', null, `${summary.from} → ${summary.to} · ${summary.apps} app${summary.apps === 1 ? '' : 's'} · ${summary.platforms} platform${summary.platforms === 1 ? '' : 's'} · ${summary.streams} stream${summary.streams === 1 ? '' : 's'}`),
        summary.feesEstimated ? h('span', null, `Fees estimated for ${fmt.int(summary.feesEstimated)} rows from your store fee settings.`) : null,
        summary.skipped ? h('span', null, `Skipped ${summary.skipped} row${summary.skipped === 1 ? '' : 's'}:`) : null,
        summary.errors.length ? h('ul', null, ...summary.errors.map((e) => h('li', null, e))) : null);
      renderDataInfo();
    } catch (err) {
      result.className = 'import-result is-error';
      result.replaceChildren(h('strong', null, 'Import failed'), h('span', null, err.message || String(err)));
    } finally {
      fileInput.value = '';
    }
  }
  const dataInfo = h('dl', { class: 'kv' });
  const sampleBtn = h('button', {
    class: 'btn btn-sm btn-danger', type: 'button',
    onclick: async () => {
      if (!confirm('Remove the imported data from this device and go back to the sample studio?')) return;
      await ctx.useSample();
      renderDataInfo();
      result.hidden = true;
    },
  }, 'Remove import, use sample');
  const renderDataInfo = () => {
    const d = ctx.ds;
    dataInfo.replaceChildren(
      h('dt', null, 'Source'), h('dd', null, d.source === 'sample' ? 'Sample studio (simulated)' : d.name),
      h('dt', null, 'Covers'), h('dd', null, fmtRange(d.minDay, d.maxDay)),
      h('dt', null, 'Rows'), h('dd', null, `${fmt.int(d.money.length)} revenue · ${fmt.int(d.activity.length)} activity`),
      h('dt', null, 'Apps'), h('dd', null, d.dims.app.map((a) => a.name).join(', ')));
    sampleBtn.hidden = d.source === 'sample';
  };
  renderDataInfo();
  const columnsHelp = h('details', null,
    h('summary', { style: 'cursor:pointer; font-size:13.5px; font-weight:600' }, 'CSV columns'),
    h('p', { style: 'margin-top:8px' }, 'One row per day × app × platform × revenue stream. Headers are matched loosely (e.g. "Revenue" works for gross). Subscriber columns are summed per day × app × platform, so put them on one row.'),
    h('dl', { class: 'kv', style: 'margin-top:8px' }, ...COLUMN_SPEC.flatMap((c) => [
      h('dt', null, h('code', null, c.key), c.required ? ' *' : ''), h('dd', { style: 'text-align:left; font-weight:400' }, c.help)])));
  body.append(h('section', { class: 'settings-section', id: 'settings-data' },
    h('h3', null, 'Data'),
    h('p', null, 'Everything stays on this device. Imports are stored in the browser and work offline.'),
    dataInfo,
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn btn-sm btn-primary', type: 'button', onclick: () => fileInput.click() }, icon('upload', 'icon-sm'), 'Import CSV'),
      h('button', { class: 'btn btn-sm', type: 'button', onclick: () => downloadFile('studio-kpi-template.csv', templateCSV()) }, icon('download', 'icon-sm'), 'Template'),
      h('button', {
        class: 'btn btn-sm', type: 'button',
        onclick: () => {
          const v = ctx.view;
          downloadFile(`studio-daily-${toYMD(v.range.start)}_${toYMD(v.range.end)}.csv`, exportDatasetCSV(ctx.ds, { start: v.range.start, end: v.range.end, filter: v.filter }));
        },
      }, icon('download', 'icon-sm'), 'Export current range'),
      sampleBtn),
    fileInput, result, columnsHelp));

  // ---- milestones -----------------------------------------------------------
  const notesList = h('div');
  const renderNotes = () => {
    const notes = [...ctx.settings.notes].sort((a, b) => a.date.localeCompare(b.date));
    const sampleEvents = ctx.ds.events;
    setKids(notesList,
      ...notes.map((n) => h('div', { class: 'note-row' },
        h('div', null, n.label, h('small', null, fmtDay(parseYMD(n.date), { month: 'short', day: 'numeric', year: 'numeric' }))),
        h('button', {
          class: 'icon-btn', type: 'button', 'aria-label': `Remove ${n.label}`,
          onclick: () => { ctx.setSettings({ notes: ctx.settings.notes.filter((x) => x !== n) }); renderNotes(); },
        }, icon('trash')))),
      sampleEvents.length ? h('p', { style: 'margin-top:8px' }, `${sampleEvents.length} milestones come with the ${ctx.ds.source === 'sample' ? 'sample data' : 'dataset'}.`) : null,
    );
  };
  renderNotes();
  const noteDate = h('input', { class: 'input', type: 'date', value: toYMD(ctx.ds.maxDay), 'aria-label': 'Milestone date' });
  const noteLabel = h('input', { class: 'input', type: 'text', placeholder: 'e.g. Launched v2 paywall', maxlength: '80', 'aria-label': 'Milestone label' });
  body.append(h('section', { class: 'settings-section' },
    h('h3', null, 'Milestones'),
    h('p', null, 'Releases, price changes and features show as dots under the revenue chart and in tooltips.'),
    notesList,
    h('div', { class: 'form-grid' }, noteDate, noteLabel),
    h('div', { class: 'btn-row' }, h('button', {
      class: 'btn btn-sm', type: 'button',
      onclick: () => {
        const d = parseYMD(noteDate.value);
        const label = noteLabel.value.trim();
        if (d == null || !label) { (d == null ? noteDate : noteLabel).focus(); return; }
        ctx.setSettings({ notes: [...ctx.settings.notes, { date: toYMD(d), label }] });
        noteLabel.value = '';
        renderNotes();
        toast('Milestone added');
      },
    }, icon('plus', 'icon-sm'), 'Add milestone'))));

  // ---- fees -------------------------------------------------------------------
  const fees = ctx.settings.fees;
  const feeIn = (key, label, scale = 100) => field(label, numberInput(Math.round(fees[key] * scale * 100) / 100, {
    step: scale === 100 ? '0.1' : '0.01',
    onInput: (v) => { fees[key] = Math.max(0, +v || 0) / scale; ctx.setSettings({ fees }); },
  }));
  body.append(h('section', { class: 'settings-section' },
    h('h3', null, 'Store fees for imports'),
    h('p', null, 'Used only when an imported row has no fees value. Small Business Program / reduced Play rate is 15%.'),
    h('div', { class: 'form-grid' },
      feeIn('appStore', 'App Store (%)'), feeIn('googlePlay', 'Google Play (%)'),
      feeIn('web', 'Web / Stripe (%)'), feeIn('webFixed', 'Web fixed fee per charge', 1))));

  // ---- app --------------------------------------------------------------------
  body.append(h('section', { class: 'settings-section' },
    h('h3', null, 'App'),
    h('p', null, ctx.offlineReady ? 'Installed for offline use: the dashboard and your data load with no connection.' : 'Open this page once over http(s) to cache it for offline use.'),
    ctx.canInstall() ? h('div', { class: 'btn-row' }, h('button', { class: 'btn btn-sm', type: 'button', onclick: () => ctx.install() }, icon('install', 'icon-sm'), 'Install app')) : h('p', null, 'On iPhone/iPad: Share → Add to Home Screen. On Android: browser menu → Install app.'),
    h('div', { class: 'btn-row' }, h('button', {
      class: 'btn btn-sm btn-danger', type: 'button',
      onclick: () => { if (confirm('Reset all settings (goal, costs, milestones, fees) to defaults?')) { ctx.resetSettings(); closeSheet(); toast('Settings reset'); } },
    }, 'Reset settings'))));

  const sheet = openSheet({ title: 'Settings', content: body, mode: 'dialog', full: true });
  if (focus) {
    requestAnimationFrame(() => {
      const target = sheet.body.querySelector(`#settings-${focus}`);
      target?.scrollIntoView({ block: 'start' });
      target?.querySelector('input, button')?.focus({ preventScroll: true });
    });
  }
}

export function openDefinitions() {
  const defs = [
    ['Net revenue', 'Gross sales minus store/payment fees and refunds — what actually reaches you (before tax and your own costs).'],
    ['Growth', 'Compound monthly growth rate of MRR across the range: (MRR at end ÷ MRR at start)^(30.4 ÷ days) − 1. Net new MRR = end − start.'],
    ['Churn', 'Subscribers lost ÷ average active subscribers, scaled to a 30.4-day month. Annual plans count as churn on the renewal date they lapse. MRR churn uses lost MRR (cancellations + downgrades) ÷ average MRR.'],
    ['MRR / ARR', 'Monthly recurring revenue from active subscriptions at the end of the range (annual plans count as price ÷ 12), before store fees. ARR = MRR × 12.'],
    ['ARPU & LTV', 'ARPU = MRR ÷ active subscribers. LTV ≈ ARPU × (net ÷ gross subscription revenue) ÷ monthly churn — a rough ceiling for what a subscriber is worth after fees.'],
    ['Profit', 'Net revenue minus your running costs (Settings), spread evenly per day. "Keep after tax" sets aside your tax percentage of positive profit. Costs are studio-wide even when filters are on.'],
    ['Comparison', 'Previous period = the same number of days just before. Ranges that start on the 1st (month to date, last month, quarter, year) compare whole calendar months instead, e.g. Dec 1–8 vs Nov 1–8.'],
    ['Partial periods', 'Weeks and months cut by the range edges are drawn faded (dashed on rate lines such as churn), and tooltips say how many days they cover.'],
    ['Monthly goal', 'Month-to-date net revenue, studio-wide. The projection adds the last 28 days’ average per day for the days left.'],
  ];
  openSheet({
    title: 'How metrics are calculated',
    mode: 'dialog',
    content: h('dl', { class: 'defs' }, ...defs.flatMap(([t, d]) => [h('dt', null, t), h('dd', null, d)])),
  });
}
