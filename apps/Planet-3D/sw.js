// Planet 3D service worker (generated at build time from src/sw-template.js).
// Cache-first for everything the app needs, so it runs with no connection.
const CACHE = 'arcade-planet3d-c38ffd5014d9';
const ASSETS = [
  "./",
  "./assets/index-C1a_3rZj.js",
  "./assets/index-D5ZuMXXx.css",
  "./assets/web-Dgj0ujzm.js",
  "./icons/apple-touch-icon.png",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('arcade-planet3d-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // App shell: serve the cached page instantly, fall back to the network.
    event.respondWith(
      caches.match(new URL('./index.html', self.registration.scope).href, { cacheName: CACHE })
        .then((hit) => hit || fetch(req))
        .catch(() => caches.match('./', { cacheName: CACHE })),
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true, cacheName: CACHE }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    }),
  );
});
