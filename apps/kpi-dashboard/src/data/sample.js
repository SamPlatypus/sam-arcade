// A simulated three-year history for a fictional one-person app studio.
//
// The point is realism, not randomness: each app runs a small daily model
// (installs → trials → paid → churn / annual renewals), with seasonality,
// store features, a price increase, a launch decay and an ad-market slump,
// so the dashboard has real stories to surface. Every number is generated
// on device from a fixed seed — no network, identical on every reload.

import { dayFromParts, parseYMD, partsFromDay, weekdayOf, localToday } from '../lib/dates.js';
import { makeRng } from '../lib/rng.js';
import { Columns, MONEY_FIELDS, ACTIVITY_FIELDS, createDataset } from './dataset.js';

export const SAMPLE_START = dayFromParts(2024, 1, 1);
const YEAR = 365.25;
const MONTH = 30.4375;

export const SAMPLE_PLATFORMS = [
  { id: 'appstore', name: 'App Store', feeRate: 0.15, fixedFee: 0 },
  { id: 'googleplay', name: 'Google Play', feeRate: 0.15, fixedFee: 0 },
  { id: 'web', name: 'Web (Stripe)', feeRate: 0.029, fixedFee: 0.3 },
];

export const SAMPLE_STREAMS = [
  { id: 'subscriptions', name: 'Subscriptions' },
  { id: 'purchases', name: 'In-app & one-time' },
  { id: 'ads', name: 'Ads' },
];

// How each store's audience differs from the app's baseline.
const PLATFORM_MODS = {
  appstore: { conv: 1, churn: 1, ads: 1 },
  googleplay: { conv: 0.72, churn: 1.2, ads: 0.68 },
  web: { conv: 1.15, churn: 0.82, ads: 1 },
};

const FLAT = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const CONSUMER_WEEK = [1.08, 0.98, 0.97, 0.98, 0.99, 0.98, 1.06]; // Sun..Sat

export const SAMPLE_APPS = [
  {
    id: 'burrow', name: 'Budget Burrow', blurb: 'Budgeting & bill tracking',
    launch: '2022-09-12', platformLaunch: { web: '2024-09-02' },
    platforms: { appstore: 1, googleplay: 0.5, web: 0.2 },
    installs: 44, growth: 0.27,
    monthSeason: [1.6, 1.25, 1.05, 0.95, 0.9, 0.85, 0.85, 0.88, 1.0, 0.98, 0.92, 0.8],
    weekSeason: [0.92, 1.12, 1.06, 1.02, 1.0, 0.96, 0.92],
    subs: {
      trialRate: 0.12, trialDays: 7, trialConv: 0.42, directRate: 0.005, annualShare: 0.45,
      prices: [
        { from: null, monthly: 3.99, annual: 29.99 },
        { from: '2025-06-03', monthly: 4.99, annual: 34.99 },
      ],
      monthlyChurn: 0.066, annualRenew: 0.62,
      upgradeRate: 0.0004, upgradeMrr: 2, downgradeRate: 0.00015, downgradeMrr: 2,
      initial: { monthly: 410, annual: 470 },
      refundRate: 0.012,
    },
  },
  {
    id: 'pomodrop', name: 'Pomodrop', blurb: 'Focus timer',
    launch: '2024-05-14', launchBoost: { mult: 4, tau: 8 },
    platforms: { appstore: 1, googleplay: 0.8 },
    installs: 140, growth: 0.12,
    monthSeason: [1.35, 1.1, 1.0, 0.95, 0.9, 0.78, 0.78, 0.95, 1.3, 1.1, 1.0, 0.85],
    weekSeason: [0.85, 1.12, 1.08, 1.05, 1.03, 0.98, 0.89],
    subs: {
      trialRate: 0.06, trialDays: 7, trialConv: 0.35, directRate: 0.003, annualShare: 0.5,
      prices: [{ from: null, monthly: 1.99, annual: 11.99 }],
      monthlyChurn: 0.085, annualRenew: 0.55,
      upgradeRate: 0, upgradeMrr: 0, downgradeRate: 0, downgradeMrr: 0,
      refundRate: 0.015,
    },
    iap: { rate: 0.0035, price: 24.99, sigma: 0, refundRate: 0.03 },
  },
  {
    id: 'tidewise', name: 'Tidewise', blurb: 'Tides & surf forecasts',
    launch: '2025-03-18', launchBoost: { mult: 3, tau: 10 },
    platforms: { appstore: 1, googleplay: 0.45 },
    installs: 72, growth: 0.25,
    monthSeason: [0.55, 0.6, 0.8, 1.0, 1.3, 1.6, 1.7, 1.5, 1.1, 0.8, 0.6, 0.5],
    weekSeason: [1.18, 0.92, 0.92, 0.94, 0.98, 1.06, 1.12],
    subs: {
      trialRate: 0.09, trialDays: 7, trialConv: 0.38, directRate: 0.004, annualShare: 0.35,
      prices: [{ from: null, monthly: 2.99, annual: 19.99 }],
      monthlyChurn: 0.09, annualRenew: 0.5,
      churnSeason: [1.1, 1.0, 0.9, 0.85, 0.8, 0.8, 0.85, 0.95, 1.25, 1.5, 1.4, 1.2],
      upgradeRate: 0, upgradeMrr: 0, downgradeRate: 0, downgradeMrr: 0,
      refundRate: 0.015,
    },
  },
  {
    id: 'hexhopper', name: 'Hex Hopper', blurb: 'Casual puzzle game',
    launch: '2025-09-18', launchBoost: { mult: 3.5, tau: 7 },
    platforms: { appstore: 1, googleplay: 1.3 },
    installs: 640, growth: -0.42,
    monthSeason: [0.9, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.05, 0.95, 0.95, 1.05, 1.3],
    weekSeason: CONSUMER_WEEK,
    dau: { retention: 0.93, perInstall: 0.45 },
    ads: { arpdau: 0.016, ecpmSeason: [0.72, 0.8, 0.88, 0.92, 0.95, 0.95, 0.95, 0.97, 1.0, 1.06, 1.2, 1.42] },
    iap: { perDau: 0.0012, price: 4.5, sigma: 0.35, refundRate: 0.04 },
  },
  {
    id: 'snipbox', name: 'Snipbox', blurb: 'Code snippet manager',
    launch: '2026-02-24', launchBoost: { mult: 9, tau: 5 },
    platforms: { web: 1, appstore: 0.35 },
    installs: 21, growth: 0.35,
    monthSeason: [1.05, 1.0, 1.0, 1.0, 0.95, 0.9, 0.85, 0.9, 1.0, 1.05, 1.05, 0.9],
    weekSeason: [0.6, 1.12, 1.15, 1.12, 1.1, 1.0, 0.6],
    subs: {
      trialRate: 0.22, trialDays: 14, trialConv: 0.28, directRate: 0.01, annualShare: 0.55,
      prices: [{ from: null, monthly: 6, annual: 48 }],
      monthlyChurn: 0.045, annualRenew: 0.7,
      upgradeRate: 0.0008, upgradeMrr: 8, downgradeRate: 0.0002, downgradeMrr: 8,
      refundRate: 0.02,
    },
    iap: { rate: 0.01, price: 49, sigma: 0, refundRate: 0.03 },
  },
];

// Milestones double as chart annotations.
export const SAMPLE_EVENTS = [
  { date: '2024-05-14', app: 'pomodrop', label: 'Pomodrop launches', kind: 'launch' },
  { date: '2024-09-02', app: 'burrow', label: 'Budget Burrow web app (Stripe) goes live', kind: 'release', platforms: ['web'] },
  { date: '2025-01-02', app: 'burrow', label: 'Budget Burrow featured on the App Store', kind: 'feature', platforms: ['appstore'], installs: { mult: 2.6, tau: 9 } },
  { date: '2025-03-18', app: 'tidewise', label: 'Tidewise launches', kind: 'launch' },
  { date: '2025-06-03', app: 'burrow', label: 'Budget Burrow price rise: $3.99 → $4.99/mo', kind: 'pricing' },
  { date: '2025-09-18', app: 'hexhopper', label: 'Hex Hopper launches', kind: 'launch' },
  { date: '2025-12-11', app: 'hexhopper', label: 'Hex Hopper featured on the App Store', kind: 'feature', platforms: ['appstore'], installs: { mult: 4.5, tau: 9 } },
  { date: '2026-02-24', app: 'snipbox', label: 'Snipbox launches on Product Hunt', kind: 'launch' },
  { date: '2026-04-07', app: 'pomodrop', label: 'Pomodrop 3.0 ships home-screen widgets', kind: 'release', installs: { mult: 1.9, tau: 12 } },
  { date: '2026-08-12', app: 'tidewise', label: 'Tidewise Android paywall redesign', kind: 'release', platforms: ['googleplay'], conv: 1.35 },
  { date: '2026-10-06', app: 'hexhopper', label: 'Ad network eCPM drop hits Hex Hopper', kind: 'incident', ads: { mult: 0.62, days: 24 } },
];

const r2 = (v) => Math.round(v * 100) / 100;

function priceAt(prices, day) {
  let cur = prices[0];
  for (const p of prices) if (p.from == null || p._from <= day) cur = p;
  return cur;
}

function makeCombo(app, ai, platform, pi, startDay) {
  const launch = parseYMD(app.platformLaunch?.[platform.id] || app.launch);
  const firstDay = Math.max(launch, startDay);
  const weightSum = Object.values(app.platforms).reduce((a, b) => a + b, 0);
  const share = app.platforms[platform.id] / weightSum;
  const rng = makeRng(`${app.id}:${platform.id}:v3`);
  const events = SAMPLE_EVENTS
    .filter((e) => e.app === app.id && (!e.platforms || e.platforms.includes(platform.id)))
    .map((e) => ({ ...e, _day: parseYMD(e.date) }));
  if (app.subs) for (const p of app.subs.prices) p._from = p.from ? parseYMD(p.from) : -Infinity;

  const c = {
    app, ai, platform, pi, rng, events, launch, firstDay, share,
    mods: PLATFORM_MODS[platform.id],
    trialRing: new Float64Array(64),
    mCount: 0, mMrr: 0, aCount: 0, aMrr: 0,
    renewals: new Map(),
    dau: 0,
  };

  // Apps that predate the window start with an installed subscriber base.
  const init = app.subs?.initial;
  if (init && launch < startDay) {
    const p0 = app.subs.prices[0];
    c.mCount = Math.round(init.monthly * share);
    c.mMrr = c.mCount * p0.monthly;
    for (let d = 1; d <= 365; d++) {
      const count = rng.poisson((init.annual * share) / 365);
      if (!count) continue;
      addRenewal(c, startDay - d + 365, count, p0.annual);
      c.aCount += count;
      c.aMrr += (count * p0.annual) / 12;
    }
  }
  return c;
}

function addRenewal(c, day, count, price) {
  const list = c.renewals.get(day);
  if (list) list.push({ count, price });
  else c.renewals.set(day, [{ count, price }]);
}

function installMultiplier(c, day) {
  let mult = 1;
  const boost = c.app.launchBoost;
  if (boost) {
    const age = day - c.launch;
    if (age >= 0) mult *= 1 + (boost.mult - 1) * Math.exp(-age / boost.tau);
  }
  for (const e of c.events) {
    if (!e.installs) continue;
    const t = day - e._day;
    if (t >= 0 && t < e.installs.tau * 8) mult *= 1 + (e.installs.mult - 1) * Math.exp(-t / e.installs.tau);
  }
  return mult;
}

function convMultiplier(c, day) {
  let mult = 1;
  for (const e of c.events) if (e.conv && day >= e._day) mult *= e.conv;
  return mult;
}

function adsMultiplier(c, day) {
  let mult = 1;
  for (const e of c.events) {
    if (!e.ads) continue;
    const t = day - e._day;
    if (t >= 0 && t < e.ads.days) mult *= e.ads.mult;
  }
  return mult;
}

function step(c, day, month, weekday, money, activity) {
  if (day < c.firstDay) return;
  const { app, rng, mods, platform } = c;
  const years = Math.min((day - Math.max(c.launch, SAMPLE_START)) / YEAR, 3.5);
  const trend = Math.pow(1 + app.growth, Math.max(0, years));
  const expected = app.installs * c.share * trend *
    app.monthSeason[month - 1] * (app.weekSeason || FLAT)[weekday] * installMultiplier(c, day);
  const installs = rng.poisson(expected * rng.noise(0.12));

  const act = {
    day, app: c.ai, platform: c.pi, installs,
    trials: 0, trialConv: 0, newSubs: 0, churned: 0, active: 0,
    mrr: 0, newMrr: 0, expMrr: 0, conMrr: 0, churnMrr: 0,
  };

  const pushMoney = (stream, gross, units, refundRate) => {
    if (gross <= 0) return;
    const fees = gross * platform.feeRate + units * platform.fixedFee;
    const refunds = Math.min(gross * 0.5, gross * refundRate * rng.noise(0.7));
    money.push({ day, app: c.ai, platform: c.pi, stream, gross: r2(gross), fees: r2(fees), refunds: r2(refunds), units: Math.round(units) });
  };

  // ---- Subscriptions -------------------------------------------------------
  const s = app.subs;
  if (s) {
    const price = priceAt(s.prices, day);
    const conv = s.trialConv * mods.conv * convMultiplier(c, day);
    const trials = rng.poisson(installs * s.trialRate);
    const matured = day - s.trialDays >= c.firstDay ? c.trialRing[(day - s.trialDays) % 64] : 0;
    c.trialRing[day % 64] = trials;
    const converted = rng.binomial(matured, Math.min(0.95, conv));
    const direct = rng.poisson(installs * s.directRate * mods.conv);
    const newSubs = converted + direct;
    const newAnnual = rng.binomial(newSubs, s.annualShare);
    const newMonthly = newSubs - newAnnual;

    // Monthly plans churn continuously.
    const churnMult = (s.churnSeason ? s.churnSeason[month - 1] : 1) * mods.churn;
    const hazard = 1 - Math.pow(1 - Math.min(0.9, s.monthlyChurn * churnMult), 1 / MONTH);
    const churnM = rng.binomial(c.mCount, hazard);
    const churnMrrM = c.mCount ? (churnM * c.mMrr) / c.mCount : 0;
    c.mCount -= churnM;
    c.mMrr -= churnMrrM;

    // Annual plans churn (or renew, at their original price) on their anniversary.
    let annualLost = 0, annualLostMrr = 0, renewGross = 0, renewUnits = 0;
    const due = c.renewals.get(day);
    if (due) {
      c.renewals.delete(day);
      const renewP = Math.max(0.05, Math.min(0.95, s.annualRenew - (mods.churn - 1) * 0.3));
      for (const cohort of due) {
        const kept = rng.binomial(cohort.count, renewP);
        const lost = cohort.count - kept;
        annualLost += lost;
        annualLostMrr += (lost * cohort.price) / 12;
        if (kept) {
          renewGross += kept * cohort.price;
          renewUnits += kept;
          addRenewal(c, day + 365, kept, cohort.price);
        }
      }
      c.aCount -= annualLost;
      c.aMrr -= annualLostMrr;
    }

    // New subscribers.
    c.mCount += newMonthly;
    c.mMrr += newMonthly * price.monthly;
    if (newAnnual) {
      c.aCount += newAnnual;
      c.aMrr += (newAnnual * price.annual) / 12;
      addRenewal(c, day + 365, newAnnual, price.annual);
    }

    // Plan upgrades / downgrades among monthly subscribers.
    let expMrr = 0, conMrr = 0;
    if (c.mCount > 0 && s.upgradeRate) {
      expMrr = rng.poisson(c.mCount * s.upgradeRate) * s.upgradeMrr;
      conMrr = Math.min(c.mMrr * 0.02, rng.poisson(c.mCount * s.downgradeRate) * s.downgradeMrr);
      c.mMrr += expMrr - conMrr;
    }

    // Cash: monthly renewals spread across the month; annual charges land on the day.
    const monthlyGross = (c.mMrr / MONTH) * rng.noise(0.06);
    const gross = monthlyGross + renewGross + newAnnual * price.annual;
    pushMoney(0, gross, c.mCount / MONTH + renewUnits + newAnnual, s.refundRate);

    Object.assign(act, {
      trials, trialConv: converted, newSubs,
      churned: churnM + annualLost,
      active: c.mCount + c.aCount,
      mrr: r2(c.mMrr + c.aMrr),
      newMrr: r2(newMonthly * price.monthly + (newAnnual * price.annual) / 12),
      expMrr: r2(expMrr), conMrr: r2(conMrr),
      churnMrr: r2(churnMrrM + annualLostMrr),
    });
  }

  // ---- Games: daily actives drive ads and consumables ---------------------
  if (app.dau) c.dau = c.dau * app.dau.retention + installs * app.dau.perInstall;

  if (app.iap) {
    const iap = app.iap;
    const buyers = iap.perDau
      ? rng.poisson(c.dau * iap.perDau)
      : rng.poisson(installs * iap.rate * mods.conv);
    if (buyers) {
      const gross = buyers * iap.price * (iap.sigma ? rng.noise(iap.sigma / Math.sqrt(buyers)) : 1);
      pushMoney(1, gross, buyers, iap.refundRate);
    }
  }

  if (app.ads) {
    const gross = c.dau * app.ads.arpdau * mods.ads * app.ads.ecpmSeason[month - 1] *
      adsMultiplier(c, day) * rng.noise(0.1);
    if (gross > 0) money.push({ day, app: c.ai, platform: c.pi, stream: 2, gross: r2(gross), fees: 0, refunds: 0, units: 0 });
  }

  activity.push(act);
}

/** Generate the sample dataset through `endDay` (default: yesterday on this device). */
export function generateSample({ endDay = localToday() - 1 } = {}) {
  const end = Math.max(endDay, SAMPLE_START + 90);
  const combos = [];
  SAMPLE_APPS.forEach((app, ai) => {
    SAMPLE_PLATFORMS.forEach((platform, pi) => {
      if (app.platforms[platform.id]) combos.push(makeCombo(app, ai, platform, pi, SAMPLE_START));
    });
  });
  const money = new Columns(MONEY_FIELDS);
  const activity = new Columns(ACTIVITY_FIELDS);
  for (let day = SAMPLE_START; day <= end; day++) {
    const { m } = partsFromDay(day);
    const wd = weekdayOf(day);
    for (const c of combos) step(c, day, m, wd, money, activity);
  }
  const appIndex = Object.fromEntries(SAMPLE_APPS.map((a, i) => [a.id, i]));
  const events = SAMPLE_EVENTS
    .map((e) => ({ day: parseYMD(e.date), label: e.label, kind: e.kind, app: appIndex[e.app] ?? null, sample: true }))
    .filter((e) => e.day <= end);
  return createDataset({
    source: 'sample',
    name: 'Sample studio (simulated)',
    dims: {
      app: SAMPLE_APPS.map(({ id, name, blurb }) => ({ id, name, blurb })),
      platform: SAMPLE_PLATFORMS.map(({ id, name }) => ({ id, name })),
      stream: SAMPLE_STREAMS.map(({ id, name }) => ({ id, name })),
    },
    money, activity, events,
    generatedAt: end,
  });
}

