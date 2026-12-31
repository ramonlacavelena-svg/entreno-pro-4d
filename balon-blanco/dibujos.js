/* Todos los dibujos, en canvas. Los personajes tienen el origen en los pies y miran a la derecha.
   perfil(): dibuja dos veces, la primera engordada y en un solo color, y así queda un contorno limpio. */
'use strict';
const TAU = Math.PI * 2, INK = '#26304f';
let g, OUT = 0, LINE = INK;
const fillc = c => { g.fillStyle = OUT ? LINE : c; }, linec = (c, w) => { g.strokeStyle = OUT ? LINE : c; g.lineWidth = w + OUT * 2; g.lineCap = g.lineJoin = 'round'; };
const dot = (x, y, r, c, ry = r, rot = 0) => { fillc(c); g.beginPath(); g.ellipse(x, y, r + OUT, ry + OUT, rot, 0, TAU); g.fill(); };
const cache = {}, path = (d, c, line, w = 2) => { const p = d instanceof Path2D ? d : cache[d] || (cache[d] = new Path2D(d)); if (c) { fillc(c); g.fill(p); if (OUT) { linec(c, 0); g.stroke(p); } } if (line) { linec(line, w); g.stroke(p); } };
const limb = (x, y, x2, y2, w, c) => { linec(c, w); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };
const rr = (x, y, w, h, r, c) => { fillc(c); g.beginPath(); g.roundRect(x - OUT, y - OUT, w + OUT * 2, h + OUT * 2, r); g.fill(); };
const at = (x, y, f, s = 1, sy = s, rot = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, sy); f(); g.restore(); };
const perfil = (f, c = INK, o = 2) => { LINE = c; OUT = o; f(); OUT = 0; f(); };
const hash = n => { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); };
const glow = (x, y, r, c, a = 1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
const calm2 = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Personajes: dibujos sencillos, sin escudo ni publicidad. pose = cómo celebra cada uno */
const PINK = '#f58bb5', GREEN = '#0f6b4f', DEEP = '#0b4d3a';
const KID = { skin: '#f8cfab', dark: '#eaae86', hair: '#d6b87c', hair2: '#f3e0b2', hair3: '#b1925a', style: 'flequillo', eyes: '#6d8fae', num: 26, leg: 17, boot: '#2f7fe0' };
const STARS = [
  { name: 'Courtois', fact: '¡El portero mide dos metros!', num: 1, skin: '#f5cba8', dark: '#e2a988', hair: '#80603f', hair2: '#a5815a', style: 'corto', beard: '#a07a55', eyes: '#5f8fa8', gk: true, leg: 38, boot: '#f4f4fa' },
  { name: 'Bellingham', fact: '¡Abre los brazos cuando marca!', num: 5, skin: '#b47c54', dark: '#96623f', hair: '#2a1b16', hair2: '#4b3226', style: 'rizos', beard: '#8f5f3e', leg: 31, boot: '#ffd23a', pose: 'cruz' },
  { name: 'Valverde', fact: '¡Es el capitán del equipo!', num: 8, skin: '#f0c09a', dark: '#d99f78', hair: '#3b291f', hair2: '#5f4433', style: 'corto', beard: '#c99a78', leg: 30, boot: '#35b6e8', band: true },
  { name: 'Vinícius', fact: '¡Baila cuando mete un gol!', num: 7, skin: '#6b442d', dark: '#53321f', hair: '#1c1311', hair2: '#40302a', style: 'trenzas', leg: 29, boot: '#ff7a45', pose: 'baile' },
  { name: 'Mbappé', fact: '¡Metió tres goles en una final del Mundial!', num: 10, skin: '#8f5f40', dark: '#744a30', hair: '#241814', style: 'rapado', leg: 30, boot: '#c77dff', pose: 'cruzados' },
];
const drawPlayer = (o, a) => { const b = o.pose === 'baile' && a.joy && !calm2; g.save(); if (b) { g.translate(Math.sin(a.t * 7) * 7, 0); g.rotate(Math.sin(a.t * 7) * .13); } perfil(() => parts(o, a), INK, 1.9); g.restore(); };
function parts(o, { walk = 0, air = 0, joy = 0, t = 0, moving = 0, flip = false }) {
  const s = moving && !air ? Math.sin(walk) : 0, bob = air ? 0 : moving ? Math.abs(Math.cos(walk)) * 3 : Math.sin(t * 2.5), G = o.leg, D = 17 - G, up = joy || air < 0;
  const W = o.gk ? '#ff9f43' : '#ffffff', WS = o.gk ? '#e27f22' : '#dcdcec', SH = o.gk ? '#3a3f5c' : '#ffffff', SHS = o.gk ? '#2b2f49' : '#dcdcec', hand = o.gk ? '#fff27a' : o.skin, R = o.gk ? 7.5 : 5;
  const leg = (x, y, x2, y2, back) => { const m = q => [x + (x2 - x) * q, y + (y2 - y) * q]; limb(x, y, x2, y2, 10, back ? o.dark : o.skin); limb(...m(.45), x2, y2, 10.5, back ? SHS : SH); limb(...m(.47), ...m(.5), 10.5, o.gk ? W : GREEN); };
  const boot = (x, y, a, back) => at(x, y, () => { path('M-7-6h9q3 4 9 5 3 1 2 5H-7q-3-5 0-10z', o.boot); if (back) path('M-7-6h9q3 4 9 5 3 1 2 5H-7q-3-5 0-10z', '#00000026'); if (!OUT) limb(-6, 4.5, 11, 4.5, 2, '#ffffffd0'); }, 1, 1, a);
  g.save(); g.translate(0, -bob);
  if (air) { leg(-6, -G, -14, -9, 1); boot(-16, -5, .5, 1); leg(7, -G, 14, -12); boot(16, -8, -.25); }
  else { const k = 11 + (G - 17) * .5, l1 = Math.max(0, -s) * 4, l2 = Math.max(0, s) * 4; leg(-6, -G, -6 - s * k, -8 + bob - l1, 1); boot(-6 - s * k, -4 + bob - l1, s * .4, 1); leg(6, -G, 6 + s * k, -8 + bob - l2); boot(6 + s * k, -4 + bob - l2, -s * .4); }
  g.translate(0, D);
  let a1 = up ? [-25, -58] : [-20 + s * 8, -21], a2 = up ? [26, -59] : [19 - s * 9, -21]; const cross = joy && o.pose === 'cruzados';
  if (joy && o.pose === 'cruz') { a1 = [-39, -45]; a2 = [39, -46]; } if (joy && o.pose === 'baile') { const q = Math.sin(t * 7) * 14; a1 = [-27, -40 + q]; a2 = [28, -40 - q]; }
  const arm = (x, y, [x2, y2], back) => { const m = q => [x + (x2 - x) * q, y + (y2 - y) * q]; limb(x, y, x2, y2, 8.5, back ? o.dark : o.skin); limb(x, y, ...m(.52), 11.5, o.gk ? WS : GREEN); limb(x, y, ...m(.4), 11.8, back ? WS : W); if (!o.gk && !OUT) limb(x, y, ...m(.4), 3, PINK); if (o.band && !back && !OUT) { linec('#ffb400', 12); g.lineCap = 'butt'; g.beginPath(); g.moveTo(...m(.14)); g.lineTo(...m(.34)); g.stroke(); } dot(x2, y2, R, hand); };
  if (!cross) arm(-12, -39, a1, 1);
  path('M-15-25h30l2 15q-8 3-15 0l-2-5-2 5q-8 3-15 0z', SH); if (!OUT) { path('M-15-25h9l-2 16q-5 0-9-1z', SHS); if (!o.gk) limb(14, -22, 15.5, -11, 2.6, PINK); }
  path('M-13-46Q1-51 14-46L17-22Q1-17-16-22z', W); if (!OUT) { path('M-13-46Q-9-47.500-7-47.500L-8-19.500Q-13-20.500-16-22z', WS); path('M-7-47q8 8 16 0', null, o.gk ? '#3a3f5c' : GREEN, 4); }
  if (o.num && !OUT && !cross) { g.fillStyle = o.gk ? '#2b2f49' : GREEN; g.font = (o.num > 9 ? '800 14px' : '800 17px') + ' "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.save(); g.translate(o.num > 9 ? -1.5 : 0, -26); if (flip) g.scale(-1, 1); g.fillText(o.num, 0, 0); g.restore(); }
  if (cross) { arm(-13, -40, [11, -29]); arm(13, -40, [-11, -33]); } else arm(12, -39, a2);
  const adult = G > 20, hs = adult ? .86 : 1; g.translate(0, adult ? -62 : -64); g.scale(hs, hs);
  dot(1, 0, 23, o.skin, 22); dot(-15, 4, 7, o.skin, 8); if (!OUT) path('M-17 1q-4 3 0 7', null, o.dark, 2.4);
  if (o.beard && !OUT) path('M-10 7q3 15 13 15 14-1 18-15-3 4-7 3-4-3-10 0-8 2-14-3z', o.beard);
  if (o.style === 'flequillo') { // rubio, liso y peinado de lado
    path('M-21 5C-31-22-12-33 5-31 25-30 30-10 23 2 22-5 20-8 17-10 8-5-4-6-12-9-11-3-13 2-15 5-17 9-20 8-21 5z', o.hair);
    if (!OUT) { path('M-21 5C-25-8-22-18-15-24-17-14-13-10-12-9-11-3-13 2-15 5-17 9-20 8-21 5z', o.hair3); path('M-11-22Q4-29 17-15M-8-15Q5-20 15-12M-3-27Q14-28 21-12', null, o.hair2, 2.6); path('M-14-12Q-2-10 9-13', null, o.hair3, 1.8); }
  } else if (o.style === 'corto') { path('M-22 3C-28-18-14-30 2-30q5-4 9 1 16 5 13 27-4-9-11-12-9 6-21 3-5 2-5 11-4 5-9 0z', o.hair); if (!OUT) path('M-12-18q9-8 18-6M8-23q8 2 11 8', null, o.hair2, 3); }
  else if (o.style === 'rizos') { path('M-21 2q-4-23 22-24 23 0 23 19-9-9-22-9-13 0-15 13-5 4-8 1z', o.hair); for (let i = 0; i < 9; i++) dot(-15 + i * 4.300, -17 - Math.sin(i / 8 * Math.PI) * 9, 5.500, o.hair); if (!OUT) for (let i = 0; i < 7; i++) dot(-11 + i * 4.500, -20 - Math.sin(i / 6 * Math.PI) * 5 + (i % 2) * 5, 1.700, o.hair2); }
  else if (o.style === 'trenzas') { path('M-21 1q-4-23 22-24 23 0 23 19-9-9-22-9-13 0-15 13-5 4-8 1z', o.hair); for (let i = 0; i < 8; i++) { const a = -2.75 + i * .33; limb(1 + Math.cos(a) * 19, -3 + Math.sin(a) * 18, 1 + Math.cos(a) * 28, -3 + Math.sin(a) * 28, 5, o.hair); } if (!OUT) for (let i = 0; i < 6; i++) path(`M${-12 + i * 5.5}-13l${i - 3}-8`, null, o.hair2, 1.500); }
  else path('M-21 1q-4-24 22-24 23 0 23 19-9-9-22-9-13 0-15 13-5 4-8 1z', o.hair);
  if (OUT) { g.restore(); return; }
  if (joy) path('M-4 2q5-6 10 0M12 2q4-6 9 0', null, INK, 3);
  else { const b = t % 3.7 < .12 ? .1 : 1, e = o.eyes || '#5a3523'; for (const [x, w] of [[2, 1], [15.500, .92]]) { dot(x, 2, 5 * w, '#fff', 6.300 * b); if (b === 1) { dot(x + .8, 2.500, 3.800 * w, e, 5.200); dot(x + .9, 2.800, 2.100 * w, '#1c1520', 3.200); dot(x + 2, 0, 1.500, '#fff'); } } }
  path('M-3-8q4-3 9-2M12-10q4-1 7 1.500', null, o.hair3 || o.hair, 2.400); path('M10 8q1.500 1.200 3 0', null, o.dark, 1.900);
  if (!o.beard) { dot(-6, 10, 4.800, '#f0705f50', 3.100); dot(20, 10, 3.200, '#f0705f50', 3); }
  if (joy || air) { path('M3 12q6 10 12 0-6 1.500-12 0z', '#8f2a3c'); path('M4.500 12.800q4.500 1.200 9 0', null, '#fff', 1.800); } else path('M3 13q6 5 12-1', null, '#7a3030', 2.300);
  g.restore();
}
function drawBall(x, y, r, rot, gold) {
  const ln = gold ? '#b57a08' : INK; g.save(); g.translate(x, y); g.scale(r / 16, r / 16); dot(0, 0, 16.500, ln); g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.clip(); dot(0, 0, 16, gold ? '#ffcb36' : '#fff'); g.save(); g.rotate(rot); g.fillStyle = g.strokeStyle = gold ? '#d9960f' : INK; g.lineWidth = 1.700;
  const pent = (cx, cy, q, a0) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(cx + Math.cos(a0 + i * TAU / 5) * q, cy + Math.sin(a0 + i * TAU / 5) * q); g.closePath(); g.fill(); };
  pent(0, 0, 6, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke(); pent(Math.cos(a) * 15, Math.sin(a) * 15, 5.500, a + Math.PI); }
  g.restore(); g.fillStyle = '#26304f1c'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.arc(-4, -4, 15, 0, TAU, true); g.fill('evenodd'); dot(-6, -8, 4, '#ffffffc0', 2.400, -.7); g.restore();
}
function drawFish(x, y, t) { drawBall(x, y + Math.sin(t * 3 + x) * 4, 18, t * 1.2 + x, true); }
function drawFoe(f, t) { // conos gruñones y tarjetas voladoras
  const b = Math.sin(t * 7 + f.x * .02) * 2;
  const face = (x, y) => { dot(x - 6, y, 6, '#fff', 7); dot(x + 8, y, 6, '#fff', 7); dot(x - 4, y + 1, 3, INK, 4); dot(x + 10, y + 1, 3, INK, 4); dot(x - 3, y - 1, 1.200, '#fff'); dot(x + 11, y - 1, 1.200, '#fff'); path(`M${x - 13} ${y - 11}l11 5M${x + 16} ${y - 11}l-11 5M${x - 4} ${y + 13}q5-5 10 0`, null, INK, 3); };
  at(f.x, f.y, () => { if (f.fly) { const w = Math.sin(t * 20) * .5; for (const s of [-1, 1]) at(s * 17, -30, () => perfil(() => dot(s * 13, 0, 15, '#ffffff', 7.500), '#8fa3c4', 1.800), 1, 1, s * (.4 + w)); g.rotate(.1); perfil(() => rr(-19, -54, 38, 52, 7, '#ffd21f'), '#a87506'); rr(-19, -54, 8, 52, 4, '#ffe98a'); face(0, -30); }
    else { g.rotate(b * .02); perfil(() => { rr(-28, -9, 56, 9, 4, '#e0621c'); path('M-20-8-8-54q8-7 16 0l12 46z', '#ff8432'); }, '#8d3608'); path('M-15.500-26h31l3 10h-37z', '#fff'); path('M8-54l12 46h-9L2-57q4 0 6 3z', '#c94f0e55'); face(0, -34); } }, f.dir * 1.08, 1.08);
}
function drawSpring(s) { const k = s.t > 0 ? 1 - Math.sin(s.t * 12) * .4 : 1; at(s.x, s.y, () => { perfil(() => { limb(-26, -3, -20, -22, 6, '#8792b0'); limb(26, -3, 20, -22, 6, '#8792b0'); limb(0, -3, 0, -22, 6, '#8792b0'); rr(-39, -32, 78, 14, 7, PINK); }); rr(-34, -31, 68, 6, 3, '#fff'); }, 1, k); }
function drawGoal(G, t, hit) { // portería: G.x es el poste cercano
  at(G.x, G.y, () => { const b = hit > 0 ? Math.sin(hit * 14) * 14 * Math.exp(-hit * 2.500) : 0;
    g.strokeStyle = '#ffffffc0'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 8; i++) { g.moveTo(i * 20 + 6, -168); g.quadraticCurveTo(i * 20 + 34 + b, -84, i * 20 + 30, 0); g.moveTo(8 + i * 3, -168 + i * 21); g.quadraticCurveTo(90 + b, -160 + i * 21, 168 + i * 3, -168 + i * 21); } g.stroke();
    limb(196, -2, 166, -168, 5, '#d5d9e8'); perfil(() => { limb(4, 0, 4, -170, 10, '#fff'); limb(4, -170, 168, -170, 10, '#fff'); limb(168, -170, 168, 0, 10, '#fff'); }, INK, 1.800); limb(7, -2, 7, -166, 2.500, '#c3c8da'); });
}

/* Mundos: cielo, fondo, suelo y adornos */
const WORLDS = [
  { sky: ['#4db8f0', '#dff6ee'], far: '#a5dfae', near: '#6cc97e', top: '#43b554', top2: '#8ddf74', edge: '#2a8a41', body: '#c48a57', spot: '#a9713f', plat: '#f7c66a' },
  { sky: ['#54b2f5', '#ffe9cf'], far: '#c7d3ea', near: '#b9c6e2', top: '#aab4c8', top2: '#dfe5f0', edge: '#7f8aa3', body: '#8d95ab', spot: '#7a8299', plat: PINK },
  { sky: ['#ff9f7a', '#ffeab8'], far: '#7fb98a', near: '#3aa0bf', top: '#e8c887', top2: '#fff0c4', edge: '#c39a55', body: '#c9925c', spot: '#ae7743', plat: '#0f8a66', sea: '#2b86a8' },
  { sky: ['#171c50', '#7a4aa5'], far: '#3a3a86', near: '#33306f', top: '#ffc94f', top2: '#fff0a8', edge: '#d1922a', body: '#8a4a78', spot: '#743a66', plat: PINK },
  { sky: ['#1d3f8f', '#8fc4f2'], far: '#dfe5f0', near: '#25407a', top: '#3cb552', top2: '#7fdc72', edge: '#22863a', body: '#8f6242', spot: '#784d30', plat: PINK },
];
const pane = (x, y, w, h, c = '#5c7ea6') => { rr(x - 3, y - 3, w + 6, h + 6, 3, '#ffffffb0'); rr(x, y, w, h, 2, c); g.fillStyle = '#ffffff40'; g.fillRect(x, y, w * .4, h); };
function gate(x, y) { at(x, y, () => { // Puerta de Alcalá, simplificada
  const A = '#efe6d6', B = '#cfc2ac'; rr(-150, -112, 300, 122, 2, A); rr(-156, -124, 312, 14, 3, '#fbf5ea'); rr(-50, -158, 100, 36, 2, A); path('M-60-158h120L0-184z', '#fbf5ea'); rr(-160, -132, 320, 6, 2, B);
  for (const q of [-92, 0, 92]) { rr(q - 21, -90, 42, 101, [21, 21, 0, 0], '#8fa9b8'); rr(q - 21, -90, 10, 101, [10, 0, 0, 0], '#7793a4'); dot(q, -92, 5, B); } for (const q of [-136, 136]) rr(q - 9, -74, 18, 84, 1, '#8fa9b8'); for (const q of [-118, -66, -28, 28, 66, 118]) rr(q - 5, -106, 10, 116, 2, '#fbf5ea'); for (const q of [-120, -80, 80, 120]) { rr(q - 5, -140, 10, 12, 3, B); dot(q, -144, 5, B); } }); }
function dome(x, y) { at(x, y, () => { // esquina con cúpula, al estilo de la Gran Vía
  rr(-80, -250, 160, 270, 4, '#fbf1e2'); rr(40, -250, 40, 270, 4, '#e6d6bf'); rr(-88, -258, 176, 12, 3, '#e6d6bf'); for (let r = 0; r < 4; r++) for (const q of [-58, -13, 32]) pane(q, -232 + r * 58, 26, 36); rr(-46, -300, 92, 44, 3, '#fbf1e2'); for (const q of [-34, -9, 16]) rr(q, -292, 18, 34, 8, '#5c7ea6'); path('M-50-300C-50-362 50-362 50-300z', '#4a5878'); path('M-30-300C-26-346-8-346-6-348M0-300v-46M30-300C26-346 8-346 6-348', null, '#e0b64c', 3); rr(-10, -362, 20, 16, 3, '#e0b64c'); path('M-22-366q10-20 22-20t22 20q-12-8-22-4-10-4-22 4z', '#e0b64c'); limb(0, -380, 0, -398, 5, '#e0b64c'); dot(0, -402, 5, '#e0b64c'); }); }
function towers(x, y) { at(x, y, () => { const c = '#a9bbdc', d = '#94a8ce'; rr(-190, -330, 62, 340, 4, c); rr(-150, -330, 22, 340, 4, d); rr(-104, -350, 58, 360, [30, 30, 0, 0], c); rr(-66, -340, 20, 350, [0, 20, 0, 0], d); path('M-14 10V-338l50-26V10z', c); path('M20 10V-356l16-8V10z', d); rr(66, -322, 62, 332, 4, c); rr(106, -322, 22, 332, 4, d); for (let i = 0; i < 9; i++) for (const q of [-182, -96, -6, 74]) { g.fillStyle = '#ffffff38'; g.fillRect(q, -300 + i * 32, 32, 5); } }); }
function colonnade(x, y) { at(x, y, () => { const A = '#f3e8d2', B = '#d6c6a6'; rr(-190, -78, 380, 10, 3, A); for (let i = 0; i < 13; i++) rr(-184 + i * 29.500, -68, 10, 62, 2, i % 2 ? A : B); rr(-200, -8, 400, 18, 3, B); rr(-36, -150, 72, 146, 3, A); rr(12, -150, 24, 146, 3, B); rr(-44, -158, 88, 10, 3, B); perfil(() => { const c = '#5e8a78'; dot(-4, -186, 24, c, 11); limb(14, -190, 26, -210, 10, c); limb(26, -211, 37, -205, 7, c); limb(-20, -182, -22, -161, 5, c); limb(-10, -180, -11, -161, 5, c); limb(8, -180, 9, -161, 5, c); path('M14-186l14-4-2 12', null, c, 5); path('M-26-190q-12 4-10 18', null, c, 5); limb(-2, -194, -2, -214, 11, c); dot(-2, -226, 7, c); limb(0, -210, 15, -202, 5, c); limb(-1, -194, 5, -178, 6, c); }, '#46705f', 1); }); }
function wheel(x, y, t) { at(x, y, () => { limb(-70, 180, 0, 0, 9, '#ffd15c'); limb(70, 180, 0, 0, 9, '#ffd15c'); const a = calm2 ? 0 : t * .25; g.strokeStyle = '#fff3c4'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 130, 0, TAU); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 112, 0, TAU); g.stroke(); for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10, X = Math.cos(q) * 130, Y = Math.sin(q) * 130; limb(0, 0, X, Y, 2.500, '#fff3c490'); at(X, Y, () => { path('M-15 8h30l-4 18h-22z', [PINK, '#4cc3a0', '#ffd15c', '#6cb4ff', '#ff8a5c'][i % 5]); path('M-17 8Q0-14 17 8z', '#fff'); }); dot(Math.cos(q + .3) * 121, Math.sin(q + .3) * 121, 4, Math.sin(t * 5 + i) > 0 ? '#fff' : '#ffb84c'); } dot(0, 0, 14, PINK); dot(0, 0, 6, '#fff'); }); }
function boat(x, y, c) { at(x, y, () => { limb(-14, -10, -42, 12, 4, '#a9743f'); path('M-42-12h84q-6 24-20 24h-44q-14 0-20-24z', c); path('M-42-12h84l-2 6h-80z', '#fff'); limb(12, -10, 34, 12, 4, '#c48a57'); }); }
function garland(x, y, t) { g.strokeStyle = '#ffe9a0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 240, y + 110, x + 480, y); g.stroke(); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9, px = x + u * 480, py = y + 220 * u * (1 - u), c = [PINK, '#fff3b0', '#4cc3a0', '#fff', '#ffb84c'][i % 5]; if (i % 2) { glow(px, py + 20, 40, '#ffe58a', .5); dot(px, py + 20, 15, c, 17); path(`M-11-7h22M-14 1h28M-11 8h22`, null, '#00000000'); rr(px - 7, py + 1, 14, 5, 2, '#d1922a'); rr(px - 7, py + 34, 14, 5, 2, '#d1922a'); } else { g.fillStyle = c; g.beginPath(); g.moveTo(px - 13, py); g.lineTo(px + 13, py); g.lineTo(px, py + 26); g.fill(); } } }
function drawSky(k, W, H, cam, t, floor) {
  const w = WORLDS[k], gr = g.createLinearGradient(0, 0, 0, floor); gr.addColorStop(0, w.sky[0]); gr.addColorStop(1, w.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const loop = (p, step, f) => { const o = cam * p; for (let i = Math.floor(o / step) - 1; i * step - o < W + step; i++) f(i * step - o, i); };
  if (k === 3) { loop(.05, 70, (x, i) => dot(x + hash(i) * 60, hash(i + .3) * floor * .6, 1.200 + hash(i * 3) * 2, '#fff6c8')); glow(W * .8, 110, 170, '#ffe9a0', .5); dot(W * .8, 110, 46, '#fff3b8'); dot(W * .8 - 14, 98, 9, '#f0dc92'); dot(W * .8 + 14, 122, 6, '#f0dc92'); }
  else if (k < 4) { glow(W * .8, 110, 230, '#fff3a8', .7); dot(W * .8, 110, 50, '#ffe98a'); dot(W * .8, 110, 41, '#fff6c2'); }
  const puff = (x, y, s) => at(x, y, () => { for (const [c, d] of [['#cfe3f5', 6], ['#ffffff', 0]]) { dot(-36, 6 + d, 26, c, 18); dot(-6, -8 + d, 34, c, 27); dot(30, d, 27, c, 21); rr(-60, 2 + d, 118, 22, 11, c); } }, s);
  if (k !== 3) loop(.12, 380, (x, i) => puff(x + hash(i) * 120, 90 + hash(i + 9) * 130, .7 + hash(i + 4) * .5));
  const hill = (x, r, c, y = floor) => dot(x, y, r, c, r * .62);
  if (k === 0) { loop(.15, 330, (x, i) => hill(x, 230 + hash(i) * 70, w.far, floor + 20)); loop(.22, 1150, x => gate(x + 560, floor - 6)); loop(.42, 165, (x, i) => { if (((i % 5) + 5) % 5 === 3) return; const y = floor - 105 - hash(i) * 26, c = i % 2 ? '#4fb867' : '#62c678'; limb(x, floor + 30, x, y, 13, '#8a6038'); dot(x, y, 50, c, 56); dot(x - 15, y - 18, 22, '#ffffff28', 24); dot(x + 16, y + 20, 26, '#00000012', 24); }); }
  if (k === 1) { loop(.1, 1000, x => towers(x + 480, floor - 20)); loop(.32, 1000, (x) => dome(x + 200, floor)); loop(.32, 200, (x, i) => { if (((i % 5) + 5) % 5 === 1) return; const h = 170 + hash(i) * 90, c = ['#ffe3c2', '#f7cdb6', '#fff5e6'][((i % 3) + 3) % 3]; rr(x - 4, floor - h, 192, h + 20, 3, c); rr(x + 150, floor - h, 38, h + 20, 3, '#00000010'); rr(x - 9, floor - h - 9, 202, 12, 3, '#fff'); for (let r = 0; r * 60 < h - 90; r++) for (const q of [18, 78, 138]) { pane(x + q, floor - h + 20 + r * 60, 28, 36); rr(x + q - 5, floor - h + 54 + r * 60, 38, 5, 2, '#39415e'); } const a = [GREEN, '#e8618f', '#e8a13a'][((i % 3) + 3) % 3]; rr(x + 8, floor - 40, 168, 44, 2, '#5c7ea6'); for (let q = 0; q < 7; q++) rr(x + 4 + q * 25, floor - 58, 25, 24, [0, 0, 10, 10], q % 2 ? '#fff' : a); }); }
  if (k === 2) { loop(.12, 210, (x, i) => dot(x, floor - 78, 130, i % 2 ? '#8cc596' : '#7fb98a', 90 + hash(i) * 40)); loop(.18, 1100, x => colonnade(x + 560, floor - 76)); g.fillStyle = w.near; g.fillRect(0, floor - 74, W, H); g.fillStyle = '#ffffff30'; g.fillRect(0, floor - 74, W, 5); loop(.3, 120, (x, i) => at(x, floor - 46 + (((i % 3) + 3) % 3) * 30, () => path('M0 0q14-9 28 0 14 9 28 0', null, '#ffffff70', 4))); loop(.34, 430, (x, i) => boat(x + 150, floor - 26 + (calm2 ? 0 : Math.sin(t * 1.6 + i) * 4), ['#e8618f', '#2f7fe0', '#ffb84c'][((i % 3) + 3) % 3])); }
  if (k === 3) { loop(.14, 260, (x, i) => { const h = 90 + hash(i) * 90; rr(x, floor - h, 200, h + 40, 4, '#3a3480'); for (let q = 0; q < 6; q++) if (hash(i * 7 + q) > .4) rr(x + 20 + (q % 3) * 62, floor - h + 20 + (q > 2 ? 44 : 0), 22, 24, 3, '#ffd98a'); }); loop(.2, 980, x => wheel(x + 520, floor - 190, t)); loop(.36, 330, (x, i) => { const c = [PINK, '#2f9f7c', '#ffb84c'][((i % 3) + 3) % 3]; rr(x + 8, floor - 96, 200, 130, 3, '#5a3a78'); glow(x + 108, floor - 70, 110, '#ffd98a', .55); rr(x, floor - 30, 216, 60, 4, '#fff3dc'); for (let q = 0; q < 6; q++) rr(x + q * 36, floor - 128, 36, 40, [0, 0, 16, 16], q % 2 ? '#fff' : c); g.fillStyle = c; g.beginPath(); g.moveTo(x - 4, floor - 126); g.lineTo(x + 108, floor - 178); g.lineTo(x + 220, floor - 126); g.fill(); dot(x + 108, floor - 182, 7, '#fff3b0'); }); loop(.45, 480, x => garland(x, floor - 340, t)); }
  if (k === 4) { loop(.25, 900, x => { for (const q of [120, 640]) { limb(x + q, floor - 200, x + q, floor - 455, 12, '#cfd7e6'); glow(x + q, floor - 470, 150, '#fff6c0', .6); rr(x + q - 55, floor - 500, 110, 56, 8, '#eef2f8'); for (let i = 0; i < 8; i++) dot(x + q - 38 + (i % 4) * 25, floor - 486 + (i >> 2) * 26, 8, '#fffbe0'); } });
    g.fillStyle = '#c3cde0'; g.fillRect(0, floor - 384, W, 60); loop(.3, 46, (x, i) => { g.fillStyle = i % 2 ? '#eef2f9' : '#dde4f0'; g.beginPath(); g.moveTo(x, floor - 384); g.lineTo(x + 50, floor - 384); g.lineTo(x + 30, floor - 322); g.lineTo(x - 20, floor - 322); g.fill(); }); g.fillStyle = '#ffffff'; g.fillRect(0, floor - 326, W, 8); g.fillStyle = w.near; g.fillRect(0, floor - 318, W, H);
    loop(.35, 34, (x, i) => { for (let r = 0; r < 6; r++) { const y = floor - 296 + r * 41, j = calm2 ? 0 : Math.max(0, Math.sin(t * 5 + i * .5)) * 6, xx = x + (r % 2) * 17, q = hash(i * 3 + r * 5); dot(xx, y + 14 - j, 12.500, q > .3 ? '#ffffff' : q > .15 ? PINK : '#2f9f7c', 11); dot(xx, y - 2 - j, 8, ['#f3c49c', '#c98e63', '#8a5a3c', '#f8cfab'][Math.floor(hash(i + r * 9) * 4)]); if (hash(i * 11 + r) > .9) { limb(xx - 14, y + 2 - j, xx + 14, y + 2 - j, 7, '#fff'); limb(xx - 4, y + 2 - j, xx + 4, y + 2 - j, 7, PINK); } } });
    g.fillStyle = '#f4f6fb'; g.fillRect(0, floor - 52, W, 60); loop(.35, 150, (x, i) => rr(x, floor - 48, 146, 48, 3, [GREEN, '#fff', PINK, '#fff'][((i % 4) + 4) % 4])); }
  if (k !== 2) { g.fillStyle = ['#4fae63', '#c9d0df', 0, '#4a2f6e', '#2c9443'][k]; g.fillRect(0, floor + 5, W, H); }
}
function drawCell(k, c, r, v, L, x, y, t, hit) {
  const w = WORLDS[k];
  if (v === 1) {
    const full = (a, b) => L.cells.get(a + ',' + b) === 1, above = full(c, r + 1), l = c < 1 || full(c - 1, r), q = c > L.w - 2 || full(c + 1, r);
    let d = 0; while (d < 3 && full(c, r + d + 1)) d++;
    g.fillStyle = w.body; g.fillRect(x - .5, y - .5, T + 1, T + 1); if (d > 1) { g.fillStyle = '#00000014'; g.fillRect(x - .5, y - .5, T + 1, T + 1); } if (!l) { g.fillStyle = '#ffffff26'; g.fillRect(x, y, 6, T); } if (!q) { g.fillStyle = '#00000020'; g.fillRect(x + T - 6, y, 6, T); }
    if (k === 1) { g.strokeStyle = w.spot; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 44); g.lineTo(x + T, y + 44); g.moveTo(x + (r % 2 ? 16 : 46), y + 44); g.lineTo(x + (r % 2 ? 16 : 46), y + T + 44 * 0); g.stroke(); }
    else if (hash(c * 7 + r * 13) > .4) { const X = x + 14 + hash(c + r * 3) * 34, Y = y + 34 + hash(c * 3 + r) * 18; dot(X, Y, 7, w.spot, 5); dot(X - 1, Y - 1.500, 5, '#ffffff30', 3); }
    if (!above) { const e = [l ? 0 : 12, q ? 0 : 12, q ? 0 : 10, l ? 0 : 10], X = x - (l ? .5 : 6), WW = T + (l ? .5 : 6) + (q ? .5 : 6); rr(X, y - 2, WW, 27, e, w.edge); if (k !== 1) for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y + 22, 11, w.edge, 8 + hash(c * 3 + i) * 7); rr(X, y - 4, WW, 23, e, w.top); if (k !== 1) for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y + 17, 10.500, w.top, 7 + hash(c * 3 + i) * 7); g.fillStyle = w.top2; g.fillRect(x + (l ? -1 : 3), y - 3, T + (l ? 1 : -3) + (q ? 1 : -3), 5);
      if (k === 4 && c % 4 < 2) { g.fillStyle = '#ffffff22'; g.fillRect(x - .5, y + 2, T + 1, 14); } if (k === 1 && c % 2) { g.fillStyle = '#ffffff40'; g.fillRect(x, y + 2, 2, 16); } }
  } else if (v === 2) { const l = L.cells.get((c - 1) + ',' + r) === 2, q = L.cells.get((c + 1) + ',' + r) === 2; const e = [l ? 0 : 12, q ? 0 : 12, q ? 0 : 12, l ? 0 : 12]; rr(x + (l ? -1 : -2), y - 2, T + (l ? 1 : 2) + (q ? 1 : 2), 28, e, INK); rr(x + (l ? -1 : 0), y, T + (l ? 1 : 0) + (q ? 1 : 0), 24, e, w.plat); g.fillStyle = '#ffffff80'; g.fillRect(x + (l ? 0 : 10), y + 4, T - (l ? 0 : 10) - (q ? 0 : 10), 5); }
  else if (v >= 3) { const used = v === 4; y -= Math.sin(Math.min(1, hit) * Math.PI) * 14; rr(x + 1, y + 1, T - 2, T - 2, 15, used ? '#8f96ad' : '#8a5a06'); rr(x + 4, y + 4, T - 8, T - 8, 12, used ? '#c9cede' : '#e39a12'); rr(x + 4, y + 4, T - 8, T - 14, 12, used ? '#e6e9f2' : '#ffcb3d'); rr(x + 10, y + 8, T - 26, 5, 3, '#ffffff90'); at(x + 32, y + 31, () => { used ? dot(0, 0, 9, '#c3c9da') : drawBall(0, 0, 16, 0); }); }
}
function drawDeco(k, c, x, y, t) {
  const h = hash(c * 5.7 + k); if (h > .5) return; const v = h * 10 | 0, sw = Math.sin(t * 1.6 + c) * 3; x += 32;
  const lamp = () => { perfil(() => { limb(x, y, x, y - 78, 5, '#3f4a68'); rr(x - 9, y - 5, 18, 6, 2, '#3f4a68'); path(new Path2D(`M${x - 10} ${y - 106}h20l-4 26h-12z`), '#fff3b0'); path(new Path2D(`M${x - 13} ${y - 106}L${x} ${y - 118}l13 12z`), '#3f4a68'); }, INK, 1.400); if (k === 3) glow(x, y - 92, 70, '#ffe58a', .6); };
  if (k === 0) { if (v < 3) { limb(x, y, x + sw, y - 26, 4, '#3a9448'); perfil(() => { for (let i = 0; i < 5; i++) dot(x + sw + Math.cos(i * 1.257) * 8, y - 30 + Math.sin(i * 1.257) * 8, 6, [PINK, '#fff', '#ffc93c'][v]); }, '#00000040', 1.200); dot(x + sw, y - 30, 5, '#f28a1c'); } else perfil(() => { dot(x - 14, y - 10, 20, '#46a958', 16); dot(x + 12, y - 14, 23, '#58b96a', 20); }, '#2a8a41', 1.600); }
  if (k === 1) v < 2 ? lamp() : pot(x, y, v);
  if (k === 2) { if (v < 2) lamp(); else if (v < 4) perfil(() => { limb(x - 30, y, x - 30, y - 22, 5, '#3f4a68'); limb(x + 30, y, x + 30, y - 22, 5, '#3f4a68'); rr(x - 40, y - 28, 80, 8, 3, '#b8743c'); rr(x - 40, y - 52, 80, 8, 3, '#c98a4c'); rr(x - 40, y - 41, 80, 7, 3, '#b8743c'); }, INK, 1.300); }
  if (k === 3) v < 2 ? lamp() : v < 4 && pot(x, y, v);
  if (k === 4 && v < 2) { limb(x, y, x, y - 72, 5, '#fff'); g.fillStyle = v ? '#fff' : PINK; g.beginPath(); g.moveTo(x, y - 72); g.lineTo(x + 34, y - 60 + sw); g.lineTo(x, y - 48); g.fill(); }
}
function pot(x, y, v) { at(x, y, () => { perfil(() => { path('M-17-24h34l-6 24h-22z', '#d97f52'); dot(-9, -34, 13, '#46a958'); dot(9, -34, 13, '#58b96a'); }, INK, 1.400); for (const [a, b] of [[-12, -40], [0, -34], [12, -40], [2, -48]]) dot(a, b, 5.500, v % 2 ? PINK : '#fff'); }); }
