// Offline support: precache the whole app shell on install, then serve it
// cache-first. Bump VERSION whenever any shipped file changes so clients pick
// up the update (the page offers a one-tap "Update" when a new version waits).
const VERSION = 'arcade-pixel-draw-v1.0.0';

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/main.js',
  './js/app.js',
  './js/storage.js',
  './js/export.js',
  './js/core/color.js',
  './js/core/history.js',
  './js/core/palettes.js',
  './js/core/pixel-doc.js',
  './js/core/tools.js',
  './js/input/pointer.js',
  './js/view/renderer.js',
  './js/view/viewport.js',
  './js/ui/color-sheet.js',
  './js/ui/dialogs.js',
  './js/ui/export-dialog.js',
  './js/ui/help-dialog.js',
  './js/ui/icons.js',
  './js/ui/pixel-font.js',
  './js/ui/resize-dialog.js',
  './js/ui/toast.js',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))),
  );
  // First install activates immediately; updates wait for the user's OK.
  if (!self.registration.active) self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('arcade-pixel-draw-') && k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    // App navigations always get the cached shell, even for unknown paths.
    if (req.mode === 'navigate') {
      const shell = await cache.match('./index.html');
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
