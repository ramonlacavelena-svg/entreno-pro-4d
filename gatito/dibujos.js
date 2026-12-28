/* Todos los dibujos, en canvas. Los personajes tienen el origen en los pies y miran a la derecha.
   perfil(): dibuja dos veces, la primera engordada y en un solo color, y así queda un contorno limpio. */
'use strict';
const TAU = Math.PI * 2, INK = '#3d2459';
let g, OUT = 0, LINE = INK;
const fillc = c => { g.fillStyle = OUT ? LINE : c; }, linec = (c, w) => { g.strokeStyle = OUT ? LINE : c; g.lineWidth = w + OUT * 2; g.lineCap = g.lineJoin = 'round'; };
const dot = (x, y, r, c, ry = r, rot = 0) => { fillc(c); g.beginPath(); g.ellipse(x, y, r + OUT, ry + OUT, rot, 0, TAU); g.fill(); };
const cache = {}, path = (d, c, line, w = 2) => { const p = d instanceof Path2D ? d : cache[d] || (cache[d] = new Path2D(d)); if (c) { fillc(c); g.fill(p); if (OUT) { linec(c, 0); g.stroke(p); } } if (line) { linec(line, w); g.stroke(p); } };
const free = d => new Path2D(d); // para trazados que cambian en cada fotograma
const limb = (x, y, x2, y2, w, c) => { linec(c, w); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };
const rr = (x, y, w, h, r, c) => { fillc(c); g.beginPath(); g.roundRect(x - OUT, y - OUT, w + OUT * 2, h + OUT * 2, r); g.fill(); };
const at = (x, y, f, s = 1, sy = s, rot = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, sy); f(); g.restore(); };
const perfil = (f, c = INK, o = 2) => { LINE = c; OUT = o; f(); OUT = 0; f(); };
const hash = n => { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); };
const glow = (x, y, r, c, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
const star = (x, y, r, c, rot = 0) => at(x, y, () => path('M0-18l5.200 11 12 1.600-8.800 8.300 2.200 12L0 9l-10.600 5.900 2.200-12-8.800-8.300 12-1.600z', c), r / 18, r / 18, rot);

/* ── La niña ── */
const drawHero = o => perfil(() => heroParts(o));
function heroParts({ walk = 0, air = 0, joy = 0, t = 0, moving = 0, sit = 0 }) {
  const s = moving && !air && !sit ? Math.sin(walk) : 0, bob = air || sit ? 0 : moving ? Math.abs(Math.cos(walk)) * 3.5 : Math.sin(t * 2.5), up = joy || air < 0;
  const H = '#b97f43', HD = '#8f5a2b', HL = '#e6b672', SK = '#f8cda6', SKD = '#eaa981', TP = '#a6daf3', TPD = '#7fbfe2', SKT = '#8d63d6', BOOT = '#ea4a94';
  const f = moving || sit ? -8 + Math.sin(t * 9) * 3 : Math.sin(t * 1.8) * 1.5, r = air > 0 ? -15 : air < 0 ? 4 : 0;
  g.save(); g.translate(0, -bob);
  path(free(`M17-86C2-103-31-99-32-68C-32-54${-39 + f}${-52 + r * .5} ${-43 + f * 1.4}${-30 + r}Q${-39 + f}${-27 + r} ${-35 + f}${-31 + r}Q${-34 + f} ${-21 + r} ${-28 + f}${-23 + r}Q${-24 + f * .7}${-22 + r} ${-21 + f * .6}${-28 + r}L-4-26 12-36C26-48 26-74 17-86z`), HD);
  path(free(`M-24-74C-29-58${-30 + f} -48${-36 + f * 1.2} ${-32 + r}M-19-62C-22-50${-24 + f * .8} -42${-27 + f} ${-28 + r}`.replace(/ -/g, '-')), null, H, 4.5);
  const boot = (x, y, a, c) => at(x, y, () => { path('M-6-10h11v6q8 0 9 6 0 3-3 3H-6z', c); path('M-6 3.500H14', null, '#ffffff', 2.600); }, 1, 1, a);
  if (sit) { limb(3, -17, 15, -14, 9, '#ffd0e4'); limb(15, -14, 17, -4, 9, '#ffd0e4'); boot(17, 0, .1, BOOT); }
  else if (air) { limb(-6, -17, -13, -9, 9, '#ffc0db'); boot(-15, -4 + r * .2, .5, '#c93078'); limb(6, -17, 12, -11, 9, '#ffd0e4'); boot(14, -8, -.25, BOOT); }
  else { limb(-5, -17, -5 - s * 11, -8 + bob, 9, '#ffc0db'); boot(-5 - s * 11, -3 + bob - Math.max(0, -s) * 4, s * .4, '#c93078'); limb(6, -17, 6 + s * 11, -8 + bob, 9, '#ffd0e4'); boot(6 + s * 11, -3 + bob - Math.max(0, s) * 4, -s * .4, BOOT); }
  const b = up ? [-24, -58] : sit ? [10, -26] : [-19 + s * 8, -22]; limb(-11, -40, b[0], b[1], 9, TPD); dot(b[0], b[1], 4.700, SKD);
  path('M-14-27Q1-22 17-27L23-13Q1-5-20-13z', SKT); path('M-19.500-14Q1-6 22.500-14', null, '#b795f0', 3);
  path('M-13-44Q1-49 14-44L17.500-24Q1-18-15.500-24z', TP); if (!OUT) { path('M-13-44Q-8-46-6-46L-6-21Q-12-22-15.500-24z', TPD); path('M-15-26Q1-20 17-26', null, '#d3effb', 2.500); }
  path('M3-26q-10-6-8-11 3-4 8 0 5-4 8 0 2 5-8 11z', SKT);
  const e = up ? [26, -59] : sit ? [20, -28] : [18 - s * 9, -22]; limb(11, -40, e[0], e[1], 9.500, '#bfe8f9'); dot(e[0], e[1], 5, SK);
  dot(2, -64, 23.500, SK, 22.500); if (!OUT) { path('M-20-66Q-10-60-2-66 8-70 12-73 20-69 25-62L25-68Q18-84 4-84-16-84-20-66z', SKD); }
  path('M-22-60C-27-92 2-99 16-90 29-84 30-69 26-58 21-69 15-74 9-76 4-68-5-64-11-63-14-56-14-50-17-43-22-47-22-54-22-60z', H);
  path(free(`M-22-62C-24-52${-25 + f * .3} -44${-23 + f * .4} ${-33 + r * .4}Q-17-34-14-44-14-54-13-62z`.replace(/ -/g, '-')), H);
  if (!OUT) { path('M-15-79Q-4-92 12-87', null, HL, 5); path('M-17-72q-3 8-2 18M4-88q8 2 14 10', null, HL, 2.200); }
  at(-12, -84, () => { dot(-5, -1, 5, '#ff6fa8', 4, .5); dot(5, -1, 5, '#ff6fa8', 4, -.5); dot(0, 0, 2.600, '#d43a7c'); });
  if (joy) path('M-4-60q5-6 10 0M13-60q4.500-6 9 0', null, INK, 2.800);
  else { const k = t % 3.700 < .12 ? .1 : 1; for (const [x, w] of [[2, 1], [16.500, .9]]) { dot(x, -60, 5 * w, '#fff', 6.500 * k); if (k === 1) { dot(x + .8, -59.500, 3.900 * w, '#8a5230', 5.500); dot(x + .8, -59, 2.200 * w, '#2c1710', 3.500); dot(x + 2, -62, 1.600, '#fff'); dot(x - .5, -57, .9, '#fff'); } } path('M-3.500-62.500q2.500-5 6-4.500 2.500 .2 4 1.800M12.500-65.500q1.500-1.700 4-1.500 3.500 .3 4.700 4.500M-3.500-62.500l-2.500-.8', null, '#4a2a1c', 2.200); }
  path('M-3-72.500q3.500-4 8-4M13.500-76.500q4.500 0 7 3.500', null, HD, 2); path('M11-55q1.500 1 2.500 0', null, '#d98a63', 1.600);
  dot(-5, -52, 5, '#ff8f8f88', 3.200); dot(21, -52, 3.400, '#ff8f8f88', 3);
  if (joy || air || sit) { path('M4-51q5.500 10 11.500 0-6 2-11.500 0z', '#a52b4c'); path('M7-46.500q3 2 6 0', null, '#ff8aa0', 1.800); } else path('M4-51q5.500 5 11 0', null, '#a0423f', 2.200);
  g.restore();
}

/* ── Los gatitos ── */
const NUBE = { w: '#ffffff', sh: '#e4dbf6', ln: '#6b559a', ear: '#ffaccd', eye: '#2f9bdc', col: '#ea4a94' };
const AMIGOS = [
  { name: 'Trébol', fact: 'Le encanta oler las flores', w: '#ffb765', sh: '#f29a42', ln: '#7d4317', ear: '#ffd9b0', eye: '#3da04c', col: '#3da04c', top() { path('M-9-43l3 7M-3-48l3 8M3-49l1 8', null, '#e07f22', 3.500); for (let i = 0; i < 5; i++) dot(-9 + Math.cos(i * 1.257) * 6, -52 + Math.sin(i * 1.257) * 6, 4.500, '#fff'); dot(-9, -52, 3.800, '#ffd23a'); } },
  { name: 'Magdalena', fact: 'Huele a fresa y a vainilla', w: '#ffc2dc', sh: '#f79cc3', ln: '#8d2f60', ear: '#fff', eye: '#9b4fc4', col: '#fff', top() { path('M-7-47q-6-10 6-12 0-9 9-9 9 0 8 9 13 1 8 12-16 7-31 0z', '#fff6e0'); path('M-3-54q12 5 24-1M4-62q6 3 10 0', null, '#f6d9a8', 2.500); dot(9, -71, 4.500, '#e52b45'); } },
  { name: 'Perla', fact: 'Nada como una sirena', w: '#a4ebe0', sh: '#72cfc6', ln: '#1c6a70', ear: '#ffd0e2', eye: '#e0608f', col: '#ffd23a', fin: true, top() { path('M-15-46q-2-14 9-14 11 1 9 13-9 5-18 1z', '#ff9fc0'); path('M-6-47l-5-10M-5-47v-12M-4-47l4-10', null, '#e0608f', 1.800); } },
  { name: 'Luna', fact: 'Solo se despierta de noche', w: '#6f63c9', sh: '#5146a5', ln: '#241c58', ear: '#b9a9ff', eye: '#ffd84d', col: '#ffd84d', top() { path('M5-46a7 7 0 1 0 8-6 9 9 0 0 1-8 6z', '#ffe58a'); star(-12, -15, 4, '#ffe58a'); star(-3, -9, 3, '#ffe58a'); } },
  { name: 'Don Bigotes', fact: 'Es el dueño del castillo', w: '#b9c0d0', sh: '#969fb5', ln: '#373f55', ear: '#f3c9d6', eye: '#c47a1e', col: '#c22436', top() { path('M-3-48h25v-3h-5v-19H2v19h-5z', '#33304a'); path('M2-55h15', null, '#e0364f', 4); path('M10-24q-7-5-13 2-3 3-7 0 3 9 12 6 5-1 8-6 3 5 8 6 9 3 12-6-4 3-7 0-6-7-13-2z', '#5b5168'); } },
];
const drawCat = o => perfil(() => catParts(o), (o.pal || NUBE).ln, 1.8);
function catParts({ walk = 0, moving = 0, t = 0, joy = 0, air = 0, wear = -1, pal = NUBE }) {
  const P = pal, s = moving && !air ? Math.sin(walk * 1.3) : 0, b = air ? 0 : moving ? Math.abs(s) * 2.5 : Math.sin(t * 2.2) * .8, w = Math.sin(t * 3) * 6;
  g.save(); g.translate(0, -b);
  linec(P.w, 8); g.beginPath(); g.moveTo(-14, -13); g.bezierCurveTo(-33, -11, -23, -30, -32 + w * .4, -40 + w * .3); g.stroke(); dot(-32 + w * .4, -40 + w * .3, 4.300, P.ear);
  if (P.fin) at(-32 + w * .4, -42 + w * .3, () => path('M0 4q-14-4-13-16 9 1 13 8 4-7 13-8 1 12-13 16z', '#ff9fc0'), .9, .9, -.3);
  if (wear === 3) for (const k of [0, 1]) at(-6 + k * 5, -25, () => { path('M0 0q-36-28-34 2 2 8 10 7 4 8 12 3 7 3 12-12z', k ? '#fff6c4' : '#ffe06b'); path('M-26 0q8 3 20-1', null, '#f0bd3c', 1.800); }, 1, 1, -.4 + Math.sin(t * 9) * .28 * (air || joy ? 1 : .2));
  const paw = (x, y, c) => { dot(x, y, 5.800, c, 5.200); if (!OUT) path(`M${x + 1} ${y + 1}v2.500M${x + 4} ${y + 1}v2`, null, P.sh, 1.400); };
  if (air) { paw(-19, -9, P.sh); paw(17, -10, P.sh); } else { paw(-12 - s * 6, -5 + b, P.sh); paw(11 + s * 6, -5 + b, P.sh); }
  dot(-2, -15, 17.500, P.w, 11.500); if (!OUT) path('M-18-12q16 12 33 0-3 9-17 9-13 0-16-9z', P.sh);
  if (air) { paw(-15, -5, P.w); paw(20, -15, P.w); } else { paw(-6 + s * 6, -5 + b, P.w); joy ? paw(19, -19, P.w) : paw(6 - s * 6, -5 + b, P.w); }
  path('M-10-37-10-60Q0-57 7-47zM11-47Q18-57 28-59L28-36z', P.w); path('M-6.500-44-6.500-53.500 1-47zM17-47 24.500-53 24.500-43z', P.ear);
  path('M-12-32C-12-46-1-50 9-50 20-50 31-46 31-32 34-29 34-27 31-26 28-18 19-15 9-15-1-15-10-18-13-26-16-27-16-29-12-32z', P.w);
  if (!OUT) { path('M-12-26C-8-19 0-17 9-17 18-17 26-19 30-26 27-17 19-15 9-15-1-15-9-17-12-26z', P.sh); path('M-6-42q5-5 11-5', null, '#ffffffaa', 3); }
  if (P === NUBE) path('M5-50q1-6 5-7-1 4 3 7z', P.w);
  dot(-4.500, -25, 4.200, '#ff9fbf90', 2.800); dot(23.500, -25, 4.200, '#ff9fbf90', 2.800);
  if (joy) path('M-2-31q4.500-6 9 0M13-31q4.500-6 9 0', null, INK, 2.700);
  else { const k = (t + 1) % 4.300 < .12 ? .1 : 1; for (const x of [2.500, 17]) { dot(x, -32, 5.400, INK, 6.600 * k); if (k === 1) { dot(x, -31.500, 4.400, P.eye, 5.500); dot(x + .4, -31.500, 2.300, '#1d1230', 4); dot(x + 1.800, -34.500, 1.900, '#fff'); dot(x - 1.500, -29, 1, '#fff'); } } }
  path('M7.500-27h5l-2.500 3z', '#ee5f97'); path('M10-24q-2 4.500-5.500 2M10-24q2 4.500 5.500 2', null, INK, 1.700); if (joy) path('M7.500-21.500q2.500 5 5 0z', '#d8436f');
  if (!OUT) path('M-9-28l-10-2.500M-9-24.500l-10 1.500M29-28l9-2.500M29-24.500l9 1.500', null, P.ln, 1.300);
  path('M-3-16.500q12 7 24 0', null, P.col, 4); dot(9, -11.500, 4, '#ffc93c'); if (!OUT) { path('M6-11.500h6', null, '#c98a0c', 1.200); dot(8, -13, 1.200, '#fff3c0'); }
  if (P.top) P.top();
  if (wear === 0) at(-8, -52, () => { path('M0 0-15-9q-5 9 0 18zM0 0 15-9q5 9 0 18z', '#ff5fa2'); path('M-4-1l-7-3M4-1l7-3', null, '#c42f74', 1.800); dot(0, 0, 4.500, '#e0418b'); });
  if (wear === 1) { path('M-3-47q-15-9-4-19 4-9 15-6 12-6 16 5 12 5 0 19v1H-3z', '#ffffff'); if (!OUT) path('M4-51v-10M12-52v-10M19-51v-9', null, '#d9d0ea', 2); rr(-5, -51, 30, 7, 3, '#ff8fb8'); }
  if (wear === 2) { path('M-5-38h14l-1 8q-6 6-12 0zM12-38h14l-1 8q-6 6-12 0z', '#2b2350'); path('M-12-37H31', null, '#ff5fa2', 2.800); if (!OUT) path('M-1-35.500l5 0M16-35.500l5 0', null, '#9fd8ff', 2); }
  if (wear === 4) { path('M-4-47-7-66l10 8 6-12 6 12 10-8-3 19z', '#ffcf33'); if (!OUT) path('M-3-49H22', null, '#e0a012', 2.500); dot(9, -54, 3, '#e0418b'); dot(0, -53, 2.100, '#3aa0d8'); dot(18, -53, 2.100, '#3aa0d8'); }
  g.restore();
}

/* ── Objetos ── */
function drawFish(x, y, t) { at(x, y + Math.sin(t * 3 + x) * 4, () => { perfil(() => { path('M9 0 25-12Q21 0 25 12z', '#ff8a2b'); path('M-6-11Q2-19 8-9z', '#ff8a2b'); dot(-3, 0, 18, '#ffb93b', 12.500); }, '#a54c0c', 1.8); path('M-19 4q14 12 32 0-6 8.500-16 8.500T-19 4z', '#f59a22'); path('M3-7q5 7 0 14', null, '#d9781a', 2.200); dot(-11, -3, 4, '#fff'); dot(-11.500, -3, 2.500, INK); dot(-5, -8, 6, '#ffe9b3', 2, -.1); const k = Math.sin(t * 2.5 + x * .01); if (k > .8) star(6, -9, 9 * (k - .8) * 5, '#fff', t); }); }
const FOE = [['#9b7be0', '#7a59c4'], ['#ff9bc4', '#e5679d'], ['#ff7f5e', '#dd5638'], ['#8fa3d8', '#6b7fbd'], ['#e8b13c', '#c48a1c']];
function drawFoe(f, t, k) {
  const b = Math.sin(t * 7 + f.x * .02) * 2, [c, d] = FOE[k];
  at(f.x, f.y, () => {
    if (f.fly) { const w = Math.sin(t * 22) * .5; for (const s of [-1, 1]) at(s * 17, -28, () => dot(s * 13, 0, 17, '#ffffffc8', 9), 1, 1, s * (.5 + w)); }
    perfil(() => { if (!f.fly) { dot(-10, -4, 8.500, d, 5); dot(11, -4, 8.500, d, 5); if (k === 2) for (const s of [-1, 1]) { limb(s * 18, -18, s * 30, -28 + b, 5, d); path(`M${s * 30}-28l${s * -5}-13 ${s * 9} 4 ${s * 6} 7z`, c); } }
      path(free(`M-25-20C-25${-44 - b} 25${-44 - b} 25-20 25-1-25-1-25-20z`), c);
      if (k === 0) path('M-2-38q-4-12-14-10 2 10 14 10zM0-38q6-12 15-8-4 10-15 8z', '#4fb75a'); if (k === 1) for (const [x, y] of [[-14, -30], [-4, -36], [8, -35], [17, -28]]) dot(x, y, 2.300, '#fff'); if (k === 3) { dot(-14, -32, 11, c); dot(12, -34, 13, c); } if (k === 4) { path('M-19-29Q0-60 19-29z', '#c9cede'); path('M0-45q4-14 14-11-2 9-14 11z', '#e0364f'); } }, INK, 2);
    if (k !== 3) path('M-24-16C-20-3 20-3 24-16 24-2-24-2-24-16z', d);
    dot(-4, -22, 6.500, '#fff', 7.500); dot(11, -22, 6, '#fff', 7.500); dot(-1.500, -21, 3.200, INK, 4.300); dot(13, -21, 3.200, INK, 4.300); path('M-12-32l12 4.500M19-32l-11 4.500', null, INK, 3.500); path('M-1-9q5-5 10 0', null, INK, 2.600);
  }, f.dir * 1.05, 1.05);
}
function drawSpring(s) { const k = s.t > 0 ? 1 - Math.sin(s.t * 12) * .4 : 1; at(s.x, s.y, () => { perfil(() => { rr(-12, -20, 24, 20, 7, '#fff3dc'); path('M-36-16q0-32 36-32t36 32q-36 10-72 0z', '#ff5a7a'); }); path('M-34-17q34 8 68 0 1 2 1.500 1-35 10-71 0z', '#d93a5e'); dot(-15, -31, 6.500, '#fff', 5); dot(12, -36, 5.500, '#fff', 4); dot(23, -22, 5, '#fff', 4); dot(-5, -10, 2, INK); dot(6, -10, 2, INK); path('M-2-6q2.500 2 5 0', null, INK, 1.500); }, 1.05, 1.05 * k); }
function drawYarn(y, t) { glow(y.x, y.y, 95 + Math.sin(t * 4) * 10, '#fff27a', .9); at(y.x, y.y + Math.sin(t * 3) * 6, () => { for (let i = 0; i < 4; i++) star(Math.cos(t * 1.5 + i * 1.57) * 44, Math.sin(t * 1.5 + i * 1.57) * 44, 7, '#fff'); perfil(() => { path('M18 14q14 12 26 2', null, '#ff5fa2', 4); dot(0, 0, 25, '#ff5fa2'); }, '#8d1f55', 2); path('M-20-10q20-14 38 2M-23 0q22-16 45 4M-20 12q18-14 36 2M-8-22q-12 22 0 44M6-23q-10 24 2 45', null, '#ffb0d2', 2.800); }, 1.1, 1.1, Math.sin(t * 2) * .2); }
function drawBubble(x, y, r, t) { dot(x, y, r, '#c9f1ff50'); g.strokeStyle = '#ffffffe0'; g.lineWidth = 3.5; g.stroke(); dot(x - r * .42, y - r * .45, r * .18, '#ffffffc0', r * .1, -.7); path(free(`M${x + r * .5} ${y + r * .62}Q${x + r * .72} ${y + r * .42} ${x + r * .8} ${y + r * .15}`), null, '#ffffff90', 4); }
function drawDolphin(t, air) { perfil(() => { path('M-52-6Q-76-26-84-16-78-6-84 8-70 10-52 0z', '#3f8fd0'); path('M-4-26Q-8-50-26-50-20-36-22-22z', '#3f8fd0'); path('M-58-2Q-30-32 18-28 46-26 54-10 74-10 80-3 74 4 56 4 34 22-8 18-40 14-58-2z', '#54a9e6'); path('M8 8q-8 20-24 20 4-12 8-20z', '#3f8fd0'); }, '#1c3f77', 2.2); path('M-46 4Q0 14 56 2 34 21-8 17-34 12-46 4z', '#dff3ff'); path('M-30-19Q0-26 26-23', null, '#9ad6fa', 5); dot(42, -10, 4.500, INK, 5.500); dot(43.500, -12, 1.600, '#fff'); path('M54 0q8 4 18-1', null, '#1c3f77', 2.200); dot(38, -2, 5, '#ff9fbf90', 3); }
function drawBalloon(t) { // globo con cara de gato; el origen es el suelo de la cesta
  path('M-30-30-44-128M30-30 44-128M-12-30-16-128M12-30 16-128', null, '#8a5a3a', 2.500);
  perfil(() => { path('M-66-238-70-296-22-268zM66-238 70-296 22-268z', '#ff7fb3'); path('M0-280C-62-280-92-240-92-200-92-160-50-132-26-120H26C50-132 92-160 92-200 92-240 62-280 0-280z', '#ff9cc6'); }, '#8d2f60', 2.6);
  path('M-34-272C-60-240-60-160-22-120H-26C-50-132-92-160-92-200-92-236-66-266-34-272z', '#ff7fb3'); path('M34-272C60-240 60-160 22-120H26C50-132 92-160 92-200 92-236 66-266 34-272z', '#ff7fb3'); path('M-52-254q16-14 34-16', null, '#ffffffb0', 8);
  dot(-28, -204, 10, INK, 13); dot(28, -204, 10, INK, 13); dot(-24, -209, 4, '#fff'); dot(32, -209, 4, '#fff'); path('M-7-190h14l-7 8z', '#c42f74'); path('M0-182q-6 10-16 4M0-182q6 10 16 4', null, INK, 3.500); path('M-52-190l-24-4M-52-180l-24 4M52-190l24-4M52-180l24 4', null, '#fff', 3);
}
function drawBasket() { perfil(() => path('M-38-30H38L31 12Q0 18-31 12z', '#d99a55'), '#6a3d18', 2.2); path('M-36-18H36M-34-6H34M-32 6H32M-20-30l3 44M0-30v45M20-30l-3 44', null, '#a8682c', 2.500); rr(-42, -35, 84, 10, 5, '#f0bd7c'); }
const ARCO = ['#ff5d6c', '#ff9d3d', '#ffdc45', '#5fcf6f', '#46a8ef', '#a274ea'];
function drawRainbow(v, cx, VW) { const a = Math.max(v.x0, cx - 40), b = Math.min(v.x1, cx + VW + 40); if (a >= b) return; g.lineCap = 'butt'; ARCO.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 14; g.beginPath(); for (let x = a; x <= b + 19; x += 20) g.lineTo(Math.min(x, b), viajeY(v, x) + 8 + i * 12.5); g.stroke(); }); g.strokeStyle = '#ffffff90'; g.lineWidth = 4; g.beginPath(); for (let x = a; x <= b + 19; x += 20) g.lineTo(Math.min(x, b), viajeY(v, x) + 4); g.stroke(); }
function drawHouse(G, t, open) {
  at(G.x + 190, G.y, () => {
    perfil(() => { path('M-82-96-78-176-32-134zM82-96 78-176 32-134z', '#ff8fb8'); path('M-88 0v-82q0-64 88-64t88 64V0z', '#ff9ac2'); }, '#8d2f60', 2.6);
    path('M88 0V-82Q88-128 44-141 62-110 58 0z', '#f277a9'); path('M-70-116-68-155-46-136zM70-116 68-155 46-136z', '#ffd6e6'); path('M-86-52q86 22 172 0v13q-86 22-172 0z', '#ea5c97');
    for (const s of [-1, 1]) { dot(s * 42, -94, 16, INK, 17); dot(s * 42, -94, 13.500, '#fff6bf', 14.500); dot(s * 42 + 2, -94, 5, INK, 10); dot(s * 42 + 5, -100, 3, '#fff'); }
    path('M-8-82h16l-8 9z', '#c42f74'); path('M-60-78l-28-5M-60-70l-28 4M60-78l28-5M60-70l28 4', null, '#fff', 3);
    perfil(() => path('M-32 0v-34q0-32 32-32t32 32V0z', open ? '#fff3a8' : '#8d63d6'), '#5a2a78', 2); if (!open) { path('M0-64V0', null, '#6f48b8', 2); dot(19, -26, 4.500, '#ffc93c'); }
  });
}
function drawPinata(G, t, hits, shake) {
  if (hits >= 5) return; at(G.x + 10, G.y - 300, () => { limb(0, -400, 0, 60, 4, '#fff'); g.translate(0, 95); perfil(() => { path('M0-62 16-22 60-18 26 10 36 54 0 30-36 54-26 10-60-18-16-22z', '#ff5fa2'); for (const [x, y] of [[0, -62], [60, -18], [36, 54], [-36, 54], [-60, -18]]) for (let i = -1; i < 2; i++) limb(x, y, x * 1.32 + i * 7, y * 1.32 + Math.abs(i) * -3 + Math.sin(t * 5 + i + x) * 4, 4, ['#ffd23a', '#46c7e8', '#7ad05a'][i + 1]); }, '#8d1f55', 2.4);
    path('M0-46 12-16 44-14 20 6 27 38 0 21-27 38-20 6-44-14-12-16z', '#ffd23a'); path('M0-27 7-9 25-8 11 4 15 21 0 11-15 21-11 4-25-8-7-9z', '#46c7e8'); dot(-6, -1, 3.500, INK, 5); dot(7, -1, 3.500, INK, 5); path('M-4 7q4 5 9 0', null, INK, 2.400);
    if (hits) path(['', 'M-30-14l10 6-4 9', 'M-30-14l10 6-4 9 12 8M30-12l-8 9', 'M-30-14l10 6-4 9 12 8-2 14M30-12l-8 9 6 10-10 6', 'M-30-14l10 6-4 9 12 8-2 14M30-12l-8 9 6 10-10 6 3 16M0-50l-5 16 9 7'][hits], null, INK, 3); }, 1.15, 1.15, Math.sin(t * 2) * .05 + shake);
}

/* ── Mundos ── */
const WORLDS = [
  { sky: ['#3fb8ec', '#d8f6e4'], far: ['#b5ebbd', '#8fd8a4'], near: ['#7bd68a', '#48ae6a'], top: '#56c04f', edge: '#2c8a3d', hi: '#a5ea74', body: '#cf9058', deep: '#a96b3e', spot: '#e6b27c', plat: '#f7b94f' },
  { sky: ['#ff9ccb', '#fff0d2'], far: ['#ffdced', '#ffbeda'], near: ['#ffacd0', '#f27fb3'], top: '#fffaf2', edge: '#e6a3c0', hi: '#ffffff', body: '#d28552', deep: '#a65f36', spot: '#ffd49a', plat: '#ff74ad' },
  { sky: ['#1ea6ee', '#c8f2fb'], far: ['#4bb4e6', '#2f8fd4'], near: ['#2c8bd0', '#1b6cb4'], top: '#ffeaac', edge: '#d5a24a', hi: '#fffbe0', body: '#f1c878', deep: '#d3a052', spot: '#fff0c4', plat: '#ff8358', sea: '#1ba3cb' },
  { sky: ['#1d1857', '#9d78da'], far: ['#6c5bc0', '#4c3f9e'], near: ['#8472d4', '#5a4bb0'], top: '#ffffff', edge: '#a894e0', hi: '#ffffff', body: '#d6caf6', deep: '#ab9ae0', spot: '#f0eaff', plat: '#ffd34f' },
  { sky: ['#ff7850', '#ffe6a6'], far: ['#f08a86', '#d96272'], near: ['#c4557c', '#8f3866'], top: '#ffd046', edge: '#c8821a', hi: '#fff0a0', body: '#b0639c', deep: '#854578', spot: '#d58cc0', plat: '#4fc7bd' },
];
let gradKey = '', grads = {}; // los degradados se guardan mientras no cambie el tamaño
const grad = (k, y0, y1, c) => grads[k] || (grads[k] = (() => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); return q; })());
function drawSky(k, W, H, cam, t, floor) {
  const w = WORLDS[k], id = [k, W | 0, H | 0, floor | 0].join(); if (id !== gradKey) { gradKey = id; grads = {}; }
  g.fillStyle = grad('sky', 0, floor, w.sky); g.fillRect(0, 0, W, H);
  const loop = (p, step, f) => { const o = cam * p; for (let i = Math.floor(o / step) - 1; i * step - o < W + step; i++) f(i * step - o, i); };
  if (k === 3) { loop(.05, 60, (x, i) => { const y = hash(i + .3) * floor * .75, q = .6 + Math.sin(t * 2 + i) * .4; i % 5 ? dot(x + hash(i) * 50, y, 1.200 + hash(i * 3) * 2 * q, '#fff6c8') : star(x, y, 5 + q * 4, '#fff3b0'); }); glow(W * .74, 130, 190, '#ffe9a0', .5); perfil(() => dot(W * .74, 130, 56, '#fff0b0'), '#e8c860', 2); dot(W * .74 - 15, 118, 9, '#ecd587'); dot(W * .74 + 18, 145, 12, '#ecd587'); dot(W * .74 + 16, 108, 5, '#ecd587'); }
  else { glow(W * .76, 120, 250, '#fff7c0', .85); dot(W * .76, 120, 54, '#fff3a6'); dot(W * .76, 120, 44, '#fffbd8'); g.save(); g.translate(W * .76, 120); g.rotate(calm2 ? 0 : t * .06); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); path('M-7-66 0-90 7-66z', '#fff3a6'); } g.restore(); }
  const cc = k === 3 ? ['#a797ea', '#8673d0'] : ['#ffffff', k === 1 ? '#ffd9ea' : k === 4 ? '#ffd3b4' : '#d3eefb'];
  const puff = (x, y, s) => at(x, y, () => { for (const [d, c] of [[7, cc[1]], [0, cc[0]]]) { dot(-40, 6 + d, 26, c, 18); dot(-12, -8 + d, 32, c, 27); dot(22, -4 + d, 30, c, 23); dot(48, 8 + d, 21, c, 14); } }, s);
  loop(.1, 330, (x, i) => puff(x + hash(i) * 120 + (calm2 ? 0 : (t * 7) % 330), 80 + hash(i + 9) * 170, .65 + hash(i + 4) * .7));
  const hill = (x, r, key, y = floor) => { g.fillStyle = grad(key, floor - 190, floor + 30, w[key]); g.beginPath(); g.ellipse(x, y, r, r * .72, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffffff40'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, r - 2, r * .72 - 2, 0, Math.PI * 1.15, Math.PI * 1.6); g.stroke(); };
  const under = c => { g.fillStyle = c; g.fillRect(0, floor + 5, W, H); };
  if (k === 0) { loop(.18, 330, (x, i) => hill(x, 220 + hash(i) * 70, 'far', floor + 10)); loop(.3, 110, (x, i) => { const h = 50 + hash(i) * 40; limb(x, floor, x, floor - h, 7, '#8a6038'); dot(x, floor - h - 26, 32, '#62c37c', 36); dot(x - 7, floor - h - 34, 20, '#86d998', 22); if (i % 3 === 0) for (const [a, b] of [[-14, -20], [9, -36], [14, -12]]) dot(x + a, floor - h + b, 4, '#ff6f7f'); }); loop(.42, 300, (x, i) => hill(x + 60, 150 + hash(i + 2) * 60, 'near', floor + 50)); under('#48ae6a'); }
  if (k === 1) { loop(.18, 330, (x, i) => hill(x, 220 + hash(i) * 60, 'far', floor + 10)); loop(.3, 520, (x, i) => at(x + 90, floor + 8, () => { for (const [y, r, c, d] of [[0, 92, '#ffd9a8', '#eab679'], [-62, 70, '#fff', '#f3d9e6'], [-118, 48, '#ff9cc6', '#ef79ab']]) { rr(-r, y - 62, r * 2, 62, 8, d); rr(-r, y - 62, r * 1.500, 62, 8, c); for (let q = -r + 10; q < r; q += 20) dot(q, y - 60, 12, i % 2 ? '#ff6fa5' : '#8fdcc8', 12 + hash(q) * 8); } dot(0, -186, 11, '#e52b45'); path('M0-196q3-12 11-14', null, '#5a8a3a', 3); }));
    loop(.42, 380, (x, i) => { limb(x, floor + 10, x, floor - 180, 13, '#fff'); limb(x + 3, floor + 10, x + 3, floor - 180, 5, '#f3c6da'); perfil(() => dot(x, floor - 210, 48, i % 2 ? '#ff5f8a' : '#6cc4f2'), '#ffffff', 5); path3swirl(x, floor - 210); }); loop(.42, 300, (x, i) => hill(x + 60, 130 + hash(i + 2) * 40, 'near', floor + 60)); under('#f27fb3'); }
  if (k === 2) { g.fillStyle = grad('far', floor - 175, floor - 60, w.far); g.fillRect(0, floor - 175, W, H); loop(.12, 900, x => at(x + 620, floor - 172, () => { path('M-130 0Q-60-90 0-70 70-100 140 0z', '#69c08a'); path('M-130 0Q-60-90-10-72-60-50-50 0z', '#8bd6a2'); rr(-12, -150, 26, 82, 3, '#fff'); rr(-12, -128, 26, 16, 0, '#e8503f'); rr(-12, -98, 26, 16, 0, '#e8503f'); rr(-16, -170, 34, 22, 4, '#ffe58a'); path('M-19-170 1-190 21-170z', '#e8503f'); }));
    loop(.3, 700, (x, i) => at(x + 300, floor - 160 + Math.sin(t + i) * 3, () => { path('M-6-8v-94l-48 94zM5-8v-80q40 34 44 80z', '#fff'); path('M-6-8v-94q-4 50-20 94z', '#dcebf5'); path('M-54-2H54L36 26H-36z', '#e8503f'); path('M-50 6H50', null, '#fff', 4); })); g.fillStyle = grad('near', floor - 95, floor + 60, w.near); g.fillRect(0, floor - 95, W, H); loop(.36, 110, (x, i) => at(x + Math.sin(t + i) * 8, floor - 140 + (i % 4) * 32, () => path('M0 0q12-9 24 0 12 9 24 0', null, '#ffffff80', 3.500))); }
  if (k === 3) { loop(.18, 330, (x, i) => hill(x, 200 + hash(i) * 60, 'far', floor + 30)); loop(.3, 620, (x, i) => at(x + 260, floor - 130, () => { at(0, 0, () => { for (const [a, r] of [[-70, 34], [-25, 46], [30, 48], [75, 32]]) dot(a, 26, r, '#c6b9f4', r * .7); }); rr(-32, -84, 64, 92, 5, '#efe6ff'); rr(6, -84, 26, 92, 5, '#d3c5f3'); path('M-42-82 0-140 42-82z', '#ff8fc0'); path('M8-84 0-140 42-82z', '#e56fa5'); rr(-10, -28, 20, 36, 10, '#7a62c4'); dot(0, -58, 9, '#ffe58a'); })); loop(.42, 300, (x, i) => hill(x + 60, 150 + hash(i + 2) * 60, 'near', floor + 60)); under('#5a4bb0'); }
  if (k === 4) { loop(.2, 520, (x, i) => { for (const [a, b, h, c, d] of [[0, 84, 250, '#f39a90', '#dc7078'], [180, 76, 300, '#f39a90', '#dc7078'], [76, 112, 180, '#f8b3a2', '#e88a86']]) { rr(x + a, floor - h, b, h + 40, 4, c); rr(x + a + b * .6, floor - h, b * .4, h + 40, 4, d); path(free(`M${x + a - 10} ${floor - h}L${x + a + b / 2} ${floor - h - 96}L${x + a + b + 10} ${floor - h}z`), '#c94f72'); path(free(`M${x + a + b * .55} ${floor - h}L${x + a + b / 2} ${floor - h - 96}L${x + a + b + 10} ${floor - h}z`), '#a83c60'); path5flag(x + a + b / 2, floor - h - 122, Math.sin(t * 3 + a) * 3, '#ffd23a'); limb(x + a + b / 2, floor - h - 94, x + a + b / 2, floor - h - 122, 3, '#8a3355'); rr(x + a + b / 2 - 10, floor - h + 34, 20, 36, 10, '#ffeaa0'); } }); loop(.42, 330, (x, i) => hill(x, 200, 'near', floor + 70)); under('#8f3866'); }
  if (!calm2) for (let i = 0; i < 14; i++) { const x = ((hash(i) * W * 1.300 + t * (8 + i) * (k === 2 ? .4 : 1) - cam * .5) % (W + 60) + W + 60) % (W + 60) - 30, u = (hash(i + 5) * floor + t * (k === 2 || k === 4 ? -16 : 20)) % floor, y = (u + floor) % floor; if (k === 0) dot(x, y + Math.sin(t + i) * 12, 5, i % 2 ? '#ffc0dc' : '#fff', 3, t + i); else if (k === 1) at(x, y, () => rr(-6, -2, 12, 4, 2, ARCO[i % 6]), 1, 1, t + i); else if (k === 2) { g.strokeStyle = '#ffffffa0'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 5 + hash(i) * 7, 0, TAU); g.stroke(); } else star(x, y, 3 + hash(i) * 4, k === 3 ? '#fff6c8' : '#fff3b0', t + i); }
}
const calm2 = matchMedia('(prefers-reduced-motion:reduce)').matches;
function drawCell(k, c, r, v, L, x, y, t, hit, top) {
  const w = WORLDS[k], C = (a, b) => L.cells.get(a + ',' + b), full = q => q === 1 || q === 5;
  if (v === 1 || v === 5) {
    const l = c < 1 || full(C(c - 1, r)), q = c > L.w - 2 || full(C(c + 1, r)), d = top - r; g.fillStyle = d < 1 ? w.body : d < 2 ? w.body : w.deep; g.fillRect(x - .5, y - .5, T + 1, T + 1);
    if (d === 2) for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y, 12, w.body, 7 + hash(c * 2 + i) * 7);
    if (d >= 1 || v === 1) { const h1 = hash(c * 7 + r * 13); if (h1 > .4) { const px = x + 14 + hash(c + r * 3) * 34, py = y + 34 + hash(c * 3 + r) * 18; dot(px, py + 2, 8, '#00000018', 6); dot(px, py, 8, w.spot, 6); dot(px - 2, py - 2, 3, '#ffffff60', 1.800); } }
    if (!l) { g.fillStyle = '#ffffff30'; g.fillRect(x, y, 6, T + 1); } if (!q) { g.fillStyle = '#00000020'; g.fillRect(x + T - 9, y, 9, T + 1); }
    if (v === 5) { const j = calm2 ? 0 : Math.sin(t * 5 + c * .9) * 3; rr(x - 1, y - 2 + j, T + 2, 46, [l && C(c - 1, r) === 5 ? 0 : 16, q && C(c + 1, r) === 5 ? 0 : 16, 0, 0], '#e63d7c'); rr(x - 1, y + 2 + j, T + 2, 34, 0, '#ff6fa3'); path(free(`M${x + 6} ${y + 10 + j}h26M${x + 44} ${y + 10 + j}h8`), null, '#ffd0e2', 5); dot(x + 22, y + 26 + j, 4, '#ff9fc2'); dot(x + 48, y + 30 + j, 3, '#ff9fc2'); return; }
    if (d === 0) { const cap = [l ? 0 : 13, q ? 0 : 13, q ? 0 : 10, l ? 0 : 10], X = x - (l ? 1 : 7), W = T + (l ? 1 : 7) + (q ? 1 : 7); rr(X, y + 1, W, 26, cap, w.edge); for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y + 24, 11.500, w.edge, 8 + hash(c * 3 + i) * 9); rr(X, y - 4, W, 26, cap, w.top); for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y + 19, 11, w.top, 8 + hash(c * 3 + i) * 9); rr(X + (l ? 0 : 7), y - 2, W - (l ? 0 : 7) - (q ? 0 : 7), 5, 0, w.hi);
      if (k === 0) for (let i = 0; i < 4; i++) { const gx = x + 7 + i * 16 + hash(c + i) * 6; path(free(`M${gx} ${y - 2}q${Math.sin(t * 2 + c + i) * 2 - 2}-8 ${Math.sin(t * 2 + c + i) * 3 - 3}-12`), null, i % 2 ? w.top : w.hi, 3); } if (k === 1) for (let i = 0; i < 3; i++) at(x + 10 + i * 20 + hash(c + i) * 8, y + 9 + hash(c * i + 1) * 8, () => rr(-4, -1.500, 8, 3, 1.500, ARCO[(c + i * 2) % 6]), 1, 1, hash(c + i * 4) * 6); }
  } else if (v === 2) { const l = C(c - 1, r) === 2, q = C(c + 1, r) === 2, R = [l ? 0 : 13, q ? 0 : 13, q ? 0 : 13, l ? 0 : 13]; rr(x - (l ? 1 : 2), y - 2, T + (l ? 1 : 2) + (q ? 1 : 2), 30, R, INK); rr(x + (l ? -1 : 0), y, T + (l ? 1 : 0) + (q ? 1 : 0), 26, R, w.plat); g.fillStyle = '#00000022'; g.fillRect(x + (l ? 0 : 6), y + 18, T - (l ? 0 : 6) - (q ? 0 : 6), 6); g.fillStyle = '#ffffff90'; g.fillRect(x + (l ? 0 : 10), y + 4, T - (l ? 0 : 10) - (q ? 0 : 10), 5); }
  else { const used = v === 4; y -= Math.sin(Math.min(1, hit) * Math.PI) * 16; rr(x + 1, y + 1, T - 2, T - 2, 16, used ? '#8c7fa8' : '#8a4b08'); rr(x + 4, y + 4, T - 8, T - 8, 13, used ? '#cfc4de' : '#eba01b'); rr(x + 4, y + 4, T - 8, T - 15, 13, used ? '#e9e2f2' : '#ffd047'); if (!used) { rr(x + 10, y + 8, 26, 5, 3, '#fff2b8'); for (const [a, b] of [[12, 52], [52, 52]]) dot(x + a, y + b, 2.500, '#8a4b08'); } at(x + 32, y + 32, () => { const p = used ? '#b7a9cc' : '#fff'; dot(0, 7, 11, p, 9); dot(-13, -4, 5, p, 6); dot(-5, -12, 5, p, 6); dot(5, -12, 5, p, 6); dot(13, -4, 5, p, 6); }); }
}
function drawDeco(k, c, x, y, t) {
  const h = hash(c * 5.700 + k); if (h > .55) return; const v = h * 10 | 0, sw = Math.sin(t * 1.600 + c) * 3; x += 32;
  if (k === 0) { if (v < 3) { const col = ['#ff6fa5', '#ffffff', '#ffc93c'][v]; path(free(`M${x} ${y}q-3-16 ${sw}-32`), null, '#3a9448', 4.500); dot(x - 8, y - 12, 8, '#4fb75a', 4, .5); dot(x + 8, y - 16, 8, '#4fb75a', 4, -.5); perfil(() => { for (let i = 0; i < 5; i++) dot(x + sw + Math.cos(i * 1.257) * 9, y - 38 + Math.sin(i * 1.257) * 9, 7, col); }, '#a03a66', 1.4); dot(x + sw, y - 38, 6, '#f28a1c'); dot(x + sw - 1.500, y - 40, 2, '#ffd98a'); } else { dot(x - 16, y - 10, 22, '#2f8a43', 19); dot(x + 14, y - 14, 26, '#2f8a43', 24); dot(x - 18, y - 14, 18, '#46a858', 15); dot(x + 12, y - 19, 22, '#46a858', 19); dot(x + 6, y - 27, 9, '#6cc977', 6); } }
  if (k === 1) { if (v < 2) { limb(x, y, x, y - 48, 7, '#fff'); perfil(() => dot(x, y - 60, 21, v ? '#8f6fe0' : '#ff5f8a'), '#fff', 3); path3swirl(x, y - 60, .45); } else if (v < 5) at(x, y, () => { perfil(() => { path('M-20-26h40l-7 26h-26z', '#e39a5a'); dot(0, -29, 24, v % 2 ? '#ffc2dc' : '#b5ecdc', 13); dot(0, -41, 16, v % 2 ? '#ffd6e8' : '#d0f5ea', 11); dot(0, -53, 7, '#e8324a'); }, '#8d2f60', 1.8); path('M-10-24l3 22M0-23v22M10-24l-3 22', null, '#b8723a', 2); path('M-16-34q8-6 18-4', null, '#fff', 3); }); }
  if (k === 2) { if (v < 1) { path(free(`M${x - 6} ${y}Q${x - 2} ${y - 60} ${x + 8} ${y - 110}h9Q${x + 10} ${y - 50} ${x + 8} ${y}z`), '#b57a45'); for (const r of [-165, -125, -80, -40, -5]) at(x + 12, y - 110, () => { path('M0 0q32-24 66 8-34-6-66 0z', '#2c9156'); path('M4-1q28-14 56 6', null, '#58bd7c', 2.500); }, 1, 1, r * Math.PI / 180 + sw * .012); dot(x + 6, y - 106, 6, '#7a4a28'); dot(x + 18, y - 104, 6, '#8a5630'); } else if (v < 3) perfil(() => star(x, y - 15, 21, '#ff7f6a', .2), '#a53a28', 1.6); else if (v < 5) { perfil(() => path(free(`M${x - 24} ${y}q0-34 24-34t24 34z`), '#ffc4d9'), '#a8446f', 1.6); path(free(`M${x} ${y - 3}v-26M${x - 6} ${y - 3}l-9-20M${x + 6} ${y - 3}l9-20`), null, '#f08db0', 2.800); } }
  if (k === 3 && v < 4) { limb(x, y, x, y - 34, 4.500, '#fff6c8'); glow(x, y - 48, 40, '#ffe58a', .6); perfil(() => star(x, y - 48 + sw * .5, 19, '#ffdb55', sw * .05), '#b9851a', 1.6); dot(x - 4, y - 50 + sw * .5, 1.800, INK); dot(x + 4, y - 50 + sw * .5, 1.800, INK); }
  if (k === 4) { if (v < 2) { limb(x, y, x, y - 72, 7, '#fff'); path5flag(x, y - 72, sw, v ? '#4fc7bd' : '#e0418b'); dot(x, y - 75, 5, '#ffd23a'); } else if (v < 5) { glow(x, y - 54, 60, '#ffcf5a', .6); rr(x - 15, y - 40, 30, 40, 6, '#5f2f58'); rr(x - 12, y - 38, 12, 36, 4, '#8d4680'); path(free(`M${x - 13} ${y - 40}Q${x - 12} ${y - 62} ${x + sw} ${y - 76}Q${x + 14} ${y - 58} ${x + 13} ${y - 40}z`), '#ff8a2e'); path(free(`M${x - 7} ${y - 40}Q${x - 5} ${y - 54} ${x + sw * .5} ${y - 62}Q${x + 8} ${y - 52} ${x + 7} ${y - 40}z`), '#fff0a0'); } }
}
function path3swirl(x, y, s = 1) { g.strokeStyle = '#ffffffd0'; g.lineWidth = 8 * s; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 13; a += .3) g.lineTo(x + Math.cos(a) * a * 3 * s, y + Math.sin(a) * a * 3 * s); g.stroke(); }
function path5flag(x, y, s, c) { path(free(`M${x} ${y}Q${x + 17} ${y - 3 + s} ${x + 36} ${y + 12 + s}Q${x + 16} ${y + 15 - s} ${x} ${y + 25}z`), c); }
