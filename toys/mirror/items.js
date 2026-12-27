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
// 選び方：1さすぎの子が 見てすぐ 何か分かるもの（どうぶつ・メガネ・ひげ・はたらく人の帽子・お姫さま など）だけ。
//   大きく・1つの形で・まわりに 白いふち（rim / halo）をつけて、髪や部屋の色に まぎれないようにする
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

  // うしろに しく 白いふち
  const halo = (d, w) => p(d, `fill="#fff" stroke="#fff" stroke-width="${w || 24}" stroke-linejoin="round" stroke-linecap="round"`);
  // 頭のてっぺん (0,-110) を中心に 大きくする
  const big = (k, s) => `<g transform="translate(0 -110) scale(${k}) translate(0 110)">${s}</g>`;

  // ---------- おもしろ（まんが）----------
  const INK = '#17121c';
  const ink = (w) => `stroke="${INK}" stroke-width="${w || 8}" stroke-linejoin="round" stroke-linecap="round"`;
  const comic = (d, c, w) => p(d, `fill="${c}"`) + p(d, 'fill="url(#mDots)"') + p(d, `fill="none" ${ink(w)}`);   // 色 → あみ点 → 線
  const comicArms = twice((d) => p(`M${d * 98}-4L${d * 130}-14`, ink(12)));
  const omoshiro = {
    head: {
      oukan: halo('M-122-92L-140-226-74-172 0-262 74-172 140-226 122-92Q0-132-122-92Z') + comic('M-122-92L-140-226-74-172 0-262 74-172 140-226 122-92Q0-132-122-92Z', '#ffd21f') + p('M-122-114Q0-154 122-114', `fill="none" ${ink(7)}`) + dot(0, -178, 19, `fill="#ff2f2f" ${ink(6)}`) + twice((d) => dot(d * 72, -146, 14, `fill="#18a0ff" ${ink(6)}`) + dot(d * 140, -230, 14, `fill="#ffd21f" ${ink(6)}`)) + dot(0, -266, 15, `fill="#ffd21f" ${ink(6)}`),
      tongari: halo('M-92-100L0-330 92-100Q0-140-92-100Z') + comic('M-92-100L0-330 92-100Q0-140-92-100Z', '#ff4f6d') + p('M-68-160Q0-196 68-160L50-206Q0-232-50-206ZM-34-246Q0-264 34-246L18-286Q0-294-18-286Z', 'fill="#ffe100"') + p('M-92-100L0-330 92-100Q0-140-92-100Z', `fill="none" ${ink()}`) + dot(0, -334, 32, `fill="#18a0ff" ${ink()}`) + dot(-10, -344, 9, 'fill="#fff"'),
      santa: halo('M-126-104Q-124-262 10-290 128-300 170-176L132-166Q124-206 96-214 122-164 126-104Z') + comic('M-126-104Q-124-262 10-290 128-300 170-176L132-166Q124-206 96-214 122-164 126-104Q0-140-126-104Z', '#ff2f2f') + p('M-134-122Q0-166 134-122 156-104 138-80 0-122-138-80-156-104-134-122Z', `fill="#fff" ${ink()}`) + dot(152, -160, 30, `fill="#fff" ${ink()}`),
    },
    eyes: {
      marumegane: twice((d) => dot(d * 58, 0, 48, 'fill="#fff" fill-opacity=".18" stroke="#fff" stroke-width="28"') + p(`M${d * 104}-6L${d * 134}-14`, 'stroke="#fff" stroke-width="28" stroke-linecap="round"')) + twice((d) => p(`M${d * 104}-6L${d * 134}-14`, ink(16)) + dot(d * 58, 0, 48, `fill="none" ${ink(17)}`)) + p('M-12-8Q0-18 12-8', `fill="none" ${ink(14)}`),
      sunglass: ((d) => halo(d, 22) + p(d, `fill="${INK}" ${ink(10)}`))('M-130-34Q0-46 130-34L126-12 110-10Q106 44 58 44 18 42 10-6 0-14-10-6-18 42-58 44-106 44-110-10L-126-12Z') + twice((d) => p(`M${d * 58 - 26}-14l18 0-22 34ZM${d * 58 + 6}-14l10 0-24 40Z`, 'fill="#fff" opacity=".8"')),
      medama: twice((d) => dot(d * 56, -2, 58, `fill="#fff" ${ink(9)}`) + p(`M${d * 56 - 40} 18q14 6 22 0M${d * 56 + 40} 22q-14 2-20-6`, 'fill="none" stroke="#ff5a5a" stroke-width="4" stroke-linecap="round"') + `<g class="look">${dot(d * 56, 6, 25, `fill="${INK}"`)}${dot(d * 56 - 9, -4, 9, 'fill="#fff"')}</g>`),
    },
    paint: {
      ohige: { face: flip(halo('M0 72C-22 50-56 60-74 80-92 98-116 90-114 66-132 92-112 122-80 120-42 118-14 106 0 88Z', 18)) + flip(p('M0 72C-22 50-56 60-74 80-92 98-116 90-114 66-132 92-112 122-80 120-42 118-14 106 0 88Z', `fill="#4b2a17" ${ink(6)}`) + p('M-24 80q-26 0-44 22', 'stroke="#a5663a" stroke-width="7" fill="none" stroke-linecap="round"')) },
      shirohige: { face: comic('M-112 30Q-92 74-50 68-20 58 0 70 20 58 50 68 92 74 112 30 128 96 92 142 74 150 66 168 42 172 32 194 0 204-32 194-42 172-66 168-74 150-92 142-128 96-112 30Z', '#fff') + p('M-30 100Q0 128 30 100', `fill="#ff7f9d" ${ink(6)}`) },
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
      tiara: halo('M-124-94Q-150-150-136-214-104-188-82-162-84-212-56-238-32-210-28-184-26-244 0-292 26-244 28-184 32-210 56-238 84-212 82-162 104-188 136-214 150-150 124-94 0-146-124-94Z', 30) + p('M-124-94Q-150-150-136-214-104-188-82-162-84-212-56-238-32-210-28-184-26-244 0-292 26-244 28-184 32-210 56-238 84-212 82-162 104-188 136-214 150-150 124-94 0-146-124-94Z', 'fill="url(#kGold)" stroke="#f0a92c" stroke-width="8" stroke-linejoin="round"') + heart(0, -196, 34, 'fill="#ff5f9f" stroke="#fff" stroke-width="7"') + gloss(-11, -207, 8, 5, -30) + twice((d) => dot(d * 56, -172, 17, 'fill="#4fb4ff" stroke="#fff" stroke-width="5"') + dot(d * 102, -142, 14, 'fill="#ff5f9f" stroke="#fff" stroke-width="5"') + [[136, -216, 13], [56, -242, 13]].map(([x, y, r]) => dot(d * x, y, r, 'fill="#fff" stroke="#f0a92c" stroke-width="5"')).join('')) + dot(0, -298, 16, 'fill="#fff" stroke="#f0a92c" stroke-width="5"') + kira(96, -268, 22) + kira(-100, -274, 16),
      hanakan: softFlower(-124, -92, 34, 'kBlue') + softFlower(124, -92, 34, 'kBlue') + twice((d) => `<ellipse transform="translate(${d * 100} -118) rotate(${d * 60})" rx="13" ry="24" fill="url(#kMint)"/><ellipse transform="translate(${d * 36} -164) rotate(${d * 40})" rx="13" ry="24" fill="url(#kMint)"/>`) + softFlower(-74, -136, 46, 'kLilac') + softFlower(74, -136, 46, 'kLilac') + softFlower(0, -160, 56, 'kPink') + kira(-34, -204, 11) + kira(46, -196, 9),
      ichigo: puff('M-126-98Q-134-200-58-240 0-262 58-240 134-200 126-98 0-146-126-98Z', 'kBerry') + [[-84, -146], [-40, -178], [8, -160], [52, -186], [90, -146], [-60, -212], [18, -214]].map(([x, y]) => oval(x, y, 5, 8, 'fill="#fff0b8"')).join('') + puff('M0-236Q-34-216-64-228-56-256-26-258-36-282-14-292 0-276 0-268 0-276 14-292 36-282 26-258 56-256 64-228 34-216 0-236Z', 'kMint') + gloss(-84, -196, 12, 24, 34),
    },
    eyes: {
      heart: kArms('#ff4f96') + twice((d) => heart(d * 55, 4, 60, 'fill="#ffb3d4" fill-opacity=".42" stroke="#fff" stroke-width="24" stroke-linejoin="round"') + heart(d * 55, 4, 60, 'fill="none" stroke="#ff4f96" stroke-width="15" stroke-linejoin="round"') + gloss(d * 55 - 22, -20, 11, 6, -35)) + p('M-14-8Q0-18 14-8', 'stroke="#ff4f96" stroke-width="9" fill="none" stroke-linecap="round"'),
      hoshi: kArms('#ffbe0a') + twice((d) => p(starD(d * 57, 4, 70, 0.56), 'fill="#fff0a8" fill-opacity=".4" stroke="#fff" stroke-width="26" stroke-linejoin="round"') + p(starD(d * 57, 4, 70, 0.56), 'fill="none" stroke="#ffbe0a" stroke-width="17" stroke-linejoin="round"') + gloss(d * 57 - 16, -14, 9, 5, -35)) + p('M-12-6Q0-14 12-6', 'stroke="#ffbe0a" stroke-width="9" fill="none" stroke-linecap="round"'),
    },
    paint: {
      hearthoppe: { face: twice((d) => heart(d * 84, 58, 36, 'fill="#ff6fa5" stroke="#fff" stroke-width="12" paint-order="stroke"') + gloss(d * 84 - 12, 46, 7, 5, -30)) },
      hoshihoppe: { face: twice((d) => p(starD(d * 86, 58, 38, 0.56), 'fill="#ffd23f" stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"') + gloss(d * 86 - 8, 48, 6, 4, -30)) },
    },
  };

  // ---------- なりきり：しごと（切り紙）----------
  // 右半分に うすい影を重ねるだけで 立体に見せる。線は使わない
  let clips = 0;
  const cut = (d, c, x) => { const id = 'c' + (++clips); return p(d, `fill="${c}"`) + `<clipPath id="${id}"><path d="${d}"/></clipPath><rect clip-path="url(#${id})" x="${x || 0}" y="-430" width="300" height="700" fill="#1b2a49" opacity=".16"/>`; };
  const BRIM = 'M-136-88Q0-146 136-88 148-74 138-62 0-112-138-62-148-74-136-88Z';
  const shigoto = {
    head: {
      shoubou: big(1.12, halo('M-118-92Q-126-232 0-240 126-232 118-92Z') + halo('M-170-78Q-150-110-112-112 0-150 112-112 150-110 170-78 150-54 116-72 0-116-116-72-150-54-170-78Z') + cut('M-118-92Q-126-232 0-240 126-232 118-92 0-134-118-92Z', '#e8301f') + cut('M-14-250Q0-262 14-250L18-124Q0-130-18-124Z', '#f0b93a') + cut('M-170-78Q-150-110-112-112 0-150 112-112 150-110 170-78 150-54 116-72 0-116-116-72-150-54-170-78Z', '#c4231a') + cut('M0-216L40-202Q42-156 0-134-42-156-40-202Z', '#f0b93a') + p('M0-200Q22-180 14-164 10-152 0-150-10-152-14-164-14-174-4-180-4-190 0-200Z', 'fill="#e8301f"')),
      keisatsu: big(1.18, halo('M-150-190Q-140-236 0-248 140-236 150-190 146-160 112-142L118-104Q104-66 0-84-104-66-118-104L-112-142Q-146-160-150-190Z') + cut('M-150-190Q-140-236 0-248 140-236 150-190 146-160 112-142 0-172-112-142-146-160-150-190Z', '#2456b8') + cut('M-114-146Q0-178 114-146L118-104Q0-142-118-104Z', '#163a86') + p('M-115-126Q0-160 115-126', 'fill="none" stroke="#e9b63c" stroke-width="7"') + cut('M-112-104Q0-140 112-104 104-66 0-84-104-66-112-104Z', '#11203d') + p(starD(0, -192, 42, 0.5), 'fill="#ffd23f" stroke="#fff" stroke-width="5" stroke-linejoin="round"')),
      kokku: big(1.08, halo('M-104-164Q-170-176-164-232-154-284-98-278-74-330 0-326 74-330 98-278 154-284 164-232 170-176 104-164L114-96Q0-134-114-96Z') + cut('M-104-164Q-170-176-164-232-154-284-98-278-74-330 0-326 74-330 98-278 154-284 164-232 170-176 104-164Z', '#ffffff') + p('M-58-168Q-66-214-54-240M0-166v-70M58-168Q66-214 54-240', 'fill="none" stroke="#d9d2c4" stroke-width="7" stroke-linecap="round"') + cut('M-108-172Q0-200 108-172L114-96Q0-134-114-96Z', '#e4e9f2')),
      kouji: big(1.14, halo('M-122-96Q-130-232 0-240 130-232 122-96Z') + halo(BRIM) + cut('M-122-96Q-130-232 0-240 130-232 122-96 0-136-122-96Z', '#ffc81f') + p('M-54-226Q-66-170-62-118M54-226Q66-170 62-118', 'fill="none" stroke="#d99a10" stroke-width="12" stroke-linecap="round"') + cut(BRIM, '#dda013') + cut('M-34-202h68v56h-68Z', '#fbf7ee') + p('M-8-196h16v14h14v16h-14v14h-16v-14h-14v-16h14Z', 'fill="#3d9a5b"')),
      untenshi: big(1.2, halo('M-128-206Q0-244 128-206L120-102Q104-68 0-86-104-68-120-102Z') + cut('M-128-206Q0-244 128-206L120-150Q0-184-120-150Z', '#3b4a5e') + cut('M-120-154Q0-188 120-154L120-102Q0-140-120-102Z', '#c9453a') + cut('M-112-104Q0-140 112-104 104-68 0-86-104-68-112-104Z', '#232d3b') + `<g transform="translate(0 -174)">${dot(0, 0, 25, 'fill="#e9b63c"')}${p('M-13-12h26v20h-26ZM-9 12h6l-5 7h-6ZM9 12h-6l5 7h6Z', 'fill="#3b4a5e"')}${p('M-8-8h16v8h-16Z', 'fill="#fbf7ee"')}</g>`),
    },
    eyes: {
      pilotmegane: `<g transform="scale(1.14)">${twice((d) => p(`M${d * 98}-14L${d * 130}-18`, 'stroke="#c99a35" stroke-width="7" stroke-linecap="round"') + cut(`M${d * 10}-22Q${d * 54}-34 ${d * 98}-20 ${d * 104} 14 ${d * 78} 38 ${d * 44} 48 ${d * 20} 22 ${d * 8} 4 ${d * 10}-22Z`, '#3f6a55', d * 54) + p(`M${d * 10}-22Q${d * 54}-34 ${d * 98}-20 ${d * 104} 14 ${d * 78} 38 ${d * 44} 48 ${d * 20} 22 ${d * 8} 4 ${d * 10}-22Z`, 'fill="none" stroke="#e0b14a" stroke-width="7"') + p(`M${d * 54 - 26}-14l22 0-26 34Z`, 'fill="#fff" opacity=".28"')) + p('M-14-24H14M-10-8Q0-14 10-8', 'stroke="#e0b14a" stroke-width="7" fill="none"')}</g>`,
      hakase: twice((d) => dot(d * 58, 0, 46, 'fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="26"') + p(`M${d * 104}-4L${d * 134}-12`, 'stroke="#d8412f" stroke-width="13" stroke-linecap="round"') + dot(d * 58, 0, 46, 'fill="none" stroke="#d8412f" stroke-width="15"') + p(`M${d * 58 - 24} 8l26-32`, 'stroke="#fff" stroke-width="8" opacity=".85" stroke-linecap="round"')) + p('M-12-6Q0-16 12-6', 'stroke="#d8412f" stroke-width="13" fill="none"'),
    },
    paint: {
      mask: { face: halo('M-98 60Q-40 36 0 38 40 36 98 60 98 116 62 146 0 164-62 146-98 116-98 60Z', 14) + p('M-96 64Q-124 40-126 20M96 64Q124 40 126 20M-88 122Q-118 80-126 20M88 122Q118 80 126 20', 'fill="none" stroke="#e8f1f3" stroke-width="6"') + cut('M-98 60Q-40 36 0 38 40 36 98 60 98 116 62 146 0 164-62 146-98 116-98 60Z', '#9fd3d6') + p('M-90 84Q0 68 90 84M-86 106Q0 94 86 106M-72 128Q0 120 72 128', 'fill="none" stroke="#7bb9be" stroke-width="6"') },
      kokkuhige: { face: ((d) => halo(d, 14) + cut(d, '#4a3428'))('M0 78Q-20 52-56 62-84 74-112 48-104 104-58 108-18 108 0 92 18 108 58 108 104 104 112 48 84 74 56 62 20 52 0 78Z') },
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
  // fur と同じ形の 白いふち。頭のうしろに まとめて しく
  function rim(cx, cy, rx, ry, o) {
    o = Object.assign({ tip: 0, rot: 0, len: 13 }, o);
    let d = '';
    for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, y = Math.sin(t); d += (i ? 'L' : 'M') + n1(cx + rx * Math.cos(t) * (y < 0 ? 1 - o.tip * y * y : 1)) + ' ' + n1(cy + ry * y); }
    return p(d + 'Z', `transform="rotate(${o.rot} ${cx} ${cy})" fill="#fff" stroke="#fff" stroke-width="${o.len * 2 + 12}" stroke-linejoin="round"`);
  }
  // 耳：外がわと 内がわ。白いふちは rim で 先に しく
  const ears = (x, y, rx, ry, c, inner, o, oi) => twice((d) => rim(d * x, y, rx, ry, Object.assign({}, o, { rot: d * ((o && o.rot) || 0) }))) + bandRim +
    twice((d) => fur(d * x, y, rx, ry, c, Object.assign({}, o, { rot: d * ((o && o.rot) || 0) })) + (inner ? fur(d * x, y + ry * 0.12, rx * 0.58, ry * 0.62, inner, Object.assign({ len: 7 }, o, oi, { rot: d * ((o && o.rot) || 0) })) : ''));
  const bandRim = p('M-120-86Q0-190 120-86', 'fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round"');
  const wetNose = (w, h, c) => oval(0, 0, w, h, `fill="${c}"`) + oval(0, h * 0.25, w * 0.8, h * 0.6, 'fill="#000" opacity=".18"') + oval(-w * 0.3, -h * 0.4, w * 0.3, h * 0.2, 'fill="#fff" opacity=".8"');
  const whiskers = [['#fff', 17], ['#3a2824', 8]].map(([c, w]) => flip(p('M-62 62Q-98 48-136 48M-64 82Q-100 80-140 86M-62 102Q-96 108-130 126', `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"`))).join('');
  const smile = p('M0 70v16M0 86q-12 18-30 9M0 86q12 18 30 9', 'fill="none" stroke="#3a2824" stroke-width="8" stroke-linecap="round"');
  const pink = { hair: ['#d9708f', '#fff'], len: 6 };
  // 頭にそって まがった ふわふわの カチューシャ
  const band = (c, o) => { let s = ''; for (let i = -4; i <= 4; i++) s += fur(i * 30, -138 + i * i * 3.3, 22, 13, c, Object.assign({ rot: i * 9, len: 8 }, o)); return s; };
  const doubutsu = {
    head: {
      neko: ears(94, -184, 62, 82, '#f0a23c', '#ff9db4', { tip: 0.85, rot: 18 }, pink) + band('#f0a23c'),
      usagi: { art: ears(64, -262, 42, 132, '#ffffff', '#ff9dbb', { rot: 10, hair: ['#b9a99c', '#fff'] }, pink) + band('#ffffff', { hair: ['#b9a99c', '#fff'] }), box: [-190, -430, 380, 380] },
      kuma: { art: ears(112, -178, 66, 64, '#a0622f', '#f3cd9c', {}) + band('#a0622f'), box: [-210, -275, 420, 225] },
      panda: { art: ears(112, -178, 64, 62, '#242026', '', { hair: ['#000', '#8d8790'] }) + band('#ffffff', { hair: ['#b9b2ac', '#fff'] }), box: [-210, -275, 420, 225] },
      inu: { art: ears(152, -44, 50, 104, '#a8672f', '#7d4619', { rot: -14 }) + band('#d99a5b'), box: [-235, -185, 470, 270] },
      buta: ears(98, -170, 56, 62, '#ff9fb2', '#f0607f', { tip: 0.7, rot: 30, len: 7, hair: ['#e07f93', '#fff'] }) + band('#ff9fb2', { hair: ['#e07f93', '#fff'] }),
      tora: { art: ears(108, -174, 60, 58, '#f79a1e', '#fff4e2', {}, { hair: ['#c9a57a', '#fff'] }) + band('#f09a2e') + p('M-12-152L0-112 12-152ZM-68-144L-50-108-42-148ZM68-144L50-108 42-148Z', 'fill="#33261f"'), box: [-205, -270, 410, 220] },
      kirin: twice((d) => rim(d * 126, -128, 42, 20, { rot: d * -20 }) + p(`M${d * 46}-122L${d * 54}-214`, 'stroke="#fff" stroke-width="46" stroke-linecap="round"') + rim(d * 55, -230, 30, 28)) + bandRim + twice((d) => fur(d * 126, -128, 42, 20, '#ffc63d', { rot: d * -20 }) + p(`M${d * 46}-122L${d * 54}-214`, 'stroke="#ffc63d" stroke-width="26" stroke-linecap="round"') + fur(d * 55, -230, 30, 28, '#6b4226', { len: 9 })) + band('#ffc63d') + oval(-60, -125, 15, 8, 'fill="#a8672f" opacity=".8"') + oval(4, -138, 18, 9, 'fill="#a8672f" opacity=".8"') + oval(66, -122, 14, 8, 'fill="#a8672f" opacity=".8"'),
      kaeru: big(1.15, twice((d) => rim(d * 74, -166, 46, 46, { len: 5 })) + bandRim + twice((d) => fur(d * 74, -166, 46, 46, '#4fb83a', { len: 5, hair: ['#3f7f28', '#d6f2b8'] }) + dot(d * 74, -168, 31, 'fill="#fffdf2"') + dot(d * 74, -164, 17, 'fill="#2a2620"') + dot(d * 74 - 7, -172, 6, 'fill="#fff"')) + band('#4fb83a', { len: 5, hair: ['#3f7f28', '#d6f2b8'] })),
      lion: { art: (() => { let s = ''; for (const [n, r, w, h, c] of [[16, 182, 36, 48, '#a55a22'], [15, 160, 32, 42, '#cf7f2c']]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.sin(a) * r * 0.94, y = 26 - Math.cos(a) * r; s += fur(x, y, w, h, c, { rot: a * 180 / Math.PI, len: 16, dense: 0.7 }); } return s; })() + twice((d) => fur(d * 100, -118, 32, 30, '#eaa94c') + fur(d * 99, -114, 16, 15, '#fbe3bd', { len: 6 })), box: [-240, -230, 480, 510] },
      zou: { art: twice((d) => rim(d * 172, 0, 78, 104, { rot: d * 8, len: 5 })) + bandRim + twice((d) => fur(d * 172, 0, 78, 104, '#93a0b0', { rot: d * 8, len: 5, hair: ['#5e6b7c', '#fff'] }) + fur(d * 166, 6, 50, 74, '#f0b6c0', { rot: d * 8, len: 5, hair: ['#d2899a', '#fff'] })) + band('#93a0b0', { len: 5 }), box: [-280, -190, 560, 330] },
    },
    eyes: {
      pandame: twice((d) => fur(d * 54, 4, 38, 46, '#2f2b30', { rot: d * 24, hair: ['#000', '#8d8790'], dense: 0.8 }) + dot(d * 50, 0, 21, 'fill="#fff"') + dot(d * 50, 1, 14, 'fill="#1c181c"') + dot(d * 50 - 5, -5, 5, 'fill="#fff"')),
    },
    paint: {
      nekokao: { face: whiskers + smile, nose: wetNose(27, 20, '#ff6f91') },
      inukao: { face: smile + p('M-24 98Q-28 156 0 158 28 156 24 98 0 108-24 98Z', 'fill="#ff6f86" stroke="#fff" stroke-width="5"') + p('M0 108v28', 'stroke="#d9566e" stroke-width="5" stroke-linecap="round"'), nose: wetNose(36, 27, '#2a1d1b') },
      butahana: { nose: `<g transform="scale(1.25)">` + fur(0, 0, 39, 29, '#ffa0b0', { len: 4, hair: ['#e07f93', '#fff'] }) + twice((d) => oval(d * 14, 1, 7, 12, 'fill="#b84d66"')) + oval(-16, -17, 11, 4, 'fill="#fff" opacity=".6"') + '</g>' },
      kumahana: { nose: fur(0, 18, 46, 36, '#fff1dc', { len: 7, hair: ['#a57a4c', '#fff'] }) + `<g transform="translate(0 0)">${wetNose(27, 19, '#33241f')}</g>` + p('M0 14v14M0 28q-10 12-22 5M0 28q10 12 22 5', 'fill="none" stroke="#33241f" stroke-width="5" stroke-linecap="round"') },
      usagikao: { nose: wetNose(24, 17, '#ff6f91'), face: whiskers + p('M0 66v14M0 80q-14 18-32 8M0 80q14 18 32 8', 'fill="none" stroke="#8a6a60" stroke-width="5" stroke-linecap="round"') + p('M-23 92H-1V128Q-12 136-23 128ZM1 92H23V128Q12 136 1 128Z', 'fill="#fff" stroke="#8a6a60" stroke-width="4"') },
      zouhana: { nose: fur(0, 34, 30, 62, '#93a0b0', { len: 4, hair: ['#5e6b7c', '#fff'] }) + fur(12, 112, 25, 40, '#93a0b0', { rot: -26, len: 4, hair: ['#5e6b7c', '#fff'] }) + fur(42, 142, 28, 21, '#93a0b0', { rot: -20, len: 4, hair: ['#5e6b7c', '#fff'] }) + p('M-24 14q24 10 48 0M-26 38q26 10 52 0M-24 62q26 10 50 0M-16 86q22 12 44 0', 'fill="none" stroke="#66738a" stroke-width="4" stroke-linecap="round" opacity=".7"') + oval(60, 136, 7, 11, 'fill="#e79aa8"') },
      torakao: { nose: wetNose(28, 20, '#ff6f91'), face: smile + flip(p('M-128 26Q-96 26-78 38-100 40-128 38ZM-126 56Q-92 52-70 60-96 68-126 70ZM-118 88Q-88 78-66 82-88 96-116 102Z', 'fill="#33261f"')) + p('M-10-92L0-44 10-92ZM-40-84L-26-50-20-86ZM40-84L26-50 20-86Z', 'fill="#33261f"') },
    },
  };

  // ---------- 組み合わせ ----------
  // 一度につくのは 1つか2つ だけ。2つのときは 同じ系統どうし。書き方は 'head:名前' 'eyes:名前' 'paint:名前'
  // head / eyes / paint は さわった場所。どの系統にも、どの場所の変装もある
  const H = (k, o) => ['head:' + k].concat(o || []), E = (k, o) => ['eyes:' + k].concat(o || []), P = (...k) => k.map((n) => 'paint:' + n);
  const sets = {
    omoshiro: {
      head: [H('oukan'), H('tongari'), H('santa'), H('oukan', P('ohige')), H('santa', P('shirohige')), H('tongari', P('akahana'))],
      eyes: [E('marumegane'), E('sunglass'), E('medama'), E('marumegane', P('ohige')), E('sunglass', P('ohige')), E('medama', P('ookuchi'))],
      paint: [P('ohige'), P('akahana'), P('ookuchi'), P('bero'), H('santa', P('shirohige')), E('marumegane', P('akahana'))],
    },
    kawaii: {
      head: [H('ribbon'), H('tiara'), H('hanakan'), H('ichigo'), H('tiara', P('hearthoppe')), H('ribbon', P('hearthoppe')), H('hanakan', P('hoshihoppe'))],
      eyes: [E('heart'), E('hoshi'), H('tiara', E('heart')), H('ribbon', E('hoshi'))],
      paint: [P('hearthoppe'), P('hoshihoppe'), H('tiara', P('hearthoppe')), H('ichigo', P('hearthoppe'))],
    },
    shigoto: {
      head: [H('keisatsu'), H('shoubou'), H('kouji'), H('untenshi'), H('kokku'), H('kokku', P('kokkuhige')), H('keisatsu', E('pilotmegane'))],
      eyes: [E('hakase'), E('pilotmegane'), H('keisatsu', E('pilotmegane')), E('hakase', P('mask'))],
      paint: [P('mask'), P('kokkuhige'), H('kokku', P('kokkuhige'))],
    },
    // 鼻だけ・ひげだけでは 何のどうぶつか 分からないので、顔のものは いつも 耳と いっしょに つける
    doubutsu: {
      head: [H('kuma'), H('usagi'), H('kirin'), H('kaeru'), H('lion'), H('neko', P('nekokao')), H('panda', E('pandame')), H('inu', P('inukao')), H('buta', P('butahana')), H('tora', P('torakao')), H('zou', P('zouhana')), H('kuma', P('kumahana'))],
      eyes: [H('panda', E('pandame')), H('kaeru'), H('usagi', P('usagikao')), H('kuma', P('kumahana')), H('neko', P('nekokao'))],
      paint: [H('neko', P('nekokao')), H('inu', P('inukao')), H('buta', P('butahana')), H('zou', P('zouhana')), H('tora', P('torakao')), H('kuma', P('kumahana')), H('usagi', P('usagikao')), H('lion', P('kumahana'))],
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
    lin('kPink', '#ffb6d3', '#ff6aa6') + lin('kGold', '#fff2b0', '#ffc95c') + lin('kBlue', '#d6efff', '#94ccff') + lin('kMint', '#d8f8e2', '#90dcae') + lin('kLilac', '#ecdfff', '#bb9cf5') +
    lin('kBerry', '#ff9aae', '#f4506f');
  window.MIRROR = { family, sets, bear, defs };
})();
