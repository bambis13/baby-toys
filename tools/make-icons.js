// アプリアイコンの元の絵と、PNG への書き出し。
// 使い方： node tools/make-icons.js   （Playwright の Chromium を使う）
// 絵を変えたら NAME も変える。Android の Chrome は、アイコンの URL が変わらないと更新に気づかない。
const fs = require('fs');
const path = require('path');
const NAME = 'hako';
const BG = '#c4614b';
const OUT = process.env.ICON_OUT || path.join(__dirname, '../icons');

// ロゴ：白い箱から、ボールと積み木がひとつずつのぞく絵（512×512、中心は 256,256）
// 親のスマホに置いてもなじむよう、形と色をしぼっている。単色に塗られても形が分かる明暗差にしてある
const ART = `
  <path d="M120 238 a66 66 0 0 1 132 0 z" fill="#f0c56a"/>
  <rect x="268" y="138" width="124" height="100" rx="8" fill="#e6b9a9"/>
  <path d="M120 254 H392 V334 a44 44 0 0 1 -44 44 H164 a44 44 0 0 1 -44 -44 Z" fill="#fbf4e6"/>`;

// scale：絵の大きさ。maskable は丸く切り抜かれても欠けないよう、中央の 80% の円に収める
const svg = (size, scale) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${BG}"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${ART}</g></svg>`;

const ICONS = [
  { file: `${NAME}-192.png`, size: 192, scale: 1.1 },
  { file: `${NAME}-512.png`, size: 512, scale: 1.1 },
  { file: `${NAME}-maskable-512.png`, size: 512, scale: 1 },
  { file: `${NAME}-apple-180.png`, size: 180, scale: 1.1 },
];

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  fs.mkdirSync(OUT, { recursive: true });
  for (const { file, size, scale } of ICONS) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg(size, scale)}`);
    await page.screenshot({ path: path.join(OUT, file) });
  }
  await browser.close();
})();
