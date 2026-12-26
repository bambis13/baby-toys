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
// あたまの球に あなをあけ（シェーダーで その部分を描かない）、おくに くちの中・は・べろを置く。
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
  const tongue = ball(inside, 1, '#e39a9c', 0, -MOUTH.h * 0.72, 0.5, [0.3, 0.13, 0.3]);
  const teeth = new THREE.Group(), tooth = new THREE.RoundedBoxGeometry(0.185, 0.2, 0.1, 3, 0.045);
  for (const n of TEETH) stick(add(teeth, tooth, '#fffaf0', 0, 0, 0), n, 0.89).position.y -= MOUTH.y;
  bake(teeth); inside.add(teeth);
  for (const m of [wall, tongue, teeth.children[0]]) m.castShadow = m.receiveShadow = false;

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
    teeth.visible = h > MOUTH.h * 0.7; // 小さく あけたときは べろだけ のぞかせる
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
const SHOULDER = [0.4, 1.02, 0.02], HEAD_Y = 1.93, HEAD_K = 0.8;
export function makeFriend(f) {
  const root = new THREE.Group(), limb = f.limb || f.fur;
  const torso = new THREE.Group(), legs = new THREE.Group(), head = new THREE.Group();
  root.add(torso, legs, head);

  ball(torso, 1, f.fur, 0, 0.75, 0, [0.5, 0.6, 0.42]); ball(torso, 1, f.light, 0, 0.7, 0.1, [0.36, 0.46, 0.35]);
  if (f.ear === 'long') ball(torso, 0.15, f.light, 0, 0.45, -0.42);
  if (f.earTip) { ball(torso, 1, f.fur, 0.3, 0.5, -0.5, [0.16, 0.36, 0.16], [0.3, 0, -0.7]); ball(torso, 0.13, f.light, 0.52, 0.72, -0.58); }
  bake(torso);
  for (const s of [-1, 1]) { ball(legs, 1, limb, s * 0.22, 0.24, 0, [0.2, 0.3, 0.2]); ball(legs, 1, limb, s * 0.23, 0.1, 0.1, [0.19, 0.11, 0.27]); }
  bake(legs);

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

  // ほっぺ：ぶくぶくするとき ふくらむ
  const puffs = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.36, -0.38, 0.62); ball(g, 0.36, f.light, 0, 0, 0);
    head.add(bake(g)); g.visible = false; return g;
  });
  return { spec: f, root, torso, legs, head, skull, arms, paws, open, happy, puffs, mouth: makeMouth(head, mat), worn: {} };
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

const DRESS = {
  top(P, o) {
    const m = cloth(o.kind, o.a, o.b), g = new THREE.Group(); P.torso.add(g);
    shell(g, m, 0, 0.75, 0, [0.54, 0.64, 0.46], 0.12, 0.64);
    if (o.button) for (const y of [0.92, 0.74, 0.56]) ball(g, 0.035, o.button, 0, y, 0.46 * Math.sqrt(1 - ((y - 0.75) / 0.64) ** 2));
    const sleeves = P.arms.map((a) => { const q = new THREE.Group(); a.add(q); shell(q, m, 0, -0.24, 0, [0.175, 0.33, 0.175], 0, o.long ? 0.68 : 0.5); return q; });
    return [g, ...sleeves];
  },
  bottom(P, o) {
    const m = cloth(o.kind, o.a, o.b), g = new THREE.Group(), l = new THREE.Group(); P.torso.add(g); P.legs.add(l);
    if (o.skirt) {
      const pts = [[0.5, 0.62], [0.56, 0.5], [0.66, 0.34], [0.74, 0.24], [0.72, 0.23]].map(([x, y]) => new THREE.Vector2(x, y));
      add(g, new THREE.LatheGeometry(pts, 40), m, 0, 0, 0, { s: [1, 1, 0.9] });
    } else {
      shell(g, m, 0, 0.75, 0, [0.555, 0.655, 0.475], 0.58, 1);
      for (const s of [-1, 1]) shell(l, m, s * 0.22, 0.24, 0, [0.235, 0.33, 0.235], 0.1, o.long ? 0.72 : 0.55);
    }
    return [g, l];
  },
  hat(P, o) {
    const g = new THREE.Group(); g.position.set(0, 0.9, 0.02); g.rotation.z = -0.14; P.head.add(g);
    if (o.shape === 'night') {
      cone(g, 0.36, 0.62, o.a, 0, 0.3, 0); ringOf(g, 0.34, 0.075, CREAM, 0, 0.03, 0); ball(g, 0.12, CREAM, 0, 0.64, 0);
    } else if (o.shape === 'straw') {
      tube(g, 0.6, 0.62, 0.05, '#e6c98d', 0, 0.06, 0); shell(g, paint('#e6c98d'), 0, 0.06, 0, [0.37, 0.36, 0.37], 0, 0.5); ringOf(g, 0.37, 0.05, o.a, 0, 0.13, 0);
    } else if (o.shape === 'cap') {
      shell(g, paint(o.a), 0, 0, 0, [0.42, 0.4, 0.42], 0, 0.52); add(g, new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28), o.b, 0, 0.05, 0.33, { s: [1, 1, 1.05], r: [0.18, 0, 0] }); ball(g, 0.06, o.b, 0, 0.41, 0);
    } else {
      shell(g, paint(o.a), 0, 0, 0, [0.42, 0.44, 0.42], 0, 0.5); ringOf(g, 0.4, 0.09, o.b, 0, 0.02, 0); ball(g, 0.15, o.b, 0, 0.5, 0);
    }
    return [bake(g)];
  },
  shoes(P, o) {
    const g = new THREE.Group(); P.legs.add(g);
    for (const s of [-1, 1]) {
      ball(g, 1, o.a, s * 0.23, 0.12, 0.1, [0.225, 0.15, 0.31]); ball(g, 1, CREAM, s * 0.23, 0.035, 0.1, [0.235, 0.06, 0.32]);
      box(g, 0.3, 0.05, 0.09, o.b, s * 0.23, 0.225, 0.14, [0.25, 0, 0], 0.02);
    }
    return [bake(g)];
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
export function putOn(f, slot, o) { takeOff(f, slot); f.worn[slot] = DRESS[slot](f, o); return f.worn[slot]; }
export function takeOff(f, slot) { if (f.worn[slot]) { drop(f.worn[slot]); delete f.worn[slot]; } }

// たなに ならべる用。からだなしで 服だけを 同じ形で作り、まんなかを原点に よせる
const CENTER = { top: [0.78, 1.0], bottom: [0.42, 1.0], hat: [2.8, 0.95], shoes: [0.12, 1.15] };
export function showcase(slot, o) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const P = { torso: new THREE.Group(), legs: new THREE.Group(), head: new THREE.Group(), arms: [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * SHOULDER[0], SHOULDER[1] - 0.04, 0); a.rotation.z = s * 0.75; return a;
  }) };
  P.head.position.y = HEAD_Y; P.head.scale.setScalar(HEAD_K);
  inner.add(P.torso, P.legs, P.head, ...P.arms); DRESS[slot](P, o);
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
