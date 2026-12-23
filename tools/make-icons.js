// アプリアイコンの元の絵と、PNG への書き出し。
// 使い方： node tools/make-icons.js   （Playwright の Chromium を使う）
// 絵を変えたら NAME も変える。Android の Chrome は、アイコンの URL が変わらないと更新に気づかない。
const fs = require('fs');
const path = require('path');
const NAME = 'peekcat';
const OUT = process.env.ICON_OUT || path.join(__dirname, '../icons');

// 積み木の耳をつけたねこが、おもちゃばこから「ばあ」とのぞく絵（512×512、中心は 256,256）
// ホーム画面で単色に塗られても形が分かるように、顔と手は明るく、背景と箱は暗めにしている
const ART = `
  <g stroke-linejoin="round">
    <path d="M142 208 L150 98 L244 160 Z" fill="#e4b14a" stroke="#e4b14a" stroke-width="22"/>
    <path d="M370 208 L362 98 L268 160 Z" fill="#dc6a52" stroke="#dc6a52" stroke-width="22"/>
  </g>
  <path d="M116 330 V262 C116 178 172 138 256 138 S396 178 396 262 V330 Z" fill="#fbf4e6"/>
  <g stroke="#e4b98a" stroke-width="13" stroke-linecap="round"><path d="M256 154 V188 M226 160 V180 M286 160 V180"/></g>
  <g fill="#4a3a2c"><circle cx="198" cy="242" r="20"/><circle cx="314" cy="242" r="20"/></g>
  <g fill="#fff"><circle cx="205" cy="235" r="6.5"/><circle cx="321" cy="235" r="6.5"/></g>
  <g fill="#efb0a2"><ellipse cx="158" cy="277" rx="20" ry="14"/><ellipse cx="354" cy="277" rx="20" ry="14"/></g>
  <path d="M244 262 h24 l-12 13 z" fill="#cf5f4a" stroke="#cf5f4a" stroke-width="6" stroke-linejoin="round"/>
  <path d="M256 277 q-3 14 -19 11 M256 277 q3 14 19 11" fill="none" stroke="#4a3a2c" stroke-width="7" stroke-linecap="round"/>
  <path d="M112 334 H400 V392 Q400 424 368 424 H144 Q112 424 112 392 Z" fill="#b98350"/>
  <path d="M112 372 H400" stroke="#a06d3e" stroke-width="6"/>
  <rect x="96" y="310" width="320" height="38" rx="17" fill="#d9a76d"/>
  <g fill="#fbf4e6"><rect x="150" y="288" width="66" height="62" rx="30"/><rect x="296" y="288" width="66" height="62" rx="30"/></g>
  <g stroke="#dcc3a0" stroke-width="6" stroke-linecap="round"><path d="M173 330 v14 M193 330 v14 M319 330 v14 M339 330 v14"/></g>`;

// scale：絵の大きさ。maskable は丸く切り抜かれても欠けないよう、中央の 80% の円に収める
const svg = (size, scale) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#2f6f73"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${ART}</g></svg>`;

const ICONS = [
  { file: `${NAME}-192.png`, size: 192, scale: 1.12 },
  { file: `${NAME}-512.png`, size: 512, scale: 1.12 },
  { file: `${NAME}-maskable-512.png`, size: 512, scale: 0.92 },
  { file: `${NAME}-apple-180.png`, size: 180, scale: 1.08 },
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
