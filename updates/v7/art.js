/* رسومات اللعبة، كلها SVG مرسومة هنا */
const eyes = (x1, x2, y, r = 9) => [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * .5}" fill="#2a0a12"/>`).join('');

const ART = {
  dallah: (c = '#2f55e0', d = '#1c37a6') => `<svg viewBox="0 0 210 240" class="mascot" aria-hidden="true">
    <ellipse cx="104" cy="228" rx="78" ry="9" fill="#2a0a12" opacity=".35"/>
    <path d="M136 92c52-12 66 44 20 78" fill="none" stroke="${d}" stroke-width="14" stroke-linecap="round"/>
    <path d="M78 92C54 90 30 74 6 58c12 34 34 62 74 70z" fill="${c}"/>
    <path d="M6 58c12 34 34 62 74 70l1-14C52 106 28 86 6 58z" fill="${d}"/>
    <path d="M50 226c-16-42 8-74 32-92-6-14-10-28-8-44h62c2 16-2 30-8 44 24 18 48 50 32 92z" fill="${c}"/>
    <path d="M118 90h18c2 16-2 30-8 44 24 18 48 50 32 92h-34c18-40 4-70-14-92 6-14 8-28 6-44z" fill="${d}"/>
    <path d="M70 92c6-34 20-50 35-50s29 16 35 50z" fill="#ffd34d"/><path d="M112 43c12 4 23 20 28 49h-20c0-20-3-38-8-49z" fill="#e0a51f"/>
    <circle cx="105" cy="34" r="8" fill="#ffd34d"/><path d="M105 28V8" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/>
    <path d="M48 206l9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12 9-12 9 12" fill="none" stroke="#ffd34d" stroke-width="4" stroke-linejoin="round"/>
    ${eyes(88, 120, 154, 10)}<path d="M92 176q13 13 26 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,

  finjan: (c = '#ff8a1f', d = '#d9640a') => `<svg viewBox="0 0 170 190" class="mascot" aria-hidden="true">
    <ellipse cx="85" cy="180" rx="56" ry="8" fill="#2a0a12" opacity=".35"/>
    <path d="M62 34c-10-12 10-16 0-30M88 36c-10-12 10-18 0-32M112 34c-10-12 10-16 0-30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    <path d="M62 166h46l6 12H56z" fill="${d}"/>
    <path d="M18 64c2 62 32 106 67 106s65-44 67-106z" fill="${c}"/><path d="M118 64h34c-2 62-32 106-67 106 22-14 34-56 33-106z" fill="${d}"/>
    <ellipse cx="85" cy="64" rx="67" ry="15" fill="#fff4e2"/><ellipse cx="85" cy="66" rx="56" ry="10" fill="#6b3a16"/>
    <path d="M24 92h122" stroke="#fff4e2" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>
    ${eyes(68, 100, 114, 10)}<path d="M72 136q13 13 26 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,

  mine: `<svg viewBox="0 0 120 120" class="mascot" aria-hidden="true"><path d="M74 26c4-14 16-18 26-12" fill="none" stroke="#a84500" stroke-width="6" stroke-linecap="round"/><path d="M102 2l3 9 9-3-6 8 7 6-10 1-1 9-5-8-9 3 5-8-6-7 10 1z" fill="#ffd34d" stroke="#ff5a4d" stroke-width="2"/><rect x="54" y="24" width="26" height="16" rx="5" fill="#4d0719" transform="rotate(14 67 32)"/><circle cx="56" cy="74" r="42" fill="#2a0a12"/><path d="M28 62a30 30 0 0 1 20-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>${eyes(44, 70, 74, 9)}<path d="M46 96q11-9 22 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M34 62l14 5M80 62l-14 5" stroke="#ff5a4d" stroke-width="4" stroke-linecap="round"/></svg>`,

  vault: open => `<svg viewBox="0 0 220 180" class="mascot safe" aria-hidden="true"><ellipse cx="110" cy="172" rx="84" ry="7" fill="#2a0a12" opacity=".35"/><rect x="34" y="8" width="152" height="152" rx="18" fill="#5b6472"/><rect x="50" y="158" width="26" height="12" rx="4" fill="#2a0a12"/><rect x="144" y="158" width="26" height="12" rx="4" fill="#2a0a12"/><rect x="48" y="22" width="124" height="124" rx="12" fill="${open ? '#2a0a12' : '#8b96a8'}"/>${open ? '<path d="M62 140c0-26 20-40 48-40s48 14 48 40z" fill="#ffd34d"/><path d="M76 118l10 4M104 108l4 12M132 114l-6 10M92 130l8 4M124 132l8-4" stroke="#e0a51f" stroke-width="5" stroke-linecap="round"/><path d="M110 34v18M80 44l8 14M140 44l-8 14" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/><path d="M172 22l36-14v150l-36-12z" fill="#8b96a8"/><circle cx="191" cy="84" r="9" fill="#ffd34d"/>' : `<circle cx="110" cy="84" r="42" fill="#5b6472"/><circle cx="110" cy="84" r="33" fill="#fff9f1"/>${eyes(97, 121, 80, 9)}<path d="M100 98h20" stroke="#2a0a12" stroke-width="5" stroke-linecap="round"/><path d="M110 38v10M110 120v10M64 84h10M146 84h10" stroke="#ffd34d" stroke-width="7" stroke-linecap="round"/>`}</svg>`,

  lantern: `<svg viewBox="0 0 60 130" class="lantern" aria-hidden="true"><path d="M30 0v34" stroke="#ffd34d" stroke-width="3"/><path d="M16 48l14-16 14 16z" fill="#ffd34d"/><path d="M12 48h36l6 40H6z" fill="#ff9f2e"/><path d="M30 48v40M18 48l-4 40M42 48l4 40" stroke="#7a0f2b" stroke-width="2.5"/><path d="M6 88h48l-10 14H16z" fill="#ffd34d"/><circle cx="30" cy="110" r="5" fill="#ffd34d"/></svg>`,
};

/* صور الفقرات على الشاشة الرئيسية */
const hexPts = (cx, cy, r) => [...Array(6)].map((_, i) => { const a = Math.PI / 3 * i - Math.PI / 6; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
const PIC = {
  board: () => { let s = ''; const f = ['#2f55e0', '#ff8a1f'];
    for (let c = 0; c < 6; c++) { s += `<rect x="${8 + c * 50}" y="8" width="44" height="24" rx="6" fill="#ffd34d"/>`;
      for (let r = 0; r < 3; r++) { const t = (c * 7 + r * 5) % 9, hit = t < 2; s += `<rect x="${8 + c * 50}" y="${40 + r * 34}" width="44" height="28" rx="6" fill="${hit ? f[t] : '#fff9f1'}"/>` + (hit ? '' : `<text x="${30 + c * 50}" y="${60 + r * 34}" text-anchor="middle" font-size="16" fill="#7a0f2b">${(r + 1) * 200}</text>`); } }
    return `<svg viewBox="0 0 306 146">${s}</svg>`; },
  hex: () => { const L = 'أبتجدسعمنهويفقكل', own = { 1: 0, 5: 0, 10: 0, 2: 1, 6: 1 }; let s = '', n = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++, n++) { const x = 34 + c * 45 + (r % 2) * 22.5, y = 32 + r * 39, o = own[n]; s += `<polygon points="${hexPts(x, y, 24)}" fill="${o === 0 ? '#2f55e0' : o === 1 ? '#ff8a1f' : '#fff9f1'}"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" fill="${o === undefined ? '#2a0a12' : '#fff'}">${L[n]}</text>`; }
    return `<svg viewBox="0 0 262 142">${s}</svg>`; },
  list: () => `<svg viewBox="0 0 220 142">${[0, 1, 2, 3].map(i => `<rect x="10" y="${8 + i * 33}" width="200" height="27" rx="7" fill="${i === 3 ? '#2a0a12' : i === 1 ? '#ffd34d' : '#fff9f1'}"/><circle cx="194" cy="${21.5 + i * 33}" r="8" fill="${i === 3 ? '#ff5a4d' : '#7a0f2b'}"/><rect x="${i % 2 ? 80 : 60}" y="${17 + i * 33}" width="${i % 2 ? 96 : 116}" height="9" rx="4.5" fill="${i === 3 ? '#ff5a4d' : '#2a0a12'}" opacity="${i === 3 ? 1 : .75}"/>`).join('')}</svg>`,
  act: () => `<svg viewBox="0 0 220 142"><path d="M52 30c2 60 28 96 58 96s56-36 58-96z" fill="#ff8a1f"/><path d="M140 30h28c-2 60-28 96-58 96 20-14 31-50 30-96z" fill="#d9640a"/><ellipse cx="110" cy="30" rx="58" ry="12" fill="#fff4e2"/><ellipse cx="110" cy="31" rx="48" ry="8" fill="#6b3a16"/>${eyes(94, 126, 66, 9)}<rect x="88" y="86" width="44" height="16" rx="8" fill="#fff9f1"/><path d="M96 90v8M104 90v8M112 90v8M120 90v8" stroke="#2a0a12" stroke-width="3"/><path d="M50 60C26 56 18 36 24 14M170 60c24-4 32-24 26-46" fill="none" stroke="#ff8a1f" stroke-width="11" stroke-linecap="round"/><path d="M8 34l8 4M10 14l10 2M212 34l-8 4M210 14l-10 2" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  race: () => { const b = (x, c, d) => `<ellipse cx="${x}" cy="112" rx="50" ry="20" fill="#2a0a12"/><path d="M${x - 40} 104V78a40 34 0 0 1 80 0v26a40 14 0 0 1-80 0z" fill="${d}"/><ellipse cx="${x}" cy="74" rx="40" ry="26" fill="${c}"/><path d="M${x - 24} 66a26 14 0 0 1 24-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
    return `<svg viewBox="0 0 220 142">${b(162, '#2f55e0', '#1c37a6')}${b(58, '#ff8a1f', '#b85206')}<path d="M118 8L96 48h14l-8 34 26-44h-15z" fill="#ffd34d" stroke="#2a0a12" stroke-width="4" stroke-linejoin="round"/></svg>`; },
  fib: () => `<svg viewBox="0 0 220 142">${[['#fff9f1', '#12a594', 'M184 28l7 8 13-16'], ['#fff9f1', '#12a594', 'M184 73l7 8 13-16'], ['#2a0a12', '#ff5a4d', 'M185 111l16 16M201 111l-16 16']].map(([a, b, d], i) => `<g ${i === 2 ? 'transform="rotate(-5 110 119)"' : ''}><rect x="8" y="${10 + i * 45}" width="204" height="36" rx="10" fill="${a}"/><path d="${d}" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="${i === 1 ? 50 : 28}" y="${23 + i * 45}" width="${i === 1 ? 118 : 140}" height="10" rx="5" fill="${i === 2 ? '#ff5a4d' : '#2a0a12'}" opacity="${i === 2 ? 1 : .7}"/></g>`).join('')}</svg>`,
  dumb: () => `<svg viewBox="0 0 220 142"><path d="M30 8h160a18 18 0 0 1 18 18v62a18 18 0 0 1-18 18h-66l-30 30v-30H30a18 18 0 0 1-18-18V26A18 18 0 0 1 30 8z" fill="#fff9f1"/><circle cx="76" cy="50" r="20" fill="#fff" stroke="#2a0a12" stroke-width="4"/><circle cx="144" cy="50" r="26" fill="#fff" stroke="#2a0a12" stroke-width="4"/><circle cx="84" cy="54" r="8" fill="#2a0a12"/><circle cx="134" cy="54" r="10" fill="#2a0a12"/><path d="M78 86q14-10 28 0t28 0" fill="none" stroke="#ff5a4d" stroke-width="7" stroke-linecap="round"/></svg>`,
  rope: () => `<svg viewBox="0 0 220 142"><ellipse cx="110" cy="124" rx="44" ry="13" fill="#2a0a12"/><path d="M10 70h200" stroke="#e8c48a" stroke-width="13" stroke-linecap="round"/><path d="M18 74l8-8M34 74l8-8M150 74l8-8M166 74l8-8M182 74l8-8M62 74l8-8M78 74l8-8M134 74l8-8" stroke="#a87432" stroke-width="4" stroke-linecap="round"/><path d="M110 56v44l22-11-22-11" fill="#ff5a4d" stroke="#2a0a12" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="70" r="24" fill="#ff8a1f"/><circle cx="190" cy="70" r="24" fill="#2f55e0"/>${eyes(22, 38, 66, 6)}${eyes(182, 198, 66, 6)}<path d="M22 82h16M182 82h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
  cover: () => `<svg viewBox="0 0 220 142"><rect x="38" y="4" width="144" height="134" rx="12" fill="#fff9f1"/><path d="M60 128c6-46 24-70 50-70s44 24 50 70z" fill="#12a594"/>${eyes(98, 124, 82, 10)}<path d="M98 104q13 12 26 0" fill="none" stroke="#2a0a12" stroke-width="5" stroke-linecap="round"/>${[[0, 0], [1, 0], [2, 0], [0, 1], [2, 2], [0, 2]].map(([a, b]) => `<rect x="${42 + a * 46}" y="${8 + b * 43}" width="44" height="41" rx="8" fill="#4d0719"/><text x="${64 + a * 46}" y="${38 + b * 43}" text-anchor="middle" font-size="26" fill="#ffd34d">${1 + a + b * 3}</text>`).join('')}</svg>`,
  vault: () => ART.vault().replace('class="mascot safe"', ''),
  maze: () => `<svg viewBox="0 0 220 142"><rect x="8" y="8" width="204" height="126" rx="10" fill="#fff9f1" stroke="#2a0a12" stroke-width="7"/><path d="M50 8v42h42M92 134V92H50M134 8v84M176 134V50h-42M134 92h20" fill="none" stroke="#7a0f2b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="194" cy="28" r="13" fill="#2f55e0"/><circle cx="190" cy="26" r="3.500" fill="#fff"/><circle cx="199" cy="26" r="3.500" fill="#fff"/><path d="M22 122V98l18 8-18 8" fill="#12a594" stroke="#2a0a12" stroke-width="3" stroke-linejoin="round"/></svg>`,
};

/* الأعلام: مقاس 90 في 60، السارية على اليسار */
const FLAGS = (() => {
  const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, P = (p, c) => `<path d="${p}" fill="${c}"/>`, C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const bg = c => R(0, 0, 90, 60, c), sum = a => a.reduce((n, x) => n + x, 0);
  const H = (cs, ws = cs.map(() => 1)) => { let y = 0; return cs.map((c, i) => { const h = 60 * ws[i] / sum(ws), r = R(0, y.toFixed(2), 90, (h + .3).toFixed(2), c); y += h; return r; }).join(''); };
  const W = cs => cs.map((c, i) => R(90 / cs.length * i, 0, 90 / cs.length + (i < cs.length - 1 ? .3 : 0), 60, c)).join('');
  const star = (x, y, r, c, n = 5, k = .382, a0 = -90) => P('M' + [...Array(n * 2)].map((_, i) => { const a = (a0 + 180 / n * i) * Math.PI / 180, q = i % 2 ? r * k : r; return `${(x + q * Math.cos(a)).toFixed(2)} ${(y + q * Math.sin(a)).toFixed(2)}`; }).join('L') + 'z', c);
  const X = (c, w) => R(33 - w / 2, 0, w, 60, c) + R(0, 30 - w / 2, 90, w, c); // صليب الشمال
  const T = (x, c) => P(`M0 0L${x} 30L0 60z`, c);
  const teeth = (n, a, b, c) => { let d = `M90 0H${a}`; for (let i = 0; i < n; i++) d += `L${b} ${(60 / n * (i + .5)).toFixed(2)}L${a} ${(60 / n * (i + 1)).toFixed(2)}`; return bg('#fff') + P(d + 'H90z', c); };
  const pent = [...Array(5)].map((_, i) => { const a = (-90 + 144 * i) * Math.PI / 180; return `${(45 + 17 * Math.cos(a)).toFixed(2)} ${(31 + 17 * Math.sin(a)).toFixed(2)}`; }).join('L');
  return {
    kw: H(['#007a3d', '#fff', '#ce1126']) + P('M0 0L22 20V40L0 60z', '#111'), ae: H(['#00732f', '#fff', '#111']) + R(0, 0, 22.5, 60, '#f00'), qa: teeth(9, 27, 36, '#8a1538'), bh: teeth(5, 22, 34, '#ce1126'), ps: H(['#111', '#fff', '#007a3d']) + T(30, '#ce1126'),
    jp: bg('#fff') + C(45, 30, 18, '#bc002d'), fr: W(['#002395', '#fff', '#ed2939']), it: W(['#009246', '#fff', '#ce2b37']), de: H(['#111', '#d00', '#ffce00']), tr: bg('#e30a17') + C(32, 30, 15, '#fff') + C(35.8, 30, 12, '#e30a17') + star(50, 30, 7.500, '#fff', 5, .382, 180),
    ma: bg('#c1272d') + `<path d="M${pent}z" fill="none" stroke="#006233" stroke-width="3"/>`, cn: bg('#de2910') + star(15, 15, 9, '#ffde00') + star(30, 6, 3, '#ffde00', 5, .382, 60) + star(36, 12, 3, '#ffde00', 5, .382, 80) + star(36, 21, 3, '#ffde00') + star(30, 27, 3, '#ffde00', 5, .382, 60),
    jo: H(['#111', '#fff', '#007a3d']) + T(45, '#ce1126') + star(15, 30, 5, '#fff', 7, .5), sd: H(['#d21034', '#fff', '#111']) + T(30, '#007229'), ye: H(['#ce1126', '#fff', '#111']), ru: H(['#fff', '#0039a6', '#d52b1e']), nl: H(['#ae1c28', '#fff', '#21468b']), be: W(['#111', '#fdda24', '#ef3340']), ie: W(['#169b62', '#fff', '#ff883e']),
    se: bg('#006aa7') + X('#fecc00', 12), ch: bg('#da291c') + R(39, 12, 12, 36, '#fff') + R(27, 24, 36, 12, '#fff'), ua: H(['#0057b7', '#ffd700']), vn: bg('#da251d') + star(45, 32, 18, '#ff0'), ng: W(['#008751', '#fff', '#008751']),
    dk: bg('#c8102e') + X('#fff', 9), fi: bg('#fff') + X('#002f6c', 16), no: bg('#ba0c2f') + X('#fff', 15) + X('#00205b', 7.500), is: bg('#02529c') + X('#fff', 14) + X('#dc1e35', 7), th: H(['#a51931', '#f4f5f8', '#2d2a4a', '#f4f5f8', '#a51931'], [1, 1, 2, 1, 1]), co: H(['#fcd116', '#003893', '#ce1126'], [2, 1, 1]), cz: H(['#fff', '#d7141a']) + T(45, '#11457e'),
    hu: H(['#cd2a3e', '#fff', '#436f4d']), bd: bg('#006a4e') + C(40.500, 30, 20, '#f42a41'), so: bg('#4189dd') + star(45, 31, 15, '#fff'), ml: W(['#14b53a', '#fcd116', '#ce1126']), ee: H(['#0072ce', '#111', '#fff']),
    /* نسخة 4: أعلام أصعب */
    gr: H(['#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf']) + R(0, 0, 33.4, 33.4, '#0d5eaf') + R(13.4, 0, 6.67, 33.4, '#fff') + R(0, 13.4, 33.4, 6.67, '#fff'),
    ge: bg('#fff') + R(39, 0, 12, 60, '#f00') + R(0, 24, 90, 12, '#f00') + [[19.5, 12], [70.5, 12], [19.5, 48], [70.5, 48]].map(([x, y]) => R(x - 2, y - 7, 4, 14, '#f00') + R(x - 7, y - 2, 14, 4, '#f00')).join(''),
    jm: bg('#fed100') + P('M9 0H81L45 24zM9 60H81L45 36z', '#009b3a') + P('M0 6V54L36 30zM90 6V54L54 30z', '#111'), at: H(['#c8102e', '#fff', '#c8102e']), pl: H(['#fff', '#dc143c']),
    cu: H(['#002a8f', '#fff', '#002a8f', '#fff', '#002a8f']) + T(45, '#cf142b') + star(16, 30, 9, '#fff'), gh: H(['#ce1126', '#fcd116', '#006b3f']) + star(45, 30.5, 10, '#111'), cl: H(['#fff', '#d52b1e']) + R(0, 0, 30, 30, '#0039a6') + star(15, 15, 8, '#fff'),
    ga: H(['#009e60', '#fcd116', '#3a75c4']), am: H(['#d90012', '#0033a0', '#f2a800']), lt: H(['#fdb913', '#006a44', '#c1272d']), mu: H(['#ea2839', '#1a206d', '#ffd500', '#00a551']), bw: H(['#75aadb', '#fff', '#111', '#fff', '#75aadb'], [9, 1, 4, 1, 9]),
    la: H(['#ce1126', '#002868', '#ce1126'], [1, 2, 1]) + C(45, 30, 12, '#fff'), pw: bg('#4aadd6') + C(39, 30, 17, '#ffde00'), mg: H(['#fc3d32', '#007e3a']) + R(0, 0, 30, 60, '#fff'), bs: H(['#00778b', '#ffc72c', '#00778b']) + T(45, '#111'),
    tt: bg('#da1a35') + P('M0 0H25L90 60H65z', '#fff') + P('M4 0H21L86 60H69z', '#111'), bf: H(['#ef2b2d', '#009e49']) + star(45, 31, 11, '#fcd116'), dj: H(['#6ab2e7', '#12ad2b']) + T(52, '#fff') + star(17, 30, 8, '#d7141a'),
  };
})();
const flag = c => FLAGS[c] ? `<svg viewBox="0 0 90 60" class="flag" role="img" aria-label="صورة علم">${FLAGS[c]}</svg>` : '';

/* أيقونات الفئات */
const I = {
  general: '<path d="M12 3a7 7 0 0 0-4 12.7V18h8v-2.300A7 7 0 0 0 12 3zM9 20h6v2H9z"/>',
  geo: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM4.200 11h3.900c.1-2 .5-3.900 1.100-5.300A8 8 0 0 0 4.200 11zm0 2a8 8 0 0 0 5 5.300C8.600 16.900 8.200 15 8.100 13zm5.900-2h3.800c-.2-4-1.300-6.500-1.900-6.500S10.300 7 10.100 11zm0 2c.2 4 1.300 6.500 1.900 6.500s1.700-2.500 1.900-6.500zm9.700 0h-3.900c-.1 2-.5 3.900-1.100 5.300a8 8 0 0 0 5-5.300zm0-2a8 8 0 0 0-5-5.300c.6 1.400 1 3.300 1.100 5.300z"/>',
  gulf: '<path d="M11 2v13H3C5 10 8 6 11 2zm2 3c3 2 5 6 6 10h-6zM2 17h20l-3 5H5z"/>',
  ball: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5l4.300 3.100-1.600 5H9.300l-1.600-5zM11 4.100v1.400L7.300 8.200 5.900 7.300A8 8 0 0 1 11 4.100zm2 0a8 8 0 0 1 5.100 3.200l-1.400.9L13 5.500zM4.100 11l1.300 1 1.400 4.300-1 1.100A8 8 0 0 1 4.100 11zm15.800 0a8 8 0 0 1-1.700 6.400l-1-1.100L18.600 12zM9.600 17h4.800l.5 1.500a8 8 0 0 1-5.800 0z"/>',
  science: '<path d="M8 2h8v2h-1v5l6 10a2 2 0 0 1-2 3H5a2 2 0 0 1-2-3L9 9V4H8zm3 8l-3 5h8l-3-5V4h-2z"/>',
  animals: '<path d="M12 11c-3.500 0-7 4-7 7 0 2 1.500 3 3 3s2.500-1 4-1 2.500 1 4 1 3-1 3-3c0-3-3.500-7-7-7z"/><ellipse cx="5" cy="10" rx="2.200" ry="3"/><ellipse cx="9.500" cy="5.500" rx="2.200" ry="3"/><ellipse cx="14.500" cy="5.500" rx="2.200" ry="3"/><ellipse cx="19" cy="10" rx="2.200" ry="3"/>',
  history: '<path d="M12 2L2 8v2h20V8zM4 12h3v7H4zm6.500 0h3v7h-3zM17 12h3v7h-3zM2 20h20v2H2z"/>',
  islam: '<path d="M15 2a10 10 0 1 0 6 16A8.500 8.500 0 0 1 15 2z"/><path d="M19 5l1 2.200 2.400.3-1.800 1.600.5 2.400L19 10.300l-2.100 1.200.5-2.400-1.800-1.600 2.400-.3z"/>',
  proverbs: '<path d="M3 3h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-9l-6 5v-5H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm3 5v2h12V8zm0 4v2h8v-2z"/>',
  food: '<path d="M3 11h18a9 9 0 0 1-6 8.500V21H9v-1.500A9 9 0 0 1 3 11zM8 9c-2-2 1-3 0-6h2c1 3-2 4 0 6zm5 0c-2-2 1-3 0-6h2c1 3-2 4 0 6z"/>',
  riddles: '<path d="M9 2h2v3a2 2 0 1 0 4 0V2h6v7h-3a2 2 0 1 0 0 4h3v8h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V2z"/>',
  screen: '<path d="M2 5h20v13H2zM8 20h8v2H8zM10 8v7l6-3.500z"/>',
  flags: '<path d="M4 2h2.200v20H4zM7.500 3.500c5-2 7.500 2.500 14.500 0V14c-7 2.500-9.500-2-14.500 0z"/>',
  space: '<path fill-rule="evenodd" d="M12 1.500c4.500 3.500 5.500 8.500 4 14H8C6.500 10 7.500 5 12 1.500zM12 7a2.200 2.200 0 1 0 0 4.400A2.200 2.200 0 0 0 12 7zM6.500 11.500l.5 5L3 20v-4.500zm11 0L21 15.500V20l-4-3.500zM9.800 17h4.400L12 22.500z"/>',
  body: '<path d="M12 21.500C5 16 2 12.500 2 8.300A5.300 5.300 0 0 1 12 6a5.300 5.300 0 0 1 10 2.300c0 4.200-3 7.700-10 13.200z"/>',
  arabic: '<text x="12" y="16" text-anchor="middle" font-family="Lalezar,Tahoma,sans-serif" font-size="23">ض</text>',
  math: '<path d="M5.200 3h2.600v3.200H11v2.600H7.800V12H5.200V8.800H2V6.200h3.200zM13.500 6.200h8.500v2.600h-8.500zM3.900 14.500l2.600 2.600 2.600-2.600 1.800 1.800-2.600 2.600 2.600 2.600-1.800 1.800-2.600-2.600-2.600 2.600-1.800-1.800 2.600-2.600-2.600-2.600zM13.500 15.300h8.500v2.400h-8.500zm0 4.300h8.500V22h-8.500z"/>',
  cars: '<path fill-rule="evenodd" d="M6 6h12l3 5.500 1 1V18h-2a2.500 2.500 0 0 1-5 0H9a2.500 2.500 0 0 1-5 0H2v-5.500l1-1zm1.300 2l-1.800 3.500H11V8zM13 8v3.500h5.500L16.700 8z"/>',
  brands: '<path fill-rule="evenodd" d="M7 8V6.500a5 5 0 0 1 10 0V8h4l-1.200 14H4.200L3 8zm2.400 0h5.200V6.500a2.600 2.600 0 0 0-5.200 0z"/>',
  games: '<path fill-rule="evenodd" d="M7 6h10a5 5 0 0 1 5 5l-.4 5.800a2.900 2.900 0 0 1-5.300 1.500L14.700 16H9.300l-1.600 2.300a2.900 2.900 0 0 1-5.300-1.500L2 11a5 5 0 0 1 5-5zm0 2.700v1.800H5.200v2H7v1.800h2v-1.800h1.800v-2H9V8.700zm8 .3a1.400 1.400 0 1 0 0 2.800A1.400 1.400 0 0 0 15 9zm2.500 2.600a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z"/>',
  sports: '<path fill-rule="evenodd" d="M6.500 2.500h11v2H22c0 5-1.800 7.500-5 8a6 6 0 0 1-3.700 3V19H17v3H7v-3h3.700v-3.500a6 6 0 0 1-3.700-3c-3.200-.5-5-3-5-8h4.500zm0 4H4.200c.3 2 1 3.200 2.300 3.700zm11 0v3.700c1.300-.5 2-1.700 2.300-3.700z"/>',
  prophets: '<path d="M2 4.500c4-1.300 7-.8 9 1.200V21c-2-2-5-2.500-9-1.500zM22 4.500c-4-1.300-7-.8-9 1.200V21c2-2 5-2.500 9-1.500z"/>',
  poetry: '<path fill-rule="evenodd" d="M21.500 2C12.500 2 6.500 7 5.500 15l-3 6 2 1 3-5c8 0 12.500-5.500 14-15zM8.500 14c2-4 5-7 9-9.300-3 3-5.500 5.800-7.300 9.300z"/>',
  tech: '<path fill-rule="evenodd" d="M8 2h2v3h4V2h2v3h3v3h3v2h-3v4h3v2h-3v3h-3v3h-2v-3h-4v3H8v-3H5v-3H2v-2h3v-4H2V8h3V5h3zm1 7v6h6V9z"/>',
  list_: '<path d="M3 5h18v3H3zM3 10.500h18v3H3zM3 16h18v3H3z"/>',
  cup: '<path fill-rule="evenodd" d="M6 2h12v2h4v3c0 3-2 5-5 5.300A6 6 0 0 1 13.200 15V19H17v3H7v-3h3.800v-4A6 6 0 0 1 7 12.300C4 12 2 10 2 7V4h4zm0 4H4v1c0 1.500.8 2.600 2.200 3zm12 0v4c1.300-.4 2-1.500 2-3V6z"/>',
  boom: '<path d="M15.500 5.500l1.600-1.600 1.400 1.400 1.800-2.300 1.200 1-2 2.400 1.700 1.700-1.700 1.700A8.500 8.500 0 1 1 15.500 5.500zM6 11.500l1.800.9A4 4 0 0 1 10.500 10L10 8a6 6 0 0 0-4 3.500z"/>',
  mine: '<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.500 7L12 17.500 5.700 21l1.500-7L2 9.300l7-.8z"/>',
  dbl: '<path d="M3 8h9v2.500L7.500 15H12v3H3v-2.500L8 11H3zm11 1l2 2.500L18 9h3l-3.500 4.500L21 18h-3l-2-2.500L14 18h-3l3.500-4.500z"/>',
  block: '<path d="M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5zM7 11v2.500h10V11z"/>',
  steal: '<path d="M4 9l6-6v4h10v4H10v4zM20 19H8v-3h12z"/>',
  wheel: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 3v5L7.500 6.500A7 7 0 0 1 11 5zm2 0a7 7 0 0 1 3.500 1.500L13 10zM6 8l3.600 3H5a7 7 0 0 1 1-3zm12 0a7 7 0 0 1 1 3h-4.600zM5 13h4.600L6 16a7 7 0 0 1-1-3zm9.400 0H19a7 7 0 0 1-1 3zM11 14v5a7 7 0 0 1-3.500-1.500zm2 0l3.500 3.500A7 7 0 0 1 13 19z"/>',
  sound: '<path d="M3 9h4l6-5v16l-6-5H3zm12-1a5 5 0 0 1 0 8zm0-4a9 9 0 0 1 0 16v-2a7 7 0 0 0 0-12z"/>',
  mute: '<path d="M3 9h4l6-5v16l-6-5H3zm12.500 0L17 7.500 19 10l2-2.500L22.500 9l-2.200 3 2.200 3-1.500 1.500L19 14l-2 2.500-1.500-1.500 2.200-3z"/>',
  full: '<path d="M3 3h7v3H6v4H3zm11 0h7v7h-3V6h-4zM3 14h3v4h4v3H3zm15 0h3v7h-7v-3h4z"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" class="ic" aria-hidden="true" fill="currentColor">${I[n] || I.mine}</svg>`;
