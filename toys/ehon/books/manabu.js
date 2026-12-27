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
    id: 'iro', shelf: 'manabu', sky: 'none', title: 'いろ いろ', style: 'flat', color: 'var(--paint-red)', bg: '#f6efe4', coverBg: '#f3ead8',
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
    id: 'kazu', shelf: 'manabu', sky: 'none', title: 'いち に さん', style: 'bold', color: 'var(--paint-blue)', bg: '#eef4f8', coverBg: '#cfe3f0',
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
    id: 'katachi', shelf: 'manabu', sky: 'none', title: 'まる さんかく しかく', style: 'flat', color: 'var(--paint-teal)', bg: '#f4efe6', coverBg: '#efe6d6',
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

// ===================== せいかつ =====================
{
  const BLUE = '#8fbfe0';
  const kid = (o, x = 150, y = Y(1.2, 346), s = 1.2) => at(K.person('baby', Object.assign({ c: BLUE }, o)), x, y, s, { cls: 'kd' });
  const fl = K.floor('#dcc6a2', 322);
  const win = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})">${K.windowFrame(Object.assign({ curtain: '#f2cf63' }, o))}</g>`;
  const pic = (x, y) => `<g transform="translate(${x} ${y})">${K.picture()}</g>`;
  const bubbles = [[236, 150, 16], [282, 170, 11], [214, 196, 10], [262, 208, 18], [306, 216, 9], [244, 242, 12]].map(([x, y, r]) => `<g transform="translate(${x} ${y})"><g class="bub ch" style="opacity:0"><circle r="${r}" fill="#fffaf0" stroke="#8fbfe0" stroke-width="3"/><path d="M${-r * .5} ${-r * .2} q${r * .1} ${-r * .4} ${r * .5} ${-r * .5}" stroke="#bfe0ec" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>`).join('');
  const sink = `<rect class="o" x="232" y="262" width="150" height="62" rx="4" fill="#9cc4b8"/><path d="M307 262 V324" stroke="#7fae9f" stroke-width="3"/><circle cx="294" cy="292" r="4" fill="#fffaf0"/><circle cx="320" cy="292" r="4" fill="#fffaf0"/><path class="o" d="M222 240 H392 V252 C392 266 380 270 368 270 H246 C234 270 222 266 222 252Z" fill="#fffaf0"/>${K.tube('M350 240 V208 C350 186 316 186 316 206', '#a9b6c6', 9)}<rect class="o" x="358" y="218" width="18" height="24" rx="5" fill="#f3aca3"/>`;
  const table = `<rect x="-20" y="300" width="440" height="120" fill="#c99a6a"/><path d="M-20 300 H420" stroke="#a9774f" stroke-width="6"/><path d="M-20 322 H420 M-20 372 H420" stroke="#b98a5c" stroke-width="3"/>`;
  const spoon = `<ellipse class="o" cx="0" cy="-22" rx="9" ry="13" fill="#d8d2c6"/><rect class="o" x="-3" y="-10" width="6" height="40" rx="3" fill="#d8d2c6"/>`;
  const tiles = `<g stroke="#cfe6ee" stroke-width="4">${[66, 132, 198, 264, 330].map(v => `<path d="M${v} -20 V420 M-20 ${v} H420"/>`).join('')}</g>`;
  const tubBack = `<ellipse class="o" cx="200" cy="262" rx="170" ry="26" fill="#bfe3f2"/>`;
  const tubFront = `<path class="o" d="M30 262 C30 292 370 292 370 262 V330 C370 372 340 386 310 386 H90 C60 386 30 372 30 330Z" fill="#fffaf0"/><path d="M52 300 C120 318 280 318 348 300" stroke="#e9e2d2" stroke-width="5" fill="none"/>${[[70, 262, 16], [100, 272, 12], [130, 264, 9], [292, 274, 13], [58, 280, 9]].map(([x, y, r]) => `<circle class="o" cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`).join('')}`;
  const hat = `<path class="o" d="M-44 -66 C-44 -100 44 -100 44 -66Z" fill="#f2cf63"/><path class="o" d="M-56 -66 H56 C56 -58 -56 -58 -56 -66Z" fill="#f2cf63"/><path d="M-43 -70 H43" stroke="#d9604c" stroke-width="6"/>`;
  const nightRoom = `<rect x="-20" y="-20" width="440" height="440" fill="#3f4a80"/><rect x="-20" y="318" width="440" height="110" fill="#565a8a"/><path d="M-20 318 H420" stroke="#33416b" stroke-width="5"/>`;
  const brush = at(K.toothbrush({ c: '#e98570' }), 24, -24, .46, { cls: 'tb', flip: true });
  EHON.add({
    id: 'seikatsu', shelf: 'manabu', sky: 'room', title: 'できるかな？ いちにち', style: 'soft', paper: 'paper', color: 'var(--paint-green)', bg: '#fbf8f0', coverBg: '#f7f1e3',
    cover: `${fl}${win(268, 132, 1.3)}${at(K.sun({ face: true }), 229, 100, .33)}${kid({ arms: 'up', mouth: 'open' }, 124, Y(1.15, 346), 1.15)}`,
    pages: [
      { text: 'あさだよ\nおはよう', bg: '#fdf3dc', svg: `${fl}${win(264, 136, 1.45)}${at(K.sun({ face: true }), 220, 100, .36, { cls: 'sn' })}${kid({ arms: 'up', mouth: 'open', look: 1 }, 112)}`,
        tap: s => { anim(q(s, '.kd'), 'jump', 700); anim(q(s, '.sn'), 'spin'); }, sfx: 'chime', say: 'おはよう！' },
      { text: 'はみがき\nしゃかしゃか', bg: '#e8f3f6', svg: `${fl}${pic(70, 84)}${win(300, 110, .85, { curtain: '#9cc4b8' })}<rect class="o" x="250" y="268" width="120" height="14" rx="5" fill="#b98a5c"/><path d="M266 282 V322 M354 282 V322" stroke="#a9774f" stroke-width="9" stroke-linecap="round"/>${at(K.cup({ c: '#f2cf63' }), 306, 242, .5)}${kid({ arms: ['down', 'wave'], mouth: 'open', extra: brush })}`,
        tap: s => anim(q(s, '.tb'), 'shake', 500), sfx: 'brush', say: 'しゃかしゃか' },
      { text: 'おきがえ\nできた', bg: '#f6ecf2', svg: `${fl}${pic(70, 84)}${win(300, 110, .85, { curtain: '#e9a99a' })}<g transform="translate(318 330) rotate(-14) scale(.6)">${K.shirt({ c: BLUE, dot: true })}</g>${at(K.person('baby', { c: '#e98570', arms: 'up', eyes: 'happy', mouth: 'open', extra: '<g fill="#fffaf0" opacity=".9"><circle cx="-16" cy="22" r="4.5"/><circle cx="16" cy="30" r="4.5"/><circle cx="-22" cy="54" r="4.5"/><circle cx="20" cy="62" r="4.5"/><circle cx="-12" cy="74" r="4.5"/></g>' }), 170, Y(1.2, 346), 1.2, { cls: 'kd' })}`,
        tap: s => anim(q(s, '.kd'), 'spin', 1000), sfx: 'sparkle', say: 'できたね' },
      { text: 'いただきます', bg: '#fbf1dc', svg: `${pic(64, 76)}${win(306, 104, .85, { curtain: '#f2cf63' })}${kid({ arms: 'clap', eyes: 'happy', shadow: false }, 132, 258)}${table}<g transform="translate(286 330)">${K.plate({ rx: 84, ry: 16 })}</g>${at(K.bowl({ c: '#c9584a' }), 286, 290, .85)}<g transform="translate(378 322) rotate(24)">${spoon}</g>${at(K.cup({ c: '#8fbfe0' }), 56, 318, .42)}`,
        tap: s => anim(q(s, '.kd'), 'clapping', 1300), sfx: 'pop', say: 'いただきます' },
      { text: 'てを あらおう\nあわあわ', bg: '#e8f0f8', svg: `${fl}${pic(70, 84)}${sink}${kid({ arms: ['pull', 'out'], look: 1 }, 122)}${bubbles}`,
        tap: s => { qa(s, '.bub').forEach((b, i) => setTimeout(() => { b.style.opacity = 1; anim(b, 'appear', 700); }, i * 80)); anim(q(s, '.kd'), 'squish', 500); }, sfx: 'swish', say: 'あわあわ' },
      { text: 'おさんぽ\nいってきます', bg: '#eef4e4', sky: 'day', svg: `${K.clouds(2, 2)}${K.ground('#bfdaa6', 322)}${K.farHouse(322, 300, .8)}${kid({ arms: ['down', 'wave'], mouth: 'open', shoes: '#d9604c', extra: hat, look: 1 }, 150)}`,
        tap: s => anim(q(s, '.kd'), 'waving', 1600), sfx: 'chime', say: 'いってきます！' },
      { text: 'おふろ\nぽかぽか', bg: '#f3e8f0', sky: '#e6f3f7', svg: `${tiles}${tubBack}${kid({ arms: 'up', eyes: 'happy', mouth: 'open', shadow: false, c: '#f7d7ba' }, 180, 232, 1.15)}${at(K.chick({ c: '#f2c84a', shadow: false }), 306, 236, .5, { cls: 'dk' })}${tubFront}`,
        tap: s => { anim(q(s, '.kd'), 'bounce', 900); anim(q(s, '.dk'), 'wiggle', 800); }, sfx: 'swish', say: 'ぽかぽか' },
      { text: 'おやすみなさい', bg: '#3a3d63', dark: true, svg: `${nightRoom}${win(292, 116, 1, { night: true, curtain: '#8f86c0' })}${at(K.star({ r: 11, c: '#f3e3a0' }), 90, 90, 1, { cls: 'twinkle' })}${at(K.star({ r: 8, c: '#f3e3a0' }), 150, 140, 1, { cls: 'twinkle', style: 'animation-delay:.5s' })}${at(K.rug({ c: '#7f86b8', rx: 150 }), 200, 372, 1)}<g transform="translate(200 282) scale(1.4)">${K.inBed(K.person('baby', { eyes: 'closed', arms: 'none', mouth: 'none', c: BLUE, shadow: false }), { c: '#f2c8a8', dot: true, cls: 'kd' })}</g>${K.zzz(150, 216, '#f3ead0')}`,
        tap: s => anim(q(s, '.kd'), 'nod', 900), sfx: 'sparkle', say: 'おやすみなさい' },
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
    id: 'ookii', shelf: 'manabu', sky: 'day', title: 'おおきい ちいさい', style: 'soft', paper: 'cloth', color: 'var(--paint-orange)', bg: '#f1e6d4', coverBg: '#e9dcc4',
    cover: `${back}${gr}${at(K.animal('elephant', { arms: 'up', look: 1 }), 150, Y(1.3, 344), 1.3)}${at(K.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 332, Y(.42, 344), .42)}`,
    pages: K.backdrop([
      pair('ぞうさん おおきい\nねずみさん ちいさい', '#e6ecf2', K.animal('elephant', { look: 1 }), K.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 150, Y(1.35, 346), 1.35, 334, Y(.4, 346), .4),
      pair('おおきい りんご\nちいさい りんご', '#f6e2da', `<g transform="translate(0 52)">${sh(50)}</g>${K.apple()}`, `<g transform="translate(0 52)">${sh(50)}</g>${K.apple()}`, 150, 236, 2, 328, 312, .62),
      pair('おおきい くつ\nちいさい くつ', '#efe6f2', `<g transform="translate(2 30)">${sh(60)}</g>${K.shoe({ c: '#5f86b0' })}`, `<g transform="translate(2 30)">${sh(60)}</g>${K.shoe({ c: '#e98570' })}`, 156, 290, 1.75, 334, 328, .62),
      pair('おおきい ふうせん\nちいさい ふうせん', '#e6f2ee', K.balloon({ c: '#d9523f' }), K.balloon({ c: '#f2c84a' }), 150, 124, 1.85, 322, 210, .8),
      pair('おおきい くまさん\nちいさい くまさん', '#f2eadc', K.animal('bear', { arms: ['down', 'out'], look: 1, eyes: 'happy' }), K.animal('bear', { arms: 'up', c: '#c9966a', look: -1, mouth: 'open' }), 140, Y(1.3, 346), 1.3, 312, Y(.62, 346), .62),
      { text: 'おおきく なあれ', bg: '#f6ead2', svg: `${gr}${at(K.sun(), 326, 76, .62)}<g class="grow-wrap" style="transform-origin:200px 344px;transition:transform .4s">${at(K.person('baby', { arms: 'up', c: '#f2c230', mouth: 'open' }), 200, Y(.72, 344), .72, { cls: 'bb' })}</g>`,
        tap: (s, n) => { const k = (n - 1) % 5; q(s, '.grow-wrap').style.transform = `scale(${1 + k * .2})`; anim(q(s, '.bb'), 'squish', 500); },
        sfx: n => (n - 1) % 5 === 4 ? 'fanfare' : 'boing', say: n => (n - 1) % 5 === 4 ? 'おおきく なったね！' : 'おおきく なあれ' },
    ], back),
  });
}
})();
