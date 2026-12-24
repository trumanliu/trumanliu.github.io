// Use fresh pages online and keep a copy for offline reading.
const cacheName = 'carbon-v1';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(['./offline.html', './assets/carbon.svg']);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name === 'precache-v1' || name === 'runtime' ||
          name.startsWith('trumantalk-') || (name.startsWith('carbon-') && name !== cacheName)) {
        await caches.delete(name);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(self.registration.scope) || url.search) return;
  const response = fetch(request);
  event.waitUntil(response.then(async result => {
    if (result.ok && !result.redirected && result.status === 200) {
      const copy = result.clone();
      const cache = await caches.open(cacheName);
      await cache.put(request, copy);
    }
  }).catch(() => {}));
  event.respondWith(response.catch(async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') return cache.match('./offline.html');
    return Response.error();
  }));
});
