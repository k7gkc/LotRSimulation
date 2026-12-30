/**
 * Drei kleine Furten als Körper (solid_smallfords.js), jede mit eigenem Merkmal.
 *
 * Alte Furt am Anduin: Widerlager und Pfeilerstumpf der verschwundenen Brücke des Waldwegs, daneben die Trittsteine.
 * Sarn-Furt am Brandywein: ein Übergang zwischen mächtigen Findlingen, dahinter der Unterstand der Waldläufer.
 * Poros-Furten: der Grenzpfeiler Gondors, sein gestürztes Gegenstück und der Hügel mit den beiden Kuppen.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, shrub, tree } from "./solid_parts.js";
import { boulder } from "./solid_slope.js";
import { barrow, oldBridge, reeds, riffle, spear, spill, standingStone, stepStone } from "./solid_fords.js";

/** Kiesbank, die eben aus dem Wasser schaut. z: Spiegel des Flusses. */
function shoal(b, [x, y], rx, ry, turn, z, rng, plain) {
  const n = plain ? 9 : 18, c = Math.cos(turn), s = Math.sin(turn), wob = Array.from({ length: n }, () => 0.86 + rng() * 0.28), at = (k, h) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, u = Math.cos(a) * rx * k * wob[i], v = Math.sin(a) * ry * k * wob[i]; return [x + c * u - s * v, y + s * u + c * v, z + h]; });
  const first = b.data.length; b.loft([at(1, -0.03), at(0.8, 0.05)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(at(0.8, 0.05), STUFF.WALL);
  for (let o = first; o < b.data.length; o += 12) { b.data[o + 3] = 0; b.data[o + 4] = 0; b.data[o + 5] = 1; }
}
const blot = (b, rng, plain) => (x, y, r) => { const p = rng() * 6, q = rng() * 6; spill(b, [x, y], (a) => r * (0.88 + 0.1 * Math.sin(a * 2 + p) + 0.07 * Math.sin(a * 5 + q)), { high: 0.045, n: plain ? 10 : 22, sink: 0.01 }); };

// ---------------------------------------------------------------------------------------------- Alte Furt, Mitte (3955.4, 1088.1)
export function buildOldFordBed(plain = false) {
  const b = new Solid(), rng = dice(7), put = blot(b, rng, plain);
  for (const [x, y, r] of [[-2.0, -0.2, 0.95], [-2.3, 0.6, 0.7], [2.9, 0.2, 0.95], [3.0, -0.6, 0.65]]) put(x, y, r);
  for (const [x, y, rx, ry, a] of [[-0.35, 0.55, 0.85, 0.34, 1.9], [0.8, 0.75, 0.95, 0.36, 1.8], [0.35, -0.6, 0.6, 0.24, 1.7]]) shoal(b, [x, y], rx, ry, a, -0.5, rng, plain);
  return b;
}
export function buildOldFord(plain = false) {
  const b = new Solid(), rng = dice(1010);
  for (let i = 0; i < 8; i++) stepStone(b, [-1.15 + i * 0.42, 0.02 + i * 0.045 + (i % 2) * 0.14], 0.17 + rng() * 0.05, -0.3 + rng() * 0.05, rng, { turn: rng() - 0.5, plain });
  // Die verschwundene Brücke: Stümpfe an beiden Ufern, ein Pfeiler im Strom
  const A = [-1.95, -2.22], E = [3.65, -1.53], L = Math.hypot(E[0] - A[0], E[1] - A[1]), deck = (s) => 0.12 + 0.52 * Math.min(1, Math.min(s, L - s) / 1.3);
  oldBridge(b, A, E, { wide: 1.0, deck, arches: [[1.1, 2.4], [3.1, 4.45]], breaks: [[1.45, 2.47], [3.03, 4.15]], low: -0.9, spring: -0.2, rail: 0.14, ragged: 0.8, cutwater: 0.3, plain });
  for (const [x, y, r] of [[0.0, -1.35, 0.2], [0.35, -2.6, 0.22], [1.6, -1.1, 0.2], [1.95, -2.4, 0.17], [-0.4, -2.5, 0.15]]) if (!plain || r > 0.18) b.box([x, y, -0.8], rng() * TAU, r * 1.9, r * 1.4, 0.45 + rng() * 0.2, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  standingStone(b, [-2.75, 0.75], 0.2, 0.3, 0.8, { lean: -0.08, plain }); standingStone(b, [3.6, 0.9], 0.1, 0.26, 0.62, { lean: 0.12, plain });
  for (const [x, y, h] of [[-3.4, -1.7, 0.9], [-3.0, 2.0, 0.8], [4.1, 1.9, 0.95], [4.5, -2.7, 0.8]]) tree(b, [x, y], h, rng, { plain });
  if (!plain) { rubble(b, [-2.7, -1.5], 0.4, 5, rng, { size: 0.12 }); for (const [x, y] of [[-1.7, 1.6], [2.4, 1.5], [-1.4, -3.2]]) reeds(b, [x, y], 0.4, rng, { n: 7 }); }
  return b;
}

// ---------------------------------------------------------------------------------------------- Sarn-Furt, Mitte (3022, 1250.3)
const BRANDY = [[4.6, 0.62], [2.8, 0.4], [1.2, 0.2], [-0.2, 0.05], [-1.8, -0.1], [-3.4, 0.0], [-4.8, 0.05]];
export function buildSarnBed(plain = false) {
  const b = new Solid(), rng = dice(3), put = blot(b, rng, plain);
  for (const [x, y, r] of [[-0.5, -1.5, 0.95], [0.6, -1.4, 0.8], [0.4, 1.7, 1.0], [-0.7, 1.55, 0.8], [1.6, 1.6, 0.7]]) put(x, y, r);
  riffle(b, BRANDY, (t) => 0.5 + 0.86 * Math.max(0, Math.sin(Math.PI * t)) ** 1.6, { z: 0.05, n: plain ? 8 : 24, deep: 1.2, plain, foamy: (t, s) => (Math.abs(t - 0.5) < 0.22 ? 0.22 * (1 - Math.abs(s)) : 0) });
  return b;
}
export function buildSarnFord(plain = false) {
  const b = new Solid(), rng = dice(923);
  // Rohe Blöcke durch das Wasser, östlich der Straße
  for (const [x, y, r] of [[0.5, -1.05, 0.25], [0.62, -0.55, 0.28], [0.72, -0.02, 0.26], [0.95, 0.48, 0.3], [1.1, 1.0, 0.25]]) stepStone(b, [x, y], r, 0.22 + rng() * 0.06, rng, { turn: rng() * 3, plain });
  // Findlinge, die der Furt den Namen geben
  for (const [x, y, r] of [[-1.7, -1.75, 0.72], [2.3, -2.85, 0.9], [3.35, -1.75, 0.42], [-1.35, 1.9, 0.5], [2.4, 1.75, 0.46], [-1.2, 0.35, 0.3], [-2.2, -0.4, 0.26], [1.9, 0.35, 0.28], [-2.4, -1.35, 0.34], [-0.55, 0.75, 0.17], [-0.7, -0.6, 0.15]]) if (!plain || r > 0.27) boulder(b, [x, y, 0], r, rng, STUFF.STONE);
  // Unterstand am großen Findling: eine schräge Plane über zwei Stangen, davor eine kalte Feuerstelle
  const at = frameAt([2.1, -1.75], -0.08), roof = [at(-0.72, -0.5, 0.22), at(0.72, -0.5, 0.22), at(0.68, 0.36, 0.78), at(-0.68, 0.36, 0.78)];
  b.quad(...roof, STUFF.ROOF, plain ? EDGE.NONE : EDGE.ALL);
  for (const u of [-0.66, 0.66]) standingStone(b, at(u, 0.36, 0), 0, 0.07, 0.86, { deep: 0.07, tip: 0.8, stuff: STUFF.ROCK, plain: true });
  if (!plain) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.box([1.1 + Math.cos(a) * 0.17, -1.75 + Math.sin(a) * 0.17, -0.02], a, 0.1, 0.08, 0.09, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  standingStone(b, [-0.95, -2.2], 0.1, 0.4, 1.15, { lean: 0.04, tip: 0.45, plain }); // Grenzstein des Auenlands
  for (const [x, y, h] of [[3.6, -2.7, 0.95], [-3.0, -2.2, 0.85], [-2.4, 2.6, 0.9], [3.3, 2.5, 0.8], [1.2, -3.4, 0.8]]) tree(b, [x, y], h, rng, { plain });
  if (!plain) for (const [x, y] of [[-3.0, 0.8], [3.0, 0.9], [-1.9, 1.3], [-0.6, -3.0]]) shrub(b, [x, y], 0.15, rng);
  return b;
}

// ---------------------------------------------------------------------------------------------- Poros-Furten, Mitte (4124, 2135.2)
export function buildPorosBed(plain = false) {
  const b = new Solid(), rng = dice(11), put = blot(b, rng, plain);
  for (const [x, y, r] of [[0.3, -1.75, 0.95], [-0.6, -1.5, 0.65], [-0.3, 1.75, 0.95], [0.6, 1.4, 0.6]]) put(x, y, r);
  for (const [x, y, rx, ry, a] of [[-0.6, 0.2, 0.7, 0.26, -0.25], [0.85, -0.25, 0.75, 0.24, -0.2]]) shoal(b, [x, y], rx, ry, a, -0.5, rng, plain);
  return b;
}
/** Grenzpfeiler: Sockel, Schaft mit Nische, spitzes Haupt. put(u, v, h) liefert den Punkt, so steht oder liegt er. */
function pillar(b, put, from, to, plain, crown) {
  const cut = (r, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => put(u * r, v * r, h)), edge = plain ? EDGE.NONE : EDGE.ALL;
  b.loft([cut(0.25, from), cut(0.2, to)], { stuff: STUFF.STONE, edge }).cap(cut(0.2, to), STUFF.STONE);
  if (from <= 0.3) b.loft([cut(0.36, -0.3), cut(0.36, 0.26), cut(0.27, 0.32)], { stuff: STUFF.STONE, edge }).cap(cut(0.27, 0.32), STUFF.STONE);
  if (crown) b.loft([cut(0.28, to), cut(0.28, to + 0.12), cut(0.02, to + 0.55)], { stuff: STUFF.STONE, edge });
}
export function buildPoros(plain = false) {
  const b = new Solid(), rng = dice(2885);
  for (const [x, y, r] of [[-1.0, -0.95, 0.2], [-1.05, -0.5, 0.22], [-1.12, -0.05, 0.2], [-1.22, 0.4, 0.22], [-1.3, 0.85, 0.2]]) stepStone(b, [x, y], r, -0.28, rng, { turn: rng() * 0.5, plain });
  pillar(b, frameAt([-1.35, -2.1], 0.15), 0.3, 2.1, plain, true);
  if (!plain) { const at = frameAt([-1.35, -2.1], 0.15); for (const v of [-0.235, 0.235]) b.quad(at(-0.1, v, 0.75), at(0.1, v, 0.75), at(0.09, v * 0.97, 1.45), at(-0.09, v * 0.97, 1.45), STUFF.DARK, EDGE.NONE); }
  // Das Gegenstück: der Stumpf steht noch, der Schaft liegt zerbrochen am Ufer
  pillar(b, frameAt([1.7, -2.6], 0.1), 0.3, 0.62, plain, false);
  const lying = ([x, y], a) => (u, v, h) => [x + Math.cos(a) * h - Math.sin(a) * v, y + Math.sin(a) * h + Math.cos(a) * v, 0.17 + u];
  pillar(b, lying([2.0, -2.5], 0.1), 0.31, 1.15, plain, false); pillar(b, lying([3.05, -2.4], 0.3), 0.31, 0.62, plain, true);
  if (!plain) rubble(b, [2.9, -2.35], 0.45, 6, rng, { size: 0.13 });
  // Der Hügel mit den beiden Kuppen, auf jeder ein heller Stein
  barrow(b, [2.2, -3.65], 0.95, 0.5, { plain }); barrow(b, [3.25, -3.45], 0.9, 0.46, { plain });
  standingStone(b, [2.2, -3.65, 0.44], 0.2, 0.2, 0.55, { plain }); standingStone(b, [3.25, -3.45, 0.4], 0.2, 0.2, 0.55, { plain });
  // Südufer: zwei Feldzeichen der Haradrim, zerschlissen
  spear(b, [0.75, 2.2], 1.35, 0.4, 0.05, { flag: 0.55 }); spear(b, [-1.9, 2.5], 1.15, 2.6, 0.16, { flag: 0.42 });
  for (const [x, y, h] of [[-2.8, -1.6, 0.75], [-2.7, 2.9, 0.7], [2.3, 2.3, 0.75], [-2.5, -3.2, 0.85]]) tree(b, [x, y], h, rng, { plain });
  if (!plain) { for (const [x, y] of [[1.9, 1.0], [-2.3, 1.3], [-2.4, -0.4]]) reeds(b, [x, y], 0.36, rng, { n: 7 }); for (const [x, y] of [[1.6, 2.9], [-0.6, -3.2]]) shrub(b, [x, y], 0.15, rng); }
  return b;
}
