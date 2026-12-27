/* Las cinco fases. Alturas en casillas desde abajo; dx cuenta desde el último trozo de suelo.
   suelo(ancho, altura) · hueco(ancho) · tabla(dx, altura, ancho) · caja(dx, altura) · peces(dx, altura, n, arco)
   bicho(dx) · volador(dx, altura) · muelle(dx) · movil(dx, altura, ancho, recorrido, vertical) */
'use strict';
const T = 64, ROWS = 10;
function fase(build) {
  const L = { cells: new Map(), fish: [], foes: [], springs: [], movers: [], w: 0, goal: null };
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
    meta(dx) { L.goal = { x: (x + dx + .5) * T, y: Y(h) }; },
  });
  L.total = L.fish.length + [...L.cells.values()].filter(v => v === 3).length;
  return L;
}
const FASES = [
  { name: 'Jardín', color: '#2f9a4c', prize: 'un lazo rosa', make: () => fase(o => {
    o.suelo(10); o.peces(6, 2, 3); o.suelo(6, 3); o.peces(1, 3, 3); o.suelo(9, 2); o.caja(3, 5); o.caja(5, 5); o.bicho(7);
    o.hueco(2); o.peces(9, 3.4, 2, .6); o.suelo(10); o.tabla(3, 4, 4); o.peces(3, 4, 4); o.bicho(8);
    o.suelo(5, 3); o.suelo(5, 4); o.peces(1, 4, 3); o.hueco(2); o.peces(5, 5.4, 2, .6); o.suelo(9, 2); o.muelle(4); o.peces(4, 5, 1); o.peces(4, 6, 1); o.caja(7, 5);
    o.suelo(8, 2); o.bicho(4); o.peces(1, 2, 2); o.suelo(9, 3); o.meta(5);
  }) },
  { name: 'Dulces', color: '#cf3f7f', prize: 'un gorro de chef', make: () => fase(o => {
    o.suelo(9); o.peces(5, 2, 3); o.hueco(2); o.peces(9, 3.4, 2, .6); o.suelo(7, 3); o.caja(3, 6); o.bicho(5); o.hueco(2); o.suelo(4, 4); o.peces(0, 4, 3);
    o.hueco(3); o.tabla(5, 4, 1); o.peces(4, 5.2, 3, .6); o.suelo(10, 2); o.tabla(2, 4, 3); o.tabla(5, 6, 3); o.peces(2, 4, 3); o.peces(5, 6, 3); o.bicho(8);
    o.suelo(5, 3); o.hueco(4); o.movil(5, 3, 2, 2); o.peces(6, 4.4, 2); o.suelo(9, 3); o.caja(3, 6); o.caja(4, 6); o.caja(5, 6); o.bicho(6);
    o.suelo(8, 2); o.muelle(3); o.tabla(4, 6, 3); o.peces(4, 6, 3); o.suelo(9, 3); o.peces(1, 3, 2); o.meta(5);
  }) },
  { name: 'Playa', color: '#1777b8', prize: 'unas gafas de sol', make: () => fase(o => {
    o.suelo(9); o.peces(5, 2, 3); o.hueco(3); o.peces(9, 3.4, 3, .8); o.suelo(6); o.bicho(3); o.hueco(5); o.movil(6, 2, 2, 3); o.peces(7, 3.4, 3);
    o.suelo(7, 3); o.caja(2, 6); o.volador(5, 4); o.suelo(5, 4); o.peces(1, 4, 2); o.hueco(3); o.peces(5, 5.4, 3, .6); o.suelo(4, 2); o.hueco(2); o.suelo(4, 3); o.peces(0, 3, 2); o.hueco(2);
    o.suelo(10, 2); o.muelle(2); o.tabla(3, 6, 4); o.peces(3, 6, 4); o.bicho(6); o.caja(8, 5); o.hueco(5); o.movil(11, 2, 2, 2); o.peces(12, 3.4, 2);
    o.suelo(8, 2); o.bicho(3); o.bicho(6); o.peces(2, 4, 3, .6); o.suelo(9, 3); o.meta(5);
  }) },
  { name: 'Nubes', color: '#5146b5', prize: 'unas alitas', make: () => fase(o => {
    o.suelo(8); o.peces(4, 2, 3); o.hueco(3); o.tabla(9, 3, 1); o.peces(8, 4, 3, .5); o.suelo(5, 4); o.volador(3, 5); o.hueco(3); o.peces(5, 5.4, 3, .6); o.suelo(4, 4); o.caja(2, 7);
    o.hueco(6); o.movil(4, 4, 2, 4); o.peces(5, 5.4, 4); o.suelo(6, 3); o.muelle(3); o.tabla(4, 7, 3); o.peces(4, 7, 3); o.hueco(3); o.suelo(4, 2); o.bicho(2);
    o.hueco(3); o.movil(5, 3, 2, 2, true); o.peces(5, 6, 2); o.suelo(6, 5); o.peces(1, 5, 4); o.hueco(2); o.suelo(3, 4); o.hueco(2); o.suelo(3, 3); o.peces(0, 3, 3); o.hueco(3);
    o.suelo(9, 2); o.volador(3, 3); o.bicho(6); o.caja(4, 5); o.caja(6, 5); o.suelo(9, 3); o.peces(1, 3, 2); o.meta(5);
  }) },
  { name: 'Castillo', color: '#b5432f', prize: 'una corona', make: () => fase(o => {
    o.suelo(8); o.peces(4, 2, 3); o.suelo(3, 3); o.suelo(3, 4); o.suelo(3, 5); o.peces(0, 5, 3); o.hueco(3); o.peces(3, 6.4, 3, .5); o.suelo(7, 3); o.bicho(3); o.bicho(5); o.caja(3, 6);
    o.hueco(6); o.movil(7, 3, 2, 4); o.peces(8, 4.4, 4); o.suelo(5, 4); o.volador(3, 5); o.hueco(3); o.tabla(6, 5, 1); o.peces(5, 6, 3, .5); o.suelo(4, 4); o.hueco(3); o.movil(5, 4, 2, 3, true);
    o.suelo(9, 6); o.peces(1, 6, 5); o.volador(6, 7); o.hueco(3); o.peces(9, 7, 3); o.suelo(8, 2); o.muelle(3); o.tabla(4, 6, 3); o.peces(4, 6, 3); o.bicho(6);
    o.hueco(5); o.movil(9, 2, 2, 2); o.peces(9, 3.5, 3); o.suelo(5, 3); o.caja(1, 6); o.caja(2, 6); o.caja(3, 6); o.suelo(5, 4); o.bicho(3); o.suelo(10, 5); o.peces(1, 5, 3); o.meta(6);
  }) },
];
