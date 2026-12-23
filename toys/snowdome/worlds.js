// スノードームの なかの せかい。three.js の かんたんな形（球・円すい・円柱）を組み合わせた、木のおもちゃ風の人形。
// どの部品も「地面が y=0、正面が +z」で作り、build() が { group, hero, pops, bumps } を返す。
//   hero  … まんなかの子（タップや ふったときに はねる）
//   pops  … さわると ゆれる まわりのもの（hero もふくむ）
//   bumps … 雪がつもる 球 [{ x, y, z, r, owner }]（座標はドームの中心が原点）
import * as THREE from '../../shared/vendor/three.min.js';

export const GROUND = -0.98;   // 地面の高さ（ドームの中心が 0）
export const groundAt = (r2) => GROUND - 0.05 * r2; // 中心から外へ なだらかに さがる

const mats = {};
export function paint(color, opts) {
  const key = color + JSON.stringify(opts || '');
  return mats[key] || (mats[key] = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.72 }, opts)));
}
const CREAM = '#fbf4e6', INK = '#4a3a2c', RED = '#cf5f4a', YELLOW = '#e4b14a', BLUE = '#4f80ab', GREEN = '#6e9c68',
  ORANGE = '#dc8a4f', PINK = '#e2a09c', WALNUT = '#8a6a4b';

function add(parent, geo, color, x, y, z, opts) {
  const m = new THREE.Mesh(geo, typeof color === 'string' ? paint(color) : color);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (opts && opts.s) m.scale.set(...opts.s);
  if (opts && opts.r) m.rotation.set(...opts.r);
  parent.add(m); return m;
}
const BALL = new THREE.SphereGeometry(1, 26, 18);
const ball = (p, r, color, x, y, z, s = [1, 1, 1], rot) => add(p, BALL, color, x, y, z, { s: s.map((v) => v * r), r: rot });
const tube = (p, r1, r2, h, color, x, y, z, rot) => add(p, new THREE.CylinderGeometry(r1, r2, h, 28), color, x, y, z, { r: rot });
const cone = (p, r, h, color, x, y, z, rot) => add(p, new THREE.ConeGeometry(r, h, 32), color, x, y, z, { r: rot });
const ringOf = (p, r, t, color, x, y, z, rot) => add(p, new THREE.TorusGeometry(r, t, 14, 40), color, x, y, z, { r: rot || [Math.PI / 2, 0, 0] });
const box = (p, w, h, d, color, x, y, z, rot, round = 0.03) => add(p, new THREE.RoundedBoxGeometry(w, h, d, 3, round), color, x, y, z, { r: rot });

// 顔。目は まばたきできるように g.userData.eyes に入れる
function face(g, { y, z, dx, r = 0.042, cheek = true, cy = 0.1, cx = 1.6, cz = 0.03 }) {
  const eyes = new THREE.Group(); eyes.position.set(0, y, z); g.add(eyes);
  for (const s of [-1, 1]) {
    ball(eyes, r, paint(INK, { roughness: 0.25 }), s * dx, 0, 0);
    ball(eyes, r * 0.3, CREAM, s * dx + r * 0.35, r * 0.4, r * 0.85);
    if (cheek) ball(g, r * 1.4, PINK, s * dx * cx, y - cy, z - cz, [1, 0.75, 0.35], [0, s * 0.5, 0]);
  }
  g.userData.eyes = eyes;
}
function smile(g, y, z, w = 0.075, tilt = 0) {
  add(g, new THREE.TorusGeometry(w, 0.014, 8, 20, Math.PI * 0.8), INK, 0, y, z, { r: [tilt, 0, Math.PI * 1.1] });
}

function fir(h = 1, decorate) {
  const g = new THREE.Group();
  tube(g, 0.07 * h, 0.08 * h, 0.24 * h, WALNUT, 0, 0.1 * h, 0);
  [[0.42, 0.52, 0.42], [0.33, 0.46, 0.7], [0.23, 0.4, 0.97]].forEach(([r, k, y]) => {
    cone(g, r * h, k * h, GREEN, 0, y * h, 0);
    cone(g, r * h * 0.62, k * h * 0.6, CREAM, 0, (y + k * 0.215) * h, 0); // 上にのった雪
  });
  if (decorate) {
    const cols = [RED, YELLOW, BLUE, '#d98c86'];
    [[0.4, 0.2, 7], [0.315, 0.51, 6], [0.215, 0.8, 5]].forEach(([r, y, n], k) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + k * 0.5, c = cols[(i + k) % 4];
        ball(g, 0.045 * h, paint(c, { emissive: c, emissiveIntensity: 0.45, roughness: 0.3 }), Math.sin(a) * r * h, y * h, Math.cos(a) * r * h);
      }
    });
    const st = add(g, starGeo(0.15 * h, 0.05), paint(YELLOW, { emissive: YELLOW, emissiveIntensity: 0.5 }), 0, 1.25 * h, 0);
    st.castShadow = false;
  }
  return g;
}
export function starGeo(r, depth) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, q = i % 2 ? r * 0.5 : r;
    s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: r * 0.13, bevelThickness: r * 0.1, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -depth / 2); return g;
}
function scarf(g, r, y, color, squash = 1) {
  const t = ringOf(g, r, 0.065, color, 0, y, 0); t.scale.set(1, squash, 1.1);
  box(g, 0.13, 0.3, 0.055, color, r * 0.55, y - 0.16, r * 0.92 * squash, [-0.12, 0.35, 0.12]);
}

// ---------- にんぎょう ----------
function snowman() {
  const g = new THREE.Group();
  ball(g, 0.46, CREAM, 0, 0.4, 0, [1, 0.94, 1]); ball(g, 0.34, CREAM, 0, 1.02, 0);
  scarf(g, 0.27, 0.77, RED);
  tube(g, 0.33, 0.33, 0.05, BLUE, 0, 1.27, 0); tube(g, 0.21, 0.23, 0.32, BLUE, 0, 1.44, 0); tube(g, 0.236, 0.24, 0.08, YELLOW, 0, 1.34, 0);
  cone(g, 0.055, 0.28, ORANGE, 0, 1.01, 0.44, [Math.PI / 2, 0, 0]);
  face(g, { y: 1.1, z: 0.315, dx: 0.12, cx: 1.55, cy: 0.13, cz: 0.02 }); smile(g, 0.93, 0.325, 0.085, 0.2);
  [0.58, 0.4].forEach((y) => ball(g, 0.042, INK, 0, y, y > 0.5 ? 0.425 : 0.457));
  for (const s of [-1, 1]) {
    tube(g, 0.022, 0.03, 0.5, WALNUT, s * 0.6, 0.72, 0, [0, 0, -s * 0.95]);
    tube(g, 0.016, 0.02, 0.16, WALNUT, s * 0.75, 0.9, 0, [0, 0, -s * 0.2]);
  }
  return g;
}
function bear() {
  const g = new THREE.Group(), B = '#b08763', L = '#e3c7a8';
  ball(g, 0.42, B, 0, 0.4, 0, [1, 1, 0.9]); ball(g, 0.3, L, 0, 0.36, 0.17, [0.9, 1, 0.8]);
  for (const s of [-1, 1]) {
    ball(g, 0.17, B, s * 0.27, 0.13, 0.3, [0.9, 0.85, 1.3]); ball(g, 0.1, L, s * 0.27, 0.14, 0.49, [1, 1, 0.4]);
    ball(g, 0.13, B, s * 0.4, 0.5, 0.1, [0.85, 1.7, 0.85], [-0.3, 0, s * 0.45]);
    ball(g, 0.14, B, s * 0.31, 1.27, 0, [1, 1, 0.7]); ball(g, 0.085, L, s * 0.31, 1.27, 0.07, [1, 1, 0.5]);
  }
  ball(g, 0.42, B, 0, 1.02, 0, [1.05, 0.93, 0.95]); ball(g, 0.18, L, 0, 0.92, 0.33, [1.1, 0.85, 0.8]);
  ball(g, 0.055, INK, 0, 0.99, 0.475, [1.25, 0.85, 0.7]); smile(g, 0.905, 0.468, 0.055);
  face(g, { y: 1.07, z: 0.36, dx: 0.165, cx: 1.6, cy: 0.12, cz: 0.045 });
  scarf(g, 0.3, 0.7, GREEN);
  const hat = new THREE.Group(); hat.position.set(0.03, 1.34, -0.02); hat.rotation.z = -0.2; g.add(hat);
  cone(hat, 0.25, 0.42, RED, 0, 0.2, 0); ringOf(hat, 0.24, 0.065, CREAM, 0, 0.01, 0); ball(hat, 0.085, CREAM, 0, 0.42, 0);
  return g;
}
function penguin(body = '#3f5468', neck = YELLOW) {
  const g = new THREE.Group();
  ball(g, 0.46, body, 0, 0.62, 0, [0.95, 1.3, 0.9]);
  ball(g, 0.38, CREAM, 0, 0.5, 0.115, [0.9, 1.18, 0.84]);
  for (const s of [-1, 1]) {
    ball(g, 0.18, CREAM, s * 0.12, 0.93, 0.225, [0.95, 1, 0.72]);
    ball(g, 0.13, body, s * 0.45, 0.6, 0, [0.5, 2.3, 1], [0, 0, s * 0.38]);
    ball(g, 0.14, ORANGE, s * 0.18, 0.05, 0.22, [1, 0.38, 1.35]);
  }
  cone(g, 0.075, 0.17, ORANGE, 0, 0.88, 0.42, [Math.PI / 2, 0, 0]);
  face(g, { y: 0.96, z: 0.345, dx: 0.12, cx: 1.7, cy: 0.09, cz: 0.055 });
  if (neck) scarf(g, 0.41, 0.74, neck, 0.98);
  return g;
}
function house() {
  const g = new THREE.Group(), LIT = paint('#f0cc72', { emissive: '#f0b84a', emissiveIntensity: 0.6 });
  box(g, 1.0, 0.78, 0.8, RED, 0, 0.38, 0, undefined, 0.05);
  const tri = new THREE.Shape(); tri.moveTo(-0.5, 0); tri.lineTo(0.5, 0); tri.lineTo(0, 0.5); tri.closePath();
  const gable = new THREE.ExtrudeGeometry(tri, { depth: 0.76, bevelEnabled: false }); gable.translate(0, 0, -0.38);
  add(g, gable, RED, 0, 0.74, 0);
  for (const s of [-1, 1]) box(g, 0.86, 0.15, 1.0, CREAM, s * 0.29, 0.99, 0, [0, 0, -s * 0.785], 0.07); // 雪のつもった屋根
  box(g, 0.16, 0.42, 0.16, WALNUT, 0.3, 1.2, -0.12); box(g, 0.22, 0.09, 0.22, CREAM, 0.3, 1.43, -0.12, undefined, 0.04);
  box(g, 0.27, 0.42, 0.06, BLUE, 0, 0.22, 0.4, undefined, 0.028); ball(g, 0.024, YELLOW, 0.08, 0.22, 0.44);
  add(g, new THREE.CylinderGeometry(0.12, 0.12, 0.05, 28), LIT, 0, 0.88, 0.39, { r: [Math.PI / 2, 0, 0] });
  const win = (x, y, z, ry) => {
    const w = new THREE.Group(); w.position.set(x, y, z); w.rotation.y = ry; g.add(w);
    box(w, 0.24, 0.24, 0.05, LIT, 0, 0, 0, undefined, 0.02);
    box(w, 0.025, 0.24, 0.03, WALNUT, 0, 0, 0.025, undefined, 0.01); box(w, 0.24, 0.025, 0.03, WALNUT, 0, 0, 0.025, undefined, 0.01);
    box(w, 0.28, 0.05, 0.09, CREAM, 0, -0.13, 0.02, undefined, 0.02);
  };
  win(-0.32, 0.42, 0.4, 0); win(0.32, 0.42, 0.4, 0); win(-0.5, 0.42, 0, -Math.PI / 2); win(0.5, 0.42, 0, Math.PI / 2); win(0, 0.42, -0.4, Math.PI);
  return g;
}
function rabbit() {
  const g = new THREE.Group(), W = '#f1e6d6';
  ball(g, 0.38, CREAM, 0, 0.38, 0, [1, 1.02, 0.92]); ball(g, 0.38, CREAM, 0, 0.93, 0.02, [1.08, 0.94, 0.95]);
  for (const s of [-1, 1]) {
    ball(g, 0.12, CREAM, s * 0.17, 1.48, -0.02, [0.95, 2.9, 0.6], [0, 0, -s * 0.14]);
    ball(g, 0.075, '#eab6b8', s * 0.17, 1.47, 0.04, [0.85, 3.4, 0.35], [0, 0, -s * 0.14]);
    ball(g, 0.15, W, s * 0.21, 0.09, 0.24, [0.85, 0.6, 1.4]);
    ball(g, 0.09, W, s * 0.16, 0.47, 0.32, [0.9, 1.5, 0.8], [-0.4, 0, -s * 0.4]);
  }
  ball(g, 0.13, W, 0, 0.26, -0.37);
  ball(g, 0.035, '#d98c86', 0, 0.9, 0.385, [1.3, 0.9, 0.7]); smile(g, 0.86, 0.372, 0.045);
  face(g, { y: 0.98, z: 0.335, dx: 0.155, cx: 1.6, cy: 0.1, cz: 0.045 });
  return g;
}
function cherry() {
  const g = new THREE.Group();
  tube(g, 0.07, 0.12, 0.75, WALNUT, 0, 0.35, 0, [0, 0, 0.06]);
  tube(g, 0.035, 0.05, 0.4, WALNUT, 0.14, 0.72, 0, [0, 0, -0.7]);
  [[0, 1.12, 0, 0.36], [-0.3, 0.92, 0.05, 0.27], [0.32, 0.95, 0.04, 0.27], [0.04, 0.92, 0.26, 0.26], [0, 0.94, -0.26, 0.27]]
    .forEach(([x, y, z, r], i) => ball(g, r, i % 2 ? '#eebfc1' : '#e5a9ae', x, y, z));
  return g;
}
const rock = (g, r, h, color, x, z, ry) => {
  const y = groundAt(x * x + z * z) - 0.08;
  add(g, new THREE.ConeGeometry(r, h, 5), paint(color, { flatShading: true }), x, y + h / 2, z, { r: [0, ry, 0] });
  add(g, new THREE.ConeGeometry(r * 0.46, h * 0.45, 5), paint(CREAM, { flatShading: true }), x, y + h * 0.79, z, { r: [0, ry, 0] });
};

// ---------- かるくする ----------
// 部品（球や円すい）を1つずつ描くと おそいので、いっしょに動くものは1つの形に まとめる。
// 色は頂点に焼きこみ、光るもの（まど・かざり）だけ べつの材質に分ける。目は まばたきするので まとめない。
const PLAIN = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
const LIT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
// 光る色も頂点の色をつかう（emissive は ふつう材質で1色だけなので、頂点の色を かける）
LIT.emissive.set('#ffffff'); LIT.emissiveIntensity = 0.55;
LIT.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
};
function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), eyes = root.userData.eyes, parts = { plain: [], lit: [], sky: [] };
  const walk = (o) => {
    if (o === eyes) { bake(o); return; }
    if (o.isMesh) parts[o.userData.noShadow ? 'sky' : o.material.emissiveIntensity && o.material.emissive.getHex() ? 'lit' : 'plain'].push(o);
    o.children.forEach(walk);
  };
  root.children.slice().forEach(walk);
  root.children.slice().forEach((o) => { if (o !== eyes) root.remove(o); });
  for (const name in parts) {
    if (!parts[name].length) continue;
    const pos = [], nor = [], col = [];
    for (const m of parts[name]) {
      const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      if (m.material.flatShading) q.computeVertexNormals();
      q.applyMatrix4(m.matrixWorld.clone().premultiply(inv));
      const P = q.attributes.position.array, n = q.attributes.normal.array, c = m.material.color;
      for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(n[i]); }
      for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, name === 'plain' ? PLAIN : LIT);
    mesh.castShadow = mesh.receiveShadow = name !== 'sky'; root.add(mesh);
  }
  return root;
}

// ---------- せかい ----------
// place：[もの, x, z, 大きさ, 向き]
function build(place, extra) {
  const group = new THREE.Group(), pops = [], bumps = [];
  place.forEach(([obj, x, z, k, ry, bs], i) => {
    const y = groundAt(x * x + z * z) - 0.02;
    bake(obj);
    obj.position.set(x, y, z); obj.scale.setScalar(k); obj.rotation.y = ry || 0;
    obj.userData.base = { y, k, ry: ry || 0 };
    obj.userData.hero = i === 0;
    group.add(obj); pops.push(obj);
    (bs || []).forEach(([by, r]) => bumps.push({ x, y: y + by * k, z, r: r * k, owner: obj }));
  });
  if (extra) { const e = new THREE.Group(); extra(e); group.add(bake(e)); }
  return { group, hero: pops[0], pops, bumps };
}
const glow = (g, r, color, x, y, z) => {
  const m = ball(g, r, paint(color, { emissive: color, emissiveIntensity: 1 }), x, y, z); m.userData.noShadow = true;
};
const FIR_BUMPS = [[0.45, 0.3], [0.85, 0.2]];

export const WORLDS = [
  { name: 'ゆきだるま！', paint: RED, sky: ['#7ea9c6', '#c9dee8'], ground: '#f3f1ea', flake: 'snow', colors: ['#ffffff', '#fffaf0', '#eef4f6'],
    make: () => build([
      [snowman(), 0.02, 0.2, 1.04, 0, [[0.4, 0.46], [1.05, 0.36]]],
      [fir(), -0.85, -0.35, 0.95, 0, FIR_BUMPS], [fir(), 0.86, -0.3, 0.75, 1, FIR_BUMPS], [fir(), 0.2, -0.95, 0.85, 2, FIR_BUMPS],
    ], (g) => glow(g, 0.17, '#f6e2a8', 0.75, 0.85, -0.95)) },
  { name: 'くまさん！', paint: GREEN, sky: ['#34506f', '#7894b0'], ground: '#e9eeee', flake: 'snow', colors: ['#ffffff', '#fffaf0', '#f3dfa6'],
    make: () => build([
      [bear(), -0.42, 0.32, 0.98, 0.18, [[0.4, 0.42], [1.05, 0.43]]],
      [fir(1, true), 0.55, -0.2, 1.42, 0.2, FIR_BUMPS], [fir(), -0.75, -0.7, 0.7, 1, FIR_BUMPS],
    ], (g) => {
      glow(g, 0.15, '#f6e2a8', -0.8, 0.95, -0.85);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4, y = 0.05 + (i * 0.37) % 1.35, r = Math.sqrt(1.58 * 1.58 - y * y);
        glow(g, 0.012 + (i % 3) * 0.006, '#fbeec4', Math.sin(a) * r, y, Math.cos(a) * r);
      }
    }) },
  { name: 'ぺんぎん！', paint: BLUE, sky: ['#6aa5b0', '#cfe6e6'], ground: '#eff5f3', flake: 'snow', colors: ['#ffffff', '#ffffff', '#e3f0f2'],
    make: () => build([
      [penguin(), -0.28, 0.25, 1.06, 0.12, [[0.6, 0.45], [0.82, 0.42]]],
      [penguin('#8d9aa6', RED), 0.62, 0.42, 0.6, -0.3, [[0.6, 0.45], [0.82, 0.42]]],
    ], (g) => { rock(g, 0.5, 1.15, '#a9cbd4', -0.55, -0.75, 0.3); rock(g, 0.42, 0.85, '#b9d6dc', 0.35, -0.9, 1); rock(g, 0.3, 0.55, '#a9cbd4', 0.95, -0.4, 2); }) },
  { name: 'おうち！', paint: '#5a9a96', sky: ['#b57f82', '#f0cdb4'], ground: '#f7ede2', flake: 'snow', colors: ['#ffffff', '#fffaf0', '#fdeedd'],
    make: () => build([
      [house(), 0, -0.05, 1.12, -0.35, [[0.45, 0.5]]],
      [fir(), -0.98, 0.3, 0.75, 0, FIR_BUMPS], [fir(), 1.0, 0.2, 0.62, 1, FIR_BUMPS], [fir(), 0.7, -0.8, 0.9, 2, FIR_BUMPS],
    ]) },
  { name: 'うさぎさん！', paint: '#d98c86', sky: ['#8dbfcb', '#e2efe6'], ground: '#94b886', flake: 'petal', colors: ['#f6cfd2', '#eeb2b8', '#fdeeee'],
    make: () => build([
      [rabbit(), -0.35, 0.32, 0.98, 0.15, [[0.38, 0.38], [0.95, 0.38]]],
      [cherry(), 0.58, -0.25, 1.28, 0.3, [[1.05, 0.42]]], [cherry(), -0.75, -0.65, 0.8, 1.5, [[1.05, 0.42]]],
    ], (g) => {
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4, r = 0.35 + (i * 0.31) % 0.95, x = Math.sin(a) * r, z = Math.cos(a) * r, y = groundAt(r * r) + 0.03;
        ball(g, 0.032, i % 2 ? CREAM : '#f0cc72', x, y, z, [1, 0.7, 1]);
      }
    }) },
];
