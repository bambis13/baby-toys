// ころころ：連鎖の土台。
// コースは「はじまってから t 秒のときの絵」を全部さきに計算しておく（とちゅうの入力は見ない）ので、
// 何をさわっても止まらず、毎回かならず さいごまで行く。
// 座標は 横 400 の板。しかけは いつも「左から来て右へ出る」向きで書き、1段ごとに flip で左右を入れかえる。
(function () {
  const W = 400, R = 14, G = 1000;
  const PAINT = { red: '#cf5f4a', yellow: '#e4b14a', blue: '#4f80ab', green: '#6e9c68', orange: '#dc8a4f', pink: '#d98c86', teal: '#5a9a96', purple: '#8d7bab' };
  const COLORS = Object.values(PAINT);
  const INK = '#4a3a2c', CREAM = '#fbf4e6', WOOD = '#c99f6b', WOOD_D = '#a87f50', WOOD_L = '#dfbc8c';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  // ぽよんと行きすぎて止まる（0→1）
  const spring = (u, k) => u <= 0 ? 0 : 1 - Math.exp(-(k || 5) * u) * Math.cos(u * 12);
  function random(seed) { // いつも同じ並びになる乱数
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // 点の列を なめらかな線にする
  function smooth(p) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      const n = Math.max(4, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
      for (let k = 0; k < n; k++) {
        const u = k / n, u2 = u * u, u3 = u2 * u;
        const f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1].slice());
    return out;
  }
  function trace(c, pts) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); }
  function box(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }
  function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = fill; c.fill(); }
  const noShadow = (c) => { c.shadowColor = 'transparent'; };

  class Build {
    constructor(seed) {
      this.rnd = random(seed);
      this.t = 0; this.y = 70; this.flip = false;
      this.back = []; this.move = []; this.over = []; this.balls = []; this.cues = []; this.aims = [];
      this.hue = Math.floor(this.rnd() * COLORS.length);
      this.cur = null;
    }
    color() { this.hue = (this.hue + 3) % COLORS.length; return COLORS[this.hue]; }
    // back：動かない絵（先に1まいにまとめて描いておく） / anim：動く絵 / front：玉より手前
    add(list, fn, y0, y1) {
      const f = this.flip;
      list.push({ y0: y0 == null ? this.y - 130 : y0, y1: y1 == null ? this.y + 420 : y1,
        draw: f ? (c, t) => { c.save(); c.translate(W, 0); c.scale(-1, 1); fn(c, t); c.restore(); } : fn });
    }
    still(fn) { this.add(this.back, fn); }
    anim(fn, y0, y1) { this.add(this.move, fn, y0, y1); }
    front(fn) { this.add(this.over, fn); }
    cue(name, arg, t) { this.cues.push({ t: t == null ? this.t : t, name, arg }); }
    aim(y, t) { this.aims.push({ t: t == null ? this.t : t, y: () => y }); }
    wait(s) { this.t += s; }
    turn() { this.flip = !this.flip; }

    // ---------- 玉 ----------
    ball(x, y, color) { // その場で待っている玉を置く
      const b = { color: color || this.color(), segs: [], x: this.flip ? W - x : x, y, a: 0, vx: 0, vy: 0, hidden: null };
      b.home = { x: b.x, y: b.y, a: 0 };
      this.balls.push(b);
      return b;
    }
    at(b) { b = b || this.cur; return this.flip ? [W - b.x, b.y] : [b.x, b.y]; }
    // いまの玉を f(経過秒) → [x, y, 回転] で dur 秒うごかす
    path(dur, f, vx, vy) {
      const b = this.cur, flip = this.flip, a0 = b.a, sgn = flip ? -1 : 1;
      const g = (s) => { const p = f(s); return { x: flip ? W - p[0] : p[0], y: p[1], a: a0 + sgn * (p[2] || 0) }; };
      const seg = { t0: this.t, t1: this.t + dur, f: g };
      b.segs.push(seg);
      this.aims.push({ t: this.t, y: (t) => g(clamp(t - seg.t0, 0, dur)).y });
      const e = g(dur);
      Object.assign(b, { x: e.x, y: e.y, a: e.a, vx: sgn * (vx || 0), vy: vy || 0 });
      this.t += dur;
    }
    // 放物線でとぶ。up：はねあがる高さ（なければ、いまの いきおいのまま）
    fly(x, y, up, quiet) {
      const [x0, y0] = this.at();
      let vy = up ? -Math.sqrt(2 * G * up) : this.cur.vy;
      if (y0 - y > 0) vy = Math.min(vy, -Math.sqrt(2 * G * (y0 - y + 6)));
      const T = (-vy + Math.sqrt(vy * vy + 2 * G * (y - y0))) / G, vx = (x - x0) / T;
      this.path(T, (s) => [x0 + vx * s, y0 + vy * s + G * s * s / 2, s * 5], vx, vy + G * T);
      if (!quiet) this.cue('knock', this.cur.vy);
    }
    // レールの上をころがる。pts は玉の中心が通る点
    // o.pre：玉より手前にのばすレールの点 / v：はじめの速さ / raw：点をなめらかにしない / rail：false なら絵を出さない
    roll(pts, o) {
      o = o || {};
      const pre = o.pre || [], all = o.raw ? pre.concat(pts) : smooth(pre.concat(pts));
      let from = 0;
      if (pre.length) { let best = 1e9; all.forEach((p, i) => { const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]); if (d < best) { best = d; from = i; } }); }
      const line = all.slice(from), len = [0];
      for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
      const total = len[len.length - 1], dt = 1 / 120, tab = [0];
      const g = o.g || 760, drag = o.drag == null ? 1 : o.drag, vmin = o.vmin || 100;
      const hit = this.cur.vy;
      let v = o.v || clamp(Math.abs(this.cur.vx) * 0.5 + Math.abs(hit) * 0.2, vmin, 240), s = 0, i = 0;
      while (s < total) {
        while (i < len.length - 2 && len[i + 1] <= s) i++;
        const slope = (line[i + 1][1] - line[i][1]) / (len[i + 1] - len[i]);
        v = Math.max(vmin, v + (g * slope - drag * v) * dt);
        s += v * dt; tab.push(Math.min(s, total));
      }
      const T = (tab.length - 1) * dt;
      const at = (d) => { // 道のり d のところの点と、レールの上向き
        let lo = 0, hi = len.length - 2;
        while (lo < hi) { const m = (lo + hi + 1) >> 1; if (len[m] <= d) lo = m; else hi = m - 1; }
        const a = line[lo], b = line[lo + 1], L = len[lo + 1] - len[lo], u = clamp((d - len[lo]) / L, 0, 1);
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (b[1] - a[1]) / L, -(b[0] - a[0]) / L];
      };
      const hop = hit > 200 && !o.v ? Math.min(9, hit * 0.016) : 0;
      const e = at(total);
      this.path(T, (q) => {
        const k = clamp(q / dt, 0, tab.length - 1), n = Math.floor(k), d = tab[n] + ((tab[n + 1] || tab[n]) - tab[n]) * (k - n);
        const p = at(d), h = hop * Math.abs(Math.sin(q * 17)) * Math.exp(-q * 6);
        return [p[0] + p[2] * h, p[1] + p[3] * h, d / R];
      }, -e[3] * v, e[2] * v);
      if (o.rail !== false) this.rail(all, o.color);
    }
    // 玉の中心の線から R だけ下に、木のレールを描く
    rail(line, color) {
      const off = (k) => line.map((p, i) => {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [p[0] - (b[1] - a[1]) / L * k, p[1] + (b[0] - a[0]) / L * k];
      });
      const mid = off(R + 5), top = off(R + 2.4);
      this.still((c) => {
        c.lineCap = c.lineJoin = 'round';
        trace(c, mid); c.lineWidth = 11; c.strokeStyle = color || WOOD; c.stroke();
        noShadow(c);
        trace(c, top); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke();
        for (const p of [mid[Math.min(mid.length - 1, 3)], mid[mid.length - 3]]) disc(c, p[0], p[1], 2.4, 'rgba(74,58,44,.45)');
      });
    }
    shelf(x0, x1, y) { this.still((c) => { box(c, x0, y, x1 - x0, 11, 5, WOOD); noShadow(c); box(c, x0 + 3, y + 1, x1 - x0 - 6, 2.4, 1, 'rgba(255,255,255,.4)'); }); }
    // とん、と当たって止まる
    stop() { const [x, y] = this.at(); this.path(0.25, (s) => { const u = ease(s / 0.25); return [x + 3 * u, y, u * 0.2]; }); this.t -= 0.25; this.cur.vx = 0; this.cur.vy = 0; }
    hide() { this.cur.hidden = this.t; }

    // ---------- 紙ふぶき・ほし ----------
    burst(x, y, n, o) {
      o = o || {};
      const t0 = o.t == null ? this.t : o.t, life = o.life || 1.1, rnd = this.rnd, ps = [];
      for (let i = 0; i < n; i++) {
        const a = o.up ? -Math.PI / 2 + (rnd() - 0.5) * 1.9 : rnd() * 6.3, v = (o.v || 170) * (0.4 + rnd() * 0.8);
        ps.push({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: o.color || COLORS[i % 8], r: (o.r || 5) * (0.6 + rnd() * 0.8), s: rnd() * 6, k: i % 3 });
      }
      const g = o.g == null ? 260 : o.g, puff = o.puff;
      this.add(this.over, (c, t) => {
        const s = t - t0; if (s < 0 || s > life) return;
        c.globalAlpha = Math.min(1, (life - s) / life * 2);
        const d = (1 - Math.exp(-2.2 * s)) / 2.2;
        for (const p of ps) {
          const px = x + p.vx * d, py = y + p.vy * d + g * s * s / 2;
          if (puff) { disc(c, px, py, p.r * (1 + s * 2), p.c); continue; }
          c.save(); c.translate(px, py); c.rotate(p.s + s * 5);
          if (p.k) { c.scale(1, Math.cos(s * 9 + p.s)); box(c, -p.r, -p.r * 0.6, p.r * 2, p.r * 1.2, 1.5, p.c); } else star(c, 0, 0, p.r * 1.5, p.c);
          c.restore();
        }
        c.globalAlpha = 1;
      }, y - 700, y + 700);
    }

    // ---------- ドミノ ----------
    // list：[{ x（右下のかど）, y（足もと）, h, w }] を b.t から順に倒す。返り値 when(角度) は、さいごの1まいが その角度になる時刻
    dominoes(list, o) {
      o = o || {};
      const n = list.length, dt = 1 / 120, t0 = this.t, frames = [];
      const grav = o.g || 460;
      let lead = 0, phi = 0, w = 1.5, tick = [];
      const row = () => {
        const a = new Float32Array(n); a[lead] = phi;
        // 前のドミノは、次のドミノの背中に もたれたまま倒れていく
        for (let i = lead - 1; i >= 0; i--) {
          const p = list[i], q = list[i + 1], s = q.x - p.x, d = q.y - p.y, th = a[i + 1];
          a[i] = th + Math.asin(clamp((s * Math.cos(th) + d * Math.sin(th) - q.w) / p.h, -1, 1));
        }
        return a;
      };
      frames.push(row());
      const end = o.end || Math.PI / 2;
      while (frames.length < 2400) {
        const p = list[lead];
        w += 1.5 * grav / p.h * Math.sin(phi + 0.06) * dt; phi += w * dt;
        if (lead < n - 1) {
          const q = list[lead + 1], need = Math.asin(clamp((q.x - p.x - q.w) / p.h, 0, 1));
          if (phi >= need) { tick.push(frames.length * dt); lead++; phi = 0; w = clamp(w * 0.7, 1.5, 3); }
        } else if (phi >= end) { phi = end; frames.push(row()); break; }
        frames.push(row());
      }
      const T = (frames.length - 1) * dt;
      tick.forEach((s, i) => this.cue('tick', i, t0 + s));
      this.cue('knock', 300, t0 + T);
      this.domino = { list, frames, t0 };
      this.anim((c, t) => {
        const a = frames[clamp(Math.round((t - t0) / dt), 0, frames.length - 1)];
        for (let i = n - 1; i >= 0; i--) {
          const p = list[i];
          c.save(); c.translate(p.x, p.y); c.rotate(a[i]);
          box(c, -p.w + 2, -p.h + 5, p.w + 1, p.h - 5, 3, 'rgba(74,58,44,.16)');
          box(c, -p.w, -p.h, p.w, p.h, 3.5, p.color);
          box(c, -p.w + 2, -p.h + 3, 2.4, p.h - 6, 1.2, 'rgba(255,255,255,.35)');
          c.restore();
        }
      });
      return (ang) => { for (let k = 0; k < frames.length; k++) if (frames[k][n - 1] >= ang) return t0 + k * dt; return t0 + T; };
    }
  }

  function star(c, x, y, r, fill) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  // どうぶつの顔（まん中が x,y・半径 r）
  const ANIMALS = ['cat', 'bear', 'rabbit', 'chick', 'panda', 'pig'];
  function face(c, kind, x, y, r) {
    const base = { cat: '#e9b36c', bear: '#a9784f', rabbit: '#fbf4e6', chick: '#f0cd5c', panda: '#fbf4e6', pig: '#eab0a8' }[kind];
    const inner = { cat: '#f3d3a4', bear: '#d9b48c', rabbit: '#eab0a8', panda: INK, pig: '#d98c86' }[kind];
    c.save(); c.translate(x, y); c.scale(r / 30, r / 30);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      if (kind === 'cat' || kind === 'pig') { c.beginPath(); c.moveTo(6, -24); c.lineTo(25, -38); c.lineTo(28, -10); c.closePath(); c.fillStyle = base; c.fill(); c.beginPath(); c.moveTo(14, -24); c.lineTo(23, -31); c.lineTo(25, -16); c.closePath(); c.fillStyle = inner; c.fill(); }
      if (kind === 'bear' || kind === 'panda') { disc(c, 21, -23, 10, kind === 'panda' ? INK : base); if (kind === 'bear') disc(c, 21, -23, 5, inner); }
      if (kind === 'rabbit') { c.beginPath(); c.ellipse(12, -42, 8, 21, 0.15, 0, 7); c.fillStyle = base; c.fill(); c.beginPath(); c.ellipse(12, -41, 4, 14, 0.15, 0, 7); c.fillStyle = inner; c.fill(); }
      c.restore();
    }
    if (kind === 'chick') { c.beginPath(); c.ellipse(0, -31, 4, 8, 0, 0, 7); c.fillStyle = PAINT.orange; c.fill(); }
    disc(c, 0, 0, 30, base);
    for (const s of [-1, 1]) {
      if (kind === 'panda') { c.beginPath(); c.ellipse(s * 12, -3, 7, 9, s * 0.5, 0, 7); c.fillStyle = INK; c.fill(); disc(c, s * 11, -4, 3, '#fff'); } else disc(c, s * 11, -4, 3.6, INK);
      disc(c, s * 19, 7, 5, 'rgba(217,110,100,.35)');
    }
    if (kind === 'chick') { c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(0, 12); c.closePath(); c.fillStyle = PAINT.orange; c.fill(); } else {
      c.beginPath(); c.ellipse(0, 6, kind === 'pig' ? 9 : 4.5, kind === 'pig' ? 6 : 3.2, 0, 0, 7); c.fillStyle = kind === 'pig' ? inner : INK; c.fill();
      c.beginPath(); c.arc(0, 9, 8, 0.4, Math.PI - 0.4); c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke();
    }
    c.restore();
  }

  window.KORO = { W, R, G, PAINT, COLORS, INK, CREAM, WOOD, WOOD_D, WOOD_L, ANIMALS, clamp, ease, spring, random, smooth, trace, box, disc, noShadow, star, face, Build };
})();
