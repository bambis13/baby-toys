// オフライン用キャッシュ。
// 画面は端末に保存した分をすぐ出す（cache-first）。ネットの速さに左右されない。
// 新しい版は裏で別のキャッシュに全部そろえておき、トップ画面を開いたときにまとめて切り替える（新旧のファイルは混ざらない）。
// VERSION は公開するときに自動で入る（.github/workflows/publish.yml）。ここは書きかえない。ファイルを追加したら FILES に足す。
const VERSION = 'v116';
const CACHE = 'babytoys-' + VERSION;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'shared/common.js',
  'shared/update.js',
  'shared/theme.css',
  'shared/parts3d.js',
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
  'shared/voice/animals.bin',
  'shared/voice/ehon-dareka.bin',
  'shared/voice/ehon-iro.bin',
  'shared/voice/ehon-kabu.bin',
  'shared/voice/ehon-katachi.bin',
  'shared/voice/ehon-kazu.bin',
  'shared/voice/ehon-kobuta.bin',
  'shared/voice/ehon-manekko.bin',
  'shared/voice/ehon-mogumogu.bin',
  'shared/voice/ehon-momotaro.bin',
  'shared/voice/ehon-neko.bin',
  'shared/voice/ehon-omusubi.bin',
  'shared/voice/ehon-ookii.bin',
  'shared/voice/ehon-oto.bin',
  'shared/voice/ehon-oyasumi.bin',
  'shared/voice/ehon-seikatsu.bin',
  'shared/voice/ehon-usagikame.bin',
  'shared/voice/peekaboo.bin',
  'shared/voice/phone.bin',
  'toys/phone/',
  'toys/phone/index.html',
  'toys/phone/style.css',
  'toys/phone/content.js',
  'toys/phone/listen.js',
  'toys/phone/app.js',
  'toys/peekaboo/',
  'toys/peekaboo/index.html',
  'toys/peekaboo/friends.js',
  'toys/peekaboo/hides.js',
  'toys/vehicles/',
  'toys/vehicles/index.html',
  'toys/toothbrush/',
  'toys/toothbrush/index.html',
  'toys/toothbrush/app.js',
  'toys/toothbrush/friends.js',
  'toys/toothbrush/room.js',
  'toys/ehon/',
  'toys/ehon/index.html',
  'toys/ehon/books/kit.js',
  'toys/ehon/books/neko.js',
  'toys/ehon/books/mukashi.js',
  'toys/ehon/books/hajimete.js',
  'toys/ehon/books/manabu.js',
  'toys/ehon/books/yomikikase.js',
  'toys/animals/',
  'toys/animals/index.html',
  'toys/animals/photos/dog.jpg',
  'toys/animals/photos/full/dog.jpg',
  'toys/animals/photos/cat.jpg',
  'toys/animals/photos/full/cat.jpg',
  'toys/animals/photos/elephant.jpg',
  'toys/animals/photos/full/elephant.jpg',
  'toys/animals/photos/frog.jpg',
  'toys/animals/photos/full/frog.jpg',
  'toys/animals/photos/chick.jpg',
  'toys/animals/photos/full/chick.jpg',
  'toys/animals/photos/fish.jpg',
  'toys/animals/photos/full/fish.jpg',
  'toys/animals/photos/pig.jpg',
  'toys/animals/photos/full/pig.jpg',
  'toys/animals/photos/cow.jpg',
  'toys/animals/photos/full/cow.jpg',
  'toys/animals/photos/lion.jpg',
  'toys/animals/photos/full/lion.jpg',
  'toys/animals/photos/sheep.jpg',
  'toys/animals/photos/full/sheep.jpg',
  'toys/animals/photos/monkey.jpg',
  'toys/animals/photos/full/monkey.jpg',
  'toys/animals/photos/penguin.jpg',
  'toys/animals/photos/full/penguin.jpg',
  'toys/animals/photos/rabbit.jpg',
  'toys/animals/photos/full/rabbit.jpg',
  'toys/animals/photos/rooster.jpg',
  'toys/animals/photos/full/rooster.jpg',
  'toys/animals/photos/bear.jpg',
  'toys/animals/photos/full/bear.jpg',
  'toys/snowdome/',
  'toys/snowdome/index.html',
  'toys/snowdome/app.js',
  'toys/snowdome/worlds.js',
  'toys/music/',
  'toys/music/index.html',
  'toys/music/icons.js',
  'toys/music/songs.js',
  'toys/music/app.js',
  'toys/music/band.bin',
  'toys/mirror/',
  'toys/mirror/index.html',
  'toys/mirror/items.js',
  'toys/puzzle/',
  'toys/puzzle/index.html',
  'toys/puzzle/shapes.js',
  'toys/puzzle/friends.js',
  'toys/puzzle/app.js',
  'toys/mirror/finder.js',
  'toys/mirror/app.js',
  'toys/mirror/photos.js',
  'toys/mirror/album.html',
  'toys/korokoro/',
  'toys/korokoro/index.html',
  'toys/korokoro/build.js',
  'toys/korokoro/swap.js',
  'toys/korokoro/parts.js',
  'toys/korokoro/courses.js',
  'toys/korokoro/app.js',
  'toys/korokoro3d/',
  'toys/korokoro3d/index.html',
  'toys/korokoro3d/build.js',
  'toys/korokoro3d/parts.js',
  'toys/korokoro3d/courses.js',
  'toys/korokoro3d/looks.js',
  'toys/korokoro3d/app.js',
  'shared/vendor/rapier/rapier.min.js',
  'shared/vendor/rapier/rapier.wasm',
  'shared/vendor/face/simd.wasm',
  'shared/vendor/face/base.wasm',
  'shared/vendor/face/weights.bin',
  'shared/vendor/three.min.js',
  'icons/hako-192.png',
  'icons/hako-512.png',
  'icons/hako-maskable-512.png',
  'icons/hako-apple-180.png'
];

const DONE = '__complete'; // 全部そろったキャッシュに付ける印
const TOP = new URL('./', location.href).pathname;

async function download(f, onProgress) {
  // no-cache：必ずサーバーに確認し、変わっていないファイルはダウンロードし直さない
  const r = await fetch(f, { cache: 'no-cache' });
  if (!r.ok) throw new Error(f);
  const size = +r.headers.get('content-length') || 0, chunks = [], reader = r.body.getReader();
  for (let got = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    onProgress(size ? Math.min(0.99, got / size) : 0.5); // 圧縮されていると size より多く届く
  }
  onProgress(1);
  return { r, body: new Blob(chunks) };
}
// 電波が一瞬とぎれただけなら やりなおす
async function retry(job) {
  for (let n = 1; ; n++) {
    try { return await job(); } catch (e) {
      if (n === 3) throw e;
      await new Promise((ok) => setTimeout(ok, n * 1000));
    }
  }
}

// 全部取れたときだけ保存する（1つでも失敗したら何も変えない）
async function saveAll() {
  const parts = FILES.map(() => 0); // ファイルごとの進みぐあい（0〜1）
  let toldAt = 0;
  const tell = async () => {
    const now = Date.now(), p = parts.reduce((a, b) => a + b, 0) / parts.length;
    if (now - toldAt < 100 && p < 1) return;
    toldAt = now;
    // トップ画面の進みぐあい（shared/update.js）へ知らせる
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage({ type: 'progress', p });
  };
  const got = await Promise.all(FILES.map(async (f, i) => {
    const { r, body } = await retry(() => download(f, (p) => { parts[i] = p; tell(); }));
    // ブラウザのメモリに残った古いファイルが、版の切り替え後に使われないようにする
    const headers = new Headers(r.headers);
    headers.set('Cache-Control', 'no-cache');
    return [f, new Response(body, { headers })];
  }));
  const cache = await caches.open(CACHE);
  await Promise.all(got.map(([f, r]) => cache.put(f, r)));
  await cache.put(DONE, new Response(''));
}

// いま使う版のキャッシュ名（keys は作られた順なので、いちばん古いもの）。
// Service Worker の交代はいつ起きるか当てにできないので、どの版を出すかは交代と切り離してここで決める。
const saved = async () => (await caches.keys()).filter((k) => k.startsWith('babytoys-'));
const current = async () => (await saved())[0] || CACHE;

// そろっている中でいちばん新しい版に切り替える（それより古い版を消す）
async function switchToNewest() {
  const keys = await saved();
  for (let i = keys.length - 1; i > 0; i--) {
    if (await (await caches.open(keys[i])).match(DONE)) {
      await Promise.all(keys.slice(0, i).map((k) => caches.delete(k)));
      return;
    }
  }
}

// 失敗したらインストールごと取りやめ、いまの版のまま動く
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(saveAll());
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// 保存済みをすぐ返す。FILES に入れ忘れたファイルだけネットから取り、次からは保存分を使う
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    if (req.mode === 'navigate' && (url.pathname === TOP || url.pathname === TOP + 'index.html')) await switchToNewest();
    const cache = await caches.open(await current());
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res.status === 200) e.waitUntil(cache.put(req, res.clone()));
      return res;
    } catch (err) {
      const home = req.mode === 'navigate' && await cache.match('./');
      return home || Response.error();
    }
  })());
});

// トップ画面の「アップデート」と版数表示（common.js）から呼ばれる
self.addEventListener('message', (e) => {
  const port = e.ports && e.ports[0];
  if (!port) return;
  if (e.data === 'version') {
    e.waitUntil(current().then((k) => port.postMessage({ version: k.replace('babytoys-', '') })));
  }
  if (e.data === 'refresh') {
    e.waitUntil(saveAll().then(() => port.postMessage({ ok: true }), () => port.postMessage({ ok: false })));
  }
});
