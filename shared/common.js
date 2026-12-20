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

  window.BabyToys = { load, save, DEFAULTS, babyProof, vibrate, keepAwake, registerSW, update, version };
})();
