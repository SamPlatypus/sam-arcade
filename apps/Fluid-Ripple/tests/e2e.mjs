// End-to-end tests: drives the real app in headless Chromium with touch input.
// Usage: node tests/e2e.mjs        (needs Playwright with Chromium installed)
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { startServer } = await import(join(root, 'tools/serve.mjs'));

const server = await startServer(0, '127.0.0.1');
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true };
const results = [];

async function withPage(opts, url, fn) {
  const ctx = await browser.newContext(opts.context || PHONE);
  if (opts.settings) {
    await ctx.addInitScript((s) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('fluid-ripple.settings.v1', JSON.stringify(s));
        sessionStorage.setItem('seeded', '1');
      }
    }, opts.settings);
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(BASE + (url || ''));
  await page.waitForFunction(() => window.FR && FR.debug && FR.debug.info().grid);
  try {
    await fn(page, ctx, errors);
  } finally {
    await ctx.close();
  }
  return errors;
}

// Touch state lives in the CDP session, so keep one per page.
const sessions = new WeakMap();
async function touch(page, ctx, type, points) {
  let cdp = sessions.get(page);
  if (!cdp) { cdp = await ctx.newCDPSession(page); sessions.set(page, cdp); }
  await cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: points.map((p, i) => ({ x: p[0], y: p[1], id: i, radiusX: 10, radiusY: 10, force: 1 }))
  });
}

const stats = (page) => page.evaluate(() => FR.debug.stats());
const info = (page) => page.evaluate(() => FR.debug.info());

async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log(`  ✓ ${name} (${Date.now() - t0} ms)`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.log(`  ✗ ${name}\n      ${err && err.message}`);
  }
}

function assert(cond, msg) { if (!cond) throw new Error(msg); }

const calm = { quality: 'high', palette: 'lagoon' };

console.log('Fluid Ripple — end-to-end tests');

await test('boots on WebGL2 with float render targets, no errors', async () => {
  const errors = await withPage({ settings: calm }, '', async (page) => {
    const i = await info(page);
    assert(i.kind === 'webgl2', `expected webgl2, got ${i.kind}`);
    assert(/RGBA(32|16)F/.test(i.format), `unexpected format ${i.format}`);
  });
  assert(errors.length === 0, 'console errors: ' + errors.join(' | '));
});

await test('a tap sends out a wave; clear calms the surface to zero', async () => {
  await withPage({ settings: calm }, '', async (page, ctx) => {
    await page.click('#btn-clear');
    await page.waitForTimeout(700);
    await touch(page, ctx, 'touchStart', [[195, 420]]);
    await touch(page, ctx, 'touchEnd', []);
    await page.waitForTimeout(250);
    const s = await stats(page);
    assert(s.maxH > 0.05, `wave too small: ${s.maxH}`);
    assert(s.nonFinite === 0, 'non-finite values');
    await page.click('#btn-clear');
    await page.waitForTimeout(800);
    const after = await stats(page);
    assert(after.maxH < 1e-6 && after.maxV < 1e-6, `not calm after clear: ${JSON.stringify(after)}`);
  });
});

await test('drags leave a wake; multi-touch tracks each finger', async () => {
  await withPage({ settings: calm }, '', async (page, ctx) => {
    await page.click('#btn-clear');
    await page.waitForTimeout(700);
    await touch(page, ctx, 'touchStart', [[60, 300], [60, 600]]);
    for (let i = 1; i <= 12; i++) {
      await touch(page, ctx, 'touchMove', [[60 + i * 22, 300], [60 + i * 22, 600]]);
      await page.waitForTimeout(16);
    }
    const active = await page.evaluate(() => FR.app.input.activeCount);
    assert(active === 2, `expected 2 active pointers, got ${active}`);
    await touch(page, ctx, 'touchEnd', []);
    const s = await stats(page);
    assert(s.maxH > 0.1, `wake too small: ${s.maxH}`);
    assert(await page.evaluate(() => FR.app.input.activeCount) === 0, 'pointers not released');
  });
});

await test('holding a finger still emits pulses', async () => {
  await withPage({ settings: calm }, '', async (page, ctx) => {
    let pulses = 0;
    await page.exposeFunction('__pulse', () => { pulses++; });
    await page.evaluate(() => {
      const orig = FR.app.input.hooks.onPulse;
      FR.app.input.hooks.onPulse = () => { window.__pulse(); orig && orig(); };
    });
    await touch(page, ctx, 'touchStart', [[195, 420]]);
    await page.waitForTimeout(1500);
    await touch(page, ctx, 'touchEnd', []);
    assert(pulses >= 2, `expected ≥2 pulses, got ${pulses}`);
  });
});

await test('controls: sliders, color map and toggles update and persist', async () => {
  await withPage({ settings: calm }, '', async (page) => {
    await page.click('#btn-controls');
    await page.waitForSelector('#sheet.open');
    await page.$eval('#ctl-viscosity', (el) => { el.value = '0.9'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.$eval('#ctl-strength', (el) => { el.value = '0.2'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('.swatch[data-value="magma"]');
    await page.click('#tgl-rain');
    const label = await page.textContent('#out-viscosity');
    assert(label === 'Honey', `viscosity label ${label}`);
    const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
    assert(accent === '#ff9a52', `accent not themed: ${accent}`);
    await page.waitForTimeout(500);
    await page.reload();
    await page.waitForFunction(() => window.FR && FR.debug && FR.debug.info().grid);
    const s = await page.evaluate(() => FR.debug.settings());
    assert(Math.abs(s.viscosity - 0.9) < 1e-9 && Math.abs(s.strength - 0.2) < 1e-9, 'sliders not persisted');
    assert(s.palette === 'magma' && s.rain === true, 'palette/rain not persisted');
    assert(await page.getAttribute('#tgl-rain', 'aria-pressed') === 'true', 'rain toggle state not restored');
  });
});

await test('keyboard shortcuts: palette, rain, clear', async () => {
  await withPage({ settings: calm, context: { viewport: { width: 1280, height: 800 } } }, '', async (page) => {
    await page.keyboard.press('7');
    assert((await page.evaluate(() => FR.debug.settings())).palette === 'neon', 'key 7 → neon');
    await page.keyboard.press('r');
    assert((await page.evaluate(() => FR.debug.settings())).rain === true, 'r toggles rain');
    await page.keyboard.press('r');
    await page.keyboard.press('Space');
    await page.waitForTimeout(150);
    assert((await stats(page)).maxH > 0.01, 'space drops');
    await page.keyboard.press('c');
    await page.waitForTimeout(700);
    const st = await stats(page);
    assert(st.maxH < 1e-6, 'c clears: ' + JSON.stringify(st) + ' ' + JSON.stringify(await page.evaluate(() => ({ calm: FR.app.calmT, timed: FR.app.timed.length, rain: FR.app.settings.rain, running: FR.debug.running() }))));
  });
});

await test('stable at extreme settings under heavy input (no NaN, bounded)', async () => {
  const extremes = [
    { viscosity: 1, speed: 1, size: 0, strength: 1, decay: 0, quality: 'ultra', edges: 'reflect', rain: true },
    { viscosity: 0, speed: 1, size: 1, strength: 1, decay: 0, quality: 'low', edges: 'absorb', rain: true },
    { viscosity: 0, speed: 0, size: 0, strength: 1, decay: 1, quality: 'high', edges: 'reflect', rain: true }
  ];
  for (const ex of extremes) {
    await withPage({ settings: Object.assign({}, calm, ex) }, '', async (page, ctx) => {
      await touch(page, ctx, 'touchStart', [[100, 200], [300, 600], [200, 400]]);
      for (let i = 0; i < 30; i++) {
        await touch(page, ctx, 'touchMove', [[100 + (i * 37) % 250, 200 + i * 9], [300 - i * 7, 600 - (i * 41) % 300], [200 + Math.sin(i) * 120, 400]]);
        await page.waitForTimeout(16);
      }
      await touch(page, ctx, 'touchEnd', []);
      await page.waitForTimeout(2500);
      const s = await stats(page);
      assert(s.nonFinite === 0, `non-finite values with ${JSON.stringify(ex)}`);
      assert(s.maxH < 40, `amplitude ran away (${s.maxH}) with ${JSON.stringify(ex)}`);
    });
  }
});

await test('half-float (RGBA16F) storage path works and decays to rest', async () => {
  await withPage({ settings: Object.assign({}, calm, { decay: 1 }) }, '?format=16f', async (page, ctx) => {
    const i = await info(page);
    assert(i.format === 'RGBA16F', `expected RGBA16F, got ${i.format}`);
    await touch(page, ctx, 'touchStart', [[195, 420]]);
    await touch(page, ctx, 'touchEnd', []);
    await page.waitForTimeout(200);
    const s = await stats(page);
    assert(s.maxH > 0.05 && s.nonFinite === 0, `bad wave on 16F: ${JSON.stringify(s)}`);
    await page.waitForTimeout(6000);
    const later = await stats(page);
    assert(later.maxH < s.maxH * 0.2, `16F damping ineffective: ${s.maxH} → ${later.maxH}`);
  });
});

await test('CPU fallback engine runs the same simulation', async () => {
  const errors = await withPage({ settings: calm }, '?engine=cpu', async (page, ctx) => {
    const i = await info(page);
    assert(i.kind === 'cpu', `expected cpu, got ${i.kind}`);
    await touch(page, ctx, 'touchStart', [[195, 420]]);
    for (let k = 1; k <= 8; k++) { await touch(page, ctx, 'touchMove', [[195 + k * 15, 420]]); await page.waitForTimeout(16); }
    await touch(page, ctx, 'touchEnd', []);
    await page.waitForTimeout(300);
    const s = await stats(page);
    assert(s.maxH > 0.05 && s.nonFinite === 0, `cpu wave: ${JSON.stringify(s)}`);
    const painted = await page.evaluate(() => {
      const c = document.querySelector('#stage canvas');
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      let lo = 255, hi = 0;
      for (let k = 0; k < d.length; k += 4 * 97) { lo = Math.min(lo, d[k + 1]); hi = Math.max(hi, d[k + 1]); }
      return hi - lo;
    });
    assert(painted > 20, `cpu canvas looks blank (range ${painted})`);
  });
  assert(errors.length === 0, 'console errors: ' + errors.join(' | '));
});

await test('loop sleeps when the water is still', async () => {
  await withPage({ settings: calm }, '', async (page) => {
    await page.click('#btn-clear');
    await page.waitForFunction(() => !FR.debug.running(), null, { timeout: 4000 });
    await page.evaluate(() => FR.debug.drop(100, 100, 1));
    assert(await page.evaluate(() => FR.debug.running()), 'drop should wake the loop');
  });
});

await test('rotation/resize keeps the waves and resizes the grid', async () => {
  await withPage({ settings: calm }, '', async (page, ctx) => {
    await touch(page, ctx, 'touchStart', [[100, 120]]);
    await touch(page, ctx, 'touchEnd', []);
    await page.waitForTimeout(100);
    const before = await info(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(400);
    const after = await info(page);
    assert(before.grid !== after.grid, 'grid did not resize');
    const s = await stats(page);
    assert(s.maxH > 0.01 && s.nonFinite === 0, `waves lost on resize: ${JSON.stringify(s)}`);
  });
});

await test('recovers from a lost WebGL context', async () => {
  await withPage({ settings: calm }, '', async (page, ctx) => {
    await page.evaluate(() => {
      const canvas = document.querySelector('#stage canvas');
      window.__lose = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
      window.__lose.loseContext();
    });
    await page.waitForFunction(() => FR.app.engine.lost === true);
    await page.evaluate(() => window.__lose.restoreContext());
    await page.waitForFunction(() => FR.app.engine.lost === false, null, { timeout: 5000 });
    await touch(page, ctx, 'touchStart', [[195, 420]]);
    await touch(page, ctx, 'touchEnd', []);
    await page.waitForTimeout(250);
    const s = await stats(page);
    assert(s && s.maxH > 0.05 && s.nonFinite === 0, `no waves after restore: ${JSON.stringify(s)}`);
  });
});

await test('controls sheet: swipe down to dismiss, Escape to close', async () => {
  await withPage({ settings: calm }, '', async (page, ctx) => {
    await page.tap('#btn-controls');
    await page.waitForSelector('#sheet.open');
    await page.waitForTimeout(500);
    const box = await page.locator('#sheet-grab').boundingBox();
    const x = box.x + 60, y = box.y + box.height / 2;
    await touch(page, ctx, 'touchStart', [[x, y]]);
    for (let i = 1; i <= 8; i++) { await touch(page, ctx, 'touchMove', [[x, y + i * 20]]); await page.waitForTimeout(16); }
    await touch(page, ctx, 'touchEnd', []);
    await page.waitForFunction(() => !document.getElementById('sheet').classList.contains('open'));
    assert(await page.evaluate(() => document.getElementById('sheet').hasAttribute('inert')), 'closed sheet should be inert');
    await page.tap('#btn-controls');
    await page.waitForSelector('#sheet.open');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('sheet').classList.contains('open'));
  });
});

await test('works offline after the first visit (service worker)', async () => {
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    return !!(reg && reg.active);
  }, null, { timeout: 15000 });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
  await ctx.setOffline(true);
  await page.goto(BASE + '?stats=1');
  await page.waitForFunction(() => window.FR && FR.debug && FR.debug.info().grid, null, { timeout: 10000 });
  const i = await info(page);
  assert(i.kind === 'webgl2', 'app did not boot offline');
  const iconOk = await page.evaluate(async () => (await fetch('icons/icon-192.png')).ok);
  assert(iconOk, 'icon not served offline');
  await ctx.close();
});

await test('manifest is valid and installable-shaped', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const res = await page.goto(BASE + 'manifest.webmanifest');
  const m = await res.json();
  assert(m.name && m.short_name && m.start_url && m.display, 'missing core fields');
  assert(m.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable'), 'no maskable icon');
  for (const icon of m.icons) {
    const r = await page.goto(BASE + icon.src);
    assert(r.ok(), `icon missing: ${icon.src}`);
  }
  await ctx.close();
});

await test('single-file build boots from file:// with no server', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [join(root, 'tools/build.mjs')]);
  const ctx = await browser.newContext(PHONE);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file://' + join(root, 'dist/fluid-ripple.html'));
  await page.waitForFunction(() => window.FR && FR.debug && FR.debug.info().grid);
  await touch(page, ctx, 'touchStart', [[195, 420]]);
  await touch(page, ctx, 'touchEnd', []);
  await page.waitForTimeout(200);
  const s = await stats(page);
  assert(s.maxH > 0.05, 'no wave in single-file build');
  const status = await page.textContent('#offline-status');
  assert(/offline/i.test(status), `offline status: ${status}`);
  assert(errors.length === 0, 'console errors: ' + errors.join(' | '));
  await ctx.close();
});

await browser.close();
server.close();
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
