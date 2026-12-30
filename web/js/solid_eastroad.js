/**
 * Zwei Übergänge der Großen Oststraße als Körper (solid_eastroad.js).
 *
 * Letzte Brücke: drei Bögen aus altem Stein über den Mitheithel, der hier in einer schmalen Schlucht läuft (buildLastBed, buildLastBridge).
 * Bruinen-Furt: breites, seichtes Wasser über Kies, im Osten das steile Ufer aus rötlichem Fels mit Kiefern, die Straße steigt in einem
 * Einschnitt hinauf (buildBruinenBed, buildBruinen).
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, shrub } from "./solid_parts.js";
import { boulder } from "./solid_slope.js";
import { ease, toLine } from "./solid_gondorsea.js";
import { oldBridge, pine, riffle, spill, standingStone, steepBank, stepStone } from "./solid_fords.js";

// ---------------------------------------------------------------------------------------------- Letzte Brücke
const MITH = [[2.0, -6.2], [0.9, -3.7], [0.35, -1.9], [0.08, -0.2], [-0.08, 1.6], [-0.08, 3.6], [0.0, 6.2]]; // Lauf des Mitheithel, Mitte (3494.5, 1047.6)
const A = [-3.4, -0.42], E = [3.4, 0.3], LONG = Math.hypot(E[0] - A[0], E[1] - A[1]); // Brücke auf der Oststraße
const gorge = (t) => 0.38 + 0.72 * Math.max(0, Math.sin(Math.PI * t)) ** 0.9; // halbe Breite des Wassers

export function buildLastBed(plain = false) {
  const b = new Solid();
  riffle(b, MITH, gorge, { z: 0.03, n: plain ? 8 : 24, deep: 0.5, swing: 0.65, plain, foamy: (t, s) => (Math.abs(t - 0.52) < 0.12 && Math.abs(s) > 0.3 ? 0.22 : 0) });
  return b;
}

export function buildLastBridge(plain = false) {
  const b = new Solid(), rng = dice(1018), deck = (s) => 0.04 + 1.02 * ease(Math.min(s, LONG - s) / 3.1), M = LONG / 2;
  // Drei Bögen, der mittlere am weitesten
  oldBridge(b, A, E, { wide: 1.04, deck, arches: [[M - 1.86, M - 0.86], [M - 0.62, M + 0.62], [M + 0.86, M + 1.86]], low: -0.6, spring: 0.08, rail: 0.2, slab: 0.14, cutwater: 0.34, plain });
  for (const [x, y] of [A, E]) for (const v of [-0.52, 0.52]) standingStone(b, [x, y + v], 0.08, 0.2, 0.42, { deep: 0.24, tip: 0.8, plain }); // Pfosten an den Enden
  // Die Schlucht: Fels zu beiden Seiten, zur Brücke hin niedriger
  const tall = (k) => (t) => k * Math.min(1, Math.sin(Math.PI * t) * 1.9) * (0.2 + 0.8 * ease((Math.abs(t - 0.5) - 0.07) / 0.13)) * (0.88 + 0.12 * Math.sin(t * 23 + k * 5));
  for (const [side, k] of [[-1, 1.12], [1, 1.3]]) steepBank(b, MITH, side, { n: 30, inner: (t) => gorge(t) - 0.04, high: tall(k), out: (t) => 1.0 + 1.5 * Math.sin(Math.PI * t), rng, plain });
  for (const [x, y, r] of [[0.9, -2.7, 0.2], [-0.35, -2.4, 0.17], [0.55, 2.5, 0.2], [-0.75, 2.9, 0.16], [0.3, 3.5, 0.14]]) if (!plain || r > 0.18) boulder(b, [x, y, 0.02], r, rng, STUFF.ROCK);
  for (const [x, y, h] of [[3.0, -2.6, 1.0], [2.5, -3.5, 0.85], [-2.2, 2.7, 0.95], [-1.9, -3.3, 0.8], [2.2, 3.3, 0.9]]) pine(b, [x, y, 0.1], h, rng, { needles: STUFF.ROOF, plain });
  if (!plain) for (const [x, y] of [[-2.4, -1.7], [2.3, 1.8], [-2.0, 1.7], [2.7, -1.5], [1.7, -4.2]]) shrub(b, [x, y, 0.25], 0.16, rng);
  return b;
}

// ---------------------------------------------------------------------------------------------- Bruinen-Furt
const BRUI = [[5.2, -3.8], [3.4, -2.2], [1.6, -0.75], [0.1, 0.75], [-1.3, 2.45], [-2.6, 4.05], [-3.9, 5.7]]; // Lauf des Bruinen, Mitte (3610.6, 1079.4)
const ROAD = [[-5.6, -1.7], [-2.9, -0.9], [-0.2, -0.1], [2.5, 0.5], [5.3, 0.55], [8.1, 0.6]];
const broad = (t) => 0.4 + 1.35 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.06) / 0.88)))) ** 1.1;

export function buildBruinenBed(plain = false) {
  const b = new Solid(), rng = dice(1020);
  for (const [x, y, r] of [[-1.5, -0.9, 1.35], [0.3, -1.9, 1.1], [-2.7, 1.0, 1.25], [2.2, -2.9, 0.8], [1.9, 0.6, 1.15], [0.6, 2.4, 1.0], [-3.4, 2.9, 0.8]]) { const p = rng() * 6, q = rng() * 6; spill(b, [x, y], (a) => r * (0.88 + 0.1 * Math.sin(a * 2 + p) + 0.07 * Math.sin(a * 5 + q)), { high: 0.045, n: plain ? 10 : 22, sink: 0.01 }); }
  riffle(b, BRUI, broad, { z: 0.06, n: plain ? 9 : 28, deep: 1.3, plain, foamy: (t, s) => (t > 0.25 && t < 0.75 ? 0.2 * (1 - Math.abs(s)) : 0) });
  return b;
}

export function buildBruinen(plain = false) {
  const b = new Solid(), rng = dice(2941);
  // Ostufer: hoher Fels, in der Mitte der Einschnitt für die Straße
  const away = (t) => { const i = Math.min(BRUI.length - 2, Math.floor(t * (BRUI.length - 1))), f = t * (BRUI.length - 1) - i, x = BRUI[i][0] + (BRUI[i + 1][0] - BRUI[i][0]) * f + 1.7, y = BRUI[i][1] + (BRUI[i + 1][1] - BRUI[i][1]) * f + 1.5; return toLine(ROAD, x, y); };
  const high = (t) => 1.75 * ease((away(t) - 0.75) / 0.75) * Math.min(1, Math.sin(Math.PI * t) * 2.1) * (0.84 + 0.16 * Math.sin(t * 19)), out = (t) => 1.3 + 1.7 * Math.sin(Math.PI * t);
  steepBank(b, BRUI, -1, { n: plain ? 34 : 40, inner: (t) => broad(t) + 0.12, high, out, rng, plain });
  // Flache helle Platten durch das Wasser, neben der Straße
  for (const [x, y, r] of [[-1.55, 0.1, 0.24], [-1.05, 0.3, 0.27], [-0.5, 0.45, 0.24], [0.05, 0.58, 0.28], [0.6, 0.78, 0.24], [1.1, 0.95, 0.22]]) stepStone(b, [x, y], r, 0.15, rng, { turn: 0.25, plain });
  // Findlinge am Fuß des Felsens und im Fluss
  for (const [x, y, r] of [[2.6, -0.75, 0.3], [3.9, -1.7, 0.26], [0.7, 2.0, 0.3], [-0.6, 3.6, 0.24], [1.5, -1.7, 0.18], [-1.6, 1.7, 0.18], [-0.9, 2.4, 0.14]]) if (!plain || r > 0.2) boulder(b, [x, y, 0.02], r, rng, STUFF.ROCK);
  // Westufer: der Wegstein und ein angeschwemmter, gebleichter Stamm
  standingStone(b, [-2.7, -1.75], 0.3, 0.36, 1.05, { lean: 0.05, tip: 0.55, plain });
  if (!plain) { const log = (t, r) => ring(6, r, 0, {}).map(([u, w]) => [-3.5 + t * 1.5 - u * 0.4, 0.9 + t * 0.8 + u * 0.8, 0.12 + w + t * 0.05]); b.loft([log(0, 0.05), log(0.6, 0.09), log(1, 0.13)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(log(1, 0.13), STUFF.WALL); }
  // Kiefern: dicht hinter dem Steilufer, wenige gegenüber
  for (const [x, y, h] of [[4.7, -1.1, 1.35], [5.3, -1.9, 1.15], [4.0, -0.75, 1.0], [5.2, -0.55, 1.05], [2.2, 2.1, 1.3], [2.9, 1.75, 1.1], [1.5, 3.0, 1.2], [2.4, 3.1, 0.95], [0.6, 4.1, 1.05], [3.5, 2.5, 0.9], [-0.6, 4.9, 0.85], [-3.6, -2.7, 0.95], [-2.7, -3.2, 0.8], [0.2, -3.6, 0.9]]) if (!plain || h > 0.86) pine(b, [x, y, 0.35], h * 1.05, rng, { needles: STUFF.ROOF, sides: plain ? 5 : 6, plain });
  return b;
}
