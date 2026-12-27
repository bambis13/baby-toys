// おしたくする どうぶつ と、きがえの服。
// どの子も からだは同じ形で、色・みみ・はな だけがちがう（だから どの服も みんな着られる）。
// 地面が y=0、正面が +z。あたまは半径1の球として作り、head グループの拡大で大きさを決める。
import * as THREE from '../../shared/vendor/three.min.js';
import { paint, add, ball, tube, cone, ringOf, box, starGeo, bake, CREAM, INK, RED, YELLOW, BLUE, GREEN, ORANGE, PINK, WALNUT } from '../../shared/parts3d.js';

const DARK = '#4a423b';
export const FRIENDS = [
  { fur: '#b98f6c', light: '#ead2b6', ear: 'round', nose: 'ball' },     // くま
  { fur: '#dba97b', light: '#f7e6d0', ear: 'triangle', nose: 'small' }, // ねこ
  { fur: '#f2e4da', light: '#fff8ef', ear: 'long', nose: 'small' },     // うさぎ
  { fur: '#fbf4e6', light: '#fffaf0', ear: 'round', earColor: DARK, limb: DARK, patch: DARK, nose: 'ball' }, // ぱんだ
  { fur: '#eebcb8', light: '#f8d9d2', ear: 'flop', nose: 'snout' },     // ぶた
  { fur: '#dd9560', light: '#fff3e2', ear: 'triangle', earTip: DARK, nose: 'ball' }, // きつね
  { fur: '#97c287', light: '#e6f0cf', ear: 'frog', nose: 'dots' },      // かえる
];

// ---------- くち ----------
// あたまの球に あなをあけ（シェーダーで その部分を描かない）、おくに くちの中と はを置く。
export const MOUTH = { y: -0.38, w: 0.55, h: 0.36 };
const POW = 2.6; // だ円より すこし四角い形
const Z = new THREE.Vector3(0, 0, 1);
export const onHead = (x, y) => new THREE.Vector3(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)));
export function stick(obj, n, dist = 1) { obj.position.copy(n).multiplyScalar(dist); obj.quaternion.setFromUnitVectors(Z, n.clone().normalize()); return obj; }

export const TEETH = []; // はの まんなかの向き（あたまの座標）
for (const s of [1, -1]) for (let i = -2; i <= 2; i++) {
  const x = i * 0.2, edge = MOUTH.h * Math.pow(1 - Math.pow(Math.abs(x / MOUTH.w), POW), 1 / POW);
  TEETH.push(onHead(x, MOUTH.y + s * (edge - 0.095)));
}

function makeMouth(head, headMat) {
  const inside = new THREE.Group(); inside.position.y = MOUTH.y; head.add(inside);
  const wall = ball(inside, 1, new THREE.MeshLambertMaterial({ color: '#8a474d', side: THREE.BackSide }), 0, 0, 0.5, [MOUTH.w * 1.14, MOUTH.h * 1.16, 0.55]);
  const teeth = new THREE.Group(), tooth = new THREE.RoundedBoxGeometry(0.185, 0.2, 0.1, 3, 0.045);
  for (const n of TEETH) stick(add(teeth, tooth, '#fffaf0', 0, 0, 0), n, 0.89).position.y -= MOUTH.y;
  bake(teeth); inside.add(teeth);
  for (const m of [wall, teeth.children[0]]) m.castShadow = m.receiveShadow = false;

  // くちびる：あなの ふちに そわせた 細いくだ
  const NA = 56, NB = 8, pos = new Float32Array((NA + 1) * (NB + 1) * 3), nor = pos.slice(), idx = [];
  for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) { const a = i * (NB + 1) + j, b = a + NB + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const lip = add(head, geo, paint('#9c5f58', { side: THREE.DoubleSide }), 0, 0, 0); lip.frustumCulled = false; lip.castShadow = lip.receiveShadow = false;
  const edge = (a, w, h) => {
    const c = Math.cos(a), s = Math.sin(a), e = 2 / POW;
    return onHead(w * Math.sign(c) * Math.pow(Math.abs(c), e), MOUTH.y + h * Math.sign(s) * Math.pow(Math.abs(s), e));
  };
  const smile = add(head, new THREE.TorusGeometry(0.17, 0.022, 8, 24, Math.PI * 0.8), INK, 0, -0.24, 0.945, { r: [0.28, 0, Math.PI * 1.1] });
  const T = new THREE.Vector3(), B = new THREE.Vector3(), O = new THREE.Vector3();
  const now = { w: 0, h: 0 };
  function set(w, h) {
    now.w = w; now.h = h;
    const open = h > 0.03;
    headMat.userData.mouth.value.set(open ? w : 0, open ? h : 0);
    inside.visible = lip.visible = open; smile.visible = !open;
    if (!open) return;
    teeth.visible = h > MOUTH.h * 0.7; // 小さく あけたときは はを見せない
    inside.scale.set(w / MOUTH.w, h / MOUTH.h, 1);
    const P = geo.attributes.position.array, N = geo.attributes.normal.array;
    for (let i = 0, k = 0; i <= NA; i++) {
      const a = i / NA * Math.PI * 2, p = edge(a, w, h);
      T.copy(edge(a + 0.03, w, h)).sub(edge(a - 0.03, w, h)).normalize(); B.crossVectors(T, p).normalize();
      for (let j = 0; j <= NB; j++, k += 3) {
        const b = j / NB * Math.PI * 2;
        O.copy(p).multiplyScalar(Math.cos(b)).addScaledVector(B, Math.sin(b));
        N[k] = O.x; N[k + 1] = O.y; N[k + 2] = O.z;
        P[k] = p.x + O.x * 0.034; P[k + 1] = p.y + O.y * 0.034; P[k + 2] = p.z + O.z * 0.034;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
  }
  set(0, 0);
  return { set, now };
}

function headMaterial(fur, light) {
  const m = new THREE.MeshStandardMaterial({ color: fur, roughness: 0.72 });
  m.userData.mouth = { value: new THREE.Vector2(0, 0) };
  m.onBeforeCompile = (s) => {
    s.uniforms.mouth = m.userData.mouth; s.uniforms.light = { value: new THREE.Color(light) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec2 mouth; uniform vec3 light;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vP.z > 0.) {
          float dy = vP.y - (${MOUTH.y.toFixed(3)});
          if (mouth.y > 0. && pow(abs(vP.x / mouth.x), ${POW}) + pow(abs(dy / mouth.y), ${POW}) < 1.) discard;
          diffuseColor.rgb = mix(light, diffuseColor.rgb, smoothstep(.97, 1.01, length(vec2(vP.x / .7, (dy - .02) / .5))));
        }`);
  };
  return m;
}

// ---------- どうぶつ ----------
const SHOULDER = [0.4, 1.02, 0.02];
export const ARM = 0.55; // ARM：かたから 手のひらまで
const HIP = [0.22, 0.42], HEAD_Y = 1.93, HEAD_K = 0.8;
const FOOT = -0.32;
export function stretchLeg(leg, k, point) { leg.shin.scale.y = k > 1 ? 1 + (k - 1) * 0.35 : k; leg.foot.position.y = FOOT * k; leg.foot.rotation.x = point; }
export function makeFriend(f) {
  const root = new THREE.Group(), limb = f.limb || f.fur;
  const torso = new THREE.Group(), head = new THREE.Group();
  root.add(torso, head);

  ball(torso, 1, f.fur, 0, 0.75, 0, [0.5, 0.6, 0.42]); ball(torso, 1, f.light, 0, 0.7, 0.1, [0.36, 0.46, 0.35]);
  if (f.ear === 'long') ball(torso, 0.15, f.light, 0, 0.45, -0.42);
  if (f.earTip) { ball(torso, 1, f.fur, 0.3, 0.5, -0.5, [0.16, 0.36, 0.16], [0.3, 0, -0.7]); ball(torso, 0.13, f.light, 0.52, 0.72, -0.58); }
  bake(torso);
  // あし：こしから下（-y）へ のびる。すわると前へ たおれ、shin を のばすと 足さき（foot）も いっしょに のびる
  const legs = [-1, 1].map((s) => {
    const g = new THREE.Group(), shin = new THREE.Group(), foot = new THREE.Group(); g.position.set(s * HIP[0], HIP[1], 0); root.add(g); g.add(shin, foot);
    ball(shin, 1, limb, 0, -0.18, 0, [0.2, 0.3, 0.2]); foot.position.y = FOOT; const sole = new THREE.Group(); ball(sole, 1, limb, s * 0.01, 0, 0.1, [0.19, 0.11, 0.27]); foot.add(bake(sole));
    return Object.assign(g, { shin, foot });
  });

  // うで：かたから下（-y）へ のびる。手のひら（にくきゅう）は先の向き
  const arms = [], paws = [];
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * SHOULDER[0], SHOULDER[1], SHOULDER[2]); root.add(a); arms.push(a);
    ball(a, 1, limb, 0, -0.27, 0, [0.14, 0.33, 0.14]);
    const p = new THREE.Group(); p.position.y = -0.55; p.scale.setScalar(0.18); a.add(p); paws.push(p);
    ball(p, 1, limb, 0, 0, 0, [1, 0.95, 1]);
    const pad = new THREE.Group(), c = f.limb ? '#8d7f76' : f.ear === 'frog' ? '#c3dcae' : '#e8aaa5';
    ball(pad, 1, c, 0, -0.72, -0.24, [0.5, 0.3, 0.4]);
    for (const [x, z] of [[-0.52, 0.22], [0, 0.44], [0.52, 0.22]]) ball(pad, 0.2, c, x, -0.78 + Math.abs(x) * 0.14, z);
    p.add(bake(pad));
  }

  head.position.y = HEAD_Y; head.scale.set(HEAD_K * 1.06, HEAD_K, HEAD_K);
  const mat = headMaterial(f.fur, f.light);
  const skull = add(head, new THREE.SphereGeometry(1, 48, 36), mat, 0, 0, 0);
  const deco = new THREE.Group(), ec = f.earColor || f.fur;
  for (const s of [-1, 1]) {
    if (f.ear === 'round') { ball(deco, 0.32, ec, s * 0.72, 0.74, -0.05, [1, 1, 0.7]); if (!f.earColor) ball(deco, 0.19, f.light, s * 0.73, 0.75, 0.13, [1, 1, 0.5]); }
    if (f.ear === 'triangle') {
      cone(deco, 0.32, 0.62, f.fur, s * 0.6, 0.92, 0, [0, 0, -s * 0.42]).scale.z = 0.6;
      cone(deco, 0.19, 0.4, f.earTip ? f.light : '#efc3ad', s * 0.595, 0.9, 0.1, [0, 0, -s * 0.42]).scale.z = 0.6;
    }
    if (f.ear === 'long') { ball(deco, 1, f.fur, s * 0.38, 1.4, -0.05, [0.2, 0.62, 0.14], [0, 0, -s * 0.16]); ball(deco, 1, '#eab6b8', s * 0.385, 1.4, 0.04, [0.11, 0.48, 0.09], [0, 0, -s * 0.16]); }
    if (f.ear === 'flop') cone(deco, 0.3, 0.5, '#e3a39f', s * 0.62, 0.84, 0.1, [0.35, 0, -s * 0.75]).scale.z = 0.5;
    if (f.ear === 'frog') { ball(deco, 0.31, f.fur, s * 0.47, 0.82, 0.18); ball(deco, 0.22, CREAM, s * 0.48, 0.86, 0.3); }
    if (f.patch) stick(ball(deco, 1, f.patch, 0, 0, 0, [0.2, 0.26, 0.06]), onHead(s * 0.37, 0.2), 0.975).rotateZ(-s * 0.5);
    stick(ball(deco, 1, PINK, 0, 0, 0, [0.14, 0.1, 0.03]), onHead(s * 0.72, -0.06), 0.985);
  }
  if (f.nose === 'ball') ball(deco, 1, DARK, 0, 0.09, 0.99, [0.12, 0.085, 0.07]);
  if (f.nose === 'small') ball(deco, 1, '#d98c86', 0, 0.08, 0.99, [0.075, 0.055, 0.05]);
  if (f.nose === 'snout') { ball(deco, 1, '#e39d99', 0, 0.12, 0.97, [0.22, 0.15, 0.13]); for (const s of [-1, 1]) ball(deco, 0.034, '#a8615f', s * 0.075, 0.12, 1.095); }
  if (f.nose === 'dots') for (const s of [-1, 1]) ball(deco, 0.025, '#5d7f50', s * 0.07, 0.12, 0.99);
  head.add(bake(deco));

  // め：あいた目 と、にっこり目
  const open = new THREE.Group(), happy = new THREE.Group(); head.add(open, happy);
  const frog = f.ear === 'frog', ey = frog ? 0.88 : 0.22, ex = frog ? 0.49 : 0.37, ez = frog ? 0.5 : 0.905;
  open.position.y = happy.position.y = ey;
  for (const s of [-1, 1]) {
    ball(open, 0.095, paint(f.patch ? '#2f2925' : INK, { roughness: 0.25 }), s * ex, 0, ez); ball(open, 0.032, '#fffdf8', s * ex + 0.035, 0.04, ez + 0.08);
    add(happy, new THREE.TorusGeometry(0.095, 0.024, 8, 20, Math.PI), f.patch ? CREAM : INK, s * ex, -0.03, ez + (frog ? 0.03 : 0.045), { r: [-0.15, s * 0.35, 0] });
  }
  bake(open); bake(happy); happy.visible = false;

  // まぶた（ねむいと おりてくる）と、まゆげ（げんきになると キリッと でる）
  const lids = new THREE.Group(), brows = new THREE.Group(); head.add(lids, brows);
  const lidMat = paint('#' + new THREE.Color(f.patch || f.fur).multiplyScalar(f.patch ? 1.5 : 0.9).getHexString(), { side: THREE.DoubleSide }), dome = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const s of [-1, 1]) {
    const lid = frog ? add(lids, dome, lidMat, s * 0.48, 0.86, 0.3, { s: [0.335, 0.335, 0.335] }) : add(lids, dome, lidMat, s * ex, ey, ez, { s: [0.132, 0.132, 0.132] });
    lid.castShadow = false; add(lid, new THREE.TorusGeometry(1, frog ? 0.045 : 0.13, 6, 24, Math.PI), f.patch ? CREAM : INK, 0, 0, 0, { r: [Math.PI / 2, 0, 0] }).castShadow = false; // まつげの線
    const b = new THREE.Group(); b.position.set(s * (frog ? 0.47 : ex), frog ? 1.13 : 0.47, frog ? 0.4 : 0.83); brows.add(b); b.userData.s = s;
    ball(b, 1, f.patch ? DARK : INK, 0, 0, 0, [0.12, 0.028, 0.035], [0, s * 0.35, 0]); bake(b);
  }
  // はなちょうちん
  const snot = new THREE.Group(); snot.position.set(0.09, 0.02, 1.02); head.add(snot);
  ball(snot, 1, new THREE.MeshStandardMaterial({ color: '#cfeaf4', transparent: true, opacity: 0.6, roughness: 0.1 }), 0.6, -0.5, 0.6).castShadow = false; ball(snot, 0.16, '#ffffff', 0.3, -0.1, 1.42).castShadow = false; snot.visible = false;

  // ほっぺ：ぶくぶくするとき ふくらむ
  const puffs = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.36, -0.38, 0.62); ball(g, 0.36, f.light, 0, 0, 0);
    head.add(bake(g)); g.visible = false; return g;
  });
  return { spec: f, root, torso, legs, head, skull, arms, paws, open, happy, lids, brows, snot, puffs, mouth: makeMouth(head, mat), worn: {}, wears: {} };
}

// ---------- ふく ----------
const cloths = {};
function cloth(kind, a, b) {
  const key = kind + a + b; if (cloths[key]) return cloths[key];
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 256, 128); g.fillStyle = b;
  if (kind === 'stripe') for (let y = 6; y < 128; y += 20) g.fillRect(0, y, 256, 9);
  if (kind === 'dot') for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) { g.beginPath(); g.ellipse((x + (y % 2) / 2) * 21.33 , y * 17 + 6, 4, 4.6, 0, 0, 7); g.fill(); }
  if (kind === 'star') for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) {
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6, t = i * Math.PI / 5; g.lineTo((x + (y % 2) / 2) * 32 + Math.sin(t) * r, y * 22 + 10 - Math.cos(t) * r); } g.fill();
  }
  if (kind === 'check') { g.globalAlpha = 0.45; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 16, 128); for (let y = 0; y < 128; y += 24) g.fillRect(0, y, 256, 12); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  return (cloths[key] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide }));
}
// だ円の一部だけの から（上から a〜b。0 がてっぺん、1 がいちばん下）
const shell = (p, mat, x, y, z, s, a, b) => add(p, new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, a * Math.PI, (b - a) * Math.PI), mat, x, y, z, { s });

const SKIRT = [[0.5, 0.62], [0.56, 0.5], [0.66, 0.34], [0.74, 0.24], [0.72, 0.23]].map(([x, y]) => new THREE.Vector2(x, y));
// ---------- くつ ----------
// 足さき（foot）を原点に作る。s は 1 が右・-1 が左（ベルトは 外がわから うちがわへ とめる）。
// kind：tape テープ1本／tape2 テープ2本／lace ひも／sandal サンダル。
// close(j, c) で j 本目の とめ具を 0（あいている）〜1（とまっている）に する。grab(j, i) は そのとき 手 i が つまむ ところ。
export const SHOES = ['tape', 'tape2', 'lace', 'sandal'];
// くつの上を またぐ ベルト。closed の形を 折れ線の角度で持っておき、あいているほど 外がわへ ひらく（先だけ くるんと 上を向く）
function strap(g, color, z, w, s, rx, ry, cy, from = -0.1, to = Math.PI + 0.05) {
  const N = 18, H = 0.02, mid = [], ang = [], len = [], at = Array.from({ length: N + 1 }, () => new THREE.Vector2());
  for (let j = 0; j <= N; j++) { const t = from + (to - from) * j / N; mid.push(new THREE.Vector2(rx * Math.cos(t), cy + ry * Math.sin(t))); }
  for (let j = 0; j < N; j++) { const d = mid[j + 1].clone().sub(mid[j]); let a = Math.atan2(d.y, d.x); if (a < -1) a += Math.PI * 2; ang.push(a); len.push(d.length()); }
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((N * 4 + 2) * 18), quad = (v, k, a, b, c, d) => { for (const q of s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) { v[k++] = q[0]; v[k++] = q[1]; v[k++] = q[2]; } return k; };
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mesh = add(g, geo, color, 0, 0, 0); mesh.frustumCulled = false;
  const set = (c) => {
    at[0].copy(mid[0]); const out = [];
    const normal = (j) => { const a = at[Math.max(0, j - 1)], b = at[Math.min(N, j + 1)], l = a.distanceTo(b) || 1; return [(b.y - a.y) / l * H, -(b.x - a.x) / l * H]; };
    for (let j = 0; j < N; j++) { const k = clamp01(c * 2 - j / N), a = 0.45 + 1.25 * j / N, t = a + (ang[j] - a) * k * k * (3 - 2 * k); at[j + 1].set(at[j].x + Math.cos(t) * len[j], at[j].y + Math.sin(t) * len[j]); }
    for (let j = 0; j <= N; j++) { const [nx, ny] = normal(j), { x, y } = at[j], P = (u, v) => [s * (x + nx * u), y + ny * u, z + w * v]; out.push([P(1, -0.5), P(1, 0.5), P(0, 0.5), P(0, -0.5)]); }
    const v = geo.attributes.position.array; let k = 0;
    for (let j = 0; j < N; j++) for (let e = 0; e < 4; e++) k = quad(v, k, out[j][e], out[j + 1][e], out[j + 1][(e + 1) % 4], out[j][(e + 1) % 4]);
    k = quad(v, k, out[0][0], out[0][1], out[0][2], out[0][3]); quad(v, k, out[N][3], out[N][2], out[N][1], out[N][0]);
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  set(1); return { set, tip: (v) => v.set(s * at[N].x, at[N].y, z) };
}
export function makeShoe(o, s, hollow) {
  const g = new THREE.Group(), kind = o.kind || 'tape', x = s * 0.01, straps = [], tint = (k) => '#' + new THREE.Color(o.a).multiplyScalar(k).getHexString();
  let mouth = null, bow = null;
  if (kind === 'sandal') {
    ball(g, 1, '#c79a68', x, -0.075, 0.1, [0.225, 0.055, 0.31]); ball(g, 1, o.a, x, -0.058, 0.1, [0.205, 0.05, 0.29]);
    const q = (z) => Math.sqrt(1 - ((z - 0.1) / 0.31) ** 2);
    strap(g, o.a, 0.235, 0.13, s, 0.215 * q(0.235), 0.135 * q(0.235), -0.02, -0.35, Math.PI + 0.35);
    straps.push(strap(g, o.a, 0.03, 0.085, s, 0.215, 0.16, -0.01, -0.35, Math.PI + 0.1));
    add(g, new THREE.TorusGeometry(0.2, 0.024, 8, 24, Math.PI), o.a, x, 0.035, 0.02, { r: [-Math.PI / 2, 0, 0], s: [1, 1.05, 1.5] }); // かかとの ベルト
    ball(g, 0.035, o.b, x, 0.115, 0.235, [1, 0.6, 1]);
  } else {
    ball(g, 1, o.a, x, 0.02, 0.1, [0.225, 0.15, 0.31]); ball(g, 1, CREAM, x, -0.065, 0.1, [0.235, 0.06, 0.32]);
    const top = (z) => 0.02 + 0.15 * Math.sqrt(1 - ((z - 0.1) / 0.31) ** 2), q = (z) => (top(z) - 0.02) / 0.15;
    ringOf(g, 0.165, 0.032, kind === 'lace' ? CREAM : tint(0.82), x, 0.135, -0.03, [Math.PI / 2 - 0.12, 0, 0]);
    if (hollow) { mouth = tube(g, 0.165, 0.165, 0.012, tint(0.3), x, 0.15, -0.03, [-0.12, 0, 0]); mouth.castShadow = false; }
    if (kind === 'lace') {
      ball(g, 1, CREAM, x, 0.0, 0.33, [0.16, 0.085, 0.1]);
      for (const z of [0.2, 0.27]) for (const d of [-1, 1]) box(g, 0.19, 0.022, 0.024, o.b === CREAM ? CREAM : o.b, x, top(z) + 0.01, z, [0.5 * (z - 0.1) / 0.17, d * 0.4, 0], 0.008);
      // ちょうちょむすび：わっか2つ と、ひもの はし2本
      bow = new THREE.Group(); bow.position.set(x, 0.195, 0.15); bow.rotation.x = 0.35; g.add(bow);
      const lace = '#fffaf0', knot = ball(bow, 0.03, lace, 0, 0.005, 0);
      bow.userData = [-1, 1].map((d) => {
        const loop = new THREE.Group(), end = new THREE.Group(); bow.add(loop, end); add(loop, new THREE.TorusGeometry(0.06, 0.0165, 8, 22), lace, d * 0.085, 0.02, 0, { s: [1.35, 0.8, 1], r: [-0.7, 0, d * 0.25] });
        tube(end, 0.0155, 0.0155, 0.17, lace, 0, 0.085, 0); ball(end, 0.021, o.b === CREAM ? YELLOW : o.b, 0, 0.17, 0); return { d, loop, end };
      });
      bow.userData.knot = knot;
    } else {
      for (const z of kind === 'tape2' ? [0.27, 0.15] : [0.2]) {
        straps.push(strap(g, o.b, z, kind === 'tape2' ? 0.095 : 0.13, s, 0.225 * q(z) + 0.006, 0.15 * q(z) + 0.006, 0.02));
        ball(g, 1, tint(0.7), -s * 0.2 * q(z), 0.02 + 0.075 * q(z), z, [0.035, 0.05, 0.045]); // テープが くっつく ところ
      }
    }
  }
  const lace = (c) => {
    const cross = clamp01(c / 0.4), loops = clamp01((c - 0.35) / 0.4), pull = clamp01((c - 0.75) / 0.25);
    for (const { d, loop, end } of bow.userData) {
      end.rotation.set(0.5 * pull, 0, -d * (1.9 - Math.sin(cross * Math.PI) * 2.3)); end.scale.y = 1.5 - 0.6 * loops;
      loop.scale.setScalar(Math.max(0.001, loops * (1.35 - 0.2 * pull))); loop.visible = loops > 0;
    }
    bow.userData.knot.scale.setScalar(0.03 * Math.max(0.01, cross));
  };
  if (bow) lace(1);
  return { g, mouth, count: bow ? 1 : straps.length,
    close(j, c) { if (bow) lace(c); else straps[j].set(c); },
    grab(j, i, c, v) { if (!bow) return straps[j].tip(v); return v.set((i ? 1 : -1) * (0.23 + 0.07 * Math.sin(c * Math.PI * 3)), 0.2 + 0.06 * Math.sin(c * Math.PI), 0.16); } };
}
export const dropShoe = (shoe) => drop([shoe.g]);
const DRESS = {
  top(P, o) {
    const m = cloth(o.kind, o.a, o.b), g = new THREE.Group(); P.torso.add(g);
    shell(g, m, 0, 0.75, 0, [0.54, 0.64, 0.46], 0.12, 0.64);
    if (o.button) for (const y of [0.92, 0.74, 0.56]) ball(g, 0.035, o.button, 0, y, 0.46 * Math.sqrt(1 - ((y - 0.75) / 0.64) ** 2));
    const sleeves = P.arms.map((a) => { const q = new THREE.Group(); a.add(q); shell(q, m, 0, -0.24, 0, [0.175, 0.33, 0.175], 0, o.long ? 0.68 : 0.5); return q; });
    return [g, ...sleeves];
  },
  bottom(P, o) {
    const m = cloth(o.kind, o.a, o.b), g = new THREE.Group(), l = P.legs.map((q) => { const e = new THREE.Group(); q.add(e); return e; }); P.torso.add(g);
    if (o.skirt) {
      add(g, new THREE.LatheGeometry(SKIRT, 40), m, 0, 0, 0, { s: [1, 1, 0.9] });
    } else {
      shell(g, m, 0, 0.75, 0, [0.555, 0.655, 0.475], 0.58, 1);
      for (const e of l) shell(e, m, 0, -0.18, 0, [0.235, 0.33, 0.235], 0.1, o.long ? 0.72 : 0.55);
    }
    return [g, ...l];
  },
  hat(P, o) {
    // かえるは 目が あたまの上に あるので、目の うしろへ ずらして 小さめに かぶる（キャップは つばを うしろへ）
    const g = new THREE.Group(), frog = P.spec && P.spec.ear === 'frog'; g.rotation.z = -0.14; P.head.add(g);
    if (frog) { g.position.set(0, 1.03, -0.24); g.rotation.x = o.shape === 'straw' ? 0.06 : -0.22; if (o.shape === 'cap') g.rotation.y = Math.PI; } else g.position.set(0, 0.9, 0.02);
    if (o.shape === 'night') {
      cone(g, 0.36, 0.62, o.a, 0, 0.3, 0); ringOf(g, 0.34, 0.075, CREAM, 0, 0.03, 0); ball(g, 0.12, CREAM, 0, 0.64, 0);
    } else if (o.shape === 'straw') {
      tube(g, 0.5, 0.52, 0.05, '#e6c98d', 0, 0.06, 0); /* つばは みみに かからない はば */ shell(g, paint('#e6c98d'), 0, 0.06, 0, [0.37, 0.36, 0.37], 0, 0.5); ringOf(g, 0.37, 0.05, o.a, 0, 0.13, 0);
    } else if (o.shape === 'cap') {
      shell(g, paint(o.a), 0, 0, 0, [0.42, 0.4, 0.42], 0, 0.52); add(g, new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28), o.b, 0, 0.05, 0.33, { s: [1, 1, 1.05], r: [0.18, 0, 0] }); ball(g, 0.06, o.b, 0, 0.41, 0);
    } else {
      shell(g, paint(o.a), 0, 0, 0, [0.42, 0.44, 0.42], 0, 0.5); ringOf(g, 0.4, 0.09, o.b, 0, 0.02, 0); ball(g, 0.15, o.b, 0, 0.5, 0);
    }
    return [bake(g)];
  },
  shoes(P, o) {
    return P.legs.map((leg, i) => { const shoe = makeShoe(o, i ? 1 : -1, P.show); leg.foot.add(shoe.g); return bake(shoe.g); });
  },
  bag(P, o) {
    const g = new THREE.Group(); P.torso.add(g);
    box(g, 0.66, 0.68, 0.3, o.a, 0, 0.8, -0.56, undefined, 0.1); box(g, 0.44, 0.28, 0.12, o.b, 0, 0.64, -0.73, undefined, 0.05);
    const st = add(g, starGeo(0.1, 0.03), CREAM, 0, 0.98, -0.72); st.rotation.y = Math.PI;
    for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(0.36, 0.045, 8, 28, Math.PI * 1.1), o.b, s * 0.27, 0.85, -0.08, { r: [0, Math.PI / 2, 0], s: [1.25, 1, 1] });
    return [bake(g)];
  },
};
const drop = (list) => list.forEach((m) => { m.removeFromParent(); m.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); });
export function putOn(f, slot, o) { takeOff(f, slot); f.wears[slot] = o; f.worn[slot] = DRESS[slot](f, o); return f.worn[slot]; }
export function takeOff(f, slot) { if (f.worn[slot]) { drop(f.worn[slot]); delete f.worn[slot]; } }

// ---------- まがる うで ----------
// かおを あらうときだけ つかう。まっすぐな うでだと あたまの中を 通ってしまうので、あたまを よけて まわりこむ。
export const HEAD_AT = new THREE.Vector3(0, HEAD_Y, 0), HEAD_R = HEAD_K;
export function bendArms(f) {
  const top = f.wears.top, NL = 20, NR = 12, hidden = [], cut = Math.round(NL * 0.66);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Vector3();
  const pipe = (mat, from, to, r) => {
    const n = to - from, geo = new THREE.BufferGeometry(), uv = [], idx = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= NR; i++) uv.push(i / NR, 1 - j / NL);
    for (let j = 0; j < n; j++) for (let i = 0; i < NR; i++) { const a = j * (NR + 1) + i, b = a + NR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    for (const k of ['position', 'normal']) geo.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array((n + 1) * (NR + 1) * 3), 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const mesh = add(f.root, geo, mat, 0, 0, 0); mesh.frustumCulled = false; return { mesh, from, n, r };
  };
  const arms = f.arms.map((a, i) => {
    for (const m of [a.children[0], f.worn.top && f.worn.top[1 + i]]) if (m) { m.visible = false; hidden.push(m); }
    const pipes = [pipe(paint(f.spec.limb || f.spec.fur, { side: THREE.DoubleSide }), top ? cut - 1 : 0, NL, 0.13)]; if (top) pipes.push(pipe(cloth(top.kind, top.a, top.b), 0, cut, 0.17));
    const line = Array.from({ length: NL + 1 }, () => new THREE.Vector3());
    // to：手の いま ある ところ（どうぶつの座標）
    return (to) => {
      const s = i ? 1 : -1, from = a.position; A.lerpVectors(from, to, 0.5); B.copy(A).sub(HEAD_AT); const near = clamp01((1.35 - B.length()) / 0.5);
      B.x += s * 0.45; B.z += 0.35; B.setLength(1.35).add(HEAD_AT); A.x += s * 0.16; A.y -= 0.16; A.lerp(B, near); // A：ひじ
      line.forEach((p, j) => {
        const t = j / NL, q = 1 - t; p.set(0, 0, 0).addScaledVector(from, q * q).addScaledVector(A, 2 * q * t).addScaledVector(to, t * t);
        W.copy(p).sub(HEAD_AT); if (W.length() < HEAD_R + 0.1) p.copy(W.setLength(HEAD_R + 0.1).add(HEAD_AT));
      });
      for (const { mesh, from: j0, n, r } of pipes) {
        const P = mesh.geometry.attributes.position.array, Q = mesh.geometry.attributes.normal.array; N.set(0, 0, 1);
        for (let j = 0, k = 0; j <= n; j++) {
          const c = j0 + j; T.copy(line[Math.min(NL, c + 1)]).sub(line[Math.max(0, c - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); W.crossVectors(T, N);
          for (let h = 0; h <= NR; h++, k += 3) {
            const u = h / NR * Math.PI * 2, x = Math.cos(u), y = Math.sin(u);
            for (const [d, e] of [['x', 0], ['y', 1], ['z', 2]]) { Q[k + e] = N[d] * x + W[d] * y; P[k + e] = line[c][d] + Q[k + e] * r; }
          }
        }
        mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.normal.needsUpdate = true;
      }
    };
  });
  const all = f.root.children.slice(-(top ? 4 : 2));
  return { arms, dispose() { drop(all); hidden.forEach((m) => { m.visible = true; }); } };
}

// ---------- きている とちゅうの服 ----------
// 体に そって のびちぢみする かりの服。いちばん さいごの形は DRESS と同じなので、着おわったら putOn に入れかえる。
// ズボン・スカート：こしを原点に、あしの向き（-y）へ ならべる。w こしの口、c またの下、e すその位置、k すその長さ
export const PANTS = { off: { w: 0.46, c: 0.68, e: 0.72, k: 0.3 }, knee: { w: 0.12, c: 0.36, e: 0.3, k: 0.22 }, on: { w: -0.167, c: 0.325, e: 0.18, k: 0.33 } };
export function pantsRig(f, o) {
  const m = cloth(o.kind, o.a, o.b), g = new THREE.Group(), D = 0.249; g.position.y = HIP[1]; f.root.add(g);
  const hem = o.skirt ? [] : [-1, 1].map((s) => shell(g, m, s * HIP[0], 0, 0, [0.235, 0.33, 0.235], 0.1, o.long ? 0.72 : 0.55));
  const waist = o.skirt ? add(g, new THREE.LatheGeometry(SKIRT, 40), m, 0, 0, 0, { s: [1, 1, 0.9] }) : shell(g, m, 0, 0, 0, [0.555, 0.655, 0.475], 0.58, 1);
  // すその あな：足が 出てくるまでは 中が くらく みえる
  const END = Math.cos((o.long ? 0.72 : 0.55) * Math.PI), dark = '#' + new THREE.Color(o.a).multiplyScalar(0.35).getHexString();
  const holes = hem.map((h) => { const q = ball(g, 1, dark, h.position.x, 0, 0, [0.225 * Math.sqrt(1 - END * END), 0.012, 0.225 * Math.sqrt(1 - END * END)]); q.castShadow = false; return q; });
  const rig = { g, holes, now: { ...PANTS.off }, dispose: () => drop([g]),
    set(q) {
      Object.assign(rig.now, q); const { w, c, e, k } = rig.now;
      if (o.skirt) { const y = clamp01((c - w) / 0.49); waist.scale.y = y; waist.position.y = -w - 0.033 - 0.62 * y; } else { const y = (c - w) / (1 - D); waist.scale.y = y; waist.position.y = -w + D * y; }
      hem.forEach((h, i) => { h.position.y = -e; h.scale.y = k; holes[i].position.y = -e + (END + 0.04) * k; });
    } };
  rig.set({}); return rig;
}
const clamp01 = (v) => Math.min(1, Math.max(0, v));
// あたまと みみを つつむ 太さ（高さ・よこ・おく）
const AROUND = [[1.1, 0.2, 0.2], [1.2, 0.5, 0.48], [1.4, 0.74, 0.7], [1.7, 0.9, 0.9], [2.0, 0.95, 0.97], [2.3, 0.97, 0.88], [2.6, 0.93, 0.7], [2.85, 0.72, 0.48], [3.1, 0.6, 0.42], [9, 0.56, 0.4]];
function around(y, j) {
  if (y <= AROUND[0][0]) return 0;
  const i = AROUND.findIndex((a) => a[0] >= y), a = AROUND[i - 1], b = AROUND[i]; return a[j] + (b[j] - a[j]) * (y - a[0]) / (b[0] - a[0]);
}
// うえの服：すそ（hem）から くび（neck）までの輪を つないだ つつ。あたまを通るあいだは あたまの太さに ひろがる（wide）
export const SHIRT = { hem: 0.75 + 0.64 * Math.cos(0.64 * Math.PI), neck: 0.75 + 0.64 * Math.cos(0.12 * Math.PI) };
export function shirtRig(f, o) {
  const m = cloth(o.kind, o.a, o.b), g = new THREE.Group(), NR = 20, NS = 36; f.root.add(g);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NR + 1) * (NS + 1) * 3), uv = [], idx = [], rest = [];
  for (let j = 0; j <= NR; j++) {
    const a = 0.64 - 0.52 * j / NR; rest.push((0.75 + 0.64 * Math.cos(a * Math.PI) - SHIRT.hem) / (SHIRT.neck - SHIRT.hem));
    for (let i = 0; i <= NS; i++) uv.push(i / NS, 1 - a);
  }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NS; i++) { const a = j * (NS + 1) + i, b = a + NS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  add(g, geo, m, 0, 0, 0).frustumCulled = false;
  const sleeves = [-1, 1].map((s) => { const q = new THREE.Group(); g.add(q); shell(q, m, 0, -0.24, 0, [0.175, 0.33, 0.175], 0, o.long ? 0.68 : 0.5); q.rotation.z = s * 1.1; return { q, s, limp: q.quaternion.clone(), arm: 0 }; });
  const buttons = o.button ? [0.92, 0.74, 0.56].map((y) => { const b = ball(g, 0.035, o.button, 0, 0, 0); b.userData.t = (y - SHIRT.hem) / (SHIRT.neck - SHIRT.hem); return b; }) : [];
  const now = { hem: 3, neck: 3.8, wide: 1 }, Y = (t) => now.hem + (now.neck - now.hem) * t;
  const size = (y, j) => { const d = Math.min(0.93, Math.abs(y - 0.75) / 0.64); return Math.max((j === 1 ? 0.54 : 0.46) * Math.sqrt(1 - d * d), now.wide * around(y, j)); };
  const T = (SHOULDER[1] - SHIRT.hem) / (SHIRT.neck - SHIRT.hem);
  const rig = { g, now, sleeves, size, dispose: () => drop([g]),
    step() {
      const p = geo.attributes.position.array;
      for (let j = 0, k = 0; j <= NR; j++) {
        const y = Y(rest[j]), rx = size(y, 1), rz = size(y, 2);
        for (let i = 0; i <= NS; i++) { const a = i / NS * Math.PI * 2; p[k++] = -Math.cos(a) * rx; p[k++] = y; p[k++] = Math.sin(a) * rz; }
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      buttons.forEach((b) => { const y = Y(b.userData.t); b.position.set(0, y, size(y, 2)); });
      // そで：からっぽのあいだは ぺたんと たれ、うでが通ると ふくらんで うでに ついていく
      sleeves.forEach((v, i) => {
        const arm = f.arms[i], y = Y(T), e = v.arm;
        v.q.position.set(v.s * size(y, 1) * 0.8, y, 0.02).lerp(arm.position, e);
        v.q.quaternion.copy(v.limp).slerp(arm.quaternion, e); const k = 1 + (arm.scale.x - 1) * e; v.q.scale.set(k, k, k * (0.5 + 0.5 * e));
      });
    } };
  rig.step(); return rig;
}

// たなに ならべる用。からだなしで 服だけを 同じ形で作り、まんなかを原点に よせる
const CENTER = { top: [0.78, 1.0], bottom: [0.42, 1.0], hat: [2.8, 0.95], shoes: [0.12, 1.15] };
export function showcase(slot, o) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const P = { show: true, torso: new THREE.Group(), legs: [-1, 1].map((s) => { const g = new THREE.Group(), foot = new THREE.Group(); g.position.set(s * HIP[0], HIP[1], 0); foot.position.y = FOOT; g.add(foot); return Object.assign(g, { foot }); }), head: new THREE.Group(), arms: [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * SHOULDER[0], SHOULDER[1] - 0.04, 0); a.rotation.z = s * 0.75; return a;
  }) };
  P.head.position.y = HEAD_Y; P.head.scale.setScalar(HEAD_K);
  inner.add(P.torso, ...P.legs, P.head, ...P.arms); DRESS[slot](P, o);
  const [y, k] = CENTER[slot]; inner.position.y = -y * k; inner.scale.setScalar(k);
  // ズボンは たてに のばして、足が 見えるようにする
  if (slot === 'bottom') { inner.scale.y *= 1.45; inner.position.y *= 1.45; }
  g.userData.dispose = () => drop([g]);
  return g;
}

export const PAJAMAS = [
  { top: { kind: 'star', a: '#9db8d6', b: '#fbeec4', long: true, button: CREAM }, bottom: { kind: 'star', a: '#9db8d6', b: '#fbeec4', long: true }, hat: { shape: 'night', a: '#8aa8ca' } },
  { top: { kind: 'dot', a: '#e8bcb8', b: '#fffaf0', long: true, button: CREAM }, bottom: { kind: 'dot', a: '#e8bcb8', b: '#fffaf0', long: true }, hat: { shape: 'night', a: '#d99a96' } },
];
export const OUTFITS = [
  { top: { kind: 'stripe', a: '#fbf4e6', b: RED }, bottom: { kind: 'plain', a: BLUE, b: '' }, hat: { shape: 'cap', a: RED, b: YELLOW }, shoes: { a: YELLOW, b: CREAM } },
  { top: { kind: 'dot', a: YELLOW, b: '#fffaf0', button: ORANGE }, bottom: { kind: 'plain', a: GREEN, b: '' }, hat: { shape: 'straw', a: GREEN }, shoes: { a: RED, b: CREAM } },
  { top: { kind: 'dot', a: '#fbf4e6', b: '#d9837c', button: RED }, bottom: { kind: 'check', a: '#d9837c', b: '#fbf4e6', skirt: true }, hat: { shape: 'straw', a: RED }, shoes: { a: BLUE, b: CREAM } },
  { top: { kind: 'stripe', a: '#5a9a96', b: '#fbf4e6', long: true }, bottom: { kind: 'check', a: ORANGE, b: '#fbf4e6', long: true }, hat: { shape: 'knit', a: '#5a9a96', b: CREAM }, shoes: { a: WALNUT, b: YELLOW } },
  { top: { kind: 'star', a: BLUE, b: '#f6dd9c' }, bottom: { kind: 'dot', a: YELLOW, b: '#fffaf0', skirt: true }, hat: { shape: 'knit', a: YELLOW, b: BLUE }, shoes: { a: '#d98c86', b: CREAM } },
];
export const BAGS = [{ a: YELLOW, b: ORANGE }, { a: RED, b: CREAM }, { a: BLUE, b: YELLOW }];
