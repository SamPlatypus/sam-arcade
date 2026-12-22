// Offline cache. Everything the app needs is precached on install, then
// served cache-first, so the dashboard opens instantly with no network.
// `npm run build` rewrites VERSION and ASSETS below from the files on disk.

/* build:start */
const VERSION = 'e8f72e709b';
const ASSETS = [
  './',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon.svg',
  './index.html',
  './manifest.webmanifest',
  './src/charts/bars.js',
  './src/charts/columns.js',
  './src/charts/core.js',
  './src/charts/lines.js',
  './src/charts/spark.js',
  './src/charts/tooltip.js',
  './src/data/dataset.js',
  './src/data/importer.js',
  './src/data/sample.js',
  './src/data/settings.js',
  './src/data/storage.js',
  './src/lib/csv.js',
  './src/lib/dates.js',
  './src/lib/format.js',
  './src/lib/rng.js',
  './src/main.js',
  './src/metrics/engine.js',
  './src/state.js',
  './src/styles.css',
  './src/ui/breakdown.js',
  './src/ui/chartcard.js',
  './src/ui/dom.js',
  './src/ui/filters.js',
  './src/ui/overview.js',
  './src/ui/revenue.js',
  './src/ui/settings.js',
  './src/ui/sheet.js',
  './src/ui/subscriptions.js',
  './src/view.js',
];
/* build:end */

const CACHE = `arcade-studio-kpi-${VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('arcade-studio-kpi-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      // App shell: cached copy first (ignoring the #/?query), network as a fallback.
      const shell = await cache.match('./index.html') || await cache.match('./');
      if (shell) return shell;
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
