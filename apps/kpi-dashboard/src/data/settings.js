// User settings (studio-level assumptions the data can't know).

import { loadJSON, saveJSON } from './storage.js';

export const DEFAULT_SETTINGS = {
  studioName: 'Northlight Studio',
  currency: 'USD',
  theme: 'system', // 'system' | 'light' | 'dark'
  monthlyGoal: 15000,
  taxRate: 0.25,
  costs: [
    { name: 'Servers & database', amount: 46, cadence: 'monthly' },
    { name: 'Tide data API', amount: 59, cadence: 'monthly' },
    { name: 'Design & dev tools', amount: 38, cadence: 'monthly' },
    { name: 'Apple Developer Program', amount: 99, cadence: 'yearly' },
    { name: 'Email, domains & bookkeeping', amount: 31, cadence: 'monthly' },
    { name: 'Paid acquisition', amount: 250, cadence: 'monthly' },
  ],
  fees: { appStore: 0.15, googlePlay: 0.15, web: 0.029, webFixed: 0.3 },
  notes: [], // [{ date: 'YYYY-MM-DD', label }]
};

export function loadSettings() {
  const saved = loadJSON('settings', null);
  const s = { ...structuredClone(DEFAULT_SETTINGS), ...(saved || {}) };
  s.fees = { ...DEFAULT_SETTINGS.fees, ...(saved?.fees || {}) };
  if (!Array.isArray(s.costs)) s.costs = structuredClone(DEFAULT_SETTINGS.costs);
  if (!Array.isArray(s.notes)) s.notes = [];
  return s;
}

export function saveSettings(s) {
  return saveJSON('settings', s);
}

export function dailyCost(settings) {
  let perYear = 0;
  for (const c of settings.costs || []) {
    const amt = Number(c.amount) || 0;
    perYear += c.cadence === 'yearly' ? amt : amt * 12;
  }
  return perYear / 365.25;
}

export function monthlyCost(settings) {
  return dailyCost(settings) * 365.25 / 12;
}
