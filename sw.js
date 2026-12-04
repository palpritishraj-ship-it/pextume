const CACHE_NAME = 'party-player-offline-v61';
const ASSETS = [
  '/player.html',
  '/manifest.json',
  '/icon-512.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  if (!ASSETS.includes(reqUrl.pathname)) return;

  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then((networkResp) => {
        const copy = networkResp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        return networkResp;
      })
      .catch(() => caches.match(e.request))
  );
});
