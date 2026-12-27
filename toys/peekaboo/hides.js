// いないいないばあの かくれかた。back = おともだちの うしろ、front = まえ（かくすもの）。
// 動きは index.html の CSS（.h-<id>）。足すときは、ここと CSS の両方に足す。
(function () {
  const { INK, L, shape, line, dot, flat, limb, both } = window.PEEK.art;
  const rect = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${L}/>`;
  // 画面のはしまで続く地面・床・かべ
  const ground = (y, fill) => `<path d="M-1500 ${y}H1900V2000H-1500Z" fill="${fill}" ${L}/>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${shape('M-52 22C-78 20-76-14-50-14C-46-42-8-46 4-24C24-40 52-24 48-4C74-2 72 24 50 22Z', '#fff')}</g>`;
  const sun = (x, y) => [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0-44V-58" transform="translate(${x} ${y}) rotate(${a})" ${L}/>`).join('') + dot(x, y, 32, '#ffcf2e');
  const flower = (x, y, fill) => line(`M${x} ${y}V${y + 32}`, 6) + [0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-11" r="9" fill="${fill}" stroke="${INK}" stroke-width="5" transform="translate(${x} ${y}) rotate(${a})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="7" fill="#ffcf2e"/>`;
  const field = (g) => ground(392, g || '#7ccb4b');
  const all = Object.keys(window.PEEK.FRIENDS);
  const but = (...no) => all.filter((k) => !no.includes(k));

  // にじの わ のような 8まいの かさ
  const wedge = (r, i, fill) => {
    const p = (a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    const a0 = i * Math.PI / 4, a1 = a0 + Math.PI / 4;
    return `<path d="M0 0L${p(a0)}Q${(Math.cos((a0 + a1) / 2) * r * 0.98).toFixed(1)} ${(Math.sin((a0 + a1) / 2) * r * 0.98).toFixed(1)} ${p(a1)}Z" fill="${fill}" ${L}/>`;
  };
  const umbrella = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => wedge(182, i, ['#e8372c', '#ffcf2e', '#2f7fd6', '#ffffff'][i % 4])).join('') + dot(0, 0, 13, '#ffffff');

  const DOOR = rect(68, 44, 264, 382, 6, '#e8372c') + rect(100, 78, 200, 128, 10, '#ff8a6b') + rect(100, 240, 200, 150, 10, '#ff8a6b') + dot(304, 224, 13, '#ffcf2e');

  const HIDES = {
    // 手で かくす
    te: { friends: but('kame', 'zou', 'kaeru'), sky: '#ffe26b', back: ground(392, '#ff9a4d') + cloud(66, 6, 0.8) + cloud(338, 40, 0.62) },
    // しげみ
    shigemi: { friends: but('kame'), sky: '#9fdcf7', back: sun(332, 16) + cloud(78, 20, 0.9) + field(),
      front: shape('M22 436C-26 424-24 356 22 346C6 296 62 258 104 280C122 232 196 222 222 262C258 226 322 244 326 290C376 282 408 330 384 364C424 388 408 436 370 438Z', '#2f9e44') +
        line('M76 330Q88 316 102 326', 7) + line('M166 300Q180 284 196 296', 7) + line('M270 318Q284 304 300 316', 7) + line('M120 386Q134 372 150 384', 7) + line('M226 372Q240 358 256 370', 7) + line('M322 384Q334 372 348 382', 7) +
        dot(60, 390, 11, '#e8372c') + dot(204, 340, 11, '#e8372c') + dot(312, 350, 11, '#e8372c') + dot(176, 416, 11, '#e8372c') },
    // とびら
    tobira: { friends: but('kame', 'usagi', 'lion', 'zou'), sky: '#ffd0a6',
      back: ground(424, '#c98a55') + rect(48, 24, 304, 406, 14, '#ffffff') + rect(68, 44, 264, 382, 6, '#3b4a8c') + dot(300, 86, 7, '#ffcf2e') + dot(108, 110, 5, '#ffcf2e') + dot(280, 220, 5, '#ffcf2e') + `<g class="door-in">${DOOR}</g>`,
      // ひらききった とびらは おともだちの うしろ（door-in）に入れかえる。まえのままだと、あげた手が とびらを つきぬけて見える
      front: `<g class="door">${DOOR}</g>` },
    // しっぽ
    shippo: { friends: ['kitsune', 'risu', 'neko'], sky: '#c9ecb0', back: cloud(330, 14, 0.7) + field('#5fb84a') + flower(40, 420, '#ffffff') + flower(368, 446, '#ff9db5') },
    // みみ
    mimi: { friends: ['usagi', 'zou'], sky: '#ffc4d6', back: cloud(60, 0, 0.7) + field('#8fd45a') + flower(42, 430, '#ffcf2e') + flower(362, 424, '#ffffff') },
    // プレゼントの はこ
    hako: { friends: but('kame'), sky: '#cbb8f2', back: ground(400, '#8d6bd1') + shape('M58 236H342V300H58Z', '#b3261e'),
      front: rect(58, 250, 284, 186, 8, '#ffcf2e') + rect(176, 250, 48, 186, 0, '#e8372c') + dot(112, 312, 12, '#fff') + dot(112, 384, 12, '#fff') + dot(288, 312, 12, '#fff') + dot(288, 384, 12, '#fff') +
        `<g class="lid">${both(shape('M198 190C160 134 98 146 112 180C120 200 168 200 198 190Z', '#e8372c'))}${rect(42, 192, 316, 60, 10, '#ffdf6b')}${rect(174, 192, 52, 60, 0, '#e8372c')}${dot(200, 186, 17, '#e8372c')}</g>` },
    // かさ
    kasa: { friends: but('kame', 'usagi'), sky: '#a9cdf0',
      back: cloud(70, 2, 0.9) + cloud(320, 24, 0.8) + [[30, 90], [120, 66], [262, 84], [372, 110], [16, 210], [384, 230], [30, 330], [372, 340]].map(([x, y]) => shape(`M${x} ${y}c-9 14-11 24 0 25c11-1 9-11 0-25Z`, '#4aa3ea')).join('') + field('#69a85c'),
      front: `<g class="kasa"><g transform="translate(200 246)"><g class="spin">${umbrella}</g></g></g>` },
    // カーテン
    curtain: { friends: but('kame'), sky: '#7d3fa6',
      back: rect(6, 28, 388, 398, 0, '#ffe26b') + ground(420, '#d9914e'),
      // カーテンは よこへ すべって ひらく。まどの外へ はみださないように 切りぬく
      front: `<clipPath id="pk-mado"><rect x="0" y="0" width="400" height="460"/></clipPath><g clip-path="url(#pk-mado)">` +
        [0, 1].map((i) => `<g ${i ? 'transform="translate(400 0) scale(-1 1)"' : ''}><g class="drape">${shape('M-200 28H206V424Q190 440 172 424Q155 440 138 424Q121 440 104 424Q88 440 70 424Q54 440 38 424Q20 440 4 424Q-14 440 -30 424Q-47 440 -64 424Q-81 440 -98 424Q-115 440 -132 424Q-149 440 -166 424Q-183 440 -200 424Z', '#2f9e8f')}${[-166, -132, -98, -64, -30, 4, 38, 70, 104, 138, 172].map((x, n) => line(`M${x} ${n % 2 ? 90 : 60}V424`, 6)).join('')}</g></g>`).join('') +
        '</g>' + line('M4 28V422') + line('M396 28V422') + limb('M-14 22H414', '#ffcf2e', 14) },
    // 木の うしろ
    ki: { friends: but('kame', 'zou', 'lion'), sky: '#bfe9ff', back: cloud(330, 6, 0.8) + field() + flower(372, 440, '#ff9db5'),
      front: '<g transform="translate(-34 0)">' + shape('M12 -600H172C168 40 172 280 176 380C186 408 200 422 214 432H-28C-10 420 2 406 8 380C16 260 16 40 12-600Z', '#a5652e') +
        line('M52 60V130', 7) + line('M126 96V190', 7) + line('M58 330V384', 7) + line('M130 320V370', 7) + `<ellipse cx="88" cy="244" rx="27" ry="36" fill="#6f3d17" ${L}/>` +
        shape('M-70 40C-130 30-130-60-70-70L-70-900H270V-60C318-44 304 22 256 22C240 58 180 60 160 30C134 66 70 66 50 32C24 66-40 72-70 40Z', '#2f9e44') + dot(30, -14, 13, '#e8372c') + dot(204, -24, 13, '#e8372c') + '</g>' },
    // たまご
    tamago: { friends: ['hiyoko'], sky: '#ffd6c2', back: field('#9bd65c') + flower(34, 430, '#ffffff') + flower(370, 424, '#ff9db5'),
      front: shape('M58 262L92 286L126 258L162 288L200 258L238 288L274 258L308 286L342 262C350 360 292 438 200 438C108 438 50 360 58 262Z', '#fff8e6') + flat(112, 350, 17, 15, '#7fd1c7') + flat(270, 372, 20, 17, '#7fd1c7') + flat(192, 400, 14, 11, '#7fd1c7') + flat(210, 326, 11, 10, '#7fd1c7') +
        `<g class="cap">${shape('M58 262C66 162 128 78 200 78C272 78 334 162 342 262L308 286L274 258L238 288L200 258L162 288L126 258L92 286Z', '#fff8e6')}${flat(160, 152, 18, 16, '#7fd1c7')}${flat(256, 190, 21, 18, '#7fd1c7')}${flat(118, 224, 12, 11, '#7fd1c7')}</g>` },
    // こうら
    koura: { friends: ['kame'], sky: '#ffe9a8', back: `<path d="M-1500 330H1900V400H-1500Z" fill="#45b3e6" ${L}/>` + ground(392, '#f3cf86') + cloud(80, 10, 0.8) + sun(330, 14),
      front: shape('M34 412C28 312 100 238 200 238C300 238 372 312 366 412C330 440 70 440 34 412Z', '#2f8f4e') +
        shape('M200 270L252 302V356L200 388L148 356V302Z', '#7ccb4b') + line('M200 270V240M252 302L304 270M148 302L96 270M252 356L318 400M148 356L82 400M200 388V430', 7) },
  };
  window.PEEK.HIDES = HIDES;
})();
