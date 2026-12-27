// おもしろかがみ：内カメラに映った顔に、タップでメガネ・リボン・メイクがつき、スワイプで ぜんぶ かわる。
// 子どもは ずっとさわっている・つかんでいる・連打している前提：
// ・ついたものは しばらく（SHOW_MS）かわらない。その間のタップは ゆれて 星が出るだけ
// ・大へんしんは THEME_MS の間は 次に進まない
// ・指を置いたままでも HOLD_MS ごとに 自動で かわる（手でつかんでいても 止まって見えない）
// ・顔が映っていなくても、さわったところに アイテムが とび出す
(function () {
  'use strict';
  const BT = window.BabyToys, M = window.MIRROR;
  const SHOW_MS = 900, THEME_MS = 3200, HOLD_MS = 2600, LOST_MS = 450;
  const U = 1.2;                       // 絵の 1 目もりを何 px で用意しておくか
  const SLOTS = ['paint', 'eyes', 'head'];
  const BOX = { bear: [-205, -190, 410, 530], paint: [-150, -112, 300, 280], nose: [-40, -40, 80, 80], eyes: [-140, -80, 280, 160], head: [-190, -420, 380, 370] };
  const MIDDLE = { paint: [0, 60], eyes: [0, 0], head: [0, -180] };

  const $ = (id) => document.getElementById(id);
  const mirror = $('mirror'), cam = $('cam'), facesEl = $('faces'), wipe = $('wipe');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  BT.babyProof(); BT.registerSW('../../sw.js'); window.__wantAwake = true;
  mirror.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><defs>${M.defs}</defs></svg>`);

  let W = 1, H = 1, left = 0, top = 0;
  const fx = $('fx'), g = fx.getContext('2d');
  function resize() {
    const r = mirror.getBoundingClientRect();
    W = r.width; H = r.height; left = r.left; top = r.top;
    fx.width = Math.round(W); fx.height = Math.round(H);
  }
  resize();
  window.addEventListener('resize', resize);

  // 同じものが続かないよう、ぜんぶ1回ずつ出してから まぜなおす
  function bag(list) {
    let rest = [], last = null;
    return () => {
      if (!rest.length) {
        rest = list.slice().sort(() => Math.random() - 0.5);
        if (rest[rest.length - 1] === last) rest.unshift(rest.pop());
      }
      return (last = rest.pop());
    };
  }

  const svg = (kind, body) => {
    const [x, y, w, h] = BOX[kind];
    return `<svg style="left:${x * U}px;top:${y * U}px" width="${w * U}" height="${h * U}" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`;
  };

  // ---------- 顔ひとつぶん ----------
  function makeFace(withBear) {
    const el = document.createElement('div');
    el.className = 'face';
    facesEl.appendChild(el);
    const layer = (kind) => { const d = document.createElement('div'); d.className = 'layer'; d.innerHTML = '<div></div>'; el.appendChild(d); return d; };
    const L = {};
    if (withBear) { L.bear = layer('bear'); L.bear.firstChild.innerHTML = svg('bear', M.bear); }
    ['paint', 'nose', 'eyes', 'head'].forEach((k) => { L[k] = layer(k); });
    const next = { head: bag(Object.keys(M.head)), eyes: bag(Object.keys(M.eyes)), paint: bag(Object.keys(M.paint)), look: bag(M.looks) };
    const at = { head: -1e9, eyes: -1e9, paint: -1e9 };   // さいごに かわった時刻
    const f = { el, on: false, seen: -1e9, pose: null, wearing: {}, lockUntil: 0, greeted: false };

    function animate(node, frames, ms, easing) {
      node.getAnimations && node.getAnimations().forEach((a) => a.cancel());
      if (node.animate) node.animate(frames, { duration: ms, easing: easing || 'ease-out' });
    }
    // from（顔のものさしの位置）から とんできて くっつく
    function put(slot, id, now, from) {
      f.wearing[slot] = id;
      at[slot] = now;
      const art = id && M[slot][id];
      const node = L[slot].firstChild;
      node.innerHTML = art ? svg(slot, slot === 'paint' ? art.face : art) : '';
      const nose = slot === 'paint' ? L.nose.firstChild : null;
      if (nose) nose.innerHTML = art && art.nose ? svg('nose', art.nose) : '';
      const m = MIDDLE[slot];
      node.style.transformOrigin = `${m[0] * U}px ${m[1] * U}px`;
      if (slot === 'paint') animate(node, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'none' }], 320);
      else {
        const dx = from ? (from[0] - m[0]) * U : 0, dy = from ? (from[1] - m[1]) * U : -120 * U;
        animate(node, [{ transform: `translate(${dx}px,${dy}px) rotate(-50deg) scale(.35)` }, { transform: 'rotate(6deg) scale(1.22)', offset: 0.65 }, { transform: 'rotate(-3deg) scale(.95)', offset: 0.83 }, { transform: 'none' }], 420);
      }
      if (nose) animate(nose, [{ transform: 'scale(0)' }, { transform: 'scale(1.5)', offset: 0.7 }, { transform: 'none' }], 380);
    }
    f.change = (slot, now, from) => { put(slot, next[slot](), now, from); };
    f.ready = (slot, now) => now >= f.lockUntil && now - at[slot] >= SHOW_MS;
    f.oldest = () => SLOTS.slice().sort((a, b) => at[a] - at[b])[0];
    f.theme = (now) => {
      const look = next.look();
      SLOTS.forEach((s) => put(s, look[s], now));
      f.lockUntil = now + THEME_MS;
    };
    f.wiggle = (slot) => {
      const node = L[slot].firstChild;
      if (!node.animate || node.getAnimations().length) return;
      node.animate([{ transform: 'none' }, { transform: 'rotate(-9deg) scale(1.1)' }, { transform: 'rotate(8deg) scale(1.06)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 340 });
    };
    f.show = (on) => { if (f.on !== on) { f.on = on; el.classList.toggle('on', on); } };

    // 顔の位置に合わせる。p は { x, y（目のまんなか）, ex, ey（左の目→右の目）, mx, my（目→口）, nx, ny（目→鼻）}
    f.place = () => {
      const p = f.pose, roll = Math.atan2(p.ey, p.ex), eye = Math.hypot(p.ex, p.ey), mouth = Math.hypot(p.mx, p.my);
      const size = Math.max(eye, mouth * 0.93) / 100;            // 横を向くと目の間が、うつむくと目と口の間が ちぢむので 大きい方
      const wide = clamp(eye / 100, size * 0.6, size);
      const c = Math.cos(roll), s = Math.sin(roll);
      const side = clamp((p.nx * c + p.ny * s) / (size * 100), -0.6, 0.6);  // 鼻のずれ＝顔の向き（右向きが正）
      f.size = size; f.roll = roll; f.wide = wide;
      const set = (n, a, b, cc, d, x, y) => { n.style.transform = `matrix(${(a / U).toFixed(4)},${(b / U).toFixed(4)},${(cc / U).toFixed(4)},${(d / U).toFixed(4)},${x.toFixed(1)},${y.toFixed(1)})`; };
      set(L.paint, p.ex / 100, p.ey / 100, p.mx / 100, p.my / 100, p.x, p.y);
      set(L.nose, c * size, s * size, -s * size, c * size, p.x + p.nx, p.y + p.ny);
      set(L.eyes, c * wide, s * wide, -s * size, c * size, p.x + c * side * 10 * size, p.y + s * side * 10 * size);
      // 頭のてっぺんは 目より奥にあるので、横を向くと 逆の方へずれる
      set(L.head, c * size, s * size, -s * size, c * size, p.x - c * side * 55 * size, p.y - s * side * 55 * size);
      if (L.bear) set(L.bear, c * size, s * size, -s * size, c * size, p.x, p.y);
    };
    // 画面の位置 → 顔のものさし
    f.local = (x, y) => {
      const dx = x - f.pose.x, dy = y - f.pose.y, c = Math.cos(f.roll), s = Math.sin(f.roll);
      return [(dx * c + dy * s) / f.size, (-dx * s + dy * c) / f.size];
    };
    return f;
  }

  const people = [makeFace(), makeFace()];
  const bear = makeFace(true);
  let live = false;          // カメラが映っているか
  const shown = () => (live ? people.filter((f) => f.on) : [bear]).filter((f) => f.size);

  // 位置のふるえをとる（止まっているときは しっかり、動いているときは すぐ追いつく）
  const KEYS = ['x', 'y', 'ex', 'ey', 'mx', 'my', 'nx', 'ny'];
  function follow(f, face, now) {
    const mx = (face.el[0] + face.er[0]) / 2, my = (face.el[1] + face.er[1]) / 2;
    const to = { x: mx, y: my, ex: face.er[0] - face.el[0], ey: face.er[1] - face.el[1], mx: face.mouth[0] - mx, my: face.mouth[1] - my, nx: face.nose[0] - mx, ny: face.nose[1] - my };
    if (!f.pose || !f.on) f.pose = Object.assign({}, to);
    f.to = to;
    f.seen = now;
  }
  function smooth(f, dt) {
    if (!f.to) return;
    const size = Math.hypot(f.pose.mx, f.pose.my) + Math.hypot(f.pose.ex, f.pose.ey);
    for (const k of KEYS) {
      const d = f.to[k] - f.pose[k], quick = clamp(Math.abs(d) / (size * 0.05), 0, 1);
      f.pose[k] += d * (1 - Math.exp(-dt * (9 + 41 * quick)));
    }
  }

  // ---------- 星・ハート（1枚の canvas にかく）----------
  const COLORS = ['#ff5a6e', '#ffb02e', '#ffe04a', '#5cc96b', '#4aa3f2', '#a06be4', '#ff86bd', '#ffffff'];
  const STAR = new Path2D('M0-10 2.9-3.6 9.5-3.1 4.6 1.4 6 8 0 4.6-6 8-4.6 1.4-9.5-3.1-2.9-3.6Z');
  const HEART = new Path2D('M0 9C-13-1-11-9-5-9-2-9 0-7 0-5 0-7 2-9 5-9 11-9 13-1 0 9Z');
  let bits = [], dirty = false;
  function burst(x, y, n, speed) {
    for (let i = 0; i < n && bits.length < 90; i++) {
      const a = Math.random() * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.8);
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 9, s: 0.9 + Math.random() * 1.3, t: 0, life: 0.55 + Math.random() * 0.5, c: pick(COLORS), p: Math.random() < 0.6 ? STAR : HEART });
    }
  }
  function drawBits(dt) {
    if (!bits.length && !dirty) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, fx.width, fx.height);
    dirty = bits.length > 0;
    bits = bits.filter((b) => (b.t += dt) < b.life);
    for (const b of bits) {
      b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      const k = b.s * Math.min(1, (b.life - b.t) * 5), c = Math.cos(b.r) * k, s = Math.sin(b.r) * k;
      g.setTransform(c, s, -s, c, b.x, b.y);
      g.fillStyle = b.c; g.fill(b.p);
      g.strokeStyle = 'rgba(74,47,42,.55)'; g.lineWidth = 1; g.stroke(b.p);
    }
  }

  // ---------- 音（連打で うるさくならないように間引く）----------
  let lastTick = 0;
  const DING = { head: 'pop', eyes: 'boing', paint: 'sparkle' };
  function tick(now) { if (now - lastTick > 160) { lastTick = now; BT.sfx('tap'); } }

  // ---------- あそび ----------
  function change(f, slot, now, from) {
    f.change(slot, now, from);
    lastTick = now;
    BT.sfx(DING[slot]); BT.vibrate(25);
    const m = MIDDLE[slot], c = Math.cos(f.roll) * f.size, s = Math.sin(f.roll) * f.size;
    burst(f.pose.x + m[0] * c - m[1] * s, f.pose.y + m[0] * s + m[1] * c, 8, 190);
  }
  // 顔が映っていないとき：さわったところに アイテムが とび出して、おちていく
  let tosses = 0, tossAt = -1e9;
  function toss(x, y, now) {
    if (tosses >= 5 || now - tossAt < 220) return false;
    tossAt = now; tosses++;
    const kind = Math.random() < 0.5 ? 'eyes' : 'head', d = document.createElement('div');
    d.className = 'toss';
    d.innerHTML = svg(kind, M[kind][pick(Object.keys(M[kind]))]);
    mirror.insertBefore(d, wipe);
    const m = MIDDLE[kind], to = (px, py, r, k) => `translate(${px}px,${py}px) rotate(${r}deg) scale(${k}) translate(${-m[0] * U}px,${-m[1] * U}px)`;
    const k = clamp(W / 520, 0.5, 1), turn = Math.random() * 60 - 30;
    const end = () => { d.remove(); tosses--; };
    if (!d.animate) { setTimeout(end, 900); return true; }
    d.animate([{ transform: to(x, y, 0, 0.1) }, { transform: to(x, y - 30, turn / 3, k * 1.15), offset: 0.14 }, { transform: to(x, y - 24, turn / 2, k), offset: 0.5, easing: 'ease-in' }, { transform: to(x, H + 260, turn * 3, k) }], { duration: 1700 }).onfinish = end;
    BT.sfx(DING[kind]); lastTick = now;
    return true;
  }

  function tap(x, y, now) {
    burst(x, y, 5, 150);
    const near = shown().sort((a, b) => Math.hypot(...a.local(x, y)) - Math.hypot(...b.local(x, y)))[0];
    if (!near) { if (!toss(x, y, now)) tick(now); return; }
    const p = near.local(x, y);
    // 頭をさわれば頭、目のあたりならメガネ、ほっぺや口ならメイク。顔の外なら いちばん長くそのままのところ
    let slot = Math.abs(p[0]) > 190 || p[1] < -400 || p[1] > 220 ? near.oldest() : p[1] < -55 ? 'head' : p[1] < 42 ? 'eyes' : 'paint';
    if (!near.ready(slot, now)) slot = near.oldest();     // 同じところを連打しても ほかのところが かわる
    if (near.ready(slot, now) && now - lastChange > 380) { lastChange = now; change(near, slot, now, p); } else {
      SLOTS.forEach((s) => near.wiggle(s));
      tick(now);
    }
  }
  let lastChange = -1e9, themeAt = -1e9;

  function theme(dir, now) {
    if (now - themeAt < THEME_MS) return;
    themeAt = lastChange = now;
    BT.sfx('swish'); BT.vibrate([20, 40, 30]);
    const done = () => {
      if (!alive) return;
      const list = shown(), t = performance.now();
      list.forEach((f) => { f.theme(t); burst(f.pose.x, f.pose.y, 22, 330); });
      if (list.length) BT.sfx('chime');
      else for (let i = 0; i < 4; i++) setTimeout(() => { tossAt = -1e9; toss(W * (0.2 + 0.2 * i), H * (0.3 + Math.random() * 0.3), performance.now()); }, i * 90);
    };
    if (wipe.animate) {
      wipe.style.visibility = 'visible';
      wipe.animate([{ transform: `translateX(${-dir * 100}%)` }, { transform: `translateX(${dir * 100}%)` }], { duration: 760, easing: 'ease-in-out' }).onfinish = () => { wipe.style.visibility = 'hidden'; };
      setTimeout(done, 360);
    } else done();
  }

  // ---------- 指 ----------
  const fingers = new Map();
  let heldAt = 0;
  const stage = $('stage');
  stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    BT.keepAwake(true);
    const now = performance.now(), x = e.clientX - left, y = e.clientY - top;
    if (!fingers.size) heldAt = now;
    fingers.set(e.pointerId, { x, y, sx: x, sy: y, st: now, seen: now, trail: now });
    tap(x, y, now);
  });
  window.addEventListener('pointermove', (e) => {
    const p = fingers.get(e.pointerId);
    if (!p) return;
    const now = performance.now();
    p.x = e.clientX - left; p.y = e.clientY - top; p.seen = now;
    if (now - p.trail > 60) { p.trail = now; burst(p.x, p.y, 1, 60); }
    // すばやく なぞったら 大へんしん（指を離さず ぐりぐりしていても きく）
    if (now - p.st > 450) { p.sx = p.x; p.sy = p.y; p.st = now; }
    else if (Math.hypot(p.x - p.sx, p.y - p.sy) > Math.min(W, H) * 0.24) { theme(p.x >= p.sx ? 1 : -1, now); p.sx = p.x; p.sy = p.y; p.st = now; }
  });
  const lift = (e) => fingers.delete(e.pointerId);
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  window.addEventListener('blur', () => fingers.clear());

  // 指を置いたまま（つかんだまま）でも、ときどき かわる
  function held(now) {
    for (const [id, p] of fingers) if (now - p.seen > 30000) fingers.delete(id);   // 離したのに気づけなかった指
    if (!fingers.size || now - heldAt < HOLD_MS || now - lastChange < HOLD_MS) return;
    heldAt = now;
    const list = shown();
    if (!list.length) { toss(W * (0.25 + Math.random() * 0.5), H * (0.3 + Math.random() * 0.3), now); return; }
    const ok = list.filter((f) => f.ready(f.oldest(), now));
    if (ok.length) { const f = pick(ok); lastChange = now; change(f, f.oldest(), now); }
  }

  // ---------- カメラ ----------
  let stream = null, find = null, asking = false, alive = true;
  const askBtn = $('askBtn'), askNote = $('askNote');
  const NOTE = askNote.innerHTML;
  function setLive(on) {
    if (live === on) return;
    live = on;
    mirror.classList.toggle('live', on);
    bear.show(!on);
    if (!on) people.forEach((f) => f.show(false));
  }
  async function startCamera(byHand) {
    if (asking || stream || document.hidden) return;
    asking = true;
    askBtn.hidden = true;
    let err = null;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
      if (document.hidden) s.getTracks().forEach((t) => t.stop());   // 聞いている間に閉じられた
      else {
        stream = s;
        s.getVideoTracks()[0].addEventListener('ended', () => { if (stream === s) { stopCamera(); setTimeout(startCamera, 800); } });
        cam.srcObject = s;
        await cam.play();
      }
    } catch (e) { err = e; stopCamera(); }
    asking = false;
    if (!err) { askNote.innerHTML = NOTE; return; }
    if (err.name === 'AbortError') { setTimeout(startCamera, 600); return; }   // 画面を切りかえた拍子に 途中で止まっただけ
    askBtn.hidden = false;
    askNote.innerHTML = byHand || err.name !== 'NotAllowedError' ? 'カメラを つかえませんでした。<br>端末の設定で カメラを ゆるすと、顔が うつります。' : NOTE;
  }
  function stopCamera() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; cam.srcObject = null;
    setLive(false);
  }
  cam.addEventListener('playing', () => { if (stream) setLive(true); });
  BT.holdButton(askBtn, () => startCamera(true));
  // 見ていない間は カメラを切る
  document.addEventListener('visibilitychange', () => {
    fingers.clear();
    if (document.hidden) stopCamera(); else startCamera();
  });
  window.addEventListener('pagehide', () => { alive = false; stopCamera(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { alive = true; startCamera(); } });

  // 画面に見えているとおり（左右反転・はみ出しは切る）に映像をかく
  function drawCam(ctx) {
    const vw = cam.videoWidth, vh = cam.videoHeight, k = Math.max(W / vw, H / vh);
    ctx.translate(W / 2, H / 2); ctx.scale(-k, k);
    ctx.drawImage(cam, -vw / 2, -vh / 2);
  }

  // ---------- まいフレーム ----------
  let prev = performance.now(), lookAt = 0, cost = 10, lastFrame = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, now - prev) / 1000);
    prev = now;
    if (live && find && cam.readyState >= 2 && cam.currentTime !== lastFrame && now >= lookAt) {
      lastFrame = cam.currentTime;
      const t0 = performance.now();
      for (const face of find(drawCam, W, H)) follow(people[face.slot], face, now);
      cost += (performance.now() - t0 - cost) * 0.1;
      lookAt = now + clamp(cost * 1.6, 20, 160);        // おそい端末では 回数を減らして 熱くならないようにする
    }
    if (live) {
      for (const f of people) {
        const on = now - f.seen < LOST_MS + cost * 4;
        if (on) { smooth(f, dt); f.place(); }
        f.show(on);
        // はじめて映ったときは、さわらなくても 1回へんしん（あそびかたが わかる）
        if (on && !f.greeted) { f.greeted = true; f.theme(now); f.lockUntil = now + SHOW_MS; burst(f.pose.x, f.pose.y, 18, 300); BT.sfx('chime'); }
      }
    } else {
      const t = now / 1000, s = Math.min(W * 0.24, H * 0.15), a = Math.sin(t * 1.3) * 0.09, c = Math.cos(a) * s, n = Math.sin(a) * s;
      bear.pose = { x: W / 2 + Math.sin(t * 1.3) * W * 0.03, y: H * 0.42 + Math.sin(t * 2.6) * 5, ex: c, ey: n, mx: -n, my: c, nx: -n * 0.52, ny: c * 0.52 };
      bear.place();
      bear.show(true);
      if (!bear.greeted) { bear.greeted = true; bear.change('head', now); }
    }
    held(now);
    drawBits(dt);
  }
  requestAnimationFrame(frame);
  startCamera();
  window.FaceFinder.load().then((f) => { find = f; }).catch(() => { /* 顔は追えないが、鏡としては映り、さわると アイテムが とび出す */ });
})();
