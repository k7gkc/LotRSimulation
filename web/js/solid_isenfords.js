/**
 * Die Furten des Isen als Körper (solid_isenfords.js): Der Fluss wird breit und flach, teilt sich an einer langen Kiesinsel und an kleineren
 * Bänken. Trittsteine führen hinüber, an den Ufern liegen alte Erdwälle, daneben die grünen Hügel früherer Kämpfe. Die Straße und ein
 * Streifen von gut anderthalb Einheiten zu beiden Seiten bleiben frei: Hier zieht Isengarts Heer durch (Tag 163, armies.js).
 *
 * Drei Körper um denselben Punkt: buildIsenBed (Kies und Wasser), buildIsenFords (Wälle, Steine, Hügel), buildIsenGraves (die Gräber
 * der Gefallenen auf der Insel mit dem Ring aus Speeren, erst nach der Schlacht).
 */

import { STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, tree } from "./solid_parts.js";
import { boulder, smooth } from "./solid_slope.js";
import { barrow, gravelBar, gravelShore, rampart, reeds, riffle, spear, standingStone, stepStone, thicket } from "./solid_fords.js";

const RIVER = [[0.02, -5.2], [-0.2, -3.9], [-0.2, -2.5], [-0.06, -1.0], [0.06, 0.4], [0.0, 2.0], [-0.34, 3.6], [-0.85, 5.0]]; // Lauf des Isen
const EAST = [0.31, 0.46, 0.92, 1.42, 1.3, 1.34, 0.5, 0.27].map((w) => [w]), WEST = [0.25, 0.4, 1.12, 1.35, 1.72, 0.95, 0.62, 0.28].map((w) => [w]); // halbe Breite an den Punkten von RIVER
const half = (t, side) => smooth(side < 0 ? EAST : WEST, Math.min(0.9999, t) * 7)[0] * (1 + 0.1 * Math.sin(t * 27 + side) + 0.07 * Math.sin(t * 52 + side * 2));
const bank = (side) => (t) => (0.16 + 0.8 * Math.sin(Math.PI * t) ** 1.3) * (1 + 0.38 * Math.sin(t * 19 + side * 2.2) + 0.22 * Math.sin(t * 41 + side));

export function buildIsenBed(plain = false) {
  const b = new Solid(), rng = dice(25), n = plain ? 10 : 34;
  for (const side of [-1, 1]) gravelShore(b, RIVER, half, side, bank(side), { n });
  riffle(b, RIVER, half, { z: 0.06, n, plain, foamy: (t, s) => (t > 0.3 && t < 0.78 ? 0.13 * (1 - Math.abs(s)) : 0) });
  // Die lange Insel, dazu Bänke, die eben aus dem Wasser schauen
  gravelBar(b, [-0.02, -1.15], 1.85, 0.52, 1.66, rng, { z: 0.06, n: 30, high: 0.07, plain });
  for (const [x, y, l, w, a] of [[0.5, 1.85, 0.95, 0.27, 1.8], [-0.72, 1.3, 0.5, 0.18, 1.4]]) if (!plain || l > 0.6) gravelBar(b, [x, y], l, w, a, rng, { z: 0.06, n: 18, plain });
  return b;
}

export function buildIsenFords(plain = false) {
  const b = new Solid(), rng = dice(3019);
  // Erdwälle: vier ungleiche Stücke zu beiden Seiten der Zugänge, vom Regen niedrig gewaschen
  const works = [[[[-5.0, -1.45], [-4.1, -2.15], [-3.0, -2.25], [-2.2, -1.85]], 0.62], [[[-4.75, 2.55], [-4.05, 3.0], [-3.2, 3.05], [-2.35, 2.75]], 0.5], [[[2.0, -2.15], [2.9, -2.35], [3.85, -2.05], [4.7, -1.35]], 0.58], [[[1.95, 2.95], [2.65, 3.4], [3.4, 3.55], [4.1, 3.3]], 0.44]];
  works.forEach(([line, high], k) => rampart(b, line, { high, wide: 1.35 + 0.15 * (k % 2), n: 11, dip: (t) => 0.78 + 0.16 * Math.sin(t * 13 + k * 2) + 0.1 * Math.sin(t * 29 + k), plain }));
  if (!plain) works.forEach(([line, high], k) => { // Reste der Pfahlwand auf der Krone
    for (let i = 0; i < 16; i++) { const t = 0.16 + i * 0.045, f = t * 3, j = Math.min(2, Math.floor(f)), [p, q] = [line[j], line[j + 1]]; if (rng() < 0.42) standingStone(b, [p[0] + (q[0] - p[0]) * (f - j), p[1] + (q[1] - p[1]) * (f - j), high * 0.66], k + rng(), 0.08, 0.14 + rng() * 0.26, { deep: 0.08, lean: (rng() - 0.5) * 0.6, tip: 0.3, stuff: STUFF.ROCK, plain: true }); }
  });
  // Trittsteine: zwei lockere Reihen neben der Straße durch beide Arme
  for (const [x, y, r] of [[-1.72, 0.18, 0.2], [-1.36, 0.02, 0.23], [-0.98, -0.06, 0.2], [-0.64, -0.12, 0.17], [0.62, -0.42, 0.18], [0.98, -0.36, 0.22], [1.36, -0.3, 0.2], [-1.5, 0.98, 0.17], [-1.1, 0.86, 0.19], [-0.74, 0.8, 0.16], [0.7, 0.62, 0.16], [1.08, 0.66, 0.19], [1.5, 0.8, 0.18]]) if (!plain || r > 0.17) stepStone(b, [x, y], r, 0.15 + rng() * 0.03, rng, { turn: rng() * 0.6 - 0.3, plain });
  // Zwei alte Hügel am Ostufer, längst grün
  barrow(b, [2.0, -3.95], 0.95, 0.44, { plain }); barrow(b, [3.4, -3.75], 0.75, 0.32, { plain });
  // Findlinge am Rand der Furt, Wegstein der Mark am Westufer
  for (const [x, y, r] of [[-1.7, -2.0, 0.24], [1.75, -1.3, 0.2], [1.75, 2.3, 0.26], [-1.6, 2.4, 0.2], [0.55, -3.1, 0.16], [-0.95, 3.5, 0.17]]) if (!plain || r > 0.21) boulder(b, [x, y, 0], r, rng, STUFF.STONE);
  standingStone(b, [-2.45, -1.0], 0.5, 0.34, 0.95, { lean: 0.06, plain });
  if (!plain) for (const [x, y] of [[-0.85, -3.3], [0.45, -3.7], [-1.35, 3.2], [0.75, 3.3]]) reeds(b, [x, y], 0.4, rng, { n: 5 });
  // Bäume und Weidengebüsch: hohe schmale, breite niedrige, in zwei Tönen
  tree(b, [-3.0, -3.5], 0.98, rng, { stuff: STUFF.ROOF, plain }); tree(b, [1.75, 4.5], 0.74, rng, { stuff: STUFF.WALL, plain });
  for (const [x, y, r, tall, lobes, tone] of [[-1.75, -3.35, 0.3, 1.5, 2, 1], [-3.75, -3.2, 0.2, 0.8, 3, 1], [1.35, -4.0, 0.24, 1.0, 3, 0], [1.0, 4.15, 0.18, 1.7, 1, 0], [-1.95, 3.75, 0.27, 0.75, 3, 0], [4.65, -2.75, 0.2, 1.2, 2, 1], [0.05, -2.75, 0.12, 0.9, 2, 1]]) if (!plain || r > 0.25) thicket(b, [x, y], r, rng, { tall, lobes, stuff: tone ? STUFF.WALL : STUFF.ROOF, plain });
  return b;
}

export function buildIsenGraves(plain = false) {
  const b = new Solid(), rng = dice(163);
  // Auf der Insel der größere Hügel, umsteckt mit Speeren, am Ufer die kleineren
  const ringed = (x, y, r, h, n, flag) => {
    barrow(b, [x, y, 0.05], r, h, { plain });
    for (let i = 0; i < n; i++) if (!plain || i % 3 === 0) { const a = (i / n) * TAU + 0.3, q = r * 0.93; spear(b, [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.92, 0.04], 0.62 + rng() * 0.12, a + (rng() - 0.5), 0.05 + rng() * 0.08, { flag: flag && i % 4 === (plain ? 3 : 1) ? 0.26 : 0, plain }); }
  };
  ringed(-0.05, -1.95, 0.5, 0.4, 11, true);
  ringed(-2.3, 4.5, 0.6, 0.36, 9, false);
  ringed(-3.2, 4.1, 0.46, 0.27, 6, false);
  return b;
}
