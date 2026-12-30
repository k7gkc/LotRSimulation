/**
 * Dol Amroth als Körper (solid_dolamroth.js): Burg des Fürsten auf der Landzunge über der Bucht von Belfalas. Der Fels wächst von
 * Südosten sanft aus der Wiese und fällt im Westen und Norden steil ins Meer. Oben auf der Klippe die Hochburg mit der Halle des
 * Fürsten und dem Seeturm, darunter die Unterstadt, in der Bucht östlich davon der kleine Hafen mit dem Schwanenschiff.
 *
 * Vier Körper um denselben Punkt: buildAmrothRock (Fels und Wiese), buildDolAmroth (Bauten), buildAmrothTrees, buildAmrothShips.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, house, opening, ship, tree, wallRun } from "./solid_parts.js";
import { boulder, noiseOf, ribbon } from "./solid_slope.js";
import { thicket } from "./solid_fords.js";
import { lean } from "./solid_lean.js";
import { WATER, afloat, banner, ease, gateHouse, gondorTower, headland, inside, mix, pier, seaQuay, swanShip } from "./solid_gondorsea.js";

export const AMROTH = [3612.5, 2043];
const HIGH = [-1.3, -0.6], RIM = 2.75, UP = 4.2, LOW = 2.1; // Hochburg: Mitte, Halbmesser, Höhe. LOW: Höhe der Unterstadt
const FOOT = [ // rund um den Fels [x, y, See]
  [6.2, -0.4, 0], [9.0, 2.0, 0], [11.9, 5.6, 0], [10.0, 9.4, 0], [6.4, 11.6, 0], [2.6, 11.9, 0], [-0.4, 10.4, 0], [-1.9, 8.0, 0.12], [-2.7, 6.4, 0.5], [-3.4, 5.1, 0.85], [-4.4, 3.5, 1], [-5.4, 1.7, 1], [-5.95, -0.3, 1], [-5.6, -2.2, 1], [-4.4, -3.5, 1],
  [-2.2, -4.5, 1], [0.4, -4.9, 1], [2.8, -5.5, 1], [4.7, -5.9, 1], [5.9, -5.1, 0.9], [6.3, -3.6, 0.55], [6.1, -2.0, 0.1]];
const WALL = [[0.9, -3.35], [2.9, -3.75], [4.15, -2.7], [4.6, -0.75], [4.55, 1.5], [3.2, 3.6], [0.8, 4.5], [-1.5, 3.75], [-3.1, 1.9]]; // Mauer der Unterstadt, von der Hochburg im Norden rundum zur Hochburg im Westen
const GATE = [4.62, 0.4], KAI = [[5.95, -3.1], [6.6, -2.35], [7.5, -1.85], [9.1, -1.2], [10.6, -0.55], [12.3, 0.45]];
const far = (x, y) => Math.hypot(x - HIGH[0], y - HIGH[1]);
/** Die Unterstadt fällt nach Osten zum Hafen hin ab. */
const low = (x, y) => LOW - 0.75 * ease((x - 0.6) / 4.2);
const top = (x, y) => mix(low(x, y), UP, ease((RIM + 0.25 - far(x, y)) / 0.5)) + (UP - LOW - 0.5) * ease((-0.6 - x) / 1.2 + 0.5) * ease((far(x, y) - RIM) * 3) * ease((-0.4 - x - y * 0.4) / 1.6 + 0.5)
  + 0.75 * Math.exp(-((x - 5.6) ** 2 + (y - 5) ** 2) / 3); // zuletzt: nimmt die kleine Kuppe des Geländes südöstlich der Mauer auf
const land = (plain) => headland([-0.6, -0.2], FOOT, top, { land: 6.6, cliff: 0.95, noise: noiseOf(dice(3019)), plain });
const ROAD = [[4.7, 0.4], [5.4, 0.45], [6.2, 0.4], [7.0, 0.25], [7.8, 0.05], [8.6, 0.0]]; // vom Tor hinunter zum Hafen

export function buildAmrothRock(plain = false) {
  const b = new Solid(), rng = dice(31), rock = land(plain);
  rock.draw(b, (x, y, z, rocky) => (far(x, y) < RIM || inside(WALL.concat([HIGH]), x, y) ? STUFF.WALL : rocky ? STUFF.ROCK : STUFF.GREEN));
  ribbon(b, ROAD.map(([x, y]) => [x, y, Math.max(rock.level(x, y), 0.02) + 0.05]), 0.55, { stuff: STUFF.WALL });
  if (plain) return lean(b);
  for (const [x, y, r] of [[-5.9, 1.9, 0.42], [-6.5, 0.4, 0.3], [-6.2, -2.7, 0.5], [-6.8, -1.9, 0.26], [-4.6, -4.4, 0.36], [-1.4, -5.3, 0.4], [1.6, -5.7, 0.3], [4.4, -6.5, 0.34], [-4.4, 4.7, 0.36], [-3.4, 6.2, 0.4]]) { // Klippen in der Brandung
    boulder(b, [x, y, WATER - 0.25], r, rng); boulder(b, [x + r * 0.8, y + (rng() - 0.5) * r, WATER - 0.2], r * 0.55, rng); }
  for (const [x, y, r] of [[1.0, 6.5, 0.24], [5.4, 5.4, 0.2], [6.3, 3.3, 0.17], [-1.0, 5.6, 0.26], [3.4, 5.6, 0.15]]) boulder(b, [x, y, rock.level(x, y)], r, rng);
  return lean(b);
}

export function buildDolAmroth(plain = false) {
  const b = new Solid(), { level } = land(plain), S = STUFF.STONE, E = plain ? EDGE.NONE : EDGE.ENDS;
  // Hochburg: Ringmauer auf der Klippe
  const n = plain ? 12 : 20, rim = (r, z) => ring(n, r, z, { cx: HIGH[0], cy: HIGH[1] });
  b.loft([rim(RIM + 0.36, LOW + 0.1), rim(RIM + 0.2, UP - 0.3), rim(RIM + 0.17, UP + 0.42)], { stuff: S, edge: EDGE.NONE }).loft([rim(RIM + 0.26, UP + 0.26), rim(RIM + 0.26, UP + 0.45), rim(RIM - 0.06, UP + 0.45), rim(RIM - 0.06, UP - 0.1)], { stuff: S, edge: E });
  if (!plain) for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; b.box([HIGH[0] + Math.cos(a) * (RIM + 0.17), HIGH[1] + Math.sin(a) * (RIM + 0.17), UP + 0.43], a, 0.2, 0.13, 0.15, { stuff: S, edge: EDGE.NONE }); }
  const on = (a, r) => [HIGH[0] + Math.cos(a) * r, HIGH[1] + Math.sin(a) * r];
  for (const [a, r, h] of [[-1.25, 0.46, 1.5], [-0.35, 0.5, 1.75], [1.45, 0.48, 1.55], [2.45, 0.42, 1.4]]) gondorTower(b, [...on(a, RIM + 0.1), UP], r, h, { sink: 1.5, lights: [[a, h * 0.6]], plain });
  // Seeturm an der äußersten Klippe, seine Lampe brennt für die Schiffe
  gondorTower(b, [...on(-2.85, RIM - 0.05), UP - 0.2], 0.66, 4.3, { sink: 1.6, sides: 14, cap: "laterne", helm: 1.25, lights: [[3.4, 1.4], [3.0, 2.7], [1.5, 2.0], [0.1, 1.5], [0.1, 3.0], [-1.6, 2.4]], plain });
  // Halle des Fürsten mit Querbau, eckiger Bergfried
  const hall = [HIGH[0] + 0.15, HIGH[1] + 0.25, UP];
  house(b, hall, Math.PI / 2, 2.7, 1.25, 1.15, { roof: 0.72, wall: S, chimney: false, door: false, windows: 0, plain });
  house(b, [hall[0] - 0.1, hall[1] + 0.55, UP], Math.PI / 2, 0.95, 1.1, 1.2, { roof: 0.62, gable: true, wall: S, chimney: false, door: false, windows: 0, plain });
  gondorTower(b, [HIGH[0] + 0.95, HIGH[1] - 1.05, UP], 0.7, 3.0, { sides: 4, turn: 0, lights: [[0, 2.1], [Math.PI / 2, 2.2], [-Math.PI / 2, 1.9], [0, 1.1], [Math.PI, 2.2]], plain });
  if (!plain) {
    const front = frameAt([hall[0], hall[1], UP + 0.06], Math.PI / 2), back = frameAt([hall[0], hall[1], UP + 0.06], -Math.PI / 2);
    for (const u of [-1.08, -0.72, 0.72, 1.08]) opening(b, front, u, 0.625, 0.3, 0.17, 0.6, { shape: "bogen", stuff: STUFF.WINDOW });
    for (const u of [-1.0, -0.5, 0, 0.5, 1.0]) opening(b, back, u, 0.625, 0.3, 0.17, 0.6, { shape: "bogen", stuff: STUFF.WINDOW });
    opening(b, front, 0.1, 1.1, 0, 0.34, 0.62, { shape: "bogen" }); opening(b, front, 0.1, 1.1, 0.82, 0.24, 0.24, { shape: "rund", stuff: STUFF.WINDOW });
  }
  banner(b, [HIGH[0] + 0.95, HIGH[1] - 1.05, UP + 3.1], 1.05, 0.35, STUFF.ROOF, 0.85);
  // Aufgang von der Unterstadt zum Tor der Hochburg
  const up = 0.62, foot = on(up, RIM + 1.75), head = on(up, RIM + 0.1), run = Array.from({ length: plain ? 3 : 8 }, (_, i, l) => i / 8);
  b.loft([[foot, LOW - 0.1], [head, UP - 0.02]].map(([[x, y], z]) => [[-0.34, -1.2], [0.34, -1.2], [0.34, 0], [-0.34, 0]].map(([u, h]) => [x - Math.sin(up) * u, y + Math.cos(up) * u, Math.min(z, z + h)])), { stuff: S, edge: EDGE.NONE });
  if (!plain) for (const t of run) { const r = RIM + 1.72 - t * 1.6; b.box([...on(up, r), LOW - 0.1], up, 0.6, 0.2, 0.12 + t * (UP - LOW), { stuff: STUFF.WALL, edge: EDGE.NONE }); }
  gateHouse(b, [...on(up, RIM + 0.12), UP], up, { wide: 0.5, high: 0.85, r: 0.27, tall: 1.2, deep: 0.5, plain });
  // Unterstadt: Mauer mit Türmen, Tor nach Osten zum Hafen
  const line = WALL.map(([x, y]) => [x, y, low(x, y)]), along = [0]; for (let i = 1; i < WALL.length; i++) along.push(along[i - 1] + Math.hypot(WALL[i][0] - WALL[i - 1][0], WALL[i][1] - WALL[i - 1][1]));
  const gate = along[3] + 1.15;
  wallRun(b, line, { high: 0.72, thick: 0.26, sink: 1.1, gaps: [[gate - 0.5, gate + 0.5]], plain });
  for (const i of [1, 2, 3, 4, 5, 6, 7]) if (i !== 3 && !(plain && i % 2)) gondorTower(b, [...WALL[i], low(...WALL[i])], 0.4, 1.25, { sink: 1.1, band: false, lights: [[Math.atan2(WALL[i][1], WALL[i][0]), 0.75]], plain });
  gateHouse(b, [...GATE, low(...GATE)], 0, { wide: 0.6, high: 1.05, r: 0.38, tall: 1.55, deep: 0.75, plain });
  const homes = [[3.55, -2.6, 2.2, 0.95, 0.7, 0.55], [2.15, -2.75, 1.7, 0.9, 0.68, 0.6], [3.65, -1.35, Math.PI, 0.95, 0.72, 0.62], [2.45, -1.55, 0.2, 0.8, 0.66, 0.5], [3.3, 1.75, -2.3, 1.0, 0.72, 0.62], [2.55, 2.85, -2.1, 0.95, 0.7, 0.55], [1.3, 3.55, -1.7, 1.0, 0.7, 0.6], [0.1, 3.45, -1.35, 0.85, 0.66, 0.52], [1.45, 2.3, 1.25, 1.05, 0.72, 0.66], [0.1, 2.55, 1.5, 0.8, 0.62, 0.5], [-1.2, 2.95, -1.2, 0.85, 0.65, 0.52], [2.55, 0.95, 1.5, 0.8, 0.64, 0.5]];
  homes.filter((_, i) => !plain || i % 4 < 3).forEach(([x, y, a, w, d, h], i) => house(b, [x, y, low(x, y)], a, w, d, h, { sink: 0.4, roof: 0.4, wall: i % 3 ? STUFF.WALL : S, chimney: i % 2 === 0, plain }));
  // Hafen: Kai an der Bucht, Mole mit Leuchtfeuer, Speicher
  seaQuay(b, KAI, { side: -1, wide: 1.55, plain });
  pier(b, [[5.4, -5.0], [6.9, -5.6], [8.5, -5.75], [10.0, -5.35]], { wide: 0.72, parapet: -1, plain });
  gondorTower(b, [10.15, -5.3, 0.3], 0.38, 1.35, { sink: 1.25, cap: "laterne", helm: 0.55, band: false, plain });
  for (const [x, y, w, d, h] of [[8.75, 0.55, 1.35, 0.95, 0.72], [10.3, 1.15, 1.2, 0.9, 0.64], [11.75, 1.85, 0.95, 0.8, 0.52]]) house(b, [x, y, 0.1], -1.17, w, d, h, { roof: 0.46, wall: S, windows: 2, chimney: false, plain });
  if (plain) return lean(b);
  for (const [x, y] of [[7.3, -1.7], [8.5, -1.25], [9.7, -0.75], [10.9, -0.2]]) b.loft([ring(6, 0.05, 0.26, { cx: x, cy: y }), ring(6, 0.065, 0.42, { cx: x, cy: y })], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(ring(6, 0.065, 0.42, { cx: x, cy: y }), STUFF.ROCK); // Poller
  const rng = dice(5);
  for (const [x, y] of [[7.7, -1.15], [9.5, -0.25], [9.8, -0.35], [11.0, 0.35], [11.2, 0.3], [6.9, -1.6]]) b.box([x, y, 0.26], rng() * 3, 0.16 + rng() * 0.08, 0.16, 0.14 + rng() * 0.08, { stuff: STUFF.ROCK, edge: EDGE.ALL });
  return lean(b);
}

export function buildAmrothTrees(plain = false) {
  const b = new Solid(), rng = dice(12), { level } = land(plain); let i = 0;
  for (const [x, y, h] of [[1.2, 1.2, 0.85], [0.6, 1.75, 0.7], [3.0, -0.4, 0.75], [5.6, 3.3, 0.85], [6.3, 4.6, 0.95], [4.7, 5.0, 0.8], [3.0, 6.2, 0.95], [0.2, 6.3, 0.7], [13.1, 1.9, 0.9], [9.6, 2.5, 0.85]].filter((_, i) => !plain || i % 3)) tree(b, [x, y, Math.max(0, level(x, y)) - 0.02], h, rng, { plain: plain || i++ % 3 > 0 });
  // Gebüsch und Steine laufen vom Hang in die Wiese aus
  for (let k = 0, n = plain ? 8 : 36; k < n; k++) {
    const a = -0.05 + rng() * 1.75, d = 6.2 + rng() * 6.2, x = Math.cos(a) * d, y = Math.sin(a) * d; if (y < 2.6 && x > 5) continue;
    if (k % 4) thicket(b, [x, y, Math.max(0, level(x, y))], 0.13 + rng() * 0.22, rng, { lobes: 2 + (k % 3), stuff: STUFF.GREEN, plain: plain || k % 3 > 0 }); else boulder(b, [x, y, Math.max(0, level(x, y)) - 0.06], 0.1 + rng() * 0.18, rng, STUFF.STONE);
  }
  return lean(b);
}

export function buildAmrothShips(plain = false) {
  const b = new Solid();
  swanShip(b, afloat([8.35, -3.35], 2.75), 2.7, { sail: true, plain });
  if (!plain) swanShip(b, afloat([10.6, -1.75], 0.45), 1.4, { sail: false });
  return b;
}
