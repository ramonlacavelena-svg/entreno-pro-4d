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

function drawHero({ walk = 0, air = 0, joy = 0, t = 0, moving = 0 }) {
  const s = moving && !air ? Math.sin(walk) : 0, bob = air ? 0 : moving ? Math.abs(Math.cos(walk)) * 3 : Math.sin(t * 2.5), up = joy || air < 0;
  const HAIR = '#a8733c', HAIR2 = '#cf9a58', SKIN = '#f6c79f', TOP = '#a9d8f0', LEG = '#7a5bc0';
  const flow = moving ? Math.sin(walk) * 3 - 5 : 0, rise = air > 0 ? -9 : 0;
  g.save(); g.translate(0, -bob);
  g.fillStyle = HAIR; g.beginPath(); g.moveTo(20, -76); g.bezierCurveTo(8, -100, -30, -94, -28, -58); g.bezierCurveTo(-28 + flow, -44, -36 + flow, -36 + rise, -31 + flow * 1.6, -23 + rise);
  g.quadraticCurveTo(-20 + flow, -24 + rise, -15 + flow, -28 + rise); g.lineTo(2, -26); g.lineTo(18, -34); g.quadraticCurveTo(26, -56, 20, -76); g.fill();
  if (air) { limb(-6, -17, -13, -6 + rise * .3, 11, LEG); limb(7, -17, 13, -9, 11, LEG); dot(-14, -3, 8, '#e0418b', 5.500, .4); dot(16, -7, 8, '#e0418b', 5.500, -.3); }
  else { limb(-6, -17, -6 - s * 11, -6 + bob, 11, LEG); limb(6, -17, 6 + s * 11, -6 + bob, 11, LEG); dot(-4 - s * 11, -4 + bob, 8.500, '#c42f74', 5); dot(8 + s * 11, -4 + bob, 8.500, '#e0418b', 5); }
  up ? limb(-12, -37, -23, -55, 9, '#8cc3e0') : limb(-12, -37, -19 + s * 8, -23, 9, '#8cc3e0'); dot(up ? -24 : -19.500 + s * 8, up ? -57 : -21, 4.500, SKIN);
  rr(-15, -43, 30, 29, 11, TOP); path('M1-21q-12-7-9-13 4-5 9 0 5-5 9 0 3 6-9 13z', '#7a5bc0');
  const e = up ? [24, -56] : [17 - s * 9, -22]; limb(11, -37, e[0], e[1], 9, '#bfe5f7'); dot(e[0] + (up ? 1 : 0), e[1] + (up ? -2 : 2), 4.500, SKIN);
  dot(1, -62, 23, SKIN, 22);
  path('M-22-60q-6-32 24-32 28 0 24 30-4-10-12-15-6 6-18 7-10 0-15 8-1 6-3 2z', HAIR); path('M-12-80q14-11 27-2M-20-66q0-8 6-13', null, HAIR2, 3.500);
  if (joy) { path('M-3-60q4-5 8 0M12-60q4-5 7 0', null, INK, 3); } else { const b = t % 3.7 < .12 ? .12 : 1; dot(2, -60, 3.800, '#4a2a1c', 5 * b); dot(15, -60, 3.600, '#4a2a1c', 5 * b); if (b === 1) { dot(3.300, -62, 1.400, '#fff'); dot(16.200, -62, 1.300, '#fff'); } }
  dot(-5, -52, 4.500, '#f59a91', 3); dot(20, -52, 3, '#f59a91', 3);
  if (joy || air) path('M4-52q5 9 10 0z', '#a8324e'); else path('M4-51q5 5 10 0', null, '#8c3a3a', 2.500);
  g.restore();
}

function drawCat({ walk = 0, moving = 0, t = 0, joy = 0, air = 0, wear = -1 }) {
  const s = moving ? Math.sin(walk * 1.3) : 0, W = '#ffffff', b = air ? 0 : moving ? Math.abs(s) * 2 : Math.sin(t * 2.2) * .8;
  const o = (x, y, r, ry = r, c = W) => { dot(x, y, r, c, ry); g.strokeStyle = LILAC; g.lineWidth = 1.800; g.stroke(); };
  g.save(); g.translate(0, -b);
  const w = Math.sin(t * 3) * 6; const tail = (c, l) => { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15, -13); g.bezierCurveTo(-32, -12, -22, -30, -31 + w * .4, -38 + w * .3); g.stroke(); };
  tail(LILAC, 10.500); tail(W, 7); dot(-31 + w * .4, -38 + w * .3, 3.300, '#ffb3d1');
  if (wear === 3) for (const k of [0, 1]) at(-6 + k * 5, -24, () => { g.rotate(-.5 + Math.sin(t * 9) * .25 * (air || joy ? 1 : .2)); path('M0 0q-34-26-32 2 2 8 10 7 4 7 11 3 7 2 11-12z', k ? '#fff3b0' : '#ffe06b', '#e0a92e', 1.500); });
  o(-12 - s * 5, -4 + b, 5, 5); o(10 + s * 5, -4 + b, 5, 5); o(-2, -14, 17, 11); o(-6 + s * 5, -4 + b, 5.500, 5); o(joy ? 17 : 6 - s * 5, joy ? -18 : -4 + b, 5.500, 5);
  path('M-9-38-9-57 7-46zM10-46 26-56 26-36z', W, LILAC, 1.800); path('M-6-43-6-51 1-46zM15-46 23-51 23-42z', '#ffb3d1');
  o(9, -32, 20, 16.500); dot(9, -40, 9, W, 5);
  dot(-3, -26, 3.500, '#ffc4d9', 2.500); dot(22, -26, 3.500, '#ffc4d9', 2.500);
  if (joy) path('M0-31q3.500-5 7 0M13-31q3.500-5 7 0', null, INK, 2.600);
  else { const k = (t + 1) % 4.3 < .12 ? .1 : 1; for (const x of [3, 16]) { dot(x, -32, 4.300, '#3aa0d8', 5.300 * k); dot(x + .5, -32, 2.500, INK, 3.800 * k); if (k === 1) dot(x + 1.600, -34, 1.400, '#fff'); } }
  path('M8-26.500h4l-2 2.500z', '#f0689c'); path('M10-24q-2 4-5 2M10-24q2 4 5 2', null, INK, 1.600); path('M-8-29l-9-2M-8-25l-9 1M27-29l8-2M27-25l8 1', null, LILAC, 1.500);
  path('M-3-18q11 7 22 0', null, '#e0418b', 3.500); dot(8, -13, 3.500, '#ffc93c');
  if (wear === 0) at(-7, -51, () => { path('M0 0-13-8q-4 8 0 16zM0 0 13-8q4 8 0 16z', '#ff5fa2', '#c42f74', 1.500); dot(0, 0, 4, '#c42f74'); });
  if (wear === 1) { path('M-3-46q-14-8-4-17 3-9 14-6 12-6 16 4 11 5 0 17v4H-3z', '#fff', LILAC, 1.800); rr(-4, -49, 28, 6, 2, '#ff8fb8'); }
  if (wear === 2) { path('M-4-37h13l-1 7q-6 5-11 0zM12-37h13l-1 7q-6 5-11 0z', '#2b2350'); path('M-10-36H29', null, '#ff5fa2', 2.600); path('M0-35l3 0M16-35l3 0', null, '#fff', 1.800); }
  if (wear === 4) { path('M-3-46-6-63l9 7 6-11 6 11 9-7-3 17z', '#ffcf33', '#d68f12', 1.800); dot(9, -52, 2.800, '#e0418b'); dot(1, -51, 1.900, '#3aa0d8'); dot(17, -51, 1.900, '#3aa0d8'); }
  g.restore();
}
function drawFish(x, y, t) { at(x, y + Math.sin(t * 3 + x) * 4, () => { path('M8 0 24-11v22z', '#f28a1c'); dot(-3, 0, 17, '#ffb02e', 12); path('M2-7q5 7 0 14', null, '#f28a1c', 2.500); dot(-11, -3, 2.800, INK); dot(-5, -7, 5, '#ffd98a', 2); }); }
function drawFoe(f, t) {
  const b = Math.sin(t * 7 + f.x * .02) * 2;
  at(f.x, f.y + (f.fly ? 0 : 0), () => {
    if (f.fly) { const w = Math.sin(t * 22) * .5; for (const s of [-1, 1]) at(s * 16, -26, () => { g.rotate(s * (.5 + w)); dot(s * 12, 0, 16, '#ffffffc8', 8); }); }
    else { dot(-10, -4, 8, '#5d4a86', 5); dot(10, -4, 8, '#5d4a86', 5); }
    const c = f.fly ? '#ff9a3c' : '#9a7bd6'; dot(0, -22 - b / 2, 23, c, 20 + b / 2); dot(-6, -33, 9, '#ffffff40', 5);
    dot(-3, -24, 6, '#fff', 7); dot(11, -24, 5.500, '#fff', 7); dot(0, -23, 3, INK, 4); dot(13, -23, 3, INK, 4);
    path('M-10-34l11 4M18-34l-10 4', null, INK, 3.500); path('M0-11q5-5 10 0', null, INK, 2.600);
  }, f.dir * 1.05, 1.05);
}
function drawSpring(s) { const k = s.t > 0 ? 1 - Math.sin(s.t * 12) * .35 : 1; at(s.x, s.y, () => { rr(-11, -20, 22, 20, 6, '#fff3dc'); path('M-34-16q0-30 34-30t34 30q-34 10-68 0z', '#ff5a7a'); dot(-14, -30, 6, '#fff', 5); dot(12, -34, 5, '#fff', 4); dot(22, -21, 4.500, '#fff', 4); dot(-5, -10, 2, INK); dot(6, -10, 2, INK); }, 1, k); }
function drawHouse(G, t, open) {
  at(G.x, G.y, () => {
    path('M-78-92-74-168-32-128zM78-92 74-168 32-128z', '#ff8fb8'); path('M-68-112-66-148-46-130zM68-112 66-148 46-130z', '#ffd0e2');
    path('M-84 0v-78q0-62 84-62t84 62V0z', '#ff8fb8'); path('M-84-60q84 22 168 0v14q-84 22-168 0z', '#ff6fa5');
    for (const s of [-1, 1]) { dot(s * 40, -92, 13, '#fff9d6'); dot(s * 40, -92, 5, INK, 9); }
    path('M-7-82h14l-7 8z', '#c42f74'); path('M-56-76l-26-4M56-76l26-4', null, '#fff', 3);
    path('M-30 0v-34q0-30 30-30t30 30V0z', open ? '#fff3a8' : '#7a5bc0'); if (!open) dot(17, -26, 4, '#ffc93c');
    limb(100, 0, 100, -150, 7, '#fff'); g.fillStyle = '#ffc93c'; g.beginPath(); g.moveTo(103, -150); g.quadraticCurveTo(125, -158 + Math.sin(t * 4) * 6, 150, -136 + Math.sin(t * 4) * 5); g.lineTo(103, -118); g.fill();
  });
}

/* Mundos: cielo, dos capas de fondo, suelo y adornos */
const WORLDS = [
  { sky: ['#6fd0ee', '#e6f9e0'], far: '#a5e0b0', near: '#6cc983', top: '#4fb75a', top2: '#79d671', body: '#c98a55', spot: '#b37443', plat: '#f7c66a' },
  { sky: ['#ffb7d5', '#fff1d6'], far: '#ffd0e4', near: '#ff9fc6', top: '#ffffff', top2: '#ffe3f0', body: '#c7794f', spot: '#f5cf9a', plat: '#ff7fb0' },
  { sky: ['#35b2ee', '#d2f5fb'], far: '#3a93d6', near: '#2a7cc4', top: '#ffe9ac', top2: '#fff5cf', body: '#efc677', spot: '#dbab55', plat: '#ff8f5a', sea: '#23a5c9' },
  { sky: ['#2a2468', '#8f6fd0'], far: '#5a4bab', near: '#7463c4', top: '#ffffff', top2: '#f3ecff', body: '#cfc2f2', spot: '#b9a8e8', plat: '#ffd76b' },
  { sky: ['#ff8a5c', '#ffe0a0'], far: '#e06a78', near: '#b34a74', top: '#ffcf45', top2: '#ffe48a', body: '#a65a92', spot: '#8d4680', plat: '#5fc9c0' },
];
function drawSky(k, W, H, cam, t, floor) {
  const w = WORLDS[k], gr = g.createLinearGradient(0, 0, 0, floor); gr.addColorStop(0, w.sky[0]); gr.addColorStop(1, w.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const loop = (p, step, f) => { const o = cam * p; for (let i = Math.floor(o / step) - 1; i * step - o < W + step; i++) f(i * step - o, i); };
  if (k === 3) { loop(.05, 90, (x, i) => { const y = hash(i + .3) * floor * .7; dot(x + hash(i) * 60, y, 1.5 + hash(i * 3) * 2.5, '#fff6c8'); }); dot(W * .78, 120, 54, '#fff3b8'); dot(W * .78 - 22, 104, 46, '#3c337f'); }
  else dot(W * .8, 110, 52, k === 4 ? '#fff0b8' : '#fff6b8');
  const puff = (x, y, s, c) => at(x, y, () => { dot(-34, 4, 28, c, 20); dot(0, -8, 38, c, 30); dot(38, 4, 30, c, 20); }, s);
  loop(.12, 380, (x, i) => puff(x + hash(i) * 120 + (t * 6 % 380), 90 + hash(i + 9) * 150, .7 + hash(i + 4) * .5, k === 3 ? '#8a78d6' : k === 1 ? '#fff' : '#ffffffd0'));
  const hill = (x, r, c, y = floor) => dot(x, y, r, c, r * .75);
  if (k === 2) { g.fillStyle = w.far; g.fillRect(0, floor - 170, W, H); g.fillStyle = w.near; g.fillRect(0, floor - 90, W, H); loop(.25, 130, (x, i) => path2wave(x, floor - 130 + (i % 3) * 34));
    loop(.3, 700, (x, i) => at(x + 300, floor - 165 + Math.sin(t + i) * 3, () => { path('M-50 0h100l-18 24h-64z', '#e8503f'); path('M-4-8v-90l-44 90zM4-8v-76q36 30 40 76z', '#fff'); })); }
  else if (k === 4) { loop(.2, 460, (x, i) => { for (const [a, b, h] of [[0, 90, 260], [80, 110, 190], [180, 80, 300]]) { rr(x + a, floor - h, b, h + 40, 4, w.far); g.fillStyle = '#c9566c'; g.beginPath(); g.moveTo(x + a - 10, floor - h); g.lineTo(x + a + b / 2, floor - h - 90); g.lineTo(x + a + b + 10, floor - h); g.fill(); rr(x + a + b / 2 - 10, floor - h + 34, 20, 34, 10, '#ffe08a'); } }); loop(.4, 330, x => hill(x, 210, w.near, floor + 60)); }
  else { loop(.2, 340, (x, i) => hill(x, 210 + hash(i) * 70, w.far, floor + 20)); loop(.4, 300, (x, i) => hill(x + 60, 150 + hash(i + 2) * 60, w.near, floor + 40));
    if (k === 1) loop(.4, 420, (x, i) => { limb(x, floor, x, floor - 190, 12, '#fff'); dot(x, floor - 215, 46, i % 2 ? '#ff6f91' : '#7ac8f0'); g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); for (let a = 0; a < 13; a += .3) g.lineTo(x + Math.cos(a) * a * 2.9, floor - 215 + Math.sin(a) * a * 2.9); g.stroke(); }); }
  if (k !== 2) { g.fillStyle = w.near; g.fillRect(0, floor + 40, W, H); }
}
function path2wave(x, y) { at(x, y, () => path('M0 0q14-10 28 0 14 10 28 0', null, '#ffffff70', 4)); }
function drawCell(k, c, r, v, L, x, y, t, hit) {
  const w = WORLDS[k];
  if (v === 1) {
    const above = L.cells.get(c + ',' + (r + 1)) === 1, l = L.cells.get((c - 1) + ',' + r) === 1, rg = L.cells.get((c + 1) + ',' + r) === 1;
    g.fillStyle = w.body; g.fillRect(x - .5, y - .5, T + 1, T + 1); if (hash(c * 7 + r * 13) > .45) dot(x + 14 + hash(c + r * 3) * 34, y + 26 + hash(c * 3 + r) * 24, 6 + hash(c * r + 1) * 4, w.spot, 5);
    if (!above) { rr(x - (l ? 1 : 6), y - 4, T + (l ? 1 : 6) + (rg ? 1 : 6), 24, [l ? 0 : 12, rg ? 0 : 12, rg ? 0 : 10, l ? 0 : 10], w.top); for (let i = 0; i < 3; i++) dot(x + 11 + i * 21, y + 19, 11, w.top, 7 + hash(c * 3 + i) * 8); g.fillStyle = w.top2; g.fillRect(x + (l ? -1 : 3), y - 1, T + (l ? 1 : -3) + (rg ? 1 : -3), 5); }
  } else if (v === 2) { const l = L.cells.get((c - 1) + ',' + r) === 2, q = L.cells.get((c + 1) + ',' + r) === 2; rr(x + (l ? -1 : 0), y, T + (l ? 1 : 0) + (q ? 1 : 0), 24, [l ? 0 : 12, q ? 0 : 12, q ? 0 : 12, l ? 0 : 12], w.plat); g.fillStyle = '#ffffff70'; g.fillRect(x + (l ? 0 : 10), y + 4, T - (l ? 0 : 10) - (q ? 0 : 10), 5); }
  else if (v >= 3) { const used = v === 4; y -= Math.sin(Math.min(1, hit) * Math.PI) * 14; rr(x + 2, y + 2, T - 4, T - 4, 14, used ? '#d9cfe6' : '#e39a12'); rr(x + 2, y + 2, T - 4, T - 10, 14, used ? '#ece6f3' : '#ffcb3d'); at(x + 32, y + 32, () => { const p = used ? '#cbbfdc' : '#fff'; dot(0, 7, 11, p, 9); dot(-13, -4, 5, p, 6); dot(-5, -12, 5, p, 6); dot(5, -12, 5, p, 6); dot(13, -4, 5, p, 6); }); }
}
function drawDeco(k, c, x, y, t) {
  const h = hash(c * 5.7 + k); if (h > .5) return; const v = h * 10 | 0, sw = Math.sin(t * 1.6 + c) * 3; x += 32;
  if (k === 0) { if (v < 3) { const col = ['#ff6fa5', '#fff', '#ffc93c'][v]; limb(x, y, x + sw, y - 28, 4, '#3a9448'); for (let i = 0; i < 5; i++) dot(x + sw + Math.cos(i * 1.257) * 8, y - 32 + Math.sin(i * 1.257) * 8, 6, col); dot(x + sw, y - 32, 5, '#f28a1c'); } else { dot(x - 16, y - 10, 20, '#3f9f50', 18); dot(x + 12, y - 14, 24, '#4fb060', 22); } }
  if (k === 1) { if (v < 2) { limb(x, y, x, y - 44, 6, '#fff'); dot(x, y - 54, 19, v ? '#8f6fe0' : '#ff5f8a'); path3swirl(x, y - 54); } else { path4cupcake(x, y, v); } }
  if (k === 2) { if (v < 1) { limb(x, y, x + 10, y - 95, 11, '#a8683c'); for (const a of [-2.9, -2.2, -1.2, -.4, .2]) dot(x + 10 + Math.cos(a) * 28, y - 97 + Math.sin(a) * 14, 31, '#2f9f5c', 9, a * .6 + (a < -1.6 ? 1.7 : .5)); } else if (v < 3) at(x, y - 10, () => { path('M0-18l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z', '#ff7f6a'); }); else { dot(x, y, 19, '#ffc4d9', 20); path('M0 0', null, '#fff'); limb(x, y - 2, x, y - 17, 2.5, '#f08db0'); limb(x - 4, y - 2, x - 11, y - 13, 2.5, '#f08db0'); limb(x + 4, y - 2, x + 11, y - 13, 2.5, '#f08db0'); g.fillStyle = WORLDS[2].top; g.fillRect(x - 20, y, 40, 21); } }
  if (k === 3 && v < 3) { limb(x, y, x, y - 34, 4, '#fff6c8'); at(x, y - 46 + sw * .5, () => path('M0-18l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z', '#ffd84d')); }
  if (k === 4) { if (v < 2) { limb(x, y, x, y - 60, 6, '#fff'); path5flag(x, y - 60, sw, v ? '#5fc9c0' : '#e0418b'); } else if (v < 4) { rr(x - 13, y - 40, 26, 40, 5, '#8d4680'); dot(x, y - 50, 12, '#ff9a2e', 15 + sw); dot(x, y - 47, 6, '#fff0a0', 9 + sw * .5); } }
}
function path3swirl(x, y) { g.strokeStyle = '#ffffffc0'; g.lineWidth = 4; g.beginPath(); for (let a = 0; a < 9; a += .4) g.lineTo(x + Math.cos(a) * a * 1.7, y + Math.sin(a) * a * 1.7); g.stroke(); }
function path4cupcake(x, y, v) { at(x, y, () => { path('M-18-24h36l-6 24h-24z', '#e39a5a'); dot(0, -27, 22, v % 2 ? '#ffd0e4' : '#c9f0e4', 12); dot(0, -37, 14, v % 2 ? '#ffd0e4' : '#c9f0e4', 10); dot(0, -48, 6, '#e8324a'); }); }
function path5flag(x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y + 11 + s); g.lineTo(x, y + 23); g.fill(); }
