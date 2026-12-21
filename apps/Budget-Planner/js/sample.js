// Realistic demo data so a new user can explore every screen before
// entering their own numbers. Seeded, so it is the same on every run.

import { createInitialState, sortTransactions, uid } from './model.js';
import { addMonths, daysInMonth, monthKey } from './dates.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BUDGETS = {
  housing: 150000,
  groceries: 52000,
  dining: 12000,
  transport: 20000,
  utilities: 21000,
  shopping: 15000,
  fun: 10000,
  subscriptions: 4000,
};

export function buildSampleState({ today, currency, locale } = {}) {
  const rand = mulberry32(20261121);
  const between = (min, max) => Math.round(min + rand() * (max - min));
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const state = createInitialState({ locale });
  if (currency) state.settings.currency = currency;
  state.meta.onboarded = true;
  for (const cat of state.categories) {
    if (BUDGETS[cat.id]) cat.budget = BUDGETS[cat.id];
  }

  const txs = [];
  const add = (type, categoryId, amount, date, note = '') => {
    if (date > today) return;
    const stamp = `${date}T12:00:00.000Z`;
    txs.push({ id: uid(), type, categoryId, amount, date, note, createdAt: stamp, updatedAt: stamp });
  };

  const thisMonth = monthKey(today);
  for (let m = 5; m >= 0; m -= 1) {
    const key = addMonths(thisMonth, -m);
    const days = daysInMonth(key);
    const d = (n) => `${key}-${String(Math.min(n, days)).padStart(2, '0')}`;

    add('income', 'salary', 245000, d(1), 'Paycheck');
    add('income', 'salary', 245000, d(15), 'Paycheck');
    if (rand() > 0.35) add('income', 'freelance', between(18000, 64000), d(between(6, 26)), pick(['Logo design', 'Website fixes', 'Consulting call', 'Illustration']));
    if (m % 3 === 1) add('income', 'investments', between(4200, 9800), d(28), 'Dividends');

    add('expense', 'housing', 145000, d(1), 'Rent');
    add('expense', 'utilities', between(6800, 9800), d(4), 'Electricity');
    add('expense', 'utilities', 5500, d(9), 'Internet');
    add('expense', 'utilities', between(2400, 3600), d(17), 'Water');
    add('expense', 'subscriptions', 1599, d(3), 'Streaming');
    add('expense', 'subscriptions', 1099, d(12), 'Music');
    add('expense', 'subscriptions', 299, d(20), 'Cloud storage');
    add('expense', 'transport', 8900, d(2), 'Monthly transit pass');

    for (let week = 0; week < 5; week += 1) {
      const day = 2 + week * 7 + between(0, 2);
      if (day > days) break;
      add('expense', 'groceries', between(6200, 13800), d(day), pick(['Weekly groceries', 'Farmers market', 'Supermarket', '']));
      if (rand() > 0.3) add('expense', 'dining', between(1400, 5200), d(day + between(1, 3)), pick(['Lunch with Sam', 'Ramen', 'Coffee & pastry', 'Pizza night', 'Brunch', 'Tacos']));
      if (rand() > 0.55) add('expense', 'transport', between(1200, 3400), d(day + 2), pick(['Rideshare', 'Gas', 'Parking']));
    }
    if (rand() > 0.3) add('expense', 'shopping', between(2500, 14000), d(between(5, 27)), pick(['New sneakers', 'Home goods', 'Books', 'Kitchen stuff']));
    if (rand() > 0.4) add('expense', 'fun', between(1500, 6500), d(between(8, 24)), pick(['Concert tickets', 'Movie night', 'Bowling', 'Museum']));
    if (rand() > 0.6) add('expense', 'health', between(1500, 9000), d(between(5, 25)), pick(['Pharmacy', 'Dentist copay', 'Gym drop-in']));
    if (m === 4) add('expense', 'travel', 42000, d(19), 'Weekend trip');
    if (m === 1) add('expense', 'gifts', 6500, d(22), 'Birthday gift');

    add('savings', 'savings', m === 2 ? 30000 : 50000, d(16), 'Monthly transfer');
  }
  // A recent dinner pushes Dining out over its budget so every state shows up.
  const dinnerDay = Math.max(1, Number(today.slice(8, 10)) - 2);
  add('expense', 'dining', 9640, `${thisMonth}-${String(dinnerDay).padStart(2, '0')}`, 'Dinner with friends');

  state.transactions = sortTransactions(txs);
  const deadline = `${addMonths(thisMonth, 19)}-01`;
  state.goal = {
    name: 'Emergency fund',
    icon: '🛟',
    target: 1200000,
    startingAmount: 250000,
    deadline,
    createdAt: new Date().toISOString(),
  };
  return state;
}
