// ころころ3D：画面・カメラ・タップ・おと。
// ready（はじまりを さわるのを待つ）→ run（連鎖。何をさわっても止まらない）→ next（つぎのコースへ）→ ready …
import * as THREE from '../../shared/vendor/three.min.js';
import { startPhysics, STEP, COLORS, D } from './build.js';
import { LIST, make } from './courses.js';
import { draw } from './looks.js';

const BT = window.BabyToys, $ = (id) => document.getElementById(id);
BT.babyProof(); BT.registerSW('../../sw.js'); BT.keepAwake(true);
const TOUCH = 80, AFTER = 5, FADE = 0.45; // はじまりの まるの大きさ（px）・おいわいの長さ・きりかえ（秒）
const PACE = 0.88;                        // 小さい子が目で追えるように、少しゆっくり

const cv = $('cv'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('sorry').hidden = false; $('veil').className = 'off'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#d8e6ea');
const camera = new THREE.PerspectiveCamera(30, 1, 5, 120);
scene.add(new THREE.HemisphereLight('#fffaf0', '#c9b99b', 1.9));
const sun = new THREE.DirectionalLight('#fff1da', 2.0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -13, near: 1, far: 60 }); scene.add(sun, sun.target);

// 紙ふぶき
const N = 130, bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), bit = [], tmp = new THREE.Matrix4(), rot = new THREE.Quaternion(), eul = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
for (let i = 0; i < N; i++) { bits.setColorAt(i, new THREE.Color(COLORS[i % 8])); bit.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), s: 0 }); }
bits.visible = false; bits.frustumCulled = false; scene.add(bits);
function party(at) { bits.visible = true; for (const b of bit) { b.p.copy(at); b.p.y += 1.5; b.v.set((Math.random() - 0.5) * 13, 6 + Math.random() * 10, (Math.random() - 0.5) * 9); b.s = Math.random() * 9; } }
function flutter(dt) { bit.forEach((b, i) => { b.v.multiplyScalar(Math.exp(-1.6 * dt)); b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt); b.s += dt * 6; tmp.compose(b.p, rot.setFromEuler(eul.set(b.s, b.s * 0.7 + i, 0)), one); bits.setMatrixAt(i, tmp); }); bits.instanceMatrix.needsUpdate = true; }

// ---------- コースの順番：ひととおり出るまで 同じものは出ない ----------
let deck = [], lastNo = -1;
function pick() {
  if (!deck.length) { for (let i = 0; i < LIST.length; i++) deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, i); if (deck[deck.length - 1] === lastNo) deck.unshift(deck.pop()); }
  return (lastNo = deck.pop());
}
let course = null, view = null, no = 0, flip = 1, mode = 'load', since = 0, acc = 0, cue = 0, partied = false;
function load(i, mirror) {
  if (view) { view.free(); course.free(); }
  no = i; flip = mirror ? -1 : 1; course = make(i); view = draw(course); view.root.scale.x = flip; scene.add(view.root); // 左右さかさまは 絵だけ（物理は同じなので かならず つながる）
  mode = 'ready'; since = 0; acc = 0; cue = 0; partied = false; bits.visible = false; $('yay').hidden = true; $('veil').className = 'off';
  const b = course.spot.b; focus.set(b[0] * flip, b[1], b[2]); aim.copy(focus); vel.set(0, 0, 0); near = 1; view.update(1);
}

// ---------- カメラ ----------
const focus = new THREE.Vector3(), aim = new THREE.Vector3(), vel = new THREE.Vector3(), spot = new THREE.Vector3(); let dist = 40, near = 1, w = 1, h = 1;
function resize() {
  w = innerWidth; h = innerHeight; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix(); const t = Math.tan(camera.fov * Math.PI / 360); dist = Math.max(5.6 / (t * camera.aspect), 8.5 / t);
}
function look(dt) {
  if (mode === 'run' && course.goalAt == null && course.lead) { const b = course.lead.b; aim.set(b[0] * flip, b[1], b[2]); }
  if (course.goalAt != null) { const t = course.tiers[course.tiers.length - 1]; aim.set(t.s * 2.2 * flip, t.y + 4.4, t.k * D); }
  // なめらかに追う（ばね）
  for (const k of ['x', 'y', 'z']) { const a = 14 * (aim[k] - focus[k]) - 7.5 * vel[k]; vel[k] += a * dt; focus[k] += vel[k] * dt; }
  const x = focus.x * 0.62, y = focus.y - 1.6; near += ((course.goalAt == null ? 1 : 0.86) - near) * Math.min(1, dt * 2); const d = dist * near;
  camera.position.set(x + 0.17 * d, y + d * 0.5, focus.z + d * 0.85); camera.lookAt(x, y, focus.z);
  sun.target.position.set(x, y, focus.z); sun.position.set(x - 9, y + 24, focus.z + 12);
}
function place() { // はじまりの しるし
  const b = course.spot.b, s = course.spotAt ? course.p0 : null; spot.set((s ? s[0] : b[0]) * flip, s ? s[1] : b[1], s ? s[2] : b[2]).project(camera);
  return { x: (spot.x + 1) / 2 * w, y: (1 - spot.y) / 2 * h };
}

// ---------- おと・ぶるっ ----------
const tone = BT.tone, SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349]; let soundAt = {};
const SOUND = {
  knock: (v) => { if (v > 1.6) tone([170 + v * 14, 120], 0, 0.09, Math.min(0.2, v / 45), 'triangle'); },
  clack: (v) => tone([1300, 800], 0, 0.05, Math.min(0.14, v / 30), 'triangle'),
  tick: (v, i) => tone(i == null ? 1000 : 560 + i * 60, 0, 0.07, 0.14, 'triangle'),
  note: (v, i) => { const f = SCALE[i % 12]; tone(f, 0, 0.5, 0.2, 'triangle'); tone(f * 3, 0, 0.12, 0.04); },
  drum: () => { tone([190, 75], 0, 0.28, 0.4); BT.vibrate(20); },
  bonk: () => { tone([320, 150], 0, 0.14, 0.28, 'triangle'); BT.vibrate(20); },
  click: () => { tone([500, 900], 0, 0.08, 0.16, 'triangle'); BT.vibrate(20); },
  boom: () => { tone([150, 45], 0, 0.4, 0.4); BT.noise(0.4, 0.8, 0.2, 700); },
  toot: (v, k) => { if (k === 'train') { tone(740, 0, 0.4, 0.1); tone(932, 0, 0.4, 0.1); } else for (const t of [0, 0.18]) tone(k === 'duck' ? [480, 330] : 440, t, 0.13, 0.08, 'square'); },
  goal: () => { BT.sfx('fanfare'); BT.vibrate([50, 60, 50, 60, 120]); }
};
function sounds() { while (cue < course.cues.length) { const q = course.cues[cue++], last = soundAt[q.name] || 0, now = performance.now(); if (now - last < 45 && now > last) continue; soundAt[q.name] = now; SOUND[q.name](q.v || 0, q.arg); } }

// ---------- 進める ----------
function step(dt) {
  since += dt;
  if (mode === 'run') {
    acc += dt * PACE; while (acc >= STEP) { course.step(); acc -= STEP; }
    sounds(); view.update(acc / STEP);
    if (course.goalAt != null && !partied) { partied = true; $('yay').hidden = false; const t = course.tiers[course.tiers.length - 1]; party(spot.set(t.s * 1.5 * flip, t.y + 2, t.k * D)); }
    if ((course.goalAt != null && course.t - course.goalAt > AFTER * PACE) || course.nudges > 4) { mode = 'next'; since = 0; $('veil').className = ''; }
  } else if (mode === 'next') { if (since > FADE) load(pick(), Math.random() < 0.5); }
  if (partied) flutter(dt);
  look(dt);
  const here = $('here'), on = mode === 'ready' && since > 0.3; if (here.hidden === on) here.hidden = !on;
  if (on) { const p = place(); here.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; }
}

// ---------- さわる ----------
// はじまりの まるを さわったときだけ 動きだす。ほかの指が ふれたままでも効く。連鎖の間は 星が光るだけ
const stars = []; let starNo = 0;
function twinkle(x, y) {
  const s = stars[starNo % 8] || (stars[starNo % 8] = document.body.appendChild(document.createElement('div'))); s.className = ''; s.offsetWidth; s.className = 'kira';
  s.style.cssText = `transform:translate(${x}px,${y}px);--c:${COLORS[starNo++ % 8]}`;
}
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); twinkle(e.clientX, e.clientY);
  if (mode !== 'ready' || since < 0.3) return;
  const p = place(); if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > TOUCH) return;
  mode = 'run'; since = 0; BT.vibrate(25); BT.sfx('pop'); course.go();
});
addEventListener('resize', () => { resize(); });

let last = 0;
function frame(now) {
  // うらに回っていた間や 重いときは、とばさずに 続きから
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  step(dt); renderer.render(scene, camera); requestAnimationFrame(frame);
}
resize();
startPhysics(await (await fetch(new URL('../../shared/vendor/rapier/rapier.wasm', import.meta.url))).arrayBuffer()).then(() => { load(pick(), false); requestAnimationFrame(frame); });

// テスト用（tools/test/bugs.js）
window.korokoro3d = { load, count: LIST.length, state: () => ({ mode, no, t: course ? course.t : 0, goal: course && course.goalAt, nudges: course ? course.nudges : 0 }), startAt: place, course: () => course,
  show(text, t) { if (text != null) { if (view) { view.free(); course.free(); } course = make(0, text); view = draw(course); flip = 1; scene.add(view.root); course.go(); mode = 'hold'; const b = course.spot.b; focus.set(b[0], b[1], b[2]); }
    while (course.t < t) { course.step(); mode = 'run'; look(STEP / PACE); mode = 'hold'; } view.update(1); if (text == null && t === 0) { renderer.render(scene, camera); } } };
