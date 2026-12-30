/**
 * Calembel als Körper (solid_calembel.js): Bergstadt der Leute von Lamedon über den Furten des Ciril. Drei Terrassen steigen mit Stützmauern
 * aus dem Talgrund auf, die unterste ist zugleich die Stadtmauer. Die Häuser lehnen mit dem Rücken an der Mauer dahinter, oben stehen
 * die Halle des Herrn und der schlanke Wachturm. Vom Tor führt ein Weg zur Furt hinunter.
 *
 * buildCalembelHill (Hang und Stützmauern), buildCalembelFord, buildCalembel, buildCalembelTrees.
 */

import { EDGE, STRIDE, STUFF, Solid } from "./solid_kit.js";
import { dice, frameAt, house, opening, steps, tree } from "./solid_parts.js";
import { boulder, ribbon } from "./solid_slope.js";
import { banner, gondorTower } from "./solid_gondorsea.js";
import { riffle, spill, stepStone } from "./solid_fords.js";
import { fanHill } from "./solid_southparts.js";

const HUB = [-0.9, -6.2], TURN = 1.36, LEVEL = [0, 0.62, 1.3, 2.0]; // Mitte der Bögen, Achse zur Furt, Höhen der Terrassen
const EDGES = [9.9, 7.75, 5.7]; // Abstand der Mauern unter Stufe 1, 2 und 3
const soft = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const height = (x, y, step) => { const r = Math.hypot(x, y * 1.02); return LEVEL[step] * soft((5.35 - r) / 1.9) - (r > 5.2 ? 0.03 : 0); };
const spot = (d, a) => [HUB[0] + Math.cos(a) * d, HUB[1] + Math.sin(a) * d];

export function buildCalembelHill(plain = false) {
  const b = new Solid(), n = plain ? 14 : 34, angles = Array.from({ length: n + 1 }, (_, i) => TURN - 1.15 + (i / n) * 2.3);
  const rows = [[0.5, 3], [1.4, 3], [2.4, 3], [3.4, 3], [4.6, 3], [5.7, 3], [5.7, 2], [6.7, 2], [7.75, 2], [7.75, 1], [8.8, 1], [9.9, 1]];
  fanHill(b, HUB, plain ? rows.filter((_, i) => ![1, 3, 7, 10].includes(i)) : rows, angles, height, { calm: 0.4, plain });
  return b;
}

export function buildCalembelFord(plain = false) {
  const b = new Solid();
  spill(b, [2.4, 5.6], (a) => 1.25 + 0.3 * Math.cos(2 * (a - 0.95)) + 0.12 * Math.sin(5 * a), { high: 0.05, sink: 0.01, n: plain ? 12 : 26 });
  riffle(b, [[3.75, 4.65], [3.05, 5.15], [2.4, 5.65], [1.2, 6.5]], (t, side) => 0.38 + 0.28 * Math.sin(Math.PI * t) + 0.05 * Math.sin(t * 9 + side * 2) * Math.sin(Math.PI * t), { z: 0.075, n: plain ? 6 : 18, deep: 0.8, plain, foamy: (t) => (Math.abs(t - 0.5) < 0.08 ? 0.16 : 0.03) });
  return b;
}

/** Stützmauer mit Brüstung auf dem Bogen im Abstand d, von a0 bis a1. merlon: mit Zinnen. */
function brink(b, d, step, a0, a1, { merlon = false, gap = 0, plain }) {
  const n = Math.max(3, Math.round(((a1 - a0) * d) / (plain ? 1.7 : 0.55))), high = merlon ? 0.3 : 0.13;
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; if (gap && Math.abs((p + q) / 2 - TURN) * d < gap) continue;
    const at = (a, r, z) => { const [x, y] = spot(d + r, a); return [x, y, z]; }, zp = Math.max(0, height(...spot(d, p), step)), zq = Math.max(0, height(...spot(d, q), step)), up = high * soft(zp * 2.4), uq = high * soft(zq * 2.4);
    b.quad(at(p, 0.09, -0.05), at(q, 0.09, -0.05), at(q, 0.03, zq + uq), at(p, 0.03, zp + up), STUFF.STONE, plain ? EDGE.NONE : EDGE.ENDS).quad(at(p, 0.03, zp + up), at(q, 0.03, zq + uq), at(q, -0.16, zq + uq), at(p, -0.16, zp + up), STUFF.WALL, EDGE.NONE).quad(at(p, -0.16, zp), at(q, -0.16, zq), at(q, -0.16, zq + uq), at(p, -0.16, zp + up), STUFF.STONE, EDGE.NONE);
    if (merlon && !plain && up > 0.2) b.box(at((p + q) / 2, -0.06, Math.min(zp + up, zq + uq) - 0.02), (p + q) / 2, 0.28, 0.17, 0.17, { stuff: STUFF.STONE, edge: EDGE.NONE });
  }
}

export function buildCalembel(plain = false) {
  const b = new Solid(), rng = dice(805), S = STUFF.STONE;
  brink(b, EDGES[0], 1, TURN - 0.36, TURN + 0.36, { merlon: true, gap: 0.42, plain }); brink(b, EDGES[1], 2, TURN - 0.5, TURN + 0.5, { gap: 0.36, plain }); brink(b, EDGES[2], 3, TURN - 0.72, TURN + 0.72, { gap: 0.36, plain });
  // Tor, Treppen in der Achse und der Weg zur Furt
  const [gx, gy] = spot(EDGES[0], TURN), G = frameAt([gx, gy, 0], TURN);
  for (const s of [-1, 1]) gondorTower(b, G(s * 0.66, -0.05, 0), 0.36, 1.5, { sides: 4, turn: TURN, sink: 0.15, band: false, lights: [[TURN, 0.95]], plain });
  b.box(G(0, -0.1, 0), TURN, 0.75, 0.5, 1.3, { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }); opening(b, G, 0, 0.15, 0, 0.5, 0.82, { shape: "bogen" });
  EDGES.slice(1).forEach((d, i) => { const low = spot(d + 0.75, TURN), top = spot(d - 0.1, TURN); if (!plain) steps(b, [...low, LEVEL[i + 1]], [...top, LEVEL[i + 2]], 0.6, { n: 6, plain }); });
  const lane = (d, step, a0, a1) => ribbon(b, Array.from({ length: plain ? 5 : 11 }, (_, i, m = plain ? 4 : 10) => { const p = spot(d, a0 + ((a1 - a0) * i) / m); return [...p, height(...p, step) + 0.03]; }), 0.36, { stuff: STUFF.WALL });
  if (!plain) lane(9.3, 1, TURN - 0.34, TURN + 0.34); lane(7.25, 2, TURN - 0.42, TURN + 0.42); lane(5.15, 3, TURN - 0.5, TURN + 0.5);
  ribbon(b, [[...spot(9.9, TURN), 0.05], [1.5, 4.3, 0.06], [1.95, 5.0, 0.06]], 0.5, { stuff: STUFF.WALL });
  const dry = b.data.length; for (let i = 0; i < (plain ? 0 : 7); i++) stepStone(b, [2.0 + i * 0.13 + 0.05 * Math.sin(i * 2), 5.05 + i * 0.19], 0.13, 0.15, rng, { turn: 0.6, plain }); for (let o = dry; o < b.data.length; o += STRIDE) b.data[o + 2] = Math.max(b.data[o + 2], 0.03);
  // Häuser mit dem Rücken zur Mauer, die Front ins Tal
  const row = (d, step, list) => list.forEach(([u, w, h]) => { const a = TURN + u / d, p = spot(d, a); house(b, [...p, height(...p, step)], a, w, 0.62, h, { roof: 0.36 + rng() * 0.1, wall: rng() < 0.55 ? S : STUFF.WALL, windows: rng() > 0.4 ? 2 : 1, sink: 0.4, plain }); });
  row(8.3, 1, [[-2.75, 0.74, 0.44], [-1.9, 0.8, 0.52], [-1.05, 0.7, 0.46], [1.05, 0.78, 0.5], [1.95, 0.7, 0.44], [2.75, 0.72, 0.46]]);
  row(6.25, 2, [[-3.1, 0.72, 0.46], [-2.2, 0.76, 0.5], [-1.1, 0.8, 0.48], [1.05, 0.74, 0.52], [2.0, 0.8, 0.46], [2.95, 0.7, 0.44]]);
  // Halle des Herrn, quer über der Treppe, und der Wachturm am Rand
  const hall = spot(3.95, TURN + 0.06); house(b, [...hall, LEVEL[3] - 0.02], TURN, 2.0, 1.05, 0.72, { roof: 0.72, wall: S, windows: 4, sink: 0.4, plain });
  if (!plain) { const f = frameAt([...hall, LEVEL[3] + 0.04], TURN); for (const u of [-0.45, 0.45]) b.box(f(u, 0.66, -0.2), TURN, 0.1, 0.1, 0.8, { stuff: STUFF.ROCK, edge: EDGE.NONE }); b.box(f(0, 0.62, 0.58), TURN, 1.1, 0.34, 0.09, { stuff: STUFF.ROOF, edge: EDGE.ENDS }); }
  const T = spot(4.5, TURN + 0.52); gondorTower(b, [...T, height(...T, 3) - 0.1], 0.48, 3.0, { sides: 8, sink: 0.6, cap: "laterne", helm: 0.85, lights: [[TURN, 1.4], [TURN + 0.8, 2.2], [TURN - 1.6, 2.0], [TURN + 3, 1.8]], plain });
  const o1 = spot(4.4, TURN - 0.56); house(b, [...o1, height(...o1, 3)], TURN - 0.5, 0.8, 0.62, 0.46, { roof: 0.4, wall: STUFF.WALL, sink: 0.4, plain });
  // Ecktürme beenden die Stadtmauer, dahinter läuft der Hang frei aus
  for (const s of [-1, 1]) if (plain) b.box([...spot(EDGES[0], TURN + s * 0.365), -0.1], TURN, 0.76, 0.76, 1.4, { stuff: S, edge: EDGE.NONE }); else gondorTower(b, [...spot(EDGES[0], TURN + s * 0.365), 0], 0.42, 1.2, { sides: 8, sink: 0.12, band: false, plain });
  banner(b, G(-0.66, -0.05, 1.6), 0.7, 0.4, STUFF.ROOF, 0.5);
  return b;
}

export function buildCalembelTrees(plain = false) {
  const b = new Solid(), rng = dice(51), list = [[-3.6, 1.6, 0.8], [-4.4, 0.2, 0.9], [-4.2, -1.8, 0.95], [-2.6, -3.7, 0.9], [0.2, -4.4, 0.95], [2.3, -3.4, 0.85], [3.6, -2.2, 0.8], [-3.0, 3.6, 0.8], [-1.6, 4.6, 0.75], [-4.9, 2.2, 0.85], [-0.6, 5.3, 0.8]];
  for (const [x, y, h] of list.slice(0, plain ? 2 : 11)) { const d = Math.hypot(x - HUB[0], y - HUB[1]), step = d < 5.7 ? 3 : d < 7.75 ? 2 : d < 9.9 ? 1 : 0; tree(b, [x, y, Math.max(0, height(x, y, step)) - 0.02], h, rng, { plain: true }); }
  if (!plain) for (const [x, y, r] of [[-3.3, -3.0, 0.3], [2.9, -2.9, 0.26], [-4.6, -0.9, 0.24], [1.0, -4.6, 0.28]]) boulder(b, [x, y, Math.max(0, height(x, y, 3)) - 0.05], r, rng, STUFF.STONE);
  return b;
}
