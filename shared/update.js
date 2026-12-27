// アップデート（トップ画面だけで使う）
// 新しい版が見つかったら、ボタンを押さなくても すぐ入れる。そのあいだは画面いっぱいに進みぐあいを出し、さわっても何も起きないようにする。
// ・ダウンロードするのは sw.js。1つでも欠けたら何も変えないので、とちゅうで切れても いまの版のまま遊べる
// ・進みぐあいが届いてから画面をふさぐ。電波がないとき・止まったときは ふさがない（飛行機の中でも すぐ遊べる）
// ・おもちゃで遊んでいる間は出さない（裏でそろえて、トップにもどったときに切り替わる）
(function () {
  const sw = navigator.serviceWorker;
  const STALL_MS = 15000;      // これだけ進まなければ、あきらめて遊べるようにする（つづきは裏で）
  const LIMIT_MS = 120000;     // 電波がとても弱くて進みつづけるときも、ここまで
  const RELOAD_GAP_MS = 30000; // つづけて何度も読み込み直さない
  const main = document.querySelector('main');
  const nameDlg = document.getElementById('nameDlg');
  let box = null, shown = false, gaveUp = false, ending = false;
  let startAt = 0, movedAt = 0, best = 0, timer = null;

  function build() {
    const st = document.createElement('style');
    st.textContent = `
      .up { position: fixed; inset: 0; z-index: 1000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px;
        padding: 24px; text-align: center; touch-action: none; }
      .up[hidden] { display: none; }
      .up img { width: 132px; height: 132px; border-radius: 30px; animation: up-bob 1.2s ease-in-out infinite; }
      .up b { font-size: 21px; line-height: 1.5; }
      .up .bar { width: min(78vw, 320px); height: 26px; padding: 4px; border-radius: 999px; background: var(--cream); border: 2px solid var(--birch-dark); }
      .up .bar i { display: block; height: 100%; width: 100%; border-radius: 999px; overflow: hidden; position: relative; }
      .up .bar i::before { content: ""; position: absolute; inset: 0; border-radius: 999px; background: var(--paint-green);
        transform: translateX(calc((var(--p, 0) - 1) * 100%)); transition: transform .25s linear; }
      .up span { font-size: 17px; font-weight: 800; color: var(--walnut); min-height: 1.5em; }
      @keyframes up-bob { 50% { transform: translateY(-9px); } }
      @media (prefers-reduced-motion: reduce) { .up img { animation: none; } }`;
    document.head.appendChild(st);
    box = document.createElement('div');
    box.className = 'up wood'; box.id = 'updating'; box.hidden = true;
    box.innerHTML = '<img src="icons/hako-192.png" alt=""><b role="status"></b>' +
      '<div class="bar" role="progressbar" aria-label="アップデート" aria-valuemin="0" aria-valuemax="100"><i></i></div><span></span>';
    document.body.appendChild(box);
  }
  function paint(p, title, sub) {
    best = Math.max(best, p); // 進みぐあいは もどさない
    const pct = Math.floor(best * 100), bar = box.querySelector('.bar');
    bar.style.setProperty('--p', best); bar.setAttribute('aria-valuenow', pct);
    const b = box.querySelector('b'); if (b.textContent !== title) b.textContent = title;
    box.querySelector('span').textContent = sub == null ? pct + '%' : sub;
  }
  function show() {
    if (shown) return;
    if (!box) build();
    shown = true; best = 0;
    startAt = movedAt = Date.now();
    box.hidden = false;
    main.inert = true; // 下のボタンは、押しかけの長押しも ふくめて動かない
    BabyToys.keepAwake(true); // 画面が消えて止まらないように
    paint(0, 'アップデートちゅう');
    clearInterval(timer);
    timer = setInterval(() => {
      const now = Date.now();
      if (now - movedAt > STALL_MS || now - startAt > LIMIT_MS) fail();
    }, 1000);
  }
  function hide() {
    clearInterval(timer);
    shown = false; ending = false;
    box.hidden = true; main.inert = false;
    BabyToys.keepAwake(false);
  }
  function progress(p) {
    if (gaveUp || ending || nameDlg.open) return; // なまえを入れているとちゅうは ふさがない
    show();
    movedAt = Date.now();
    paint(p, 'アップデートちゅう');
  }
  function fail() {
    if (!shown || ending) return;
    gaveUp = true; ending = true; clearInterval(timer);
    paint(0, 'いまは アップデートできません', 'このまま あそべます');
    setTimeout(hide, 1800);
  }
  // 全部そろった。トップを読み込み直すと sw.js が新しい版に切り替える
  function finish() {
    if (nameDlg.open) { nameDlg.addEventListener('close', finish, { once: true }); return; }
    let last = 0;
    try { last = +sessionStorage.getItem('babytoys.reloadAt') || 0; } catch (e) { /* noop */ }
    if (Date.now() - last < RELOAD_GAP_MS) { if (shown) hide(); return; }
    try { sessionStorage.setItem('babytoys.reloadAt', Date.now()); } catch (e) { /* noop */ }
    if (!shown) { location.reload(); return; }
    ending = true; clearInterval(timer);
    paint(1, 'できました！');
    setTimeout(() => location.reload(), 700);
  }

  const watched = new WeakSet();
  function watch(w) {
    if (!w || watched.has(w)) return;
    watched.add(w);
    const check = () => {
      if (w.state === 'installing') return;
      w.removeEventListener('statechange', check);
      if (w.state === 'redundant') fail(); else finish();
    };
    w.addEventListener('statechange', check); check();
  }
  // 裏でそろえ終わって、まだ切り替えていない版があるか
  async function ready() {
    const keys = (await caches.keys()).filter((k) => k.startsWith('babytoys-'));
    for (const k of keys.slice(1)) if (await (await caches.open(k)).match('__complete')) return true;
    return false;
  }
  let reg = null;
  async function look() {
    if (!reg || shown || document.hidden) return;
    gaveUp = false;
    try {
      if (await ready()) { finish(); return; }
      await reg.update();
      watch(reg.installing);
    } catch (e) { /* 電波がない */ }
  }

  // 「アップデート」ボタン（長押し）。新しい版がなくても、念のため全部取り直す
  async function now() {
    if (shown) return;
    gaveUp = false;
    show();
    if (!reg || navigator.onLine === false) { fail(); return; }
    try {
      await reg.update();
      if (reg.installing) { watch(reg.installing); return; }
    } catch (e) { fail(); return; }
    const d = await BabyToys.askSW('refresh', LIMIT_MS);
    if (d && d.ok) finish(); else fail();
  }

  if (sw) {
    // controller がない＝はじめて入れるとき。見ている画面は もう最新なので、ふさがない
    sw.addEventListener('message', (e) => { if (sw.controller && e.data && e.data.type === 'progress') progress(e.data.p); });
    sw.startMessages();
    sw.ready.then((r) => {
      reg = r;
      reg.addEventListener('updatefound', () => watch(reg.installing));
      watch(reg.installing);
      // アプリを開いたままにしていても、もどってきたとき・電波がもどったときに たしかめる
      document.addEventListener('visibilitychange', () => { startAt = movedAt = Date.now(); look(); });
      window.addEventListener('online', look);
    });
  }
  window.BabyUpdate = { now };
})();
