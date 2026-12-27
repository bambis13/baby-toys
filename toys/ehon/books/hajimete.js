// はじめての えほん 5さつ（1さいに人気の絵本の「雰囲気」をまねた、オリジナルのお話）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x), qa = (s, x) => [...s.querySelectorAll(x)];
const seq = (els, cls, gap = 160, ms) => els.forEach((e, i) => setTimeout(() => anim(e, cls, ms), i * gap));
const Y = (s, g = 310) => g - 88 * s;
const lean = (inner, deg, x, y) => `<g transform="rotate(${deg} ${x} ${y})">${inner}</g>`;

// ===================== おとの えほん（太い線） =====================
{
  const floorB = (c, y = 322) => `<rect x="-20" y="${y}" width="440" height="${420 - y}" fill="${c}"/><path d="M-20 ${y} H420" stroke="${K.tint(c, -.2)}" stroke-width="5"/>`;
  const tiles = (c) => `<g stroke="${c}" stroke-width="4">${[66, 132, 198, 264, 330].map(v => `<path d="M${v} -20 V330 M-20 ${v} H420"/>`).join('')}</g>`;
  const drops = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${186 + (i % 3) * 34} ${150 + Math.floor(i / 3) * 36})"><g class="dr" style="animation-delay:${(i * .13).toFixed(2)}s">${K.drop({ c: '#5aa0d8' })}</g></g>`).join('');
  const kernels = [[-100, -70], [92, -90], [-44, -150], [122, -20], [-124, 0], [36, -164]].map(([x, y]) => `<g transform="translate(${200 + x} ${250 + y})"><g class="kn ch" style="opacity:0"><path class="o" d="M-15 5 C-22 -5 -12 -18 -2 -12 C3 -22 18 -18 15 -5 C22 3 15 15 5 12 C-2 20 -15 15 -15 5Z" fill="#fdf3d4"/><circle cx="1" cy="0" r="4" fill="#f2cf63"/></g></g>`).join('');
  const tubBack = `<ellipse class="o" cx="216" cy="322" rx="96" ry="20" fill="#bfe3f2"/>`;
  const tubFront = `<path class="o" d="M120 322 C120 346 312 346 312 322 L302 368 C300 392 132 392 130 368Z" fill="#f2a765"/><path d="M126 350 C150 366 282 366 306 350" stroke="#d9804a" stroke-width="5" fill="none"/><g fill="#fffaf0">${[[150, 318, 11], [170, 326, 8], [276, 320, 12], [258, 328, 8]].map(([x, y, r]) => `<circle class="o" cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`).join('')}</g>`;
  const road = `<rect x="-20" y="284" width="440" height="140" fill="#6f6a66"/><path d="M-20 284 H420" stroke="#4a4541" stroke-width="5"/><path d="M0 344 H400" stroke="#fffaf0" stroke-width="8" stroke-dasharray="34 26"/>`;
  const puffs = `<g class="pf">${[[52, 262, 14], [28, 250, 10], [10, 262, 7]].map(([x, y, r]) => `<circle class="o" cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`).join('')}</g>`;
  const knock = `<g class="knk" stroke="#2c2420" stroke-width="6" stroke-linecap="round" fill="none"><path d="M306 150 l22 -12 M312 178 h26 M306 206 l22 12"/></g>`;
  const mat = `<rect class="o" x="130" y="330" width="140" height="26" rx="8" fill="#7fae6a"/>`;
  const whoosh = `<g stroke="#fffaf0" stroke-width="7" stroke-linecap="round"><path d="M34 258 h34 M22 282 h40 M38 306 h28"/></g>`;
  EHON.add({
    id: 'oto', shelf: 'hajimete', sky: 'page', title: 'おとの えほん', style: 'cut', color: 'var(--paint-yellow)', bg: '#fbe9a8', coverBg: '#f7d86c',
    cover: `${at(K.car({ c: '#e24b3b' }), 258, 122, 1.05)}${at(K.drum({ c: '#4f86c0' }), 132, 258, 1.45)}${at(K.star({ r: 40 }), 314, 286, 1)}<g fill="#2c2420"><path d="M70 96 v-34 l22 -6 v30" stroke="#2c2420" stroke-width="6" fill="none" stroke-linejoin="round"/><ellipse cx="62" cy="96" rx="11" ry="8"/><ellipse cx="84" cy="88" rx="11" ry="8"/></g>`,
    pages: [
      { text: 'じゃー', bg: '#bfe3f2', svg: `${tiles('#d3ecf6')}${floorB('#8fc4dc', 340)}${at(K.shower({ c: '#9aa6b5', p: '#9aa6b5' }), 168, 168, 1.5)}<g class="rain" style="opacity:.3">${drops}</g>${tubBack}${at(K.chick({ shadow: false }), 216, 292, .85, { cls: 'ck2' })}${tubFront}`,
        tap: s => { const r = q(s, '.rain'); r.style.opacity = 1; r.classList.add('waterfall'); clearTimeout(r._t); r._t = setTimeout(() => { r.classList.remove('waterfall'); r.style.opacity = .3; }, 1800); anim(q(s, '.ck2'), 'squish', 500); },
        sfx: 'swish', say: 'じゃー' },
      { text: 'ぶーぶー', bg: '#cfe6ee', svg: `<g opacity=".9">${K.clouds(2, 3)}</g>${K.miniTree(60, 284, 70, '#7fae6a', 0)}${K.miniTree(340, 284, 90, '#5f9460', 1)}${K.miniTree(300, 284, 54, '#7fae6a', 2)}${road}${puffs}${at(K.car({ c: '#e24b3b' }), 214, 236, 1.5, { cls: 'cr' })}`,
        tap: s => anim(q(s, '.cr'), 'drive', 1600), sfx: 'horn', say: 'ぶっぶー' },
      { text: 'ぽんっ', bg: '#c9e6c0', svg: `${floorB('#a9d29c', 330)}${kernels}${at(K.popcorn(), 200, 262, 1.7, { cls: 'pp' })}`,
        tap: s => { anim(q(s, '.pp'), 'squish', 500); qa(s, '.kn').forEach((k, i) => setTimeout(() => { k.style.opacity = 1; anim(k, 'appear', 700); }, i * 60)); }, sfx: 'pop', say: 'ぽんっ ぽんっ' },
      { text: 'とんとん\nだれかな？', bg: '#f3d6a8', svg: `${floorB('#d9b27e')}${mat}${at(K.F.animal('bear', { arms: ['down', 'wave'], mouth: 'open', shadow: false }), 200, Y(.9, 316), .9, { cls: 'br' })}${at(K.door({ c: '#d9604c' }), 200, 204, 1.25, { cls: 'dr2' })}${knock}`,
        tap: (s, n) => { if (n === 1) anim(q(s, '.dr2'), 'shake', 500); else if (n === 2) { stay(q(s, '.dr2'), 'swing'); q(s, '.knk').style.opacity = 0; setText(s, 'がちゃ\nくまさん！'); } else anim(q(s, '.br'), 'jump', 700); },
        sfx: n => n === 1 ? 'tap' : 'pop', say: n => n === 1 ? 'とんとん' : n === 2 ? 'がちゃ くまさん！' : 'こんにちは' },
      { text: 'どんどん', bg: '#d6cdee', svg: `${floorB('#b9aedb')}${at(K.F.animal('rabbit', { arms: 'clap', look: 1, mouth: 'open' }), 116, Y(1, 336), 1, { cls: 'rb' })}${at(K.drum({ c: '#e24b3b' }), 282, 292, 1.35, { cls: 'dm' })}`,
        tap: s => { anim(q(s, '.dm'), 'squish', 500); anim(q(s, '.rb'), 'clapping', 1300); }, sfx: 'boing', say: 'どん どん どん' },
      { text: 'ぱちぱち', bg: '#fbd2d9', svg: `${floorB('#f0aab8', 330)}<g transform="translate(200 190)">${K.sparkle(6, 150, '#fffaf0')}</g>${at(K.F.person('baby', { arms: 'clap', c: '#f2c230', eyes: 'happy', mouth: 'open' }), 200, Y(1.4, 352), 1.4, { cls: 'bb' })}`,
        tap: s => anim(q(s, '.bb'), 'clapping', 1300), sfx: 'sparkle', say: 'ぱちぱち ぱちぱち' },
      { text: 'ぴかっ', bg: '#2f3b6b', dark: true, svg: `${at(K.star({ r: 80, face: true }), 200, 206, 1.6, { cls: 'st' })}${[[62, 70, 14], [336, 84, 12], [70, 330, 12], [334, 326, 16], [120, 40, 7], [300, 30, 8]].map(([x, y, r]) => at(K.star({ r }), x, y, 1, { cls: 'twinkle' })).join('')}`,
        tap: s => anim(q(s, '.st'), 'glow', 1200), sfx: 'chime', say: 'ぴかっ' },
      { text: 'ころころ', bg: '#c6e2ec', svg: `${floorB('#9cc8d8')}${whoosh}${at(K.ball({ c: '#e24b3b' }), 120, 286, .9, { cls: 'bl' })}${at(K.F.animal('dog', { arms: 'up', look: -1, mouth: 'open' }), 296, Y(.95, 340), .95, { cls: 'dg' })}`,
        tap: s => { anim(q(s, '.bl'), 'roll', 1400); setTimeout(() => anim(q(s, '.dg'), 'jump', 700), 500); }, sfx: 'boing', say: 'ころころ' },
    ],
  });
}

// ===================== だれかな？（細い線） =====================
{
  const T = K.S, { piece, ell, rect } = T;
  const gr = K.ground('#9cc48a', 320);
  const bush = `${piece([[-72, 40], [-80, 8], [-58, -20], [-32, -28], [-10, -48], [24, -44], [40, -26], [66, -18], [80, 8], [72, 40]], '#8fbf78')}${[[-40, 4], [-6, -18], [26, 6], [50, 18], [-16, 22]].map(([x, y]) => ell(x, y, 7, 4, '#6f9d5c', { rim: false })).join('')}`;
  const box = `${rect(-62, -40, 124, 86, '#dba55c', { sharp: true })}${T.line('M0 -40 V46', '#b9823f', 3)}`;
  const lid = rect(-72, -22, 144, 46, '#c98f48', { sharp: true });
  const curtain = `${rect(-130, -98, 260, 12, '#a9774f')}<path class="o" d="M-116 -88 H116 V72 q-14.5 16 -29 0 t-29 0 t-29 0 t-29 0 t-29 0 t-29 0 t-29 0 t-29 0Z" fill="#e98570"/><g stroke="#c9604c" stroke-width="3" stroke-linecap="round">${[-87, -58, -29, 0, 29, 58, 87].map(x => `<path d="M${x} -82 V66"/>`).join('')}</g>`;
  const eggBottom = `<path class="o" d="M-60 0 L-40 -14 L-20 4 L0 -12 L20 4 L40 -14 L60 0 Q62 70 0 76 Q-62 70 -60 0Z" fill="#fbf3e0"/>`;
  const eggTop = `<path class="o" d="M-60 0 Q-60 -90 0 -92 Q60 -90 60 0 L40 -14 L20 4 L0 -12 L-20 4 L-40 -14Z" fill="#fbf3e0"/>${[[-22, -50, 6], [18, -62, 4], [26, -34, 5]].map(([x, y, r]) => ell(x, y, r, r, '#eadfc6', { rim: false })).join('')}`;
  const bigTree = `${piece([[-30, 150], [-26, 60], [-34, -60], [34, -60], [26, 60], [30, 150]], '#a9774f', { sharp: true })}${T.line('M-10 120 q-4 -40 2 -70 M12 60 q4 -40 -2 -80', '#8a5e3c', 3)}${ell(0, -130, 150, 96, '#8fbf78', { n: 18 })}${[[-80, -110], [-30, -150], [40, -120], [90, -150], [-10, -90], [70, -84], [-110, -150]].map(([x, y]) => ell(x, y, 9, 5, '#6f9d5c', { rim: false })).join('')}`;
  const reveal = (text, svg, hide, hideCls, who, say) => ({ text, svg,
    tap: (s, n) => { if (n === 1) { stay(q(s, hide), hideCls); setText(s, who); } else anim(q(s, '.who'), 'jump', 700); },
    sfx: n => n === 1 ? 'pop' : 'boing', say: n => n === 1 ? who.replace('\n', ' ') : say });
  EHON.add({
    id: 'dareka', shelf: 'hajimete', sky: 'day', title: 'だれかな？', style: 'thin', color: 'var(--paint-teal)', bg: '#efe3cf', coverBg: '#e6d6bd',
    cover: `${gr}${at(T.animal('rabbit', { arms: 'none' }), 190, Y(1.05, 330), 1.05)}${at(bush, 190, 286, 2)}<text x="296" y="150" font-size="110" font-weight="800" fill="#e98570" font-family="sans-serif">?</text>`,
    pages: [
      reveal('くさむらに\nだれかな？', `${gr}${at(T.animal('rabbit', { arms: ['down', 'wave'], mouth: 'open' }), 200, Y(1.05, 334), 1.05, { cls: 'who' })}${at(bush, 200, 286, 2, { cls: 'hd' })}`, '.hd', 'peek', 'ばあ！\nうさぎさん', 'ぴょんぴょん'),
      reveal('はこの なかに\nだれかな？', `${K.floor('#d9c4a4', 316)}<g class="who-wrap">${at(T.animal('cat', { arms: 'up', mouth: 'open' }), 200, 232, .95, { cls: 'who' })}</g>${at(box, 200, 286, 1.4)}${at(lid, 200, 198, 1.4, { cls: 'hd' })}`, '.hd', 'lift', 'ばあ！\nねこさん', 'にゃーん'),
      reveal('きの うしろに\nだれかな？', `${gr}${at(T.animal('bear', { arms: ['down', 'wave'], mouth: 'open' }), 200, Y(1.05, 338), 1.05, { cls: 'who' })}${at(bigTree, 200, 200, 1, { cls: 'hd' })}`, '.hd', 'slide', 'ばあ！\nくまさん', 'がおー'),
      reveal('カーテンの うしろ\nだれかな？', `${K.floor('#d9c4a4', 316)}${at(T.animal('elephant', { arms: 'up' }), 200, Y(1.1, 338), 1.1, { cls: 'who' })}${at(curtain, 200, 152, 1.15, { cls: 'hd' })}`, '.hd', 'lift', 'ばあ！\nぞうさん', 'ぱおーん'),
      { text: 'たまごの なかに\nだれかな？', svg: `${gr}${at(T.chick({ eyes: 'happy' }), 200, 252, .95, { cls: 'who' })}${at(eggBottom, 200, 256, 1.3, { cls: 'eb' })}${at(eggTop, 200, 256, 1.3, { cls: 'hd' })}`,
        tap: (s, n) => { if (n === 1) anim(q(s, '.eb'), 'wiggle', 800); else if (n === 2) { stay(q(s, '.hd'), 'lift'); setText(s, 'ぱりん！\nひよこさん'); } else anim(q(s, '.who'), 'jump', 700); },
        sfx: n => n === 1 ? 'tap' : 'pop', say: n => n === 1 ? 'ことこと' : n === 2 ? 'ぱりん！ ひよこさん' : 'ぴよぴよ' },
      { text: 'みーつけた！\nみんな いたね', svg: `${gr}${at(T.animal('elephant', { arms: 'up', look: 1 }), 62, Y(.6, 334), .6)}${at(T.animal('bear', { arms: 'up', mouth: 'open' }), 142, Y(.66, 342), .66)}${at(T.animal('rabbit', { arms: 'up', eyes: 'happy' }), 216, Y(.66, 346), .66)}${at(T.animal('cat', { arms: 'up', mouth: 'open', look: -1 }), 292, Y(.6, 342), .6)}${at(T.chick({ look: -1 }), 358, 318, .5)}`,
        tap: s => seq(qa(s, '.ch'), 'jump', 90, 700), sfx: 'fanfare', say: 'みーつけた！' },
    ],
  });
}

// ===================== まねっこ（細い線） =====================
{
  const T = K.S;
  const gr = K.ground('#c3dcab', 326);
  const one = (text, inner, s, cls, say, sfx = 'boing', ms = 900) => ({ text, svg: `${gr}${at(inner, 200, Y(s, 340), s, { cls: 'm' })}`,
    tap: s2 => anim(q(s2, '.m'), cls, ms), sfx, say });
  EHON.add({
    id: 'manekko', shelf: 'hajimete', sky: 'day', title: 'まねっこ できるかな', style: 'thin', color: 'var(--paint-blue)', bg: '#f5efe0', coverBg: '#f0e6cf',
    cover: `${gr}${at(T.animal('bear', { arms: 'up', mouth: 'open', look: 1 }), 122, Y(1, 340), 1)}${at(T.animal('rabbit', { arms: 'clap', eyes: 'happy', look: -1 }), 284, Y(.95, 340), .95)}`,
    pages: [
      one('くまさん\nばんざーい', T.animal('bear', { arms: 'up', mouth: 'open' }), 1.3, 'jump', 'ばんざーい！', 'boing', 700),
      one('うさぎさん\nぱちぱち', T.animal('rabbit', { arms: 'clap', eyes: 'happy', mouth: 'open' }), 1.25, 'clapping', 'ぱちぱち ぱちぱち', 'sparkle', 1300),
      one('ぞうさん\nくるりん', T.animal('elephant', { arms: 'out' }), 1.2, 'spin', 'くるりん', 'swish', 1000),
      one('かえるさん\nぴょーん', T.frog({ eyes: 'happy' }), 1.4, 'hop', 'ぴょーん', 'boing', 1200),
      one('ねこさん\nのびーっ', T.animal('cat', { arms: 'up', eyes: 'closed', mouth: 'open' }), 1.25, 'stretch', 'のびーっ', 'zoom', 1000),
      one('さるさん\nばいばい', T.animal('monkey', { arms: ['down', 'wave'], mouth: 'open' }), 1.25, 'waving', 'ばいばーい', 'chime', 1600),
      { text: 'みんなで\nぎゅーっ', svg: `${gr}<g class="hearts" style="opacity:0">${[[104, 84], [200, 52], [296, 84]].map(([x, y]) => at(T.heart('#e98570'), x, y, .6, { cls: 'ht' })).join('')}</g>${lean(at(T.animal('bear', { arms: ['down', 'hug'], eyes: 'happy', look: 1 }), 146, Y(1.05, 342), 1.05), 6, 146, 342)}${lean(at(T.animal('rabbit', { arms: ['hug', 'down'], eyes: 'happy', look: -1 }), 252, Y(1, 342), 1), -6, 252, 342)}`,
        tap: s => { seq(qa(s, '.ch:not(.ht)'), 'squish', 100, 500); const h = q(s, '.hearts'); h.style.opacity = 1; seq(qa(s, '.ht'), 'appear', 120, 700); }, sfx: 'chime', say: 'ぎゅーっ' },
    ],
  });
}

// ===================== もぐもぐ（太い線） =====================
{
  const T = K.S, { piece, ell, rect } = T;
  const WHITE = '#fbf6ea', LEAF = '#5f9a55';
  const table = `${rect(-30, 300, 460, 150, '#d39a5c')}${T.line('M-20 332 H420', '#b97f45', 4)}`;
  const plateAt = (x, y = 326, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${ell(0, 0, 66, 13, WHITE, { n: 14 })}</g>`;
  // たべもの（0,0 がまんなか、下が +46 くらい）
  const apple = `${T.line('M2 -34 q2 -14 10 -20', '#7a5236', 5)}${piece([[10, -44], [28, -58], [40, -48], [24, -38]], LEAF)}${piece([[0, -32], [22, -42], [44, -26], [48, 2], [36, 32], [14, 46], [0, 42], [-14, 46], [-36, 32], [-48, 2], [-44, -26], [-22, -42]], '#d9412f')}`;
  const banana = `${piece([[-54, -22], [-44, -30], [-30, 0], [0, 16], [30, 10], [50, -14], [60, -8], [46, 24], [8, 42], [-32, 28], [-52, 2]], '#f2c53a')}${rect(-56, -32, 9, 10, '#7a5236', { rim: false })}${T.line('M-40 -6 Q-16 26 40 14', '#d9a024', 3)}`;
  const berry = `${piece([[0, 48], [-30, 18], [-42, -12], [-26, -34], [0, -38], [26, -34], [42, -12], [30, 18]], '#d9412f')}${[[-18, -8], [0, 2], [18, -8], [-9, 20], [9, 20], [0, -20]].map(([x, y]) => ell(x, y, 2.4, 3.4, '#f6dc8a', { rim: false })).join('')}${piece([[0, -30], [-24, -40], [-12, -46], [0, -56], [12, -46], [24, -40]], LEAF)}`;
  const bread = `${piece([[-42, 46], [-42, -12], [-52, -28], [-34, -48], [0, -44], [34, -48], [52, -28], [42, -12], [42, 46]], '#c98b3c')}${piece([[-30, 36], [-30, -12], [-36, -26], [-24, -36], [0, -33], [24, -36], [36, -26], [30, -12], [30, 36]], '#f6e3b4', { rim: false })}`;
  const onigiri = T.onigiri();
  const eat = (text, eater, food, fy, fs, sound) => ({ text,
    svg: `${at(eater, 132, 258, 1.2, { cls: 'ea' })}${table}${plateAt(288)}${at(food, 288, fy, fs, { cls: 'fd' })}`,
    tap: (s, n) => {
      const f = q(s, '.fd'); anim(q(s, '.ea'), 'squish', 500);
      if (n === 1) f.classList.add('shrink1');
      else if (n === 2) { f.classList.remove('shrink1'); f.classList.add('shrink2'); }
      else if (n === 3) { stay(f, 'gone'); setText(s, 'ぜんぶ たべた\nおいしいね！'); }
      else anim(q(s, '.ea'), 'jump', 700);
    },
    sfx: n => n === 3 ? 'chime' : 'pop', say: n => n < 3 ? sound : n === 3 ? 'おいしいね！' : 'ごちそうさま' });
  const open = { mouth: 'open', arms: 'clap', look: 1 };
  const all = { arms: 'clap', eyes: 'happy' };
  const baby = o => T.person('baby', Object.assign({ c: '#f2c230' }, o));
  EHON.add({
    id: 'mogumogu', shelf: 'hajimete', sky: 'room', title: 'もぐもぐ おいしいね', style: 'thick', color: 'var(--paint-orange)', bg: '#f4e7d0', coverBg: '#efdcbc',
    cover: `${table}${plateAt(84, 322, .9)}${plateAt(200, 346, .9)}${plateAt(316, 322, .9)}${at(apple, 84, 276, .9)}${at(banana, 200, 310, .8)}${at(onigiri, 316, 280, .9)}`,
    pages: [
      eat('くまさん りんご\nしゃりしゃり', T.animal('bear', open), apple, 276, 1, 'しゃりしゃり'),
      eat('さるさん バナナ\nもぐもぐ', T.animal('monkey', open), banana, 288, .95, 'もぐもぐ'),
      eat('うさぎさん いちご\nぱくっ', T.animal('rabbit', open), berry, 276, 1, 'ぱくっ'),
      eat('いぬさん パン\nもぐもぐ', T.animal('dog', open), bread, 278, .95, 'もぐもぐ'),
      eat('あかちゃん おにぎり\nぱくぱく', baby(open), onigiri, 284, 1, 'ぱくぱく'),
      { text: 'ごちそうさまでした', svg: `${at(T.animal('bear', all), 48, 270, .66)}${at(T.animal('monkey', all), 124, 272, .64)}${at(baby(Object.assign({ mouth: 'open' }, all)), 200, 268, .7)}${at(T.animal('rabbit', all), 276, 272, .64)}${at(T.animal('dog', all), 352, 270, .66)}${table}${[48, 124, 200, 276, 352].map(x => plateAt(x, 338, .5)).join('')}`,
        tap: s => seq(qa(s, '.ch'), 'clapping', 80, 1300), sfx: 'fanfare', say: 'ごちそうさまでした' },
    ],
  });
}

// ===================== おやすみなさい（ちぎり絵） =====================
{
  const T = K.C, { piece, ell, rect } = T;
  const big = { amp: 3, step: 15 };
  const hill = (c, y = 300) => piece([[-20, y], [80, y - 34], [190, y - 22], [260, y + 2], [340, y + 8], [420, y - 16], [420, 430], [-20, 430]], c, big);
  const tuft = (c, y) => [40, 112, 300, 362].map((x, i) => piece([[x - 8, y + i % 2 * 30], [x, y - 18 + i % 2 * 30], [x + 8, y + i % 2 * 30]], c, { rim: false, amp: 1 })).join('');
  const nest = `${piece([[-76, -12], [76, -12], [62, 34], [0, 48], [-62, 34]], '#9a6b48')}${[[-58, 2, 116], [-48, 18, 96], [-30, 32, 60]].map(([x, y, w]) => rect(x, y, w, 4, '#7a5236', { rim: false, amp: 1.2 })).join('')}`;
  const branch = `${piece([[-20, 306], [150, 302], [300, 290], [420, 264], [420, 286], [300, 312], [150, 322], [-20, 330]], '#7a5236', big)}${[[60, 296, -30], [336, 268, -50], [376, 250, 20], [36, 334, 200]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${piece([[0, 0], [14, -12], [34, -10], [42, 0], [30, 11], [12, 10]], '#5f8a4a', { rimw: 2.5, amp: 1 })}</g>`).join('')}`;
  const sleepPage = (text, sv) => ({ text, svg: sv, tap: s => anim(q(s, '.sl'), 'nod', 900), sfx: 'down', say: 'おやすみ' });
  const dots = list => list.map(([x, y, r = 2.6]) => T.dot(x, y, r, '#f3e3a0')).join('');
  const stars = dots([[40, 60], [110, 30], [360, 40], [300, 110], [50, 150], [200, 24], [250, 70], [150, 96, 1.9], [340, 170, 1.9]]);
  const zz = (x, y) => K.zzz(x, y, '#f3ead0');
  const win = `${rect(-52, -58, 104, 104, '#34406e', { rimw: 6 })}${rect(-3, -58, 6, 104, T.PAPER, { rim: false, amp: 1 })}${rect(-52, -9, 104, 6, T.PAPER, { rim: false, amp: 1 })}${ell(26, -34, 13, 13, '#f3e3a0', { rim: false, amp: 1 })}${piece([[-66, -66], [-44, -66], [-50, 50], [-70, 50]], '#7d6fb0')}${piece([[66, -66], [44, -66], [50, 50], [70, 50]], '#7d6fb0')}${rect(-74, -74, 148, 9, '#7a5236', { rimw: 3 })}`;
  EHON.add({
    id: 'oyasumi', night: true, shelf: 'hajimete', sky: 'night', coverDark: true, title: 'おやすみなさい', style: 'chigiri', color: '#6d72a8', bg: '#3a3d63', coverBg: '#4a4f7a',
    cover: `${stars}${at(T.moon(), 292, 104, 1.15)}${hill('#3d4576', 300)}${at(T.animal('bear', { eyes: 'closed', arms: 'down' }), 150, Y(1.1, 338), 1.1)}${zz(218, 190)}`,
    pages: [
      { text: 'おひさま\nまた あした', svg: `${at(T.sun(), 206, 232, 1.5, { cls: 'sn' })}${hill('#565a8a', 286)}${at(T.tree('#3f5f58'), 66, 222, .8)}${at(T.tree('#3f5f58'), 338, 250, .62)}`,
        tap: s => stay(q(s, '.sn'), 'fall'), sfx: 'down', say: 'また あした' },
      sleepPage('ひよこさん\nおやすみ', `${dots([[330, 60, 3], [70, 90, 2.4], [250, 40, 2]])}${branch}${at(T.chick({ eyes: 'closed' }), 196, 228, 1.3, { cls: 'sl' })}${at(nest, 196, 288, 1.6)}${zz(270, 150)}`),
      sleepPage('うさぎさん\nおやすみ', `${dots([[60, 50, 3], [330, 80, 2.5], [250, 36, 2]])}${hill('#4f5690', 304)}${tuft('#3d4576', 350)}${at(T.animal('rabbit', { eyes: 'closed', arms: 'down' }), 190, Y(1.3, 350), 1.3, { cls: 'sl' })}${zz(268, 150)}`),
      sleepPage('ぞうさん\nおやすみ', `${dots([[50, 60, 3], [120, 30], [340, 50, 3], [300, 110], [220, 30, 2]])}${hill('#3d4576', 308)}${tuft('#2f3764', 352)}${at(T.animal('elephant', { eyes: 'closed', arms: 'down' }), 186, Y(1.25, 352), 1.25, { cls: 'sl' })}${zz(288, 146)}`),
      { text: 'おつきさま\nこんばんは', svg: `${stars}${at(T.moon({ face: true }), 200, 196, 2, { cls: 'mn' })}${[[70, 84], [334, 74], [60, 306], [340, 300], [316, 196]].map(([x, y], i) => at(T.star(14), x, y, 1, { cls: 'twinkle', style: `animation-delay:${i * .3}s` })).join('')}`,
        tap: s => anim(q(s, '.mn'), 'glow', 1200), sfx: 'sparkle', say: 'こんばんは' },
      { text: 'あかちゃんも\nおやすみなさい', svg: `${rect(-20, 318, 440, 112, '#3d4576', Object.assign({ rim: false }, big))}<g transform="translate(112 132)">${win}</g>${at(T.star(13), 300, 96, 1, { cls: 'twinkle' })}${at(T.star(10), 344, 150, 1, { cls: 'twinkle', style: 'animation-delay:.5s' })}<g transform="translate(200 300) scale(1.35)">${T.futon()}</g>${zz(150, 232)}`,
        tap: s => anim(q(s, '.sl'), 'nod', 900), sfx: 'sparkle', say: 'おやすみなさい' },
    ],
  });
}
})();
