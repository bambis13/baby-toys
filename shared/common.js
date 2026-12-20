// おもちゃ共通の設定・ユーティリティ
// どのおもちゃも「音なし」で楽しめることを前提にする。
(function () {
  const KEY = 'babytoys.settings.v1';
  const DEFAULTS = {
    childName: '',      // ひらがな推奨（読み上げ用）
    sound: true,        // false = 完全に音なし（見た目と振動だけ）
    volume: 0.6,        // 0〜1（iOSの読み上げには効かない）
    ringtone: false,    // 着信音（初期値オフ：画面と振動だけで着信）
    vibrate: true,
    autoCall: true,     // 待ち受け画面で放っておくと電話がかかってくる
    voiceURI: ''
  };

  function load() {
    try {
      return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }
  function save(s) {
    localStorage.setItem(KEY, JSON.stringify(s));
  }

  // 赤ちゃんがピンチズームや長押しメニューで迷子にならないように
  function babyProof() {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  }

  function vibrate(pattern) {
    const s = load();
    if (s.vibrate && navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) { /* noop */ }
    }
  }

  // 画面が消えないようにする（対応ブラウザのみ）
  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!on && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch (e) { /* noop */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && window.__wantAwake) keepAwake(true);
  });

  // reloadOnUpdate: 新しい版が入ったらすぐ読み込み直す（遊んでいる途中で切り替わらないよう、トップ画面だけで使う）
  function registerSW(path, opts) {
    if (!('serviceWorker' in navigator)) return;
    const hadController = !!navigator.serviceWorker.controller;
    if (opts && opts.reloadOnUpdate) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !reloaded) { reloaded = true; location.reload(); }
      });
    }
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(path).then((reg) => reg.update()).catch(() => {});
    });
  }

  function askSW(msg, timeoutMs) {
    return new Promise((resolve) => {
      const ctl = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (!ctl) { resolve(null); return; }
      const ch = new MessageChannel();
      const t = setTimeout(() => resolve(null), timeoutMs || 3000);
      ch.port1.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
      ctl.postMessage(msg, [ch.port2]);
    });
  }
  function version() { return askSW('version').then((d) => (d && d.version) || ''); }

  // 最新版を取りにいく。取れたときだけ入れ替えて true を返す（オフラインなら何も壊さず false）
  async function update() {
    if (!('serviceWorker' in navigator)) return false;
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        const w = reg.installing || reg.waiting;
        if (w) {
          await new Promise((r) => {
            const done = () => (w.state === 'activated' || w.state === 'redundant') && r();
            w.addEventListener('statechange', done); done();
            setTimeout(r, 8000);
          });
        }
      }
    } catch (e) { return false; }
    const d = await askSW('refresh', 20000);
    return !!(d && d.ok);
  }


  // ---------- スワイプで抜けないようにする ----------
  // ・戻るジェスチャー（iPhoneの左端スワイプ、Androidの戻る）を打ち消す
  // ・引っ張って更新／ページのスクロールを止める
  // ・「もどる」リンク（href="../../"）は長押しでだけ動く（おとな用）
  const HOLD_MS = 1200;
  function lockNavigation() {
    const st = document.createElement('style');
    st.textContent = 'html,body{overscroll-behavior:none;overflow:hidden;touch-action:manipulation}' +
      '.bt-hold{position:relative}' +
      '.bt-hold::after{content:"";position:absolute;inset:-4px;border-radius:50%;pointer-events:none;' +
      'background:conic-gradient(rgba(255,255,255,.85) calc(var(--bt-p,0)*1turn),transparent 0);' +
      '-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));' +
      'mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px))}';
    document.head.appendChild(st);

    // ページ移動は履歴に残さない（location.replace）。戻る先がそもそも無ければ、スワイプしても戻れない。
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.classList.contains('bt-hold') || a.target) return;
      const url = new URL(a.getAttribute('href'), location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      location.replace(url.href);
    }, true);

    // さらに、戻る履歴に「見えない1ページ」を積んでおく。
    // Android/Chromeは「指でタップしている間に積んだ履歴」しか戻るの対象にしないので、
    // タップのたびに1枚ずつ積み増す（たくさん触るほど、たくさんスワイプしないと抜けない）。
    let lastPush = 0;
    function push() {
      try { history.pushState({ btGuard: Date.now() }, '', location.href); } catch (e) { /* noop */ }
    }
    function pushOnTap() {
      const now = Date.now();
      if (now - lastPush < 150) return; // 1回のタップで何枚も積まない
      lastPush = now;
      push();
    }
    window.addEventListener('popstate', push);
    ['touchend', 'pointerup', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, pushOnTap, true));
    push();

    // Chrome 120以降：Androidの戻るジェスチャーを直接受け止める
    if ('CloseWatcher' in window) {
      const arm = () => {
        try {
          const w = new CloseWatcher();
          w.oncancel = (e) => e.preventDefault();
          w.onclose = () => setTimeout(arm, 0);
        } catch (e) { /* noop */ }
      };
      arm();
    }

    // 長押しで戻る
    document.querySelectorAll('a[href="../../"], a[href="../"]').forEach((a) => {
      const href = a.getAttribute('href');
      a.classList.add('bt-hold');
      let timer = null, raf = null, t0 = 0;
      const stop = () => {
        clearTimeout(timer); cancelAnimationFrame(raf); timer = null;
        a.style.setProperty('--bt-p', 0);
      };
      const step = () => {
        a.style.setProperty('--bt-p', Math.min(1, (performance.now() - t0) / HOLD_MS));
        raf = requestAnimationFrame(step);
      };
      a.addEventListener('click', (e) => e.preventDefault());
      a.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        stop(); t0 = performance.now(); step();
        timer = setTimeout(() => { stop(); location.replace(new URL(href, location.href).href); }, HOLD_MS);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => a.addEventListener(ev, stop));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lockNavigation);
  else lockNavigation();

  // ---------- おとな用ボタン（長押しでだけ動く）----------
  // 子どもは雑にタップするので、設定系のボタンは「1本指で・ほぼ動かさず・HOLD_MS 押しつづけた」ときだけ動かす。
  // ・押している間は要素の CSS 変数 --bt-p が 0→1 に増える（見た目は各ページで付ける）
  // ・2本目の指が触れる／指がずれる／離す と取り消し（手のひらでべたっと押しても動かない）
  // ・ふつうのタップでは onTap（ヒントを出すなど）だけ呼ぶ
  function holdButton(el, onDone, opts) {
    opts = opts || {};
    const ms = opts.ms || HOLD_MS;
    let timer = null, raf = null, t0 = 0, id = null, x0 = 0, y0 = 0, done = false;
    const touching = new Set();
    const stop = () => {
      clearTimeout(timer); cancelAnimationFrame(raf); timer = null; id = null;
      el.style.setProperty('--bt-p', 0);
      el.classList.remove('bt-holding');
    };
    const step = () => {
      el.style.setProperty('--bt-p', Math.min(1, (performance.now() - t0) / ms));
      raf = requestAnimationFrame(step);
    };
    // 画面のどこかに他の指があるかを数える（ボタン外の指も含む）
    const add = (e) => touching.add(e.pointerId);
    const del = (e) => { touching.delete(e.pointerId); };
    document.addEventListener('pointerdown', add, true);
    ['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, del, true));
    document.addEventListener('pointerdown', (e) => { if (id !== null && e.pointerId !== id) stop(); }, true);

    el.addEventListener('click', (e) => e.preventDefault());
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (touching.size > 1 || id !== null) { stop(); return; }
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; done = false;
      try { el.setPointerCapture(id); } catch (err) { /* noop */ }
      el.classList.add('bt-holding');
      t0 = performance.now(); step();
      timer = setTimeout(() => { done = true; stop(); onDone(); }, ms);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId === id && Math.hypot(e.clientX - x0, e.clientY - y0) > 14) stop();
    });
    el.addEventListener('pointerup', (e) => {
      if (e.pointerId !== id) return;
      const short = !done && timer !== null;
      stop();
      if (short && opts.onTap) opts.onTap();
    });
    el.addEventListener('pointercancel', stop);
    el.addEventListener('lostpointercapture', (e) => { if (e.pointerId === id) stop(); });
  }

  // ---------- おと（全おもちゃ共通）----------
  // トップ画面の「おと あり／なし」（settings.sound）に従う。なしのときは何も鳴らさない。
  // 音はすべて端末内で作る（音声ファイルなし・オフラインでOK）。
  function soundOn() { return !!load().sound; }
  function setSound(on) { const s = load(); s.sound = !!on; save(s); }

  let actx = null;
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { actx = new AC(); } catch (e) { actx = null; } }
    }
    if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) { /* noop */ } }
    return actx;
  }
  // freq は数値か [開始, 終了]（なめらかに変わる）
  function tone(freq, start, dur, vol, type) {
    if (!soundOn()) return;
    const a = audio(); if (!a) return;
    const o = a.createOscillator(); const g = a.createGain();
    const t = a.currentTime + (start || 0);
    o.type = type || 'sine';
    if (Array.isArray(freq)) {
      o.frequency.setValueAtTime(freq[0], t);
      o.frequency.exponentialRampToValueAtTime(freq[1], t + dur);
    } else o.frequency.setValueAtTime(freq, t);
    const v = (vol == null ? 0.25 : vol) * load().volume;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  // しゃっ・さーっ などの息のような音
  function noise(start, dur, vol, freq) {
    if (!soundOn()) return;
    const a = audio(); if (!a) return;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 2500; f.Q.value = 0.8;
    const g = a.createGain();
    const t = a.currentTime + (start || 0);
    const v = (vol == null ? 0.2 : vol) * load().volume;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t); src.stop(t + dur + 0.05);
  }
  const SFX = {
    pop:     () => tone([420, 980], 0, 0.14, 0.3),
    tap:     () => tone(880, 0, 0.08, 0.15, 'triangle'),
    boing:   () => { tone([180, 520], 0, 0.18, 0.28); tone([520, 260], 0.16, 0.22, 0.2); },
    chime:   () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.09, 0.45, 0.16, 'triangle')),
    sparkle: () => [1568, 2093, 1760, 2349].forEach((f, i) => tone(f, i * 0.06, 0.25, 0.08, 'sine')),
    fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, i === 5 ? 0.6 : 0.2, 0.2, 'triangle')),
    swish:   () => noise(0, 0.35, 0.18, 1800),
    brush:   () => noise(0, 0.12, 0.12, 4000),
    down:    () => tone([660, 330], 0, 0.25, 0.15, 'triangle'),
    horn:    () => { tone(392, 0, 0.18, 0.12, 'square'); tone(392, 0.24, 0.3, 0.12, 'square'); },
    siren:   () => { tone([660, 880], 0, 0.4, 0.1, 'triangle'); tone([880, 660], 0.4, 0.4, 0.1, 'triangle'); },
    whistle: () => { tone(988, 0, 0.25, 0.12, 'sine'); tone(1175, 0.25, 0.5, 0.12, 'sine'); },
    zoom:    () => tone([200, 700], 0, 0.6, 0.12, 'sawtooth'),
  };
  function sfx(name) { if (soundOn() && SFX[name]) SFX[name](); }

  // 読み上げ（端末の日本語の声）。声がない端末では何もしない。
  const synth = window.speechSynthesis;
  function jaVoice() {
    if (!synth) return null;
    const vs = synth.getVoices().filter((v) => /^ja/i.test(v.lang));
    vs.sort((a, b) => (b.localService - a.localService));
    const uri = load().voiceURI;
    return vs.find((v) => v.voiceURI === uri) || vs[0] || null;
  }
  try { synth && synth.getVoices(); } catch (e) { /* noop */ } // 声の一覧を先に読み込ませておく
  // opts: { pitch, rate, queue }  queue=false（初期値）なら前の読み上げを止めてから話す
  function say(text, opts) {
    opts = opts || {};
    if (!soundOn() || !synth || !text) return;
    const voice = jaVoice();
    try {
      if (!opts.queue) synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP'; if (voice) u.voice = voice;
      u.pitch = opts.pitch || 1.2; u.rate = opts.rate || 0.95; u.volume = load().volume;
      synth.speak(u);
    } catch (e) { /* noop */ }
  }
  function hush() { try { synth && synth.cancel(); } catch (e) { /* noop */ } }

  // iPhoneは「タップの中」で一度音を出さないと鳴らないので、最初のタップで準備する
  let unlocked = false;
  function unlock() {
    if (!soundOn()) return;
    audio();
    if (unlocked || !synth) return;
    unlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { /* noop */ }
  }
  ['pointerdown', 'touchend', 'click'].forEach((ev) => document.addEventListener(ev, unlock, true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hush(); });

  window.BabyToys = { load, save, DEFAULTS, babyProof, vibrate, keepAwake, registerSW, update, version,
    soundOn, setSound, holdButton, tone, noise, sfx, say, hush };
})();
