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

// ===================== いろ（かたち風） =====================
{
  const deco = (c1, c2) => `<circle cx="330" cy="70" r="90" fill="${c1}"/><path d="M-20 420 L100 230 L220 420Z" fill="${c2}"/>`;
  const colorPage = (text, bg, c1, c2, items, last) => Object.assign({ text, bg }, (() => { const o = oneByOne(items, last); o.svg = deco(c1, c2) + o.svg; return o; })());
  const R = '#d9503f', B = '#3f78c4', YE = '#f0c63a', GR = '#5aa05a';
  const back = '';
  EHON.add({
    id: 'iro', shelf: 'manabu', sky: 'none', title: 'いろ いろ', style: 'geo', color: 'var(--paint-red)', bg: '#f6efe4', coverBg: '#f3ead8',
    cover: `<circle cx="140" cy="150" r="90" fill="${R}"/><circle cx="260" cy="150" r="90" fill="${B}" opacity=".9"/><circle cx="140" cy="270" r="90" fill="${YE}" opacity=".9"/><circle cx="260" cy="270" r="90" fill="${GR}" opacity=".9"/>`,
    pages: K.backdrop([
      colorPage('あか', '#fbe4dc', '#f6c3b6', '#f2b2a4', [[K.apple({ c: R }), 'りんご', 110, 170, 1], [K.strawberry({ c: R }), 'いちご', 290, 170, 1], [K.car({ c: R }), 'くるま', 200, 310, .9]], 'あか いっぱい'),
      colorPage('あお', '#dfe8f5', '#bcd0ec', '#aac3e6', [[K.fish({ c: B }), 'さかな', 110, 160, 1], [K.balloon({ c: B }), 'ふうせん', 290, 140, .9], [K.cup({ c: B }), 'コップ', 200, 300, .9]], 'あお いっぱい'),
      colorPage('きいろ', '#fbf1cc', '#f6e3a0', '#f3da8a', [[K.banana({ c: YE }), 'バナナ', 110, 170, 1], [K.chick({ c: YE }), 'ひよこ', 290, 170, .9], [K.star({ r: 50, c: YE }), 'おほしさま', 200, 310, 1]], 'きいろ いっぱい'),
      colorPage('みどり', '#e3f0dc', '#c4e0b8', '#b4d6a6', [[K.frog({ c: GR }), 'かえる', 110, 170, .9], [K.tree({ c: GR }), 'き', 290, 170, .9], [K.apple({ c: GR }), 'りんご', 200, 310, .9]], 'みどり いっぱい'),
      { text: 'いろいろ\nいっぱい', bg: '#f6efe4', svg: [R, B, YE, GR, '#e0846f', '#8a6fb8'].map((c, i) => at(K.balloon({ c }), 60 + i * 56, 170 + (i % 2) * 50, .8, { cls: 'bl' })).join(''),
        tap: s => seq(qa(s, '.bl'), 'bounce', 100, 900), sfx: 'sparkle', say: 'あか あお きいろ みどり' },
    ], back),
  });
}

// ===================== かず（くっきり） =====================
{
  const NUM = ['いち', 'に', 'さん', 'よん', 'ご'];
  const digit = (d, c) => `<text x="40" y="100" font-size="96" font-weight="900" font-family="sans-serif" fill="${c}" stroke="var(--ink)" stroke-width="5" paint-order="stroke">${d}</text>`;
  const countPage = (n, bg, c, maker, s, rows) => {
    const pos = rows(n);
    const items = pos.map(([x, y], i) => [maker(i), NUM[i], x, y, s]);
    const o = oneByOne(items, '');
    o.svg = digit(n, c) + o.svg;
    o.say = k => { const i = (k - 1) % n; return NUM[i] + (i === n - 1 ? '！' : ''); };
    return Object.assign({ text: NUM[n - 1], bg }, o);
  };
  const line = n => Array.from({ length: n }, (_, i) => [n === 1 ? 220 : 90 + i * (240 / (n - 1)), 250 + (n > 3 ? (i % 2) * 40 - 20 : 0)]);
  const back = '';
  EHON.add({
    id: 'kazu', shelf: 'manabu', sky: 'none', title: 'いち に さん', style: 'bold', color: 'var(--paint-blue)', bg: '#eef4f8', coverBg: '#cfe3f0',
    cover: `${digit(1, '#d9503f').replace('x="40"', 'x="50"').replace('y="100"', 'y="200"')}${digit(2, '#f0c63a').replace('x="40"', 'x="160"').replace('y="100"', 'y="230"')}${digit(3, '#5aa05a').replace('x="40"', 'x="270"').replace('y="100"', 'y="200"')}${at(K.chick(), 200, 320, .6)}`,
    pages: K.backdrop([
      countPage(1, '#fbe4dc', '#d9503f', () => K.apple(), 1.3, line),
      countPage(2, '#fbf1cc', '#f0c63a', () => K.chick(), .9, line),
      countPage(3, '#dfe8f5', '#3f78c4', i => K.balloon({ c: ['#d9503f', '#3f78c4', '#5aa05a'][i] }), .8, line),
      countPage(4, '#d9eef0', '#4aa0a0', () => K.fish({ c: '#e0846f' }), .7, line),
      countPage(5, '#2f3b6b', '#f0c63a', () => K.star({ r: 34, face: true }), 1, line),
      { text: 'いち に さん\nし ご', bg: '#eef4f8', svg: [K.apple(), K.chick(), K.balloon({ c: '#3f78c4' }), K.fish({ c: '#e0846f' }), K.star({ r: 34 })].map((sv, i) => at(sv, 50 + i * 75, 220 + (i % 2) * 50, .55, { cls: 'it' + i })).join(''),
        tap: s => [0, 1, 2, 3, 4].forEach(i => setTimeout(() => anim(q(s, '.it' + i), 'bounce', 900), i * 450)), sfx: 'chime', say: 'いち、に、さん、し、ご' },
    ], back).map((p, i) => (i === 4 ? Object.assign(p, { dark: true }) : p)),
  });
}

// ===================== かたち（かたち風） =====================
{
  const face = (y = 0) => K.eyes(y - 6, 18, 'open', 7) + K.mouth(y + 14, 'smile', 12) + K.cheeks(y + 10, 34, 9);
  const shapes = {
    まる: c => `<circle class="o" r="70" fill="${c}"/>${face()}`,
    さんかく: c => `<path class="o" d="M0 -80 L80 60 H-80Z" fill="${c}" stroke-linejoin="round"/>${face(16)}`,
    しかく: c => `<rect class="o" x="-70" y="-70" width="140" height="140" rx="10" fill="${c}"/>${face()}`,
    ほし: c => `${K.star({ r: 85, c })}${face(6).replace(/r="9"/g, 'r="7"')}`,
    ハート: c => `${K.heart({ c }).replace('<path', '<path transform="scale(1.6)"')}${face(-6)}`,
  };
  const shapePage = (name, bg, c, finds) => ({ text: name, bg,
    svg: `${at(shapes[name](c), 200, 150, 1.35, { cls: 'sh' })}${finds.map(([sv, , x, s], i) => at(sv, x, 320, s, { cls: 'fd' + i, style: 'opacity:0' })).join('')}`,
    tap: (s, n) => { const k = (n - 1) % (finds.length + 1); if (k === 0) anim(q(s, '.sh'), 'bounce', 900); else { const f = q(s, '.fd' + (k - 1)); f.style.opacity = 1; anim(f, 'appear', 700); } },
    sfx: n => (n - 1) % (finds.length + 1) === 0 ? 'boing' : 'pop',
    say: n => { const k = (n - 1) % (finds.length + 1); return k === 0 ? name : finds[k - 1][1] + 'も ' + name; } });
  const back = '';
  EHON.add({
    id: 'katachi', shelf: 'manabu', sky: 'none', title: 'まる さんかく しかく', style: 'geo', color: 'var(--paint-teal)', bg: '#f4efe6', coverBg: '#efe6d6',
    cover: `<circle cx="120" cy="140" r="70" fill="#e0846f"/><path d="M280 60 L350 190 H210Z" fill="#f0c63a"/><rect x="140" y="220" width="130" height="130" rx="10" fill="#3f78c4"/>`,
    pages: K.backdrop([
      shapePage('まる', '#fbe4dc', '#e0846f', [[K.ball({ c: '#3f78c4' }), 'ボール', 110, .7], [K.sun({ face: false }), 'おひさま', 290, .65]]),
      shapePage('さんかく', '#fbf1cc', '#f0c63a', [[K.onigiri(), 'おにぎり', 110, .7], [`<path d="M-60 40 L0 -60 L60 40Z" fill="#8fb27e"/>`, 'おやま', 290, 1]]),
      shapePage('しかく', '#dfe8f5', '#3f78c4', [[K.box({ c: '#d9a35a' }), 'はこ', 110, .6], [K.door({ c: '#c0503c' }), 'ドア', 290, .45]]),
      shapePage('ほし', '#2f3b6b', '#f0c63a', [[K.star({ r: 26, c: '#fbf1cc' }), 'ちいさい ほし', 110, 1], [K.star({ r: 26, c: '#f6c3b6' }), 'ピンクの ほし', 290, 1]]),
      shapePage('ハート', '#fbe0e4', '#e06a7a', [[K.heart({ c: '#f2a0a8' }), 'ちいさい ハート', 110, .6], [K.heart({ c: '#e0846f', face: true }), 'にこにこ ハート', 290, .6]]),
    ], back).map(p => (p.text === 'ほし' ? Object.assign(p, { dark: true }) : p)),
  });
}

// ===================== せいかつ（ペン） =====================
{
  const kid = (o, x = 160, y = Y(1, 330), s = 1) => at(K.person('baby', Object.assign({ c: '#9cc4e4' }, o)), x, y, s, { cls: 'kd' });
  const fl = K.floor('#dcc6a2', 330);
  const bubbles = Array.from({ length: 6 }, (_, i) => `<g transform="translate(${230 + (i % 3) * 40} ${150 + Math.floor(i / 3) * 40})"><g class="bub ch" style="opacity:0"><circle r="${12 + (i % 2) * 6}" fill="#fff" stroke="#9cc4e4" stroke-width="3"/></g></g>`).join('');
  const back = p => p.dark ? '' : p.svg.includes('class="rays"') ? `<g transform="translate(70 110)">${K.picture()}</g>` : p.svg.includes('a9cc94') || p.text.includes('おさんぽ') ? `${K.clouds(2, 2)}${K.farTrees(330, '#cfe0b8', 5, 3)}${K.farHouse(330, 300, .5)}` : `<g transform="translate(300 120) scale(.8)">${K.windowFrame({ curtain: '#c9d8a8' })}</g><g transform="translate(70 110)">${K.picture()}</g>`;
  EHON.add({
    id: 'seikatsu', shelf: 'manabu', sky: 'room', title: 'できるかな？ いちにち', style: 'pen', paper: 'paper', color: 'var(--paint-green)', bg: '#fbf8f0', coverBg: '#f7f1e3',
    cover: `${fl}${at(K.sun(), 320, 80, .6)}${kid({ arms: 'up' }, 170, Y(.9, 330), .9)}${at(K.toothbrush(), 300, 250, .6)}`,
    pages: K.backdrop([
      { text: 'あさだよ\nおはよう', bg: '#fdf3dc', svg: `${fl}${at(K.sun(), 320, 90, .8, { cls: 'sn' })}${kid({ arms: 'up', mouth: 'open' })}`,
        tap: s => { anim(q(s, '.kd'), 'jump', 700); anim(q(s, '.sn'), 'spin'); }, sfx: 'chime', say: 'おはよう！' },
      { text: 'はみがき\nしゃかしゃか', bg: '#e8f3f6', svg: `${fl}${kid({ arms: ['down', 'clap'], mouth: 'open' })}${at(K.toothbrush({ c: '#e0846f' }), 215, 226, .5, { cls: 'tb' })}`,
        tap: s => anim(q(s, '.tb'), 'shake', 500), sfx: 'brush', say: 'しゃかしゃか' },
      { text: 'おきがえ\nできた', bg: '#f6ecf2', svg: `${fl}${at(K.person('baby', { c: '#e0846f', arms: 'up', extra: '<g fill="#fbf8f0" opacity=".8"><circle cx="-12" cy="30" r="5"/><circle cx="14" cy="50" r="5"/><circle cx="-6" cy="66" r="5"/></g>' }), 200, Y(1, 330), 1, { cls: 'kd' })}`,
        tap: s => anim(q(s, '.kd'), 'spin', 1000), sfx: 'sparkle', say: 'できたね' },
      { text: 'いただきます', bg: '#fbf1dc', svg: `<rect x="-20" y="300" width="440" height="120" fill="#d9b88a"/>${kid({ arms: 'clap', eyes: 'happy' }, 140, Y(.9, 320), .9)}${at(K.bowl({ c: '#c95a4a' }), 290, 290, .9)}`,
        tap: s => anim(q(s, '.kd'), 'clapping', 1300), sfx: 'pop', say: 'いただきます' },
      { text: 'てを あらおう\nあわあわ', bg: '#e8f0f8', svg: `${fl}${bubbles}${kid({ arms: 'clap' }, 140)}`,
        tap: s => { qa(s, '.bub').forEach((b, i) => setTimeout(() => { b.style.opacity = 1; anim(b, 'appear', 700); }, i * 80)); anim(q(s, '.kd'), 'squish', 500); }, sfx: 'swish', say: 'あわあわ' },
      { text: 'おさんぽ\nいってきます', bg: '#eef4e4', svg: `${K.ground('#cfe0b8', 330)}${kid({ arms: ['down', 'wave'] })}${at(K.shoe(), 300, 310, .5)}`,
        tap: s => anim(q(s, '.kd'), 'waving', 1600), sfx: 'chime', say: 'いってきます！' },
      { text: 'おふろ\nぽかぽか', bg: '#f3e8f0', svg: `<g transform="translate(200 300)"><path class="o" d="M-130 -40 H130 V20 Q130 70 80 70 H-80 Q-130 70 -130 20Z" fill="#f2f6fa"/></g>${kid({ arms: 'up', eyes: 'happy' }, 200, 230, .8)}<path d="M-20 0" /><g transform="translate(200 262)"><path d="M-130 0 H130 V8 Q130 58 80 58 H-80 Q-130 58 -130 8Z" fill="#9cc4e4" opacity=".85"/></g>${at(K.chick({ c: '#f0c63a' }), 300, 250, .35, { cls: 'dk' })}`,
        tap: s => { anim(q(s, '.kd'), 'bounce', 900); anim(q(s, '.dk'), 'wiggle', 800); }, sfx: 'swish', say: 'ぽかぽか' },
      { text: 'おやすみなさい', bg: '#3a3d63', dark: true, svg: `${at(K.moon(), 320, 80, .6)}${kid({ eyes: 'closed', arms: 'none', mouth: 'none' }, 200, 230, .65)}${at(K.bed(), 200, 280, 1.2)}${at(K.blanket({ c: '#f2c8a8', dot: true }), 200, 268, 1.2)}${K.zzz(250, 180, '#f3ead0')}`,
        tap: s => anim(q(s, '.kd'), 'nod', 900), sfx: 'sparkle', say: 'おやすみなさい' },
    ], back),
  });
}

// ===================== おおきい ちいさい（フェルト） =====================
{
  const gr = K.ground('#a9cc94', 330);
  const pair = (text, bg, big, small, bx, by, bs, sx, sy, ss) => ({ text, bg,
    svg: `${gr}${at(big, bx, by, bs, { cls: 'bg1' })}${at(small, sx, sy, ss, { cls: 'sm1' })}`,
    tap: (s, n) => anim(q(s, n % 2 ? '.bg1' : '.sm1'), n % 2 ? 'squish' : 'jump', 700),
    sfx: n => n % 2 ? 'boing' : 'pop', say: n => n % 2 ? 'おおきい' : 'ちいさい' });
  const back = `${K.clouds(2, 6)}${K.farTrees(330, '#a9cc94', 5, 8)}`;
  EHON.add({
    id: 'ookii', shelf: 'manabu', sky: 'day', title: 'おおきい ちいさい', style: 'felt', paper: 'cloth', color: 'var(--paint-orange)', bg: '#f1e6d4', coverBg: '#e9dcc4',
    cover: `${gr}${at(K.animal('elephant', { arms: 'up' }), 160, Y(1.05, 330), 1.05)}${at(K.animal('mouse', { arms: 'up' }), 320, Y(.35, 330), .35)}`,
    pages: K.backdrop([
      pair('ぞうさん おおきい\nねずみさん ちいさい', '#e6ecf2', K.animal('elephant'), K.animal('mouse', { arms: 'up' }), 160, Y(1.15, 330), 1.15, 330, Y(.32, 330), .32),
      pair('おおきい りんご\nちいさい りんご', '#f6e2da', K.apple(), K.apple(), 150, 220, 1.8, 320, 280, .6),
      pair('おおきい くつ\nちいさい くつ', '#efe6f2', K.shoe({ c: '#5a7fae' }), K.shoe({ c: '#e0846f' }), 160, 270, 1.4, 330, 300, .55),
      pair('おおきい ふうせん\nちいさい ふうせん', '#e6f2ee', K.balloon({ c: '#d9503f' }), K.balloon({ c: '#f0c63a' }), 160, 140, 1.7, 320, 210, .7),
      pair('おおきい くまさん\nちいさい くまさん', '#f2eadc', K.animal('bear', { arms: 'hug' }), K.animal('bear', { arms: 'up', c: '#c49a70' }), 150, Y(1.05, 330), 1.05, 310, Y(.5, 330), .5),
      { text: 'おおきく なあれ', bg: '#f6ead2', svg: `${gr}${at(K.sun(), 330, 70, .5)}<g class="grow-wrap" style="transform-origin:200px 330px;transition:transform .4s">${at(K.person('baby', { arms: 'up', c: '#f2c230' }), 200, Y(.6, 330), .6, { cls: 'bb' })}</g>`,
        tap: (s, n) => { const k = (n - 1) % 5; q(s, '.grow-wrap').style.transform = `scale(${1 + k * .22})`; anim(q(s, '.bb'), 'squish', 500); },
        sfx: n => (n - 1) % 5 === 4 ? 'fanfare' : 'boing', say: n => (n - 1) % 5 === 4 ? 'おおきく なったね！' : 'おおきく なあれ' },
    ], back),
  });
}
})();
