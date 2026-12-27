/* Todos los dibujos, en canvas. Los personajes tienen el origen en los pies y miran a la derecha. */
'use strict';
const TAU = Math.PI * 2;
let g; // contexto activo
const dot = (x, y, r, c, ry = r, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, rot, 0, TAU); g.fill(); };
const cache = {}, path = (d, c, line, w = 2) => { const p = cache[d] || (cache[d] = new Path2D(d)); if (c) { g.fillStyle = c; g.fill(p); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(p); } };
const limb = (x, y, x2, y2, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };
const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const at = (x, y, f, s = 1, sy = s) => { g.save(); g.translate(x, y); g.scale(s, sy); f(); g.restore(); };
const hash = n => { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); };
const INK = '#43285e', LILAC = '#9c8cc4';

/* Aspecto de cada personaje: dibujos sencillos, sin escudo ni publicidad en la camiseta */
const RED = '#d6182b', EDGE = '#b9b4cc';
const KID = { skin: '#f3c49c', hair: '#a87a45', hair2: '#cfa368', style: 'corto', num: 7, leg: 17 };
const STARS = [
  { name: 'Jesús Navas', fact: 'Corría por la banda como un rayo', num: 16, skin: '#f4cba6', hair: '#8a5f38', hair2: '#a97b4c', style: 'corto', eyes: '#3f8fc4', leg: 27 },
  { name: 'Frédéric Kanouté', fact: 'Metió más de 130 goles', num: 12, skin: '#7a4a2c', hair: '#2a1b16', style: 'rapado', leg: 33 },
  { name: 'Andrés Palop', fact: '¡El portero que marcó de cabeza!', skin: '#f0c096', hair: '#33231b', hair2: '#4d382c', style: 'corto', gk: true, leg: 29 },
  { name: 'Luis Fabiano', fact: 'Metió 107 goles', num: 10, skin: '#b67a4e', hair: '#241713', style: 'rapado', leg: 29 },
  { name: 'Ivan Rakitić', fact: 'El capitán que levantó la copa', skin: '#f6cfa8', hair: '#c79a55', hair2: '#e2bd7c', style: 'corto', beard: '#b98a4a', eyes: '#4d8fb0', leg: 30 },
];
function drawPlayer(o, { walk = 0, air = 0, joy = 0, t = 0, moving = 0, flip = false }) {
  const s = moving && !air ? Math.sin(walk) : 0, bob = air ? 0 : moving ? Math.abs(Math.cos(walk)) * 3 : Math.sin(t * 2.5), up = joy || air < 0, G = o.leg, D = 17 - G;
  const shirt = o.gk ? '#ffd23a' : '#ffffff', short = o.gk ? '#2b2b3a' : '#ffffff', slv = o.gk ? '#eab91c' : '#f1eef8', hand = o.gk ? '#4bbf73' : o.skin, R = o.gk ? 7 : 4.500;
  const leg = (x, y, x2, y2) => { limb(x, y, x2, y2, 10, o.skin); limb(x + (x2 - x) * .5, y + (y2 - y) * .5, x2, y2, 10.500, RED); limb(x + (x2 - x) * .72, y + (y2 - y) * .72, x2, y2, 10.600, '#262232'); };
  g.save(); g.translate(0, -bob);
  if (air) { leg(-6, -G, -14, -7); leg(7, -G, 14, -10); dot(-15, -4, 8.500, RED, 5, .4); dot(17, -8, 8.500, RED, 5, -.3); }
  else { const k = 11 + (G - 17) * .5; leg(-6, -G, -6 - s * k, -6 + bob); leg(6, -G, 6 + s * k, -6 + bob); dot(-4 - s * k, -4 + bob, 9, '#a80f20', 5); dot(8 + s * k, -4 + bob, 9, RED, 5); }
  g.translate(0, D);
  const a1 = up ? [-24, -57] : [-20 + s * 8, -20], a2 = up ? [25, -58] : [18 - s * 9, -20];
  limb(-12, -38, a1[0], a1[1], 8, o.skin); limb(-12, -38, -12 + (a1[0] + 12) * .5, -38 + (a1[1] + 38) * .5, 10.500, slv); dot(a1[0], a1[1], R, hand);
  g.fillStyle = short; g.strokeStyle = EDGE; g.lineWidth = 1.500; g.beginPath(); g.roundRect(-15, -24, 30, 15, 5); g.fill(); g.stroke();
  g.fillStyle = shirt; g.beginPath(); g.roundRect(-16, -45, 32, 29, 10); g.fill(); g.stroke(); path('M-8-44q8 8 17 0', null, RED, 4);
  if (o.num) { g.fillStyle = RED; g.font = '800 17px "Baloo 2",system-ui,sans-serif'; g.textAlign = 'center'; g.save(); g.translate(-2, -22); if (flip) g.scale(-1, 1); g.fillText(o.num, 0, 0); g.restore(); }
  limb(12, -38, a2[0], a2[1], 8, o.skin); limb(12, -38, 12 + (a2[0] - 12) * .52, -38 + (a2[1] + 38) * .52, 10.500, RED); limb(12, -38, 12 + (a2[0] - 12) * .36, -38 + (a2[1] + 38) * .36, 10.800, o.gk ? '#ffe06b' : '#ffffff'); dot(a2[0], a2[1], R, hand);
  const adult = G > 20, hs = adult ? .86 : 1; g.translate(0, adult ? -61 : -63); g.scale(hs, hs);
  dot(1, 0, 23, o.skin, 22); dot(-14, 4, 6, o.skin, 7); path('M-15 1q-4 3 0 6', null, '#00000030', 2);
  if (o.beard) path('M-9 5q2 17 13 17 15-1 17-17-3 6-8 5h-9q-8 1-13-5z', o.beard);
  if (o.style === 'corto') { path('M-22 2q-8-27 18-27 4-6 9-1 8-4 10 3 11 5 9 20-6-9-12-10-8 6-21 3-5 3-5 12-4 4-8 0z', o.hair); path('M-12-17q8-8 18-5M9-21q7 1 9 6', null, o.hair2, 3); }
  else path('M-22 1q-4-24 22-25 23 0 24 20-9-10-22-10-14 0-16 14-5 5-8 1z', o.hair);
  if (joy) path('M-3 3q4-5 8 0M12 3q4-5 7 0', null, INK, 3); else { const b = t % 3.7 < .12 ? .12 : 1, e = o.eyes || '#3d2216'; for (const [x, r] of [[2, 3.800], [15, 3.600]]) { dot(x, 3, r, '#fff', 5.200 * b); dot(x + .6, 3, r * .8, e, 4.400 * b); if (b === 1) { dot(x + .8, 3, r * .4, '#22140f', 2.200); dot(x + 1.500, 1.200, 1.200, '#fff'); } } path('M-2-6q4-3 8-1M12-7q4-2 7 1', null, o.hair, 2.200); }
  if (!o.beard) { dot(-5, 11, 4.500, '#e8604f55', 3); dot(20, 11, 3, '#e8604f55', 3); }
  if (joy || air) path('M4 11q5 9 11 0z', '#9c2c3e'); else path('M4 12q5 5 11 0', null, '#7a3030', 2.500);
  g.restore();
}
function drawBall(x, y, r, rot, gold) {
  g.save(); g.translate(x, y); g.scale(r / 16, r / 16); dot(0, 0, 16, gold ? '#ffcb36' : '#fff'); g.strokeStyle = gold ? '#c98a0c' : INK; g.lineWidth = 1.800; g.stroke(); g.beginPath(); g.arc(0, 0, 15.500, 0, TAU); g.clip(); g.rotate(rot); g.fillStyle = g.strokeStyle;
  const pent = (cx, cy, q, a0) => { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(cx + Math.cos(a0 + i * TAU / 5) * q, cy + Math.sin(a0 + i * TAU / 5) * q); g.closePath(); g.fill(); };
  pent(0, 0, 6, 0); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke(); pent(Math.cos(a) * 15, Math.sin(a) * 15, 5.500, a + Math.PI); }
  g.restore();
}
function drawFish(x, y, t) { drawBall(x, y + Math.sin(t * 3 + x) * 4, 17, t * 1.2 + x, true); }
function drawFoe(f, t) { // conos gruñones y tarjetas voladoras
  const b = Math.sin(t * 7 + f.x * .02) * 2;
  const face = (x, y) => { dot(x - 6, y, 5.500, '#fff', 6.500); dot(x + 8, y, 5.500, '#fff', 6.500); dot(x - 4, y + 1, 2.800, INK, 3.800); dot(x + 10, y + 1, 2.800, INK, 3.800); path(`M${x - 13} ${y - 10}l10 4M${x + 16} ${y - 10}l-10 4M${x - 3} ${y + 13}q5-5 10 0`, null, INK, 3); };
  at(f.x, f.y, () => { if (f.fly) { const w = Math.sin(t * 20) * .5; for (const s of [-1, 1]) at(s * 17, -30, () => { g.rotate(s * (.4 + w)); dot(s * 12, 0, 15, '#ffffffd0', 8); }); g.rotate(.1); rr(-19, -52, 38, 50, 7, '#ffd21f'); rr(-19, -52, 38, 8, 4, '#ffe777'); face(0, -30); }
    else { g.rotate(b * .02); rr(-27, -9, 54, 9, 4, '#d9591a'); path('M-20-8-8-54q8-7 16 0l12 46z', '#ff7d2e'); path('M-15.500-26h31l3 10h-37z', '#fff'); face(0, -33); } }, f.dir * 1.08, 1.08);
}
function drawSpring(s) { const k = s.t > 0 ? 1 - Math.sin(s.t * 12) * .4 : 1; at(s.x, s.y, () => { limb(-26, -3, -20, -24, 6, '#5a5470'); limb(26, -3, 20, -24, 6, '#5a5470'); rr(-38, -31, 76, 13, 7, RED); rr(-30, -31, 60, 6, 3, '#fff'); }, 1, k); }
function drawGoal(G, t, hit) { // portería: G.x es el poste cercano
  at(G.x, G.y, () => { const b = hit > 0 ? Math.sin(hit * 14) * 14 * Math.exp(-hit * 2.500) : 0;
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 8; i++) { g.moveTo(i * 20 + 6, -168); g.quadraticCurveTo(i * 20 + 34 + b, -84, i * 20 + 30, 0); g.moveTo(8 + i * 3, -168 + i * 21); g.quadraticCurveTo(90 + b, -160 + i * 21, 168 + i * 3, -168 + i * 21); } g.stroke();
    limb(196, -2, 166, -168, 5, '#d9d6e6'); limb(4, 0, 4, -170, 10, '#fff'); limb(4, -170, 168, -170, 10, '#fff'); limb(168, -170, 168, 0, 10, '#fff'); limb(8, -2, 8, -166, 2.500, '#c5c0d8'); });
}
/* Mundos: cielo, dos capas de fondo, suelo y adornos */
const WORLDS = [
  { sky: ['#5fc4ef', '#e4f8ea'], far: '#9fdca9', near: '#66c47c', top: '#3fae52', top2: '#74d06c', body: '#b97f50', spot: '#a36c40', plat: '#f7c66a' },
  { sky: ['#4fb4f0', '#fff0d0'], far: '#f3d9a8', near: '#f0c98a', top: '#e8a13a', top2: '#ffc66b', body: '#c9744a', spot: '#b2613a', plat: '#d6182b' },
  { sky: ['#ff9d6b', '#ffe6ad'], far: '#d98a6a', near: '#2f8fb5', top: '#f2d08c', top2: '#fff0c4', body: '#d39a5c', spot: '#bd8446', plat: '#d6182b', sea: '#2682a8' },
  { sky: ['#1c1f57', '#6a4aa8'], far: '#3c3a86', near: '#33306f', top: '#ffd15c', top2: '#ffe79c', body: '#a4506e', spot: '#8c3f5c', plat: '#ff7a59' },
  { sky: ['#2f7fd0', '#bfe6fa'], far: '#c22436', near: '#8f1626', top: '#35a84b', top2: '#5cc862', body: '#8a5a3c', spot: '#744a30', plat: '#d6182b' },
];
function tower(x, y) { at(x, y, () => { // Giralda, simplificada
  rr(-34, -250, 68, 260, 3, '#e3ab6e'); rr(12, -250, 22, 260, 3, '#c98f55'); for (const q of [-215, -160, -105]) { rr(-8, q, 16, 30, 8, '#8a5a3a'); rr(-27, q + 4, 8, 42, 2, '#f3c995'); rr(19, q + 4, 8, 42, 2, '#b57d47'); } rr(-39, -258, 78, 10, 2, '#f7deb4');
  rr(-28, -302, 56, 46, 3, '#f0c48c'); for (const q of [-19, -5, 9]) rr(q, -294, 10, 32, 5, '#7a5038'); rr(-19, -334, 38, 34, 3, '#e3ab6e'); rr(-12, -356, 24, 24, 3, '#f0c48c'); dot(0, -358, 12, '#c98f55', 10); limb(0, -366, 0, -388, 4, '#8a5a3a'); path('M0-390l10 9-10 6z', '#8a5a3a'); }); }
function drawSky(k, W, H, cam, t, floor) {
  const w = WORLDS[k], gr = g.createLinearGradient(0, 0, 0, floor); gr.addColorStop(0, w.sky[0]); gr.addColorStop(1, w.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const loop = (p, step, f) => { const o = cam * p; for (let i = Math.floor(o / step) - 1; i * step - o < W + step; i++) f(i * step - o, i); };
  if (k === 3) { loop(.05, 100, (x, i) => dot(x + hash(i) * 60, hash(i + .3) * floor * .6, 1.500 + hash(i * 3) * 2, '#fff6c8')); dot(W * .8, 100, 44, '#fff3b8'); } else dot(W * .8, 110, 52, '#fff3b0');
  const puff = (x, y, s, c) => at(x, y, () => { dot(-34, 4, 28, c, 20); dot(0, -8, 38, c, 30); dot(38, 4, 30, c, 20); }, s);
  if (k !== 3) loop(.12, 380, (x, i) => puff(x + hash(i) * 120, 90 + hash(i + 9) * 130, .7 + hash(i + 4) * .5, '#ffffffd8'));
  const hill = (x, r, c, y = floor) => dot(x, y, r, c, r * .75);
  if (k === 0) { loop(.2, 340, (x, i) => hill(x, 200 + hash(i) * 70, w.far, floor + 20)); loop(.4, 150, (x, i) => { limb(x, floor + 30, x, floor - 70, 12, '#8a6038'); dot(x, floor - 105, 52, i % 2 ? '#54b56a' : '#66c47c', 56); }); }
  if (k === 1) { loop(.18, 1300, x => tower(x + 700, floor + 20)); loop(.4, 190, (x, i) => { const h = 170 + hash(i) * 80; rr(x, floor - h, 180, h + 60, 3, i % 3 ? '#fffaf0' : '#ffeccb'); rr(x - 4, floor - h - 12, 188, 16, 3, '#c9693f'); rr(x, floor - 36, 180, 60, 0, '#eab04c'); for (const q of [28, 108]) { rr(x + q - 5, floor - h + 35, 52, 64, 5, '#eab04c'); rr(x + q, floor - h + 40, 42, 58, 3, '#4b7a94'); rr(x + q - 9, floor - h + 96, 60, 6, 2, '#3a3a4c'); for (const v of [0, 20, 40]) dot(x + q + v, floor - h + 94, 9, ['#e8324a', '#ff8fb8', '#e8324a'][v / 20], 7); } }); }
  if (k === 2) { loop(.15, 1500, x => { tower(x + 950, floor - 80); }); loop(.2, 170, (x, i) => { const h = 90 + hash(i) * 60; rr(x, floor - 90 - h, 150, h + 20, 3, i % 2 ? '#f7dcae' : '#eec48e'); rr(x - 3, floor - 98 - h, 156, 12, 2, '#b8603f'); for (const q of [25, 65, 105]) rr(x + q, floor - 70 - h, 18, 26, 8, '#9a6048'); });
    loop(.2, 1500, x => at(x + 480, floor - 76, () => { rr(-62, -150, 124, 156, 4, '#eab765'); rr(18, -150, 44, 156, 4, '#cf9848'); for (let i = 0; i < 5; i++) rr(-62 + i * 26, -164, 17, 18, 2, '#eab765'); rr(-34, -216, 68, 62, 3, '#e0a951'); rr(-18, -246, 36, 32, 3, '#eab765'); dot(0, -248, 18, '#ffd24a', 15); for (const q of [-40, -8, 24]) rr(q, -112, 14, 30, 7, '#8f5b34'); }));
    g.fillStyle = w.near; g.fillRect(0, floor - 74, W, H); loop(.3, 120, (x, i) => at(x, floor - 50 + (i % 3) * 30, () => path('M0 0q14-9 28 0 14 9 28 0', null, '#ffffff70', 4))); }
  if (k === 3) { loop(.3, 260, (x, i) => { const c = ['#d6182b', '#2f9f5c', '#e8a13a'][((i % 3) + 3) % 3]; for (let q = 0; q < 6; q++) rr(x + q * 40, floor - 140, 40, 200, 0, q % 2 ? '#fff' : c); g.fillStyle = c; g.beginPath(); g.moveTo(x - 8, floor - 138); g.lineTo(x + 120, floor - 215); g.lineTo(x + 248, floor - 138); g.fill(); g.fillStyle = '#ffffff30'; g.fillRect(x, floor - 140, 240, 6); });
    loop(.45, 480, x => { path2lights(x, floor - 330, t); }); }
  if (k === 4) { loop(.25, 900, x => { for (const q of [120, 640]) { limb(x + q, floor - 200, x + q, floor - 455, 12, '#dfe5ee'); rr(x + q - 55, floor - 500, 110, 56, 8, '#eef2f8'); for (let i = 0; i < 8; i++) dot(x + q - 38 + (i % 4) * 25, floor - 486 + (i >> 2) * 26, 8, '#fff6b0'); } });
    g.fillStyle = '#e9edf4'; g.fillRect(0, floor - 338, W, 26); g.fillStyle = w.near; g.fillRect(0, floor - 312, W, H); const cols = ['#fff', '#d6182b', '#fff', '#ffb3a8', '#f3c49c'];
    loop(.35, 34, (x, i) => { for (let r = 0; r < 6; r++) { const y = floor - 290 + r * 40, j = calm2 ? 0 : Math.max(0, Math.sin(t * 5 + i * .5)) * 6, xx = x + (r % 2) * 17; dot(xx, y + 14 - j, 12, cols[Math.floor(hash(i * 3 + r) * 3)], 11); dot(xx, y - 2 - j, 8, ['#f3c49c', '#c98e63', '#8a5a3c'][Math.floor(hash(i + r * 9) * 3)]); } });
    g.fillStyle = '#f4f4f8'; g.fillRect(0, floor - 52, W, 60); loop(.35, 120, (x, i) => rr(x, floor - 48, 116, 48, 2, i % 2 ? '#fff' : RED)); }
  if (k !== 2) { g.fillStyle = k === 0 ? '#4a9d5e' : k === 4 ? '#2c8a3e' : k === 1 ? '#eab04c' : w.near; g.fillRect(0, floor + 5, W, H); }
}
const calm2 = matchMedia('(prefers-reduced-motion:reduce)').matches;
function path2lights(x, y, t) { g.strokeStyle = '#ffe9a0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 240, y + 110, x + 480, y); g.stroke(); for (let i = 0; i < 7; i++) { const u = i / 7, px = x + u * 480, py = y + 220 * u * (1 - u), c = i % 2 ? '#fff' : '#f0483f'; dot(px, py + 22, 19, c, 21); rr(px - 8, py, 16, 5, 2, '#e8a13a'); path2band(px, py + 22, i % 2 ? '#f0483f' : '#fff'); } }
function path2band(x, y, c) { dot(x, y, 7, c, 20); }
function drawCell(k, c, r, v, L, x, y, t, hit) {
  const w = WORLDS[k];
  if (v === 1) {
    const above = L.cells.get(c + ',' + (r + 1)) === 1, l = L.cells.get((c - 1) + ',' + r) === 1, rg = L.cells.get((c + 1) + ',' + r) === 1;
    g.fillStyle = w.body; g.fillRect(x - .5, y - .5, T + 1, T + 1); if (hash(c * 7 + r * 13) > .45) dot(x + 14 + hash(c + r * 3) * 34, y + 26 + hash(c * 3 + r) * 24, 6 + hash(c * r + 1) * 4, w.spot, 5);
    if (!above) { rr(x - (l ? 1 : 6), y - 4, T + (l ? 1 : 6) + (rg ? 1 : 6), 24, [l ? 0 : 12, rg ? 0 : 12, rg ? 0 : 10, l ? 0 : 10], w.top); for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y + 19, 11, w.top, 7 + hash(c * 3 + i) * 8); g.fillStyle = w.top2; g.fillRect(x + (l ? -1 : 3), y - 1, T + (l ? 1 : -3) + (rg ? 1 : -3), 5); }
  } else if (v === 2) { const l = L.cells.get((c - 1) + ',' + r) === 2, q = L.cells.get((c + 1) + ',' + r) === 2; rr(x + (l ? -1 : 0), y, T + (l ? 1 : 0) + (q ? 1 : 0), 24, [l ? 0 : 12, q ? 0 : 12, q ? 0 : 12, l ? 0 : 12], w.plat); g.fillStyle = '#ffffff70'; g.fillRect(x + (l ? 0 : 10), y + 4, T - (l ? 0 : 10) - (q ? 0 : 10), 5); }
  else if (v >= 3) { const used = v === 4; y -= Math.sin(Math.min(1, hit) * Math.PI) * 14; rr(x + 2, y + 2, T - 4, T - 4, 14, used ? '#d9cfe6' : '#e39a12'); rr(x + 2, y + 2, T - 4, T - 10, 14, used ? '#ece6f3' : '#ffcb3d'); at(x + 32, y + 32, () => { used ? dot(0, -3, 9, '#cbbfdc') : drawBall(0, -3, 15, 0); }); }
}
function drawDeco(k, c, x, y, t) {
  const h = hash(c * 5.7 + k); if (h > .5) return; const v = h * 10 | 0, sw = Math.sin(t * 1.6 + c) * 3; x += 32;
  if (k === 0) { if (v < 3) { limb(x, y, x + sw, y - 26, 4, '#3a9448'); for (let i = 0; i < 5; i++) dot(x + sw + Math.cos(i * 1.257) * 8, y - 30 + Math.sin(i * 1.257) * 8, 6, ['#e8324a', '#fff', '#ffc93c'][v]); dot(x + sw, y - 30, 5, '#f28a1c'); } else { dot(x - 14, y - 10, 20, '#3f9f50', 18); dot(x + 12, y - 14, 24, '#4fb060', 22); } }
  if (k === 1) { if (v < 3) { limb(x, y, x, y - 66, 10, '#8a6038'); dot(x, y - 92, 38, '#2f8f4c', 34); for (const [a, b] of [[-16, -98], [6, -110], [18, -88], [-4, -80]]) dot(x + a, y + b, 7, '#ff9a2e'); } else { path4pot(x, y, v); } }
  if (k === 2) { if (v < 2) { limb(x, y, x + 8, y - 92, 11, '#a8683c'); for (const r of [-165, -125, -80, -40, -5]) at(x + 9, y - 94, () => { g.rotate(r * Math.PI / 180); path('M0 0q26-18 52 5-28-4-52 3z', '#2f9560'); }); } else if (v < 4) { limb(x, y, x, y - 74, 6, '#4a4658'); dot(x, y - 84, 11, '#fff0b0', 13); rr(x - 9, y - 100, 18, 5, 2, '#4a4658'); } }
  if (k === 3) { if (v < 2) { limb(x, y, x, y - 90, 5, '#fff'); dot(x, y - 104, 17, v ? '#fff' : '#f0483f', 19); dot(x, y - 104, 6, v ? '#f0483f' : '#fff', 18); } else if (v < 4) path4pot(x, y, v); }
  if (k === 4 && v < 2) { limb(x, y, x, y - 72, 6, '#fff'); path5flag(x, y - 72, sw, v ? '#fff' : RED); }
}
function path4pot(x, y, v) { at(x, y, () => { path('M-17-24h34l-6 24h-22z', '#c9693f'); dot(-9, -34, 13, '#3f9f50'); dot(9, -34, 13, '#4fb060'); for (const [a, b] of [[-12, -40], [0, -34], [12, -40], [2, -48]]) dot(a, b, 5.500, v % 2 ? '#e8324a' : '#ff8fb8'); }); }
function path5flag(x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y + 11 + s); g.lineTo(x, y + 23); g.fill(); }
