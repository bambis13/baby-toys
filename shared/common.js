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
    animalLook: 'emoji', // どうぶつタッチの見た目：'emoji'（えもじ）か 'photo'（しゃしん）
    mirrorCamera: true  // かがみの カメラボタン（自撮り）を出すか
  };

  // 音を1つ鳴らすたびに読むので、中身が変わったときだけ ほどきなおす。返すのは写し（書きかえても save するまで効かない）
  let savedText = null, saved = {};
  function load() {
    try {
      const text = localStorage.getItem(KEY) || '{}';
      if (text !== savedText) { saved = JSON.parse(text); savedText = text; }
    } catch (e) { saved = {}; savedText = null; }
    return Object.assign({}, DEFAULTS, saved);
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 空きがない・保存できない設定のとき */ }
  }

  // 赤ちゃんがピンチズームや長押しメニューで迷子にならないように
  function babyProof() {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1 && e.cancelable) e.preventDefault();
    }, { passive: false });
    // iPhone は リンクや絵を長押しすると つまんで動かせてしまう
    document.addEventListener('dragstart', (e) => e.preventDefault());
  }

  function vibrate(pattern) {
    const s = load();
    if (s.vibrate && navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (e) { /* noop */ }
    }
  }

  // 画面が消えないようにする（対応ブラウザのみ）。
  // iPhone は はじめの1回を「タップの中」でしか受け付けないので、__wantAwake の間は 指が離れるたびに たしかめる
  let wakeLock = null, askingLock = false;
  async function keepAwake(on) {
    window.__wantAwake = !!on;
    if (!on) {
      const w = wakeLock; wakeLock = null;
      if (w) { try { await w.release(); } catch (e) { /* noop */ } }
      return;
    }
    if (!('wakeLock' in navigator) || wakeLock || askingLock || document.hidden) return;
    askingLock = true;
    try {
      const w = await navigator.wakeLock.request('screen');
      if (window.__wantAwake) {
        wakeLock = w;
        w.addEventListener('release', () => { if (wakeLock === w) wakeLock = null; });
      } else await w.release(); // 頼んでいる間に いらなくなった
    } catch (e) { /* noop */ }
    askingLock = false;
  }
  const stayAwake = () => { if (window.__wantAwake && !wakeLock) keepAwake(true); };
  document.addEventListener('visibilitychange', stayAwake);
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, stayAwake, true));

  // 新しい版は sw.js が裏でそろえ、次にトップ画面を開いたときに切り替わる（遊んでいる途中では切り替わらない）
  function registerSW(path) {
    if (!('serviceWorker' in navigator)) return;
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

  // 最新版を取りにいく。取れたら true を返す（トップを読み込み直すと切り替わる。オフラインなら何も壊さず false）
  async function update() {
    if (!('serviceWorker' in navigator)) return false;
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        const w = reg.installing || reg.waiting;
        // 新しい版があれば、全部そろうのを待つ
        if (w) {
          return await new Promise((r) => {
            const check = () => { if (w.state !== 'installing') r(w.state !== 'redundant'); };
            w.addEventListener('statechange', check); check();
            setTimeout(() => r(false), 30000);
          });
        }
      }
    } catch (e) { return false; }
    // 版数が同じでも、念のため中身を取り直す
    const d = await askSW('refresh', 20000);
    return !!(d && d.ok);
  }


  // ---------- スワイプで抜けないようにする ----------
  // ・戻るジェスチャー（iPhoneの左端スワイプ、Androidの戻る）を打ち消す
  // ・引っ張って更新／ページのスクロールを止める
  // ・「もどる」リンク（href="../../"）は長押しでだけ動く（おとな用）。
  //   リンクのままだと、長押しでブラウザの「リンクをコピー」などのメニューが先に出て戻れないので、href を外してただのボタンにする
  const HOLD_MS = 1200;
  function lockNavigation() {
    const st = document.createElement('style');
    st.textContent = 'html,body{overscroll-behavior:none;overflow:hidden;touch-action:manipulation}' +
      '.bt-hold{position:relative;touch-action:none;cursor:pointer;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}' +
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
    // iPhone は 30秒に100回をこえると例外を出し、ほかの履歴の操作まで失敗するので、連打でも30秒に50回までにする。
    let lastPush = 0;
    function push() {
      try { history.pushState({ btGuard: Date.now() }, '', location.href); } catch (e) { /* noop */ }
    }
    function pushOnTap() {
      const now = Date.now();
      if (now - lastPush < 600) return;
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
      a.removeAttribute('href');
      a.setAttribute('role', 'button');
      a.classList.add('bt-hold');
      holdButton(a, () => location.replace(new URL(href, location.href).href), { loose: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lockNavigation);
  else lockNavigation();

  // ---------- おとな用ボタン（長押しでだけ動く）----------
  // 子どもは雑にタップするので、設定系のボタンは「1本指で・ほぼ動かさず・HOLD_MS 押しつづけた」ときだけ動かす。
  // ・押している間は要素の CSS 変数 --bt-p が 0→1 に増える（見た目は各ページで付ける）
  // ・2本目の指が触れる／指がずれる／離す と取り消し（手のひらでべたっと押しても動かない）
  // ・ふつうのタップでは onTap（ヒントを出すなど）だけ呼ぶ
  // ・loose: true（もどるボタン用）なら、ほかの指や 指のずれでは取り消さない。子どもが画面をさわったままでも おとなが戻れるように
  function holdButton(el, onDone, opts) {
    opts = opts || {};
    const ms = opts.ms || HOLD_MS, loose = !!opts.loose;
    let timer = null, raf = null, t0 = 0, id = null, x0 = 0, y0 = 0, done = false;
    const touching = new Set();
    // 長押しで画面が変わっても、離した指のクリックが 下にあった別のボタンに落ちないようにする
    const eatClick = () => {
      const eat = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
      const off = () => {
        window.removeEventListener('click', eat, true);
        window.removeEventListener('pointerdown', off, true);
        window.removeEventListener('pointerup', end, true);
        window.removeEventListener('pointercancel', end, true);
      };
      const end = () => setTimeout(off, 400);
      window.addEventListener('click', eat, true);
      window.addEventListener('pointerdown', off, true); // 次に押しなおしたタップは ふつうに効く
      window.addEventListener('pointerup', end, true);
      window.addEventListener('pointercancel', end, true);
    };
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
    // isPrimary は「ほかに触れている指がない」しるし。離れた知らせが届かなかった指が残っていたら ここで捨てる（残ると二度と長押しできない）
    const add = (e) => {
      if (e.isPrimary) touching.clear();
      touching.add(e.pointerId);
      if (!loose && id !== null) stop();
    };
    const del = (e) => { touching.delete(e.pointerId); };
    document.addEventListener('pointerdown', add, true);
    ['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, del, true));

    el.addEventListener('click', (e) => e.preventDefault());
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (loose) stop();
      else if (touching.size > 1) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; done = false;
      try { el.setPointerCapture(id); } catch (err) { /* noop */ }
      el.classList.add('bt-holding');
      t0 = performance.now(); step();
      timer = setTimeout(() => { done = true; stop(); eatClick(); onDone(); }, ms);
    });
    el.addEventListener('pointermove', (e) => {
      if (!loose && e.pointerId === id && Math.hypot(e.clientX - x0, e.clientY - y0) > 14) stop();
    });
    el.addEventListener('pointerup', (e) => {
      if (e.pointerId !== id) return;
      const short = !done && timer !== null;
      stop();
      if (short && opts.onTap) opts.onTap();
    });
    el.addEventListener('pointercancel', (e) => { if (e.pointerId === id) stop(); });
    el.addEventListener('lostpointercapture', (e) => { if (e.pointerId === id) stop(); });
  }

  // ---------- おと（全おもちゃ共通）----------
  // トップ画面の「おと あり／なし」（settings.sound）に従う。なしのときは何も鳴らさない。
  // 音はすべて端末内で作る（音声ファイルなし・オフラインでOK）。
  function soundOn() { return !!load().sound; }
  // いま鳴らしてよいか。画面を消した・ほかのアプリへ行ったあとに、残っていた予定の音が鳴らないようにする
  const audible = () => !document.hidden && soundOn();
  function setSound(on) { const s = load(); s.sound = !!on; save(s); }

  let actx = null;
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { actx = new AC(); } catch (e) { actx = null; } }
    }
    // iPhone は 電話・Siri・アラームなどのあと 'interrupted' になる。ここで起こさないと、開き直すまで音が出ない
    if (actx && actx.state !== 'running') { try { Promise.resolve(actx.resume()).catch(() => {}); } catch (e) { /* noop */ } }
    return actx;
  }
  // freq は数値か [開始, 終了]（なめらかに変わる）
  function tone(freq, start, dur, vol, type) {
    if (!audible()) return;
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
  // しゃっ・さーっ などの息のような音。もとの雑音は1回だけ作り、毎回ちがうところから使う
  let hiss = null;
  function noise(start, dur, vol, freq) {
    if (!audible()) return;
    const a = audio(); if (!a) return;
    if (!hiss) {
      hiss = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = a.createBufferSource(); src.buffer = hiss; src.loop = true;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 2500; f.Q.value = 0.8;
    const g = a.createGain();
    const t = a.currentTime + (start || 0);
    const v = (vol == null ? 0.2 : vol) * load().volume;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t, Math.random() * 2); src.stop(t + dur + 0.05);
  }
  // ---------- 本物の音（録音ファイル）----------
  // shared/sounds/<名前>.mp3 を Web Audio で鳴らす。読み込めなければ fallback（合成音）を鳴らす。
  // 一度読んだ音はメモリに置いておく（Service Worker がキャッシュするのでオフラインでも鳴る）。
  const SOUND_BASE = (function () {
    try { return new URL('sounds/', document.currentScript.src).href; } catch (e) { return '../../shared/sounds/'; }
  })();
  const buffers = {};   // name -> AudioBuffer | Promise
  function preload(names) {
    const a = audio(); if (!a) return;
    (Array.isArray(names) ? names : [names]).forEach((name) => {
      if (buffers[name]) return;
      buffers[name] = fetch(SOUND_BASE + name + '.mp3')
        .then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
        .then((ab) => new Promise((res, rej) => a.decodeAudioData(ab, res, rej)))
        .then((buf) => { buffers[name] = buf; return buf; })
        .catch(() => { delete buffers[name]; return null; });
    });
  }
  // opts: { vol, rate, fallback（読めなかったときの関数）, maxDur, onend（鳴り終わった・鳴らせなかったときに1回） }  鳴らした長さ（秒）を返す（不明なら0）
  let playing = [], playToken = 0;
  function play(name, opts) {
    opts = opts || {};
    let ended = false;
    const end = () => { if (ended) return; ended = true; if (opts.onend) opts.onend(); };
    const a = audible() ? audio() : null;
    if (!a) { setTimeout(end, 0); return 0; }
    const start = (buf) => {
      const src = a.createBufferSource(); src.buffer = buf;
      if (opts.rate) src.playbackRate.value = opts.rate;
      const g = a.createGain();
      const v = (opts.vol == null ? 0.9 : opts.vol) * load().volume;
      const t = a.currentTime;
      const dur = Math.min(buf.duration / (opts.rate || 1), opts.maxDur || 99);
      g.gain.setValueAtTime(v, t);
      g.gain.setValueAtTime(v, t + Math.max(0, dur - 0.25));
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      src.connect(g).connect(a.destination);
      src.start(t); src.stop(t + dur + 0.05);
      playing.push(src); src.onended = () => { playing = playing.filter((x) => x !== src); end(); };
      setTimeout(end, dur * 1000 + 1000); // 音が出せない状態でも先へ進む
      // 同時に鳴りすぎてうるさくならないように、古いものから止める
      while (playing.length > 3) { try { playing.shift().stop(); } catch (e) { /* noop */ } }
      return dur;
    };
    const b = buffers[name];
    if (b && !(b instanceof Promise)) return start(b);
    if (!b) preload(name);
    const p = buffers[name];
    if (p instanceof Promise) {
      // まだ読み込み中：読めたらすぐ鳴らす。読めなければ合成音
      const token = playToken; // 読んでいる間に止められたら（hush）鳴らさない
      p.then((buf) => { if (token !== playToken || !audible()) { end(); return; } if (buf) start(buf); else { if (opts.fallback) opts.fallback(); end(); } });
    } else { if (opts.fallback) opts.fallback(); setTimeout(end, 0); }
    return 0;
  }
  function stopAll() { playToken++; playing.forEach((s) => { try { s.stop(); } catch (e) { /* noop */ } }); playing = []; }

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
  function sfx(name) { if (SFX[name]) SFX[name](); }

  // ---------- こえ（録音ずみのセリフ：VOICEVOX 春日部つむぎ）----------
  // shared/voice/<パック名>.bin に、おもちゃごとのセリフがまとまっている（作り方は tools/voice/）。
  // 形は [見出しの長さ uint32][見出し JSON {セリフ: [位置, 長さ]}][mp3 …]。mp3 は話すときに1文ずつ展開するので軽い。
  const VOICE_BASE = new URL('../voice/', SOUND_BASE).href;
  // この形のファイルを読む（おんがくの band.bin も同じ形）。part([位置, 長さ]) で1つぶんの mp3 を取り出す
  async function readPack(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url);
    const ab = await r.arrayBuffer(), n = new DataView(ab).getUint32(0, true), base = 4 + n;
    return { index: JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), part: ([at, len]) => ab.slice(base + at, base + at + len) };
  }
  const packs = {};      // パック名 -> Promise<{ index, part } | null>
  let packName = null;   // いま使うパック
  let voiceToken = 0, voiceSrc = null;
  function loadPack(name) {
    if (!packs[name]) {
      packs[name] = readPack(VOICE_BASE + name + '.bin').catch(() => { delete packs[name]; return null; });
    }
    return packs[name];
  }
  // このあと say() で使うパックを決めて、先に読んでおく
  function useVoice(name) { packName = name; if (soundOn()) loadPack(name); }
  function stopVoice() {
    voiceToken++;
    if (voiceSrc) { try { voiceSrc.stop(); } catch (e) { /* noop */ } voiceSrc = null; }
  }
  // 録音ずみの声で話す。話し終わったら true、とちゅうで止められたら null、録音がなければ false
  async function sayRecorded(text, rate) {
    stopVoice();
    const token = voiceToken;
    const a = audio();
    const pack = a && packName ? await loadPack(packName) : null;
    if (token !== voiceToken) return null;
    const at = pack && pack.index[text];
    if (!at) return false;
    let buf;
    try {
      buf = await new Promise((res, rej) => a.decodeAudioData(pack.part(at), res, rej));
    } catch (e) { return token === voiceToken ? false : null; }
    if (token !== voiceToken) return null;
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf;
    src.playbackRate.value = rate || 1;
    g.gain.value = Math.min(1, load().volume * 1.3);
    src.connect(g).connect(a.destination);
    voiceSrc = src;
    src.start();
    await new Promise((res) => {
      src.onended = res;
      setTimeout(res, buf.duration / (rate || 1) * 1000 + 1000); // 音が出せない状態でも先へ進む
    });
    if (token !== voiceToken) return null;
    voiceSrc = null;
    return true;
  }

  // 読み上げ（端末の日本語の声）。録音がないセリフだけで使う。声がない端末では何もしない。
  // ロボットっぽさを減らすために：
  //  ・端末にある日本語の声から、いちばん自然な声（Premium/Enhanced、Siri、Google、Edgeの Natural など）を選ぶ
  //  ・声を高くしすぎない（高くするほど機械っぽく聞こえるので、各おもちゃの pitch はゆるめて使う）
  //  ・ひらがなだけだとアクセントが変になりやすいので、読み上げ用に漢字へ直す（READINGS）
  const synth = window.speechSynthesis;
  function voiceScore(v) {
    const n = (v.name || '') + ' ' + (v.voiceURI || '');
    let s = 0;
    if (/premium|プレミアム/i.test(n)) s += 60;
    else if (/enhanced|拡張|高品質/i.test(n)) s += 50;
    if (/natural|neural|ニューラル/i.test(n)) s += 55; // Edge の「Microsoft Nanami Online (Natural)」など
    if (/siri/i.test(n)) s += 45;
    if (/google/i.test(n)) s += 35;                    // Android/Chrome の「Google 日本語」
    if (/kyoko|o-ren|otoya|hattori|nanami|keita|mayu|aoi/i.test(n)) s += 10;
    if (/compact|コンパクト|eloquence|espeak/i.test(n)) s -= 40;
    if (/^ja[-_]jp/i.test(v.lang || '')) s += 5;
    // ネットが必要な声はオフラインでは話せないので、つながっていないときは後ろへ
    if (!v.localService && navigator.onLine === false) s -= 200;
    if (v.localService) s += 2;
    return s;
  }
  function jaVoices() {
    if (!synth) return [];
    return synth.getVoices().filter((v) => /^ja/i.test(v.lang))
      .sort((a, b) => voiceScore(b) - voiceScore(a));
  }
  const jaVoice = () => jaVoices()[0] || null;
  // おもちゃごとの pitch（0.6〜2）を、自然に聞こえる幅（だいたい 0.9〜1.25）へ寄せる
  function naturalPitch(p) {
    p = p || 1;
    return Math.max(0.88, Math.min(1.25, 1 + (p - 1) * 0.3));
  }
  function naturalRate(r) {
    r = r || 1;
    return Math.max(0.8, Math.min(1.1, 0.97 + (r - 1) * 0.5));
  }
  // 読み上げ用のよみかえ（表示はそのまま、声だけ自然なアクセントにする）
  const READINGS = [
    ['しょうぼうしゃ', '消防車'], ['きゅうきゅうしゃ', '救急車'], ['しんかんせん', '新幹線'],
    ['ひこうき', '飛行機'], ['でんしゃ', '電車'], ['ききゅう', '気球'], ['へりこぷたー', 'ヘリコプター'],
    ['ぱとかー', 'パトカー'], ['ろけっと', 'ロケット'], ['ばす', 'バス'], ['くるま', '車'],
    ['ぱれーど', 'パレード'], ['おともだち', 'お友達'],
    ['らいおん', 'ライオン'], ['ぺんぎん', 'ペンギン'], ['にわとり', 'ニワトリ'], ['ひよこ', 'ヒヨコ'],
    ['いぬ', '犬'], ['ねこ', '猫'], ['ぞう', '象'], ['かえる', 'カエル'], ['さかな', '魚'], ['ぶた', '豚'],
    ['うし', '牛'], ['ひつじ', '羊'], ['さる', '猿'], ['うさぎ', 'ウサギ'], ['くま', '熊']
  ];
  // 単語として出てくるとき（前後が文の区切り）だけ直す
  function readable(text) {
    let t = String(text);
    READINGS.forEach(([k, v]) => {
      t = t.replace(new RegExp('(^|[\\s、。！？!?「」])' + k + '(?=$|[\\s、。！？!?「」]|さん|ちゃん|くん|だよ|です|の|が|は|も)', 'g'), '$1' + v);
    });
    return t;
  }
  try { synth && synth.getVoices(); } catch (e) { /* noop */ } // 声の一覧を先に読み込ませておく
  function sayDevice(text, opts) {
    const voice = synth && jaVoice();
    if (!voice) { if (opts.onend) opts.onend(); return; }
    try {
      const u = new SpeechSynthesisUtterance(readable(text));
      u.lang = 'ja-JP'; u.voice = voice;
      u.pitch = naturalPitch(opts.pitch); u.rate = naturalRate(opts.rate); u.volume = load().volume;
      if (opts.onend) { u.onend = opts.onend; u.onerror = opts.onend; }
      synth.speak(u);
    } catch (e) { /* noop */ }
  }
  // 話す。前の声は止める。useVoice() のパックに録音があればその声、なければ端末の声。
  // opts: { voiceRate（録音の声の高さと速さ。1 がそのまま）, pitch, rate（端末の声用）, onend（話し終わったとき） }
  function say(text, opts) {
    opts = opts || {};
    if (!audible() || !text) return;
    if (synth) synth.cancel();
    sayRecorded(text, opts.voiceRate).then((done) => {
      if (done === false) sayDevice(text, opts);
      else if (done && opts.onend) opts.onend();
    });
  }
  function hush() { stopVoice(); try { synth && synth.cancel(); } catch (e) { /* noop */ } stopAll(); }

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
    soundOn, setSound, holdButton, tone, noise, sfx, say, hush, useVoice,
    naturalRate, audio, play, preload, readPack };
})();
