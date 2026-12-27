/* El laberinto del osito. Sin dependencias salvo three.js r128 (three.min.js). */
'use strict';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ───────── Ajustes de juego ───────── */
const LEVELS = [
  { name: 'Pequeño', n: 4, stars: 4 },
  { name: 'Mediano', n: 5, stars: 6 },
  { name: 'Grande',  n: 7, stars: 9 },
];
const CELL = 3, WALL_H = 2, WALL_T = .36, POST_R = .3;
const EYE = 1.2, RADIUS = .45, SPEED = 3, TURN = 1.9;
const HINT_AFTER = 45;                       // segundos sin novedades antes de ofrecer ayuda
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N E S O
const ZONES = ['#f0505a', '#ffc42e', '#3b8cf2', '#9b6be8'];

/* ───────── Laberinto (solo datos) ───────── */
function rng(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function makeMaze(level, seed) {
  const { n, stars } = LEVELS[level], rnd = rng(seed), pick = a => a[rnd() * a.length | 0];
  const open = Array.from({ length: n * n }, () => [false, false, false, false]);
  const next = (c, d) => { const x = c % n + DIRS[d][0], z = (c / n | 0) + DIRS[d][1];
    return x < 0 || z < 0 || x >= n || z >= n ? -1 : z * n + x; };
  const join = (c, d) => { open[c][d] = true; open[next(c, d)][(d + 2) % 4] = true; };
  const start = pick([0, n - 1, n * n - n, n * n - 1]);
  const seen = new Set([start]), stack = [start];
  while (stack.length) {
    const c = stack[stack.length - 1], ways = [0, 1, 2, 3].filter(d => next(c, d) >= 0 && !seen.has(next(c, d)));
    if (!ways.length) { stack.pop(); continue; }
    const d = pick(ways); join(c, d); seen.add(next(c, d)); stack.push(next(c, d));
  }
  // Se abren algunos callejones: menos vueltas atrás para los más pequeños.
  for (let c = 0; c < n * n; c++) if (c !== start && open[c].filter(Boolean).length === 1 && rnd() < .4) {
    const ways = [0, 1, 2, 3].filter(d => !open[c][d] && next(c, d) >= 0); if (ways.length) join(c, pick(ways));
  }
  const m = { n, level, seed, open, next, start };
  const dist = walk(m, start).dist;
  const edge = [...open.keys()].filter(c => [0, 1, 2, 3].some(d => next(c, d) < 0));
  m.exit = edge.reduce((a, b) => dist[b] > dist[a] ? b : a);
  m.exitDir = [0, 1, 2, 3].find(d => next(m.exit, d) < 0);
  // Estrellas: primero los callejones, luego lo más separado posible.
  const free = [...open.keys()].filter(c => c !== start && c !== m.exit);
  m.stars = [];
  while (m.stars.length < stars) {
    const score = c => (open[c].filter(Boolean).length === 1 ? 3 : 0) + rnd() +
      Math.min(3, ...[start, ...m.stars].map(s => Math.abs(s % n - c % n) + Math.abs((s / n | 0) - (c / n | 0))));
    const s = free.map(c => [score(c), c]).sort((a, b) => b[0] - a[0])[0][1];
    m.stars.push(s); free.splice(free.indexOf(s), 1);
  }
  return m;
}
function walk(m, from) {
  const dist = Array(m.n * m.n).fill(-1), prev = Array(m.n * m.n).fill(-1), q = [from]; dist[from] = 0;
  for (const c of q) for (let d = 0; d < 4; d++) if (m.open[c][d]) {
    const k = m.next(c, d); if (dist[k] < 0) { dist[k] = dist[c] + 1; prev[k] = c; q.push(k); } }
  return { dist, prev };
}
const centre = (m, c) => [(c % m.n + .5 - m.n / 2) * CELL, ((c / m.n | 0) + .5 - m.n / 2) * CELL];
const cellAt = (m, x, z) => { const f = v => Math.max(0, Math.min(m.n - 1, Math.floor(v / CELL + m.n / 2))); return f(z) * m.n + f(x); };
const zone = (m, x, z) => (x < m.n / 2 ? 0 : 1) + (z < m.n / 2 ? 0 : 2);

/* Choque: el jugador es un círculo que se empuja fuera de muros y postes, así resbala sin atravesar. */
function collide(p, walls, posts) {
  let hit = null;
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    const push = (cx, cz, r) => {
      const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d >= r - 1e-6 || d === 0) return;
      p.x = cx + dx / d * r; p.z = cz + dz / d * r; moved = true; hit = [dx / d, dz / d];
      const into = p.vx * hit[0] + p.vz * hit[1];
      if (into < 0) { p.hard = Math.max(p.hard, -into); p.vx -= into * hit[0]; p.vz -= into * hit[1]; }
    };
    for (const w of walls) push(Math.max(w[0], Math.min(p.x, w[2])), Math.max(w[1], Math.min(p.z, w[3])), RADIUS);
    for (const o of posts) push(o[0], o[1], RADIUS + POST_R);
    if (!moved) break;
  }
  return hit;
}

/* ───────── Sonido y voz ───────── */
let sound = true, ac = null;
try { sound = localStorage.getItem('osito-sonido') !== '0'; } catch (e) {}
function wake() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} }
function note(f, at = 0, len = .25, vol = .16, type = 'triangle', to = f) {
  if (!sound || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
function say(text) {
  if (!sound || !window.speechSynthesis) return;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; u.rate = .95; u.pitch = 1.15;
    const v = speechSynthesis.getVoices(); u.voice = v.find(x => x.lang === 'es-ES') || v.find(x => /^es/.test(x.lang)) || null;
    speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}

/* ───────── Escena ───────── */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true }); }
catch (e) { $('fail').hidden = false; $('menu').hidden = true; throw e; }
const col = h => new THREE.Color(h).convertSRGBToLinear();
const mat = (h, flat = true) => new THREE.MeshLambertMaterial({ color: col(h), flatShading: flat });
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(); scene.background = col('#8fd3f7'); scene.fog = new THREE.Fog(col('#b5e3fa'), 30, 95);
const cam = new THREE.PerspectiveCamera(70, 1, .08, 160); cam.rotation.order = 'YXZ';
scene.add(new THREE.HemisphereLight(col('#ffffff'), col('#ffd8b0'), .72));
const sun = new THREE.DirectionalLight(col('#fff3d6'), .62); sun.position.set(14, 26, 9); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);

function block(w, h, d, b = .06) {          // bloque de juguete con cantos biselados
  const s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b;
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 1 }).center();
}
function starGeo(R, d) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? R * .56 : R, a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: .06, bevelSize: .06, bevelSegments: 1 }).center();
}
const GEO = {
  wall: block(CELL - .3, WALL_H / 2, WALL_T), stud: new THREE.CylinderGeometry(.11, .11, .1, 10),
  post: new THREE.CylinderGeometry(POST_R, POST_R, WALL_H + .16, 8), ball: new THREE.IcosahedronGeometry(1, 1),
  tile: block(CELL - .02, .2, CELL - .02, .04), star: starGeo(.42, .14), smile: new THREE.TorusGeometry(.1, .022, 5, 10, Math.PI),
  dot: new THREE.IcosahedronGeometry(.16, 1), bit: new THREE.BoxGeometry(.13, .13, .03), shade: new THREE.CircleGeometry(.36, 16),
};
const MAT = {
  many: new THREE.MeshLambertMaterial({ color: 0xffffff }), star: mat('#ffc42e'), dark: mat('#23305e'), dot: new THREE.MeshBasicMaterial({ color: col('#ff2f92') }),
  fur: mat('#b9713c'), furL: mat('#f3cf9f'), red: mat('#f0505a'), white: mat('#ffffff'),
  shade: new THREE.MeshBasicMaterial({ color: 0x5a3a20, transparent: true, opacity: .25, depthWrite: false }),
};
function put(parent, geo, m, x, y, z, sx = 1, sy = sx, sz = sx, cast = true) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = cast; parent.add(o); return o;
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
function many(parent, geo, list, cast = true) {   // lista de [x, y, z, giro, color]
  const im = new THREE.InstancedMesh(geo, MAT.many, list.length); im.castShadow = cast; im.receiveShadow = true;
  list.forEach((a, i) => { M4.compose(new THREE.Vector3(a[0], a[1], a[2]), Q.setFromAxisAngle(UP, a[3]), new THREE.Vector3(1, 1, 1));
    im.setMatrixAt(i, M4); im.setColorAt(i, col(a[4])); });
  im.frustumCulled = false; parent.add(im); return im;
}

/* Paisaje fijo */
{
  const g = put(scene, new THREE.CircleGeometry(120, 40), mat('#8ed46b'), 0, -.12, 0); g.rotation.x = -Math.PI / 2; g.castShadow = false; g.receiveShadow = true;
  const r = rng(7), hill = [mat('#79c65c'), mat('#9bdc78')], puff = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, fog: false, emissive: 0x555c66 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + r() * .3, d = 58 + r() * 14; put(scene, GEO.ball, hill[i % 2], Math.cos(a) * d, -3, Math.sin(a) * d, 13 + r() * 6, 8 + r() * 6, 13, false); }
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + r() * .4, d = 48 + r() * 18, y = 19 + r() * 12, c = new THREE.Group(); c.position.set(Math.cos(a) * d, y, Math.sin(a) * d); c.lookAt(0, y, 0); scene.add(c);
    [[-3, 0, 2], [0, .8, 3], [3.2, 0, 2.2]].forEach(b => put(c, GEO.ball, puff, b[0], b[1], 0, b[2], b[2] * .75, b[2] * .8, false)); }
}

function makeBear() {
  const g = new THREE.Group(), b = GEO.ball;
  put(g, b, MAT.fur, 0, .78, 0, .52, .6, .46); put(g, b, MAT.furL, 0, .76, .2, .37, .43, .32);
  const head = new THREE.Group(); head.position.y = 1.55; g.add(head);
  put(head, b, MAT.fur, 0, 0, 0, .47, .43, .43); put(head, b, MAT.furL, 0, -.1, .34, .2, .16, .17); put(head, b, MAT.dark, 0, -.02, .5, .075, .055, .05);
  for (const s of [-1, 1]) {
    put(head, b, MAT.fur, s * .34, .34, 0, .17, .17, .1); put(head, b, MAT.furL, s * .34, .34, .07, .1, .1, .06);
    put(head, b, MAT.dark, s * .17, .08, .39, .058); put(head, b, MAT.white, s * .155, .105, .44, .02);
    put(g, b, MAT.fur, s * .27, .2, .12, .21, .2, .28); put(g, b, MAT.furL, s * .27, .2, .36, .13, .13, .07);
  }
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .42, 1.08, .05); a.rotation.z = s * .5; put(a, b, MAT.fur, 0, -.28, 0, .15, .34, .16); g.add(a); return a; });
  put(g, GEO.star, MAT.red, 0, 1.13, .4, .3, .3, .5);
  g.userData = { head, arms }; return g;
}
function makeStar() {
  const g = new THREE.Group(), s = new THREE.Group(); g.add(s);
  put(s, GEO.star, MAT.star, 0, 0, 0, 1, 1, 1, false);
  for (const k of [-1, 1]) put(s, GEO.ball, MAT.dark, k * .11, .05, .14, .038, .055, .03, false);
  const m = put(s, GEO.smile, MAT.dark, 0, -.04, .14, .8, .8, .8, false); m.rotation.z = Math.PI;
  const f = put(g, GEO.shade, MAT.shade, 0, .02, 0, 1, 1, 1, false); f.rotation.x = -Math.PI / 2;
  g.userData.body = s; return g;
}

/* ───────── Estado y construcción ───────── */
let state = 'menu', maze, world, bear, starObjs = [], walls = [], posts = [], visited, got, time, moved, best = {}, cell = -1, lost = 0, hintT = 0, winT = 0, bumpT = 0, clock = 0;
const p = { x: 0, z: 0, vx: 0, vz: 0, yaw: 0, pitch: 0, hard: 0, kx: 0, kz: 0, bob: 0 };
try { best = JSON.parse(localStorage.getItem('osito-tiempos')) || {}; } catch (e) {}

function build(level, seed) {
  if (world) { world.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.own) { o.geometry.dispose(); o.material.dispose(); } }); scene.remove(world); }
  maze = makeMaze(level, seed); world = new THREE.Group(); scene.add(world);
  const own = o => { o.userData.own = true; return o; };
  const n = maze.n, half = n * CELL / 2, bricks = [], studs = [], pst = [], balls = [], tiles = [];
  walls = []; posts = []; starObjs = [];
  const ed = maze.exitDir;
  const isExit = (c, d) => c === maze.exit && d === ed;
  const wall = (x, z, turned, colour) => {
    const h = new THREE.Color(colour), top = '#' + h.clone().lerp(new THREE.Color('#fff'), .28).getHexString();
    bricks.push([x, WALL_H * .25, z, turned ? Math.PI / 2 : 0, colour], [x, WALL_H * .75, z, turned ? Math.PI / 2 : 0, top]);
    for (const k of [-.9, -.3, .3, .9]) studs.push([x + (turned ? 0 : k), WALL_H + .04, z + (turned ? k : 0), 0, top]);
    const a = CELL / 2, t = WALL_T / 2; walls.push(turned ? [x - t, z - a, x + t, z + a] : [x - a, z - t, x + a, z + t]);
  };
  for (let c = 0; c < n * n; c++) {
    const x = c % n, z = c / n | 0, [wx, wz] = centre(maze, c), colour = ZONES[zone(maze, x, z)];
    tiles.push([wx, -.1, wz, 0, (x + z) % 2 ? '#ffe7bd' : '#fff6e2']);
    for (let d = 0; d < 4; d++) {
      if (maze.open[c][d] || isExit(c, d)) continue;
      if (d > 1 && maze.next(c, d) >= 0) continue;             // cada muro interior, una sola vez
      wall(wx + DIRS[d][0] * CELL / 2, wz + DIRS[d][1] * CELL / 2, d % 2 === 1, colour);
    }
  }
  for (let z = 0; z <= n; z++) for (let x = 0; x <= n; x++) {
    const wx = x * CELL - half, wz = z * CELL - half; posts.push([wx, wz]);
    pst.push([wx, WALL_H / 2 + .08, wz, 0, '#ffffff']); balls.push([wx, WALL_H + .34, wz, 0, ZONES[(x + z) % 4]]);
  }
  many(world, GEO.tile, tiles, false); many(world, GEO.wall, bricks); many(world, GEO.stud, studs, false); many(world, GEO.post, pst);
  own(many(world, new THREE.IcosahedronGeometry(.24, 1), balls)).material = MAT.many.clone();

  // Salida: banderines, osito, arcoíris y globo
  const out = new THREE.Group(), [cx, cz] = centre(maze, maze.exit);
  out.position.set(cx + DIRS[ed][0] * CELL / 2, 0, cz + DIRS[ed][1] * CELL / 2); out.rotation.y = [Math.PI, Math.PI / 2, 0, -Math.PI / 2][ed]; world.add(out); // +z = hacia fuera
  for (const s of [-1, 1]) { own(put(out, new THREE.CylinderGeometry(.1, .1, 1.7, 8), mat('#ffffff'), s * 1.5, 2.9, 0)); own(put(out, new THREE.IcosahedronGeometry(.2, 1), mat('#ffc42e'), s * 1.5, 3.8, 0)); }
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, f = own(put(out, new THREE.ConeGeometry(.19, .42, 3), mat(ZONES[i % 4]), u * 1.22, 3 + u * u * .42, 0, 1, 1, .3)); f.rotation.x = Math.PI; }
  const lawn = own(put(out, new THREE.CylinderGeometry(4.4, 4.4, .1, 14), mat('#a9e383'), 0, -.09, 4.2)); lawn.receiveShadow = true; lawn.castShadow = false;
  bear = makeBear(); bear.position.set(0, 0, 3.9); bear.rotation.y = Math.PI; out.add(bear);
  ['#f0505a', '#ff9a3c', '#ffd23f', '#57c765', '#3b8cf2', '#9b6be8'].forEach((c, i) => own(put(out, new THREE.TorusGeometry(5.6 - i * .42, .24, 6, 22, Math.PI), mat(c), 0, -.1, 8)));
  for (const s of [-1, 1]) [[0, 0, .9], [.8, -.1, .7], [-.8, -.1, .75]].forEach(b => put(out, GEO.ball, MAT.white, s * 4.5 + b[0], .5 + b[1], 8, b[2]));
  const bal = new THREE.Group(); bal.position.set(0, 13, 10); out.add(bal); out.userData.bal = bal; world.userData.bal = bal;
  own(put(bal, new THREE.SphereGeometry(2.6, 10, 8), mat('#f0505a'), 0, 0, 0, 1, 1.12, 1, false)); own(put(bal, new THREE.CylinderGeometry(2.63, 2.63, .8, 10), mat('#ffc42e'), 0, 0, 0, 1, 1, 1, false));
  own(put(bal, new THREE.CylinderGeometry(1.3, .5, 1, 10), mat('#ffc42e'), 0, -2.8, 0, 1, 1, 1, false)); own(put(bal, block(1, .8, 1), mat('#b9713c'), 0, -4.1, 0, 1, 1, 1, false));

  // Árboles alrededor, lejos de la salida
  const r = rng(seed + 1), trunks = [], tops = [], ox = out.position.x + DIRS[ed][0] * 6, oz = out.position.z + DIRS[ed][1] * 6;
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = half * 1.42 + 2 + r() * 13, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.hypot(x - ox, z - oz) > 9) { trunks.push([x, .5, z, 0, '#a86b3c']); tops.push([x, 2.3, z, r() * 3, r() < .5 ? '#4fb25a' : '#6cc95f']); } }
  own(many(world, new THREE.CylinderGeometry(.22, .28, 1.4, 6), trunks)).material = MAT.many.clone();
  own(many(world, new THREE.ConeGeometry(1.25, 3, 7), tops)).material = MAT.many.clone();

  for (const c of maze.stars) { const s = makeStar(), [x, z] = centre(maze, c); s.position.set(x, 0, z); s.userData.cell = c; world.add(s); starObjs.push(s); }

  const s = half + 9; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 70 }); sun.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
}
const outside = d => { const [x, z] = centre(maze, maze.exit), k = CELL / 2 + d, e = DIRS[maze.exitDir]; return [x + e[0] * k, z + e[1] * k]; };

/* Camino de puntitos hacia la estrella más cercana o hacia el osito */
const dots = Array.from({ length: 26 }, () => { const d = put(scene, GEO.dot, MAT.dot, 0, .3, 0, 1, 1, 1, false); d.visible = false; return d; });
function hint() {
  if (state !== 'play') return;
  const { dist, prev } = walk(maze, cell), left = maze.stars.filter(c => !got.has(c));
  const goal = left.length ? left.reduce((a, b) => dist[b] < dist[a] ? b : a) : maze.exit;
  const path = []; for (let c = goal; c !== cell && c >= 0; c = prev[c]) path.unshift(centre(maze, c));
  path.unshift([p.x, p.z]); if (!left.length) path.push(outside(1.5));
  dots.forEach(d => d.visible = false);
  let k = 0, carry = .9;
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; carry < len && k < dots.length; carry += .75) { const d = dots[k++]; d.position.set(a[0] + (b[0] - a[0]) * carry / len, .3, a[1] + (b[1] - a[1]) * carry / len); d.visible = true; }
    carry = Math.max(0, carry - len); }
  hintT = 9; lost = 0; note(660, 0, .18, .1); note(880, .12, .22, .1);
  tell('Sigue los puntitos', left.length ? 'Sigue los puntitos rosas. ¡Hay una estrella!' : 'Sigue los puntitos rosas. ¡El osito te espera!');
}

/* Confeti y chispas */
const bits = Array.from({ length: 150 }, (_, i) => { const m = put(scene, GEO.bit, bits_mat(i), 0, 0, 0, 1, 1, 1, false); m.visible = false; m.userData = { v: new THREE.Vector3(), life: 0 }; return m; });
function bits_mat(i) { bits_mat.a = bits_mat.a || [...ZONES, '#57c765', '#ffffff'].map(c => new THREE.MeshBasicMaterial({ color: col(c), side: THREE.DoubleSide })); return bits_mat.a[i % 6]; }
let bitI = 0;
function burst(x, y, z, count, power) {
  if (calm) count = count / 4 | 0;
  while (count--) { const b = bits[bitI++ % bits.length], a = Math.random() * 6.283, s = Math.random() * power;
    b.position.set(x, y, z); b.userData.v.set(Math.cos(a) * s, power * (.6 + Math.random() * .7), Math.sin(a) * s); b.userData.life = 2.6; b.visible = true; }
}

/* ───────── Interfaz ───────── */
const starSvg = on => `<svg viewBox="0 0 40 40"><path class="star${on ? ' on' : ''}" d="m20 3 5.300 10.700 11.700 1.700-8.500 8.300 2 11.700L20 29.900 9.500 35.400l2-11.700L3 15.400l11.700-1.700z"/>${on ? '<g fill="#23305e"><ellipse cx="16.500" cy="19" rx="1.400" ry="2"/><ellipse cx="23.500" cy="19" rx="1.400" ry="2"/></g><path d="M17 23.500q3 2.600 6 0" fill="none" stroke="#23305e" stroke-width="1.500" stroke-linecap="round"/>' : ''}</svg>`;
const clockText = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function drawStars() {
  const html = maze.stars.map((_, i) => starSvg(i < got.size)).join(''), label = `${got.size} de ${maze.stars.length} estrellas`;
  for (const id of ['stars', 'winStars']) { $(id).innerHTML = html; $(id).setAttribute('aria-label', label); }
}
let msgT;
function tell(text, voice = text) { $('msg').textContent = text; $('msg').classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => $('msg').classList.remove('on'), 2600); say(voice); }
function show(s) { state = s; $('menu').hidden = s !== 'menu'; $('pause').hidden = s !== 'pause'; $('hud').hidden = s === 'menu' || s === 'won'; $('win').hidden = true; }

$('levels').innerHTML = LEVELS.map((l, i) => { const k = i + 2, u = 48 / k; let r = '';
  for (let a = 0; a < k * k; a++) r += `<rect x="${1 + (a % k) * u}" y="${1 + (a / k | 0) * u}" width="${u - 3}" height="${u - 3}" rx="3" fill="#fff"${a === k - 1 ? '' : ` opacity="${(a % k + (a / k | 0)) % 2 ? .55 : .8}"`}/>`;
  return `<button id="lv${i}"><svg viewBox="0 0 50 50" aria-hidden="true">${r}</svg>${l.name}</button>`; }).join('');

function begin(level, seed = Math.random() * 2 ** 31 | 0, saved) {
  build(level, seed);
  const [x, z] = centre(maze, maze.start), d = maze.open[maze.start].indexOf(true);
  Object.assign(p, { x, z, vx: 0, vz: 0, yaw: -d * Math.PI / 2, pitch: 0, hard: 0, kx: 0, kz: 0 });
  visited = new Set([maze.start]); got = new Set(); time = 0; moved = false; cell = maze.start; lost = 0; hintT = 0;
  dots.forEach(o => o.visible = false); bits.forEach(o => { o.visible = false; o.userData.life = 0; }); keys.clear(); resetStick();
  if (saved) { Object.assign(p, saved.p); time = saved.time; moved = true; saved.visited.forEach(c => visited.add(c)); saved.got.forEach(c => got.add(c)); starObjs.forEach(s => s.visible = !got.has(s.userData.cell)); cell = cellAt(maze, p.x, p.z); }
  drawStars(); $('time').textContent = clockText(time); drawMap();
}
function play(level) {
  wake(); begin(level); show('play'); document.activeElement.blur(); lock();
  tell('Busca al osito', '¡Vamos! Coge las estrellas y busca al osito.');
}
function pause() { if (state !== 'play') return; show('pause'); keys.clear(); resetStick(); unlock(); $('go').focus({ preventScroll: true }); }
function resume() { wake(); show('play'); document.activeElement.blur(); lock(); }
function menu() { if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {} unlock(); build(1, 4); dots.forEach(o => o.visible = false); show('menu'); }
function win() {
  show('won'); winT = 0; keys.clear(); resetStick(); unlock(); dots.forEach(o => o.visible = false);
  const key = LEVELS[maze.level].n, old = best[key], record = old && time < old;
  if (!old || time < old) { best[key] = time; try { localStorage.setItem('osito-tiempos', JSON.stringify(best)); } catch (e) {} }
  $('winTime').innerHTML = `<b>${clockText(time)}</b><br>${record || !old ? '¡Tu mejor tiempo!' : 'Tu mejor tiempo: ' + clockText(old)}`;
  drawStars(); [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * .14, i === 5 ? .7 : .22, .17));
  say(got.size === maze.stars.length ? '¡Bravo! ¡Has encontrado al osito y todas las estrellas!' : '¡Bravo! ¡Has encontrado al osito!');
}
function setSound(on) { sound = on; $('sound').setAttribute('aria-pressed', on); $('waves').toggleAttribute('hidden', !on); $('cross').toggleAttribute('hidden', on);
  if (!on && window.speechSynthesis) speechSynthesis.cancel(); try { localStorage.setItem('osito-sonido', on ? '1' : '0'); } catch (e) {} }

/* Minimapa: solo se pinta lo ya pisado; el arcoíris marca siempre la meta */
const mc = $('map').getContext('2d');
function drawMap() {
  const dpr = Math.min(devicePixelRatio || 1, 2), S = ($('map').clientWidth || 150) * dpr; if ($('map').width !== Math.round(S)) $('map').width = $('map').height = Math.round(S);
  const n = maze.n, pad = S * .09, u = (S - 2 * pad) / n, at = v => pad + v * u;
  mc.fillStyle = '#d3dcec'; mc.fillRect(0, 0, S, S);
  for (const c of visited) { const x = c % n, z = c / n | 0; mc.fillStyle = (x + z) % 2 ? '#ffe7bd' : '#fff6e2'; mc.fillRect(at(x) - .5, at(z) - .5, u + 1, u + 1); }
  mc.lineWidth = u * .15; mc.lineCap = 'round';
  for (const c of visited) { const x = c % n, z = c / n | 0; mc.strokeStyle = ZONES[zone(maze, x, z)];
    for (let d = 0; d < 4; d++) if (!maze.open[c][d] && !(c === maze.exit && d === maze.exitDir)) {
      const a = d === 1 || d === 2 ? 1 : 0; mc.beginPath();
      if (d % 2) { mc.moveTo(at(x + a), at(z)); mc.lineTo(at(x + a), at(z + 1)); } else { mc.moveTo(at(x), at(z + a)); mc.lineTo(at(x + 1), at(z + a)); } mc.stroke(); } }
  const e = DIRS[maze.exitDir], gx = at(maze.exit % n + .5 + e[0] * .5), gz = at((maze.exit / n | 0) + .5 + e[1] * .5);
  ['#f0505a', '#ffd23f', '#3b8cf2'].forEach((c, i) => { mc.strokeStyle = c; mc.lineWidth = S * .024; mc.lineCap = 'butt'; mc.beginPath(); mc.arc(gx, gz + S * .025, S * (.075 - i * .023), Math.PI, 0); mc.stroke(); });
  mc.save(); mc.translate(at(p.x / CELL + n / 2), at(p.z / CELL + n / 2)); mc.rotate(-p.yaw); const k = Math.max(u * .3, S * .05);
  mc.beginPath(); mc.moveTo(0, -k * 1.25); mc.lineTo(k * .95, k); mc.lineTo(0, k * .5); mc.lineTo(-k * .95, k); mc.closePath();
  mc.lineJoin = 'round'; mc.lineWidth = S * .025; mc.strokeStyle = '#fff'; mc.stroke(); mc.fillStyle = '#23305e'; mc.fill(); mc.restore();
}

/* ───────── Controles ───────── */
const keys = new Set(), stick = { id: null, x: 0, y: 0 }, drag = { id: null, x: 0, y: 0 };
const view = $('view'), locked = () => document.pointerLockElement === view;
let touch = matchMedia('(hover:none) and (pointer:coarse)').matches; document.body.classList.toggle('touch', touch);
function lock() { if (touch || locked() || !view.requestPointerLock) return; try { const r = view.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
function unlock() { if (locked()) document.exitPointerLock(); }
function look(dx, dy, k) { const c = v => Math.max(-120, Math.min(120, v)); p.yaw -= c(dx) * k; p.pitch = Math.max(-.6, Math.min(.6, p.pitch - c(dy) * k * .7)); }
// Si el navegador no permite capturar el ratón, se mira arrastrando.
document.addEventListener('pointerlockchange', () => { if (!locked()) pause(); });
document.addEventListener('mousemove', e => { if (state === 'play' && locked()) look(e.movementX, e.movementY, .0023); });
view.addEventListener('pointerdown', e => { if (state !== 'play') return;
  if (e.pointerType === 'mouse') lock(); if (drag.id === null) { Object.assign(drag, { id: e.pointerId, x: e.clientX, y: e.clientY }); try { view.setPointerCapture(e.pointerId); } catch (x) {} } });
view.addEventListener('pointermove', e => { if (e.pointerId !== drag.id || locked() || state !== 'play') return; look(drag.x - e.clientX, drag.y - e.clientY, e.pointerType === 'mouse' ? -.005 : .006); drag.x = e.clientX; drag.y = e.clientY; });
for (const t of ['pointerup', 'pointercancel']) view.addEventListener(t, e => { if (e.pointerId === drag.id) drag.id = null; });
addEventListener('pointerdown', e => { const t = e.pointerType === 'touch'; if (t !== touch && e.pointerType !== 'pen') { touch = t; document.body.classList.toggle('touch', t); } }, true);
addEventListener('contextmenu', e => e.preventDefault());

function resetStick() { Object.assign(stick, { id: null, x: 0, y: 0 }); $('knob').style.transform = ''; }
function moveStick(e) { const r = $('stick').getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .75), y = (e.clientY - r.top - R) / (R * .75); const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; $('knob').style.transform = `translate(${stick.x * 40}px,${stick.y * 40}px)`; }
$('stick').addEventListener('pointerdown', e => { stick.id = e.pointerId; $('stick').setPointerCapture(e.pointerId); moveStick(e); });
$('stick').addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
for (const t of ['pointerup', 'pointercancel']) $('stick').addEventListener(t, resetStick);

const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (state === 'play') {
    if (MOVE.includes(e.code)) { keys.add(e.code); e.preventDefault(); }
    else if (e.repeat) return; else if (e.code === 'KeyH') hint(); else if (e.code === 'Escape') pause();
  } else if (e.code === 'Escape' && state === 'pause' && !e.repeat) resume();
  if (e.code === 'KeyM' && !e.repeat) setSound(!sound);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
LEVELS.forEach((_, i) => $('lv' + i).onclick = () => play(i));
$('help').onclick = () => { $('help').blur(); hint(); }; $('sound').onclick = () => { $('sound').blur(); wake(); setSound(!sound); }; $('stop').onclick = pause;
$('go').onclick = resume; $('quit').onclick = $('other').onclick = menu; $('again').onclick = () => play(maze.level);

/* ───────── Bucle ───────── */
function step(dt) {                         // física: paso corto y fijo para que ningún muro se atraviese
  const k = c => keys.has(c) ? 1 : 0;
  let f = k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown') - stick.y, s = k('KeyD') - k('KeyA');
  const turn = k('ArrowLeft') - k('ArrowRight') - stick.x * (Math.abs(stick.x) > .2 ? 1 : 0);
  p.yaw += turn * TURN * dt;
  const l = Math.max(1, Math.hypot(f, s)); f /= l; s /= l;
  if (f || s) { moved = true; if (!locked() && drag.id === null) p.pitch *= Math.exp(-2 * dt); }
  const sn = Math.sin(p.yaw), cs = Math.cos(p.yaw), tx = (-sn * f + cs * s) * SPEED, tz = (-cs * f - sn * s) * SPEED, a = 1 - Math.exp(-(f || s ? 11 : 15) * dt);
  p.vx += (tx - p.vx) * a; p.vz += (tz - p.vz) * a; p.x += p.vx * dt; p.z += p.vz * dt;
  p.hard = 0; const hit = collide(p, walls, posts); bumpT -= dt;
  if (hit) { if (p.hard > 1.1 && bumpT <= 0) { note(130, 0, .13, .3, 'sine', 62); if (!calm) { p.kx = hit[0] * .07; p.kz = hit[1] * .07; } } if (p.hard > .15) bumpT = .3; }
  const e = Math.exp(-14 * dt); p.kx *= e; p.kz *= e; p.bob += Math.hypot(p.vx, p.vz) * dt;
}
let last = 0, slow = 0, secs = -1;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(.25, (now - last) / 1000 || 0), dt = Math.min(.05, raw); last = now; if (state === 'pause') return; clock += dt;
  if (state === 'play') {
    for (let left = raw; left > 1e-5; left -= 1 / 90) step(Math.min(left, 1 / 90));
    if (moved) time += raw; if (Math.floor(time) !== secs) $('time').textContent = clockText(secs = Math.floor(time));
    const e = DIRS[maze.exitDir], edge = maze.n * CELL / 2, beyond = p.x * e[0] + p.z * e[1] - edge;
    const c = cellAt(maze, p.x, p.z); if (c !== cell) { cell = c; if (!visited.has(c)) { visited.add(c); lost = Math.min(lost, HINT_AFTER - 15); } }
    if (moved) lost += raw; if (lost > HINT_AFTER) hint();
    for (const s of starObjs) if (!got.has(s.userData.cell) && Math.hypot(s.position.x - p.x, s.position.z - p.z) < 1.05) {
      got.add(s.userData.cell); s.visible = false; lost = 0; hintT = Math.min(hintT, .01); burst(s.position.x, 1, s.position.z, 22, 2.6);
      note(SCALE[got.size - 1], 0, .3, .2); note(SCALE[got.size - 1] * 1.5, .09, .4, .14); drawStars(); $('stars').children[got.size - 1].classList.add('pop');
      if (got.size === maze.stars.length) tell('¡Todas las estrellas!', '¡Todas las estrellas! Ahora, busca al osito.'); else say(['¡Uno!', '¡Dos!', '¡Tres!', '¡Cuatro!', '¡Cinco!', '¡Seis!', '¡Siete!', '¡Ocho!'][got.size - 1]);
    }
    const sway = calm ? 0 : Math.sin(p.bob * 3.6) * .018;
    cam.position.set(p.x + p.kx, EYE + sway, p.z + p.kz); cam.rotation.set(p.pitch, p.yaw, 0); drawMap();
    if (beyond > .7) win();
  } else if (state === 'won') {
    winT += dt; const [x, z] = outside(-.2), [bx, bz] = outside(3.9), k = calm ? 1 : 1 - Math.exp(-3 * dt), tall = innerHeight > innerWidth;
    cam.position.lerp(new THREE.Vector3(x, 1.75, z), k); M4.lookAt(cam.position, new THREE.Vector3(bx, tall ? .3 : .55, bz), UP); cam.quaternion.slerp(Q.setFromRotationMatrix(M4), k);
    if (Math.floor(winT / .55) !== Math.floor((winT - dt) / .55) && winT < 7) burst(bx + (Math.random() - .5) * 4, 1.6, bz + (Math.random() - .5) * 2, 22, 4);
    if (winT > 1.3 && $('win').hidden) { $('win').hidden = false; $('again').focus({ preventScroll: true }); }
  } else {
    const a = calm ? .6 : .6 + clock * .07, R = innerWidth < innerHeight ? 25 : 20; cam.position.set(Math.sin(a) * R, R * .82, Math.cos(a) * R); cam.lookAt(0, innerWidth < innerHeight ? -3 : -4.6, 0);
  }
  for (const s of starObjs) { const b = s.userData.body, a = clock * 2.4 + s.position.x; b.position.y = 1 + (calm ? 0 : Math.sin(a) * .09); if (state === 'menu') b.scale.setScalar(1.5); else b.scale.setScalar(1);
    b.rotation.y = Math.atan2(cam.position.x - s.position.x, cam.position.z - s.position.z) + (calm ? 0 : Math.sin(a * .7) * .3); }
  if (bear) { const { head, arms } = bear.userData, joy = state === 'won' && !calm; arms[1].rotation.z = 2.5 + (calm ? 0 : Math.sin(clock * 7) * .35); arms[0].rotation.z = joy ? -2.5 - Math.sin(clock * 7) * .35 : -.5; head.rotation.z = calm ? 0 : Math.sin(clock * 2.3) * .1; bear.position.y = joy ? Math.abs(Math.sin(clock * 5.5)) * .32 : 0; world.userData.bal.position.y = 13 + (calm ? 0 : Math.sin(clock * .8) * .4); }
  if (hintT > 0) { hintT -= dt; dots.forEach((d, i) => { if (hintT <= 0) d.visible = false; const w = Math.max(0, Math.sin(clock * 5 - i * .55)); d.scale.setScalar(.8 + w * .6); d.position.y = .3 + (calm ? 0 : w * .12); }); }
  for (const b of bits) if (b.visible) { const u = b.userData; u.life -= dt; u.v.y -= 6 * dt; b.position.addScaledVector(u.v, dt); if (b.position.y < .04) { b.position.y = .04; u.v.set(0, 0, 0); } else { b.rotation.x += dt * 7; b.rotation.y += dt * 5; } b.visible = u.life > 0; }
  renderer.render(scene, cam);
  slow = raw > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 70 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); size(); slow = 0; } // equipos modestos
}
function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 82 : 68; cam.updateProjectionMatrix(); if (state === 'play' || state === 'pause') drawMap(); }

/* Al publicarse una versión nueva con la partida abierta, se recupera donde estaba */
function start(saved) {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); size(); addEventListener('resize', size); setSound(sound);
  if (saved && saved.p && LEVELS[saved.level]) { begin(saved.level, saved.seed, saved); cam.position.set(p.x, EYE, p.z); cam.rotation.set(p.pitch, p.yaw, 0); renderer.render(scene, cam); show('pause'); }
  else menu();
  requestAnimationFrame(frame);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => state === 'play' || state === 'pause' ? { level: maze.level, seed: maze.seed, p: { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch }, time, visited: [...visited], got: [...got] } : {});
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
