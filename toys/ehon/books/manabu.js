// まなぶ えほん 5さつ（いろ・かず・かたち・せいかつ・おおきい ちいさい）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x), qa = (s, x) => [...s.querySelectorAll(x)];
const seq = (els, cls, gap = 160, ms) => els.forEach((e, i) => setTimeout(() => anim(e, cls, ms), i * gap));
const Y = (s, g = 310) => g - 88 * s;

// タップするたびに、ひとつずつ名前（数）をいう。items = [[svg, なまえ, x, y, s], ...]
function oneByOne(items, last) {
  return {
    svg: items.map(([sv, , x, y, s], i) => at(sv, x, y, s, { cls: 'it' + i })).join(''),
    tap: (s, n) => { const i = (n - 1) % items.length; anim(q(s, '.it' + i), 'bounce', 900); },
    say: n => { const i = (n - 1) % items.length; return i === items.length - 1 && last ? items[i][1] + '　' + last : items[i][1]; },
    sfx: n => ((n - 1) % items.length) === items.length - 1 ? 'chime' : 'pop',
  };
}

// ===================== いろ（線なし） =====================
{
  const deco = (c1, c2) => `<circle cx="318" cy="82" r="70" fill="${c1}"/><circle cx="70" cy="300" r="46" fill="${c2}" opacity=".7"/><ellipse cx="214" cy="372" rx="120" ry="10" fill="${c2}" opacity=".8"/><g fill="${c1}">${[[40, 60], [70, 100], [28, 124], [352, 300], [372, 336]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g>`;
  const colorPage = (text, bg, c1, c2, items, last) => Object.assign({ text, bg }, (() => { const o = oneByOne(items, last); o.svg = deco(c1, c2) + o.svg; return o; })());
  const R = '#d9523f', B = '#4f86c0', YE = '#f2c84a', GR = '#5f9f5c';
  EHON.add({
    id: 'iro', shelf: 'manabu', sky: 'none', title: 'いろ いろ', style: 'cut', color: 'var(--paint-red)', bg: '#f6efe4', coverBg: '#f3ead8',
    cover: `<g style="mix-blend-mode:multiply"><circle cx="140" cy="150" r="92" fill="${R}"/><circle cx="260" cy="150" r="92" fill="${B}" opacity=".88"/><circle cx="140" cy="270" r="92" fill="${YE}" opacity=".88"/><circle cx="260" cy="270" r="92" fill="${GR}" opacity=".88"/></g>`,
    pages: [
      colorPage('あか', '#fbe4dc', '#f6c3b6', '#f2b2a4', [[K.apple({ c: R }), 'りんご', 112, 166, 1.15], [K.strawberry({ c: R }), 'いちご', 292, 172, 1.15], [K.car({ c: R }), 'くるま', 210, 316, 1]], 'あか いっぱい'),
      colorPage('あお', '#dfe8f5', '#bcd0ec', '#aac3e6', [[K.fish({ c: B }), 'さかな', 112, 160, 1.2], [K.balloon({ c: B }), 'ふうせん', 296, 130, 1], [K.cup({ c: B }), 'コップ', 214, 306, 1]], 'あお いっぱい'),
      colorPage('きいろ', '#fbf1cc', '#f6e3a0', '#f3da8a', [[K.banana({ c: YE }), 'バナナ', 112, 170, 1.1], [K.chick({ c: YE, shadow: false }), 'ひよこ', 294, 168, 1.05], [K.star({ r: 56, c: YE }), 'おほしさま', 214, 312, 1]], 'きいろ いっぱい'),
      colorPage('みどり', '#e3f0dc', '#c4e0b8', '#b4d6a6', [[K.frog({ c: GR, shadow: false }), 'かえる', 112, 160, 1], [K.tree({ c: GR }), 'き', 296, 172, 1.05], [K.apple({ c: GR }), 'りんご', 214, 312, 1]], 'みどり いっぱい'),
      { text: 'いろいろ\nいっぱい', bg: '#f6efe4', svg: [R, B, YE, GR, '#e98570', '#8a6fb8'].map((c, i) => at(K.balloon({ c }), 52 + i * 59, 150 + (i % 2) * 60, 1, { cls: 'bl' })).join(''),
        tap: s => seq(qa(s, '.bl'), 'bounce', 100, 900), sfx: 'sparkle', say: 'あか あお きいろ みどり' },
    ],
  });
}

// ===================== かず（太い線） =====================
{
  const NUM = ['いち', 'に', 'さん', 'よん', 'ご'];
  const digit = (d, c, x = 30, y = 122, size = 124) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" style="font-family:var(--font)" fill="${c}" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round" paint-order="stroke">${d}</text>`;
  const countPage = (n, bg, c, maker, s, rows) => {
    const pos = rows(n);
    const items = pos.map(([x, y], i) => [maker(i), NUM[i], x, y, s]);
    const o = oneByOne(items, '');
    o.svg = digit(n, c) + o.svg;
    o.say = k => { const i = (k - 1) % n; return NUM[i] + (i === n - 1 ? '！' : ''); };
    return Object.assign({ text: NUM[n - 1], bg }, o);
  };
  const line = n => Array.from({ length: n }, (_, i) => [n === 1 ? 226 : 76 + i * (248 / (n - 1)), 262 + (n > 3 ? (i % 2) * 56 - 28 : 0)]);
  EHON.add({
    id: 'kazu', shelf: 'manabu', sky: 'none', title: 'いち に さん', style: 'pop', color: 'var(--paint-blue)', bg: '#eef4f8', coverBg: '#cfe3f0',
    cover: `${digit(1, '#d9523f', 40, 190, 150)}${digit(2, '#f2c84a', 150, 224, 150)}${digit(3, '#5f9f5c', 262, 190, 150)}${at(K.chick({ shadow: false }), 200, 318, .8)}`,
    pages: [
      countPage(1, '#fbe4dc', '#d9523f', () => K.apple(), 1.7, line),
      countPage(2, '#fbf1cc', '#f2c84a', () => K.chick({ shadow: false }), 1.15, n => [[112, 268], [290, 268]]),
      countPage(3, '#dfe8f5', '#4f86c0', i => K.balloon({ c: ['#d9523f', '#4f86c0', '#5f9f5c'][i] }), 1, n => [[84, 226], [204, 246], [322, 226]]),
      countPage(4, '#d9eef0', '#4f9a98', () => K.fish({ c: '#e98570' }), .78, n => [[92, 216], [286, 216], [130, 320], [318, 320]]),
      countPage(5, '#2f3b6b', '#f2c84a', () => K.star({ r: 40 }), 1, n => [[196, 150], [300, 196], [92, 238], [196, 300], [308, 326]]),
      { text: 'いち に さん\nし ご', bg: '#eef4f8', svg: [K.apple(), K.chick({ shadow: false }), K.balloon({ c: '#4f86c0' }), K.fish({ c: '#e98570' }), K.star({ r: 40 })].map((sv, i) => at(sv, 50 + i * 75, 170 + (i % 2) * 110, .8, { cls: 'it' + i })).join(''),
        tap: s => [0, 1, 2, 3, 4].forEach(i => setTimeout(() => anim(q(s, '.it' + i), 'bounce', 900), i * 450)), sfx: 'chime', say: 'いち、に、さん、し、ご' },
    ].map((p, i) => (i === 4 ? Object.assign(p, { dark: true }) : p)),
  });
}

// ===================== かたち（線なし） =====================
{
  const face = (y = 0) => K.eyes(y - 6, 20, 'open', 7) + K.mouth(y + 12, 'smile', 12) + K.cheeks(y + 10, 36, 9);
  const shapes = {
    まる: c => `<circle class="o" r="72" fill="${c}"/>${face()}`,
    さんかく: c => `<path class="o" d="M0 -78 L82 62 H-82Z" fill="${c}" stroke="${c}" stroke-width="14" stroke-linejoin="round"/>${face(20)}`,
    しかく: c => `<rect class="o" x="-70" y="-70" width="140" height="140" rx="12" fill="${c}"/>${face()}`,
    ほし: c => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 44 : 86; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }).join(' ')}Z" fill="${c}" stroke="${c}" stroke-width="12" stroke-linejoin="round"/>${face(8)}`,
    ハート: c => `<g transform="scale(1.7)">${K.heart({ c })}</g>${face(-10)}`,
  };
  const shapePage = (name, bg, c, finds) => ({ text: name, bg,
    svg: `${at(shapes[name](c), 200, 132, 1.3, { cls: 'sh' })}${finds.map(([sv, , x, s], i) => at(sv, x, 322, s * 1.25, { cls: 'fd' + i, style: 'opacity:0' })).join('')}`,
    tap: (s, n) => { const k = (n - 1) % (finds.length + 1); if (k === 0) anim(q(s, '.sh'), 'bounce', 900); else { const f = q(s, '.fd' + (k - 1)); f.style.opacity = 1; anim(f, 'appear', 700); } },
    sfx: n => (n - 1) % (finds.length + 1) === 0 ? 'boing' : 'pop',
    say: n => { const k = (n - 1) % (finds.length + 1); return k === 0 ? name : finds[k - 1][1] + 'も ' + name; } });
  EHON.add({
    id: 'katachi', shelf: 'manabu', sky: 'none', title: 'まる さんかく しかく', style: 'pop', color: 'var(--paint-teal)', bg: '#f4efe6', coverBg: '#efe6d6',
    cover: `<circle cx="118" cy="136" r="78" fill="#e98570"/><path d="M284 62 L358 196 H210Z" fill="#f2c84a" stroke="#f2c84a" stroke-width="14" stroke-linejoin="round"/><rect x="132" y="224" width="136" height="136" rx="12" fill="#4f86c0"/>`,
    pages: [
      shapePage('まる', '#fbe4dc', '#e98570', [[K.ball({ c: '#4f86c0' }), 'ボール', 112, .8], [K.sun(), 'おひさま', 292, .68]]),
      shapePage('さんかく', '#fbf1cc', '#f2c84a', [[K.onigiri(), 'おにぎり', 112, .85], [`<path d="M-66 44 L0 -62 L66 44Z" fill="#7fae6a" stroke="#7fae6a" stroke-width="10" stroke-linejoin="round"/><path d="M-22 -26 L0 -62 L22 -26 L10 -34 L0 -22 L-10 -34Z" fill="#fffaf0"/>`, 'おやま', 292, 1]]),
      shapePage('しかく', '#dfe8f5', '#4f86c0', [[K.box({ c: '#d79c52' }), 'はこ', 112, .7], [K.door({ c: '#d9604c' }), 'ドア', 292, .42]]),
      shapePage('ほし', '#2f3b6b', '#f2c84a', [[K.star({ r: 30, c: '#fbf1cc' }), 'ちいさい ほし', 112, 1], [K.star({ r: 30, c: '#f6c3b6' }), 'ピンクの ほし', 292, 1]]),
      shapePage('ハート', '#fbe0e4', '#e06a7a', [[K.heart({ c: '#f2a0a8' }), 'ちいさい ハート', 112, .7], [K.heart({ c: '#e98570', face: true }), 'にこにこ ハート', 292, .7]]),
    ].map(p => (p.text === 'ほし' ? Object.assign(p, { dark: true }) : p)),
  });
}

// ===================== せいかつ（太い線） =====================
{
  const T = K.S, { piece, ell, rect } = T;
  const BLUE = '#6fa8dc', WHITE = '#fbf6ea', RED = '#d9412f', YEL = '#f2c53a', WOOD = '#d39a5c';
  const kid = (o, x = 150, y = Y(1.2, 346), s = 1.2) => at(T.person('baby', Object.assign({ c: BLUE }, o)), x, y, s, { cls: 'kd' });
  const fl = `${rect(-30, 322, 460, 130, '#e3c08a')}`;
  // まど：そらの色の四角に 十字のさん
  const win = (x, y, s, c = '#8fc7e8') => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-46, -52, 92, 104, c, { sharp: true })}${T.line('M-46 0 H46 M0 -52 V52', WHITE, 6)}</g>`;
  const sunFace = `${T.sun('#f2a23a')}${T.line('M-22 -6 q8 -9 16 0 M6 -6 q8 -9 16 0', T.SUMI, 5)}${T.line('M-12 14 q12 12 24 0', RED, 5)}`;
  const cup = c => `${piece([[-24, -26], [24, -26], [18, 28], [-18, 28]], c)}${T.line('M22 -12 q22 2 18 18 q-4 12 -20 10', c, 7)}`;
  const brush = `<g class="ch tb">${rect(-34, -4, 60, 8, RED, { rim: false })}${rect(-44, -12, 16, 12, WHITE, { rim: false })}</g>`;
  const shirt = `${piece([[-26, -34], [-12, -40], [0, -32], [12, -40], [26, -34], [56, -12], [44, 8], [28, 0], [28, 46], [-28, 46], [-28, 0], [-44, 8], [-56, -12]], BLUE)}${[[-12, -8], [12, 4], [-10, 24], [14, 30]].map(([x, y]) => ell(x, y, 4.5, 4.5, WHITE, { rim: false })).join('')}`;
  const dots = [[-16, 22], [16, 30], [-22, 54], [20, 62], [-10, 72]].map(([x, y]) => ell(x, y, 4.5, 4.5, WHITE, { rim: false })).join('');
  const bubbles = [[236, 150, 16], [282, 170, 11], [214, 196, 10], [262, 208, 18], [306, 216, 9], [244, 242, 12]].map(([x, y, r]) => `<g transform="translate(${x} ${y})"><g class="bub ch" style="opacity:0">${ell(0, 0, r, r, WHITE, { n: 9 })}</g></g>`).join('');
  const sink = `${rect(232, 264, 150, 70, '#8fc0b0')}${piece([[220, 240], [394, 240], [392, 262], [372, 272], [242, 272], [222, 262]], WHITE)}${T.line('M350 240 V208 C350 186 316 186 316 206', '#a9b6c6', 9)}${rect(358, 220, 18, 22, '#f1a39a')}`;
  const table = `${rect(-30, 300, 460, 150, WOOD)}${T.line('M-20 332 H420', '#b97f45', 4)}`;
  const bowl = `${piece([[-46, -14], [46, -14], [30, 26], [-30, 26]], RED)}${ell(0, -15, 44, 11, WHITE, { rim: false })}`;
  const spoon = `${ell(0, -22, 9, 13, '#d8d2c6', { n: 8 })}${rect(-3.5, -10, 7, 40, '#d8d2c6')}`;
  const tiles = `<g stroke="#bfe0ee" stroke-width="4">${[66, 132, 198, 264, 330].map(v => `<path d="M${v} -20 V420 M-20 ${v} H420"/>`).join('')}</g>`;
  const tubBack = ell(200, 262, 170, 26, '#a9dcf0', { n: 18 });
  const tubFront = `${piece([[30, 262], [120, 284], [200, 288], [280, 284], [370, 262], [370, 334], [350, 374], [310, 388], [90, 388], [50, 374], [30, 334]], WHITE)}${[[70, 262, 16], [100, 272, 12], [130, 264, 9], [292, 274, 13], [58, 280, 9]].map(([x, y, r]) => ell(x, y, r, r, WHITE, { n: 9 })).join('')}`;
  const duck = `${ell(0, 8, 30, 22, YEL)}${ell(16, -18, 17, 16, YEL)}${piece([[30, -20], [46, -14], [30, -8]], '#ee8a3e')}${T.dot(19, -22, 3)}`;
  const hat = `${piece([[-44, -64], [-36, -88], [0, -98], [36, -88], [44, -64]], YEL)}${rect(-58, -68, 116, 9, YEL)}${rect(-42, -74, 84, 6, RED, { rim: false })}`;
  const farHouse = `${rect(-30, -4, 60, 44, WHITE)}${piece([[-42, 0], [0, -38], [42, 0]], RED)}${rect(-7, 14, 15, 26, '#9a6b48', { rim: false })}`;
  EHON.add({
    id: 'seikatsu', shelf: 'manabu', sky: 'room', title: 'できるかな？ いちにち', style: 'thick', color: 'var(--paint-green)', bg: '#fbf8f0', coverBg: '#f7f1e3',
    cover: `${fl}${win(280, 150, 1.3)}${at(sunFace, 280, 150, .42)}${kid({ arms: 'up', mouth: 'open' }, 124, Y(1.15, 346), 1.15)}`,
    pages: [
      { text: 'あさだよ\nおはよう', svg: `${fl}${win(280, 150, 1.45)}${at(sunFace, 280, 150, .5, { cls: 'sn' })}${kid({ arms: 'up', mouth: 'open', look: 1 }, 112)}`,
        tap: s => { anim(q(s, '.kd'), 'jump', 700); anim(q(s, '.sn'), 'spin'); }, sfx: 'chime', say: 'おはよう！' },
      { text: 'はみがき\nしゃかしゃか', svg: `${fl}${rect(250, 268, 120, 14, WOOD)}${T.line('M266 286 V322 M354 286 V322', '#b97f45', 9)}${at(cup(YEL), 306, 244, .8)}${kid({ arms: ['down', 'wave'], mouth: 'open' })}<g transform="translate(206 198) rotate(-20)">${brush}</g>`,
        tap: s => anim(q(s, '.tb'), 'shake', 500), sfx: 'brush', say: 'しゃかしゃか' },
      { text: 'おきがえ\nできた', svg: `${fl}<g transform="translate(318 318) rotate(-14) scale(.9)">${shirt}</g>${at(T.person('baby', { c: '#e0655a', arms: 'up', eyes: 'happy', mouth: 'open', extra: dots }), 170, Y(1.2, 346), 1.2, { cls: 'kd' })}`,
        tap: s => anim(q(s, '.kd'), 'spin', 1000), sfx: 'sparkle', say: 'できたね' },
      { text: 'いただきます', svg: `${kid({ arms: 'clap', eyes: 'happy' }, 132, 258)}${table}${at(ell(0, 0, 84, 16, WHITE, { n: 14 }), 286, 332, 1)}${at(bowl, 286, 296, 1)}<g transform="translate(378 322) rotate(24)">${spoon}</g>${at(cup(BLUE), 56, 318, .62)}`,
        tap: s => anim(q(s, '.kd'), 'clapping', 1300), sfx: 'pop', say: 'いただきます' },
      { text: 'てを あらおう\nあわあわ', svg: `${fl}${sink}${kid({ arms: 'fwd', look: 1 }, 122)}${bubbles}`,
        tap: s => { qa(s, '.bub').forEach((b, i) => setTimeout(() => { b.style.opacity = 1; anim(b, 'appear', 700); }, i * 80)); anim(q(s, '.kd'), 'squish', 500); }, sfx: 'swish', say: 'あわあわ' },
      { text: 'おさんぽ\nいってきます', svg: `${K.ground('#a9cf7a', 322)}${at(farHouse, 320, 268, 1)}${kid({ arms: ['down', 'wave'], mouth: 'open', feet: RED, extra: '', look: 1 }, 150)}${at(hat, 150, Y(1.2, 346) + 2, 1.2)}`,
        tap: s => anim(q(s, '.kd'), 'waving', 1600), sfx: 'chime', say: 'いってきます！' },
      { text: 'おふろ\nぽかぽか', svg: `${tiles}${tubBack}${kid({ arms: 'up', eyes: 'happy', mouth: 'open', c: T.SKIN }, 180, 232, 1.15)}${at(duck, 306, 250, .9, { cls: 'dk' })}${tubFront}`,
        tap: s => { anim(q(s, '.kd'), 'bounce', 900); anim(q(s, '.dk'), 'wiggle', 800); }, sfx: 'swish', say: 'ぽかぽか' },
      { text: 'おやすみなさい', dark: true, svg: `<rect x="-20" y="318" width="440" height="120" fill="#565a8a"/>${win(300, 124, 1, '#27305c')}${at(T.moon(), 300, 124, .32)}${at(T.star(11, '#f3e3a0', { rim: false }), 90, 90, 1, { cls: 'twinkle' })}${at(T.star(8, '#f3e3a0', { rim: false }), 150, 140, 1, { cls: 'twinkle', style: 'animation-delay:.5s' })}<g transform="translate(200 300) scale(1.3)"><g class="kd">${T.futon({ c: BLUE })}</g></g>${K.zzz(120, 228, '#f3ead0')}`,
        tap: s => anim(q(s, '.kd .sl') || q(s, '.kd'), 'nod', 900), sfx: 'sparkle', say: 'おやすみなさい' },
    ],
  });
}

// ===================== おおきい ちいさい =====================
{
  const gr = K.ground('#a9cc94', 326);
  const pair = (text, bg, big, small, bx, by, bs, sx, sy, ss) => ({ text, bg,
    svg: `${gr}${at(big, bx, by, bs, { cls: 'bg1' })}${at(small, sx, sy, ss, { cls: 'sm1' })}`,
    tap: (s, n) => anim(q(s, n % 2 ? '.bg1' : '.sm1'), n % 2 ? 'squish' : 'jump', 700),
    sfx: n => n % 2 ? 'boing' : 'pop', say: n => n % 2 ? 'おおきい' : 'ちいさい' });
  const back = `${K.clouds(2, 6)}`;
  const sh = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${(rx * .13).toFixed(1)}" fill="rgba(60,40,20,.13)"/>`;
  EHON.add({
    id: 'ookii', shelf: 'manabu', sky: 'day', title: 'おおきい ちいさい', style: 'thin', paper: 'cloth', color: 'var(--paint-orange)', bg: '#f1e6d4', coverBg: '#e9dcc4',
    cover: `${back}${gr}${at(K.S.animal('elephant', { arms: 'up', look: 1 }), 150, Y(1.3, 344), 1.3)}${at(K.S.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 332, Y(.42, 344), .42)}`,
    pages: K.backdrop([
      pair('ぞうさん おおきい\nねずみさん ちいさい', '#e6ecf2', K.S.animal('elephant', { look: 1 }), K.S.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 150, Y(1.35, 346), 1.35, 334, Y(.4, 346), .4),
      pair('おおきい りんご\nちいさい りんご', '#f6e2da', `<g transform="translate(0 52)">${sh(50)}</g>${K.apple()}`, `<g transform="translate(0 52)">${sh(50)}</g>${K.apple()}`, 150, 236, 2, 328, 312, .62),
      pair('おおきい くつ\nちいさい くつ', '#efe6f2', `<g transform="translate(2 30)">${sh(60)}</g>${K.shoe({ c: '#5f86b0' })}`, `<g transform="translate(2 30)">${sh(60)}</g>${K.shoe({ c: '#e98570' })}`, 156, 290, 1.75, 334, 328, .62),
      pair('おおきい ふうせん\nちいさい ふうせん', '#e6f2ee', K.balloon({ c: '#d9523f' }), K.balloon({ c: '#f2c84a' }), 150, 124, 1.85, 322, 210, .8),
      pair('おおきい くまさん\nちいさい くまさん', '#f2eadc', K.S.animal('bear', { arms: ['down', 'out'], look: 1, eyes: 'happy' }), K.S.animal('bear', { arms: 'up', c: '#c9966a', look: -1, mouth: 'open' }), 140, Y(1.3, 346), 1.3, 312, Y(.62, 346), .62),
      { text: 'おおきく なあれ', bg: '#f6ead2', svg: `${gr}${at(K.sun(), 326, 76, .62)}<g class="grow-wrap" style="transform-origin:200px 344px;transition:transform .4s">${at(K.S.person('baby', { arms: 'up', c: '#f2c230', mouth: 'open' }), 200, Y(.72, 344), .72, { cls: 'bb' })}</g>`,
        tap: (s, n) => { const k = (n - 1) % 5; q(s, '.grow-wrap').style.transform = `scale(${1 + k * .2})`; anim(q(s, '.bb'), 'squish', 500); },
        sfx: n => (n - 1) % 5 === 4 ? 'fanfare' : 'boing', say: n => (n - 1) % 5 === 4 ? 'おおきく なったね！' : 'おおきく なあれ' },
    ], back),
  });
}
})();
