// ピースの下に かくれている 絵（こちらを向いた 小さな立体）。半径 0.55 くらい、手前が +z。
// 足すときは FRIENDS に { make, cry } を足すだけ。cry は shared/sounds の なきごえ（なければ きらきらの音）
import * as THREE from '../../shared/vendor/three.min.js';
import { ball, cone, tube, bake, starGeo, add, CREAM, INK, RED, YELLOW, ORANGE, GREEN, PINK } from '../../shared/parts3d.js';

function eyes(g, x, y, z, r = 0.055) {
  for (const s of [-1, 1]) { ball(g, r, INK, x * s, y, z); ball(g, r * 0.34, '#fff', x * s - r * 0.3, y + r * 0.4, z + r * 0.8); }
}
const cheeks = (g, x, y, z, c = PINK) => { for (const s of [-1, 1]) ball(g, 0.075, c, x * s, y, z, [1, 0.8, 0.4]); };
const head = (g, c, sx = 1, sy = 0.92) => ball(g, 0.46, c, 0, 0, 0, [sx, sy, 0.72]);
const both = (f) => { f(-1); f(1); };
function made(f) { const g = new THREE.Group(); f(g); return bake(g); }

export const FRIENDS = {
  chick: { cry: 'chick', make: () => made((g) => {
    head(g, '#efc653'); eyes(g, 0.17, 0.06, 0.29); cheeks(g, 0.27, -0.08, 0.26, ORANGE);
    cone(g, 0.09, 0.17, ORANGE, 0, -0.05, 0.38, [Math.PI / 2, 0, 0]);
    both((s) => ball(g, 0.17, '#e4b14a', 0.43 * s, -0.1, 0.02, [0.55, 1, 0.6], [0, 0, 0.5 * s]));
    for (const a of [-0.45, 0, 0.45]) ball(g, 0.09, '#e4b14a', Math.sin(a) * 0.2, 0.46, 0, [0.5, 1.2, 0.5], [0, 0, -a]);
  }) },
  flower: { make: () => made((g) => {
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ball(g, 0.2, i % 2 ? '#e8a6a0' : '#d98c86', Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0, [1, 1, 0.6]); }
    ball(g, 0.25, YELLOW, 0, 0, 0.08, [1, 1, 0.7]); eyes(g, 0.09, 0.03, 0.24, 0.038); cheeks(g, 0.15, -0.06, 0.2, ORANGE);
  }) },
  moon: { make: () => made((g) => {
    const s = new THREE.Shape(); s.absarc(0, 0, 0.5, 0.75, Math.PI * 2 - 0.75, false); s.absarc(0.3, 0, 0.345, -1.48, 1.48, true);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 28 });
    add(g, geo, '#efcb62', 0.08, 0, -0.06, { r: [0, 0, 0.35] });
    ball(g, 0.04, INK, -0.24, 0.05, 0.16); ball(g, 0.055, PINK, -0.2, -0.1, 0.14, [1, 0.8, 0.4]);
    add(g, starGeo(0.14, 0.05), CREAM, 0.27, 0.13, 0.08); add(g, starGeo(0.08, 0.04), CREAM, 0.38, -0.16, 0.08);
  }) },
  rabbit: { make: () => made((g) => {
    both((s) => { ball(g, 0.14, CREAM, 0.17 * s, 0.46, -0.02, [0.85, 2.1, 0.6], [0, 0, -0.14 * s]); ball(g, 0.075, PINK, 0.17 * s, 0.46, 0.07, [0.8, 2.3, 0.4], [0, 0, -0.14 * s]); });
    head(g, CREAM, 0.95, 0.85); eyes(g, 0.17, 0.02, 0.29); cheeks(g, 0.27, -0.12, 0.25); ball(g, 0.05, '#c9706a', 0, -0.06, 0.34);
  }) },
  cat: { cry: 'cat', make: () => made((g) => {
    both((s) => { cone(g, 0.17, 0.3, '#c98a55', 0.27 * s, 0.36, 0, [0, 0, -0.35 * s]); cone(g, 0.09, 0.18, PINK, 0.265 * s, 0.35, 0.09, [0.1, 0, -0.35 * s]); });
    head(g, '#dc9d63', 1.04, 0.88); ball(g, 0.17, CREAM, 0, -0.12, 0.25, [1.15, 0.8, 0.6]); eyes(g, 0.18, 0.06, 0.29); ball(g, 0.045, '#c9706a', 0, -0.05, 0.36);
    both((s) => { tube(g, 0.011, 0.011, 0.2, INK, 0.33 * s, -0.09, 0.26, [0, 0, Math.PI / 2 + 0.12 * s]); tube(g, 0.011, 0.011, 0.2, INK, 0.33 * s, -0.17, 0.24, [0, 0, Math.PI / 2 - 0.12 * s]); });
  }) },
  bear: { cry: 'bear', make: () => made((g) => {
    both((s) => { ball(g, 0.17, '#8f6844', 0.33 * s, 0.33, 0, [1, 1, 0.6]); ball(g, 0.09, '#c79a6c', 0.33 * s, 0.33, 0.08, [1, 1, 0.5]); });
    head(g, '#9c7350'); ball(g, 0.18, '#ecd3ae', 0, -0.12, 0.25, [1.1, 0.85, 0.7]); eyes(g, 0.17, 0.08, 0.29); ball(g, 0.065, INK, 0, -0.05, 0.38, [1.2, 0.8, 0.7]);
  }) },
  frog: { cry: 'frog', make: () => made((g) => {
    head(g, '#7fae6c', 1.08, 0.78);
    both((s) => { ball(g, 0.16, '#7fae6c', 0.22 * s, 0.32, 0.06); ball(g, 0.105, '#fffaf0', 0.22 * s, 0.34, 0.16); ball(g, 0.06, INK, 0.22 * s, 0.34, 0.24); });
    const s = new THREE.Shape(); s.absarc(0, 0, 0.2, Math.PI, Math.PI * 2, false); s.closePath();
    add(g, new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 16 }), '#b5554a', 0, -0.05, 0.3); cheeks(g, 0.33, -0.04, 0.24);
  }) },
  pig: { cry: 'pig', make: () => made((g) => {
    both((s) => cone(g, 0.15, 0.24, '#d98c86', 0.29 * s, 0.34, 0.02, [0.3, 0, -0.55 * s]));
    head(g, '#edb0a9'); tube(g, 0.15, 0.16, 0.12, '#d98c86', 0, -0.07, 0.35, [Math.PI / 2, 0, 0]);
    both((s) => ball(g, 0.032, '#8d4a48', 0.055 * s, -0.07, 0.41, [1, 1.5, 0.5])); eyes(g, 0.2, 0.1, 0.28);
  }) },
  penguin: { cry: 'penguin', make: () => made((g) => {
    head(g, '#4a5d72', 0.95, 1.02); both((s) => ball(g, 0.21, CREAM, 0.13 * s, 0.05, 0.2, [0.95, 1.1, 0.75])); ball(g, 0.29, CREAM, 0, -0.14, 0.17, [1, 0.85, 0.7]);
    eyes(g, 0.14, 0.08, 0.35, 0.05); cone(g, 0.1, 0.18, ORANGE, 0, -0.05, 0.41, [Math.PI / 2, 0, 0]); cheeks(g, 0.23, -0.09, 0.32);
  }) },
  sun: { make: () => made((g) => {
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cone(g, 0.1, 0.2, i % 2 ? ORANGE : YELLOW, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0, [0, 0, a - Math.PI / 2]); }
    ball(g, 0.36, '#eebb50', 0, 0, 0.02, [1, 1, 0.7]); eyes(g, 0.13, 0.04, 0.25, 0.045); cheeks(g, 0.22, -0.08, 0.2, RED);
  }) },
  strawberry: { make: () => made((g) => {
    ball(g, 0.4, RED, 0, 0.02, 0, [1, 0.9, 0.7]); cone(g, 0.345, 0.5, RED, 0, -0.29, 0, [Math.PI, 0, 0]).scale.z = 0.75;
    for (const [x, y] of [[-0.24, 0.12], [0.24, 0.12], [0, 0.17], [0, -0.38], [-0.16, -0.24], [0.16, -0.24]]) ball(g, 0.026, '#f3dc9a', x, y, y > 0 ? 0.25 : 0.19 - (-y - 0.24) * 0.6, [0.8, 1.3, 0.6]);
    for (let i = 0; i < 5; i++) { const a = -1 + i * 0.5; ball(g, 0.15, GREEN, Math.sin(a) * 0.2, 0.32 + Math.cos(a) * 0.05, 0.05, [0.45, 1, 0.4], [0, 0, -a * 1.3]); }
    eyes(g, 0.12, -0.02, 0.27, 0.042); cheeks(g, 0.22, -0.11, 0.22);
  }) },
  ladybug: { make: () => made((g) => {
    ball(g, 0.24, INK, 0, 0.3, 0, [1.1, 0.9, 0.8]); both((s) => { tube(g, 0.014, 0.014, 0.16, INK, 0.1 * s, 0.54, 0, [0, 0, -0.4 * s]); ball(g, 0.035, INK, 0.14 * s, 0.61, 0); ball(g, 0.06, '#fffaf0', 0.1 * s, 0.38, 0.17); ball(g, 0.032, INK, 0.1 * s, 0.39, 0.22); });
    ball(g, 0.42, RED, 0, -0.08, 0, [1, 0.96, 0.7]); tube(g, 0.012, 0.012, 0.62, INK, 0, -0.1, 0.285);
    both((s) => { ball(g, 0.08, INK, 0.2 * s, 0.06, 0.23, [1, 1, 0.45]); ball(g, 0.07, INK, 0.17 * s, -0.24, 0.22, [1, 1, 0.45]); });
  }) },
};
