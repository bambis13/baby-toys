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

  function registerSW(path) {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(path).catch(() => {});
      });
    }
  }

  window.BabyToys = { load, save, DEFAULTS, babyProof, vibrate, keepAwake, registerSW };
})();
