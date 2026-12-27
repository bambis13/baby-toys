// はじめての えほん 5さつ（1さいに人気の絵本の「雰囲気」をまねた、オリジナルのお話）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x), qa = (s, x) => [...s.querySelectorAll(x)];
const seq = (els, cls, gap = 160, ms) => els.forEach((e, i) => setTimeout(() => anim(e, cls, ms), i * gap));
const Y = (s, g = 310) => g - 88 * s;

// ===================== おとの えほん（くっきり） =====================
{
  const floorB = (c) => `<rect x="-20" y="320" width="440" height="100" fill="${c}"/>`;
  const drops = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${175 + (i % 3) * 25} ${170 + Math.floor(i / 3) * 34})"><g class="dr" style="animation-delay:${(i * .13).toFixed(2)}s">${K.drop({ c: '#5aa0d8' })}</g></g>`).join('');
  const kernels = [[-90, -60], [80, -80], [-40, -120], [110, -10], [-110, 10], [30, -140]].map(([x, y], i) => `<g transform="translate(${200 + x} ${230 + y})"><g class="kn ch" style="opacity:0"><circle class="o" r="16" fill="#fbf3d8"/></g></g>`).join('');
  const back = '';
  EHON.add({
    id: 'oto', shelf: 'hajimete', sky: 'page', title: 'おとの えほん', style: 'bold', color: 'var(--paint-yellow)', bg: '#fbe9a8', coverBg: '#f7d86c',
    cover: `${at(K.drum(), 140, 250, 1.3)}${at(K.car({ c: '#3f78c4' }), 270, 140, .9)}${at(K.star({ r: 30 }), 320, 290, 1)}`,
    pages: K.backdrop([
      { text: 'じゃー', bg: '#bfe3f2', svg: `${at(K.shower({ c: '#9aa6b5', p: '#9aa6b5' }), 190, 160, 1.4)}<g class="rain" style="opacity:.25">${drops}</g>${floorB('#f2f2f2')}${at(K.chick(), 200, 320, .6, { cls: 'ck2' })}`,
        tap: s => { const r = q(s, '.rain'); r.style.opacity = 1; r.classList.add('waterfall'); clearTimeout(r._t); r._t = setTimeout(() => { r.classList.remove('waterfall'); r.style.opacity = .25; }, 1800); anim(q(s, '.ck2'), 'squish', 500); },
        sfx: 'swish', say: 'じゃー' },
      { text: 'ぶーぶー', bg: '#f7c9b9', svg: `<rect x="-20" y="270" width="440" height="80" fill="#6f6a66"/><path d="M0 310 H400" stroke="#fff" stroke-width="7" stroke-dasharray="30 24"/>${at(K.car({ c: '#3f78c4' }), 200, 240, 1.3, { cls: 'cr' })}`,
        tap: s => anim(q(s, '.cr'), 'drive', 1600), sfx: 'horn', say: 'ぶっぶー' },
      { text: 'ぽんっ', bg: '#c9e6c0', svg: `${kernels}${at(K.popcorn(), 200, 250, 1.4, { cls: 'pp' })}`,
        tap: s => { anim(q(s, '.pp'), 'squish', 500); qa(s, '.kn').forEach((k, i) => setTimeout(() => { k.style.opacity = 1; anim(k, 'appear', 700); }, i * 60)); }, sfx: 'pop', say: 'ぽんっ ぽんっ' },
      { text: 'とんとん\nだれかな？', bg: '#f3d6a8', svg: `${floorB('#c9a77a')}${at(K.animal('bear', { arms: 'wave' }), 200, Y(.95, 320), .95, { cls: 'br' })}${at(K.door({ c: '#c0503c' }), 200, 220, 1.1, { cls: 'dr2' })}`,
        tap: (s, n) => { if (n === 1) anim(q(s, '.dr2'), 'shake', 500); else if (n === 2) { stay(q(s, '.dr2'), 'peek'); setText(s, 'がちゃ\nくまさん！'); } else anim(q(s, '.br'), 'jump', 700); },
        sfx: n => n === 1 ? 'tap' : 'pop', say: n => n === 1 ? 'とんとん' : n === 2 ? 'がちゃ くまさん！' : 'こんにちは' },
      { text: 'どんどん', bg: '#d6cdee', svg: `${floorB('#b9aedb')}${at(K.animal('rabbit', { arms: 'clap', c: '#fbf8f0' }), 120, Y(.8, 330), .8, { cls: 'rb' })}${at(K.drum({ c: '#e24b3b' }), 270, 270, 1.2, { cls: 'dm' })}`,
        tap: s => { anim(q(s, '.dm'), 'squish', 500); anim(q(s, '.rb'), 'clapping', 1300); }, sfx: 'boing', say: 'どん どん どん' },
      { text: 'ぱちぱち', bg: '#fbd2d9', svg: `${floorB('#f0aab8')}${at(K.person('baby', { arms: 'clap', c: '#f2c230' }), 200, Y(1.1, 330), 1.1, { cls: 'bb' })}`,
        tap: s => anim(q(s, '.bb'), 'clapping', 1300), sfx: 'sparkle', say: 'ぱちぱち ぱちぱち' },
      { text: 'ぴかっ', bg: '#2f3b6b', dark: true, svg: `${at(K.star({ r: 80, face: true }), 200, 200, 1.4, { cls: 'st' })}${[[70, 80], [330, 90], [80, 320], [330, 320]].map(([x, y]) => at(K.star({ r: 12 }), x, y, 1, { cls: 'twinkle' })).join('')}`,
        tap: s => anim(q(s, '.st'), 'glow', 1200), sfx: 'chime', say: 'ぴかっ' },
      { text: 'ころころ', bg: '#c6e2ec', svg: `${floorB('#9cc8d8')}${at(K.ball({ c: '#e24b3b' }), 140, 276, 1, { cls: 'bl' })}${at(K.animal('dog', { arms: 'up' }), 320, Y(.6, 330), .6, { cls: 'dg' })}`,
        tap: s => { anim(q(s, '.bl'), 'roll', 1400); setTimeout(() => anim(q(s, '.dg'), 'jump', 700), 500); }, sfx: 'boing', say: 'ころころ' },
    ], back),
  });
}

// ===================== だれかな？（フェルト） =====================
{
  const gr = K.ground('#9cc48a', 320);
  const curtain = `<rect class="o" x="-110" y="-120" width="220" height="230" rx="8" fill="#d97a6a"/><g stroke="rgba(0,0,0,.12)" stroke-width="5">${[-70, -30, 10, 50, 90].map(x => `<path d="M${x} -116 V106"/>`).join('')}</g>`;
  const eggBottom = `<path class="o" d="M-60 0 L-40 -14 L-20 4 L0 -12 L20 4 L40 -14 L60 0 Q62 70 0 76 Q-62 70 -60 0Z" fill="#fbf3e0"/>`;
  const eggTop = `<path class="o" d="M-60 0 Q-60 -90 0 -92 Q60 -90 60 0 L40 -14 L20 4 L0 -12 L-20 4 L-40 -14Z" fill="#fbf3e0"/>`;
  const reveal = (text, svg, hide, hideCls, who, say) => ({ text, svg,
    tap: (s, n) => { if (n === 1) { stay(q(s, hide), hideCls); setText(s, who); } else anim(q(s, '.who'), 'jump', 700); },
    sfx: n => n === 1 ? 'pop' : 'boing', say: n => n === 1 ? who.replace('\n', ' ') : say });
  const back = p => K.isRoom(p) ? `<g transform="translate(320 140) scale(.9)">${K.picture({ c: '#e6eef2' })}</g>` : `${K.clouds(2, 3)}${K.farTrees(300, '#9cc48a', 5, 4)}`;
  EHON.add({
    id: 'dareka', shelf: 'hajimete', sky: 'day', title: 'だれかな？', style: 'felt', paper: 'cloth', color: 'var(--paint-teal)', bg: '#efe3cf', coverBg: '#e6d6bd',
    cover: `${gr}${at(K.animal('rabbit', { arms: 'none' }), 200, 260, .9)}${at(K.bush(), 200, 290, 1.5)}<text x="300" y="120" font-size="80" font-weight="800" fill="#d97a6a" font-family="sans-serif">?</text>`,
    pages: K.backdrop([
      reveal('くさむらに\nだれかな？', `${gr}${at(K.animal('rabbit', { arms: 'wave' }), 200, 250, .9, { cls: 'who' })}${at(K.bush(), 200, 290, 1.6, { cls: 'hd' })}`, '.hd', 'peek', 'ばあ！\nうさぎさん', 'ぴょんぴょん'),
      reveal('はこの なかに\nだれかな？', `${K.floor('#d9c4a4', 320)}<g class="who-wrap">${at(K.animal('cat', { arms: 'up' }), 200, 230, .8, { cls: 'who' })}</g>${at(K.box({ c: '#c98f4a' }), 200, 280, 1.2)}${at(K.lid({ c: '#b07a3a' }), 200, 216, 1.2, { cls: 'hd' })}`, '.hd', 'lift', 'ばあ！\nねこさん', 'にゃーん'),
      reveal('きの うしろに\nだれかな？', `${gr}${at(K.animal('bear', { arms: 'wave' }), 200, Y(.85, 320), .85, { cls: 'who' })}<g class="hd">${at(K.tree({ r: 80, c: '#7aa86e' }), 200, 230, 1.15)}</g>`, '.hd', 'peek', 'ばあ！\nくまさん', 'がおー'),
      reveal('カーテンの うしろ\nだれかな？', `${K.floor('#d9c4a4', 320)}${at(K.animal('elephant', { arms: 'up' }), 200, Y(.95, 320), .95, { cls: 'who' })}${at(curtain, 200, 210, 1.05, { cls: 'hd' })}`, '.hd', 'lift', 'ばあ！\nぞうさん', 'ぱおーん'),
      { text: 'たまごの なかに\nだれかな？', svg: `${gr}${at(K.chick({ eyes: 'happy' }), 200, 230, .8, { cls: 'who' })}${at(eggBottom, 200, 260, 1.2, { cls: 'eb' })}${at(eggTop, 200, 260, 1.2, { cls: 'hd' })}`,
        tap: (s, n) => { if (n === 1) anim(q(s, '.eb'), 'wiggle', 800); else if (n === 2) { stay(q(s, '.hd'), 'lift'); setText(s, 'ぱりん！\nひよこさん'); } else anim(q(s, '.who'), 'jump', 700); },
        sfx: n => n === 1 ? 'tap' : 'pop', say: n => n === 1 ? 'ことこと' : n === 2 ? 'ぱりん！ ひよこさん' : 'ぴよぴよ' },
      { text: 'みーつけた！\nみんな いたね', svg: `${gr}${at(K.animal('elephant', { arms: 'up' }), 80, Y(.6, 330), .6)}${at(K.animal('bear', { arms: 'up' }), 170, Y(.55, 340), .55)}${at(K.animal('rabbit', { arms: 'up' }), 250, Y(.5, 345), .5)}${at(K.animal('cat', { arms: 'up' }), 330, Y(.45, 345), .45)}${at(K.chick(), 200, 120, .5)}`,
        tap: s => seq(qa(s, '.ch'), 'jump', 90, 700), sfx: 'fanfare', say: 'みーつけた！' },
    ], back),
  });
}

// ===================== まねっこ（クレヨン） =====================
{
  const gr = K.ground('#cfe3b8', 330);
  const one = (text, bg, inner, s, cls, say, sfx = 'boing', ms = 900) => ({ text, bg, svg: `${gr}${at(inner, 200, Y(s, 330), s, { cls: 'm' })}`,
    tap: s2 => anim(q(s2, '.m'), cls, ms), sfx, say });
  const back = `${K.clouds(2, 5)}${K.farTrees(312, '#bcd8a4', 6, 6)}${K.birds(270, 56)}`;
  EHON.add({
    id: 'manekko', shelf: 'hajimete', sky: 'day', title: 'まねっこ できるかな', style: 'crayon', paper: 'paper', color: 'var(--paint-blue)', bg: '#f5efe0', coverBg: '#f0e6cf',
    cover: `${gr}${at(K.animal('bear', { arms: 'up' }), 130, Y(.75, 330), .75)}${at(K.animal('rabbit', { arms: 'clap' }), 280, Y(.7, 330), .7)}`,
    pages: K.backdrop([
      one('くまさん\nばんざーい', '#f8ecd6', K.animal('bear', { arms: 'up', mouth: 'open' }), 1, 'jump', 'ばんざーい！', 'boing', 700),
      one('うさぎさん\nぱちぱち', '#f6e4e8', K.animal('rabbit', { arms: 'clap', eyes: 'happy' }), .95, 'clapping', 'ぱちぱち ぱちぱち', 'sparkle', 1300),
      one('ぞうさん\nくるりん', '#e3e9f3', K.animal('elephant', { arms: 'out' }), .95, 'spin', 'くるりん', 'swish', 1000),
      { text: 'かえるさん\nぴょーん', bg: '#e6f0dc', svg: `${gr}${at(K.frog({ eyes: 'happy' }), 160, 280, 1.1, { cls: 'm' })}`,
        tap: s => anim(q(s, '.m'), 'hop', 1200), sfx: 'boing', say: 'ぴょーん' },
      one('ねこさん\nのびーっ', '#f8ead6', K.animal('cat', { arms: 'up', eyes: 'closed', mouth: 'open' }), .95, 'stretch', 'のびーっ', 'zoom', 1000),
      one('さるさん\nばいばい', '#efe4d6', K.animal('monkey', { arms: ['down', 'wave'] }), .95, 'waving', 'ばいばーい', 'chime', 1600),
      { text: 'みんなで\nぎゅーっ', bg: '#f8e2e0', svg: `${gr}<g class="hearts" style="opacity:0">${[[110, 90], [200, 60], [290, 90]].map(([x, y]) => at(K.heart({ c: '#e0846f' }), x, y, .35, { cls: 'ht' })).join('')}</g>${at(K.animal('bear', { arms: 'hug' }), 120, Y(.8, 330), .8)}${at(K.animal('rabbit', { arms: 'hug', eyes: 'happy' }), 280, Y(.8, 330), .8)}`,
        tap: s => { seq(qa(s, '.ch:not(.ht)'), 'squish', 100, 500); const h = q(s, '.hearts'); h.style.opacity = 1; seq(qa(s, '.ht'), 'appear', 120, 700); }, sfx: 'chime', say: 'ぎゅーっ' },
    ], back),
  });
}

// ===================== もぐもぐ（きりえ） =====================
{
  const table = `<rect x="-20" y="300" width="440" height="120" fill="#c99a6a"/><path d="M-20 300 H420" stroke="#a87a4a" stroke-width="6"/>`;
  const eat = (text, bg, eater, food, fx, fy, fs, sound) => ({ text, bg,
    svg: `${table}${at(eater, 140, Y(.95, 330), .95, { cls: 'ea' })}${at(food, fx, fy, fs, { cls: 'fd' })}`,
    tap: (s, n) => {
      const f = q(s, '.fd'); anim(q(s, '.ea'), 'squish', 500);
      if (n === 1) f.classList.add('shrink1');
      else if (n === 2) { f.classList.remove('shrink1'); f.classList.add('shrink2'); }
      else if (n === 3) { stay(f, 'gone'); setText(s, 'ぜんぶ たべた\nおいしいね！'); }
      else anim(q(s, '.ea'), 'jump', 700);
    },
    sfx: n => n === 3 ? 'chime' : 'pop', say: n => n < 3 ? sound : n === 3 ? 'おいしいね！' : 'ごちそうさま' });
  const open = { mouth: 'open', arms: 'clap' };
  const back = `<rect x="-20" y="236" width="440" height="64" fill="#f3e0c4"/><g transform="translate(290 140) scale(.85)">${K.windowFrame({ curtain: '#e8b9a8' })}</g><g transform="translate(80 120)">${K.picture()}</g>`;
  EHON.add({
    id: 'mogumogu', shelf: 'hajimete', sky: 'room', title: 'もぐもぐ おいしいね', style: 'collage', paper: 'paper', color: 'var(--paint-orange)', bg: '#f4e7d0', coverBg: '#efdcbc',
    cover: `${table}${at(K.apple(), 100, 260, .8)}${at(K.banana(), 220, 280, .7)}${at(K.strawberry(), 320, 260, .7)}${at(K.onigiri({ face: true }), 200, 140, .9)}`,
    pages: K.backdrop([
      eat('くまさん りんご\nしゃりしゃり', '#f6e2cf', K.animal('bear', open), K.apple(), 280, 270, .9, 'しゃりしゃり'),
      eat('さるさん バナナ\nもぐもぐ', '#f6efc8', K.animal('monkey', open), K.banana(), 285, 280, .9, 'もぐもぐ'),
      eat('うさぎさん いちご\nぱくっ', '#f6dde0', K.animal('rabbit', Object.assign({ c: '#fbf8f0' }, open)), K.strawberry(), 285, 270, .9, 'ぱくっ'),
      eat('いぬさん パン\nもぐもぐ', '#efe4d2', K.animal('dog', open), K.bread(), 285, 270, .85, 'もぐもぐ'),
      eat('あかちゃん おにぎり\nぱくぱく', '#e8efdc', K.person('baby', Object.assign({ c: '#f2c230' }, open)), K.onigiri(), 285, 270, .9, 'ぱくぱく'),
      { text: 'ごちそうさまでした', bg: '#f4e7d0', svg: `${table}${at(K.animal('bear', { arms: 'clap', eyes: 'happy' }), 70, Y(.5, 320), .5)}${at(K.animal('monkey', { arms: 'clap', eyes: 'happy' }), 150, Y(.5, 320), .5)}${at(K.animal('rabbit', { arms: 'clap', eyes: 'happy', c: '#fbf8f0' }), 230, Y(.5, 320), .5)}${at(K.animal('dog', { arms: 'clap', eyes: 'happy' }), 310, Y(.5, 320), .5)}${at(K.person('baby', { arms: 'clap', eyes: 'happy', c: '#f2c230' }), 200, 120, .55)}`,
        tap: s => seq(qa(s, '.ch'), 'clapping', 80, 1300), sfx: 'fanfare', say: 'ごちそうさまでした' },
    ], back),
  });
}

// ===================== おやすみなさい（すいさい） =====================
{
  const hill = (c) => `<path d="M-20 300 Q120 250 220 290 Q320 320 420 280 V420 H-20Z" fill="${c}"/>`;
  const nest = `<path class="o" d="M-72 -12 Q0 8 72 -12 Q68 40 0 46 Q-68 40 -72 -12Z" fill="#a87a55"/><path d="M-60 6 Q0 22 60 6 M-50 24 Q0 36 50 24" stroke="#7a5a3a" stroke-width="4" fill="none" opacity=".6"/>`;
  const sleepPage = (text, bg, sv, dark) => ({ text, bg, dark, svg: sv,
    tap: s => anim(q(s, '.sl'), 'nod', 900), sfx: 'down', say: 'おやすみ' });
  const back = p => p.dark ? `${[[40, 60], [110, 30], [360, 40], [300, 110], [50, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#f3e6a0"/>`).join('')}` : `${K.clouds(2, 1).replace(/#fff/g, '#fbeedd')}`;
  EHON.add({
    id: 'oyasumi', shelf: 'hajimete', sky: 'page', coverDark: true, title: 'おやすみなさい', style: 'watercolor', paper: 'paper', color: '#6d72a8', bg: '#3a3d63', coverBg: '#4a4f7a',
    cover: `${at(K.moon(), 280, 110, 1.1)}${hill('#5f6a8e')}${at(K.animal('bear', { eyes: 'closed', arms: 'none', mouth: 'none' }), 160, 260, .8)}${K.zzz(220, 200, '#f3ead0')}`,
    pages: K.backdrop([
      { text: 'おひさま\nまた あした', bg: '#f3d6b4', svg: `${at(K.sun({ c: '#f0a65a', r: '#e8884a' }), 200, 220, 1.3, { cls: 'sn' })}${hill('#c9b68a')}`,
        tap: s => stay(q(s, '.sn'), 'fall'), sfx: 'down', say: 'また あした' },
      sleepPage('ひよこさん\nおやすみ', '#e2c8cc', `${hill('#b8a6a8')}${at(K.chick({ eyes: 'closed' }), 200, 220, .9, { cls: 'sl' })}${at(nest, 200, 270, 1.3)}${K.zzz(260, 170)}`),
      sleepPage('うさぎさん\nおやすみ', '#bdb4d0', `${hill('#9d97b6')}${at(K.animal('rabbit', { eyes: 'closed', arms: 'none', mouth: 'none', c: '#fbf8f0' }), 200, Y(.85, 300), .85, { cls: 'sl' })}${K.zzz(270, 160)}`),
      sleepPage('ぞうさん\nおやすみ', '#9a9cc4', `${hill('#7d80aa')}${at(K.animal('elephant', { eyes: 'closed', arms: 'none', mouth: 'none' }), 200, Y(.9, 300), .9, { cls: 'sl' })}${K.zzz(280, 150, '#f3ead0')}`),
      { text: 'おつきさま\nこんばんは', bg: '#4a4f7a', dark: true, svg: `${at(K.moon(), 200, 190, 1.6, { cls: 'mn' })}${[[70, 80], [330, 70], [60, 300], [340, 300], [120, 180], [300, 220]].map(([x, y], i) => at(K.star({ r: 12, c: '#f3e6a0' }), x, y, 1, { cls: 'twinkle', style: `animation-delay:${i * .3}s` })).join('')}`,
        tap: s => anim(q(s, '.mn'), 'glow', 1200), sfx: 'sparkle', say: 'こんばんは' },
      { text: 'あかちゃんも\nおやすみなさい', bg: '#3a3d63', dark: true, svg: `<rect x="70" y="40" width="120" height="110" rx="10" fill="#26294a"/>${at(K.moon({ face: false }), 130, 95, .5)}${at(K.person('baby', { eyes: 'closed', arms: 'none', mouth: 'none', c: '#f2c230' }), 200, 230, .65, { cls: 'sl' })}${at(K.bed({ f: '#8a6a4b' }), 200, 280, 1.2)}${at(K.blanket({ c: '#a5c8e2', dot: true }), 200, 268, 1.2)}${K.zzz(250, 180, '#f3ead0')}`,
        tap: s => anim(q(s, '.sl'), 'nod', 900), sfx: 'sparkle', say: 'おやすみなさい' },
    ], back),
  });
}
})();
