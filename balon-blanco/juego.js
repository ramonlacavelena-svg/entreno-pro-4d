'use strict';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Mismo motor que balon/, con otros personajes y paisajes. */
const HERO = document.documentElement.dataset.hero || '';
/* Pensado para 3 años: despacio, saltos generosos y, por defecto, el niño corre solo. */
const RUN = 215, GRAV = 1900, JUMP = 825, JUMP2 = 720, SPRING = 1180, HW = 17, HH = 76, STEP = 1 / 60;

/* ── Partida guardada ── */
let save = { stars: [0, 0, 0, 0, 0], auto: true }, sound = true;
try { const s = JSON.parse(localStorage.getItem('balon-blanco')); if (s && Array.isArray(s.stars)) save = s; sound = localStorage.getItem('balon-blanco-sonido') !== '0'; } catch (e) {}
const store = () => { try { localStorage.setItem('balon-blanco', JSON.stringify(save)); } catch (e) {} };

/* ── Sonido ── */
let ac, songT = 0, songI = 0;
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} };
function tone(f, to, at, len, vol = .13, type = 'triangle', abs) { if (!sound || !ac) return; const t = abs ?? ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
const SFX = { jump: () => tone(330, 620, 0, .16), cat: () => tone(180, 560, 0, .2, .2, 'sine'), kick: () => { tone(190, 60, 0, .12, .35, 'sine'); tone(700, 300, 0, .05, .08, 'square'); }, crowd: () => { if (!sound || !ac) return; const n = ac.sampleRate * 2.5, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; v.gain.setValueAtTime(.001, t); v.gain.linearRampToValueAtTime(.16, t + .3); v.gain.linearRampToValueAtTime(.001, t + 2.4); s.connect(f).connect(v).connect(ac.destination); s.start(); }, fish: () => { tone(988, 988, 0, .08, .11); tone(1319, 1319, .07, .2, .11); }, pop: () => tone(280, 760, 0, .18, .16, 'sine'), spring: () => tone(220, 980, 0, .3, .16), ouch: () => tone(320, 170, 0, .22, .14), box: () => tone(180, 240, 0, .1, .2), win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * .13, .3, .15)) };
const SONG = [0, 0, 4, 7, -1, 7, 4, -1, 5, 5, 9, 12, -1, 9, 7, -1, 7, 7, 11, 14, -1, 11, 7, -1, 12, 9, 7, 5, 4, 2, 0, -1], BASS = [0, 0, 9, 9, 5, 5, 7, 7, 0, 0, 5, 5, 7, 7, 0, 0], KEYS = [262, 294, 330, 247, 277];
function music() { if (!sound || !ac || state !== 'play') return; if (songT < ac.currentTime) songT = ac.currentTime + .05; while (songT < ac.currentTime + .25) { const b = KEYS[lvl], n = SONG[songI % 32], hz = s => b * 2 ** (s / 12); if (n >= 0) tone(hz(n + 12), hz(n + 12), 0, .2, .035, 'triangle', songT); if (songI % 2 === 0) { const q = hz(BASS[(songI % 32) >> 1] - 12); tone(q, q, 0, .24, .06, 'sine', songT); } songI++; songT += .2; } }
function say(t) { if (!sound || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices(); u.lang = 'es-ES'; u.pitch = 1.15; u.voice = v.find(x => x.lang === 'es-ES') || v.find(x => /^es/.test(x.lang)) || null; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
let msgT; function tell(t, voice = t) { $('msg').textContent = t; $('msg').classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => $('msg').classList.remove('on'), 2600); if (voice) say(voice); }
function setSound(v) { sound = v; $('mute').setAttribute('aria-pressed', v); $('on').style.display = v ? '' : 'none'; $('no').style.display = v ? 'none' : ''; if (!v && window.speechSynthesis) speechSynthesis.cancel(); try { localStorage.setItem('balon-blanco-sonido', v ? '1' : '0'); } catch (e) {} }

/* ── Mundo ── */
let state = 'menu', lvl = 0, L, got = 0, clock = 0, camX = 0, winT = 0, meetT = 0, shotT = 0, bits = [], hits = {}, trail = [];
const h = {}, ball = {}, mate = {}, inp = { left: false, right: false, jump: false, press: 0 };
const solid = (c, r) => { const v = L.cells.get(c + ',' + r); return v === 1 || v >= 3; };
const col = x => Math.floor(x / T), row = y => ROWS - 1 - Math.floor(y / T);
function load(i) {
  lvl = i; L = FASES[i].make(); got = 0; bits = []; hits = {}; trail = []; const y = (ROWS - 2) * T;
  Object.assign(h, { x: 2.5 * T, y, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, jumps: 0, walk: 0, hurt: 0, on: null, safeX: 2.5 * T, safeY: y, rescue: 0 }); Object.assign(ball, { x: 3 * T, y: y - 13, rot: 0, shot: 0, vx: 0, boost: 0, cool: 0 }); Object.assign(mate, { x: L.friend.x, y: L.friend.y, face: -1, walk: 0, moving: false, met: false, air: false }); meetT = 0; shotT = 0;
  camX = 0; count();
}
const count = () => $('n').textContent = got + ' / ' + L.total;
function spark(x, y, n, cols, pow = 220) { if (calm) n = n / 3 | 0; for (let i = 0; i < n; i++) { const a = Math.random() * TAU; bits.push({ x, y, vx: Math.cos(a) * pow * Math.random(), vy: -pow * (.3 + Math.random()), life: .9, c: cols[i % cols.length], s: 4 + Math.random() * 5 }); } }
function take(x, y) { got++; count(); SFX.fish(); spark(x, y, 7, ['#ffb02e', '#fff']); }

function jump(v) { h.vy = -v; h.ground = false; h.coyote = 0; h.on = null; h.cut = true; }
function step(dt) {
  for (const m of L.movers) { const s = (1 - Math.cos(clock * 1.1)) / 2 * m.range, nx = m.x0 + (m.vert ? 0 : s), ny = m.y0 - (m.vert ? s : 0); m.dx = nx - m.x; m.dy = ny - m.y; m.x = nx; m.y = ny; }
  if (h.rescue > 0) { // el balón lo lleva en una burbuja al otro lado: caerse nunca hace retroceder
    h.rescue -= dt; const k = 1 - Math.max(0, h.rescue) / 1.1, e = k * k * (3 - 2 * k); h.x = h.rx + (h.safeX - h.rx) * e; h.y = h.ry + (h.safeY - 60 - h.ry) * e - Math.sin(k * Math.PI) * 120; h.vx = h.vy = 0; ball.x = h.x; ball.y = h.y - 4; if (h.rescue <= 0) { spark(h.x, h.y - 40, 12, ['#bfeaff', '#fff']); trail = []; } return; }
  if (h.on) { h.x += h.on.dx; h.y += h.on.dy; }
  const dir = inp.left ? -1 : inp.right || save.auto ? 1 : 0, acc = h.hurt > .55 ? 0 : h.ground ? 14 : 9; h.vx += (dir * RUN - h.vx) * Math.min(1, acc * dt); if (dir) h.face = dir;
  h.hurt = Math.max(0, h.hurt - dt); h.coyote -= dt; inp.press -= dt;
  if (inp.press > 0) { if (h.ground || h.coyote > 0) { jump(JUMP); h.jumps = 1; inp.press = 0; SFX.jump(); } else if (h.jumps < 2) { jump(JUMP2); h.jumps = 2; inp.press = 0; ball.boost = .4; ball.shot = 0; SFX.cat(); spark(h.x, h.y, 9, ['#fff', '#ffd0e4'], 130); } }
  if (!inp.jump && h.cut && h.vy < -380) h.vy = -380;
  h.vy = Math.min(820, h.vy + GRAV * dt);
  // horizontal
  h.x += h.vx * dt; h.x = Math.max(HW + 4, Math.min(L.w * T - HW, h.x));
  for (const s of [-1, 1]) { const c = col(h.x + s * HW); for (const yy of [h.y - 4, h.y - HH / 2, h.y - HH + 6]) if (solid(c, row(yy))) { h.x = s > 0 ? c * T - HW - .01 : (c + 1) * T + HW + .01; if (h.vx * s > 0) h.vx = 0; } }
  // vertical
  const y0 = h.y, was = h.ground; h.y += h.vy * dt; h.ground = false; h.on = null;
  if (h.vy >= 0) {
    for (const xx of [h.x - HW + 4, h.x, h.x + HW - 4]) { const c = col(xx), r = row(h.y), top = (ROWS - 1 - r) * T, v = L.cells.get(c + ',' + r); if (v && (v !== 2 || y0 <= top + .5) && y0 <= top + 20) { h.y = top; h.ground = true; } }
    for (const m of L.movers) if (h.x > m.x - 10 && h.x < m.x + m.w + 10 && y0 <= m.y + 14 && h.y >= m.y - 1) { h.y = m.y; h.ground = true; h.on = m; }
    if (h.ground) { h.vy = 0; h.jumps = 0; h.coyote = .11; h.cut = false; }
    if (!h.ground && h.coyote <= 0 && h.jumps === 0) h.jumps = 1;
  } else for (const xx of [h.x - HW + 5, h.x, h.x + HW - 5]) { const c = col(xx), r = row(h.y - HH); if (solid(c, r)) { h.y = (ROWS - r) * T + HH; h.vy = 40; const k = c + ',' + r; hits[k] = 0; if (L.cells.get(k) === 3) { L.cells.set(k, 4); take((c + .5) * T, (ROWS - 1 - r) * T - 24); } else SFX.box(); break; } }
  if (h.ground && !h.on && !h.hurt) { const c = col(h.x), r = row(h.y + 2); if ([c - 1, c, c + 1].every(q => solid(q, r)) && !L.foes.some(f => Math.abs(f.x - h.x) < 150)) { h.safeX = h.x; h.safeY = h.y; } }
  if (h.y > (ROWS + 1.2) * T) { h.rescue = 1.1; h.rx = h.x; h.ry = h.y; ball.shot = 0; for (let c = col(h.x) + 1; c < L.w - 1; c++) { let t = 9; while (t >= 0 && L.cells.get(c + ',' + t) !== 1) t--; if (t >= 0 && L.cells.get(c + 1 + ',' + t) === 1) { h.safeX = (c + 1) * T; h.safeY = (ROWS - 1 - t) * T; break; } } SFX.cat(); if (!h.told) { h.told = true; tell('¡El balón te salva!'); } return; }
  h.moving = Math.abs(h.vx) > 25; h.walk += Math.abs(h.vx) * dt * .055;
  // muelles, bichos y peces
  for (const s of L.springs) { s.t -= dt; if (h.vy >= 0 && Math.abs(h.x - s.x) < 44 && h.y > s.y - 40 && y0 <= s.y - 10 || h.ground && Math.abs(h.x - s.x) < 26 && Math.abs(h.y - s.y) < 4) { jump(SPRING); h.cut = false; h.jumps = 1; s.t = .5; SFX.spring(); } }
  for (const f of L.foes) { if (f.gone) { f.gone += dt; continue; } f.x += f.dir * (f.fly ? 60 : 48) * dt;
    if (f.fly) { f.y = f.fly + Math.sin(clock * 2 + f.x0) * 26; if (Math.abs(f.x - f.x0) > 90) f.dir = Math.sign(f.x0 - f.x); }
    else { const c = col(f.x + f.dir * 26), r = row(f.y + 4); if (!solid(c, r) || solid(c, r + 1) || L.springs.some(s => Math.abs(s.x - f.x - f.dir * 50) < 14)) f.dir *= -1; }
    if (Math.abs(f.x - h.x) < 38 && h.y > f.y - 46 && h.y - HH < f.y) {
      if (h.vy > 60 && h.y < f.y - 8) { f.gone = .01; jump(inp.jump ? 760 : 560); h.cut = false; h.jumps = 1; SFX.pop(); spark(f.x, f.y - 24, 14, ['#ff8fc0', '#ffd84d', '#9be08a', '#fff']); }
      else if (!h.hurt) { h.hurt = 1; h.vx = (h.x < f.x ? -1 : 1) * 230; h.vy = -380; h.ground = false; h.cut = false; SFX.ouch(); } } }
  for (const p of L.fish) if (!p.got && (Math.abs(p.x - h.x) < 48 && Math.abs(p.y - (h.y - 38)) < 70 || Math.hypot(p.x - ball.x, p.y - ball.y) < 42)) { p.got = true; take(p.x, p.y); }
  moveBall(dt);
  const last = trail[trail.length - 1]; if (!last || Math.hypot(last.x - h.x, last.y - h.y) > 5) trail.push({ x: h.x, y: h.y, air: !h.ground }); if (trail.length > 22) trail.shift();
  if (mate.met) { const to = trail[0], mx = mate.x, near = Math.abs(to.x - h.x) < 70 && h.ground; mate.x += ((near ? h.x - h.face * 82 : to.x) - mate.x) * .14; mate.y += ((near ? h.y : to.y) - mate.y) * .25; mate.moving = Math.abs(mate.x - mx) > .6; mate.face = mate.moving ? Math.sign(mate.x - mx) : h.face; mate.walk += Math.abs(mate.x - mx) * .05; mate.air = to.air && !near; }
  else if (h.ground && h.x > mate.x - 105) return meet();
  if (h.ground && h.x > L.goal.x - 300) finish();
}
/* El balón va en los pies, sale disparado al chutar e impulsa el segundo salto */
function moveBall(dt) {
  const bx = ball.x; ball.cool -= dt; ball.boost -= dt;
  if (ball.boost > 0) { ball.x += (h.x - ball.x) * .5; ball.y += (h.y + 14 - ball.y) * .5; }
  else if (ball.shot > 0) { ball.shot -= dt; ball.x += ball.vx * dt; ball.y += Math.sin(ball.shot * 9) * 30 * dt; for (const f of L.foes) if (!f.gone && Math.abs(f.x - ball.x) < 40 && Math.abs(f.y - 26 - ball.y) < 60) { beat(f); ball.shot = Math.min(ball.shot, .05); } }
  else { const dy = h.ground ? h.y - 13 : h.y - 8, tx = h.x + h.face * (27 + Math.sin(h.walk * .5) * 6); ball.x += (tx - ball.x) * .3; ball.y += (dy - ball.y) * .4; const f = L.foes.find(f => !f.gone && (f.x - h.x) * h.face > 40 && (f.x - h.x) * h.face < 250 && Math.abs(f.y - h.y) < 110); if (f && (save.auto || document.body.classList.contains('touch')) && ball.cool <= 0) kick(f); }
  ball.rot += (ball.x - bx) / 15;
}
function beat(f) { f.gone = .01; SFX.pop(); spark(f.x, f.y - 26, 14, ['#f58bb5', '#ffd84d', '#fff']); }
function kick(f) { if (ball.shot > 0 || ball.cool > 0 || h.rescue > 0) return; ball.shot = .42; ball.cool = .8; ball.vx = h.face * 720; if (f) ball.y = f.fly ? f.y - 26 : ball.y; SFX.kick(); }
function meet() { state = 'meet'; meetT = 0; h.vx = 0; h.moving = false; h.y = Math.round(h.y); const s = STARS[lvl]; cromo($('cc'), lvl); $('cn').textContent = s.name; $('cf').textContent = s.fact; $('card').hidden = false; $('msg').classList.remove('on'); inp.press = 0; SFX.win(); say(`¡Mira! ¡Es ${s.name}! ${s.fact}. ¡Se va contigo!`); spark(mate.x, mate.y - 90, 24, ['#f58bb5', '#fff', '#ffd84d']); }

/* ── Dibujo ── */
const cv = $('c'), ctx = cv.getContext('2d'); let S = 1, VW = 900, VH = 640, OY = 0, OY0 = 0, dpr = 1, maxDpr = 2.5, slow = 0;
function size() { dpr = Math.min(devicePixelRatio || 1, maxDpr); const w = innerWidth, H = innerHeight; cv.width = w * dpr; cv.height = H * dpr; const free = document.body.classList.contains('touch') ? Math.max(0, (122 - .2 * H) / .8) : 0; S = Math.min((H - free) / (ROWS * T), w / 520); VW = w / S; VH = H / S; OY = OY0 = Math.max(0, (VH - free / S - ROWS * T) * .55); }
function scene(k, cx) {
  drawSky(k, VW, VH, cx, clock, OY + 8.2 * T);
  if (WORLDS[k].sea) { g.fillStyle = WORLDS[k].sea; g.fillRect(0, OY + 9.1 * T, VW, VH); for (let x = -(cx % 60) - 60; x < VW; x += 60) dot(x + Math.sin(clock * 2) * 8 + 30, OY + 9.1 * T, 32, WORLDS[k].sea, 9); }
  g.save(); g.translate(-Math.round(cx * S * dpr) / (S * dpr), OY); const a = col(cx) - 2, b = col(cx + VW) + 2;
  for (let c = a; c <= b; c++) { const e = c < 0 ? 0 : c >= L.w ? L.w - 1 : c; let top = -9; for (let r = 9; r >= -8; r--) if (L.cells.get(e + ',' + r) === 1) { top = r; break; }
    if (top > -9 && !L.springs.some(s => col(s.x) === c) && Math.abs(c - col(L.goal.x)) > 2 && c > 0) drawDeco(k, c, c * T, (ROWS - 1 - top) * T, clock); }

  const low = Math.min(-1, ROWS - 1 - Math.ceil((VH - OY) / T)); for (let c = a; c <= b; c++) { const e = c < 0 ? 0 : c >= L.w ? L.w - 1 : c; for (let r = low; r < ROWS; r++) { const q = r < -8 ? -8 : r, v = L.cells.get(e + ',' + q); if (v && (e === c || v === 1)) drawCell(k, e, q, v, L, c * T, (ROWS - 1 - r) * T, clock, hits[e + ',' + r] ?? 2); } }
  for (const m of L.movers) { rr(m.x, m.y, m.w, 26, 13, '#fff'); rr(m.x, m.y + 9, m.w, 17, 9, WORLDS[k].plat); for (const s of [.2, .8]) dot(m.x + m.w * s, m.y + 18, 4, '#ffffff90'); }
  L.springs.forEach(drawSpring); drawGoal(L.goal, clock, state === 'won' ? shotT - .75 : 0); for (const p of L.fish) if (!p.got && p.x > cx - 60 && p.x < cx + VW + 60) drawFish(p.x, p.y, clock);
  for (const f of L.foes) if (!f.gone) drawFoe(f, clock); else if (f.gone < 3) at(f.x + Math.sin(f.gone * 5) * 22, f.y - 26 - f.gone * 90, () => { const w = .4 + Math.abs(Math.sin(f.gone * 14)) * .6; for (const s of [-1, 1]) { dot(s * 11 * w, -5, 11 * w, '#ff8fc0', 10); dot(s * 9 * w, 8, 8 * w, '#ffd84d', 7); } rr(-2, -11, 4, 24, 2, INK); });
}
function people() {
  const won = state === 'won' && shotT > .75, joy = won ? 1 : 0, hop = i => won && !calm ? Math.abs(Math.sin(clock * 6 + i)) * 24 : 0;
  if (state === 'won' && lvl === 4) STARS.forEach((s, i) => { if (i !== 4) at(h.x - 175 - i * 72, h.y - hop(i * 1.3), () => drawPlayer(s, { t: clock + i, joy }), 1.15); });
  at(mate.x, mate.y - hop(1), () => drawPlayer(STARS[lvl], { walk: mate.walk, moving: mate.moving && !joy, t: clock + 1, joy: joy || state === 'meet', air: mate.met && mate.air && !joy ? 1 : 0, flip: mate.face < 0 }), mate.face * 1.15, 1.15);
  if (h.ground) dot(h.x, h.y, 24, '#00000026', 5); if (mate.y > 0 && !mate.air) dot(mate.x, mate.y, 27, '#00000026', 5);
  if (ball.boost > 0) for (const [x, y, r] of [[-16, 22, 13], [0, 26, 16], [17, 22, 13]]) dot(h.x + x, h.y + y, r, '#ffffffc0', r * .6);
  if (ball.shot > 0) for (let i = 1; i < 4; i++) dot(ball.x - Math.sign(ball.vx) * i * 18, ball.y, 11 - i * 2, '#ffffff80');
  if (!(h.hurt && Math.floor(clock * 14) % 2)) at(h.x, h.y - hop(0), () => drawPlayer(KID, { walk: h.walk, moving: h.moving && !joy, air: h.ground || joy ? 0 : h.vy < 0 ? -1 : 1, t: clock, joy: joy || state === 'meet', flip: h.face < 0 }), h.face);
  drawBall(ball.x, ball.y, 15, ball.rot);
  if (h.rescue > 0) { dot(h.x, h.y - 40, 78, '#d6f4ff66'); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke(); dot(h.x - 32, h.y - 78, 13, '#ffffffb0', 8, -.7); }
  for (const b of bits) { g.globalAlpha = Math.min(1, b.life * 2); dot(b.x, b.y, b.s, b.c); } g.globalAlpha = 1;
}
let last = 0, acu = 0; const fin = {};
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; slow = dt > .03 ? slow + 1 : Math.max(0, slow - 1); if (slow > 80 && maxDpr > 1.25) { maxDpr = dpr > 2 ? 1.5 : 1.25; slow = 0; size(); } g = ctx; g.setTransform(S * dpr, 0, 0, S * dpr, 0, 0);
  for (const k in hits) if ((hits[k] += dt * 5) > 1) delete hits[k];
  for (const b of bits) { b.life -= dt; b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.life > 0);
  if (state === 'menu') { clock += dt; const cx = calm ? 200 : 200 + (Math.sin(clock * .12 - 1.5) + 1) * 600; scene(0, cx); g.restore(); const board = $('board').getBoundingClientRect().top / S, z = Math.max(.9, Math.min(3, (board - 105 / S) / 112)), y = board - 10;
    const jy = calm ? 0 : Math.abs(Math.sin(clock * 2.2)) * 9; at(VW / 2 - 16 * z, y, () => { dot(6, 0, 44, '#1d5a3040', 6); drawPlayer(KID, { t: clock, joy: 0 }); }, z); drawBall(VW / 2 + 40 * z, y - 16 * z - jy * 3, 16 * z, clock * 1.5); return; }
  music(); acu += dt; while (acu >= STEP) { acu -= STEP; clock += STEP; if (state === 'play') step(STEP); }
  if (state === 'meet') { meetT += dt; if (meetT > 3.6) { $('card').hidden = true; mate.met = true; mate.face = 1; trail = [{ x: mate.x, y: mate.y }]; screen('play'); } }
  let goal = Math.max(0, Math.min(Math.max(0, L.w * T - VW), h.x - VW * (h.face > 0 ? .4 : .55))); let lift = OY0;
  if (state === 'meet') goal = (h.x + mate.x) / 2 - VW / 2;
  if (state === 'won') { goal = h.x + ($('win').hidden ? 130 : 20) - VW * .5; if (!$('win').hidden) lift = Math.min(OY0, $('win').firstChild.getBoundingClientRect().top / S - 14 - h.y); } // el cartel no tapa a nadie
  camX += (goal - camX) * (1 - Math.exp(-4 * dt)); OY += (lift - OY) * (1 - Math.exp(-7 * dt));
  if (state === 'won') { winT += dt; shotT += dt; const u = Math.min(1, shotT / .75), tx = L.goal.x + 105, ty = L.goal.y - 95; if (shotT < 1.5) { const bx = ball.x; if (u < 1) { ball.x = ball.sx + (tx - ball.sx) * u; ball.y = ball.sy + (ty - ball.sy) * u - Math.sin(u * Math.PI) * 70; } else ball.y = Math.min(L.goal.y - 15, ball.y + 420 * dt); ball.rot += (ball.x - bx) / 15 + dt; } if (u === 1 && !fin.goal) { fin.goal = true; $('gol').hidden = false; SFX.win(); SFX.crowd(); say(`¡Gooool${HERO ? ' de ' + HERO : ''}!`); }
    if (fin.goal && Math.random() < dt * 11) spark(h.x + (Math.random() - .3) * 520, h.y - 190, 9, ['#f58bb5', '#ffffff', '#ffc93c', '#1f9f78']); if (winT > 3.4 && $('win').hidden) panel(); }
  scene(lvl, camX); people(); g.restore();
}

/* ── Pantallas ── */
const starSvg = on => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5.300 10.700 11.700 1.700-8.500 8.300 2 11.700L20 29.900 9.500 35.400l2-11.700L3 15.400l11.700-1.700z" fill="${on ? '#ffc42e' : '#0000001f'}"/></svg>`, stars3 = n => [1, 2, 3].map(i => starSvg(i <= n)).join('');
const open = i => i === 0 || save.stars[i - 1] > 0;
function cromo(canvas, i, known = true) { const old = g; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); const s = canvas.height / 134; g.setTransform(s, 0, 0, s, canvas.width / 2 - 1 * s, 127 * s); drawPlayer(STARS[i], { t: 1, joy: 0 }); if (!known) { g.globalCompositeOperation = 'source-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#c6bfd6'; g.fillRect(0, 0, canvas.width, canvas.height); g.globalCompositeOperation = 'source-over'; } g = old; }
function screen(s) { state = s; $('menu').hidden = s !== 'menu'; $('hud').hidden = s !== 'play'; $('home').hidden = s === 'menu'; $('card').hidden = $('gol').hidden = true; $('win').hidden = true; document.body.classList.toggle('playing', s === 'play'); clearKeys(); }
function menu() {
  load(0); $('msg').classList.remove('on'); screen('menu');
  $('levels').innerHTML = FASES.map((f, i) => open(i) ? `<button id="f${i}" style="background:${f.color}"><b>${i + 1}</b>${f.name}<span class="stars" aria-label="${save.stars[i]} de 3 estrellas">${stars3(save.stars[i])}</span></button>` : `<button id="f${i}" class="locked" aria-label="Fase ${i + 1}, ${f.name}, cerrada"><b>${i + 1}</b><svg viewBox="0 0 30 38" fill="#5a4d70"><path d="M7 16v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#5a4d70" stroke-width="4"/><rect x="2" y="15" width="26" height="21" rx="6"/></svg></button>`).join('');
  FASES.forEach((_, i) => $('f' + i).onclick = () => { wake(); open(i) ? play(i) : tell('Primero supera la fase ' + (save.stars.indexOf(0) + 1)); });
  $('wear').innerHTML = STARS.map((p, i) => { const has = save.stars[i] > 0; return `<button id="w${i}" class="${has ? '' : 'locked'}" aria-label="${has ? 'Cromo de ' + p.name : 'Cromo por conseguir en la fase ' + (i + 1)}"><canvas width="120" height="144"></canvas></button>`; }).join('') + '<button id="auto"></button>';
  STARS.forEach((p, i) => { const has = save.stars[i] > 0; cromo($('w' + i).firstChild, i, has); $('w' + i).onclick = () => { wake(); has ? tell(p.name, p.name + '. ' + p.fact) : tell('Está en la fase ' + (i + 1)); }; });
  const paint = () => { $('auto').textContent = save.auto ? 'Corre solo: sí' : 'Corre solo: no'; $('auto').setAttribute('aria-pressed', save.auto); help(); }; paint(); $('auto').onclick = () => { save.auto = !save.auto; store(); paint(); };
}
function play(i) { wake(); load(i); songI = 0; screen('play'); if (document.activeElement) document.activeElement.blur(); acu = 0; tell('Fase ' + (i + 1) + ': ' + FASES[i].name, i ? `Fase ${i + 1}. ${FASES[i].name}.` : `¡Vamos${HERO ? ', ' + HERO : ''}! Toca para saltar.`); }
function finish() { if (state !== 'play') return; state = 'won'; winT = shotT = 0; fin.goal = false; ball.sx = ball.x; ball.sy = ball.y; ball.shot = 0; h.face = 1; SFX.kick(); $('msg').classList.remove('on'); $('hud').hidden = true; document.body.classList.remove('playing'); clearKeys(); h.vx = 0; h.moving = mate.moving = false; mate.face = 1; mate.x = h.x - 90; mate.y = h.y; const part = got / L.total, n = part >= .85 ? 3 : part >= .5 ? 2 : 1; fin.first = !save.stars[lvl]; fin.n = n; save.stars[lvl] = Math.max(n, save.stars[lvl]); store(); }
function panel() { const end = lvl === 4; $('gol').hidden = true; $('wt').textContent = end ? '¡Campeón!' : '¡Golazo!'; $('ws').innerHTML = stars3(fin.n); $('ws').setAttribute('aria-label', fin.n + ' de 3 estrellas'); $('pt').textContent = fin.first ? `Cromo nuevo: ${STARS[lvl].name}` : `${got} de ${L.total} balones de oro`; cromo($('pc'), lvl); $('next').textContent = end ? 'Jugar otra vez' : 'Siguiente fase'; $('win').hidden = false; $('next').focus({ preventScroll: true }); if (fin.first) say('¡Cromo nuevo! ' + STARS[lvl].name); }
$('next').onclick = () => play(lvl === 4 ? 4 : lvl + 1); $('map').onclick = $('home').onclick = menu; $('mute').onclick = () => { wake(); setSound(!sound); $('mute').blur(); };

/* ── Controles ── */
const keys = new Set(), LEFT = ['ArrowLeft', 'KeyA'], RIGHT = ['ArrowRight', 'KeyD'], UP = ['ArrowUp', 'KeyW', 'Space'], pads = { pad: null, side: 0, jump: null };
function apply() { inp.left = LEFT.some(k => keys.has(k)) || pads.side < 0; inp.right = RIGHT.some(k => keys.has(k)) || pads.side > 0; inp.jump = UP.some(k => keys.has(k)) || pads.jump !== null; $('pl').classList.toggle('on', pads.side < 0); $('pr').classList.toggle('on', pads.side > 0); $('jump').classList.toggle('on', pads.jump !== null); }
function clearKeys() { keys.clear(); pads.pad = pads.jump = null; pads.side = 0; inp.press = 0; apply(); }
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (state === 'play' && [...LEFT, ...RIGHT, ...UP, 'ArrowDown'].includes(e.code)) { e.preventDefault(); if (!e.repeat && UP.includes(e.code)) inp.press = .13; keys.add(e.code); apply(); } if (e.repeat) return; if (e.code === 'Escape' && state !== 'menu') menu(); if (e.code === 'KeyM') setSound(!sound); if (state === 'play' && (e.code === 'KeyX' || e.code === 'Enter')) kick(); });
addEventListener('keyup', e => { keys.delete(e.code); apply(); }); addEventListener('blur', clearKeys); addEventListener('contextmenu', e => e.preventDefault());
const side = e => { const r = $('pad').getBoundingClientRect(); pads.side = e.clientX < r.left + r.width / 2 ? -1 : 1; apply(); };
$('pad').addEventListener('pointerdown', e => { pads.pad = e.pointerId; $('pad').setPointerCapture(e.pointerId); side(e); }); $('pad').addEventListener('pointermove', e => { if (e.pointerId === pads.pad) side(e); });
// tocar en cualquier parte también salta
cv.addEventListener('pointerdown', e => { if (state !== 'play') return; wake(); pads.jump = e.pointerId; cv.setPointerCapture(e.pointerId); inp.press = .13; apply(); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { pads.jump = null; apply(); });
$('jump').addEventListener('pointerdown', e => { pads.jump = e.pointerId; $('jump').setPointerCapture(e.pointerId); inp.press = .13; apply(); });
for (const t of ['pointerup', 'pointercancel']) { $('pad').addEventListener(t, () => { pads.pad = null; pads.side = 0; apply(); }); $('jump').addEventListener(t, () => { pads.jump = null; apply(); }); }
function help() { const t = document.body.classList.contains('touch'); $('pad').style.display = save.auto ? 'none' : ''; $('how').textContent = save.auto ? (t ? 'Toca la pantalla para saltar. Con dos toques, el balón te sube más alto.' : 'Espacio o clic para saltar. Si saltas dos veces, el balón te sube más alto.') : (t ? 'Flechas para correr y botón verde para saltar.' : 'Flechas para correr, espacio para saltar y X para chutar.'); }
function touchMode(v) { if (document.body.classList.contains('touch') !== v) { document.body.classList.toggle('touch', v); size(); } help(); }
touchMode(matchMedia('(hover:none) and (pointer:coarse)').matches); addEventListener('pointerdown', e => { if (e.pointerType !== 'pen') touchMode(e.pointerType === 'touch'); }, true);

/* Una versión nueva con la partida abierta la retoma en el mismo punto */
function start(s) { if (HERO) { $('title').textContent = HERO + ' y el balón mágico'; } setSound(sound); { const o = g; g = $('ci').getContext('2d'); g.scale(2, 2); drawBall(18, 18, 16, 0, true); g = o; } size(); addEventListener('resize', size); menu(); if (s && FASES[s.lvl]) { load(s.lvl); s.fish.forEach(i => L.fish[i] && (L.fish[i].got = true)); got = s.fish.length; h.x = h.safeX = s.x; h.y = h.safeY = s.y; ball.x = s.x; ball.y = s.y - 13; mate.met = !!s.met; if (mate.met) { mate.x = s.x - 80; mate.y = s.y; } count(); screen('play'); } requestAnimationFrame(frame); }
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => state === 'play' ? { lvl, x: h.safeX, y: h.safeY, met: mate.met, fish: L.fish.flatMap((f, i) => f.got ? [i] : []) } : {});
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
