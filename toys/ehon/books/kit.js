// えほんの絵の部品。画像ファイルは使わず、ぜんぶ SVG の文字列で返す。
// 絵柄：平らな色の面を重ねる、版画・切り絵ふうの絵。色数をしぼり、目は小さな点、線は面と同じ色を少し濃くしたもの。
//   重いフィルタ（ぼかし・ゆがみ）は使わない。質感は index.html が絵ぜんたいに 1 枚だけ重ねる紙の地で出す。
// 座標は 400x400 の絵の中。人物・動物は原点が体の中心で、高さおよそ -105（耳の先）〜 +88（足）。
// クラス: o = ふちどりつきの面（ふちの色は ink() が面の色から作る）、ol = 太い線のふち、f = 目などの塗り、fl = 顔の線、ck = ほっぺ
(function () {
"use strict";
const INK = 'var(--ink)';

// ---------- いろ ----------
const rgb = (hex) => { let h = hex.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = (a) => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const isHex = (c) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c);
// a と b を t の割合でまぜる
const mix = (a, b, t) => { if (!isHex(a) || !isHex(b)) return a; const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
// 色を明るく（t>0）／暗く（t<0）する
const tint = (hex, t) => isHex(hex) ? (t > 0 ? mix(hex, '#ffffff', t) : mix(hex, '#000000', -t)) : hex;
// ふちどりの色：面の色を、こげ茶に寄せて濃くする
const edge = (c) => mix(c, '#4a3024', .38);
// 絵の文字列ぜんたいに、ふちどりの色を入れる（index.html が本を読みこんだときに 1 回だけ通す）
function ink(svg) {
  return svg.replace(/<(path|circle|ellipse|rect|polygon)\b([^>]*)>/g, (m, tag, attrs) => {
    if (!/class="o[ "]/.test(attrs) || /\bstroke="/.test(attrs)) return m;
    const f = /\bfill="(#[0-9a-fA-F]{3,6})"/.exec(attrs);
    return `<${tag} stroke="${f ? edge(f[1]) : '#6b5246'}"${attrs}>`;
  });
}

// 位置をきめる外側の g と、動かす内側の g（.ch）
function at(inner, x, y, s = 1, o = {}) {
  const flip = o.flip ? ' scale(-1 1)' : '';
  return `<g transform="translate(${x} ${y}) scale(${s})${flip}"><g class="ch ${o.cls || ''}"${o.id ? ` id="${o.id}"` : ''}${o.style ? ` style="${o.style}"` : ''}>${inner}</g></g>`;
}
const n1 = (v) => (+v).toFixed(1);

// ---------- かお ----------
// sx は顔の向き（左右にずらす量）
function eyes(y, dx, kind = 'open', r = 5, sx = 0) {
  const l = -dx + sx, rt = dx + sx, w = r * 1.5;
  if (kind === 'closed') return `<path class="fl" d="M${l - w} ${y - 1} q${w} ${r * 1.1} ${w * 2} 0 M${rt - w} ${y - 1} q${w} ${r * 1.1} ${w * 2} 0"/>`;
  if (kind === 'happy') return `<path class="fl" d="M${l - w} ${y + 2} q${w} ${-r * 1.5} ${w * 2} 0 M${rt - w} ${y + 2} q${w} ${-r * 1.5} ${w * 2} 0"/>`;
  if (kind === 'wide') return [l, rt].map(x => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#fffaf0" stroke="var(--ink)" stroke-width="2"/><circle class="f" cx="${x}" cy="${y}" r="${n1(r * .72)}"/>`).join('');
  return [l, rt].map(x => `<ellipse class="f" cx="${x}" cy="${y}" rx="${n1(r * .9)}" ry="${n1(r * 1.08)}"/>`).join('');
}
const eye1 = (x, y, kind, r) => `<g transform="translate(${x} 0)">${eyes(y, 0, kind, r)}</g>`;
function mouth(y, kind = 'smile', w = 8, sx = 0) {
  if (kind === 'none') return '';
  if (kind === 'open') return `<path class="mo" d="M${sx - w} ${y} Q${sx} ${y + w * 2.1} ${sx + w} ${y} Z"/><path d="M${sx - w * .5} ${y + w * .75} Q${sx} ${y + w * .35} ${sx + w * .5} ${y + w * .75} Q${sx} ${y + w * 1.25} ${sx - w * .5} ${y + w * .75}Z" fill="#ef9a94"/>`;
  if (kind === 'o') return `<ellipse class="mo" cx="${sx}" cy="${y + 4}" rx="${n1(w * .5)}" ry="${n1(w * .68)}"/>`;
  if (kind === 'puff') return `<circle class="mo" cx="${sx}" cy="${y + 4}" r="${n1(w * .42)}"/>`;
  return `<path class="fl" d="M${sx - w} ${y} Q${sx} ${n1(y + w * .95)} ${sx + w} ${y}"/>`;
}
const cheeks = (y, dx, r = 7, sx = 0) => `<circle class="ck" cx="${-dx + sx}" cy="${y}" r="${r}"/><circle class="ck" cx="${dx + sx}" cy="${y}" r="${r}"/>`;
// 互換のために残す（陰影のグラデーションは使わない）
const shade = () => '';
// 足もとの影
const shadow = (y = 90, rx = 46) => `<ellipse class="gsh" cx="0" cy="${y}" rx="${rx}" ry="${n1(rx * .15)}"/>`;
// 太い線に、ふちどりを付ける（下にふちの色の太い線、上に面の色の線）
const tube = (d, c, w, cls = '') => `<path class="ol${cls ? ' ' + cls : ''}" d="${d}" stroke="${edge(c)}" style="stroke-width:calc(${w}px + var(--lw)*2)"/><path class="tb${cls ? ' ' + cls : ''}" d="${d}" stroke="${c}" stroke-width="${w}"/>`;

// 腕：肩の点を中心に回せるよう、g.arm の原点を肩に置く。左うで用に描き、右うでは左右を返す
const ARM = {
  down: 'M0 0 C-5 14 -8 30 -5 46',
  up: 'M0 0 C-8 -16 -16 -34 -21 -52',
  clap: 'M0 0 C8 14 20 17 33 9',
  wave: 'M0 0 C-14 -8 -25 -24 -28 -46',
  out: 'M0 0 C-16 5 -32 5 -46 1',
  hug: 'M0 0 C6 18 17 25 31 22',
  pull: 'M0 0 C14 5 28 3 42 -5',
};
function arms(kind, c, sx = 33, sy = 6, w = 16, hand) {
  if (!kind || kind === 'none') return '';
  const [l, r] = Array.isArray(kind) ? kind : [kind, kind];
  const end = k => ARM[k].trim().split(/[ ,CQML]+/).filter(Boolean).slice(-2).map(Number);
  const one = (k, side) => {
    if (!k || k === 'none') return '';
    const [ex, ey] = end(k);
    return `<g transform="translate(${side * sx} ${sy}) scale(${-side} 1)"><g class="arm arm${side > 0 ? 'R' : 'L'}">${tube(ARM[k], c, w)}${hand ? `<circle class="o" cx="${ex}" cy="${ey}" r="${n1(w * .56)}" fill="${hand}"/>` : ''}</g></g>`;
  };
  return one(l, -1) + one(r, 1);
}

// ---------- どうぶつ ----------
// kind: bear dog cat mouse pig wolf monkey rabbit lion sheep elephant fox
// o: c c2（色）, eyes, mouth, arms, look（-1 ひだり 〜 1 みぎ を向く）, extra
const FUR = {
  bear: ['#b27b4f', '#ecd3ae'], dog: ['#edd5ac', '#a8744e'], cat: ['#eaa558', '#fbeed6'], mouse: ['#b9b2ac', '#f3b9b4'],
  pig: ['#f5b9ae', '#ea968c'], wolf: ['#7f8996', '#e4e3df'], monkey: ['#a8734c', '#f3d6b3'], rabbit: ['#fbf4e6', '#f3b0b0'],
  lion: ['#ecb752', '#b2703a'], sheep: ['#fbf4e4', '#e3bf9c'], elephant: ['#9fb3c8', '#c9d6e3'], fox: ['#e58a46', '#fcf1e0'],
};
function animal(kind, o = {}) {
  const c = o.c || FUR[kind][0], c2 = o.c2 || FUR[kind][1];
  const E = o.eyes || 'open', M = o.mouth || 'smile';
  const L = o.look || 0, fx = L * 6, mx = L * 9; // 顔の向き
  const hy = -40, ey = hy + 2;
  const dk = tint(c, -.16), pinkIn = '#f1aeaa';
  let back = '', ears = '', front = '', snout = '', tail = '';
  let hrx = 49, hry = 44, edx = 19, er = 5, my = hy + 25, mw = 7, cdx = 31, cy = hy + 15, bw = 1;

  if (kind === 'bear') {
    ears = [-1, 1].map(s => `<circle class="o" cx="${s * 36}" cy="${hy - 33}" r="16" fill="${c}"/><circle cx="${s * 36 + fx * .4}" cy="${hy - 31}" r="8" fill="${c2}"/>`).join('');
    snout = `<ellipse cx="${mx}" cy="${hy + 18}" rx="20" ry="15" fill="${c2}"/><path class="f" d="M${mx - 7} ${hy + 9} Q${mx} ${hy + 5} ${mx + 7} ${hy + 9} Q${mx + 6} ${hy + 16} ${mx} ${hy + 17} Q${mx - 6} ${hy + 16} ${mx - 7} ${hy + 9}Z"/>`;
    my = hy + 22; mw = 6;
    tail = `<circle class="o" cx="38" cy="66" r="10" fill="${c}"/>`;
  }
  if (kind === 'dog') {
    hrx = 46; hry = 44;
    back = `<path class="tb tail" d="M34 62 C58 58 64 40 60 22" stroke="${c2}" stroke-width="11"/>`;
    front = [-1, 1].map(s => `<path class="o" d="M${s * 36} ${hy - 30} C${s * 64} ${hy - 34} ${s * 68} ${hy + 8} ${s * 54} ${hy + 28} C${s * 42} ${hy + 22} ${s * 34} ${hy} ${s * 30} ${hy - 22}Z" fill="${c2}"/>`).join('');
    snout = `<ellipse cx="${19 + fx}" cy="${ey}" rx="14" ry="15" fill="${tint(c2, .25)}" opacity=".85"/><ellipse cx="${mx}" cy="${hy + 20}" rx="21" ry="16" fill="#fffaf0"/><ellipse class="f" cx="${mx}" cy="${hy + 11}" rx="9" ry="6.5"/>`;
    my = hy + 23; mw = 7;
  }
  if (kind === 'cat') {
    hrx = 50; hry = 42;
    ears = [-1, 1].map(s => `<path class="o" d="M${s * 46} ${hy - 12} L${s * 40} ${hy - 66} L${s * 8} ${hy - 38}Z" fill="${c}"/><path d="M${s * 38} ${hy - 24} L${s * 37} ${hy - 54} L${s * 18} ${hy - 37}Z" fill="${pinkIn}"/>`).join('');
    snout = `<path d="M${fx - 9} ${hy - 42} v11 M${fx} ${hy - 44} v14 M${fx + 9} ${hy - 42} v11 M-47 ${hy + 2} h11 M-45 ${hy + 12} h10 M47 ${hy + 2} h-11 M45 ${hy + 12} h-10" stroke="${dk}" stroke-width="5" stroke-linecap="round" fill="none"/>`
      + `<ellipse cx="${mx}" cy="${hy + 20}" rx="17" ry="11" fill="${c2}"/><path d="M${mx - 5} ${hy + 12} h10 l-5 6Z" fill="#dd8a8a" stroke="#dd8a8a" stroke-width="2" stroke-linejoin="round"/>`
      + `<path class="fl wh" d="M${mx - 20} ${hy + 18} h-22 M${mx - 20} ${hy + 23} l-20 6 M${mx + 20} ${hy + 18} h22 M${mx + 20} ${hy + 23} l20 6"/>`;
    my = hy + 22; mw = 6;
    back = `<g class="tail">${tube('M30 70 C66 74 76 48 66 22', c, 11)}<path d="M57 67 l6 7 M67 54 l8 4 M69 38 l8 -2" stroke="${dk}" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  if (kind === 'mouse') {
    hrx = 43; hry = 39; er = 4.5; edx = 16; cdx = 27;
    ears = [-1, 1].map(s => `<circle class="o" cx="${s * 38}" cy="${hy - 30}" r="25" fill="${c}"/><circle cx="${s * 38 + fx * .4}" cy="${hy - 29}" r="15" fill="${c2}"/>`).join('');
    snout = `<ellipse cx="${mx}" cy="${hy + 13}" rx="6" ry="5" fill="#dd8a8a"/><path class="fl wh" d="M${mx - 14} ${hy + 14} h-24 M${mx - 14} ${hy + 19} l-22 7 M${mx + 14} ${hy + 14} h24 M${mx + 14} ${hy + 19} l22 7"/>`;
    my = hy + 21; mw = 6;
    back = `<path class="fl tail" style="stroke:${edge(c2)}" d="M30 74 C62 92 84 70 72 44"/>`;
  }
  if (kind === 'pig') {
    ears = [-1, 1].map(s => `<path class="o" d="M${s * 44} ${hy - 18} C${s * 54} ${hy - 50} ${s * 34} ${hy - 58} ${s * 18} ${hy - 46} C${s * 26} ${hy - 36} ${s * 28} ${hy - 28} ${s * 30} ${hy - 20}Z" fill="${c2}"/>`).join('');
    snout = `<ellipse class="o" cx="${mx}" cy="${hy + 15}" rx="19" ry="13" fill="${c2}"/><ellipse class="f" cx="${mx - 7}" cy="${hy + 15}" rx="3" ry="4.5"/><ellipse class="f" cx="${mx + 7}" cy="${hy + 15}" rx="3" ry="4.5"/>`;
    my = hy + 31; mw = 6; cy = hy + 12; cdx = 34;
    back = `<path class="fl tail" style="stroke:${edge(c2)}" d="M40 60 q16 -4 12 -14 q-7 -8 -10 3 q2 12 16 6"/>`;
  }
  if (kind === 'wolf' || kind === 'fox') {
    const fox = kind === 'fox';
    hrx = 47; hry = 43;
    ears = [-1, 1].map(s => `<path class="o" d="M${s * 44} ${hy - 12} L${s * 42} ${hy - 76} L${s * 8} ${hy - 38}Z" fill="${c}"/><path d="M${s * 38} ${hy - 26} L${s * 39} ${hy - 62} L${s * 19} ${hy - 38}Z" fill="${fox ? '#4a3a34' : '#3f4650'}"/>`).join('');
    front = [-1, 1].map(s => `<path class="o" d="M${s * 44} ${hy + 4} l${s * 14} 10 l${s * -10} 4 l${s * 6} 12 l${s * -18} -4Z" fill="${c}"/>`).join('');
    snout = `<path d="M${mx - 30} ${hy + 6} Q${mx} ${hy - 6} ${mx + 30} ${hy + 6} Q${mx + 26} ${hy + 40} ${mx} ${hy + 42} Q${mx - 26} ${hy + 40} ${mx - 30} ${hy + 6}Z" fill="${c2}"/><ellipse class="f" cx="${mx}" cy="${hy + 13}" rx="8" ry="6"/>`
      + (fox ? '' : `<path class="fl" d="M${-edx + fx - 9} ${ey - 14} l15 6 M${edx + fx + 9} ${ey - 14} l-15 6"/>`);
    my = hy + 25; mw = 8; cy = hy + 20; cdx = 33;
    back = fox ? `<g class="tail"><path class="o" d="M26 72 C70 92 96 56 78 14 C70 40 52 52 28 54Z" fill="${c}"/><path d="M78 14 C82 30 78 42 68 48 C74 36 76 26 78 14Z" fill="${c2}"/></g>`
      : `<path class="o tail" d="M26 72 C66 88 88 58 76 24 C68 44 52 54 28 56Z" fill="${c}"/>`;
  }
  if (kind === 'monkey') {
    hrx = 45; hry = 43; edx = 15;
    ears = [-1, 1].map(s => `<circle class="o" cx="${s * 47}" cy="${hy + 2}" r="15" fill="${c}"/><circle cx="${s * 47}" cy="${hy + 2}" r="8" fill="${c2}"/>`).join('');
    snout = `<path d="M${fx} ${hy - 16} C${fx - 10} ${hy - 34} ${fx - 35} ${hy - 30} ${fx - 34} ${hy - 4} C${fx - 34} ${hy + 6} ${mx - 30} ${hy + 10} ${mx - 30} ${hy + 20} C${mx - 28} ${hy + 40} ${mx + 28} ${hy + 40} ${mx + 30} ${hy + 20} C${mx + 30} ${hy + 10} ${fx + 34} ${hy + 6} ${fx + 34} ${hy - 4} C${fx + 35} ${hy - 30} ${fx + 10} ${hy - 34} ${fx} ${hy - 16}Z" fill="${c2}"/><path class="f" d="M${mx - 4} ${hy + 12} q4 3 8 0 q-4 5 -8 0Z"/>`;
    my = hy + 21; mw = 9; cdx = 26; cy = hy + 13;
    back = `<g class="tail">${tube('M32 66 C74 76 82 36 62 28 C50 24 46 38 56 42', c, 6)}</g>`;
  }
  if (kind === 'rabbit') {
    hrx = 44; hry = 41; edx = 17;
    ears = `<g class="ears">${[-1, 1].map(s => `<g transform="rotate(${s * 7} ${s * 16} ${hy - 30})"><ellipse class="o" cx="${s * 17}" cy="${hy - 64}" rx="12.5" ry="37" fill="${c}"/><ellipse cx="${s * 17}" cy="${hy - 62}" rx="6" ry="27" fill="${c2}"/></g>`).join('')}</g>`;
    snout = `<path d="M${mx - 5} ${hy + 11} h10 l-5 6Z" fill="#dd8a8a" stroke="#dd8a8a" stroke-width="2" stroke-linejoin="round"/>`;
    my = hy + 20; mw = 6; cdx = 28;
    back = `<circle class="o" cx="38" cy="70" r="12" fill="#fffaf0"/>`;
  }
  if (kind === 'lion') {
    hrx = 41; hry = 39; edx = 16;
    back = `${tube('M34 70 C66 72 74 52 70 36', c, 6)}<circle class="o" cx="70" cy="33" r="9" fill="${c2}"/>`
      + `<g class="mane">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle class="o" cx="${n1(Math.cos(a) * 46)}" cy="${n1(hy + Math.sin(a) * 44)}" r="19" fill="${c2}"/>`; }).join('')}<circle cx="0" cy="${hy}" r="50" fill="${c2}"/></g>`;
    ears = [-1, 1].map(s => `<circle class="o" cx="${s * 32}" cy="${hy - 30}" r="11" fill="${c}"/>`).join('');
    snout = `<ellipse cx="${mx}" cy="${hy + 17}" rx="18" ry="13" fill="#fbe9c4"/><path class="f" d="M${mx - 7} ${hy + 9} h14 l-7 8Z"/>`;
    my = hy + 21; mw = 6; cdx = 27;
  }
  if (kind === 'elephant') {
    hrx = 48; hry = 44; edx = 22; bw = 1.12; cdx = 33; cy = hy + 18;
    ears = [-1, 1].map(s => `<ellipse class="o" cx="${s * 56}" cy="${hy + 2}" rx="30" ry="39" fill="${c}"/><ellipse cx="${s * 58}" cy="${hy + 4}" rx="18" ry="26" fill="${c2}"/>`).join('');
    front = `<g class="trunk"><path class="o" d="M${fx - 12} ${hy + 8} C${fx - 13} ${hy + 40} ${fx - 8} ${hy + 60} ${fx + 10} ${hy + 62} C${fx + 22} ${hy + 62} ${fx + 24} ${hy + 48} ${fx + 15} ${hy + 46} C${fx + 6} ${hy + 46} ${fx + 11} ${hy + 30} ${fx + 12} ${hy + 8}Z" fill="${c}"/><path d="M${fx - 8} ${hy + 24} h16 M${fx - 8} ${hy + 34} h15 M${fx - 6} ${hy + 44} h13" stroke="${dk}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    back = `<path class="fl tail" style="stroke:${edge(c)}" d="M44 60 q16 2 14 18"/>`;
  }
  let woolHead = '', woolBody = '';
  if (kind === 'sheep') {
    hrx = 30; hry = 33; edx = 12; cdx = 20; cy = hy + 14; er = 4.5;
    const puff = (cx, cy0, R, n, r) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<circle class="o" cx="${n1(cx + Math.cos(a) * R)}" cy="${n1(cy0 + Math.sin(a) * R * .95)}" r="${r}" fill="${c}"/>`; }).join('') + `<ellipse cx="${cx}" cy="${cy0}" rx="${R + 4}" ry="${R}" fill="${c}"/>`;
    woolHead = puff(0, hy - 6, 36, 10, 16);
    woolBody = puff(0, 42, 34, 10, 19);
    ears = [-1, 1].map(s => `<ellipse class="o" cx="${s * 36}" cy="${hy + 2}" rx="13" ry="7" fill="${c2}" transform="rotate(${s * 24} ${s * 36} ${hy + 2})"/>`).join('');
    snout = `<path d="M${mx - 4} ${hy + 12} h8 l-4 5Z" fill="#f0a8a0"/>`;
    my = hy + 20; mw = 5;
  }
  const sheep = kind === 'sheep';
  const limb = sheep ? c2 : c;
  const face = snout + eyes(ey, edx, E, er, fx) + (kind === 'elephant' ? '' : mouth(my, M, mw, mx)) + cheeks(cy, cdx, sheep ? 5 : 7, fx);
  const bodyD = `M${-25 * bw} -8 C${-47 * bw} 20 ${-51 * bw} 84 ${-24 * bw} 86 H${24 * bw} C${51 * bw} 84 ${47 * bw} 20 ${25 * bw} -8Z`;
  const body = sheep ? woolBody
    : `<path class="o" d="${bodyD}" fill="${c}"/>` + (o.belly === false ? '' : `<ellipse cx="0" cy="52" rx="${24 * bw}" ry="27" fill="${kind === 'pig' ? tint(c, .3) : kind === 'rabbit' ? '#fffaf0' : c2}" opacity="${kind === 'dog' ? .5 : .9}"/>`);
  const feet = [-1, 1].map(s => `<ellipse class="o" cx="${s * 21 * bw}" cy="85" rx="17" ry="9" fill="${limb}"/>`).join('');
  const head = sheep ? `${woolHead}<ellipse class="o" cx="0" cy="${hy + 6}" rx="${hrx}" ry="${hry}" fill="${c2}"/>` : `<ellipse class="o" cx="0" cy="${hy}" rx="${hrx}" ry="${hry}" fill="${c}"/>`;
  return `${o.shadow === false ? '' : shadow()}${back}${tail}${feet}${body}${arms(o.arms === undefined ? 'down' : o.arms, limb, 32 * bw, 6, 16)}${ears}${head}${front}${face}${o.extra || ''}`;
}

// ---------- ひと ----------
// kind: grandpa grandma girl boy momo（ももたろう） baby oni
const CLOTH = { grandpa: '#4f6f96', grandma: '#a8799c', girl: '#d9604c', boy: '#6b9a62', momo: '#d9604c', baby: '#f2cf63', oni: '#e9bd4f' };
function person(kind, o = {}) {
  const skin = o.skin || (kind === 'oni' ? '#dd6b58' : '#f7d7ba');
  const cloth = o.c || CLOTH[kind];
  const E = o.eyes || 'open', M = o.mouth || 'smile';
  const L = o.look || 0, fx = L * 5;
  const hy = -42, R = kind === 'baby' ? 44 : 40;
  const hairC = '#3f302a', white = '#f6f1e6', gray = '#d2cdc4';
  let hairB = '', hairF = '', extra = '', brow = '';
  if (kind === 'grandpa') {
    hairB = [-1, 1].map(s => `<ellipse class="o" cx="${s * 38}" cy="${hy + 4}" rx="11" ry="16" fill="${white}"/>`).join('');
    brow = `<path d="M${fx - 25} ${hy - 12} q8 -6 15 -1 M${fx + 25} ${hy - 12} q-8 -6 -15 -1" stroke="${white}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M${fx - 25} ${hy - 12} q8 -6 15 -1 M${fx + 25} ${hy - 12} q-8 -6 -15 -1" stroke="${edge(white)}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".5"/>`;
    extra = `<path class="o" d="M${fx - 15} ${hy + 15} Q${fx - 8} ${hy + 8} ${fx} ${hy + 13} Q${fx + 8} ${hy + 8} ${fx + 15} ${hy + 15} Q${fx + 12} ${hy + 30} ${fx} ${hy + 33} Q${fx - 12} ${hy + 30} ${fx - 15} ${hy + 15}Z" fill="${white}"/>`;
  }
  if (kind === 'grandma') {
    hairB = `<circle class="o" cx="0" cy="${hy - 44}" r="15" fill="${gray}"/><path d="M-9 ${hy - 46} h18" stroke="#c9584a" stroke-width="5" stroke-linecap="round"/>`;
    hairF = `<path class="o" d="M-41 ${hy} C-46 ${hy - 44} -18 ${hy - 46} 0 ${hy - 43} C18 ${hy - 46} 46 ${hy - 44} 41 ${hy} C32 ${hy - 20} 16 ${hy - 27} 0 ${hy - 24} C-16 ${hy - 27} -32 ${hy - 20} -41 ${hy}Z" fill="${gray}"/>`;
  }
  if (kind === 'girl') {
    hairB = `<path class="o" d="M-46 ${hy + 26} C-56 ${hy - 54} 56 ${hy - 54} 46 ${hy + 26}Z" fill="${hairC}"/>`;
    hairF = `<path d="M-40 ${hy - 6} C-42 ${hy - 46} 42 ${hy - 46} 40 ${hy - 6} Q0 ${hy - 14} -40 ${hy - 6}Z" fill="${hairC}"/><g transform="translate(28 ${hy - 34})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${n1(Math.cos(a * Math.PI / 180) * 6)}" cy="${n1(Math.sin(a * Math.PI / 180) * 6)}" r="5" fill="#f6d06a"/>`).join('')}<circle r="3.5" fill="#d9604c"/></g>`;
  }
  if (kind === 'boy' || kind === 'momo') {
    hairB = `<path class="o" d="M-5 ${hy - 38} C-16 ${hy - 70} 16 ${hy - 70} 5 ${hy - 38}Z" fill="${hairC}"/>`;
    hairF = `<path class="o" d="M-41 ${hy - 2} C-46 ${hy - 46} 46 ${hy - 46} 41 ${hy - 2} C34 ${hy - 18} 20 ${hy - 24} 8 ${hy - 22} L0 ${hy - 28} L-8 ${hy - 22} C-20 ${hy - 24} -34 ${hy - 18} -41 ${hy - 2}Z" fill="${hairC}"/>`;
    if (kind === 'momo') hairF += `<path class="o" d="M-40 ${hy - 20} Q0 ${hy - 34} 40 ${hy - 20} L41 ${hy - 9} Q0 ${hy - 23} -41 ${hy - 9}Z" fill="${white}"/><path d="M39 ${hy - 15} l16 -9 M39 ${hy - 13} l17 5" stroke="${white}" stroke-width="6" stroke-linecap="round"/><circle cx="${fx}" cy="${hy - 22}" r="5" fill="#f2a79b"/>`;
  }
  if (kind === 'baby') hairF = `<path class="fl" style="stroke:${hairC}" d="M-3 ${hy - 43} q2 -13 13 -9 q-9 0 -8 9"/>`;
  if (kind === 'oni') {
    hairB = `<path class="o" d="M-46 ${hy - 2} C-56 ${hy - 20} -50 ${hy - 44} -32 ${hy - 44} C-28 ${hy - 56} -8 ${hy - 56} 0 ${hy - 48} C8 ${hy - 56} 28 ${hy - 56} 32 ${hy - 44} C50 ${hy - 44} 56 ${hy - 20} 46 ${hy - 2}Z" fill="#3b3a44"/>`;
    hairF = [-1, 1].map(s => `<path class="o" d="M${s * 24} ${hy - 34} L${s * 20} ${hy - 68} L${s * 6} ${hy - 38}Z" fill="#f6e7c0"/>`).join('');
    brow = `<path class="fl" d="M${fx - 25} ${hy - 13} l14 5 M${fx + 25} ${hy - 13} l-14 5"/>`;
    extra = `<path d="M${fx - 9} ${hy + 22} l3 7 l3 -7Z M${fx + 3} ${hy + 22} l3 7 l3 -7Z" fill="#fffaf0"/>`;
  }
  const baby = kind === 'baby', oni = kind === 'oni';
  const bodyD = baby ? `M-24 -4 C-44 20 -46 84 -22 86 H22 C46 84 44 20 24 -4Z` : `M-27 -8 C-40 28 -45 58 -45 84 H45 C45 58 40 28 27 -8Z`;
  const obi = o.obi || ({ grandpa: '#e8b54a', grandma: '#f1dfb8', girl: '#f6d06a', boy: '#f1dfb8', momo: '#f6e7c0' })[kind];
  let deco = '';
  if (baby) deco = `<path d="M-13 -2 Q0 14 13 -2" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="0" cy="34" r="4" fill="${tint(cloth, -.2)}"/><circle cx="0" cy="54" r="4" fill="${tint(cloth, -.2)}"/>`;
  else if (oni) deco = `<path d="M-27 -8 C-36 18 -41 36 -43 54 H43 C41 36 36 18 27 -8Z" fill="${skin}"/><path d="M-43 54 H43" stroke="${edge(cloth)}" stroke-width="2"/><path d="M-30 58 l5 22 l6 -22Z M-6 58 l6 22 l6 -22Z M19 58 l6 22 l5 -22Z" fill="#3b3a44"/>`;
  else deco = `<path d="M-10 -9 L0 9 L10 -9Z" fill="#fffaf0"/><path d="M-17 -8 L1 24 M17 -8 L3 16" stroke="${tint(cloth, -.2)}" stroke-width="5" stroke-linecap="round" fill="none"/>`
    + `<path d="M-40 38 H40 L43 54 H-43Z" fill="${obi}"/>`
    + (kind === 'grandma' || kind === 'girl' ? `<g fill="${tint(cloth, .35)}">${[[-28, 68], [-6, 74], [18, 66], [32, 76], [-18, 26], [20, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`).join('')}</g>` : '')
    + (kind === 'momo' ? `<g transform="translate(0 70) scale(.16)">${peach()}</g>` : '')
    + (kind === 'grandpa' ? `<path d="M-30 62 h60 M-33 72 h66" stroke="${tint(cloth, -.14)}" stroke-width="3" stroke-linecap="round"/>` : '');
  const feet = [-1, 1].map(s => `<ellipse class="o" cx="${s * 18}" cy="86" rx="15" ry="8" fill="${o.shoes || (oni ? skin : baby ? cloth : '#7a5a44')}"/>`).join('');
  const head = `<circle class="o" cx="0" cy="${hy}" r="${R}" fill="${skin}"/>`;
  const earsS = [-1, 1].map(s => `<circle class="o" cx="${s * (R - 1)}" cy="${hy + 4}" r="7" fill="${skin}"/>`).join('');
  const face = brow + eyes(hy + 2, 15, E, 4.6, fx) + cheeks(hy + 15, 25, 7, fx) + (kind === 'grandpa' ? '' : mouth(hy + 17, M, 7, fx)) + (kind === 'grandpa' && (M === 'open' || M === 'o') ? mouth(hy + 22, 'o', 8, fx) : '');
  return `${o.shadow === false ? '' : shadow(90, 44)}${feet}<path class="o" d="${bodyD}" fill="${cloth}"/>${deco}${arms(o.arms === undefined ? 'down' : o.arms, oni ? skin : cloth, 29, 8, 15, skin)}${hairB}${earsS}${head}${face}${hairF}${extra}${o.extra || ''}`;
}

// ---------- ほかの いきもの ----------
function chick(o = {}) {
  const c = o.c || '#f4cf5a', L = o.look || 0, fx = L * 5, or = '#e8924a';
  return `${o.shadow === false ? '' : shadow(64, 36)}<path class="fl" style="stroke:${or}" d="M-12 56 v8 m-7 2 l7 -2 l7 2 M12 56 v8 m-7 2 l7 -2 l7 2"/>`
    + `<path class="o" d="M0 -62 C-26 -62 -34 -40 -28 -22 C-48 -10 -48 58 0 58 C48 58 48 -10 28 -22 C34 -40 26 -62 0 -62Z" fill="${c}"/>`
    + `<path class="o wingL" d="M-38 6 C-54 14 -52 34 -40 38 C-34 28 -34 16 -38 6Z" fill="${tint(c, -.08)}"/><path class="o wingR" d="M38 6 C54 14 52 34 40 38 C34 28 34 16 38 6Z" fill="${tint(c, -.08)}"/>`
    + `<path class="o" d="M${fx - 8} -30 L${fx} -36 L${fx + 8} -30 L${fx} -22Z" fill="${or}"/>${eyes(-40, 13, o.eyes, 4.5, fx)}${cheeks(-27, 21, 6, fx)}<path class="fl" style="stroke:${edge(c)}" d="M-3 -62 q3 -11 11 -7"/>`;
}
function bird(o = {}) { // きじ（よこむき、ひだりを向く）
  const c = o.c || '#4f8a68', n = o.n || '#2f5f86', w = o.w || '#b08a58', t = o.tail || '#9a7450';
  return `<g class="tailf"><path class="o" d="M30 22 C60 6 92 -8 112 -22 C100 2 70 24 36 38Z" fill="${t}"/><path d="M52 18 l6 10 M68 8 l6 10 M84 -2 l6 10" stroke="${tint(t, -.3)}" stroke-width="4" stroke-linecap="round"/><path class="o" d="M30 30 C56 28 80 26 98 20 C82 38 58 44 34 44Z" fill="${tint(t, .18)}"/></g>`
    + `<path class="fl" style="stroke:#c9914a" d="M-10 54 v16 m-8 0 h14 M10 54 v16 m-8 0 h14"/>`
    + `<path class="o" d="M-50 20 C-50 -6 -20 -14 6 -8 C40 -2 50 22 40 40 C28 58 -10 62 -32 50 C-44 44 -50 34 -50 20Z" fill="${c}"/>`
    + `<path class="o wingR" d="M-14 6 C10 -6 36 6 40 30 C22 44 -4 36 -14 6Z" fill="${w}"/><path d="M-2 14 q8 8 4 16 M12 12 q8 8 4 18 M26 16 q6 8 2 14" stroke="${tint(w, -.25)}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path class="o" d="M-52 6 C-62 -8 -58 -40 -36 -42 C-16 -42 -10 -22 -16 -4 C-22 8 -40 14 -52 6Z" fill="${n}"/><path d="M-50 2 Q-34 12 -18 0" stroke="#fffaf0" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-40" cy="-24" rx="11" ry="10" fill="${o.h || '#d9483c'}"/><circle class="f" cx="-41" cy="-25" r="3.6"/><path class="o" d="M-56 -26 L-74 -20 L-56 -15Z" fill="#edc04e"/>`;
}
function turtle(o = {}) { // よこむき、ひだりを向く
  const c = o.c || '#86ac6a', s = o.s || '#c99b4e', d = tint(s, -.2);
  const E = o.eyes || 'open';
  const eye = E === 'happy' ? `<path class="fl" d="M-76 4 q5 -7 10 0"/>` : E === 'closed' ? `<path class="fl" d="M-76 2 q5 5 10 0"/>` : `<ellipse class="f" cx="-71" cy="2" rx="4" ry="4.6"/>`;
  return `${o.shadow === false ? '' : shadow(56, 66)}<path class="o" d="M56 30 L78 36 L56 42Z" fill="${c}"/>`
    + [-36, 36].map(x => `<path class="o" d="M${x - 15} 34 h30 v14 a9 9 0 0 1 -9 9 h-12 a9 9 0 0 1 -9 -9Z" fill="${c}"/>`).join('')
    + `<path class="o" d="M-40 26 C-52 34 -66 32 -78 26 C-92 18 -92 -6 -76 -14 C-60 -20 -48 -8 -46 6Z" fill="${c}"/>${eye}<path class="fl" d="M-86 14 q6 6 13 2"/><circle class="ck" cx="-62" cy="14" r="6"/>`
    + `<path class="o" d="M-60 36 C-60 -44 60 -44 60 36Z" fill="${s}"/><path d="M-22 -22 L-12 2 L12 2 L22 -22 M-12 2 L-26 34 M12 2 L26 34 M-58 12 L-34 6 L-26 34 M58 12 L34 6 L26 34" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<rect class="o" x="-66" y="30" width="132" height="12" rx="6" fill="${tint(s, .22)}"/>`;
}
function frog(o = {}) {
  const c = o.c || '#7fb565', L = o.look || 0, fx = L * 5;
  return `${o.shadow === false ? '' : shadow(76, 60)}`
    + [-1, 1].map(s => `<ellipse class="o" cx="${s * 44}" cy="56" rx="22" ry="15" fill="${tint(c, -.08)}"/><ellipse class="o" cx="${s * 50}" cy="72" rx="20" ry="7" fill="${c}"/>`).join('')
    + `<path class="o" d="M-52 20 C-56 -14 -44 -18 -40 -22 C-44 -44 -14 -48 -8 -28 H8 C14 -48 44 -44 40 -22 C44 -18 56 -14 52 20 C52 62 30 72 0 72 C-30 72 -52 62 -52 20Z" fill="${c}"/><ellipse cx="0" cy="46" rx="30" ry="22" fill="${tint(c, .45)}" opacity=".8"/>`
    + [-1, 1].map(s => `<circle cx="${s * 24}" cy="-26" r="10.5" fill="#fffaf0"/>`).join('') + eyes(-25, 24, o.eyes, 5, fx)
    + `<path class="fl" d="M-28 14 Q0 34 28 14"/>${cheeks(12, 40, 7)}`
    + [-1, 1].map(s => `<ellipse class="o" cx="${s * 22}" cy="72" rx="12" ry="6" fill="${c}"/>`).join('');
}
function fish(o = {}) { // ひだりを向く
  const c = o.c || '#5f9fc6', c2 = o.c2 || tint(c, -.14);
  return `<path class="o" d="M38 0 C52 -8 62 -22 74 -26 C70 -10 70 10 74 26 C62 22 52 8 38 0Z" fill="${c2}"/><path class="o" d="M-10 -28 C2 -44 22 -44 30 -36 C22 -32 14 -28 8 -22Z" fill="${c2}"/>`
    + `<path class="o" d="M-52 0 C-40 -30 12 -40 44 0 C12 40 -40 30 -52 0Z" fill="${c}"/><path d="M-52 0 C-44 20 -24 30 -2 30 C-14 18 -14 -18 -2 -30 C-24 -30 -44 -20 -52 0Z" fill="${tint(c, .28)}" opacity=".7"/>`
    + `<path d="M8 -14 q8 6 0 12 M8 4 q8 6 0 12 M22 -6 q8 6 0 12" stroke="${c2}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-30" cy="-6" r="7" fill="#fffaf0"/><circle class="f" cx="-31" cy="-6" r="3.8"/><path class="fl" d="M-46 8 q5 5 11 1"/>`;
}
function ant(o = {}) {
  const c = o.c || '#4a3a34';
  return `<path d="M-26 -10 q-6 -14 -14 -14 M-18 -10 q2 -14 10 -16 M-4 8 l-8 14 M2 8 l2 14 M8 8 l10 12" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-22" cy="0" r="12" fill="${c}"/><circle cx="0" cy="2" r="9" fill="${c}"/><ellipse cx="22" cy="2" rx="14" ry="11" fill="${c}"/><circle cx="-25" cy="-2" r="2.5" fill="#fff"/>`;
}

// ---------- もの ----------
const sun__ = (o = {}) => { const c = o.c || '#f2c14e', r = o.r || '#e9a23b';
  return `<g class="rays">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r1 = 54, r2 = i % 2 ? 68 : 76; return `<line class="ray" x1="${n1(Math.cos(a) * r1)}" y1="${n1(Math.sin(a) * r1)}" x2="${n1(Math.cos(a) * r2)}" y2="${n1(Math.sin(a) * r2)}" stroke="${r}" stroke-width="8" stroke-linecap="round"/>`; }).join('')}</g><circle class="o" r="42" fill="${c}"/><circle r="30" fill="${tint(c, .22)}" opacity=".6"/>${o.face ? eyes(-4, 13, o.eyes || 'happy', 5) + mouth(9, 'smile', 9) + cheeks(10, 25, 7) : ''}`; };
const moon = (o = {}) => `<path class="o" d="M8 -52 a54 54 0 1 0 44 82 a43 43 0 1 1 -44 -82Z" fill="${o.c || '#f3e3a0'}"/>${o.face ? '<path class="fl" d="M-14 -2 q6 6 12 0"/><path class="fl" d="M-10 20 q8 6 14 0"/><circle class="ck" cx="-24" cy="12" r="6"/>' : ''}`;
const star = (o = {}) => { const r1 = o.r || 30, r2 = r1 * .5; return `<path class="o" d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; return (i ? 'L' : 'M') + n1(Math.cos(a) * r) + ' ' + n1(Math.sin(a) * r); }).join(' ')}Z" fill="${o.c || '#f4d164'}" stroke-linejoin="round"/>${o.face ? eyes(r1 * .02, r1 * .2, 'happy', r1 * .07) + cheeks(r1 * .2, r1 * .34, r1 * .08) : ''}`; };
const cloudD = 'M-58 20 C-82 20 -84 -8 -60 -12 C-60 -36 -28 -44 -14 -28 C-4 -52 36 -50 42 -22 C70 -26 82 14 56 20Z';
const cloud = (o = {}) => `<path class="o" d="${cloudD}" fill="${o.c || '#fffaf0'}"/>${o.face ? eyes(-6, 16, o.eyes || 'open', 4) + mouth(4, 'smile', 7) + cheeks(6, 28, 6) : ''}`;
const tree = (o = {}) => { const c = o.c || '#7fae6a', t = o.t || '#8f6a4c', r = o.r || 52, d = tint(c, -.14), l = tint(c, .2);
  return `<path class="o" d="M-9 72 L-7 -4 H7 L9 72Z" fill="${t}"/><path d="M0 14 L-16 -6 M0 26 L15 8" stroke="${t}" stroke-width="6" stroke-linecap="round"/><circle class="o" cx="0" cy="-30" r="${r}" fill="${c}"/>`
    + `<g fill="${d}">${[[-22, -44], [14, -52], [26, -22], [-8, -18], [-30, -10], [8, 0]].map(([x, y]) => `<ellipse cx="${n1(x * r / 52)}" cy="${n1(-30 + (y + 30) * r / 52)}" rx="5" ry="3" transform="rotate(-30 ${n1(x * r / 52)} ${n1(-30 + (y + 30) * r / 52)})"/>`).join('')}</g><path d="M${n1(-r * .55)} ${n1(-30 - r * .45)} Q${n1(-r * .2)} ${n1(-30 - r * .8)} ${n1(r * .25)} ${n1(-30 - r * .72)}" stroke="${l}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`
    + (o.fruit ? [[-24, -40], [20, -20], [10, -56], [-14, -6]].map(([x, y]) => `<circle class="o" cx="${x}" cy="${y}" r="8" fill="${o.fruit}"/>`).join('') : ''); };
const flower = (o = {}) => `<path d="M0 0 V70" stroke="#6f9d5c" stroke-width="6" stroke-linecap="round"/><path d="M0 44 C14 22 30 26 34 36 C22 46 10 48 0 44Z" fill="#7fae6a"/>${Array.from({ length: 6 }, (_, j) => `<ellipse class="o" cx="0" cy="-20" rx="11" ry="17" fill="${o.c || '#ee9a8e'}" transform="rotate(${j * 60})"/>`).join('')}<circle class="o" r="11" fill="${o.m || '#f4d164'}"/>`;
const apple = (o = {}) => { const c = o.c || '#d9523f';
  return `<path class="fl" style="stroke:#7a5a44;stroke-width:5" d="M0 -28 Q1 -44 9 -52"/><path class="o" d="M4 -42 C14 -58 30 -56 36 -46 C26 -34 12 -34 4 -42Z" fill="#7fae6a"/><path class="o" d="M0 -28 C-28 -46 -58 -22 -50 12 C-44 40 -18 54 0 42 C18 54 44 40 50 12 C58 -22 28 -46 0 -28Z" fill="${c}"/><path d="M-32 -12 C-38 2 -36 16 -30 26" stroke="${tint(c, .45)}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>${o.face ? eyes(4, 14, o.eyes || 'open', 4) + mouth(16, 'smile', 7) : ''}`; };
const banana = (o = {}) => { const c = o.c || '#f2cf5a';
  return `<path class="o" d="M-58 -30 C-62 30 -20 52 12 46 C40 42 60 16 64 -14 C44 12 20 22 -4 16 C-30 8 -44 -10 -48 -34Z" fill="${c}"/><path d="M-50 -18 C-44 14 -16 32 14 30" stroke="${tint(c, -.16)}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path class="o" d="M-59 -30 L-62 -44 L-49 -46 L-47 -34Z" fill="#8f6a4c"/><path class="o" d="M58 -10 l8 -8 l4 6 l-7 8Z" fill="#8f6a4c"/>`; };
const strawberry = (o = {}) => { const c = o.c || '#dc5449';
  return `<path class="o" d="M0 48 C-30 32 -48 2 -42 -20 C-20 -38 20 -38 42 -20 C48 2 30 32 0 48Z" fill="${c}"/>${[[-20, -8], [0, -12], [20, -8], [-11, 10], [11, 10], [0, 28], [-26, 8], [26, 8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.6" fill="#f9e7a6"/>`).join('')}<path class="o" d="M-32 -24 L-14 -30 L-6 -44 L0 -32 L6 -44 L14 -30 L32 -24 L14 -18 L0 -24 L-14 -18Z" fill="#6f9d5c"/>`; };
const bread = (o = {}) => { const c = o.c || '#d79c52';
  return `<path class="o" d="M-56 42 V-6 C-72 -42 -32 -46 -28 -44 C-8 -60 8 -60 28 -44 C32 -46 72 -42 56 -6 V42Z" fill="${c}"/><path d="M-45 34 V-4 C-56 -32 -26 -34 -22 -32 C-6 -46 6 -46 22 -32 C26 -34 56 -32 45 -4 V34Z" fill="#fae6bf"/><g fill="#f2d6a2">${[[-20, -10], [10, -18], [22, 8], [-8, 14], [-28, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`; };
const onigiri = (o = {}) => `<path class="o" d="M0 -52 C16 -52 30 -22 46 12 C58 38 44 44 30 44 H-30 C-44 44 -58 38 -46 12 C-30 -22 -16 -52 0 -52Z" fill="#fffaf0"/><g fill="#e9e2d2">${[[-12, -18], [10, -26], [22, -2], [-24, 2], [2, -4]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.8"/>`).join('')}</g><path class="o" d="M-24 14 H24 V44 H-24Z" fill="#3a4a3e"/>${o.face ? eyes(-12, 13, o.eyes || 'open', 4) + mouth(-3, 'smile', 6) + cheeks(-2, 24, 5) : ''}`;
function peach(o = {}) { const c = o.c || '#f5a99b';
  return `<path class="o" d="M0 -42 C-28 -70 -50 -54 -52 -44 C-34 -30 -14 -34 0 -42Z" fill="#7fae6a"/><path class="o" d="M2 -42 C26 -66 46 -52 48 -42 C32 -30 14 -34 2 -42Z" fill="#6f9d5c"/><path class="o" d="M0 -40 C-42 -62 -74 -12 -56 26 C-42 56 -12 64 0 56 C12 64 42 56 56 26 C74 -12 42 -62 0 -40Z" fill="${c}"/><path d="M0 -40 C-16 -8 -12 30 0 56" stroke="${tint(c, -.16)}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-36 -14 C-44 4 -40 24 -30 36" stroke="#fffaf0" stroke-width="8" fill="none" opacity=".45" stroke-linecap="round"/><ellipse cx="30" cy="20" rx="16" ry="20" fill="${tint(c, -.1)}" opacity=".45"/>`; }
const kabu__ = (o = {}) => { const c = o.c || '#fbf6ea', g = '#6f9d5c';
  return `<g class="leaves">${[[-34, '#7fae6a'], [-12, g], [10, '#7fae6a'], [32, g]].map(([a, col]) => `<g transform="rotate(${a * .8} 0 -40)"><path class="o" d="M0 -40 C-22 -80 -18 -118 0 -140 C18 -118 22 -80 0 -40Z" fill="${col}"/><path d="M0 -50 V-124" stroke="${tint(col, .3)}" stroke-width="3" stroke-linecap="round"/></g>`).join('')}</g>`
    + `<path class="o" d="M0 -48 C-52 -50 -70 -2 -52 32 C-38 56 -14 62 -5 84 Q0 94 5 84 C14 62 38 56 52 32 C70 -2 52 -50 0 -48Z" fill="${c}"/><path d="M-30 -40 Q0 -30 30 -40" stroke="#e9d9e6" stroke-width="8" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-38 -16 C-46 6 -40 26 -28 36" stroke="#fff" stroke-width="8" fill="none" opacity=".7" stroke-linecap="round"/><path d="M30 6 h12 M24 22 h10" stroke="#e6dccb" stroke-width="3" stroke-linecap="round"/>${o.face ? eyes(-2, 16, o.eyes || 'happy', 5) + mouth(14, 'smile', 8) + cheeks(12, 30, 7) : ''}`; };
const ball = (o = {}) => { const c = o.c || '#d9523f', c2 = o.c2 || '#fbf6ea';
  return `<circle class="o" r="44" fill="${c}"/><path d="M-43 -8 C-20 -24 20 -24 43 -8 L43 8 C20 -8 -20 -8 -43 8Z" fill="${c2}"/><circle cx="0" cy="-28" r="7" fill="${o.c3 || '#f4d164'}"/><path d="M-30 14 C-24 26 -14 34 -2 36" stroke="${tint(c, .4)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><circle class="o" r="44" fill="none" stroke="${edge(c)}"/>`; };
const balloon = (o = {}) => { const c = o.c || '#d9523f';
  return `<path d="M0 48 C-10 70 8 86 0 108 C-6 122 4 130 0 140" stroke="#8a7a6a" stroke-width="2.5" fill="none" stroke-linecap="round"/><path class="o" d="M-7 50 L7 50 L0 40Z" fill="${c}"/><path class="o" d="M0 -46 C-48 -46 -46 14 0 44 C46 14 48 -46 0 -46Z" fill="${c}"/><path d="M-20 -24 C-24 -12 -22 0 -16 8" stroke="${tint(c, .5)}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`; };
const car = (o = {}) => { const c = o.c || '#d9523f';
  return `<path class="o" d="M-92 30 V-2 C-92 -14 -84 -18 -74 -18 H-50 L-26 -52 H36 L64 -18 H78 C90 -18 94 -10 94 -2 V30Z" fill="${c}"/><path class="o" d="M-36 -18 L-18 -42 H4 V-18Z M16 -18 V-42 H32 L50 -18Z" fill="#d6e9ef"/><path d="M-92 14 H94" stroke="${tint(c, -.16)}" stroke-width="4"/><rect x="-6" y="-6" width="14" height="5" rx="2.5" fill="${tint(c, -.22)}"/><circle cx="84" cy="2" r="6" fill="#f6d86a"/><rect x="-96" y="20" width="12" height="9" rx="3" fill="#d8d2c6"/>`
    + [-50, 54].map(x => `<g transform="translate(${x} 32)"><g class="wheel"><circle class="o" r="20" fill="#4a3f3a"/><circle r="8" fill="#e3ddd0"/><path d="M0 -8 V8 M-8 0 H8" stroke="#b9b1a2" stroke-width="2"/></g></g>`).join(''); };
const bush = (o = {}) => { const c = o.c || '#7fae6a', d = o.d || tint(c, -.16);
  return `<path class="o" d="M-92 42 C-108 6 -86 -14 -68 -12 C-72 -48 -36 -56 -24 -44 C-10 -76 34 -70 36 -46 C64 -62 84 -34 74 -18 C100 -12 104 22 92 42Z" fill="${c}"/><g fill="${d}">${[[-44, -4], [16, -24], [52, 6], [-12, 18], [-66, 22], [26, 26]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" transform="rotate(-30 ${x} ${y})"/>`).join('')}</g>`; };
const box = (o = {}) => { const c = o.c || '#d79c52';
  return `<rect class="o" x="-70" y="-50" width="140" height="100" rx="6" fill="${c}"/><rect x="-12" y="-50" width="24" height="100" fill="${tint(c, .28)}"/><path d="M-70 -20 H70" stroke="${tint(c, -.18)}" stroke-width="3"/>`; };
const lid = (o = {}) => { const c = o.c || '#c58a44'; return `<rect class="o" x="-80" y="-14" width="160" height="28" rx="6" fill="${c}"/><rect x="-12" y="-14" width="24" height="28" fill="${tint(c, .28)}"/>`; };
const hole = (o = {}) => `<ellipse cx="0" cy="-2" rx="${(o.rx || 46) + 10}" ry="${(o.ry || 20) + 6}" fill="#8f7256" opacity=".55"/><ellipse class="o" cx="0" cy="0" rx="${o.rx || 46}" ry="${o.ry || 20}" fill="#4a3a34"/>`;
const mountain = (o = {}) => `<path class="o" d="M-150 60 L-40 -80 Q0 -110 40 -80 L150 60Z" fill="${o.c || '#8bb57e'}"/>`;
const shirt = (o = {}) => `<path class="o" d="M-24 -50 Q0 -36 24 -50 L64 -30 L50 0 L36 -8 V50 H-36 V-8 L-50 0 L-64 -30Z" fill="${o.c || '#5f86b0'}"/>${o.dot ? `<g fill="#fbf6ea">${[[-14, 0], [14, 16], [-10, 30], [16, -16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>` : ''}`;
const cup = (o = {}) => { const c = o.c || '#5f9fc6';
  return `${tube('M40 -12 C72 -14 74 30 38 30', c, 10)}<path class="o" d="M-44 -30 H44 L37 44 C36 52 30 54 24 54 H-24 C-30 54 -36 52 -37 44Z" fill="${c}"/><path d="M-39 8 H39 M-38 20 H38" stroke="${tint(c, .35)}" stroke-width="5"/><ellipse class="o" cx="0" cy="-30" rx="44" ry="9" fill="${o.m || '#fbf6ea'}"/>`; };
const bowl = (o = {}) => { const c = o.c || '#c9584a';
  return `<path class="o" d="M-66 -10 H66 C62 46 26 54 0 54 C-26 54 -62 46 -66 -10Z" fill="${c}"/><path d="M-56 14 Q0 30 56 14" stroke="${tint(c, .3)}" stroke-width="4" fill="none"/><rect class="o" x="-20" y="50" width="40" height="8" rx="3" fill="${tint(c, -.15)}"/><ellipse class="o" cx="0" cy="-10" rx="66" ry="13" fill="${o.m || '#fffaf0'}"/><path d="M-40 -12 q10 -8 20 0 q10 -8 20 0 q10 -8 20 0 q10 -8 20 0" stroke="#efe6d2" stroke-width="3" fill="none"/>`; };
const shoe = (o = {}) => { const c = o.c || '#d9523f';
  return `<path class="o" d="M-50 16 V-22 C-50 -30 -44 -32 -38 -32 H-8 C2 -32 4 -22 6 -16 L10 -6 C44 -6 56 4 56 16 V22 H-50Z" fill="${c}"/><path d="M-14 -30 C-10 -14 0 -6 12 -6" stroke="${tint(c, -.2)}" stroke-width="3" fill="none"/><path d="M-4 -20 h12 M0 -12 h13" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/><rect class="o" x="-52" y="16" width="110" height="13" rx="6" fill="#fbf6ea"/>`; };
const toothbrush = (o = {}) => { const c = o.c || '#5f9fc6';
  return `<path d="M34 -14 V-30 M42 -14 V-30 M50 -14 V-30 M58 -14 V-30 M66 -14 V-30 M74 -14 V-30" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/><path d="M34 -14 V-30 M50 -14 V-30 M66 -14 V-30" stroke="${tint(c, .5)}" stroke-width="6" stroke-linecap="round"/><path class="o" d="M-80 0 C-80 -8 -72 -8 -68 -8 H26 L30 -14 H78 V0 C78 6 72 8 66 8 H-70 C-76 8 -80 6 -80 0Z" fill="${c}"/><path d="M-66 0 H-20" stroke="${tint(c, .4)}" stroke-width="4" stroke-linecap="round"/>`; };
const drop = (o = {}) => `<path class="o" d="M0 -20 Q14 0 14 8 a14 14 0 0 1 -28 0 Q-14 0 0 -20Z" fill="${o.c || '#79bcd8'}"/><path d="M-6 6 q0 7 6 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
const heart = (o = {}) => `<path class="o" d="M0 40 C-60 0 -50 -50 -20 -46 Q-6 -44 0 -30 Q6 -44 20 -46 C50 -50 60 0 0 40Z" fill="${o.c || '#e98570'}"/>${o.face ? eyes(-8, 14, o.eyes || 'happy', 4) + mouth(6, 'smile', 7) : ''}`;
const drum = (o = {}) => { const c = o.c || '#d9523f';
  return `<path class="o" d="M-52 -20 V26 C-52 46 52 46 52 26 V-20Z" fill="${c}"/><path d="M-52 -6 L-26 34 L0 -2 L26 34 L52 -6" stroke="#f6e7c0" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M-52 22 C-52 42 52 42 52 22" stroke="#e8b54a" stroke-width="7" fill="none"/><ellipse class="o" cx="0" cy="-20" rx="52" ry="15" fill="#fbf1dc"/><ellipse cx="0" cy="-20" rx="52" ry="15" fill="none" stroke="#e8b54a" stroke-width="5"/>`; };
const bed = (o = {}) => { const f = o.f || '#a9774f';
  return `<rect class="o" x="-118" y="-46" width="20" height="100" rx="8" fill="${f}"/><rect class="o" x="98" y="-18" width="20" height="72" rx="8" fill="${f}"/><rect class="o" x="-104" y="8" width="208" height="34" rx="6" fill="${f}"/><rect class="o" x="-100" y="-10" width="200" height="24" rx="10" fill="#fbf6ea"/><rect class="o" x="-94" y="-26" width="66" height="24" rx="11" fill="#fffaf0"/>`; };
const blanket = (o = {}) => { const c = o.c || '#a5c8e2';
  return `<path class="o" d="M-50 -14 C0 -40 60 -34 98 -10 V26 H-50Z" fill="${c}"/><path d="M-50 -14 C-30 -26 -10 -30 8 -30 L8 -18 C-10 -18 -30 -14 -50 -4Z" fill="#fffaf0" opacity=".9"/>${o.dot ? `<g fill="#fffaf0" opacity=".8">${[[-20, 6], [14, -6], [44, 8], [72, -4], [84, 14], [-36, 16], [28, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5"/>`).join('')}</g>` : ''}`; };
// ベッドに ねている（who は person や animal の絵。あたまを まくらに のせて、ふとんを かける）
const inBed = (who, o = {}) => `${bed(o)}<g transform="translate(-36 -24) rotate(-90) scale(${o.s || .52})"><g class="ch ${o.cls || 'sl'}">${who}</g></g>${blanket(o)}`;
// おさら
const plate = (o = {}) => `<ellipse class="o" cx="0" cy="0" rx="${o.rx || 62}" ry="${o.ry || 13}" fill="${o.c || '#fffaf0'}"/><ellipse cx="0" cy="-1" rx="${(o.rx || 62) * .68}" ry="${(o.ry || 13) * .6}" fill="none" stroke="#e6dcc6" stroke-width="2.5"/>`;
const lamp = (o = {}) => `<rect class="o" x="-6" y="0" width="12" height="70" fill="#8f6a4c"/><rect class="o" x="-30" y="66" width="60" height="12" rx="6" fill="#8f6a4c"/><path class="o" d="M-40 0 L-24 -50 H24 L40 0Z" fill="${o.c || '#f4d164'}"/>`;
const door = (o = {}) => { const c = o.c || '#b9774f';
  return `<rect class="o" x="-60" y="-100" width="120" height="196" rx="6" fill="${tint(c, -.28)}"/><rect class="o" x="-50" y="-90" width="100" height="186" rx="4" fill="${c}"/><rect x="-36" y="-76" width="72" height="64" rx="5" fill="${tint(c, .18)}"/><rect x="-36" y="4" width="72" height="78" rx="5" fill="${tint(c, .18)}"/><circle class="o" cx="34" cy="-2" r="7" fill="#eac25a"/>`; };
const shower = (o = {}) => { const c = o.c || '#a9b6c6';
  return `${tube('M-90 -90 H10 C30 -90 30 -76 30 -56', o.p || c, 11)}<path class="o" d="M-4 -56 H64 L54 -34 H6Z" fill="${c}"/><path d="M12 -40 h36" stroke="${tint(c, -.25)}" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round"/>`; };
const popcorn = (o = {}) => `${[[-30, -20], [-8, -32], [16, -26], [32, -14], [0, -14], [-20, -38], [12, -46]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path class="o" d="M-12 4 C-18 -4 -10 -14 -2 -10 C2 -18 14 -14 12 -4 C18 2 12 12 4 10 C-2 16 -12 12 -12 4Z" fill="#fdf3d4"/><circle cx="1" cy="0" r="3" fill="#f2cf63"/></g>`).join('')}<path class="o" d="M-42 -10 L-31 62 H31 L42 -10Z" fill="#fffaf0"/><path d="M-32 -10 L-24 62 H-12 L-16 -10Z M-4 -10 L-3 62 H9 L10 -10Z M24 -10 L21 62 H31 L40 -10Z" fill="#d9523f"/>`;
const house = (o = {}) => `<path class="o" d="M-74 4 L0 -62 L74 4Z" fill="${o.r || '#c9584a'}"/><rect class="o" x="-58" y="0" width="116" height="82" fill="${o.c || '#f6ead0'}"/><rect class="o" x="-15" y="32" width="30" height="50" rx="4" fill="#8f6a4c"/><rect class="o" x="-46" y="16" width="22" height="22" rx="3" fill="#cfe6ee"/><rect class="o" x="24" y="16" width="22" height="22" rx="3" fill="#cfe6ee"/>`;
const sparkle = (n = 6, r = 120, c = '#f4d164') => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return `<g transform="translate(${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)})"><g class="spk" style="animation-delay:${(i * .12).toFixed(2)}s"><path d="M0 -16 Q2 -2 16 0 Q2 2 0 16 Q-2 2 -16 0 Q-2 -2 0 -16Z" fill="${c}"/></g></g>`; }).join('');
const zzz = (x, y, c = 'var(--ink)') => `<g fill="${c}" font-size="30" font-weight="800" font-family="sans-serif"><text x="${x}" y="${y}" class="zz">z</text><text x="${x + 20}" y="${y - 20}" class="zz" style="animation-delay:.8s">z</text><text x="${x + 40}" y="${y - 40}" class="zz" style="animation-delay:1.6s">Z</text></g>`;

// ---------- はいけい ----------
// 小さな木（まる・しずく・さんかくの 3 しゅるい）
const miniTree__ = (x, y, h, c, kind = 0) => { const t = '#8f6a4c';
  const top = kind === 1 ? `<path d="M${x} ${y - h} C${x + h * .34} ${y - h * .6} ${x + h * .3} ${y - h * .26} ${x} ${y - h * .22} C${x - h * .3} ${y - h * .26} ${x - h * .34} ${y - h * .6} ${x} ${y - h}Z" fill="${c}"/>`
    : kind === 2 ? `<path d="M${x} ${y - h} L${x + h * .3} ${y - h * .2} H${x - h * .3}Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`
      : `<circle cx="${x}" cy="${y - h * .62}" r="${n1(h * .36)}" fill="${c}"/>`;
  return `<path d="M${x} ${y} V${y - h * .5}" stroke="${t}" stroke-width="${n1(Math.max(2.5, h * .09))}" stroke-linecap="round" opacity=".8"/>${top}`; };
const miniTree = (...a) => `<g class="scn">${miniTree__(...a)}</g>`;
// くさの束と小さな花（地面の手前に散らす）。seed で配置をかえる
function tufts(y, c, n = 7, seed = 1) {
  let out = '';
  const d = tint(c, -.22);
  for (let i = 0; i < n; i++) {
    const x = ((i * 61 + seed * 37) % 370) + 14, yy = y + 22 + ((i * 29 + seed * 13) % 56);
    if (i % 3 === 1) out += `<path d="M${x} ${yy} v-13" stroke="${d}" stroke-width="2.5" stroke-linecap="round"/><g fill="${['#fffaf0', '#f6d06a', '#f3aca3'][i % 3 === 1 ? (i + seed) % 3 : 0]}">${[0, 90, 180, 270].map(a => `<circle cx="${n1(x + Math.cos(a * Math.PI / 180) * 3.6)}" cy="${n1(yy - 15 + Math.sin(a * Math.PI / 180) * 3.6)}" r="3"/>`).join('')}</g><circle cx="${x}" cy="${yy - 15}" r="2" fill="#e9a23b"/>`;
    else out += `<path d="M${x - 6} ${yy} q1 -10 -3 -15 M${x} ${yy} v-18 M${x + 6} ${yy} q-1 -10 3 -15" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  return `<g class="scn">${out}</g>`;
}
// とおくの丘（うすい色を 2 段）
const far__ = (y, c) => `<path d="M-20 ${y} C40 ${y - 50} 110 ${y - 44} 170 ${y - 12} C230 ${y - 62} 320 ${y - 56} 420 ${y - 8} V${y + 40} H-20Z" fill="${tint(c, .42)}"/><path d="M-20 ${y + 10} C80 ${y - 26} 160 ${y - 14} 220 ${y + 6} C300 ${y - 24} 360 ${y - 16} 420 ${y + 4} V${y + 44} H-20Z" fill="${tint(c, .2)}"/>`;
const far = (...a) => `<g class="scn">${far__(...a)}</g>`;
const ground = (c = '#c2d7aa', y = 320, h = 90) => `${far(y - 6, c)}<g opacity=".85">${miniTree(40, y - 4, 38, tint(c, -.12), 1)}${miniTree(356, y - 8, 46, tint(c, -.17), 0)}${miniTree(322, y - 4, 30, tint(c, -.08), 2)}</g><path class="bgo" d="M-20 ${y} C80 ${y - 14} 160 ${y - 10} 220 ${y} C300 ${y + 10} 360 ${y + 4} 420 ${y - 6} V${y + h + 20} H-20Z" fill="${c}"/><path class="bg2" d="M-20 ${y + 34} C100 ${y + 20} 220 ${y + 26} 280 ${y + 38} C340 ${y + 46} 380 ${y + 40} 420 ${y + 32} V${y + h + 20} H-20Z" fill="${tint(c, -.07)}"/>${tufts(y, c, 7, Math.round(y))}`;
const hills = (c1 = '#d5e3c2', c2 = '#c2d7aa', y = 260) => `${far(y - 40, c1)}<path class="bgo" d="M-20 ${y} C60 ${y - 70} 140 ${y - 50} 190 ${y - 12} C260 ${y - 84} 350 ${y - 70} 420 ${y - 20} V420 H-20Z" fill="${c1}"/><g opacity=".8">${miniTree(60, y - 40, 34, tint(c2, -.14), 1)}${miniTree(300, y - 52, 40, tint(c2, -.18), 0)}${miniTree(334, y - 44, 28, tint(c2, -.1), 2)}</g><path class="bgo" d="M-20 ${y + 40} C100 ${y - 10} 200 ${y + 6} 250 ${y + 28} C320 ${y + 6} 380 ${y + 14} 420 ${y + 30} V420 H-20Z" fill="${c2}"/>${tufts(y + 40, c2, 6, 3)}`;
const water = (c = '#9cc7da', y = 280) => `<path class="bgo" d="M-20 ${y} H420 V420 H-20Z" fill="${c}"/><path d="M-20 ${y + 54} C80 ${y + 44} 160 ${y + 60} 240 ${y + 52} C320 ${y + 44} 380 ${y + 56} 420 ${y + 50} V420 H-20Z" fill="${tint(c, -.1)}"/><g stroke="#fffaf0" stroke-width="4" fill="none" opacity=".75" stroke-linecap="round"><path d="M30 ${y + 22} q14 -8 28 0 q14 8 28 0"/><path d="M180 ${y + 78} q14 -8 28 0 q14 8 28 0"/><path d="M290 ${y + 30} q14 -8 28 0"/><path d="M96 ${y + 100} q14 -8 28 0"/><path d="M330 ${y + 96} q14 -8 28 0 q14 8 28 0"/></g>`;
// へや：かべ紙と、はばき、床板
const floor = (c = '#e6d3b5', y = 300) => `<g data-room="1"><rect x="-20" y="${y - 16}" width="440" height="16" fill="${tint(c, -.06)}"/><rect class="bgo" x="-20" y="${y}" width="440" height="${420 - y}" fill="${c}"/><g stroke="${tint(c, -.14)}" stroke-width="2.5">${[1, 2, 3].map(i => `<path d="M-20 ${y + i * 30} H420"/>`).join('')}${[60, 190, 320, 120, 260].map((x, i) => `<path d="M${x} ${y + (i < 3 ? 0 : 30)} v30"/>`).join('')}</g><path d="M-20 ${y} H420" stroke="${tint(c, -.24)}" stroke-width="4"/></g>`;
// 水面の手前がわ（ういている物の下を かくす）
const waves = (y, c = '#9cc7da') => `<path d="M-20 ${y} ${Array.from({ length: 11 }, () => 'q10 -9 20 0 t20 0').join(' ')} V420 H-20Z" fill="${c}"/><path d="M-20 ${y} ${Array.from({ length: 11 }, () => 'q10 -9 20 0 t20 0').join(' ')}" stroke="#fffaf0" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>`;
// 空の雲（平らな白）
const clouds__ = (n = 2, seed = 0) => Array.from({ length: n }, (_, i) => { const x = (i * 170 + seed * 90) % 340 + 40, y = 44 + ((i + seed) % 2) * 44; return `<g transform="translate(${x} ${y}) scale(${.5 + (i % 2) * .16})" opacity=".92"><path d="${cloudD}" fill="#fffaf0"/></g>`; }).join('');
const clouds = (...a) => `<g class="scn">${clouds__(...a)}</g>`;

// ---------- 背景の小物 ----------
const fence = (y = 300, c = '#c9a77a', x0 = -10, x1 = 410) => { let s = `<path d="M${x0} ${y - 24} H${x1} M${x0} ${y - 9} H${x1}" stroke="${tint(c, -.18)}" stroke-width="5"/>`; for (let x = x0 + 10; x < x1; x += 34) s += `<path d="M${x - 6} ${y} V${y - 34} l6 -7 l6 7 V${y}Z" fill="${c}" stroke="${tint(c, -.28)}" stroke-width="2" stroke-linejoin="round"/>`; return s; };
const birds__ = (x = 280, y = 70, c = '#5a4a44') => `<g stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"><path d="M${x} ${y} q7 -7 14 0 q7 -7 14 0"/><path d="M${x + 34} ${y + 16} q5 -5 10 0 q5 -5 10 0"/></g>`;
const birds = (...a) => `<g class="scn">${birds__(...a)}</g>`;
// 遠くの いえ（小さく）
const farHouse__ = (x, y, s = .5, roof = '#c9584a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="14" y="-40" width="12" height="22" fill="#b98a5c"/><path d="M-48 2 L0 -40 L48 2Z" fill="${roof}" stroke="${roof}" stroke-width="6" stroke-linejoin="round"/><rect x="-36" y="0" width="72" height="46" fill="#fbf1dc"/><rect x="-10" y="18" width="20" height="28" rx="3" fill="#8f6a4c"/><rect x="16" y="10" width="13" height="13" rx="2" fill="#bfdde8"/><rect x="-30" y="10" width="13" height="13" rx="2" fill="#bfdde8"/></g>`;
const farHouse = (...a) => `<g class="scn">${farHouse__(...a)}</g>`;
// 遠くの 木（かたちを まぜて ならべる）
const farTrees__ = (y, c = '#8fb27e', n = 5, seed = 2) => Array.from({ length: n }, (_, i) => { const x = ((i * 83 + seed * 41) % 390) + 5, h = 34 + (i * 7 + seed * 3) % 22; return miniTree(x, y, h, tint(c, ((i + seed) % 3) * .1 - .06), (i + seed) % 3); }).join('');
const farTrees = (...a) => `<g class="scn">${farTrees__(...a)}</g>`;
// 和風の山なみ（うすい色を 3 段）
const mtns = (y = 230, c = '#8ea3a8') => `<path d="M-20 ${y} L50 ${y - 70} L100 ${y - 40} L170 ${y - 110} L240 ${y - 50} L290 ${y - 80} L360 ${y - 30} L420 ${y - 60} V${y + 40} H-20Z" fill="${tint(c, .5)}" stroke="${tint(c, .5)}" stroke-width="8" stroke-linejoin="round"/><path d="M148 ${y - 80} L170 ${y - 112} L192 ${y - 86} L182 ${y - 92} L172 ${y - 82} L162 ${y - 92}Z" fill="#fffaf0" stroke="#fffaf0" stroke-width="5" stroke-linejoin="round"/><path d="M-20 ${y + 20} L70 ${y - 30} L150 ${y + 5} L230 ${y - 40} L320 ${y + 10} L420 ${y - 20} V${y + 60} H-20Z" fill="${tint(c, .22)}" stroke="${tint(c, .22)}" stroke-width="8" stroke-linejoin="round"/>`;
// まつの木
const pine = (o = {}) => { const c = o.c || '#4f7a5a';
  return `<path class="o" d="M-7 80 C-3 30 -4 0 -14 -24 L-4 -26 C0 -10 6 -10 6 -44 L14 -42 C10 10 8 40 9 80Z" fill="${o.t || '#7a5a44'}"/>${[[-32, -42, 44], [26, -20, 38], [-14, 2, 34], [12, -70, 34]].map(([x, y, w]) => `<path class="o" d="M${x - w} ${y + 8} C${x - w} ${y - 16} ${x + w} ${y - 16} ${x + w} ${y + 8} C${x + w * .5} ${y + 2} ${x - w * .5} ${y + 2} ${x - w} ${y + 8}Z" fill="${c}"/>`).join('')}`; };
// まど（そとの空とカーテン）
const windowFrame = (o = {}) => { const cur = o.curtain || '#e9a99a';
  return `<rect class="o" x="-60" y="-50" width="120" height="100" rx="4" fill="${o.sky || (o.night ? '#33416b' : '#bfe0ec')}"/>${o.night ? `<circle cx="22" cy="-16" r="14" fill="#f3e3a0"/><circle cx="-30" cy="-26" r="2" fill="#f3e3a0"/><circle cx="-18" cy="14" r="2" fill="#f3e3a0"/>` : `<g transform="translate(18 -14) scale(.3)"><path d="${cloudD}" fill="#fffaf0"/></g><path d="M-60 50 V30 C-30 14 10 20 60 34 V50Z" fill="#9cc48a"/>`}<path d="M0 -50 V50 M-60 0 H60" stroke="#fbf6ea" stroke-width="6"/><rect x="-60" y="-50" width="120" height="100" rx="4" fill="none" stroke="#fbf6ea" stroke-width="7"/><path class="o" d="M-72 -56 C-52 -10 -54 20 -70 56 H-48 C-36 20 -36 -20 -40 -56Z M72 -56 C52 -10 54 20 70 56 H48 C36 20 36 -20 40 -56Z" fill="${cur}"/><rect class="o" x="-80" y="-64" width="160" height="10" rx="5" fill="#a9774f"/>`; };
// がく（かべの絵）
const picture = (o = {}) => `<rect class="o" x="-32" y="-26" width="64" height="52" rx="3" fill="#a9774f"/><rect x="-24" y="-18" width="48" height="36" fill="${o.c || '#f6ead0'}"/><path d="M-24 18 L-8 -2 L4 10 L12 2 L24 18Z" fill="#7fae6a"/><circle cx="12" cy="-8" r="5" fill="#f2c14e"/>`;
const rug = (o = {}) => `<ellipse class="o" cx="0" cy="0" rx="${o.rx || 130}" ry="${o.ry || 22}" fill="${o.c || '#e29a8c'}"/><ellipse cx="0" cy="0" rx="${(o.rx || 130) * .78}" ry="${(o.ry || 22) * .62}" fill="none" stroke="#fbf4e6" stroke-width="3" stroke-dasharray="8 6" opacity=".85"/>`;
// はたけの うね
const furrows = (y, c = '#b98c5e') => `<path class="bgo" d="M-20 ${y} C100 ${y - 14} 300 ${y - 14} 420 ${y} V420 H-20Z" fill="${c}"/>${[0, 1, 2, 3].map(i => `<path d="M-20 ${y + 20 + i * 24} C100 ${y + 8 + i * 25} 300 ${y + 8 + i * 25} 420 ${y + 20 + i * 24}" stroke="${tint(c, -.16)}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`).join('')}<g fill="${tint(c, .22)}">${[[40, 14], [130, 40], [250, 20], [330, 52], [190, 66], [70, 70], [370, 22]].map(([x, d]) => `<ellipse cx="${x}" cy="${y + d}" rx="5" ry="2.5"/>`).join('')}</g>`;

// ページの絵の うしろに 背景を足す。fn(page) が返す svg を いちばん奥に置く（'' なら足さない）
const backdrop = (pages, fn) => pages.map(p => { const b = typeof fn === 'function' ? fn(p) : fn; return b ? Object.assign(p, { svg: b + p.svg }) : p; });
const isRoom = p => p.svg.includes('data-room');

// ---- ちぎり絵（torn）の本のための、紙をちぎって貼った形 ----
// どの形も 直線の辺を細かく割って ぎざぎざにし、下に ひとまわり大きい白い紙（ちぎり口）を敷く。
// 顔は 点の目と 小さな口だけ。ほっぺ・つや・ふちどり線は付けない。足は y = 88 に付く（K.animal・K.person と同じ）。
const figures = (mode) => {
  const PAPER = '#f7f1e1', SUMI = '#26211f', SKIN = '#f2d3ab', RED = '#b33a2a';
  let sd = 1;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 - .5; };
  const rough = (pts, amp, step) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(1, Math.round(len / step));
      const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      for (let k = 0; k < n; k++) { const t = k / n, j = rnd() * 2 * amp * (k ? 1 : .5); out.push([x1 + (x2 - x1) * t + nx * j, y1 + (y2 - y1) * t + ny * j]); }
    }
    return 'M' + out.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z';
  };
  // なめらかに閉じた線（点を少しゆらして、Catmull-Rom でつなぐ）
  const smooth = (pts, amp) => {
    const P = pts.map(([x, y]) => [x + rnd() * 2 * amp, y + rnd() * 2 * amp]), n = P.length;
    let d = 'M' + n1(P[0][0]) + ' ' + n1(P[0][1]);
    for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += `C${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`; }
    return d + 'Z';
  };
  // 面 1 まい。torn：ちぎった紙（o.rim = false で白いちぎり口なし）。line：ふちどり線のある なめらかな面（.o。線の色と太さは本の style がきめる）。flat：線のない なめらかな面
  const piece = (pts, c, o = {}) => {
    sd = o.seed || (Math.abs(Math.round(pts[0][0] * 7 + pts[0][1] * 13 + pts[1][0] * 3 + pts.length * 31)) % 9973 + 7);
    if (mode !== 'torn') {
      // 3 点は とがったまま、4〜5 点は 辺のまんなかに点を足して 角を丸める
      const P = pts.length === 3 || o.sharp ? null : pts.length < 6 ? pts.flatMap((q, i) => { const r = pts[(i + 1) % pts.length]; return [q, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]]; }) : pts;
      const d = P ? smooth(P, .7) : 'M' + pts.map(([x, y]) => n1(x + rnd() * 1.4) + ' ' + n1(y + rnd() * 1.4)).join('L') + 'Z';
      return o.rim === false || mode === 'flat' ? `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>` : `<path class="o" d="${d}" fill="${c}"/>`;
    }
    const amp = o.amp || 2.2, step = o.step || 9;
    const rim = o.rim === false ? '' : `<path d="${rough(pts, amp * 1.25, step)}" fill="${PAPER}" stroke="${PAPER}" stroke-width="${o.rimw || 4.5}" stroke-linejoin="round"/>`;
    return `${rim}<path d="${rough(pts, amp, step)}" fill="${c}"/>`;
  };
  const ellPts = (cx, cy, rx, ry, n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const ell = (cx, cy, rx, ry, c, o = {}) => piece(ellPts(cx, cy, rx, ry, o.n || Math.max(7, Math.round((rx + ry) / 4.5))), c, Object.assign({ step: 12 }, o));
  const rect = (x, y, w, h, c, o = {}) => piece([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o);
  const bit = { rim: false, amp: .7, step: 5 }; // 小さな部品
  const dot = (x, y, r = 3.8, c = SUMI) => piece(ellPts(x, y, r, r, 7), c, { rim: false, amp: .5, step: 4 });
  const line = (d, c, w = 4) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const face = (o = {}, y = -40, dx = 12) => {
    const lx = (o.look || 0) * 5, e = o.eyes || 'open', m = o.mouth || 'smile', my = y + 15;
    const soft = mode !== 'torn'; // 線の絵では、にっこり目と口を 曲線で描く
    const eye = x => e === 'happy' || e === 'closed' ? (soft ? line(`M${x - 6 + lx} ${y + (e === 'happy' ? 2 : -1)} q6 ${e === 'happy' ? -7 : 6} 12 0`, SUMI, 3.2) : rect(x - 6 + lx, y - 1.6, 12, 3.4, SUMI, bit)) : dot(x + lx, y, e === 'wide' ? 5.4 : 3.8);
    const mouth = m === 'none' ? '' : m === 'open' ? ell(lx, my + 1, 6.5, 6, RED, bit) : m === 'o' ? ell(lx, my + 1, 4.5, 5, RED, bit)
      : soft ? line(`M${-7 + lx} ${my - 2} q7 7 14 0`, RED, 3.2) : piece([[-8 + lx, my - 3], [8 + lx, my - 3], [4 + lx, my + 3], [-4 + lx, my + 3]], RED, bit);
    return eye(-dx) + eye(dx) + mouth;
  };
  // うで：まっすぐ下を 0 度として 外がわへ ひらく角度
  const DEG = { down: 14, out: 84, up: 152, wave: 126, clap: 40, pull: 80, fwd: 80, hug: 66 }; // pull：両うでを左へ（左むきで ひっぱる）。fwd：両うでを右へ
  const arm = (side, kind, c, hand, sx = 24, sy = -2, L = 42, w = 10) => {
    if (kind === 'none' || DEG[kind] === undefined) return '';
    const a = ((kind === 'pull' && side > 0) || (kind === 'fwd' && side < 0) ? -58 : DEG[kind]) * Math.PI / 180, dx = Math.sin(a) * side, dy = Math.cos(a), px = -dy, py = dx, x = sx * side;
    const pts = [[x - px * w, sy - py * w], [x + px * w, sy + py * w], [x + dx * L + px * w * 1.25, sy + dy * L + py * w * 1.25], [x + dx * L - px * w * 1.25, sy + dy * L - py * w * 1.25]];
    return `<g class="arm ${side < 0 ? 'armL' : 'armR'}">${piece(pts, c)}${ell(x + dx * (L + 4), sy + dy * (L + 4), 8, 8, hand, { rimw: 2.5, amp: 1 })}</g>`;
  };
  const arms = (o, c, hand, ...geo) => { const ar = Array.isArray(o.arms) ? o.arms : [o.arms || 'down', o.arms || 'down']; return arm(-1, ar[0], c, hand, ...geo) + arm(1, ar[1], c, hand, ...geo); };
  const KIMONO = { grandpa: ['#34506e', '#e0a82e'], grandma: ['#7d4f72', '#e0a82e'], momo: ['#d2452f', '#34506e'], baby: ['#f1a39a', null], girl: ['#e0655a', '#f0c040'] };
  const cap = [[-34, -40], [-31, -60], [-16, -73], [0, -76], [16, -73], [31, -60], [34, -40], [20, -53], [0, -57], [-20, -53]];
  function person(kind, o = {}) {
    const [c0, obi0] = KIMONO[kind] || KIMONO.grandpa, c = o.c || c0, obi = o.obi === undefined ? obi0 : o.obi, lx = (o.look || 0) * 5;
    const body = kind === 'baby' ? [[-22, -12], [22, -12], [32, 78], [-32, 78]] : [[-25, -12], [25, -12], [40, 78], [-40, 78]];
    let hair = '';
    if (kind === 'grandpa') hair = ell(-33, -38, 7, 11, '#b9b4ac', bit) + ell(33, -38, 7, 11, '#b9b4ac', bit) + ell(lx, -20, 14, 8, '#e9e4d8', bit);
    if (kind === 'grandma') hair = ell(0, -80, 13, 10, '#9a958d', { rimw: 3 }) + piece(cap, '#9a958d', { rim: false, amp: 1.2 });
    if (kind === 'momo') hair = rect(-5, -94, 10, 20, SUMI, bit) + ell(0, -96, 9, 8, SUMI, bit) + piece(cap, SUMI, { rim: false, amp: 1.2 }) + rect(-35, -61, 70, 9, PAPER, { rim: false, amp: 1 }) + piece([[32, -60], [52, -70], [55, -60], [36, -52]], PAPER, { rim: false, amp: 1 });
    if (kind === 'girl') hair = ell(-34, -54, 10, 10, SUMI, { rimw: 2.5, amp: 1 }) + ell(34, -54, 10, 10, SUMI, { rimw: 2.5, amp: 1 }) + piece(cap, SUMI, { rim: false, amp: 1.2 }) + ell(-34, -46, 4, 4, '#f0c040', bit) + ell(34, -46, 4, 4, '#f0c040', bit);
    if (kind === 'baby') hair = piece([[-4, -72], [5, -82], [10, -72], [3, -67]], SUMI, bit);
    const ft = o.feet || (kind === 'baby' ? SKIN : SUMI);
    return `${arms(o, c, SKIN)}${ell(-16, 84, 13, 6, ft, { rimw: 2.5, amp: 1 })}${ell(16, 84, 13, 6, ft, { rimw: 2.5, amp: 1 })}${piece(body, c)}`
      + (kind === 'baby' ? '' : piece([[-10, -13], [10, -13], [0, 8]], PAPER, bit)) + (obi ? rect(-33, 30, 66, 13, obi, { rim: false, amp: 1.2 }) : '') + (o.extra || '')
      + `${ell(0, -40, 33, 31, SKIN)}${hair}${face(o)}`
      // brow: 'mean' つりあがった まゆ（よくばりな人）、'sorry' さがった まゆ
      + (o.brow ? [-1, 1].map(k => piece([[k * 22 + lx, -52 + (o.brow === 'mean' ? -4 : 3)], [k * 6 + lx, -52 + (o.brow === 'mean' ? 3 : -3)], [k * 6 + lx, -48 + (o.brow === 'mean' ? 3 : -3)], [k * 22 + lx, -48 + (o.brow === 'mean' ? -4 : 3)]], SUMI, bit)).join('') : '');
  }
  function oni(o = {}) {
    const R = '#d2452f', Y = '#e0a82e';
    return `${arms(o, R, R, 30, -4, 44, 12)}${ell(-18, 84, 15, 7, R, { rimw: 2.5 })}${ell(18, 84, 15, 7, R, { rimw: 2.5 })}${piece([[-31, -14], [31, -14], [36, 52], [-36, 52]], R)}`
      + `${rect(-38, 44, 76, 32, Y, { rimw: 3 })}${[[-26, 46], [-4, 46], [18, 46]].map(([x, y]) => piece([[x, y], [x + 12, y], [x + 6, y + 22]], SUMI, bit)).join('')}`
      + `${piece([[-26, -66], [-16, -96], [-6, -68]], Y, { rimw: 3 })}${piece([[6, -68], [16, -96], [26, -66]], Y, { rimw: 3 })}${ell(0, -42, 38, 34, R)}`
      + `${piece([[-22, -70], [-12, -62], [-4, -74], [4, -62], [12, -74], [22, -62], [26, -74], [0, -84], [-26, -74]], SUMI, { rim: false, amp: 1.2 })}`
      + (o.mood === 'sorry'
        // あやまる顔：目をとじて、まゆを さげ、なみだ
        ? `${rect(-21, -44, 14, 3.6, SUMI, bit)}${rect(7, -44, 14, 3.6, SUMI, bit)}${piece([[-27, -52], [-7, -58], [-6, -53], [-26, -47]], SUMI, bit)}${piece([[27, -52], [7, -58], [6, -53], [26, -47]], SUMI, bit)}${ell(0, -22, 7, 5, SUMI, bit)}${piece([[-24, -38], [-20, -28], [-28, -28]], '#8fc7e8', bit)}${piece([[24, -38], [28, -28], [20, -28]], '#8fc7e8', bit)}`
        : `${ell(-14, -44, 9, 9, PAPER, bit)}${ell(14, -44, 9, 9, PAPER, bit)}${dot(-13, -43, 3.6)}${dot(13, -43, 3.6)}${piece([[-26, -60], [-6, -54], [-7, -49], [-27, -54]], SUMI, bit)}${piece([[26, -60], [6, -54], [7, -49], [27, -54]], SUMI, bit)}`
        + (o.mouth === 'open' ? `${ell(0, -22, 13, 9, SUMI, bit)}${piece([[-9, -28], [-3, -28], [-6, -19]], PAPER, bit)}${piece([[3, -28], [9, -28], [6, -19]], PAPER, bit)}` : o.mouth === 'smile' ? `${piece([[-12, -27], [12, -27], [7, -19], [-7, -19]], SUMI, bit)}${piece([[-9, -27], [-4, -27], [-6.5, -21]], PAPER, bit)}${piece([[4, -27], [9, -27], [6.5, -21]], PAPER, bit)}` : `${rect(-12, -25, 24, 5, SUMI, bit)}${piece([[-10, -25], [-4, -25], [-7, -33]], PAPER, bit)}${piece([[4, -25], [10, -25], [7, -33]], PAPER, bit)}`));
  }
  function animal(kind, o = {}) {
    const lx = (o.look || 0) * 4;
    if (kind === 'dog') { const W = '#fbf6ea', B = '#9a6b48';
      return `${piece([[24, 62], [46, 36], [54, 44], [34, 74]], B)}${arms(o, W, W, 20, 14, 38, 9)}${ell(-15, 84, 13, 6, W, { rimw: 2.5 })}${ell(15, 84, 13, 6, W, { rimw: 2.5 })}${ell(0, 46, 29, 40, W)}${rect(-19, 8, 38, 8, '#d2452f', { rim: false, amp: 1 })}`
        + `${ell(0, -22, 35, 31, W)}${piece([[-30, -46], [-47, -12], [-30, -2], [-20, -34]], B)}${piece([[30, -46], [47, -12], [30, -2], [20, -34]], B)}${ell(13 + lx, -27, 12, 13, '#c99a6a', bit)}`
        + `${face(Object.assign({}, o, { mouth: 'none' }), -27, 13)}${ell(lx, -12, 7, 5.5, SUMI, bit)}${o.mouth === 'open' ? ell(lx, -1, 6, 7, '#e0655a', bit) : ''}`; }
    if (kind === 'monkey') { const B = '#8a5a3a', T = '#edc79a';
      return `${line('M24 68 C58 70 64 30 46 26 C34 24 32 40 42 42', B, 8)}${arms(o, B, T, 22, 6, 42, 9)}${ell(-15, 84, 13, 6, B, { rimw: 2.5 })}${ell(15, 84, 13, 6, B, { rimw: 2.5 })}${ell(0, 44, 28, 40, B)}${ell(0, 50, 16, 24, T, bit)}`
        + `${ell(-35, -24, 11, 12, B, { rimw: 3 })}${ell(35, -24, 11, 12, B, { rimw: 3 })}${ell(-35, -24, 5.5, 6.5, T, bit)}${ell(35, -24, 5.5, 6.5, T, bit)}${ell(0, -24, 34, 31, B)}`
        + `${ell(-11, -30, 14, 13, T, bit)}${ell(11, -30, 14, 13, T, bit)}${ell(0, -15, 22, 15, T, bit)}${face(o, -29, 11)}`; }
    if (kind === 'bear') { const B = '#8a5a3a', T = '#e2c096';
      return `${arms(o, B, B, 24, 8, 40, 11)}${ell(-16, 84, 14, 7, B, { rimw: 2.5 })}${ell(16, 84, 14, 7, B, { rimw: 2.5 })}${ell(0, 44, 31, 41, B)}${ell(0, 50, 17, 24, T, bit)}`
        + `${ell(-27, -50, 12, 12, B, { rimw: 3 })}${ell(27, -50, 12, 12, B, { rimw: 3 })}${ell(-27, -50, 6, 6, T, bit)}${ell(27, -50, 6, 6, T, bit)}${ell(0, -24, 36, 32, B)}${ell(lx, -13, 15, 11, T, bit)}${face(Object.assign({}, o, { mouth: 'none' }), -30, 13)}${ell(lx, -17, 6, 4.5, SUMI, bit)}`; }
    if (kind === 'rabbit') { const W = '#fbf6ea', PK = '#f1a39a';
      return `${arms(o, W, W, 20, 12, 38, 9)}${ell(-14, 84, 13, 6, W, { rimw: 2.5 })}${ell(14, 84, 13, 6, W, { rimw: 2.5 })}${ell(0, 46, 27, 39, W)}`
        + `${piece([[-22, -36], [-28, -90], [-16, -98], [-6, -40]], W)}${piece([[22, -36], [28, -90], [16, -98], [6, -40]], W)}${piece([[-19, -46], [-23, -84], [-17, -88], [-11, -48]], PK, bit)}${piece([[19, -46], [23, -84], [17, -88], [11, -48]], PK, bit)}`
        + `${ell(0, -18, 31, 28, W)}${face(Object.assign({}, o, { mouth: 'none' }), -22, 12)}${ell(lx, -11, 4.5, 3.5, PK, bit)}${o.mouth === 'open' ? ell(lx, -2, 5.5, 6, RED, bit) : ''}`; }
    if (kind === 'elephant') { const E = '#8fa3bd', L = '#b9c6d8';
      return `${arms(o, E, E, 30, 8, 40, 12)}${ell(-18, 84, 16, 7, E, { rimw: 2.5 })}${ell(18, 84, 16, 7, E, { rimw: 2.5 })}${ell(0, 44, 37, 41, E)}`
        + `${ell(-42, -24, 23, 29, E)}${ell(42, -24, 23, 29, E)}${ell(-43, -24, 13, 18, L, bit)}${ell(43, -24, 13, 18, L, bit)}${ell(0, -24, 36, 32, E)}${face(Object.assign({}, o, { mouth: 'none' }), -30, 15)}${piece([[-9, -18], [9, -18], [11, 26], [0, 36], [-11, 26]], E, { rimw: 3 })}${rect(-8, 2, 16, 2.6, tint(E, -.2), bit)}${rect(-8, 14, 16, 2.6, tint(E, -.2), bit)}`; }
    if (kind === 'cat') { const O = o.c || '#e8964a', W = '#fbf6ea', D = tint(O, -.22);
      return `${line('M22 70 C52 74 60 44 50 28', O, 9)}${arms(o, O, W, 20, 12, 38, 9)}${ell(-14, 84, 13, 6, W, { rimw: 2.5 })}${ell(14, 84, 13, 6, W, { rimw: 2.5 })}${ell(0, 46, 27, 39, O)}${ell(0, 52, 15, 23, W, bit)}`
        + `${piece([[-32, -34], [-27, -64], [-8, -46]], O)}${piece([[32, -34], [27, -64], [8, -46]], O)}${piece([[-27, -40], [-25, -55], [-15, -46]], '#f1a39a', bit)}${piece([[27, -40], [25, -55], [15, -46]], '#f1a39a', bit)}${ell(0, -22, 35, 29, O)}`
        + `${rect(-2, -50, 4, 11, D, bit)}${rect(-11, -48, 4, 8, D, bit)}${rect(7, -48, 4, 8, D, bit)}${ell(lx, -9, 13, 9, W, bit)}${face(Object.assign({}, o, { mouth: 'none' }), -26, 13)}${piece([[-4 + lx, -14], [4 + lx, -14], [lx, -9]], '#f1a39a', bit)}${line(`M${-15 + lx} -9 L${-33 + lx} -12 M${15 + lx} -9 L${33 + lx} -12`, SUMI, 1.8)}${o.mouth === 'open' ? ell(lx, -3, 4, 4.5, RED, bit) : ''}`; }
    if (kind === 'pig') { const P = '#f4b2aa', D = '#e58a84', B = o.c || P;
      return `${line('M24 62 q18 -2 15 -15 q-3 -10 -11 -3', D, 5)}${arms(o, B, P, 20, 12, 38, 9)}${ell(-14, 84, 13, 6, P, { rimw: 2.5 })}${ell(14, 84, 13, 6, P, { rimw: 2.5 })}${ell(0, 46, 28, 39, B)}`
        + `${piece([[-30, -38], [-36, -62], [-10, -50]], D)}${piece([[30, -38], [36, -62], [10, -50]], D)}${ell(0, -22, 37, 31, P)}${face(Object.assign({}, o, { mouth: 'none' }), -30, 15)}${ell(lx, -14, 14, 10, D, bit)}${dot(-5 + lx, -14, 2.4)}${dot(5 + lx, -14, 2.4)}${o.mouth === 'open' ? ell(lx, 1, 5, 4.5, RED, bit) : ''}`; }
    if (kind === 'wolf') { const G = o.c || '#6b7280', L = '#dcd8cf', sx = lx * 2.4;
      return `${piece([[20, 58], [54, 28], [66, 50], [40, 80]], G)}${arms(o, G, G, 24, 8, 42, 10)}${ell(-16, 84, 14, 7, G, { rimw: 2.5 })}${ell(16, 84, 14, 7, G, { rimw: 2.5 })}${ell(0, 44, 29, 41, G)}${ell(0, 52, 15, 24, L, bit)}`
        + `${piece([[-33, -36], [-31, -76], [-8, -50]], G)}${piece([[33, -36], [31, -76], [8, -50]], G)}${ell(0, -24, 37, 31, G)}${ell(sx, -11, 21, 14, L, bit)}${face(Object.assign({}, o, { mouth: 'none' }), -32, 14)}`
        + `${piece([[-25, -44], [-7, -39], [-8, -35], [-26, -39]], SUMI, bit)}${piece([[25, -44], [7, -39], [8, -35], [26, -39]], SUMI, bit)}${ell(sx, -19, 7, 5, SUMI, bit)}`
        + (o.mouth === 'puff' || o.mouth === 'o' ? ell(sx + (o.look || 0) * 6, -6, 5, 5.5, RED, bit) : o.mouth === 'open' ? `${ell(sx, -5, 9, 6, RED, bit)}${piece([[sx - 6, -10], [sx - 1, -10], [sx - 3.5, -4]], PAPER, bit)}${piece([[sx + 1, -10], [sx + 6, -10], [sx + 3.5, -4]], PAPER, bit)}` : line(`M${sx - 7} -6 q7 5 14 0`, SUMI, 2.6)); }
    // mouse
    const G = '#98948c', PK = '#f1a39a';
    return `${line('M20 70 C44 74 52 56 44 46', G, 4)}${arms(o, G, PK, 18, 16, 34, 8)}${ell(-12, 85, 11, 5, PK, { rimw: 2.5 })}${ell(12, 85, 11, 5, PK, { rimw: 2.5 })}${ell(0, 48, 24, 36, G)}${ell(0, 54, 13, 22, '#e9e4d8', bit)}`
      + `${ell(-27, -42, 18, 18, G)}${ell(27, -42, 18, 18, G)}${ell(-27, -42, 10, 10, PK, bit)}${ell(27, -42, 10, 10, PK, bit)}${ell(0, -16, 31, 27, G)}`
      + `${face(Object.assign({}, o, { mouth: 'none' }), -20, 11)}${ell(lx, -8, 5, 4, PK, bit)}${line(`M${-9 + lx} -6 L${-27 + lx} -8 M${9 + lx} -6 L${27 + lx} -8`, SUMI, 1.8)}${o.mouth === 'open' ? ell(lx, 0, 4, 4.5, RED, bit) : ''}`;
  }
  // きじ（左むき）
  const bird = () => `${line('M-6 20 V40 M10 20 V40', '#9a6b48', 4)}${piece([[26, -8], [108, -40], [112, -30], [34, 10]], '#c98b3c')}${piece([[30, 4], [98, -8], [100, 2], [32, 16]], '#9a6b48')}${[[56, -22], [76, -30], [94, -37]].map(([x, y]) => rect(x, y, 5, 14, SUMI, bit)).join('')}`
    + `${ell(0, 0, 38, 24, '#2f6b4f')}${piece([[-10, -10], [24, -14], [32, 6], [-2, 12]], '#9a6b48', { rimw: 3 })}${ell(-34, -22, 15, 14, '#34506e')}${rect(-34, -10, 14, 4.5, PAPER, bit)}${ell(-39, -24, 8, 7, '#d2452f', bit)}${piece([[-47, -27], [-63, -21], [-47, -16]], '#e0a82e', { rimw: 2.5, amp: 1 })}${dot(-38, -25, 2.6, PAPER)}${dot(-38, -25, 1.5)}`;
  const peach = () => `${piece([[0, -44], [26, -50], [50, -28], [53, 6], [34, 40], [0, 56], [-34, 40], [-53, 6], [-50, -28], [-26, -50]], '#f1a39a', { step: 12 })}${piece([[-3, -42], [4, -42], [9, 40], [2, 46]], '#e07f78', { rim: false, amp: 1.4 })}${piece([[0, -46], [-30, -66], [-36, -50]], '#5f8a4a', { rimw: 3 })}${piece([[0, -46], [30, -64], [34, -48]], '#7f9a56', { rimw: 3 })}`;
  const onigiri = (o = {}) => `${piece([[0, -46], [20, -22], [46, 30], [34, 40], [-34, 40], [-46, 30], [-20, -22]], '#fbf6ea', { step: 11 })}${rect(-17, 10, 34, 30, SUMI, { rim: false, amp: 1.2 })}${o.face ? face(Object.assign({ mouth: 'o' }, o), -8, 10) : ''}`;
  const tree = (c = '#5f8a4a') => `${piece([[-9, 0], [7, 0], [10, 78], [-12, 78]], '#7a5236')}${ell(0, -18, 46, 44, c, { n: 16 })}${[[-16, -30], [14, -8], [-6, 6], [20, -36]].map(([x, y]) => piece([[x, y], [x + 9, y - 3], [x + 6, y + 5]], tint(c, -.2), bit)).join('')}`;
  const pine = () => `${piece([[-8, 82], [8, 82], [2, 20], [16, -40], [4, -44], [-10, 16]], '#7a5236')}${[[18, -52, 44, 15], [-28, -20, 34, 13], [26, -6, 30, 12], [-6, -76, 30, 12]].map(([x, y, rx, ry]) => ell(x, y, rx, ry, '#3f6b4a', { n: 12 })).join('')}`;
  const lantern = (x, y) => `${line(`M${x} ${y - 50} V${y - 22}`, SUMI, 3)}<circle cx="${x}" cy="${y}" r="42" fill="#f4d164" opacity=".2"/>${piece([[x - 15, y - 24], [x + 15, y - 24], [x + 20, y - 8], [x + 20, y + 10], [x + 15, y + 24], [x - 15, y + 24], [x - 20, y + 10], [x - 20, y - 8]], '#ee9a4e', { rimw: 3 })}${rect(x - 20, y - 6, 40, 3.5, '#d9722e', bit)}${rect(x - 20, y + 6, 40, 3.5, '#d9722e', bit)}`;
  const chest = () => `${rect(-58, -16, 116, 60, '#9a6b48')}${piece([[-62, -16], [-54, -44], [54, -44], [62, -16]], '#7a5236')}${rect(-38, -44, 9, 88, '#e0a82e', { rim: false, amp: 1 })}${rect(30, -44, 9, 88, '#e0a82e', { rim: false, amp: 1 })}${[[-22, -52], [0, -58], [22, -52], [-10, -64], [12, -66]].map(([x, y]) => ell(x, y, 11, 7, '#f0c040', { rimw: 2.5, amp: 1 })).join('')}`;
  const chick = (o = {}) => { const Yc = '#f0c040';
    return `${piece([[-30, 0], [-44, 14], [-30, 22]], '#e0a82e', { rimw: 2.5 })}${piece([[30, 0], [44, 14], [30, 22]], '#e0a82e', { rimw: 2.5 })}${ell(0, 4, 34, 37, Yc)}${piece([[-3, -32], [2, -44], [8, -32]], Yc, { rimw: 2.5, amp: 1 })}${face(Object.assign({}, o, { mouth: 'none' }), -10, 12)}${piece([[-7, -4], [7, -4], [0, 7]], '#e8752e', bit)}`; };
  // かえる（すわった形。足もとは y=88）
  const frog = (o = {}) => { const G = o.c || '#7fae5a', D = tint(G, -.18);
    return `${ell(-40, 70, 22, 14, D)}${ell(40, 70, 22, 14, D)}${ell(0, 52, 42, 34, G)}${ell(0, 60, 24, 22, '#e6edc0', bit)}${ell(-18, 82, 10, 6, G, { rimw: 2.5 })}${ell(18, 82, 10, 6, G, { rimw: 2.5 })}`
      + `${ell(-22, -18, 15, 15, G)}${ell(22, -18, 15, 15, G)}${ell(0, 8, 44, 30, G)}${ell(-22, -19, 8.5, 8.5, PAPER, bit)}${ell(22, -19, 8.5, 8.5, PAPER, bit)}`
      + (o.eyes === 'happy' ? line('M-28 -17 q6 -7 12 0 M16 -17 q6 -7 12 0', SUMI, 3.2) : dot(-22, -19, 4) + dot(22, -19, 4)) + line('M-22 12 q22 16 44 0', SUMI, 3.2); };
  // くも：ひとつながりの もこもこ
  const cloud = (c = '#fbf6ea') => piece([[-56, 14], [-62, -4], [-44, -18], [-30, -14], [-18, -34], [6, -38], [22, -24], [40, -26], [58, -10], [56, 12], [30, 20], [-30, 20]], c, { step: 14 });
  const heart = (c = '#e0655a') => piece([[0, 34], [-30, 6], [-36, -14], [-24, -30], [-8, -28], [0, -16], [8, -28], [24, -30], [36, -14], [30, 6]], c, { step: 14 });
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const moon = (o = {}) => `${piece([...arc(0, 0, 54, 60, 300, 14), ...arc(26, 0, 46, 270, 90, 10)], o.c || '#f3e3a0', { step: 14 })}${o.face ? `${rect(-34, -10, 13, 3.4, SUMI, bit)}${piece([[-30, 16], [-16, 18], [-20, 23], [-28, 22]], RED, bit)}` : ''}`;
  const star = (r = 14, c = '#f3e3a0', o = {}) => piece(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; return [Math.cos(a) * q, Math.sin(a) * q]; }), c, Object.assign({ rimw: 2, amp: .8, step: 30, sharp: true }, o));
  const sun = (c = '#e8752e') => `${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, x = Math.cos(a), y = Math.sin(a), px = -y, py = x; return piece([[x * 56 + px * 8, y * 56 + py * 8], [x * 84, y * 84], [x * 56 - px * 8, y * 56 - py * 8]], '#f0a03a', { rimw: 2.5, amp: 1 }); }).join('')}${ell(0, 0, 46, 46, c, { n: 16 })}`;
  // ねている子：ふとんから 顔だけ。.sl が 顔
  const futon = (o = {}) => `${rect(-104, 14, 208, 34, '#fbf6ea')}${ell(-70, 6, 30, 14, '#fbf6ea', { rimw: 3 })}<g class="ch sl">${ell(-66, -8, 27, 25, SKIN)}${piece([[-70, -34], [-61, -42], [-57, -32]], SUMI, bit)}${rect(-80, -10, 11, 3.2, SUMI, bit)}${rect(-60, -10, 11, 3.2, SUMI, bit)}${ell(-66, 2, 3.5, 3, RED, bit)}</g>${piece([[-44, -14], [100, -18], [108, 40], [-48, 42]], o.c || '#6f8fc0')}${[[-16, 4], [22, 20], [58, 2], [84, 26], [-28, 28]].map(([x, y]) => ell(x, y, 6, 6, '#fbf6ea', bit)).join('')}`;
  return { PAPER, SUMI, SKIN, RED, piece, ell, rect, dot, line, face, person, oni, animal, frog, cloud, heart, bird, peach, onigiri, tree, pine, lantern, chest, chick, moon, star, sun, futon };
};
const C = figures('torn'), S = figures('line'), F = figures('flat');
// かげえの本（kage）でも色を残す物
const kabu = (...a) => `<g class="col">${kabu__(...a)}</g>`;
const sun = (...a) => `<g class="col">${sun__(...a)}</g>`;
window.K = { at, eyes, mouth, cheeks, arms, animal, person, chick, bird, turtle, frog, fish, ant,
  sun, moon, star, cloud, tree, flower, apple, banana, strawberry, bread, onigiri, peach, kabu, ball, balloon, car, bush, box, lid, hole, mountain,
  shirt, cup, bowl, shoe, toothbrush, drop, heart, drum, bed, blanket, inBed, plate, lamp, door, shower, popcorn, house, sparkle, zzz,
  C, S, F, ground, hills, water, waves, floor, clouds, tufts, far, tint, mix, edge, ink, tube, miniTree, shade, shadow, eye1, fence, birds, farHouse, farTrees, mtns, pine, windowFrame, picture, rug, furrows, backdrop, isRoom, INK };
})();
