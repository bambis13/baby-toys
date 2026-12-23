// オフライン用キャッシュ。
// ネットにつながるときは常に最新版を取りにいき（network-first）、つながらないときはキャッシュで動く。
// おもちゃを追加したら FILES に足して VERSION を上げる（上げ忘れても、開いたページは自動でキャッシュされる）。
const VERSION = 'v19';
const CACHE = 'babytoys-' + VERSION;
const TIMEOUT_MS = 3000;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'shared/common.js',
  'shared/theme.css',
  'shared/sounds/ambulance.mp3',
  'shared/sounds/balloon.mp3',
  'shared/sounds/bear.mp3',
  'shared/sounds/bus.mp3',
  'shared/sounds/car.mp3',
  'shared/sounds/cat.mp3',
  'shared/sounds/chick.mp3',
  'shared/sounds/cow.mp3',
  'shared/sounds/dog.mp3',
  'shared/sounds/elephant.mp3',
  'shared/sounds/fire.mp3',
  'shared/sounds/fish.mp3',
  'shared/sounds/frog.mp3',
  'shared/sounds/heli.mp3',
  'shared/sounds/lion.mp3',
  'shared/sounds/monkey.mp3',
  'shared/sounds/penguin.mp3',
  'shared/sounds/pig.mp3',
  'shared/sounds/plane.mp3',
  'shared/sounds/police.mp3',
  'shared/sounds/rocket.mp3',
  'shared/sounds/rooster.mp3',
  'shared/sounds/sheep.mp3',
  'shared/sounds/shinkansen.mp3',
  'shared/sounds/steam.mp3',
  'shared/sounds/train.mp3',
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
  'toys/snowdome/',
  'toys/snowdome/index.html',
  'toys/snowdome/app.js',
  'toys/snowdome/worlds.js',
  'shared/vendor/three.min.js',
  'icons/omochabako-192.png',
  'icons/omochabako-512.png',
  'icons/omochabako-maskable-512.png',
  'icons/omochabako-apple-180.png'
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
    // 同梱ライブラリは大きくて中身も変わらないので、保存ずみならすぐ使う（版が上がればキャッシュごと入れ替わる）
    if (new URL(req.url).pathname.includes('/shared/vendor/')) {
      const lib = await cache.match(req);
      if (lib) return lib;
    }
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
