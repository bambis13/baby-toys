// かがみで とった しゃしんの置き場所。この端末のブラウザの中（IndexedDB）だけに置き、外には送らない。
// 小さい絵（thumb）と もとの絵を分けて持ち、一覧では小さい方だけを読む（軽い）。
window.MirrorPhotos = (function () {
  const MAX = 100;       // これより ふえたら、連写で とった似たものから 1まいずつ へらす
  let opening = null;
  function open() {
    if (!opening) {
      opening = new Promise((ok, ng) => {
        const r = indexedDB.open('babytoys-photos', 1);
        r.onupgradeneeded = () => {
          r.result.createObjectStore('list', { keyPath: 'id' });   // { id（とった時刻）, thumb, saved（写真アプリへ出したか） }
          r.result.createObjectStore('full');                      // id -> もとの絵
        };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => ng(r.error);
      });
      opening.catch(() => { opening = null; });
    }
    return opening;
  }
  // work(list, full) が返した要求の結果を返す。書きこみは 全部おわってから
  async function run(mode, work) {
    const db = await open();
    return new Promise((ok, ng) => {
      const t = db.transaction(['list', 'full'], mode);
      const req = work(t.objectStore('list'), t.objectStore('full'));
      t.oncomplete = () => ok(req && req.result);
      t.onerror = t.onabort = () => ng(t.error);
    });
  }
  const list = () => run('readonly', (l) => l.getAll());           // 古い順
  const count = () => run('readonly', (l) => l.count());
  const get = (id) => run('readonly', (l, f) => f.get(id));
  const restore = (item, full) => run('readwrite', (l, f) => { l.put(item); f.put(full, item.id); });   // 消したものを もどす
  const remove = (id) => run('readwrite', (l, f) => { l.delete(id); f.delete(id); });
  async function mark(id, saved) {
    const p = await run('readonly', (l) => l.get(id));
    if (p) await run('readwrite', (l) => { l.put(Object.assign(p, { saved })); });
  }
  async function add(full, thumb) {
    const id = Date.now();
    await run('readwrite', (l, f) => { l.put({ id, thumb, saved: false }); f.put(full, id); });
    const all = await list();
    while (all.length > MAX) {
      // 前後の しゃしんとの間が いちばん短いもの（＝連写）を消す。写真アプリへ出したものがあれば そちらから。いま とったものは消さない
      const old = all.slice(0, -1), pool = old.some((p) => p.saved) ? old.filter((p) => p.saved) : old;
      const gap = (p) => { const i = all.indexOf(p); return all[i + 1].id - (i ? all[i - 1].id : -Infinity); };
      const drop = pool.reduce((a, b) => (gap(b) < gap(a) ? b : a));
      await remove(drop.id);
      all.splice(all.indexOf(drop), 1);
    }
    return id;
  }
  return { add, list, count, get, remove, restore, mark };
})();
