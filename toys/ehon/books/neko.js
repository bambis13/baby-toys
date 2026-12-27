// ねこの おさんぽ（もとの めくりえほん）
(function () {
"use strict";
const catSvg = (sleep = false) => { const EYES = sleep
  ? '<path d="M-30 -24 q8 8 16 0 M14 -24 q8 8 16 0" stroke="#473a2e" stroke-width="5" fill="none" stroke-linecap="round"/>'
  : '<circle cx="-22" cy="-24" r="7" fill="#473a2e"/><circle cx="22" cy="-24" r="7" fill="#473a2e"/><circle cx="-20" cy="-27" r="2.5" fill="#fbf4e6"/><circle cx="24" cy="-27" r="2.5" fill="#fbf4e6"/>';
  return `<g>
    <path d="M-38 -40 L-48 -88 L-12 -60 Z M38 -40 L48 -88 L12 -60 Z" fill="#dbaa71" stroke="#473a2e" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-40 -48 L-44 -76 L-24 -58 Z M40 -48 L44 -76 L24 -58 Z" fill="#f3cac7"/>
    <ellipse cx="0" cy="-20" rx="60" ry="52" fill="#dbaa71" stroke="#473a2e" stroke-width="5"/>
    <path d="M-10 -68 Q0 -60 10 -68 M-16 -56 Q0 -48 16 -56" stroke="#c28e58" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${EYES}
    <path d="M-6 -8 L6 -8 L0 -2 Z" fill="#d48e90"/>
    <path d="M0 -2 Q-8 8 -14 2 M0 -2 Q8 8 14 2" stroke="#473a2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="-38" cy="-4" r="8" fill="#efb7b4" opacity=".7"/><circle cx="38" cy="-4" r="8" fill="#efb7b4" opacity=".7"/>
    <path d="M-46 -10 H-72 M-46 -2 L-70 4 M46 -10 H72 M46 -2 L70 4" stroke="#473a2e" stroke-width="3" stroke-linecap="round"/>
  </g>`; };
const CAT = catSvg();
const cat = (x, y, s = 1, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${CAT}</g>`;

// Each page: text, svg (viewBox 0 0 400 400), onTap(svgRoot) for a small animation, and sfx played on tap
// (only when the shared sound setting is on; the page text is also read aloud when a page opens).
const PAGES = [
  { text: 'おさんぽ いこう', svg: `
      <rect x="0" y="300" width="400" height="100" rx="30" fill="#c2d7aa"/>
      <g class="bob">${cat(200, 250, 1.4)}</g>
      <g fill="#d69865"><circle cx="70" cy="80" r="10" class="twinkle"/><circle cx="330" cy="100" r="8" class="twinkle"/><circle cx="300" cy="40" r="6" class="twinkle"/></g>`,
    tap: s => anim(s.querySelector('.bob'), 'jump'), sfx: 'boing' },

  { text: 'おひさま おはよう', svg: `
      <g id="sun"><g stroke="#d7aa3f" stroke-width="14" stroke-linecap="round">
        ${Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${200 + Math.cos(a) * 115}" y1="${190 + Math.sin(a) * 115}" x2="${200 + Math.cos(a) * 160}" y2="${190 + Math.sin(a) * 160}"/>`; }).join('')}
      </g>
      <circle cx="200" cy="190" r="95" fill="#e0c46a" stroke="#c59b3b" stroke-width="6"/>
      <path d="M160 175 q10 -14 20 0 M220 175 q10 -14 20 0" stroke="#473a2e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M165 215 Q200 250 235 215" stroke="#473a2e" stroke-width="7" fill="#e59d84" stroke-linecap="round"/>
      <circle cx="145" cy="210" r="13" fill="#e6aa86" opacity=".7"/><circle cx="255" cy="210" r="13" fill="#e6aa86" opacity=".7"/></g>`,
    tap: s => anim(s.querySelector('#sun'), 'spin'), sfx: 'chime' },

  { text: 'わんわん こんにちは', svg: `
      <rect x="0" y="320" width="400" height="80" rx="30" fill="#c2d7aa"/>
      <g id="dog">
        <path d="M265 250 q40 -30 45 -70" stroke="#927f76" stroke-width="16" fill="none" stroke-linecap="round" class="wag"/>
        <ellipse cx="215" cy="275" rx="80" ry="55" fill="#bcb0aa" stroke="#473a2e" stroke-width="5"/>
        <rect x="150" y="300" width="26" height="45" rx="12" fill="#bcb0aa" stroke="#473a2e" stroke-width="5"/>
        <rect x="245" y="300" width="26" height="45" rx="12" fill="#bcb0aa" stroke="#473a2e" stroke-width="5"/>
        <circle cx="150" cy="190" r="62" fill="#d3cbc5" stroke="#473a2e" stroke-width="5"/>
        <path d="M100 160 q-30 20 -15 75 q30 -10 35 -50 Z M200 160 q30 20 15 75 q-30 -10 -35 -50 Z" fill="#927f76" stroke="#473a2e" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="130" cy="185" r="7" fill="#473a2e"/><circle cx="170" cy="185" r="7" fill="#473a2e"/>
        <ellipse cx="150" cy="210" rx="12" ry="9" fill="#473a2e"/>
        <path d="M150 219 q0 12 -14 12 M150 219 q0 12 14 12" stroke="#473a2e" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M144 232 q6 18 12 0" fill="#e8969c"/>
      </g>`,
    tap: s => anim(s.querySelector('#dog'), 'jump'), say: 'わんわん！' },

  { text: 'ぶーぶー はしるよ', svg: `
      <rect x="0" y="290" width="400" height="40" fill="#a8a6a4"/>
      <g stroke="#fbf4e6" stroke-width="6" stroke-dasharray="30 24"><line x1="0" y1="310" x2="400" y2="310"/></g>
      <g id="car">
        <path d="M70 270 V220 Q70 205 85 205 H130 L165 160 H255 L295 205 H320 Q335 205 335 220 V270 Z" fill="#cc6661" stroke="#473a2e" stroke-width="6" stroke-linejoin="round"/>
        <path d="M150 205 L175 172 H205 V205 Z M220 205 V172 H248 L275 205 Z" fill="#c2d8e9" stroke="#473a2e" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="318" cy="228" r="9" fill="#e3d87b"/>
        <circle cx="125" cy="275" r="28" fill="#463e38" stroke="#473a2e" stroke-width="5"/><circle cx="125" cy="275" r="10" fill="#c3c2bf"/>
        <circle cx="280" cy="275" r="28" fill="#463e38" stroke="#473a2e" stroke-width="5"/><circle cx="280" cy="275" r="10" fill="#c3c2bf"/>
        <g transform="translate(190 200) scale(.38)">${CAT}</g>
      </g>`,
    tap: s => anim(s.querySelector('#car'), 'drive', 1600), sfx: 'horn', say: 'ぶーぶー' },

  { text: 'ちょうちょ ひらひら', svg: `
      <rect x="0" y="320" width="400" height="80" rx="30" fill="#c2d7aa"/>
      <g id="bfly"><g transform="translate(200 170) scale(1.4)">
        <g class="wing l"><ellipse cx="-50" cy="-30" rx="55" ry="45" fill="#b684ba" stroke="#473a2e" stroke-width="5"/><ellipse cx="-38" cy="35" rx="38" ry="32" fill="#e3a2b5" stroke="#473a2e" stroke-width="5"/><circle cx="-55" cy="-30" r="14" fill="#ede5aa"/></g>
        <g class="wing r"><ellipse cx="50" cy="-30" rx="55" ry="45" fill="#b684ba" stroke="#473a2e" stroke-width="5"/><ellipse cx="38" cy="35" rx="38" ry="32" fill="#e3a2b5" stroke="#473a2e" stroke-width="5"/><circle cx="55" cy="-30" r="14" fill="#ede5aa"/></g>
        <ellipse cx="0" cy="5" rx="11" ry="55" fill="#513f36"/>
        <path d="M-4 -48 q-10 -30 -25 -35 M4 -48 q10 -30 25 -35" stroke="#513f36" stroke-width="4" fill="none" stroke-linecap="round"/>
      </g></g>`,
    tap: s => { const b = s.querySelector('#bfly'); b.style.transformBox = 'fill-box'; anim(b, 'flutter', 1800); }, sfx: 'sparkle', say: 'ひらひら' },

  { text: 'おはな いいにおい', svg: `
      <rect x="0" y="320" width="400" height="80" rx="30" fill="#c2d7aa"/>
      ${[[110, '#e99f96', .8], [200, '#e2c875', 1.05], [295, '#9acfe5', .85]].map(([x, c, k], i) => `
      <g class="flower" style="transform-box:fill-box;transform-origin:bottom center" transform="translate(${x} 330) scale(${k})">
        <path d="M0 0 V-150" stroke="#83b381" stroke-width="10"/>
        <path d="M0 -60 q35 -30 50 -5 q-30 20 -50 5" fill="#97bf94"/>
        ${Array.from({length: 6}, (_, j) => `<ellipse cx="0" cy="-200" rx="22" ry="34" fill="${c}" stroke="#473a2e" stroke-width="4" transform="rotate(${j * 60} 0 -165)"/>`).join('')}
        <circle cx="0" cy="-165" r="22" fill="#ede5aa" stroke="#473a2e" stroke-width="4"/>
        <circle cx="-7" cy="-168" r="3.5" fill="#473a2e"/><circle cx="7" cy="-168" r="3.5" fill="#473a2e"/>
        <path d="M-7 -158 q7 7 14 0" stroke="#473a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>`).join('')}`,
    tap: s => s.querySelectorAll('.flower').forEach((f, i) => setTimeout(() => anim(f, 'grow'), i * 150)), sfx: 'pop' },

  { text: 'あめ ざーざー', svg: `
      <g id="rain">
        <g fill="#79bcd8">${Array.from({length: 14}, (_, i) => `<path class="drop" style="animation-delay:${(i * 0.37) % 1}s" d="M${60 + i * 21} ${150 + (i % 3) * 15} q-7 12 0 16 q7 -4 0 -16Z"/>`).join('')}</g>
        <g id="cloud"><path d="M90 140 Q70 90 120 85 Q140 40 195 55 Q240 25 275 70 Q330 65 325 115 Q345 150 300 160 H110 Q70 160 90 140Z" fill="#cfd4d4" stroke="#473a2e" stroke-width="6" stroke-linejoin="round"/>
        <path d="M165 110 q8 -8 16 0 M220 110 q8 -8 16 0" stroke="#473a2e" stroke-width="5" fill="none" stroke-linecap="round"/>
        <ellipse cx="200" cy="130" rx="10" ry="7" fill="#473a2e"/></g>
        <g transform="translate(200 300)">
          <path d="M-90 -40 Q0 -130 90 -40 Q67 -52 45 -40 Q22 -54 0 -40 Q-22 -54 -45 -40 Q-67 -52 -90 -40Z" fill="#ddbc5b" stroke="#473a2e" stroke-width="5" stroke-linejoin="round"/>
          <path d="M0 -40 V40 q0 14 -14 14 q-12 0 -12 -12" stroke="#473a2e" stroke-width="6" fill="none" stroke-linecap="round"/>
          <g transform="translate(0 70) scale(.55)">${CAT}</g>
        </g>
      </g>`,
    tap: s => { const r = s.querySelector('#rain'); r.classList.add('rain-on'); anim(s.querySelector('#cloud'), 'pop'); clearTimeout(r._t); r._t = setTimeout(() => r.classList.remove('rain-on'), 1500); }, sfx: 'swish', say: 'ざーざー' },

  { text: 'にじ でたね', svg: `
      <g id="rainbow" fill="none" stroke-width="22">
        ${['#d77975', '#dca85a', '#e3d87b', '#83b381', '#70a9d5', '#9078b3'].map((c, i) => `<path d="M${40 + i * 22} 290 A${160 - i * 22} ${160 - i * 22} 0 0 1 ${360 - i * 22} 290" stroke="${c}"/>`).join('')}
      </g>
      <g fill="#fbf4e6" stroke="#e2e0de" stroke-width="4"><ellipse cx="55" cy="295" rx="50" ry="26"/><ellipse cx="345" cy="295" rx="50" ry="26"/></g>
      <g transform="translate(200 360) scale(.6)">${CAT}</g>`,
    tap: s => anim(s.querySelector('#rainbow'), 'shine', 1200), sfx: 'chime' },

  { text: 'おうちで おやすみ', svg: `
      <circle cx="200" cy="200" r="190" fill="#666fa6"/>
      <g fill="#ede5aa">${[[90, 90], [300, 70], [330, 170], [70, 200], [150, 50]].map(([x, y], i) => `<path class="twinkle" style="animation-delay:${i * .3}s" d="M${x} ${y - 12} L${x + 4} ${y - 4} L${x + 12} ${y} L${x + 4} ${y + 4} L${x} ${y + 12} L${x - 4} ${y + 4} L${x - 12} ${y} L${x - 4} ${y - 4}Z"/>`).join('')}</g>
      <g id="moon"><path d="M255 85 a60 60 0 1 0 50 95 a48 48 0 1 1 -50 -95Z" fill="#ede5aa" stroke="#c5ae3b" stroke-width="4"/></g>
      <g transform="translate(200 300)">
        <ellipse cx="0" cy="30" rx="120" ry="30" fill="#e0aaa7"/>
        <g transform="scale(.9)">${catSvg(true)}</g>
        <path d="M-120 20 Q0 -10 120 20 V60 H-120Z" fill="#a5c8e2" stroke="#473a2e" stroke-width="5" stroke-linejoin="round"/>
      </g>
      <g fill="#fbf4e6" font-size="34" font-weight="800" font-family="sans-serif">
        <text x="270" y="230" class="zz">z</text><text x="290" y="210" class="zz" style="animation-delay:.8s">z</text><text x="310" y="190" class="zz" style="animation-delay:1.6s">Z</text>
      </g>`,
    tap: s => anim(s.querySelector('#moon'), 'pop'), sfx: 'sparkle', say: 'おやすみ' },
];


const BG = ['#f7eedb', '#dde9f0', '#f6ead7', '#e2ecdf', '#f4dde1', '#eaefde', '#e5e7e6', '#dcecf1', '#393550'];
PAGES.forEach((p, i) => { p.bg = BG[i]; });
PAGES[PAGES.length - 1].dark = true;
EHON.add({ id: 'neko', shelf: 'hajimete', sky: 'page', title: 'ねこの おさんぽ', cover: '🐱', color: 'var(--paint-orange)', pages: PAGES });
})();
