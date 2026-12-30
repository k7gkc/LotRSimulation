/**
 * Minas Tirith als Körper (solid_city.js), nach der Beschreibung im Buch: sieben Ringe am Hügel der Wacht, das Große Tor im
 * Osten, die Tore darüber abwechselnd rechts und links. Ein Felskiel, scharf wie ein Schiffsbug, teilt alle Ringe außer dem
 * ersten und trägt oben den Hof der Zitadelle. Im Westen verbindet eine Schulter die Stadt mit dem Mindolluin, dort liegen
 * die Grabstätten. Maße: 1 = 0,37 Daten-Pixel, Fuß bei (0, 0, 0), die Spitze des Weißen Turms bei 36,6.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { gate: GATE } = SITES["Minas Tirith"];
const R = [20.4, 17.6, 14.9, 12.4, 10.1, 8.0, 6.1]; // Halbmesser der Ringe
const Z = [1.4, 4.1, 6.8, 9.5, 12.2, 14.9, 17.6], TOP = Z[6]; // Boden der Ringe
const PARAPET = 1, SEG = 64;
const spot = (a, r, side = 0) => [Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side];
/** Kleinster Abstand zweier Winkel. */
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Halbe Breite des Felskiels im Abstand r von der Mitte. */
const keelHalf = (r) => (r > 18 ? 0 : r > 9 ? 0.25 + ((18 - r) / 9) * 1.85 : 2.1 + (9 - r) * 0.12);
const inKeel = (a, r, extra) => Math.cos(a - GATE) > 0 && Math.abs(Math.sin(a - GATE)) * r < keelHalf(Math.cos(a - GATE) * r) + extra;

/** Dunkler Bogen auf einer Mauer: Mitte p, Blick nach a. */
function arch(b, [x, y], z, a, wide, high, stuff = STUFF.DARK) {
  const at = (u, h) => [x - Math.sin(a) * u, y + Math.cos(a) * u, z + h], w = wide / 2, shape = [[-w, 0], [w, 0], [w, high * 0.6], [w * 0.62, high * 0.88], [0, high], [-w * 0.62, high * 0.88], [-w, high * 0.6]].map(([u, h]) => at(u, h));
  for (let i = 1; i + 1 < shape.length; i++) b.quad(shape[0], shape[i], shape[i + 1], shape[0].map((v, k) => v + (shape[i + 1][k] - v) * 0.01), stuff, EDGE.NONE);
}

/** Rundturm mit Zinnenkranz oder Dach. */
function bastion(b, [cx, cy], z0, z1, r, { roof = 0, stuff = STUFF.STONE, n = 10 } = {}) {
  const at = (q, z) => ring(n, q, z, { cx, cy });
  b.loft([at(r * 1.1, z0), at(r, z1), at(r * 1.22, z1 + r * 0.35), at(r * 1.22, z1 + r * 0.8)], { stuff, edge: EDGE.ENDS });
  if (roof) return b.loft([at(r * 1.3, z1 + r * 0.8), at(r * 0.58, z1 + r * 0.8 + roof * 0.55), at(0.03, z1 + r * 0.8 + roof)], { stuff: STUFF.ROOF, edge: EDGE.ENDS });
  b.cap(at(r * 1.22, z1 + r * 0.8), stuff);
  for (let i = 0; i < n && !b.plain; i += 2) { const a = ((i + 0.5) / n) * TAU; b.box([cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05, z1 + r * 0.8], a, r * 0.55, r * 0.3, 0.45, { stuff, edge: EDGE.NONE }); }
  return b;
}

/** plain: ruhige Fassung für weiter weg, ohne Zinnen, einzelne Häuser und Fenster. Sonst flimmert die Stadt. */
export function buildCity(plain = false) {
  const b = Object.assign(new Solid(), { plain }), rng = mulberry32(3441), gates = Z.map((_, i) => GATE + (i ? (i % 2 ? 0.62 : -0.62) * (1 + i * 0.05) : 0)); // zweites Tor Südost, drittes Nordost und so fort

  // Felsfuß des Hügels
  const wild = Array.from({ length: 72 }, () => rng() - 0.5);
  b.loft([[23, -1.6, 1.8], [21.8, 0.4, 1.3], [20.7, 1.5, 0.5]].map(([r, z, k]) => ring(72, 1, z).map(([x, y], i) => { const q = r + (wild[i] + (rng() - 0.5) * 0.5) * k; return [x * q, y * q, z + (rng() - 0.5) * k * 0.5]; })), { stuff: STUFF.ROCK, edge: EDGE.NONE });

  // Ringe: Mauer, Wehrgang, Boden dahinter
  R.forEach((r, i) => {
    const foot = i ? Z[i - 1] : -1, top = Z[i] + PARAPET, stuff = i ? STUFF.STONE : STUFF.WALL, at = (q, z) => ring(SEG, q, z, { rot: GATE });
    b.loft([at(r + 0.45, foot), at(r, Z[i] + 0.1), at(r + 0.14, Z[i] + 0.25), at(r + 0.14, top)], { stuff, edge: EDGE.ENDS });
    b.loft([at(r + 0.14, top), at(r - 0.35, top), at(r - 0.35, Z[i])], { stuff, edge: EDGE.NONE });
    b.cap(at(r - 0.3, Z[i]), STUFF.WALL);
    const n = plain ? 0 : Math.round((TAU * r) / 1.75);
    for (let k = 0; k < n; k++) { const a = GATE + ((k + 0.5) / n) * TAU; if (!i || !inKeel(a, r, 0.2)) b.box([...spot(a, r - 0.1), top], a, 1.0, 0.45, 0.5, { stuff, edge: EDGE.NONE }); }
    // Halbtürme in der Mauer
    const m = [13, 9, 8, 7, 6, 5, 0][i];
    for (let k = 0; k < m; k++) { const a = GATE + ((k + 0.5) / m) * TAU; if (apart(a, gates[i]) > 2.4 / r && !inKeel(a, r, 1)) bastion(b, spot(a, r + 0.1), foot, Z[i] + 1.2, i ? 0.8 : 1, { stuff, roof: i && k % 4 === 1 ? 2.1 : 0 }); }
    if (!i || i === 6) return;
    arch(b, spot(gates[i], r + 0.52), foot, gates[i], 1.3, 2.1); // Tor des Rings mit zwei Türmen
    for (const s of [-1, 1]) bastion(b, spot(gates[i], r + 0.15, s * 1.25), foot, Z[i] + 1.6, 0.65, { roof: 1.7 });
  });

  // Das Große Tor: zwei mächtige Türme, Torhaus, dunkle Flügel, der Weg davor
  for (const s of [-1, 1]) bastion(b, spot(GATE, 20.7, s * 2.6), -1, 6.6, 1.5, { stuff: STUFF.WALL, n: 14 });
  b.box([...spot(GATE, 20.4), -1], GATE, 3.6, 2.2, 6, { stuff: STUFF.WALL, edge: EDGE.ALL });
  for (const u of [-1.2, 0, 1.2]) b.box([...spot(GATE, 21.2, u), 5], GATE, 0.6, 0.45, 0.6, { stuff: STUFF.WALL });
  arch(b, spot(GATE, 21.56), 0.1, GATE, 2.3, 3.7);
  b.beam([...spot(GATE, 24.6), -0.9], [...spot(GATE, 21.2), -0.5], 2.6, 0.6, STUFF.WALL);

  // Felskiel: steil wie ein Schiffsbug, oben eine Brustwehr aus weißem Stein
  const plan = [[18, 0], [15.6, 0.75], [13, 1.35], [10, 1.95], [6.4, 2.35], [3, 2.6]], keel = [...plan, ...plan.slice(1).reverse().map(([u, v]) => [u, -v])];
  const bump = keel.map(() => rng() - 0.5);
  const slab = (z, lean, k) => keel.map(([u, v], i) => [...spot(GATE, u + lean * (u / 18) + bump[i] * k, v + Math.sign(v) * (bump[(i + 3) % keel.length] * k + lean * 0.12)), z]);
  b.loft([slab(1.2, 1.1, 0.4), slab(6, 0.5, 0.45), slab(6.8, 0.35, 0.25), slab(12, -0.3, 0.35), slab(12.7, -0.35, 0.2), slab(17.3, -1, 0.1)], { stuff: STUFF.WALL, edge: EDGE.SIDES });
  const deck = (z, k) => keel.map(([u, v]) => [...spot(GATE, u - 1 + (u > 17 ? k : 0), v * (1 + k * 0.12)), z]);
  b.loft([deck(TOP - 0.6, 0), deck(TOP - 0.1, 0.5), deck(TOP + 0.9, 0.5)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).cap(deck(TOP + 0.2, 0.3), STUFF.WALL);
  for (const s of plain ? [] : [-1, 1]) for (let u = 5.8; u < 16.8; u += 1.7) b.box([...spot(GATE, u, s * (keelHalf(u + 1) + 0.12)), TOP + 0.9], GATE, 0.4, 0.9, 0.45, { edge: EDGE.NONE });
  // Der gewundene Weg läuft auf jeder Stufe durch den Kiel
  for (let i = 1; i < 6; i++) { const r = (R[i] + R[i + 1]) / 2; for (const s of [-1, 1]) arch(b, spot(GATE, r, s * (keelHalf(r) + 0.62)), Z[i], GATE + (s * Math.PI) / 2 - s * 0.16, 1.05, 1.7); }

  // Häuser stehen dicht zwischen den Mauern, der Blick geht über die Zinnen
  for (let i = 0; plain && i < 6; i++) {
    const high = Z[i] + 1.9, at = (q, z) => ring(32, q, z, { rot: GATE });
    b.loft([at(R[i] - 1.1, Z[i]), at(R[i] - 1.1, high - 0.5), at((R[i] + R[i + 1]) / 2 - 0.1, high)], { stuff: STUFF.STONE, edge: EDGE.NONE }).loft([at((R[i] + R[i + 1]) / 2 - 0.1, high), at(R[i + 1], high - 0.4)], { stuff: STUFF.WALL, edge: EDGE.NONE });
  }
  for (let i = 0; !plain && i < 6; i++) {
    const outer = R[i] - 1.05, inner = R[i + 1] + 0.7, mid = (outer + inner) / 2, deep = outer - inner;
    for (let a = 0; a < TAU - 0.05;) {
      const wide = 1.35 + rng() * 1.2, step = (wide + 0.14 + (rng() < 0.16 ? 0.6 : 0)) / mid, c = a + step / 2;
      a += step;
      if ((i ? inKeel(c, mid, wide / 2 + 0.35) : apart(c, GATE) * mid < 1.9) || apart(c, gates[i + 1]) * mid < 1.1 || (i === 5 && apart(c, GATE + 1.15) < 0.34)) continue;
      const high = 1.15 + rng() * 0.95, tall = rng() < 0.05, tiles = rng() < 0.42 ? STUFF.ROOF : STUFF.WALL, along = rng() < 0.62;
      if (tall) { bastion(b, spot(c, mid), Z[i], Z[i] + 2.6 + rng() * 0.8, 0.55, { roof: 1.7, n: 8 }); continue; }
      b.box([...spot(c, mid), Z[i]], c, wide, deep * (0.78 + rng() * 0.22), high, { roof: 0.6 + rng() * 0.35, tiles, along, edge: EDGE.NONE });
      for (const u of wide > 1.8 ? [-0.32, 0.32] : [0]) if (rng() < 0.8) { const [x, y] = spot(c, mid + deep * 0.5 + 0.03, u), t = 0.13, z = Z[i] + high * 0.68; b.quad(...[[-t, 0], [t, 0], [t, 0.42], [-t, 0.42]].map(([v, h]) => [x - Math.sin(c) * v, y + Math.cos(c) * v, z + h]), STUFF.WINDOW, EDGE.NONE); }
    }
  }
  // Garten der Häuser der Heilung im sechsten Ring
  for (let k = 0; k < 7; k++) { const a = GATE + 0.9 + k * 0.085, [cx, cy] = spot(a, 6.9 + (k % 2 ? 0.28 : -0.22)), s = 0.34 + rng() * 0.16, z = Z[5]; b.loft([ring(7, s * 0.7, z + 0.3, { cx, cy }), ring(7, s, z + 0.75, { cx, cy }), ring(7, s * 0.6, z + 1.25, { cx, cy }), ring(7, 0.04, z + 1.5, { cx, cy })], { stuff: STUFF.GREEN, edge: EDGE.NONE }); }

  // Zitadelle: Weißer Turm, Halle der Könige, Seitenbauten, Hof mit Rasen und Baum
  const T = spot(GATE, -1.2), tower = (r, z, k = 0) => ring(16, r, z, { cx: T[0], cy: T[1], rot: GATE, flute: k });
  b.box([...spot(GATE, -3.9), 17.6], GATE, 6.4, 2, 3, { roof: 1.6, along: true, edge: EDGE.ALL });
  for (const s of [-1, 1]) {
    b.box([...spot(GATE, -0.7, s * 3.5), 17.6], GATE, 1.7, 3.6, 2.2, { roof: 1.1, along: false, edge: EDGE.ALL });
    for (let k = 0; k < 3; k++) { const [x, y] = spot(GATE, -1.8 + k * 1.1, s * 4.38); b.quad(...[[-0.13, 0], [0.13, 0], [0.13, 0.95], [-0.13, 0.95]].map(([v, h]) => [x + Math.cos(GATE) * v, y + Math.sin(GATE) * v, 18.4 + h]), STUFF.WINDOW, EDGE.NONE); }
  }
  b.loft([tower(2, 17.6), tower(1.75, 19.2), tower(1.5, 19.8, 0.05), tower(1.22, 27, 0.05), tower(1.55, 27.8), tower(1.55, 28.5)], { edge: EDGE.ENDS }).cap(tower(1.55, 28.5));
  for (let k = 0; k < 8; k++) { const a = GATE + (k / 8) * TAU, [x, y] = [T[0] + Math.cos(a) * 1.38, T[1] + Math.sin(a) * 1.38]; b.loft([ring(4, 0.22, 28.2, { cx: x, cy: y, rot: a }), ring(4, 0.18, 29.2, { cx: x, cy: y, rot: a }), ring(4, 0.02, 30.6, { cx: x, cy: y, rot: a })]); }
  b.loft([tower(0.95, 28.5), tower(0.82, 31.2), tower(1.02, 31.7), tower(1.02, 32.1)], { edge: EDGE.ENDS }).loft([tower(0.98, 32.1), tower(0.5, 33.8), tower(0.03, 36.6)], { edge: EDGE.ENDS });
  for (const [z, r, n] of [[21.6, 1.46, 4], [24.6, 1.34, 4], [29.6, 0.94, 4]]) for (let k = 0; k < n; k++) { const a = GATE + ((k + 0.5) / n) * TAU, x = T[0] + Math.cos(a) * r, y = T[1] + Math.sin(a) * r; b.quad(...[[-0.13, 0], [0.13, 0], [0.13, 1], [-0.13, 1]].map(([v, h]) => [x - Math.sin(a) * v, y + Math.cos(a) * v, z + h]), STUFF.WINDOW, EDGE.NONE); }
  arch(b, spot(GATE, 0.86), 17.6, GATE, 0.8, 1.6);
  const [gx, gy] = spot(GATE, 3.6); // der Baum steht kahl am Brunnen
  b.cap(ring(16, 1.25, 17.66, { cx: gx, cy: gy }), STUFF.GREEN);
  b.beam([gx - 0.06, gy, 17.6], [gx + 0.06, gy, 18.7], 0.2, 0.22);
  b.loft([ring(5, 0.13, 17.6, { cx: gx, cy: gy }), ring(5, 0.09, 18.9, { cx: gx, cy: gy })], { edge: EDGE.NONE });
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.3, d = 0.62 + (k % 2) * 0.2; b.beam([gx, gy, 18.5 + (k % 3) * 0.18], [gx + Math.cos(a) * d, gy + Math.sin(a) * d, 19.4 + (k % 2) * 0.5], 0.09, 0.09); }

  // Schulter zum Mindolluin mit den Grabstätten
  const west = GATE + Math.PI, M = 40, rough = Array.from({ length: M }, () => rng() - 0.5);
  const ridge = (z, wide, k) => Array.from({ length: M }, (_, i) => { const a = (i / M) * TAU, u = 17 + Math.cos(a) * 15.5, v = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.6) * wide; return [...spot(west, u, v * (1 + rough[i] * k)), z + (z > 0 ? (u - 12) * 0.12 + rough[(i + 7) % M] * k * 1.6 : 0)]; });
  const crest = [ridge(-1, 7.4, 0.35), ridge(4, 6, 0.4), ridge(8, 4.8, 0.4), ridge(8.7, 4.4, 0.2), ridge(11.8, 3.4, 0.25), ridge(12.4, 3, 0.06)];
  b.loft(crest, { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(crest.at(-1), STUFF.ROCK);
  [[11.4, 0.9], [13.4, -0.9], [15.4, 0.9], [17.4, -0.8], [19.6, 0.5]].forEach(([u, v], k) => {
    const [cx, cy] = spot(west, u, v), z = 12.3 + (u - 12) * 0.12, r = 0.85 - (k % 2) * 0.12, at = (q, h) => ring(10, q, z + h, { cx, cy });
    b.loft([at(r, -0.3), at(r, 1), at(r * 1.12, 1.1), at(r * 1.12, 1.25)], { edge: EDGE.ENDS }).loft([at(r, 1.25), at(r * 0.8, 1.7), at(r * 0.42, 2), at(0.04, 2.15)], { stuff: STUFF.WALL, edge: EDGE.NONE });
  });
  return b;
}
