// スノードーム（three.js）
// スマホ本体を ふる・ひねる・かたむけると、加速度とジャイロで なかの雪が舞う。
// 指でも あそべる：よこになぞると なかが回り、タップで雪がとび、木の台のタップで せかいが変わる。
import * as THREE from '../../shared/vendor/three.min.js';
import { paint, starGeo } from '../../shared/parts3d.js';
import { WORLDS, groundAt } from './worlds.js';

const BT = window.BabyToys;
BT.babyProof(); BT.registerSW('../../sw.js'); BT.keepAwake(true);

const canvas = document.getElementById('stage');
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = THREE.MathUtils.clamp;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('sorry').hidden = false; throw e;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 1, 40);
scene.add(new THREE.HemisphereLight('#fff8ec', '#b9a486', 2.1));
const sun = new THREE.DirectionalLight('#fff1da', 2.2);
sun.position.set(-3, 6, 5); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -2.3, right: 2.3, top: 2.3, bottom: -2.8, near: 2, far: 13 });
scene.add(sun);

// ---------- ドーム ----------
// globe（ふると ゆれる）＞ turn（なかみ。オルゴールのように回る）
const R = 1.7;
const globe = new THREE.Group(), turn = new THREE.Group();
scene.add(globe); globe.add(turn);

// 空：ガラスの内がわの奥に見える グラデーション
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
  vertexShader: 'varying float h; void main(){ h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying float h;
    void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-.9, 1.1, h)), 1.);
    #include <colorspace_fragment>
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(R + 0.03, 48, 32), skyMat);
sky.renderOrder = -1; globe.add(sky);

// ガラス：ふちほど白く、左上に まどの うつりこみ。white は せかいが変わるときの ふぶき
const glassMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { white: { value: 0 } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
  fragmentShader: `uniform float white; varying vec3 n; varying vec3 v;
    void main(){
      vec3 N = normalize(n), V = normalize(v);
      float rim = pow(1. - max(dot(N, V), 0.), 2.6);
      vec3 q = reflect(-V, N);
      vec2 w = vec2(dot(q, normalize(vec3(.8, .1, .55))), dot(q, normalize(vec3(0., .85, -.4))));
      vec3 L = normalize(vec3(-.62, .62, .48)), S = normalize(vec3(.7, -.35, .62));
      vec3 X = normalize(cross(vec3(0., 1., 0.), L)), Y = cross(L, X);
      vec2 p = vec2(dot(q, X), dot(q, Y)) / max(dot(q, L), .001);
      float win = dot(q, L) > 0. ? smoothstep(.36, .3, abs(p.x)) * smoothstep(.46, .4, abs(p.y)) * smoothstep(.015, .035, abs(p.x)) * smoothstep(.015, .035, abs(p.y)) : 0.;
      float soft = smoothstep(.965, .995, dot(q, S));
      float a = clamp(rim * .75 + win * .5 + soft * .22, 0., .92);
      gl_FragColor = vec4(vec3(1., .985, .95), max(a, white));
    }`,
});
const glass = new THREE.Mesh(new THREE.SphereGeometry(R + 0.06, 64, 48), glassMat);
glass.renderOrder = 10; globe.add(glass);

// 地面
const gp = []; for (let i = 0; i <= 14; i++) { const r = i / 14 * 1.36; gp.push(new THREE.Vector2(r, groundAt(r * r))); }
const groundMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
const ground = new THREE.Mesh(new THREE.LatheGeometry(gp, 56), groundMat);
groundMat.side = THREE.DoubleSide; ground.receiveShadow = true; turn.add(ground);

// 木目（ペンキの下からも うっすら見える）
function grain() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(110,75,40,${rand(0.02, 0.08)})`; g.lineWidth = rand(0.6, 2.4);
    const y = rand(0, 128), k = rand(0.2, 1), p = rand(0, 6);
    g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / 512 * 6.283 * 2 + p) * k); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t;
}
const wood = grain();
// 角のまるい 円すい台
function drum(r1, y1, r2, y2, b, mat) {
  const p = [new THREE.Vector2(0, y1)];
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push(new THREE.Vector2(r1 - b + Math.sin(a) * b, y1 - b + Math.cos(a) * b)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push(new THREE.Vector2(r2 - b + Math.cos(a) * b, y2 + b - Math.sin(a) * b)); }
  p.push(new THREE.Vector2(0, y2));
  const m = new THREE.Mesh(new THREE.LatheGeometry(p.reverse(), 72), mat);
  m.castShadow = m.receiveShadow = true; return m;
}
const base = new THREE.Group(); globe.add(base);
const baseMat = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6 });
base.add(drum(1.45, -1.1, 1.6, -1.4, 0.06, new THREE.MeshStandardMaterial({ color: '#ecd9b6', map: wood, roughness: 0.7 })));
base.add(drum(1.74, -1.32, 1.9, -2.22, 0.1, baseMat));
const knob = new THREE.Group(); knob.position.set(0, -1.77, 1.8); knob.rotation.x = -0.17; base.add(knob);
const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.14, 48), new THREE.MeshStandardMaterial({ color: '#f7efe0', map: wood, roughness: 0.7 }));
disc.rotation.x = Math.PI / 2; disc.castShadow = disc.receiveShadow = true; knob.add(disc);
const star = new THREE.Mesh(starGeo(0.21, 0.05), paint('#e4b14a')); star.position.z = 0.1; star.castShadow = true; knob.add(star);

// つくえに おちる かげ
{
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 30, 64, 64, 64); gr.addColorStop(0, 'rgba(74,58,44,.5)'); gr.addColorStop(1, 'rgba(74,58,44,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = -2.23; m.renderOrder = -2; scene.add(m);
}

// ---------- せかい ----------
const built = WORLDS.map(() => null);
let world = Math.floor(Math.random() * WORLDS.length), changing = 0, swapped = true;
function showWorld() {
  const w = WORLDS[world];
  if (!built[world]) { built[world] = w.make(); turn.add(built[world].group); }
  built.forEach((b, i) => { if (b) b.group.visible = i === world; });
  skyMat.uniforms.top.value.set(w.sky[0]); skyMat.uniforms.bottom.value.set(w.sky[1]);
  groundMat.color.set(w.ground); baseMat.color.set(w.paint);
  for (const f of flakes) f.stuck = null;
}
// まっしろに ふぶいて、はれたら べつの せかい
function nextWorld() {
  if (changing > 0) return;
  changing = 1.1; swapped = false;
  animate(star, 'spin'); stir(1.5); BT.vibrate([30, 40, 60]); BT.sfx('swish');
}
function updateChange(dt) {
  if (changing <= 0) return;
  changing -= dt;
  const p = 1 - changing / 1.1; // 0→1
  glassMat.uniforms.white.value = p < 0.35 ? p / 0.35 : p < 0.5 ? 1 : Math.max(0, 1 - (p - 0.5) / 0.5);
  if (!swapped && p > 0.4) { swapped = true; world = (world + 1) % WORLDS.length; showWorld(); spinV += 2.2; BT.sfx('chime'); }
  if (changing <= 0) { glassMat.uniforms.white.value = 0; react(built[world].hero, 'hop'); }
}

// ---------- うごき（ぴょん・くるり・ゆらゆら）----------
const anims = new Map(); // もの → { type, t }
const DUR = { hop: 0.75, twirl: 1.1, jiggle: 0.7, spin: 0.8 };
function animate(obj, type) { anims.set(obj, { type, t: 0 }); }
function react(obj, type) {
  animate(obj, type);
  // あたまに つもった雪が はらはら おちる
  for (const f of flakes) if (f.stuck && f.stuck.owner === obj) { f.stuck = null; f.vx += rand(-1, 1); f.vy += rand(0.6, 2); f.vz += rand(-1, 1); }
}
function updateAnims(dt, t) {
  for (const [o, a] of anims) {
    a.t += dt / DUR[a.type]; const p = Math.min(a.t, 1);
    if (a.type === 'spin') { o.rotation.z = -p * p * (3 - 2 * p) * Math.PI * 0.8; if (p === 1) { o.rotation.z = 0; anims.delete(o); } continue; }
    const b = o.userData.base, arc = Math.sin(Math.PI * clamp((p - 0.12) / 0.7, 0, 1));
    const sq = p < 0.12 ? p / 0.12 : p > 0.82 ? Math.sin((p - 0.82) / 0.18 * Math.PI) : -0.5 * Math.max(0, arc);
    if (a.type === 'jiggle') { o.rotation.z = Math.sin(p * 18) * 0.16 * (1 - p); }
    else {
      const e = p * p * (3 - 2 * p);
      o.position.y = b.y + arc * (a.type === 'twirl' ? 0.42 : 0.34);
      o.rotation.y = b.ry + (a.type === 'twirl' ? e * Math.PI * 2 : 0);
      o.scale.set(b.k * (1 + sq * 0.1), b.k * (1 - sq * 0.14), b.k * (1 + sq * 0.1));
    }
    if (p === 1) { o.position.y = b.y; o.rotation.y = b.ry; o.rotation.z = 0; o.scale.setScalar(b.k); anims.delete(o); }
  }
  // まばたき と いき
  for (const o of built[world].pops) {
    if (!o.userData.eyes) continue;
    const c = (t + o.id * 0.7) % 3.9; o.userData.eyes.scale.y = c < 0.14 ? 0.1 : 1;
    if (!anims.has(o)) { const b = o.userData.base; o.scale.y = b.k * (1 + Math.sin(t * 2.4 + o.id) * 0.012); }
  }
}

// ---------- ゆき ----------
// 位置は turn（回るなかみ）の座標。つもった雪は なかみと いっしょに回る
const N = 340;
let energy = 1.2;                              // どれだけ かきまわされているか（0〜2）
const whirl = new THREE.Vector3();             // なかの水の うず（角速度、globe の座標）
const grav = new THREE.Vector3(0, -1, 0);      // 「下」の向き（globe の座標）
let party = 0;                                 // のこり秒数。0より大きいと、雪が いろとりどりの ほしとハートになる
const flakes = Array.from({ length: N }, (_, i) => {
  const p = new THREE.Vector3().randomDirection().multiplyScalar(1.6 * Math.cbrt(Math.random())), k = Math.random();
  return { x: p.x, y: Math.max(p.y, -0.8), z: p.z, vx: 0, vy: 0, vz: 0, size: 0.017 + k * k * 0.03, k: 0.7 + Math.random() * 0.6,
    ph: rand(0, 6.28), i, late: Math.random() * 1.5, rx: rand(0, 6.28), ry: rand(0, 6.28), stuck: null };
});
const shape = (draw) => { const s = new THREE.Shape(); draw(s); return new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 6 }); };
const heart = shape((s) => { s.moveTo(0, -1); s.bezierCurveTo(-1.6, 0.1, -1, 1.1, -0.45, 1); s.quadraticCurveTo(-0.1, 0.95, 0, 0.55); s.quadraticCurveTo(0.1, 0.95, 0.45, 1); s.bezierCurveTo(1, 1.1, 1.6, 0.1, 0, -1); });
const petalShape = new THREE.Shape(); petalShape.moveTo(0, -1); petalShape.bezierCurveTo(-1, -0.3, -0.8, 0.7, -0.3, 1); petalShape.lineTo(0, 0.7); petalShape.lineTo(0.3, 1); petalShape.bezierCurveTo(0.8, 0.7, 1, -0.3, 0, -1);
const flakeMat = (o) => new THREE.MeshLambertMaterial(Object.assign({ emissive: '#ffffff', emissiveIntensity: 0.12 }, o));
const KINDS = {
  snow: { mesh: new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), flakeMat({ emissiveIntensity: 0.3 }), N), k: 1 },
  petal: { mesh: new THREE.InstancedMesh(new THREE.ShapeGeometry(petalShape, 5), flakeMat({ side: THREE.DoubleSide }), N), k: 1.7 },
  star: { mesh: new THREE.InstancedMesh(starGeo(1, 0.3), flakeMat(), N), k: 1.9 },
  heart: { mesh: new THREE.InstancedMesh(heart, flakeMat(), N), k: 1.6 },
};
const color = new THREE.Color();
for (const k of Object.values(KINDS)) {
  k.mesh.frustumCulled = false; k.mesh.count = 0;
  for (let i = 0; i < N; i++) k.mesh.setColorAt(i, color); // 色のバッファを先に作っておく
  turn.add(k.mesh);
}
const toColors = (a) => a.map((c) => new THREE.Color(c));
const PARTY = toColors(['#e4b14a', '#cf5f4a', '#6e9c68', '#4f80ab', '#d98c86', '#fbf4e6']);
const COLORS = WORLDS.map((w) => toColors(w.colors));

function stir(amount) { energy = Math.min(2, energy + amount); lastPlay = clock; }
const tmp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const toTurn = (v) => v.applyAxisAngle(UP, -turn.rotation.y);
// ドームが急に うごいた分、なかの雪は おいていかれて 逆に流れる
function push(x, y, z) {
  toTurn(tmp.set(x, y, z));
  for (const f of flakes) { const q = f.k * rand(0.5, 1); f.vx -= tmp.x * q; f.vy -= tmp.y * q; f.vz -= tmp.z * q; }
}
function puff(p) { // p は turn の座標
  for (const f of flakes) {
    const dx = f.x - p.x, dy = f.y - p.y, dz = f.z - p.z, d = Math.hypot(dx, dy, dz);
    if (d > 1.1) continue;
    const q = (1 - d / 1.1) * 3.4 / (d + 0.02);
    f.stuck = null; f.vx += dx * q; f.vy += dy * q + 0.9; f.vz += dz * q;
  }
}
const g = new THREE.Vector3(), w = new THREE.Vector3();
function hit(f, nx, ny, nz, owner) {
  const vn = f.vx * nx + f.vy * ny + f.vz * nz;
  if (vn < 0) { f.vx -= 1.4 * vn * nx; f.vy -= 1.4 * vn * ny; f.vz -= 1.4 * vn * nz; }
  if (energy < 0.3 && g.x * nx + g.y * ny + g.z * nz < -0.4 && !(owner && anims.has(owner))) f.stuck = { nx, ny, nz, owner };
}
function stepSnow(dt, t) {
  energy *= Math.exp(-dt / 2.4); whirl.multiplyScalar(Math.exp(-dt / 1.8));
  if (party > 0) party -= dt;
  toTurn(g.copy(grav)); toTurn(w.copy(whirl));
  const drag = 1 - Math.exp(-dt * 2.2), A = 1.15 * energy, bumps = built[world].bumps;
  for (const f of flakes) {
    // かきまわすと、つもった雪が すこしずつ まいあがる
    if (f.stuck && energy > 0.3 && Math.random() < energy * dt * 12) {
      const up = rand(1.5, 6) * Math.min(1, 0.35 + energy * 0.6);
      f.stuck = null;
      f.vx += rand(-1.6, 1.6) * energy - g.x * up; f.vy += rand(-0.6, 0.6) * energy - g.y * up; f.vz += rand(-1.6, 1.6) * energy - g.z * up;
    }
    if (f.stuck) {
      // 本体をかたむけて「下」が変わったら、また すべりおちる
      const s = f.stuck; if (g.x * s.nx + g.y * s.ny + g.z * s.nz > -0.25) f.stuck = null; else continue;
    }
    const fall = 0.42 * f.k, s = f.i % 2 ? t : -t; // 半分ずつ逆むきに流して、片側に かたよらないようにする
    const ux = w.y * f.z - w.z * f.y + A * Math.sin(f.y * 3 + s * 2.1 + f.ph) + g.x * fall + 0.09 * Math.sin(t * 1.3 + f.ph);
    const uy = w.z * f.x - w.x * f.z + A * Math.cos(f.x * 2.8 - s * 1.7 + f.ph * 1.3) + g.y * fall;
    const uz = w.x * f.y - w.y * f.x + A * Math.sin(f.x * 3.1 - s * 1.9 + f.ph * 2.1) + g.z * fall + 0.09 * Math.cos(t * 1.1 + f.ph);
    f.vx += (ux - f.vx) * drag; f.vy += (uy - f.vy) * drag; f.vz += (uz - f.vz) * drag;
    const sp = Math.hypot(f.vx, f.vy, f.vz); if (sp > 6) { f.vx *= 6 / sp; f.vy *= 6 / sp; f.vz *= 6 / sp; }
    f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
    const tum = dt * (0.8 + energy * 3); f.rx += tum; f.ry += tum * 0.7;
    // にんぎょう・ガラス・地面に あたる
    for (const b of bumps) {
      const dx = f.x - b.x, dy = f.y - b.y, dz = f.z - b.z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < b.r * b.r && d2 > 1e-6) { const d = Math.sqrt(d2); f.x = b.x + dx / d * b.r; f.y = b.y + dy / d * b.r; f.z = b.z + dz / d * b.r; hit(f, dx / d, dy / d, dz / d, b.owner); break; }
    }
    const q = Math.hypot(f.x, f.y, f.z), max = R - 0.03 - f.size;
    if (q > max) { const m = max / q; f.x *= m; f.y *= m; f.z *= m; hit(f, -f.x / max, -f.y / max, -f.z / max); }
    const fl = groundAt(f.x * f.x + f.z * f.z) + f.size * 0.4;
    if (f.y < fl) { f.y = fl; hit(f, 0, 1, 0); }
  }
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
function drawSnow() {
  const n = { snow: 0, petal: 0, star: 0, heart: 0 }, cols = COLORS[world], kind = WORLDS[world].flake;
  for (const f of flakes) {
    // おまつりの はじめと おわりは、つぶごとに ずらして かわる
    const fancy = party > f.late, name = fancy ? (f.i % 3 ? 'star' : 'heart') : kind, K = KINDS[name];
    const s = (f.size + (name === 'snow' ? 0 : 0.012)) * K.k;
    M.compose(P.set(f.x, f.y, f.z), name === 'snow' ? Q.identity() : Q.setFromEuler(E.set(f.rx, f.ry, 0)), S.set(s, s, s));
    const j = n[name]++;
    K.mesh.setMatrixAt(j, M); K.mesh.setColorAt(j, fancy ? PARTY[f.i % PARTY.length] : cols[f.i % cols.length]);
  }
  for (const k in KINDS) {
    const m = KINDS[k].mesh; m.count = n[k]; m.visible = n[k] > 0;
    if (n[k]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
}

// ---------- ふったとき（本体・指 きょうつう）----------
// ふるたびに「きらきらぼし」が1音ずつ すすむ（おと ありのとき）。音なしでも 振動と絵で わかる
const SONG = [523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523,
  784, 784, 698, 698, 659, 659, 587, 784, 784, 698, 698, 659, 659, 587,
  523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523];
let clock = 0, note = 0, shakes = 0, lastShake = -1, lastPlay = 0;
// まだ一度も さわっていないと ブラウザは音を出さない。そのあいだに ためた音が
// 最初のタップで いっぺんに鳴らないよう、ふったときは「いま鳴らせる」ときだけ鳴らす
function canPlay() { if (!BT.soundOn()) return false; const a = BT.audio(); return !!a && a.state === 'running'; }
function ring() { BT.tone(SONG[note], 0, 0.7, 0.2, 'triangle'); BT.tone(SONG[note] * 2, 0.02, 0.5, 0.06); note = (note + 1) % SONG.length; }
function shook(strength) {
  if (clock - lastShake < 0.26) return;
  lastShake = clock; shakes++;
  if (canPlay()) ring();
  BT.vibrate(strength > 0.6 ? 35 : 15);
  const hero = built[world].hero;
  // たくさん ふると、雪が ほしと ハートになる
  if (shakes % 14 === 0) { party = 9; if (canPlay()) BT.sfx('sparkle'); BT.vibrate([30, 40, 30, 40, 60]); react(hero, 'twirl'); }
  else if (shakes % 4 === 0) react(hero, 'hop');
}

// ---------- 本体を うごかす（加速度＋ジャイロ）----------
// Android の Chrome は許可なしで使える。使えない端末でも、指だけで遊べる
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const low = { x: 0, y: 9.8, z: 0, ready: false };
const peek = { x: 0, y: 0, tx: 0, ty: 0, rest: null }; // かたむけた分だけ、よこ・うえから のぞきこむ
function toScreen(v) { // 端末の向き → いまの画面の向き（x 右、y 上、z 手前）
  const a = ((screen.orientation && screen.orientation.angle) || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), x = v.x;
  v.x = x * c - v.y * s; v.y = x * s + v.y * c; return v;
}
const acc = new THREE.Vector3(), rot = new THREE.Vector3(), down = new THREE.Vector3();
window.addEventListener('devicemotion', (e) => {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x == null) return;
  const sign = IOS ? -1 : 1, gx = a.x * sign, gy = a.y * sign, gz = (a.z || 0) * sign;
  const dt = clamp((e.interval || 16) / 1000, 0.004, 0.1);
  // 重力（ゆっくり変わる分）と ふった力（急に変わる分）に分ける
  if (!low.ready) { low.x = gx; low.y = gy; low.z = gz; low.ready = true; }
  const m = 1 - Math.exp(-dt / 0.18);
  low.x += (gx - low.x) * m; low.y += (gy - low.y) * m; low.z += (gz - low.z) * m;
  const l = e.acceleration;
  if (l && l.x != null) acc.set(l.x * sign, l.y * sign, (l.z || 0) * sign); else acc.set(gx - low.x, gy - low.y, gz - low.z);

  // 「下」の向き。ねかせて持つと奥へ落ちてしまうので、奥ゆきは ひかえめにして 画面の下へ よせる
  toScreen(down.set(-low.x, -low.y, -low.z).divideScalar(9.8));
  peek.tx = clamp(down.x, -0.8, 0.8) * 0.55;
  if (peek.rest === null) peek.rest = down.z;
  peek.rest += (down.z - peek.rest) * (1 - Math.exp(-dt / 6)); // もちかたに なじむ
  peek.ty = clamp((peek.rest - down.z) * 0.5, -0.12, 0.35);
  down.z *= 0.3; down.y -= Math.max(0, 0.6 - Math.hypot(down.x, down.y));
  grav.copy(down).normalize();

  // ふる：1歳児の力でも まうように、弱い動きから ひろう
  const mag = acc.length();
  if (mag > 1.2) {
    toScreen(acc); push(acc.x * dt * 2.6, acc.y * dt * 2.6, acc.z * dt * 2.6);
    pos.vx -= acc.x * dt * 0.5; pos.vy -= acc.y * dt * 0.5;
    stir(Math.min(mag, 25) * dt * 0.55);
    if (mag > 5) shook(mag / 20);
  }
  // ひねる（ジャイロ）：なかの水が おくれて うずになる。rotationRate は alpha=x軸, beta=y軸, gamma=z軸まわり（度/秒）
  const r = e.rotationRate;
  if (r && r.alpha != null) {
    toScreen(rot.set(r.alpha || 0, r.beta || 0, r.gamma || 0));
    const deg = rot.length();
    if (deg > 25) { whirl.addScaledVector(rot, -dt * 0.035).clampLength(0, 3); }
    if (deg > 60) stir(Math.min(deg, 600) * dt * 0.008);
    if (deg > 260) shook(deg / 600);
  }
});

// ---------- 指で さわる ----------
const pos = { x: 0, y: 0, vx: 0, vy: 0 }; // ドームのずれ
let spinV = 0, lean = 0;               // なかみの回る速さ（ラジアン/秒）
const fingers = new Map(), target = { x: 0, y: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  ray.setFromCamera(ndc, camera);
  if (ray.intersectObject(base, true).length) {
    // 台とガラスが重なるところは、手前にあるほうを えらぶ
    const b = ray.intersectObject(base, true)[0], q = ray.intersectObject(glass)[0];
    if (!q || b.distance < q.distance) return { base: true };
  }
  const h = ray.intersectObjects(built[world].pops, true)[0];
  if (h) { let o = h.object; while (o && !o.userData.base) o = o.parent; return { pop: o, point: h.point }; }
  const q = ray.intersectObject(glass)[0];
  return q ? { point: ray.ray.at(q.distance + 1.2, new THREE.Vector3()) } : {};
}
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (e.isPrimary) fingers.clear(); // 離れた知らせが届かなかった指を捨てる
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  const h = pick(e);
  fingers.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false, base: h.base });
  if (h.base) return;
  if (h.point) puff(turn.worldToLocal(h.point.clone()));
  stir(0.35); ring(); BT.vibrate(15);
  if (h.pop) {
    const hero = h.pop.userData.hero;
    react(h.pop, h.pop.userData.eyes ? (Math.random() < 0.25 ? 'twirl' : 'hop') : 'jiggle');
    if (hero) BT.sfx('boing');
  }
});
canvas.addEventListener('pointermove', (e) => {
  const f = fingers.get(e.pointerId); if (!f) return;
  const dx = e.clientX - f.x, size = Math.min(innerWidth, innerHeight);
  f.x = e.clientX; f.y = e.clientY;
  if (Math.hypot(f.x - f.x0, f.y - f.y0) > 14) f.moved = true;
  if (!f.moved) return;
  spinV = clamp(spinV + dx / size * 9, -9, 9);
  target.x = clamp((f.x - f.x0) / size * 1.2, -0.35, 0.35); target.y = clamp(-(f.y - f.y0) / size * 1.6, -0.4, 0.4);
});
function release(e) {
  const f = fingers.get(e.pointerId); if (!f) return;
  fingers.delete(e.pointerId);
  if (f.base && !f.moved && e.type === 'pointerup') nextWorld();
  if (!fingers.size) target.x = target.y = 0;
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

function moveGlobe(dt) {
  const ox = pos.vx, oy = pos.vy, held = fingers.size > 0, k = held ? 420 : 190, c = held ? 30 : 11;
  pos.vx += ((target.x - pos.x) * k - pos.vx * c) * dt; pos.vy += ((target.y - pos.y) * k - pos.vy * c) * dt;
  pos.x = clamp(pos.x + pos.vx * dt, -0.5, 0.5); pos.y = clamp(pos.y + pos.vy * dt, -0.5, 0.5);
  if (held) {
    const dx = pos.vx - ox, dy = pos.vy - oy, dv = Math.hypot(dx, dy);
    if (dv > 0.02) { push(dx * 0.6, dy * 0.6, 0); stir(dv * 0.1); }
    if (dv > 0.5) shook(dv);
  }
  // いきおいよく回したあとは、かおが見える正面へ もどって ゆらゆらする。急に回すと、雪が おくれて うずになる
  const old = spinV; spinV *= Math.exp(-dt * 1.3);
  if (!held && Math.abs(spinV) < 2.5) {
    const a = Math.sin(clock * 0.5) * 0.3 - turn.rotation.y; // 正面からのずれ（近いほうへ回る）
    spinV += (Math.atan2(Math.sin(a), Math.cos(a)) * 2.6 - spinV * 1.4) * dt;
  }
  turn.rotation.y = (turn.rotation.y + spinV * dt) % (Math.PI * 2);
  if (Math.abs(old) > 1.2) { whirl.y = clamp(whirl.y + old * dt * 1.4, -3, 3); stir(Math.abs(old) * dt * 0.22); }
  lean += (clamp(-pos.vx * 0.07, -0.16, 0.16) - lean) * Math.min(1, dt * 14);
  globe.position.set(pos.x, pos.y, 0); globe.rotation.z = lean;
}

// ---------- カメラ ----------
let dist = 12;
function resize() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  const t = Math.tan(camera.fov * Math.PI / 360);
  dist = Math.max(2.4 / t, 2.1 / (t * camera.aspect)) + 1.4; // 高さ4.8・幅4.2 が ちょうど入る
  camera.updateProjectionMatrix();
}
function aim(dt) {
  const m = 1 - Math.exp(-dt * 7);
  peek.x += (peek.tx - peek.x) * m; peek.y += (peek.ty - peek.y) * m;
  const el = 0.13 + peek.y;
  camera.position.set(Math.sin(peek.x) * Math.cos(el) * dist, -0.25 + Math.sin(el) * dist, Math.cos(peek.x) * Math.cos(el) * dist);
  camera.lookAt(0, -0.25, 0);
}

// ---------- まわす ----------
// 端末が追いつかないときは、画質を1段ずつ下げて なめらかさを守る
let quality = 2, slow = 0, frames = 0;
function watchSpeed(raw) {
  if (++frames < 60 || raw > 0.25) return; // はじめと、うらから戻った直後は 見ない
  slow = slow * 0.97 + raw * 0.03;
  if (slow > 0.027) {
    if (quality > 1) { quality = Math.max(1, quality - 0.35); resize(); }
    else if (sun.castShadow) sun.castShadow = false;
    slow = 0; frames = 0;
  }
}
// かげは2回に1回だけ描きなおす（見た目は ほぼ変わらず、描く量が へる）
sun.shadow.autoUpdate = false;
let last = performance.now(), odd = false;
function frame(now) {
  const raw = (now - last) / 1000, dt = clamp(raw, 0.001, 0.033); last = now; clock += dt;
  watchSpeed(raw);
  moveGlobe(dt / 2); moveGlobe(dt / 2);
  updateChange(dt); updateAnims(dt, clock); stepSnow(dt, clock); drawSnow(); aim(dt);
  odd = !odd; if (odd) sun.shadow.needsUpdate = true;
  renderer.render(scene, camera);
  // しばらく さわらないと、じぶんで ふわっと ゆれて さそう
  if (clock - lastPlay > 14) { pos.vx += Math.random() < 0.5 ? 1.6 : -1.6; stir(0.8); react(built[world].hero, 'hop'); }
}
window.addEventListener('resize', resize);
showWorld(); resize();
renderer.setAnimationLoop(frame);
