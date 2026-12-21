#!/usr/bin/env node
// Browser smoke test: serves the app, loads it on a phone and a desktop
// viewport, exercises filters/tooltips/sheets, fails on any console error,
// and writes screenshots. Needs Playwright + Chromium.
// Usage: node scripts/smoke.mjs [outDir]

import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || join(root, 'screenshots'));
mkdirSync(out, { recursive: true });
const port = 4300 + Math.floor(Math.random() * 500);
const server = spawn(process.execPath, [join(root, 'scripts/serve.mjs'), String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 400));
const base = `http://localhost:${port}/`;

const errors = [];
const browser = await chromium.launch();
try {
  // ---- phone ---------------------------------------------------------------
  const phone = await browser.newContext({ ...devices['iPhone 13'] });
  const p = await phone.newPage();
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`[phone] ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`[phone] ${e.message}`));
  await p.goto(base);
  await p.waitForSelector('.hero-value');
  await p.screenshot({ path: join(out, 'phone-top.png') });
  await p.screenshot({ path: join(out, 'phone-full.png'), fullPage: true });

  // tap-scrub the revenue chart
  const host = p.locator('.chart-host[role="group"]').first();
  await host.scrollIntoViewIfNeeded();
  const box = await host.boundingBox();
  await p.touchscreen.tap(box.x + box.width * 0.7, box.y + box.height * 0.5);
  await p.waitForSelector('.tooltip:not([hidden])');
  await p.screenshot({ path: join(out, 'phone-tooltip.png') });

  // open the date range sheet and pick "Last 12 months"
  await p.locator('.chip').first().click();
  await p.waitForSelector('.sheet');
  await p.waitForTimeout(400);
  await p.screenshot({ path: join(out, 'phone-range-sheet.png') });
  await p.getByRole('option', { name: /Last 12 months/ }).click();
  await p.waitForFunction(() => location.hash.includes('r=12m'));
  await p.screenshot({ path: join(out, 'phone-12m.png'), fullPage: true });

  // settings
  await p.getByRole('button', { name: 'Settings' }).click();
  await p.waitForSelector('.sheet .settings-section');
  await p.waitForTimeout(400);
  await p.screenshot({ path: join(out, 'phone-settings.png') });
  await phone.close();

  // ---- desktop -------------------------------------------------------------
  for (const theme of ['light', 'dark']) {
    const desk = await browser.newContext({ viewport: { width: 1360, height: 900 }, colorScheme: theme, deviceScaleFactor: 1 });
    const d = await desk.newPage();
    d.on('console', (m) => { if (m.type() === 'error') errors.push(`[desktop-${theme}] ${m.text()}`); });
    d.on('pageerror', (e) => errors.push(`[desktop-${theme}] ${e.message}`));
    await d.goto(base + '#r=90d&s=platform');
    await d.waitForSelector('.hero-value');
    await d.screenshot({ path: join(out, `desktop-${theme}.png`), fullPage: true });
    const chart = d.locator('.chart-host[role="group"]').first();
    await chart.scrollIntoViewIfNeeded();
    const cb = await chart.boundingBox();
    await d.mouse.move(cb.x + cb.width * 0.5, cb.y + cb.height * 0.4);
    await d.waitForSelector('.tooltip:not([hidden])');
    await d.screenshot({ path: join(out, `desktop-${theme}-hover.png`) });
    // keyboard: focus the chart and step with arrows
    await chart.focus();
    await d.keyboard.press('End');
    await d.keyboard.press('ArrowLeft');
    if (await d.locator('.tooltip:not([hidden])').count() !== 1) errors.push('keyboard did not open tooltip');
    // offline reload once the service worker is active
    await d.evaluate(() => navigator.serviceWorker.ready);
    await d.reload();
    await d.waitForSelector('.hero-value');
    await desk.setOffline(true);
    await d.reload();
    await d.waitForSelector('.hero-value', { timeout: 5000 });
    await d.screenshot({ path: join(out, `desktop-${theme}-offline.png`) });
    await desk.close();
  }
} finally {
  await browser.close();
  server.kill();
}

if (errors.length) {
  console.error('Smoke test FAILED:\n' + errors.join('\n'));
  process.exit(1);
}
console.log(`Smoke test passed · screenshots in ${out}`);
