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
      { text: 'とんとん\nだれかな？', bg: '#f3d6a8', svg: `${floorB('#d9b27e')}${mat}${at(K.animal('bear', { arms: ['down', 'wave'], mouth: 'open', shadow: false }), 200, Y(.9, 316), .9, { cls: 'br' })}${at(K.door({ c: '#d9604c' }), 200, 204, 1.25, { cls: 'dr2' })}${knock}`,
        tap: (s, n) => { if (n === 1) anim(q(s, '.dr2'), 'shake', 500); else if (n === 2) { stay(q(s, '.dr2'), 'swing'); q(s, '.knk').style.opacity = 0; setText(s, 'がちゃ\nくまさん！'); } else anim(q(s, '.br'), 'jump', 700); },
        sfx: n => n === 1 ? 'tap' : 'pop', say: n => n === 1 ? 'とんとん' : n === 2 ? 'がちゃ くまさん！' : 'こんにちは' },
      { text: 'どんどん', bg: '#d6cdee', svg: `${floorB('#b9aedb')}${at(K.animal('rabbit', { arms: 'clap', look: 1, mouth: 'open' }), 116, Y(1, 336), 1, { cls: 'rb' })}${at(K.drum({ c: '#e24b3b' }), 282, 292, 1.35, { cls: 'dm' })}`,
        tap: s => { anim(q(s, '.dm'), 'squish', 500); anim(q(s, '.rb'), 'clapping', 1300); }, sfx: 'boing', say: 'どん どん どん' },
      { text: 'ぱちぱち', bg: '#fbd2d9', svg: `${floorB('#f0aab8', 330)}<g transform="translate(200 190)">${K.sparkle(6, 150, '#fffaf0')}</g>${at(K.person('baby', { arms: 'clap', c: '#f2c230', eyes: 'happy', mouth: 'open' }), 200, Y(1.4, 352), 1.4, { cls: 'bb' })}`,
        tap: s => anim(q(s, '.bb'), 'clapping', 1300), sfx: 'sparkle', say: 'ぱちぱち ぱちぱち' },
      { text: 'ぴかっ', bg: '#2f3b6b', dark: true, svg: `${at(K.star({ r: 80, face: true }), 200, 206, 1.6, { cls: 'st' })}${[[62, 70, 14], [336, 84, 12], [70, 330, 12], [334, 326, 16], [120, 40, 7], [300, 30, 8]].map(([x, y, r]) => at(K.star({ r }), x, y, 1, { cls: 'twinkle' })).join('')}`,
        tap: s => anim(q(s, '.st'), 'glow', 1200), sfx: 'chime', say: 'ぴかっ' },
      { text: 'ころころ', bg: '#c6e2ec', svg: `${floorB('#9cc8d8')}${whoosh}${at(K.ball({ c: '#e24b3b' }), 120, 286, .9, { cls: 'bl' })}${at(K.animal('dog', { arms: 'up', look: -1, mouth: 'open' }), 296, Y(.95, 340), .95, { cls: 'dg' })}`,
        tap: s => { anim(q(s, '.bl'), 'roll', 1400); setTimeout(() => anim(q(s, '.dg'), 'jump', 700), 500); }, sfx: 'boing', say: 'ころころ' },
    ],
  });
}

// ===================== だれかな？ =====================
{
  const gr = K.ground('#9cc48a', 320);
  const curtain = `<rect class="o" x="-130" y="-98" width="260" height="12" rx="6" fill="#a9774f"/><path class="o" d="M-116 -88 H116 V72 q-14.5 16 -29 0 t-29 0 t-29 0 t-29 0 t-29 0 t-29 0 t-29 0 t-29 0Z" fill="#e98570"/><g stroke="#d9604c" stroke-width="5" stroke-linecap="round">${[-87, -58, -29, 0, 29, 58, 87].map(x => `<path d="M${x} -82 V66"/>`).join('')}</g>`;
  const eggBottom = `<path class="o" d="M-60 0 L-40 -14 L-20 4 L0 -12 L20 4 L40 -14 L60 0 Q62 70 0 76 Q-62 70 -60 0Z" fill="#fbf3e0"/>`;
  const eggTop = `<path class="o" d="M-60 0 Q-60 -90 0 -92 Q60 -90 60 0 L40 -14 L20 4 L0 -12 L-20 4 L-40 -14Z" fill="#fbf3e0"/><g fill="#eadfc6"><circle cx="-22" cy="-50" r="6"/><circle cx="18" cy="-62" r="4"/><circle cx="26" cy="-34" r="5"/></g>`;
  const bigTree = `<path class="o" d="M-30 150 C-26 60 -28 0 -34 -60 H34 C28 0 26 60 30 150Z" fill="#9a6b48"/><path d="M-10 120 q-4 -40 2 -70 M12 60 q4 -40 -2 -80" stroke="#7f5638" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse class="o" cx="0" cy="-130" rx="150" ry="96" fill="#7fae6a"/><g fill="#5f9460">${[[-80, -110], [-30, -150], [40, -120], [90, -150], [-10, -90], [70, -84], [-110, -150]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(-30 ${x} ${y})"/>`).join('')}</g>`;
  const reveal = (text, svg, hide, hideCls, who, say) => ({ text, svg,
    tap: (s, n) => { if (n === 1) { stay(q(s, hide), hideCls); setText(s, who); } else anim(q(s, '.who'), 'jump', 700); },
    sfx: n => n === 1 ? 'pop' : 'boing', say: n => n === 1 ? who.replace('\n', ' ') : say });
  const back = p => K.isRoom(p) ? '' : `${K.clouds(2, 3)}`;
  EHON.add({
    id: 'dareka', shelf: 'hajimete', sky: 'day', title: 'だれかな？', style: 'thin', paper: 'cloth', color: 'var(--paint-teal)', bg: '#efe3cf', coverBg: '#e6d6bd',
    cover: `${K.clouds(2, 3)}${gr}${at(K.animal('rabbit', { arms: 'none', shadow: false }), 190, Y(1.05, 330), 1.05)}${at(K.bush(), 190, 300, 1.75)}<text x="296" y="150" font-size="110" font-weight="800" fill="#e98570" font-family="sans-serif">?</text>`,
    pages: K.backdrop([
      reveal('くさむらに\nだれかな？', `${gr}${at(K.animal('rabbit', { arms: ['down', 'wave'], mouth: 'open' }), 200, Y(1.05, 334), 1.05, { cls: 'who' })}${at(K.bush(), 200, 300, 1.75, { cls: 'hd' })}`, '.hd', 'peek', 'ばあ！\nうさぎさん', 'ぴょんぴょん'),
      reveal('はこの なかに\nだれかな？', `${K.floor('#d9c4a4', 316)}<g transform="translate(326 92)">${K.picture({ c: '#e6eef2' })}</g><g transform="translate(84 110) scale(.8)">${K.windowFrame({ curtain: '#9cc4b8' })}</g>${at(K.rug({ c: '#9cc4b8' }), 200, 352, 1.2)}<g class="who-wrap">${at(K.animal('cat', { arms: 'up', mouth: 'open', shadow: false }), 200, 238, .95, { cls: 'who' })}</g>${at(K.box({ c: '#d79c52' }), 200, 286, 1.4)}${at(K.lid({ c: '#c58a44' }), 200, 206, 1.4, { cls: 'hd' })}`, '.hd', 'lift', 'ばあ！\nねこさん', 'にゃーん'),
      reveal('きの うしろに\nだれかな？', `${gr}${at(K.animal('bear', { arms: ['down', 'wave'], mouth: 'open' }), 200, Y(1.05, 338), 1.05, { cls: 'who' })}${at(bigTree, 200, 200, 1, { cls: 'hd' })}`, '.hd', 'slide', 'ばあ！\nくまさん', 'がおー'),
      reveal('カーテンの うしろ\nだれかな？', `${K.floor('#d9c4a4', 316)}${at(K.animal('elephant', { arms: 'up' }), 200, Y(1.1, 338), 1.1, { cls: 'who' })}${at(curtain, 200, 152, 1.15, { cls: 'hd' })}`, '.hd', 'lift', 'ばあ！\nぞうさん', 'ぱおーん'),
      { text: 'たまごの なかに\nだれかな？', svg: `${gr}<ellipse cx="200" cy="350" rx="92" ry="12" fill="rgba(60,40,20,.13)"/>${at(K.chick({ eyes: 'happy', shadow: false }), 200, 252, .95, { cls: 'who' })}${at(eggBottom, 200, 256, 1.3, { cls: 'eb' })}${at(eggTop, 200, 256, 1.3, { cls: 'hd' })}`,
        tap: (s, n) => { if (n === 1) anim(q(s, '.eb'), 'wiggle', 800); else if (n === 2) { stay(q(s, '.hd'), 'lift'); setText(s, 'ぱりん！\nひよこさん'); } else anim(q(s, '.who'), 'jump', 700); },
        sfx: n => n === 1 ? 'tap' : 'pop', say: n => n === 1 ? 'ことこと' : n === 2 ? 'ぱりん！ ひよこさん' : 'ぴよぴよ' },
      { text: 'みーつけた！\nみんな いたね', svg: `${gr}${at(K.animal('elephant', { arms: 'up', look: 1 }), 62, Y(.6, 334), .6)}${at(K.animal('bear', { arms: 'up', mouth: 'open' }), 142, Y(.66, 342), .66)}${at(K.animal('rabbit', { arms: 'up', eyes: 'happy' }), 216, Y(.66, 346), .66)}${at(K.animal('cat', { arms: 'up', mouth: 'open', look: -1 }), 292, Y(.6, 342), .6)}${at(K.chick({ look: -1 }), 358, 326, .5)}`,
        tap: s => seq(qa(s, '.ch'), 'jump', 90, 700), sfx: 'fanfare', say: 'みーつけた！' },
    ], back),
  });
}

// ===================== まねっこ =====================
{
  const gr = K.ground('#c3dcab', 326);
  const one = (text, bg, inner, s, cls, say, sfx = 'boing', ms = 900) => ({ text, bg, svg: `${gr}${at(inner, 200, Y(s, 340), s, { cls: 'm' })}`,
    tap: s2 => anim(q(s2, '.m'), cls, ms), sfx, say });
  const back = `${K.clouds(2, 5)}${K.birds(270, 56)}`;
  EHON.add({
    id: 'manekko', shelf: 'hajimete', sky: 'day', title: 'まねっこ できるかな', style: 'thin', paper: 'paper', color: 'var(--paint-blue)', bg: '#f5efe0', coverBg: '#f0e6cf',
    cover: `${back}${gr}${at(K.animal('bear', { arms: 'up', mouth: 'open', look: 1 }), 122, Y(1, 340), 1)}${at(K.animal('rabbit', { arms: 'clap', eyes: 'happy', look: -1 }), 284, Y(.95, 340), .95)}`,
    pages: K.backdrop([
      one('くまさん\nばんざーい', '#f8ecd6', K.animal('bear', { arms: 'up', mouth: 'open' }), 1.3, 'jump', 'ばんざーい！', 'boing', 700),
      one('うさぎさん\nぱちぱち', '#f6e4e8', K.animal('rabbit', { arms: 'clap', eyes: 'happy', mouth: 'open' }), 1.25, 'clapping', 'ぱちぱち ぱちぱち', 'sparkle', 1300),
      one('ぞうさん\nくるりん', '#e3e9f3', K.animal('elephant', { arms: 'out' }), 1.2, 'spin', 'くるりん', 'swish', 1000),
      { text: 'かえるさん\nぴょーん', bg: '#e6f0dc', svg: `${gr}${at(K.frog({ eyes: 'happy' }), 180, 262, 1.5, { cls: 'm' })}`,
        tap: s => anim(q(s, '.m'), 'hop', 1200), sfx: 'boing', say: 'ぴょーん' },
      one('ねこさん\nのびーっ', '#f8ead6', K.animal('cat', { arms: 'up', eyes: 'closed', mouth: 'open' }), 1.25, 'stretch', 'のびーっ', 'zoom', 1000),
      one('さるさん\nばいばい', '#efe4d6', K.animal('monkey', { arms: ['down', 'wave'], mouth: 'open' }), 1.25, 'waving', 'ばいばーい', 'chime', 1600),
      { text: 'みんなで\nぎゅーっ', bg: '#f8e2e0', svg: `${gr}<g class="hearts" style="opacity:0">${[[104, 84], [200, 52], [296, 84]].map(([x, y]) => at(K.heart({ c: '#e98570' }), x, y, .42, { cls: 'ht' })).join('')}</g>${lean(at(K.animal('bear', { arms: ['down', 'hug'], eyes: 'happy', look: 1 }), 146, Y(1.05, 342), 1.05), 6, 146, 342)}${lean(at(K.animal('rabbit', { arms: ['hug', 'down'], eyes: 'happy', look: -1 }), 252, Y(1, 342), 1), -6, 252, 342)}`,
        tap: s => { seq(qa(s, '.ch:not(.ht)'), 'squish', 100, 500); const h = q(s, '.hearts'); h.style.opacity = 1; seq(qa(s, '.ht'), 'appear', 120, 700); }, sfx: 'chime', say: 'ぎゅーっ' },
    ], back),
  });
}

// ===================== もぐもぐ =====================
{
  const table = `<rect x="-20" y="300" width="440" height="120" fill="#c99a6a"/><path d="M-20 300 H420" stroke="#a9774f" stroke-width="6"/><path d="M-20 322 H420 M-20 372 H420" stroke="#b98a5c" stroke-width="3"/>`;
  const plateAt = (x, y = 326, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${K.plate()}</g>`;
  const eat = (text, bg, eater, food, fy, fs, sound) => ({ text, bg,
    svg: `${at(eater, 132, 258, 1.2, { cls: 'ea' })}${table}${plateAt(288)}${at(food, 288, fy, fs, { cls: 'fd' })}`,
    tap: (s, n) => {
      const f = q(s, '.fd'); anim(q(s, '.ea'), 'squish', 500);
      if (n === 1) f.classList.add('shrink1');
      else if (n === 2) { f.classList.remove('shrink1'); f.classList.add('shrink2'); }
      else if (n === 3) { stay(f, 'gone'); setText(s, 'ぜんぶ たべた\nおいしいね！'); }
      else anim(q(s, '.ea'), 'jump', 700);
    },
    sfx: n => n === 3 ? 'chime' : 'pop', say: n => n < 3 ? sound : n === 3 ? 'おいしいね！' : 'ごちそうさま' });
  const open = { mouth: 'open', arms: 'clap', look: 1, shadow: false };
  const wall = `<g transform="translate(300 118) scale(.9)">${K.windowFrame({ curtain: '#e9a99a' })}</g><g transform="translate(56 70)">${K.picture()}</g>`;
  const all = { arms: 'clap', eyes: 'happy', shadow: false };
  EHON.add({
    id: 'mogumogu', shelf: 'hajimete', sky: 'room', title: 'もぐもぐ おいしいね', style: 'thick', paper: 'paper', color: 'var(--paint-orange)', bg: '#f4e7d0', coverBg: '#efdcbc',
    cover: `${wall}${table}${plateAt(72, 330, .9)}${plateAt(176, 344, .9)}${plateAt(276, 330, .9)}${plateAt(352, 348, .8)}${at(K.apple(), 72, 290, .85)}${at(K.banana(), 176, 318, .7)}${at(K.onigiri(), 276, 290, .85)}${at(K.strawberry(), 352, 316, .62)}`,
    pages: K.backdrop([
      eat('くまさん りんご\nしゃりしゃり', '#f6e2cf', K.animal('bear', open), K.apple(), 276, 1, 'しゃりしゃり'),
      eat('さるさん バナナ\nもぐもぐ', '#f6efc8', K.animal('monkey', open), K.banana(), 288, .95, 'もぐもぐ'),
      eat('うさぎさん いちご\nぱくっ', '#f6dde0', K.animal('rabbit', open), K.strawberry(), 276, 1, 'ぱくっ'),
      eat('いぬさん パン\nもぐもぐ', '#efe4d2', K.animal('dog', open), K.bread(), 280, .95, 'もぐもぐ'),
      eat('あかちゃん おにぎり\nぱくぱく', '#e8efdc', K.person('baby', Object.assign({ c: '#f2c230' }, open)), K.onigiri(), 278, 1, 'ぱくぱく'),
      { text: 'ごちそうさまでした', bg: '#f4e7d0', svg: `${at(K.animal('bear', all), 48, 270, .66)}${at(K.animal('monkey', all), 124, 272, .64)}${at(K.person('baby', Object.assign({ c: '#f2c230', mouth: 'open' }, all)), 200, 268, .7)}${at(K.animal('rabbit', all), 276, 272, .64)}${at(K.animal('dog', all), 352, 270, .66)}${table}${[48, 124, 200, 276, 352].map(x => plateAt(x, 338, .5)).join('')}`,
        tap: s => seq(qa(s, '.ch'), 'clapping', 80, 1300), sfx: 'fanfare', say: 'ごちそうさまでした' },
    ], wall),
  });
}

// ===================== おやすみなさい =====================
{
  const hill = (c, y = 300) => `<path d="M-20 ${y} C80 ${y - 46} 180 ${y - 30} 230 ${y - 6} C300 ${y + 18} 370 ${y + 4} 420 ${y - 20} V420 H-20Z" fill="${c}"/><path d="M-20 ${y + 60} C100 ${y + 30} 240 ${y + 44} 420 ${y + 70} V420 H-20Z" fill="${K.tint(c, -.08)}"/>`;
  const nest = `<path class="o" d="M-74 -12 Q0 10 74 -12 Q70 42 0 48 Q-70 42 -74 -12Z" fill="#b98a5c"/><path d="M-62 6 Q0 24 62 6 M-52 24 Q0 38 52 24 M-40 -2 l10 14 M0 4 l8 14 M34 0 l6 12" stroke="#8f6a4c" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const branch = `<path d="M-20 318 C80 318 180 300 300 300 C340 300 380 290 420 276" stroke="#8f6a4c" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M300 300 C320 270 350 250 372 246" stroke="#8f6a4c" stroke-width="10" fill="none" stroke-linecap="round"/>${[[60, 300, -30], [336, 262, -50], [372, 240, 20], [36, 330, 200], [386, 292, 140]].map(([x, y, r]) => `<path class="o" d="M0 0 C10 -18 34 -18 42 0 C34 16 10 16 0 0Z" fill="#7fae6a" transform="translate(${x} ${y}) rotate(${r})"/>`).join('')}`;
  const grass = (c, y) => `<g stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round">${[40, 110, 300, 360].map((x, i) => `<path d="M${x - 6} ${y + i % 2 * 30} q1 -10 -3 -15 M${x} ${y + i % 2 * 30} v-18 M${x + 6} ${y + i % 2 * 30} q-1 -10 3 -15"/>`).join('')}</g>`;
  const sleepPage = (text, bg, sky, sv, dark) => ({ text, bg, dark, sky, svg: sv,
    tap: s => anim(q(s, '.sl'), 'nod', 900), sfx: 'down', say: 'おやすみ' });
  const dots = (list, c = '#f3e3a0') => list.map(([x, y, r = 2.5]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const stars = dots([[40, 60], [110, 30], [360, 40], [300, 110], [50, 150], [200, 24], [250, 70], [150, 96, 1.8], [340, 170, 1.8]]);
  const nightRoom = `<rect x="-20" y="-20" width="440" height="440" fill="#3f4a80"/><rect x="-20" y="318" width="440" height="110" fill="#565a8a"/><path d="M-20 318 H420" stroke="#33416b" stroke-width="5"/>`;
  EHON.add({
    id: 'oyasumi', night: true, shelf: 'hajimete', sky: 'night', coverDark: true, title: 'おやすみなさい', style: 'torn', paper: 'paper', color: '#6d72a8', bg: '#3a3d63', coverBg: '#4a4f7a',
    cover: `${stars}${at(K.moon(), 290, 104, 1.15)}${hill('#5f6a96', 300)}${at(K.animal('bear', { eyes: 'closed', arms: 'down', mouth: 'none', shadow: false }), 150, Y(1, 334), 1)}${K.zzz(214, 196, '#f3ead0')}`,
    pages: [
      { text: 'おひさま\nまた あした', bg: '#f3d6b4', sky: 'dusk', svg: `${K.birds(70, 70, '#8a5a4a')}${at(K.sun({ c: '#f2994e', r: '#ee7f4a' }), 206, 236, 1.7, { cls: 'sn' })}${hill('#c9a877', 286)}${K.miniTree(70, 276, 64, '#a98a5c', 1)}${K.miniTree(330, 292, 50, '#b0905f', 0)}`,
        tap: s => stay(q(s, '.sn'), 'fall'), sfx: 'down', say: 'また あした' },
      sleepPage('ひよこさん\nおやすみ', '#e2c8cc', 'linear-gradient(#e6b3a6, #f3d2c2)', `${dots([[330, 60, 3]], '#fffaf0')}${branch}${at(K.chick({ eyes: 'closed', shadow: false }), 196, 222, 1.2, { cls: 'sl' })}${at(nest, 196, 284, 1.6)}${K.zzz(270, 150, '#f3ead0')}`),
      sleepPage('うさぎさん\nおやすみ', '#bdb4d0', 'linear-gradient(#b3a4cc, #d9c6d8)', `${dots([[60, 50, 3], [330, 80, 2.5], [250, 36, 2]], '#fffaf0')}${hill('#9d97b6', 304)}${grass('#857fa3', 340)}${at(K.animal('rabbit', { eyes: 'closed', arms: 'down', mouth: 'none' }), 190, Y(1.25, 346), 1.25, { cls: 'sl' })}${K.zzz(268, 150, '#f3ead0')}`),
      sleepPage('ぞうさん\nおやすみ', '#9a9cc4', 'linear-gradient(#7c84b8, #a9a8cf)', `${dots([[50, 60, 3], [120, 30], [340, 50, 3], [300, 110], [220, 30, 2]], '#fffaf0')}${hill('#7d80aa', 308)}${grass('#676a95', 344)}${at(K.animal('elephant', { eyes: 'closed', arms: 'down', mouth: 'none' }), 190, Y(1.2, 348), 1.2, { cls: 'sl' })}${K.zzz(284, 146, '#f3ead0')}`),
      { text: 'おつきさま\nこんばんは', bg: '#4a4f7a', dark: true, svg: `${stars}${at(K.moon({ face: true }), 200, 196, 2, { cls: 'mn' })}${[[70, 84], [334, 74], [60, 306], [340, 300], [300, 200]].map(([x, y], i) => at(K.star({ r: 13, c: '#f3e3a0' }), x, y, 1, { cls: 'twinkle', style: `animation-delay:${i * .3}s` })).join('')}`,
        tap: s => anim(q(s, '.mn'), 'glow', 1200), sfx: 'sparkle', say: 'こんばんは' },
      { text: 'あかちゃんも\nおやすみなさい', bg: '#3a3d63', dark: true, svg: `${nightRoom}<g transform="translate(110 120) scale(1.05)">${K.windowFrame({ night: true, curtain: '#8f86c0' })}</g>${at(K.star({ r: 12, c: '#f3e3a0' }), 300, 96, 1, { cls: 'twinkle' })}${at(K.star({ r: 9, c: '#f3e3a0' }), 340, 150, 1, { cls: 'twinkle', style: 'animation-delay:.5s' })}${at(K.rug({ c: '#7f86b8', rx: 150 }), 200, 372, 1)}<g transform="translate(200 282) scale(1.4)">${K.inBed(K.person('baby', { eyes: 'closed', arms: 'none', mouth: 'none', c: '#f2c230', shadow: false }), { c: '#a5c8e2', dot: true })}</g>${K.zzz(150, 216, '#f3ead0')}`,
        tap: s => anim(q(s, '.sl'), 'nod', 900), sfx: 'sparkle', say: 'おやすみなさい' },
    ],
  });
}
})();
