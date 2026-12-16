const CACHE_NAME = 'gyansetu-shell-v37';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/gyansetu.svg',
  './icons/gyansetu-192.png',
  './icons/gyansetu-512.png',
  './offline.html',
  './app-shell.js?v=header-menu-20261216',
  './subjects.html',
  './gk-gs.html,
  "./gkgs-topic.html"',
  './data/gkgsData.js?v=20261216-1',
  './curriculum.html',
  './topic.html',
  './data/syllabus.js?v=20261216-2',
  './data/ancientHistoryData.js?v=20261216-3'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(async () => {
        const cached = await caches.match(request);
        return cached || caches.match('./offline.html');
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});