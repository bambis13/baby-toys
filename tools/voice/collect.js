// アプリが話すセリフを全部集めて lines.json に書く。{ パック名: [セリフ, …] }
// 使い方：node tools/voice/collect.js（要 Playwright）
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    res.end(data);
  });
});

// 画面の中で文字列をじかに渡している say('…') を拾う
function literals(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const out = [];
  for (const m of src.matchAll(/\.say\(([^;]*?), \{/g)) {
    for (const s of m[1].matchAll(/'([^']*[ぁ-んァ-ヶ][^']*)'/g)) out.push(s[1]);
  }
  return out;
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ serviceWorkers: 'block' })).newPage();
  const packs = {};

  await page.goto(base + 'toys/phone/');
  packs.phone = await page.evaluate(() => {
    const C = window.PHONE_CONTENT;
    const steps = C.allSteps();
    return steps.map((s) => C.fill(s.say, '')); // 名前は入れない（公開リポジトリに置くため）
  });

  await page.goto(base + 'toys/ehon/');
  const books = await page.evaluate(() => EHON.books.map((b) => {
    const t = []; // 本の文はおとなが読むので録音しない。絵をタップしたときのセリフだけ
    b.pages.forEach((p) => {
      if (typeof p.say === 'function') for (let n = 1; n <= 40; n++) t.push(p.say(n));
      else t.push(p.say);
    });
    return [b.id, t.filter(Boolean)];
  }));
  books.forEach(([id, t]) => { packs['ehon-' + id] = t; });

  await page.goto(base + 'toys/animals/');
  packs.animals = (await page.evaluate(() => ANIMALS.map((a) => a.name + '、 ' + a.sound)))
    .concat(literals('toys/animals/index.html'));
  await page.goto(base + 'toys/peekaboo/');
  packs.peekaboo = await page.evaluate(() => Object.values(LINES).flat(2).map((l) => l.say));

  Object.keys(packs).forEach((k) => { packs[k] = [...new Set(packs[k])]; });
  fs.writeFileSync(path.join(__dirname, 'lines.json'), JSON.stringify(packs, null, 1) + '\n');
  Object.entries(packs).forEach(([k, v]) => console.log(k, v.length));
  await browser.close();
  server.close();
});
