// かたちパズルの ピースの形。どれも (0,0) をまんなかにした点の列で、大きさは だいたい半径 0.7。
// 形を足すときは SETS の組に足す（1組 6つ）。穴も ピースも 光るふちも、この点の列から作る。
import * as THREE from '../../shared/vendor/three.min.js';

const V = (x, y) => new THREE.Vector2(x, y);
// 角をまるめた多角形
function soft(pts, r) {
  const out = [], n = pts.length;
  pts.forEach((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], rr = p[2] ?? r;
    const toward = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(rr, l * 0.48) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const s = toward(a), e = toward(b);
    for (let j = 0; j <= 8; j++) { const t = j / 8, u = 1 - t; out.push(V(u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1])); }
  });
  return out;
}
const polar = (f, n = 72) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = f(a); return V(Math.cos(a) * r, Math.sin(a) * r); });
const regular = (n, r, k, turn = 0) => soft(Array.from({ length: n }, (_, i) => { const a = Math.PI / 2 + turn + i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }), k);
function curve(draw) {
  const s = new THREE.Shape(); draw(s);
  const p = s.getPoints(14); if (p[0].distanceTo(p[p.length - 1]) < 1e-4) p.pop();
  return p;
}

export const SHAPES = {
  circle: polar(() => 0.72),
  square: soft([[-0.65, -0.65], [0.65, -0.65], [0.65, 0.65], [-0.65, 0.65]], 0.16),
  triangle: soft([[-0.86, -0.62], [0.86, -0.62], [0, 0.82]], 0.22),
  star: soft(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.46 : 0.86; return [Math.cos(a) * r, Math.sin(a) * r - 0.03]; }), 0.13),
  heart: curve((s) => { s.moveTo(0, -0.74); s.bezierCurveTo(-0.3, -0.5, -0.82, -0.16, -0.82, 0.26); s.bezierCurveTo(-0.82, 0.78, -0.2, 0.82, 0, 0.42); s.bezierCurveTo(0.2, 0.82, 0.82, 0.78, 0.82, 0.26); s.bezierCurveTo(0.82, -0.16, 0.3, -0.5, 0, -0.74); }),
  flower: polar((a) => 0.56 + 0.2 * Math.abs(Math.sin(2.5 * (a + Math.PI / 2))) ** 0.8, 100),

  oval: polar((a) => 0.82 * 0.58 / Math.hypot(0.58 * Math.cos(a), 0.82 * Math.sin(a))),
  hexagon: regular(6, 0.78, 0.14, Math.PI / 6),
  cross: soft([[-0.27, -0.74], [0.27, -0.74], [0.27, -0.27, 0.05], [0.74, -0.27], [0.74, 0.27], [0.27, 0.27, 0.05], [0.27, 0.74], [-0.27, 0.74], [-0.27, 0.27, 0.05], [-0.74, 0.27], [-0.74, -0.27], [-0.27, -0.27, 0.05]], 0.14),
  arch: curve((s) => { s.moveTo(-0.62, -0.6); s.lineTo(0.62, -0.6); s.lineTo(0.62, 0.08); s.absarc(0, 0.08, 0.62, 0, Math.PI, false); s.closePath(); }),
  drop: curve((s) => { s.moveTo(0, 0.82); s.bezierCurveTo(-0.16, 0.42, -0.6, 0.2, -0.6, -0.14); s.absarc(0, -0.14, 0.6, Math.PI, Math.PI * 2, false); s.bezierCurveTo(0.6, 0.2, 0.16, 0.42, 0, 0.82); }),
  diamond: soft([[0, -0.8], [0.8, 0], [0, 0.8], [-0.8, 0]], 0.18),

  apple: curve((s) => { s.moveTo(0, 0.5); s.bezierCurveTo(0.3, 0.72, 0.76, 0.5, 0.74, 0.04); s.bezierCurveTo(0.72, -0.5, 0.36, -0.8, 0, -0.64); s.bezierCurveTo(-0.36, -0.8, -0.72, -0.5, -0.74, 0.04); s.bezierCurveTo(-0.76, 0.5, -0.3, 0.72, 0, 0.5); }),
  fish: soft([[-0.86, 0, 0.1], [-0.66, 0.36, 0.3], [-0.2, 0.54, 0.4], [0.2, 0.42, 0.3], [0.44, 0.16, 0.1], [0.82, 0.5], [0.72, 0, 0.1], [0.82, -0.5], [0.44, -0.16, 0.1], [0.2, -0.42, 0.3], [-0.2, -0.54, 0.4], [-0.66, -0.36, 0.3]], 0.12),
  car: soft([[-0.86, -0.46], [0.86, -0.46], [0.86, 0.08, 0.16], [0.5, 0.12, 0.08], [0.32, 0.58], [-0.42, 0.58], [-0.6, 0.12, 0.08], [-0.86, 0.06]], 0.18),
  mushroom: curve((s) => { s.moveTo(-0.3, -0.72); s.lineTo(0.3, -0.72); s.lineTo(0.27, -0.1); s.lineTo(0.72, -0.1); s.bezierCurveTo(0.96, 0.24, 0.5, 0.76, 0, 0.76); s.bezierCurveTo(-0.5, 0.76, -0.96, 0.24, -0.72, -0.1); s.lineTo(-0.27, -0.1); s.closePath(); }),
  house: soft([[-0.58, -0.68], [0.58, -0.68], [0.58, 0.04, 0.04], [0.8, 0.08], [0, 0.82], [-0.8, 0.08], [-0.58, 0.04, 0.04]], 0.12),
  boat: soft([[-0.52, -0.68], [0.52, -0.68], [0.84, -0.16], [0.16, -0.16, 0.03], [0.16, -0.02, 0.03], [0.74, -0.02], [0.02, 0.84], [-0.16, 0.8, 0.06], [-0.16, -0.16, 0.03], [-0.84, -0.16]], 0.1),
};
// ピースの上の かざり（[形, x, y, 大きさ, 色]。まんなかは つまみが つくので あける）
export const DECOR = {
  apple: [['leaf', 0.24, 0.62, 0.2, '#6e9c68']],
  fish: [['dot', -0.52, 0.1, 0.075, '#4a3a2c'], ['dot', 0.34, 0.12, 0.07, '#fbf4e6'], ['dot', 0.34, -0.12, 0.07, '#fbf4e6']],
  car: [['dot', -0.46, -0.36, 0.2, '#4a3a2c'], ['dot', 0.46, -0.36, 0.2, '#4a3a2c'], ['dot', -0.46, -0.36, 0.09, '#fbf4e6'], ['dot', 0.46, -0.36, 0.09, '#fbf4e6']],
  mushroom: [['dot', -0.48, 0.18, 0.13, '#fbf4e6'], ['dot', 0.48, 0.18, 0.13, '#fbf4e6'], ['dot', 0, 0.52, 0.12, '#fbf4e6']],
  house: [['dot', 0, 0.46, 0.12, '#fbf4e6'], ['dot', -0.32, -0.42, 0.11, '#fbf4e6'], ['dot', 0.32, -0.42, 0.11, '#fbf4e6']],
  boat: [['dot', -0.36, -0.38, 0.09, '#fbf4e6'], ['dot', 0, -0.44, 0.09, '#fbf4e6'], ['dot', 0.36, -0.38, 0.09, '#fbf4e6']],
};
const RED = '#cf5f4a', YELLOW = '#e4b14a', BLUE = '#4f80ab', GREEN = '#6e9c68', ORANGE = '#dc8a4f', PINK = '#d98c86', TEAL = '#5a9a96', PURPLE = '#8d7bab';
export const SETS = [
  [['circle', RED], ['square', BLUE], ['triangle', GREEN], ['star', YELLOW], ['heart', PINK], ['flower', PURPLE]],
  [['apple', RED], ['fish', TEAL], ['car', YELLOW], ['house', BLUE], ['mushroom', ORANGE], ['boat', GREEN]],
  [['oval', ORANGE], ['hexagon', TEAL], ['cross', YELLOW], ['arch', PURPLE], ['drop', BLUE], ['diamond', RED]],
];
