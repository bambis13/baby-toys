// ころころ3D：物理の世界と、しかけを置くための道具。絵（three.js）には たよらないので、画面なしでも動かして確かめられる。
// 本物の物理演算（Rapier）だが、いつも同じ細かさ（STEP）で進めるので、同じコースは 毎回まったく同じ動きになる（WebAssembly なので どの端末でも同じ）。
// → 全コースを テストで さいごまで動かしておけば、遊ぶときも かならず つながる。
import { ActiveEvents, CoefficientCombineRule, ColliderDesc, EventQueue, JointData, RigidBodyDesc, TriMeshFlags, World, start } from '../../shared/vendor/rapier/rapier.min.js';
export { start as startPhysics };

export const R = 0.5, L = 10, D = 4.6;      // 玉の半径・1段の長さ・段の奥行き（となりの段までの間）
export const IN = 3.4, OUT = 1.6, FALL = 1.4; // 段に入る高さ・出る高さ（玉の中心。段の上の面から）・カーブで下がる高さ
export const STEP = 1 / 120, G = 11;
const LAP = L + 6;                           // 進みぐあいの 1段ぶん
export const PAINT = { red: '#cf5f4a', yellow: '#efc653', blue: '#5687b8', teal: '#5fa8a0', orange: '#e08b4a', green: '#6e9c68', pink: '#e39a9a', purple: '#9480b5' };
export const COLORS = Object.values(PAINT), WOOD = '#e2bd8a', BIRCH = '#f3e2c2', CREAM = '#fbf4e6';

// 端末ごとの sin・cos の ごくわずかな ちがいで 動きが変わらないように、置く場所は まるめておく
const fix = (n) => Math.round(n * 1e6) / 1e6;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const xyz = (a) => ({ x: fix(a[0]), y: fix(a[1]), z: fix(a[2]) });
// 向き（たて・上・よこ の3本の矢印）から 四元数
function quat(t, u, n) {
  const [a, b, c, d, e, f, g, h, i] = [t[0], u[0], n[0], t[1], u[1], n[1], t[2], u[2], n[2]], tr = a + e + i;
  let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(h - f) / s, (c - g) / s, (d - b) / s, s / 4]; }
  else if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; q = [s / 4, (b + d) / s, (c + g) / s, (h - f) / s]; }
  else if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; q = [(b + d) / s, s / 4, (f + h) / s, (c - g) / s]; }
  else { const s = Math.sqrt(1 + i - a - e) * 2; q = [(c + g) / s, (f + h) / s, s / 4, (d - b) / s]; }
  return { x: fix(q[0]), y: fix(q[1]), z: fix(q[2]), w: fix(q[3]) };
}
// おれまがりの角を まるくする
function soften(pts, times) {
  for (let k = 0; k < times; k++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      if (i) out.push(p.map((v, j) => v * 0.75 + q[j] * 0.25));
      if (i < pts.length - 2) out.push(p.map((v, j) => v * 0.25 + q[j] * 0.75));
    }
    out.push(pts[pts.length - 1]); pts = out;
  }
  return pts;
}

// 道にそって 断面（[よこ, 上] の点）を のばした面。レールの あたり判定と 絵の両方に使う
export function sweep(pts, ups, shape) {
  const pos = [], idx = [], m = shape.length;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], t = unit(sub(c, a)), n = unit(cross(t, ups ? ups[i] : [0, 1, 0])), u = cross(n, t);
    for (const [x, y] of shape) pos.push(p[0] + n[0] * x + u[0] * y, p[1] + n[1] * x + u[1] * y, p[2] + n[2] * x + u[2] * y);
    if (i) for (let j = 0; j < m - 1; j++) { const q = (i - 1) * m + j; idx.push(q, q + 1, q + m, q + 1, q + m + 1, q + m); }
  });
  return { pos, idx };
}
// レールの断面：玉より少し大きい 半分の筒。玉の中心を (0, 0) とする
export const GUTTER = 0.6, LIP = 0.1;
export const gutter = (r, lip = LIP, n = 12) => { const c = GUTTER - R, out = [[-r, c + lip]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; out.push([-Math.cos(a) * r, c - Math.sin(a) * r]); } out.push([r, c + lip]); return out; };

const MIN = CoefficientCombineRule.Min, MAX = CoefficientCombineRule.Max;
// ざらざら・はずみ
const FEEL = {
  rail: (c) => c.setFriction(0.5).setRestitution(0.05), ball: (c) => c.setFriction(0.5).setRestitution(0.15), block: (c) => c.setFriction(0.12).setRestitution(0.02),
  slick: (c) => c.setFriction(0.01).setFrictionCombineRule(MIN).setRestitution(0.05), bouncy: (c) => c.setFriction(0).setFrictionCombineRule(MIN).setRestitution(0.86).setRestitutionCombineRule(MAX)
};

export class Course {
  constructor(seed) {
    this.world = new World({ x: 0, y: -G, z: 0 }); this.world.timestep = STEP;
    this.events = new EventQueue(true); this.byHandle = new Map(); this.home = this.world.createRigidBody(RigidBodyDesc.fixed());
    this.items = []; this.moving = []; this.rails = []; this.cues = []; this.tiers = []; this.starts = [];
    this.t = 0; this.steps = 0; this.goalAt = null; this.best = -1; this.bestAt = 0; this.nudges = 0; this.later = [];
    this.seed = seed; this.open = []; this.lip = LIP; this.k = -1; this.top = 0; this.rise = 0;
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  color() { this.hue = ((this.hue == null ? this.seed : this.hue) + 3) % 8; return COLORS[this.hue]; }

  // ---------- 段 ----------
  // 段ごとに 左右が いれかわる。しかけは いつも「左(0)から 右(L)へ」の つもりで置けばよい
  tier(rise = 0, dash = 0) { // rise：入口を高くする。dash：カーブで もっと下げて いきおいをつける
    const fall = FALL + dash;
    if (this.k >= 0) { // 前の段の出口から ぐるっと まわって この段の入口へ
      const y = this.top, nextTop = y + OUT - fall - IN - rise, P = this.p.bind(this), r = D / 2, n = 10;
      this.open.push([...P(L, OUT)]);
      for (let i = 1; i < n; i++) { const a = Math.PI * i / n; this.open.push(P(L + 0.4 + Math.sin(a) * r, OUT - fall * i / n, r - Math.cos(a) * r)); }
      this.top = nextTop;
    }
    this.k++; this.s = this.k % 2 ? -1 : 1; this.rise = rise; this.inY = IN + rise;
    if (this.k) this.open.push(this.p(0, this.inY));
    this.tiers.push({ k: this.k, y: this.top, s: this.s });
    this.solid({ x: L / 2, y: -1, w: L + 6.6, h: 2, d: D }, { hide: true });
  }
  p(x, y, z = 0) { return [this.s * (x - L / 2), this.top + y, this.k * D + z]; }

  // ---------- 置く ----------
  quat(rz, ry) {
    const a = rz * this.s, c = ry * this.s, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(c), sb = Math.sin(c);
    return quat([ca * cb, sa, -ca * sb], [-sa * cb, ca, sa * sb], [sb, 0, cb]);
  }
  // あたり判定を 動かない世界（body なし）か 動くもの（body）に つける
  shape(desc, item, mat, body) {
    FEEL[mat](desc); if (!item.still || item.snd || item.note != null || item.onhit) desc.setActiveEvents(ActiveEvents.COLLISION_EVENTS);
    const c = this.world.createCollider(desc, body); this.byHandle.set(c.handle, item); (item.colliders || (item.colliders = [])).push(c); return c;
  }
  // 動かない箱
  solid(o, look = {}) {
    const at = this.p(o.x, o.y, o.z || 0), rot = this.quat(o.rz || 0, o.ry || 0), item = { kind: 'box', size: [o.w, o.h, o.d], color: o.color || WOOD, at, rot, s: this.s, ...look, still: true };
    this.shape(ColliderDesc.cuboid(o.w / 2, o.h / 2, o.d / 2).setTranslation(...at.map(fix)).setRotation(rot), item, o.mat || 'rail');
    this.items.push(item); return item;
  }
  mover(o, item) {
    const d = RigidBodyDesc.dynamic().setTranslation(...this.p(o.x, o.y, o.z || 0).map(fix)).setRotation(this.quat(o.rz || 0, o.ry || 0)).setLinearDamping(o.drag || 0).setAngularDamping(o.spin == null ? 0.05 : o.spin).setSleeping(true);
    const b = item.body = this.world.createRigidBody(d);
    item.s = this.s; item.k = this.k; if (item.lead == null) item.lead = true; this.items.push(item); this.moving.push(item); return b;
  }
  // 動く箱
  block(o, look = {}) {
    const item = { kind: 'box', size: [o.w, o.h, o.d], color: o.color || this.color(), snd: 'clack', ...look }, b = this.mover(o, item);
    this.shape(ColliderDesc.cuboid(o.w / 2, o.h / 2, o.d / 2).setMass(o.mass || 0.3), item, o.mat || 'block', b); return item;
  }
  ball(o) {
    const r = o.r || R, item = { kind: 'ball', r, color: o.color || this.color(), snd: 'knock', ...o.look }, b = this.mover(o, item);
    this.shape(ColliderDesc.ball(r).setMass(o.mass || 1), item, 'ball', b); return item;
  }
  // 軸で とめた もの（まわる・ゆれる だけ）。parts：[x, y, z, w, h, d, 角度]（箱）か [[x, y, z], 半径]（玉）。場所は 軸から
  pin(o, parts, look = {}) {
    const item = { kind: 'pin', parts, color: o.color || this.color(), snd: o.snd || 'knock', lead: false, ...look }, b = this.mover({ spin: 0.25, ...o }, item);
    for (const q of parts) {
      const ball = q.length === 2, [x, y, z] = ball ? q[0] : q, a = fix((q[6] || 0) * this.s / 2);
      const c = ball ? ColliderDesc.ball(q[1]) : ColliderDesc.cuboid(q[3] / 2, q[4] / 2, q[5] / 2).setRotation({ x: 0, y: 0, z: fix(Math.sin(a)), w: fix(Math.cos(a)) });
      this.shape(c.setTranslation(fix(x * this.s), fix(y), fix(z)).setDensity(o.density || 0.5), item, 'slick', b);
    }
    const j = JointData.revolute(xyz(this.p(o.x, o.y, o.z || 0)), { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
    const joint = this.world.createImpulseJoint(j, this.home, b, false);
    if (o.lim) joint.setLimits(...(this.s > 0 ? o.lim : [-o.lim[1], -o.lim[0]]));
    return item;
  }
  push(item, vx, vy = 0, spin = 0) { item.body.setLinvel({ x: vx, y: vy, z: 0 }, true); item.body.setAngvel({ x: 0, y: 0, z: spin }, true); }
  // 絵だけ
  deco(kind, o) { this.items.push({ kind, still: true, at: this.p(o.x, o.y, o.z || 0), s: this.s, ...o }); }

  // ---------- レール ----------
  // rail で道をつなげて、cut で しめくくる（そこから先は 玉が自分で行く）。点は 玉の中心が とおるところ
  rail(...pts) { for (const q of pts) this.open.push(this.p(...q)); return this; }
  cut(opt = {}) {
    const lip = opt.lip || this.lip; this.lip = LIP; // lip：かべの高さ（いきおいの つく所は 高く）
    let pts = soften(this.open, opt.raw ? 0 : 3); this.open = [];
    if (!opt.ups) { // まっすぐな所は まとめる
      const out = [pts[0]];
      for (let i = 1; i < pts.length - 1; i++) if (dot(unit(sub(pts[i], out[out.length - 1])), unit(sub(pts[i + 1], pts[i]))) < 0.9998) out.push(pts[i]);
      out.push(pts[pts.length - 1]); pts = out;
    }
    const ups = opt.ups ? pts.map((q) => unit(opt.ups(q))) : null, m = sweep(pts, ups, gutter(GUTTER, lip));
    this.shape(ColliderDesc.trimesh(new Float32Array(m.pos.map(fix)), new Uint32Array(m.idx), TriMeshFlags.FIX_INTERNAL_EDGES), { still: true }, 'rail');
    this.rails.push({ pts, ups, lip, color: opt.color || WOOD, k: this.k });
  }

  // ---------- まとまった部品 ----------
  // ぶらさげる ための 門
  gantry(x, y, z = 1) { this.deco('gantry', { x, y, d: z }); }
  peg(x, y, z, color) {
    const at = this.p(x, y + 0.3, z), item = { kind: 'peg', at, color, still: true, snd: 'tick', flash: true }; this.items.push(item);
    this.shape(ColliderDesc.cylinder(0.4, 0.2).setTranslation(...at.map(fix)), item, 'rail');
  }
  // すりばち（まんなかに 穴）。左の側は 玉が入るので ふちを あけておく
  dish(x, top, r1, r0, h, n) {
    const c = this.p(x, top), pos = [], idx = [], rim = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, X = Math.cos(a) * this.s, Z = Math.sin(a), up = Z < -0.3 && X * this.s < 0.25 ? 0 : 0.6; rim.push(up);
      for (const [r, y] of [[r1, up], [r1, 0], [(r1 + r0) / 2, -h * 0.62], [r0, -h]]) pos.push(X * r, y, Z * r);
      if (i) for (let j = 0; j < 3; j++) { const q = (i - 1) * 4 + j; idx.push(...(this.s < 0 ? [q, q + 4, q + 1, q + 1, q + 4, q + 5] : [q, q + 1, q + 4, q + 1, q + 5, q + 4])); }
    }
    const item = { kind: 'dish', at: c, pos, idx, still: true, color: this.color() }; this.items.push(item);
    this.shape(ColliderDesc.trimesh(new Float32Array(pos.map(fix)), new Uint32Array(idx), TriMeshFlags.FIX_INTERNAL_EDGES).setTranslation(...c.map(fix)), item, 'rail');
    for (const a of [0.8, 2.4, 3.9, 5.5]) this.deco('post', { x: x + Math.cos(a) * r1, z: Math.sin(a) * r1, y: top, h: top, r: 0.12 });
  }
  // とんできた玉を うける 広い口
  catcher(x, y) {
    const x1 = 8.3, m = (x + x1) / 2, y0 = y - 0.2, y1 = 1.24, a = Math.atan2(y1 - y0, x1 - x), len = Math.hypot(x1 - x, y1 - y0);
    this.solid({ x: m, y: (y0 + y1) / 2 - 0.1, w: len, h: 0.2, d: 3, rz: a, color: BIRCH });
    const turn = Math.atan2(0.95, x1 - x);
    for (const s of [-1, 1]) this.solid({ x: m, y: (y0 + y1) / 2 + 0.45, z: s * 1.1, w: len * 1.12, h: 1.1, d: 0.16, ry: s * turn, color: PAINT.teal });
    for (const s of [-1, 1]) this.deco('post', { x: x + 0.4, z: s * 1.2, y: y0 - 0.1, h: y0 - 0.1, r: 0.14 });
    this.rail([8.1, 1.74], [8.9, 1.68]);
  }
  // ゴール：この ものに 玉が ぶつかったら おめでとう
  watch(f) { for (const m of this.moving) if (m.k === this.k && f(m)) m.onhit = () => this.goal(); }

  // ---------- 進める ----------
  ready() { this.leads = this.moving.filter((m) => m.lead); for (const m of this.moving) { this.save(m); m.a.set(m.b); } return this; }
  // ひとつ前の場所（a）と いまの場所（b）。間を なめらかに つないで描く
  save(m) {
    const p = m.body.translation(), q = m.body.rotation(), v = m.body.linvel();
    if (!m.a) { m.a = new Float64Array(7); m.b = new Float64Array(7); m.v = [0, 0, 0]; }
    m.a.set(m.b); m.b.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w]); m.v[0] = v.x; m.v[1] = v.y; m.v[2] = v.z;
  }
  go() { this.on = true; for (const f of this.starts) f(); }
  // ぶつかった：おと と、スイッチ
  hit(m, o) {
    if (!m || !o) return;
    if (m.still) [m, o] = [o, m];
    const w = o.v || [0, 0, 0], v = Math.hypot(m.v[0] - w[0], m.v[1] - w[1], m.v[2] - w[2]);
    if (v > 0.8 && !(Math.max(m.quiet || 0, o.quiet || 0) > this.t)) {
      m.quiet = this.t + 0.12; const q = o.still && o.snd ? o : o.note != null || (o.kind === 'pin' && m.kind === 'ball') ? o : m;
      if (o.kind !== 'box' || !o.still) o.quiet = m.quiet;
      if (q.snd && !(q.snd === 'clack' && o.still)) this.cues.push({ name: q.snd, v, arg: q.note });
      if (o.flash) o.flashAt = this.t;
    }
    for (const [a, b] of [[m, o], [o, m]]) if (a.onhit && b.kind === 'ball') { const f = a.onhit; a.onhit = null; f(b); }
  }
  after(sec, f) { this.later.push([this.t + sec, f]); }
  goal() { if (this.goalAt == null) { this.goalAt = this.t; this.cues.push({ name: 'goal' }); } }
  score(m) { // どこまで進んだか（段をまたいで ふえていく数）
    const k = Math.max(0, Math.min(this.tiers.length - 1, Math.round(m.b[2] / D)));
    return k * LAP + (k % 2 ? -1 : 1) * m.b[0] + L / 2;
  }
  step() {
    this.world.step(this.events); this.steps++; this.t = this.steps * STEP;
    this.events.drainCollisionEvents((a, b, on) => { if (on && this.on) this.hit(this.byHandle.get(a), this.byHandle.get(b)); });
    for (const m of this.moving) {
      if (!m.body.isSleeping()) { this.save(m); m.live = true; }
      else if (m.live) { m.a.set(m.b); m.v[0] = m.v[1] = m.v[2] = 0; m.live = false; }
    }
    for (let i = this.later.length - 1; i >= 0; i--) if (this.later[i][0] <= this.t) this.later.splice(i, 1)[0][1]();
    // いちばん先を進んでいるもの＝カメラが追うもの
    let top = -1, lead = null;
    for (const m of this.leads) { if (!m.live || Math.hypot(...m.v) < 0.35) continue; const s = this.score(m); if (s > top) { top = s; lead = m; } }
    if (lead) this.lead = lead;
    if (top > this.best + 0.3) { this.best = top; this.bestAt = this.t; }
    else if (this.on && this.goalAt == null && this.t - this.bestAt > 6) this.nudge();
  }
  // 万一 とまってしまったら、いちばん先の玉を そっと おす（テストでは 1回も使われないことを確かめている）
  nudge() {
    this.nudges++; this.bestAt = this.t - 2.5;
    let m = null, top = -1; for (const q of this.leads) if (q.kind === 'ball') { const s = this.score(q); if (s > top && s <= this.best + 3) { top = s; m = q; } }
    if (m) m.body.applyImpulse({ x: (Math.round(m.b[2] / D) % 2 ? -3 : 3), y: 2.5, z: 0 }, true);
  }
  free() { this.events.free(); this.world.free(); }
}
