// おしたくの へや（かべ・ゆか・せんめんだい・げんかんの ドア）と、手に持つ どうぐ・ばいきん・よごれ。
import * as THREE from '../../shared/vendor/three.min.js';
import { paint, add, ball, tube, ringOf, box, bake, CREAM, INK, YELLOW, BLUE, GREEN, PINK, WALNUT } from '../../shared/parts3d.js';

const WOOD = '#e9d3aa', METAL = '#b9c4c8';
export const BASIN = { y: 0.45, rim: 0.66, z: 1.0, r: 0.6 }; // せんめんき
export const SPOUT = { x: 0, y: 1.27, z: 0.98 };             // じゃぐちの でるところ

function tiles() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(120,90,60,.13)'; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function makeRoom(scene) {
  const map = tiles(); map.repeat.set(28, 28);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshLambertMaterial({ map }));
  wall.position.set(0, 4, -1.35); wall.receiveShadow = true;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshLambertMaterial());
  floor.rotation.x = -Math.PI / 2; floor.position.z = 6; floor.receiveShadow = true;
  const skirting = add(scene, new THREE.RoundedBoxGeometry(18, 0.22, 0.1, 1, 0.03), CREAM, 0, 0.1, -1.3); skirting.castShadow = false;
  scene.add(wall, floor);

  // せんめんだい（きがえのときは しずんで かくれる）
  const sink = new THREE.Group(); scene.add(sink);
  const desk = new THREE.Group(); sink.add(desk);
  box(desk, 2.7, 0.14, 1.36, WOOD, 0, 0.38, 1.0, undefined, 0.05); box(desk, 2.5, 0.9, 1.2, '#5a9a96', 0, -0.13, 1.0, undefined, 0.05);
  for (const s of [-1, 1]) { box(desk, 1.1, 0.27, 0.06, '#7cb3ae', s * 0.6, 0.17, 1.6, undefined, 0.03); ball(desk, 0.05, YELLOW, s * 0.6, 0.17, 1.66); }
  const bowl = [[0, 0.02], [0.3, 0.03], [0.5, 0.12], [0.56, 0.21], [0.6, 0.23], [0.63, 0.2], [0.56, 0.05], [0.4, -0.02], [0, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
  add(desk, new THREE.LatheGeometry(bowl, 48), '#fffaf0', 0, BASIN.y, BASIN.z);
  // じゃぐち：右から よこに のびて まんなかで 下を向く
  tube(desk, 0.06, 0.08, 0.72, METAL, 0.82, 0.8, SPOUT.z); ball(desk, 0.075, METAL, 0.82, 1.18, SPOUT.z);
  tube(desk, 0.055, 0.055, 0.8, METAL, 0.42, 1.18, SPOUT.z, [0, 0, Math.PI / 2]);
  ball(desk, 0.075, METAL, 0.02, 1.18, SPOUT.z); tube(desk, 0.06, 0.075, 0.12, METAL, 0, 1.11, SPOUT.z);
  bake(desk);
  const tap = new THREE.Group(); tap.position.set(0.82, 1.28, SPOUT.z); sink.add(tap);
  tube(tap, 0.03, 0.03, 0.12, METAL, 0, 0, 0); for (let i = 0; i < 4; i++) ball(tap, 0.065, BLUE, Math.sin(i * Math.PI / 2) * 0.1, 0.07, Math.cos(i * Math.PI / 2) * 0.1);
  ball(tap, 0.06, CREAM, 0, 0.09, 0); bake(tap);

  const water = new THREE.MeshStandardMaterial({ color: '#a9d8ea', transparent: true, opacity: 0.72, roughness: 0.15 });
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.1, 1, 20), water); stream.visible = false; stream.position.set(0, 0.8, SPOUT.z); sink.add(stream);
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.45, 0.02, 40), water); pool.position.set(0, BASIN.y + 0.13, BASIN.z); pool.visible = false; sink.add(pool);

  const mirror = new THREE.Group(); mirror.position.set(0, 2.15, -1.28); scene.add(mirror);
  add(mirror, new THREE.CylinderGeometry(1.22, 1.22, 0.04, 56), '#cfe3e6', 0, 0, 0, { r: [Math.PI / 2, 0, 0] }); ringOf(mirror, 1.24, 0.085, WOOD, 0, 0, 0.02, [0, 0, 0]);
  for (const [x, w] of [[-0.62, 0.16], [-0.32, 0.07]]) box(mirror, w, 1.5, 0.01, '#e4f0f0', x, 0.25, 0.03, [0, 0, -0.6], 0.004);
  bake(mirror);

  // げんかんの ドア：あけると そとが みえる
  const door = new THREE.Group(); door.position.set(0, 0, -1.3); scene.add(door);
  const outside = new THREE.Group(); door.add(outside);
  const flat = (c, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); outside.add(m); return m; };
  const round = (c, r, x, y, z, sx = 1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.004, 40), new THREE.MeshBasicMaterial({ color: c })); m.rotation.x = Math.PI / 2; m.scale.x = sx; m.position.set(x, y, z); outside.add(m); };
  flat('#a9d5e6', 1.96, 3.1, 0, 1.55, 0.01); round('#f8dc8c', 0.22, 0.5, 2.6, 0.015);
  for (const [x, y] of [[-0.5, 2.3], [0.3, 1.95]]) for (const [d, r] of [[-0.14, 0.1], [0, 0.15], [0.15, 0.1]]) round('#ffffff', r, x + d, y, 0.02);
  flat('#93bd80', 1.96, 1.05, 0, 0.52, 0.022); round('#93bd80', 0.5, -0.45, 1.0, 0.024, 1.05); round('#7fae70', 0.4, 0.55, 0.95, 0.026, 1.05);
  const path = new THREE.Shape(); path.moveTo(-0.5, 0); path.lineTo(0.5, 0); path.quadraticCurveTo(0.2, 0.6, 0.12, 1.12); path.lineTo(0, 1.12); path.quadraticCurveTo(-0.1, 0.6, -0.5, 0);
  const pm = new THREE.Mesh(new THREE.ShapeGeometry(path, 12), new THREE.MeshBasicMaterial({ color: '#efdcb4' })); pm.position.z = 0.032; outside.add(pm);
  const frame = new THREE.Group(); door.add(frame);
  for (const s of [-1, 1]) box(frame, 0.16, 3.2, 0.18, CREAM, s * 1.02, 1.6, 0.05); box(frame, 2.2, 0.18, 0.2, CREAM, 0, 3.17, 0.05); bake(frame);
  const hinge = new THREE.Group(); hinge.position.set(-0.96, 0, 0.08); door.add(hinge);
  const panel = new THREE.Group(); hinge.add(panel);
  box(panel, 1.92, 3.06, 0.08, '#cf7a5f', 0.96, 1.55, 0, undefined, 0.03); box(panel, 1.4, 0.95, 0.05, '#dd9478', 0.96, 0.75, 0.03, undefined, 0.03);
  add(panel, new THREE.CylinderGeometry(0.42, 0.42, 0.05, 40), '#cfe6ec', 0.96, 1.9, 0.03, { r: [Math.PI / 2, 0, 0] }); ringOf(panel, 0.43, 0.05, CREAM, 0.96, 1.9, 0.05, [0, 0, 0]);
  ball(panel, 0.085, YELLOW, 1.72, 1.4, 0.12); bake(panel);
  // ズボンを はくときに すわる ふみだい
  const stool = new THREE.Group(); stool.visible = false; scene.add(stool);
  box(stool, 0.98, 0.1, 0.72, WOOD, 0, 0.22, -0.08, undefined, 0.045); for (const s of [-1, 1]) box(stool, 0.12, 0.2, 0.58, '#5a9a96', s * 0.34, 0.1, -0.08, undefined, 0.03); bake(stool);
  // くつを はくときに すわる いす
  const chair = new THREE.Group(); chair.visible = false; scene.add(chair);
  box(chair, 0.96, 0.09, 0.66, WOOD, 0, 0.345, -0.14, undefined, 0.04); box(chair, 0.96, 0.3, 0.08, '#5a9a96', 0, 0.98, -0.62, undefined, 0.04);
  for (const s of [-1, 1]) { box(chair, 0.09, 1.1, 0.09, WOOD, s * 0.42, 0.55, -0.6, undefined, 0.03); box(chair, 0.09, 0.32, 0.09, WOOD, s * 0.42, 0.16, 0.1, undefined, 0.03); }
  bake(chair);
  return { wall, floor, sink, tap, stream, pool, mirror, door, hinge, stool, chair };
}

// ---------- おおきな タオル ----------
// 両手で もつ やわらかい布。shape(f) で 形を きめる：f(u, v, 厚み, 点) が よこ u・たて v（-1〜1）の場所（せかいの座標）を入れる
function makeTowel() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 512, 256);
  for (const [at, w, col] of [[38, 26, '#cf7a5f'], [74, 10, '#e4b14a'], [448, 26, '#cf7a5f'], [428, 10, '#e4b14a']]) { x.fillStyle = col; x.fillRect(at, 0, w, 256); }
  x.fillStyle = 'rgba(190,160,120,.2)'; for (let i = 0; i < 900; i++) x.fillRect(Math.random() * 512, Math.random() * 256, 3, 2); // けばだち
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const NU = 36, NV = 14, L = NV * 2, pos = new Float32Array((NU + 1) * (L + 1) * 3), uv = [], idx = [], geo = new THREE.BufferGeometry(), q = new THREE.Vector3();
  // たては おもて（下→上）と うら（上→下）を ぐるっと つなぐ
  const V = (j) => (j <= NV ? j / NV : (L - j) / NV) * 2 - 1;
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= L; j++) uv.push(i / NU, (V(j) + 1) / 2);
  for (let i = 0; i < NU; i++) for (let j = 0; j < L; j++) { const a = i * (L + 1) + j, b = a + L + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const g = new THREE.Group(), mesh = add(g, geo, new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide }), 0, 0, 0); mesh.frustumCulled = false; g.userData.rz = 0;
  g.userData.shape = (f) => {
    const p = geo.attributes.position.array;
    for (let i = 0, k = 0; i <= NU; i++) for (let j = 0; j <= L; j++) { const v = V(j); f(i / NU * 2 - 1, v, (j <= NV ? 0.035 : 0) * Math.sqrt(1 - v ** 6), q); p[k++] = q.x; p[k++] = q.y; p[k++] = q.z; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  return g;
}

// ---------- どうぐ（ゆびに ついてくる）----------
export function makeTools() {
  const soap = new THREE.Group();
  box(soap, 0.42, 0.27, 0.16, '#e6a6a8', 0, 0, 0, undefined, 0.075); box(soap, 0.26, 0.13, 0.03, '#f3c9c8', 0, 0, 0.075, undefined, 0.014); bake(soap); soap.userData.rz = 0.2;
  const sponge = new THREE.Group();
  box(sponge, 0.44, 0.32, 0.18, '#ecc56a', 0, 0, 0, undefined, 0.08);
  for (const [x, y] of [[-0.12, 0.07], [0.1, 0.09], [0.02, -0.03], [-0.1, -0.09], [0.14, -0.07]]) ball(sponge, 0.026, '#d2a548', x, y, 0.082, [1, 1, 0.5]);
  bake(sponge); sponge.userData.rz = -0.15;
  const brush = new THREE.Group();
  // けは おく（-z）を向く。えは +x へのび、かたむけて 右下へ 持つ
  box(brush, 0.36, 0.14, 0.07, BLUE, 0, 0, 0.06, undefined, 0.03); box(brush, 0.95, 0.095, 0.085, BLUE, 0.6, 0, 0.09, [0, -0.08, 0], 0.04); box(brush, 0.4, 0.105, 0.09, CREAM, 0.72, 0, 0.1, [0, -0.08, 0], 0.04);
  for (let i = 0; i < 5; i++) for (const y of [-0.035, 0.035]) box(brush, 0.055, 0.06, 0.13, i % 2 ? '#cfe6ee' : '#fffaf0', (i - 2) * 0.065, y, -0.03, undefined, 0.02);
  bake(brush); brush.userData.rz = -0.95;
  const towel = makeTowel();
  const cup = new THREE.Group();
  const cp = [[0, 0], [0.14, 0], [0.165, 0.34], [0.145, 0.34], [0.125, 0.03], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y));
  add(cup, new THREE.LatheGeometry(cp, 32), paint('#e4b14a', { side: THREE.DoubleSide }), 0, -0.17, 0); tube(cup, 0.14, 0.14, 0.02, '#a9d8ea', 0, 0.1, 0);
  add(cup, new THREE.TorusGeometry(0.09, 0.024, 8, 20, Math.PI), '#e4b14a', 0.15, 0, 0, { r: [0, 0, -Math.PI / 2] }); bake(cup); cup.userData.rz = 0;
  return { soap, sponge, brush, towel, cup };
}

// ---------- ばいきん・よごれ・しずく（半径1くらいで作る）----------
export const GERMS = ['#8bb266', '#a587c4', '#d3a35f', '#71b5aa'];
export function makeGerm(color) {
  const g = new THREE.Group();
  ball(g, 0.72, color, 0, 0, 0.1);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ball(g, 0.22, color, Math.sin(a) * 0.76, Math.cos(a) * 0.76, 0.05); }
  for (const s of [-1, 1]) { ball(g, 0.22, '#fffdf8', s * 0.27, 0.16, 0.7); ball(g, 0.115, INK, s * 0.25, 0.15, 0.87); }
  add(g, new THREE.TorusGeometry(0.17, 0.05, 6, 14, Math.PI * 0.9), INK, 0, -0.17, 0.76, { r: [0.2, 0, Math.PI * 1.05] });
  return bake(g);
}
export function makeStain(color) {
  const g = new THREE.Group();
  for (const [x, y, r] of [[0, 0, 0.72], [0.55, 0.25, 0.42], [-0.5, 0.3, 0.45], [-0.2, -0.5, 0.46], [0.42, -0.42, 0.33]]) ball(g, 1, color, x, y, 0, [r, r, 0.16]);
  return bake(g);
}
const dew = new THREE.MeshStandardMaterial({ color: '#9fd2e8', transparent: true, opacity: 0.85, roughness: 0.1 });
export function makeDrop() { const g = new THREE.Group(); ball(g, 1, dew, 0, 0, 0, [0.62, 0.78, 0.4]); ball(g, 0.14, '#ffffff', -0.2, 0.26, 0.34); return g; }
