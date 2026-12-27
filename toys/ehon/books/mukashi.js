// むかしばなし 5さつ（どれも昔話なので自由に使えるお話を、1さいむけに短くしたもの）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x), qa = (s, x) => [...s.querySelectorAll(x)];
const seq = (els, cls, gap = 160, ms) => els.forEach((e, i) => setTimeout(() => anim(e, cls, ms), i * gap));
const Y = (s, g = 310) => g - 88 * s; // 地面 g に足がつく y

// ===================== おおきな かぶ（クレヨン） =====================
{
  const G = '#cfe0b0', soil = '#b98c5e';
  const field = (y = 300) => K.furrows(y, soil);
  const bigKabu = (y = 250, s = 1.25, face = false) => `<g class="kb">${at(K.kabu({ face }), 90, y, s)}</g>`;
  const pullers = (n) => {
    const list = [
      () => at(K.person('grandpa', { arms: ['out', 'pull'] }), 175, Y(.62, 300), .62),
      () => at(K.person('grandma', { arms: ['out', 'pull'] }), 228, Y(.58, 300), .58),
      () => at(K.person('girl', { arms: ['out', 'pull'] }), 276, Y(.5, 300), .5),
      () => at(K.animal('dog', { arms: ['out', 'pull'] }), 318, Y(.42, 300), .42),
      () => at(K.animal('cat', { arms: ['out', 'pull'] }), 355, Y(.36, 300), .36),
      () => at(K.animal('mouse', { arms: ['out', 'pull'] }), 386, Y(.28, 300), .28),
    ];
    return `<g class="line">${list.slice(0, n).reverse().map(f => f()).join('')}</g>`;
  };
  const pullPage = (text, n, say) => ({ text, svg: `${bigKabu(232)}${field()}${pullers(n)}`,
    tap: s => { anim(q(s, '.line'), 'tug', 500); anim(q(s, '.kb .ch'), 'wiggle', 800); }, sfx: 'boing', say: say || 'うんとこしょ どっこいしょ' });
  const back = `${K.clouds(2, 1)}${K.far(262, '#b9cf98')}${K.farTrees(262, '#9cbc82', 4, 3)}${K.farHouse(330, 238, .55)}${K.fence(300, '#d2b183')}`;
  EHON.add({
    id: 'kabu', shelf: 'mukashi', sky: 'warm', title: 'おおきな かぶ', style: 'crayon', paper: 'paper', color: 'var(--paint-green)', bg: '#f6efda', coverBg: '#f3ead0',
    cover: `${at(K.sun(), 330, 70, .55)}${at(K.kabu({ face: true }), 200, 200, 1.35)}${field(310)}${at(K.animal('mouse', { arms: 'up' }), 330, Y(.4, 315), .4)}`,
    pages: K.backdrop([
      { text: 'おじいさん\nかぶの たねを まいたよ', svg: `${at(K.sun(), 330, 70, .55)}${field(290)}${at(K.person('grandpa', { arms: ['down', 'out'] }), 150, Y(.9, 290), .9)}<g class="sprout">${at(`<path d="M0 0 V-24" stroke="#6f9a52" stroke-width="6"/><path class="o" d="M0 -22 Q-26 -40 -30 -20 Q-14 -12 0 -22Z M0 -22 Q26 -42 32 -22 Q14 -12 0 -22Z" fill="#8bbd6a"/>`, 290, 296, 1.2, { cls: 'sp' })}</g>`,
        tap: s => anim(q(s, '.sp'), 'grow'), sfx: 'pop', say: 'ぱらぱら' },
      { text: 'おおきく なあれ\nあまく なあれ', svg: `${at(K.sun(), 320, 80, .7, { cls: 'sn' })}${field(290)}${at(K.kabu({ face: true, eyes: 'closed' }), 200, 330, 1, { cls: 'kk' })}${field(300).replace(soil, soil)}`,
        tap: s => { anim(q(s, '.sn'), 'spin'); anim(q(s, '.kk'), 'grow'); }, sfx: 'chime', say: 'おおきく なあれ' },
      { text: 'おおきな おおきな\nかぶが できた', svg: `${at(K.kabu({ face: true }), 170, 230, 1.6, { cls: 'kk' })}${field(300)}${at(K.person('grandpa', { arms: 'up', mouth: 'open' }), 330, Y(.6, 300), .6, { cls: 'gp' })}`,
        tap: s => { anim(q(s, '.kk'), 'squish', 500); anim(q(s, '.gp'), 'jump', 700); }, sfx: 'boing', say: 'おおきいねえ' },
      pullPage('うんとこしょ\nどっこいしょ', 1),
      pullPage('おばあさんも\nうんとこしょ', 2),
      pullPage('まごも いぬも\nうんとこしょ', 4),
      pullPage('ねこも ねずみも\nうんとこしょ', 6),
      { text: 'みんなで\nちからを あわせて', svg: `${sparkleHidden()}${bigKabu(232)}${field()}${pullers(6)}`,
        tap: (s, n) => {
          if (n < 3) { anim(q(s, '.line'), 'tug', 500); anim(q(s, '.kb .ch'), 'wiggle', 800); return; }
          if (n === 3) { stay(q(s, '.kb .ch'), 'rise'); q(s, '.spk-wrap').removeAttribute('hidden'); seq(qa(s, '.line .ch'), 'jump', 80, 700); setText(s, 'すっぽーん！\nぬけた！'); }
          else seq(qa(s, '.line .ch'), 'jump', 80, 700);
        },
        sfx: n => n === 3 ? 'fanfare' : 'boing', say: n => n < 3 ? 'うんとこしょ どっこいしょ' : n === 3 ? 'すっぽーん！ ぬけた！' : 'やったね' },
      { text: 'みんなで\nいただきます', sky: 'dusk', svg: `${at(K.kabu({ face: true }), 200, 180, 1.1, { cls: 'kk' })}${field(300)}
        ${at(K.person('grandpa', { arms: 'up' }), 60, Y(.5, 330), .5)}${at(K.person('grandma', { arms: 'up' }), 120, Y(.48, 340), .48)}${at(K.person('girl', { arms: 'up' }), 180, Y(.42, 350), .42)}
        ${at(K.animal('dog', { arms: 'up' }), 240, Y(.36, 350), .36)}${at(K.animal('cat', { arms: 'up' }), 295, Y(.32, 345), .32)}${at(K.animal('mouse', { arms: 'up' }), 345, Y(.26, 340), .26)}`,
        tap: s => { anim(q(s, '.kk'), 'bounce', 900); seq(qa(s, '.ch:not(.kk)'), 'jump', 80, 700); }, sfx: 'chime', say: 'おいしいね' },
    ], back),
  });
  function sparkleHidden() { return `<g class="spk-wrap" hidden><g transform="translate(90 120)">${K.sparkle(7, 90)}</g></g>`; }
}

// ===================== 3びきの こぶた（きりえ） =====================
{
  const straw = `<path class="o" d="M-70 70 Q-76 -20 0 -70 Q76 -20 70 70Z" fill="#e8c766"/><g stroke="#b9953e" stroke-width="3" opacity=".7">${[-50, -30, -10, 10, 30, 50].map(x => `<path d="M${x} 66 Q${x * .8} 0 ${x * .2} -60"/>`).join('')}</g><path class="o" d="M-18 70 V30 Q0 14 18 30 V70Z" fill="#8a6a4b"/>`;
  const wood = `<path class="o" d="M-80 -6 L0 -76 L80 -6Z" fill="#8a5a3a"/><rect class="o" x="-64" y="-8" width="128" height="80" fill="#c08a58"/><g stroke="#8a5a3a" stroke-width="3" opacity=".6">${[12, 30, 48].map(y => `<path d="M-64 ${y} H64"/>`).join('')}</g><rect class="o" x="-18" y="26" width="36" height="46" rx="4" fill="#6a4a34"/>`;
  const brick = `<path class="o" d="M-84 -6 L0 -80 L84 -6Z" fill="#6f5f58"/><rect class="o" x="-68" y="-8" width="136" height="80" fill="#c46a50"/><g stroke="#f0dccb" stroke-width="2.5" opacity=".8">${[8, 24, 40, 56].map((y, i) => `<path d="M-68 ${y} H68"/>${[-48, -16, 16, 48].map(x => `<path d="M${x + (i % 2 ? 16 : 0)} ${y - 16} V${y}"/>`).join('')}`).join('')}</g><rect class="o" x="-18" y="26" width="36" height="46" rx="4" fill="#5a4a44"/><rect class="o" x="30" y="6" width="26" height="22" fill="#f2e2a8"/>`;
  const pig = (x, y, s, o = {}) => at(K.animal('pig', o), x, y, s, { cls: o.cls || 'pg' });
  const wolf = (x, y, s, o = {}) => at(K.animal('wolf', o), x, y, s, { cls: 'wf', flip: o.flip });
  const gr = K.ground('#a9c78e', 315);
  const blowPuff = `<g class="puff" opacity=".7"><path d="M150 180 q20 -10 40 0 M146 200 q26 -6 50 6 M150 220 q20 6 40 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
  const housePage = (text, h, pigS, say) => ({ text, svg: `${at('', 0, 0)}${gr}${at(h, 150, 230, 1.15, { cls: 'hs' })}${pig(310, Y(pigS, 320), pigS, { arms: 'wave' })}`,
    tap: s => { anim(q(s, '.pg'), 'jump', 700); anim(q(s, '.hs'), 'squish', 500); }, sfx: 'pop', say });
  const blowPage = (text, h, fly) => ({ text, svg: `${gr}${at(h, 280, 230, 1.05, { cls: 'hs' })}${wolf(90, Y(.75, 320), .75, { mouth: 'puff', arms: 'down' })}${blowPuff}`,
    tap: s => { anim(q(s, '.puff'), 'pop'); if (fly) { stay(q(s, '.hs'), 'flyaway'); setTimeout(() => setText(s, 'ひゅーん！\nとんでいった'), 600); } else { anim(q(s, '.hs'), 'shake', 500); anim(q(s, '.wf'), 'wiggle', 800); } },
    sfx: 'swish', say: fly ? 'ふーっ！' : 'ふーっ！ ふーっ！' });
  const back = `${K.clouds(3, 2)}${K.farTrees(300, '#9cbf86', 6, 5)}${K.birds(60, 60)}`;
  EHON.add({
    id: 'kobuta', shelf: 'mukashi', sky: 'day', title: '3びきの こぶた', style: 'collage', paper: 'paper', color: 'var(--paint-pink)', bg: '#f1e6d2', coverBg: '#e9dcc4',
    cover: `${gr}${at(brick, 200, 190, 1)}${pig(90, Y(.55, 320), .55, { arms: 'up' })}${pig(200, Y(.5, 330), .5, { arms: 'up' })}${pig(310, Y(.55, 320), .55, { arms: 'up' })}`,
    pages: K.backdrop([
      { text: 'こぶたの\nさんきょうだい', svg: `${gr}${pig(90, Y(.7), .7, { arms: 'wave' })}${pig(205, Y(.62), .62, { arms: 'up' })}${pig(315, Y(.55), .55, { arms: 'wave' })}`,
        tap: s => seq(qa(s, '.pg'), 'jump', 160, 700), sfx: 'boing', say: 'ぶーぶー' },
      housePage('わらの おうち\nできた', straw, .55, 'わらの おうち'),
      housePage('きの おうち\nできた', wood, .6, 'きの おうち'),
      housePage('れんがの おうち\nできた', brick, .65, 'れんがの おうち'),
      blowPage('おおかみが きた\nふーっ！', straw, true),
      blowPage('きの おうちも\nふーっ！', wood, true),
      blowPage('れんがの おうちは\nびくとも しない', brick, false),
      { text: 'おおかみ\nにげて いった', svg: `${gr}${at(brick, 130, 220, .95)}${wolf(340, Y(.35, 300), .35, { eyes: 'closed', mouth: 'o', arms: 'up' })}<g class="pg3">${pig(120, 250, .32, { arms: 'up' })}</g>`,
        tap: s => { anim(q(s, '.wf'), 'run', 1400); anim(q(s, '.pg'), 'jump', 700); }, sfx: 'zoom', say: 'すたこら さっさ' },
      { text: 'みんな なかよし\nれんがの おうち', svg: `${gr}${at(brick, 200, 170, .9)}${pig(90, Y(.55, 330), .55, { arms: 'up', eyes: 'happy' })}${pig(200, Y(.5, 340), .5, { arms: 'up', eyes: 'happy' })}${pig(310, Y(.55, 330), .55, { arms: 'up', eyes: 'happy' })}`,
        tap: s => seq(qa(s, '.pg'), 'dance', 120, 1200), sfx: 'fanfare', say: 'ばんざーい' },
    ], back),
  });
}

// ===================== ももたろう（わし） =====================
{
  const river = K.water('#9bb9c4', 270);
  const bank = `<path d="M-20 250 Q120 236 220 252 Q320 262 420 246 V280 H-20Z" fill="#b5c08e"/>`;
  const hachi = `<rect x="-42" y="-74" width="84" height="12" rx="5" fill="#f2efe8" class="o"/><path d="M-42 -68 l-16 -8 m16 8 l-14 8" stroke="#f2efe8" stroke-width="6" stroke-linecap="round"/>`;
  const momo = (o = {}) => K.person('boy', Object.assign({ c: '#c9594a', obi: '#f2e6c8', extra: hachi }, o));
  const flag = `<path d="M0 0 V-120" stroke="#8a6a4b" stroke-width="6"/><path class="o" d="M0 -120 H50 V-50 H0Z" fill="#f2efe8"/><g transform="translate(25 -85) scale(.3)">${K.peach()}</g>`;
  const dango = `<g transform="translate(46 -6)"><circle class="o" r="9" fill="#efe6c8"/></g>`;
  const oni = (o = {}) => K.person('oni', o);
  const sea = K.water('#8fb2c2', 300);
  const kasumi = (y) => `<rect x="-20" y="${y}" width="300" height="14" rx="7" fill="#fbf6e8" opacity=".75"/><rect x="150" y="${y + 26}" width="300" height="12" rx="6" fill="#fbf6e8" opacity=".6"/>`;
  const back = p => K.isRoom(p) ? `<g transform="translate(320 150) scale(.9)">${K.picture()}</g><g transform="translate(80 170)"><rect x="-36" y="-56" width="72" height="110" rx="3" fill="#f1e6cc" stroke="#a88a64" stroke-width="3"/><path d="M0 -56 V54 M-36 0 H36" stroke="#a88a64" stroke-width="2"/></g>` : `${K.mtns(235, '#8ea3a8')}${kasumi(70)}`;
  EHON.add({
    id: 'momotaro', shelf: 'mukashi', sky: 'washi', title: 'ももたろう', style: 'washi', paper: 'fibers', color: 'var(--paint-red)', bg: '#efe3c8', coverBg: '#ead9b8',
    cover: `${K.hills('#c9cfa2', '#b5c08e', 280)}${at(momo({ arms: ['down', 'up'] }), 200, Y(1, 330), 1)}${at(K.peach(), 80, 300, .55)}${at(K.animal('dog'), 320, Y(.45, 345), .45)}`,
    pages: K.backdrop([
      { text: 'おばあさんが\nかわで せんたく', svg: `${bank}${river}${at(K.person('grandma', { arms: 'clap' }), 130, Y(.8, 280), .8, { cls: 'gm' })}<g transform="translate(250 290)"><ellipse class="o" rx="46" ry="16" fill="#a87a55"/></g>`,
        tap: s => anim(q(s, '.gm'), 'nod', 900), sfx: 'swish', say: 'じゃぶじゃぶ' },
      { text: 'どんぶらこ\nどんぶらこ', svg: `${bank}${river}<g class="bob">${at(K.peach(), 220, 300, 1.2, { cls: 'pc' })}</g>${at(K.person('grandma', { eyes: 'wide', mouth: 'o', arms: 'up' }), 70, Y(.55, 262), .55)}`,
        tap: s => anim(q(s, '.pc'), 'wiggle', 800), sfx: 'boing', say: 'どんぶらこ' },
      { text: 'おおきな ももを\nわって みると…', svg: `${K.floor('#d9c49a', 300)}${at(K.person('grandpa', { eyes: 'wide', mouth: 'o' }), 70, Y(.6), .6)}${at(K.person('grandma', { eyes: 'wide', mouth: 'o' }), 330, Y(.6), .6)}${at(K.person('baby', { c: '#f2a99a', arms: 'up', mouth: 'open' }), 200, 240, .75, { cls: 'bb', style: 'opacity:0' })}${at(K.peach(), 200, 240, 1.3, { cls: 'pc' })}`,
        tap: (s, n) => { if (n === 1) { stay(q(s, '.pc'), 'gone'); const b = q(s, '.bb'); b.style.opacity = 1; stay(b, 'appear'); setText(s, 'おぎゃー！\nあかちゃんだ'); } else anim(q(s, '.bb'), 'bounce', 900); },
        sfx: n => n === 1 ? 'pop' : 'boing', say: n => n === 1 ? 'おぎゃー！' : 'よしよし' },
      { text: 'ももたろうと\nなづけました', svg: `${K.floor('#d9c49a', 300)}${at(K.person('grandpa', { arms: 'up', eyes: 'happy' }), 80, Y(.65), .65)}${at(K.person('grandma', { arms: 'up', eyes: 'happy' }), 320, Y(.65), .65)}${at(K.person('baby', { c: '#f2a99a', arms: 'up', eyes: 'happy' }), 200, 220, .7, { cls: 'bb' })}`,
        tap: s => anim(q(s, '.bb'), 'jump', 700), sfx: 'chime', say: 'ももたろう' },
      { text: 'おおきく なって\nしゅっぱつ！', svg: `${K.hills('#c9cfa2', '#b5c08e', 280)}${at(flag, 270, 250, 1)}${at(momo({ arms: ['down', 'up'] }), 190, Y(.9, 320), .9, { cls: 'mm' })}`,
        tap: s => anim(q(s, '.mm'), 'jump', 700), sfx: 'whistle', say: 'いってきます！' },
      { text: 'いぬさん\nきびだんご どうぞ', svg: `${K.hills('#c9cfa2', '#b5c08e', 280)}${at(momo({ arms: ['down', 'clap'], extra: hachi + dango }), 130, Y(.8, 320), .8)}${at(K.animal('dog', { arms: 'up' }), 300, Y(.62, 320), .62, { cls: 'an' })}`,
        tap: s => anim(q(s, '.an'), 'jump', 700), sfx: 'boing', say: 'わんわん！ なかまに なるよ' },
      { text: 'さるさんも\nなかまに なった', svg: `${K.hills('#c9cfa2', '#b5c08e', 280)}${at(momo({ arms: ['down', 'clap'], extra: hachi + dango }), 130, Y(.8, 320), .8)}${at(K.animal('monkey', { arms: 'up' }), 300, Y(.62, 320), .62, { cls: 'an' })}`,
        tap: s => anim(q(s, '.an'), 'hop', 1200), sfx: 'boing', say: 'うっきっき！' },
      { text: 'きじさんも\nなかまに なった', svg: `${K.hills('#c9cfa2', '#b5c08e', 280)}${at(momo({ arms: ['down', 'clap'], extra: hachi + dango }), 130, Y(.8, 320), .8)}${at(K.bird(), 300, 230, .9, { cls: 'an' })}`,
        tap: s => { const b = q(s, '.an'); b.style.transformBox = 'fill-box'; anim(b, 'flutter', 1800); }, sfx: 'sparkle', say: 'けーん けーん' },
      { text: 'おにがしまに\nついたよ', svg: `${sea}<path d="M200 300 Q260 180 330 190 Q400 200 420 300Z" fill="#8a8478"/>${at(oni({ arms: 'up', mouth: 'open' }), 320, 200, .6, { cls: 'on' })}
        <g class="team">${at(momo({ arms: ['down', 'up'] }), 70, Y(.6, 300), .6)}${at(K.animal('dog'), 140, Y(.4, 305), .4)}${at(K.animal('monkey'), 190, Y(.4, 305), .4)}${at(K.bird(), 110, 150, .5)}</g>`,
        tap: (s, n) => { seq(qa(s, '.team .ch'), 'jump', 90, 700); anim(q(s, '.on'), 'shake', 500); if (n >= 2) setText(s, 'えいっ！\nおにさん まいった'); },
        sfx: 'boing', say: n => n >= 2 ? 'まいった まいった' : 'えいっ！' },
      { text: 'みんな なかよし\nただいま！', svg: `${K.floor('#d9c49a', 300)}${at(K.box({ c: '#c9a35a' }), 200, 120, .6)}<g transform="translate(200 90)">${K.sparkle(6, 70)}</g>
        ${at(K.person('grandpa', { arms: 'up', eyes: 'happy' }), 50, Y(.5), .5)}${at(K.person('grandma', { arms: 'up', eyes: 'happy' }), 110, Y(.5), .5)}${at(momo({ arms: 'up', eyes: 'happy' }), 190, Y(.6), .6)}${at(K.animal('dog', { arms: 'up' }), 265, Y(.38), .38)}${at(K.animal('monkey', { arms: 'up' }), 315, Y(.36), .36)}${at(oni({ arms: 'up', eyes: 'happy' }), 365, Y(.42), .42)}`,
        tap: s => seq(qa(s, '.ch'), 'jump', 70, 700), sfx: 'fanfare', say: 'ばんざーい' },
    ], back),
  });
}

// ===================== おむすび ころりん（わし） =====================
{
  const slope = `<path d="M-20 180 Q140 200 260 290 Q320 330 420 340 V420 H-20Z" fill="#b7c48f"/>`;
  const holeAt = (x, y, s = 1) => at(K.hole({ rx: 40, ry: 16 }), x, y, s);
  const mice = (y, s = .4, n = 3) => `<g class="mice">${Array.from({ length: n }, (_, i) => at(K.animal('mouse', { arms: 'up', eyes: 'happy', mouth: 'open' }), 120 + i * 80, Y(s, y), s)).join('')}</g>`;
  const grandpa = (o, x, y, s, cls = 'gp') => at(K.person('grandpa', Object.assign({ c: '#8a9a6a' }, o)), x, y, s, { cls });
  const under = '#5e4a3c';
  const back = p => p.dark ? '' : `${K.mtns(200, '#93a78f')}${K.farTrees(196, '#8aa86e', 5, 7)}${K.birds(250, 50)}`;
  EHON.add({
    id: 'omusubi', shelf: 'mukashi', sky: 'washi', title: 'おむすび ころりん', style: 'washi', paper: 'fibers', color: 'var(--paint-teal)', bg: '#ece6cc', coverBg: '#e6dcbc',
    cover: `${slope}${at(K.tree({ c: '#8aa86e' }), 70, 190, .9)}${at(K.onigiri({ face: true }), 230, 260, .9)}${holeAt(330, 345, 1.1)}${at(K.animal('mouse', { arms: 'up' }), 330, 300, .35)}`,
    pages: K.backdrop([
      { text: 'おじいさん\nやまで おしごと', svg: `${slope}${at(K.tree({ c: '#8aa86e' }), 300, 220, 1)}${grandpa({ arms: ['down', 'up'] }, 130, Y(.8, 210) + 20, .8)}`,
        tap: s => anim(q(s, '.gp'), 'nod', 900), sfx: 'tap', say: 'とんとん' },
      { text: 'おなか すいた\nおむすび たべよう', svg: `${slope}${at(K.tree({ c: '#8aa86e' }), 320, 220, .9)}${grandpa({ arms: ['down', 'clap'], eyes: 'happy' }, 150, Y(.85, 210) + 20, .85)}${at(K.onigiri(), 205, 175, .4, { cls: 'om' })}`,
        tap: s => anim(q(s, '.om'), 'bounce', 900), sfx: 'pop', say: 'おいしそう' },
      { text: 'あっ！\nころころ ころりん', svg: `${slope}${grandpa({ arms: 'up', eyes: 'wide', mouth: 'o' }, 80, Y(.7, 200) + 14, .7)}${at(K.onigiri({ face: true, eyes: 'wide' }), 200, 245, .55, { cls: 'om' })}`,
        tap: s => anim(q(s, '.om'), 'roll', 1400), sfx: 'boing', say: 'ころころ ころりん' },
      { text: 'あなに\nすっとん', svg: `${slope}${holeAt(310, 330, 1.2)}${at(K.onigiri({ face: true }), 300, 290, .5, { cls: 'om' })}`,
        tap: s => stay(q(s, '.om'), 'fall'), sfx: 'down', say: 'すっとん' },
      { text: 'あなの なかから\nうたが きこえる', svg: `<rect x="-20" y="200" width="440" height="220" fill="${under}"/>${slope.replace('#b7c48f', '#b7c48f').replace('V420', 'V200').replace('Q320 330 420 340', 'Q320 230 420 200')}${mice(340, .45)}<g fill="#f2e6c8" font-size="40" font-family="sans-serif"><text x="60" y="250" class="zz">♪</text><text x="300" y="260" class="zz" style="animation-delay:.9s">♪</text></g>`,
        tap: s => seq(qa(s, '.mice .ch'), 'dance', 120, 1200), sfx: 'chime', say: 'おむすび ころりん すっとんとん' },
      { text: 'ねずみの おうちに\nごしょうたい', svg: `<rect x="-20" y="-20" width="440" height="440" fill="${under}"/><rect x="0" y="300" width="400" height="100" fill="#7a6250"/>${grandpa({ arms: 'up', eyes: 'happy' }, 110, Y(.8, 320), .8)}${mice(320, .38, 2).replace(/translate\(120/g, 'translate(250').replace(/translate\(200/g, 'translate(330')}`, dark: true, bg: '#5e4a3c',
        tap: s => { anim(q(s, '.gp'), 'jump', 700); seq(qa(s, '.mice .ch'), 'jump', 100, 700); }, sfx: 'boing', say: 'いらっしゃい' },
      { text: 'みんなで\nおどろう', svg: `<rect x="-20" y="-20" width="440" height="440" fill="${under}"/><rect x="0" y="300" width="400" height="100" fill="#7a6250"/>${grandpa({ arms: 'up', eyes: 'happy', mouth: 'open' }, 200, Y(.75, 320), .75)}${at(K.animal('mouse', { arms: 'up', eyes: 'happy' }), 70, Y(.38, 330), .38)}${at(K.animal('mouse', { arms: 'up', eyes: 'happy' }), 330, Y(.38, 330), .38)}${at(K.drum(), 330, 160, .4)}`, dark: true, bg: '#5e4a3c',
        tap: s => seq(qa(s, '.ch'), 'dance', 100, 1200), sfx: 'chime', say: 'すっとんとん すっとんとん' },
      { text: 'おみやげ\nありがとう', svg: `${slope}${grandpa({ arms: 'up', eyes: 'happy' }, 110, Y(.7, 230) + 10, .7)}<g transform="translate(270 250)"><g class="spk-wrap" hidden>${K.sparkle(6, 80)}</g></g>${at(K.box({ c: '#9a6a4a' }), 270, 270, .6)}${at(K.lid({ c: '#7a5a3a' }), 270, 236, .6, { cls: 'ld' })}`,
        tap: (s, n) => { if (n === 1) { stay(q(s, '.ld'), 'lift'); q(s, '.spk-wrap').removeAttribute('hidden'); setText(s, 'わあ！\nきらきら'); } else anim(q(s, '.gp'), 'jump', 700); },
        sfx: n => n === 1 ? 'sparkle' : 'chime', say: n => n === 1 ? 'わあ！ きらきら' : 'ありがとう' },
    ], back),
  });
}

// ===================== うさぎと かめ（すいさい） =====================
{
  const gr = K.hills('#d6e6c4', '#bcd6a8', 270);
  const flag = (c = '#d77975') => `<path d="M0 0 V-90" stroke="#8a6a4b" stroke-width="5"/><path class="o" d="M0 -90 L50 -74 L0 -58Z" fill="${c}"/>`;
  const rab = (o = {}, x, y, s, cls = 'rb') => at(K.animal('rabbit', Object.assign({ c: '#dcc6aa', c2: '#efb3b0' }, o)), x, y, s, { cls });
  const tur = (o = {}, x, y, s, cls = 'tt') => at(K.turtle(o), x, y, s, { cls });
  const back = `${K.clouds(3, 4)}${K.farTrees(232, '#a6c896', 7, 2)}${K.birds(200, 60)}`;
  EHON.add({
    id: 'usagikame', shelf: 'mukashi', sky: 'day', title: 'うさぎと かめ', style: 'watercolor', paper: 'paper', color: 'var(--paint-blue)', bg: '#f4f1e8', coverBg: '#eef0e6',
    cover: `${gr}${rab({ arms: 'wave' }, 130, Y(.7, 320), .7)}${tur({}, 290, 290, .9)}${at(K.sun(), 330, 70, .5)}`,
    pages: K.backdrop([
      { text: 'うさぎさんと\nかめさん', svg: `${gr}${rab({ arms: 'wave' }, 120, Y(.75, 320), .75)}${tur({}, 290, 290, 1)}`,
        tap: s => { anim(q(s, '.rb'), 'jump', 700); setTimeout(() => anim(q(s, '.tt'), 'squish', 500), 300); }, sfx: 'boing', say: 'こんにちは' },
      { text: 'かけっこ しよう\nよーい どん！', svg: `${gr}<path d="M60 270 V360" stroke="#fbf8f0" stroke-width="8" stroke-dasharray="14 10"/>${rab({ arms: ['out', 'up'] }, 120, Y(.6, 330), .6)}${tur({}, 205, 340, .6)}${at(flag(), 330, 300, 1)}`,
        tap: s => { anim(q(s, '.rb'), 'run', 1400); anim(q(s, '.tt'), 'shake', 500); }, sfx: 'whistle', say: 'よーい どん！' },
      { text: 'うさぎさん\nぴょんぴょん はやい', svg: `${gr}${rab({ arms: 'up', mouth: 'open' }, 120, Y(.7, 320), .7)}<path d="M40 300 q20 -20 40 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>`,
        tap: s => anim(q(s, '.rb'), 'hop', 1200), sfx: 'boing', say: 'ぴょーん ぴょーん' },
      { text: 'かめさん\nのっし のっし', svg: `${gr}${tur({}, 160, 300, 1.2)}`,
        tap: s => anim(q(s, '.tt'), 'run', 1400), sfx: 'tap', say: 'のっし のっし' },
      { text: 'うさぎさん\nひとやすみ すやすや', svg: `${gr}${at(K.tree({ c: '#9cc08a' }), 260, 200, 1.1)}${rab({ eyes: 'closed', arms: 'down', mouth: 'none' }, 200, Y(.55, 330), .55)}${K.zzz(250, 220)}`,
        tap: s => anim(q(s, '.rb'), 'nod', 900), sfx: 'down', say: 'すやすや' },
      { text: 'かめさん\nがんばれ がんばれ', svg: `${gr}${at(K.tree({ c: '#9cc08a' }), 330, 200, .8)}${rab({ eyes: 'closed', arms: 'down', mouth: 'none' }, 320, Y(.4, 320), .4)}${tur({}, 120, 320, .9)}`,
        tap: s => anim(q(s, '.tt'), 'run', 1400), sfx: 'tap', say: 'がんばれ がんばれ' },
      { text: 'ゴール！\nかめさんの かち', svg: `${gr}<rect x="240" y="180" width="8" height="150" fill="#8a6a4b"/><rect x="360" y="180" width="8" height="150" fill="#8a6a4b"/><path d="M244 200 H364" stroke="#d77975" stroke-width="6"/>${tur({ eyes: 'happy' }, 300, 320, .9)}<g transform="translate(300 240)">${K.sparkle(6, 90)}</g>`,
        tap: s => anim(q(s, '.tt'), 'bounce', 900), sfx: 'fanfare', say: 'やったー！' },
      { text: 'また いっしょに\nかけっこ しようね', svg: `${gr}${rab({ arms: 'up', eyes: 'happy' }, 130, Y(.7, 320), .7)}${tur({ eyes: 'happy' }, 290, 300, .9)}`,
        tap: s => { anim(q(s, '.rb'), 'jump', 700); anim(q(s, '.tt'), 'bounce', 900); }, sfx: 'chime', say: 'またね' },
    ], back),
  });
}
})();
