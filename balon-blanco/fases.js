/* Las cinco fases, cortas y con huecos pequeños. Alturas en casillas desde abajo; dx cuenta desde el último trozo de suelo.
   suelo(ancho, altura) · hueco(ancho) · tabla(dx, altura, ancho) · caja(dx, altura) · peces(dx, altura, n, arco)
   bicho(dx) · volador(dx, altura) · muelle(dx) · movil(dx, altura, ancho, recorrido, vertical) · amigo(dx): el jugador que se une */
'use strict';
const T = 64, ROWS = 10;
function fase(build) {
  const L = { cells: new Map(), fish: [], foes: [], springs: [], movers: [], w: 0, goal: null, friend: null };
  let x = 0, h = 2; const key = (c, r) => c + ',' + r;
  const Y = r => (ROWS - r) * T;
  build({
    suelo(w, nh = h) { x = L.w; h = nh; for (let c = x; c < x + w; c++) for (let r = -8; r < h; r++) L.cells.set(key(c, r), 1); L.w += w; },
    hueco(w) { L.w += w; },
    tabla(dx, r, w) { for (let c = 0; c < w; c++) L.cells.set(key(x + dx + c, r - 1), 2); },
    caja(dx, r) { L.cells.set(key(x + dx, r), 3); },
    peces(dx, r, n, arco = 0) { for (let i = 0; i < n; i++) L.fish.push({ x: (x + dx + i + .5) * T, y: Y(r + .5 + arco * Math.sin(Math.PI * (n > 1 ? i / (n - 1) : .5))) }); },
    bicho(dx) { L.foes.push({ x: (x + dx + .5) * T, y: Y(h), dir: -1 }); },
    volador(dx, r) { L.foes.push({ x: (x + dx + .5) * T, y: Y(r), dir: -1, fly: Y(r), x0: (x + dx + .5) * T }); },
    muelle(dx) { L.springs.push({ x: (x + dx + .5) * T, y: Y(h), t: 0 }); },
    movil(dx, r, w, range, vert = false) { L.movers.push({ x0: (x + dx) * T, y0: Y(r), w: w * T, range: range * T, vert, x: (x + dx) * T, y: Y(r), dx: 0, dy: 0 }); },
    amigo(dx) { L.friend = { x: (x + dx + .5) * T, y: Y(h) }; },
    meta(dx) { L.goal = { x: (x + dx + .5) * T, y: Y(h) }; },
  });
  L.total = L.fish.length + [...L.cells.values()].filter(v => v === 3).length;
  return L;
}
const FASES = [
  { name: 'Parque', color: '#2b8f48', make: () => fase(o => {
    o.suelo(12); o.peces(6, 2, 4); o.suelo(8, 3); o.peces(2, 3, 4); o.suelo(11, 2); o.caja(3, 5); o.caja(4, 5); o.bicho(8);
    o.suelo(10, 2); o.amigo(5); o.hueco(2); o.peces(10, 3.2, 2, .5); o.suelo(6, 2); o.suelo(6, 3); o.peces(1, 3, 4); o.suelo(18, 2); o.meta(11);
  }) },
  { name: 'Gran Vía', color: '#c23d78', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 4); o.hueco(2); o.peces(11, 3.2, 2, .5); o.suelo(11); o.muelle(3); o.peces(4, 4, 4, 1); o.bicho(9); o.suelo(6, 3); o.caja(3, 6);
    o.suelo(10, 2); o.amigo(5); o.hueco(2); o.peces(10, 3.2, 2, .5); o.suelo(6, 3); o.suelo(6, 4); o.peces(1, 4, 4); o.suelo(18, 2); o.meta(11);
  }) },
  { name: 'Lago', color: '#1673ad', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 3); o.hueco(3); o.peces(11, 3.3, 3, .6); o.suelo(6); o.peces(1, 2, 3); o.hueco(3); o.peces(6, 3.3, 3, .6); o.suelo(10, 2); o.bicho(6); o.caja(3, 5);
    o.suelo(10, 2); o.amigo(5); o.suelo(7, 3); o.volador(5, 4); o.hueco(2); o.peces(7, 4.2, 2, .5); o.suelo(9, 2); o.peces(2, 2, 4); o.suelo(18, 2); o.meta(11);
  }) },
  { name: 'Verbena', color: '#6a45b8', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 3); o.suelo(10, 2); o.muelle(2); o.tabla(5, 5, 4); o.peces(5, 5, 4); o.hueco(3); o.peces(10, 3.3, 3, .6); o.suelo(9, 2); o.bicho(6); o.caja(3, 5); o.caja(4, 5);
    o.suelo(10, 2); o.amigo(5); o.suelo(5, 3); o.suelo(6, 4); o.peces(1, 4, 4); o.hueco(3); o.suelo(9, 2); o.volador(6, 3); o.peces(1, 2, 2); o.suelo(18, 2); o.meta(11);
  }) },
  { name: 'Estadio', color: '#25407a', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 4); o.bicho(10); o.hueco(3); o.peces(11, 3.3, 3, .6); o.suelo(8, 2); o.caja(4, 5); o.suelo(6, 3); o.suelo(6, 4); o.peces(1, 4, 4); o.volador(4, 5);
    o.suelo(11, 2); o.amigo(6); o.hueco(3); o.peces(11, 3.3, 3, .6); o.suelo(11, 2); o.muelle(2); o.peces(3, 4, 4, 1); o.bicho(8); o.hueco(3); o.peces(11, 3.3, 3, .6); o.suelo(7, 3); o.peces(1, 3, 4); o.suelo(19, 2); o.meta(12);
  }) },
];
