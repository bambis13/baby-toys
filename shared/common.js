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

  window.BabyToys = { load, save, DEFAULTS, babyProof, vibrate, keepAwake, registerSW, update, version };
})();
