const STATIC_CACHE = 'bazardor-static-v12';
const DATA_CACHE = 'bazardor-data-v12';
const ACTIVE_CACHES = [STATIC_CACHE, DATA_CACHE];

const SHELL_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './images/icon-192.png',
  './images/icon-512.png',
];

function isFreshDataRequest(url) {
  const path = url.pathname;
  return (
    path.endsWith('.json') ||
    path.endsWith('.html') ||
    path.endsWith('/') ||
    url.hostname === 'raw.githubusercontent.com'
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // Skip third-party analytics or non-http(s) requests.
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (url.hostname.includes('googletagmanager.com') || url.hostname.includes('google-analytics.com')) {
    return;
  }

  if (isFreshDataRequest(url)) {
    // Network-first for HTML & JSON price data so users always get fresh rates.
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            cache.put(req, res.clone());
          }
          return res;
        } catch {
          return (await cache.match(req)) || (await caches.match(req));
        }
      })
    );
    return;
  }

  // Cache-first with background refresh for static assets (CSS, JS, images).
  event.respondWith(
    caches.open(STATIC_CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            cache.put(req, res.clone());
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
