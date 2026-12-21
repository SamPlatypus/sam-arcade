// End-to-end smoke test in a phone-sized Chromium.
//   npm start            (in one terminal)
//   node tests/e2e.smoke.cjs [baseUrl]
// Needs Playwright: `npm i -D playwright && npx playwright install chromium`.

const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const BASE = process.argv[2] || 'http://localhost:5173/';

async function step(name, fn) {
  process.stdout.write(`• ${name} … `);
  await fn();
  console.log('ok');
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, acceptDownloads: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  // The balance counts up to its new value; wait for the tween to finish.
  const heroValue = async () => {
    await page.waitForTimeout(750);
    return page.textContent('[data-hero]');
  };
  const settle = () => page.waitForTimeout(450);

  await page.goto(BASE);
  await page.waitForSelector('.hero');

  await step('first run shows the welcome card and an empty balance', async () => {
    assert.ok(await page.isVisible('.welcome'));
    assert.match(await heroValue(), /0\.00/);
  });

  await step('adding income updates the live balance', async () => {
    await page.click('.welcome [data-action="add"][data-type="income"]');
    await page.waitForSelector('#tx-amount');
    await page.fill('#tx-amount', '3000');
    await page.click('[data-cat="salary"]');
    assert.match(await page.textContent('.impact'), /3,000\.00/);
    await page.click('[data-f="save"]');
    await settle();
    assert.match(await heroValue(), /3,000\.00/);
    assert.ok(!(await page.isVisible('.welcome')), 'welcome goes away after first entry');
  });

  await step('adding an expense lowers it and shows in the breakdown', async () => {
    await page.click('.fab');
    await page.waitForSelector('#tx-amount');
    await page.fill('#tx-amount', '120.5');
    await page.click('[data-cat="groceries"]');
    await page.fill('#tx-note', 'Weekly shop');
    await page.click('[data-f="save"]');
    await settle();
    assert.match(await heroValue(), /2,879\.50/);
    assert.match(await page.textContent('.rank-list'), /Groceries/);
  });

  await step('validation blocks an empty amount', async () => {
    await page.click('.fab');
    await page.waitForSelector('#tx-amount');
    await page.click('[data-f="save"]');
    assert.match(await page.textContent('#tx-amount-err'), /amount/i);
    await page.goBack(); // Android back closes the sheet
    await settle();
    assert.equal(await page.$('.sheet'), null);
  });

  await step('editing a transaction', async () => {
    await page.click('.tx-row >> text=Weekly shop');
    await page.waitForSelector('#tx-amount');
    await page.fill('#tx-amount', '100');
    await page.click('[data-f="save"]');
    await settle();
    assert.match(await heroValue(), /2,900\.00/);
  });

  await step('delete with undo', async () => {
    await page.click('.tx-row >> text=Weekly shop');
    await page.waitForSelector('[data-f="delete"]');
    await page.click('[data-f="delete"]');
    await settle();
    assert.match(await heroValue(), /3,000\.00/);
    await page.click('.toast__action');
    await settle();
    assert.match(await heroValue(), /2,900\.00/);
  });

  await step('savings goal: create and contribute', async () => {
    await page.click('.tab[data-route="goal"]');
    await page.click('[data-action="edit-goal"]');
    await page.fill('#goal-name', 'New laptop');
    await page.fill('#goal-target', '1500');
    await page.click('[data-deadline]:first-child');
    await page.click('[data-f="save"]');
    await settle();
    await page.click('.goal-hero [data-action="add"]');
    await page.waitForSelector('#tx-amount');
    await page.fill('#tx-amount', '300');
    await page.click('[data-f="save"]');
    await settle();
    assert.match(await page.textContent('.goal-hero__pct'), /20%/);
  });

  await step('budgets editor and insights meters', async () => {
    await page.click('.tab[data-route="insights"]');
    await page.click('[data-action="edit-budgets"]');
    await page.fill('[data-budget="groceries"]', '90');
    await page.click('[data-f="save"]');
    await settle();
    assert.match(await page.textContent('.budget-list'), /Over by/);
  });

  await step('activity search and filters', async () => {
    await page.click('.tab[data-route="activity"]');
    await page.fill('#activity-search', 'weekly');
    await settle();
    assert.equal(await page.locator('.tx-item').count(), 1);
    await page.fill('#activity-search', '');
    await page.click('[data-action="activity-type"][data-value="income"]');
    await settle();
    assert.equal(await page.locator('.tx-item').count(), 1);
  });

  await step('sample data, month navigation and trend chart', async () => {
    await page.click('.tab[data-route="home"]');
    await page.click('[data-route="settings"]');
    await page.click('[data-action="load-sample"]');
    await page.click('[data-answer="yes"]');
    await settle();
    await page.click('.tab[data-route="insights"]');
    await page.waitForSelector('#trend-chart svg');
    assert.equal(await page.locator('#trend-chart .chart-hit').count(), 6);
    const before = await page.textContent('.month-switch__label');
    await page.click('[data-action="month-prev"]');
    assert.notEqual(await page.textContent('.month-switch__label'), before);
  });

  await step('backup export downloads JSON', async () => {
    await page.click('.tab[data-route="home"]');
    await page.click('[data-route="settings"]');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-action="export-json"]')]);
    assert.match(download.suggestedFilename(), /^budget-backup-.*\.json$/);
  });

  await step('data survives a reload', async () => {
    const count = await page.evaluate(() => JSON.parse(localStorage.getItem('budget-planner/state/v1')).transactions.length);
    await page.reload();
    await page.waitForSelector('.topbar');
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('budget-planner/state/v1')).transactions.length);
    assert.equal(after, count);
  });

  await step('works offline once cached', async () => {
    await page.goto(BASE);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await page.waitForSelector('.hero');
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('.hero');
    await page.click('.tab[data-route="insights"]');
    await page.waitForSelector('#trend-chart svg');
    await context.setOffline(false);
  });

  assert.deepEqual(errors, [], `console errors: ${errors.join('\n')}`);
  console.log('\nAll smoke checks passed.');
  await browser.close();
})().catch((err) => {
  console.error('\nFAILED:', err.message);
  process.exit(1);
});
