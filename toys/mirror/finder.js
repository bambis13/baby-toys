// カメラの映像から顔をさがす。端末の中だけで計算し、映像はどこにも送らず、保存もしない。
// 中身は shared/vendor/face/（約230KB。WebAssembly が動く端末なら何でもよく、GPUは使わない）。
//
// const find = await FaceFinder.load();
// find(draw, W, H) … 画面の座標（W×H）で、見つけた顔を最大2つ返す。
//   draw(ctx) は「画面に見えているとおりの映像」を W×H の大きさで描く関数。
//   顔は { el, er, nose, mouth }（それぞれ [x, y]。el は画面の左にある目）と、同じ顔なら変わらない slot（0 か 1）。
window.FaceFinder = (function () {
  const BASE = new URL('../../shared/vendor/face/', document.currentScript.src).href;
  const N = 128, MAX = 2;
  const FOUND = 0.72, KEEP = 0.5;                       // 新しく見つけたとみなす点数／追いかけ続ける点数
  // だれもいないときの さがし方 [傾き, 見る広さ]。スマホが横や逆さまでも、少し遠くても見つかるよう、順ぐりに変える
  const SCANS = [[0, 1], [0.8, 1], [0, 0.5], [-0.8, 1], [1.57, 1], [0, 1], [-1.57, 1], [0, 0.5], [3.14, 1]];
  const SCAN_EVERY = 8;                                 // 1人を追いかけている間に、2人目をさがす間隔

  // 128bit の命令がつかえる端末だけ速い版を使う（iOS 16.4 より前などは base）
  const SIMD_TEST = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);

  // 候補の並び：16×16 のマスに2つずつ、8×8 のマスに6つずつ
  const anchors = [];
  [[16, 2], [8, 6]].forEach(([n, k]) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let i = 0; i < k; i++) anchors.push([(x + 0.5) / n * N, (y + 0.5) / n * N]);
  });

  async function load() {
    const get = (f) => fetch(BASE + f).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
    const [code, weights] = await Promise.all([get(WebAssembly.validate(SIMD_TEST) ? 'simd.wasm' : 'base.wasm'), get('weights.bin')]);
    const net = (await WebAssembly.instantiate(code)).instance.exports;
    const mem = net.memory.buffer;
    new Uint8Array(mem, net.weights(), weights.byteLength).set(new Uint8Array(weights));
    net.init();
    const input = new Float32Array(mem, net.input(), N * N * 3);
    const score = new Float32Array(mem, net.score(), 896);
    const box = new Float32Array(mem, net.box(), 896 * 16);

    const cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const ctx = cv.getContext('2d', { willReadFrequently: true });

    // 画面の (cx, cy) を中心に、一辺 size の四角を ang だけ傾けて見る。見つけた顔を画面の座標で返す
    function look(draw, cx, cy, size, ang, min) {
      const k = N / size;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, N, N);
      ctx.translate(N / 2, N / 2); ctx.rotate(-ang); ctx.scale(k, k); ctx.translate(-cx, -cy);
      draw(ctx);
      const px = ctx.getImageData(0, 0, N, N).data;
      for (let i = 0, j = 0; i < px.length; i += 4) {
        input[j++] = px[i] / 127.5 - 1; input[j++] = px[i + 1] / 127.5 - 1; input[j++] = px[i + 2] / 127.5 - 1;
      }
      net.run();

      const hits = [];
      const need = Math.log(min / (1 - min));
      for (let i = 0; i < 896; i++) if (score[i] > need) hits.push(i);
      hits.sort((a, b) => score[b] - score[a]);
      const c = Math.cos(ang) / k, s = Math.sin(ang) / k;
      const out = [];
      while (hits.length && out.length < MAX) {
        // いちばん点の高い候補と、それに重なる候補をならして1つにする（ならすと ふるえにくい）
        const best = rect(hits[0]), top = score[hits[0]];
        const p = new Float32Array(8);
        let sum = 0;
        for (let h = hits.length - 1; h >= 0; h--) {
          const i = hits[h];
          if (overlap(best, rect(i)) < 0.3) continue;
          const w = 1 / (1 + Math.exp(-score[i]));
          for (let q = 0; q < 8; q++) p[q] += w * (box[i * 16 + 4 + q] + anchors[i][q & 1]);
          sum += w;
          hits.splice(h, 1);
        }
        const at = (q) => {
          const x = p[q * 2] / sum - N / 2, y = p[q * 2 + 1] / sum - N / 2;
          return [cx + x * c - y * s, cy + x * s + y * c];
        };
        out.push({ el: at(0), er: at(1), nose: at(2), mouth: at(3), score: top });
      }
      return out;
    }
    function rect(i) {
      const x = box[i * 16] + anchors[i][0], y = box[i * 16 + 1] + anchors[i][1], w = box[i * 16 + 2] / 2, h = box[i * 16 + 3] / 2;
      return [x - w, y - h, x + w, y + h];
    }
    function overlap(a, b) {
      const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
      if (w <= 0 || h <= 0) return 0;
      const area = (r) => (r[2] - r[0]) * (r[3] - r[1]);
      return w * h / (area(a) + area(b) - w * h);
    }

    let tracks = [];   // いま追いかけている顔
    let count = 0, scan = 0;
    const mid = (f) => [(f.el[0] + f.er[0] + f.mouth[0]) / 3, (f.el[1] + f.er[1] + f.mouth[1]) / 3];
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const span = (f) => Math.max(dist(f.el, f.er), dist([(f.el[0] + f.er[0]) / 2, (f.el[1] + f.er[1]) / 2], f.mouth));
    const same = (a, b) => dist(mid(a), mid(b)) < Math.max(span(a), span(b)) * 1.1;

    const tilt = (f) => Math.atan2(f.er[1] - f.el[1], f.er[0] - f.el[0]);
    // 顔 f のまわりだけを ang だけ傾けて見なおす
    function near(draw, f, ang) {
      const c = mid(f);
      return look(draw, c[0], c[1], span(f) * 5, ang, KEEP).sort((a, b) => dist(mid(a), c) - dist(mid(b), c))[0];
    }

    return function find(draw, W, H) {
      // 追いかけている顔は、そのまわりだけを顔の傾きに合わせて見る（細かく見えて、傾いていても見失わない）
      const next = [];
      for (const t of tracks) {
        const got = near(draw, t, tilt(t));
        if (!got || !next.every((n) => !same(n, got))) continue;
        next.push(Object.assign(got, { slot: t.slot }));
      }
      tracks = next;
      count++;
      if (!tracks.length || (tracks.length < MAX && count % SCAN_EVERY === 0)) {
        const [ang, zoom] = tracks.length ? SCANS[0] : SCANS[scan++ % SCANS.length];
        for (const hit of look(draw, W / 2, H / 2, Math.max(W, H) * zoom, ang, FOUND)) {
          // 上下さかさまに見まちがえることがあるので、近くで両方の向きから見て、顔らしい方をとる
          const up = tilt(hit), a = near(draw, hit, up), b = near(draw, hit, up + Math.PI);
          const f = a && b ? (b.score > a.score ? b : a) : a || b;
          if (!f || tracks.length >= MAX || tracks.some((t) => same(t, f))) continue;
          f.slot = tracks.some((t) => t.slot === 0) ? 1 : 0;
          tracks.push(f);
        }
      }
      return tracks;
    };
  }
  return { load };
})();
