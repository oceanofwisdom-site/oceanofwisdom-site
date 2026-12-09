/* Ocean of Wisdom — service worker
   Strategy:
   - HTML navigations: network-first (fresh content), fall back to cache, then offline page.
   - Same-site styles, scripts and data (css/js/json): network-first, so an update shows on the very next
     visit; the cached copy is used only offline.
   - Images and fonts: stale-while-revalidate.
   Bump CACHE_VERSION to invalidate old caches on deploy. */
const CACHE_VERSION = 'oow-v2';
const CORE_CACHE = CACHE_VERSION + '-core';
const RUNTIME_CACHE = CACHE_VERSION + '-runtime';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/ocean-global.css',
  '/ocean-global.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CORE_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

function isHTMLRequest(request) {
  return request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  // Allow caching Google Fonts (used by the stylesheet); skip everything else cross-origin.
  const cacheableCrossOrigin =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !cacheableCrossOrigin) return;

  if (sameOrigin && (isHTMLRequest(request) || /\.(css|js|json|webmanifest)$/.test(url.pathname))) {
    // Network-first for pages, styles, scripts and data.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || (isHTMLRequest(request) ? caches.match('/offline.html') : Response.error()))
        )
    );
    return;
  }

  // Stale-while-revalidate for assets.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && (response.ok || response.type === 'opaque')) {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
