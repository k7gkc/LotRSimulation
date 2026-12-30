/**
 * Cair Andros als Körper (solid_cairandros.js): die lange Insel im Anduin, geformt wie ein Schiff. Im Norden steht ihr felsiger
 * Bug hoch gegen den Strom, nach Süden fällt der Rücken bis zum flachen Heck ab. Bäume stehen auf Bug und Heck, in der Mitte
 * eine schlichte Feste Gondors mit Landestegen an beiden Armen des Flusses.
 *
 * Drei Körper um denselben Punkt: buildAndrosIsle (Fels und Wiese), buildCairAndros (Feste, Stege, Boote), buildAndrosTrees.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, house, jetty, opening, ship, steps, tree, wallRun } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { WATER, banner, ease, gateHouse, gondorTower, headland, inside, mix } from "./solid_gondorsea.js";

export const ANDROS = [4130, 1809.5];
const YARD = 1.25; // Höhe des Hofs
const FOOT = [ // rund um die Insel [x, y, Fels]: der Bug spitz, das Heck flach
  [4.35, 0.6, 0.85], [4.15, 3.4, 0.6], [3.5, 6.0, 0.25], [2.6, 8.6, 0], [1.0, 10.1, 0], [-0.6, 9.4, 0], [-2.2, 7.4, 0], [-3.7, 4.9, 0.3], [-4.35, 2.4, 0.7], [-4.4, -1.0, 0.9], [-4.25, -4.4, 1], [-3.5, -7.2, 1],
  [-2.3, -9.6, 1], [-1.25, -11.6, 1], [-0.85, -12.1, 1], [-0.4, -11.6, 1], [0.9, -9.4, 1], [2.4, -7.0, 1], [3.6, -4.2, 1], [4.25, -1.6, 0.95]];
const WALL = [[-0.45, -5.2], [1.75, -4.1], [2.75, -1.2], [2.75, 2.0], [1.85, 4.1], [-2.0, 4.1], [-2.9, 2.0], [-2.9, -1.2], [-2.2, -4.1], [-0.45, -5.2]];
const top = (x, y) => { // der Rücken: hoch am Bug, eben im Hof, flach am Heck
  const bow = ease((-4.9 - y) / 3.4), stern = ease((y - 4.3) / 4.2), keel = Math.max(0, 1 - ((x + 0.5 + y * 0.03) / 3.2) ** 2);
  return mix(YARD, 0.42, stern) + bow * (1.35 + 0.75 * keel) + stern * 0.3 * keel;
};
const isle = (plain) => headland([0, 0], FOOT, top, { land: 2.0, cliff: 1.0, wild: 0.62, noise: noiseOf(dice(2901)), plain });

export function buildAndrosIsle(plain = false) {
  const b = new Solid(), rng = dice(77), rock = isle(plain);
  rock.draw(b, (x, y, z, rocky) => (inside(WALL, x, y) ? STUFF.WALL : rocky ? STUFF.ROCK : STUFF.GREEN));
  if (plain) return b;
  for (const [x, y, r] of [[-1.0, -12.9, 0.5], [-1.9, -12.2, 0.32], [0.2, -12.2, 0.36], [-0.5, -13.7, 0.26], [1.7, -9.6, 0.36], [-3.5, -9.0, 0.38], [4.0, -5.4, 0.3], [-4.9, -4.9, 0.34], [4.9, -1.6, 0.26], [-4.9, 1.2, 0.26]]) { boulder(b, [x, y, WATER - 0.25], r, rng); boulder(b, [x + r * 0.7, y - r * 0.5, WATER - 0.2], r * 0.5, rng); } // Klippen, an denen sich der Strom bricht
  for (const [x, y, r] of [[-0.9, -9.6, 0.3], [-1.6, -8.4, 0.24], [0.3, -8.2, 0.28], [1.6, 7.3, 0.18], [-1.3, 6.9, 0.2]]) boulder(b, [x, y, rock.level(x, y)], r, rng);
  return b;
}

export function buildCairAndros(plain = false) {
  const b = new Solid(), S = STUFF.STONE, HALF = Math.PI / 2;
  // Ringmauer, vorn spitz wie der Bug. Tore zu beiden Armen und nach Süden
  const at = (list) => list.map(([x, y]) => [x, y, YARD]), wide = 0.52;
  const from = (n) => WALL.slice(1, n + 1).reduce((s, [x, y], i) => s + Math.hypot(x - WALL[i][0], y - WALL[i][1]), 0), east = from(2) + 1.7, south = from(4) + 1.95, west = from(6) + 1.5;
  wallRun(b, at(WALL), { high: 0.85, thick: 0.3, sink: 0.9, gaps: [east, south, west].map((s) => [s - wide, s + wide]), plain });
  for (const [x, y] of WALL.slice(1, -1)) if (!plain || Math.abs(y) > 2) gondorTower(b, [x, y, YARD], 0.46, 1.35, { sides: 4, turn: Math.atan2(y, x), sink: 1.2, band: false, lights: [[Math.atan2(y, x), 0.8]], plain });
  gondorTower(b, [WALL[0][0], WALL[0][1] + 0.1, YARD], 0.6, 1.9, { sides: 12, sink: 1.0, lights: [[-HALF, 1.2], [HALF, 1.1]], plain });
  gateHouse(b, [2.75, 0.5, YARD], 0, { wide: 0.5, high: 0.95, r: 0.3, tall: 1.25, deep: 0.6, plain }); gateHouse(b, [-2.9, 0.5, YARD], Math.PI, { wide: 0.5, high: 0.95, r: 0.3, tall: 1.25, deep: 0.6, plain }); gateHouse(b, [-0.1, 4.1, YARD], HALF, { wide: 0.56, high: 1.05, r: 0.34, tall: 1.4, deep: 0.65, plain });
  // Bergfried: breit und schlicht, zum Bug hin
  gondorTower(b, [-0.2, -2.35, YARD], 1.25, 2.9, { sides: 4, turn: HALF, sink: 0.2, lights: [[HALF, 1.0], [HALF, 1.95], [0, 1.5], [Math.PI, 1.5], [-HALF, 1.9]], plain });
  gondorTower(b, [0.42, -2.9, YARD + 2.95], 0.42, 1.0, { sides: 4, turn: HALF, sink: 0.05, band: false, plain });
  if (!plain) opening(b, frameAt([-0.2, -2.35, YARD], HALF), 0, 0.97, 0, 0.34, 0.6, { shape: "bogen" });
  banner(b, [0.42, -2.9, YARD + 3.95], 1.15, 0.4, STUFF.DARK, 0.8);
  // Unterkünfte und Stall im Hof
  for (const [x, y, a, w, d, h] of [[1.75, -1.75, Math.PI, 1.6, 0.75, 0.6], [-1.85, 2.45, 0, 1.7, 0.8, 0.6], [1.55, 2.5, Math.PI, 1.6, 0.8, 0.6], [-2.0, -1.7, 0, 1.3, 0.7, 0.55], [-0.95, 1.7, 0, 1.15, 0.62, 0.48], [0.6, 1.75, Math.PI, 1.1, 0.62, 0.46]]) house(b, [x, y, YARD], a, w, d, h, { roof: 0.42, wall: S, windows: 4, sink: 0.3, plain });
  if (!plain) { // Brunnen, Holz und Fässer
    const rng = dice(6); b.loft([[0.26, 0], [0.26, 0.2], [0.17, 0.2], [0.17, 0.05]].map(([r, z]) => ring(9, r, YARD + z, { cx: 0.9, cy: -0.35 })), { stuff: S, edge: EDGE.NONE }).cap(ring(9, 0.17, YARD + 0.05, { cx: 0.9, cy: -0.35 }), STUFF.DARK);
    for (const [x, y] of [[-1.2, -0.4], [-1.4, -0.55], [2.1, 1.2], [-0.2, 2.6], [-0.35, 2.75], [1.1, -3.3], [-1.6, -2.9]]) b.box([x, y, YARD], rng() * 3, 0.18, 0.16 + rng() * 0.12, 0.16, { stuff: STUFF.ROCK, edge: EDGE.ALL });
  }
  // Treppen in den Fels gehauen, Stege, Boote
  for (const k of [1, -1]) {
    const x0 = k > 0 ? 3.15 : -3.3, x1 = k > 0 ? 4.35 : -4.5, y = 0.5;
    steps(b, [x1, y, -0.15], [x0, y, YARD + 0.02], 0.6, { n: 8, stuff: S, plain });
    b.box([x1 + k * 0.2, y, -0.95], 0, 1.0, 0.7, 0.8, { stuff: S, edge: EDGE.NONE });
    jetty(b, [x1 + k * 0.3, y, -0.12], [x1 + k * 1.55, y, -0.12], { wide: 0.5, low: -0.95, plain });
    jetty(b, [x1 + k * 1.45, y - 0.9, -0.12], [x1 + k * 1.45, y + 1.1, -0.12], { wide: 0.42, low: -0.95, plain });
  }
  const first = b.data.length;
  ship(b, [6.5, 0.6], HALF, 1.7, { mast: 1.6 }); if (!plain) { ship(b, [5.35, 1.45], 1.45, 0.95); ship(b, [-5.4, -0.45], 1.65, 0.95); ship(b, [-6.5, 0.9], HALF, 1.0); }
  for (let o = first; o < b.data.length; o += STRIDE) b.data[o + 2] += WATER;
  return b;
}

export function buildAndrosTrees(plain = false) {
  const b = new Solid(), rng = dice(18), { level } = isle(plain), list = [];
  for (let i = 0; i < 400 && list.length < 26; i++) { // auf dem Rücken, nie am Rand der Klippe
    const stern = list.length % 5 < 3, y = stern ? 4.9 + rng() * 3.9 : -10 + rng() * 4.4, half = stern ? 2.3 * (1 - (y - 4.9) / 6.4) : 0.35 + (y + 10) * 0.42, x = (stern ? 0.2 : -0.55) + (rng() * 2 - 1) * half;
    if (Math.abs(x + 0.1) < 0.42 && y < 6.6 && stern) continue; // Weg vom Südtor
    if (list.every(([p, q]) => Math.hypot(p - x, q - y) > 0.62)) list.push([x, y, 0.72 + rng() * 0.4]);
  }
  list.forEach(([x, y, h], i) => { if (!plain || i % 2) tree(b, [x, y, level(x, y) - 0.03], h, rng, { plain: plain || i % 3 > 0 }); });
  return b;
}
