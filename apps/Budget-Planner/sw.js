// Service worker: precaches the whole app so it opens and works with no
// connection. Bump VERSION whenever any file in ASSETS changes.

const VERSION = 'v1.0.0';
const CACHE = `arcade-budget-planner-${VERSION}`;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/charts.js',
  './js/components.js',
  './js/context.js',
  './js/dates.js',
  './js/forms.js',
  './js/model.js',
  './js/money.js',
  './js/pwa.js',
  './js/sample.js',
  './js/store.js',
  './js/swipe.js',
  './js/ui.js',
  './js/views/activity.js',
  './js/views/goal.js',
  './js/views/home.js',
  './js/views/insights.js',
  './js/views/settings.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => {
        // First install: take over immediately. Updates wait for the user.
        if (!self.registration.active) return self.skipWaiting();
        return undefined;
      }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('arcade-budget-planner-') && k !== CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations always get the app shell (it routes with #hashes).
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html', { ignoreSearch: true, cacheName: CACHE })
        .then((cached) => cached || fetch(request)),
    );
    return;
  }

  // Cache first, then network; anything new from our origin is cached too.
  event.respondWith(
    caches.match(request, { ignoreSearch: true, cacheName: CACHE }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
