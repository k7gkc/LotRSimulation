/** Streu-Elemente: was in einer Gegend am Boden wächst und lebt. */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { line, oval, shape, soil, tufts } from "../../hires_kit.js";
import { steed, stump, log, oldStone } from "./figures.js";
import * as R from "./draw_rohan.js";

/** Halbwilde Pferde der Mark: grasend, witternd oder im Trab, manche mit Fohlen. */
function horse(p, v) {
  const s = v % 2 ? 1 : -1, coat = [T.BARK, T.BARK_L, T.WHITE_D, T.BARK_D, T.THATCH_D][v % 5];
  steed(p, 0, 0, 1, s, coat, { graze: v % 3 === 0, run: v % 7 === 1, mane: v % 5 === 2 ? T.STONE : T.INK });
  if (v % 4 === 1) steed(p, -4.2 * s, 0.5, 0.55, s, T.SAND, { graze: v % 8 === 1, mane: T.BARK_D });
}

/** Simbelmynë: kleine Polster weißer Sterne im Gras. */
function simbelmyne(p, v) {
  tufts(p, 0, 0.2, 2.6, 0.7);
  for (let i = 0; i < 4 + (v % 3); i++) {
    const x = (p.rng() - 0.5) * 4.6, y = (p.rng() - 0.5) * 1.4;
    p.add(1, T.LEAF_M, oval(x, y + 0.14, 0.34, 0.2, 6));
    for (let k = 0; k < 3; k++) p.add(2, T.WHITE, oval(x + (p.rng() - 0.5) * 0.8, y - p.rng() * 0.3, 0.17, 0.15, 5));
  }
}

/** Findlinge im Ostemnet, manchmal der alte Grenzstein dabei. */
function boulders(p, v) {
  for (let i = 0; i < 1 + (v % 3); i++) {
    const x = -2 + i * 2 + p.rng(), r = 0.7 + p.rng() * 0.8;
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, blob(x, -r * 0.6, r * 1.2, r * 0.8, 7, p.rng, 0.3), 0.1);
    p.add(2, T.ROCK_D, chaikin([[x, -r * 0.2], [x + r, -r * 0.6], [x + r * 0.9, 0], [x + r * 0.2, r * 0.1]], 1));
  }
  if (v % 8 === 3) oldStone(p, 3.2, 0.2, 0.8, 0.5);
  tufts(p, 0, 0.2, 3, 0.6);
}

/** Schilf in den Entwasser-Niederungen, hier und da ein Kranich. */
function reeds(p, v) {
  for (let i = 0; i < 9; i++) {
    const x = (p.rng() - 0.5) * 5, y = p.rng() * 0.8;
    line(p, 0, i % 3 ? T.MOSS : T.THATCH_D, [[x, y], [x + (p.rng() - 0.3) * 0.9, y - 1.4 - p.rng() * 1.8]], 0.2, 0.05);
    if (i % 4 === 0) p.add(1, T.BARK, oval(x + 0.2, y - 2.3, 0.14, 0.42, 6));
  }
  if (v % 5 === 2) { // Kranich
    p.group();
    for (const d of [-0.15, 0.3]) line(p, 0, T.BARK_D, [[3 + d, 0.2], [3 + d * 0.6, -1.6]], 0.12);
    shape(p, 1, T.STONE_L, chaikin([[2.3, -1.6], [3, -2.5], [3.9, -2.2], [4.6, -1.3], [3.2, -1.4]], 1), 0.08);
    line(p, 2, T.INK, [[2.6, -2.2], [2.1, -3.2], [2.3, -3.9]], 0.26, 0.18); line(p, 3, T.BARK_D, [[2.3, -3.9], [1.3, -3.7]], 0.14, 0.04);
  }
}

/** Lorbeer und Zypressen in Ithilien, Kräuter darunter. */
function laurel(p, v) {
  if (v % 2) { // schlanke Zypresse
    const h = 5 + p.rng() * 2;
    line(p, 0, T.BARK_D, [[0, 0], [0, -1]], 0.4);
    shape(p, 1, T.LEAF_D, chaikin([[-0.9, -0.8], [-0.95, -h * 0.55], [0.1, -h], [0.9, -h * 0.5], [0.8, -0.8]], 2), 0.1);
    for (let i = 1; i < 5; i++) line(p, 2, T.LEAF_M, [[-0.6, -i * h * 0.17], [0.1, -i * h * 0.17 - 0.6]], 0.14, 0.03);
  } else { // Lorbeerstrauch
    for (let i = 0; i < 6; i++) shape(p, 0, i % 2 ? T.LEAF_M : T.LEAF_D, blob((p.rng() - 0.5) * 2.6, -1 - p.rng() * 1.6, 0.9, 0.7, 7, p.rng, 0.35), 0.08);
    for (let i = 0; i < 8; i++) p.add(2, T.LEAF_L, oval((p.rng() - 0.5) * 3, -0.8 - p.rng() * 2, 0.24, 0.14, 5));
  }
  for (let i = 0; i < 5; i++) p.add(3, v % 3 ? T.WHITE : T.GOLD, oval((p.rng() - 0.5) * 4, (p.rng() - 0.3) * 0.8, 0.14, 0.12, 5));
}

/** Schafe auf der Weide, von der Seite: zottiges Vlies, langer dunkler Kopf, dünne Beine. */
function sheep(p, v) {
  const one = (x, y, s, graze) => {
    const at = (pts) => pts.map(([a, b]) => [x + a * s, y + b]);
    p.group();
    for (const [a, k] of [[-0.75, -0.08], [-0.45, 0.04], [0.5, -0.04], [0.8, 0.08]]) line(p, 0, T.BARK_D, at([[a, -0.8], [a + k, -0.4], [a + k * 0.4, 0]]), 0.17, 0.1);
    const fleece = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 1 : 0.87; return [Math.cos(a) * 1.3 * r, -1.25 + Math.sin(a) * 0.74 * r]; });
    shape(p, 1, T.WHITE_D, at(fleece), 0.09);
    p.add(3, T.SHADOW, at(chaikin([[-1.15, -1.05], [0, -0.95], [1.15, -1.1], [0.7, -0.62], [-0.6, -0.6]], 1)));
    const head = graze
      ? [[1.05, -1.3], [1.45, -1.05], [1.85, -0.45], [1.72, -0.22], [1.45, -0.3], [1.05, -0.8]]
      : [[0.95, -1.55], [1.25, -2.05], [1.55, -2.15], [2.02, -1.85], [1.92, -1.65], [1.52, -1.65], [1.3, -1.25]];
    shape(p, 4, T.BARK_D, at(head), 0.05);
    line(p, 6, T.BARK_D, at(graze ? [[1.3, -1.1], [1.05, -0.85]] : [[1.42, -2.05], [1.12, -2.12]]), 0.16, 0.05);
  };
  const s = v % 2 ? 1 : -1;
  one(0, 0, s, v % 3 !== 1);
  if (v % 3) one(-3 * s, 0.7, s, v % 3 === 2);
  if (v % 4 === 1) one(1.4 * s, 1.7, -s, true);
}

/** Möwen über der Brandung. */
function gulls(p, v) {
  for (let i = 0; i < 2 + (v % 3); i++) {
    const x = (p.rng() - 0.5) * 7, y = -1.5 - p.rng() * 4, w = 0.8 + p.rng() * 0.5, up = 0.2 + p.rng() * 0.6;
    line(p, 0, T.INK, [[x - w, y - up], [x, y], [x + w, y - up]], 0.34, 0.12);
    line(p, 1, T.WHITE, [[x - w * 0.85, y - up * 0.85], [x, y], [x + w * 0.85, y - up * 0.85]], 0.2, 0.06);
  }
  if (v % 2) line(p, 0, T.FOAM, [[-2.4, 0.6], [-0.6, 0.2], [1.2, 0.6], [2.8, 0.3]], 0.3, 0.06);
}

/** Ziegen in den Grünen Bergen: eine oder zwei, gern auf einem Felsbrocken. */
function goats(p, v) {
  const one = (x, y, s, k) => {
    const at = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
    p.group();
    for (const [a, d] of [[-0.8, -0.1], [-0.5, 0.05], [0.5, -0.05], [0.75, 0.1]]) line(p, 0, T.BARK_D, at([[a, -1], [a + d, 0]]), 0.2 * k, 0.12 * k);
    shape(p, 1, v % 3 ? T.WHITE_D : T.BARK_L, at(chaikin([[-1.2, -1.4], [-0.2, -1.6], [0.8, -1.5], [1.1, -2.3], [1.5, -2.4], [2.1, -1.9], [1.8, -1.7], [1.4, -1.7], [1.2, -1], [0.6, -0.8], [-0.9, -0.8]], 1)), 0.1);
    line(p, 3, T.INK, at([[1.45, -2.35], [1.05, -2.95], [0.6, -2.9]]), 0.2 * k, 0.07 * k); // Hörner
    line(p, 3, T.BARK_D, at([[1.9, -1.75], [1.9, -1.3]]), 0.13 * k, 0.05 * k); // Bart
  };
  const s = v % 2 ? 1 : -1;
  if (v % 4 === 0) { shape(p, 0, T.STONE, blob(0, -0.3, 1.7, 0.8, 8, p.rng, 0.25), 0.12); one(0, -0.9, s, 0.9); }
  else one(0, 0, s, 1);
  if (v % 3 !== 2) one(-3.2 * s, 0.8, v % 5 === 1 ? -s : s, 0.75);
}

/** Strandgut an der langen Küste: Treibholz, Tang und hartes Dünengras. */
function driftwood(p, v) {
  soil(p, 0, 0, 3.6, 1.2, T.SAND);
  for (let i = 0; i < 12; i++) { const x = (p.rng() - 0.5) * 5, y = p.rng() * 0.6 - 0.2; line(p, 1, i % 3 ? T.MOSS : T.THATCH, [[x, y], [x + (p.rng() - 0.35) * 1, y - 0.9 - p.rng() * 1.3]], 0.2, 0.05); }
  if (v % 2) { // ausgebleichter Stamm, von der See glatt geschliffen, mit Aststümpfen
    const s = v % 4 === 1 ? 1 : -1, at = (pts) => pts.map(([a, b]) => [a * s, b]);
    p.group(); p.add(0, T.SHADOW, oval(0.2, 0.85, 2.7, 0.24, 12));
    shape(p, 1, T.STONE_L, at(chaikin([[-2.6, 0.55], [-2.3, 0.05], [-1.2, 0.1], [0.2, -0.15], [1.5, -0.2], [2.7, -0.45], [2.75, -0.2], [1.6, 0.35], [0.2, 0.6], [-1.4, 0.85]], 1)), 0.09);
    p.add(3, T.STONE, at(chaikin([[-2.5, 0.6], [-1.2, 0.5], [0.4, 0.25], [2.6, -0.25], [1.6, 0.35], [0.2, 0.6], [-1.4, 0.85]], 1)));
    for (const [x0, y0, x1, y1] of [[-0.6, 0, -0.9, -0.75], [0.9, -0.15, 1.4, -0.95]]) { line(p, 0, T.INK, at([[x0, y0], [x1, y1]]), 0.4, 0.16); line(p, 4, T.STONE_L, at([[x0, y0], [x1, y1]]), 0.28, 0.08); }
    line(p, 4, T.HATCH, at([[-1.9, 0.35], [-0.2, 0.2], [1.6, -0.05]]), 0.07, 0.03);
  }
  if (v % 3 === 0) for (let i = 0; i < 3; i++) p.add(3, T.WHITE, oval(-1 + i * 1.3 + p.rng(), 0.8 + p.rng() * 0.3, 0.26, 0.2, 6));
}

export const SCATTER = [
  { id: "gondor-stuempfe", stage: 3, every: 13, scale: 0.85, up: 4.5, half: 3.6, shapes: [[3508, 1566, 30, 44], [3552, 1556, 34, 40], [3604, 1552, 42, 30], [3586, 1590, 46, 24]], variants: 12, draw: R.felled },
  { id: "gondor-pferde", stage: 2, every: 38, scale: 0.7, up: 5.4, half: 7, shapes: [[3850, 1625, 170, 62]], variants: 12, draw: horse },
  { id: "gondor-simbelmyne", stage: 4, every: 11, scale: 0.8, up: 1, half: 3, flat: true, shapes: [[3684, 1700, 46, 30], [3730, 1672, 34, 20]], variants: 8, draw: simbelmyne },
  { id: "gondor-findlinge", stage: 3, every: 26, scale: 0.8, up: 2.6, half: 4, shapes: [[3960, 1650, 90, 66], [3830, 1668, 80, 36]], variants: 8, draw: boulders },
  { id: "gondor-schilf", stage: 3, every: 14, scale: 0.8, up: 4.2, half: 5, shapes: [[3930, 1716, 70, 30], [4006, 1744, 46, 30], [4048, 1776, 26, 24]], variants: 10, draw: reeds },
  { id: "gondor-lorbeer", stage: 3, every: 17, scale: 0.8, up: 7.2, half: 2.5, shapes: [[4172, 1860, 26, 80], [4166, 1960, 36, 70], [4166, 1748, 18, 36]], variants: 12, draw: laurel },
  { id: "gondor-schafe", stage: 3, every: 24, scale: 0.95, up: 2.4, half: 5, shapes: [[3752, 1868, 62, 30], [3832, 1900, 56, 34]], variants: 12, draw: sheep },
  { id: "gondor-ziegen", stage: 3, every: 30, scale: 0.85, up: 3.6, half: 5, shapes: [[3380, 1912, 90, 34], [3290, 1885, 60, 28]], variants: 12, draw: goats },
  { id: "gondor-strandgut", shore: true, stage: 3, every: 22, scale: 0.85, up: 2.4, half: 4, shapes: [[3420, 2044, 100, 18], [3250, 2064, 60, 16]], variants: 10, draw: driftwood },
  { id: "gondor-moewen", on: "water", stage: 2, every: 24, scale: 0.9, up: 6, half: 5, shapes: [[3566, 2066, 44, 30], [3640, 2076, 60, 24], [3766, 2096, 70, 22], [3930, 2112, 46, 22]], variants: 10, draw: gulls },
];
