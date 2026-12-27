// ねこの おさんぽ（もとの めくりえほん）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x);
const Y = (s, g = 318) => g - 88 * s;
const C = '#e3a55e';
const cat = (o = {}) => K.animal('cat', Object.assign({ c: C }, o));
const gr = (c = '#b9d6a0', y = 318) => K.ground(c, y);
const scarf = '<path class="o" d="M-30 6 C-12 16 12 16 30 6 L32 18 C12 28 -12 28 -32 18Z" fill="#d9604c"/><path class="o" d="M14 20 L28 46 L12 48 L6 24Z" fill="#d9604c"/>';
const walker = o => cat(Object.assign({ extra: scarf }, o));

const bfly = `<g class="wing l"><path class="o" d="M0 0 C-30 -62 -84 -52 -78 -8 C-76 14 -30 14 0 0Z" fill="#8f7fc0"/><path class="o" d="M0 4 C-34 6 -62 26 -46 50 C-32 66 -6 40 0 4Z" fill="#e9a0b0"/><circle cx="-50" cy="-18" r="10" fill="#f4d164"/></g><g class="wing r"><path class="o" d="M0 0 C30 -62 84 -52 78 -8 C76 14 30 14 0 0Z" fill="#8f7fc0"/><path class="o" d="M0 4 C34 6 62 26 46 50 C32 66 6 40 0 4Z" fill="#e9a0b0"/><circle cx="50" cy="-18" r="10" fill="#f4d164"/></g><ellipse cx="0" cy="8" rx="7" ry="40" fill="#5a463c"/><path d="M-3 -30 q-8 -24 -20 -28 M3 -30 q8 -24 20 -28" stroke="#5a463c" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
const bloom = (c, k) => `<g transform="scale(${k})"><path d="M0 0 V-130" stroke="#6f9d5c" stroke-width="9" stroke-linecap="round"/><path d="M0 -50 C22 -84 50 -76 54 -58 C34 -44 14 -42 0 -50Z" fill="#7fae6a"/><path d="M0 -30 C-22 -64 -50 -56 -54 -38 C-34 -24 -14 -22 0 -30Z" fill="#7fae6a"/>${Array.from({ length: 6 }, (_, j) => `<ellipse class="o" cx="0" cy="-186" rx="20" ry="32" fill="${c}" transform="rotate(${j * 60} 0 -152)"/>`).join('')}<circle class="o" cx="0" cy="-152" r="22" fill="#f4d164"/></g>`;
const umbrella = `<path d="M0 -50 V52" stroke="#8f6a4c" stroke-width="6" stroke-linecap="round"/><path class="o" d="M-104 -44 C-84 -128 84 -128 104 -44 C84 -58 62 -58 52 -44 C36 -58 16 -58 0 -44 C-16 -58 -36 -58 -52 -44 C-62 -58 -84 -58 -104 -44Z" fill="#f2c84a"/><path d="M-52 -44 C-44 -86 -20 -104 0 -106 M52 -44 C44 -86 20 -104 0 -106" stroke="#d9a23b" stroke-width="3" fill="none"/><circle cx="0" cy="-110" r="6" fill="#8f6a4c"/>`;
const openCar = `<path class="o" d="M-128 -6 C-128 -30 -108 -40 -84 -40 H-58 L-44 -66 H-34 V-40 H96 C120 -40 132 -26 132 -6 V26 C132 36 126 40 118 40 H-116 C-124 40 -128 36 -128 26Z" fill="#d9523f"/><path d="M-128 8 H132" stroke="#b9402f" stroke-width="5"/><circle class="o" cx="118" cy="-14" r="10" fill="#f4d164"/><rect class="o" x="-136" y="18" width="20" height="12" rx="5" fill="#d8d2c6"/><g><circle class="o" cx="-74" cy="40" r="30" fill="#4b423c"/><circle cx="-74" cy="40" r="11" fill="#d8d2c6"/><circle class="o" cx="78" cy="40" r="30" fill="#4b423c"/><circle cx="78" cy="40" r="11" fill="#d8d2c6"/></g>`;
const rainbow = ['#d9604c', '#ee9a4e', '#f2c84a', '#7fae6a', '#5f9bc8', '#8a6fb8'].map((c, i) => `<path d="M${30 + i * 20} 318 A${170 - i * 20} ${170 - i * 20} 0 0 1 ${370 - i * 20} 318" stroke="${c}" stroke-width="21" fill="none"/>`).join('');

const PAGES = [
  { text: 'おさんぽ いこう', bg: '#f7eedb', svg: `${K.clouds(2, 1)}${gr()}${at(K.house({ r: '#c9584a' }), 92, 238, 1)}<path d="M92 320 C120 340 170 352 240 356" stroke="#e9d9b0" stroke-width="26" fill="none" stroke-linecap="round"/>${at(walker({ arms: ['down', 'wave'], mouth: 'open', look: 1 }), 248, Y(1.25, 350), 1.25, { cls: 'bob' })}`,
    tap: s => anim(q(s, '.bob'), 'jump'), sfx: 'boing' },
  { text: 'おひさま おはよう', bg: '#fbefc9', svg: `${at(K.sun({ face: true }), 200, 150, 1.5, { id: 'sun' })}${gr('#c5dba4', 330)}${at(walker({ arms: 'up', eyes: 'happy', mouth: 'open' }), 200, Y(.8, 366), .8, { cls: 'ct' })}`,
    tap: s => { anim(q(s, '#sun'), 'spin'); anim(q(s, '.ct'), 'jump'); }, sfx: 'chime' },
  { text: 'わんわん こんにちは', bg: '#f6ead7', svg: `${K.clouds(2, 4)}${gr()}${K.fence ? K.fence(318) : ''}${at(walker({ arms: ['down', 'wave'], look: 1, mouth: 'open' }), 112, Y(1.1, 350), 1.1, { cls: 'ct' })}${at(K.animal('dog', { arms: ['wave', 'down'], look: -1, mouth: 'open', eyes: 'happy' }), 284, Y(1.2, 350), 1.2, { id: 'dog' })}`,
    tap: s => anim(q(s, '#dog'), 'jump'), say: 'わんわん！' },
  { text: 'ぶーぶー はしるよ', bg: '#e2ecdf', svg: `${K.clouds(2, 2)}${K.ground('#b9d6a0', 276)}<rect x="-20" y="296" width="440" height="74" fill="#a9a39a"/><path d="M-20 333 H420" stroke="#fbf4e6" stroke-width="6" stroke-dasharray="30 24"/><path d="M-20 296 H420 M-20 370 H420" stroke="#8f897f" stroke-width="4"/><g id="car">${at(walker({ arms: 'none', look: 1, mouth: 'open', shadow: false }), 196, 222, .8)}${at(openCar, 200, 292, 1)}</g>`,
    tap: s => anim(q(s, '#car'), 'drive', 1600), sfx: 'horn', say: 'ぶーぶー' },
  { text: 'ちょうちょ ひらひら', bg: '#f4dde1', svg: `${gr('#b9d6a0', 326)}${[[40, '#ee9a8e'], [366, '#f4d164'], [96, '#9acfe5']].map(([x, c]) => at(K.flower({ c }), x, 286, .62)).join('')}${at(walker({ arms: 'up', look: -1, mouth: 'open' }), 252, Y(1.05, 352), 1.05, { cls: 'ct' })}<g id="bfly">${at(bfly, 120, 130, 1)}</g>`,
    tap: s => { const b = q(s, '#bfly'); b.style.transformBox = 'fill-box'; anim(b, 'flutter', 1800); }, sfx: 'sparkle', say: 'ひらひら' },
  { text: 'おはな いいにおい', bg: '#eaefde', svg: `${gr('#b9d6a0', 326)}${[[84, '#ee9a8e', .8], [182, '#f2c84a', 1.02], [276, '#8fc3e0', .84]].map(([x, c, k]) => `<g transform="translate(${x} 336)"><g class="flower" style="transform-box:fill-box;transform-origin:bottom center">${bloom(c, k)}</g></g>`).join('')}${at(walker({ arms: ['out', 'down'], look: -1, eyes: 'closed', mouth: 'smile' }), 338, Y(.8, 356), .8, { cls: 'ct' })}`,
    tap: s => s.querySelectorAll('.flower').forEach((f, i) => setTimeout(() => anim(f, 'grow'), i * 150)), sfx: 'pop' },
  { text: 'あめ ざーざー', bg: '#dfe5e6', svg: `${K.ground('#a9c79a', 326)}<g id="rain"><g>${Array.from({ length: 16 }, (_, i) => `<path class="drop" style="animation-delay:${((i * 0.37) % 1).toFixed(2)}s" d="M${34 + i * 22} ${132 + (i % 3) * 16} q-7 12 0 17 q7 -5 0 -17Z" fill="#6fb0d0"/>`).join('')}</g>${at(K.cloud({ c: '#c9d0d4', face: true, eyes: 'closed' }), 200, 84, 1.9, { id: 'cloud' })}</g>${at(walker({ arms: ['down', 'up'], look: 0 }), 200, Y(.95, 356), .95, { cls: 'ct' })}${at(umbrella, 236, 232, .95)}`,
    tap: s => { const r = q(s, '#rain'); r.classList.add('rain-on'); anim(q(s, '#cloud'), 'pop'); clearTimeout(r._t); r._t = setTimeout(() => r.classList.remove('rain-on'), 1500); }, sfx: 'swish', say: 'ざーざー' },
  { text: 'にじ でたね', bg: '#dcecf1', svg: `<g id="rainbow">${rainbow}</g>${gr('#b9d6a0', 322)}${at(K.cloud(), 40, 300, 1.1)}${at(K.cloud(), 362, 300, 1.1)}${at(walker({ arms: 'up', eyes: 'happy', mouth: 'open' }), 200, Y(.95, 360), .95, { cls: 'ct' })}`,
    tap: s => { anim(q(s, '#rainbow'), 'shine', 1200); anim(q(s, '.ct'), 'jump'); }, sfx: 'chime' },
  { text: 'おうちで おやすみ', bg: '#393550', dark: true, svg: `<rect x="-20" y="-20" width="440" height="440" fill="#3f4a80"/><rect x="-20" y="318" width="440" height="110" fill="#565a8a"/><path d="M-20 318 H420" stroke="#33416b" stroke-width="5"/><g transform="translate(104 118) scale(1.1)">${K.windowFrame({ night: true, curtain: '#8f86c0' })}</g>${[[250, 70, 11], [330, 110, 8], [292, 170, 9]].map(([x, y, r], i) => at(K.star({ r, c: '#f3e3a0' }), x, y, 1, { cls: 'twinkle', style: `animation-delay:${i * .4}s` })).join('')}${at(K.moon(), 330, 60, .5, { id: 'moon' })}${at(K.rug({ c: '#7f86b8', rx: 150 }), 200, 372, 1)}<g transform="translate(200 284) scale(1.4)">${K.inBed(cat({ eyes: 'closed', arms: 'none', mouth: 'none', shadow: false }), { c: '#e9a99a', dot: true, cls: 'kd' })}</g>${K.zzz(160, 214, '#f3ead0')}`,
    tap: s => { anim(q(s, '#moon'), 'pop'); anim(q(s, '.kd'), 'nod', 900); }, sfx: 'sparkle', say: 'おやすみ' },
];

EHON.add({ id: 'neko', shelf: 'hajimete', sky: 'day', title: 'ねこの おさんぽ', style: 'thick', color: 'var(--paint-orange)', bg: '#f7eedb', coverBg: '#f3e6c8',
  cover: `${K.clouds(2, 3)}${gr()}${at(K.sun(), 322, 84, .6)}${at(walker({ arms: ['down', 'wave'], mouth: 'open' }), 200, Y(1.5, 352), 1.5)}`,
  pages: PAGES });
})();
