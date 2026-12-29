// 3Dおもちゃの共通部品。three.js の かんたんな形（球・円すい・円柱）を、木のおもちゃ風の色で組み立てる。
// 使うおもちゃだけが読みこむ（いまは スノードーム・おしたく・かたちパズル）。
import * as THREE from './vendor/three.min.js';

const mats = {};
export function paint(color, opts) {
  const key = color + JSON.stringify(opts || '');
  return mats[key] || (mats[key] = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.72 }, opts)));
}
export const CREAM = '#fbf4e6', INK = '#4a3a2c', RED = '#cf5f4a', YELLOW = '#e4b14a', BLUE = '#4f80ab', GREEN = '#6e9c68',
  ORANGE = '#dc8a4f', PINK = '#e2a09c', WALNUT = '#8a6a4b';

export function add(parent, geo, color, x, y, z, opts) {
  const m = new THREE.Mesh(geo, typeof color === 'string' ? paint(color) : color);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (opts && opts.s) m.scale.set(...opts.s);
  if (opts && opts.r) m.rotation.set(...opts.r);
  parent.add(m); return m;
}
const BALL = new THREE.SphereGeometry(1, 26, 18);
export const ball = (p, r, color, x, y, z, s = [1, 1, 1], rot) => add(p, BALL, color, x, y, z, { s: s.map((v) => v * r), r: rot });
export const tube = (p, r1, r2, h, color, x, y, z, rot) => add(p, new THREE.CylinderGeometry(r1, r2, h, 28), color, x, y, z, { r: rot });
export const cone = (p, r, h, color, x, y, z, rot) => add(p, new THREE.ConeGeometry(r, h, 32), color, x, y, z, { r: rot });
export const ringOf = (p, r, t, color, x, y, z, rot) => add(p, new THREE.TorusGeometry(r, t, 14, 40), color, x, y, z, { r: rot || [Math.PI / 2, 0, 0] });
export const box = (p, w, h, d, color, x, y, z, rot, round = 0.03) => add(p, new THREE.RoundedBoxGeometry(w, h, d, 3, round), color, x, y, z, { r: rot });

export function starGeo(r, depth) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, q = i % 2 ? r * 0.5 : r;
    s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: r * 0.13, bevelThickness: r * 0.1, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -depth / 2); return g;
}

// ---------- かるくする ----------
// 部品（球や円すい）を1つずつ描くと おそいので、いっしょに動くものは1つの形に まとめる。
// 色は頂点に焼きこみ、光るもの（まど・かざり）だけ べつの材質に分ける。目は まばたきするので まとめない。
const PLAIN = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
const LIT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
// 光る色も頂点の色をつかう（emissive は ふつう材質で1色だけなので、頂点の色を かける）
LIT.emissive.set('#ffffff'); LIT.emissiveIntensity = 0.55;
LIT.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
};
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), eyes = root.userData.eyes, parts = { plain: [], lit: [], sky: [] };
  const walk = (o) => {
    if (o === eyes) { bake(o); return; }
    if (o.isMesh) parts[o.userData.noShadow ? 'sky' : o.material.emissiveIntensity && o.material.emissive.getHex() ? 'lit' : 'plain'].push(o);
    o.children.forEach(walk);
  };
  root.children.slice().forEach(walk);
  root.children.slice().forEach((o) => { if (o !== eyes) root.remove(o); });
  for (const name in parts) {
    if (!parts[name].length) continue;
    const pos = [], nor = [], col = [];
    for (const m of parts[name]) {
      const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      if (m.material.flatShading) q.computeVertexNormals();
      q.applyMatrix4(m.matrixWorld.clone().premultiply(inv));
      const P = q.attributes.position.array, n = q.attributes.normal.array, c = m.material.color;
      for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(n[i]); }
      for (let i = 0; i < P.length / 3; i++) col.push(c.r, c.g, c.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, name === 'plain' ? PLAIN : LIT);
    mesh.castShadow = mesh.receiveShadow = name !== 'sky'; root.add(mesh);
  }
  return root;
}
