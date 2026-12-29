// ころころ：しかけの部品。どれも「左上から来た玉を受けて、右はしへ出す」向きで書く。
// b.y がその段の上のはし。返り値は その段の高さ（次の段は その下に、左右を入れかえて つながる）。
// 足したら courses.js のコースに名前を書く。しかけの つなぎ目は `node tools/test/run.js bugs ころころ` で たしかめられる（玉が ワープしたら NG）。
(function () {
  const K = window.KORO;
  const { W, R, PAINT, COLORS, INK, CREAM, WOOD, WOOD_D, WOOD_L, ANIMALS, clamp, ease, spring, trace, box, disc, noShadow, star, face } = K;
  const PI = Math.PI;

  // ---------- 部品（くみあわせて使う）----------
  // 上から来た玉を受けて、平らな棚 F（棚の上のはし）へ 下ろし、x で なにかに当てる
  function land(b, x, F) {
    const Y = b.y;
    b.fly(34, Y + 40);
    const y0 = Y + 40, y1 = F - R, h = y1 - y0, xe = x - 18, pts = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u, f = (p, q, r, z) => v * v * v * p + 3 * v * v * u * q + 3 * v * u * u * r + u * u * u * z; pts.push([f(34, 42, xe - 44, xe), f(y0, y0 + h * 0.8, y1, y1)]); }
    b.rail([[21, Y + 6], [28, Y + 24]].concat(pts, [[x + 4, y1]]));
    b.roll(pts.concat([[x, y1]]), { raw: true, rail: false });
    b.stop();
  }
  const push = (b, x, y, x1, y1, v) => { // 待っていた玉が 押されて走りだす
    b.roll([[x, y], [(x + x1) / 2, (y + y1) / 2], [x1, y1]], { v: v || 230, rail: false });
  };
  function tiles(b, n, x, s, F, o) {
    o = o || {};
    const list = [];
    for (let i = 0; i < n; i++) {
      const g = o.grow ? i : 0, w = 12 + g * 0.7;
      x += i ? s + g * 1.5 : w;
      list.push({ x, y: F - (o.step || 0) * i, h: (o.h || 62) + g * (o.grow || 0), w, color: COLORS[(i + b.hue) % 8] });
    }
    return list;
  }
  // ドミノを倒して、さいごの1まいが 玉をおす
  function knockOver(b, list, x1, o) {
    const e = list[list.length - 1], next = b.ball(e.x + R + 5, e.y - R);
    b.aim(e.y - 40);
    const when = b.dominoes(list, o);
    b.t = when(0.3); b.cur = next;
    push(b, e.x + R + 5, e.y - R, x1, e.y - R);
  }
  function wheelDraw(c, x, y, r, a, col) { disc(c, x, y, r, INK); disc(c, x, y, r * 0.55, col || CREAM); c.save(); c.translate(x, y); c.rotate(a); box(c, -r * 0.8, -1.3, r * 1.6, 2.6, 1, WOOD_D); c.restore(); }
  // くるま・あひる・きしゃ（後ろのはしが x）。長さ 66
  const RIDES = {
    car(c, col) { box(c, 0, -34, 66, 22, 9, col); box(c, 14, -52, 36, 24, 10, col); box(c, 19, -47, 12, 14, 4, '#cfe6f0'); box(c, 34, -47, 12, 14, 4, '#cfe6f0'); disc(c, 61, -25, 3.5, '#f6e3a0'); },
    duck(c) { c.beginPath(); c.ellipse(30, -26, 30, 17, 0, 0, 7); c.fillStyle = '#eec64f'; c.fill(); c.beginPath(); c.moveTo(4, -30); c.lineTo(-4, -46); c.lineTo(20, -38); c.closePath(); c.fill(); disc(c, 48, -48, 15, '#eec64f'); box(c, 58, -50, 12, 8, 4, PAINT.orange); disc(c, 51, -52, 2.6, INK); c.beginPath(); c.ellipse(26, -28, 14, 8, 0.2, 0, 7); c.fillStyle = '#dcae35'; c.fill(); },
    train(c, col) { box(c, 0, -54, 28, 42, 5, col); box(c, 6, -48, 16, 15, 3, '#cfe6f0'); box(c, 24, -38, 42, 26, 10, col); box(c, 46, -52, 9, 16, 2, INK); box(c, 43, -56, 15, 6, 3, INK); }
  };
  function drive(b, kind, x0, x1, F) { // x0 から x1 まで（後ろのはし）走る。b.t は着いたとき
    const t0 = b.t, T = (x1 - x0) / 165 + 0.25, col = b.color();
    b.aim(F - 40); b.cue('toot', kind);
    b.anim((c, t) => {
      const u = clamp((t - t0) / T, 0, 1), run = u > 0 && u < 1, x = x0 + (x1 - x0) * (u * u * (1.4 - 0.4 * u));
      c.save(); c.translate(x, F + (run ? Math.sin(t * 38) * 0.8 : 0));
      box(c, 4, -4, 62, 6, 3, 'rgba(74,58,44,.18)');
      RIDES[kind](c, col);
      wheelDraw(c, 15, -10, 10, (x - x0) / 10); wheelDraw(c, 51, -10, 10, (x - x0) / 10);
      if (run) for (let i = 0; i < 3; i++) { const q = (t * 2.4 + i / 3) % 1; c.globalAlpha = (1 - q) * 0.7; disc(c, kind === 'train' ? 50 - q * 34 : -4 - q * 20, kind === 'train' ? -62 - q * 26 : -10 - q * 8, 3 + q * 7, '#fff'); }
      c.globalAlpha = 1; c.restore();
    });
    b.t += T;
  }
  function hammer(b, px, py, L, from, go) { // from（左むきの角度）から ふりおろす。b.t は まん下を通るとき
    const t0 = b.t + 0.12, T = 0.42, col = b.color();
    b.still((c) => { box(c, px - 26, py - 8, 52, 16, 8, WOOD_D); });
    b.anim((c, t) => {
      const s = t - t0;
      const a = s < 0 ? from + (go ? 0 : Math.sin(t * 2) * 0.02) : s < T ? from * Math.cos(s / T * PI / 2) : -0.42 * Math.sin((s - T) * 4.4) * Math.exp(-(s - T) * 1.3);
      c.save(); c.translate(px, py); c.rotate(a);
      box(c, -4, 0, 8, L, 4, WOOD_L); box(c, -19, L - 17, 38, 34, 8, col); box(c, -19, L - 17, 6, 34, 3, CREAM); box(c, 13, L - 17, 6, 34, 3, CREAM);
      c.restore(); disc(c, px, py, 6, CREAM);
    });
    b.t = t0 + T; b.cue('bonk'); b.burst(px + 24, py + L, 6, { v: 90, r: 4, life: 0.5, g: 0 });
  }
  function button(b, x, F, t0) { // 赤いボタン。押されると へこむ
    b.anim((c, t) => { const d = ease((t - t0) / 0.12) * 8; box(c, x + 14 + d, F - 28, 14, 26, 5, PAINT.red); box(c, x + 26, F - 33, 12, 33, 4, INK); });
  }

  // ---------- はじまり（タップするところ b.start を決める）----------
  const START = {
    ball(b) {
      const y = b.y + 64;
      b.cur = b.ball(74, y, PAINT.red); b.start = [74, y];
      b.roll([[74, y], [140, y + 14], [240, y + 26], [346, y + 48]], { pre: [[44, y - 2]], v: 60, vmin: 60 });
      return 130;
    },
    domino(b) {
      const F = b.y + 120;
      b.shelf(28, 350, F); b.start = [62, F - 34];
      knockOver(b, tiles(b, 9, 48, 27, F), 350);
      return 150;
    },
    ride(b, kind) {
      const F = b.y + 120, next = b.ball(309, F - R);
      b.shelf(28, 350, F); b.start = [77, F - 30];
      drive(b, kind || 'car', 44, 229, F); b.cue('bonk'); b.cur = next;
      push(b, 309, F - R, 350, F - R);
      return 150;
    },
    hammer(b) {
      const F = b.y + 176, next = b.ball(226, F - R);
      b.shelf(170, 350, F); b.start = [92, b.y + 48];
      hammer(b, 194, b.y + 42, 110, 1.45); b.cur = next;
      push(b, 226, F - R, 350, F - R, 300);
      return 200;
    }
  };

  // ---------- しかけ ----------
  const ROW = {
    slope(b) {
      const Y = b.y; b.fly(34, Y + 34);
      b.roll([[34, Y + 34], [84, Y + 62], [200, Y + 80], [346, Y + 106]], { pre: [[20, Y + 4]] });
      return 126;
    },
    wave(b) {
      const Y = b.y; b.fly(34, Y + 34);
      b.roll([[34, Y + 34], [88, Y + 92], [146, Y + 66], [206, Y + 106], [264, Y + 82], [346, Y + 126]], { pre: [[20, Y + 4]], g: 1000, vmin: 120 });
      return 146;
    },
    domino(b) {
      const F = b.y + 140; b.shelf(100, 350, F); land(b, 108, F);
      knockOver(b, tiles(b, 7, 124, 26, F), 350);
      return 160;
    },
    // だんだん大きくなる
    grow(b) {
      const F = b.y + 156; b.shelf(100, 352, F); land(b, 104, F);
      knockOver(b, tiles(b, 7, 120, 20, F, { h: 32, grow: 8 }), 350);
      return 176;
    },
    // かいだんを のぼる
    stairs(b) {
      const F = b.y + 190, n = 7, s = 27, up = 11; land(b, 108, F);
      b.shelf(100, 140, F);
      b.still((c) => { for (let i = 0; i < n; i++) { const x = 120 + i * s; box(c, x, F - up * i, i === n - 1 ? 350 - x : s + 4, 11 + up * i, 4, i % 2 ? WOOD : WOOD_L); } });
      knockOver(b, tiles(b, n, 124, s, F, { step: up, h: 58 }), 350);
      return 200;
    },
    // もっきん
    xylo(b) {
      const Y = b.y, n = 6, notes = [523, 587, 659, 784, 880, 1047], hit = [];
      const bx = (i) => 66 + i * 51, by = (i) => Y + 74 + i * 21;
      b.still((c) => { c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = WOOD; for (const d of [16, 34]) { c.beginPath(); c.moveTo(bx(0) - 14, by(0) + d); c.lineTo(bx(5) + 14, by(5) + d); c.stroke(); } });
      for (let i = 0; i < n; i++) { b.fly(bx(i), by(i) - R, i ? 40 : 0, true); hit.push(b.t); b.cue('note', notes[i]); b.burst(bx(i), by(i), 4, { v: 80, r: 4, life: 0.5, g: 0 }); }
      b.anim((c, t) => { for (let i = 0; i < n; i++) {
        const s = t - hit[i], d = s > 0 ? Math.sin(s * 40) * 5 * Math.exp(-s * 7) : 0;
        box(c, bx(i) - 21, by(i) + d, 42, 50, 7, COLORS[i]); disc(c, bx(i), by(i) + 9 + d, 3, CREAM); disc(c, bx(i), by(i) + 41 + d, 3, CREAM);
        if (s > 0 && s < 0.4) { c.globalAlpha = 1 - s / 0.4; box(c, bx(i) - 21, by(i) + d, 42, 50, 7, 'rgba(255,255,255,.7)'); c.globalAlpha = 1; }
      } });
      b.cur.vy = -270; return 226;
    },
    // たいこで ぽーん ぽーん
    drums(b) {
      const Y = b.y, xs = [74, 186, 298], y = [Y + 128, Y + 140, Y + 152], hit = [], cols = [PAINT.red, PAINT.blue, PAINT.green];
      xs.forEach((x, i) => { b.fly(x, y[i] - R, i ? 88 : 0, true); hit.push(b.t); b.cue('drum', i); b.burst(x, y[i], 6, { v: 100, r: 4, life: 0.5, g: 0 }); });
      b.still((c) => xs.forEach((x, i) => { box(c, x - 38, y[i] + 4, 76, 44, 12, cols[i]); noShadow(c); c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(x - 36 + k * 12, y[i] + (k % 2 ? 42 : 12)); c.strokeStyle = CREAM; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); }));
      b.anim((c, t) => xs.forEach((x, i) => { const s = t - hit[i], d = s > 0 ? Math.sin(s * 34) * 7 * Math.exp(-s * 7) : 0; c.beginPath(); c.moveTo(x - 41, y[i]); c.quadraticCurveTo(x, y[i] + d * 2, x + 41, y[i]); c.lineTo(x + 41, y[i] + 11); c.lineTo(x - 41, y[i] + 11); c.closePath(); c.fillStyle = CREAM; c.fill(); }));
      b.cur.vy = -330; return 206;
    },
    seesaw(b) {
      const Y = b.y, px = 146, py = Y + 176, L = 96, A = 0.27, col = b.color();
      const end = (a, s, k) => [px + s * k * Math.cos(a) , py - s * -1 * k * Math.sin(a)];
      // 角度 a：プラスなら左があがっている
      const L0 = [px - 84 * Math.cos(A), py - 84 * Math.sin(A) - R - 5], next = b.ball(px + 84 * Math.cos(A), py + 84 * Math.sin(A) - R - 5);
      b.fly(L0[0], L0[1]);
      const t0 = b.t, T = 0.2, ang = (s) => s <= 0 ? A : s < T ? A - 2 * A * (s / T) * (s / T) : -A + 0.07 * Math.abs(Math.sin((s - T) * 14)) * Math.exp(-(s - T) * 5);
      const first = b.cur;
      b.path(1.2, (s) => { const a = ang(s); return [px - 84 * Math.cos(a), py - 84 * Math.sin(a) - R - 5]; });
      b.t = t0; b.cur = next;
      b.path(T, (s) => { const a = ang(s); return [px + 84 * Math.cos(a), py + 84 * Math.sin(a) - R - 5]; });
      b.cue('boing');
      b.still((c) => { c.beginPath(); c.moveTo(px, py + 2); c.lineTo(px + 26, py + 46); c.lineTo(px - 26, py + 46); c.closePath(); c.fillStyle = WOOD_D; c.fill(); box(c, 40, py + 44, 212, 11, 5, WOOD); });
      b.anim((c, t) => { c.save(); c.translate(px, py); c.rotate(ang(t - t0)); for (const s of [-1, 1]) box(c, s * L - 4, -14, 8, 14, 3, col); box(c, -L - 4, -5, 2 * L + 8, 10, 5, col); c.restore(); disc(c, px, py, 6, CREAM); });
      b.fly(300, Y + 82, 92);
      b.roll([[300, Y + 82], [350, Y + 94]]);
      return 236;
    },
    // バケツが下がると、とびらが上がる
    bucket(b) {
      const Y = b.y, x = 60, y = Y + 74, D = 72, gx = 216, col = b.color(), next = b.ball(gx - R - 6, Y + 136);
      b.fly(x, y);
      const t0 = b.t + 0.1, T = 0.9, dn = (t) => { const u = clamp((t - t0) / T, 0, 1); return D * (u < 0.8 ? u * u / 0.64 : 1 - Math.sin((u - 0.8) * 5 * PI) * 0.08); };
      b.t = t0 - 0.1; b.path(T + 0.1, (s) => [x, y + dn(t0 - 0.1 + s)]);
      b.cue('up', 0, t0);
      b.still((c) => { box(c, 40, Y + 6, 200, 10, 5, WOOD_D); });
      b.anim((c, t) => {
        const d = dn(t); c.strokeStyle = WOOD_D; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x - 22, y + d - 6); c.lineTo(x, y + d - 38); c.lineTo(x + 22, y + d - 6); c.moveTo(x, y + d - 38); c.lineTo(x, Y + 22); c.moveTo(x + 9, Y + 13); c.lineTo(gx - 9, Y + 13); c.moveTo(gx, Y + 22); c.lineTo(gx, Y + 104 - d); c.stroke();
        for (const p of [x, gx]) wheelDraw(c, p, Y + 22, 11, d / 11, WOOD_L);
        box(c, gx - 5, Y + 102 - d, 10, 50, 4, PAINT.red);
      });
      b.front((c, t) => { const d = dn(t); c.beginPath(); c.moveTo(x - 26, y + d - 6); c.lineTo(x + 26, y + d - 6); c.lineTo(x + 19, y + d + 26); c.lineTo(x - 19, y + d + 26); c.closePath(); c.fillStyle = col; c.fill(); box(c, x - 28, y + d - 10, 56, 8, 4, CREAM); });
      b.t = t0 + T * 0.72; b.cur = next;
      b.roll([[gx - R - 6, Y + 136], [280, Y + 150], [348, Y + 166]], { pre: [[160, Y + 128]], v: 60 });
      return 190;
    },
    // カチカチ玉
    cradle(b) {
      const Y = b.y, F = Y + 150, y = F - R, bar = Y + 34, L = y - bar, n = 4, x0 = 152, d = 27, col = b.color();
      const A = 0.86, ex = x0 + d * (n - 1) + L * Math.sin(A), ey = bar + L * Math.cos(A), next = b.ball(ex + 27, ey);
      b.rail(K.smooth([[ex + 20, ey], [352, ey + 4]]));
      b.shelf(100, 138, F); land(b, x0 - d, F); b.cue('clack');
      const t0 = b.t, w = 4.6, th = PI / 2 / w;
      b.aim(y - 40);
      b.still((c) => { box(c, x0 - 34, bar - 12, d * 3 + 68, 12, 6, WOOD_D); });
      b.anim((c, t) => {
        const s = t - t0;
        for (let i = 0; i < n; i++) {
          let a = 0;
          if (i === n - 1 && s > 0) a = s < 2 * th ? A * Math.sin(s * w) : 0;
          // もどってきたあとは、小さく かわるがわる
          if (s > 2 * th) { const q = (s - 2 * th) * w, m = 0.3 * Math.exp(-(s - 2 * th) * 0.7) * Math.sin(q); if (i === n - 1 && m < 0) a = -m; }
          const x = x0 + d * i + L * Math.sin(a), yy = bar + L * Math.cos(a);
          c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + d * i, bar); c.lineTo(x, yy); c.stroke();
          disc(c, x + 1, yy + 5, 13, 'rgba(74,58,44,.15)'); disc(c, x, yy, 13.5, col); disc(c, x - 4, yy - 5, 3.5, 'rgba(255,255,255,.5)');
        }
      });
      b.cue('clack', 0, t0 + 2 * th);
      b.t = t0 + th * 0.92; b.cue('clack'); b.cur = next;
      push(b, ex + 27, ey, 352, ey + 4, 170);
      return 172;
    },
    // くるくる水車
    wheel(b) {
      const Y = b.y, cx = 190, cy = Y + 142, r = 80, q = 57, a0 = -2.09, a1 = 0.62, col = b.color();
      b.fly(34, Y + 34);
      b.roll([[34, Y + 34], [80, Y + 46], [122, Y + 52]], { pre: [[20, Y + 6]] });
      b.fly(cx + q * Math.cos(a0), cy + q * Math.sin(a0));
      const t0 = b.t, T = 1.25, p = (s) => a0 + (a1 - a0) * Math.pow(s / T, 1.6), w1 = 1.6 * (a1 - a0) / T;
      const turn = (t) => { const s = t - t0; return s <= 0 ? 0 : s < T ? p(s) - a0 : a1 - a0 + w1 / 0.7 * (1 - Math.exp(-(s - T) * 0.7)); };
      b.path(T, (s) => [cx + q * Math.cos(p(s)), cy + q * Math.sin(p(s)), s], 120, 160); b.cue('up', 0, t0);
      b.anim((c, t) => {
        c.save(); c.translate(cx, cy); c.rotate(a0 + PI / 6 + turn(t));
        for (let i = 0; i < 6; i++) { c.rotate(PI / 3); box(c, 0, -5, r, 10, 5, i % 2 ? col : WOOD_L); box(c, r - 9, -15, 9, 30, 4, i % 2 ? col : WOOD_L); }
        c.restore(); disc(c, cx, cy, 20, WOOD_D); star(c, cx, cy, 13, CREAM);
      });
      b.fly(284, Y + 204); b.roll([[284, Y + 204], [350, Y + 216]]);
      return 236;
    },
    // ぐるっと1回転
    loop(b) {
      const Y = b.y, r = 48, cx = 206, by = Y + 172, pts = K.smooth([[20, Y + 4], [34, Y + 40], [66, Y + 118], [124, by - 8], [cx, by]]);
      let k = 0; pts.forEach((p, i) => { if (Math.abs(p[1] - (Y + 40)) < Math.abs(pts[k][1] - (Y + 40))) k = i; });
      for (let i = 1; i < 60; i++) { const a = PI / 2 - i / 60 * 2 * PI; pts.push([cx + r * Math.cos(a), by - r + r * Math.sin(a)]); }
      pts.push(...K.smooth([[cx, by], [280, by + 1], [350, by + 6]]));
      b.fly(pts[k][0], pts[k][1]); b.cue('zoom');
      b.roll(pts.slice(k), { pre: pts.slice(0, k), raw: true, g: 1500, drag: 0.35, vmin: 190, color: PAINT.teal });
      return 196;
    },
    // じょうご
    funnel(b) {
      const Y = b.y, cx = 200, ry = 24, rx = 112, col = b.color();
      b.fly(34, Y + 30);
      b.roll([[34, Y + 30], [60, Y + 44], [84, Y + 50]], { pre: [[20, Y + 6]] });
      const at = (rho, f) => [cx + (rx - R) * rho * Math.cos(f), Y + 78 + (1 - rho) * 74 + ry * rho * Math.sin(f) - R];
      const p0 = at(0.95, PI); b.fly(p0[0], p0[1]);
      const T = 2.5; b.cue('swirl');
      b.path(T, (s) => { const u = s / T; return at(0.95 * (1 - Math.pow(u, 1.25)) , PI - 2 * PI * 3.25 * Math.pow(u, 1.5)).concat(s * 6); }, 0, 120);
      b.still((c) => { c.beginPath(); c.ellipse(cx, Y + 78, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); noShadow(c); c.beginPath(); c.ellipse(cx, Y + 82, rx - 10, ry - 5, 0, 0, 7); c.fillStyle = 'rgba(74,58,44,.35)'; c.fill(); });
      b.front((c) => { c.beginPath(); c.moveTo(cx - rx, Y + 78); c.ellipse(cx, Y + 78, rx, ry, 0, PI, 0, true); c.quadraticCurveTo(cx + 40, Y + 140, cx + 19, Y + 172); c.lineTo(cx - 19, Y + 172); c.quadraticCurveTo(cx - 40, Y + 140, cx - rx, Y + 78); c.globalAlpha = 0.62; c.fillStyle = col; c.fill(); c.globalAlpha = 1; c.beginPath(); c.ellipse(cx, Y + 78, rx, ry, 0, 0, 7); c.lineWidth = 6; c.strokeStyle = col; c.stroke(); });
      b.fly(cx, Y + 206); b.roll([[cx, Y + 206], [260, Y + 220], [348, Y + 236]], { pre: [[168, Y + 194]] });
      return 256;
    },
    // どかん
    pipe(b) {
      const Y = b.y, col = b.color(), pts = [[38, Y + 40], [42, Y + 96], [104, Y + 128], [168, Y + 84], [232, Y + 78], [252, Y + 146], [298, Y + 188], [340, Y + 194]], line = K.smooth(pts);
      b.fly(38, Y + 40);
      const t0 = b.t, me = b.cur; b.cue('zoom');
      b.roll(pts, { rail: false, vmin: 170 });
      const t1 = b.t, sgn = b.flip;
      b.front((c, t) => {
        c.lineCap = 'butt'; c.lineJoin = 'round';
        trace(c, line); c.lineWidth = 42; c.strokeStyle = col; c.stroke();
        if (t > t0 && t < t1) { const p = window.KORO.where(me, t); disc(c, sgn ? W - p.x : p.x, p.y, 29, col); }
        c.save(); c.translate(-6, -7); trace(c, line); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke(); c.restore();
        box(c, 12, Y + 32, 52, 14, 6, CREAM); box(c, 332, Y + 168, 13, 52, 6, CREAM);
      });
      b.cue('pop'); b.burst(350, Y + 194, 6, { v: 90, r: 4, life: 0.5 });
      return 222;
    },
    ride(b, kind) {
      const F = b.y + 150, next = b.ball(312, F - R); b.shelf(94, 350, F); land(b, 96, F);
      drive(b, kind || 'car', 112, 232, F); b.cue('bonk'); b.cur = next;
      push(b, 312, F - R, 350, F - R);
      return 170;
    },
    // くぎに 当たりながら 落ちる
    pegs(b) {
      const Y = b.y, hits = [], way = [[118, Y + 84], [176, Y + 112], [128, Y + 146], [196, Y + 172], [252, Y + 204]];
      b.fly(34, Y + 32);
      b.roll([[34, Y + 32], [58, Y + 46], [80, Y + 52]], { pre: [[20, Y + 6]] });
      const from = b.cur.segs.length;
      way.forEach((p, i) => { b.fly(p[0], p[1], i ? 16 : 0, true); hits.push(b.t); b.cue('note', [659, 784, 880, 784, 1047][i]); });
      b.fly(302, Y + 236, 16);
      const trail = []; for (const s of b.cur.segs.slice(from)) for (let q = 0; q <= 1; q += 0.05) { const p = s.f((s.t1 - s.t0) * q); trail.push([b.flip ? W - p.x : p.x, p.y]); }
      const more = [];
      for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const x = 56 + i * 36 + (j % 2) * 18, y = Y + 70 + j * 34; if (x < 350 && !trail.concat([[302, Y + 240], [340, Y + 245]]).some((p) => Math.hypot(p[0] - x, p[1] - y) < R + 11) && !way.some((p) => Math.hypot(p[0] - x, p[1] + R + 7 - y) < 22)) more.push([x, y]); }
      b.still((c) => more.forEach((p) => disc(c, p[0], p[1], 6, WOOD)));
      b.anim((c, t) => way.forEach((p, i) => { const s = t - hits[i], k = s > 0 ? Math.exp(-s * 4) : 0; disc(c, p[0], p[1] + R + 7, 7 + k * 5, COLORS[i]); if (k > 0.03) { c.globalAlpha = k; c.beginPath(); c.arc(p[0], p[1] + R + 7, 12 + (1 - k) * 22, 0, 7); c.lineWidth = 3; c.strokeStyle = COLORS[i]; c.stroke(); c.globalAlpha = 1; } }));
      b.roll([[302, Y + 236], [350, Y + 246]]);
      return 266;
    },
    // ふうせんで 上がる
    balloon(b) {
      const Y = b.y, x = 158, y0 = Y + 262, y1 = Y + 138, col = b.color();
      b.fly(34, Y + 40);
      b.roll([[34, Y + 40], [40, Y + 130], [66, Y + 206], [112, Y + 228]], { pre: [[20, Y + 6]] });
      b.fly(x, y0);
      const t0 = b.t + 0.25, T = 1.9, up = (t) => { const u = clamp((t - t0) / T, 0, 1); return y0 + (y1 - y0) * ease(u); }, sway = (t) => t > t0 && t < t0 + T ? Math.sin((t - t0) / T * 2 * PI) * 7 : 0;
      b.path(T + 0.3, (s) => [x + sway(t0 - 0.25 + s), up(t0 - 0.25 + s)]); b.cue('up', 1, t0);
      const te = b.t, tip = (t) => ease((t - te + 0.05) / 0.2) * 0.5, gone = (t) => { const s = t - te - 0.35; return s > 0 ? s * s * 130 : 0; };
      b.anim((c, t) => {
        const g = gone(t); if (g > 420) return;
        const px = x + sway(t), py = up(t) - g;
        c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(px - 24, py - 4); c.lineTo(px, py - 52); c.lineTo(px + 24, py - 4); c.stroke();
        c.beginPath(); c.ellipse(px, py - 86, 31, 37, 0, 0, 7); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(px - 11, py - 98, 6, 10, 0.4, 0, 7); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
      }, b.y - 420);
      b.front((c, t) => { const g = gone(t); if (g > 420) return; c.save(); c.translate(x + sway(t), up(t) + 4 - g); c.rotate(tip(t) * Math.exp(-g / 60)); c.beginPath(); c.moveTo(-26, -8); c.lineTo(26, -8); c.lineTo(20, 20); c.lineTo(-20, 20); c.closePath(); c.fillStyle = WOOD_D; c.fill(); box(c, -29, -13, 58, 8, 4, WOOD_L); c.restore(); });
      b.fly(222, Y + 146, 26);
      b.roll([[222, Y + 146], [280, Y + 158], [348, Y + 176]], { pre: [[206, Y + 142]] });
      return 290;
    },
    hammer(b) {
      const Y = b.y, F = Y + 186, next = b.ball(236, F - R);
      b.shelf(100, 350, F); land(b, 126, F); button(b, 126, F, b.t); b.cue('click'); b.aim(F - 70);
      hammer(b, 204, Y + 48, 112, 1.38, true); b.cur = next;
      push(b, 236, F - R, 350, F - R, 300);
      return 206;
    },
    // たいほう
    cannon(b) {
      const Y = b.y, a = -0.96, bx = 84, by = Y + 168, m = [bx + 62 * Math.cos(a), by + 62 * Math.sin(a)], col = b.color();
      b.fly(m[0], m[1], 0, true); b.cue('pop');
      b.path(0.16, (s) => [m[0] + (bx - m[0]) * s / 0.16, m[1] + (by - m[1]) * s / 0.16]);
      const t0 = b.t, T = 0.95; b.cue('fuse');
      b.path(T, () => [bx, by]); b.path(0.08, (s) => [bx + (m[0] - bx) * s / 0.08, by + (m[1] - by) * s / 0.08]);
      b.cue('boom'); b.burst(m[0], m[1], 9, { puff: true, color: '#fff', v: 110, r: 9, g: -20, life: 0.8 }); b.burst(m[0], m[1], 10, { v: 220 });
      b.front((c, t) => {
        const s = t - t0, q = s > 0 && s < T ? s / T : 0, kick = s > T ? 14 * Math.exp(-(s - T) * 6) : 0;
        c.save(); c.translate(bx, by); c.rotate(a); c.translate(-kick, 0); c.scale(1 - 0.16 * q, 1 + 0.12 * q + Math.sin(s * 50) * 0.03 * q);
        disc(c, 0, 0, 27, col); box(c, -4, -23, 62, 46, 6, col); box(c, 50, -27, 14, 54, 6, CREAM); c.restore();
        wheelDraw(c, bx, by + 16, 22, 0, WOOD_L);
      });
      b.still((c) => box(c, 40, by + 38, 94, 11, 5, WOOD));
      b.fly(292, Y + 128, 84); b.roll([[292, Y + 128], [350, Y + 144]]);
      return 216;
    }
  };

  // ---------- ゴール ----------
  const cheer = (b, x, y) => {
    b.cue('goal'); b.burst(x, y, 26, { v: 330, up: true, life: 2.4, r: 6, g: 170 });
    b.burst(x - 90, y - 40, 12, { v: 230, life: 2, t: b.t + 0.5 }); b.burst(x + 90, y - 50, 12, { v: 230, life: 2, t: b.t + 0.9 });
  };
  function press(b, F, x) { land(b, x, F); button(b, x, F, b.t); b.cue('click'); }
  const GOAL = {
    // びっくりばこ
    box(b) {
      const Y = b.y, F = Y + 250, x = 250, k = ANIMALS[Math.floor(b.rnd() * 6)], col = b.color(); b.shelf(100, 352, F);
      press(b, F, 130); b.wait(0.25); const t0 = b.t; b.aim(F - 120); b.cue('boing');
      b.anim((c, t) => {
        const u = spring((t - t0) * 1.1, 3.2), h = 128 * u, sx = t > t0 ? Math.sin((t - t0) * 5) * 9 : 0;
        if (u > 0) { c.beginPath(); for (let i = 0; i <= 24; i++) { const q = i / 24; c.lineTo(x + sx * q + Math.sin(q * 25) * 15, F - 70 - h * q * 0.72); } c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = PAINT.yellow; c.stroke(); face(c, k, x + sx, F - 74 - h, 40 * Math.min(1, 0.3 + u)); }
        c.save(); c.translate(x - 45, F - 80); c.rotate(-2.1 * Math.min(1.1, u)); box(c, -2, -10, 94, 12, 5, WOOD_D); c.restore();
        box(c, x - 45, F - 80, 90, 80, 8, col); star(c, x, F - 40, 24, CREAM);
      });
      b.wait(0.2); cheer(b, x, F - 150); return 270;
    },
    // くすだま
    kusudama(b) {
      const Y = b.y, F = Y + 280, x = 226, y = Y + 92; b.shelf(100, 352, F);
      press(b, F, 130); b.wait(0.3); const t0 = b.t; b.aim(y + 60); b.cue('pop');
      const rib = [0, 1, 2, 3, 4, 5, 6];
      b.still((c) => box(c, x - 60, Y + 14, 120, 12, 6, WOOD_D));
      b.anim((c, t) => {
        const u = spring((t - t0) * 0.9, 3.5), o = 0.95 * u, dn = ease((t - t0) / 0.7);
        c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, Y + 26); c.lineTo(x, y - 46); c.stroke();
        if (dn > 0) {
          rib.forEach((i) => { c.beginPath(); for (let q = 0; q <= 1.001; q += 0.1) c.lineTo(x + (i - 3) * 13 * (0.4 + 0.6 * q) + Math.sin(q * 7 + t * 3 + i) * 5 * q, y - 30 + q * 165 * dn); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = COLORS[i]; c.stroke(); });
          face(c, 'cat', x, y - 30 + 78 * dn, 34 * dn);
        }
        for (const s of [-1, 1]) { c.save(); c.translate(x, y - 46); c.rotate(-s * o); c.beginPath(); c.arc(0, 46, 46, -PI / 2, PI / 2, s < 0); c.closePath(); c.fillStyle = s < 0 ? PAINT.yellow : '#eec56b'; c.fill(); disc(c, s * 20, 40, 7, PAINT.red); c.restore(); }
      });
      cheer(b, x, y); return 300;
    },
    // 玉が どっさり
    shower(b) {
      const Y = b.y, F = Y + 330; b.shelf(100, 174, Y + 170); press(b, Y + 170, 130); b.wait(0.2); const t0 = b.t;
      const x = 258, top = Y + 40, n = 22, ps = []; b.aim(F - 100);
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 5), odd = row % 2, xx = 206 + (i % 5) * 26 + (odd ? 5 : -5) + (b.rnd() - 0.5) * 3, yy = F - 14 - row * 22;
        ps.push({ x0: 222 + (i % 4) * 24, y0: top + 78 - Math.floor(i / 4) * 21, x1: xx, y1: yy, d: i * 0.07, c: COLORS[i % 8] });
        if (i % 2 === 0) b.cue('tick', i % 9, t0 + i * 0.07 + 0.6);
      }
      b.anim((c, t) => {
        ps.forEach((p) => { const s = t - t0 - p.d, T = Math.sqrt(2 * (p.y1 - p.y0) / 900); let px = p.x0, py = p.y0;
          if (s > 0) { const u = Math.min(1, s / T); px += (p.x1 - p.x0) * u; py = s < T ? p.y0 + 450 * s * s : p.y1 - 26 * Math.abs(Math.sin((s - T) * 11)) * Math.exp(-(s - T) * 5); }
          disc(c, px, py, 13, p.c); disc(c, px - 4, py - 4, 3.4, 'rgba(255,255,255,.5)'); });
        const o = ease((t - t0) / 0.15); // 底の とびら
        for (const s of [-1, 1]) { c.save(); c.translate(x + s * 52, top + 95); c.rotate(-s * o * 1.5); box(c, s < 0 ? 0 : -52, -4, 52, 8, 4, WOOD_D); c.restore(); }
      });
      b.front((c) => { c.lineWidth = 9; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = WOOD; c.beginPath(); c.moveTo(x - 56, top - 40); c.lineTo(x - 56, top + 94); c.moveTo(x + 56, top - 40); c.lineTo(x + 56, top + 94); c.stroke();
        box(c, 178, F - 46, 160, 52, 10, PAINT.blue); face(c, 'bear', x, F - 20, 17); });
      b.wait(1.3); cheer(b, x, F - 110); return 350;
    },
    // ロケット
    rocket(b) {
      const Y = b.y, F = Y + 290, x = 252; b.shelf(100, 352, F); press(b, F, 130); b.cue('fuse'); b.aim(F - 130);
      const t0 = b.t + 0.9, col = b.color(), z = (t) => { const s = t - t0; return s < 0 ? 0 : 70 * s + 210 * s * s; };
      b.anim((c, t) => {
        const s = t - t0, sh = s > -0.9 && s < 0.3 ? Math.sin(t * 70) * 1.6 : 0, y = F - 26 - z(t); if (y < F - 1500) return;
        if (s > -0.5) { const f = 26 + Math.sin(t * 60) * 7; for (const [k, cc] of [[1, PAINT.orange], [0.55, '#f6dc8a']]) { c.beginPath(); c.moveTo(x - 17 * k, y); c.quadraticCurveTo(x, y + f * 2.4 * k, x + 17 * k, y); c.closePath(); c.fillStyle = cc; c.fill(); } }
        c.save(); c.translate(x + sh, y);
        for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 24, -52); c.lineTo(q * 48, 6); c.lineTo(q * 20, -6); c.closePath(); c.fillStyle = PAINT.red; c.fill(); }
        c.beginPath(); c.moveTo(0, -156); c.quadraticCurveTo(34, -110, 28, 0); c.lineTo(-28, 0); c.quadraticCurveTo(-34, -110, 0, -156); c.fillStyle = CREAM; c.fill();
        c.beginPath(); c.moveTo(0, -156); c.quadraticCurveTo(21, -128, 26, -102); c.lineTo(-26, -102); c.quadraticCurveTo(-21, -128, 0, -156); c.fillStyle = col; c.fill();
        disc(c, 0, -66, 23, col); face(c, 'rabbit', 0, -62, 14); c.restore();
      }, Y - 1400);
      b.t = t0; b.cue('zoom'); b.burst(x, F - 10, 16, { puff: true, color: '#fff', v: 190, r: 11, g: -30, life: 1.5 }); b.wait(0.55); cheer(b, x, F - 150); return 310;
    },
    // 玉が通ると 花がさく
    flowers(b) {
      const Y = b.y, F = Y + 270, cols = [PAINT.red, PAINT.yellow, PAINT.pink, PAINT.purple, PAINT.orange];
      b.fly(34, Y + 34); const s0 = b.t, seg = b.cur.segs.length;
      b.roll([[34, Y + 34], [60, Y + 170], [110, F - R], [300, F - R], [342, F - R]], { pre: [[20, Y + 6]] }); b.stop();
      const g = b.cur.segs[seg], when = (x) => { for (let t = s0; t < g.t1; t += 0.02) { const p = g.f(t - s0); if ((b.flip ? W - p.x : p.x) >= x) return t; } return g.t1; };
      const fl = cols.map((col, i) => ({ x: 112 + i * 52, h: 96 + (i * 37 % 60), col, t: when(112 + i * 52) }));
      fl.forEach((f, i) => b.cue('note', [523, 659, 784, 880, 1047][i], f.t));
      b.anim((c, t) => fl.forEach((f) => {
        const u = Math.max(0, spring((t - f.t) * 1.3, 4)), y = F + 2 - f.h * u, sw = Math.sin(t * 2 + f.x) * 4 * u; if (!u) { disc(c, f.x, F - 1, 6, PAINT.green); return; }
        c.beginPath(); c.moveTo(f.x, F); c.quadraticCurveTo(f.x, y + 40, f.x + sw, y); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = PAINT.green; c.stroke();
        for (let i = 0; i < 6; i++) { const a = i * PI / 3 + t * 0.5; disc(c, f.x + sw + Math.cos(a) * 17 * u, y + Math.sin(a) * 17 * u, 11 * u, f.col); }
        disc(c, f.x + sw, y, 12 * u, CREAM); disc(c, f.x + sw - 4, y - 1, 1.8, INK); disc(c, f.x + sw + 4, y - 1, 1.8, INK); c.beginPath(); c.arc(f.x + sw, y + 2, 4, 0.3, 2.8); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
      }));
      b.aim(F - 110); cheer(b, 216, F - 130); return 290;
    },
    // まくが あいて どうぶつが でてくる
    stage(b) {
      const Y = b.y, F = Y + 290, x0 = 166, x1 = 356; b.shelf(100, 360, F); press(b, F, 118); b.wait(0.2); const t0 = b.t; b.aim(F - 110); b.cue('swish');
      const k = Math.floor(b.rnd() * 6), who = [0, 1, 2].map((i) => ANIMALS[(k + i) % 6]);
      b.still((c) => { box(c, x0 - 6, F - 176, x1 - x0 + 12, 176, 10, '#f3dfae'); });
      b.anim((c, t) => {
        c.save(); c.beginPath(); c.rect(x0, F - 172, x1 - x0, 172); c.clip();
        who.forEach((w, i) => { const s = t - t0 - 0.25 - i * 0.18, up = clamp(s * 3, 0, 1), y = F - 34 + 90 * (1 - ease(up)) - (s > 0.33 ? Math.abs(Math.sin((s - 0.33) * 5)) * 48 : 0); face(c, w, x0 + 37 + i * 58, y, 26); });
        const o = 1 - ease((t - t0) / 0.6) * 0.86, w = (x1 - x0) / 2 * o;
        for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const q = w / 5, xx = s < 0 ? x0 + i * q : x1 - (i + 1) * q; c.fillStyle = i % 2 ? '#b94f3d' : PAINT.red; c.fillRect(xx, F - 172, q + 0.6, 172); }
        c.restore(); box(c, x0 - 10, F - 190, x1 - x0 + 20, 22, 8, PAINT.yellow);
      });
      b.wait(0.7); cheer(b, 261, F - 130); return 310;
    },
    // はたが あがる
    flag(b) {
      const Y = b.y, F = Y + 290, x = 210, k = ANIMALS[Math.floor(b.rnd() * 6)], col = b.color(); b.shelf(100, 352, F); press(b, F, 130); b.wait(0.15); const t0 = b.t; b.aim(F - 130); b.cue('up', 1);
      b.still((c) => { box(c, x - 5, F - 236, 10, 236, 5, WOOD_L); disc(c, x, F - 238, 10, PAINT.yellow); box(c, x - 24, F - 12, 48, 12, 5, WOOD_D); });
      b.anim((c, t) => { const u = ease((t - t0) / 1.1), y = F - 100 - 124 * u, n = 16; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x + 6 + i * 7.6, y + Math.sin(t * 6 - i * 0.45) * i * 0.35); for (let i = n; i >= 0; i--) c.lineTo(x + 6 + i * 7.6, y + 82 + Math.sin(t * 6 - i * 0.45) * i * 0.35); c.closePath(); c.fillStyle = col; c.fill(); face(c, k, x + 66, y + 45 + Math.sin(t * 6 - 3.6) * 2.8, 26); });
      b.wait(1.1); cheer(b, x + 60, F - 190); return 310;
    }
  };
  Object.assign(K, { START, ROW, GOAL });
})();
