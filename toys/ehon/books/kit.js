// えほんの絵の部品（どの画風でも同じ形を使い、線・質感・色は画風ごとの CSS と色セットで変える）
// 座標は 400x400 の絵の中。人物・動物は原点が体の中心で、高さおよそ -105（耳の先）〜 +95（足）。
// クラス: o = ふちどり線つきの面（線は画風の CSS で決まる）、f = 目などの塗り、fl = 顔の線、ck = ほっぺ
(function () {
"use strict";
const INK = 'var(--ink)';

// 位置をきめる外側の g と、動かす・質感をつける内側の g（.ch）
function at(inner, x, y, s = 1, o = {}) {
  const flip = o.flip ? ' scale(-1 1)' : '';
  return `<g transform="translate(${x} ${y}) scale(${s})${flip}"><g class="ch ${o.cls || ''}"${o.id ? ` id="${o.id}"` : ''}${o.style ? ` style="${o.style}"` : ''}>${inner}</g></g>`;
}

// ---------- かお ----------
function eyes(y, dx, kind = 'open', r = 6) {
  if (kind === 'closed') return `<path class="fl" d="M${-dx - 8} ${y} q8 7 16 0 M${dx - 8} ${y} q8 7 16 0"/>`;
  if (kind === 'happy') return `<path class="fl" d="M${-dx - 8} ${y + 3} q8 -9 16 0 M${dx - 8} ${y + 3} q8 -9 16 0"/>`;
  if (kind === 'wide') return `<circle class="f" cx="${-dx}" cy="${y}" r="${r + 2}"/><circle class="f" cx="${dx}" cy="${y}" r="${r + 2}"/><circle cx="${-dx + 2}" cy="${y - 3}" r="2.5" fill="#fff"/><circle cx="${dx + 2}" cy="${y - 3}" r="2.5" fill="#fff"/>`;
  const h = (r * .38).toFixed(1);
  return `<ellipse class="f" cx="${-dx}" cy="${y}" rx="${r}" ry="${r * 1.12}"/><ellipse class="f" cx="${dx}" cy="${y}" rx="${r}" ry="${r * 1.12}"/><circle class="hl" cx="${-dx + r * .35}" cy="${y - r * .4}" r="${h}"/><circle class="hl" cx="${dx + r * .35}" cy="${y - r * .4}" r="${h}"/>`;
}
const eye1 = (x, y, kind, r) => `<g transform="translate(${x} 0)">${eyes(y, 0, kind, r)}</g>`;
// 陰影：同じ形にグラデーションを重ねて、左上から光が当たったような丸みを出す
const shade = (svg) => svg.replace(/class="o( [^"]*)?"/, 'class="shd"').replace(/fill="[^"]*"/, 'fill="url(#sh)"');
// 足もとの影
const shadow = (y = 94, rx = 48) => `<ellipse class="gsh" cx="0" cy="${y}" rx="${rx}" ry="${(rx * .18).toFixed(1)}"/>`;
function mouth(y, kind = 'smile', w = 10) {
  if (kind === 'open') return `<path class="o" d="M${-w} ${y} Q0 ${y + w * 1.8} ${w} ${y} Z" fill="#c9595a"/>`;
  if (kind === 'o') return `<ellipse class="o" cx="0" cy="${y + 4}" rx="${w * .5}" ry="${w * .65}" fill="#c9595a"/>`;
  if (kind === 'puff') return `<circle class="o" cx="0" cy="${y + 4}" r="${w * .45}" fill="#c9595a"/>`;
  if (kind === 'none') return '';
  return `<path class="fl" d="M${-w} ${y} Q0 ${y + w} ${w} ${y}"/>`;
}
const cheeks = (y, dx, r = 8) => `<circle class="ck" cx="${-dx}" cy="${y}" r="${r}"/><circle class="ck" cx="${dx}" cy="${y}" r="${r}"/>`;

// 腕：肩の点を中心に回せるよう、g.arm の原点を肩に置く
const ARM = {
  down: 'M0 0 Q-6 24 -4 46',
  up: 'M0 0 Q-14 -22 -24 -50',
  clap: 'M0 0 Q18 18 34 6',
  wave: 'M0 0 Q-24 -10 -30 -44',
  out: 'M0 0 Q-24 6 -46 2',
  hug: 'M0 0 Q14 24 30 22',
  pull: 'M0 0 Q20 2 42 -4',
};
function arms(kind, c, sx = 34, sy = 6, w = 15, hand) {
  if (!kind || kind === 'none') return '';
  const [l, r] = Array.isArray(kind) ? kind : [kind, kind];
  const end = k => ARM[k].trim().split(/[ ,QML]+/).filter(Boolean).slice(-2).map(Number);
  const one = (k, side) => { const [ex, ey] = end(k); return `<g transform="translate(${side * sx} ${sy}) scale(${-side} 1)"><g class="arm arm${side > 0 ? 'R' : 'L'}"><path class="o" d="${ARM[k]}" fill="none" stroke-width="${w}" style="stroke-width:calc(${w}px + var(--lw)*2)"/><path d="${ARM[k]}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><circle class="o" cx="${ex}" cy="${ey}" r="${(w * .62).toFixed(1)}" fill="${hand || c}"/></g></g>`; };
  return one(l, -1) + one(r, 1);
}

// ---------- どうぶつ ----------
// kind: bear dog cat mouse pig wolf monkey rabbit lion sheep elephant fox
function animal(kind, o = {}) {
  const c = o.c || ({ bear: '#a87a55', dog: '#e3c49a', cat: '#e2ae6c', mouse: '#b9b3ad', pig: '#f0b8b0', wolf: '#8f939c', monkey: '#a8784f', rabbit: '#f3ede2', lion: '#e6b45a', sheep: '#f6f0e2', elephant: '#a9b6c6', fox: '#e08c4a' })[kind];
  const c2 = o.c2 || ({ bear: '#e8cfae', dog: '#9c7652', cat: '#f6e3c6', mouse: '#f2b8b6', pig: '#e59a94', wolf: '#d9dbe0', monkey: '#f0d2b0', rabbit: '#f2b8be', lion: '#b9763a', sheep: '#5a4a44', elephant: '#c9d3df', fox: '#fbefe0' })[kind];
  const E = o.eyes || 'open', M = o.mouth || 'smile';
  const small = kind === 'mouse';
  let back = '', ears = '', face = '', front = '';
  const hy = -38, hr = small ? 40 : 46; // あたまの中心と半径
  if (kind === 'bear') ears = `<circle class="o" cx="-34" cy="${hy - 34}" r="16" fill="${c}"/><circle class="o" cx="34" cy="${hy - 34}" r="16" fill="${c}"/><circle cx="-34" cy="${hy - 34}" r="8" fill="${c2}"/><circle cx="34" cy="${hy - 34}" r="8" fill="${c2}"/>`;
  if (kind === 'mouse') ears = `<circle class="o" cx="-36" cy="${hy - 30}" r="24" fill="${c}"/><circle class="o" cx="36" cy="${hy - 30}" r="24" fill="${c}"/><circle cx="-36" cy="${hy - 30}" r="13" fill="${c2}"/><circle cx="36" cy="${hy - 30}" r="13" fill="${c2}"/>`;
  if (kind === 'cat' || kind === 'fox' || kind === 'wolf') { const t = kind === 'cat' ? 0 : 14; ears = `<path class="o" d="M-40 ${hy - 18} L${-36 - t * .3} ${hy - 64 - t} L-10 ${hy - 40} Z M40 ${hy - 18} L${36 + t * .3} ${hy - 64 - t} L10 ${hy - 40} Z" fill="${c}"/><path d="M-34 ${hy - 26} L${-33 - t * .3} ${hy - 52 - t} L-18 ${hy - 38} Z M34 ${hy - 26} L${33 + t * .3} ${hy - 52 - t} L18 ${hy - 38} Z" fill="${kind === 'cat' ? '#f3c4c0' : '#4a3a34'}" opacity=".8"/>`; }
  if (kind === 'pig') ears = `<path class="o" d="M-38 ${hy - 22} L-40 ${hy - 54} L-14 ${hy - 40} Z M38 ${hy - 22} L40 ${hy - 54} L14 ${hy - 40} Z" fill="${c}"/>`;
  if (kind === 'rabbit') ears = `<g class="ears"><ellipse class="o" cx="-18" cy="${hy - 62}" rx="13" ry="38" fill="${c}"/><ellipse class="o" cx="18" cy="${hy - 62}" rx="13" ry="38" fill="${c}"/><ellipse cx="-18" cy="${hy - 60}" rx="6" ry="27" fill="${c2}"/><ellipse cx="18" cy="${hy - 60}" rx="6" ry="27" fill="${c2}"/></g>`;
  if (kind === 'dog') front = `<path class="o" d="M-40 ${hy - 26} Q-66 ${hy - 10} -56 ${hy + 26} Q-38 ${hy + 20} -34 ${hy - 6} Z M40 ${hy - 26} Q66 ${hy - 10} 56 ${hy + 26} Q38 ${hy + 20} 34 ${hy - 6} Z" fill="${c2}"/>`;
  if (kind === 'monkey') ears = `<circle class="o" cx="-48" cy="${hy}" r="16" fill="${c}"/><circle class="o" cx="48" cy="${hy}" r="16" fill="${c}"/><circle cx="-48" cy="${hy}" r="8" fill="${c2}"/><circle cx="48" cy="${hy}" r="8" fill="${c2}"/>`;
  if (kind === 'elephant') ears = `<ellipse class="o" cx="-50" cy="${hy + 4}" rx="30" ry="38" fill="${c}"/><ellipse class="o" cx="50" cy="${hy + 4}" rx="30" ry="38" fill="${c}"/><ellipse cx="-50" cy="${hy + 6}" rx="18" ry="25" fill="${c2}"/><ellipse cx="50" cy="${hy + 6}" rx="18" ry="25" fill="${c2}"/>`;
  if (kind === 'lion') back = `<g class="mane">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle class="o" cx="${(Math.cos(a) * 50).toFixed(1)}" cy="${(hy + Math.sin(a) * 50).toFixed(1)}" r="20" fill="${c2}"/>`; }).join('')}</g><circle cx="0" cy="${hy}" r="52" fill="${c2}"/>`;
  if (kind === 'sheep') back = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return `<circle class="o" cx="${(Math.cos(a) * 44).toFixed(1)}" cy="${(hy + Math.sin(a) * 42).toFixed(1)}" r="18" fill="${c}"/>`; }).join('') + `<circle cx="0" cy="${hy}" r="44" fill="${c}"/>`;
  const headFill = kind === 'sheep' ? c2 : c;
  const headR = kind === 'sheep' ? 30 : hr;
  const ey = hy - (kind === 'sheep' ? 4 : 6), edx = kind === 'sheep' ? 12 : 17;
  // 顔
  let snout = '';
  if (kind === 'bear') snout = `<ellipse cx="0" cy="${hy + 16}" rx="20" ry="15" fill="${c2}"/><ellipse class="f" cx="0" cy="${hy + 9}" rx="7" ry="5"/>`;
  if (kind === 'dog') snout = `<ellipse class="f" cx="0" cy="${hy + 10}" rx="9" ry="6"/>`;
  if (kind === 'cat' || kind === 'mouse') snout = `<path d="M-5 ${hy + 8} L5 ${hy + 8} L0 ${hy + 13} Z" fill="#d48e90"/><path class="fl" style="stroke-width:2.5" d="M-22 ${hy + 10} H-48 M-22 ${hy + 16} L-46 ${hy + 22} M22 ${hy + 10} H48 M22 ${hy + 16} L46 ${hy + 22}"/>`;
  if (kind === 'pig') snout = `<ellipse class="o" cx="0" cy="${hy + 14}" rx="17" ry="12" fill="${c2}"/><ellipse class="f" cx="-6" cy="${hy + 14}" rx="3" ry="4"/><ellipse class="f" cx="6" cy="${hy + 14}" rx="3" ry="4"/>`;
  if (kind === 'wolf' || kind === 'fox') snout = `<path d="M-22 ${hy + 2} Q0 ${hy + 40} 22 ${hy + 2} Q0 ${hy + 12} -22 ${hy + 2}Z" fill="${c2}"/><ellipse class="f" cx="0" cy="${hy + 18}" rx="7" ry="5"/>`;
  if (kind === 'monkey') snout = `<path d="M0 ${hy - 20} Q-12 ${hy - 36} -26 ${hy - 22} Q-36 ${hy} -24 ${hy + 18} Q0 ${hy + 36} 24 ${hy + 18} Q36 ${hy} 26 ${hy - 22} Q12 ${hy - 36} 0 ${hy - 20}Z" fill="${c2}"/>`;
  if (kind === 'rabbit') snout = `<ellipse cx="0" cy="${hy + 8}" rx="5" ry="4" fill="#d48e90"/>`;
  if (kind === 'lion') snout = `<ellipse cx="0" cy="${hy + 14}" rx="18" ry="12" fill="#f4dca8"/><ellipse class="f" cx="0" cy="${hy + 8}" rx="7" ry="5"/>`;
  if (kind === 'elephant') snout = `<path class="o trunk" d="M-10 ${hy + 4} Q-12 ${hy + 40} 4 ${hy + 56} Q14 ${hy + 62} 18 ${hy + 52} Q4 ${hy + 40} 10 ${hy + 4} Z" fill="${c}"/>`;
  face = snout + eyes(ey, edx, E, kind === 'mouse' ? 5 : 6) + cheeks(hy + 14, kind === 'sheep' ? 20 : 30, kind === 'sheep' ? 5 : 8)
    + (kind === 'elephant' ? '' : mouth(hy + (kind === 'wolf' || kind === 'fox' ? 24 : kind === 'pig' ? 28 : 20), M, kind === 'mouse' ? 7 : 9));
  const body = kind === 'sheep'
    ? Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2; return `<circle class="o" cx="${(Math.cos(a) * 36).toFixed(1)}" cy="${(40 + Math.sin(a) * 36).toFixed(1)}" r="20" fill="${c}"/>`; }).join('') + `<circle cx="0" cy="40" r="38" fill="${c}"/>`
    : `<ellipse class="o" cx="0" cy="40" rx="${small ? 34 : 42}" ry="${small ? 40 : 48}" fill="${c}"/>` + (o.belly === false ? '' : `<ellipse cx="0" cy="48" rx="${small ? 20 : 26}" ry="${small ? 26 : 32}" fill="${kind === 'pig' || kind === 'rabbit' || kind === 'sheep' ? '#fff' : c2}" opacity="${kind === 'pig' || kind === 'rabbit' ? .35 : .55}"/>`);
  const tail = ({ cat: `<path class="o tail" d="M34 66 Q76 64 70 20" fill="none" stroke-width="10" style="stroke-width:calc(10px + var(--lw)*2)"/><path class="tail" d="M34 66 Q76 64 70 20" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`,
    dog: `<path class="tail" d="M36 60 Q66 50 64 22" fill="none" stroke="${c2}" stroke-width="11" stroke-linecap="round"/>`,
    pig: `<path class="fl tail" d="M40 60 q14 -4 10 -12 q-6 -6 -8 4 q2 10 14 4"/>`,
    rabbit: `<circle class="o" cx="38" cy="70" r="12" fill="#fff"/>`,
    fox: `<path class="o" d="M30 70 Q86 80 80 20 Q66 46 30 52Z" fill="${c}"/><path d="M80 20 Q78 34 70 40 Q76 28 80 20Z" fill="#fff"/>`,
    wolf: `<path class="o" d="M30 70 Q80 76 76 30 Q62 50 30 54Z" fill="${c}"/>`,
    mouse: `<path class="fl" d="M30 70 Q70 86 76 50"/>`,
    monkey: `<path class="fl" style="stroke-width:7;stroke:${c}" d="M34 66 Q80 70 66 30 Q60 18 52 28"/>`,
    lion: `<path class="fl" style="stroke-width:6;stroke:${c}" d="M36 70 Q74 70 72 36"/><circle cx="72" cy="34" r="8" fill="${c2}"/>`,
  })[kind] || '';
  const feet = `<ellipse class="o" cx="-20" cy="86" rx="16" ry="10" fill="${kind === 'sheep' ? c2 : c}"/><ellipse class="o" cx="20" cy="86" rx="16" ry="10" fill="${kind === 'sheep' ? c2 : c}"/>`;
  const headSvg = `<circle class="o" cx="0" cy="${hy}" r="${headR}" fill="${headFill}"/>`;
  const bodyShade = kind === 'sheep' ? '' : shade(`<ellipse class="o" cx="0" cy="40" rx="${small ? 34 : 42}" ry="${small ? 40 : 48}" fill="x"/>`);
  return `${o.shadow === false ? '' : shadow()}${tail}${back}${feet}${body}${bodyShade}${arms(o.arms === undefined ? 'down' : o.arms, kind === 'sheep' ? c2 : c)}${ears}${headSvg}${shade(headSvg)}${front}${face}${o.extra || ''}`;
}

// ---------- ひと ----------
// kind: grandpa grandma girl boy baby oni
function person(kind, o = {}) {
  const skin = o.skin || (kind === 'oni' ? '#d9655a' : '#f4d3b5');
  const cloth = o.c || ({ grandpa: '#6f8fae', grandma: '#b58aa6', girl: '#e0846f', boy: '#6e9c68', baby: '#f0d36a', oni: '#e8c25a' })[kind];
  const E = o.eyes || 'open', M = o.mouth || 'smile';
  const hy = -40;
  let hairB = '', hairF = '', extra = '';
  if (kind === 'grandpa') { hairF = `<path class="o" d="M-44 ${hy + 2} Q-50 ${hy - 26} -34 ${hy - 20} Q-30 ${hy + 4} -40 ${hy + 14}Z M44 ${hy + 2} Q50 ${hy - 26} 34 ${hy - 20} Q30 ${hy + 4} 40 ${hy + 14}Z" fill="#f2efe8"/><path class="o" d="M-24 ${hy + 22} Q0 ${hy + 62} 24 ${hy + 22} Q0 ${hy + 32} -24 ${hy + 22}Z" fill="#f2efe8"/>`; }
  if (kind === 'grandma') { hairB = `<circle class="o" cx="0" cy="${hy - 50}" r="18" fill="#d8d4cc"/>`; hairF = `<path class="o" d="M-46 ${hy + 6} Q-50 ${hy - 46} 0 ${hy - 46} Q50 ${hy - 46} 46 ${hy + 6} Q36 ${hy - 24} 0 ${hy - 26} Q-36 ${hy - 24} -46 ${hy + 6}Z" fill="#d8d4cc"/>`; }
  if (kind === 'girl') { hairB = `<path class="o" d="M-50 ${hy + 30} Q-58 ${hy - 50} 0 ${hy - 50} Q58 ${hy - 50} 50 ${hy + 30} Z" fill="#5a3e2e"/>`; hairF = `<path d="M-44 ${hy - 2} Q-40 ${hy - 46} 0 ${hy - 46} Q40 ${hy - 46} 44 ${hy - 2} Q20 ${hy - 26} 4 ${hy - 20} Q-20 ${hy - 26} -44 ${hy - 2}Z" fill="#5a3e2e"/><circle class="o" cx="30" cy="${hy - 38}" r="9" fill="#e0846f"/>`; }
  if (kind === 'boy') hairF = `<path class="o" d="M-46 ${hy - 2} Q-48 ${hy - 50} 0 ${hy - 50} Q48 ${hy - 50} 46 ${hy - 2} Q34 ${hy - 24} 10 ${hy - 22} L0 ${hy - 30} L-8 ${hy - 22} Q-34 ${hy - 24} -46 ${hy - 2}Z" fill="#3e2e26"/>`;
  if (kind === 'baby') hairF = `<path class="fl" d="M-4 ${hy - 44} q6 -12 14 -4"/>`;
  if (kind === 'oni') { hairF = `<path class="o" d="M-46 ${hy - 4} Q-44 ${hy - 50} 0 ${hy - 48} Q44 ${hy - 50} 46 ${hy - 4} Q30 ${hy - 26} 0 ${hy - 24} Q-30 ${hy - 26} -46 ${hy - 4}Z" fill="#3e3a3a"/><path class="o" d="M-22 ${hy - 40} L-16 ${hy - 72} L-6 ${hy - 44} Z M22 ${hy - 40} L16 ${hy - 72} L6 ${hy - 44} Z" fill="#f2e6c8"/>`; }
  const bodyD = kind === 'baby'
    ? `<ellipse class="o" cx="0" cy="40" rx="38" ry="44" fill="${cloth}"/>`
    : `<path class="o" d="M-30 0 Q-44 50 -46 84 H46 Q44 50 30 0 Z" fill="${cloth}"/>` + (kind === 'oni'
      ? `<path d="M-44 54 H44 L46 84 H-46Z" fill="${cloth}"/><g fill="#3e3a3a"><path d="M-30 58 l6 22 l6 -22z M-4 58 l6 22 l6 -22z M22 58 l6 22 l6 -22z"/></g><path d="M-30 0 Q-38 30 -44 54 H44 Q38 30 30 0Z" fill="${skin}"/>`
      : `<path class="fl" style="stroke-width:3;opacity:.5" d="M-16 2 L0 30 L16 2"/><rect x="-40" y="44" width="80" height="10" fill="${o.obi || '#e9d6a7'}" opacity=".9"/>`);
  const feet = `<ellipse class="o" cx="-18" cy="88" rx="14" ry="8" fill="${kind === 'oni' ? skin : '#7a5a44'}"/><ellipse class="o" cx="18" cy="88" rx="14" ry="8" fill="${kind === 'oni' ? skin : '#7a5a44'}"/>`;
  if (kind === 'oni') extra = `<path d="M-8 ${hy + 24} l3 6 l3 -6 M2 ${hy + 24} l3 6 l3 -6" fill="#fff"/>`;
  const head = `${hairB}<circle class="o" cx="0" cy="${hy}" r="${kind === 'baby' ? 44 : 42}" fill="${skin}"/>`;
  const face = eyes(hy - 2, 15, E, 5.5) + cheeks(hy + 14, 26, 8) + mouth(hy + 18, M, 9) + (kind === 'grandpa' ? `<path class="fl" style="stroke-width:3" d="M-24 ${hy - 16} h14 M10 ${hy - 16} h14"/>` : '');
  const headShade = shade(`<circle class="o" cx="0" cy="${hy}" r="${kind === 'baby' ? 44 : 42}" fill="x"/>`);
  const bodyShade = shade(kind === 'baby' ? `<ellipse class="o" cx="0" cy="40" rx="38" ry="44" fill="x"/>` : `<path class="o" d="M-30 0 Q-44 50 -46 84 H46 Q44 50 30 0 Z" fill="x"/>`);
  return `${o.shadow === false ? '' : shadow(94, 44)}${feet}${bodyD}${bodyShade}${arms(o.arms === undefined ? 'down' : o.arms, cloth, 30, 8, 13, skin)}${head}${headShade}${face}${hairF}${extra}${o.extra || ''}`;
}

// ---------- ほかの いきもの ----------
function chick(o = {}) {
  const c = o.c || '#f2d35c';
  return `<ellipse class="o" cx="0" cy="20" rx="44" ry="40" fill="${c}"/><circle class="o" cx="0" cy="-30" r="32" fill="${c}"/><path class="o" d="M-6 -24 L14 -20 L-6 -14Z" fill="#e39a4a"/>${eyes(-36, 12, o.eyes, 5)}${cheeks(-20, 20, 6)}<path class="o wingL" d="M-40 10 Q-62 20 -44 40Z" fill="${c}"/><path class="o wingR" d="M40 10 Q62 20 44 40Z" fill="${c}"/><path class="fl" d="M-12 58 v10 m-6 2 l6 -2 l6 2 M12 58 v10 m-6 2 l6 -2 l6 2" style="stroke:#e39a4a"/><path class="fl" d="M-4 -62 q4 -10 10 -6"/>`;
}
function bird(o = {}) { // きじ
  const c = o.c || '#5d8a6a', h = o.h || '#c9443a';
  return `<path class="o" d="M30 20 L96 -6 L90 8 L34 34Z" fill="${o.tail || '#8a6a4b'}"/><ellipse class="o" cx="0" cy="24" rx="48" ry="36" fill="${c}"/><path class="o wingR" d="M-10 10 Q30 0 40 30 Q10 40 -10 10Z" fill="${o.w || '#a68a5a'}"/><circle class="o" cx="-34" cy="-18" r="26" fill="${o.n || '#3f6aa0'}"/><ellipse cx="-36" cy="-22" rx="12" ry="10" fill="${h}"/>${eye1(-34, -22, o.eyes, 5)}<path class="o" d="M-58 -18 L-74 -12 L-58 -8Z" fill="#e3b04a"/><path class="fl" d="M-10 58 v14 M10 58 v14"/>`;
}
function turtle(o = {}) {
  const c = o.c || '#7aa86e', s = o.s || '#c9a35a';
  return `<ellipse class="o" cx="-62" cy="10" rx="22" ry="20" fill="${c}"/>${eye1(-66, 4, o.eyes, 5)}<path class="fl" d="M-74 20 q6 5 12 0"/><ellipse class="o" cx="-34" cy="44" rx="14" ry="10" fill="${c}"/><ellipse class="o" cx="34" cy="44" rx="14" ry="10" fill="${c}"/><path class="o" d="M54 30 L72 34 L54 40Z" fill="${c}"/><path class="o" d="M-56 36 Q-56 -30 0 -30 Q56 -30 56 36 Z" fill="${s}"/><path class="fl" style="opacity:.55" d="M-24 -26 L-14 6 L14 6 L24 -26 M-14 6 L-30 34 M14 6 L30 34 M-14 6 H14"/>`;
}
function frog(o = {}) {
  const c = o.c || '#86b56a';
  return `<ellipse class="o" cx="0" cy="30" rx="54" ry="40" fill="${c}"/><circle class="o" cx="-26" cy="-18" r="18" fill="${c}"/><circle class="o" cx="26" cy="-18" r="18" fill="${c}"/><circle cx="-26" cy="-18" r="10" fill="#fff"/><circle cx="26" cy="-18" r="10" fill="#fff"/>${eyes(-18, 26, o.eyes, 5)}<path class="fl" d="M-26 22 Q0 40 26 22"/>${cheeks(16, 38, 7)}<ellipse class="o" cx="-40" cy="68" rx="20" ry="8" fill="${c}"/><ellipse class="o" cx="40" cy="68" rx="20" ry="8" fill="${c}"/>`;
}
function fish(o = {}) {
  const c = o.c || '#6fa6c9';
  return `<path class="o" d="M40 0 L74 -26 L70 0 L74 26Z" fill="${o.c2 || c}"/><ellipse class="o" cx="0" cy="0" rx="50" ry="32" fill="${c}"/><path class="fl" style="opacity:.5" d="M4 -26 Q16 0 4 26"/><circle class="f" cx="-26" cy="-6" r="5"/><path class="fl" d="M-44 8 q6 4 10 0"/>`;
}
function ant(o = {}) {
  const c = o.c || '#4a3a34';
  return `<circle cx="-22" cy="0" r="12" fill="${c}"/><circle cx="0" cy="2" r="9" fill="${c}"/><ellipse cx="22" cy="2" rx="14" ry="11" fill="${c}"/><path d="M-26 -10 q-6 -14 -14 -14 M-18 -10 q2 -14 10 -16 M-4 8 l-8 14 M2 8 l2 14 M8 8 l10 12" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-25" cy="-2" r="2.5" fill="#fff"/>`;
}

// ---------- もの ----------
const sun = (o = {}) => `<g class="rays">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line class="ray" x1="${(Math.cos(a) * 52).toFixed(1)}" y1="${(Math.sin(a) * 52).toFixed(1)}" x2="${(Math.cos(a) * 72).toFixed(1)}" y2="${(Math.sin(a) * 72).toFixed(1)}" stroke="${o.r || '#e2b148'}" stroke-width="9" stroke-linecap="round"/>`; }).join('')}</g><circle class="o" r="42" fill="${o.c || '#f0c95a'}"/>${o.face === false ? '' : eyes(-6, 14, o.eyes || 'happy') + mouth(10, 'smile', 10) + cheeks(8, 26, 7)}`;
const moon = (o = {}) => `<path class="o" d="M10 -50 a52 52 0 1 0 40 80 a42 42 0 1 1 -40 -80Z" fill="${o.c || '#f0e2a0'}"/>${o.face === false ? '' : '<path class="fl" d="M-10 -4 q6 6 12 0"/><path class="fl" d="M-8 18 q8 6 14 0"/>'}`;
const star = (o = {}) => { const r1 = o.r || 30, r2 = r1 * .45; return `<path class="o" d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }).join(' ')}Z" fill="${o.c || '#f0d36a'}" stroke-linejoin="round"/>${o.face ? eyes(-2, 8, 'happy', 3) : ''}`; };
const cloud = (o = {}) => `<path class="o" d="M-60 20 Q-80 20 -76 0 Q-80 -24 -50 -22 Q-44 -50 -10 -42 Q10 -64 40 -40 Q76 -44 72 -10 Q90 10 62 20 Z" fill="${o.c || '#fbf8f0'}"/>${o.face ? eyes(-10, 16, o.eyes || 'open', 4) + mouth(4, 'smile', 7) : ''}`;
const tree = (o = {}) => `<rect class="o" x="-10" y="0" width="20" height="70" rx="6" fill="${o.t || '#8a6a4b'}"/><circle class="o" cx="0" cy="-30" r="${o.r || 52}" fill="${o.c || '#7aa86e'}"/>${o.fruit ? [[-24, -40], [20, -20], [10, -56], [-14, -6]].map(([x, y]) => `<circle class="o" cx="${x}" cy="${y}" r="8" fill="${o.fruit}"/>`).join('') : ''}`;
const flower = (o = {}) => `<path d="M0 0 V70" stroke="#7aa86e" stroke-width="7"/><path d="M0 40 q24 -18 32 -2 q-18 12 -32 2" fill="#8bb57e"/>${Array.from({ length: 6 }, (_, j) => `<ellipse class="o" cx="0" cy="-20" rx="12" ry="18" fill="${o.c || '#e99f96'}" transform="rotate(${j * 60})"/>`).join('')}<circle class="o" r="12" fill="${o.m || '#f2d35c'}"/>`;
const apple = (o = {}) => `<path class="o" d="M0 -28 C-30 -46 -56 -20 -48 10 C-42 40 -18 52 0 42 C18 52 42 40 48 10 C56 -20 30 -46 0 -28Z" fill="${o.c || '#d65a4a'}"/><path class="fl" d="M0 -28 Q2 -44 10 -50"/><path class="o" d="M4 -40 Q22 -56 34 -44 Q18 -32 4 -40Z" fill="#7aa86e"/><ellipse cx="-24" cy="-8" rx="8" ry="12" fill="#fff" opacity=".35"/>${o.face ? eyes(4, 14, o.eyes || 'open', 4) + mouth(18, 'smile', 7) : ''}`;
const banana = (o = {}) => `<path class="o" d="M-56 -30 Q-60 40 0 44 Q50 44 62 -10 Q40 20 0 16 Q-40 10 -48 -34Z" fill="${o.c || '#f0d060'}"/><path class="o" d="M-56 -30 L-60 -44 L-48 -46 L-48 -34Z" fill="#8a6a4b"/>`;
const strawberry = (o = {}) => `<path class="o" d="M0 46 C-30 30 -46 0 -40 -20 Q0 -36 40 -20 C46 0 30 30 0 46Z" fill="${o.c || '#d9564f'}"/>${[[-18, -8], [0, -12], [18, -8], [-10, 10], [10, 10], [0, 28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="3.5" fill="#f6e3a0"/>`).join('')}<path class="o" d="M-30 -24 L-14 -30 L0 -42 L14 -30 L30 -24 L10 -20 L0 -26 L-10 -20Z" fill="#7aa86e"/>`;
const bread = (o = {}) => `<path class="o" d="M-56 40 V-6 Q-70 -40 -30 -44 Q0 -60 30 -44 Q70 -40 56 -6 V40Z" fill="${o.c || '#d9a35a'}"/><path d="M-44 36 V-4 Q-54 -30 -24 -32 Q0 -44 24 -32 Q54 -30 44 -4 V36Z" fill="#f6e3c0"/>`;
const onigiri = (o = {}) => `<path class="o" d="M0 -50 Q14 -50 46 14 Q56 40 30 42 H-30 Q-56 40 -46 14 Q-14 -50 0 -50Z" fill="#fbf8f0"/><rect class="o" x="-24" y="12" width="48" height="31" rx="3" fill="#3a4a3a"/>${o.face ? eyes(-10, 13, o.eyes || 'open', 4) + mouth(0, 'smile', 6) : ''}`;
const peach = (o = {}) => `<path class="o" d="M0 -40 C-40 -60 -70 -10 -54 24 C-40 56 -10 62 0 56 C10 62 40 56 54 24 C70 -10 40 -60 0 -40Z" fill="${o.c || '#f2a99a'}"/><path d="M0 -40 Q-14 8 0 56" stroke="#e08a7a" stroke-width="4" fill="none"/><path d="M-30 -20 Q-40 10 -20 40" stroke="#fff" stroke-width="10" fill="none" opacity=".3" stroke-linecap="round"/><path class="o" d="M0 -42 Q-30 -70 -48 -50 Q-30 -36 0 -42Z M2 -42 Q30 -64 44 -46 Q24 -34 2 -42Z" fill="#7aa86e"/>`;
const kabu = (o = {}) => `<g class="leaves">${[-30, -10, 10, 30].map(a => `<path class="o" d="M0 -40 Q${a * 1.2} -100 ${a * 1.6} -130 Q${a * .4 + 14} -110 0 -40Z" fill="#7aa86e" transform="rotate(${a * .3} 0 -40)"/>`).join('')}</g><path class="o" d="M0 -46 C-50 -46 -66 0 -48 32 C-34 56 -12 64 -4 84 Q0 92 4 84 C12 64 34 56 48 32 C66 0 50 -46 0 -46Z" fill="${o.c || '#f6f2ea'}"/><path d="M-36 -20 Q-44 10 -26 34" stroke="#fff" stroke-width="10" fill="none" opacity=".5" stroke-linecap="round"/>${o.face ? eyes(-4, 16, o.eyes || 'happy', 5) + mouth(14, 'smile', 9) + cheeks(10, 30, 7) : ''}`;
const ball = (o = {}) => `<circle class="o" r="44" fill="${o.c || '#d65a4a'}"/><path d="M-44 0 Q0 -24 44 0 M-44 0 Q0 24 44 0" stroke="${o.c2 || '#fbf8f0'}" stroke-width="10" fill="none"/><path class="o" d="M-44 0 a44 44 0 0 1 88 0" fill="none"/>`;
const balloon = (o = {}) => `<path d="M0 46 Q-10 70 4 90 Q14 110 0 130" stroke="#8a7a6a" stroke-width="2.5" fill="none"/><ellipse class="o" cx="0" cy="0" rx="36" ry="44" fill="${o.c || '#d65a4a'}"/><path class="o" d="M-6 46 L6 46 L0 40Z" fill="${o.c || '#d65a4a'}"/><ellipse cx="-14" cy="-16" rx="7" ry="12" fill="#fff" opacity=".4"/>`;
const car = (o = {}) => `<path class="o" d="M-90 30 V-4 Q-90 -16 -78 -16 H-46 L-20 -50 H40 L66 -16 H80 Q92 -16 92 -4 V30Z" fill="${o.c || '#d65a4a'}"/><path class="o" d="M-34 -16 L-14 -40 H6 V-16Z M18 -16 V-40 H36 L54 -16Z" fill="#cfe2ec"/><circle class="o wheel" cx="-50" cy="32" r="20" fill="#4a3a34"/><circle class="o wheel" cx="54" cy="32" r="20" fill="#4a3a34"/><circle cx="-50" cy="32" r="7" fill="#d8d4cc"/><circle cx="54" cy="32" r="7" fill="#d8d4cc"/><circle cx="84" cy="2" r="6" fill="#f2d35c"/>`;
const bush = (o = {}) => `<path class="o" d="M-90 40 Q-100 0 -70 -10 Q-70 -50 -30 -46 Q-10 -76 24 -54 Q60 -64 70 -26 Q100 -16 92 40Z" fill="${o.c || '#7aa86e'}"/><g fill="${o.d || '#5f8f56'}"><circle cx="-40" cy="0" r="8"/><circle cx="20" cy="-20" r="7"/><circle cx="50" cy="10" r="6"/><circle cx="-10" cy="22" r="6"/></g>`;
const box = (o = {}) => `<rect class="o" x="-70" y="-50" width="140" height="100" rx="8" fill="${o.c || '#d9a35a'}"/><path class="fl" style="opacity:.4" d="M-70 -20 H70 M0 -50 V50"/>`;
const lid = (o = {}) => `<rect class="o" x="-80" y="-14" width="160" height="28" rx="8" fill="${o.c || '#c98f4a'}"/>`;
const hole = (o = {}) => `<ellipse class="o" cx="0" cy="0" rx="${o.rx || 46}" ry="${o.ry || 20}" fill="#4a3a34"/>`;
const mountain = (o = {}) => `<path class="o" d="M-150 60 L-40 -80 Q0 -110 40 -80 L150 60Z" fill="${o.c || '#8bb57e'}"/>`;
const shirt = (o = {}) => `<path class="o" d="M-24 -50 Q0 -36 24 -50 L64 -30 L50 0 L36 -8 V50 H-36 V-8 L-50 0 L-64 -30Z" fill="${o.c || '#6f8fae'}"/>${o.dot ? `<g fill="#fbf8f0">${[[-14, 0], [14, 16], [-10, 30], [16, -16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>` : ''}`;
const cup = (o = {}) => `<path class="o" d="M40 -14 q30 0 30 24 q0 22 -30 22" fill="none" stroke-width="10" style="stroke-width:calc(10px + var(--lw)*2)"/><path d="M40 -14 q30 0 30 24 q0 22 -30 22" fill="none" stroke="${o.c || '#6fa6c9'}" stroke-width="10"/><path class="o" d="M-44 -30 H44 L36 46 Q34 54 26 54 H-26 Q-34 54 -36 46Z" fill="${o.c || '#6fa6c9'}"/><ellipse cx="0" cy="-30" rx="44" ry="8" fill="${o.m || '#fbf8f0'}"/>`;
const bowl = (o = {}) => `<path class="o" d="M-64 -10 H64 Q60 50 0 52 Q-60 50 -64 -10Z" fill="${o.c || '#c95a4a'}"/><ellipse class="o" cx="0" cy="-10" rx="64" ry="12" fill="${o.m || '#fbf8f0'}"/>`;
const shoe = (o = {}) => `<path class="o" d="M-50 20 V-20 Q-50 -30 -38 -30 H-6 Q4 -30 6 -18 L10 -6 Q50 -6 56 12 V20 Q56 28 46 28 H-42 Q-50 28 -50 20Z" fill="${o.c || '#d65a4a'}"/><rect x="-50" y="18" width="106" height="10" rx="5" fill="#fbf8f0"/>`;
const toothbrush = (o = {}) => `<rect class="o" x="-80" y="-8" width="120" height="16" rx="8" fill="${o.c || '#6fa6c9'}"/><rect class="o" x="30" y="-14" width="46" height="14" rx="4" fill="#fbf8f0"/><path d="M34 -14 V-30 M42 -14 V-30 M50 -14 V-30 M58 -14 V-30 M66 -14 V-30 M74 -14 V-30" stroke="#fbf8f0" stroke-width="5" stroke-linecap="round"/><path class="fl" style="stroke-width:1.5;opacity:.5" d="M32 -30 H76"/>`;
const drop = (o = {}) => `<path class="o" d="M0 -20 Q14 0 14 8 a14 14 0 0 1 -28 0 Q-14 0 0 -20Z" fill="${o.c || '#79bcd8'}"/>`;
const heart = (o = {}) => `<path class="o" d="M0 40 C-60 0 -50 -50 -20 -46 Q-6 -44 0 -30 Q6 -44 20 -46 C50 -50 60 0 0 40Z" fill="${o.c || '#e0846f'}"/>${o.face ? eyes(-8, 14, o.eyes || 'happy', 4) + mouth(6, 'smile', 7) : ''}`;
const drum = (o = {}) => `<path class="o" d="M-50 -20 V30 Q0 50 50 30 V-20Z" fill="${o.c || '#d65a4a'}"/><path class="fl" style="opacity:.6" d="M-50 0 L-20 30 L10 0 L40 30 M-30 -14 L0 20 L30 -14"/><ellipse class="o" cx="0" cy="-20" rx="50" ry="14" fill="#f6efdc"/>`;
const bed = (o = {}) => `<rect class="o" x="-110" y="0" width="220" height="40" rx="10" fill="${o.f || '#a87a55'}"/><rect class="o" x="-110" y="-40" width="18" height="90" rx="6" fill="${o.f || '#a87a55'}"/><rect class="o" x="92" y="-20" width="18" height="70" rx="6" fill="${o.f || '#a87a55'}"/>`;
const blanket = (o = {}) => `<path class="o" d="M-96 -10 Q0 -34 96 -10 V30 H-96Z" fill="${o.c || '#a5c8e2'}"/>${o.dot ? `<g fill="#fbf8f0" opacity=".7">${[-60, -20, 20, 60].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 4 : 14}" r="5"/>`).join('')}</g>` : ''}`;
const lamp = (o = {}) => `<rect class="o" x="-6" y="0" width="12" height="70" fill="#8a6a4b"/><rect class="o" x="-30" y="66" width="60" height="12" rx="6" fill="#8a6a4b"/><path class="o" d="M-40 0 L-24 -50 H24 L40 0Z" fill="${o.c || '#f0d36a'}"/>`;
const door = (o = {}) => `<rect class="o" x="-50" y="-90" width="100" height="180" rx="10" fill="${o.c || '#a87a55'}"/><rect x="-36" y="-76" width="72" height="66" rx="6" fill="#fff" opacity=".15"/><rect x="-36" y="0" width="72" height="76" rx="6" fill="#fff" opacity=".15"/><circle class="o" cx="34" cy="0" r="7" fill="#e2b148"/>`;
const shower = (o = {}) => `<path class="o" d="M-70 -90 H10 Q30 -90 30 -70 V-50" fill="none" stroke-width="10" style="stroke-width:calc(10px + var(--lw)*2)"/><path d="M-70 -90 H10 Q30 -90 30 -70 V-50" fill="none" stroke="${o.p || '#a9b6c6'}" stroke-width="10"/><path class="o" d="M0 -52 H60 L52 -36 H8Z" fill="${o.c || '#a9b6c6'}"/>`;
const popcorn = (o = {}) => `<path class="o" d="M-40 -10 L-30 60 H30 L40 -10Z" fill="#d65a4a"/><path d="M-22 -10 L-16 60 M0 -10 V60 M22 -10 L16 60" stroke="#fbf8f0" stroke-width="7"/>${[[-30, -20], [-8, -30], [16, -24], [32, -14], [0, -14], [-20, -36], [10, -44]].map(([x, y]) => `<circle class="o" cx="${x}" cy="${y}" r="14" fill="#fbf3d8"/>`).join('')}`;
const house = (o = {}) => `<path class="o" d="M-70 0 L0 -60 L70 0Z" fill="${o.r || '#c9594a'}"/><rect class="o" x="-56" y="0" width="112" height="80" fill="${o.c || '#f2e6c8'}"/><rect class="o" x="-16" y="30" width="32" height="50" rx="4" fill="#8a6a4b"/><rect class="o" x="-46" y="14" width="24" height="22" rx="3" fill="#cfe2ec"/><rect class="o" x="22" y="14" width="24" height="22" rx="3" fill="#cfe2ec"/>`;
const sparkle = (n = 6, r = 120, c = '#f0d36a') => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return `<g transform="translate(${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)})"><g class="spk" style="animation-delay:${(i * .12).toFixed(2)}s">${star({ r: 14, c })}</g></g>`; }).join('');
const zzz = (x, y, c = 'var(--ink)') => `<g fill="${c}" font-size="34" font-weight="800" font-family="sans-serif"><text x="${x}" y="${y}" class="zz">z</text><text x="${x + 20}" y="${y - 20}" class="zz" style="animation-delay:.8s">z</text><text x="${x + 40}" y="${y - 40}" class="zz" style="animation-delay:1.6s">Z</text></g>`;

// ---------- はいけい ----------
// 色を明るく／暗くする（#rrggbb のみ）
const tint = (hex, t) => { if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex; const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join(''); };
// くさの束と小さな花（地面の手前に散らす）。seed で配置をかえる
function tufts(y, c, n = 7, seed = 1) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = ((i * 61 + seed * 37) % 380) + 10, yy = y + 18 + ((i * 29 + seed * 13) % 60);
    out += `<path d="M${x - 8} ${yy} q3 -14 6 -2 q2 -16 5 0 q4 -12 6 2" stroke="${tint(c, -.28)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (i % 3 === 1) out += `<circle cx="${x + 14}" cy="${yy - 4}" r="4" fill="#fbf4e6"/><circle cx="${x + 14}" cy="${yy - 4}" r="1.8" fill="#e8b84a"/>`;
  }
  return out;
}
// とおくの山なみ（空気遠近で うすく）
const far = (y, c) => `<path d="M-20 ${y} Q40 ${y - 46} 110 ${y - 20} Q180 ${y - 64} 260 ${y - 24} Q330 ${y - 52} 420 ${y - 18} V${y + 30} H-20Z" fill="${tint(c, .45)}" opacity=".85"/><path d="M-20 ${y + 8} Q90 ${y - 22} 190 ${y + 4} Q300 ${y - 26} 420 ${y + 2} V${y + 40} H-20Z" fill="${tint(c, .25)}"/>`;
const ground = (c = '#c2d7aa', y = 320, h = 90) => `${far(y - 6, c)}<path class="bgo" d="M-20 ${y} Q100 ${y - 14} 200 ${y} Q300 ${y + 12} 420 ${y - 4} V${y + h} H-20Z" fill="${c}"/><path d="M-20 ${y + 30} Q140 ${y + 18} 260 ${y + 34} Q340 ${y + 42} 420 ${y + 30} V${y + h} H-20Z" fill="${tint(c, -.07)}"/>${tufts(y, c, 7, Math.round(y))}`;
const hills = (c1 = '#d5e3c2', c2 = '#c2d7aa', y = 260) => `${far(y - 40, c1)}<path d="M-20 ${y} Q80 ${y - 70} 180 ${y - 10} Q280 ${y - 80} 420 ${y - 20} V420 H-20Z" fill="${c1}"/><path d="M-20 ${y + 40} Q120 ${y - 10} 240 ${y + 30} Q330 ${y + 10} 420 ${y + 30} V420 H-20Z" fill="${c2}"/>${tufts(y + 40, c2, 6, 3)}`;
const water = (c = '#9cc7da', y = 280) => `<path class="bgo" d="M-20 ${y} Q40 ${y - 10} 100 ${y} T220 ${y} T340 ${y} T460 ${y} V420 H-20Z" fill="${c}"/><path d="M-20 ${y + 50} Q100 ${y + 40} 200 ${y + 52} T420 ${y + 48} V420 H-20Z" fill="${tint(c, -.1)}"/><g stroke="#fff" stroke-width="4" fill="none" opacity=".65" stroke-linecap="round"><path d="M40 ${y + 26} q16 -7 32 0 q16 7 32 0"/><path d="M190 ${y + 74} q16 -7 32 0"/><path d="M290 ${y + 34} q16 -7 32 0 q16 7 32 0"/><path d="M110 ${y + 96} q16 -7 32 0"/></g>`;
// へや：かべの腰板と、床板の木目
const floor = (c = '#e6d3b5', y = 300) => `<rect x="-20" y="${y - 70}" width="440" height="70" fill="${tint(c, .35)}" opacity=".6"/><path d="M-20 ${y - 70} H420" stroke="${tint(c, -.15)}" stroke-width="3" opacity=".6"/><rect data-room="1" x="-20" y="${y}" width="440" height="${420 - y}" fill="${c}"/><g stroke="${tint(c, -.12)}" stroke-width="2.5">${[1, 2, 3].map(i => `<path d="M-20 ${y + i * 30} H420"/>`).join('')}${[60, 190, 320, 120, 260].map((x, i) => `<path d="M${x} ${y + Math.floor(i / 3) * 30 + (i < 3 ? 0 : 30)} v30"/>`).join('')}</g><path d="M-20 ${y} H420" stroke="rgba(0,0,0,.14)" stroke-width="5"/>`;
// 空の雲（うすく、ふんわり）
const clouds = (n = 2, seed = 0) => Array.from({ length: n }, (_, i) => { const x = (i * 170 + seed * 90) % 360 + 30, y = 40 + ((i + seed) % 2) * 40; return `<g transform="translate(${x} ${y}) scale(${.42 + (i % 2) * .12})" opacity=".85"><path d="M-60 20 Q-80 20 -76 0 Q-80 -24 -50 -22 Q-44 -50 -10 -42 Q10 -64 40 -40 Q76 -44 72 -10 Q90 10 62 20 Z" fill="#fff"/></g>`; }).join('');


// ---------- 背景の小物 ----------
const fence = (y = 300, c = '#c9a77a', x0 = -10, x1 = 410) => { let s = `<path d="M${x0} ${y - 22} H${x1} M${x0} ${y - 8} H${x1}" stroke="${tint(c, -.2)}" stroke-width="5"/>`; for (let x = x0 + 10; x < x1; x += 34) s += `<path d="M${x - 6} ${y} V${y - 34} l6 -7 l6 7 V${y}Z" fill="${c}" stroke="${tint(c, -.3)}" stroke-width="2"/>`; return s; };
const birds = (x = 280, y = 70, c = '#5a4a44') => `<g stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"><path d="M${x} ${y} q7 -7 14 0 q7 -7 14 0"/><path d="M${x + 34} ${y + 16} q5 -5 10 0 q5 -5 10 0"/></g>`;
// 遠くの いえ（小さく）
const farHouse = (x, y, s = .5, roof = '#b8665a') => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".9"><path d="M-46 0 L0 -40 L46 0Z" fill="${roof}"/><rect x="-36" y="0" width="72" height="46" fill="#f4ead6"/><rect x="-10" y="18" width="20" height="28" fill="#8a6a4b"/><rect x="18" y="10" width="12" height="12" fill="#cfe2ec"/></g>`;
// 遠くの 木（まるい木を いくつか）
const farTrees = (y, c = '#8fb27e', n = 5, seed = 2) => Array.from({ length: n }, (_, i) => { const x = ((i * 83 + seed * 41) % 400); const r = 14 + (i * 7 + seed) % 10; return `<rect x="${x - 2}" y="${y - 4}" width="4" height="12" fill="#8a6a4b" opacity=".6"/><circle cx="${x}" cy="${y - r}" r="${r}" fill="${tint(c, .18)}" opacity=".9"/>`; }).join('');
// 和風の山なみ（墨の濃淡で 3段）
const mtns = (y = 230, c = '#8ea3a8') => `<path d="M-20 ${y} L50 ${y - 70} L100 ${y - 40} L170 ${y - 110} L240 ${y - 50} L290 ${y - 80} L360 ${y - 30} L420 ${y - 60} V${y + 40} H-20Z" fill="${tint(c, .45)}"/><path d="M-20 ${y + 20} L70 ${y - 30} L150 ${y + 5} L230 ${y - 40} L320 ${y + 10} L420 ${y - 20} V${y + 60} H-20Z" fill="${tint(c, .2)}"/><path d="M160 ${y - 110} L170 ${y - 110} L178 ${y - 98} L156 ${y - 96}Z" fill="#fbf8f0" opacity=".9"/>`;
// まつの木
const pine = (o = {}) => `<path class="o" d="M-6 80 Q-2 20 -12 -20 Q0 -10 6 -40 Q4 20 8 80Z" fill="${o.t || '#7a5a44'}"/>${[[-30, -40, 46], [24, -16, 40], [-14, 6, 36], [10, -66, 34]].map(([x, y, w]) => `<ellipse class="o" cx="${x}" cy="${y}" rx="${w}" ry="${w * .36}" fill="${o.c || '#5f7f5a'}"/>`).join('')}`;
// まど（そとの空とカーテン）
const windowFrame = (o = {}) => `<rect class="o" x="-60" y="-50" width="120" height="100" rx="6" fill="${o.sky || '#cfe6f2'}"/>${o.night ? `<circle cx="22" cy="-16" r="14" fill="#f3e6a0"/>` : `<g transform="translate(18 -14) scale(.3)" opacity=".9"><path d="M-60 20 Q-80 20 -76 0 Q-80 -24 -50 -22 Q-44 -50 -10 -42 Q10 -64 40 -40 Q76 -44 72 -10 Q90 10 62 20 Z" fill="#fff"/></g>`}<path class="o" d="M0 -50 V50 M-60 0 H60" fill="none"/><path class="o" d="M-70 -56 Q-48 0 -66 56 H-46 Q-34 0 -40 -56Z M70 -56 Q48 0 66 56 H46 Q34 0 40 -56Z" fill="${o.curtain || '#e0a89a'}"/><rect class="o" x="-76" y="-62" width="152" height="10" rx="5" fill="#a87a55"/>`;
// えがくがく（かべの絵）
const picture = (o = {}) => `<rect class="o" x="-30" y="-24" width="60" height="48" rx="3" fill="#a87a55"/><rect x="-22" y="-16" width="44" height="32" fill="${o.c || '#f2e6c8'}"/><path d="M-22 16 L-6 -2 L6 8 L14 0 L22 16Z" fill="#8fb27e"/><circle cx="10" cy="-8" r="4" fill="#f0c95a"/>`;
const rug = (o = {}) => `<ellipse class="o" cx="0" cy="0" rx="${o.rx || 130}" ry="${o.ry || 22}" fill="${o.c || '#d9a39a'}"/><ellipse cx="0" cy="0" rx="${(o.rx || 130) * .75}" ry="${(o.ry || 22) * .6}" fill="none" stroke="#fbf4e6" stroke-width="3" stroke-dasharray="8 6" opacity=".8"/>`;
// はたけの うね
const furrows = (y, c = '#b98c5e') => `<path d="M-20 ${y} Q200 ${y - 16} 420 ${y} V420 H-20Z" fill="${c}"/>${[0, 1, 2, 3].map(i => `<path d="M-20 ${y + 18 + i * 24} Q200 ${y + 4 + i * 26} 420 ${y + 18 + i * 24}" stroke="${tint(c, -.18)}" stroke-width="5" fill="none" opacity=".55"/>`).join('')}`;

// ページの絵の うしろに 背景を足す。fn(page) が返す svg を いちばん奥に置く（'' なら足さない）
const backdrop = (pages, fn) => pages.map(p => { const b = typeof fn === 'function' ? fn(p) : fn; return b ? Object.assign(p, { svg: b + p.svg }) : p; });
const isRoom = p => p.svg.includes('data-room');

window.K = { at, eyes, mouth, cheeks, arms, animal, person, chick, bird, turtle, frog, fish, ant,
  sun, moon, star, cloud, tree, flower, apple, banana, strawberry, bread, onigiri, peach, kabu, ball, balloon, car, bush, box, lid, hole, mountain,
  shirt, cup, bowl, shoe, toothbrush, drop, heart, drum, bed, blanket, lamp, door, shower, popcorn, house, sparkle, zzz,
  ground, hills, water, floor, clouds, tufts, far, tint, shade, shadow, eye1, fence, birds, farHouse, farTrees, mtns, pine, windowFrame, picture, rug, furrows, backdrop, isRoom, INK };
})();
