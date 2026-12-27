// おしたく（three.js）：てあらい → かおあらい → はみがき（うがいまで）→ おきがえ → いってきます！
// セリフは話さない（音は効果音だけ）。音なしでも わかるように、ことばは画面の文字で出す。
// どの場面も「さわれば すすむ」：こする場面は よごれが ぜんぶ消えたら、待つ場面は タップするか少し待つと つぎへ行く。
import * as THREE from '../../shared/vendor/three.min.js';
import { starGeo } from '../../shared/parts3d.js';
import { FRIENDS, TEETH, MOUTH, PAJAMAS, OUTFITS, BAGS, makeFriend, ARM, HEAD_AT, HEAD_R, bendArms, SHOES, makeShoe, dropShoe, PANTS, SHIRT, onHead, stick, stretchLeg, pantsRig, shirtRig, putOn, takeOff, showcase } from './friends.js';
import { BASIN, SPOUT, GERMS, makeRoom, makeTools, makeGerm, makeStain, makeDrop } from './room.js';

const BT = window.BabyToys;
BT.babyProof(); BT.registerSW('../../sw.js'); BT.keepAwake(true);

const canvas = document.getElementById('stage'), word = document.getElementById('word');
const badges = [...document.querySelectorAll('.step')];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const { clamp, lerp } = THREE.MathUtils;
const smooth = (p) => p * p * (3 - 2 * p);
const bouncy = (p) => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('sorry').hidden = false; throw e;
}
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 60);
scene.add(new THREE.HemisphereLight('#fff8ec', '#c9b496', 2.2));
const sun = new THREE.DirectionalLight('#fff1da', 2.0);
sun.position.set(-3, 7, 7); sun.target.position.set(0, 1.2, 0); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025;
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -3, near: 2, far: 17 });
scene.add(sun, sun.target);

const room = makeRoom(scene), tools = makeTools();
for (const k in tools) { tools[k].visible = false; scene.add(tools[k]); }

// ---------- とびちるもの（あわ・しずく・ほし）----------
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
class Bits {
  constructor(geo, mat, n) {
    this.mesh = new THREE.InstancedMesh(geo, mat, n); this.mesh.count = 0; this.mesh.frustumCulled = false; this.n = n; this.list = [];
    for (let i = 0; i < n; i++) this.mesh.setColorAt(i, C.set('#ffffff'));
    scene.add(this.mesh);
  }
  // o: x,y,z,vx,vy,vz, g（重力）, life, s（大きさ）, color, spin, floor（この高さで きえる）
  add(o) { if (this.list.length >= this.n) this.list.shift(); this.list.push(Object.assign({ vx: 0, vy: 0, vz: 0, g: 0, life: 1, t: 0, s: 0.05, color: '#ffffff', spin: 0, floor: -9, r: rand(0, 6) }, o)); }
  step(dt) {
    let j = 0;
    for (const b of this.list) {
      b.t += dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.t > b.life || b.y < b.floor) continue;
      this.list[j++] = b;
    }
    this.list.length = j; this.mesh.count = j; this.mesh.visible = j > 0;
    if (!j) return;
    this.list.forEach((b, i) => {
      const p = b.t / b.life, k = b.s * Math.min(1, p * 8 + 0.2) * (p > 0.7 ? (1 - p) / 0.3 : 1);
      M.compose(P.set(b.x, b.y, b.z), b.spin ? Q.setFromEuler(E.set(Math.sin(b.r + b.t * b.spin) * 0.8, Math.cos(b.r * 2 + b.t * b.spin) * 0.8, b.r + b.t * b.spin)) : Q.identity(), S.setScalar(k));
      this.mesh.setMatrixAt(i, M); this.mesh.setColorAt(i, C.set(b.color));
    });
    this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor.needsUpdate = true;
  }
}
const small = new THREE.SphereGeometry(1, 12, 9);
const bubbles = new Bits(small, new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.8, emissive: '#ffffff', emissiveIntensity: 0.25 }), 90);
const drops = new Bits(small, new THREE.MeshStandardMaterial({ color: '#a9d8ea', transparent: true, opacity: 0.85, roughness: 0.15 }), 160);
const stars = new Bits(starGeo(1, 0.35), new THREE.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: 0.15 }), 130);
const CONFETTI = ['#e4b14a', '#cf5f4a', '#6e9c68', '#4f80ab', '#d98c86', '#fbf4e6'], TWINKLE = ['#f6dd9c', '#fffdf4', '#bfe0ea'];
function sparkle(p, n = 10, colors = TWINKLE, k = 1) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rand(0, 0.5), v = rand(0.5, 1) * k; stars.add({ x: p.x, y: p.y, z: p.z + 0.12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rand(0.1, 0.5), life: rand(0.5, 0.9), s: rand(0.03, 0.055) * k, color: pick(colors), spin: 5 }); }
}
function confetti(n = 60) {
  for (let i = 0; i < n; i++) stars.add({ x: rand(-1.4, 1.4), y: rand(3.2, 4.6), z: rand(0.2, 1.3), vx: rand(-0.3, 0.3), vy: rand(-0.6, 0), g: 0.9, life: rand(1.8, 3.2), s: rand(0.05, 0.085), color: pick(CONFETTI), spin: rand(2, 6), floor: 0.03 });
}
function splash(x, y, z, n = 10, up = 1.6) {
  for (let i = 0; i < n; i++) drops.add({ x: x + rand(-0.1, 0.1), y, z: z + rand(-0.05, 0.1), vx: rand(-0.9, 0.9), vy: rand(0.4, 1) * up, vz: rand(-0.2, 0.8), g: 6, life: 0.9, s: rand(0.02, 0.05), floor: BASIN.y });
}

// からだに くっつく あわ
const N_FOAM = 110;
const foamMesh = new THREE.InstancedMesh(small, new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#dff0f5', emissiveIntensity: 0.3 }), N_FOAM);
foamMesh.frustumCulled = false; foamMesh.count = 0; scene.add(foamMesh);
let foam = [];
function addFoam(on, local, s, life = 1e9) { if (foam.length >= N_FOAM) foam.shift(); foam.push({ on, p: local.clone(), s, t: 0, life, fall: 0, v: 0 }); }
function stepFoam(dt) {
  let i = 0;
  foam = foam.filter((f) => {
    f.t += dt;
    if (f.v) { f.fall += f.v * dt; f.v += dt * 2; }
    const end = f.v ? 1 - f.fall / 0.9 : Math.min(1, (f.life - f.t) * 3);
    if (end <= 0) return false;
    P.copy(f.p); f.on.localToWorld(P); P.y -= f.fall;
    M.compose(P, Q.identity(), S.setScalar(f.s * Math.min(1, f.t * 6 + 0.2) * end)); foamMesh.setMatrixAt(i++, M); return true;
  });
  foamMesh.count = i; foamMesh.visible = i > 0; foamMesh.instanceMatrix.needsUpdate = true;
}
const rinseFoam = () => foam.forEach((f) => { if (!f.v) f.v = rand(0.15, 0.9); });

// ---------- じかんの ながれ ----------
// 場面は async 関数で上から順に書く。とちゅうで別の場面へ とんだら jobs を捨てるので、前の場面の続きは二度と動かない
let clock = 0, jobs = [];
const run = (step) => new Promise((done) => jobs.push({ step, done }));
const wait = (s) => run((dt) => (s -= dt) <= 0);
const until = (f) => run(() => f());
const tween = (dur, f, ease = smooth) => { let t = 0; return run((dt) => { t = Math.min(1, t + dt / dur); f(ease(t), t); return t === 1; }); };
function stepJobs(dt) {
  const now = jobs; jobs = [];
  const left = now.filter((j) => { if (j.step(dt)) { j.done(); return false; } return true; });
  jobs = left.concat(jobs);
}
// タップされるか、limit 秒たつまで待つ（1歳児が気づかなくても とまらない）
// 子どもは たえず さわっているので、タップしていても limit の6わりは かならず見せる（うごきが とばされて 見えなくならないように）
function tapOr(limit) { const n = taps, least = limit * 0.4; return run((dt) => (limit -= dt) <= 0 || (taps > n && limit < least)); }

// ことばは 1行で出す。はばに おさまらないときは 文字を小さくする（せまい画面で 両はしが切れないように）
const span = document.createRange();
function fitWord() {
  word.style.fontSize = ''; if (!word.textContent) return;
  span.selectNodeContents(word); const w = span.getBoundingClientRect().width, max = word.clientWidth - 26;
  if (w > max) word.style.fontSize = (parseFloat(getComputedStyle(word).fontSize) * max / w).toFixed(1) + 'px';
}
function say(text, big) { word.textContent = text; word.classList.remove('pop'); word.classList.toggle('big', !!big); fitWord(); void word.offsetWidth; word.classList.add('pop'); }

// ---------- カメラと へやの色 ----------
const VIEWS = {
  hands: { y: 1.2, z: 0.6, w: 1.06, h: 1.25, el: 0.17, wall: '#c3dde4', floor: '#e6d3ae' },
  face: { y: 1.72, z: 0.4, w: 1.0, h: 1.2, el: 0.1, wall: '#cfe0c4', floor: '#e6d3ae' },
  teeth: { y: 1.6, z: 0.6, w: 0.84, h: 0.86, el: 0.04, wall: '#f2dcae', floor: '#e6d3ae' },
  spit: { y: 1.3, z: 0.6, w: 1.0, h: 1.3, el: 0.12, wall: '#f2dcae', floor: '#e6d3ae' },
  dress: { y: 1.2, z: 0.4, w: 1.2, h: 1.95, el: 0.24, wall: '#f0cdbf', floor: '#ddc39a' },
  sit: { y: 1.02, z: 0.3, w: 1.18, h: 1.5, el: 0.27, wall: '#f0cdbf', floor: '#ddc39a' },
  shoes: { y: 0.98, z: 0.35, w: 1.05, h: 1.35, el: 0.46, wall: '#f0cdbf', floor: '#ddc39a' },
  lace: { y: 0.8, z: 0.5, w: 0.86, h: 1.0, el: 0.5, wall: '#f0cdbf', floor: '#ddc39a' },
  over: { y: 1.5, z: 0.2, w: 1.2, h: 1.75, el: 0.12, wall: '#f0cdbf', floor: '#ddc39a' },
  bye: { y: 1.55, z: 0, w: 1.2, h: 1.85, el: 0.12, wall: '#f0cdbf', floor: '#ddc39a' },
};
const cam = { y: 1.2, z: 0.6, w: 1.06, h: 1.25, el: 0.17 }, tint = { wall: new THREE.Color(), floor: new THREE.Color() };
let view = VIEWS.hands;
function aim(dt) {
  const m = dt ? 1 - Math.exp(-dt * 3.6) : 1;
  for (const k in cam) cam[k] += (view[k] - cam[k]) * m;
  room.wall.material.color.lerp(tint.wall.set(view.wall), m); room.floor.material.color.lerp(tint.floor.set(view.floor), m);
  const t = Math.tan(camera.fov * Math.PI / 360), d = Math.max(cam.h / t, cam.w / (t * camera.aspect));
  camera.position.set(0, cam.y + Math.sin(cam.el) * d, cam.z + Math.cos(cam.el) * d); camera.lookAt(0, cam.y, cam.z);
}

// ---------- どうぶつの うごき ----------
let friend = null, kind = -1;
const REST = { x: 0, in: -0.34, s: 1 };
let pose = REST, wave = 0, headTilt = 0, smiling = 0, squint = 0, hopT = 9, hopH = 0.2, twirlT = 9, giggleT = 9, gulp = 0;
const built = new Map();
function newFriend() {
  if (friend) friend.root.visible = false;
  kind = (kind < 0 ? Math.floor(Math.random() * FRIENDS.length) : (kind + 1 + Math.floor(Math.random() * (FRIENDS.length - 1))) % FRIENDS.length);
  if (!built.has(kind)) { const f = makeFriend(FRIENDS[kind]); scene.add(f.root); built.set(kind, f); }
  friend = built.get(kind); friend.root.visible = true;
}
function wearPajamas() {
  const p = pick(PAJAMAS);
  for (const s of ['shoes', 'bag']) takeOff(friend, s);
  for (const s of ['top', 'bottom', 'hat']) putOn(friend, s, p[s]);
}
function hop(h = 0.2) { hopT = 0; hopH = h; }
function giggle() { giggleT = 0; smiling = Math.max(smiling, 0.9); BT.sfx('boing'); BT.vibrate([20, 40, 20, 40, 20]); }
function mouthTo(w, h, dur = 0.35) { const a = friend.mouth.now.w, b = friend.mouth.now.h, a0 = b > 0.03 ? a : w * 0.6; return tween(dur, (p) => friend.mouth.set(lerp(a0, w, p), lerp(b, h, p))); }
const look = { x: 0, y: 0 };
// うで：ふだんは pose の角度。pose.reach があるときは 手が その場所（どうぶつの座標）へ とどくように 向きと長さを決める。
// pose.palm は 手のひらの向き、pose.k は 動きの はやさ、pose.max は とどく長さ、pose.even は のびても 手と うでの 太さを かえない
const DOWN = new THREE.Vector3(0, -1, 0), AQ = new THREE.Quaternion(), PQ = new THREE.Quaternion(), V = new THREE.Vector3(), ONE = new THREE.Quaternion();
const slim = (a, r, m) => { const l = a.children[0].scale; l.x = l.z = l.x + (r - l.x) * m; }; // うでの ふとさ
function moveArm(a, paw, i, dt) {
  const s = i ? -1 : 1, w = i && wave ? wave : 0, m = 1 - Math.exp(-dt * (pose.k || 7)); let len = pose.s || 1;
  if (pose.bend) { // かおを さわる手。あたまの おもてを すべって うごく（うでは bend が まがって つなぐ）
    const h = hand[i]; pose.bend(i, i ? 1 : -1, V); h.pos.lerp(V, m);
    V.copy(h.pos).sub(HEAD_AT); if (V.length() < HEAD_R + 0.12) h.pos.copy(V.setLength(HEAD_R + 0.12).add(HEAD_AT));
    V.copy(h.pos).sub(a.position); a.scale.setScalar(a.scale.x + (1.3 - a.scale.x) * m); paw.position.y = -V.length() / a.scale.x; a.quaternion.setFromUnitVectors(DOWN, V.normalize());
    PQ.copy(a.quaternion).invert().multiply(AQ.setFromUnitVectors(DOWN, h.on ? V.copy(HEAD_AT).sub(h.pos).normalize() : V.set(0, 0.35, 1).normalize())); paw.quaternion.slerp(PQ, m);
    if (bend) bend.arms[i](h.pos); return;
  }
  paw.position.y += (-ARM - paw.position.y) * m;
  if (pose.reach) {
    pose.reach(i, i ? 1 : -1, V); V.sub(a.position); len = clamp(V.length() / ARM, pose.min || 0.25, pose.max || 1.75); paw.scale.setScalar(paw.scale.x + ((pose.even ? 0.18 / len : pose.paw || 0.18) - paw.scale.x) * m); slim(a, pose.even ? 0.14 / len : pose.paw ? 0.092 : 0.14, m); AQ.setFromUnitVectors(DOWN, V.normalize());
  } else {
    paw.scale.setScalar(paw.scale.x + (0.18 - paw.scale.x) * m); slim(a, 0.14, m);
    AQ.setFromEuler(E.set(lerp(pose.x, -0.25, w) + (pose.rub ? Math.sin(clock * 9 + i * 3.14) * pose.rub : 0), 0, s * lerp(pose.in, -2.5 + Math.sin(clock * 11) * 0.35, w)));
  }
  a.quaternion.slerp(AQ, w ? 0.4 : m); a.scale.setScalar(a.scale.x + (len - a.scale.x) * m);
  if (pose.palm) PQ.copy(a.quaternion).invert().multiply(AQ.setFromUnitVectors(DOWN, pose.palm(i, i ? 1 : -1, V).normalize()));
  paw.quaternion.slerp(pose.palm ? PQ : ONE, m);
}
const hand = [0, 1].map(() => ({ pos: new THREE.Vector3(), n: new THREE.Vector3(), left: 0, on: false })); // かおを あらう 左右の手
let bend = null;
function startBend() {
  endBend(); bend = bendArms(friend);
  friend.arms.forEach((a, i) => { hand[i].pos.set(0, friend.paws[i].position.y * a.scale.x, 0).applyQuaternion(a.quaternion).add(a.position); hand[i].left = 0; hand[i].on = false; });
}
function endBend() { if (bend) bend.dispose(); bend = null; }
// ねむけ：wake は energy を おいかける。0 ねむい（まぶたが おちて こっくり）→ 1 げんき（目が ぱっちり、まゆげが キリッ）
const WAKE = [0, 0.3, 0.65, 0.85];
let energy = 0, wake = 0;
const wakeUp = (to, by) => { energy = Math.max(energy, Math.min(to, energy + by)); };
function drowsy(dt) {
  const f = friend; wake += (energy - wake) * (1 - Math.exp(-dt * 2.5));
  const sleepy = clamp(1 - wake / 0.7, 0, 1), c = (clock % 4.2) / 4.2, nod = c < 0.72 ? smooth(c / 0.72) : c < 0.8 ? 1 - (c - 0.72) / 0.08 : 0; // ゆっくり おちて、はっと もどる
  const open = clamp(lerp(0.4, 1, 1 - sleepy) - nod * sleepy * 0.45, 0, 1);
  f.lids.children.forEach((l) => { l.rotation.x = lerp(0.95, -1.35, open); }); f.lids.visible = f.open.visible && open < 0.98;
  const brow = smooth(clamp((wake - 0.8) / 0.15, 0, 1)); f.brows.visible = brow > 0.01; // 出るときは はじめから 見える大きさで（ちいさな点に 見えないように）
  f.brows.children.forEach((b) => { b.scale.setScalar(0.45 + 0.55 * brow); b.rotation.z = b.userData.s * 0.3 * brow; });
  if (f.snot.visible) f.snot.scale.setScalar(0.09 + 0.05 * Math.sin(clock * 1.9));
  return { tilt: sleepy * (0.05 + nod * 0.2), roll: Math.sin(clock * 0.9) * 0.09 * sleepy };
}
function popSnot() { if (!friend.snot.visible) return; friend.snot.visible = false; friend.snot.getWorldPosition(P); for (let i = 0; i < 8; i++) drops.add({ x: P.x, y: P.y, z: P.z + 0.1, vx: rand(-0.8, 0.8), vy: rand(0, 1), vz: 0.3, g: 5, life: 0.5, s: 0.025 }); BT.sfx('pop'); }
// すわる（sit 0〜1）と、かた足ずつの のび（k）・もちあげ（up）・つまさき（point）
let sit = 0; const legs = [{ k: 1, up: 0, point: 0 }, { k: 1, up: 0, point: 0 }];
const STOOL = { prop: 'stool', lean: 1.5, lift: 0.12 }, CHAIR = { prop: 'chair', lean: 0.6, lift: 0.24 }; let seat = STOOL; // すわるもの・あしの かたむき・こしの高さ
const layLeg = (i) => -sit * seat.lean - legs[i].up;
function moveFriend(dt) {
  const f = friend, m = 1 - Math.exp(-dt * 7);
  hopT += dt; twirlT += dt; giggleT += dt; smiling = Math.max(0, smiling - dt); squint = Math.max(0, squint - dt);
  const hp = clamp(hopT / 0.55, 0, 1), arc = Math.sin(hp * Math.PI), land = hp > 0.8 && hp < 1 ? Math.sin((hp - 0.8) / 0.2 * Math.PI) : 0;
  f.root.position.y = arc * hopH * (0.4 + 0.6 * wake) + sit * seat.lift;
  for (const k of ['stool', 'chair']) { const q = room[k]; q.visible = sit > 0.01 && seat.prop === k; q.scale.setScalar(Math.min(1, sit * 2.5) || 0.01); q.rotation.y = f.root.rotation.y; }
  f.root.scale.set(size * (1 + land * 0.05), size * (1 - land * 0.07 + Math.sin(clock * 2.4) * 0.006), size * (1 + land * 0.05));
  f.root.rotation.y = turn + (twirlT < 0.9 ? smooth(twirlT / 0.9) * Math.PI * 2 : 0);
  f.arms.forEach((a, i) => moveArm(a, f.paws[i], i, dt));
  f.legs.forEach((l, i) => { l.rotation.x = layLeg(i); stretchLeg(l, legs[i].k, legs[i].point); });
  // さわっているほうを みる
  const on = finger.down && busy ? 1 : 0;
  look.x += (on * clamp(finger.nx, -1, 1) * 0.2 - look.x) * m; look.y += (on * clamp(finger.ny, -1, 1) * -0.1 - look.y) * m;
  f.happy.visible = smiling > 0 || squint > 0; f.open.visible = !f.happy.visible; const nap = drowsy(dt);
  f.head.rotation.x += (headTilt + nap.tilt * (pose.bend || headTilt ? 0.3 : 1) + look.y - f.head.rotation.x) * m;
  f.head.rotation.y = look.x + (gulp ? Math.sin(clock * 17) * 0.06 * gulp : 0);
  f.head.rotation.z = giggleT < 0.8 ? Math.sin(giggleT * 28) * 0.09 * (1 - giggleT / 0.8) : Math.sin(clock * 1.3) * 0.015 + nap.roll;
  f.open.scale.y = (clock + 1) % 3.7 < 0.13 ? 0.1 : 1;
  f.puffs.forEach((p, i) => {
    p.visible = gulp > 0.02; const k = 0.72 + gulp * (0.4 + Math.sin(clock * 15 + i * 2.6) * 0.13); p.scale.setScalar(k);
  });
}
let size = 1, turn = 0;

// ---------- こする ----------
// 当たり判定は画面の上の距離で見る。小さな指が すこし ずれていても とどく
let busy = null;   // いまの こする場面 { list, tool, sound, surf(こすると あわが つくところ), done }
let lastFoam = 0, lastNoise = 0, lastBuzz = 0;
const px = new THREE.Vector3();
function onScreen(obj) { obj.getWorldPosition(px).project(camera); return { x: (px.x + 1) / 2 * innerWidth, y: (1 - px.y) / 2 * innerHeight }; }
const unit = () => innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(P.set(0, cam.y, cam.z + 0.5))); // 1の長さが画面で何pxか
function addSpot(obj, parent, n, r, o = {}) {
  stick(obj, n, o.dist || 1); obj.scale.setScalar(0.001); parent.add(obj);
  const spot = Object.assign({ obj, parent, n, r, hp: 1, max: 1, t: rand(0, 6), shown: 0, reach: 0.2 }, o); busy.list.push(spot); return spot;
}
function stepSpots(dt) {
  if (!busy) return;
  for (const s of busy.list) {
    if (s.hp <= 0) continue;
    s.t += dt; s.shown = Math.min(1, s.shown + dt * 4);
    s.obj.scale.setScalar(s.r * (0.5 + s.hp * 0.5) * Math.max(0.01, bouncy(s.shown)) * (s.live ? 1 + Math.sin(s.t * 6) * 0.05 : 1));
    if (s.live) { stick(s.obj, s.n, s.dist || 1); s.obj.rotateZ(Math.sin(s.t * 4) * 0.2); }
  }
}
function clearSpots() { if (busy) for (const s of busy.list) s.obj.removeFromParent(); busy = null; }
const ray = new THREE.Raycaster(), inv = new THREE.Matrix4(), lr = new THREE.Raycaster().ray, ball1 = new THREE.Vector3(), hitP = new THREE.Vector3(), ndc = new THREE.Vector2();
// 半径1の球として作ってある あたま・手に、指の線が当たる点（その部品の座標）
function touchBall(mesh) {
  lr.copy(ray.ray).applyMatrix4(inv.copy(mesh.matrixWorld).invert());
  const b = lr.origin.dot(lr.direction), c = lr.origin.lengthSq() - 1, d = b * b - c;
  return d < 0 ? null : lr.at(-b - Math.sqrt(d), ball1);
}
function scrub(x, y, moved, tap) {
  if (!busy) return false;
  let hit = false; const u = unit();
  for (const s of busy.list) {
    if (s.hp <= 0 || s.shown < 0.6) continue;
    const q = onScreen(s.obj), d = Math.hypot(q.x - x, q.y - y);
    if (d > Math.max(30, u * s.reach)) continue;
    hit = true; s.hp -= (tap ? 0.36 : 0.006 + Math.min(moved, 40) * 0.012) / s.max;
    if (s.hp <= 0) {
      s.obj.getWorldPosition(P); sparkle(P); s.obj.removeFromParent(); BT.vibrate(40); BT.sfx(s.sound || 'sparkle');
      if (busy.clean) busy.clean(s);
    } else if (busy.flee > 0 && s.live && s.max === 1 && s.hp < 0.5) flee(s);
  }
  const now = performance.now();
  if (busy.surf && moved > 2 && now - lastFoam > 45) {
    for (const mesh of busy.surf) {
      const p = touchBall(mesh); if (!p) continue;
      if (busy.foamIn && !busy.foamIn(p)) break;
      lastFoam = now;
      const w = mesh.getWorldScale(S).x; for (let i = 0; i < 2; i++) { hitP.copy(p); for (const a of ['x', 'y', 'z']) hitP[a] += rand(-0.08, 0.08) / w; hitP.normalize();
      addFoam(mesh, hitP, rand(0.04, 0.085), busy.foamLife); }
      if (Math.random() < 0.3) { mesh.localToWorld(P.copy(p)); bubbles.add({ x: P.x, y: P.y, z: P.z + 0.1, vx: rand(-0.2, 0.2), vy: rand(0.25, 0.6), vz: 0.15, life: rand(0.9, 1.6), s: rand(0.025, 0.06), color: pick(['#ffffff', '#e3f3f8', '#fbe6ea']) }); }
      break;
    }
  }
  if (hit && now - lastBuzz > 140) { BT.vibrate(12); lastBuzz = now; }
  if (moved > 5 && now - lastNoise > 210) { lastNoise = now; if (busy.sound) BT.sfx(busy.sound); }
  return hit;
}
// ばいきんが あいている歯へ ぴょんと にげる
function flee(s) {
  const free = TEETH.filter((n) => !busy.list.some((o) => o.hp > 0 && o.n.distanceTo(n) < 0.1)); if (!free.length) return;
  busy.flee--; s.n = pick(free); s.shown = 0; s.hp = 0.6; BT.sfx('boing');
}

// ---------- ゆび ----------
const finger = { id: null, down: false, x: 0, y: 0, nx: 0, ny: 0, idle: 0 };
let taps = 0, onTap = null, onRub = null, tool = null, park = new THREE.Vector3();
const toolGoal = new THREE.Vector3();
function castTo(x, y) { ndc.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); finger.nx = ndc.x; finger.ny = ndc.y; ray.setFromCamera(ndc, camera); }
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  finger.id = e.pointerId; finger.down = true; finger.x = e.clientX; finger.y = e.clientY; finger.idle = 0; taps++;
  castTo(e.clientX, e.clientY);
  if (onTap) { onTap(e.clientX, e.clientY); return; }
  const hit = scrub(e.clientX, e.clientY, 0, true);
  if (!hit && friend && turn === 0) {
    const p = touchBall(friend.skull), m = p && Math.abs(p.x) < MOUTH.w && Math.abs(p.y - MOUTH.y) < MOUTH.h;
    // かおを こちょこちょ。それ以外の ところも、さわったら かならず なにか おこる
    if (p && !(m && friend.mouth.now.h > 0.1)) giggle();
    else if (!p) { ray.ray.at(camera.position.length() - 1.6, P); sparkle(P, 6); BT.vibrate(12); BT.sfx('tap'); }
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== finger.id || !finger.down) return;
  const moved = Math.hypot(e.clientX - finger.x, e.clientY - finger.y);
  finger.x = e.clientX; finger.y = e.clientY; finger.idle = 0; castTo(finger.x, finger.y);
  if (onRub) onRub(moved); else if (!onTap) scrub(finger.x, finger.y, moved, false);
});
const release = (e) => { if (e.pointerId === finger.id) { finger.down = false; finger.id = null; } };
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);

function hold(t, x, y, z) {
  if (tool) tool.visible = false;
  tool = t || null; if (!t) return;
  park.set(x, y, z); t.visible = true; t.position.set(x + 1.2, y - 0.6, z); t.rotation.set(0, 0, t.userData.rz); t.scale.setScalar(1);
}
function moveTool(dt) {
  finger.idle += dt;
  if (!tool) return;
  let k = 30;
  if (finger.down) { ray.ray.at((park.z - ray.ray.origin.z) / ray.ray.direction.z, toolGoal); } else {
    k = 6; toolGoal.copy(park); toolGoal.y += Math.sin(clock * 3) * 0.03;
    // しばらく さわらないと、どうぐが じぶんで うごいて「ここを こするよ」と さそう
    const s = busy && finger.idle > 3.5 && busy.list.find((q) => q.hp > 0);
    if (s) { s.obj.getWorldPosition(P); const c = (finger.idle - 3.5) % 4; if (c < 2.4) { toolGoal.set(P.x + Math.sin(c * 11) * 0.12 * (c > 0.5 ? 1 : 0), P.y, park.z); } }
  }
  tool.position.lerp(toolGoal, 1 - Math.exp(-dt * k));
  tool.rotation.z = tool.userData.rz + Math.sin(clock * (finger.down ? 14 : 3)) * 0.05;
}

// ---------- みず ----------
let flowing = false, flowT = 0;
function flow(on) { flowing = on; room.stream.visible = on; if (on) { room.pool.visible = true; flowT = 0; } }
function stepWater(dt) {
  if (!flowing) { if (room.pool.visible) { room.pool.scale.setScalar(Math.max(0.01, room.pool.scale.x - dt)); if (room.pool.scale.x < 0.05) room.pool.visible = false; } return; }
  flowT -= dt; room.pool.scale.setScalar(Math.min(1, room.pool.scale.x + dt * 1.5));
  const top = 1.06, bottom = BASIN.y + 0.13; room.stream.scale.set(1 + Math.sin(clock * 31) * 0.12, top - bottom, 1 + Math.cos(clock * 27) * 0.12); room.stream.position.y = (top + bottom) / 2;
  if (Math.random() < dt * 60) splash(rand(-0.3, 0.3), rand(0.85, 1.05), SPOUT.z + 0.1, 1, 1.2);
  if (flowT <= 0) { flowT = 0.22; BT.noise(0, 0.32, 0.09, 1100); }
}

// ---------- ばめん ----------
// てを こすりあわせる：てのひら → てのこう → はんたいの てのこう。どこを さわっても こする
const RUB = [
  { reach: (i, s, v) => { const r = Math.sin(clock * 13) * s; return v.set(s * 0.27, 0.84 + r * 0.09, 1.02 + r * 0.1); }, palm: (i, s, v) => v.set(-s, 0, 0.12) },
  ...[0, 1].map((top) => ({
    reach: (i, s, v) => { const r = Math.sin(clock * 13); return i === top ? v.set(s * 0.06 + r * 0.17, 0.98, 1.04 + Math.cos(clock * 13) * 0.04) : v.set(s * 0.08 - r * 0.04, 0.68, 1.02); },
    palm: (i, s, v) => v.set(-s * 0.3, -1, i === top ? 0.1 : 0.35),
  })),
].map((p) => Object.assign(p, { k: 24 }));
const SHOW = { reach: (i, s, v) => v.set(s * 0.36, 0.86 + Math.sin(clock * 3 + i) * 0.015, 0.95), palm: (i, s, v) => v.set(-s * 0.1, 0.12, 1), k: 9 }; // てのひらを みせる
function lather(dt, k = 1) {
  if (Math.random() > dt * 34 * k) return;
  const m = pick(friend.paws).children[0]; hitP.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); addFoam(m, hitP, rand(0.04, 0.09));
  if (Math.random() < 0.35) { m.localToWorld(P.copy(hitP)); bubbles.add({ x: P.x, y: P.y, z: P.z + 0.1, vx: rand(-0.35, 0.35), vy: rand(0.3, 0.7), vz: 0.15, life: rand(0.9, 1.6), s: rand(0.025, 0.065), color: pick(['#ffffff', '#e3f3f8', '#fbe6ea']) }); }
}
// よごれが 手から ぽーんと とんでいく
const flying = new Set(); // とんでいる とちゅうで 場面がとんだら reset で かたづける
function flick(s) {
  s.hp = 0; const o = s.obj; scene.attach(o); flying.add(o); const p = o.position.clone(), k = o.scale.x, d = p.x < 0 ? -1 : 1; sparkle(p, 8);
  BT.sfx(s.sound || 'sparkle'); BT.vibrate(40);
  tween(0.7, (q, t) => { o.position.set(p.x + d * t * 1.1, p.y + Math.sin(t * 2.4) * 0.8, p.z + 0.35 + t * 0.2); o.rotation.z = -d * t * 7; o.scale.setScalar(k * (1 - t * t) + 0.001); if (t === 1) { o.removeFromParent(); flying.delete(o); } }, (t) => t);
}

async function hands() {
  view = VIEWS.hands; say('てを ごしごし'); pose = SHOW;
  busy = { list: [] };
  let left = 0, done = 0, noise = 0, hint = 0;
  onTap = () => { popSnot(); left = Math.max(left, 1.3); BT.vibrate(15); }; onRub = (moved) => { if (moved > 2) left = Math.max(left, 0.6); };
  const soap = tools.soap, dish = new THREE.Vector3(-0.8, 0.52, 1.42), at = new THREE.Vector3(); soap.visible = true; soap.scale.setScalar(1); soap.position.copy(dish); soap.rotation.set(-1.2, 0, 0.1);
  const spots = [[0, 0.1], [0.62, 0.35], [-0.6, 0.25], [0.35, -0.6], [-0.4, -0.55]];
  friend.paws.forEach((paw) => shuffle(spots).slice(0, 3).forEach(([x, z], i) => {
    const n = new THREE.Vector3(x, -1, z).normalize();
    if (i < 2) addSpot(makeGerm(pick(GERMS)), paw, n, 0.34, { live: true, dist: 1.02 });
    else addSpot(makeStain('#7d5b40'), paw, n, 0.4, { sound: 'pop', dist: 1.0 });
  }));
  if (wake < 0.1) { // ねおき：はなちょうちんと、おおあくび
    friend.snot.visible = true; const me = friend;
    wait(0.9).then(() => { say('ふわぁ〜'); return mouthTo(0.27, 0.23, 0.5); }).then(() => wait(0.7)).then(() => mouthTo(0.2, 0, 0.35)).then(() => { me.mouth.set(0, 0); say('てを ごしごし'); });
  }
  const order = shuffle(busy.list), EACH = 0.75;
  await run((dt) => {
    // しばらく さわらないと、じぶんで ちょっとだけ こすって さそう（よごれは おちない）
    hint = finger.idle > 3.5 && left <= 0 ? hint + dt : 0; const show = hint > 0 && hint % 3.2 < 0.9, rubbing = left > 0;
    if (finger.down) left = Math.max(left, 0.15);
    left -= dt; const n = Math.min(2, Math.floor(done / EACH / 2)); pose = rubbing || show ? RUB[n] : SHOW;
    if (rubbing) {
      const before = Math.floor(done / EACH); done += dt; lather(dt);
      if (Math.floor(done / EACH) > before) { flick(order[before]); wakeUp(0.3, 0.05); }
      if ((noise -= dt) <= 0) { noise = 0.24; BT.sfx('brush'); BT.vibrate(12); }
    } else if (show) lather(dt, 0.3);
    at.copy(rubbing && n === 0 ? P.set(0, 0.9 + Math.sin(clock * 13) * 0.05, 1.22) : dish); soap.position.lerp(at, 1 - Math.exp(-dt * 12)); soap.rotation.x += ((rubbing && n === 0 ? 0 : -1.2) - soap.rotation.x) * Math.min(1, dt * 10);
    return done / EACH >= order.length;
  });
  onTap = onRub = null; clearSpots(); soap.visible = false; pose = SHOW; smiling = 1; BT.sfx('chime');
  // じゃぐちを ひねって ながす
  let turning = true; run(() => { room.tap.rotation.y = Math.sin(clock * 9) * 0.35; room.tap.scale.setScalar(1.15 + Math.sin(clock * 9) * 0.12); return !turning; });
  say('おみず じゃー'); await tapOr(2.2);
  turning = false; await wait(0.02); room.tap.scale.setScalar(1); BT.sfx('tap'); tween(0.3, (p) => { room.tap.rotation.y = p * 3; });
  flow(true); pose = RUB[0]; rinseFoam(); await wait(2.3); rinseFoam();
  flow(false); pose = SHOW; await wait(0.5);
  friend.paws.forEach((p) => { p.getWorldPosition(P); sparkle(P, 14, TWINKLE, 1.2); });
  await praise('ぴかぴか！'); pose = REST;
}

async function face() {
  view = VIEWS.face; say('おかおを あわあわ'); pose = REST;
  busy = { list: [] }; startBend(); headTilt = 0.26; // せんめんきの ほうへ すこし うつむく
  await wait(0.5);
  const at = shuffle([[-0.62, -0.12], [0.6, -0.2], [0.05, 0.56], [-0.32, -0.5], [0.36, -0.46], [0.62, 0.36], [-0.58, 0.42]]).slice(0, 5);
  at.forEach(([x, y], i) => addSpot(makeStain(['#c8564c', '#7a5238', '#d99a3e'][i % 3]), friend.head, onHead(x, y), rand(0.16, 0.21), { sound: 'pop', dist: 1.0 }));
  await rubFace();
  clearSpots(); smiling = 1; BT.sfx('chime');
  say('おみずで ばしゃばしゃ'); await tapOr(2); squint = 3;
  // 両手で ほっぺを ばしゃばしゃ
  flow(true); hand.forEach((h) => { h.on = true; });
  pose = { bend: (i, s, v) => { const n = Math.sin(clock * 11 + i * 0.6); return onFace(v.copy(onHead(s * 0.42, -0.2 + n * 0.28)), 0.12); }, k: 20 };
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 22; i++) drops.add({ x: rand(-0.45, 0.45), y: rand(0.9, 1.2), z: rand(1.0, 1.25), vx: rand(-0.7, 0.7), vy: rand(2.4, 4.2), vz: rand(-0.4, 0.5), g: 7, life: 1.1, s: rand(0.025, 0.06), floor: 0.5 });
    BT.noise(0, 0.4, 0.18, 900); BT.vibrate(30); if (k) rinseFoam(); await wait(0.5);
  }
  // つめたい おみずで 目が ぱっちり
  flow(false); squint = 0; energy = 0.65; hand.forEach((h) => { h.on = false; h.left = 0; });
  say('タオルで ふきふき');
  busy = { list: [] };
  for (const [x, y] of [[-0.55, 0.3], [0.5, 0.42], [-0.1, 0.62], [0.66, -0.2], [-0.62, -0.28], [0.12, -0.6], [0.2, 0.38], [-0.28, -0.52], [0.45, -0.45], [-0.34, 0.5]]) addSpot(makeDrop(), friend.head, onHead(x, y), rand(0.065, 0.09), { sound: 'tap', dist: 1.02 });
  await wipeFace();
  clearSpots(); endBend(); pose = REST; headTilt = 0; friend.head.getWorldPosition(P); P.z += 0.8; sparkle(P, 18, TWINKLE, 1.8);
  await praise('さっぱり！');
}
// あたまの座標の点 → 手を おく ところ（どうぶつの座標）。out だけ うかせる
function onFace(v, out) { v.setLength(1 + out / HEAD_R); friend.head.localToWorld(v); return friend.root.worldToLocal(v); }
// タップした（なぞった）ところを、どうぶつが じぶんの手で こする
async function rubFace() {
  let cur = 1, noise = 0, hint = 0; const at = new THREE.Vector3(), rest = () => busy.list.filter((s) => s.hp > 0);
  const goTo = (n, first, time) => {
    if (first || (Math.abs(n.x) > 0.3 && (n.x > 0) !== !!cur)) cur = n.x < 0 ? 0 : 1;
    hand[cur].n.copy(n); hand[cur].left = Math.max(hand[cur].left, time);
  };
  const touch = (first, time) => {
    const p = touchBall(friend.skull), free = rest(); if (!p && !free.length) return;
    const far = (s) => { if (p) return s.n.distanceTo(p); const q = onScreen(s.obj); return Math.hypot(q.x - finger.x, q.y - finger.y); };
    const near = free.sort((a, b) => far(a) - far(b))[0];
    if (near && (!p || far(near) < 0.4)) goTo(near.n, first, time); // ちかくの よごれに すいつく。かおの外を さわっても いちばん ちかい よごれへ
    else goTo(at.copy(p).setZ(Math.max(p.z, 0.25)).normalize(), first, time);
  };
  onTap = () => { touch(true, 1); BT.vibrate(15); }; onRub = (moved) => { if (moved > 2) touch(false, 0.5); };
  pose = { k: 15, bend: (i, s, v) => {
    const h = hand[i]; if (!h.on) return v.set(s * 0.4, 0.92 + Math.sin(clock * 2.6 + i) * 0.02, 0.8);
    const c = clock * 13; return onFace(v.set(h.n.x + Math.cos(c) * 0.11, h.n.y + Math.sin(c) * 0.11, h.n.z), 0.12);
  } };
  await run((dt) => {
    hint = finger.idle > 3.5 && hand.every((h) => h.left <= 0) ? hint + dt : 0; const show = hint > 0 && hint % 3.4 < 1.2 && rest()[0]; // さそう
    if (show) { cur = show.n.x < 0 ? 0 : 1; hand[cur].n.copy(show.n); }
    if (finger.down) hand[cur].left = Math.max(hand[cur].left, 0.15);
    if (finger.down && finger.idle > 1 && !rest().some((s) => s.n.distanceTo(hand[cur].n) < 0.42) && rest()[0]) goTo(rest()[0].n, true, 0.6); // にぎりっぱなしの指でも、つぎの よごれへ すすむ
    hand.forEach((h, i) => {
      h.left -= dt; h.on = h.left > 0 || (!!show && i === cur); if (h.left <= 0) return;
      friend.head.worldToLocal(friend.paws[i].getWorldPosition(at)).normalize(); if (at.distanceTo(h.n) > 0.45) return; // まだ とどいていない
      if (h.n.y > -0.1) squint = 0.15;
      if (Math.random() < dt * 40) {
        hitP.copy(at); for (const a of ['x', 'y', 'z']) hitP[a] += rand(-0.24, 0.24); hitP.normalize(); addFoam(friend.skull, hitP, rand(0.04, 0.085));
        if (Math.random() < 0.3) { friend.head.localToWorld(P.copy(hitP)); bubbles.add({ x: P.x, y: P.y, z: P.z + 0.15, vx: rand(-0.3, 0.3), vy: rand(0.25, 0.6), vz: 0.15, life: rand(0.9, 1.6), s: rand(0.025, 0.06), color: pick(['#ffffff', '#e3f3f8', '#fbe6ea']) }); }
      }
      for (const s of rest()) {
        if (s.n.distanceTo(at) > 0.42) continue;
        s.hp -= dt / (0.5 * s.max); if (s.hp > 0) continue;
        s.obj.getWorldPosition(P); sparkle(P); s.obj.removeFromParent(); BT.vibrate(40); BT.sfx(s.sound); wakeUp(0.5, 0.04);
      }
      if ((noise -= dt) <= 0) { noise = 0.24; BT.sfx('brush'); BT.vibrate(12); }
    });
    return !rest().length;
  });
  onTap = onRub = null; hand.forEach((h) => { h.left = 0; h.on = false; });
}
// おおきな タオルを 両手で もって、かおに あてて ゴシゴシ ふく。タップした（なぞった）ところへ タオルが うごく
async function wipeFace() {
  const towel = tools.towel, rest = () => busy.list.filter((s) => s.hp > 0), at = new THREE.Vector3(), flat = new THREE.Vector3();
  const now = { a: 0, b: 0, press: 0, rise: 0 }, goal = { a: 0, b: 0 }; let left = 0, noise = 0, hint = 0, shake = 0, last = false;
  const goTo = (n) => { goal.a = clamp(Math.atan2(n.x, Math.max(0.2, n.z)), -0.42, 0.42); goal.b = clamp(Math.asin(clamp(n.y, -1, 1)), -0.4, 0.45); };
  const middle = () => at.set(Math.sin(now.a) * Math.cos(now.b), Math.sin(now.b), Math.cos(now.a) * Math.cos(now.b));
  const nearest = () => { middle(); return rest().sort((p, q) => p.n.distanceTo(at) - q.n.distanceTo(at))[0]; };
  // タオルの 1点（どうぶつの座標）：まえに ひろげて もつ形 と、かおに そった形 を press で まぜる
  const cloth = (u, v, thick, out) => {
    const a = now.a + shake + u * 0.86, b = now.b + v * 0.58 + Math.sin(u * 5 + clock * 9) * 0.02 * now.press, r = 1.1 + 0.04 * (1 - u * u) + thick + Math.sin(u * 16 + v * 2) * 0.01;
    flat.set(u * 0.56, 1.06 + v * 0.44 - (1 - u * u) * 0.07 + Math.sin(clock * 2.4 + u * 2) * 0.012, 0.8 + thick + Math.sin(u * 7) * 0.025).multiplyScalar(now.rise); flat.y += (1 - now.rise) * 1.0; flat.z += (1 - now.rise) * 0.75;
    out.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(r); friend.head.localToWorld(out); friend.root.worldToLocal(out);
    return out.lerpVectors(flat, out, now.press);
  };
  const draw = () => towel.userData.shape((u, v, thick, out) => friend.root.localToWorld(cloth(u, v, thick, out)));
  const touch = () => {
    const p = touchBall(friend.skull); left = Math.max(left, 1.1); if (p) { goTo(p); return; }
    const s = nearest(); if (s) goTo(s.n);
  };
  onTap = () => { if (!last) touch(); BT.vibrate(15); }; onRub = (moved) => { if (moved > 2 && !last) touch(); };
  pose = { k: 22, bend: (i, s, v) => cloth(s * 0.94, 0.25, 0.09, v) }; // りょうはしを にぎる
  towel.visible = true; towel.position.set(0, 0, 0); towel.quaternion.identity(); towel.scale.setScalar(1);
  tween(0.4, (p) => { now.rise = Math.max(0.02, p); }, bouncy); BT.sfx('pop');
  const step = (dt, on, speed = 15) => {
    const m = 1 - Math.exp(-dt * 11); now.a += (goal.a - now.a) * m; now.b += (goal.b - now.b) * m; now.press += ((on ? 1 : 0) - now.press) * (1 - Math.exp(-dt * 9));
    shake = Math.sin(clock * speed) * 0.2 * now.press; hand.forEach((h) => { h.on = now.press > 0.5; }); draw();
    if (now.press > 0.6) { squint = 0.15; if ((noise -= dt) <= 0) { noise = 0.2; BT.sfx('swish'); BT.vibrate(14); } }
  };
  await run((dt) => {
    hint = finger.idle > 3.5 && left <= 0 ? hint + dt : 0; const show = hint > 0 && hint % 3.6 < 1.2; // さそう
    if (finger.down) left = Math.max(left, 0.15);
    left -= dt; step(dt, left > 0 || show);
    if (left > 0 && now.press > 0.75) {
      middle(); let near = 0;
      for (const s of rest()) {
        if (s.n.distanceTo(at) > 0.55) continue;
        near++; s.hp -= dt / 0.75; if (s.hp > 0) continue;
        s.obj.getWorldPosition(P); sparkle(P, 6); s.obj.removeFromParent(); BT.vibrate(30); BT.sfx(s.sound);
      }
      if (!near && rest().length && (!finger.down || finger.idle > 0.8)) goTo(nearest().n); // ふきおわったら、ぬれている ところへ
    }
    return !rest().length;
  });
  // しあげに かおぜんたいを ゴシゴシゴシ → ぷはっ
  last = true; goal.a = 0; goal.b = 0.05; say('ごしごし ごしごし'); let t = 1.3; await run((dt) => { step(dt, true, 21); return (t -= dt) <= 0; });
  say('ぷはっ！'); BT.sfx('pop'); BT.vibrate(40); squint = 0; hop(0.08);
  t = 0.55; await run((dt) => { step(dt, false); return (t -= dt) <= 0; });
  onTap = onRub = null; hand.forEach((h) => { h.on = false; }); towel.visible = false;
}

let rounds = 0;
async function teeth() {
  view = VIEWS.teeth; say('あーん'); pose = REST; headTilt = -0.12;
  busy = { list: [], surf: [friend.skull], sound: 'brush', foamLife: 1.7, flee: Math.random() < 0.4 ? 1 : 0,
    foamIn: (p) => Math.abs(p.x) < MOUTH.w && Math.abs(p.y - MOUTH.y) < MOUTH.h };
  await wait(0.35); await mouthTo(MOUTH.w, MOUTH.h, 0.45);
  // ふつう／ボスばいきん（大きくて しぶとい）／ちびばいきん いっぱい
  const type = rounds % 4 === 3 ? 'boss' : Math.random() < 0.25 ? 'many' : 'normal', order = shuffle(TEETH);
  const germ = (n, r, o) => addSpot(makeGerm(pick(GERMS)), friend.head, n, r, Object.assign({ live: true, dist: 1.0, reach: 0.17 }, o));
  if (type === 'boss') { order.slice(0, 2).forEach((n) => germ(n, 0.105)); addSpot(makeGerm('#b57fc7'), friend.head, onHead(0, MOUTH.y), 0.22, { live: true, max: 3, reach: 0.3 }); }
  else if (type === 'many') order.slice(0, 9).forEach((n) => germ(n, 0.08, { max: 0.6 }));
  else order.slice(0, 5).forEach((n) => germ(n, 0.105));
  say('しゃかしゃか'); hold(tools.brush, 0.3, 1.02, 0.98);
  await until(() => busy.list.every((s) => s.hp <= 0));
  clearSpots(); hold(null); BT.sfx('chime'); smiling = 1; wakeUp(0.78, 1); await wait(0.9);

  // うがい：コップを のんで、ぶくぶくして、ぺっ
  view = VIEWS.spit; headTilt = 0; await mouthTo(0.2, 0, 0.3); friend.mouth.set(0, 0);
  // コップは 左手で もつ（ひとりでに 浮かない）。せんめんだいの 左から とって、むねの前で まつ
  const cup = tools.cup, low = new THREE.Vector3(-1.0, 0.74, 0.95), from = new THREE.Vector3(-0.36, 1.0, 1.04), to = new THREE.Vector3(0.02, 1.5, 1.08); let calling = true;
  cup.visible = true; cup.scale.setScalar(1.25); cup.position.copy(low);
  const sip = pose = { k: 18, max: 2.4, even: true, palm: (i, s, v) => (i ? v.set(0, -1, 0) : v.set(1, 0, 0.35)),
    reach: (i, s, v) => (i ? v.set(0.58, 0.5, 0.06) : friend.root.worldToLocal(v.copy(cup.position).add(P.set(-0.2, -0.02, -0.07)))) };
  await tween(0.4, (p) => cup.position.lerpVectors(low, from, p));
  run(() => { cup.position.y = from.y + Math.abs(Math.sin(clock * 5)) * 0.05; cup.rotation.z = Math.sin(clock * 10) * 0.05; return !calling; });
  say('うがい しよう'); await tapOr(2.6); calling = false; await wait(0.02); cup.rotation.z = 0;
  await tween(0.45, (p) => cup.position.lerpVectors(from, to, p));
  headTilt = -0.2; friend.mouth.set(0.2, 0.1); BT.tone([500, 300], 0, 0.12, 0.15); BT.tone([540, 320], 0.25, 0.12, 0.15); BT.tone([580, 340], 0.5, 0.12, 0.15);
  await tween(0.8, (p) => { cup.rotation.x = -p * 1.0; }); friend.mouth.set(0, 0); headTilt = 0;
  tween(0.4, (p) => { cup.rotation.x = -1.0 * (1 - p); cup.position.lerpVectors(to, from, p); });
  // さわるほど はやく ぶくぶくする
  say('ぶくぶく'); foam = []; let left = 3.2, blip = 0, n = taps;
  await run((dt) => {
    gulp = Math.min(1, gulp + dt * 3); squint = 0.2; left -= dt; blip -= dt;
    if (taps > n) { n = taps; left -= 0.25; blip = 0; hop(0.05); BT.vibrate(20); }
    if (blip <= 0) { blip = 0.16; BT.tone([rand(180, 260), rand(300, 420)], 0, 0.1, 0.16);
      bubbles.add({ x: rand(-0.12, 0.12), y: 1.6, z: 0.95, vx: rand(-0.35, 0.35), vy: rand(0.3, 0.7), vz: 0.2, life: rand(0.9, 1.5), s: rand(0.03, 0.07), color: '#e3f3f8' }); }
    return left <= 0;
  });
  tween(0.25, (p) => cup.position.lerpVectors(from, low, p)).then(() => { cup.visible = false; if (pose === sip) pose = REST; }); // コップを おく
  say('ぺっ！'); headTilt = 0.3; await wait(0.3); friend.mouth.set(0.15, 0.12);
  tween(0.35, (p) => { gulp = 1 - p; }); BT.noise(0, 0.45, 0.2, 1400); BT.vibrate([60, 30, 30]); room.pool.visible = true;
  await run((() => { let t = 0; return (dt) => { t += dt; room.pool.scale.setScalar(Math.min(1, t * 2));
    for (let i = 0; i < 3; i++) drops.add({ x: rand(-0.05, 0.05), y: 1.5, z: 0.98, vx: rand(-0.18, 0.18), vy: rand(-0.4, 0.3), vz: rand(0.2, 0.6), g: 6, life: 0.8, s: rand(0.03, 0.06), floor: 0.6 });
    return t > 0.6; }; })());
  gulp = 0; splash(0, 0.65, 1.1, 14, 1.8); await wait(0.35);
  // ぴかぴかの はを みせる
  view = VIEWS.teeth; headTilt = -0.1; await mouthTo(MOUTH.w, MOUTH.h * 0.8, 0.4);
  shuffle(TEETH).slice(0, 5).forEach((t, i) => wait(i * 0.16).then(() => { friend.head.localToWorld(P.copy(t)); sparkle(P, 8, TWINKLE, 0.7); BT.sfx('sparkle'); }));
  await praise('ぴかぴか！'); headTilt = 0; await mouthTo(0.2, 0, 0.25); friend.mouth.set(0, 0);
}

let shelf = [], shelfK = 1, hideShelf = false, dressing = false, rig = null;
function clearShelf() { for (const s of shelf) if (!s.gone) s.obj.userData.dispose(); shelf = []; }
function clearRig() { if (rig) rig.dispose(); rig = null; hideShelf = dressing = false; sit = 0; seat = STOOL; for (const l of legs) { l.k = 1; l.up = l.point = 0; } }

// ズボン・スカート：すわって、かた足ずつ とおして、たって ひきあげる
const TURN = 1; // 足を とおすところが 見えるように よこを むく
async function wearBottom(o, fly) {
  hideShelf = true; view = VIEWS.sit; headTilt = 0.2; say('すわって…');
  // 両手で こしの ところを もつ
  const grip = (i, s, v) => { const w = rig ? rig.now.w : PANTS.off.w, a = rig ? rig.g.rotation.x : -1.5; const c = Math.cos(a), n = Math.sin(a); return v.set(s * 0.4, 0.42 - c * w - n * 0.34, -n * w + c * 0.34); };
  pose = { reach: grip, k: 10 };
  await Promise.all([tween(0.6, (p) => { sit = p; turn = -TURN * p; for (const l of legs) { l.k = lerp(1, 0.85, p); l.up = 0.45 * p; } }), fly(0.65, new THREE.Vector3(0, 0.45, 0.55), 0.8, -1.5)]);
  rig = pantsRig(friend, o); rig.g.rotation.x = -1.5; BT.sfx('tap'); await tapOr(0.5);
  for (const i of [1, 0]) {
    say(i ? 'あんよを すぽっ' : 'もう いっぽん'); BT.sfx('swish'); const l = legs[i];
    await tween(0.25, (p) => { l.up = 0.45 + 0.2 * p; l.point = 1.1 * p; });
    await tween(0.5, (p) => { l.k = lerp(0.85, 2.5, p); l.up = 0.65 * Math.max(0, 1 - p * 2.2); if (p > 0.55 && rig.holes[i]) rig.holes[i].visible = false; });
    BT.sfx('pop'); BT.vibrate(30); friend.root.localToWorld(P.set(i ? 0.22 : -0.22, 0.45, 1)); sparkle(P, 8);
    await tween(0.25, (p) => { l.point = 1.1 * (1 - p); }); // つまさきが ぴょこっ
    tween(0.4, (p, t) => { l.point = Math.sin(t * 12) * 0.25 * (1 - t); }); await tapOr(0.55);
  }
  say('たって ぐいっ！'); BT.sfx('zoom');
  await tween(0.6, (p) => { sit = 1 - p; turn = -TURN * (1 - p); legs.forEach((l) => { l.k = lerp(2.5, 1, p); l.point = 0; }); rig.g.rotation.x = -1.5 * (1 - p); rig.set(mix(PANTS.off, PANTS.knee, p)); });
  turn = 0; await tapOr(0.3); headTilt = 0; BT.sfx('swish');
  // おしりを ふりふり しながら ひきあげる
  await tween(0.7, (p, t) => { rig.set(mix(PANTS.knee, PANTS.on, p)); turn = Math.sin(t * 19) * 0.12 * (1 - t); });
  turn = 0; clearRig(); pose = REST;
}
// くつ：いすに すわって、かた足ずつ いれて、テープや ひもを とめる
const NEXT = { tape: ['テープを ぺたっ'], tape2: ['テープを ぺたっ', 'もう いっこ ぺたっ'], lace: ['ひもを きゅっ'], sandal: ['ベルトを ぱちっ'] };
async function wearShoes(o, fly) {
  const K = 2.1, put = (i, up, k, pitch) => Object.assign(legs[i], { up, k, point: sit * seat.lean + up + pitch }); // pitch：つまさきの かたむき（0 で ゆかに ぴったり）
  const spot = (i) => new THREE.Vector3(i ? 0.22 : -0.22, 0.42 - 0.32 * K * Math.cos(CHAIR.lean), 0.32 * K * Math.sin(CHAIR.lean)); // すわったときの 足のうらの ところ
  hideShelf = true; view = VIEWS.shoes; headTilt = 0.26; seat = CHAIR; say('いすに すわって…');
  // 手：ふだんは いすの ふち。とめるときは とめ具を つまむ
  let work = null;
  pose = { k: 13, paw: 0.115, reach: (i, s, v) => {
    if (!work || (work.i !== i && !work.both)) return v.set(s * 0.56, 0.36, 0.12);
    work.shoe.grab(work.j, i, work.c, v); v.y += 0.09; friend.legs[work.i].foot.localToWorld(v); return friend.root.worldToLocal(v);
  } };
  // すわると あしが のびるので、ズボンも いっしょに のばす
  const cuffs = friend.wears.bottom && !friend.wears.bottom.skirt ? (friend.worn.bottom || []).slice(1) : [], long = friend.wears.bottom && friend.wears.bottom.long;
  let on = true; run(() => { cuffs.forEach((c, i) => { c.scale.y = on ? 1 + (legs[i].k - 1) * (long ? 0.6 : 0.3) : 1; }); return !on; });
  await Promise.all([tween(0.6, (p) => { sit = p; turn = -0.55 * p; for (const i of [0, 1]) put(i, 0.3 * p, lerp(1, 1.25, p), 0.6 * p); }), fly(0.65, new THREE.Vector3(0, spot(1).y, spot(1).z), 0.95)]);
  // かかとの うしろで まつ足。くつは ゆかに ならべておく
  const shoes = [0, 1].map((i) => { const q = makeShoe(o, i ? 1 : -1, true); for (let j = 0; j < q.count; j++) q.close(j, 0); q.g.position.copy(spot(i)); friend.root.add(q.g); return q; });
  rig = { dispose: () => shoes.forEach(dropShoe) }; BT.sfx('tap');
  await tapOr(0.6);
  for (const i of [1, 0]) {
    const q = shoes[i], foot = friend.legs[i].foot;
    say(i ? 'あんよを いれて' : 'もう いっぽん'); BT.sfx('swish');
    await tween(0.3, (p) => put(i, 0.3 + 0.3 * p, lerp(1.25, 1.45, p), 0.6 + 0.35 * p));
    await tween(0.5, (p) => { put(i, 0.6 * (1 - p), lerp(1.45, K, p), 0.95 * (1 - p)); if (p > 0.6 && q.mouth) q.mouth.visible = false; });
    foot.add(q.g); q.g.position.set(0, 0, 0); BT.sfx('pop'); BT.vibrate(35); foot.getWorldPosition(P); sparkle(P, 8);
    tween(0.3, (p, t) => { q.g.scale.set(1 + Math.sin(t * 3.14) * 0.1, 1 - Math.sin(t * 3.14) * 0.16, 1); }); await tapOr(0.45);
    // ひざに ひきよせて とめる
    view = VIEWS.lace;
    await tween(0.4, (p) => put(i, 0.72 * p, lerp(K, 1.85, p), 0.3 * p));
    for (let j = 0; j < q.count; j++) {
      say(NEXT[o.kind][j]); work = { shoe: q, i, j, c: 0, both: o.kind === 'lace' }; await wait(0.28); BT.sfx('swish');
      await tween(o.kind === 'lace' ? 1.3 : 0.6, (p, t) => { work.c = o.kind === 'lace' ? t : p; q.close(j, work.c); });
      BT.sfx('tap'); BT.noise(0, 0.08, 0.2, 2400); BT.vibrate(30); foot.localToWorld(P.set(0, 0.2, 0.15)); sparkle(P, 8);
      tween(0.25, (p, t) => { legs[i].up = 0.72 + Math.sin(t * 3.14) * 0.07; }); await tapOr(0.4);
    }
    work = null; view = VIEWS.shoes; await tween(0.35, (p) => put(i, 0.72 * (1 - p), lerp(1.85, K, p), 0.3 * (1 - p))); BT.sfx('tap'); BT.vibrate(20); // とん、と ゆかへ
  }
  say('できた！'); await tween(0.5, (p) => { sit = 1 - p; turn = -0.55 * (1 - p); for (const i of [0, 1]) put(i, 0, lerp(K, 1, p), 0); });
  on = false; turn = headTilt = 0; clearRig(); pose = REST; await wait(0.02);
}
const mix = (a, b, p) => { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], p); return o; };

// 上の服：あたまを とおして、手を 1本ずつ そでに とおして、すそを ひっぱる
async function wearTop(o, fly) {
  hideShelf = true; view = VIEWS.over; const hat = friend.worn.hat && friend.worn.hat[0], hatY = hat ? hat.position.y : 0;
  if (hat) { BT.sfx('boing'); tween(0.4, (p) => { hat.position.y = hatY + p * 3; hat.visible = p < 1; }); } // ぼうしは いちど ぬぐ
  // 手の ゆくえ。ふだんは すその りょうわきを つかむ
  const goal = [null, null]; let free = false;
  const grip = (i, s, v) => { if (goal[i]) return v.copy(goal[i]); if (free) return v.set(s * 0.62, 0.58, 0.2); const y = rig ? rig.now.hem : 2.9; return v.set(s * (rig ? rig.size(y, 1) : 0.6), y + 0.04, 0.22); };
  pose = { reach: grip, k: 11, min: 0.8 };
  await fly(0.55, new THREE.Vector3(0, 3.4, 0), 1);
  rig = shirtRig(friend, o); const n = rig.now, sl = rig.sleeves; run(() => { if (rig) rig.step(); return !rig; });
  say('あたまを すぽっ'); BT.sfx('swish');
  await tween(0.75, (p) => { n.hem = lerp(3, 1.12, p); n.neck = lerp(3.8, 2.3, p); headTilt = 0.12 * p; });
  await wait(0.12); await tween(0.3, (p) => { n.neck = lerp(2.3, 1.62, p); n.hem = lerp(1.12, 1.02, p); headTilt = 0.12 * (1 - p); });
  await tween(0.14, (p) => { n.neck = lerp(1.62, 1.33, p); n.wide = 1 - p; });
  BT.sfx('pop'); BT.vibrate(40); smiling = 1; friend.head.getWorldPosition(P); P.z += 0.8; sparkle(P, 12, TWINKLE, 1.5); view = VIEWS.dress; free = true; await tapOr(0.6); pose.min = 0;
  for (const i of [1, 0]) {
    const s = i ? 1 : -1, sh = friend.arms[i].position, dir = new THREE.Vector3(s, -0.2, 0.12).normalize(), out = (k) => sh.clone().addScaledVector(dir, ARM * k);
    say(i ? 'おててを にょきっ' : 'もう いっぽん'); BT.sfx('swish');
    goal[i] = new THREE.Vector3(s * 0.28, 0.93, 0.5); await wait(0.32);      // すその下から 手を いれて
    goal[i] = out(0.25); await wait(0.32);                                    // そでの なかへ
    tween(0.3, (p) => { sl[i].arm = p; }); await tween(0.45, (p) => { goal[i] = out(0.25 + 0.85 * p); }); // にょきっ
    BT.sfx('pop'); BT.vibrate(30); friend.paws[i].getWorldPosition(P); sparkle(P, 8);
    tween(0.5, (p, t) => { if (goal[i]) goal[i] = out(1.1).add(V.set(0, Math.sin(t * 13) * 0.12 * (1 - t), 0)); }); await tapOr(0.6);
  }
  say('ぎゅっ！'); goal[0] = goal[1] = null; free = false; pose.min = 0.75; await wait(0.25); BT.sfx('swish');
  await tween(0.5, (p) => { n.hem = lerp(1.02, SHIRT.hem, p); n.neck = lerp(1.33, SHIRT.neck, p); });
  clearRig(); pose = REST;
  if (hat) { hat.visible = true; tween(0.4, (p) => { hat.position.y = hatY + 3 * (1 - p); }).then(() => { BT.sfx('boing'); }); }
}
let shoeBag = [];
async function dress() {
  view = VIEWS.dress; say('おきがえ しよう'); pose = REST;
  room.door.visible = true; room.mirror.visible = false; BT.sfx('swish');
  tween(0.8, (p) => { room.sink.position.y = -p * 1.4; if (p === 1) room.sink.visible = false; });
  await wait(0.7); await tapOr(3);
  // パジャマが ぽーんと ぬげる
  say('パジャマ ぬいで'); hop(0.25); pose = { x: 0, in: -2.4, s: 1 };
  for (const slot of ['hat', 'top', 'bottom']) {
    const list = friend.worn[slot] || [], g = list[0]; if (!g) continue;
    list.slice(1).forEach((m) => { m.visible = false; });
    const y = g.position.y, z = g.position.z, s = slot === 'top' ? -1 : 1;
    tween(0.6, (p, t) => { g.position.set(s * t * 2.6, y + Math.sin(t * 2.2) * 1.3, z + t * 1.2); g.rotation.z = -s * t * 3; }).then(() => takeOff(friend, slot));
    BT.sfx('pop'); BT.vibrate(25); await wait(0.3);
  }
  await wait(0.35); pose = REST; smiling = 1;
  const o = { ...pick(OUTFITS) }; if (!shoeBag.length) shoeBag = shuffle(SHOES); o.shoes = { ...o.shoes, kind: shoeBag.pop() }; // くつは 4しゅるいが じゅんに 出る
  const slots = shuffle(['top', 'bottom', 'hat']);
  const lay = (slot, i, x) => {
    const obj = showcase(slot, o[slot]), home = new THREE.Vector3(x, 0.3, 2.05);
    obj.position.copy(home); obj.scale.setScalar(0.001); scene.add(obj);
    shelf.push({ slot, obj, home, state: 'in', t: -i * 0.12 }); wait(i * 0.12).then(() => BT.sfx('pop'));
  };
  slots.forEach((slot, i) => lay(slot, i, (i - 1) * 0.6));
  say('どれを きる？');
  const K = { top: 0.38, bottom: 0.38, hat: 0.44, shoes: 0.7 }, NAME = { top: 'おようふく', bottom: 'ズボン', hat: 'ぼうし', shoes: 'くつ' };
  if (o.bottom.skirt) NAME.bottom = 'スカート';
  const TO = { hat: 2.75, shoes: 0.12 }, HOW = { top: wearTop, bottom: wearBottom, shoes: wearShoes };
  let last = 0; dressing = false; shelfK = 1;
  // ぼうしは ぽんと かぶる。ほかは じぶんで 着る（wearBottom・wearTop・wearShoes）
  const wear = async (s) => {
    s.state = 'fly'; dressing = true; BT.sfx('swish'); say(NAME[s.slot]); const from = s.obj.position.clone(), turned = s.obj.rotation.clone();
    // もっている服を to（どうぶつの座標）へ とばして、たなの服を けす
    const fly = async (dur, to, k, rx = 0) => {
      await tween(dur, (p, t) => { friend.root.localToWorld(P.copy(to)); s.obj.position.lerpVectors(from, P, p); s.obj.position.y += Math.sin(t * Math.PI) * 0.35; s.obj.scale.setScalar(lerp(K[s.slot], k, p)); s.obj.rotation.set(lerp(turned.x, rx, p), lerp(turned.y, turn, p), 0); });
      s.obj.userData.dispose(); s.obj.removeFromParent(); s.gone = true;
    };
    if (HOW[s.slot]) await HOW[s.slot](o[s.slot], fly); else await fly(0.5, new THREE.Vector3(0, TO[s.slot], 0.5), 0.9);
    const list = putOn(friend, s.slot, o[s.slot]); friend.root.localToWorld(P.set(0, TO[s.slot] || 0.7, 0.6)); sparkle(P, 12, CONFETTI, 1.1);
    tween(0.35, (p) => list.forEach((m) => m.scale.setScalar(p)), (t) => 1 + Math.sin(t * Math.PI) * 0.16);
    hop(0.18); smiling = 0.8; BT.sfx('boing'); BT.vibrate(40); last = clock; wakeUp(1, 0.04); s.state = 'on'; dressing = false; view = VIEWS.dress;
  };
  onTap = (x, y) => {
    if (dressing) { // 着ている とちゅう：タップすると つぎの うごきへ すぐ すすむ
      ray.ray.at(camera.position.length() - 1.6, P); sparkle(P, 6); BT.vibrate(12); BT.sfx('tap'); return;
    }
    const free = shelf.filter((s) => s.state === 'in' && s.t > 0.7); if (!free.length || clock - last < 0.8) { ray.ray.at(camera.position.length() - 1.6, P); sparkle(P, 6); BT.vibrate(12); BT.sfx('tap'); return; } // 着たところを みせてから つぎへ
    const near = free.map((s) => { const q = onScreen(s.obj); return [Math.hypot(q.x - x, q.y - y), s]; }).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < Math.max(48, unit() * 0.36)) wear(near[1]);
    else if (touchBall(friend.skull) || (Math.abs(finger.nx) < 0.5 && y > innerHeight * 0.3)) wear(free[0]); // からだを さわっても つぎの服を きる
    else { free.forEach((s) => { s.jump = clock; }); BT.sfx('tap'); BT.vibrate(12); }
  };
  await run((dt) => {
    shelfK += ((hideShelf ? 0 : 1) - shelfK) * Math.min(1, dt * 9);
    for (const s of shelf) {
      if (s.state !== 'in') continue;
      s.t += dt; const j = s.jump && clock - s.jump < 0.4 ? Math.sin((clock - s.jump) / 0.4 * Math.PI) * 0.15 : 0;
      s.obj.scale.setScalar(K[s.slot] * Math.max(0.001, shelfK * bouncy(clamp(s.t * 3, 0, 1))) * (1 + (finger.idle > 4 ? Math.max(0, Math.sin(clock * 5)) * 0.1 : 0)));
      s.obj.position.y = s.home.y + j; s.obj.rotation.x = -0.3; s.obj.rotation.y = Math.sin(clock * 1.6 + s.home.x * 3) * 0.3; s.obj.rotation.z = Math.sin(clock * 2.6 + s.home.x * 4) * 0.05;
    }
    if (!shelf.every((s) => s.state === 'on') || clock - last < 0.7) return false;
    if (shelf.length > slots.length) return true;
    lay('shoes', 0, 0); say('さいごは くつ！'); return false; // くつは ほかを ぜんぶ 着てから

  });
  onTap = null; shelf = []; twirlT = 0; energy = 1; await praise('にあってる！');
  // りょうてを あげて キリッ
  smiling = 0; pose = { reach: (i, s, v) => v.set(s * 0.98, 1.42, 0.35), k: 12 }; say('キリッ！'); BT.sfx('chime'); hop(0.1); await wait(1.3); pose = REST;
}

// かばんを しょって、げんかんの ドアから「いってきます！」
async function bye() {
  view = VIEWS.bye; putOn(friend, 'bag', pick(BAGS)); hop(0.15); BT.sfx('pop'); await wait(0.6);
  tween(0.8, (p) => { room.hinge.rotation.y = -p * 1.9; }); BT.sfx('swish'); await wait(0.5);
  say('いってきます！', true); BT.sfx('fanfare'); BT.vibrate([80, 60, 80, 60, 200]); confetti(110);
  const open = mouthTo(0.36, 0.2, 0.3); smiling = 4.5; tween(0.3, (p) => { wave = p; });
  for (let i = 0; i < 6; i++) { hop(0.14); await wait(0.62); }
  await open; tween(0.3, (p) => { wave = 1 - p; }); await wait(0.2);
  // うしろを むいて、そとの みちを とことこ
  await tween(0.5, (p) => { turn = Math.PI * p; });
  let foot = 0;
  await tween(3.8, (p, t) => {
    const b = Math.floor(t * 12); if (b > foot) { foot = b; hop(0.1 * size); BT.tone(520 + (b % 2) * 90, 0, 0.09, 0.12, 'triangle'); BT.vibrate(12); }
    size = lerp(1, 0.24, p); friend.root.position.set(0, 0, lerp(0, -1.1, Math.min(1, p * 1.5))); walkY = lerp(0, 0.98, Math.max(0, p - 0.3) / 0.7);
  }, (t) => t);
  // ふりかえって もういちど ばいばい
  await tween(0.3, (p) => { turn = Math.PI * (1 - p); }); wave = 1; smiling = 4; BT.sfx('chime');
  for (let i = 0; i < 5; i++) { hop(0.05); await wait(0.66); }
  wave = 0; await wait(0.2);
  await tween(0.35, (p) => { size = 0.24 * (1 - p) + 0.001; }); await wait(0.5);
  tween(0.5, (p) => { room.hinge.rotation.y = -1.9 * (1 - p); }); await wait(0.6); BT.sfx('tap'); say(''); await wait(0.5);
}
let walkY = 0;

async function praise(text) {
  const i = step; badges[i].classList.add('done'); say(text); BT.sfx('fanfare'); BT.vibrate([60, 50, 60, 50, 140]);
  smiling = 1.8; hop(i === 2 ? 0.08 : 0.2); await wait(0.6); hop(i === 2 ? 0.08 : 0.2); await wait(1.3);
}

// ---------- じゅんばん ----------
const SCENES = [hands, face, teeth, dress];
let step = 0;
function reset() {
  jobs = []; clearSpots(); clearShelf(); clearRig(); endBend(); friend.snot.visible = false; onRub = null; for (const o of flying) o.removeFromParent(); flying.clear(); for (const k in tools) tools[k].visible = false; hold(null); flow(false); foam = []; onTap = null; tools.cup.visible = false; tools.cup.rotation.set(0, 0, 0);
  pose = REST; wave = headTilt = gulp = turn = walkY = 0; size = 1; twirlT = 9;
  room.sink.visible = true; room.sink.position.y = 0; room.tap.scale.setScalar(1); room.door.visible = false; room.mirror.visible = true; room.hinge.rotation.y = 0;
  friend.root.position.set(0, 0, 0); friend.mouth.set(0, 0); wearPajamas();
}
async function play(from) {
  let i = from; energy = wake = WAKE[from];
  for (;;) {
    for (; i < SCENES.length; i++) {
      step = i; energy = Math.max(energy, WAKE[i]); badges.forEach((b, k) => { b.classList.toggle('now', k === i); if (k >= i) b.classList.remove('done'); });
      await SCENES[i]();
    }
    badges.forEach((b) => b.classList.remove('now')); await bye();
    i = 0; rounds++; reset(); newFriend(); reset(); energy = wake = 0; badges.forEach((b) => b.classList.remove('done'));
    view = VIEWS.hands; size = 0.001; tween(0.5, (p) => { size = Math.max(0.001, p); }, bouncy); BT.sfx('pop');
  }
}
badges.forEach((b, i) => BT.holdButton(b, () => { reset(); play(i); }, { ms: 2000, onTap: () => { hop(0.12); BT.sfx('boing'); BT.vibrate(12); } }));

// ---------- まわす ----------
// 端末が追いつかないときは、画質を1段ずつ下げて なめらかさを守る（スノードームと同じ）
let quality = 2, slow = 0, frames = 0, odd = false, last = performance.now();
function resize() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality)); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
function watchSpeed(raw) {
  if (++frames < 60 || raw > 0.25) return;
  slow = slow * 0.97 + raw * 0.03;
  if (slow > 0.027) {
    if (quality > 1) { quality = Math.max(1, quality - 0.35); resize(); } else if (sun.castShadow) sun.castShadow = false;
    slow = 0; frames = 0;
  }
}
sun.shadow.autoUpdate = false; // かげは2回に1回だけ描きなおす
function frame(now) {
  const raw = (now - last) / 1000, dt = clamp(raw, 0.001, 0.033); last = now; clock += dt;
  watchSpeed(raw);
  stepJobs(dt); moveFriend(dt); friend.root.position.y += walkY;
  aim(dt); scene.updateMatrixWorld(); camera.updateMatrixWorld();
  if (finger.down) castTo(finger.x, finger.y);
  stepSpots(dt); moveTool(dt); stepWater(dt); stepFoam(dt); bubbles.step(dt); drops.step(dt); stars.step(dt);
  odd = !odd; if (odd) sun.shadow.needsUpdate = true;
  renderer.render(scene, camera);
}
window.addEventListener('resize', () => { resize(); const pop = word.classList.contains('pop'); word.classList.remove('pop'); fitWord(); word.classList.toggle('pop', pop); });
newFriend(); reset(); resize(); aim(0); play(0);
renderer.setAnimationLoop(frame);
