// へんしんアイテムの絵。
// 座標は顔のものさし：左右の目のまんなかが (0,0)、目と目の間が 100、口は (0,100) あたり。
//   head  … 頭にのせるもの    eyes … めがね
//   paint … 顔にぬるもの（目と口の位置に合わせて のびちぢみする）。nose と書いたものは鼻の先が (0,0)
//
// 4つの系統があり、系統ごとに 絵のかき方を変えている（混ざらないよう、部品は系統ごとの関数で かく）：
//   omoshiro … おもしろ：太い黒い線・原色・あみ点の まんが
//   kawaii   … かわいい：線なし・パステルのグラデーション・つやの ぷっくりシール
//   shigoto  … なりきり（しごと）：線なし・ベタ塗り・半分だけ影の 切り紙
//   doubutsu … なりきり（どうぶつ）：1本ずつ かいた毛で ふわふわの ぬいぐるみ
(function () {
  const twice = (f) => f(-1) + f(1);                                    // 左右に1つずつ
  const flip = (s) => s + `<g transform="scale(-1 1)">${s}</g>`;        // 左の絵を右にも
  const p = (d, a) => `<path d="${d}" ${a || ''}/>`;
  const dot = (x, y, r, a) => `<circle cx="${x}" cy="${y}" r="${r}" ${a || ''}/>`;
  const oval = (x, y, rx, ry, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${a || ''}/>`;
  const starD = (x, y, r, inner) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const q = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? r * (inner || 0.5) : r;
      d += (i ? 'L' : 'M') + (x + Math.cos(q) * l).toFixed(1) + ' ' + (y + Math.sin(q) * l).toFixed(1);
    }
    return d + 'Z';
  };
  const HEART = 'M0 44C-62 4-52-42-24-42-10-42-2-32 0-24 2-32 10-42 24-42 52-42 62 4 0 44Z';
  const heart = (x, y, r, a) => `<path transform="translate(${x} ${y}) scale(${r / 50})" d="${HEART}" ${a || ''}/>`;

  // ---------- おもしろ（まんが）----------
  const INK = '#17121c';
  const ink = (w) => `stroke="${INK}" stroke-width="${w || 8}" stroke-linejoin="round" stroke-linecap="round"`;
  const comic = (d, c, w) => p(d, `fill="${c}"`) + p(d, 'fill="url(#mDots)"') + p(d, `fill="none" ${ink(w)}`);   // 色 → あみ点 → 線
  const comicArms = twice((d) => p(`M${d * 98}-4L${d * 130}-14`, ink(12)));
  const omoshiro = {
    head: {
      sakana: `<g transform="translate(0 -168) rotate(-6)">${comic('M92 0Q132-52 164-56 150-6 164 50 126 44 92 0Z', '#ff7b1c')}${comic('M-150 6Q-96-72 0-66 74-60 104 0 70 62-4 66-98 70-150 6Z', '#ff9d1f')}${comic('M-20-64Q8-112 60-96 46-74 40-54Z', '#ff7b1c', 7)}${p('M-62-46Q-34 0-62 50M-14-24q16 12 0 28M20-28q16 14 0 32M16 14q14 12 0 26M52-14q12 12 0 26', `fill="none" ${ink(6)}`)}${dot(-98, -14, 21, `fill="#fff" ${ink(6)}`)}${dot(-94, -10, 9, `fill="${INK}"`)}${p('M-150 8q22 12 34-2', `fill="none" ${ink(6)}`)}${p('M-176-40q-14-18 0-34M-196-20q-22-14-14-36', `fill="none" stroke="#33b6ff" stroke-width="8" stroke-linecap="round"`)}</g>`,
      tamago: comic('M-140-104C-176-140-130-188-86-178-66-232 4-236 34-206 90-226 144-184 122-146 164-124 140-86 108-96 104-62 70-64 66-96 20-84-8-98-36-92-40-52-84-54-82-94-104-84-126-88-140-104Z', '#fff') + `<g>${dot(4, -166, 52, 'fill="#ffb300"')}${dot(4, -166, 52, 'fill="url(#mDots)"')}${dot(4, -166, 52, `fill="none" ${ink()}`)}${p('M-24-182q8-18 26-20', 'fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"')}</g>`,
      propeller: comic('M-124-102Q-124-238 0-238 124-238 124-102 0-138-124-102Z', '#ff2f2f') + comic('M-46-119Q-52-208 0-238 52-208 46-119 0-128-46-119Z', '#ffe100', 7) + comic('M-138-94Q0-150 138-94L132-76Q0-122-132-76Z', '#18a0ff') + p('M0-240v-34', ink(14)) + `<g class="spin" style="transform-origin:0 -280px">${comic('M0-280C-34-316-112-310-116-280-112-250-34-246 0-280 34-314 112-310 116-280 112-250 34-246 0-280Z', '#2ecc40')}</g>` + dot(0, -280, 14, `fill="#ff2f2f" ${ink(7)}`),
      chonmage: comic('M-136-66Q-146-196 0-204 146-196 136-66 112-128 88-136 40-116 0-116-40-116-88-136-112-128-136-66Z', '#2b2b3d') + p('M-86-138Q-60-178 0-180 60-178 86-138 40-118 0-118-40-118-86-138Z', `fill="#ffd9b8" ${ink(6)}`) + comic('M-26-184Q-34-262 0-292 60-306 78-268 60-250 34-250 22-226 26-184Z', '#2b2b3d') + p('M-26-206h52', `stroke="#fff" stroke-width="16"`) + p('M-30-216h58M-30-196h58', ink(5)),
    },
    eyes: {
      guruguru: comicArms + twice((d) => dot(d * 54, 0, 50, `fill="#fffbe6" ${ink(10)}`) + `<g class="turn" style="transform-origin:${d * 54}px 0"><path transform="translate(${d * 54} 0)" d="M0 0C6-8 14 0 8 9-2 20-20 8-16-8-10-28 20-26 26-4 30 22 4 38-16 30-38 18-38-14-22-30" fill="none" stroke="#ff2f2f" stroke-width="9" stroke-linecap="round"/></g>`),
      medama: twice((d) => dot(d * 56, -2, 58, `fill="#fff" ${ink(9)}`) + p(`M${d * 56 - 40} 18q14 6 22 0M${d * 56 + 40} 22q-14 2-20-6`, 'fill="none" stroke="#ff5a5a" stroke-width="4" stroke-linecap="round"') + `<g class="look">${dot(d * 56, 6, 25, `fill="${INK}"`)}${dot(d * 56 - 9, -4, 9, 'fill="#fff"')}</g>`),
      bane: { art: twice((d) => { const c = `M${d * 48} 0C${d * 84}-6 ${d * 84}-22 ${d * 50}-22S${d * 28}-38 ${d * 62}-42 ${d * 92}-60 ${d * 60}-62 ${d * 44}-80 ${d * 70}-84`; return dot(d * 50, 2, 24, `fill="#ffe100" ${ink(8)}`) + p(c, `fill="none" ${ink(17)}`) + p(c, 'fill="none" stroke="#d6dfe6" stroke-width="8" stroke-linecap="round"'); }) + `<g class="look">${twice((d) => dot(d * 74, -118, 42, `fill="#fff" ${ink(8)}`) + dot(d * 70, -114, 18, `fill="${INK}"`) + dot(d * 70 - 6, -122, 7, 'fill="#fff"'))}</g>`, box: [-145, -180, 290, 225] },
    },
    paint: {
      ohige: { face: flip(p('M0 72C-22 50-56 60-74 80-92 98-116 90-114 66-132 92-112 122-80 120-42 118-14 106 0 88Z', `fill="#4b2a17" ${ink(6)}`) + p('M-24 80q-26 0-44 22', 'stroke="#a5663a" stroke-width="7" fill="none" stroke-linecap="round"')) },
      mayuge: { face: flip(p('M-104-46l10-26 12 10 12-20 12 16 14-18 10 20 14-10 6 34Q-50-62-104-46Z', `fill="#4b2a17" ${ink(6)}`)) },
      akahana: { nose: dot(0, 0, 36, 'fill="#ff2f2f"') + dot(0, 0, 36, 'fill="url(#mDots)"') + dot(0, 0, 36, `fill="none" ${ink()}`) + p('M-18-8q2-14 16-16', 'fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"') },
      ookuchi: { face: comic('M-78 84Q0 66 78 84 74 156 0 158-74 156-78 84Z', '#b3122a') + p('M-68 88Q0 74 68 88L64 108Q0 98-64 108Z', `fill="#fff" ${ink(5)}`) + p('M-36 82v20M0 78v22M36 82v20', ink(5)) + p('M-34 146Q0 116 34 146 0 160-34 146Z', 'fill="#ff7f9d"') },
      bero: { face: p('M-46 92Q0 108 46 92', `fill="none" ${ink(9)}`) + comic('M-26 100Q-30 164 0 168 30 164 26 100 0 108-26 100Z', '#ff5f86', 7) + p('M0 112v30', 'stroke="#b3224a" stroke-width="6" stroke-linecap="round"') },
    },
  };

  // ---------- かわいい（ぷっくりシール）----------
  const puff = (d, g, edge) => p(d, `fill="url(#${g})" stroke="${edge || '#fff'}" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`);
  const gloss = (x, y, rx, ry, r) => `<ellipse transform="translate(${x} ${y}) rotate(${r || 0})" rx="${rx}" ry="${ry}" fill="#fff" opacity=".75"/>`;
  const kira = (x, y, r, c) => p(`M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y} ${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r} ${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y} ${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z`, `fill="${c || '#fff'}"`);
  const softFlower = (x, y, r, g) => {
    let s = '';
    for (let i = 0; i < 5; i++) s += `<ellipse transform="translate(${x} ${y}) rotate(${i * 72}) translate(0 ${-r * 0.58})" rx="${r * 0.42}" ry="${r * 0.5}" fill="url(#${g})"/>`;
    return s + dot(x, y, r * 0.3, 'fill="#fff3b0"') + gloss(x - r * 0.08, y - r * 0.1, r * 0.1, r * 0.07);
  };
  const kArms = (g) => twice((d) => p(`M${d * 92}-6L${d * 128}-14`, `stroke="${g}" stroke-width="9" stroke-linecap="round"`));
  const kawaii = {
    head: {
      ribbon: `<g transform="translate(0 -172)">${puff('M-8 10Q-60 60-52 92-34 82-22 88-8 60 6 14ZM8 10Q60 60 52 92 34 82 22 88 8 60-6 14Z', 'kPink')}${flip(puff('M-14 0C-40-66-126-84-140-48-150-16-150 22-140 46-124 78-40 60-14 0Z', 'kPink') + gloss(-104, -40, 26, 10, -14) + p('M-28 0q-36-14-64-10', 'fill="none" stroke="#ff8fbd" stroke-width="6" stroke-linecap="round" opacity=".7"'))}${puff('M-26-20Q0-34 26-20 32 0 26 20 0 34-26 20-32 0-26-20Z', 'kPink')}${gloss(-8, -10, 9, 5)}</g>${kira(-150, -238, 16)}${kira(142, -100, 12)}`,
      tiara: puff('M-116-100Q-126-170-104-190-88-160-66-150-62-196-40-214-20-192-16-168-12-222 0-256 12-222 16-168 20-192 40-214 62-196 66-150 88-160 104-190 126-170 116-100 0-150-116-100Z', 'kGold') + heart(0, -180, 26, 'fill="url(#kPink)"') + gloss(-8, -190, 6, 4, -30) + twice((d) => dot(d * 42, -160, 12, 'fill="url(#kBlue)"') + gloss(d * 42 - 3, -164, 4, 3) + dot(d * 82, -138, 10, 'fill="url(#kMint)"') + dot(d * 104, -194, 9, 'fill="#fff"') + dot(d * 40, -218, 9, 'fill="#fff"')) + dot(0, -260, 11, 'fill="#fff"') + kira(66, -240, 15) + kira(-76, -232, 11),
      hanakan: softFlower(-124, -92, 34, 'kBlue') + softFlower(124, -92, 34, 'kBlue') + twice((d) => `<ellipse transform="translate(${d * 100} -118) rotate(${d * 60})" rx="13" ry="24" fill="url(#kMint)"/><ellipse transform="translate(${d * 36} -164) rotate(${d * 40})" rx="13" ry="24" fill="url(#kMint)"/>`) + softFlower(-74, -136, 46, 'kLilac') + softFlower(74, -136, 46, 'kLilac') + softFlower(0, -160, 56, 'kPink') + kira(-34, -204, 11) + kira(46, -196, 9),
      ichigo: puff('M-126-98Q-134-200-58-240 0-262 58-240 134-200 126-98 0-146-126-98Z', 'kBerry') + [[-84, -146], [-40, -178], [8, -160], [52, -186], [90, -146], [-60, -212], [18, -214]].map(([x, y]) => oval(x, y, 5, 8, 'fill="#fff0b8"')).join('') + puff('M0-236Q-34-216-64-228-56-256-26-258-36-282-14-292 0-276 0-268 0-276 14-292 36-282 26-258 56-256 64-228 34-216 0-236Z', 'kMint') + gloss(-84, -196, 12, 24, 34),
      tenshi: twice((d) => `<g transform="translate(${d * 116} -128) scale(${-d} 1) rotate(8)">${puff('M0 20Q30-46 74-60 78-40 68-30 84-30 88-22 80-6 68-2 78 2 78 12 40 40 0 20Z', 'kCloud')}</g>`) + oval(0, -246, 82, 24, 'fill="none" stroke="#fff" stroke-width="26"') + oval(0, -246, 82, 24, 'fill="none" stroke="url(#kGold)" stroke-width="16"') + p('M-62-258q22-10 48-11', 'fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"') + kira(104, -272, 14) + kira(-108, -262, 10),
    },
    eyes: {
      heart: kArms('#ff9ec8') + twice((d) => heart(d * 55, 4, 60, 'fill="#ffb3d4" fill-opacity=".42" stroke="#fff" stroke-width="24" stroke-linejoin="round"') + heart(d * 55, 4, 60, 'fill="none" stroke="url(#kPink)" stroke-width="15" stroke-linejoin="round"') + gloss(d * 55 - 22, -20, 11, 6, -35)) + p('M-14-8Q0-18 14-8', 'stroke="#ff9ec8" stroke-width="9" fill="none" stroke-linecap="round"'),
      hoshi: kArms('#ffd76a') + twice((d) => p(starD(d * 57, 4, 70, 0.56), 'fill="#fff0a8" fill-opacity=".4" stroke="#fff" stroke-width="26" stroke-linejoin="round"') + p(starD(d * 57, 4, 70, 0.56), 'fill="none" stroke="url(#kGold)" stroke-width="17" stroke-linejoin="round"') + gloss(d * 57 - 16, -14, 9, 5, -35)) + p('M-12-6Q0-14 12-6', 'stroke="#ffd76a" stroke-width="9" fill="none" stroke-linecap="round"'),
      hana: kArms('#c9b2ff') + twice((d) => { let s = ''; for (let i = 0; i < 6; i++) s += `<circle transform="translate(${d * 57} 0) rotate(${i * 60 + 30}) translate(0 -40)" r="23" fill="url(#${d < 0 ? 'kLilac' : 'kBlue'})"/>`; return s + dot(d * 57, 0, 36, 'fill="#fff"') + dot(d * 57, 0, 30, 'fill="url(#kLens)"') + gloss(d * 57 - 11, -11, 9, 5, -35); }),
    },
    paint: {
      hearthoppe: { face: twice((d) => dot(d * 80, 62, 42, 'fill="url(#kBlush)"') + heart(d * 80, 62, 22, 'fill="url(#kPink)" stroke="#fff" stroke-width="7" paint-order="stroke"') + gloss(d * 80 - 8, 55, 4, 3, -30)) },
      tsuyakuchi: { face: puff('M-42 97Q-26 78-11 81 0 85 0 85 0 85 11 81 26 78 42 97 26 126 0 126-26 126-42 97Z', 'kLip') + p('M-34 98Q-12 93 0 98 12 93 34 98', 'fill="none" stroke="#e0558e" stroke-width="4" stroke-linecap="round"') + gloss(-10, 113, 13, 4) + gloss(-16, 88, 7, 3, -12) },
      kiramatsuge: { face: flip(p('M-100-6Q-56-62-10-10-32-28-54-28-78-26-100-6Z', 'fill="url(#kLilac)" opacity=".85"') + p('M-92-6Q-54-38-16-4M-90-10q-12-4-18-13M-78-20q-9-6-13-17M-62-26q-5-9-5-19M-45-27q2-9 6-17', 'fill="none" stroke="#8a5fc0" stroke-width="5" stroke-linecap="round"') + kira(-54, -44, 9) + kira(-86, -34, 6)) },
      hoshihoppe: { face: twice((d) => p(starD(d * 66, 56, 13, 0.56), 'fill="url(#kGold)" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"') + p(starD(d * 92, 44, 17, 0.56), 'fill="url(#kPink)" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"') + p(starD(d * 90, 78, 11, 0.56), 'fill="url(#kBlue)" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"')) },
      nijihoppe: { face: twice((d) => `<g transform="translate(${d * 82} 74)">${['#ffb0c8', '#ffd9a0', '#fff3a6', '#b8efc4', '#b5dcff', '#d6c2ff'].map((c, i) => p(`M${-42 + i * 6} 0A${42 - i * 6} ${42 - i * 6} 0 0 1 ${42 - i * 6} 0`, `fill="none" stroke="${c}" stroke-width="6.5"`)).join('')}${twice((e) => oval(e * 30, 2, 18, 11, 'fill="#fff"') + dot(e * 30 - 4, -6, 9, 'fill="#fff"'))}</g>`) },
    },
  };

  // ---------- なりきり：しごと（切り紙）----------
  // 右半分に うすい影を重ねるだけで 立体に見せる。線は使わない
  let clips = 0;
  const cut = (d, c, x) => { const id = 'c' + (++clips); return p(d, `fill="${c}"`) + `<clipPath id="${id}"><path d="${d}"/></clipPath><rect clip-path="url(#${id})" x="${x || 0}" y="-430" width="300" height="700" fill="#1b2a49" opacity=".16"/>`; };
  const BRIM = 'M-136-88Q0-146 136-88 148-74 138-62 0-112-138-62-148-74-136-88Z';
  const shigoto = {
    head: {
      shoubou: cut('M-118-92Q-126-232 0-240 126-232 118-92 0-134-118-92Z', '#d8412f') + cut('M-14-250Q0-262 14-250L18-124Q0-130-18-124Z', '#f0b93a') + cut('M-170-78Q-150-110-112-112 0-150 112-112 150-110 170-78 150-54 116-72 0-116-116-72-150-54-170-78Z', '#b83224') + cut('M0-216L40-202Q42-156 0-134-42-156-40-202Z', '#f0b93a') + p('M0-200Q22-180 14-164 10-152 0-150-10-152-14-164-14-174-4-180-4-190 0-200Z', 'fill="#d8412f"'),
      keisatsu: cut('M-150-190Q-140-236 0-248 140-236 150-190 146-160 112-142 0-172-112-142-146-160-150-190Z', '#24457c') + cut('M-114-146Q0-178 114-146L118-104Q0-142-118-104Z', '#1a3059') + p('M-115-126Q0-160 115-126', 'fill="none" stroke="#e9b63c" stroke-width="7"') + cut('M-112-104Q0-140 112-104 104-66 0-84-104-66-112-104Z', '#11203d') + p(starD(0, -196, 30, 0.5), 'fill="#e9b63c"') + dot(0, -195, 9, 'fill="#fff3cf"'),
      kokku: cut('M-104-164Q-170-176-164-232-154-284-98-278-74-330 0-326 74-330 98-278 154-284 164-232 170-176 104-164Z', '#fbf7ee') + p('M-58-168Q-66-214-54-240M0-166v-70M58-168Q66-214 54-240', 'fill="none" stroke="#d9d2c4" stroke-width="7" stroke-linecap="round"') + cut('M-108-172Q0-200 108-172L114-96Q0-134-114-96Z', '#efe8da'),
      kouji: cut('M-122-96Q-130-232 0-240 130-232 122-96 0-136-122-96Z', '#f2b91f') + p('M-54-226Q-66-170-62-118M54-226Q66-170 62-118', 'fill="none" stroke="#d99a10" stroke-width="12" stroke-linecap="round"') + cut(BRIM, '#dda013') + cut('M-34-202h68v56h-68Z', '#fbf7ee') + p('M-8-196h16v14h14v16h-14v14h-16v-14h-14v-16h14Z', 'fill="#3d9a5b"'),
      untenshi: cut('M-128-206Q0-244 128-206L120-150Q0-184-120-150Z', '#3b4a5e') + cut('M-120-154Q0-188 120-154L120-102Q0-140-120-102Z', '#c9453a') + cut('M-112-104Q0-140 112-104 104-68 0-86-104-68-112-104Z', '#232d3b') + `<g transform="translate(0 -174)">${dot(0, 0, 25, 'fill="#e9b63c"')}${p('M-13-12h26v20h-26ZM-9 12h6l-5 7h-6ZM9 12h-6l5 7h6Z', 'fill="#3b4a5e"')}${p('M-8-8h16v8h-16Z', 'fill="#fbf7ee"')}</g>`,
      isha: cut('M-130-104Q0-162 130-104L128-82Q0-138-128-82Z', '#5c6b7c') + dot(0, -146, 44, 'fill="#c8d6df"') + dot(0, -146, 33, 'fill="#eef5f8"') + p('M0-190a44 44 0 0 1 0 88Z', 'fill="#1b2a49" opacity=".14"') + dot(0, -146, 9, 'fill="#5c6b7c"') + p('M-20-160l12-12', 'stroke="#fff" stroke-width="8" stroke-linecap="round"'),
      uchuu: { art: `<path fill-rule="evenodd" d="M0-222C-138-222-186-120-186-10-186 116-120 204 0 204S186 116 186-10C186-120 138-222 0-222ZM0-150C98-150 136-86 136-4S88 150 0 150-136 78-136-4-98-150 0-150Z" fill="#eef1f4"/><path fill-rule="evenodd" d="M0-222C138-222 186-120 186-10S120 204 0 204V150C88 150 136 78 136-4S98-150 0-150Z" fill="#1b2a49" opacity=".14"/>${p('M0-150C98-150 136-86 136-4S88 150 0 150-136 78-136-4-98-150 0-150Z', 'fill="#7ec3e8" opacity=".16"')}${p('M0-154C100-154 140-88 140-4S90 154 0 154-140 80-140-4-100-154 0-154Z', 'fill="none" stroke="#e07a2f" stroke-width="12"')}${p('M-108-52Q-92-104-46-124', 'fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".8"')}${twice((d) => `<rect x="${d * 190 - 18}" y="-44" width="36" height="84" rx="12" fill="#d5dbe2"/>`)}${p('M150-196V-262', 'stroke="#9aa6b3" stroke-width="8"')}${dot(150, -268, 14, 'fill="#d8412f"')}`, box: [-212, -290, 424, 500] },
      kaizoku: cut('M-172-96Q-150-196-66-206 0-262 66-206 150-196 172-96 92-152 0-146-92-152-172-96Z', '#2c2b38') + p('M-168-100Q-92-158 0-152 92-158 168-100', 'fill="none" stroke="#e9b63c" stroke-width="9" stroke-linecap="round"') + `<g transform="translate(0 -196)">${p('M-34 14L34 34M34 14L-34 34', 'stroke="#fbf7ee" stroke-width="9" stroke-linecap="round"')}${p('M-24-6Q-24-30 0-30T24-6Q24 8 13 11V22H-13V11Q-24 8-24-6Z', 'fill="#fbf7ee"')}${twice((d) => dot(d * 9, -6, 6, 'fill="#2c2b38"'))}</g>`,
    },
    eyes: {
      pilotmegane: twice((d) => p(`M${d * 98}-14L${d * 130}-18`, 'stroke="#c99a35" stroke-width="7" stroke-linecap="round"') + cut(`M${d * 10}-22Q${d * 54}-34 ${d * 98}-20 ${d * 104} 14 ${d * 78} 38 ${d * 44} 48 ${d * 20} 22 ${d * 8} 4 ${d * 10}-22Z`, '#3f6a55', d * 54) + p(`M${d * 10}-22Q${d * 54}-34 ${d * 98}-20 ${d * 104} 14 ${d * 78} 38 ${d * 44} 48 ${d * 20} 22 ${d * 8} 4 ${d * 10}-22Z`, 'fill="none" stroke="#e0b14a" stroke-width="7"') + p(`M${d * 54 - 26}-14l22 0-26 34Z`, 'fill="#fff" opacity=".28"')) + p('M-14-24H14M-10-8Q0-14 10-8', 'stroke="#e0b14a" stroke-width="7" fill="none"'),
      hakase: twice((d) => p(`M${d * 92}-4L${d * 128}-10`, 'stroke="#6a4a33" stroke-width="9"') + dot(d * 52, 0, 40, 'fill="#fff" fill-opacity=".25" stroke="#6a4a33" stroke-width="10"') + p(`M${d * 52 - 24} 8L${d * 52 + 4}-26M${d * 52 - 8} 18L${d * 52 + 20}-16`, 'stroke="#fff" stroke-width="7" opacity=".7"')) + p('M-13-4Q0-14 13-4', 'stroke="#6a4a33" stroke-width="9" fill="none"') + p('M94 4Q116 46 96 80', 'fill="none" stroke="#e0b14a" stroke-width="5" stroke-dasharray="7 5"'),
      sensui: p('M-132-20h264v26h-264Z', 'fill="#24303c"') + cut('M-112-44Q0-62 112-44 122 0 104 38 66 58 34 44 16 20 0 20-16 20-34 44-66 58-104 38-122 0-112-44Z', '#f08a24') + p('M-96-30Q0-44 96-30 102 0 90 26 62 40 42 30 24 4 0 4-24 4-42 30-62 40-90 26-102 0-96-30Z', 'fill="#a9dcee" opacity=".7"') + p('M-76-24l-18 40M-54-28l-28 56', 'stroke="#fff" stroke-width="8" opacity=".75"'),
      gantai: p('M-128-44L128-14', 'stroke="#2c2b38" stroke-width="9"') + cut('M-92-30Q-50-44-10-22-6 22-46 42-90 28-92-30Z', '#2c2b38', -50) + p('M-62-10l22 22M-40-10l-22 22', 'stroke="#fbf7ee" stroke-width="6" stroke-linecap="round"'),
    },
    paint: {
      mask: { face: p('M-96 64Q-124 40-126 20M96 64Q124 40 126 20M-88 122Q-118 80-126 20M88 122Q118 80 126 20', 'fill="none" stroke="#e8f1f3" stroke-width="6"') + cut('M-98 60Q-40 36 0 38 40 36 98 60 98 116 62 146 0 164-62 146-98 116-98 60Z', '#9fd3d6') + p('M-90 84Q0 68 90 84M-86 106Q0 94 86 106M-72 128Q0 120 72 128', 'fill="none" stroke="#7bb9be" stroke-width="6"') },
      kokkuhige: { face: cut('M0 82Q-16 66-40 74-62 84-84 64-76 98-44 98-14 98 0 88 14 98 44 98 76 98 84 64 62 84 40 74 16 66 0 82Z', '#4a3428') },
      kaizokuhige: { face: cut('M-102 40Q-86 78-52 72-20 62 0 74 20 62 52 72 86 78 102 40 112 120 62 150L40 140 24 168 0 146-24 168-40 140-62 150Q-112 120-102 40Z', '#6b3a24') + p('M-32 100Q0 88 32 100 0 118-32 100Z', 'fill="#a5473a"') },
      kabuki: { face: flip(p('M-14-22Q-52-62-104-66-74-46-62-36-34-26-14-22Z', 'fill="#c8322b"') + p('M-96 8Q-70 40-32 38-62 58-100 44-88 78-60 100-108 86-116 34-108 24-96 8Z', 'fill="#c8322b"') + p('M-10-36Q-22-74-52-100-16-92 0-52Z', 'fill="#c8322b"') + p('M-92-2Q-52-38-12 2-50-22-92-2Z', 'fill="#1d1a20" stroke="#1d1a20" stroke-width="4" stroke-linejoin="round"')) },
      yogore: { face: p('M-104 58Q-84 40-62 54-50 70-70 78-96 84-104 58Z', 'fill="#5b5148" opacity=".6"') + p('M60 74Q84 62 102 74 96 92 74 88ZM-30-74Q-10-88 14-78 8-62-14-62Z', 'fill="#5b5148" opacity=".6"') },
    },
  };

  // ---------- なりきり：どうぶつ（ふわふわの毛）----------
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);     // いつも同じ絵になるように、決まった乱数を使う
  const n1 = (v) => v.toFixed(1);
  // ふちに毛がはえた だ円。tip（0〜1）で上をとがらせ、rot で かたむける。len は毛の長さ、hair は [影の毛, 光る毛] の色
  function fur(cx, cy, rx, ry, c, o) {
    o = Object.assign({ tip: 0, rot: 0, len: 13, hair: ['#000', '#fff'], dense: 1 }, o);
    const cr = Math.cos(o.rot * Math.PI / 180), sr = Math.sin(o.rot * Math.PI / 180);
    const at = (t, k) => {
      const s = Math.sin(t), x = rx * k * Math.cos(t) * (s < 0 ? 1 - o.tip * s * s : 1), y = ry * k * s;
      return [cx + x * cr - y * sr, cy + x * sr + y * cr];
    };
    const n = Math.round((rx + ry) * Math.PI / 6.5);
    let edge = '', dark = '', light = '';
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2, a = at(t, 1), b = at(t + 2.2 / n, 1 + o.len * (0.6 + rnd() * 0.7) / Math.max(rx, ry));
      edge += (i ? 'L' : 'M') + n1(a[0]) + ' ' + n1(a[1]) + 'L' + n1(b[0]) + ' ' + n1(b[1]);
    }
    const m = Math.round(rx * ry / 38 * o.dense);
    for (let i = 0; i < m; i++) {
      const t = rnd() * Math.PI * 2, k = Math.sqrt(rnd()) * 0.92, a = at(t, k), b = at(t + 0.12, k + o.len * 0.9 / Math.max(rx, ry));
      const d = `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`;
      if (i % 2) dark += d; else light += d;
    }
    return p(edge + 'Z', `fill="${c}"`) + p(dark, `stroke="${o.hair[0]}" stroke-width="2.2" stroke-linecap="round" opacity=".28"`) + p(light, `stroke="${o.hair[1]}" stroke-width="2.2" stroke-linecap="round" opacity=".4"`);
  }
  const wetNose = (w, h, c) => oval(0, 0, w, h, `fill="${c}"`) + oval(0, h * 0.25, w * 0.8, h * 0.6, 'fill="#000" opacity=".18"') + oval(-w * 0.3, -h * 0.4, w * 0.3, h * 0.2, 'fill="#fff" opacity=".8"');
  const whiskers = (c) => flip(p('M-50 74Q-94 58-134 60-94 64-50 78ZM-52 86Q-98 82-138 92-98 88-52 90ZM-50 96Q-90 102-126 124-88 108-50 100Z', `fill="${c}"`));
  const smile = p('M0 70v16M0 86q-12 18-30 9M0 86q12 18 30 9', 'fill="none" stroke="#4a3630" stroke-width="5" stroke-linecap="round"');
  const pink = { hair: ['#d9708f', '#fff'], len: 6 };
  // 頭にそって まがった ふわふわの カチューシャ
  const band = (c, o) => { let s = ''; for (let i = -4; i <= 4; i++) s += fur(i * 30, -138 + i * i * 3.3, 22, 13, c, Object.assign({ rot: i * 9, len: 8 }, o)); return s; };
  const doubutsu = {
    head: {
      neko: twice((d) => fur(d * 90, -168, 50, 66, '#e9a14e', { tip: 0.85, rot: d * 20 }) + fur(d * 90, -158, 25, 40, '#ffc4cf', Object.assign({ tip: 0.8, rot: d * 20 }, pink))) + band('#e9a14e'),
      usagi: fur(-60, -252, 32, 120, '#fdfaf5', { rot: -8, hair: ['#b9a99c', '#fff'] }) + fur(-60, -246, 15, 88, '#ffc9d6', Object.assign({ rot: -8 }, pink)) + fur(60, -252, 32, 120, '#fdfaf5', { rot: 10, hair: ['#b9a99c', '#fff'] }) + fur(60, -246, 15, 88, '#ffc9d6', Object.assign({ rot: 10 }, pink)) + band('#fdfaf5'),
      kuma: twice((d) => fur(d * 96, -160, 46, 44, '#8a5a38') + fur(d * 94, -154, 25, 23, '#d9ab80', { len: 8 })) + band('#8a5a38'),
      panda: twice((d) => fur(d * 98, -160, 45, 43, '#2f2b30', { hair: ['#000', '#8d8790'] })) + band('#fbf8f2'),
      inu: { art: twice((d) => fur(d * 146, -44, 38, 92, '#b87a45', { rot: d * -14, len: 16 }) + fur(d * 143, -34, 20, 62, '#8f5a30', { rot: d * -14 })) + band('#c98d55'), box: [-215, -160, 430, 240] },
      nezumi: { art: twice((d) => fur(d * 112, -176, 66, 64, '#9aa0ab') + fur(d * 110, -172, 44, 42, '#ffc4cf', pink)) + band('#9aa0ab'), box: [-210, -270, 420, 220] },
      buta: twice((d) => fur(d * 92, -156, 42, 46, '#ffb1bd', { tip: 0.7, rot: d * 32, len: 7, hair: ['#e07f93', '#fff'] }) + fur(d * 92, -150, 21, 26, '#ff8fa3', { tip: 0.7, rot: d * 32, len: 5, hair: ['#d2607a', '#fff'] })) + band('#ffb1bd'),
      tora: twice((d) => fur(d * 98, -158, 44, 42, '#f09a2e') + fur(d * 96, -152, 23, 22, '#fff4e2', { len: 8, hair: ['#c9a57a', '#fff'] })) + band('#f09a2e') + p('M-12-152L0-112 12-152ZM-68-144L-50-108-42-148ZM68-144L50-108 42-148Z', 'fill="#33261f"'),
      kirin: twice((d) => fur(d * 126, -128, 42, 20, '#efc16a', { rot: d * -20 }) + p(`M${d * 46}-122L${d * 54}-214`, 'stroke="#efc16a" stroke-width="20" stroke-linecap="round"') + fur(d * 55, -224, 22, 20, '#6b4226', { len: 9 })) + band('#efc16a') + oval(-60, -125, 15, 8, 'fill="#a8672f" opacity=".8"') + oval(4, -138, 18, 9, 'fill="#a8672f" opacity=".8"') + oval(66, -122, 14, 8, 'fill="#a8672f" opacity=".8"'),
      hiyoko: fur(0, -128, 116, 32, '#ffd94a', { hair: ['#d99a1c', '#fff'] }) + fur(-20, -186, 14, 40, '#ffd94a', { rot: -26 }) + fur(4, -198, 15, 48, '#ffd94a', {}) + fur(28, -184, 14, 38, '#ffd94a', { rot: 28 }),
      kaeru: twice((d) => fur(d * 74, -166, 46, 46, '#6db84a', { len: 5, hair: ['#3f7f28', '#d6f2b8'] }) + dot(d * 74, -168, 31, 'fill="#fffdf2"') + dot(d * 74, -164, 17, 'fill="#2a2620"') + dot(d * 74 - 7, -172, 6, 'fill="#fff"')) + band('#6db84a', { len: 5, hair: ['#3f7f28', '#d6f2b8'] }),
      lion: { art: (() => { let s = ''; for (const [n, r, w, h, c] of [[16, 182, 36, 48, '#a55a22'], [15, 160, 32, 42, '#cf7f2c']]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.sin(a) * r * 0.94, y = 26 - Math.cos(a) * r; s += fur(x, y, w, h, c, { rot: a * 180 / Math.PI, len: 16, dense: 0.7 }); } return s; })() + twice((d) => fur(d * 100, -118, 32, 30, '#eaa94c') + fur(d * 99, -114, 16, 15, '#fbe3bd', { len: 6 })), box: [-240, -230, 480, 510] },
      zou: { art: twice((d) => fur(d * 172, 0, 78, 104, '#93a0b0', { rot: d * 8, len: 5, hair: ['#5e6b7c', '#fff'] }) + fur(d * 166, 6, 50, 74, '#f0b6c0', { rot: d * 8, len: 5, hair: ['#d2899a', '#fff'] })) + band('#93a0b0', { len: 5 }), box: [-262, -150, 524, 270] },
    },
    eyes: {
      pandame: twice((d) => fur(d * 54, 4, 38, 46, '#2f2b30', { rot: d * 24, hair: ['#000', '#8d8790'], dense: 0.8 }) + dot(d * 50, 0, 21, 'fill="#fff"') + dot(d * 50, 1, 14, 'fill="#1c181c"') + dot(d * 50 - 5, -5, 5, 'fill="#fff"')),
      fukurou: twice((d) => fur(d * 56, 0, 56, 56, '#b98a5a', { len: 15 }) + fur(d * 56, 0, 40, 40, '#f5e6cc', { len: 9, hair: ['#b98a5a', '#fff'] }) + `<g class="look">${dot(d * 56, 0, 28, 'fill="#ffb52e"')}${dot(d * 56, 0, 17, 'fill="#1f1a18"')}${dot(d * 56 - 6, -7, 6, 'fill="#fff"')}</g>`) + p('M-13 16Q0 6 13 16L0 48Z', 'fill="#e08a2a"'),
      tanukime: twice((d) => fur(d * 58, 6, 52, 32, '#4a3a33', { rot: d * 20, hair: ['#000', '#a08c80'], dense: 0.8 }) + dot(d * 50, 0, 20, 'fill="#fff"') + dot(d * 50, 1, 14, 'fill="#1c181c"') + dot(d * 50 - 5, -5, 5, 'fill="#fff"')),
    },
    paint: {
      nekohana: { nose: wetNose(19, 14, '#ff8ba5') }, nekohige: { face: whiskers('#fffaf0') + smile },
      inuhana: { nose: wetNose(27, 20, '#3a2c2a') }, inubero: { face: smile + p('M-18 98Q-22 148 0 150 22 148 18 98 0 106-18 98Z', 'fill="#ff8296"') + p('M0 106v26', 'stroke="#d9566e" stroke-width="4" stroke-linecap="round"') },
      butahana: { nose: fur(0, 0, 39, 29, '#ffa0b0', { len: 4, hair: ['#e07f93', '#fff'] }) + twice((d) => oval(d * 14, 1, 7, 12, 'fill="#b84d66"')) + oval(-16, -17, 11, 4, 'fill="#fff" opacity=".6"') },
      kumahana: { nose: fur(0, 18, 46, 36, '#fff1dc', { len: 7, hair: ['#a57a4c', '#fff'] }) + `<g transform="translate(0 0)">${wetNose(20, 14, '#33241f')}</g>` + p('M0 14v14M0 28q-10 12-22 5M0 28q10 12 22 5', 'fill="none" stroke="#33241f" stroke-width="5" stroke-linecap="round"') },
      usagiha: { face: p('M0 66v14M0 80q-14 18-32 8M0 80q14 18 32 8', 'fill="none" stroke="#8a6a60" stroke-width="5" stroke-linecap="round"') + p('M-17 92H-1V120Q-9 126-17 120ZM1 92H17V120Q9 126 1 120Z', 'fill="#fffdf6" stroke="#cfc2b4" stroke-width="3"') },
      zouhana: { nose: fur(0, 34, 30, 62, '#93a0b0', { len: 4, hair: ['#5e6b7c', '#fff'] }) + fur(12, 112, 25, 40, '#93a0b0', { rot: -26, len: 4, hair: ['#5e6b7c', '#fff'] }) + fur(42, 142, 28, 21, '#93a0b0', { rot: -20, len: 4, hair: ['#5e6b7c', '#fff'] }) + p('M-24 14q24 10 48 0M-26 38q26 10 52 0M-24 62q26 10 50 0M-16 86q22 12 44 0', 'fill="none" stroke="#66738a" stroke-width="4" stroke-linecap="round" opacity=".7"') + oval(60, 136, 7, 11, 'fill="#e79aa8"') },
      torashima: { face: flip(p('M-128 26Q-96 26-78 38-100 40-128 38ZM-126 56Q-92 52-70 60-96 68-126 70ZM-118 88Q-88 78-66 82-88 96-116 102Z', 'fill="#33261f"')) + p('M-10-92L0-44 10-92ZM-40-84L-26-50-20-86ZM40-84L26-50 20-86Z', 'fill="#33261f"') },
      kuchibashi: { nose: p('M-40 14Q0-28 40 14 22 34 0 36-22 34-40 14Z', 'fill="#ff9f2e"') + p('M-36 16Q0 26 36 16 20 54 0 56-20 54-36 16Z', 'fill="#e8791c"') + oval(-10, 0, 11, 5, 'fill="#fff" opacity=".6"') },
    },
  };

  // ---------- 組み合わせ ----------
  // 一度につくのは 1つか2つ だけ。2つのときは 同じ系統どうし。書き方は 'head:名前' 'eyes:名前' 'paint:名前'
  // head / eyes / paint は さわった場所。どの系統にも、どの場所の変装もある
  const H = (k, o) => ['head:' + k].concat(o || []), E = (k, o) => ['eyes:' + k].concat(o || []), P = (...k) => k.map((n) => 'paint:' + n);
  const sets = {
    omoshiro: {
      head: [H('sakana'), H('tamago'), H('propeller'), H('chonmage'), H('chonmage', P('mayuge')), H('tamago', P('bero')), H('propeller', P('akahana'))],
      eyes: [E('guruguru'), E('medama'), E('bane'), E('guruguru', P('ohige')), E('medama', P('bero')), E('bane', P('ookuchi'))],
      paint: [P('mayuge', 'ohige'), P('akahana', 'ookuchi'), P('bero'), P('ohige'), P('mayuge', 'bero'), P('akahana')],
    },
    kawaii: {
      head: [H('ribbon'), H('tiara'), H('hanakan'), H('ichigo'), H('tenshi'), H('ribbon', P('hearthoppe')), H('tiara', P('tsuyakuchi')), H('hanakan', P('nijihoppe')), H('tenshi', P('hoshihoppe'))],
      eyes: [E('heart'), E('hoshi'), E('hana'), P('kiramatsuge'), E('heart', P('tsuyakuchi')), E('hoshi', P('hoshihoppe'))],
      paint: [P('hearthoppe'), P('nijihoppe'), P('hoshihoppe'), P('kiramatsuge', 'tsuyakuchi'), P('hearthoppe', 'tsuyakuchi')],
    },
    shigoto: {
      head: [H('shoubou'), H('keisatsu'), H('kouji'), H('untenshi'), H('uchuu'), H('shoubou', P('yogore')), H('kokku', P('kokkuhige')), H('isha', P('mask')), H('kaizoku', E('gantai')), H('untenshi', E('pilotmegane'))],
      eyes: [E('pilotmegane'), E('hakase'), E('sensui'), E('hakase', P('kokkuhige')), E('gantai', P('kaizokuhige')), H('keisatsu', E('pilotmegane'))],
      paint: [P('mask'), P('kabuki'), P('kaizokuhige'), H('kokku', P('kokkuhige')), H('isha', P('mask')), H('kouji', P('yogore'))],
    },
    doubutsu: {
      head: [H('neko', P('nekohana')), H('usagi', P('usagiha')), H('kuma', P('kumahana')), H('panda', E('pandame')), H('inu', P('inuhana')), H('nezumi'), H('buta', P('butahana')), H('tora', P('torashima')), H('kirin'), H('hiyoko', P('kuchibashi')), H('kaeru'), H('lion'), H('zou', P('zouhana'))],
      eyes: [E('pandame'), E('fukurou'), E('tanukime'), H('panda', E('pandame')), E('tanukime', P('inuhana'))],
      paint: [P('nekohana', 'nekohige'), P('inuhana', 'inubero'), P('butahana'), P('zouhana'), P('kuchibashi'), P('torashima'), P('kumahana'), P('usagiha')],
    },
  };
  // スワイプ：にじのカーテンのあとは、どれかの2つ組
  Object.keys(sets).forEach((k) => { const s = sets[k]; s.swipe = [].concat(s.head, s.eyes, s.paint).filter((x) => x.length === 2); });
  const family = { omoshiro, kawaii, shigoto, doubutsu };

  const soft = 'stroke="#4a2f2a" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';
  // カメラが使えないとき（ゆるしていない・まだ聞かれている）に 鏡にうつる くま
  const bear = flip(`<circle cx="-140" cy="-120" r="58" fill="#b9794a" ${soft}/><circle cx="-140" cy="-120" r="32" fill="#f0c49a"/>`) +
    `<path d="M-120 330Q-130 210 0 196 130 210 120 330Z" fill="#e9b949" ${soft}/><ellipse cx="0" cy="28" rx="190" ry="180" fill="#c98a58" ${soft}/><ellipse cx="0" cy="88" rx="78" ry="64" fill="#f6dcb8"/>` +
    twice((d) => `<g class="blink" style="transform-origin:${d * 50}px 0"><circle cx="${d * 50}" cy="0" r="17" fill="#2b2024"/><circle cx="${d * 50 - 5}" cy="-6" r="6" fill="#fff"/></g>`) +
    `<ellipse cx="0" cy="52" rx="22" ry="16" fill="#3a2824"/><path d="M0 68v16M0 84q-16 24-38 10M0 84q16 24 38 10" fill="none" ${soft}/>`;

  const lin = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const defs = '<pattern id="mDots" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.6" fill="#000" opacity=".16"/></pattern>' +
    lin('kPink', '#ffd3e4', '#ff94bf') + lin('kGold', '#fff2b0', '#ffc95c') + lin('kBlue', '#d6efff', '#94ccff') + lin('kMint', '#d8f8e2', '#90dcae') + lin('kLilac', '#ecdfff', '#bb9cf5') +
    lin('kBerry', '#ff9aae', '#f4506f') + lin('kCloud', '#ffffff', '#dfe8ff') + lin('kLip', '#ff9cc4', '#f0609c') + '<linearGradient id="kLens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8ecff"/><stop offset="1" stop-color="#ffd9ee"/></linearGradient>' +
    '<radialGradient id="kBlush"><stop offset="0" stop-color="#ff7fa8" stop-opacity=".75"/><stop offset="1" stop-color="#ff7fa8" stop-opacity="0"/></radialGradient>';
  window.MIRROR = { family, sets, bear, defs };
})();
