// Bump this whenever CORE_ASSETS or EXTERNAL_ASSETS change, so old
// caches (and any leftover cache from a previous/different app) get
// cleared out and replaced with a clean one.
const CACHE_NAME = 'asad-sales-master-v1';

// Local app-shell files.
const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Third-party libraries the app actually depends on to function
// (reading uploaded ZIPs, exporting Excel/PDF) plus the web font.
// These are pre-cached at install time so the app works fully
// offline the very first time it's opened without a connection —
// not just after the export features have been used once online.
const EXTERNAL_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js',
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // Cache each asset individually — if one fails (e.g. no network
      // right now, or a bad path), the rest still get cached instead
      // of the whole install aborting.
      Promise.all(
        [...CORE_ASSETS, ...EXTERNAL_ASSETS].map((url) =>
          cache.add(url).catch((err) => {
            console.warn('SW precache failed for', url, err);
          })
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first for navigation, cache-first for everything else,
// so the app still opens (from cache) with no internet.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        caches.open(CACHE_NAME).then((cache) => cache.put(req, res.clone()));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        // Cache good responses from ANY origin — including the CDN
        // libraries and Google Fonts files — so the app keeps working
        // offline even for things it didn't load from its own domain.
        // (Cross-origin responses often come back "opaque", meaning
        // their status can't be read; we still cache those since a
        // failed fetch would have rejected instead of resolving.)
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
