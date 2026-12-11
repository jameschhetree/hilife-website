// HiLife PWA service worker — app shell + offline fallback. v1.
// Caches the site shell so hilifeatl.com installs like an app and keeps
// working offline. Booking data is never cached: /api/* always goes live.
const CACHE = 'hilife-v10';
const PRECACHE = [
  '/',
 '/index.html',
  '/style.css', '/app.js',
  '/service-rates.js?v=services-2',
  '/vendor/leaflet.css', '/vendor/leaflet.js',
  '/site.webmanifest?v=2',
  '/icon-192.png?v=2', '/icon-512.png?v=2',
  '/favicon.ico?v=2', '/favicon.svg?v=2', '/apple-touch-icon.png?v=2',
  '/dashboard.html', '/dashboard.css?v=team-restore-1', '/dashboard.js?v=client-autofill-1', '/dashboard.webmanifest?v=2', '/theme-graffiti-v4.css?v=1', '/theme-graffiti-v4.js?v=1'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // map tiles etc. go to network
  if (url.pathname.startsWith('/api/')) return; // booking API always live

  if (request.mode === 'navigate') {
    // Pages: network first so content stays fresh, cache fallback offline.
    e.respondWith(
      fetch(request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(request, copy));
        return res;
      }).catch(() => caches.match(request).then((r) => r || caches.match('/index.html')))
    );
    return;
  }

  // Static assets: cache first, refresh in the background.
  e.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
