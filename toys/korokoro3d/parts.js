// ころころ3D：しかけ。b は Course。左(0)から 右(L)へ すすむ つもりで置く。
// 玉は b.rail の つづき（高さ b.inY）から来る。おわりは b.rail(…) で 出口へ つながる道を はじめておく（つづきは つぎの段が つなぐ）。
import { L, OUT, R, COLORS, WOOD, BIRCH, CREAM, PAINT } from './build.js';

const HIGH = 0.4, DECK = 1.45, MID = DECK + R; // しかけの台の高さ・そこに のった玉の中心
const deck = (b, x0, x1, d = 2, y = DECK, color = BIRCH) => {
  b.solid({ x: (x0 + x1) / 2, y: y - 0.15, w: x1 - x0, h: 0.3, d, color });
  for (const x of [x0 + 0.5, x1 - 0.5]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) b.deco('post', { x, z, y: y - 0.3, h: y - 0.3, r: 0.14 });
};
const fence = (b, x0, x1, z, y = DECK, h = 0.5, color = WOOD) => { for (const s of [-1, 1]) b.solid({ x: (x0 + x1) / 2, y: y + h / 2, z: s * (z + 0.08), w: x1 - x0, h, d: 0.16, color }); };
// 台の上に すべりおりて、玉を はなす
const land = (b, x = 1.9, y = MID) => b.rail([0.9, b.inY - 0.35], [x - 0.7, y + 0.1], [x, y + 0.03]).cut();
// つぎの玉が まっている 出口
const waiting = (b, x, y = MID + 0.02) => { b.rail([x - 0.12, y], [x + 0.4, y], [x + 0.9, y - 0.12]); return b.ball({ x, y }); };
const domino = (b, x, h, o = {}) => b.block({ x, y: (o.y || DECK) + h / 2, z: o.z || 0, w: 0.16 * h + 0.03, h, d: o.d || 1.15, ry: o.ry || 0, mass: 0.16 * h * h, }, { snd: 'tick', note: (b.tick = (b.tick || 0) + 1) % 12, ...o.look });

export const START = {
  ball(b) {
    b.rail([1.2, 4.2], [3.2, 4.2], [6, 2.6], [8.4, 1.9]);
    const q = b.ball({ x: 2.2, y: 4.2, color: PAINT.red }); b.spot = q;
    b.starts.push(() => b.push(q, 2.5));
  },
  domino(b) {
    deck(b, 0.2, 7.3); let first;
    for (let i = 0; i < 7; i++) { const d = domino(b, 1 + i * 0.86, 1.7); first = first || d; }
    waiting(b, 7.75); b.spot = first;
    b.starts.push(() => b.push(first, 2, 0, -2.4));
  },
  hammer(b) {
    const arm = b.pin({ x: 4.4, y: 4.6, rz: -1.35, spin: 0.1, density: 1.6 }, [[0, -1.2, 0, 0.2, 2.4, 0.2], [0, -2.6, 0, 1.3, 0.8, 0.8]], { colors: [WOOD, PAINT.red], snd: 'bonk' });
    b.gantry(4.4, 4.6); b.spot = arm; b.spotAt = true; b.p0 = b.p(1.9, 4.1);
    b.starts.push(() => arm.body.wakeUp());
    b.rail([4.9, 2], [6.2, 2], [7.6, 1.8]); b.ball({ x: 5.55, y: 2 });
  },
  car(b) {
    deck(b, 0.4, 7.2, 1.7); fence(b, 0.4, 7.2, 0.62, DECK, 0.3);
    const c = car(b, 2); b.spot = c; waiting(b, 7.65);
    b.starts.push(() => { b.push(c, 4.5); b.cues.push({ name: 'toot', arg: c.ride }); });
  }
};
const KINDS = ['car', 'duck', 'train'];
function car(b, x) { const k = KINDS[b.k % 3 + Math.floor(b.rnd() * 3)] || KINDS[Math.floor(b.rnd() * 3)]; return b.block({ x, y: DECK + 0.41, w: 1.7, h: 0.8, d: 0.9, mass: 0.8, mat: 'slick' }, { kind: 'ride', ride: k, snd: 'bonk' }); }

export const ROW = {
  // ドミノだおし → つぎの玉
  domino(b) { land(b); deck(b, 1.7, 7.75); for (let i = 0; i < 6; i++) domino(b, 2.9 + i * 0.86, 1.6); waiting(b, 8.2); },
  // だんだん大きくなるドミノ
  grow(b) { land(b); deck(b, 1.7, 7.6); let x = 2.75; for (let i = 0; i < 6; i++) { const h = 1.05 + i * 0.3; domino(b, x, h, { d: 0.9 + i * 0.12 }); x += 0.5 + h * 0.27; } waiting(b, 8.05); },
  // くねくねドミノ
  snake(b) {
    land(b); deck(b, 1.7, 7.85, 3.6);
    const n = 10, at = (i) => { const u = i / (n - 1); return [2.85 + u * 4.45, Math.sin(u * Math.PI * 2) * 0.7]; };
    for (let i = 0; i < n; i++) { const [x, z] = at(i), [xa, za] = at(i - 0.5), [xb, zb] = at(i + 0.5); domino(b, x, 1.5, { z, ry: -Math.atan2(zb - za, xb - xa), d: 1 }); }
    waiting(b, 8.25);
  },
  // もっきんの かいだん
  xylo(b) {
    b.rail([0.8, b.inY - 0.2], [1.5, b.inY - 0.25]).cut();
    for (let i = 0; i < 6; i++) { const x = 2.05 + i * 1.02, y = 2.55 - i * 0.24; b.solid({ x, y: y - 0.12, w: 0.94, h: 0.24, d: 1.9 - i * 0.12, color: COLORS[[0, 4, 1, 5, 3, 2][i]] }, { note: i, round: 0.08 }); b.deco('post', { x, y: y - 0.24, h: y - 0.24, r: 0.12 }); }
    for (const s of [-1, 1]) b.solid({ x: 4.6, y: 2.15, z: s * 0.68, w: 6.6, h: 0.12, d: 0.14, rz: -0.232, color: WOOD });
    b.rail([7.7, 1.72], [8.8, 1.66]);
  },
  // シーソー
  seesaw(b) {
    b.rail([0.9, b.inY - 0.5], [1.5, 2.75], [2.3, 2.72]).cut();
    b.pin({ x: 5.1, y: 1.95, density: 1.2, rz: 0.06, lim: [-0.2, 0.12] }, [[0, 0, 0, 5.2, 0.16, 1.4], [0, 0.2, 0.62, 5.2, 0.34, 0.12], [0, 0.2, -0.62, 5.2, 0.34, 0.12]], { snd: 'knock' });
    b.deco('wedge', { x: 5.1, y: 1.85, h: 1.85 });
    b.rail([7.65, 1.72], [8.6, 1.68]);
  },
  // ぐるっと 1回転
  loop(b) {
    const r = 1, y0 = 1.72, x = 6, n = 52;
    const z = 1.1;
b.rail([1.1, b.inY - 0.15, -0.1], [2.6, b.inY - 1.15, -0.8], [4, y0 + 0.12, -z], [5, y0, -z], [x, y0, -z]).cut({ lip: HIGH });
    for (let i = 0; i <= n; i++) { const u = i / n, a = u * Math.PI * 2; b.rail([x + Math.sin(a) * r, y0 + r - Math.cos(a) * r, z * (2 * u * u * (3 - 2 * u) - 1)]); }
    const c = b.p(x, y0 + r);
    b.cut({ raw: true, lip: HIGH, color: PAINT.red, ups: (q) => [c[0] - q[0], c[1] - q[1], 0] });
    b.rail([x, y0, z], [7, y0, z], [8.6, 1.68, 0.75]); b.lip = HIGH;
  },
  // ふりこが つぎの玉を コツン
  pendulum(b) {
    b.rail([0.9, b.inY - 0.6], [2.6, 2], [4.1, 1.95]).cut();
    b.pin({ x: 5, y: 4.7, spin: 0.15, density: 1.2 }, [[0, -1.1, 0, 0.12, 2.2, 0.12], [[0, -2.7, 0], 0.62]], { snd: 'bonk', colors: [WOOD, b.color()] });
    b.gantry(5, 4.7);
    b.rail([5.75, 1.98], [6.9, 1.98], [7.8, 1.8]); b.ball({ x: 6.35, y: 1.98 });
  },
  // 水車みたいな まわる輪
  wheel(b) {
    b.rail([0.9, b.inY - 0.5], [3, 2.1], [7, 1.85], [8, 1.7]);
    const parts = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.26; parts.push([Math.sin(a) * 0.95, Math.cos(a) * 0.95, 0, 0.12, 1.1, 0.75, -a]); }
    b.pin({ x: 5, y: 3.55, spin: 0.35, density: 0.5 }, parts, { colors: COLORS, hub: true, snd: 'tick' });
    b.gantry(5, 3.55, 1.1);
  },
  // のれんの すず
  bells(b) {
    b.rail([0.9, b.inY - 0.4], [2.2, 2.3], [8.2, 1.72]);
    for (let i = 0; i < 5; i++) { const x = 2.7 + i * 1.2; b.pin({ x, y: 4.2 - i * 0.12, spin: 0.6, density: 0.35, color: COLORS[(i * 3 + b.k) % 8] }, [[0, -0.85, 0, 0.12, 1.5, 0.86]], { bell: true, note: i, snd: 'note' }); }
    b.deco('bar', { x: 5.1, y: 3.96, w: 6.6, rz: -0.1 });
  },
  // ぐるぐる すりばち
  funnel(b) {
    const x = 5, top = b.inY - 1, r1 = 2.05, r0 = 0.72, n = 24, h = 0.85;
    b.rail([1.6, b.inY - 0.2, -0.6], [2.9, b.inY - 0.3, -1.4], [3.9, b.inY - 0.32, -1.5]).cut();
    b.dish(x, top, r1, r0, h, n);
    b.solid({ x: x - 1.05, y: 2.3, w: 0.2, h: 1.7, d: 1.5 }); // おちた玉を 前へ
    b.rail([x - 0.75, 2.05], [x + 0.9, 1.98], [8, 1.75]);
  },
  // のりものが つぎの玉を おす
  ride(b) { land(b); deck(b, 1.7, 7.75, 1.7); fence(b, 1.9, 7.6, 0.62, DECK, 0.3); car(b, 3.4); waiting(b, 8.2); },
  // たいこで ぽーん ぽーん
  drums(b) {
    b.rail([0.6, b.inY - 0.2], [1.3, b.inY - 0.25]).cut();
    [[3.0, 1.7], [5.7, 1.3]].forEach(([x, y], i) => { b.solid({ x, y: y / 2, w: 1.9, h: y, d: 1.9, color: [PAINT.red, PAINT.blue][i], mat: 'bouncy' }, { kind: 'drum', snd: 'drum', flash: true }); });
    b.catcher(7.3, 1.75);
  },
  // くぎの さかみち
  pegs(b) {
    b.rail([0.8, b.inY - 0.2], [1.4, b.inY - 0.25]).cut();
    const x0 = 1.5, x1 = 8, y0 = 2.6, y1 = 1.3, a = Math.atan2(y1 - y0, x1 - x0), at = (x) => y0 + (x - x0) * (y1 - y0) / (x1 - x0), len = Math.hypot(x1 - x0, y1 - y0), m = (x0 + x1) / 2;
    b.solid({ x: m, y: at(m) - 0.1, w: len, h: 0.2, d: 3.7, rz: a, color: BIRCH });
    for (const s of [-1, 1]) b.solid({ x: m, y: at(m) + 0.25, z: s * 1.85, w: len, h: 0.6, d: 0.16, rz: a });
    [[2.5, 0.12], [3.45, 1.4], [3.45, -1.4], [4.4, -0.1], [5.35, 1.35], [5.35, -1.35], [6.2, 0.15]].forEach(([x, z], i) => b.peg(x, at(x), z, COLORS[i * 3 % 8]));
    for (const s of [-1, 1]) b.solid({ x: 7.35, y: at(7.35) + 0.25, z: s * 1.2, w: 2, h: 0.6, d: 0.16, rz: a, ry: s * 0.62 });
    b.rail([7.75, 1.74], [8.8, 1.68]);
  },
  // らせんの すべりだい
  spiral(b) {
    const x = 5, r = 1.55, n = 28, y0 = b.inY - 0.45, y1 = 1.95, turns = 2;
    b.rail([1.4, b.inY - 0.2, -0.5], [3.4, y0 + 0.05, -r]);
    for (let i = 0; i <= n; i++) { const a = i / n * turns * Math.PI * 2; b.rail([x + Math.sin(a) * r, y0 + (y1 - y0) * i / n, -Math.cos(a) * r]); }
    b.rail([6.8, 1.85, -1.3], [8.6, 1.7, -0.2]);
    b.deco('post', { x, y: b.inY + 0.5, h: b.inY + 0.5, r: 0.3, color: b.color(), top: true });
  },
  // なみなみ
  wave(b) { b.rail([0.9, b.inY - 0.3], [2.1, 1.8], [3.5, 2.6], [4.9, 1.6], [6.3, 2.2], [7.6, 1.5], [8.8, 1.7]); },
  // わっかを くぐる ジャンプ
  jump(b) {
    b.rail([0.8, b.inY - 0.6], [1.9, 1.75], [2.9, 1.8], [3.7, 2.3]).cut({ color: PAINT.teal });
    b.deco('ring', { x: 4.7, y: 2.6, r: 0.95, color: PAINT.yellow });
    b.catcher(5.4, 1.8);
  },
  // なかまの玉が どんどん ふえる
  friends(b) { b.rail([0.9, b.inY - 0.5], [3, 2.02], [7.2, 2.0], [8.2, 1.75]); for (let i = 0; i < 3; i++) b.ball({ x: 4.2 + i * 1.03, y: 2.012 - i * 0.004 }); }
};
ROW.loop.rise = 0.8; ROW.loop.dash = 1.4; ROW.spiral.rise = 2.1; ROW.funnel.rise = 1.1;

const stage = (b, x0 = 1.7, d = 4) => { deck(b, x0, L + 0.6, d, DECK); b.solid({ x: L + 0.7, y: DECK + 0.4, w: 0.2, h: 0.8, d }); };
const button = (b, x, f) => { deck(b, 1.7, x + 0.6, 1.7); fence(b, 1.9, x + 0.5, 0.62, DECK, 0.3); b.solid({ x, y: MID, w: 0.5, h: 1, d: 1, color: PAINT.red }, { kind: 'button', snd: 'click', onhit: f }); };
export const GOAL = {
  // つみきの おしろを どーん
  tower(b) {
    land(b); stage(b);
    const s = 0.86; for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) b.block({ x: 5.4, y: DECK + s / 2 + i * s, z: (j - (3 - i) / 2) * (s + 0.03), w: s, h: s - 0.01, d: s, mass: 0.12 }, { lead: false });
    for (let j = 0; j < 3; j++) b.block({ x: 7.2, y: DECK + s / 2 + j * s, w: s, h: s - 0.01, d: s, mass: 0.12 }, { lead: false });
    b.watch((m) => m.kind === 'box');
  },
  // ボウリング
  pins(b) {
    land(b); stage(b);
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) b.block({ x: 5 + i * 0.85, y: DECK + 0.8, z: (j - i / 2) * 0.98, w: 0.5, h: 1.6, d: 0.5, mass: 0.13, color: i % 2 ? CREAM : COLORS[(i * 2 + j) % 8] }, { kind: 'bowl', lead: false, face: true });
    b.watch((m) => m.kind === 'bowl');
  },
  // たまの シャワー
  rain(b) {
    button(b, 3.6, () => { b.goal(); gate.gone = b.t; gate.colliders[0].setEnabled(false); for (const q of many) q.body.wakeUp(); });
    const x = 7.3, y = 6.2, w = 3, many = [];
    b.solid({ x, y: 0.75, w: 5.4, h: 0.3, d: 4.4, color: BIRCH });
    for (const s of [-1, 1]) { b.solid({ x, y: 1.4, z: s * 2.2, w: 5.4, h: 1, d: 0.16 }); b.solid({ x: x + s * 2.7, y: 1.4, w: 0.16, h: 1, d: 4.4 }); }
    for (const s of [-1, 1]) { b.solid({ x: x + s * w / 2, y, w: 0.14, h: 2.6, d: 1.9, color: PAINT.teal }, {}); b.solid({ x, y, z: s * 0.95, w, h: 2.6, d: 0.1, color: '#ffffff' }, { glass: true }); }
    for (const s of [-1, 1]) for (const z of [-0.95, 0.95]) b.deco('post', { x: x + s * (w / 2), z, y: y - 1.3, h: y - 1.3, r: 0.1 });
    const gate = b.solid({ x, y: y - 1.4, w, h: 0.16, d: 1.9, color: PAINT.orange });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) many.push(b.ball({ x: x - 1.06 + j * 0.7 + (i % 2) * 0.05, y: y - 0.98 + i * 0.66, z: (k - 0.5) * 0.8, r: 0.32, mass: 0.2, look: { lead: false, snd: 'tick' } }));
  },
  // びっくりばこ
  box(b) { button(b, 4.4, () => b.goal()); b.deco('surprise', { x: 7.6, y: 0, color: b.color(), still: false }); },
  // ロケット
  rocket(b) { button(b, 4.4, () => { b.goal(); b.cues.push({ name: 'boom' }); }); b.deco('rocket', { x: 7.6, y: 0, still: false }); }
};
