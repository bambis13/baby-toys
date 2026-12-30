// 自動テスト（要 Playwright）。main に入れる前に動かす。
//   node tools/test/run.js            … 全部（約3分）
//   node tools/test/run.js static     … ファイルの入れ忘れなどの点検だけ（ブラウザなし・すぐ終わる）
//   node tools/test/run.js bugs       … 前に直したバグが戻っていないか
//   node tools/test/run.js mash phone … 1つのおもちゃだけ、子どもの連打をまねて遊ぶ
//   MASH_SEC=60 で連打の長さ（秒）を変えられる。リポジトリの場所を変えるときは ROOT=…
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(process.env.ROOT || path.join(__dirname, '../..'));
const [group = 'all', only] = process.argv.slice(2);
const TOYS = fs.readdirSync(path.join(ROOT, 'toys')).filter((d) => fs.existsSync(path.join(ROOT, 'toys', d, 'index.html')));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const report = (ok, name, why) => { if (!ok) failed++; console.log((ok ? '  ok   ' : '  NG   ') + name + (ok || !why ? '' : '\n         ' + String(why).split('\n').slice(0, 4).join('\n         '))); };

// ---------- 点検（ブラウザなし）----------
function walk(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const p = path.posix.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}
function staticChecks() {
  console.log('点検');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const files = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const missing = files.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  report(!missing.length, 'sw.js の FILES にあるファイルが全部ある', missing.join(', '));
  // 1つでも入れ忘れると、オフラインのときに そのおもちゃが動かない
  const need = ['shared', 'toys', 'icons'].flatMap(walk).filter((f) => !/\.(md|txt)$/.test(f) && !/\.entry\.js$/.test(f));
  const forgot = need.filter((f) => !files.includes(f)).concat(TOYS.map((t) => `toys/${t}/`).filter((d) => !files.includes(d)));
  report(!forgot.length, 'アプリのファイルが全部 FILES に入っている', forgot.join(', '));
  report(new Set(files).size === files.length, 'FILES に同じものが2つない');
  const top = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const INSIDE = ['korokoro3d']; // ころころ の画面の中から 切り替えて開く
  const noTile = TOYS.filter((t) => !INSIDE.includes(t) && !top.includes(`href="toys/${t}/"`));
  report(!noTile.length, 'おもちゃが全部トップに並んでいる', noTile.join(', '));
}

// ---------- ブラウザ ----------
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/json', wasm: 'application/wasm', mp3: 'audio/mpeg', jpg: 'image/jpeg', png: 'image/png' };
// change(パス, 中身) を渡すと、返す中身を変えたり、待たせたりできる
function serve(change) {
  const s = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (!f.startsWith(ROOT)) { r.writeHead(403).end(); return; }
    if (f.endsWith(path.sep)) f += 'index.html';
    fs.readFile(f, async (e, b) => { if (e) { r.writeHead(404).end(); return; }
      if (change) b = await change(path.relative(ROOT, f), b);
      r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }).end(b); });
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}
// iPhone だけの決まりを まねる
function likeIphone() {
  // 履歴は30秒に100回まで。こえると例外が出る
  const times = [];
  for (const k of ['pushState', 'replaceState']) {
    const real = history[k];
    history[k] = function (...a) {
      const now = performance.now();
      while (times.length && now - times[0] > 30000) times.shift();
      if (times.length >= 100) throw new DOMException('Attempt to use history.' + k + '() more than 100 times per 30 seconds', 'SecurityError');
      times.push(now);
      return real.apply(this, a);
    };
  }
  // 画面を消さない機能は、はじめの1回は タップの中でしか使えない
  window.__locks = 0;
  let allowed = false;
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => {
    if (!allowed && !navigator.userActivation.isActive) throw new DOMException('no gesture', 'NotAllowedError');
    allowed = true; window.__locks++;
    const w = new EventTarget(); w.release = async () => { window.__locks--; w.dispatchEvent(new Event('release')); };
    return w;
  } } });
}

async function open(browser, url, page = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', permissions: ['microphone', 'camera'] }, page));
  await ctx.addInitScript(likeIphone);
  const p = await ctx.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(e.stack || String(e)));
  p.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|navigator\.vibrate/.test(m.text())) errors.push(m.text()); });
  if (page.init) await ctx.addInitScript(page.init);
  await p.goto(url); await sleep(500);
  const cdp = await ctx.newCDPSession(p);
  // touchStart / touchMove には いま触れている指を全部、touchEnd には 離す指だけを渡す（空なら全部）
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((t) => ({ x: Math.round(t.x), y: Math.round(t.y), id: t.id })) });
  return { ctx, p, errors, touch };
}

// 子どもの手：1〜4本の指で、連打・なぞる・押しっぱなしを ごちゃまぜにする。左上の もどるボタンだけ避ける
async function mash(t, ms, w = 390, h = 780) {
  const down = new Map(), end = Date.now() + ms; let id = 0;
  while (Date.now() < end) {
    const r = Math.random();
    if (down.size < 4 && (r < 0.45 || !down.size)) {
      id = (id + 1) % 10; if (down.has(id)) continue;
      let x = Math.random() * w, y = Math.random() * h; if (x < 70 && y < 70) x += 80;
      down.set(id, { x, y, id, hold: Math.random() < 0.1 ? 1500 : Math.random() * 180, at: Date.now() });
      await t.touch('touchStart', [...down.values()]);
    } else if (r < 0.75) {
      for (const f of down.values()) if (Math.random() < 0.5) { f.x = Math.min(w - 1, Math.max(75, f.x + (Math.random() - 0.5) * 120)); f.y = Math.min(h - 1, Math.max(1, f.y + (Math.random() - 0.5) * 60)); }
      await t.touch('touchMove', [...down.values()]);
    }
    for (const [k, f] of down) if (Date.now() - f.at > f.hold) { down.delete(k); await t.touch('touchEnd', [f]); }
    await sleep(15);
  }
  if (down.size) await t.touch('touchEnd', [...down.values()]);
}

async function mashAll(browser, base) {
  const sec = +process.env.MASH_SEC || 35;
  console.log(`連打（1つ ${sec} 秒）`);
  const list = [''].concat(TOYS.map((d) => `toys/${d}/`)).filter((u) => !only || u.includes(only) || (only === 'top' && !u));
  for (const u of list) {
    const t = await open(browser, base + u);
    const home = t.p.url();
    if (!u) await t.p.evaluate(() => document.querySelectorAll('a.toy').forEach((a) => a.removeAttribute('href'))); // トップは おもちゃへ移らないようにして、設定が変わらないかを見る
    const before = await t.p.evaluate(() => localStorage.getItem('babytoys.settings.v1'));
    if (u.includes('ehon')) await t.p.evaluate(() => document.querySelector('.bk').click());
    await mash(t, sec * 1000);
    await sleep(300);
    const after = await t.p.evaluate(() => ({ set: localStorage.getItem('babytoys.settings.v1'), nodes: document.querySelectorAll('*').length, url: location.href.split('#')[0], open: !!document.querySelector('dialog[open]') }));
    const why = [...new Set(t.errors)];
    if (after.set !== before) why.push('設定が変わった: ' + after.set);
    if (after.open) why.push('おとなの画面が開いた');
    if (after.url !== home) why.push('ページを抜けた: ' + after.url);
    if (after.nodes > 6000) why.push('画面の部品が増えすぎ: ' + after.nodes);
    report(!why.length, (u || 'トップ') + `（部品 ${after.nodes}）`, why.join('\n'));
    await t.ctx.close();
  }
}

(async () => {
  if (group === 'all' || group === 'static') staticChecks();
  if (group !== 'static') {
    const { chromium } = require('playwright');
    const server = await serve(), base = `http://127.0.0.1:${server.address().port}/`;
    const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=user-gesture-required', '--enable-unsafe-swiftshader'] });
    if (group === 'all' || group === 'bugs') { console.log('前に直したバグ'); for (const [name, f] of require('./bugs.js')) { if (only && !name.includes(only)) continue; try { await f({ browser, base, open, serve, sleep }); report(true, name); } catch (e) { report(false, name, e.message); } } }
    if (group === 'all' || group === 'mash') await mashAll(browser, base);
    await browser.close(); server.close();
  }
  console.log(failed ? `\n${failed} 件 NG` : '\nぜんぶ OK');
  process.exit(failed ? 1 : 0);
})();
