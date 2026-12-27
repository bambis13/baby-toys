// ねこの おさんぽ（もとの めくりえほん）。太い だいだい茶の線と ベタ塗りで、形から描く（K.S）
(function () {
"use strict";
const { at } = K;
const T = K.S, { piece, ell, rect } = T;
const q = (s, x) => s.querySelector(x);
const Y = (s, g = 318) => g - 88 * s;
const C = '#e8964a', RED = '#d9412f', WHITE = '#fbf6ea', LEAF = '#5f9a55';
const gr = (c = '#a9cf7a', y = 318) => K.ground(c, y);
const scarf = `${piece([[-27, 0], [0, 9], [27, 0], [29, 13], [0, 24], [-29, 13]], RED)}${piece([[8, 18], [24, 44], [10, 46], [2, 22]], RED)}`;
const walker = o => T.animal('cat', Object.assign({ c: C }, o)) + scarf;

const house = `${rect(-52, -6, 104, 78, WHITE)}${piece([[-70, -2], [0, -66], [70, -2]], RED)}${rect(-12, 28, 26, 44, '#9a6b48')}${rect(20, 14, 22, 22, '#8fc7e8')}`;
const sunFace = `${T.sun('#f2a23a')}${T.line('M-22 -6 q8 -9 16 0 M6 -6 q8 -9 16 0', T.SUMI, 4)}${T.line('M-12 14 q12 12 24 0', RED, 4)}`;
const fence = y => `${[30, 100, 170, 240, 310, 380].map(x => rect(x - 7, y - 44, 14, 48, WHITE)).join('')}${rect(-30, y - 30, 460, 9, WHITE)}`;
const bfly = `<g class="wing l"><path class="o" d="M0 0 C-30 -62 -84 -52 -78 -8 C-76 14 -30 14 0 0Z" fill="#8f7fc0"/><path class="o" d="M0 4 C-34 6 -62 26 -46 50 C-32 66 -6 40 0 4Z" fill="#e98fa8"/><circle cx="-50" cy="-18" r="10" fill="#f4d164"/></g><g class="wing r"><path class="o" d="M0 0 C30 -62 84 -52 78 -8 C76 14 30 14 0 0Z" fill="#8f7fc0"/><path class="o" d="M0 4 C34 6 62 26 46 50 C32 66 6 40 0 4Z" fill="#e98fa8"/><circle cx="50" cy="-18" r="10" fill="#f4d164"/></g>${ell(0, 8, 7, 38, '#5a463c', { rim: false })}<path d="M-3 -30 q-8 -24 -20 -28 M3 -30 q8 -24 20 -28" stroke="#5a463c" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
// 花：くきと 花びら 5 まい。small は 遠くの小さい花
const petals = (c, cy, r = 20, pr = 15) => `${Array.from({ length: 5 }, (_, j) => { const a = j * Math.PI * 2 / 5 - Math.PI / 2; return ell(Math.cos(a) * r, cy + Math.sin(a) * r, pr, pr, c, { n: 8 }); }).join('')}${ell(0, cy, 11, 11, '#f4d164', { n: 8 })}`;
const small = c => `${T.line('M0 40 V-4', LEAF, 6)}${petals(c, -14, 15, 11)}`;
const bloom = (c, k) => `<g transform="scale(${k})">${T.line('M0 0 V-130', LEAF, 9)}${piece([[0, -50], [22, -80], [50, -74], [54, -58], [30, -44]], LEAF)}${piece([[0, -30], [-22, -60], [-50, -54], [-54, -38], [-30, -24]], LEAF)}${petals(c, -152, 32, 22)}</g>`;
const umbrella = `${T.line('M0 -50 V52', '#8f6a4c', 6)}<path class="o" d="M-104 -44 C-84 -128 84 -128 104 -44 C84 -58 62 -58 52 -44 C36 -58 16 -58 0 -44 C-16 -58 -36 -58 -52 -44 C-62 -58 -84 -58 -104 -44Z" fill="#f2c53a"/>${ell(0, -112, 6, 6, '#8f6a4c', { rim: false })}`;
const openCar = `${piece([[-128, -6], [-112, -38], [-58, -40], [-46, -66], [-34, -66], [-34, -40], [100, -40], [130, -22], [132, 30], [118, 40], [-116, 40], [-128, 30]], RED)}${ell(116, -14, 10, 10, '#f4d164', { n: 8 })}${ell(-74, 40, 30, 30, '#4b423c', { n: 12 })}${ell(-74, 40, 11, 11, '#d8d2c6', { rim: false })}${ell(78, 40, 30, 30, '#4b423c', { n: 12 })}${ell(78, 40, 11, 11, '#d8d2c6', { rim: false })}`;
const rainbow = ['#d9412f', '#ee8a3e', '#f2c53a', '#6fae5a', '#4f8fc8', '#8a6fb8'].map((c, i) => `<path d="M${30 + i * 20} 318 A${170 - i * 20} ${170 - i * 20} 0 0 1 ${370 - i * 20} 318" stroke="${c}" stroke-width="21" fill="none"/>`).join('');
const rainCloud = `${T.cloud('#c9d0d4')}${T.line('M-26 -6 q7 7 14 0 M10 -6 q7 7 14 0', T.SUMI, 3)}`;
// よる：まど・ベッドで ねむる ねこ
const nightWin = `${rect(-46, -52, 92, 104, '#27305c', { sharp: true })}${T.line('M-46 0 H46 M0 -52 V52', '#c9b58a', 5)}`;
const sleepCat = `${piece([[-30, -12], [-26, -42], [-6, -24]], C)}${piece([[30, -12], [26, -42], [6, -24]], C)}${ell(0, 0, 35, 29, C)}${T.line('M-19 -3 q6 6 12 0 M7 -3 q6 6 12 0', T.SUMI, 3.2)}${ell(0, 9, 5, 4, '#f1a39a', { rim: false })}`;
const bed = `${rect(-112, 16, 224, 40, '#b98a5c')}${rect(-104, 0, 208, 34, WHITE)}${ell(-66, -6, 34, 15, WHITE, { n: 10 })}${at(sleepCat, -64, -22, .8, { cls: 'kd' })}${piece([[-40, -22], [100, -26], [108, 34], [-44, 36]], '#e98fa8')}${[[-12, -4], [24, 12], [58, -6], [84, 14]].map(([x, y]) => ell(x, y, 5, 5, WHITE, { rim: false })).join('')}`;

const PAGES = [
  { text: 'おさんぽ いこう', svg: `${gr()}${at(house, 92, 246, 1)}<path d="M92 320 C120 340 170 352 240 356" stroke="#e9d9b0" stroke-width="26" fill="none" stroke-linecap="round"/>${at(walker({ arms: ['down', 'wave'], mouth: 'open', look: 1 }), 248, Y(1.25, 350), 1.25, { cls: 'bob' })}`,
    tap: s => anim(q(s, '.bob'), 'jump'), sfx: 'boing' },
  { text: 'おひさま おはよう', svg: `${at(sunFace, 200, 128, 1.25, { id: 'sun' })}${gr('#a9cf7a', 330)}${at(walker({ arms: 'up', eyes: 'happy', mouth: 'open' }), 200, Y(.8, 366), .8, { cls: 'ct' })}`,
    tap: s => { anim(q(s, '#sun'), 'spin'); anim(q(s, '.ct'), 'jump'); }, sfx: 'chime' },
  { text: 'わんわん こんにちは', svg: `${gr()}${fence(318)}${at(walker({ arms: ['down', 'wave'], look: 1, mouth: 'open' }), 112, Y(1.1, 350), 1.1, { cls: 'ct' })}${at(T.animal('dog', { arms: ['wave', 'down'], look: -1, mouth: 'open', eyes: 'happy' }), 284, Y(1.2, 350), 1.2, { id: 'dog' })}`,
    tap: s => anim(q(s, '#dog'), 'jump'), say: 'わんわん！' },
  { text: 'ぶーぶー はしるよ', svg: `${K.ground('#a9cf7a', 276)}<rect x="-20" y="296" width="440" height="74" fill="#a9a39a"/><path d="M-20 333 H420" stroke="#fbf4e6" stroke-width="6" stroke-dasharray="30 24"/><g id="car">${at(walker({ arms: 'none', look: 1, mouth: 'open' }), 196, 222, .8)}${at(openCar, 200, 292, 1)}</g>`,
    tap: s => anim(q(s, '#car'), 'drive', 1600), sfx: 'horn', say: 'ぶーぶー' },
  { text: 'ちょうちょ ひらひら', svg: `${gr('#a9cf7a', 326)}${[[40, '#ee8a7e'], [366, '#f4d164'], [96, '#8fc7e8']].map(([x, c]) => at(small(c), x, 290, .9)).join('')}${at(walker({ arms: 'up', look: -1, mouth: 'open' }), 252, Y(1.05, 352), 1.05, { cls: 'ct' })}<g id="bfly">${at(bfly, 120, 130, 1)}</g>`,
    tap: s => { const b = q(s, '#bfly'); b.style.transformBox = 'fill-box'; anim(b, 'flutter', 1800); }, sfx: 'sparkle', say: 'ひらひら' },
  { text: 'おはな いいにおい', svg: `${gr('#a9cf7a', 326)}${[[84, '#ee8a7e', .8], [182, '#f2c53a', 1.02], [276, '#8fc7e8', .84]].map(([x, c, k]) => `<g transform="translate(${x} 336)"><g class="flower" style="transform-box:fill-box;transform-origin:bottom center">${bloom(c, k)}</g></g>`).join('')}${at(walker({ arms: ['out', 'down'], look: -1, eyes: 'closed', mouth: 'smile' }), 338, Y(.8, 356), .8, { cls: 'ct' })}`,
    tap: s => s.querySelectorAll('.flower').forEach((f, i) => setTimeout(() => anim(f, 'grow'), i * 150)), sfx: 'pop' },
  { text: 'あめ ざーざー', svg: `${K.ground('#9fc47a', 326)}<g id="rain"><g>${Array.from({ length: 16 }, (_, i) => `<path class="drop" style="animation-delay:${((i * 0.37) % 1).toFixed(2)}s" d="M${34 + i * 22} ${132 + (i % 3) * 16} q-7 12 0 17 q7 -5 0 -17Z" fill="#4f8fc8"/>`).join('')}</g>${at(rainCloud, 200, 84, 1.9, { id: 'cloud' })}</g>${at(walker({ arms: ['down', 'up'], look: 0 }), 200, Y(.95, 356), .95, { cls: 'ct' })}${at(umbrella, 236, 232, .95)}`,
    tap: s => { const r = q(s, '#rain'); r.classList.add('rain-on'); anim(q(s, '#cloud'), 'pop'); clearTimeout(r._t); r._t = setTimeout(() => r.classList.remove('rain-on'), 1500); }, sfx: 'swish', say: 'ざーざー' },
  { text: 'にじ でたね', svg: `<g id="rainbow">${rainbow}</g>${gr('#a9cf7a', 322)}${at(T.cloud(), 40, 300, 1.1)}${at(T.cloud(), 362, 300, 1.1)}${at(walker({ arms: 'up', eyes: 'happy', mouth: 'open' }), 200, Y(.95, 360), .95, { cls: 'ct' })}`,
    tap: s => { anim(q(s, '#rainbow'), 'shine', 1200); anim(q(s, '.ct'), 'jump'); }, sfx: 'chime' },
  { text: 'おうちで おやすみ', dark: true, svg: `<rect x="-20" y="318" width="440" height="120" fill="#565a8a"/>${at(nightWin, 104, 130, 1.1)}${[[76, 104, 9], [128, 150, 7], [250, 70, 11], [330, 130, 8], [292, 180, 9]].map(([x, y, r], i) => at(T.star(r, '#f3e3a0', { rim: false }), x, y, 1, { cls: 'twinkle', style: `animation-delay:${i * .4}s` })).join('')}${at(T.moon(), 326, 66, .5, { id: 'moon' })}<g transform="translate(200 300) scale(1.35)">${bed}</g>${K.zzz(150, 216, '#f3ead0')}`,
    tap: s => { anim(q(s, '#moon'), 'pop'); anim(q(s, '.kd'), 'nod', 900); }, sfx: 'sparkle', say: 'おやすみ' },
];

EHON.add({ id: 'neko', shelf: 'hajimete', sky: 'day', title: 'ねこの おさんぽ', style: 'thick', color: 'var(--paint-orange)', bg: '#f7eedb', coverBg: '#f3e6c8',
  cover: `${gr()}${at(T.sun('#f2a23a'), 322, 90, .5)}${at(walker({ arms: ['down', 'wave'], mouth: 'open' }), 200, Y(1.5, 352), 1.5)}`,
  pages: PAGES });
})();
