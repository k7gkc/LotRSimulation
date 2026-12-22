/** Streu-Elemente: was in einer Gegend am Boden wächst und lebt. */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { line, oval, shape, tufts } from "../../hires_kit.js";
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

/** Schafe in Lamedon, in kleinen Trupps. */
function sheep(p, v) {
  const one = (x, y, s, graze) => {
    p.group();
    for (const d of [-0.7, -0.35, 0.45, 0.75]) line(p, 0, T.BARK_D, [[x + d * s, y - 0.7], [x + d * s, y]], 0.2);
    shape(p, 1, T.WHITE_D, blob(x, y - 1.2, 1.25, 0.75, 9, p.rng, 0.16), 0.1);
    p.add(2, T.SHADOW, chaikin([[x - 0.8, y - 0.8], [x + 0.9, y - 1], [x + 0.5, y - 0.55], [x - 0.6, y - 0.55]], 1));
    const hx = x + s * 1.35, hy = graze ? y - 0.5 : y - 1.8;
    shape(p, 3, T.BARK, oval(hx, hy, 0.42, 0.36, 8), 0.08);
  };
  const s = v % 2 ? 1 : -1;
  one(0, 0, s, v % 3 === 0);
  if (v % 3) one(-3 * s, 0.7, s, v % 3 === 1);
  if (v % 4 === 1) one(1.4 * s, 1.6, -s, true);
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

export const SCATTER = [
  { id: "gondor-stuempfe", stage: 3, every: 13, scale: 0.85, up: 4.5, half: 3.6, shapes: [[3508, 1566, 30, 44], [3552, 1556, 34, 40], [3604, 1552, 42, 30], [3586, 1590, 46, 24]], variants: 12, draw: R.felled },
  { id: "gondor-pferde", stage: 2, every: 38, scale: 0.7, up: 5.4, half: 7, shapes: [[3850, 1625, 170, 62]], variants: 12, draw: horse },
  { id: "gondor-simbelmyne", stage: 4, every: 11, scale: 0.8, up: 1, half: 3, flat: true, shapes: [[3684, 1700, 46, 30], [3730, 1672, 34, 20]], variants: 8, draw: simbelmyne },
  { id: "gondor-findlinge", stage: 3, every: 26, scale: 0.8, up: 2.6, half: 4, shapes: [[3960, 1650, 90, 66], [3830, 1668, 80, 36]], variants: 8, draw: boulders },
  { id: "gondor-schilf", stage: 3, every: 14, scale: 0.8, up: 4.2, half: 5, shapes: [[3930, 1716, 70, 30], [4006, 1744, 46, 30], [4048, 1776, 26, 24]], variants: 10, draw: reeds },
  { id: "gondor-lorbeer", stage: 3, every: 17, scale: 0.8, up: 7.2, half: 2.5, shapes: [[4172, 1860, 26, 80], [4166, 1960, 36, 70], [4166, 1748, 18, 36]], variants: 12, draw: laurel },
  { id: "gondor-schafe", stage: 3, every: 24, scale: 0.75, up: 2.4, half: 5, shapes: [[3752, 1868, 62, 30], [3832, 1900, 56, 34]], variants: 12, draw: sheep },
  { id: "gondor-moewen", stage: 2, every: 24, scale: 0.9, up: 6, half: 5, shapes: [[3566, 2066, 44, 30], [3640, 2076, 60, 24], [3766, 2096, 70, 22], [3930, 2112, 46, 22]], variants: 10, draw: gulls },
];
