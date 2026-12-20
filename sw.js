// オフライン用キャッシュ。ファイルを変えたら VERSION を上げる。
const VERSION = 'v2';
const CACHE = 'babytoys-' + VERSION;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'shared/common.js',
  'toys/phone/',
  'toys/phone/index.html',
  'toys/phone/style.css',
  'toys/phone/content.js',
  'toys/phone/app.js',
  'toys/peekaboo/',
  'toys/peekaboo/index.html',
  'toys/vehicles/',
  'toys/vehicles/index.html',
  'toys/toothbrush/',
  'toys/toothbrush/index.html',
  'toys/ehon/',
  'toys/ehon/index.html',
  'toys/animals/',
  'toys/animals/index.html',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('babytoys-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// キャッシュ優先＋裏で更新（stale-while-revalidate）
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const network = fetch(e.request).then((res) => {
        if (res && res.ok && new URL(e.request.url).origin === location.origin) cache.put(e.request, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
