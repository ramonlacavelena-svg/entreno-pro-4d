/* Las cinco fases. Alturas en casillas desde abajo; dx cuenta desde el último trozo de suelo.
   suelo(ancho, altura) · hueco(ancho) · gelatina(ancho): rebota sola · tabla(dx, altura, ancho) · caja(dx, altura)
   peces(dx, altura, n, arco) · bicho(dx) · volador(dx, altura) · muelle(dx) · amigo(dx): gatito que rescatar
   ovillo(dx): Nube se hace gigante · viaje('delfin' | 'globo' | 'arcoiris', ancho) · meta(dx): piñata */
'use strict';
const T = 64, ROWS = 10;
const viajeY = (v, x) => { const u = Math.max(0, Math.min(1, (x - v.x0) / (v.x1 - v.x0))); return v.kind === 'arcoiris' ? v.y - Math.sin(u * Math.PI) * 4 * T : v.kind === 'delfin' ? v.y - (1 - Math.cos(u * Math.PI * 8)) * 13 : v.y - 26; };
function fase(build) {
  const L = { cells: new Map(), fish: [], foes: [], springs: [], rides: [], yarn: [], w: 0, goal: null, friend: null };
  let x = 0, h = 2; const key = (c, r) => c + ',' + r, Y = r => (ROWS - r) * T;
  build({
    suelo(w, nh = h) { x = L.w; h = nh; for (let c = x; c < x + w; c++) for (let r = -8; r < h; r++) L.cells.set(key(c, r), 1); L.w += w; },
    gelatina(w) { for (let c = L.w; c < L.w + w; c++) for (let r = -8; r < h; r++) L.cells.set(key(c, r), r === h - 1 ? 5 : 1); L.w += w; },
    hueco(w) { L.w += w; },
    tabla(dx, r, w) { for (let c = 0; c < w; c++) L.cells.set(key(x + dx + c, r - 1), 2); },
    caja(dx, r) { L.cells.set(key(x + dx, r), 3); },
    peces(dx, r, n, arco = 0) { for (let i = 0; i < n; i++) L.fish.push({ x: (x + dx + i + .5) * T, y: Y(r + .5 + arco * Math.sin(Math.PI * (n > 1 ? i / (n - 1) : .5))) }); },
    bicho(dx) { L.foes.push({ x: (x + dx + .5) * T, y: Y(h), dir: -1 }); },
    volador(dx, r) { L.foes.push({ x: (x + dx + .5) * T, y: Y(r), dir: -1, fly: Y(r), x0: (x + dx + .5) * T }); },
    muelle(dx) { L.springs.push({ x: (x + dx + .5) * T, y: Y(h), t: 0 }); },
    ovillo(dx) { L.yarn.push({ x: (x + dx + .5) * T, y: Y(h) - 44 }); },
    amigo(dx) { L.friend = { x: (x + dx + .5) * T, y: Y(h) }; },
    viaje(kind, w) {
      const v = { kind, x0: L.w * T, x1: (L.w + w) * T, y: Y(h) }; L.rides.push(v);
      for (let i = 2; i < w - 1; i += 1.5) { const px = v.x0 + i * T; L.fish.push({ x: px, y: kind === 'globo' ? v.y - 185 - Math.sin(i * .55) * 100 : viajeY(v, px) - (Math.floor(i / 4.5) % 2 ? 125 : 36) }); }
      L.w += w;
    },
    meta(dx) { L.goal = { x: (x + dx + .5) * T, y: Y(h) }; },
  });
  L.total = L.fish.length + [...L.cells.values()].filter(v => v === 3).length;
  return L;
}
const FASES = [
  { name: 'Jardín', color: '#2b8c49', prize: 'un lazo rosa', make: () => fase(o => {
    o.suelo(12); o.peces(6, 2, 4); o.suelo(7, 3); o.peces(2, 3, 3); o.suelo(13, 2); o.caja(4, 5); o.bicho(9); o.hueco(2); o.peces(13, 3.2, 2, .5);
    o.suelo(11); o.amigo(5); o.suelo(7); o.ovillo(3); o.suelo(7, 3); o.caja(2, 4); o.caja(4, 4); o.suelo(7, 4); o.bicho(3); o.caja(5, 5); o.suelo(7, 3); o.bicho(2); o.bicho(5); o.suelo(17, 2); o.peces(0, 2, 4); o.meta(11);
  }) },
  { name: 'Dulces', color: '#c23677', prize: 'un gorro de chef', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 4); o.hueco(2); o.peces(11, 3.2, 2, .5); o.suelo(9); o.bicho(6); o.caja(3, 5); o.gelatina(11); o.peces(10, 3.6, 9, 1.4);
    o.suelo(11); o.amigo(5); o.suelo(6, 3); o.peces(1, 3, 4); o.hueco(3); o.peces(6, 4.3, 3, .6); o.suelo(10, 2); o.muelle(2); o.tabla(4, 5, 4); o.peces(4, 5, 4); o.bicho(8); o.gelatina(9); o.peces(11, 3.6, 7, 1.4); o.suelo(17); o.meta(11);
  }) },
  { name: 'Playa', color: '#1470aa', prize: 'unas gafas de sol', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 3); o.hueco(2); o.peces(11, 3.2, 2, .5); o.suelo(11); o.amigo(5); o.viaje('delfin', 27);
    o.suelo(10); o.bicho(6); o.caja(3, 5); o.suelo(6, 3); o.peces(1, 3, 4); o.hueco(3); o.peces(6, 4.3, 3, .6); o.suelo(10, 2); o.volador(6, 3); o.suelo(17); o.peces(0, 2, 3); o.meta(11);
  }) },
  { name: 'Nubes', color: '#5146b5', prize: 'unas alitas', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 3); o.suelo(6, 3); o.peces(1, 3, 4); o.hueco(3); o.peces(6, 4.3, 3, .6); o.suelo(11, 2); o.amigo(5); o.viaje('globo', 28);
    o.suelo(10); o.bicho(6); o.caja(3, 5); o.caja(4, 5); o.suelo(11); o.muelle(2); o.tabla(4, 5, 5); o.peces(4, 5, 5); o.suelo(17); o.meta(11);
  }) },
  { name: 'Castillo', color: '#b03c2a', prize: 'una corona', make: () => fase(o => {
    o.suelo(11); o.peces(5, 2, 4); o.bicho(10); o.suelo(6, 3); o.volador(4, 4); o.hueco(3); o.peces(6, 4.3, 3, .6); o.suelo(11, 2); o.amigo(5); o.viaje('arcoiris', 27);
    o.suelo(8); o.ovillo(4); o.suelo(7, 3); o.bicho(3); o.caja(5, 4); o.suelo(7, 4); o.bicho(2); o.bicho(5); o.caja(4, 5); o.suelo(7, 3); o.peces(1, 3, 4); o.suelo(17, 2); o.meta(11);
  }) },
];
