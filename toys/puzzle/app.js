// かたちパズル（three.js）
// 木の板から ピースをぬくと、下にかくれた絵が「ひょこっ」と出てくる。ピースを もとの穴にもどすと「かぽっ」とはまる。
// 6つとも見つけて 全部もどすと おいわいして、板がくるっと裏がえり、つぎのパズルになる。
import * as THREE from '../../shared/vendor/three.min.js';
import { SHAPES, DECOR, SETS } from './shapes.js';
import { FRIENDS } from './friends.js';

const BT = window.BabyToys;
BT.babyProof(); BT.registerSW('../../sw.js'); BT.keepAwake(true);

const canvas = document.getElementById('stage');
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('sorry').hidden = false; throw e;
}
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;

// ---------- 場面 ----------
// 板のおもてを z=0 とし、手前が +z。盤（board）と ピース置き場は 同じ座標で あつかう
const CELLS = [[-0.99, 1.74], [0.99, 1.74], [-0.99, 0], [0.99, 0], [-0.99, -1.74], [0.99, -1.74]];
const TRAY = [[-1.34, -3.7], [0, -3.7], [1.34, -3.7], [-1.34, -5.02], [0, -5.02], [1.34, -5.02]];
const W = 4.14, H = 5.5, DEEP = 0.3, TABLE = -0.46, THICK = 0.42; // 穴の深さ・つくえの高さ・ピースの厚み
const TRAY_SIZE = 0.8, TRAY_Z = TABLE + THICK * TRAY_SIZE + 0.01, IN_Z = THICK - DEEP; // ピースの原点は 上の面

const scene = new THREE.Scene(); scene.background = new THREE.Color('#cfdcc9');
const camera = new THREE.PerspectiveCamera(26, 1, 1, 90);
scene.add(new THREE.HemisphereLight('#fffaf0', '#b9ad94', 2.2));
const sun = new THREE.DirectionalLight('#fff1da', 2.3);
sun.position.set(-4, 3.5, 10); sun.target.position.set(0, -1.5, 0); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 5.4, bottom: -5.4, near: 1, far: 22 });
scene.add(sun, sun.target);
const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: '#cfdcc9' }));
table.position.z = TABLE; table.receiveShadow = true; scene.add(table);
const board = new THREE.Group(); scene.add(board);

function grain() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 80; i++) {
    g.strokeStyle = `rgba(120,80,40,${rand(0.03, 0.12)})`; g.lineWidth = rand(0.6, 2.6);
    const x = rand(0, 256), k = rand(1, 5), p = rand(0, 6);
    g.beginPath(); for (let y = 0; y <= 512; y += 16) g.lineTo(x + Math.sin(y / 512 * Math.PI * 2 + p) * k, y); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.45, 0.2); return t;
}
const wood = grain();
const mats = {};
const painted = (color, rough = 0.62) => mats[color] || (mats[color] = new THREE.MeshStandardMaterial({ color, map: wood, roughness: rough }));
const BIRCH = painted('#efdcb8', 0.75), BACK = painted('#e2caa0', 0.8), KNOB = painted('#f8ecd4', 0.5);

const solid = (outline, holes, depth, b) => {
  const s = new THREE.Shape(outline); s.holes = holes.map((h) => new THREE.Shape(h));
  return new THREE.ExtrudeGeometry(s, { depth: depth - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3 }).translate(0, 0, b);
};
const scaled = (pts, k, x = 0, y = 0) => pts.map((p) => new THREE.Vector2(p.x * k + x, p.y * k + y));
const plate = (() => {
  const r = 0.36, x = W / 2, y = H / 2, s = new THREE.Shape();
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false); s.absarc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2, false);
  return s.getPoints(10);
})();
const mesh = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };
const knobGeo = [new THREE.CylinderGeometry(0.08, 0.1, 0.16, 20).rotateX(Math.PI / 2).translate(0, 0, 0.07), new THREE.SphereGeometry(0.19, 26, 18).scale(1, 1, 0.8).translate(0, 0, 0.24)];
const leafGeo = new THREE.SphereGeometry(1, 16, 10).scale(1, 0.5, 0.25).rotateZ(0.6), dotGeo = new THREE.CylinderGeometry(1, 1, 1, 24).rotateX(Math.PI / 2);

// ---------- パズルを ならべる ----------
let pieces = [], round = 0, bag = [], disposables = [];
const friendsMade = {};
function nextFriend() {
  if (!bag.length) bag = shuffle(Object.keys(FRIENDS));
  return bag.pop();
}
function build() {
  board.clear(); disposables.forEach((d) => d.dispose()); disposables = [];
  const keep = (g) => { disposables.push(g); return g; };
  const set = SETS[round % SETS.length], cells = round ? shuffle(CELLS) : CELLS, seats = shuffle(TRAY), names = [];
  while (names.length < set.length) { const f = nextFriend(); if (!names.includes(f)) names.push(f); }
  board.add(mesh(keep(solid(plate, set.map(([s], i) => scaled(SHAPES[s], 1, ...cells[i])), DEEP, 0.045).translate(0, 0, -DEEP)), BIRCH));
  board.add(mesh(keep(solid(plate, [], -TABLE - DEEP - 0.01, 0.03).translate(0, 0, TABLE + 0.01)), BACK));
  pieces = set.map(([shape, color], i) => {
    const pts = SHAPES[shape], [hx, hy] = cells[i], [tx, ty] = seats[i];
    // 穴の底：ピースと同じ色を うすくして、どこの穴か 見て分かるように
    const floorMat = keep(new THREE.MeshLambertMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#fff6e2'), 0.62) }));
    const floor = mesh(keep(new THREE.ShapeGeometry(new THREE.Shape(scaled(pts, 1.03)))), floorMat, false);
    floor.position.set(hx, hy, -DEEP + 0.012);
    // 「ここだよ」と光る ふち
    const rim = new THREE.Shape(scaled(pts, 1.17)); rim.holes = [new THREE.Shape(scaled(pts, 1.03))];
    const glowMat = keep(new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, depthWrite: false }));
    const ring = new THREE.Mesh(keep(new THREE.ShapeGeometry(rim)), glowMat);
    ring.position.set(hx, hy, 0.012); ring.visible = false;
    const name = names[i], friend = friendsMade[name] || (friendsMade[name] = FRIENDS[name].make());
    friend.position.set(hx, hy, -DEEP); friend.visible = false;
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    body.add(mesh(keep(solid(scaled(pts, 0.95), [], THICK, 0.05).translate(0, 0, -THICK)), painted(color)));
    knobGeo.forEach((k) => body.add(mesh(k, KNOB)));
    for (const [kind, x, y, r, c] of DECOR[shape] || []) { const d = mesh(kind === 'leaf' ? leafGeo : dotGeo, painted(c), false); d.position.set(x, y, 0.005 + (c === '#fbf4e6' ? 0.006 : 0)); d.scale.set(r, r, kind === 'leaf' ? r : 0.02); body.add(d); }
    g.position.set(hx, hy, IN_Z);
    board.add(floor, ring, friend, g);
    return { shape, i, g, body, ring, friend, name, hx, hy, tx, ty, tr: rand(-0.35, 0.35), state: 'in', found: false, taps: 0, size: 1, up: 0, upV: 0, pop: 0, popV: 0, hopAt: -9, glow: 0, fly: null, hop: null };
  });
  tell();
}
// テスト用：いまの様子（tools/test/bugs.js が見る）
function tell() {
  canvas.dataset.round = round; canvas.dataset.party = party > 0 ? 1 : 0;
  canvas.dataset.pieces = pieces.map((p) => p.state + (p.found ? '+' : '')).join(' ');
}

// ---------- おと ----------
const tok = () => { BT.tone([330, 190], 0, 0.09, 0.3, 'triangle'); BT.noise(0, 0.05, 0.16, 1400); };
const pull = () => { BT.tone([300, 760], 0, 0.13, 0.26); };
// なきごえは 途中で切らず、おわって1秒は つぎを鳴らさない（子どもが ずっと さわっているため）
let crying = false;
function cry(p) {
  const name = FRIENDS[p.name].cry;
  if (!name) { BT.sfx('sparkle'); return; }
  if (crying) return;
  crying = true;
  BT.play(name, { vol: 0.7, onend: () => setTimeout(() => { crying = false; }, 1000) });
}

// ---------- ピースの うごき ----------
let clock = 0, party = 0, flipped = true, lastTouch = 0, activeUntil = 6;
const wake = (sec = 2.5) => { activeUntil = Math.max(activeUntil, clock + sec); };
const allFound = () => pieces.every((p) => p.found);
const away = (p) => Math.hypot(p.g.position.x - p.hx, p.g.position.y - p.hy);

function fly(p, x, y, z, size, turn, sec, arc, done) {
  p.state = 'fly'; tell();
  p.fly = { x0: p.g.position.x, y0: p.g.position.y, z0: p.g.position.z, s0: p.size, r0: p.g.rotation.z, x, y, z, size, turn, sec, arc, t: 0, done };
}
function toTray(p) { fly(p, p.tx, p.ty, TRAY_Z, TRAY_SIZE, p.tr, 0.5, 1.1, () => { p.state = 'tray'; BT.tone([240, 170], 0, 0.07, 0.2, 'triangle'); }); }
function seat(p) {
  const d = away(p);
  p.glow = 0;
  fly(p, p.hx, p.hy, IN_Z, 1, 0, clamp(0.16 + d * 0.12, 0.18, 0.6), d > 1.5 ? 1.2 : 0.25, () => {
    p.state = 'in'; p.taps = 0; p.upV = 1.6; tok(); BT.vibrate(35); puff(p.hx, p.hy, 8);
    if (allFound() && pieces.every((q) => q.state === 'in')) celebrate();
  });
}
function reveal(p) {
  if (!p.found) { p.found = true; puff(p.hx, p.hy, 10); }
  p.popV = 7; p.hopAt = clock + 0.45; p.friend.visible = true; cry(p);
}
function hopFriend(p) { p.hopAt = clock; p.popV += 3; cry(p); BT.vibrate(15); }

function lift(p, finger) {
  p.fromHole = p.state === 'in'; p.armed = !p.fromHole; // ぬいた直後は、穴から いちど はなれるまで はまらない
  p.state = 'held'; p.finger = finger; finger.piece = p;
  if (p.fromHole) { pull(); BT.vibrate(25); reveal(p); } else { BT.sfx('tap'); BT.vibrate(12); p.glow = 1.6; }
  tell();
}
// 指をはなした・ずっと止まっている
function drop(p) {
  const f = p.finger; p.finger = null; if (f) f.piece = null;
  const d = away(p);
  if (p.armed && d < 0.95) { seat(p); return; }
  if (!p.fromHole && f && !f.moved) {
    // おき場のピースを タップ：1回目は 穴が光って教える。2回目は じぶんで とんでいく
    if (++p.taps >= 2) seat(p); else { p.glow = 2.6; toTray(p); }
    return;
  }
  // ちがう穴に おいたら こつんと鳴って もどる（おこらない）
  if (!p.fromHole && pieces.some((q) => q !== p && Math.hypot(p.g.position.x - q.hx, p.g.position.y - q.hy) < 0.75)) { tok(); BT.vibrate(15); }
  if (!p.fromHole) p.glow = 2.6;
  toTray(p);
}

function celebrate() {
  party = 5; flipped = false; tell(); wake(8);
  fingers.forEach((f) => { f.piece = null; });
  pieces.forEach((p, i) => { p.hop = { at: clock + 0.35 + i * 0.16 }; });
  BT.sfx('fanfare'); BT.vibrate([40, 60, 40, 60, 90]);
  for (let i = 0; i < 4; i++) setTimeout(() => puff(rand(-1.4, 1.4), rand(-1.5, 1.5), 14, 1.5), 200 + i * 420);
}
function updateParty(dt) {
  if (party <= 0) return;
  party -= dt;
  // のこり1.4秒で 板が くるっと裏がえり、まよこを向いたとき 中身を入れかえる
  const t = clamp(1 - party / 1.4, 0, 1), e = t * t * (3 - 2 * t);
  if (e > 0.5 && !flipped) { flipped = true; round++; build(); BT.sfx('swish'); }
  board.rotation.y = e < 0.5 ? e * Math.PI : (e - 1) * Math.PI;
  board.position.z = Math.sin(e * Math.PI) * 2.3;
  if (party <= 0) { party = 0; board.rotation.y = 0; board.position.z = 0; tok(); lastTouch = clock; tell(); }
}

const tmp = new THREE.Vector3();
function updatePiece(p, dt) {
  const g = p.g;
  if (p.state === 'held') {
    const f = p.finger, k = 1 - Math.exp(-dt * 22);
    // 指で かくれないよう、すこし上に持つ
    let x = f.x, y = f.y + 0.42; const z = 0.95;
    if (p.fromHole && !f.moved) { x = p.hx; y = p.hy + 0.3; }
    const d = Math.hypot(x - p.hx, y - p.hy);
    if (d > 1.15) p.armed = true;
    if (p.armed && d < 0.95) { const m = 0.55 * (1 - d / 0.95) + 0.25; x = lerp(x, p.hx, m); y = lerp(y, p.hy, m); p.glow = Math.max(p.glow, 0.5); } // 近づくと すいよせる
    g.position.x += (x - g.position.x) * k; g.position.y += (y - g.position.y) * k; g.position.z += (z - g.position.z) * k;
    p.size += (1.06 - p.size) * k; g.rotation.z += -g.rotation.z * k;
    g.rotation.y = clamp((x - g.position.x) * 0.5, -0.35, 0.35); g.rotation.x = clamp(-(y - g.position.y) * 0.5, -0.35, 0.35);
    // 穴の真上まで来たら、指を はなさなくても はまる。止まったままの指（のせっぱなしの親指）からは ピースをはなす
    if (p.armed && away(p) < 0.4) { p.finger = null; f.piece = null; seat(p); } else if (clock - f.movedAt > 2.2) { f.moved = f.moved || p.fromHole; drop(p); }
  } else if (p.state === 'fly') {
    const f = p.fly; f.t = Math.min(1, f.t + dt / f.sec);
    const e = f.t * f.t * (3 - 2 * f.t);
    g.position.set(lerp(f.x0, f.x, e), lerp(f.y0, f.y, e), lerp(f.z0, f.z, e) + Math.sin(f.t * Math.PI) * f.arc);
    p.size = lerp(f.s0, f.size, e); g.rotation.z = lerp(f.r0, f.turn, e);
    g.rotation.x *= Math.exp(-dt * 12); g.rotation.y *= Math.exp(-dt * 12);
    if (f.t >= 1) { p.fly = null; g.rotation.x = g.rotation.y = 0; f.done(); tell(); }
  }
  // ぷるん（はまったとき・さわったとき）
  p.upV += (-p.up * 260 - p.upV * 14) * dt; p.up += p.upV * dt;
  let hz = 0, spin = 0;
  if (p.hop) { // おいわいの ジャンプ
    const t = (clock - p.hop.at) / 0.75;
    if (t >= 1) p.hop = null; else if (t > 0) { hz = Math.sin(t * Math.PI) * 1.1; spin = t * t * (3 - 2 * t) * Math.PI * 2; }
  }
  p.body.position.z = Math.max(0, p.up) + hz; p.body.rotation.z = spin;
  g.scale.setScalar(p.size);
  // かくれた絵：ピースが無いあいだ 出ている
  const out = p.state !== 'in' && !(p.state === 'fly' && p.fly.x === p.hx && p.fly.t > 0.35) ? 1 : 0;
  p.popV += ((out - p.pop) * 170 - p.popV * 13) * dt; p.pop = clamp(p.pop + p.popV * dt, 0, 1.35);
  if (!out && p.pop < 0.06) { p.pop = 0; p.popV = 0; p.friend.visible = false; }
  if (p.friend.visible) {
    const h = clock - p.hopAt, hop = h > 0 && h < 1.2 ? Math.abs(Math.sin(h / 0.4 * Math.PI)) * (1 - h / 1.2) : 0;
    p.friend.scale.set(p.pop, p.pop, Math.max(0.02, p.pop)); p.friend.position.z = -DEEP + p.pop * 0.22 + hop * 0.5;
    p.friend.position.y = p.hy - 0.04 + hop * 0.12; p.friend.rotation.z = Math.sin(clock * 2.6 + p.i) * 0.09; p.friend.rotation.x = 0.22;
  }
  p.glow = Math.max(0, p.glow - dt);
  p.ring.visible = p.glow > 0 && p.state !== 'in';
  if (p.ring.visible) p.ring.material.opacity = Math.min(1, p.glow * 3) * (0.62 + 0.38 * Math.sin(clock * 9));
}

// ---------- きらきら（まるい木の紙ふぶき）----------
const BITS = 90, bits = [], dummy = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sv = new THREE.Vector3(), ax = new THREE.Vector3(0.6, 0.7, 0.2).normalize();
const bitMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.35, 14), new THREE.MeshLambertMaterial(), BITS);
bitMesh.frustumCulled = false; bitMesh.count = 0; scene.add(bitMesh);
const BIT_COLORS = ['#cf5f4a', '#e4b14a', '#4f80ab', '#6e9c68', '#e2a09c', '#fbf4e6'].map((c) => new THREE.Color(c));
function puff(x, y, n, power = 1) {
  for (let i = 0; i < n && bits.length < BITS; i++) {
    const a = rand(0, Math.PI * 2), v = rand(1, 2.6) * power;
    bits.push({ x, y, z: 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(2.5, 5) * power, r: rand(0.045, 0.085), life: 1.1, c: BIT_COLORS[i % 6], a });
  }
  wake();
}
function updateBits(dt) {
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i]; b.life -= dt; if (b.life <= 0) { bits.splice(i, 1); continue; }
    b.vz -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z = Math.max(0.05, b.z + b.vz * dt); b.a += dt * 7;
  }
  bits.forEach((b, i) => {
    bitMesh.setMatrixAt(i, dummy.compose(tmp.set(b.x, b.y, b.z), q0.setFromAxisAngle(ax, b.a), sv.setScalar(b.r * Math.min(1, b.life * 3))));
    bitMesh.setColorAt(i, b.c);
  });
  if (bits.length || bitMesh.count) { bitMesh.instanceMatrix.needsUpdate = true; if (bitMesh.instanceColor) bitMesh.instanceColor.needsUpdate = true; }
  bitMesh.count = bits.length;
}

// ---------- 指 ----------
const fingers = new Map(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function onPlane(e, z) { // 画面の点 → 高さ z の面の上の点
  ray.setFromCamera(ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  const o = ray.ray.origin, d = ray.ray.direction, t = (z - o.z) / d.z;
  return [o.x + d.x * t, o.y + d.y * t];
}
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (e.isPrimary) { fingers.forEach((f) => { if (f.piece) drop(f.piece); }); fingers.clear(); } // 離れた知らせが届かなかった指を捨てる
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  lastTouch = clock; wake();
  const [x, y] = onPlane(e, 0.2), f = { x, y, x0: e.clientX, y0: e.clientY, moved: false, movedAt: clock, piece: null };
  fingers.set(e.pointerId, f);
  if (party > 0) { puff(x, y, 4); BT.sfx('pop'); return; } // おいわいの間は、きらきらが出るだけ（とばない・ちぢまない）
  // いちばん近いものを えらぶ（当たり判定は 大きめ）
  let best = null, bd = 1.05;
  for (const p of pieces) {
    if (p.state === 'in' || p.state === 'tray') { const d = Math.hypot(x - p.g.position.x, y - p.g.position.y); if (d < bd) { bd = d; best = p; } }
  }
  if (!best) {
    const p = pieces.find((q) => q.state !== 'in' && q.friend.visible && Math.hypot(x - q.hx, y - q.hy) < 0.95);
    if (p) { hopFriend(p); p.glow = 0; } else { puff(x, y, 3); BT.sfx('tap'); }
    return;
  }
  // 6つとも見つけたあとは、はまったピースは もう ぬけない（連打でも かならず さいごまで行けるように）
  if (best.state === 'in' && allFound()) { best.upV = 5; BT.sfx('tap'); BT.vibrate(12); return; }
  lift(best, f);
});
canvas.addEventListener('pointermove', (e) => {
  const f = fingers.get(e.pointerId); if (!f) return;
  lastTouch = clock; wake();
  if (Math.hypot(e.clientX - f.x0, e.clientY - f.y0) > 14) f.moved = true;
  const [x, y] = onPlane(e, f.piece ? 0.95 : 0.2);
  if (Math.hypot(x - f.x, y - f.y) > 0.04) f.movedAt = clock;
  f.x = clamp(x, -2.2, 2.2); f.y = clamp(y, -5.8, 2.8);
});
function release(e) {
  const f = fingers.get(e.pointerId); if (!f) return;
  fingers.delete(e.pointerId);
  if (f.piece) drop(f.piece);
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

// しばらく さわらないと、つぎに さわるものが ぴょこっと さそう
function invite() {
  if (party > 0 || clock - lastTouch < 6) return;
  lastTouch = clock - 1.5;
  const p = pieces.find((q) => q.state === 'tray') || pieces.find((q) => q.state === 'in' && !q.found);
  if (p) { p.upV = 5; p.glow = 2; wake(3); }
}

// ---------- カメラ ----------
let quality = 2;
function resize() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality)); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  // 板と おき場が ちょうど入る距離をさがす。上は もどるボタンと カメラ穴のぶん あける
  const safe = document.getElementById('back').getBoundingClientRect().bottom, top = 1 - (safe + 6) / innerHeight * 2, bottom = -0.965, tilt = 0.36;
  const at = (x, y, z) => tmp.set(x, y, z).project(camera);
  let cy = -1.5;
  for (let d = 12; d < 60; d += 0.15) {
    let hi, lo;
    for (let k = 0; k < 4; k++) {
      camera.position.set(0, cy - Math.sin(tilt) * d, Math.cos(tilt) * d); camera.lookAt(0, cy, 0); camera.updateMatrixWorld(true);
      hi = at(0, H / 2, 0).y; lo = at(0, -5.7, TABLE).y;
      cy += ((hi + lo) / 2 - (top + bottom) / 2) * d * Math.tan(camera.fov * Math.PI / 360);
    }
    if (hi - lo <= top - bottom && at(2.13, -H / 2, 0).x < 0.975 && at(2.05, -5.02, 0).x < 0.975) break;
  }
  wake();
}

// ---------- まわす ----------
// 動くものが無いときは 描かない（電池と熱のため）。端末が追いつかないときは 画質を下げる
let last = performance.now(), slow = 0, frames = 0, odd = false;
function watchSpeed(raw) {
  if (++frames < 60 || raw > 0.25) return;
  slow = slow * 0.97 + raw * 0.03;
  if (slow > 0.027) {
    if (quality > 1) { quality = Math.max(1, quality - 0.35); resize(); } else if (sun.castShadow) sun.castShadow = false;
    slow = 0; frames = 0;
  }
}
function frame(now) {
  const raw = (now - last) / 1000, dt = clamp(raw, 0.001, 0.033); last = now; clock += dt;
  invite();
  if (clock > activeUntil && !fingers.size) { slow = 0; return; }
  watchSpeed(raw);
  for (let i = 0; i < 2; i++) for (const p of pieces.slice()) updatePiece(p, dt / 2);
  updateParty(dt); updateBits(dt);
  odd = !odd; if (odd) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
}
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
BT.preload(Object.values(FRIENDS).map((f) => f.cry).filter(Boolean));
build(); resize();
renderer.setAnimationLoop(frame);
// テスト用：ピースや穴が 画面のどこにあるか
window.PuzzleSpots = () => pieces.map((p) => {
  const px = (x, y, z) => { tmp.set(x, y, z).project(camera); return { x: (tmp.x + 1) / 2 * innerWidth, y: (1 - tmp.y) / 2 * innerHeight }; };
  return { state: p.state, found: p.found, at: px(p.g.position.x, p.g.position.y, 0.2), hole: px(p.hx, p.hy, 0.95) };
});
