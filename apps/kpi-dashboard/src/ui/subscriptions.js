// Subscription health: MRR, MRR movements, subscribers & churn, and the
// install → trial → paid funnel.

import { h } from './dom.js';
import { ChartCard } from './chartcard.js';
import { drawLines } from '../charts/lines.js';
import { drawDivergingColumns } from '../charts/columns.js';
import { series as seriesOf, change } from '../metrics/engine.js';
import * as fmt from '../lib/format.js';

/** Explains dashed edge segments when the range cuts a week or month short. */
function partialNote(buckets, unit) {
  const cut = buckets.filter((b) => b.partial);
  if (!cut.length) return '';
  const days = cut.map((b) => `${b.days} day${b.days === 1 ? '' : 's'}`).join(' and ');
  return ` Dashed where the range cuts a ${unit} short (${days}), so the rate is noisier.`;
}

const NEW = 'var(--s1)';
const EXPANSION = 'var(--s3)';
const LOST = 'var(--s8)';

export function createSubscriptionSection() {
  const head = h('div', { class: 'section-head' }, h('h2', { id: 'subscriptions' }, 'Subscriptions'));
  const mrr = new ChartCard({ title: 'MRR' });
  const moves = new ChartCard({ title: 'MRR movements' });
  const subs = new ChartCard({ title: 'Active subscribers' });
  const churn = new ChartCard({ title: 'Monthly churn rate' });
  const funnel = new ChartCard({ title: 'Acquisition funnel', tableToggle: false });
  const funnelBody = h('div', { class: 'funnel' });
  funnel.host.replaceWith(funnelBody);
  const empty = h('div', { class: 'card chart-empty', hidden: true },
    'No subscriber data. Add active_subs and mrr columns to your CSV to see MRR, churn and growth.');
  const el = h('div', { class: 'stack' }, head, empty,
    h('div', { class: 'grid-2' }, mrr.el, moves.el),
    h('div', { class: 'grid-2' }, subs.el, churn.el),
    funnel.el);

  function update(view) {
    const { ds, cur, prev, buckets, k, kp, gran } = view;
    const has = ds.flags.hasSubs;
    empty.hidden = has;
    for (const c of [mrr, moves, subs, churn]) c.el.hidden = !has;
    funnel.el.hidden = !(ds.flags.hasInstalls || ds.flags.hasTrials);
    const n = buckets.length;
    const unit = gran === 'day' ? 'day' : gran;

    if (has) {
      // ---- MRR ------------------------------------------------------------
      const mrrVals = seriesOf(cur, 'mrr');
      const compVals = prev ? Array.from({ length: n }, (_, i) => (i < prev.buckets.length ? prev.B.mrrEnd[i] : null)) : null;
      mrr.setTitle('MRR', `End of each ${unit} · before store fees`);
      mrr.setLegend(compVals ? [{ name: 'MRR', color: 'var(--accent)', type: 'line' }, { name: view.state.compare === 'yoy' ? 'Last year' : 'Previous period', color: 'var(--compare)', type: 'line' }] : []);
      mrr.setNote(kp ? `${fmt.signedMoney(k.mrrEnd - kp.mrrEnd, { cents: false })} (${fmt.signedPct(change(k.mrrEnd, kp.mrrEnd))}) ${view.compareLabel}` : '');
      mrr.draw((host) => drawLines(host, {
        buckets, yZero: false,
        series: [{ name: 'MRR', color: 'var(--accent)', values: mrrVals, area: true }],
        compare: compVals ? { values: compVals } : null,
        formatAxis: fmt.moneyAxis,
        formatEnd: (v) => fmt.money(v, { compact: true, cents: false }),
        height: 210,
        tooltip: (i) => ({
          title: buckets[i].title,
          rows: [
            { value: fmt.money(mrrVals[i], { cents: false }), label: 'MRR', color: 'var(--accent)', strong: true },
            ...(compVals?.[i] != null ? [{ value: fmt.money(compVals[i], { cents: false }), label: view.state.compare === 'yoy' ? 'last year' : 'previous period', color: 'var(--compare)' }] : []),
          ],
          footer: [{ value: fmt.money(mrrVals[i] * 12, { compact: true, cents: false }), label: 'annual run rate' }],
        }),
        describe: (i) => `${buckets[i].title}: MRR ${fmt.money(mrrVals[i], { cents: false })}`,
      }), `MRR over ${view.rangeText}.`);
      mrr.setTable([{ label: 'Period' }, { label: 'MRR' }, ...(compVals ? [{ label: 'Comparison' }] : [])],
        buckets.map((b, i) => [b.title, fmt.money(mrrVals[i], { cents: false }), ...(compVals ? [compVals[i] == null ? '—' : fmt.money(compVals[i], { cents: false })] : [])]));

      // ---- MRR movements ----------------------------------------------------
      const B = cur.B;
      const newV = Array.from(B.newMrr), expV = Array.from(B.expMrr);
      const lostV = Array.from({ length: n }, (_, i) => B.churnMrr[i] + B.conMrr[i]);
      const netV = seriesOf(cur, 'netNewMrr');
      const showExp = expV.some((v) => v > 0);
      moves.setTitle('MRR movements', `Gained vs lost per ${unit}; line = net new MRR`);
      moves.setLegend([
        { name: 'New', color: NEW },
        ...(showExp ? [{ name: 'Expansion', color: EXPANSION }] : []),
        { name: 'Churn & downgrades', color: LOST },
        { name: 'Net new', color: 'var(--ink-1)', type: 'line' },
      ]);
      const hasMoves = ds.flags.hasMovements;
      moves.setEmpty(hasMoves ? null : 'Add new_mrr and churned_mrr columns to see where MRR comes from and goes.');
      moves.setNote(hasMoves ? `${fmt.money(k.newMrr + k.expMrr, { cents: false })} gained, ${fmt.money(k.lostMrr, { cents: false })} lost in ${view.rangeText}.` : '');
      if (hasMoves) {
        moves.draw((host) => drawDivergingColumns(host, {
          buckets,
          pos: [{ name: 'New', color: NEW, values: newV }, ...(showExp ? [{ name: 'Expansion', color: EXPANSION, values: expV }] : [])],
          neg: [{ name: 'Churn & downgrades', color: LOST, values: lostV }],
          net: netV,
          formatAxis: fmt.moneyAxis, height: 210,
          tooltip: (i) => ({
            title: buckets[i].title,
            rows: [
              { value: fmt.signedMoney(newV[i]), label: 'new', color: NEW, key: 'rect' },
              ...(showExp ? [{ value: fmt.signedMoney(expV[i]), label: 'expansion', color: EXPANSION, key: 'rect' }] : []),
              { value: fmt.signedMoney(-B.churnMrr[i]), label: 'churned', color: LOST, key: 'rect' },
              ...(B.conMrr[i] ? [{ value: fmt.signedMoney(-B.conMrr[i]), label: 'downgrades', color: LOST, key: 'rect' }] : []),
            ],
            footer: [{ value: fmt.signedMoney(netV[i]), label: 'net new MRR', tone: netV[i] >= 0 ? 'good' : 'bad' }],
          }),
          describe: (i) => `${buckets[i].title}: net new MRR ${fmt.signedMoney(netV[i])}`,
        }), `MRR gained and lost per ${unit}.`);
        moves.setTable(
          [{ label: 'Period' }, { label: 'New' }, ...(showExp ? [{ label: 'Expansion' }] : []), { label: 'Churned' }, { label: 'Downgrades' }, { label: 'Net new' }],
          buckets.map((b, i) => [b.title, fmt.money(newV[i]), ...(showExp ? [fmt.money(expV[i])] : []), fmt.money(B.churnMrr[i]), fmt.money(B.conMrr[i]), fmt.signedMoney(netV[i])]),
        );
      }

      // ---- subscribers & churn ---------------------------------------------
      const activeV = seriesOf(cur, 'active');
      subs.setTitle('Active subscribers', `End of each ${unit}`);
      subs.setNote(`${fmt.int(k.newSubs)} new, ${fmt.int(k.churned)} lost → ${fmt.signedInt(k.netSubs)} net.`);
      subs.draw((host) => drawLines(host, {
        buckets, yZero: false,
        series: [{ name: 'Subscribers', color: 'var(--accent)', values: activeV, area: true }],
        formatAxis: fmt.countAxis, formatEnd: (v) => fmt.compact(v), height: 190,
        tooltip: (i) => ({
          title: buckets[i].title,
          rows: [
            { value: fmt.int(activeV[i]), label: 'active subscribers', color: 'var(--accent)', strong: true },
            { value: fmt.signedInt(B.newSubs[i]), label: 'new', key: 'none' },
            { value: fmt.signedInt(-B.churned[i]), label: 'lost', key: 'none' },
          ],
        }),
        describe: (i) => `${buckets[i].title}: ${fmt.int(activeV[i])} subscribers`,
      }), 'Active subscribers over time.');
      subs.setTable([{ label: 'Period' }, { label: 'Active' }, { label: 'New' }, { label: 'Lost' }],
        buckets.map((b, i) => [b.title, fmt.int(activeV[i]), fmt.int(B.newSubs[i]), fmt.int(B.churned[i])]));

      const churnV = view.churn.subs;
      const revChurnV = view.churn.mrr;
      churn.setTitle('Monthly churn rate', view.churn.rolling ? 'Trailing 7 days, as a monthly rate' : `Subscribers lost per month ÷ average active`);
      churn.setEmpty(ds.flags.hasChurn ? null : 'Add a churned_subs column to see churn.');
      churn.setNote(ds.flags.hasChurn ? `Range average ${fmt.pct(k.churnRate)}/mo${kp?.churnRate != null ? ` (${fmt.signedPp(k.churnRate - kp.churnRate)} ${view.compareLabel})` : ''}.${view.churn.rolling ? '' : partialNote(buckets, unit)}` : '');
      if (ds.flags.hasChurn) {
        churn.draw((host) => drawLines(host, {
          buckets, yZero: true, dashPartial: !view.churn.rolling,
          series: [{ name: 'Churn', color: 'var(--accent)', values: churnV }],
          formatAxis: (v) => fmt.pct(v, v !== 0 && Math.abs(v) < 0.1 ? 1 : 0), formatEnd: (v) => fmt.pct(v), height: 190,
          tooltip: (i) => ({
            title: buckets[i].title,
            rows: [
              { value: fmt.pct(churnV[i]), label: 'subscriber churn /mo', color: 'var(--accent)', strong: true },
              { value: fmt.pct(revChurnV[i]), label: 'MRR churn /mo', key: 'none' },
              { value: fmt.int(B.churned[i]), label: `lost this ${unit}`, key: 'none' },
            ],
          }),
          describe: (i) => `${buckets[i].title}: churn ${fmt.pct(churnV[i])} per month`,
        }), 'Monthly churn rate over time.');
        churn.setTable([{ label: 'Period' }, { label: 'Churn /mo' }, { label: 'MRR churn /mo' }, { label: 'Lost' }],
          buckets.map((b, i) => [b.title, fmt.pct(churnV[i]), fmt.pct(revChurnV[i]), fmt.int(B.churned[i])]));
      }
    }

    // ---- funnel ---------------------------------------------------------------
    if (!funnel.el.hidden) {
      const steps = [
        { label: 'Installs', value: k.installs, color: '#84b9f3' },
        { label: 'Trials started', value: k.trials, color: '#519ced', rate: k.installs ? k.trials / k.installs : null, rateLabel: 'of installs' },
        { label: 'New paid subscribers', value: k.newSubs, color: '#2370cd', rate: k.trials ? k.newSubs / k.trials : null, rateLabel: 'per trial (incl. direct purchases)' },
      ].filter((s) => s.value > 0 || s.label === 'Installs');
      const max = Math.max(...steps.map((s) => s.value), 1);
      funnel.setTitle('Acquisition funnel', `${view.rangeText} · ${k.installs ? fmt.pct(k.newSubs / k.installs, 2) : '—'} of installs became paying subscribers`);
      funnelBody.replaceChildren(...steps.map((s) => h('div', { class: 'funnel-row' },
        h('span', null, s.label), h('span', { class: 'f-val' }, fmt.int(s.value)),
        h('div', { class: 'funnel-bar', role: 'img', 'aria-label': `${s.label}: ${fmt.int(s.value)}` },
          h('span', { style: { width: `${(s.value / max) * 100}%`, background: s.color } })),
        s.rate != null ? h('span', { class: 'f-rate' }, `${fmt.pct(s.rate)} ${s.rateLabel}`) : null)));
      funnel.setNote(k.trialConvRate != null ? `Trial-to-paid: ${fmt.pct(k.trialConvRate)} of trials that ended in this range converted.` : '');
    }
  }
  return { el, update };
}
