/**
 * Linhir als Körper (solid_linhir.js): kleine Stadt am Kopf der Trichtermündung, wo Gilrain und Serni zusammen ins Meer gehen. Am Kai
 * stehen drei Lagerhäuser, daneben führt die Furt durchs flache Wasser: eine Reihe Trittsteine, eine Fahrspur, Pegelpfosten. Über der
 * Furt wacht ein stämmiger Turm, sonst ist die Mauer niedrig.
 *
 * buildLinhirFord (Kies und Wasser), buildLinhir, buildLinhirTrees.
 */

import { EDGE, STRIDE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, frameAt, house, opening, ship, tower, tree, wallRun } from "./solid_parts.js";
import { ribbon } from "./solid_slope.js";
import { WATER, banner, inside, seaQuay, toLine } from "./solid_gondorsea.js";
import { riffle, spill, stepStone } from "./solid_fords.js";
import { lift, pave } from "./solid_southparts.js";

const GROUND = 0.1, QUAY = 0.2, SOUTH = Math.PI / 2;
const FRONT = [[-4.5, 4.55], [-3.0, 4.05], [-1.7, 3.85], [-0.7, 4.1]], WALL = [[-4.5, 3.9], [-4.6, 0.7], [-3.1, -2.4], [0, -3.7], [3.0, -2.5], [4.2, 0.1], [3.7, 1.5], [1.75, 2.1], [-0.4, 3.2]];
const FORDGATE = [1.75, 2.0], NORTHGATE = [-1.55, -3.05], STREETS = [[FORDGATE, [1.2, 0.9], [0.1, 0.1], [-0.9, -1.2], NORTHGATE], [[0.1, 0.1], [-1.6, 0.7], [-3.9, 1.0]]];
const FORD = [[-1.7, 4.95], [-0.4, 4.3], [0.8, 3.65], [2.0, 3.0], [3.6, 2.6], [5.2, 2.3]];

export function buildLinhirFord(plain = false) {
  const b = new Solid();
  spill(b, [2.1, 3.35], (a) => 2.15 + 0.7 * Math.cos(2 * (a + 0.32)) + 0.12 * Math.sin(5 * a), { high: 0.05, sink: 0.01, n: plain ? 10 : 28 });
  spill(b, [0.75, 5.35], (a) => 1.35 + 0.35 * Math.cos(2 * (a + 0.4)) + 0.12 * Math.sin(5 * a + 1), { high: 0.05, sink: 0.01, n: plain ? 9 : 24 });
  ribbon(b, [[2.2, 4.3, 0.055], [2.15, 5.0, 0.05], [1.9, 5.7, 0.03], [1.5, 6.3, 0.01]], 0.5, { stuff: STUFF.GREEN });
  riffle(b, FORD, (t, side) => 0.3 + 0.5 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) - 0.02 * t + 0.05 * Math.sin(t * 11 + side * 2) * Math.sin(Math.PI * t), { z: 0.075, n: plain ? 6 : 22, deep: 0.6, swing: 0.6, plain, foamy: (t) => (Math.abs(t - 0.52) < 0.07 ? 0.16 : 0.03) });
  return b;
}

export function buildLinhir(plain = false) {
  const b = new Solid(), rng = dice(612), S = STUFF.STONE;
  pave(b, [[-4.5, 3.9], ...WALL.slice(1), [-0.7, 3.9], [-1.7, 3.8], [-3.0, 4.0]], GROUND, { step: plain ? 1.2 : 0.6 });
  seaQuay(b, FRONT, { side: 1, wide: 0.85, high: QUAY, step: 0.7, plain });
  // Niedrige Mauer, an Furt und Nordweg unterbrochen
  const n1 = Math.hypot(-1.55 + 3.1, -3.05 + 2.4); wallRun(b, WALL.slice(0, 3), { high: 0.52, thick: 0.24, plain }); wallRun(b, WALL.slice(2, 4), { high: 0.52, thick: 0.24, gaps: [[n1 - 0.38, n1 + 0.38]], plain }); wallRun(b, WALL.slice(3, 7), { high: 0.52, thick: 0.24, plain });
  wallRun(b, [WALL[6], [2.3, 1.95]], { high: 0.52, thick: 0.24, plain }); wallRun(b, [[1.2, 2.35], WALL[8]], { high: 0.52, thick: 0.24, plain });
  for (const [x, y] of [WALL[0], WALL[2], WALL[3], WALL[4], WALL[6]]) tower(b, [x, y, 0], 0.36, 0.95, { n: plain ? 6 : 10, plain });
  if (!plain) for (const s of [-1, 1]) tower(b, [NORTHGATE[0] + s * 0.42, NORTHGATE[1] - s * 0.17, 0], 0.24, 0.85, { n: plain ? 5 : 8, plain });
  // Wachturm an der Furt, viereckig und stämmig, mit Torbogen daneben
  const at = frameAt([2.7, 1.55, 0], SOUTH - 0.3), cut = (k, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(u * k, v * k, h));
  b.loft([cut(0.62, -0.2), cut(0.58, 0.4), cut(0.52, 0.45), cut(0.48, 2.15), cut(0.58, 2.28), cut(0.58, 2.42)], { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(cut(0.58, 2.42), STUFF.WALL);
  if (!plain) for (let k = 0; k < 4; k++) { const a = SOUTH - 0.3 + (k * TAU) / 4, f = frameAt([2.7, 1.55, 0], a); for (const u of [-0.45, 0, 0.45]) b.box(f(u, 0.51, 2.42), a, 0.2, 0.13, 0.17, { stuff: S, edge: EDGE.NONE }); opening(b, f, 0, 0.5, 1.45, 0.15, 0.36, { shape: "bogen", stuff: STUFF.WINDOW }); if (k === 0) opening(b, f, 0, 0.55, 0.4, 0.2, 0.3, { shape: "bogen" }); }
  b.box([1.72, 2.16, 0], SOUTH - 0.42, 1.15, 0.42, 1.0, { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL });
  for (const s of [0, 1]) opening(b, frameAt([1.72, 2.16, 0], SOUTH - 0.42 + s * Math.PI), 0, 0.21, 0, 0.6, 0.78, { shape: "bogen" });
  banner(b, [2.7, 1.55, 2.4], 0.85, 0.5, STUFF.ROOF, 0.6);
  // Straßen und die Fahrspur durch die Furt
  STREETS.forEach((l, i) => { if (!plain || !i) ribbon(b, l.map(([x, y]) => [x, y, GROUND + 0.02]), i ? 0.36 : 0.5, { stuff: STUFF.WALL }); });
  const dry = b.data.length; for (let i = 0; i < (plain ? 0 : 10); i++) { const t = i / 9; stepStone(b, [1.35 + 0.15 * Math.sin(i * 2.1), 2.75 + t * 2.1], 0.15 + 0.03 * Math.sin(i * 3), 0.13, rng, { turn: 0.2, plain }); }
  for (let o = dry; o < b.data.length; o += STRIDE) b.data[o + 2] = Math.max(b.data[o + 2], 0.03); // unter Wasser ist nichts zu sehen
  if (!plain) for (const [x, y] of [[2.75, 2.75], [2.95, 3.6], [2.8, 4.4]]) b.box([x, y, -0.1], 0.3, 0.09, 0.09, 0.85, { stuff: STUFF.ROCK, edge: EDGE.NONE }).box([x, y, 0.62], 0.3, 0.11, 0.11, 0.1, { stuff: S, edge: EDGE.NONE });
  // Lagerhäuser am Kai, Giebel zum Wasser
  for (const [x, y, w, d, h] of [[-3.75, 2.85, 0.95, 1.6, 0.68], [-2.6, 2.6, 1.0, 1.6, 0.76], [-1.42, 2.55, 0.92, 1.45, 0.66]]) {
    const a = SOUTH + 0.24, f = frameAt([x, y, GROUND + 0.06], a); house(b, [x, y, GROUND], a, w, d, h, { gable: true, roof: w * 0.56, wall: S, chimney: false, door: false, windows: 0, plain });
    if (!plain) { opening(b, f, 0, d / 2, 0, w * 0.4, h * 0.66, { shape: "bogen" }); opening(b, f, 0, d / 2, h * 0.92, 0.16, 0.2); b.beam(f(0, d / 2 - 0.05, h * 1.36), f(0, d / 2 + 0.24, h * 1.36), 0.05, 0.05, STUFF.ROCK); }
  }
  // Halle der Schiffer und die Häuser an den Gassen
  house(b, [1.75, -1.35, GROUND], SOUTH + 0.5, 1.5, 0.95, 0.72, { roof: 0.62, wall: S, windows: 4, plain });
  for (let j = 0; j < 9; j++) for (let i = 0; i < 11; i++) {
    const x = -4.4 + i * 0.94 + (j % 2) * 0.42 + (rng() - 0.5) * 0.14, y = -3.3 + j * 0.86 + (rng() - 0.5) * 0.14, w = 0.66 + rng() * 0.16, d = 0.54 + rng() * 0.1, h = 0.42 + rng() * 0.18, pick = rng();
    if (!inside(WALL, x, y) || y > 1.65 || toLine([...WALL, WALL[0]], x, y) < 0.56 || STREETS.some((l) => toLine(l, x, y) < 0.47) || Math.hypot(x - 1.75, y + 1.35) < 1.2 || Math.hypot(x - 2.7, y - 1.55) < 1.0 || (plain && pick > 0.5)) continue;
    house(b, [x, y, GROUND], SOUTH + (j % 2 ? 0.1 : Math.PI + 0.1) + (rng() - 0.5) * 0.2, w, d, h, { roof: 0.36 + rng() * 0.1, wall: pick < 0.3 ? S : STUFF.WALL, windows: pick > 0.4 ? 2 : 1, chimney: pick > 0.35, plain });
  }
  // Boote am Kai, Netze und Fässer
  for (const [x, y, a, l, o] of [[-3.3, 4.75, -0.28, 1.5, { mast: 1.5 }], [-1.5, 4.5, 0.1, 1.0, {}], [-4.6, 5.35, -0.4, 1.1, { mast: 1.2 }]].slice(0, plain ? 1 : 3)) { const first = b.data.length; ship(b, [x, y], a, l, o); lift(b, first, WATER); }
  if (!plain) for (let i = 0; i < 6; i++) { const x = [-3.35, -3.2, -2.05, -1.9, -1.98, -0.8][i]; b.box([x, 3.72 - (x + 4) * 0.13 + (i % 3) * 0.12, QUAY], rng() * 3, 0.12, 0.16, 0.13, { stuff: STUFF.ROCK, edge: EDGE.ALL }); }
  return b;
}

export function buildLinhirTrees(plain = false) {
  const b = new Solid(), rng = dice(33);
  for (const [x, y, h] of [[-5.3, 1.9, 0.9], [-5.0, -1.4, 1.0], [4.6, -1.7, 0.95], [5.1, 0.7, 0.85], [1.6, -4.3, 1.0], [-3.3, -3.6, 0.85], [3.6, 4.3, 0.8], [0.7, 5.4, 0.85], [-2.7, 0.2, 0.7], [0.75, -2.6, 0.7]].slice(0, plain ? 2 : 10)) tree(b, [x, y, 0], h, rng, { plain: true });
  return b;
}
