// ころころ3D：コース（build.js）の中身を three.js の絵にする。
import * as THREE from '../../shared/vendor/three.min.js';
import { FRIENDS } from '../puzzle/friends.js';
import { D, GUTTER, L, R, gutter, sweep, PAINT, COLORS, WOOD, BIRCH, CREAM } from './build.js';

const INK = '#4a3a2c', HILLS = ['#a9c9a4', '#f0cf8e', '#a8cbd8', '#efb9a6', '#c9bfdf', '#bcd6a0'];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
function grain() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(120,80,40,${0.04 + (i * 37 % 10) / 110})`; g.lineWidth = 0.8 + i * 13 % 5 / 2; const y = i * 61 % 256; g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 256 * Math.PI * 2 + i) * 3); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const wood = grain(), mats = {}, geos = {};
const paint = (color, o) => mats[color + (o ? JSON.stringify(o) : '')] || (mats[color + (o ? JSON.stringify(o) : '')] = new THREE.MeshLambertMaterial({ color, map: o ? null : wood, ...o }));
const once = (key, make) => geos[key] || (geos[key] = make());
const boxGeo = (w, h, d, r = 0.06) => once(`b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`, () => new THREE.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)));
const ballGeo = (r) => once('s' + r, () => new THREE.SphereGeometry(r, r > 0.4 ? 28 : 14, r > 0.4 ? 20 : 10));
const rod = (r, h) => once(`c${r},${h.toFixed(2)}`, () => new THREE.CylinderGeometry(r, r, h, 14));
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };

// 玉：にこにこ顔（どちらから見ても 見えるように 4つ）
const faces = {};
function face(color) {
  if (faces[color]) return faces[color];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 512, 256);
  g.fillStyle = g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = 7;
  for (const x of [128, 384]) { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 20, 112, 7, 10, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(x, 124, 20, 0.4, Math.PI - 0.4); g.stroke(); }
  for (const y of [22, 234]) g.fillRect(0, y - 4, 512, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (faces[color] = new THREE.MeshLambertMaterial({ map: t }));
}

// 動かないものを 1つの絵にまとめる（描く回数がへって軽い）
class Pile {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  add(geo, color, matrix) {
    const at = this.p.length / 3, p = geo.attributes.position, n = geo.attributes.normal, c = new THREE.Color(color), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const a = v.clone(); if (matrix) v.applyMatrix4(matrix); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i); const flat = Math.abs(v.y) > 0.6; if (matrix) v.transformDirection(matrix); this.n.push(v.x, v.y, v.z);
      this.u.push(a.x * 0.22, (flat ? a.z : a.y) * 0.22); this.c.push(c.r, c.g, c.b);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.i.push(at + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) this.i.push(at + i);
  }
  mesh() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
    const m = new THREE.Mesh(g, pileMat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
  }
}
const pileMat = new THREE.MeshLambertMaterial({ map: wood, vertexColors: true, side: THREE.DoubleSide });
function sheet(pos, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const put = (at, rot) => M.compose(P.set(...at), rot ? Q.set(rot.x, rot.y, rot.z, rot.w) : Q.identity(), ONE);

// ---------- 乗りもの（進む向きは +x）----------
const RIDES = {
  car(g) { g.add(mesh(boxGeo(1.7, 0.42, 0.88, 0.14), paint(PAINT.red), 0, -0.06), mesh(boxGeo(0.95, 0.42, 0.78, 0.14), paint(CREAM), -0.1, 0.3)); wheels(g, [-0.5, 0.5]); },
  duck(g) { const b = mesh(ballGeo(0.5), paint(PAINT.yellow), -0.1, 0.02); b.scale.set(1.4, 0.8, 0.85); const h = mesh(ballGeo(0.36), paint(PAINT.yellow), 0.42, 0.55); const k = mesh(boxGeo(0.34, 0.12, 0.3), paint(PAINT.orange), 0.82, 0.5); g.add(b, h, k); for (const s of [-1, 1]) g.add(mesh(ballGeo(0.055), paint(INK, { map: null }), 0.66, 0.66, s * 0.2)); wheels(g, [-0.5, 0.4]); },
  train(g) { const t = mesh(rod(0.3, 1), paint(PAINT.teal), 0.25, 0.12); t.rotation.z = Math.PI / 2; g.add(t, mesh(boxGeo(1.7, 0.2, 0.86), paint(WOOD), 0, -0.18), mesh(boxGeo(0.6, 0.85, 0.84), paint(PAINT.blue), -0.52, 0.3), mesh(boxGeo(0.76, 0.12, 0.98), paint(PAINT.red), -0.52, 0.78), mesh(rod(0.11, 0.4), paint(PAINT.red), 0.5, 0.55)); wheels(g, [-0.5, 0, 0.5]); }
};
function wheels(g, xs) { g.wheels = []; for (const x of xs) for (const s of [-1, 1]) { const w = new THREE.Group(), t = mesh(once('tire', () => new THREE.CylinderGeometry(0.22, 0.22, 0.12, 18).rotateX(Math.PI / 2)), paint(INK, { map: null })), d = mesh(boxGeo(0.28, 0.08, 0.14, 0.02), paint(CREAM)); w.add(t, d); w.position.set(x, -0.19, s * 0.4); g.add(w); g.wheels.push(w); } }

// ---------- 絵だけの もの ----------
const DECO = {
  post(o, pile) { put([o.at[0], o.at[1] - o.h / 2, o.at[2]]); pile.add(rod(o.r, o.h), o.color || '#c99a62', M); if (o.top) { put([o.at[0], o.at[1] + 0.2, o.at[2]]); pile.add(ballGeo(0.5), PAINT.yellow, M); } },
  gantry(o, pile) {
    const [x, y, z] = o.at, h = o.y + 0.25; for (const s of [-1, 1]) { put([x, y + 0.25 - h / 2, z + s * o.d]); pile.add(rod(0.13, h), WOOD, M); }
    M.makeRotationX(Math.PI / 2).setPosition(x, y, z); pile.add(rod(0.09, o.d * 2 + 0.4), PAINT.orange, M);
  },
  bar(o, pile) { const a = o.rz * o.s; for (const s of [-1, 1]) { const x = o.at[0] + s * o.w / 2 * o.s, y = o.at[1] + 0.32 + s * o.w / 2 * o.rz, h = o.y + 0.32 + s * o.w / 2 * o.rz; put([x, y - h / 2, o.at[2] - 0.75]); pile.add(rod(0.12, h), WOOD, M); } M.makeRotationZ(a + Math.PI / 2).setPosition(o.at[0], o.at[1] + 0.26, o.at[2] - 0.75); pile.add(rod(0.1, o.w + 0.2), PAINT.teal, M); M.makeRotationZ(a + Math.PI / 2).setPosition(o.at[0], o.at[1] + 0.26, o.at[2]); pile.add(rod(0.06, o.w), WOOD, M); },
  wedge(o, pile) { put([o.at[0], o.at[1] - o.h / 2, o.at[2]]); pile.add(once('wedge' + o.h, () => new THREE.CylinderGeometry(0.12, 0.75, o.h, 4).rotateY(Math.PI / 4)), PAINT.blue, M); },
  ring(o, pile) { M.makeRotationY(Math.PI / 2).setPosition(...o.at); pile.add(once('ring', () => new THREE.TorusGeometry(o.r, 0.11, 12, 36)), o.color, M); const h = o.y - o.r; put([o.at[0], o.at[1] - o.r - h / 2, o.at[2]]); pile.add(rod(0.11, h), WOOD, M); }
};
const NAMES = Object.keys(FRIENDS);
const SHOW = { // ゴールで うごくもの
  surprise(o) {
    const g = new THREE.Group(), lid = new THREE.Group(), f = FRIENDS[NAMES[Math.floor(Math.random() * NAMES.length)]].make();
    g.add(mesh(boxGeo(2.6, 2.1, 2.4, 0.12), paint(o.color), 0, 1.05)); for (const s of [-1, 1]) g.add(mesh(boxGeo(0.4, 2.14, 2.46, 0.05), paint(CREAM), s * 0.0, 1.05));
    lid.position.set(0, 2.1, -1.2); lid.add(mesh(boxGeo(2.8, 0.3, 2.6, 0.1), paint(PAINT.yellow), 0, 0.1, 1.2)); f.position.set(0, 1, 0); f.visible = false; g.add(lid, f);
    g.move = (u) => { const k = Math.min(1, u * 3), s = 1 + Math.exp(-u * 3) * Math.sin(u * 14) * 0.35; lid.rotation.x = -k * 2; f.visible = u > 0; f.position.y = 1 + k * 2.3; f.scale.setScalar(1.55 * k * s || 0.01); f.rotation.z = Math.sin(u * 6) * 0.15; };
    return g;
  },
  rocket() {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(mesh(rod(1.3, 0.3), paint(BIRCH), 0, 0.15), b);
    b.add(mesh(once('hull', () => new THREE.CylinderGeometry(0.55, 0.72, 2.4, 24)), paint(CREAM), 0, 1.9), mesh(once('nose', () => new THREE.ConeGeometry(0.57, 1.1, 24)), paint(PAINT.red), 0, 3.6)); const w = mesh(once('pane', () => new THREE.CylinderGeometry(0.33, 0.33, 0.1, 24).rotateX(Math.PI / 2)), paint(PAINT.blue), 0, 2.25, 0.6); b.add(w);
    for (let i = 0; i < 4; i++) { const f = mesh(boxGeo(0.7, 0.9, 0.12), paint(PAINT.red)); f.position.set(Math.cos(i * Math.PI / 2 + 0.78) * 0.8, 0.95, Math.sin(i * Math.PI / 2 + 0.78) * 0.8); f.rotation.y = -(i * Math.PI / 2 + 0.78); b.add(f); }
    const fire = mesh(once('fire', () => new THREE.ConeGeometry(0.5, 1.6, 16).rotateX(Math.PI)), new THREE.MeshBasicMaterial({ color: '#ffb52e' }), 0, -0.1); fire.castShadow = false; fire.visible = false; b.add(fire);
    g.move = (u) => { fire.visible = u > 0; fire.scale.set(1, 0.8 + Math.sin(u * 60) * 0.25, 1); const q = Math.max(0, u - 0.5); b.position.set(u < 0.5 ? Math.sin(u * 90) * 0.05 : 0, q * q * 5, 0); };
    return g;
  }
};

// ---------- コースまるごと ----------
export function draw(c) {
  const root = new THREE.Group(), pile = new Pile(), live = [], shows = [], fresh = [];
  c.tiers.forEach((t) => { put([0, t.y - 7, t.k * D]); pile.add(new THREE.RoundedBoxGeometry(L + 8, 14, D, 3, 0.3), HILLS[(t.k + Math.abs(c.seed)) % HILLS.length], M); });
  const spots = c.rails.flatMap((r) => r.pts);
  for (const r of c.rails) {
    const a = gutter(GUTTER, r.lip), b = gutter(GUTTER + 0.1, r.lip).reverse(), ring = [...a, ...b, a[0]], m = sweep(r.pts, r.ups, ring), n = a.length, last = (r.pts.length - 1) * ring.length;
    for (let i = 0; i < n - 1; i++) for (const e of [0, last]) m.idx.push(e + i, e + i + 1, e + 2 * n - 1 - i, e + i + 1, e + 2 * n - 2 - i, e + 2 * n - 1 - i);
    pile.add(sheet(m.pos, m.idx), r.color);
    if (r.ups) continue;
    let run = 1.6;
    r.pts.forEach((p, i) => { // ところどころに 柱
      const q = r.pts[i + 1]; if (!q) return; const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      for (let d = 2.4 - run; d < len; d += 2.4) {
        const [x, y, z] = p.map((v, j) => v + (q[j] - v) * d / len), t = c.tiers[Math.max(0, Math.min(c.tiers.length - 1, Math.round(z / D)))], top = y - R - 0.15, h = top - t.y;
        if (h > 0.15 && !spots.some((s) => s[1] < y - 0.9 && s[1] > t.y - 0.2 && Math.hypot(s[0] - x, s[2] - z) < 0.95)) { put([x, top - h / 2, z]); pile.add(rod(0.13, h), '#c99a62', M); }
      }
      run = (run + len) % 2.4;
    });
  }
  for (const o of c.items) {
    if (o.hide) continue;
    if (DECO[o.kind]) { DECO[o.kind](o, pile); continue; }
    if (SHOW[o.kind]) { const g = SHOW[o.kind](o); g.position.set(...o.at); root.add(g); shows.push(g); continue; }
    if (o.kind === 'dish') { const g = sheet(o.pos, o.idx); put(o.at); pile.add(g, o.color, M); continue; }
    let m;
    if (o.still) {
      if (o.kind === 'drum') { m = new THREE.Group(); const h = o.size[1]; m.add(mesh(rod(0.95, h - 0.16), paint(o.color), 0, -0.08), mesh(rod(1, 0.16), paint(CREAM), 0, h / 2 - 0.08), mesh(rod(0.99, 0.12), paint(CREAM), 0, -h / 2 + 0.2)); }
      else if (o.kind === 'peg') m = mesh(once('peg', () => new THREE.CylinderGeometry(0.2, 0.2, 0.8, 16)), paint(o.color));
      else if (o.kind === 'button') m = mesh(boxGeo(...o.size, 0.16), paint(o.color));
      else if (o.glass) { m = mesh(boxGeo(...o.size, 0.03), paint('#ffffff', { map: null, transparent: true, opacity: 0.22, depthWrite: false })); m.castShadow = false; }
      else if (o.note == null && !o.flash && o.color !== PAINT.orange) { put(o.at, o.rot); pile.add(boxGeo(...o.size), o.color, M); continue; }
      else m = mesh(boxGeo(...o.size), paint(o.color));
      m.position.set(...o.at); if (o.rot) m.quaternion.set(o.rot.x, o.rot.y, o.rot.z, o.rot.w); m.userData.y = o.at[1]; root.add(m); live.push([o, m]); continue;
    }
    if (o.kind === 'ball') m = mesh(ballGeo(o.r), o.r > 0.4 ? face(o.color) : paint(o.color, { map: null }));
    else if (o.kind === 'ride') { m = new THREE.Group(); const g = new THREE.Group(); RIDES[o.ride](g); g.rotation.y = o.s > 0 ? 0 : Math.PI; m.add(g); m.userData.g = g; }
    else if (o.kind === 'bowl') { m = mesh(once('bowl', () => new THREE.LatheGeometry([[0, -0.8], [0.2, -0.8], [0.27, -0.45], [0.25, -0.1], [0.12, 0.25], [0.12, 0.38], [0.19, 0.58], [0.12, 0.76], [0, 0.8]].map(([x, y]) => new THREE.Vector2(x, y)), 20)), paint(o.color, { map: null })); m.add(mesh(once('stripe', () => new THREE.CylinderGeometry(0.175, 0.2, 0.09, 20)), paint(PAINT.red), 0, 0.2)); }
    else if (o.kind === 'pin') {
      m = new THREE.Group(); const cs = o.colors || [o.color];
      o.parts.forEach((q, i) => {
        const col = cs[i % cs.length], ball = q.length === 2, [x, y, z] = ball ? q[0] : q, w = mesh(ball ? ballGeo(q[1]) : boxGeo(q[3], q[4], q[5]), ball ? face(col) : paint(col), x * o.s, y, z); if (!ball) w.rotation.z = (q[6] || 0) * o.s; m.add(w);
      });
      if (o.hub) { const h = mesh(once('hub', () => new THREE.CylinderGeometry(0.5, 0.5, 0.86, 20).rotateX(Math.PI / 2)), paint(CREAM)); m.add(h); }
    } else m = mesh(boxGeo(...o.size), paint(o.color));
    root.add(m); live.push([o, m]);
  }
  // 木と お花（しかけの じゃまに ならないところだけ）
  let seed = Math.abs(c.seed) + 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const busy = [...spots, ...c.items.filter((o) => !o.hide).map((o) => o.at || [o.b[0], o.b[1], o.b[2]])];
  for (const t of c.tiers) for (let i = 0; i < 14; i++) {
    const x = (rnd() - 0.5) * (L + 7), z = t.k * D + (i % 2 ? -1.75 : 1.8) + (rnd() - 0.5) * 0.4, tree = i % 2 === 1; if (busy.some((b) => Math.abs(b[2] - z) < 3.5 && Math.hypot(b[0] - x, (b[2] - z)) < (tree ? 1.5 : 1.1))) continue;
    busy.push([x, t.y, z]);
    if (tree) { const h = 1.3 + rnd() * 0.9, col = ['#7fae78', '#94bd7c', '#6fa08a'][i % 3]; put([x, t.y + 0.3, z]); pile.add(rod(0.12, 0.6), '#b58a5a', M); M.makeScale(1, h / 1.6, 1).setPosition(x, t.y + 0.5 + h / 2, z); pile.add(once('tree', () => new THREE.ConeGeometry(0.62, 1.6, 18)), col, M); }
    else { const col = [PAINT.red, PAINT.yellow, CREAM, PAINT.pink][i / 2 % 4]; for (let k = 0; k < 5; k++) { put([x + Math.cos(k * 1.257) * 0.17, t.y + 0.08, z + Math.sin(k * 1.257) * 0.17]); pile.add(once('petal', () => new THREE.SphereGeometry(0.12, 8, 6)), col, M); } put([x, t.y + 0.12, z]); pile.add(once('petal'), PAINT.orange, M); }
  }
  root.add(pile.mesh());
  return {
    root,
    // f：ひとつ前と いまの 間（0〜1）
    update(f) {
      for (const [o, m] of live) {
        if (o.still) {
          if (o.gone != null) m.visible = false;
          else if (o.flash || o.note != null) { const u = o.flashAt == null ? 9 : c.t - o.flashAt, k = Math.exp(-u * 9) * Math.cos(u * 30); m.scale.set(1 + k * 0.08, 1 - k * 0.18, 1 + k * 0.08); }
          else if (o.kind === 'button') m.scale.x = o.onhit ? 1 : 0.5;
          continue;
        }
        if (o.live === false && m.userData.set) continue; m.userData.set = true;
        const a = o.a, b = o.b; m.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
        m.quaternion.set(a[3], a[4], a[5], a[6]).slerp(Q.set(b[3], b[4], b[5], b[6]), f);
        if (m.userData.g) { const x = m.position.x * o.s; for (const w of m.userData.g.wheels) w.rotation.z = -x / 0.22; }
      }
      const u = c.goalAt == null ? 0 : c.t - c.goalAt; for (const s of shows) s.move(u);
    },
    free() { root.traverse((m) => { if (m.material === pileMat) m.geometry.dispose(); }); root.removeFromParent(); }
  };
}
export { COLORS };
