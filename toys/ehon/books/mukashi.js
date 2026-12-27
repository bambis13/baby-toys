// むかしばなし 5さつ（どれも昔話なので自由に使えるお話を、1さいむけに短くしたもの）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x), qa = (s, x) => [...s.querySelectorAll(x)];
const seq = (els, cls, gap = 160, ms) => els.forEach((e, i) => setTimeout(() => anim(e, cls, ms), i * gap));
const Y = (s, g = 310) => g - 88 * s; // 地面 g に足がつく y
const lean = (inner, deg, x, y) => `<g transform="rotate(${deg} ${x} ${y})">${inner}</g>`;
const steam = (x, y) => `<g stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85" class="floaty"><path d="M${x - 22} ${y} q-8 -12 0 -22 q8 -10 0 -22"/><path d="M${x} ${y - 6} q-8 -12 0 -22 q8 -10 0 -22"/><path d="M${x + 22} ${y} q-8 -12 0 -22 q8 -10 0 -22"/></g>`;

// ===================== おおきな かぶ（ちぎり絵） =====================
{
  const T = K.C, { piece, ell, rect } = T;
  const SOIL = '#a9774f', FURROW = '#8a5e3c', LEAF = '#5f8a4a', LEAF2 = '#86a95a', WHITE = '#fbf6ea';
  const big = { amp: 3, step: 15 };
  // 畑：土の帯と うね
  const field = (y = 300) => `${piece([[-20, y], [96, y - 7], [232, y + 2], [420, y - 5], [420, 430], [-20, 430]], SOIL, big)}${[[18, y + 26, 92], [176, y + 22, 120], [318, y + 30, 80], [84, y + 58, 130], [262, y + 62, 110]].map(([x, yy, w]) => rect(x, yy, w, 5, FURROW, { rim: false, amp: 1.6 })).join('')}`;
  // 遠くの山と わらぶきの家
  const hill = piece([[-20, 246], [64, 206], [150, 230], [252, 190], [336, 224], [420, 200], [420, 320], [-20, 320]], '#b7c493', big);
  const house = `${rect(-30, 0, 60, 30, WHITE, { rimw: 3 })}${rect(-7, 10, 14, 20, '#7a5236', { rim: false, amp: 1 })}${piece([[-44, 4], [-20, -32], [20, -32], [44, 4]], '#b98f52', { rimw: 3 })}`;
  const out = (hy = 0) => `<g transform="translate(0 ${hy})">${hill}${at(house, 330, 196, .9)}</g>`;
  // かぶ：白い玉に 葉っぱ 3 まい（0,0 が玉のまんなか）
  const kabu = () => `${piece([[-6, -36], [-20, -66], [-42, -100], [-24, -112], [-6, -84], [4, -40]], LEAF)}${piece([[8, -36], [22, -70], [36, -104], [52, -92], [34, -60], [16, -32]], LEAF2)}${piece([[-6, -38], [-8, -84], [4, -122], [16, -84], [10, -38]], '#6f9a4f')}`
    + `${piece([[0, -44], [26, -42], [47, -24], [53, 4], [40, 32], [14, 47], [0, 66], [-14, 47], [-40, 32], [-53, 4], [-47, -24], [-26, -42]], WHITE, { step: 12 })}${rect(-34, -12, 20, 3.2, '#d8cfb8', { rim: false, amp: .8 })}${rect(-26, -2, 12, 3, '#d8cfb8', { rim: false, amp: .8 })}`;
  const bigKabu = (y = 262, s = 1.5) => `<g class="kb">${at(kabu(), 62, y, s)}</g>`;
  const WHO = [
    () => T.person('grandpa', { arms: 'pull', look: -1, mouth: 'open' }),
    () => T.person('grandma', { arms: 'pull', look: -1 }),
    () => T.person('girl', { arms: 'pull', look: -1, mouth: 'open' }),
    () => T.animal('dog', { arms: 'pull', look: -1 }),
    () => T.animal('cat', { arms: 'pull', look: -1 }),
    () => T.animal('mouse', { arms: 'pull', look: -1 }),
  ];
  const SC = { 1: [.95], 2: [.86, .8], 4: [.7, .66, .58, .5], 6: [.62, .58, .52, .44, .38, .3] };
  // ひっぱる列：かぶの方を向いて、うしろへ体をたおす
  const pullers = (n) => {
    let x = 132; const res = [], gy = 330;
    SC[n].forEach((s, i) => { x += 45 * s; res.push(lean(at(WHO[i](), x, Y(s, gy), s), 9, x, gy)); x += 45 * s; });
    return `<g class="line">${res.reverse().join('')}</g>`;
  };
  const pullPage = (text, n, say) => ({ text, svg: `${out()}${bigKabu()}${field()}${pullers(n)}`,
    tap: s => { anim(q(s, '.line'), 'tug', 500); anim(q(s, '.kb .ch'), 'wiggle', 800); }, sfx: 'boing', say: say || 'うんとこしょ どっこいしょ' });
  const sparkleHidden = `<g class="spk-wrap" hidden><g transform="translate(76 130)">${K.sparkle(7, 96, '#f0c040')}</g></g>`;
  const seeds = [[212, 300], [228, 314], [242, 302], [254, 322], [238, 332]].map(([x, y]) => ell(x, y, 4.5, 3.4, '#5a3c28', { rim: false, amp: .5, step: 4 })).join('');
  const sprout = `${rect(-3, -28, 6, 30, LEAF, { rim: false, amp: .8 })}${piece([[0, -24], [-14, -44], [-34, -40], [-24, -24]], LEAF2, { rimw: 2.5, amp: 1 })}${piece([[0, -24], [14, -46], [36, -40], [24, -24]], LEAF, { rimw: 2.5, amp: 1 })}`;
  const rain = `${ell(60, 86, 40, 20, WHITE, { n: 10 })}${ell(104, 78, 46, 26, WHITE, { n: 10 })}${ell(142, 90, 34, 18, WHITE, { n: 10 })}<g fill="#4f7fa0">${[[60, 122], [84, 140], [108, 124], [70, 164], [118, 158], [142, 132]].map(([x, y], i) => `<path class="drop" style="animation-delay:${(i * .23).toFixed(2)}s" d="M${x} ${y} q-6 10 0 14 q6 -4 0 -14Z"/>`).join('')}</g>`;
  // ばんごはん：ちゃぶ台を かこむ
  const bowl = (c) => `${piece([[-30, -6], [30, -6], [20, 18], [-20, 18]], c, { rimw: 3 })}${ell(0, -7, 29, 8, WHITE, { rim: false, amp: .8 })}`;
  const pot = `${piece([[-58, -8], [58, -8], [40, 34], [-40, 34]], '#34506e')}${ell(0, -10, 56, 14, '#f3ead0', { rim: false, amp: 1 })}${[[-32, -18], [-6, -24], [22, -19]].map(([x, y]) => piece([[x - 14, y + 8], [x - 10, y - 8], [x + 10, y - 8], [x + 14, y + 8]], WHITE, { rimw: 2.5, amp: 1 })).join('')}${piece([[-18, -26], [-8, -36], [-2, -28]], LEAF, { rim: false, amp: .8 })}${piece([[12, -28], [22, -36], [26, -26]], LEAF2, { rim: false, amp: .8 })}`;
  const supper = `${rect(264, 70, 100, 112, '#34506e', { rimw: 4 })}${at(T.moon(), 318, 122, .42)}<g transform="translate(288 98)">${T.star(8)}</g>${T.line('M264 126 H364 M314 70 V182', '#7a5236', 4)}
    <g data-room="1">${rect(-20, 250, 440, 190, '#cdb47a', big)}${rect(-20, 250, 440, 8, '#5f8a4a', { rim: false, amp: 1.4 })}</g>
    ${at(T.person('grandpa', { arms: 'up', eyes: 'happy', mouth: 'open', look: 1 }), 62, 250, .7)}${at(T.person('grandma', { arms: 'clap', eyes: 'happy', look: 1 }), 142, 254, .66)}
    ${at(T.person('girl', { arms: 'up', eyes: 'happy', mouth: 'open', look: -1 }), 262, 262, .6)}${at(T.animal('cat', { arms: 'up', eyes: 'happy', look: -1 }), 322, 276, .48)}${at(T.animal('dog', { arms: 'up', mouth: 'open', look: -1 }), 374, 270, .52)}
    ${ell(200, 352, 214, 50, '#8a5e3c', { n: 22, step: 16 })}${ell(200, 344, 214, 48, '#a9774f', { n: 22, step: 16, rim: false })}
    ${at(T.animal('mouse', { arms: 'up', eyes: 'happy' }), 124, 306, .3)}
    ${[[62, 344], [300, 350], [356, 336]].map(([x, y]) => at(bowl('#b33a2a'), x, y, .62, { cls: 'sb' })).join('')}
    ${steam(200, 262)}${at(pot, 200, 318, 1.05, { cls: 'kk' })}`;
  EHON.add({
    id: 'kabu', shelf: 'mukashi', sky: 'washi', title: 'おおきな かぶ', style: 'chigiri', color: 'var(--paint-green)', bg: '#efe3c8', coverBg: '#ead9b8',
    cover: `${out(10)}${at(T.sun(), 326, 84, .5)}${at(kabu(), 180, 250, 1.7)}${field(310)}${at(T.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 330, Y(.5, 340), .5)}`,
    pages: [
      { text: 'おじいさん\nかぶの たねを まいたよ', svg: `${out()}${at(T.sun(), 76, 84, .5)}${field(284)}${at(T.person('grandpa', { arms: ['down', 'out'], look: 1 }), 122, Y(1.1, 326), 1.1)}${seeds}<g class="sprout">${at(sprout, 310, 316, 1.3, { cls: 'sp' })}</g>`,
        tap: s => anim(q(s, '.sp'), 'grow'), sfx: 'pop', say: 'ぱらぱら' },
      { text: 'おおきく なあれ\nあまく なあれ', svg: `${out()}${at(T.sun(), 310, 96, .62, { cls: 'sn' })}${rain}${at(kabu(), 200, 300, 1.05, { cls: 'kk' })}${field(306)}`,
        tap: s => { anim(q(s, '.sn'), 'spin'); anim(q(s, '.kk'), 'grow'); }, sfx: 'chime', say: 'おおきく なあれ' },
      { text: 'おおきな おおきな\nかぶが できた', svg: `${out()}${at(kabu(), 150, 262, 1.75, { cls: 'kk' })}${field(304)}${at(T.person('grandpa', { arms: 'up', mouth: 'open', eyes: 'wide', look: -1 }), 318, Y(.85, 334), .85, { cls: 'gp' })}`,
        tap: s => { anim(q(s, '.kk'), 'squish', 500); anim(q(s, '.gp'), 'jump', 700); }, sfx: 'boing', say: 'おおきいねえ' },
      pullPage('うんとこしょ\nどっこいしょ', 1),
      pullPage('おばあさんも\nうんとこしょ', 2),
      pullPage('まごも いぬも\nうんとこしょ', 4),
      pullPage('ねこも ねずみも\nうんとこしょ', 6),
      { text: 'みんなで\nちからを あわせて', svg: `${out()}${sparkleHidden}${bigKabu()}${field()}${pullers(6)}`,
        tap: (s, n) => {
          if (n < 3) { anim(q(s, '.line'), 'tug', 500); anim(q(s, '.kb .ch'), 'wiggle', 800); return; }
          if (n === 3) { stay(q(s, '.kb .ch'), 'rise'); q(s, '.spk-wrap').removeAttribute('hidden'); seq(qa(s, '.line .ch'), 'jump', 80, 700); setText(s, 'すっぽーん！\nぬけた！'); }
          else seq(qa(s, '.line .ch'), 'jump', 80, 700);
        },
        sfx: n => n === 3 ? 'fanfare' : 'boing', say: n => n < 3 ? 'うんとこしょ どっこいしょ' : n === 3 ? 'すっぽーん！ ぬけた！' : 'やったね' },
      { text: 'みんなで\nいただきます', svg: supper, dark: false,
        tap: s => { anim(q(s, '.kk'), 'bounce', 900); seq(qa(s, '.ch:not(.kk):not(.sb)'), 'jump', 80, 700); }, sfx: 'chime', say: 'おいしいね' },
    ],
  });
}

// ===================== 3びきの こぶた =====================
{
  const door = (c, w = 17, h = 44) => `<path class="o" d="M${-w} 72 V${72 - h + w} a${w} ${w} 0 0 1 ${w * 2} 0 V72Z" fill="${c}"/><circle cx="${w - 7}" cy="${72 - h * .4}" r="3" fill="#eac25a"/>`;
  const straw = `<path class="o" d="M-78 72 C-88 6 -42 -58 0 -70 C42 -58 88 6 78 72Z" fill="#edc866"/><g stroke="#c79f44" stroke-width="3.5" stroke-linecap="round" fill="none">${[-56, -36, -16, 16, 36, 56].map(x => `<path d="M${x} 66 Q${x * .82} 4 ${x * .26} -54"/>`).join('')}<path d="M-72 26 Q0 44 72 26" stroke-width="6" stroke="#b98a3a"/></g><path class="o" d="M-10 -66 L-16 -92 L-4 -80 L0 -98 L4 -80 L16 -92 L10 -66Z" fill="#e2b950"/>${door('#8f6a4c')}`;
  const wood = `<rect class="o" x="-66" y="-8" width="132" height="80" fill="#c8925e"/><g stroke="#a26f43" stroke-width="3" opacity=".8">${[10, 28, 46].map(y => `<path d="M-66 ${y} H66"/>`).join('')}</g><path class="o" d="M-86 -2 L0 -80 L86 -2Z" fill="#8f5f3f"/><path d="M-50 -22 L0 -68 L50 -22" stroke="#a9774f" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${door('#7a5238')}<rect class="o" x="30" y="10" width="24" height="24" rx="2" fill="#f6e3a4"/><path d="M42 10 v24 M30 22 h24" stroke="#a26f43" stroke-width="3"/>`;
  const brick = `<rect class="o" x="34" y="-78" width="24" height="44" fill="#b9614c"/><rect class="o" x="30" y="-84" width="32" height="10" rx="3" fill="#8f5f3f"/><rect class="o" x="-70" y="-10" width="140" height="82" fill="#cf6e55"/><g stroke="#f3dccb" stroke-width="2.5" opacity=".85">${[8, 24, 40, 56].map((y, i) => `<path d="M-70 ${y} H70"/>${[-52, -18, 16, 50].map(x => `<path d="M${x + (i % 2 ? 17 : 0)} ${y - 16} V${y}"/>`).join('')}`).join('')}</g><path class="o" d="M-90 -6 L0 -84 L90 -6Z" fill="#6f5d6b"/><g stroke="#8a7786" stroke-width="3" stroke-linecap="round">${[[-40, -32], [0, -52], [38, -32], [-16, -22], [20, -24]].map(([x, y]) => `<path d="M${x - 8} ${y} h16"/>`).join('')}</g>${door('#5f4a44')}<rect class="o" x="-56" y="8" width="26" height="26" rx="2" fill="#f6e3a4"/><path d="M-43 8 v26 M-56 21 h26" stroke="#8f5f3f" stroke-width="3"/><rect class="o" x="30" y="8" width="26" height="26" rx="2" fill="#f6e3a4"/><path d="M43 8 v26 M30 21 h26" stroke="#8f5f3f" stroke-width="3"/>`;
  const scarf = c => `<path class="o" d="M-24 -8 Q0 6 24 -8 L22 4 Q0 18 -22 4Z" fill="${c}"/><path class="o" d="M10 6 l12 16 l-14 -2Z" fill="${c}"/>`;
  const COL = ['#5f9460', '#4f86c0', '#e8b54a'];
  const pig = (i, x, y, s, o = {}) => at(K.animal('pig', Object.assign({ extra: scarf(COL[i]) }, o)), x, y, s, { cls: o.cls || 'pg' });
  const wolf = (x, y, s, o = {}) => at(K.animal('wolf', o), x, y, s, { cls: 'wf', flip: o.flip });
  const gr = K.ground('#a9c78e', 312);
  const blowPuff = `<g class="puff" opacity=".9"><path d="M150 214 q22 -10 44 0 M144 234 q30 -8 58 6 M150 254 q22 8 44 0" stroke="#fffaf0" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
  const housePage = (text, i, h, say) => ({ text, svg: `${gr}${at(h, 150, 226, 1.3, { cls: 'hs' })}${pig(i, 322, Y(.72, 334), .72, { arms: ['wave', 'down'], look: -1, mouth: 'open' })}`,
    tap: s => { anim(q(s, '.pg'), 'jump', 700); anim(q(s, '.hs'), 'squish', 500); }, sfx: 'pop', say });
  const blowPage = (text, h, fly) => ({ text, svg: `${gr}${at(h, 290, 232, 1.12, { cls: 'hs' })}${wolf(86, Y(.9, 334), .9, { mouth: 'puff', arms: ['down', 'out'], look: 1 })}${blowPuff}`,
    tap: s => { anim(q(s, '.puff'), 'pop'); if (fly) { stay(q(s, '.hs'), 'flyaway'); setTimeout(() => setText(s, 'ひゅーん！\nとんでいった'), 600); } else { anim(q(s, '.hs'), 'shake', 500); anim(q(s, '.wf'), 'wiggle', 800); } },
    sfx: 'swish', say: fly ? 'ふーっ！' : 'ふーっ！ ふーっ！' });
  const back = `${K.clouds(3, 2)}${K.birds(60, 60)}`;
  const sweat = `<g fill="#9fd0e6">${[[300, 222], [286, 240], [306, 246]].map(([x, y]) => `<path d="M${x} ${y} q-5 8 0 11 q5 -3 0 -11Z"/>`).join('')}</g>`;
  EHON.add({
    id: 'kobuta', shelf: 'mukashi', sky: 'day', title: '3びきの こぶた', style: 'naive', paper: 'paper', color: 'var(--paint-pink)', bg: '#f1e6d2', coverBg: '#e9dcc4',
    cover: `${K.clouds(2, 2)}${gr}${at(brick, 200, 180, 1.2)}${pig(0, 84, Y(.66, 336), .66, { arms: 'up', look: 1 })}${pig(1, 200, Y(.62, 350), .62, { arms: 'up', mouth: 'open' })}${pig(2, 316, Y(.66, 336), .66, { arms: 'up', look: -1 })}`,
    pages: K.backdrop([
      { text: 'こぶたの\nさんきょうだい', svg: `${gr}${pig(0, 84, Y(.9, 330), .9, { arms: ['wave', 'down'], look: 1 })}${pig(1, 206, Y(.82, 338), .82, { arms: 'up', mouth: 'open' })}${pig(2, 322, Y(.72, 330), .72, { arms: ['down', 'wave'], look: -1 })}`,
        tap: s => seq(qa(s, '.pg'), 'jump', 160, 700), sfx: 'boing', say: 'ぶーぶー' },
      housePage('わらの おうち\nできた', 0, straw, 'わらの おうち'),
      housePage('きの おうち\nできた', 1, wood, 'きの おうち'),
      housePage('れんがの おうち\nできた', 2, brick, 'れんがの おうち'),
      blowPage('おおかみが きた\nふーっ！', straw, true),
      blowPage('きの おうちも\nふーっ！', wood, true),
      blowPage('れんがの おうちは\nびくとも しない', brick, false),
      { text: 'おおかみ\nにげて いった', svg: `${gr}${at(brick, 138, 222, 1.2)}${sweat}${wolf(336, Y(.5, 322), .5, { eyes: 'closed', mouth: 'o', arms: 'up', look: 1 })}${pig(2, 72, Y(.5, 344), .5, { arms: 'up', eyes: 'happy', mouth: 'open', look: 1 })}${pig(0, 206, Y(.5, 344), .5, { arms: 'up', eyes: 'happy', look: 1 })}`,
        tap: s => { anim(q(s, '.wf'), 'run', 1400); seq(qa(s, '.pg'), 'jump', 120, 700); }, sfx: 'zoom', say: 'すたこら さっさ' },
      { text: 'みんな なかよし\nれんがの おうち', svg: `${gr}${at(brick, 200, 176, 1.15)}${pig(0, 84, Y(.72, 340), .72, { arms: 'up', eyes: 'happy', look: 1 })}${pig(1, 200, Y(.68, 352), .68, { arms: 'up', eyes: 'happy', mouth: 'open' })}${pig(2, 316, Y(.72, 340), .72, { arms: 'up', eyes: 'happy', look: -1 })}`,
        tap: s => seq(qa(s, '.pg'), 'dance', 120, 1200), sfx: 'fanfare', say: 'ばんざーい' },
    ], back),
  });
}

// ===================== ももたろう（ちぎり絵） =====================
{
  const T = K.C, { piece, ell, rect } = T;
  const MOSS = '#7f9a56', AI = '#4f7fa0', TATAMI = '#cdb47a';
  const big = { amp: 3, step: 15 };
  const mt = `${piece([[-20, 252], [60, 156], [120, 212], [196, 100], [270, 216], [330, 164], [420, 248], [420, 310], [-20, 310]], '#8fa3ad', big)}${piece([[176, 132], [196, 100], [218, 134], [207, 127], [197, 138], [188, 127]], T.PAPER, { rim: false })}`;
  const kasumi = `${rect(-20, 56, 250, 10, T.PAPER, { rim: false, amp: 1.6 })}${rect(200, 84, 230, 8, T.PAPER, { rim: false, amp: 1.6 })}`;
  const land = (y = 292, c = MOSS) => piece([[-20, y], [90, y - 14], [210, y - 4], [320, y - 16], [420, y - 6], [420, 430], [-20, 430]], c, big);
  const water = (y = 292, c = AI) => `${piece([[-20, y], [130, y + 6], [280, y - 2], [420, y + 4], [420, 430], [-20, 430]], c, big)}${[[30, y + 24, 60], [206, y + 46, 84], [316, y + 20, 54], [96, y + 72, 70]].map(([x, yy, w]) => rect(x, yy, w, 5, T.PAPER, { rim: false, amp: 1.6 })).join('')}`;
  const front = (y, c = AI) => piece([[-20, y], [100, y + 6], [240, y - 2], [420, y + 5], [420, 430], [-20, 430]], c, Object.assign({ rim: false }, big));
  const out = `${mt}${kasumi}`;
  const room = `${rect(52, 78, 84, 150, '#fbf6ea', { rimw: 3 })}${T.line('M94 80 V226 M54 116 H134 M54 153 H134 M54 190 H134 M73 80 V226 M115 80 V226', '#a9774f', 2.5)}<g data-room="1">${rect(-20, 298, 440, 132, TATAMI, big)}${rect(-20, 298, 440, 9, '#5f8a4a', { rim: false, amp: 1.4 })}${rect(-20, 352, 440, 4, '#b39a62', { rim: false, amp: 1.2 })}</g>`;
  const momo = o => T.person('momo', o);
  const dango = ell(74, -8, 9, 9, '#fbf6ea', { rimw: 2.5, amp: 1 });
  const pouch = `${ell(27, 54, 10, 12, '#fbf6ea', { rimw: 2.5, amp: 1 })}${rect(20, 43, 14, 4, '#d2452f', { rim: false, amp: .8 })}`;
  const nobori = `${T.line('M0 30 V-150', '#7a5236', 6)}${rect(4, -146, 44, 88, '#fbf6ea', { rimw: 3 })}<g transform="translate(26 -102) scale(.27)">${T.peach()}</g>`;
  const tub = `${piece([[-52, -12], [52, -12], [44, 24], [-44, 24]], '#9a6b48')}${rect(-50, 2, 100, 5, '#7a5236', { rim: false, amp: 1 })}${ell(0, -14, 30, 12, '#fbf6ea', { rimw: 2.5 })}`;
  const meet = (who, cls, y, s = .9, flip) => `${out}${land()}${at(momo({ arms: ['down', 'out'], look: 1, extra: dango + pouch }), 116, Y(1, 336), 1)}${at(who, 292, y, s, { cls: 'an', flip })}`;
  const boat = `${piece([[4, 290], [218, 290], [190, 338], [36, 338]], '#7a5236')}${rect(14, 302, 196, 5, '#5a3c28', { rim: false, amp: 1 })}`;
  const island = `${piece([[236, 336], [246, 262], [270, 206], [286, 228], [302, 172], [324, 214], [346, 182], [366, 232], [400, 270], [430, 336]], '#5d5a66', big)}${piece([[288, 336], [292, 292], [322, 270], [352, 292], [356, 336]], T.SUMI, { rim: false })}`;
  EHON.add({
    id: 'momotaro', shelf: 'mukashi', sky: 'washi', title: 'ももたろう', style: 'chigiri', color: 'var(--paint-red)', bg: '#efe3c8', coverBg: '#ead9b8',
    cover: `${out}${land(296)}${at(T.peach(), 84, 290, .95)}${at(momo({ arms: ['down', 'up'], mouth: 'open' }), 212, Y(1.2, 350), 1.2)}${at(T.animal('dog', { look: -1 }), 336, Y(.6, 354), .6)}`,
    pages: [
      { text: 'おばあさんが\nかわで せんたく', svg: `${out}${at(T.pine(), 338, 176, 1.15)}${land(254)}${water(296)}${at(T.person('grandma', { arms: ['down', 'out'], look: 1 }), 116, Y(1.1, 292), 1.1, { cls: 'gm' })}${at(tub, 262, 304, 1.15)}${front(336)}`,
        tap: s => anim(q(s, '.gm'), 'nod', 900), sfx: 'swish', say: 'じゃぶじゃぶ' },
      { text: 'どんぶらこ\nどんぶらこ', svg: `${out}${land(254)}${water(296)}${at(T.person('grandma', { eyes: 'wide', mouth: 'o', arms: 'up', look: 1 }), 68, Y(.8, 288), .8)}<g class="bob">${at(T.peach(), 248, 284, 1.5, { cls: 'pc' })}</g>${front(346)}`,
        tap: s => anim(q(s, '.pc'), 'wiggle', 800), sfx: 'boing', say: 'どんぶらこ' },
      { text: 'おおきな ももを\nわって みると…', svg: `${room}${at(T.person('grandpa', { eyes: 'wide', mouth: 'o', look: 1, arms: 'up' }), 60, Y(.8, 330), .8)}${at(T.person('grandma', { eyes: 'wide', mouth: 'o', look: -1, arms: 'up' }), 342, Y(.78, 330), .78)}${at(T.person('baby', { arms: 'up', mouth: 'open' }), 200, Y(1, 344), 1, { cls: 'bb', style: 'opacity:0' })}${at(T.peach(), 200, 250, 1.55, { cls: 'pc' })}`,
        tap: (s, n) => { if (n === 1) { stay(q(s, '.pc'), 'gone'); const b = q(s, '.bb'); b.style.opacity = 1; stay(b, 'appear'); setText(s, 'おぎゃー！\nあかちゃんだ'); } else anim(q(s, '.bb'), 'bounce', 900); },
        sfx: n => n === 1 ? 'pop' : 'boing', say: n => n === 1 ? 'おぎゃー！' : 'よしよし' },
      { text: 'ももたろうと\nなづけました', svg: `${room}${at(T.person('grandpa', { arms: 'up', eyes: 'happy', look: 1 }), 72, Y(.88, 332), .88)}${at(T.person('grandma', { arms: 'up', eyes: 'happy', look: -1 }), 330, Y(.86, 332), .86)}${at(T.person('baby', { arms: 'up', eyes: 'happy', mouth: 'open' }), 200, Y(1.02, 348), 1.02, { cls: 'bb' })}`,
        tap: s => anim(q(s, '.bb'), 'jump', 700), sfx: 'chime', say: 'ももたろう' },
      { text: 'おおきく なって\nしゅっぱつ！', svg: `${out}${land()}${at(T.person('grandma', { arms: ['wave', 'down'], look: 1, eyes: 'happy' }), 62, Y(.62, 322), .62)}${at(nobori, 262, 304, 1)}${at(momo({ arms: ['down', 'up'], extra: pouch, mouth: 'open' }), 196, Y(1.2, 348), 1.2, { cls: 'mm' })}`,
        tap: s => anim(q(s, '.mm'), 'jump', 700), sfx: 'whistle', say: 'いってきます！' },
      { text: 'いぬさん\nきびだんご どうぞ', svg: meet(T.animal('dog', { arms: 'up', look: -1, mouth: 'open' }), 'an', Y(.9, 338)),
        tap: s => anim(q(s, '.an'), 'jump', 700), sfx: 'boing', say: 'わんわん！ なかまに なるよ' },
      { text: 'さるさんも\nなかまに なった', svg: meet(T.animal('monkey', { arms: 'up', look: -1, mouth: 'open' }), 'an', Y(.9, 338)),
        tap: s => anim(q(s, '.an'), 'hop', 1200), sfx: 'boing', say: 'うっきっき！' },
      { text: 'きじさんも\nなかまに なった', svg: meet(T.bird(), 'bd', 190, 1.05),
        tap: s => { const b = q(s, '.an'); b.style.transformBox = 'fill-box'; anim(b, 'flutter', 1800); }, sfx: 'sparkle', say: 'けーん けーん' },
      { text: 'おにがしまに\nついたよ', svg: `${kasumi}${water(300, '#3f6f8f')}${island}${at(T.oni({ arms: 'up', mouth: 'open' }), 322, Y(.72, 322), .72, { cls: 'on' })}
        <g class="team">${at(T.bird(), 150, 150, .62, { flip: true })}${at(momo({ arms: ['down', 'up'], look: 1, mouth: 'open' }), 60, Y(.66, 320), .66)}${at(T.animal('dog', { look: 1 }), 122, Y(.5, 320), .5)}${at(T.animal('monkey', { look: 1, arms: 'up' }), 174, Y(.5, 320), .5)}</g>${boat}${front(334, '#3f6f8f')}`,
        tap: (s, n) => { seq(qa(s, '.team .ch'), 'jump', 90, 700); anim(q(s, '.on'), 'shake', 500); if (n >= 2) setText(s, 'えいっ！\nおにさん まいった'); },
        sfx: 'boing', say: n => n >= 2 ? 'まいった まいった' : 'えいっ！' },
      { text: 'みんな なかよし\nただいま！', svg: `${room}<g transform="translate(300 214)">${K.sparkle(6, 76, '#f0c040')}</g>${at(T.chest(), 300, 270, 1)}${at(T.bird(), 296, 186, .5)}
        ${at(T.person('grandpa', { arms: 'up', eyes: 'happy', look: 1 }), 46, Y(.66, 326), .66)}${at(T.person('grandma', { arms: 'up', eyes: 'happy', look: 1 }), 114, Y(.64, 330), .64)}${at(momo({ arms: 'up', eyes: 'happy', mouth: 'open' }), 192, Y(.84, 348), .84)}${at(T.animal('dog', { arms: 'up', mouth: 'open', look: -1 }), 262, Y(.5, 356), .5)}${at(T.animal('monkey', { arms: 'up', look: -1 }), 350, Y(.5, 356), .5)}`,
        tap: s => seq(qa(s, '.ch'), 'jump', 70, 700), sfx: 'fanfare', say: 'ばんざーい' },
    ],
  });
}

// ===================== おむすび ころりん（ちぎり絵） =====================
{
  const T = K.C, { piece, ell, rect } = T;
  const GR = '#7f9a56', under = '#4f3d30', roomC = '#7a5f48', fl = '#a98866';
  const big = { amp: 3, step: 15 };
  const mt = `${piece([[-20, 214], [70, 128], [140, 190], [226, 96], [300, 186], [360, 150], [420, 210], [420, 300], [-20, 300]], '#8fa3ad', big)}${piece([[206, 128], [226, 96], [248, 130], [237, 123], [227, 134], [218, 123]], T.PAPER, { rim: false })}`;
  const slope = `${piece([[-20, 176], [120, 200], [236, 262], [316, 314], [420, 346], [420, 430], [-20, 430]], GR, big)}${[[40, 232], [150, 292], [60, 334], [230, 352], [20, 384]].map(([x, y]) => piece([[x - 7, y], [x, y - 16], [x + 7, y]], '#5f7a40', { rim: false, amp: 1 })).join('')}`;
  const out = `${mt}${slope}`;
  const holeAt = (x, y, s = 1) => at(`${ell(0, 0, 46, 19, '#7a5236', { rimw: 3 })}${ell(0, 2, 37, 13, T.SUMI, { rim: false, amp: 1.2 })}`, x, y, s);
  const mouse = (o, x, y, s) => at(T.animal('mouse', Object.assign({ arms: 'up', eyes: 'happy', mouth: 'open' }, o)), x, y, s);
  const grandpa = (o, x, y, s, cls = 'gp') => at(T.person('grandpa', Object.assign({ c: '#4f6f52', obi: '#e0a82e' }, o)), x, y, s, { cls });
  const note = (x, y, d = 0) => `<g class="zz" style="animation-delay:${d}s"><path d="M${x} ${y} v-26 l14 -5 v22" stroke="#f6e7c0" stroke-width="4" fill="none" stroke-linejoin="round"/><ellipse cx="${x - 5}" cy="${y}" rx="7" ry="5" fill="#f6e7c0"/><ellipse cx="${x + 9}" cy="${y - 9}" rx="7" ry="5" fill="#f6e7c0"/></g>`;
  const den = `<rect x="-20" y="-20" width="440" height="440" fill="${roomC}"/>${piece([[-20, -20], [420, -20], [420, 52], [300, 36], [100, 36], [-20, 52]], under, Object.assign({ rim: false }, big))}${rect(-20, 306, 440, 124, fl, Object.assign({ rim: false }, big))}${T.lantern(70, 116)}${T.lantern(330, 116)}`;
  const usu = `${piece([[-34, -20], [34, -20], [26, 44], [-26, 44]], '#9a6b48')}${ell(0, -22, 26, 11, '#fbf6ea', { rimw: 2.5 })}`;
  const firewood = `${[[-18, 0], [0, -4], [18, 0], [-9, -16], [9, -18]].map(([x, y]) => `${ell(x, y, 10, 10, '#9a6b48', { rimw: 2.5, amp: 1 })}${ell(x, y, 4, 4, '#c99a6a', { rim: false, amp: .6, step: 4 })}`).join('')}`;
  const roll = `<g stroke="${T.PAPER}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".95"><path d="M150 214 q14 -8 26 2 M146 238 q12 -4 22 4"/></g>`;
  const box = `${rect(-46, -30, 92, 66, '#9a6b48')}${rect(-7, -30, 14, 66, '#e0a82e', { rim: false, amp: 1 })}`;
  const lid = `${piece([[-52, -12], [52, -12], [48, 10], [-48, 10]], '#7a5236')}${rect(-7, -12, 14, 22, '#e0a82e', { rim: false, amp: 1 })}`;
  EHON.add({
    id: 'omusubi', shelf: 'mukashi', sky: 'washi', title: 'おむすび ころりん', style: 'chigiri', color: 'var(--paint-teal)', bg: '#ece6cc', coverBg: '#e6dcbc',
    cover: `${out}${at(T.tree(), 66, 150, 1)}${at(T.onigiri(), 196, 226, 1.35, { cls: 'om' })}<g transform="translate(-36 -22)">${roll}</g>${holeAt(322, 352, 1.15)}${at(T.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 348, Y(.52, 336), .52)}`,
    pages: [
      { text: 'おじいさん\nやまで おしごと', svg: `${out}${at(T.tree(), 318, 214, 1.15)}${at(firewood, 232, 262, 1.15)}${grandpa({ arms: ['down', 'up'], look: 1 }, 116, 146, 1.08)}`,
        tap: s => anim(q(s, '.gp'), 'nod', 900), sfx: 'tap', say: 'とんとん' },
      { text: 'おなか すいた\nおむすび たべよう', svg: `${out}${at(T.tree(), 330, 222, 1)}${grandpa({ arms: ['down', 'out'], eyes: 'happy', look: 1 }, 124, 150, 1.08)}${at(T.onigiri(), 226, 140, .5, { cls: 'om' })}`,
        tap: s => anim(q(s, '.om'), 'bounce', 900), sfx: 'pop', say: 'おいしそう' },
      { text: 'あっ！\nころころ ころりん', svg: `${out}${grandpa({ arms: 'up', eyes: 'wide', mouth: 'o', look: 1 }, 84, 138, .9)}${roll}${at(T.onigiri({ face: true, eyes: 'wide' }), 238, 250, .9, { cls: 'om' })}`,
        tap: s => anim(q(s, '.om'), 'roll', 1400), sfx: 'boing', say: 'ころころ ころりん' },
      { text: 'あなに\nすっとん', svg: `${out}${holeAt(300, 338, 1.4)}${at(T.onigiri({ face: true, eyes: 'wide' }), 296, 266, .85, { cls: 'om' })}`,
        tap: s => stay(q(s, '.om'), 'fall'), sfx: 'down', say: 'すっとん' },
      { text: 'あなの なかから\nうたが きこえる', dark: true, bg: under, svg: `<rect x="-20" y="84" width="440" height="340" fill="${under}"/>${piece([[-20, 52], [140, 60], [300, 54], [420, 60], [420, 96], [-20, 96]], GR, big)}${rect(178, 70, 44, 76, T.SUMI, { rim: false, amp: 1.4 })}${ell(200, 72, 30, 9, T.SUMI, { rim: false, amp: 1 })}${piece([[70, 138], [330, 138], [372, 184], [372, 340], [332, 386], [68, 386], [28, 340], [28, 184]], roomC, big)}${piece([[28, 318], [372, 318], [372, 340], [332, 386], [68, 386], [28, 340]], fl, Object.assign({ rim: false }, big))}${T.lantern(96, 200)}${T.lantern(304, 200)}
        <g class="mice">${mouse({ look: 1 }, 112, Y(.66, 346), .66)}${mouse({}, 200, Y(.72, 354), .72)}${mouse({ look: -1 }, 288, Y(.66, 346), .66)}</g>${note(150, 196)}${note(246, 180, .9)}`,
        tap: s => seq(qa(s, '.mice .ch'), 'dance', 120, 1200), sfx: 'chime', say: 'おむすび ころりん すっとんとん' },
      { text: 'ねずみの おうちに\nごしょうたい', svg: `${den}${grandpa({ arms: 'up', eyes: 'happy', look: 1 }, 120, Y(1.08, 348), 1.08)}<g class="mice">${mouse({ look: -1 }, 258, Y(.62, 350), .62)}${mouse({ look: -1, arms: ['wave', 'down'] }, 338, Y(.56, 342), .56)}</g>`, dark: true, bg: roomC,
        tap: s => { anim(q(s, '.gp'), 'jump', 700); seq(qa(s, '.mice .ch'), 'jump', 100, 700); }, sfx: 'boing', say: 'いらっしゃい' },
      { text: 'みんなで\nおどろう', svg: `${den}${note(150, 150)}${note(262, 136, .9)}${at(usu, 332, 304, 1)}${grandpa({ arms: 'up', eyes: 'happy', mouth: 'open' }, 196, Y(1, 352), 1)}${mouse({ look: 1 }, 66, Y(.56, 350), .56)}${mouse({ look: -1 }, 332, Y(.5, 270), .5)}`, dark: true, bg: roomC,
        tap: s => seq(qa(s, '.ch'), 'dance', 100, 1200), sfx: 'chime', say: 'すっとんとん すっとんとん' },
      { text: 'おみやげ\nありがとう', svg: `${out}${grandpa({ arms: 'up', eyes: 'happy', look: 1 }, 98, 144, .98)}<g transform="translate(276 250)"><g class="spk-wrap" hidden>${K.sparkle(6, 84, '#f0c040')}</g></g>${at(box, 276, 298, 1)}${at(lid, 276, 258, 1, { cls: 'ld' })}`,
        tap: (s, n) => { if (n === 1) { stay(q(s, '.ld'), 'lift'); q(s, '.spk-wrap').removeAttribute('hidden'); setText(s, 'わあ！\nきらきら'); } else anim(q(s, '.gp'), 'jump', 700); },
        sfx: n => n === 1 ? 'sparkle' : 'chime', say: n => n === 1 ? 'わあ！ きらきら' : 'ありがとう' },
    ],
  });
}

// ===================== うさぎと かめ =====================
{
  const G1 = '#cfe3ba', G2 = '#b4d39f';
  const gr = K.hills(G1, G2, 270);
  const flag = (c = '#d9604c') => `<path class="col" d="M0 0 V-92" stroke="#8f6a4c" stroke-width="5" stroke-linecap="round"/><g class="col"><path class="o" d="M2 -90 L52 -74 L2 -58Z" fill="${c}"/></g>`;
  const rab = (o = {}, x, y, s, cls = 'rb') => at(K.animal('rabbit', Object.assign({ c: '#ecd8b8', c2: '#f1aeaa' }, o)), x, y, s, { cls });
  const tur = (o = {}, x, y, s, cls = 'tt', flip = false) => at(K.turtle(o), x, y, s, { cls, flip });
  const back = `${K.clouds(3, 4)}${K.birds(200, 60)}`;
  const dust = (x, y) => `<g fill="#fffaf0" opacity=".85"><circle cx="${x}" cy="${y}" r="12"/><circle cx="${x - 20}" cy="${y + 4}" r="8"/><circle cx="${x - 34}" cy="${y - 2}" r="5"/></g>`;
  const speed = (x, y) => `<g stroke="#fffaf0" stroke-width="6" stroke-linecap="round" opacity=".9"><path d="M${x} ${y} h-46 M${x - 8} ${y + 22} h-34 M${x} ${y + 44} h-52"/></g>`;
  const gate = `<path d="M-64 0 V-150 M64 0 V-150" stroke="#8f6a4c" stroke-width="9" stroke-linecap="round"/><path d="M-64 -140 Q0 -112 64 -140" stroke="#8f6a4c" stroke-width="3" fill="none"/>${[-48, -24, 0, 24, 48].map((x, i) => `<path class="o" d="M${x - 10} ${-132 + Math.abs(x) * -.16} h20 l-10 22Z" fill="${['#d9604c', '#f2cf63', '#4f86c0', '#7fae6a', '#e98570'][i]}"/>`).join('')}`;
  EHON.add({
    id: 'usagikame', shelf: 'mukashi', sky: 'day', title: 'うさぎと かめ', style: 'kage', paper: 'paper', color: 'var(--paint-blue)', bg: '#f4f1e8', coverBg: '#eef0e6',
    cover: `${K.clouds(2, 4)}${gr}${at(K.sun(), 326, 74, .62)}${rab({ arms: ['down', 'wave'], look: 1 }, 122, Y(.95, 340), .95)}${tur({}, 290, 296, 1.05)}`,
    pages: K.backdrop([
      { text: 'うさぎさんと\nかめさん', svg: `${gr}${rab({ arms: ['down', 'wave'], look: 1, mouth: 'open' }, 116, Y(1, 340), 1)}${tur({}, 290, 292, 1.1)}`,
        tap: s => { anim(q(s, '.rb'), 'jump', 700); setTimeout(() => anim(q(s, '.tt'), 'squish', 500), 300); }, sfx: 'boing', say: 'こんにちは' },
      { text: 'かけっこ しよう\nよーい どん！', svg: `${gr}${at(flag(), 344, 226, .6)}<path d="M52 300 V400" stroke="#fffaf0" stroke-width="9" stroke-dasharray="14 10"/>${rab({ arms: ['pull', 'out'], look: 1 }, 132, Y(.82, 330), .82)}${tur({}, 250, 322, .8, 'tt', true)}`,
        tap: s => { anim(q(s, '.rb'), 'run', 1400); anim(q(s, '.tt'), 'shake', 500); }, sfx: 'whistle', say: 'よーい どん！' },
      { text: 'うさぎさん\nぴょんぴょん はやい', svg: `${gr}${speed(118, 196)}${dust(96, 318)}${lean(rab({ arms: ['pull', 'up'], mouth: 'open', look: 1, shadow: false }, 218, 196, 1), 10, 218, 280)}<ellipse cx="214" cy="326" rx="40" ry="7" fill="rgba(60,40,20,.13)"/>`,
        tap: s => anim(q(s, '.rb'), 'hop', 1200), sfx: 'boing', say: 'ぴょーん ぴょーん' },
      { text: 'かめさん\nのっし のっし', svg: `${gr}<g fill="#fffaf0" opacity=".9">${[[62, 250], [50, 268], [74, 272]].map(([x, y]) => `<path d="M${x} ${y} q-5 8 0 11 q5 -3 0 -11Z" fill="#9fd0e6"/>`).join('')}</g><g fill="${K.tint(G2, -.14)}">${[40, 84, 128].map(x => `<ellipse cx="${x}" cy="338" rx="12" ry="5"/>`).join('')}</g>${tur({}, 228, 284, 1.5, 'tt', true)}`,
        tap: s => anim(q(s, '.tt'), 'run', 1400), sfx: 'tap', say: 'のっし のっし' },
      { text: 'うさぎさん\nひとやすみ すやすや', svg: `${gr}${at(K.tree({ c: '#8fbc7a' }), 282, 196, 1.75)}${lean(rab({ eyes: 'closed', arms: 'down', mouth: 'none' }, 176, Y(.9, 340), .9), -10, 176, 340)}${K.zzz(214, 176)}`,
        tap: s => anim(q(s, '.rb'), 'nod', 900), sfx: 'down', say: 'すやすや' },
      { text: 'かめさん\nがんばれ がんばれ', svg: `${gr}${at(K.tree({ c: '#8fbc7a' }), 322, 196, 1.05)}${lean(rab({ eyes: 'closed', arms: 'down', mouth: 'none' }, 262, Y(.52, 282), .52), -10, 262, 282)}${K.zzz(288, 190)}${tur({}, 150, 310, 1.2, 'tt', true)}`,
        tap: s => anim(q(s, '.tt'), 'run', 1400), sfx: 'tap', say: 'がんばれ がんばれ' },
      { text: 'ゴール！\nかめさんの かち', svg: `${gr}${at(gate, 200, 336, 1.25)}<g transform="translate(200 220)">${K.sparkle(7, 120)}</g>${tur({ eyes: 'happy' }, 204, 300, 1.2, 'tt', true)}`,
        tap: s => anim(q(s, '.tt'), 'bounce', 900), sfx: 'fanfare', say: 'やったー！' },
      { text: 'また いっしょに\nかけっこ しようね', svg: `${gr}${rab({ arms: 'up', eyes: 'happy', mouth: 'open', look: 1 }, 118, Y(1, 340), 1)}${tur({ eyes: 'happy' }, 290, 292, 1.1)}`,
        tap: s => { anim(q(s, '.rb'), 'jump', 700); anim(q(s, '.tt'), 'bounce', 900); }, sfx: 'chime', say: 'またね' },
    ], back),
  });
}
})();
