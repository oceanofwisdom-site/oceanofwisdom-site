/* oceanofwisdom.site — service worker
   Strategy:
   - HTML navigations: network-first (fresh content), fall back to cache, then offline page.
   - Same-site styles, scripts and data (css/js/json): network-first, so an update shows on the very next
     visit; the cached copy is used only offline.
   - Images and fonts: stale-while-revalidate.
   - The Astrology Engine works offline: when a visitor opens it, the engine page asks this worker to keep
     the engine's own files (pages, scripts, rules, city list, images: about 3 MB; the village lists are fetched when typed) in ENGINE_CACHE. Only
     the site's own files are kept; never anything a visitor types, and never photos (blob: and data:
     addresses are not handled here at all).
   Bump CACHE_VERSION to invalidate old caches on deploy. */
const CACHE_VERSION = 'oow-v102';
const CORE_CACHE = CACHE_VERSION + '-core';
const RUNTIME_CACHE = CACHE_VERSION + '-runtime';
const ENGINE_CACHE = CACHE_VERSION + '-engine';
// Every file the engine and the Match report need with the internet switched off (checked by prophecy/tests/offline_test.js).
const ENGINE_ASSETS = [
  '/prophecy/',
  '/prophecy/index.html',
  '/prophecy/match.html',
  '/prophecy/manifest.webmanifest',
  '/prophecy/engine.css',
  '/prophecy/data/reading.json',
  '/prophecy/data/texts_also_say.json',
  '/prophecy/data/cities.json',
  '/assets/sky/astronomy.browser.min.js',
  '/assets/sky/planets.css',
  '/assets/sky/sky-band.css',
  '/assets/sky/sky-band.js',
  '/images/prophecy/sri-yantra.jpg',
  '/owl-guide.js',
  '/assets/owl/owl-guide.webp',
  '/assets/engines/shree-yantra.webp',
  '/assets/engines/astrology.webp',
  '/assets/engines/economy.webp',
  '/assets/engines/languages.webp',
  '/assets/engines/building.webp',
  '/assets/engines/environment.webp',
  '/assets/engines/metals.webp',
  '/assets/engines/healing.webp',
  '/assets/engines/music.webp',
  '/icons/drop-apple-touch-icon.png',
  '/icons/drop-maskable-192.png',
  '/icons/drop-maskable-512.png',
  '/prophecy/js/places.js',
  '/prophecy/js/app.js',
  '/prophecy/js/askq.js',
  '/prophecy/js/config.js',
  '/prophecy/js/calc.js',
  '/prophecy/js/aryabhata2026.js',
  '/prophecy/js/aryabhata2026-params.js',
  '/prophecy/js/chart-view.js',
  '/prophecy/js/coming.js',
  '/prophecy/js/plain.js',
  '/prophecy/js/jaimini.js',
  '/prophecy/js/kp.js',
  '/prophecy/js/lifeq.js',
  '/prophecy/js/lifeq2.js',
  '/prophecy/js/love.js',
  '/prophecy/js/match-app.js',
  '/prophecy/js/match.js',
  '/prophecy/js/nadi.js',
  '/prophecy/js/disagree.js',
  '/prophecy/js/offline.js',
  '/prophecy/js/names.js',
  '/prophecy/js/reading.js',
  '/prophecy/js/sky-ahead.js',
  '/prophecy/js/varga.js',
  '/prophecy/js/vault.js',
  '/assets/sky/planets/jupiter-card.webp',
  '/assets/sky/planets/jupiter-surface.webp',
  '/assets/sky/planets/jupiter.webp',
  '/assets/sky/planets/ketu-card.webp',
  '/assets/sky/planets/ketu.webp',
  '/assets/sky/planets/mars-card.webp',
  '/assets/sky/planets/mars-surface.webp',
  '/assets/sky/planets/mars.webp',
  '/assets/sky/planets/mercury-card.webp',
  '/assets/sky/planets/mercury-surface.webp',
  '/assets/sky/planets/mercury.webp',
  '/assets/sky/planets/moon-card.webp',
  '/assets/sky/planets/moon-surface.webp',
  '/assets/sky/planets/moon.webp',
  '/assets/sky/planets/rahu-card.webp',
  '/assets/sky/planets/rahu.webp',
  '/assets/sky/planets/saturn-card.webp',
  '/assets/sky/planets/saturn-surface.webp',
  '/assets/sky/planets/saturn-whole.webp',
  '/assets/sky/planets/sun-card.webp',
  '/assets/sky/planets/sun-corona.webp',
  '/assets/sky/planets/sun-surface.webp',
  '/assets/sky/planets/sun.webp',
  '/assets/sky/planets/surface-aspect.json',
  '/assets/sky/planets/venus-card.webp',
  '/assets/sky/planets/venus-surface.webp',
  '/assets/sky/planets/venus.webp'
];

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/ocean-global.css',
  '/ocean-global.js',
  '/oow-ambience.js',
  '/manifest.webmanifest',
  '/icons/drop-icon-192.png',
  '/icons/drop-icon-512.png',
  '/favicon-drop.png',
  '/drop-logo-160.webp',
  '/drop-logo-96.webp',
  '/ocean-wisdom-sky-strip.webp'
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
      keys.filter((k) => k !== CORE_CACHE && k !== RUNTIME_CACHE && k !== ENGINE_CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

function isHTMLRequest(request) {
  return request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');
}

// The engine page asks for its files to be kept for offline use; the answer says whether all of them were.
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'cache-engine') return;
  const port = event.ports && event.ports[0];
  const reply = (msg) => { if (port) port.postMessage(msg); };
  event.waitUntil(
    caches.open(ENGINE_CACHE)
      .then((cache) => cache.addAll(ENGINE_ASSETS))
      .then(() => reply({ ok: true, files: ENGINE_ASSETS.length }))
      .catch(() => reply({ ok: false }))
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;   // never blob:, data: or anything else
  // Sound and video go straight to the network: phones load them in parts (Range requests), which a cache
  // cannot answer correctly, so clips would stay silent.
  if (request.headers.has('range') || request.destination === 'audio' || request.destination === 'video' ||
      /\.(mp3|ogg|oga|wav|m4a|aac|opus|flac|mp4|webm)$/i.test(url.pathname)) return;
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
          caches.match(request, { ignoreSearch: isHTMLRequest(request) }).then((cached) => cached || (isHTMLRequest(request) ? caches.match('/offline.html') : Response.error()))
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
