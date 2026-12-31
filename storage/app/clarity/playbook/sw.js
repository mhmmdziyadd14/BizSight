// Offline-first service worker for the Playbook App. Cache name changes whenever any file changes.
importScripts('precache.js');
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(self.CL_CACHE);
    // Precache in small batches so shared hosting PHP workers are not flooded
    const urls = [...self.CL_PRECACHE];
    for (let i = 0; i < urls.length; i += 3) {
      await Promise.allSettled(urls.slice(i, i + 3).map(async (u) => {
        try {
          const r = await fetch(u, { credentials: 'same-origin' });
          if (r.ok && !r.redirected) await c.put(u, r);
        } catch {}
      }));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith('cl-app-') || k.startsWith('cl-part1-')) && k !== self.CL_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/account.json')) return; // always live from database
  if (req.mode === 'navigate') {
    // only the app entry ("./") is refreshed from navigations; other pages in scope (e.g. a staging portal) are never stored under the app key
    const sp = new URL(self.registration.scope).pathname, pn = new URL(req.url).pathname; const isEntry = pn === sp || pn === sp + 'index.html'; // deploy: entry is index.html (Laravel turns "/playbook/" into "/playbook")
    e.respondWith(fetch(req).then((r) => { if (isEntry && r.ok && !r.redirected) { const copy = r.clone(); caches.open(self.CL_CACHE).then((c) => c.put('./index.html', copy)); } return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
