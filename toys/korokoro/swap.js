// ころころ：右上のボタンで 2D と 3D を切り替える（../korokoro3d/ と いっしょに使う）。
// 子どもが さわっても連鎖の途中で変わらないように、もどるボタンと同じく 長押しでだけ動く。
// えらんだほうを覚えておき、つぎに トップから開いたときも そちらが出る
(function () {
  const KEY = 'babytoys.korokoro', BT = window.BabyToys, in3D = /korokoro3d/.test(location.pathname);
  const b = document.createElement('div'); b.id = 'swap'; b.className = 'bt-hold'; b.setAttribute('role', 'button');
  b.setAttribute('aria-label', in3D ? '2Dに きりかえる' : '3Dに きりかえる'); b.textContent = in3D ? '2D' : '3D';
  const tip = document.createElement('div'); tip.id = 'swapTip'; tip.textContent = 'ながおしで きりかえ';
  const st = document.createElement('style');
  st.textContent = '#swap{position:fixed!important;top:calc(env(safe-area-inset-top) + 8px);right:8px;z-index:10;width:48px;height:48px;border-radius:50%;font-size:18px;font-weight:900;line-height:48px;text-align:center;color:var(--ink);background:var(--cream);box-shadow:0 3px 0 var(--birch-dark)}' +
    '#swap::after{background:conic-gradient(var(--paint-red) calc(var(--bt-p,0)*1turn),transparent 0)!important}' +
    '#swapTip{position:fixed;top:calc(env(safe-area-inset-top) + 64px);right:8px;z-index:10;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700;color:var(--ink);background:var(--cream);pointer-events:none;opacity:0;transition:opacity .2s}#swapTip.on{opacity:1}';
  document.head.appendChild(st); document.body.append(b, tip);
  let timer = 0;
  BT.holdButton(b, () => {
    try { localStorage.setItem(KEY, in3D ? '2d' : '3d'); } catch (e) { /* noop */ }
    location.replace(new URL(in3D ? '../korokoro/' : '../korokoro3d/', location.href).href);
  }, { loose: true, onTap: () => { tip.className = 'on'; clearTimeout(timer); timer = setTimeout(() => { tip.className = ''; }, 1500); } });
})();
