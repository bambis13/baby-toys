// おんがく：アイコンを押すと曲が流れる。流れているあいだは何を押しても曲は止まらない（とめるのは おとなの長押しだけ）。
// 「おと なし」のときも同じ時間の流れで、アイコンとバンドが踊り、音符が飛ぶ。
(function () {
  const BT = window.BabyToys;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOTE_COLORS = ['#cf5f4a', '#dc8a4f', '#d79a25', '#6e9c68', '#5a9a96', '#4f80ab', '#8d7bab', '#d9738c'];
  const INSTS = [ // vib は「おと なし」でも手ごたえが分かるように、がっきごとに変える
    { id: 'tamb', name: 'タンバリン', vol: 0.75, vib: [20, 30, 20] },
    { id: 'bell', name: 'すず', vol: 0.75, vib: [12, 25, 12, 25, 12] },
    { id: 'taiko', name: 'たいこ', vol: 0.95, vib: [70] },
    { id: 'castanet', name: 'カスタネット', vol: 0.8, vib: [15] },
    { id: 'triangle', name: 'トライアングル', vol: 0.55, vib: [10, 60, 8] },
    { id: 'cymbal', name: 'シンバル', vol: 0.6, vib: [90] },
    { id: 'clap', name: 'てびょうし', vol: 0.85, vib: [30] },
    { id: 'xylo', name: 'もっきん', vol: 0.6, vib: [15] }
  ];

  // ---------- 画面 ----------
  const svg = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
  function tile(item, icon, block) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'app'; b.setAttribute('aria-label', item.name);
    b.innerHTML = `<span class="sq${block ? ' block' : ''}">${svg(icon)}</span>` + (block ? `<span class="nm">${item.name}</span>` : '');
    if (block) b.style.setProperty('--paint', item.color);
    return b;
  }
  const PER_PAGE = 12;
  const pages = [], dots = [];
  for (let i = 0; i < SONGS.length; i += PER_PAGE) {
    const d = document.createElement('div'); d.className = 'page grid'; $('songs').appendChild(d); pages.push(d);
    dots.push($('dots').appendChild(document.createElement('i')));
  }
  const songEls = SONGS.map((s, i) => { const b = tile(s, SONG_ICONS[s.id], true); b.dataset.song = i; pages[Math.floor(i / PER_PAGE)].appendChild(b); return b; });
  INSTS.forEach((s, i) => { const b = tile(s, INST_ICONS[s.id], false); b.dataset.inst = i; $('dock').appendChild(b); });
  const pals = BAND_ICONS.map((inner) => { const d = document.createElement('div'); d.className = 'pal'; d.innerHTML = svg(inner); $('band').appendChild(d); return d; });
  const tick = () => { const d = new Date(); $('clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  tick(); setInterval(tick, 10000);

  const squash = (el, k) => el.animate([{ transform: 'scale(1)' }, { transform: `scale(${1 + k}, ${1 - k})` }, { transform: `scale(${1 - k * .5}, ${1 + k * .8})` }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  // 飛んでいくもの（音符・がっき）。増えすぎないよう上限をつける
  const fx = $('fx');
  function fly(node, x, y, dx, dy, ms) {
    if (calm || fx.childElementCount > 22) return;
    fx.appendChild(node);
    const rot = Math.random() * 60 - 30, at = (a, b, s, q) => `translate(${x + a}px, ${y + b}px) translate(-50%, -50%) rotate(${q}deg) scale(${s})`;
    node.animate([{ transform: at(0, 0, .4, 0), opacity: 1 }, { transform: at(dx * .6, dy * .75, 1.15, rot), opacity: 1, offset: .55 }, { transform: at(dx, dy, .9, rot), opacity: 0 }],
      { duration: ms, easing: 'ease-out' }).onfinish = () => node.remove();
  }
  const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  function noteAt(el, pitch) {
    const n = document.createElement('span');
    n.className = 'note'; n.textContent = Math.random() < .5 ? '♪' : '♫'; n.style.color = NOTE_COLORS[(pitch * 5) % 8];
    const [x, y, w] = center(el);
    fly(n, x, y, (Math.random() * 2 - 1) * w * 1.1, -w * (1 + Math.random() * .7), 1100);
  }

  // ---------- 音 ----------
  // band.bin のがっきの音を、使うものだけほどいて鳴らす
  let pack = null, out = null;
  const bufs = {}; // なまえ -> [{ p, buf, lead }] の Promise
  const ready = {};
  function loadPack() {
    return pack || (pack = fetch('band.bin').then((r) => { if (!r.ok) throw new Error('band'); return r.arrayBuffer(); }).then((ab) => {
      const n = new DataView(ab).getUint32(0, true);
      return { index: JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), data: ab.slice(4 + n) };
    }).catch((e) => { pack = null; throw e; }));
  }
  function loadInst(name) {
    const a = BT.audio();
    if (!a) return Promise.reject(new Error('no audio'));
    return bufs[name] || (bufs[name] = loadPack().then((pk) => Promise.all(Object.keys(pk.index).filter((k) => k.startsWith(name + '/')).map(async (k) => {
      const [at, len] = pk.index[k];
      const buf = await new Promise((res, rej) => a.decodeAudioData(pk.data.slice(at, at + len), res, rej));
      // mp3 は頭に少し無音が付くので、そのぶんを飛ばして鳴らす（リズムがずれないように）
      const d = buf.getChannelData(0); let i = 0;
      while (i < d.length && Math.abs(d[i]) < 0.01) i++;
      return { p: +k.split('/')[1], buf, lead: i / buf.sampleRate };
    }))).then((v) => (ready[name] = v)).catch((e) => { delete bufs[name]; throw e; }));
  }
  function bus() {
    const a = BT.audio();
    if (!out) {
      out = a.createGain();
      const lim = a.createDynamicsCompressor(); // 重なっても音が割れないように
      lim.threshold.value = -10; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.15;
      out.connect(lim).connect(a.destination);
    }
    out.gain.value = BT.load().volume * 1.5;
    return out;
  }
  // 録った音の大きさのちがいをならす
  const LEVEL = { fiddle: 1.5, xylo: 1.5, banjo: 1.3, accordion: 1.05, recorder: 0.7, marimba: 0.85, trumpet: 1.2, harmonica: 0.9 };
  // when は AudioContext の時刻。dest を渡すと曲用の出口（とめるときに まとめて消す）へ
  function strike(name, pitch, when, len, vol, dest) {
    const set = ready[name]; if (!set || !set.length) return;
    const a = BT.audio();
    vol *= LEVEL[name] || 1;
    let s = set[0];
    set.forEach((x) => { if (Math.abs(x.p - pitch) < Math.abs(s.p - pitch)) s = x; });
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = s.buf;
    if (s.p) src.playbackRate.value = Math.pow(2, (pitch - s.p) / 12);
    g.gain.setValueAtTime(vol, when);
    if (len) { g.gain.setValueAtTime(vol, when + len); g.gain.linearRampToValueAtTime(0, when + len + 0.12); }
    src.connect(g).connect(dest || bus());
    src.start(when, s.lead);
    if (len) src.stop(when + len + 0.15);
  }
  // 余韻のある音は、のばす長さで切らずに自然に消す
  const RINGS = { musicbox: 1, glock: 1, marimba: 1, xylo: 1, pizz: 1, banjo: 1 };

  // ---------- 演奏 ----------
  let play = null; // いま流れている曲。null なら だれも演奏していない
  async function start(i) {
    const me = play = { i, song: SONGS[i], started: false };
    const el = songEls[i];
    el.classList.add('now');
    document.body.classList.add('playing');
    document.body.style.setProperty('--now', me.song.color);
    window.__wantAwake = true; BT.keepAwake(true);
    const score = me.score = arrange(me.song);

    let sound = BT.soundOn();
    const a = sound ? BT.audio() : null;
    if (a) {
      // 音の準備を待つ（はじめの1回だけ少しかかる）。だめなら見た目だけで進む
      const wait = Promise.all(score.insts.map(loadInst)).then(() => a.state === 'running' ? null : a.resume());
      sound = await Promise.race([wait.then(() => true, () => false), new Promise((r) => setTimeout(() => r(false), 4000))]);
    } else sound = false;
    if (play !== me) return;

    if (sound) {
      me.gain = a.createGain(); me.gain.gain.value = 0.62; me.gain.connect(bus());
      const t0 = a.currentTime + 0.08;
      me.now = () => a.currentTime - t0;
      me.t0 = t0;
    } else {
      const t0 = performance.now() + 80;
      me.now = () => (performance.now() - t0) / 1000;
    }
    me.next = 0;
    me.melody = score.ev.filter((e) => e[5]);
    me.mi = me.bi = 0;
    me.started = true;
    if (sound) { feed(me); me.timer = setInterval(() => feed(me), 60); }
    me.raf = requestAnimationFrame(() => frame(me));
  }
  // 少し先のぶんまで音を予約する
  function feed(me) {
    const until = me.now() + 0.5, ev = me.score.ev;
    while (me.next < ev.length && ev[me.next][0] < until) {
      const [t, inst, p, len, v] = ev[me.next++];
      if (t < me.now() - 0.1) continue; // 画面が固まっていたあとに まとめて鳴らさない
      strike(inst, p, Math.max(me.t0 + t, 0), p && !RINGS[inst] ? len : 0, v, me.gain);
    }
  }
  // 音に合わせて絵を動かす
  function frame(me) {
    if (play !== me) return;
    const t = me.now(), { beats, dur } = me.score, el = songEls[me.i];
    $('prog').style.transform = `scaleX(${Math.max(0, Math.min(1, t / dur))})`;
    let hit = null, beat = -1;
    while (me.mi < me.melody.length && me.melody[me.mi][0] <= t) hit = me.melody[me.mi++];
    while (me.bi < beats.length && beats[me.bi] <= t) beat = me.bi++;
    if (hit) {
      noteAt(pageOf(me.i) === page ? el : $('band'), hit[2]); // べつのページを見ているときは バンドから音符が出る
      const pal = pals[hit[2] % 3];
      if (!calm) pal.animate([{ transform: 'translateY(0) scale(1.06,.94)' }, { transform: 'translateY(-16%) scale(.97,1.05)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
    }
    if (beat >= 0) {
      squash(el.querySelector('.sq'), .09);
      pals.forEach((p, k) => p.classList.toggle('up', (beat + k) % 2 === 0));
    }
    if (t >= dur) { finish(me); return; }
    me.raf = requestAnimationFrame(() => frame(me));
  }
  function finish(me, cut) {
    if (play !== me) return;
    play = null;
    clearInterval(me.timer); cancelAnimationFrame(me.raf);
    if (me.gain) {
      const g = me.gain, a = BT.audio();
      if (cut) { g.gain.setValueAtTime(g.gain.value, a.currentTime); g.gain.linearRampToValueAtTime(0, a.currentTime + 0.15); }
      setTimeout(() => g.disconnect(), cut ? 200 : 2500);
    }
    songEls[me.i].classList.remove('now');
    document.body.classList.remove('playing');
    document.body.style.removeProperty('--now');
    pals.forEach((p) => p.classList.remove('up'));
    $('prog').style.transform = 'scaleX(0)';
    window.__wantAwake = false; BT.keepAwake(false);
    if (!cut) { BT.vibrate([30, 60, 30, 60, 80]); for (let k = 0; k < 8; k++) noteAt($('band'), k * 5); }
  }

  // ---------- さわる ----------
  // いまのコードに合う音を順番に（どう押しても曲ときれいに重なる）
  let step = 0;
  function tuneful() {
    let root = 0;
    if (play && play.started) { const t = play.now(); for (const [at, r] of play.score.chords) { if (at > t) break; root = r; } }
    const iv = [0, 4, 7, 12, 7, 4][step++ % 6];
    return 72 + root % 12 + iv - (root > 7 ? 12 : 0);
  }
  function ring(name, pitch, vol) {
    if (!BT.soundOn() || !BT.audio()) return;
    const go = () => { if (ready[name]) strike(name, pitch, BT.audio().currentTime, 0, vol); };
    if (ready[name]) go(); else { const t = performance.now(); loadInst(name).then(() => { if (performance.now() - t < 500) go(); }, () => {}); }
  }
  function tapInst(b) {
    const s = INSTS[+b.dataset.inst], sq = b.querySelector('.sq');
    const pitch = s.id === 'xylo' ? tuneful() : 0;
    ring(s.id, pitch, s.vol);
    BT.vibrate(s.vib);
    squash(sq, .16);
    sq.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }], { duration: 320 });
    // がっきが バンドのところへ飛んでいく
    const [x, y] = center(b), [bx, by] = center($('band'));
    fly(sq.firstChild.cloneNode(true), x, y, (bx - x) * .8 + (Math.random() * 80 - 40), by - y, 750);
    const pal = pals[Math.floor(Math.random() * 3)];
    if (!calm) pal.animate([{ transform: 'none' }, { transform: 'translateY(-22%) rotate(-8deg)' }, { transform: 'translateY(0) scale(1.08,.92)' }, { transform: 'none' }], { duration: 380, delay: 250, easing: 'ease-out' });
  }
  function tapSong(b) {
    const i = +b.dataset.song;
    BT.vibrate(25);
    squash(b.querySelector('.sq'), .16);
    if (!play) { start(i); return; }
    // 演奏中：曲はそのまま。押したアイコンは ぽろん と鳴って はねる
    const p = tuneful();
    ring('glock', p + 12, 0.35);
    noteAt(b, p);
  }

  // ---------- ページめくり ----------
  // 指を横に動かしたらページが動く。曲は「動かさずに離した」ときだけ始まる（がっきは さわった瞬間に鳴る）。
  // 2まいを輪のようにつなぐので、右にも左にも めくれる。
  const TAP_MOVE = 18; // 小さい子は指がぶれるので、このくらいまではタップとみなす
  let page = 0, sliding = null;
  const pageOf = (i) => Math.floor(i / PER_PAGE);
  const wrap = (n) => (n + pages.length) % pages.length;
  const showDots = () => dots.forEach((d, k) => d.classList.toggle('on', k === page));
  function place(dx) {
    const w = $('songs').clientWidth, side = dx < 0 ? 1 : -1, other = wrap(page + side);
    pages.forEach((p, k) => {
      const on = k === page || (dx !== 0 && k === other);
      p.classList.toggle('on', on);
      p.style.transform = on && dx !== 0 ? `translateX(${k === page ? dx : dx + side * w}px)` : '';
    });
  }
  function settle(dx, turn) {
    const w = $('songs').clientWidth, side = dx < 0 ? 1 : -1, cur = pages[page], other = pages[wrap(page + side)];
    const to = turn ? -side * w : 0, opt = { duration: calm ? 1 : 230, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' };
    const a = cur.animate([{ transform: `translateX(${dx}px)` }, { transform: `translateX(${to}px)` }], opt);
    const b = other.animate([{ transform: `translateX(${dx + side * w}px)` }, { transform: `translateX(${to + side * w}px)` }], opt);
    if (turn) { page = wrap(page + side); showDots(); BT.vibrate(12); }
    sliding = () => { sliding = null; a.cancel(); b.cancel(); place(0); };
    const mine = sliding;
    a.onfinish = () => { if (sliding === mine) mine(); };
  }
  place(0); showDots();

  const touches = new Map(); // pointerId -> { b, x, y, t }
  let dragId = null;
  $('phone').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.app');
    e.preventDefault();
    if (b && b.dataset.inst) { tapInst(b); return; }
    if (e.target.closest('#dock')) return;
    if (sliding) sliding();
    touches.set(e.pointerId, { b, x: e.clientX, y: e.clientY, t: performance.now() });
  });
  document.addEventListener('pointermove', (e) => {
    const p = touches.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (dragId === null && Math.abs(dx) > TAP_MOVE && Math.abs(dx) > Math.abs(dy)) dragId = e.pointerId;
    if (dragId === e.pointerId) place(dx || 0.01);
  });
  function lift(e, cancelled) {
    const p = touches.get(e.pointerId); if (!p) return;
    touches.delete(e.pointerId);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (dragId === e.pointerId) {
      dragId = null;
      const quick = Math.abs(dx) / Math.max(1, performance.now() - p.t) > 0.35;
      settle(dx || 0.01, !cancelled && Math.abs(dx) > TAP_MOVE && (quick || Math.abs(dx) > innerWidth * 0.22));
      return;
    }
    if (cancelled || dragId !== null || !p.b || Math.hypot(dx, dy) > TAP_MOVE * 1.6) return;
    tapSong(p.b);
  }
  document.addEventListener('pointerup', (e) => lift(e, false));
  document.addEventListener('pointercancel', (e) => lift(e, true));
  BT.holdButton($('stop'), () => { if (play) finish(play, true); BT.vibrate(30); });

  // 画面を閉じた・ほかのアプリへ行ったら とめる
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && play) finish(play, true); });

  BT.babyProof();
  BT.registerSW('../../sw.js');
  // 最初にさわったとき、がっきの音を先にほどいておく
  if (BT.soundOn()) {
    loadPack().catch(() => {});
    const warm = () => { document.removeEventListener('pointerdown', warm, true); INSTS.concat({ id: 'glock' }).forEach((s) => loadInst(s.id).catch(() => {})); };
    document.addEventListener('pointerdown', warm, true);
  }
})();
