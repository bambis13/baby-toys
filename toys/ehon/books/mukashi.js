// むかしばなし 5さつ（どれも昔話なので自由に使えるお話を、1さいむけに短くしたもの）
(function () {
"use strict";
const { at } = K;
const q = (s, x) => s.querySelector(x), qa = (s, x) => [...s.querySelectorAll(x)];
const seq = (els, cls, gap = 160, ms) => els.forEach((e, i) => setTimeout(() => anim(e, cls, ms), i * gap));
const Y = (s, g = 310) => g - 88 * s; // 地面 g に足がつく y
const lean = (inner, deg, x, y) => `<g transform="rotate(${deg} ${x} ${y})">${inner}</g>`;
const steam = (x, y) => `<g stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85" class="floaty"><path d="M${x - 22} ${y} q-8 -12 0 -22 q8 -10 0 -22"/><path d="M${x} ${y - 6} q-8 -12 0 -22 q8 -10 0 -22"/><path d="M${x + 22} ${y} q-8 -12 0 -22 q8 -10 0 -22"/></g>`;

// ===================== おおきな かぶ =====================
{
  const soil = '#b98c5e';
  const field = (y = 300) => K.furrows(y, soil);
  const bigKabu = (y = 240, s = 1.5) => `<g class="kb">${at(K.kabu(), 52, y, s)}</g>`;
  const WHO = [
    () => K.person('grandpa', { arms: ['out', 'pull'], look: -1, mouth: 'open' }),
    () => K.person('grandma', { arms: ['out', 'pull'], look: -1 }),
    () => K.person('girl', { arms: ['out', 'pull'], look: -1 }),
    () => K.animal('dog', { arms: ['out', 'pull'], look: -1 }),
    () => K.animal('cat', { arms: ['out', 'pull'], look: -1 }),
    () => K.animal('mouse', { arms: ['out', 'pull'], look: -1 }),
  ];
  const SC = { 1: [.95], 2: [.86, .8], 4: [.7, .66, .58, .5], 6: [.62, .58, .52, .44, .38, .3] };
  // ひっぱる列：かぶの方を向いて、うしろへ体をたおす
  const pullers = (n) => {
    let x = 128; const out = [], gy = 328;
    SC[n].forEach((s, i) => { x += 45 * s; out.push(lean(at(WHO[i](), x, Y(s, gy), s), 9, x, gy)); x += 45 * s; });
    return `<g class="line">${out.reverse().join('')}</g>`;
  };
  const pullPage = (text, n, say) => ({ text, svg: `${bigKabu()}${field()}${pullers(n)}`,
    tap: s => { anim(q(s, '.line'), 'tug', 500); anim(q(s, '.kb .ch'), 'wiggle', 800); }, sfx: 'boing', say: say || 'うんとこしょ どっこいしょ' });
  const outside = `${K.clouds(2, 1)}${K.far(262, '#b9cf98')}${K.farTrees(266, '#8fb878', 5, 3)}${K.farHouse(330, 240, .6)}${K.fence(300, '#d9b888')}`;
  const sparkleHidden = `<g class="spk-wrap" hidden><g transform="translate(70 130)">${K.sparkle(7, 96)}</g></g>`;
  const seeds = `<g fill="#6b4e3d">${[[212, 236], [226, 252], [240, 240], [250, 262], [236, 272]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="2.5"/>`).join('')}</g>`;
  const sprout = `<path d="M0 0 V-26" stroke="#5f9460" stroke-width="6" stroke-linecap="round"/><path class="o" d="M0 -24 C-10 -44 -30 -44 -34 -30 C-22 -18 -8 -18 0 -24Z M0 -24 C10 -46 32 -46 36 -30 C24 -18 8 -18 0 -24Z" fill="#7fae6a"/>`;
  const rain = `<g transform="translate(88 78) scale(.8)">${K.cloud({ c: '#e9eef0' })}</g><g fill="#7fb9d6">${[[60, 122], [84, 140], [108, 124], [70, 164], [118, 158]].map(([x, y], i) => `<path class="drop" style="animation-delay:${(i * .23).toFixed(2)}s" d="M${x} ${y} q-6 10 0 14 q6 -4 0 -14Z"/>`).join('')}</g>`;
  // ばんごはん：ちゃぶ台を かこむ
  const supper = `${K.floor('#d9bf94', 246)}<g transform="translate(308 112) scale(.82)">${K.windowFrame({ night: true, curtain: '#d98f7c' })}</g><g transform="translate(86 96)">${K.picture()}</g>
    ${at(K.person('grandpa', { arms: 'up', eyes: 'happy', mouth: 'open', look: 1 }), 62, 262, .68)}${at(K.person('grandma', { arms: 'clap', eyes: 'happy', look: 1 }), 136, 264, .64)}
    ${at(K.person('girl', { arms: 'up', eyes: 'happy', mouth: 'open', look: -1 }), 266, 270, .56)}${at(K.animal('cat', { arms: 'up', eyes: 'happy', look: -1 }), 322, 280, .46)}${at(K.animal('dog', { arms: 'up', mouth: 'open', look: -1 }), 372, 276, .5)}
    <rect class="bgo" x="-20" y="340" width="440" height="80" fill="#b98a5c"/><ellipse class="bgo" cx="200" cy="336" rx="226" ry="44" fill="#b98a5c"/><ellipse class="scn" cx="200" cy="330" rx="200" ry="33" fill="#c99a6a"/>
    ${at(K.animal('mouse', { arms: 'up', eyes: 'happy' }), 128, 302, .27)}
    ${[[70, 338], [306, 340], [352, 332]].map(([x, y]) => at(K.bowl({ c: '#c9584a' }), x, y, .3, { cls: 'sb' })).join('')}
    ${steam(200, 250)}${at(`${K.bowl({ c: '#4f6f96' })}<g>${[[-34, -18], [-6, -24], [24, -18], [44, -10]].map(([x, y]) => `<path class="o" d="M${x - 14} ${y + 8} C${x - 16} ${y - 8} ${x + 16} ${y - 8} ${x + 14} ${y + 8}Z" fill="#fffaf0"/>`).join('')}<path d="M-20 -22 q4 -12 12 -8 M12 -24 q6 -10 12 -4" stroke="#7fae6a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`, 200, 304, 1.05, { cls: 'kk' })}`;
  EHON.add({
    id: 'kabu', shelf: 'mukashi', sky: 'warm', title: 'おおきな かぶ', style: 'kage', paper: 'paper', color: 'var(--paint-green)', bg: '#f6efda', coverBg: '#f3ead0',
    cover: `${K.far(270, '#b9cf98')}${at(K.sun(), 322, 78, .7)}${at(K.kabu(), 190, 236, 1.7)}${field(306)}${at(K.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 330, Y(.5, 336), .5)}`,
    pages: K.backdrop([
      { text: 'おじいさん\nかぶの たねを まいたよ', svg: `${at(K.sun(), 322, 78, .7)}${field(288)}${at(K.person('grandpa', { arms: ['down', 'out'], look: 1 }), 130, Y(1.1, 322), 1.1)}${seeds}<g class="sprout">${at(sprout, 300, 318, 1.3, { cls: 'sp' })}</g>`,
        tap: s => anim(q(s, '.sp'), 'grow'), sfx: 'pop', say: 'ぱらぱら' },
      { text: 'おおきく なあれ\nあまく なあれ', svg: `${at(K.sun(), 300, 96, 1, { cls: 'sn' })}${rain}${field(288)}${at(K.kabu(), 200, 338, 1.15, { cls: 'kk' })}${field(318)}`,
        tap: s => { anim(q(s, '.sn'), 'spin'); anim(q(s, '.kk'), 'grow'); }, sfx: 'chime', say: 'おおきく なあれ' },
      { text: 'おおきな おおきな\nかぶが できた', svg: `${at(K.kabu(), 158, 250, 1.75, { cls: 'kk' })}${field(304)}${at(K.person('grandpa', { arms: 'up', mouth: 'open', eyes: 'wide', look: -1 }), 322, Y(.8, 330), .8, { cls: 'gp' })}`,
        tap: s => { anim(q(s, '.kk'), 'squish', 500); anim(q(s, '.gp'), 'jump', 700); }, sfx: 'boing', say: 'おおきいねえ' },
      pullPage('うんとこしょ\nどっこいしょ', 1),
      pullPage('おばあさんも\nうんとこしょ', 2),
      pullPage('まごも いぬも\nうんとこしょ', 4),
      pullPage('ねこも ねずみも\nうんとこしょ', 6),
      { text: 'みんなで\nちからを あわせて', svg: `${sparkleHidden}${bigKabu()}${field()}${pullers(6)}`,
        tap: (s, n) => {
          if (n < 3) { anim(q(s, '.line'), 'tug', 500); anim(q(s, '.kb .ch'), 'wiggle', 800); return; }
          if (n === 3) { stay(q(s, '.kb .ch'), 'rise'); q(s, '.spk-wrap').removeAttribute('hidden'); seq(qa(s, '.line .ch'), 'jump', 80, 700); setText(s, 'すっぽーん！\nぬけた！'); }
          else seq(qa(s, '.line .ch'), 'jump', 80, 700);
        },
        sfx: n => n === 3 ? 'fanfare' : 'boing', say: n => n < 3 ? 'うんとこしょ どっこいしょ' : n === 3 ? 'すっぽーん！ ぬけた！' : 'やったね' },
      { text: 'みんなで\nいただきます', svg: supper,
        tap: s => { anim(q(s, '.kk'), 'bounce', 900); seq(qa(s, '.ch:not(.kk):not(.sb)'), 'jump', 80, 700); }, sfx: 'chime', say: 'おいしいね' },
    ], p => K.isRoom(p) ? '' : outside),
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

// ===================== ももたろう =====================
{
  const G1 = '#c3cc9a', G2 = '#aebd88';
  const river = K.water('#93b8c6', 288);
  const bank = `<path d="M-20 252 C80 238 200 246 260 256 C330 266 380 258 420 250 V292 H-20Z" fill="${G2}"/>${K.tufts(232, G2, 5, 4)}`;
  const wave = (x, y, w, c = '#93b8c6') => K.waves(y, K.tint(c, -.1));
  const momo = (o = {}) => K.person('momo', o);
  const nobori = `<path d="M0 30 V-150" stroke="#8f6a4c" stroke-width="6" stroke-linecap="round"/><path class="o" d="M3 -146 H46 V-60 H3Z" fill="#fffaf0"/><g transform="translate(24 -104) scale(.26)">${K.peach()}</g>`;
  const dango = `<g transform="translate(77 6)"><circle class="o" r="9" fill="#f4ecd0"/></g>`;
  const pouch = `<path class="o" d="M26 46 c-8 10 -6 22 4 22 c10 0 12 -12 4 -22Z" fill="#f4ecd0"/><path d="M24 46 h10" stroke="#d9604c" stroke-width="3" stroke-linecap="round"/>`;
  const oni = (o = {}) => K.person('oni', o);
  const sea = K.water('#86aebf', 296);
  const kasumi = (y) => `<rect x="-20" y="${y}" width="290" height="13" rx="6.5" fill="#fffaf0" opacity=".7"/><rect x="170" y="${y + 26}" width="280" height="11" rx="5.5" fill="#fffaf0" opacity=".55"/>`;
  const shoji = `<g transform="translate(84 150)"><rect class="o" x="-44" y="-76" width="88" height="152" rx="2" fill="#fbf4e2"/><path d="M0 -76 V76 M-44 -38 H44 M-44 0 H44 M-44 38 H44 M-22 -76 V76 M22 -76 V76" stroke="#b9956a" stroke-width="2.5"/></g>`;
  const back = p => K.isRoom(p) ? `${shoji}<g transform="translate(316 132) scale(1.1)">${K.picture()}</g>` : `${K.mtns(232, '#8ea3a8')}${kasumi(64)}`;
  const tub = `<ellipse class="o" cx="0" cy="-10" rx="52" ry="15" fill="#d6e9ef"/><path class="o" d="M-52 -10 L-44 22 H44 L52 -10 C40 4 -40 4 -52 -10Z" fill="#b98a5c"/><path d="M-48 6 H48" stroke="#8f6a4c" stroke-width="4"/><path class="o" d="M-20 -22 C-6 -32 14 -30 24 -18 C12 -6 -10 -6 -20 -22Z" fill="#fffaf0"/>`;
  const hill = K.hills(G1, G2, 286);
  const meet = (who, cls, y) => `${hill}${at(momo({ arms: ['down', 'out'], look: 1, extra: dango + pouch }), 118, Y(.95, 334), .95)}${at(who, 296, y, cls === 'bd' ? 1 : .8, { cls: 'an' })}`;
  const boat = `<path class="o" d="M8 286 H214 L190 336 H38Z" fill="#a9774f"/><path d="M16 300 H206" stroke="#8f6a4c" stroke-width="3"/>`;
  const island = `<path class="o" d="M232 330 C236 262 258 244 270 204 L286 222 L302 176 L322 210 L346 182 L364 226 C392 246 406 290 430 330Z" fill="#7d7a86"/><path d="M270 204 L286 222 L302 176 L322 210 L346 182 L364 226" stroke="#63606c" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M286 330 C286 286 304 272 322 272 C342 272 358 288 358 330Z" fill="#3f3d48"/>`;
  const chest = `<rect class="o" x="-58" y="-18" width="116" height="62" rx="4" fill="#9a6b48"/><path class="o" d="M-62 -18 C-62 -58 62 -58 62 -18Z" fill="#b27b4f"/><path d="M-36 -46 V44 M36 -46 V44" stroke="#eac25a" stroke-width="7"/><rect class="o" x="-10" y="-24" width="20" height="20" rx="3" fill="#eac25a"/><g fill="#f4d164">${[[-22, -52], [0, -58], [22, -52], [-10, -62], [12, -64]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" stroke="#c9972e" stroke-width="2"/>`).join('')}</g>`;
  EHON.add({
    id: 'momotaro', shelf: 'mukashi', sky: 'washi', title: 'ももたろう', style: 'torn', paper: 'fibers', color: 'var(--paint-red)', bg: '#efe3c8', coverBg: '#ead9b8',
    cover: `${K.mtns(236, '#8ea3a8')}${hill}${at(K.peach(), 86, 286, .9)}${at(momo({ arms: ['down', 'up'] }), 214, Y(1.15, 348), 1.15)}${at(K.animal('dog', { look: -1 }), 334, Y(.52, 352), .52)}`,
    pages: K.backdrop([
      { text: 'おばあさんが\nかわで せんたく', svg: `${at(K.pine(), 340, 178, 1.1)}${bank}${river}${at(K.person('grandma', { arms: ['down', 'out'], look: 1 }), 118, Y(1, 280), 1, { cls: 'gm' })}${at(tub, 262, 306, 1.1)}${wave(262, 334, 70)}`,
        tap: s => anim(q(s, '.gm'), 'nod', 900), sfx: 'swish', say: 'じゃぶじゃぶ' },
      { text: 'どんぶらこ\nどんぶらこ', svg: `${bank}${river}${at(K.person('grandma', { eyes: 'wide', mouth: 'o', arms: 'up', look: 1 }), 70, Y(.7, 276), .7)}<g class="bob">${at(K.peach(), 246, 286, 1.45, { cls: 'pc' })}</g>${wave(246, 350, 110)}`,
        tap: s => anim(q(s, '.pc'), 'wiggle', 800), sfx: 'boing', say: 'どんぶらこ' },
      { text: 'おおきな ももを\nわって みると…', svg: `${K.floor('#d9c49a', 296)}${at(K.person('grandpa', { eyes: 'wide', mouth: 'o', look: 1, arms: 'up' }), 62, Y(.72, 322), .72)}${at(K.person('grandma', { eyes: 'wide', mouth: 'o', look: -1, arms: 'up' }), 340, Y(.7, 322), .7)}${at(K.person('baby', { c: '#f5a99b', arms: 'up', mouth: 'open' }), 200, Y(.9, 336), .9, { cls: 'bb', style: 'opacity:0' })}${at(K.peach(), 200, 250, 1.5, { cls: 'pc' })}`,
        tap: (s, n) => { if (n === 1) { stay(q(s, '.pc'), 'gone'); const b = q(s, '.bb'); b.style.opacity = 1; stay(b, 'appear'); setText(s, 'おぎゃー！\nあかちゃんだ'); } else anim(q(s, '.bb'), 'bounce', 900); },
        sfx: n => n === 1 ? 'pop' : 'boing', say: n => n === 1 ? 'おぎゃー！' : 'よしよし' },
      { text: 'ももたろうと\nなづけました', svg: `${K.floor('#d9c49a', 296)}${at(K.person('grandpa', { arms: 'up', eyes: 'happy', look: 1 }), 72, Y(.8, 326), .8)}${at(K.person('grandma', { arms: 'up', eyes: 'happy', look: -1 }), 330, Y(.78, 326), .78)}${at(K.person('baby', { c: '#f5a99b', arms: 'up', eyes: 'happy', mouth: 'open' }), 200, Y(.92, 342), .92, { cls: 'bb' })}`,
        tap: s => anim(q(s, '.bb'), 'jump', 700), sfx: 'chime', say: 'ももたろう' },
      { text: 'おおきく なって\nしゅっぱつ！', svg: `${hill}${at(K.person('grandma', { arms: ['wave', 'down'], look: 1, eyes: 'happy' }), 62, Y(.56, 318), .56)}${at(nobori, 251, 300, 1)}${at(momo({ arms: ['down', 'up'], extra: pouch, mouth: 'open' }), 196, Y(1.1, 344), 1.1, { cls: 'mm' })}`,
        tap: s => anim(q(s, '.mm'), 'jump', 700), sfx: 'whistle', say: 'いってきます！' },
      { text: 'いぬさん\nきびだんご どうぞ', svg: meet(K.animal('dog', { arms: 'up', look: -1, mouth: 'open' }), 'an', Y(.8, 336)),
        tap: s => anim(q(s, '.an'), 'jump', 700), sfx: 'boing', say: 'わんわん！ なかまに なるよ' },
      { text: 'さるさんも\nなかまに なった', svg: meet(K.animal('monkey', { arms: 'up', look: -1 }), 'an', Y(.8, 336)),
        tap: s => anim(q(s, '.an'), 'hop', 1200), sfx: 'boing', say: 'うっきっき！' },
      { text: 'きじさんも\nなかまに なった', svg: meet(K.bird(), 'bd', 200),
        tap: s => { const b = q(s, '.an'); b.style.transformBox = 'fill-box'; anim(b, 'flutter', 1800); }, sfx: 'sparkle', say: 'けーん けーん' },
      { text: 'おにがしまに\nついたよ', svg: `${sea}${island}${at(oni({ arms: 'up', mouth: 'open' }), 322, Y(.66, 318), .66, { cls: 'on' })}
        <g class="team">${at(K.bird(), 150, 150, .6)}${at(momo({ arms: ['down', 'up'], look: 1 }), 62, Y(.62, 318), .62)}${at(K.animal('dog', { look: 1 }), 122, Y(.44, 318), .44)}${at(K.animal('monkey', { look: 1, arms: 'up' }), 172, Y(.44, 318), .44)}</g>${boat}${wave(110, 332, 104, '#86aebf')}`,
        tap: (s, n) => { seq(qa(s, '.team .ch'), 'jump', 90, 700); anim(q(s, '.on'), 'shake', 500); if (n >= 2) setText(s, 'えいっ！\nおにさん まいった'); },
        sfx: 'boing', say: n => n >= 2 ? 'まいった まいった' : 'えいっ！' },
      { text: 'みんな なかよし\nただいま！', svg: `${K.floor('#d9c49a', 296)}<g transform="translate(300 216)">${K.sparkle(6, 74)}</g>${at(chest, 300, 268, 1)}${at(K.bird(), 300, 176, .5)}
        ${at(K.person('grandpa', { arms: 'up', eyes: 'happy', look: 1 }), 46, Y(.62, 322), .62)}${at(K.person('grandma', { arms: 'up', eyes: 'happy', look: 1 }), 112, Y(.6, 326), .6)}${at(momo({ arms: 'up', eyes: 'happy', mouth: 'open' }), 192, Y(.78, 344), .78)}${at(K.animal('dog', { arms: 'up', mouth: 'open', look: -1 }), 262, Y(.46, 352), .46)}${at(K.animal('monkey', { arms: 'up', look: -1 }), 348, Y(.46, 352), .46)}`,
        tap: s => seq(qa(s, '.ch'), 'jump', 70, 700), sfx: 'fanfare', say: 'ばんざーい' },
    ], back),
  });
}

// ===================== おむすび ころりん =====================
{
  const GR = '#b7c68e';
  const slope = `<path d="M-20 176 C120 196 236 262 316 314 C356 338 400 344 420 344 V420 H-20Z" fill="${GR}"/><path d="M-20 300 C100 300 220 340 300 380 C340 398 400 400 420 400 V420 H-20Z" fill="${K.tint(GR, -.07)}"/><g stroke="${K.tint(GR, -.22)}" stroke-width="3" fill="none" stroke-linecap="round">${[[40, 230], [150, 290], [60, 330], [230, 350], [20, 380]].map(([x, y]) => `<path d="M${x - 6} ${y} q1 -10 -3 -15 M${x} ${y} v-18 M${x + 6} ${y} q-1 -10 3 -15"/>`).join('')}</g>`;
  const holeAt = (x, y, s = 1) => at(K.hole({ rx: 40, ry: 16 }), x, y, s);
  const mouse = (o, x, y, s) => at(K.animal('mouse', Object.assign({ arms: 'up', eyes: 'happy', mouth: 'open' }, o)), x, y, s);
  const grandpa = (o, x, y, s, cls = 'gp') => at(K.person('grandpa', Object.assign({ c: '#7f9468', obi: '#d9a55a' }, o)), x, y, s, { cls });
  const under = '#6b5443', room = '#8f735c', fl = '#a98866';
  const note = (x, y, d = 0) => `<g class="zz" style="animation-delay:${d}s"><path d="M${x} ${y} v-26 l14 -5 v22" stroke="#f6e7c0" stroke-width="4" fill="none" stroke-linejoin="round"/><ellipse cx="${x - 5}" cy="${y}" rx="7" ry="5" fill="#f6e7c0"/><ellipse cx="${x + 9}" cy="${y - 9}" rx="7" ry="5" fill="#f6e7c0"/></g>`;
  const lantern = (x, y) => `<path d="M${x} ${y - 46} V${y - 22}" stroke="#4a3a34" stroke-width="3"/><circle cx="${x}" cy="${y}" r="38" fill="#f6d06a" opacity=".22"/><rect class="o" x="${x - 17}" y="${y - 22}" width="34" height="44" rx="12" fill="#f2a765"/><path d="M${x - 17} ${y - 8} h34 M${x - 17} ${y + 8} h34" stroke="#d9804a" stroke-width="2.5"/>`;
  const den = `<rect x="-20" y="-20" width="440" height="440" fill="${room}"/><path d="M-20 60 C80 30 320 30 420 60 V-20 H-20Z" fill="${under}"/><rect x="-20" y="306" width="440" height="120" fill="${fl}"/><path d="M-20 306 H420" stroke="${K.tint(fl, -.2)}" stroke-width="4"/>${lantern(70, 110)}${lantern(330, 110)}`;
  const usu = `<path class="o" d="M-34 -20 H34 L26 44 H-26Z" fill="#a9774f"/><ellipse class="o" cx="0" cy="-20" rx="34" ry="10" fill="#8f6a4c"/><ellipse class="o" cx="0" cy="-24" rx="22" ry="10" fill="#fffaf0"/>`;
  const firewood = `<g transform="rotate(-8)">${[[-16, 0], [0, -6], [16, 0], [-8, -16], [8, -16]].map(([x, y]) => `<circle class="o" cx="${x}" cy="${y}" r="9" fill="#c8925e"/><circle cx="${x}" cy="${y}" r="3.5" fill="#a26f43"/>`).join('')}<path d="M-28 -6 Q0 6 28 -6" stroke="#8f6a4c" stroke-width="4" fill="none"/></g>`;
  const back = p => p.dark ? '' : p.under ? '' : `${K.mtns(196, '#93a78f')}${K.farTrees(190, '#86a56c', 4, 7)}${K.birds(250, 50)}`;
  EHON.add({
    id: 'omusubi', shelf: 'mukashi', sky: 'washi', title: 'おむすび ころりん', style: 'torn', paper: 'fibers', color: 'var(--paint-teal)', bg: '#ece6cc', coverBg: '#e6dcbc',
    cover: `${K.mtns(196, '#93a78f')}${slope}${at(K.tree({ c: '#86a56c' }), 66, 176, 1)}${at(K.onigiri(), 196, 228, 1.25, { cls: 'om' })}<g stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"><path d="M112 190 q14 -8 26 2 M104 216 q12 -4 22 4"/></g>${holeAt(322, 352, 1.2)}${at(K.animal('mouse', { arms: 'up', look: -1, mouth: 'open' }), 346, Y(.46, 332), .46)}`,
    pages: K.backdrop([
      { text: 'おじいさん\nやまで おしごと', svg: `${slope}${at(K.tree({ c: '#86a56c' }), 318, 236, 1.15)}${at(firewood, 236, 268, 1.1)}${grandpa({ arms: ['down', 'up'], look: 1 }, 118, 150, 1)}`,
        tap: s => anim(q(s, '.gp'), 'nod', 900), sfx: 'tap', say: 'とんとん' },
      { text: 'おなか すいた\nおむすび たべよう', svg: `${slope}${at(K.tree({ c: '#86a56c' }), 330, 240, 1)}${grandpa({ arms: ['down', 'out'], eyes: 'happy', look: 1 }, 128, 156, 1)}${at(K.onigiri(), 222, 160, .5, { cls: 'om' })}`,
        tap: s => anim(q(s, '.om'), 'bounce', 900), sfx: 'pop', say: 'おいしそう' },
      { text: 'あっ！\nころころ ころりん', svg: `${slope}${grandpa({ arms: 'up', eyes: 'wide', mouth: 'o', look: 1 }, 84, 142, .82)}<g stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"><path d="M150 214 q14 -8 26 2 M146 238 q12 -4 22 4"/></g>${at(K.onigiri({ face: true, eyes: 'wide' }), 236, 250, .85, { cls: 'om' })}`,
        tap: s => anim(q(s, '.om'), 'roll', 1400), sfx: 'boing', say: 'ころころ ころりん' },
      { text: 'あなに\nすっとん', svg: `${slope}${holeAt(300, 338, 1.5)}${at(K.onigiri({ face: true, eyes: 'wide' }), 296, 270, .8, { cls: 'om' })}`,
        tap: s => stay(q(s, '.om'), 'fall'), sfx: 'down', say: 'すっとん' },
      { text: 'あなの なかから\nうたが きこえる', under: true, svg: `<rect x="-20" y="84" width="440" height="340" fill="${under}"/><path d="M-20 60 C100 50 300 50 420 60 V96 H-20Z" fill="${GR}"/><rect x="176" y="70" width="48" height="76" fill="#4a3a34"/><ellipse cx="200" cy="72" rx="30" ry="9" fill="#4a3a34"/><rect x="26" y="136" width="348" height="250" rx="70" fill="${room}"/><path d="M26 316 H374 V330 C374 366 346 386 316 386 H84 C54 386 26 366 26 330Z" fill="${fl}"/>${lantern(96, 196)}${lantern(304, 196)}
        <g class="mice">${mouse({ look: 1 }, 112, Y(.62, 344), .62)}${mouse({}, 200, Y(.68, 352), .68)}${mouse({ look: -1 }, 288, Y(.62, 344), .62)}</g>${note(150, 196)}${note(246, 180, .9)}`,
        tap: s => seq(qa(s, '.mice .ch'), 'dance', 120, 1200), sfx: 'chime', say: 'おむすび ころりん すっとんとん' },
      { text: 'ねずみの おうちに\nごしょうたい', svg: `${den}${grandpa({ arms: 'up', eyes: 'happy', look: 1 }, 122, Y(1, 344), 1)}<g class="mice">${mouse({ look: -1 }, 256, Y(.56, 346), .56)}${mouse({ look: -1, arms: ['wave', 'down'] }, 336, Y(.5, 338), .5)}</g>`, dark: true, bg: '#5e4a3c',
        tap: s => { anim(q(s, '.gp'), 'jump', 700); seq(qa(s, '.mice .ch'), 'jump', 100, 700); }, sfx: 'boing', say: 'いらっしゃい' },
      { text: 'みんなで\nおどろう', svg: `${den}${note(150, 150)}${note(262, 136, .9)}${at(usu, 330, 300, 1)}${grandpa({ arms: 'up', eyes: 'happy', mouth: 'open' }, 196, Y(.95, 350), .95)}${mouse({ look: 1 }, 66, Y(.5, 346), .5)}${mouse({ look: -1 }, 330, Y(.46, 268), .46)}`, dark: true, bg: '#5e4a3c',
        tap: s => seq(qa(s, '.ch'), 'dance', 100, 1200), sfx: 'chime', say: 'すっとんとん すっとんとん' },
      { text: 'おみやげ\nありがとう', svg: `${slope}${grandpa({ arms: 'up', eyes: 'happy', look: 1 }, 100, 148, .9)}<g transform="translate(276 250)"><g class="spk-wrap" hidden>${K.sparkle(6, 84)}</g></g>${at(K.box({ c: '#9a6b48' }), 276, 300, .85)}${at(K.lid({ c: '#7f5638' }), 276, 250, .85, { cls: 'ld' })}`,
        tap: (s, n) => { if (n === 1) { stay(q(s, '.ld'), 'lift'); q(s, '.spk-wrap').removeAttribute('hidden'); setText(s, 'わあ！\nきらきら'); } else anim(q(s, '.gp'), 'jump', 700); },
        sfx: n => n === 1 ? 'sparkle' : 'chime', say: n => n === 1 ? 'わあ！ きらきら' : 'ありがとう' },
    ], back),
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
