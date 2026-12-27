// いないいないばあの おともだち。太い黒い線＋ベタ塗りの絵を SVG で描く（画像ファイルもフィルタも使わないので軽い）。
// 座標は 400×480 の画用紙。あたまの中心は (200,180)、足もとは y=425。動きは index.html の CSS が付ける。
window.PEEK = window.PEEK || {};
(function () {
  const INK = '#1f1a17';
  const L = `stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"`;
  const shape = (d, fill) => `<path d="${d}" fill="${fill}" ${L}/>`;
  const line = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w || 8}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${L}/>`;
  const flat = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  // ふちどりのある太い線（うで・あし・はな）
  const limb = (d, fill, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 16}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
  // 左右対称のもの：左だけ描いて、右は裏返す
  const both = (s) => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;

  const HEAD = 'M200 88C262 85 303 126 301 184C299 241 256 271 199 270C142 271 99 238 99 183C98 126 140 90 200 88Z';
  const BODY = 'M200 250C246 250 268 300 269 345C270 386 243 404 200 404C157 404 130 387 131 345C132 299 154 250 200 250Z';

  const pointy = (fill, inner, tip) => both(
    shape('M108 150C96 104 96 66 106 40C134 48 160 68 178 96Z', fill) +
    (tip ? `<path d="M101 78C101 60 103 50 107 42C122 47 134 53 144 62Z" fill="${tip}"/>` : '') +
    `<path d="M121 112C116 92 115 78 117 66C132 74 144 84 153 95Z" fill="${inner}"/>`);
  const round = (fill, inner) => both(dot(122, 106, 32, fill) + (inner ? flat(124, 108, 15, 15, inner) : ''));
  const nose = (fill) => `<ellipse cx="200" cy="193" rx="14" ry="10.5" fill="${fill || INK}" ${fill ? L : ''}/>`;
  const whiskers = both(line('M112 196L74 188', 5) + line('M112 212L76 218', 5));

  // tail：うしろに見えるしっぽ。bigTail：かおを かくせる大きなしっぽ（しっぽで かくれる子だけ）
  const FRIENDS = {
    kuma: { color: '#c8752d', belly: '#ffd98f', ears: round('#c8752d', '#ffd98f'), muzzle: '#ffd98f', nose: nose(),
      wear: shape('M142 268C170 284 230 284 258 268L262 292C228 310 172 310 138 292Z', '#e8372c') + shape('M226 296L250 292L254 340L230 342Z', '#e8372c') },
    neko: { color: '#7fb2e5', belly: '#ffffff', ears: pointy('#7fb2e5', '#ff9db5'), muzzle: '#ffffff', nose: nose('#ff7d9c'), over: whiskers,
      marks: line('M200 92L200 122', 9) + line('M174 97L178 120', 9) + line('M226 97L222 120', 9),
      tail: limb('M250 380C330 384 338 330 320 300', '#7fb2e5', 24),
      bigTail: '<g transform="translate(0 6)">' + shape('M262 408C332 396 344 326 330 252C316 172 262 104 186 102C112 102 82 150 90 200C98 250 150 262 196 258C246 254 262 300 252 340C246 370 240 392 262 408Z', '#7fb2e5') +
        line('M178 106C166 132 166 176 178 252', 10) + line('M126 124C126 150 122 190 134 238', 10) + line('M242 128C226 150 216 190 224 256', 10) + line('M304 194C284 208 268 230 254 276', 10) + '</g>' },
    kitsune: { color: '#f5762a', belly: '#ffffff', ears: pointy('#f5762a', '#ffffff', INK), nose: nose(),
      marks: `<path d="M103 190C130 184 160 190 200 196C240 190 270 184 297 190C294 240 254 267 199 267C144 267 106 238 103 190Z" fill="#fff"/>`,
      tail: shape('M250 386C300 396 366 366 354 300C326 306 268 330 250 386Z', '#f5762a'),
      bigTail: shape('M258 410C330 392 352 310 332 230C314 152 246 86 150 78C96 102 78 160 88 208C102 262 156 268 200 270C244 274 238 326 234 356C232 384 238 404 258 410Z', '#f5762a') +
        shape('M150 78C96 102 78 160 88 208C93 226 102 240 114 249C118 226 138 220 134 196C156 190 148 164 166 152C156 126 172 104 150 78Z', '#ffffff') },
    risu: { color: '#b9552b', belly: '#ffe2ae', ears: both(shape('M106 134C94 110 98 78 112 60C132 68 148 84 154 106Z', '#b9552b') + `<path d="M118 108C112 96 113 86 117 78C128 84 135 92 139 101Z" fill="#ffb98f"/>`), muzzle: '#ffe2ae', nose: nose(), smiles: 2, // べろの口は まえばに かさなるので使わない
      marks: line('M200 92L200 130', 11) + line('M168 100L172 126', 8) + line('M232 100L228 126', 8),
      over: `<path d="M187 214h26v18q-13 5-26 0ZM200 214v20" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
      tail: shape('M250 392C330 400 372 320 340 262C326 238 292 246 298 274C304 306 268 330 250 392Z', '#d9793f'),
      bigTail: shape('M254 412C340 404 372 310 344 222C320 142 254 92 186 92C112 92 74 142 84 198C92 246 138 274 178 262C206 252 226 254 236 280C250 318 222 380 254 412Z', '#d9793f') +
        line('M262 372C312 330 312 236 262 180C226 142 164 134 140 172C124 202 152 226 172 210', 9) },
    usagi: { color: '#ffffff', belly: '#ffd0de', nose: nose('#ff7d9c'),
      wear: shape('M146 262C176 278 224 278 254 262L262 286C224 302 176 302 138 286Z', '#ffcf2e'),
      longEar: shape('M126 112C108 60 112 -8 146 -24C182 -18 190 58 176 108Z', '#ffffff') + `<path d="M138 92C128 54 132 14 147 2C164 14 168 56 162 90Z" fill="#ff9db5"/>` },
    panda: { color: '#ffffff', belly: '#ffffff', limbs: '#2b2724', ears: round('#2b2724'), nose: nose(),
      marks: both(`<ellipse cx="156" cy="176" rx="27" ry="33" fill="#2b2724" transform="rotate(24 156 176)"/>`), eye: '#ffffff',
      wear: shape('M133 330C170 344 230 344 267 330C274 384 250 404 200 404C150 404 126 384 133 330Z', '#35a852') },
    buta: { color: '#ff9db5', belly: '#ffd0de', ears: both(shape('M112 140C92 112 92 84 104 66C132 66 158 80 172 100Z', '#ff7d9c')),
      nose: `<ellipse cx="200" cy="196" rx="30" ry="21" fill="#ff7d9c" ${L}/>` + flat(190, 196, 5, 8, INK) + flat(210, 196, 5, 8, INK), low: 10,
      wear: shape('M132 330C170 342 230 342 268 330C274 384 250 404 200 404C150 404 126 384 132 330Z', '#2f7fd6') + both(limb('M160 334L160 280', '#2f7fd6', 9)) },
    zou: { color: '#5aa7e0', belly: '#a8d6f5', nose: limb('M200 186C200 222 196 252 222 262C240 268 254 258 254 242', '#5aa7e0', 30) + line('M188 206L212 206', 5) + line('M188 224L212 224', 5), mx: -30, low: 12, smiles: 2, fit: 0.92, // べろの口は はなに かくれるので使わない
      wear: shape('M176 268L200 280L224 268L224 304L200 290L176 304Z', '#e8372c'),
      bigEar: shape('M116 116C70 78 6 92 -8 150C-20 208 20 268 74 262C102 258 116 236 116 206Z', '#5aa7e0') + `<path d="M100 140C68 112 28 122 18 158C10 202 36 238 70 236C90 234 100 218 100 200Z" fill="#ffb3c7"/>` },
    kaeru: { color: '#58b947', belly: '#e4f59a', ears: both(dot(146, 98, 38, '#58b947')), marks: both(`<circle cx="146" cy="98" r="34" fill="#58b947"/><circle cx="146" cy="96" r="24" fill="#fff" stroke="${INK}" stroke-width="6"/>`), ex: 54, ey: 97, low: -8, wide: 1.35,
      nose: flat(190, 172, 4, 5, INK) + flat(210, 172, 4, 5, INK) },
    hiyoko: { color: '#ffd52e', belly: '#ffee9c', ears: limb('M200 92C196 70 182 62 172 62', '#ffd52e', 9) + limb('M202 92C206 70 218 60 230 64', '#ffd52e', 9), feet: '#f5762a', beak: true },
    kame: { color: '#9ccc3c', belly: '#ffe9a3', nose: flat(191, 190, 4, 5, INK) + flat(209, 190, 4, 5, INK),
      marks: flat(200, 112, 19, 11, '#58a032') + flat(164, 124, 11, 8, '#58a032') + flat(236, 124, 11, 8, '#58a032') },
    lion: { color: '#ffc233', belly: '#fff0b8', muzzle: '#fff0b8', nose: nose(),
      behind: shape('M200 48C222 38 246 46 256 62C280 58 304 74 306 98C330 108 342 134 332 156C350 176 346 206 328 218C330 244 312 266 288 268C276 290 246 300 226 290C208 302 180 300 168 288C142 296 118 284 110 266C86 262 70 242 72 218C52 204 50 176 66 156C58 132 70 108 94 98C98 72 120 58 144 62C156 44 180 38 200 48Z', '#e4572e'),
      ears: round('#ffc233', '#e4572e'), tail: limb('M250 376C310 384 330 350 322 316', '#ffc233', 14) + dot(320, 304, 19, '#e4572e') },
  };

  // かお：かくれているとき（め を つぶる）／ちらっ（てんの め）／ばあ（わらいがお 3しゅるい）
  function face(f, smile) {
    const ex = f.ex || 41, ey = f.ey || 172, c = f.eye || INK, low = f.low || 0, mx = f.mx || 0, k = f.wide || 1;
    const eyes = (fn) => fn(200 - ex) + fn(200 + ex);
    const arc = (x, dy) => `<path d="M${x - 15} ${ey + dy}Q${x} ${ey - dy * 2} ${x + 15} ${ey + dy}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;
    const pt = (x, r) => `<ellipse cx="${x}" cy="${ey}" rx="${r}" ry="${r * 1.25}" fill="${c}"/>`;
    const at = (s) => `<g transform="translate(${200 + mx} ${low}) scale(${k} 1)">${s}</g>`;
    const small = f.beak ? '' : at(line('M-14 220Q0 231 14 220', 6));
    const laugh = at(shape('M-38 212Q0 222 38 212Q38 256 0 257Q-38 256-38 212Z', '#8e1f22') + `<path d="M-23 245Q0 224 23 245Q14 253.500 0 253.500Q-14 253.500-23 245Z" fill="#ff6f6b"/>`);
    const tongue = at(line('M-32 212Q0 236 32 212', 7) + shape('M-13 224Q0 228 13 224L13 240Q12 254 0 254Q-12 254-13 240Z', '#ff6f6b'));
    const beak = (open) => open
      ? shape('M166 200Q200 172 234 200Q220 212 200 212Q180 212 166 200Z', '#f5762a') + shape('M172 208Q200 216 228 208Q222 246 200 246Q178 246 172 208Z', '#d6432b')
      : shape('M174 202Q200 178 226 202Q200 224 174 202Z', '#f5762a');
    const open = [
      eyes((x) => arc(x, 7)) + laugh,
      eyes((x) => pt(x, 9)) + laugh,
      eyes((x) => arc(x, 7)) + (f.beak ? laugh : tongue),
    ][smile];
    const mouthless = f.beak ? eyes((x) => (smile === 1 ? pt(x, 9) : arc(x, 7))) + beak(true) : open;
    return `<g class="f-hide">${eyes((x) => arc(x, -6))}${small}${f.beak ? beak(false) : ''}</g>` +
      `<g class="f-peek">${eyes((x) => pt(x, 9))}${small}${f.beak ? beak(false) : ''}</g>` +
      `<g class="f-open">${mouthless}</g>`;
  }

  // て：手のひらと ゆび3本（まるを重ねて ふちどる）
  function arm(color) {
    const pts = [[140, 180, 31], [112, 154, 16], [140, 142, 17], [168, 154, 16]];
    const cs = (d, fill) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + d}" fill="${fill}"/>`).join('');
    const l = (w, s) => `<path d="M140 300L140 200" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
    return l(46, INK) + cs(8, INK) + l(30, color) + cs(0, color);
  }

  // hide：かくれかたの id（しっぽ・みみは からだの一部で かくれるので、描くものが変わる）
  function draw(id, hide) {
    const art = body(id, hide), k = FRIENDS[id].fit;
    // fit：足もと (200,425) を そのままに、すこし小さく描く
    return k ? `<g transform="translate(${200 * (1 - k)} ${425 * (1 - k)}) scale(${k})">${art}</g>` : art;
  }
  function body(id, hide) {
    const f = FRIENDS[id], limbs = f.limbs || f.color;
    const a = arm(limbs), tail = hide === 'shippo' && f.bigTail;
    const flip = (s, cls) => `<g transform="translate(400 0) scale(-1 1)"><g class="${cls}">${s}</g></g>`;
    const pair = (s, cls) => `<g class="${cls} left">${s}</g>` + flip(s, cls + ' right');
    const cheeks = both(`<ellipse cx="126" cy="${214}" rx="14" ry="10" fill="#ff6f6b" opacity=".75"/>`);
    const ownEars = f.longEar ? pair(f.longEar, 'ear') : f.bigEar ? pair(f.bigEar, 'ear') : '';
    const earFront = hide === 'mimi';
    return (tail ? '' : f.tail || '') +
      both(limb('M168 388L164 414', f.feet || limbs, 32)) +
      shape(BODY, f.color) + flat(200, 344, 42, 46, f.belly) + (f.wear || '') +
      `<g class="head">` + (f.behind || '') + (earFront ? '' : ownEars) + (f.ears || '') + shape(HEAD, f.color) + (f.marks || '') +
      (f.muzzle ? flat(200, 222, 56, 40, f.muzzle) : '') + cheeks + (f.mx ? '' : f.nose || '') +
      face(f, Math.floor(Math.random() * (f.smiles || 3))) + (earFront ? ownEars : '') + (f.mx ? f.nose : '') + (f.over || '') + `</g>` +
      pair(a, 'arm') + (tail ? `<g class="tail">${tail}</g>` : '');
  }

  Object.assign(window.PEEK, { FRIENDS, draw, art: { INK, L, shape, line, dot, flat, limb, both } });
})();
