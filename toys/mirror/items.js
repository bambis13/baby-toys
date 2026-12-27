// へんしんアイテムの絵。
// 座標は顔のものさし：左右の目のまんなかが (0,0)、目と目の間が 100、口は (0,100) あたり。
//   head  … 頭にのせるもの    eyes … めがね
//   paint … 顔にぬるもの（目と口の位置に合わせて のびちぢみする）。nose と書いたものは鼻の先が (0,0)
(function () {
  const INK = '#4a2f2a';
  const line = (w) => `stroke="${INK}" stroke-width="${w || 5}" stroke-linejoin="round" stroke-linecap="round"`;
  const twice = (f) => f(-1) + f(1);                                    // 左右に1つずつ
  const flip = (s) => s + `<g transform="scale(-1 1)">${s}</g>`;        // 左の絵を右にも
  const star = (x, y, r, a) => {
    let p = '';
    for (let i = 0; i < 10; i++) {
      const q = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? r * 0.5 : r;
      p += (i ? 'L' : 'M') + (x + Math.cos(q) * l).toFixed(1) + ' ' + (y + Math.sin(q) * l).toFixed(1);
    }
    return `<path d="${p}Z" ${a || ''}/>`;
  };
  const heart = (x, y, r, a) => `<path transform="translate(${x} ${y}) scale(${r / 50})" d="M0 44C-62 4-52-42-24-42-10-42-2-32 0-24 2-32 10-42 24-42 52-42 62 4 0 44Z" ${a || ''}/>`;
  const shine = (x, y) => `<path d="M${x - 20} ${y - 4}q4-18 20-22" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>`;
  const bridge = (c) => `<path d="M-16-4Q0-18 16-4" stroke="${INK}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M-16-4Q0-18 16-4" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const arms = (c, x) => twice((d) => `<path d="M${d * (x || 94)}-4L${d * 128}-12" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M${d * (x || 94)}-4L${d * 128}-12" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`);
  const flower = (x, y, r, c, c2) => {
    let s = '';
    for (let i = 0; i < 5; i++) s += `<circle cx="${(x + Math.cos(i * 1.257 - 1.57) * r * 0.62).toFixed(1)}" cy="${(y + Math.sin(i * 1.257 - 1.57) * r * 0.62).toFixed(1)}" r="${r * 0.46}" fill="${c}" ${line(4)}/>`;
    for (let i = 0; i < 5; i++) s += `<circle cx="${(x + Math.cos(i * 1.257 - 1.57) * r * 0.5).toFixed(1)}" cy="${(y + Math.sin(i * 1.257 - 1.57) * r * 0.5).toFixed(1)}" r="${r * 0.42}" fill="${c}"/>`;
    return s + `<circle cx="${x}" cy="${y}" r="${r * 0.32}" fill="${c2}"/>`;
  };
  const cheeks = (c, r) => twice((d) => `<circle cx="${d * 78}" cy="62" r="${(r || 30) * 1.25}" fill="${c}" opacity=".28"/><circle cx="${d * 78}" cy="62" r="${r || 30}" fill="${c}" opacity=".5"/>`);
  const lips = (c, dark) => `<path d="M-46 97Q-28 76-12 80 0 84 0 84 0 84 12 80 28 76 46 97 28 130 0 130-28 130-46 97Z" fill="${c}"/><path d="M-42 98Q-14 92 0 98 14 92 42 98 14 106 0 103-14 106-42 98Z" fill="${dark}"/><path d="M-16 117q14 6 26 0" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>`;
  const lashes = `<path d="M-92-4Q-52-40-14-2" stroke="#2b1d2b" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-88-9l-17-13M-77-18l-12-19M-62-25l-5-21M-45-26l4-21" stroke="#2b1d2b" stroke-width="6" stroke-linecap="round"/>`;

  const eyes = {
    maru: arms('#e8453c') + twice((d) => `<circle cx="${d * 52}" cy="0" r="42" fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="20"/><circle cx="${d * 52}" cy="0" r="42" fill="none" stroke="#e8453c" stroke-width="12"/>${shine(d * 52, -2)}`) + bridge('#e8453c'),
    hoshi: arms('#ffc928', 88) + twice((d) => star(d * 56, 4, 70, `fill="#ff6fae" fill-opacity=".62" stroke="${INK}" stroke-width="24" stroke-linejoin="round"`) + star(d * 56, 4, 70, 'fill="none" stroke="#ffc928" stroke-width="15" stroke-linejoin="round"') + shine(d * 56, 4)) + bridge('#ffc928'),
    heart: arms('#ff4f8b', 90) + twice((d) => heart(d * 55, 4, 58, `fill="#ff8fbb" fill-opacity=".6" stroke="${INK}" stroke-width="20" stroke-linejoin="round"`) + heart(d * 55, 4, 58, 'fill="none" stroke="#ff4f8b" stroke-width="12" stroke-linejoin="round"') + shine(d * 55, -4)) + bridge('#ff4f8b'),
    sungura: arms('#2c2a33', 104) + `<path d="M-112-34H112Q116 6 96 32 84 44 56 44 24 44 14 8 0-6-14 8-24 44-56 44-84 44-96 32-116 6-112-34Z" fill="#2c2a33" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + twice((d) => `<path d="M${d * 55 - 38}-22h76q0 34-14 46-10 8-24 8t-24-8q-14-12-14-46Z" fill="url(#mSun)"/><path d="M${d * 55 - 22}-16l-8 30M${d * 55 - 4}-16l-12 42" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`),
    guruguru: arms('#3b8fe0') + twice((d) => `<circle cx="${d * 53}" cy="0" r="46" fill="#fffdf4" stroke="${INK}" stroke-width="18"/><circle cx="${d * 53}" cy="0" r="46" fill="none" stroke="#3b8fe0" stroke-width="10"/><g class="turn" style="transform-origin:${d * 53}px 0"><path transform="translate(${d * 53} 0)" d="M0 0C6-8 14 0 8 9-2 20-20 8-16-8-10-28 20-26 26-4 30 22 4 38-16 30" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>`) + bridge('#3b8fe0'),
    medama: arms('#53b848') + twice((d) => `<circle cx="${d * 54}" cy="-2" r="52" fill="#fff" stroke="${INK}" stroke-width="6"/><g class="look"><circle cx="${d * 54}" cy="6" r="25" fill="#2b2430"/><circle cx="${d * 54 - 9}" cy="-4" r="8" fill="#fff"/></g><path d="M${d * 54 - 46}-22q46-44 92 0" fill="none" stroke="#53b848" stroke-width="13" stroke-linecap="round"/>`),
    hana: arms('#ffd23e', 84) + twice((d) => flower(d * 57, 0, 64, d < 0 ? '#ff8a3c' : '#a56be0', 'transparent') + `<circle cx="${d * 57}" cy="0" r="30" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${d * 57}" cy="0" r="30" fill="url(#mSky)"/>${shine(d * 57 + 3, 4)}`) + bridge('#ffd23e'),
    niji: arms('#e8453c', 98) + twice((d) => ['#e8453c', '#ff9d2e', '#ffd93b', '#4cb85c', '#3b8fe0', '#8e5bd0'].map((c, i) => `<path d="M${d * 55 - 46} ${-30 + i * 11}h92" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`).join('') + `<rect x="${d * 55 - 54}" y="-42" width="108" height="78" rx="26" fill="none" stroke="${INK}" stroke-width="18"/><rect x="${d * 55 - 54}" y="-42" width="108" height="78" rx="26" fill="none" stroke="#fff" stroke-width="10"/>`),
  };

  const bow = (c, c2, dots) => {
    const wing = `<path d="M-12 0C-40-62-130-88-142-52-150-20-150 26-140 50-124 84-40 58-12 0Z" fill="${c}" ${line(6)}/><path d="M-20-2q-40-18-74-14M-20 8q-36 12-66 26" fill="none" stroke="${c2}" stroke-width="8" stroke-linecap="round"/>` + (dots ? '<circle cx="-112" cy="-32" r="12" fill="#fff"/><circle cx="-78" cy="-48" r="9" fill="#fff"/><circle cx="-118" cy="18" r="11" fill="#fff"/><circle cx="-84" cy="46" r="9" fill="#fff"/><circle cx="-76" cy="6" r="10" fill="#fff"/>' : '');
    return `<path d="M-10 6l-46 84 34-6 14 24 20-94zM10 6l46 84-34-6-14 24-20-94z" fill="${c2}" ${line(6)}/>` + flip(wing) + `<rect x="-27" y="-30" width="54" height="60" rx="20" fill="${c}" ${line(6)}/><path d="M-10-14q-5 12 0 26" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/>`;
  };
  const ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${line(5)}/>`;
  const head = {
    ribbon: `<g transform="translate(0 -192) scale(1.1)">${bow('#ff3f5e', '#c9213f')}</g>`,
    mizutama: `<g transform="translate(66 -168) rotate(16) scale(1.05)">${bow('#ff86bd', '#e14d92', true)}</g>`,
    kanmuri: `<path d="M-118-122L-134-250-70-192-46-282 0-206 46-282 70-192 134-250 118-122Q0-90-118-122Z" fill="#ffcb2f" ${line(6)}/><path d="M-116-138Q0-108 116-138" stroke="#e59a12" stroke-width="12" fill="none"/>` + ball(-134, -254, 14, '#ff5a7d') + ball(-46, -288, 14, '#4aa8ff') + ball(46, -288, 14, '#59c65b') + ball(134, -254, 14, '#ff5a7d') + heart(0, -158, 26, `fill="#ff3f6e" ${line(5)}`) + ball(-62, -156, 13, '#7fd4ff') + ball(62, -156, 13, '#7fd4ff'),
    party: `<path d="M-84-118Q-34-250 6-388 60-250 92-118 6-84-84-118Z" fill="#3aa7e8" ${line(6)}/><path d="M-66-166Q8-134 76-166L64-204Q6-178-50-206ZM-34-250Q6-230 48-250L34-296Q8-284-20-296Z" fill="#ffd93b"/>` + star(-30, -134, 14, 'fill="#fff"') + star(40, -226, 13, 'fill="#fff"') + star(8, -218, 12, 'fill="#fff"') + [-84, -50, -14, 22, 58, 92].map((x, i) => ball(x, -112 + (i % 5 ? 10 : 0), 18, i % 2 ? '#ff6fae' : '#fff')).join('') + ball(6, -390, 26, '#ff5a5a'),
    neko: flip(`<path d="M-128-108Q-150-210-124-258-72-236-34-160Z" fill="#4b4048" ${line(6)}/><path d="M-112-140Q-124-196-112-224-82-206-62-168Z" fill="#ff9fc0"/>`) + `<path d="M-128-96Q0-200 128-96" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-128-96Q0-200 128-96" stroke="#4b4048" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    usagi: `<g class="flop"><path d="M-86-150C-124-250-118-372-78-376-38-376-26-260-34-158Z" fill="#fff" ${line(6)}/><path d="M-74-176C-96-250-92-336-76-340-58-340-50-250-52-178Z" fill="#ffa3c4"/><path d="M34-158C26-260 40-376 80-370 104-364 112-330 142-316 150-298 128-288 112-292 108-240 102-196 86-150Z" fill="#fff" ${line(6)}/><path d="M52-178C48-250 58-336 76-338 88-330 90-250 72-176Z" fill="#ffa3c4"/></g><path d="M-128-96Q0-204 128-96" stroke="${INK}" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M-128-96Q0-204 128-96" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round"/>`,
    hanakan: `<path d="M-126-92Q0-186 126-92" stroke="#4e9e4a" stroke-width="16" fill="none" stroke-linecap="round"/>` + [[-122, -100, 34, '#ffd23e', '#ff8a3c'], [-72, -138, 42, '#ff6f91', '#ffe066'], [72, -138, 42, '#8f7bea', '#ffe066'], [122, -100, 34, '#ffd23e', '#ff8a3c'], [0, -156, 52, '#fff', '#ffc928']].map((f) => flower(...f)).join(''),
    propeller: `<path d="M-122-104Q-122-236 0-236 122-236 122-104 0-140-122-104Z" fill="#ff5a4a" ${line(6)}/><path d="M-46-119Q-52-206 0-236 52-206 46-119 0-128-46-119Z" fill="#ffd93b" ${line(5)}/><path d="M0-236Q66-226 86-112L122-104Q122-236 0-236Z" fill="#3aa7e8" ${line(5)}/><path d="M-128-100Q0-142 128-100" stroke="${INK}" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M-128-100Q0-142 128-100" stroke="#4cb85c" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M0-238v-34" ${line(12)}/><g class="spin" style="transform-origin:0 -276px"><path d="M0-276C-30-304-98-300-104-278-98-254-30-250 0-276 30-304 98-300 104-278 98-254 30-250 0-276Z" fill="#ffd93b" ${line(6)}/></g>` + ball(0, -276, 11, '#ff5a4a'),
  };

  const stripes = ['#ff4f5e', '#ff9d2e', '#ffe03b', '#4cc764', '#3f9bf0', '#9a62e0'];
  // 顔にぬるもの・つけるもの。1つずつの部品に分けてある（face か nose のどちらかに かく）
  const paint = {
    hoppe: { face: cheeks('#ff4a5c', 34) },
    akakuchi: { face: lips('#f0324b', '#a5122c') },
    pinkkuchi: { face: lips('#ff2a8a', '#a80d57') },
    murakuchi: { face: lips('#7a35d8', '#3d1379') },
    matsuge: { face: flip(`<path d="M-104-2Q-54-74-6-6-30-28-54-28-80-26-104-2Z" fill="#8a4be0" opacity=".8"/><path d="M-98-10Q-54-58-12-10-32-26-54-26-78-24-98-10Z" fill="#37c6e8" opacity=".75"/>` + lashes) },
    akahana: { nose: `<circle r="30" fill="#f5333f" ${line(5)}/><ellipse cx="-10" cy="-11" rx="9" ry="7" fill="#fff" opacity=".85"/>` },
    ookuchi: { face: `<path d="M-72 84Q-40 74 0 78 40 74 72 84 58 142 0 144-58 142-72 84Z" fill="#fff" opacity=".9"/><path d="M-58 92Q0 82 58 92 40 130 0 130-40 130-58 92Z" fill="#ee2f3f"/><path d="M-44 98Q0 92 44 98 0 112-44 98Z" fill="#8e1424"/>` },
    nekohana: { nose: `<path d="M-23-10Q0-22 23-10 18 12 0 17-18 12-23-10Z" fill="#ff6f9c" ${line(5)}/><ellipse cx="-7" cy="-7" rx="6" ry="4" fill="#fff" opacity=".8"/>` },
    nekohige: { face: flip('<path d="M-52 64l-84-18M-54 78h-88M-52 92l-82 20" stroke="#3a2d36" stroke-width="7" stroke-linecap="round"/>') + '<path d="M0 66v18M0 84q-14 22-32 10M0 84q14 22 32 10" stroke="#3a2d36" stroke-width="7" stroke-linecap="round" fill="none"/>' },
    niji: { face: flip(stripes.map((c, i) => `<path d="M-${112 - i * 2} ${28 + i * 9}Q-78 ${18 + i * 9}-44 ${34 + i * 9}" stroke="${c}" stroke-width="10" fill="none"/>`).join('')) },
    kumadori: { face: flip('<path d="M-14-22Q-52-62-104-66-74-46-62-36-34-26-14-22Z" fill="#e0202c"/><path d="M-96 8Q-70 40-32 38-62 58-100 44-88 78-60 100-108 86-116 34-108 24-96 8Z" fill="#e0202c"/><path d="M-10-36Q-22-74-52-100-16-92 0-52Z" fill="#e0202c"/><path d="M-90-3Q-50-36-12 2" stroke="#1d1a20" stroke-width="9" fill="none" stroke-linecap="round"/>') },
    hige: { face: flip('<path d="M0 74C-22 56-52 66-70 84-88 98-108 92-108 74-122 96-104 118-76 116-42 114-14 104 0 86Z" fill="#3b2a26"/><path d="M-20 80q-26 0-44 20" stroke="#76574c" stroke-width="5" fill="none" stroke-linecap="round"/>') },
    mayuge: { face: flip('<path d="M-88-50Q-54-80-14-50-18-38-28-38-58-54-84-36Z" fill="#3b2a26"/>') },
    hoshime: { face: star(-50, 0, 82, 'fill="#7a35d8" opacity=".78"') + star(-50, 0, 82, 'fill="none" stroke="#ffd93b" stroke-width="7" stroke-linejoin="round"') },
    inazuma: { face: '<path d="M96-46L62-6h20L58 44l48-56H84Z" transform="translate(16 62)" fill="#19c3e6" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' },
  };

  // 変装の組み合わせ。一度につくのは 1つか2つ だけ。書き方は 'head:名前' 'eyes:名前' 'paint:名前'
  const one = (slot, o) => Object.keys(o).map((k) => [slot + ':' + k]);
  const sets = {
    // 頭をさわったとき
    head: one('head', head).concat([
      ['head:neko', 'paint:nekohana'], ['head:usagi', 'paint:hoppe'], ['head:kanmuri', 'paint:pinkkuchi'],
      ['head:party', 'paint:akahana'], ['head:hanakan', 'paint:hoppe'], ['head:ribbon', 'paint:akakuchi'],
    ]),
    // 目のあたりをさわったとき
    eyes: one('eyes', eyes).concat([
      ['eyes:maru', 'paint:hige'], ['eyes:guruguru', 'paint:akahana'], ['eyes:sungura', 'paint:hige'],
      ['eyes:heart', 'paint:pinkkuchi'], ['eyes:hoshi', 'paint:murakuchi'], ['paint:matsuge'],
    ]),
    // ほっぺ・鼻・口をさわったとき
    paint: [
      ['paint:nekohana', 'paint:nekohige'], ['paint:akahana', 'paint:ookuchi'], ['paint:hoppe', 'paint:akakuchi'],
      ['paint:matsuge', 'paint:pinkkuchi'], ['paint:mayuge', 'paint:hige'], ['paint:hoshime', 'paint:inazuma'],
      ['paint:kumadori'], ['paint:niji'], ['paint:hige'], ['paint:akahana'], ['paint:hoppe'], ['paint:pinkkuchi'],
    ],
  };
  // スワイプ：にじのカーテンのあとに、どれかの2つ組
  sets.swipe = [].concat(sets.head, sets.eyes, sets.paint).filter((x) => x.length === 2);

  // カメラが使えないとき（ゆるしていない・まだ聞かれている）に 鏡にうつる くま
  const bear = flip(`<circle cx="-140" cy="-120" r="58" fill="#b9794a" ${line(7)}/><circle cx="-140" cy="-120" r="32" fill="#f0c49a"/>`) +
    `<path d="M-120 330Q-130 210 0 196 130 210 120 330Z" fill="#e9b949" ${line(7)}/><ellipse cx="0" cy="28" rx="190" ry="180" fill="#c98a58" ${line(7)}/><ellipse cx="0" cy="88" rx="78" ry="64" fill="#f6dcb8"/>` +
    twice((d) => `<g class="blink" style="transform-origin:${d * 50}px 0"><circle cx="${d * 50}" cy="0" r="17" fill="#2b2024"/><circle cx="${d * 50 - 5}" cy="-6" r="6" fill="#fff"/></g>`) +
    `<ellipse cx="0" cy="52" rx="22" ry="16" fill="#3a2824"/><path d="M0 68v16M0 84q-16 24-38 10M0 84q16 24 38 10" fill="none" ${line(7)}/>`;

  const defs = '<linearGradient id="mSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3fd0"/><stop offset=".55" stop-color="#e2489a"/><stop offset="1" stop-color="#ffb347"/></linearGradient><linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset="1" stop-color="#d9f4ff"/></linearGradient>';
  window.MIRROR = { head, eyes, paint, sets, bear, defs };
})();
