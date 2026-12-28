'use strict';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const HERO = document.documentElement.dataset.hero || '';
/* Un solo dedo: despacio, saltos generosos y, por defecto, la niña corre sola. */
const RUN = 215, GRAV = 1900, JUMP = 825, JUMP2 = 720, SPRING = 1180, HW = 17, HH = 76, STEP = 1 / 60;

/* ── Partida guardada ── */
let save = { stars: [0, 0, 0, 0, 0], wear: -1, auto: true }, sound = true;
try { const s = JSON.parse(localStorage.getItem('nube')); if (s && Array.isArray(s.stars)) save = { auto: true, wear: -1, ...s }; sound = localStorage.getItem('nube-sonido') !== '0'; } catch (e) {}
const store = () => { try { localStorage.setItem('nube', JSON.stringify(save)); } catch (e) {} };

/* ── Sonido ── */
let ac, songT = 0, songI = 0, chain = 0, chainT = 0;
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} };
function tone(f, to, at, len, vol = .13, type = 'triangle', abs) { if (!sound || !ac) return; const t = abs ?? ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
const SFX = { jump: () => tone(330, 620, 0, .16), cat: () => { tone(620, 1050, 0, .14, .12); tone(1050, 700, .13, .2, .1); }, pounce: () => { tone(520, 1100, 0, .12, .13); tone(160, 420, 0, .14, .12, 'sine'); }, giant: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, f * 1.5, i * .07, .2, .13)); tone(90, 40, .4, .5, .35, 'sine'); }, thud: () => tone(110, 40, 0, .18, .35, 'sine'), boing: () => tone(260, 620, 0, .16, .11, 'sine'), hit: n => { tone(200 + n * 60, 90, 0, .12, .3, 'sine'); tone(700 + n * 150, 900 + n * 200, .04, .14, .12); }, fish: () => { chain = clock - chainT < 1.1 ? Math.min(chain + 1, 12) : 0; chainT = clock; const f = 660 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][chain] / 12); tone(f, f, 0, .09, .11); tone(f * 1.5, f * 1.5, .06, .2, .09); }, pop: () => tone(280, 760, 0, .18, .16, 'sine'), spring: () => tone(220, 980, 0, .3, .16), ouch: () => tone(320, 170, 0, .22, .14), box: () => tone(180, 240, 0, .1, .2), win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * .13, .3, .15)) };
const SONG = [7, -1, 4, 7, 12, -1, 11, 9, 7, -1, 4, 0, 2, 4, 2, -1, 5, -1, 9, 12, 11, 9, 7, -1, 4, 7, 5, 2, 0, -1, 0, -1], BASS = [0, 0, 9, 9, 5, 5, 7, 7, 0, 0, 5, 5, 7, 7, 0, 0], KEYS = [262, 294, 330, 247, 277];
function music() { if (!sound || !ac || state !== 'play') return; if (songT < ac.currentTime) songT = ac.currentTime + .05; while (songT < ac.currentTime + .25) { const b = KEYS[lvl], n = SONG[songI % 32], hz = s => b * 2 ** (s / 12); if (n >= 0) tone(hz(n + 12), hz(n + 12), 0, .2, .035, 'triangle', songT); if (songI % 2 === 0) { const q = hz(BASS[(songI % 32) >> 1] - 12); tone(q, q, 0, .24, .06, 'sine', songT); } if (songI % 4 === 2) for (const q of [4, 7]) tone(hz(q), hz(q), 0, .1, .018, 'triangle', songT); if (songI % 4 === 0) tone(120, 48, 0, .1, .09, 'sine', songT); songI++; songT += .19; } }
function say(t) { if (!sound || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices(); u.lang = 'es-ES'; u.pitch = 1.15; u.voice = v.find(x => x.lang === 'es-ES') || v.find(x => /^es/.test(x.lang)) || null; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
let msgT; function tell(t, voice = t) { $('msg').textContent = t; $('msg').classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => $('msg').classList.remove('on'), 2600); if (voice) say(voice); }
function setSound(v) { sound = v; $('mute').setAttribute('aria-pressed', v); $('on').style.display = v ? '' : 'none'; $('no').style.display = v ? 'none' : ''; if (!v && window.speechSynthesis) speechSynthesis.cancel(); try { localStorage.setItem('nube-sonido', v ? '1' : '0'); } catch (e) {} }

/* ── Mundo ── */
let state = 'menu', lvl = 0, L, got = 0, clock = 0, camX = 0, winT = 0, meetT = 0, partyT = 0, shake = 0, bits = [], hits = {}, trail = [];
const h = {}, cat = {}, mate = {}, pin = { n: 0, t: 0, kick: 0 }, inp = { left: false, right: false, jump: false, press: 0 };
const solid = (c, r) => { const v = L.cells.get(c + ',' + r); return v === 1 || v >= 3; };
const col = x => Math.floor(x / T), row = y => ROWS - 1 - Math.floor(y / T);
function load(i) {
  lvl = i; L = FASES[i].make(); got = 0; bits = []; hits = {}; trail = []; shake = 0; const y = (ROWS - 2) * T;
  Object.assign(h, { x: 2.5 * T, y, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, jumps: 0, walk: 0, hurt: 0, safeX: 2.5 * T, safeY: y, rescue: 0, giant: 0, ride: null, squash: 0, vis: 0, told: false }); Object.assign(cat, { x: 1.4 * T, y, face: 1, boost: 0, walk: 0, moving: 0, cool: 0, prey: null }); Object.assign(mate, { x: L.friend.x, y: L.friend.y, face: -1, walk: 0, moving: false, met: false, air: false }); Object.assign(pin, { n: 0, t: 0, kick: 0 });
  camX = 0; count();
}
const count = () => $('n').textContent = got + ' / ' + L.total;
function spark(x, y, n, cols, pow = 220, shape = 0) { if (calm) n = n / 3 | 0; for (let i = 0; i < n; i++) { const a = Math.random() * TAU; bits.push({ x, y, vx: Math.cos(a) * pow * Math.random(), vy: -pow * (.3 + Math.random()), life: .9 + shape * .6, c: cols[i % cols.length], s: 4 + Math.random() * 5, shape, rot: a }); } }
const PARTY = ['#ff5fa2', '#ffc93c', '#3aa0d8', '#79d671', '#a274ea', '#fff'];
function take(x, y) { got++; count(); SFX.fish(); spark(x, y, 6, ['#ffd84d', '#fff'], 200, 1); }
function smash(c, r) { L.cells.delete(c + ',' + r); take((c + .5) * T, (ROWS - .5 - r) * T); spark((c + .5) * T, (ROWS - .5 - r) * T, 10, ['#ffd047', '#eba01b']); }

function jump(v) { h.vy = -v; h.ground = false; h.coyote = 0; h.cut = true; h.squash = -.22; }
function step(dt) {
  shake *= Math.exp(-7 * dt); h.squash *= Math.exp(-9 * dt); h.vis *= Math.exp(-13 * dt);
  if (h.rescue > 0) { // Nube la lleva en una burbuja al otro lado: caerse nunca hace retroceder
    h.rescue -= dt; const k = 1 - Math.max(0, h.rescue) / 1.1, e = k * k * (3 - 2 * k); h.x = h.rx + (h.safeX - h.rx) * e; h.y = h.ry + (h.safeY - 60 - h.ry) * e - Math.sin(k * Math.PI) * 120; h.vx = h.vy = 0; cat.x = h.x - 34; cat.y = h.y; if (h.rescue <= 0) { spark(h.x, h.y - 40, 14, ['#bfeaff', '#fff']); trail = []; } return; }
  const giant = h.giant > 0, dir = inp.left ? -1 : inp.right || save.auto ? 1 : 0, acc = h.hurt > .55 ? 0 : h.ground ? 14 : 9; h.vx += (dir * (h.ride || giant ? 265 : RUN) - h.vx) * Math.min(1, acc * dt); if (dir) h.face = dir;
  h.hurt = Math.max(0, h.hurt - dt); h.coyote -= dt; inp.press -= dt;
  if (giant) { h.giant -= dt; if (h.giant <= 0) { SFX.pop(); spark(h.x, h.y - 60, 26, ['#fff', '#ffd0e4', '#e4dbf6'], 300); trail = []; cat.x = h.x - 50; cat.y = h.y; } }
  // viajes: delfín, globo y arcoíris
  const v = L.rides.find(v => h.x > v.x0 - 8 && h.x < v.x1 + (v.kind === 'globo' ? 0 : HW)) || null;
  if (v && !h.ride) { SFX.giant(); spark(h.x, h.y - 30, 18, PARTY, 260, 1); h.giant = 0; tell({ delfin: '¡Un delfín!', globo: '¡A volar! Toca para subir', arcoiris: '¡Sobre el arcoíris!' }[v.kind]); if (v.kind === 'globo') h.vy = -260; } if (h.ride && !v) { spark(h.x, h.y - 20, 12, ['#fff', '#bfeaff']); trail = []; if (h.ride.kind === 'globo') h.jumps = 1; } h.ride = v;
  if (v && v.kind === 'globo') {
    if (inp.press > 0) { h.vy = -300; inp.press = 0; SFX.boing(); } else if (inp.jump) h.vy -= 520 * dt;
    h.vy = Math.max(-320, Math.min(110, h.vy + 330 * dt)); h.x += h.vx * dt; h.y += h.vy * dt; const lo = viajeY(v, h.x); if (h.y > lo) { h.y = lo; h.vy = -60; } if (h.y < 300) { h.y = 300; h.vy = Math.max(0, h.vy); } h.ground = false; h.jumps = 0; h.moving = false;
    cat.x = h.x - 22; cat.y = h.y; ends(dt); return; }
  if (inp.press > 0) { if (h.ground || h.coyote > 0) { jump(giant ? 900 : JUMP); h.jumps = 1; inp.press = 0; SFX.jump(); dust(5); } else if (h.jumps < 2) { jump(JUMP2); h.jumps = 2; inp.press = 0; cat.boost = .4; cat.prey = null; SFX.cat(); spark(h.x, h.y, 9, ['#fff', '#ffd0e4'], 130); } }
  if (!inp.jump && h.cut && h.vy < -380) h.vy = -380;
  h.vy = Math.min(820, h.vy + GRAV * dt); h.x += h.vx * dt; h.x = Math.max(HW + 4, Math.min(L.w * T - HW, h.x));
  if (giant) for (let c = col(h.x - 50); c <= col(h.x + 62); c++) for (let q = row(h.y - 6); q <= row(h.y - 170); q++) if (L.cells.get(c + ',' + q) >= 3 && L.cells.get(c + ',' + q) < 5) { if (L.cells.get(c + ',' + q) === 3) smash(c, q); else L.cells.delete(c + ',' + q); shake = 8; }
  for (const s of [-1, 1]) { const c = col(h.x + s * HW); if (giant && s === h.face && solid(c, row(h.y - 4)) && !solid(c, row(h.y - 4) + 1)) { const y = (ROWS - 1 - row(h.y - 4)) * T; h.vis += h.y - y; h.y = y; h.vy = Math.min(0, h.vy); continue; } // gigante: sube escalones andando
    for (const yy of [h.y - 4, h.y - HH / 2, h.y - HH + 6]) if (solid(c, row(yy))) { h.x = s > 0 ? c * T - HW - .01 : (c + 1) * T + HW + .01; if (h.vx * s > 0) h.vx = 0; } }
  const y0 = h.y, was = h.ground, fall = h.vy; h.y += h.vy * dt; h.ground = false; let jelly = false;
  if (h.vy >= 0) {
    if (v) { const f = viajeY(v, h.x); if (h.y >= f - (was ? 12 : 0)) { h.y = f; h.ground = true; } }
    else for (const xx of [h.x - HW + 4, h.x, h.x + HW - 4]) { const c = col(xx), r = row(h.y), top = (ROWS - 1 - r) * T, q = L.cells.get(c + ',' + r); if (q && (q !== 2 || y0 <= top + .5) && y0 <= top + 20) { h.y = top; h.ground = true; if (q === 5) jelly = true; } }
    if (h.ground) { h.vy = 0; h.jumps = 0; h.coyote = .11; h.cut = false; if (!was && fall > 260) { h.squash = Math.min(.3, fall / 2600); dust(giant ? 14 : 5); if (giant) { shake = 12; SFX.thud(); } } }
    if (jelly) { jump(690); h.cut = false; h.jumps = 1; SFX.boing(); spark(h.x, h.y, 5, ['#ff9fc2', '#fff'], 140); }
    if (!h.ground && h.coyote <= 0 && h.jumps === 0) h.jumps = 1;
  } else for (const xx of [h.x - HW + 5, h.x, h.x + HW - 5]) { const c = col(xx), r = row(h.y - HH); if (solid(c, r)) { h.y = (ROWS - r) * T + HH; h.vy = 40; const k = c + ',' + r; hits[k] = 0; if (L.cells.get(k) === 3) { L.cells.set(k, 4); take((c + .5) * T, (ROWS - 1 - r) * T - 24); } else SFX.box(); break; } }
  if (h.y > (ROWS + 1.2) * T) { h.rescue = 1.1; h.giant = 0; h.rx = h.x; h.ry = h.y; for (let c = col(h.x) + 1; c < L.w - 1; c++) { let t = 9; while (t >= 0 && L.cells.get(c + ',' + t) !== 1) t--; if (t >= 0 && L.cells.get(c + 1 + ',' + t) === 1) { h.safeX = (c + 1) * T; h.safeY = (ROWS - 1 - t) * T; break; } } SFX.cat(); if (!h.told) { h.told = true; tell('¡Nube te salva!'); } return; }
  h.moving = Math.abs(h.vx) > 25; h.walk += Math.abs(h.vx) * dt * .055; if (h.ground && h.moving && !v && Math.random() < dt * 7) dust(1);
  for (const s of L.springs) { s.t -= dt; if (h.vy >= 0 && Math.abs(h.x - s.x) < 44 && h.y > s.y - 40 && y0 <= s.y - 10 || h.ground && Math.abs(h.x - s.x) < 26 && Math.abs(h.y - s.y) < 4) { jump(SPRING); h.cut = false; h.jumps = 1; s.t = .5; SFX.spring(); } }
  for (const y of L.yarn) if (!y.got && Math.abs(y.x - h.x) < 50 && Math.abs(y.y - h.y + 30) < 110) { y.got = true; h.giant = 7.5; h.vis = 0; h.squash = -.35; shake = 14; SFX.giant(); spark(h.x, h.y - 50, 34, ['#ff5fa2', '#fff', '#ffd84d'], 380, 1); tell('¡Nube gigante!'); }
  for (const f of L.foes) { if (f.gone) { f.gone += dt; continue; } f.x += f.dir * (f.fly ? 60 : 44) * dt;
    if (f.fly) { f.y = f.fly + Math.sin(clock * 2 + f.x0) * 26; if (Math.abs(f.x - f.x0) > 90) f.dir = Math.sign(f.x0 - f.x); }
    else { const c = col(f.x + f.dir * 26), r = row(f.y + 4); if (!solid(c, r) || solid(c, r + 1) || L.springs.some(s => Math.abs(s.x - f.x - f.dir * 50) < 14)) f.dir *= -1; }
    if (giant && Math.abs(f.x - h.x) < 85 && f.y > h.y - 170 && f.y < h.y + 60) { magic(f); shake = 6; }
    else if (Math.abs(f.x - h.x) < 38 && h.y > f.y - 46 && h.y - HH < f.y) {
      if (h.vy > 60 && h.y < f.y - 8) { magic(f); jump(inp.jump ? 760 : 560); h.cut = false; h.jumps = 1; }
      else if (!h.hurt && cat.prey !== f) { h.hurt = 1; h.vx = (h.x < f.x ? -1 : 1) * 230; h.vy = -380; h.ground = false; h.cut = false; SFX.ouch(); } } }
  moveCats(dt); ends(dt);
}
const dust = n => spark(h.x - h.face * 8, h.y - 3, n, h.giant > 0 ? ['#fff', '#e4dbf6'] : [WORLDS[lvl].hi, '#ffffffc0'], 90);
function magic(f) { f.gone = .01; SFX.pop(); spark(f.x, f.y - 24, 16, ['#ff8fc0', '#ffd84d', '#9be08a', '#fff'], 260, 1); }
/* Peces, encuentro y final: común a pie, volando o a lomos de Nube */
function ends(dt) {
  const R = h.giant > 0 ? 170 : h.ride ? 74 : 50, cy = h.y - (h.giant > 0 ? 70 : 38);
  for (const p of L.fish) if (!p.got) { const d = Math.hypot(p.x - h.x, p.y - cy); if (d < R || Math.abs(p.x - h.x) < 48 && Math.abs(p.y - cy) < 70 || Math.hypot(p.x - cat.x, p.y - cat.y + 24) < 42) { p.got = true; take(p.x, p.y); } }
  if (!mate.met && h.ground && !h.ride && h.x > mate.x - 105) return meet();
  if (h.ground && !h.ride && h.x > L.goal.x - 150) party();
}
/* Nube repite el camino de la niña, le da impulso y salta sobre los bichos; el amigo va detrás */
function moveCats(dt) {
  const last = trail[trail.length - 1]; if (!last || Math.hypot(last.x - h.x, last.y - h.y) > 5) trail.push({ x: h.x, y: h.y, air: !h.ground }); if (trail.length > 30) trail.shift(); const past = n => trail[Math.max(0, trail.length - n)];
  cat.boost -= dt; cat.cool -= dt; const cx = cat.x, near = p => Math.abs(p.x - h.x) < 46 && h.ground;
  if (h.ride) { cat.x = h.x - 40; cat.y = h.y; }
  else if (cat.boost > 0) { cat.x += (h.x - cat.x) * .5; cat.y += (h.y + 40 - cat.y) * .5; }
  else if (cat.prey) { const f = cat.prey; cat.t += dt * 3.6; const u = Math.min(1, cat.t); cat.x = cat.sx + (f.x - cat.sx) * u; cat.y = cat.sy + (f.y - 10 - cat.sy) * u - Math.sin(u * Math.PI) * 70; cat.face = Math.sign(f.x - cat.sx) || 1; if (u === 1) { if (!f.gone) magic(f); cat.prey = null; cat.cool = .5; } }
  else { const to = past(13), n = near(to), k = cat.cool > 0 ? .12 : .22; cat.x += ((n ? h.x - h.face * 52 : to.x) - cat.x) * k; cat.y += ((n ? h.y : to.y) - cat.y) * .3;
    const f = L.foes.find(f => !f.gone && (f.x - h.x) * h.face > 40 && (f.x - h.x) * h.face < 240 && Math.abs(f.y - h.y) < 110); if (f && cat.cool <= 0 && h.giant <= 0) { Object.assign(cat, { prey: f, t: 0, sx: cat.x, sy: cat.y }); SFX.pounce(); } }
  cat.moving = Math.abs(cat.x - cx) > .6; if (!cat.prey) cat.face = cat.moving && !h.ride ? Math.sign(cat.x - cx) : h.face; cat.walk += Math.abs(cat.x - cx) * .1; cat.air = !!cat.prey || !h.ground && past(13).air;
  if (mate.met) { const to = past(27), mx = mate.x, n = Math.abs(to.x - h.x) < 95 && h.ground; if (h.ride) { mate.x = h.x + 14; mate.y = h.y; } else { mate.x += ((n ? h.x - h.face * 102 : to.x) - mate.x) * .16; mate.y += ((n ? h.y : to.y) - mate.y) * .25; } mate.moving = Math.abs(mate.x - mx) > .6; mate.face = mate.moving ? Math.sign(mate.x - mx) : h.face; mate.walk += Math.abs(mate.x - mx) * .1; mate.air = to.air && !n; }
}
function meet() { state = 'meet'; meetT = 0; h.vx = 0; h.moving = false; cat.moving = false; cat.y = h.y; cat.air = false; cat.prey = null; const s = AMIGOS[lvl]; portrait($('cc'), -1, 1, s); $('cn').textContent = s.name; $('cf').textContent = s.fact; $('card').hidden = false; $('msg').classList.remove('on'); inp.press = 0; SFX.win(); say(`¡Has rescatado a ${s.name}! ${s.fact}. ¡Se viene contigo!`); spark(mate.x, mate.y - 40, 26, ['#bfeaff', '#fff', '#ffd84d'], 300, 1); }
/* Fiesta final: cada toque es un golpe a la piñata */
function party() { state = 'party'; partyT = 0; pin.t = 0; h.vx = 0; h.vy = 0; h.giant = 0; h.moving = cat.moving = mate.moving = false; h.face = cat.face = mate.face = 1; cat.y = mate.y = h.y; cat.x = h.x - 55; mate.x = h.x - 115; cat.prey = null; cat.air = mate.air = false; inp.press = 0; tell('¡Toca la piñata!'); }
function hitPin() { if (state !== 'party' || pin.kick > .12) return; pin.n++; pin.t = 0; pin.kick = .45; shake = 7; SFX.hit(pin.n); const x = L.goal.x + 10, y = L.goal.y - 190; spark(x, y, 16, PARTY, 330, pin.n % 2); if (pin.n >= 5) { shake = 18; for (let i = 0; i < 4; i++) spark(x + (Math.random() - .5) * 90, y, 24, PARTY, 520, i % 2); win(); } }

/* ── Dibujo ── */
const cv = $('c'), ctx = cv.getContext('2d'); let S = 1, VW = 900, VH = 640, OY = 0, OY0 = 0, dpr = 1, maxDpr = 2.5, slow = 0;
function size() { dpr = Math.min(devicePixelRatio || 1, maxDpr); gradKey = ''; const w = innerWidth, H = innerHeight; cv.width = w * dpr; cv.height = H * dpr; const free = document.body.classList.contains('touch') ? Math.max(0, (122 - .2 * H) / .8) : 0; S = Math.min((H - free) / (ROWS * T), w / 520); VW = w / S; VH = H / S; OY = OY0 = Math.max(0, (VH - free / S - ROWS * T) * .55); }
function scene(k, cx) {
  drawSky(k, VW, VH, cx, clock, OY + 8.2 * T);
  g.save(); g.translate(-Math.round(cx * S * dpr) / (S * dpr) + (calm ? 0 : (Math.random() - .5) * shake), OY + (calm ? 0 : (Math.random() - .5) * shake)); const a = col(cx) - 2, b = col(cx + VW) + 2, vis = x => x > cx - 130 && x < cx + VW + 130;
  const topOf = e => { for (let r = 9; r >= -8; r--) { const v = L.cells.get(e + ',' + r); if (v === 1 || v === 5) return r; } return -9; }, clampC = c => c < 0 ? 0 : c >= L.w ? L.w - 1 : c;
  for (const v of L.rides) if (v.kind === 'arcoiris') drawRainbow(v, cx, VW);
  for (let c = a; c <= b; c++) { const e = clampC(c), top = topOf(e); if (top > -9 && L.cells.get(e + ',' + top) === 1 && ![...L.springs, ...L.yarn, L.friend].some(s => col(s.x) === c) && (c < col(L.goal.x) - 1 || c > col(L.goal.x) + 4) && c > 0) drawDeco(k, c, c * T, (ROWS - 1 - top) * T, clock); }
  drawHouse(L.goal, clock, pin.n >= 5); if (state !== 'menu') drawPinata(L.goal, clock, pin.n, pin.kick > 0 ? Math.sin(pin.kick * 30) * pin.kick * .9 : 0);
  if (WORLDS[k].sea) { const y = 8.35 * T; g.fillStyle = WORLDS[k].sea; g.fillRect(cx - 20, y, VW + 40, VH); g.fillStyle = '#ffffff30'; g.fillRect(cx - 20, y + 46, VW + 40, 6); for (let x = Math.floor(cx / 60) * 60 - 60; x < cx + VW + 60; x += 60) { dot(x + Math.sin(clock * 2) * 8 + 30, y, 33, WORLDS[k].sea, 9); path(free(`M${x + Math.sin(clock * 2) * 8 + 8} ${y - 3}q22-9 44 0`), null, '#e8fbff', 3.500); } }
  const low = Math.min(-1, ROWS - 1 - Math.ceil((VH - OY) / T)); for (let c = a; c <= b; c++) { const e = clampC(c), top = topOf(e); for (let r = low; r < ROWS; r++) { const q = r < -8 ? -8 : r, v = L.cells.get(e + ',' + q); if (v && (e === c || v === 1)) drawCell(k, e, q, v, L, c * T, (ROWS - 1 - r) * T, clock, hits[e + ',' + r] ?? 2, top); } }
  L.springs.forEach(drawSpring); for (const y of L.yarn) if (!y.got) drawYarn(y, clock); for (const p of L.fish) if (!p.got && vis(p.x)) drawFish(p.x, p.y, clock);
  for (const f of L.foes) if (!f.gone) { if (vis(f.x)) { if (!f.fly) dot(f.x, f.y, 26, '#00000022', 5); drawFoe(f, clock, k); } } else if (f.gone < 3) at(f.x + Math.sin(f.gone * 5) * 22, f.y - 26 - f.gone * 90, () => { const w = .4 + Math.abs(Math.sin(f.gone * 14)) * .6; perfil(() => { for (const s of [-1, 1]) { dot(s * 11 * w, -6, 11 * w, '#ff8fc0', 11); dot(s * 9 * w, 8, 8 * w, '#ffd84d', 8); } }, '#8d2f60', 1.6); rr(-2, -11, 4, 24, 2, INK); });
}
const shadow = (x, r) => { let q = row(h.y - 2); while (q > -9 && !L.cells.get(col(x) + ',' + q)) q--; if (q > -9) { const y = (ROWS - 1 - q) * T, d = Math.min(1, Math.abs(y - h.y) / 260); dot(x, y + 2, r * (1 - d * .5), '#00000028', 5); } };
function people() {
  const won = state === 'won', joy = won || state === 'meet' ? 1 : 0, hop = i => won && !calm ? Math.abs(Math.sin(clock * 6 + i)) * 24 : 0, Q = h.squash, v = h.ride, giant = h.giant > 0, y = h.y + h.vis;
  const nube = x => drawCat({ walk: cat.walk, moving: cat.moving && !v, t: clock, joy, air: (cat.air || cat.boost > 0) && !v ? 1 : 0, wear: save.wear, ...x }), pal = AMIGOS[lvl], amigo = () => drawCat({ walk: mate.walk, moving: mate.moving && !v, t: clock + 1, joy, air: mate.air && !v ? 1 : 0, pal });
  const nina = x => drawHero({ walk: h.walk, moving: h.moving && !joy, air: h.ground || joy ? 0 : h.vy < 0 ? -1 : 1, t: clock, joy, ...x });
  if (won && lvl === 4) AMIGOS.forEach((p, i) => { if (i < 4) at(h.x - 175 - i * 58, h.y - hop(i * 1.3), () => drawCat({ t: clock + i, joy: 1, pal: p })); });
  if (!mate.met) { at(mate.x, mate.y - 16 + Math.sin(clock * 2) * 5, amigo, -1, 1); if (state !== 'meet') drawBubble(mate.x, mate.y - 42 + Math.sin(clock * 2) * 5, 56, clock); }
  if (v) { const tilt = v.kind === 'globo' ? Math.max(-.12, Math.min(.12, h.vx * .0003)) : v.kind === 'delfin' ? Math.max(-.4, Math.min(.4, h.ground ? 0 : h.vy * .0006)) : (viajeY(v, h.x + 20) - viajeY(v, h.x - 20)) / 40;
    at(h.x, y, () => { if (v.kind === 'globo') { drawBalloon(clock); at(-20, -10, nube, .8); at(20, -10, amigo, .72); at(0, -2, () => nina({ air: 0, moving: 0, joy: inp.jump ? 1 : 0 }), .92); drawBasket(); return; }
      if (v.kind === 'delfin') at(0, 6, () => drawDolphin(clock), 1.15); else perfil(() => { for (const [a, r] of [[-46, 15], [-20, 20], [10, 21], [40, 16]]) dot(a, -4, r, '#fff', r * .75); }, '#8a7bc0', 2);
      const b = v.kind === 'delfin' ? -22 : -14; at(-36, b, nube, .86); at(26, b, amigo, .78); at(-6, b, () => nina({ air: h.ground ? 0 : -1, moving: 0 })); }, 1, 1, tilt);
    if (h.ground && Math.random() < .35) spark(h.x - 50, h.y + 4, 1, v.kind === 'delfin' ? ['#e8fbff', '#9fe3f7'] : ARCO, 150, v.kind === 'arcoiris' ? 1 : 0); }
  else {
    if (mate.met) { shadow(mate.x, 20); at(mate.x, mate.y - hop(2), amigo, mate.face); }
    if (giant) { const w = h.giant < 1.5 && Math.floor(clock * 10) % 2 ? .88 : 1, z = 2.5 * w; shadow(h.x, 70); at(h.x, y, () => { nube({ walk: h.walk * .5, moving: h.moving, air: h.ground ? 0 : 1, joy: 0 }); at(-20, -21, () => nina({ sit: 1, air: 0, moving: 1, joy: 1 }), .36); }, h.face * z * (1 + Q * .6), z * (1 - Q * .6)); }
    else { shadow(h.x, 22); if (cat.boost > 0) for (const [a, b, r] of [[-16, 0, 15], [0, -6, 19], [17, 0, 15]]) dot(h.x + a, h.y + b, r, '#ffffffd0', r * .7); const kick = state === 'party' && pin.kick > 0 ? Math.sin(Math.min(1, (.45 - pin.kick) / .45) * Math.PI) : 0;
      if (!kick) shadow(cat.x, 20); at(cat.x + kick * (L.goal.x - 40 - cat.x), cat.y - hop(1) - kick * 150, () => nube(kick ? { air: 1 } : {}), cat.face);
      if (!(h.hurt && Math.floor(clock * 14) % 2)) at(h.x, h.y - hop(0), () => nina(state === 'party' ? { joy: kick > 0 ? 1 : 0 } : {}), h.face * (1 + Q), 1 - Q); } }
  if (h.rescue > 0) drawBubble(h.x - 14, h.y - 40, 82, clock);
  for (const b of bits) { g.globalAlpha = Math.min(1, b.life * 2); b.shape ? star(b.x, b.y, b.s * 1.5, b.c, b.rot + clock * 4) : dot(b.x, b.y, b.s, b.c); } g.globalAlpha = 1;
}
let last = 0, acu = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; g = ctx; g.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
  for (const k in hits) if ((hits[k] += dt * 5) > 1) delete hits[k];
  for (const b of bits) { b.life -= dt; b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.life > 0);
  if (state === 'menu') { clock += dt; const cx = calm ? 200 : 200 + (Math.sin(clock * .12 - 1.5) + 1) * 600; scene(0, cx); g.restore(); const board = $('board').getBoundingClientRect().top / S, z = Math.max(.9, Math.min(3, (board - 105 / S) / 116)), y = board - 10;
    const jy = calm ? 0 : Math.abs(Math.sin(clock * 2.2)) * 9; const pals = AMIGOS.filter((_, q) => save.stars[q] > 0); if (VW > 760) pals.forEach((p, q) => at(VW / 2 + (q % 2 ? 1 : -1) * (105 + (q >> 1) * 48) * z, y - Math.abs(Math.sin(clock * 2 + q)) * jy * .6, () => drawCat({ t: clock + q, joy: q % 2, pal: p }), (q % 2 ? -1 : 1) * z * .72, z * .72));
    dot(VW / 2 - 28 * z, y, 38 * z, '#1d5a3040', 5 * z); dot(VW / 2 + 40 * z, y, 28 * z, '#1d5a3040', 4 * z); at(VW / 2 - 30 * z, y, () => drawHero({ t: clock }), z); at(VW / 2 + 42 * z, y - jy, () => drawCat({ t: clock, joy: 1, wear: save.wear }), -z, z); return; }
  music(); acu += dt; while (acu >= STEP) { acu -= STEP; clock += STEP; if (state === 'play') step(STEP); }
  if (state === 'meet') { meetT += dt; if (meetT > 3.4) { $('card').hidden = true; mate.met = true; mate.face = 1; trail = [{ x: h.x, y: h.y }]; screen('play'); } }
  if (state === 'party' || state === 'won') { pin.kick -= dt; pin.t += dt; shake *= Math.exp(-7 * dt); if (state === 'party') { partyT += dt; if (inp.press > 0) { inp.press = 0; hitPin(); } else if (pin.t > 1.8) hitPin(); } }
  let goal = Math.max(0, Math.min(Math.max(0, L.w * T - VW), h.x - VW * (h.face > 0 ? .4 : .55))); let lift = OY0;
  if (state === 'meet') goal = (h.x + mate.x) / 2 - VW / 2;
  if (state === 'party') goal = h.x + 110 - VW * .5;
  if (state === 'won') { goal = h.x + ($('win').hidden ? 110 : 30) - VW * .5; if (!$('win').hidden) lift = Math.min(OY0, $('win').firstChild.getBoundingClientRect().top / S - 14 - h.y); } // el cartel no tapa a nadie
  camX += (goal - camX) * (1 - Math.exp(-4 * dt)); OY += (lift - OY) * (1 - Math.exp(-7 * dt));
  if (state === 'won') { winT += dt; if (Math.random() < dt * 9) spark(h.x + (Math.random() - .3) * 520, h.y - 220, 7, PARTY, 240, Math.random() < .5 ? 1 : 0); if (winT > 2.6 && $('win').hidden) panel(); }
  scene(lvl, camX); people(); g.restore();
  slow = dt > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 80 && maxDpr > 1.25) { maxDpr = dpr > 2 ? 1.5 : 1.25; slow = 0; size(); } // equipos modestos
}

/* ── Pantallas ── */
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5.300 10.700 11.700 1.700-8.500 8.300 2 11.700L20 29.900 9.500 35.400l2-11.700L3 15.400l11.700-1.700z" fill="${on ? '#ffc42e' : '#0000001f'}"/></svg>`, stars3 = n => [1, 2, 3].map(i => starSvg(i <= n)).join('');
const open = i => i === 0 || save.stars[i - 1] > 0;
function portrait(canvas, wear, alpha = 1, pal) { const old = g; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.globalAlpha = alpha; const s = canvas.width / 88; g.setTransform(s, 0, 0, s, 38 * s, 81 * s); drawCat({ t: 1, joy: 0, wear, pal }); g.globalAlpha = 1; g = old; }
function screen(s) { state = s; $('menu').hidden = s !== 'menu'; $('hud').hidden = s !== 'play' && s !== 'meet'; $('home').hidden = s === 'menu'; $('card').hidden = $('wow').hidden = true; $('win').hidden = true; document.body.classList.toggle('playing', s === 'play' || s === 'meet'); clearKeys(); }
function menu() {
  load(0); $('msg').classList.remove('on'); screen('menu');
  $('levels').innerHTML = FASES.map((f, i) => open(i) ? `<button id="f${i}" style="background:${f.color}"><b>${i + 1}</b>${f.name}<span class="stars" aria-label="${save.stars[i]} de 3 estrellas">${stars3(save.stars[i])}</span></button>` : `<button id="f${i}" class="locked" aria-label="Fase ${i + 1}, ${f.name}, cerrada"><b>${i + 1}</b><svg viewBox="0 0 30 38" fill="#5a4d70"><path d="M7 16v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#5a4d70" stroke-width="4"/><rect x="2" y="15" width="26" height="21" rx="6"/></svg></button>`).join('');
  FASES.forEach((_, i) => $('f' + i).onclick = () => { wake(); open(i) ? play(i) : tell('Primero supera la fase ' + (save.stars.indexOf(0) + 1)); });
  $('wear').innerHTML = [-1, 0, 1, 2, 3, 4].map(i => { const has = i < 0 || save.stars[i] > 0; return `<button id="w${i + 1}" class="${has ? '' : 'locked'}" aria-pressed="${save.wear === i}" aria-label="${i < 0 ? 'Nube sin disfraz' : (has ? 'Ponerle ' : 'Por ganar: ') + FASES[i].prize}"><canvas width="132" height="132"></canvas></button>`; }).join('') + '<button id="auto"></button>';
  [-1, 0, 1, 2, 3, 4].forEach(i => { const b = $('w' + (i + 1)), has = i < 0 || save.stars[i] > 0; portrait(b.firstChild, i, has ? 1 : .22); b.onclick = () => { wake(); if (!has) return tell('Está en la fase ' + (i + 1)); save.wear = i; store(); SFX.cat(); document.querySelectorAll('#wear canvas').forEach(x => x.parentNode.setAttribute('aria-pressed', x.parentNode === b)); }; });
  const paint = () => { $('auto').textContent = save.auto ? 'Corre sola: sí' : 'Corre sola: no'; $('auto').setAttribute('aria-pressed', save.auto); help(); }; paint(); $('auto').onclick = () => { save.auto = !save.auto; store(); paint(); };
}
function play(i) { wake(); load(i); songI = 0; screen('play'); if (document.activeElement) document.activeElement.blur(); acu = 0; tell('Fase ' + (i + 1) + ': ' + FASES[i].name, i ? `Fase ${i + 1}. ${FASES[i].name}.` : `¡Vamos${HERO ? ', ' + HERO : ''}! Toca para saltar.`); }
function win() { state = 'won'; winT = 0; $('msg').classList.remove('on'); $('wow').hidden = false; $('hud').hidden = true; document.body.classList.remove('playing'); clearKeys(); const part = got / L.total, n = part >= .8 ? 3 : part >= .45 ? 2 : 1; win.first = !save.stars[lvl]; win.n = n; save.stars[lvl] = Math.max(n, save.stars[lvl]); if (win.first) save.wear = lvl; store(); SFX.win(); say(`¡Sorpresa! ¡Muy bien${HERO ? ', ' + HERO : ''}! ` + (win.first ? `Nube gana ${FASES[lvl].prize}.` : '')); }
function panel() { const end = lvl === 4; $('wow').hidden = true; $('wt').textContent = end ? '¡Has rescatado a todos!' : '¡Fase superada!'; $('ws').innerHTML = stars3(win.n); $('ws').setAttribute('aria-label', win.n + ' de 3 estrellas'); $('pt').textContent = win.first ? `Nube gana ${FASES[lvl].prize}` : `${got} de ${L.total} pececitos`; portrait($('pc'), save.wear); $('next').textContent = end ? 'Jugar otra vez' : 'Siguiente fase'; $('win').hidden = false; $('next').focus({ preventScroll: true }); }
$('next').onclick = () => play(lvl === 4 ? 4 : lvl + 1); $('map').onclick = $('home').onclick = menu; $('mute').onclick = () => { wake(); setSound(!sound); $('mute').blur(); };

/* ── Controles ── */
const keys = new Set(), LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], UP = ['ArrowUp', 'KeyW', 'Space'], pads = { pad: null, side: 0, jump: null };
function apply() { inp.left = LEFT.some(k => keys.has(k)) || pads.side < 0; inp.right = RIGHT.some(k => keys.has(k)) || pads.side > 0; inp.jump = UP.some(k => keys.has(k)) || pads.jump !== null; $('pl').classList.toggle('on', pads.side < 0); $('pr').classList.toggle('on', pads.side > 0); $('jump').classList.toggle('on', pads.jump !== null); }
function clearKeys() { keys.clear(); pads.pad = pads.jump = null; pads.side = 0; inp.press = 0; apply(); }
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if ((state === 'play' || state === 'party') && [...LEFT, ...RIGHT, ...UP, 'ArrowDown'].includes(e.code)) { e.preventDefault(); if (!e.repeat && UP.includes(e.code)) inp.press = .13; keys.add(e.code); apply(); } if (e.repeat) return; if (e.code === 'Escape' && state !== 'menu') menu(); if (e.code === 'KeyM') setSound(!sound); });
addEventListener('keyup', e => { keys.delete(e.code); apply(); }); addEventListener('blur', clearKeys); addEventListener('contextmenu', e => e.preventDefault());
const side = e => { const r = $('pad').getBoundingClientRect(); pads.side = e.clientX < r.left + r.width / 2 ? -1 : 1; apply(); };
$('pad').addEventListener('pointerdown', e => { pads.pad = e.pointerId; $('pad').setPointerCapture(e.pointerId); side(e); }); $('pad').addEventListener('pointermove', e => { if (e.pointerId === pads.pad) side(e); });
// tocar en cualquier parte también salta
cv.addEventListener('pointerdown', e => { if (state !== 'play' && state !== 'party') return; wake(); pads.jump = e.pointerId; cv.setPointerCapture(e.pointerId); inp.press = .13; apply(); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { pads.jump = null; apply(); });
$('jump').addEventListener('pointerdown', e => { pads.jump = e.pointerId; $('jump').setPointerCapture(e.pointerId); inp.press = .13; apply(); });
for (const t of ['pointerup', 'pointercancel']) { $('pad').addEventListener(t, () => { pads.pad = null; pads.side = 0; apply(); }); $('jump').addEventListener(t, () => { pads.jump = null; apply(); }); }
function help() { const t = document.body.classList.contains('touch'); $('pad').style.display = save.auto ? 'none' : ''; $('how').textContent = save.auto ? (t ? 'Toca la pantalla para saltar. Con dos toques, Nube te sube más alto.' : 'Espacio o clic para saltar. Si saltas dos veces, Nube te sube más alto.') : (t ? 'Flechas para correr y botón rosa para saltar.' : 'Flechas para correr y espacio para saltar.'); }
function touchMode(v) { if (document.body.classList.contains('touch') !== v) { document.body.classList.toggle('touch', v); size(); } help(); }
touchMode(matchMedia('(hover:none) and (pointer:coarse)').matches); addEventListener('pointerdown', e => { if (e.pointerType !== 'pen') touchMode(e.pointerType === 'touch'); }, true);

/* Una versión nueva con la partida abierta la retoma en el mismo punto */
function start(s) { if (HERO) { $('title').textContent = HERO + ' y Nube'; } setSound(sound); size(); addEventListener('resize', size); menu(); if (s && FASES[s.lvl]) { load(s.lvl); s.fish.forEach(i => L.fish[i] && (L.fish[i].got = true)); got = s.fish.length; h.x = h.safeX = s.x; h.y = h.safeY = s.y; cat.x = s.x - 40; cat.y = s.y; mate.met = !!s.met; if (mate.met) { mate.x = s.x - 90; mate.y = s.y; } count(); screen('play'); } requestAnimationFrame(frame); }
const spot = () => { for (let c = col(h.x); c > 0; c--) { let q = 9; while (q >= 0 && L.cells.get(c + ',' + q) !== 1) q--; if (q >= 0) return { x: (c + .5) * T, y: (ROWS - 1 - q) * T }; } return { x: 160, y: 512 }; };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => state === 'play' ? { lvl, ...spot(), met: mate.met, fish: L.fish.flatMap((f, i) => f.got ? [i] : []) } : {});
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
