// BETA7 service worker. Separate cache name (beta7-*) from the paid Playbook App (cl-app-*); never touches its caches.
// access.json is always network-only, so an expired or revoked beta is seen as soon as the device is online.
importScripts('precache.js');
self.addEventListener('install', (e) => { e.waitUntil(caches.open(self.B7_CACHE).then((c) => c.addAll(self.B7_PRECACHE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('beta7-') && k !== self.B7_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/access.json')) return; // network only
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match('./index.html'))); return; } // entry is index.html: Laravel turns "/x/" into "/x"
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
