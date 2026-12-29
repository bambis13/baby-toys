// ころころ：画面・タップ・おと。
// ready（はじまりを さわるのを待つ）→ run（連鎖。何をさわっても止まらない）→ next（つぎのコースへ）→ ready …
(function () {
  const K = window.KORO, BT = window.BabyToys, { W, R, INK, CREAM, clamp, ease, disc, box, star } = K;
  const cv = document.getElementById('cv'), g = cv.getContext('2d', { alpha: false });
  const FADE = 0.45, TOUCH = 80; // TOUCH：はじまりの まるの大きさ（板の座標）
  BT.babyProof(); BT.registerSW('../../sw.js'); BT.keepAwake(true);

  // ---------- コースの順番：ひととおり出るまで 同じものは出ない ----------
  let deck = [], lastNo = -1;
  function draw() {
    if (!deck.length) {
      for (let i = 0; i < K.count; i++) deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, i);
      if (deck[deck.length - 1] === lastNo) deck.unshift(deck.pop());
    }
    return (lastNo = deck.pop());
  }

  // ---------- 画面の大きさ ----------
  let vw = 0, vh = 0, dpr = 1, k = 1, ox = 0, top = 0, viewH = 0;
  let course = null, cam = null, tiles = [];
  const TILE = 512; // 動かない絵を まとめて描いておく1まいの高さ（板の座標）
  function resize() {
    vw = window.innerWidth; vh = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    k = Math.min(vw / W, vh / 560); ox = (vw - W * k) / 2; viewH = vh / k;
    top = Math.max(document.getElementById('safe').offsetHeight / k, 0);
    if (course) { prepare(); }
  }
  // 動かない絵を先に描く＋カメラの動きを先に計算する
  function prepare() {
    const s = k * dpr, bw = Math.round(vw * dpr), n = Math.ceil(course.height / TILE);
    tiles.length = Math.min(tiles.length, n);
    for (let i = 0; i < n; i++) {
      const c = tiles[i] || (tiles[i] = document.createElement('canvas')), h = Math.ceil(TILE * s) + 1;
      if (c.width !== bw || c.height !== h) { c.width = bw; c.height = h; }
      const x = c.getContext('2d', { alpha: false });
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = course.board; x.fillRect(0, 0, bw, h);
      x.setTransform(s, 0, 0, s, ox * dpr, -i * TILE * s);
      // 木目と、板の あな
      for (let q = 0; q < 46; q++) { x.fillStyle = q % 3 ? 'rgba(138,98,52,.05)' : 'rgba(255,255,255,.13)'; x.fillRect(-ox / k + ((q * 53) % 97) / 97 * (vw / k), i * TILE, 1.5 + q % 4, TILE); }
      for (let yy = Math.ceil((i * TILE - 10) / 50) * 50; yy < (i + 1) * TILE + 10; yy += 50) for (let xx = 25; xx < W; xx += 50) disc(x, xx, yy, 2.6, 'rgba(74,58,44,.1)');
      for (const d of course.back) if (d.y1 > i * TILE && d.y0 < (i + 1) * TILE) {
        x.save(); x.shadowColor = 'rgba(74,58,44,.3)'; x.shadowBlur = 7 * s; x.shadowOffsetY = 5 * s;
        d.draw(x, 0); x.restore();
      }
    }
    const max = Math.max(0, course.height - viewH), min = -top, aim = (t) => course.height + top < viewH ? (course.height - viewH) / 2 : clamp(K.look(course, t) - viewH * 0.46, min, max);
    let y = aim(0), v = 0; cam = [];
    for (let i = 0; i <= course.end * 60; i++) { cam.push(y); const a = 16 * (aim(i / 60 + 0.3) - y) - 8 * v; v += a / 60; y += v / 60; }
  }
  const camAt = (t) => { const q = clamp(t * 60, 0, cam.length - 1), i = Math.floor(q); return cam[i] + ((cam[i + 1] == null ? cam[i] : cam[i + 1]) - cam[i]) * (q - i); };

  // ---------- 進みかた ----------
  let mode = 'ready', t = 0, since = 0, cue = 0, clock = 0, fade = 1;
  function load(no, mirror) {
    course = K.make(no, mirror); prepare();
    mode = 'ready'; t = 0; since = 0; cue = 0; fade = 1;
  }
  function go() {
    mode = 'run'; t = 0; cue = 0;
    BT.vibrate(25); BT.sfx('pop');
  }
  function step(dt) {
    clock += dt; since += dt;
    if (mode === 'ready') fade = Math.max(0, 1 - since / FADE);
    if (mode === 'run') {
      t += dt;
      while (cue < course.cues.length && course.cues[cue].t <= t) sound(course.cues[cue++]);
      if (t >= course.end) { mode = 'next'; since = 0; }
    }
    if (mode === 'next') { fade = Math.min(1, since / FADE); if (since > FADE + 0.05) load(draw(), Math.random() < 0.5); }
  }

  // ---------- おと・ぶるっ ----------
  const tone = BT.tone;
  const SOUND = {
    knock: (v) => { if (v > 180) tone([190 + v * 0.12, 130], 0, 0.09, Math.min(0.22, v / 2600), 'triangle'); },
    tick: (i) => tone(620 + i * 55, 0, 0.07, 0.16, 'triangle'),
    note: (f) => { tone(f, 0, 0.5, 0.2, 'triangle'); tone(f * 3, 0, 0.12, 0.04); },
    drum: (i) => { tone([170 + i * 30, 70 + i * 12], 0, 0.28, 0.4); BT.vibrate(20); },
    clack: () => tone([1500, 900], 0, 0.05, 0.14, 'triangle'),
    click: () => { tone([500, 900], 0, 0.08, 0.16, 'triangle'); BT.vibrate(20); },
    bonk: () => { tone([320, 150], 0, 0.14, 0.3, 'triangle'); BT.vibrate(20); },
    boing: () => BT.sfx('boing'), pop: () => BT.sfx('pop'), swish: () => BT.sfx('swish'), zoom: () => tone([240, 620], 0, 0.45, 0.09, 'triangle'),
    up: () => tone([330, 760], 0, 0.9, 0.09), swirl: () => { for (let i = 0; i < 11; i++) tone(520 + i * 45, 1.9 * Math.sqrt(i / 11) * 1.25, 0.12, 0.07); },
    fuse: () => { for (let i = 0; i < 6; i++) tone(700 + i * 90, i * 0.14, 0.06, 0.1, 'triangle'); },
    boom: () => { tone([150, 45], 0, 0.4, 0.45); BT.noise(0, 0.35, 0.2, 700); BT.vibrate(60); },
    toot: (kind) => { if (kind === 'duck') { tone([480, 330], 0, 0.12, 0.12, 'square'); tone([480, 330], 0.18, 0.14, 0.12, 'square'); } else if (kind === 'train') { tone(740, 0, 0.4, 0.1); tone(932, 0, 0.4, 0.1); } else { tone(440, 0, 0.12, 0.08, 'square'); tone(440, 0.17, 0.18, 0.08, 'square'); } },
    goal: () => { BT.sfx('fanfare'); BT.vibrate([50, 60, 50, 60, 120]); }
  };
  function sound(q) { SOUND[q.name](q.arg); }

  // ---------- 描く ----------
  const touches = []; // さわったところの きらっ（連鎖には なにも しない）
  function ball(b) {
    if (b.hidden != null && t > b.hidden) return;
    const p = K.where(b, t); let y = p.y;
    if (mode === 'ready' && b === course.balls[0] && b.home.x === course.start.x) y -= Math.abs(Math.sin(clock * 3.2)) * 9;
    disc(g, p.x + 1, y + 5, R, 'rgba(74,58,44,.18)');
    disc(g, p.x, y, R, b.color);
    g.save(); g.translate(p.x, y); g.rotate(p.a);
    disc(g, -4.6, -2, 1.9, CREAM); disc(g, 4.6, -2, 1.9, CREAM);
    g.beginPath(); g.arc(0, 1, 5, 0.35, Math.PI - 0.35); g.lineWidth = 1.9; g.lineCap = 'round'; g.strokeStyle = CREAM; g.stroke();
    g.restore();
    disc(g, p.x - 5, y - 8, 2.8, 'rgba(255,255,255,.5)');
  }
  function starter() { // ここを さわってね
    const s = course.start, a = clamp((since - FADE) * 3, 0, 1), q = (clock * 0.8) % 1;
    g.globalAlpha = a * (1 - q); g.beginPath(); g.arc(s.x, s.y, 34 + q * 34, 0, 7); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke();
    g.globalAlpha = a; g.beginPath(); g.arc(s.x, s.y, 42 + Math.sin(clock * 5) * 3, 0, 7); g.lineWidth = 6; g.strokeStyle = K.PAINT.yellow; g.stroke();
    const up = Math.abs(Math.sin(clock * 3.2)) * 9; // 指
    g.font = '40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = INK; g.fillText('👆', s.x + 4, s.y + 44 + up);
    g.globalAlpha = 1;
  }
  function render() {
    const s = k * dpr, y0 = camAt(t), y1 = y0 + viewH;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = course.board; g.fillRect(0, 0, cv.width, cv.height);
    tiles.forEach((c, i) => { const y = Math.round((i * TILE - y0) * s); if (y < cv.height && y + c.height > 0) g.drawImage(c, 0, y); });
    g.setTransform(s, 0, 0, s, ox * dpr, Math.round(-y0 * s));
    const layer = (list) => { for (const d of list) if (d.y1 > y0 && d.y0 < y1) d.draw(g, t); };
    layer(course.move);
    for (const b of course.balls) ball(b);
    layer(course.over);
    if (mode === 'ready') starter();
    if (t > course.goal && t < course.end + 1) {
      const u = K.spring((t - course.goal) * 1.3, 4), y = y0 + viewH * 0.2;
      g.save(); g.translate(W / 2, y); g.scale(u, u); g.rotate(-0.05 + Math.sin(clock * 4) * 0.03);
      g.font = '900 50px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 16; g.strokeStyle = INK; g.strokeText('やったー！', 0, 3); g.lineWidth = 11; g.strokeStyle = CREAM; g.strokeText('やったー！', 0, 0);
      g.fillStyle = K.PAINT.red; g.fillText('やったー！', 0, 0); g.restore();
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = touches.length - 1; i >= 0; i--) {
      const p = touches[i], q = (clock - p.at) / 0.5; if (q >= 1) { touches.splice(i, 1); continue; }
      g.globalAlpha = 1 - q;
      for (let n = 0; n < 5; n++) { const a = n * 1.257 + p.at; star(g, p.x + Math.cos(a) * (12 + 34 * q), p.y + Math.sin(a) * (12 + 34 * q), 7, K.COLORS[(n + p.n) % 8]); }
      g.globalAlpha = 1;
    }
    if (fade > 0) { g.globalAlpha = ease(fade); g.fillStyle = CREAM; g.fillRect(0, 0, vw, vh); g.globalAlpha = 1; }
  }

  // ---------- さわる ----------
  // はじまりの まるを さわったときだけ 動きだす。ほかの指が ふれたままでも効く。連鎖の間は きらっと光るだけ
  let count = 0;
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (touches.length > 9) touches.shift();
    touches.push({ x: e.clientX, y: e.clientY, at: clock, n: count++ });
    if (mode !== 'ready' || since < FADE) return;
    const x = (e.clientX - ox) / k, y = e.clientY / k + camAt(0);
    if (Math.hypot(x - course.start.x, y - course.start.y) < TOUCH) go();
  });
  window.addEventListener('resize', resize);

  let last = 0;
  function frame(now) {
    // うらに回っていた間や 重いときは、とばさずに 続きから
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    step(dt); render();
    requestAnimationFrame(frame);
  }
  resize();
  load(draw(), false);
  requestAnimationFrame(frame);

  // テスト用（tools/test/bugs.js）
  window.korokoro = { load, state: () => ({ mode, t, end: course.end, goal: course.goal, name: course.name }),
    startAt: () => ({ x: course.start.x * k + ox, y: (course.start.y - camAt(0)) * k }),
    show: (at) => { mode = 'hold'; t = at; fade = 0; } };
})();
