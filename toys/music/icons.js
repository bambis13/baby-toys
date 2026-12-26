// おんがくのアイコン（ぜんぶ SVG。画像ファイルは使わない）。viewBox はどれも 0 0 64 64
(function () {
  const INK = '#4a3a2c', CREAM = '#fbf4e6', Y = '#f0c25e', R = '#d9654f', G = '#7fae78', B = '#6f9cc4', W = '#b98a55', O = '#e59a5c', P = '#e7a7a0';
  const c = (x, y, r, f, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a || ''}/>`;
  const e = (x, y, rx, ry, f, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a || ''}/>`;
  const r = (x, y, w, h, rx, f, a) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${a || ''}/>`;
  const p = (d, f, a) => `<path d="${d}" fill="${f}" ${a || ''}/>`;
  const l = (d, s, w, a) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a || ''}/>`;
  const eyes = (x1, x2, y, s) => c(x1, y, s || 2.2, INK) + c(x2, y, s || 2.2, INK);
  const smile = (x, y, w) => l(`M${x - w} ${y}q${w} ${w} ${w * 2} 0`, INK, 2);
  const cheeks = (x1, x2, y) => c(x1, y, 2.8, P, 'opacity=".8"') + c(x2, y, 2.8, P, 'opacity=".8"');
  const STAR = 'M32 9l6.6 14.2 15.4 1.9-11.4 10.6 3 15.3L32 43.4 18.4 51l3-15.3L10 25.1l15.4-1.9z';

  window.SONG_ICONS = {
    star: `<path d="${STAR}" fill="${Y}" stroke="${Y}" stroke-width="5" stroke-linejoin="round"/>` + eyes(27, 37, 31) + smile(32, 36, 3.5) + c(10, 12, 2, CREAM) + c(54, 14, 2.4, CREAM) + c(55, 54, 2, CREAM) + c(9, 50, 2.4, CREAM),
    donguri: e(32, 38, 15, 18, '#d9a869') + p('M14 29c0-12 8-17 18-17s18 5 18 17c-10 4-26 4-36 0z', '#7a5638') + l('M32 12c0-4 2-6 4-7', '#7a5638', 4) +
      l('M20 24l5 5M29 18l8 12M39 18l5 8', '#95704c', 2) + eyes(26, 38, 38) + smile(32, 43, 4) + cheeks(22, 42, 43),
    musunde: (() => { // ひらいた手
      const s = '#f6d3b0';
      return `<g transform="rotate(-8 32 34)">` + r(15, 17, 8, 24, 4, s) + r(24, 9, 8, 28, 4, s) + r(33, 9, 8, 28, 4, s) + r(42, 16, 8, 24, 4, s) +
        r(15, 30, 35, 25, 12, s) + r(46, 34, 15, 9, 4.5, s, 'transform="rotate(-38 50 40)"') + `</g>` + eyes(27, 38, 42) + smile(32.5, 46, 3.5);
    })(),
    kaeru: c(20, 19, 9, '#a9d08f') + c(44, 19, 9, '#a9d08f') + e(32, 36, 24, 19, '#a9d08f') + c(20, 18, 5.5, CREAM) + c(44, 18, 5.5, CREAM) + eyes(21, 43, 19, 3) +
      p('M18 37h28c0 9-6 13-14 13s-14-4-14-13z', '#8a4438') + e(32, 47, 7, 3.4, '#e58d85') + cheeks(13, 51, 36),
    bun: e(22, 20, 11, 8, CREAM, 'transform="rotate(35 22 20)" opacity=".9"') + e(40, 18, 11, 8, CREAM, 'transform="rotate(-35 40 18)" opacity=".9"') +
      `<clipPath id="bee"><ellipse cx="32" cy="38" rx="21" ry="15"/></clipPath><g clip-path="url(#bee)">` + r(10, 20, 44, 36, 0, '#fbdc8a') + r(30, 20, 6, 36, 0, INK) + r(42, 20, 6, 36, 0, INK) + '</g>' +
      eyes(17, 24, 36) + smile(20.5, 41, 3) + p('M52 34l8 4-8 4z', INK),
    makiba: p('M14 14c-5-6-8-2-6 3 2 4 6 6 10 5zM50 14c5-6 8-2 6 3-2 4-6 6-10 5z', '#e8d7b8') + e(10, 27, 8, 5, INK, 'transform="rotate(-20 10 27)"') + e(54, 27, 8, 5, INK, 'transform="rotate(20 54 27)"') +
      r(15, 13, 34, 40, 16, CREAM) + p('M15 30c0-9 5-17 14-17 3 8-2 20-14 20z', INK) + e(32, 45, 17, 11, P) + c(26, 45, 2.2, '#b06a62') + c(38, 45, 2.2, '#b06a62') + c(23, 29, 2.4, CREAM) + c(41, 29, 2.4, INK),
    alps: p('M2 56l20-36 14 24 8-13 18 25z', '#3c6488') + p('M22 20l-9 16 5-2 4 4 5-5 5 3z', CREAM) + p('M44 31l-5 8 4-1 3 3 4-3z', CREAM) + c(49, 14, 6.5, Y) + p('M2 56q30-12 60 0v8H2z', G) + c(12, 12, 4, CREAM) + c(18, 11, 5, CREAM) + c(24, 13, 3.5, CREAM),
    senro: r(4, 52, 56, 4, 2, '#7a3a2c') + r(10, 28, 30, 18, 6, B) + r(36, 14, 19, 32, 5, '#4f7ca4') + r(40, 19, 11, 10, 3, CREAM) + r(15, 17, 8, 13, 2, INK) + r(12.5, 14, 13, 5, 2.5, Y) +
      c(18, 47, 6.5, INK) + c(33, 47, 6.5, INK) + c(48, 47, 6.5, INK) + c(18, 47, 2.4, Y) + c(33, 47, 2.4, Y) + c(48, 47, 2.4, Y) + eyes(17, 25, 35) + smile(21, 39, 3) + c(27, 8, 3.5, CREAM) + c(34, 5.5, 2.6, CREAM),
    undo: l('M14 58V8', CREAM, 4) + p('M16 9q10-5 20 0t20 0v24q-10 5-20 0t-20 0z', CREAM) + c(36, 21, 7.5, R) + e(45, 50, 14, 7.5, B) + p('M33 47c3-8 8-9 11-5l12 5z', B) + r(31, 54, 28, 4, 2, CREAM) + l('M42 44l4-3M46 46l4-3', CREAM, 2),
    bingo: e(13, 30, 7.5, 15, '#7a5638', 'transform="rotate(12 13 30)"') + e(51, 30, 7.5, 15, '#7a5638', 'transform="rotate(-12 51 30)"') + r(13, 12, 38, 40, 18, '#e8c79a') + c(41, 26, 8, '#c99b67') +
      eyes(24, 41, 27, 2.6) + e(32, 40, 11, 8.5, CREAM) + e(32, 36, 4.2, 3, INK) + smile(32, 41, 3) + r(18, 51, 28, 6, 3, R) + c(32, 57, 4, Y),
    yama: // バイオリン
      `<g transform="rotate(38 32 34)">` + r(29.5, 0, 5, 30, 2, '#5b3d28') + r(27, -3, 10, 6, 3, '#5b3d28') + p('M32 22c9 0 12 5 11 10-1 3-3 4-3 6s3 3 4 7c1 7-4 12-12 12s-13-5-12-12c1-4 4-5 4-7s-2-3-3-6c-1-5 2-10 11-10z', '#d98a4a') +
      r(29.5, 24, 5, 17, 1, '#5b3d28') + r(27, 46, 10, 2.6, 1.3, INK) + l('M30.7 6v40M33.3 6v40', CREAM, .9) + l('M25 38c-2 2 1 4-1 6M39 38c2 2-1 4 1 6', INK, 1.6) + '</g>' + l('M8 40L46 58', '#f3e6cf', 3) + c(50, 14, 3, CREAM) + l('M53 14V5l5 2', CREAM, 2.4),
    jingle: `<g transform="rotate(12 32 32)">` + p('M32 12c11 0 15 9 15 18 0 8 2 11 5 14H12c3-3 5-6 5-14 0-9 4-18 15-18z', Y) + r(9, 42, 46, 6, 3, '#dca53f') + c(32, 52, 5, '#a8752a') + eyes(27, 37, 30) + smile(32, 34, 3.5) + '</g>' +
      p('M36 12c-9-9-16-6-14 1 1 5 8 4 14-1zM36 12c8-10 16-7 14 0-1 5-8 5-14 0z', G) + c(36, 12, 4, R)
  };

  const jing = (x, y) => c(x, y, 4.6, Y) + c(x, y, 1.6, '#a8752a');
  const ball = (x, y, s) => c(x, y, s, Y) + l(`M${x - s * .55} ${y + s * .25}h${s * 1.1}`, '#8a5f22', 2) + c(x, y + s * .45, 1.6, '#8a5f22') + c(x - s * .35, y - s * .4, s * .2, '#fff', 'opacity=".7"');
  window.INST_ICONS = {
    tamb: c(32, 32, 26, R) + c(32, 32, 19, CREAM) + [0, 60, 120, 180, 240, 300].map((a) => jing(32 + 22.5 * Math.cos(a * Math.PI / 180), 32 + 22.5 * Math.sin(a * Math.PI / 180))).join('') + `<path d="${STAR}" fill="${O}" transform="translate(17.6 17.6) scale(.45)"/>`,
    bell: l('M32 60V40', W, 7) + l('M12 26a20 18 0 0 1 40 0', R, 6) + ball(12, 32, 8.5) + ball(52, 32, 8.5) + ball(24, 15, 8.5) + ball(40, 15, 8.5) + ball(32, 37, 9),
    taiko: r(10, 24, 44, 28, 10, R) + l('M12 36l8 12 8-12 8 12 8-12 8 12', Y, 2.4) + e(32, 25, 22, 9, CREAM) + e(32, 25, 22, 9, 'none', `stroke="${W}" stroke-width="3"`) + l('M20 18L8 6M44 18L56 6', W, 4) + c(20, 19, 4, W) + c(44, 19, 4, W),
    castanet: `<g transform="rotate(-14 32 40)">` + e(32, 42, 21, 13, '#4f80ab') + '</g>' + `<g transform="rotate(12 32 26)">` + e(32, 25, 21, 13, R) + e(27, 21, 8, 3.4, '#fff', 'opacity=".35"') + '</g>' + c(12, 34, 4.5, CREAM),
    triangle: l('M32 14L55 53H12', '#a9b8c4', 6) + l('M32 14L11 50', '#a9b8c4', 6) + l('M32 13V4', INK, 2) + c(32, 5, 3, R) + l('M36 40L58 26', W, 4),
    cymbal: l('M32 60V30', '#8b8f94', 4) + `<g transform="rotate(-9 32 26)">` + e(32, 27, 28, 8.5, '#d9a53f') + e(32, 25.5, 28, 8, Y) + e(32, 24, 8, 4, '#d9a53f') + '</g>' + l('M20 61h24', '#8b8f94', 4) + l('M7 9l4 5M32 5v6M57 7l-4 5', O, 3),
    clap: `<g transform="rotate(-22 22 34)">` + r(11, 14, 6.5, 22, 3.2, '#f0c49c') + r(18, 9, 6.5, 26, 3.2, '#f0c49c') + r(25, 13, 6.5, 22, 3.2, '#f0c49c') + r(11, 27, 21, 26, 10, '#f0c49c') + '</g>' +
      `<g transform="rotate(20 42 36)">` + r(32, 18, 6.5, 22, 3.2, '#f9dcbd') + r(39, 14, 6.5, 26, 3.2, '#f9dcbd') + r(46, 18, 6.5, 22, 3.2, '#f9dcbd') + r(32, 31, 21, 25, 10, '#f9dcbd') + '</g>' + l('M30 6v5M42 4l-2 5M54 9l-4 4', O, 3),
    xylo: [[R, 38], [O, 34], [Y, 30], [G, 26], [B, 22]].map(([f, h], i) => r(7 + i * 10.4, 34 - h / 2, 8.4, h, 3, f) + c(11.2 + i * 10.4, 34 - h / 2 + 4, 1.2, CREAM) + c(11.2 + i * 10.4, 34 + h / 2 - 4, 1.2, CREAM)).join('') +
      l('M24 60L46 40', W, 3.4) + c(47, 39, 5, CREAM, `stroke="${INK}" stroke-width="1.5"`)
  };

  // うえで おどる3びき（ねこ・くま・うさぎ）。あしもとが y=64。.arm は たいこにあわせて うごく
  const body = (f, belly) => e(32, 52, 14, 13, f) + e(32, 54, 8.5, 9, belly);
  const arms = (f) => l('M21 46L11 40', f, 6, 'class="arm l"') + l('M43 46L53 40', f, 6, 'class="arm r"');
  const face = `<g class="awake">${eyes(26.5, 37.5, 27)}</g><g class="asleep">${l('M24 27q2.5 2.4 5 0M35 27q2.5 2.4 5 0', INK, 1.8)}</g>`;
  window.BAND_ICONS = [
    body('#8f8a86', CREAM) + arms('#8f8a86') + p('M17 20l1-15 11 8zM47 20L46 5l-11 8z', '#8f8a86') + e(32, 26, 17, 14, '#8f8a86') + face + e(32, 31.5, 2, 1.5, P) + smile(32, 33.5, 3) + cheeks(20, 44, 32),
    body('#a8764c', '#dcb88f') + arms('#a8764c') + c(19, 13, 6, '#a8764c') + c(45, 13, 6, '#a8764c') + e(32, 26, 17.5, 15, '#a8764c') + e(32, 32, 7, 5.4, '#dcb88f') + face + e(32, 30, 2.6, 1.9, INK) + smile(32, 32.5, 2.6),
    body('#fffaf0', '#f5e1e6') + arms('#fffaf0') + e(24, 6, 4.6, 13, '#fffaf0') + e(40, 6, 4.6, 13, '#fffaf0') + e(24, 7, 2.2, 9, P) + e(40, 7, 2.2, 9, P) + e(32, 27, 16, 13.5, '#fffaf0') + face + e(32, 31.5, 2, 1.5, P) + smile(32, 33.5, 3) + cheeks(20.5, 43.5, 32)
  ];
})();
