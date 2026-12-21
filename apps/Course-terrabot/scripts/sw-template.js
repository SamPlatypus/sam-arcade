/* global __SW_PRECACHE__ -- replaced with the file list by scripts/build-pages.mjs */
/**
 * TerraBot offline service worker.
 *
 * `scripts/build-pages.mjs` copies this file to the site root as `sw.js`,
 * replacing the two placeholders with a content hash and the files to
 * precache. URLs are relative to this file, so the worker works at any
 * sub-path (e.g. https://<user>.github.io/<repo>/).
 *
 * - The page: network first (fresh after a deploy), cached copy when offline.
 * - Icons and the manifest: cache first.
 * - Google Fonts: served from cache, refreshed in the background.
 *
 * Each deploy that changes a file gets a new version, which installs and
 * takes over straight away and deletes the older caches.
 */
const VERSION = "__SW_VERSION__";
const PRECACHE_PREFIX = "terrabot-precache-";
const PRECACHE = `${PRECACHE_PREFIX}${VERSION}`;
const RUNTIME = "terrabot-runtime";
const FONTS = "terrabot-fonts";
const PRECACHE_URLS = __SW_PRECACHE__;

const SCOPE = new URL(self.registration.scope);
const PAGE_URL = new URL("./", SCOPE).href;
const NAVIGATION_TIMEOUT_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      await cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((key) => key.startsWith(PRECACHE_PREFIX) && key !== PRECACHE);
      await Promise.all(old.map((key) => caches.delete(key)));
      await caches.delete(RUNTIME);
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (!url.pathname.startsWith(SCOPE.pathname)) return;
    if (request.mode === "navigate") {
      event.respondWith(handleNavigation(event));
      return;
    }
    event.respondWith(cacheFirst(request));
    return;
  }

  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(event, FONTS));
  }
});

async function fromCache(request, options) {
  const current = await caches.open(PRECACHE);
  return (await current.match(request, options)) || caches.match(request, options);
}

async function handleNavigation(event) {
  const network = (async () => (await event.preloadResponse) || fetch(event.request))();
  event.waitUntil(network.catch(() => undefined));

  // A slow connection shouldn't hold the page hostage when a copy is cached.
  const timeout = new Promise((resolve) => setTimeout(resolve, NAVIGATION_TIMEOUT_MS));
  try {
    const response = await Promise.race([network, timeout]);
    if (response && response.ok) return response;
  } catch {
    // Offline: fall through to the cache.
  }
  // TerraBot is one page; ?topic= links and index.html all open it.
  const cached = (await fromCache(event.request, { ignoreSearch: true })) || (await fromCache(PAGE_URL));
  if (cached) return cached;
  return network;
}

async function cacheFirst(request) {
  const cached = await fromCache(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    const copy = response.clone();
    caches.open(RUNTIME).then((cache) => cache.put(request, copy));
  }
  return response;
}

async function staleWhileRevalidate(event, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(event.request);
  const refresh = fetch(event.request)
    .then((response) => {
      if (response.ok || response.type === "opaque") cache.put(event.request, response.clone());
      return response;
    })
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(refresh);
    return cached;
  }
  return (await refresh) || Response.error();
}
