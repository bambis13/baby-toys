// アプリアイコンの元の絵と、PNG への書き出し。
// 使い方： node tools/make-icons.js   （Playwright の Chromium を使う）
// 絵を変えたら NAME も変える。Android の Chrome は、アイコンの URL が変わらないと更新に気づかない。
const fs = require('fs');
const path = require('path');
const NAME = 'omochabako';
const BG = '#2f6f73';
const OUT = process.env.ICON_OUT || path.join(__dirname, '../icons');

// 木のおもちゃばこから、ボール・「お」の積み木・くるまがあふれている絵（512×512、中心は 256,256）
// 箱の前には まる・さんかく・しかく の型はめの穴。「お」はトップ画面のロゴと同じ字形
// ホーム画面で単色に塗られても形が分かるように、箱とおもちゃは明るく、背景は暗めにしている
const O = 'M270 725V616Q270 613 267 611.5Q264 610 261 611Q180 643 180 700Q180 724 199 744.5Q218 765 240 765Q259 765 264.5 758Q270 751 270 725ZM480 410Q626 410 718 482.5Q810 555 810 660Q810 880 576 931Q553 936 532.5 922.5Q512 909 506 885L494 835Q489 813 501 793.5Q513 774 535 768Q584 754 604.5 731Q625 708 625 670Q625 633 584.5 606.5Q544 580 480 580H459Q450 580 450 589V740Q450 851 410 890.5Q370 930 260 930Q149 930 74.5 865Q0 800 0 700Q0 613 68.5 542.5Q137 472 262 437Q270 435 270 426V338Q270 330 261 330H107Q84 330 67 313Q50 296 50 273V237Q50 214 67 197Q84 180 107 180H261Q270 180 270 171V127Q270 104 287 87Q304 70 327 70H393Q416 70 433 87Q450 104 450 127V171Q450 180 459 180H583Q606 180 623 197Q640 214 640 237V273Q640 296 623 313Q606 330 583 330H459Q450 330 450 338V402Q450 410 459 410ZM902 336Q913 356 907 378.5Q901 401 880 411L850 427Q829 438 806.5 431Q784 424 772 403Q735 338 689 264Q677 244 682 221Q687 198 707 186L735 170Q755 158 777.5 163Q800 168 813 188Q855 255 902 336Z';
const ART = `
  <rect x="112" y="196" width="288" height="110" rx="14" fill="#8a5f38"/>
  <g transform="translate(160 194)">
    <circle r="66" fill="#fbf4e6"/>
    <path d="M0 -66 A66 66 0 0 0 -66 0 Q-30 -8 0 -66 Z M0 -66 A66 66 0 0 1 66 0 Q30 -8 0 -66 Z" fill="#dc6a52"/>
    <path d="M-66 0 Q-20 -6 0 -66 Q20 -6 66 0 A66 66 0 0 1 -66 0 Z" fill="#fbf4e6"/>
    <path d="M-66 0 Q-28 -4 0 -66 Q-4 10 -22 62 A66 66 0 0 1 -66 0 Z" fill="#e9b84f"/>
    <circle cy="-60" r="9" fill="#fbf4e6"/>
  </g>
  <g transform="translate(352 214)">
    <path d="M-62 40 V6 Q-62 -8 -46 -10 L-34 -44 Q-30 -56 -18 -56 H20 Q32 -56 38 -44 L52 -10 Q68 -8 68 8 V40 Z" fill="#7fb0d6"/>
    <path d="M-30 -12 L-20 -40 H-2 V-12 Z M10 -12 V-40 H22 L36 -12 Z" fill="#fbf4e6"/>
    <circle cx="58" cy="12" r="7" fill="#fbe08f"/>
  </g>
  <g transform="translate(254 172) rotate(-7)">
    <rect x="-64" y="-64" width="128" height="140" rx="20" fill="#f0c04f"/>
    <rect x="-50" y="-50" width="100" height="100" rx="13" fill="#fbf4e6"/>
    <path transform="scale(.082) translate(-455 -501)" d="${O}" fill="#cf5f4a" stroke="#cf5f4a" stroke-width="24"/>
  </g>
  <path d="M100 262 H412 L400 396 Q397 424 368 424 H144 Q115 424 112 396 Z" fill="#e3b67e"/>
  <path d="M106 326 H406 M109 376 H403" stroke="#cf9d63" stroke-width="5"/>
  <rect x="84" y="244" width="344" height="42" rx="19" fill="#f3d3a3"/>
  <g stroke-linejoin="round">
    <circle cx="172" cy="354" r="29" fill="#cf5f4a"/>
    <path d="M256 330 L282 376 H230 Z" fill="#4f8a58" stroke="#4f8a58" stroke-width="13"/>
    <rect x="313" y="327" width="54" height="54" rx="10" fill="#3f719d"/>
  </g>`;

// scale：絵の大きさ。maskable は丸く切り抜かれても欠けないよう、中央の 80% の円に収める
const svg = (size, scale) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${BG}"/>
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
