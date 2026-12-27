// おもしろかがみ：内カメラに映った顔に、タップやスワイプで 変装が 1つか2つ つく。
// すすみ方は時計で決める（子どもは ずっとさわっている・つかんでいる・連打している前提）：
//   すがお（さわるのを待つ）→ 変装（WEAR_MS、いちどつけたら かわらない）→ すがお（BARE_MS、さわっても つかない）→ はじめに もどる
// 変装のあいだも、すがおの間も、タップでは ゆれて 星が出るだけ。時間は のびも ちぢみもしない。
(function () {
  'use strict';
  const BT = window.BabyToys, M = window.MIRROR;
  const WEAR_MS = 12000;               // 変装している時間（顔が映っている間だけ数える。最低でも10秒）
  const WEAR_MAX_MS = 30000;           // 顔がいなくなったままでも、これだけたったら はずす
  const BARE_MS = 5000;                // 変装と変装の間の、すがおの時間（はずれ終わってから数える）
  const SHOT_MS = 4000;                // しゃしんを1まい とったら、次まで これだけ待つ（連打で たまらないように）
  const OFF_MS = 350, LOST_MS = 450;
  const U = 1.2;                       // 絵の 1 目もりを何 px で用意しておくか
  const PARTS = ['paint', 'nose', 'eyes', 'head'];
  const BOX = { bear: [-205, -190, 410, 530], paint: [-150, -112, 300, 280], nose: [-60, -50, 145, 230], eyes: [-140, -80, 280, 160], head: [-190, -420, 380, 370] };
  const MIDDLE = { nose: [0, 0], paint: [0, 60], eyes: [0, 0], head: [0, -180] };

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

  const svg = (kind, body, box) => {
    const [x, y, w, h] = box || BOX[kind];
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
    PARTS.forEach((k) => { L[k] = layer(k); });
    const f = { el, on: false, seen: -1e9, pose: null, dressed: false, art: {}, box: {}, at: {} };   // art：いまつけている絵、box：絵の範囲、at：置き場所（しゃしん用）

    function animate(node, frames, ms, easing) {
      node.getAnimations && node.getAnimations().forEach((a) => a.cancel());
      if (node.animate) node.animate(frames, { duration: ms, easing: easing || 'ease-out' });
    }
    // 変装をつける。kin は系統の名前、set は ['head:neko', 'paint:nekohana'] のような1つか2つ。from（顔のものさしの位置）から とんできて くっつく
    f.dress = (kin, set, from) => {
      f.dressed = true;
      const art = f.art = { head: '', eyes: '', paint: '', nose: '' };
      set.forEach((name) => {
        const [slot, id] = name.split(':'), a = M.family[kin][slot][id];
        if (slot !== 'paint') { art[slot] = a.art || a; f.box[slot] = a.box || BOX[slot]; }
        else { art.paint += a.face || ''; art.nose += a.nose || ''; }
      });
      PARTS.forEach((k) => {
        const node = L[k].firstChild, m = MIDDLE[k];
        node.innerHTML = art[k] && svg(k, art[k], f.box[k]);
        if (!art[k]) return;
        node.style.transformOrigin = `${m[0] * U}px ${m[1] * U}px`;
        if (k === 'paint') animate(node, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.6 }, { opacity: 1, transform: 'none' }], 320);
        else if (k === 'nose') animate(node, [{ transform: 'scale(0)' }, { transform: 'scale(1.5)', offset: 0.7 }, { transform: 'none' }], 380);
        else {
          const dx = from ? (from[0] - m[0]) * U : 0, dy = from ? (from[1] - m[1]) * U : -120 * U;
          animate(node, [{ transform: `translate(${dx}px,${dy}px) rotate(-50deg) scale(.35)` }, { transform: 'rotate(6deg) scale(1.22)', offset: 0.65 }, { transform: 'rotate(-3deg) scale(.95)', offset: 0.83 }, { transform: 'none' }], 420);
        }
      });
    };
    // はずす。はずれ終わるまで OFF_MS かかる（now なら すぐ）
    f.undress = (now) => {
      if (!f.dressed) return;
      f.dressed = false;
      PARTS.forEach((k) => {
        const node = L[k].firstChild;
        if (now || !node.animate) { node.innerHTML = ''; return; }
        node.getAnimations().forEach((a) => a.cancel());
        node.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.3 }, { transform: 'translate(0,-60px) scale(.2)', opacity: 0 }], { duration: OFF_MS, fill: 'forwards' })
          .onfinish = (e) => { node.innerHTML = ''; e.target.cancel(); };
      });
    };
    f.wiggle = () => PARTS.forEach((k) => {
      const node = L[k].firstChild;
      if (!node.animate || node.getAnimations().length) return;
      node.animate([{ transform: 'none' }, { transform: 'rotate(-9deg) scale(1.1)' }, { transform: 'rotate(8deg) scale(1.06)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 340 });
    });
    f.show = (on) => { if (f.on !== on) { f.on = on; el.classList.toggle('on', on); } };

    // 顔の位置に合わせる。p は { x, y（目のまんなか）, ex, ey（左の目→右の目）, mx, my（目→口）, nx, ny（目→鼻）}
    f.place = () => {
      const p = f.pose, roll = Math.atan2(p.ey, p.ex), eye = Math.hypot(p.ex, p.ey), mouth = Math.hypot(p.mx, p.my);
      const size = Math.max(eye, mouth * 0.93) / 100;            // 横を向くと目の間が、うつむくと目と口の間が ちぢむので 大きい方
      const wide = clamp(eye / 100, size * 0.6, size);
      const c = Math.cos(roll), s = Math.sin(roll);
      const side = clamp((p.nx * c + p.ny * s) / (size * 100), -0.6, 0.6);  // 鼻のずれ＝顔の向き（右向きが正）
      f.size = size; f.roll = roll; f.wide = wide;
      const set = (k, a, b, cc, d, x, y) => { f.at[k] = [a, b, cc, d, x, y]; L[k].style.transform = `matrix(${(a / U).toFixed(4)},${(b / U).toFixed(4)},${(cc / U).toFixed(4)},${(d / U).toFixed(4)},${x.toFixed(1)},${y.toFixed(1)})`; };
      set('paint', p.ex / 100, p.ey / 100, p.mx / 100, p.my / 100, p.x, p.y);
      set('nose', c * size, s * size, -s * size, c * size, p.x + p.nx, p.y + p.ny);
      set('eyes', c * wide, s * wide, -s * size, c * size, p.x + c * side * 10 * size, p.y + s * side * 10 * size);
      // 頭のてっぺんは 目より奥にあるので、横を向くと 逆の方へずれる
      set('head', c * size, s * size, -s * size, c * size, p.x - c * side * 55 * size, p.y - s * side * 55 * size);
      if (L.bear) set('bear', c * size, s * size, -s * size, c * size, p.x, p.y);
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
  const next = {};
  Object.keys(M.sets).forEach((kin) => { next[kin] = {}; Object.keys(M.sets[kin]).forEach((w) => { next[kin][w] = bag(M.sets[kin][w]); }); });
  const nextKin = bag(Object.keys(M.sets));               // 系統（おもしろ・かわいい・しごと・どうぶつ）は じゅんばんに ぜんぶ出る
  // いまの段：'ready'（すがお。さわれば変装）→ 'wipe'（カーテンが通っている）→ 'wear'（変装中）→ 'bare'（すがおの時間）→ 'ready'
  let phase = 'ready', since = 0, worn = 0;
  const everyone = [bear].concat(people);
  const go = (to, now) => { phase = to; since = now; worn = 0; };

  function dress(where, first, now, from) {
    const list = shown();
    if (!list.length) { go('ready', now); return; }       // カーテンの間に 顔がいなくなった
    list.forEach((f) => {
      const kin = nextKin();
      f.dress(kin, next[kin][where](), f === first ? from : null);  // 2人いれば それぞれ ちがう変装
      burst(f.pose.x, f.pose.y - 60 * f.size, 12, 260);
    });
    go('wear', now);
    lastTick = now;
    BT.sfx(where === 'swipe' ? 'chime' : DING[where]); BT.vibrate(25);
  }
  // 時計ですすめる（まいフレーム）
  function advance(now, dt) {
    if (phase === 'wipe' && now - since >= 360) dress('swipe', null, now);
    else if (phase === 'wear') {
      if (shown().some((f) => f.dressed)) worn += dt * 1000;
      if (worn >= WEAR_MS || now - since >= WEAR_MAX_MS) {
        everyone.forEach((f) => f.undress(!f.on));
        BT.sfx('down');
        go('bare', now);
      }
    } else if (phase === 'bare' && now - since >= BARE_MS + OFF_MS + 100) go('ready', now);
  }
  // カメラが ついた・きれたとき：すがおに もどす
  function strip() {
    everyone.forEach((f) => f.undress(true));
    go(phase === 'wear' ? 'bare' : phase === 'bare' ? 'bare' : 'ready', performance.now());
  }

  function tap(x, y, now) {
    const near = shown().sort((a, b) => Math.hypot(...a.local(x, y)) - Math.hypot(...b.local(x, y)))[0];
    if (phase !== 'ready' || !near) {
      if (phase === 'wear') shown().forEach((f) => f.wiggle());
      tick(now);
      return;
    }
    const p = near.local(x, y);
    // 頭をさわれば頭のもの、目のあたりならメガネ、ほっぺや口ならメイク。顔の外なら おまかせ
    const out = Math.abs(p[0]) > 190 || p[1] < -400 || p[1] > 220;
    dress(out ? pick(['head', 'eyes', 'paint']) : p[1] < -55 ? 'head' : p[1] < 42 ? 'eyes' : 'paint', near, now, p);
  }

  // すばやく なぞったとき：にじのカーテンが通って 変装する
  function swipe(dir, now) {
    if (phase !== 'ready' || !shown().length) return;
    go('wipe', now);
    BT.sfx('swish'); BT.vibrate([20, 40, 30]);
    if (!wipe.animate) return;
    wipe.style.visibility = 'visible';
    wipe.animate([{ transform: `translateX(${-dir * 100}%)` }, { transform: `translateX(${dir * 100}%)` }], { duration: 760, easing: 'ease-in-out' }).onfinish = () => { wipe.style.visibility = 'hidden'; };
  }

  // ---------- 指 ----------
  const fingers = new Map();
  const stage = $('stage');
  stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    BT.keepAwake(true);
    const now = performance.now(), x = e.clientX - left, y = e.clientY - top;
    fingers.set(e.pointerId, { x, y, sx: x, sy: y, st: now, trail: now, tapBy: now + 200, x0: x, y0: y });
    burst(x, y, 5, 150);                                  // さわった手ごたえは すぐ返す
  });
  window.addEventListener('pointermove', (e) => {
    const p = fingers.get(e.pointerId);
    if (!p) return;
    const now = performance.now();
    p.x = e.clientX - left; p.y = e.clientY - top;
    if (p.tapBy && Math.hypot(p.x - p.x0, p.y - p.y0) > 22) p.tapBy = Math.max(p.tapBy, p.st + 450);   // なぞりはじめたら もう少し待つ
    if (now - p.trail > 60) { p.trail = now; burst(p.x, p.y, 1, 60); }
    // すばやく なぞったら 大へんしん（指を離さず ぐりぐりしていても きく）
    if (now - p.st > 450) { p.sx = p.x; p.sy = p.y; p.st = now; }
    else if (Math.hypot(p.x - p.sx, p.y - p.sy) > Math.min(W, H) * 0.24) { p.tapBy = 0; swipe(p.x >= p.sx ? 1 : -1, now); p.sx = p.x; p.sy = p.y; p.st = now; }
  });
  // タップか スワイプかは、指が離れるか 0.2秒たつまで待って決める
  function settle(p, now) { if (p.tapBy) { p.tapBy = 0; tap(p.x0, p.y0, now); } }
  const lift = (e) => {
    const p = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    if (p) settle(p, performance.now());
  };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  window.addEventListener('blur', () => fingers.clear());

  // ---------- カメラ ----------
  let stream = null, find = null, asking = false;
  const askBtn = $('askBtn'), askNote = $('askNote');
  const NOTE = askNote.innerHTML;
  function setLive(on) {
    if (live === on) return;
    live = on;
    strip();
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
  window.addEventListener('pagehide', () => stopCamera());
  window.addEventListener('pageshow', (e) => { if (e.persisted) startCamera() });

  // 画面に見えているとおり（左右反転・はみ出しは切る）に映像をかく
  function drawCam(ctx) {
    const vw = cam.videoWidth, vh = cam.videoHeight, k = Math.max(W / vw, H / vh);
    ctx.translate(W / 2, H / 2); ctx.scale(-k, k);
    ctx.drawImage(cam, -vw / 2, -vh / 2);
  }

  // ---------- しゃしん（カメラボタン）----------
  // 押すと、鏡に見えているとおり（変装つき・左右反転）の絵を この端末の中にしまう。ダイアログは出ないので 子どもだけで とれる。
  // 見る・消す・写真アプリへ出すのは album.html（右下の小さい絵の長押し、またはホームから）
  const shutter = $('shutter'), last = $('last'), flash = $('flash'), card = $('card');
  let shotAt = -1e9, lastUrl = '';
  function showLast(item) {
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = '';
    last.hidden = !item;
    if (!item) return;
    lastUrl = URL.createObjectURL(item.thumb);
    last.style.backgroundImage = `url(${lastUrl})`;
  }
  function loadArt([x, y, w, h], body, scale) {
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * scale)}" height="${Math.ceil(h * scale)}" viewBox="${x} ${y} ${w} ${h}"><defs>${M.defs}</defs>${body}</svg>`);
    return new Promise((ok, ng) => { img.onload = () => ok(img); img.onerror = ng; });
  }
  const toJpeg = (cv, q) => new Promise((ok, ng) => cv.toBlob((b) => (b ? ok(b) : ng(new Error('jpeg'))), 'image/jpeg', q));
  async function compose() {
    // 押した瞬間の 映像と 変装の位置を 先に とっておく
    const k = clamp(1440 / Math.max(W, H), 1, 3), cv = document.createElement('canvas');
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    c.save(); drawCam(c); c.restore();
    const parts = [];
    shown().filter((f) => f.dressed).forEach((f) => PARTS.forEach((p) => { if (f.art[p]) parts.push({ p, art: f.art[p], box: f.box[p] || BOX[p], at: f.at[p].slice(), size: f.size }); }));
    const imgs = await Promise.all(parts.map((q) => loadArt(q.box, q.art, q.size * k)));
    parts.forEach((q, i) => {
      const [x, y, w, h] = q.box;
      c.save(); c.transform(...q.at); c.drawImage(imgs[i], x, y, w, h); c.restore();
    });
    const t = document.createElement('canvas'), side = Math.min(cv.width, cv.height);
    t.width = t.height = 240;
    t.getContext('2d').drawImage(cv, (cv.width - side) / 2, (cv.height - side) * 0.35, side, side, 0, 0, 240, 240);
    return { full: await toJpeg(cv, 0.88), thumb: await toJpeg(t, 0.8) };
  }
  const flick = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  async function shoot() {
    const now = performance.now();
    if (!live || cam.readyState < 2) return;
    if (now - shotAt < SHOT_MS) { flick(shutter, 'no'); tick(now); return; }
    shotAt = now;
    shutter.classList.add('wait');
    setTimeout(() => shutter.classList.remove('wait'), SHOT_MS);
    const making = compose();
    if (flash.animate) flash.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    BT.noise(0, 0.05, 0.3, 5200); BT.noise(0.1, 0.06, 0.26, 3600); BT.vibrate(40);
    try {
      const shot = await making;
      await window.MirrorPhotos.add(shot.full, shot.thumb);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});   // 端末に 勝手に消されにくくする
      pop(shot);
    } catch (e) {   // 空きがない・プライベートモードなど
      sorry();
    }
  }
  // とれた しゃしんを ぽんと見せて、右下に しまう
  function pop(shot) {
    const url = URL.createObjectURL(shot.full), img = card.firstElementChild;
    const put = () => { card.style.visibility = 'hidden'; URL.revokeObjectURL(url); img.removeAttribute('src'); showLast(shot); flick(last, 'hop'); };
    if (!card.animate) { put(); return; }
    img.onload = () => {
      BT.sfx('chime');
      card.style.visibility = 'visible';
      const w = card.offsetWidth, h = card.offsetHeight, x = (W - w) / 2, y = (H - h) * 0.4;
      const at = (dx, dy, r, k) => `translate(${dx}px,${dy}px) rotate(${r}deg) scale(${k})`;
      card.animate([
        { transform: at(x, y + 60, 12, 0.2) }, { transform: at(x, y, -5, 1.06), offset: 0.14 }, { transform: at(x, y, -3, 1), offset: 0.2 },
        { transform: at(x, y, -3, 1), offset: 0.76, easing: 'ease-in' }, { transform: at(W - 46 - w / 2, H - 58 - h / 2, 0, 0.12) },
      ], { duration: 2000 }).onfinish = put;
    };
    img.onerror = put;
    img.src = url;
  }
  function sorry() {
    const n = $('sorry');
    n.hidden = false;
    setTimeout(() => { n.hidden = true; }, 5000);
  }
  // 右上のスイッチ：カメラボタンの あり／なし。長押しでだけ かわる
  const camSw = $('camSw'), camTip = $('camTip'), lastTip = $('lastTip');
  function tip(el, text) { el.textContent = text; el.hidden = false; clearTimeout(el.t); el.t = setTimeout(() => { el.hidden = true; }, 1600); }
  function showSwitch() {
    const on = BT.load().mirrorCamera !== false;
    camSw.setAttribute('aria-pressed', on);
    mirror.classList.toggle('shoot', on);
    return on;
  }
  if ('indexedDB' in window) {
    showSwitch();
    window.MirrorPhotos.list().then((l) => showLast(l[l.length - 1])).catch(() => {});
    BT.holdButton(camSw, () => {
      const s = BT.load();
      s.mirrorCamera = s.mirrorCamera === false;
      BT.save(s);
      tip(camTip, showSwitch() ? 'カメラボタン あり' : 'カメラボタン なし');
      BT.vibrate(30); BT.sfx('pop');
    }, { onTap: () => tip(camTip, 'ながおしで カメラボタンの あり／なし') });
    shutter.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); BT.keepAwake(true); shoot(); });
    BT.holdButton(last, () => location.replace('album.html'), { onTap: () => {
      flick(last, 'hop');
      tip(lastTip, '長押し');
    } });
  } else camSw.hidden = true;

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
      }
    } else {
      const t = now / 1000, s = Math.min(W * 0.24, H * 0.15), a = Math.sin(t * 1.3) * 0.09, c = Math.cos(a) * s, n = Math.sin(a) * s;
      bear.pose = { x: W / 2 + Math.sin(t * 1.3) * W * 0.03, y: H * 0.42 + Math.sin(t * 2.6) * 5, ex: c, ey: n, mx: -n, my: c, nx: -n * 0.52, ny: c * 0.52 };
      bear.place();
      bear.show(true);
    }
    for (const p of fingers.values()) if (now >= p.tapBy) settle(p, now);
    advance(now, dt);
    drawBits(dt);
  }
  requestAnimationFrame(frame);
  startCamera();
  window.FaceFinder.load().then((f) => { find = f; }).catch(() => { /* 顔は追えないが、鏡としては映り、さわると アイテムが とび出す */ });
})();
