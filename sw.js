// オフライン用キャッシュ。
// ネットにつながるときは常に最新版を取りにいき（network-first）、つながらないときはキャッシュで動く。
// おもちゃを追加したら FILES に足して VERSION を上げる（上げ忘れても、開いたページは自動でキャッシュされる）。
const VERSION = 'v10';
const CACHE = 'babytoys-' + VERSION;
const TIMEOUT_MS = 3000;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'shared/common.js',
  'shared/theme.css',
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
  'toys/ehon/books/kit.js',
  'toys/ehon/books/neko.js',
  'toys/ehon/books/mukashi.js',
  'toys/ehon/books/hajimete.js',
  'toys/ehon/books/manabu.js',
  'toys/animals/',
  'toys/animals/index.html',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('babytoys-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fromNetwork(req) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS);
    fetch(req, { cache: 'no-cache' }).then((res) => {
      clearTimeout(timer);
      if (res && res.ok) resolve(res); else reject(new Error('bad response'));
    }, (err) => { clearTimeout(timer); reject(err); });
  });
}

// 最新版を優先、だめならキャッシュ
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      if (self.navigator && self.navigator.onLine === false) throw new Error('offline');
      const res = await fromNetwork(req);
      cache.put(req, res.clone());
      return res;
    } catch (err) {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const home = await cache.match('./');
        if (home) return home;
      }
      return Response.error();
    }
  })());
});

// 設定画面の「アップデート」から呼ばれる
self.addEventListener('message', (e) => {
  const port = e.ports && e.ports[0];
  if (!port) return;
  if (e.data === 'version') { port.postMessage({ version: VERSION }); return; }
  if (e.data === 'refresh') {
    (async () => {
      try {
        // 先に全部取ってこられたときだけ入れ替える（オフラインで押しても壊れない）
        const res = await Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => {
          if (!r.ok) throw new Error(f);
          return [f, r];
        })));
        const cache = await caches.open(CACHE);
        await Promise.all(res.map(([f, r]) => cache.put(f, r)));
        port.postMessage({ ok: true });
      } catch (err) {
        port.postMessage({ ok: false });
      }
    })();
  }
});
