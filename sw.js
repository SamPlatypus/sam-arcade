/* Keeps a copy of the landing page on the device so it opens with no signal.
   It only looks after the landing page. The apps in apps/ look after themselves.
   The copy lives in IndexedDB because many of the apps clear every cache on the site
   when they first install, which would wipe a normal one. */
const FILES = ['./', 'pantry/pantry.css', 'pantry/words.js', 'pantry/drawings.js', 'pantry/forest.js', 'pantry/pantry.js', 'pantry/fonts/fondamento.woff2', 'pantry/fonts/alegreya-sans.woff2'];
const home = new URL('./', self.registration.scope).href;
const mine = new Set(FILES.map(f => new URL(f, home).href));
const tidy = url => url.split(/[?#]/)[0].replace(/\/index\.html$/, '/');

const store = (mode, work) => new Promise((done, fail) => {
  const open = indexedDB.open('landing-page', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('files');
  open.onerror = () => fail(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction('files', mode), req = work(tx.objectStore('files'));
    tx.oncomplete = () => { open.result.close(); done(req.result); };
    tx.onerror = () => { open.result.close(); fail(tx.error); };
  };
});
const keep = async (key, res) => {
  const copy = { type: res.headers.get('content-type') || '', body: await res.arrayBuffer() };
  await store('readwrite', s => s.put(copy, key));
};

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(Promise.all([...mine].map(async url => {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(url);
    await keep(url, res);
  })));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// newest version when there's signal, the kept copy when there isn't
self.addEventListener('fetch', e => {
  const key = tidy(e.request.url);
  if (e.request.method !== 'GET' || !mine.has(key)) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(e.request);
      if (res.ok) e.waitUntil(keep(key, res.clone()).catch(() => {}));
      return res;
    } catch (err) {
      const kept = await store('readonly', s => s.get(key));
      if (!kept) throw err;
      return new Response(kept.body, { headers: { 'content-type': kept.type } });
    }
  })());
});
