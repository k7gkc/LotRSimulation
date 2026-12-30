/**
 * Pelargir als Körper (solid_pelargir.js): die alte Hafenstadt an der Mündung des Sirith in den Anduin. Der Sirith teilt die Stadt,
 * seine Ufer sind Kais. Am Anduin umschließt eine Mole das Hafenbecken, dahinter Speicher mit dem Giebel zum Wasser. Die
 * Küstenstraße kommt durchs Westtor, geht über die Brücke und verlässt die Stadt durchs Nordtor. In der Oststadt stehen der
 * kantige Turm der Númenórer und die Kuppelhalle der Schiffsherren.
 *
 * Drei Körper um denselben Punkt: buildPelargir (Stadt), buildPelargirShips, buildPelargirTrees.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, archBridge, dice, frameAt, house, opening, ship, tree, wallRun } from "./solid_parts.js";
import { ribbon } from "./solid_slope.js";
import { DEEP, WATER, banner, gateHouse, gondorTower, inside, pier, seaQuay, toLine } from "./solid_gondorsea.js";

export const PELARGIR = [4028.5, 2061];
const GROUND = 0.14, QUAY = 0.26;
const RIVER = [[-5.1, -12.1], [-3.9, -7.7], [-3.1, -4.4], [-2.8, -2.3], [-2.4, 0], [-2.1, 2.5], [-1.5, 8]]; // Mitte des Sirith
const EASTBANK = [[-2.55, -6.75], [-1.98, -4.4], [-1.6, -2.3], [-1.15, 0], [-0.75, 2.5], [-0.35, 6.0], [0.25, 8.1]], WESTBANK = [[-4.8, -6.5], [-4.2, -4.2], [-3.95, -2.3], [-3.6, 0], [-3.35, 2.5], [-3.1, 6.0], [-3.25, 9.15]];
const FRONT = [[0.25, 8.1], [3.0, 7.25], [5.6, 5.95], [8.1, 4.6]], WESTFRONT = [[-6.9, 11.0], [-5.6, 10.2], [-3.25, 9.15]];
const EASTWALL = [[-2.5, -6.75], [-1.35, -6.85], [1.4, -5.0], [5.2, -4.0], [7.3, -1.4], [7.7, 1.8], [7.85, 4.4]], WESTWALL = [[-6.75, 10.6], [-7.4, 6.5], [-7.4, 2.0], [-7.05, -1.6], [-6.3, -5.0], [-4.85, -6.5]];
const EASTTOWN = [...EASTWALL, ...[...FRONT].reverse(), ...[...EASTBANK].reverse()], WESTTOWN = [...WESTWALL, ...WESTBANK, ...[...WESTFRONT].reverse()];
const NORTHGATE = [-0.33, -6.2], WESTGATE = [-6.72, -3.25];
const STREETS = [[[-6.9, -3.1], [-6.2, -3.6], [-5.2, -4.2], [-4.2, -4.5]], [[-2.05, -5.15], [-1.0, -5.75], [-0.2, -6.3]], [[-0.8, -4.9], [0.6, -2.4], [1.2, 0.4], [2.6, 3.2], [3.5, 5.6]], [[1.0, -0.4], [3.6, -0.9], [6.6, -0.6]], [[-5.6, -3.8], [-5.5, 0], [-5.4, 4], [-5.2, 8.6]]];
const KEEP = [3.6, -2.35], DOME = [4.6, 1.75];

/** Hebt oder senkt, was seit first gebaut wurde. */
const shift = (b, first, dz) => { for (let o = first; o < b.data.length; o += STRIDE) b.data[o + 2] += dz; };
const lengthTo = (line, i) => line.slice(1, i + 1).reduce((s, [x, y], k) => s + Math.hypot(x - line[k][0], y - line[k][1]), 0);

/** Pflaster einer Stadthälfte als Platte mit niedriger Stufe zum Land. */
function floor(b, poly, plain) {
  const step = plain ? 1.6 : 0.8, xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  for (let y = y0; y < Math.max(...ys); y += step) { // Streifen von Rand zu Rand
    const cut = (yy) => { const hit = []; poly.forEach(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; if (ay > yy !== by > yy) hit.push(ax + ((bx - ax) * (yy - ay)) / (by - ay)); }); return hit.sort((p, q) => p - q); };
    const lo = cut(y + 0.02), hi = cut(Math.min(y + step, Math.max(...ys)) - 0.02);
    if (lo.length < 2 || hi.length < 2) continue;
    b.quad([lo[0], y, GROUND], [lo.at(-1), y, GROUND], [hi.at(-1), y + step, GROUND], [hi[0], y + step, GROUND], STUFF.GREEN, EDGE.NONE);
  }
}

/** Speicher: lang, hoher Giebel zum Wasser, Tor und Ladeluke. */
function store(b, [x, y], a, wide, deep, high, plain) {
  house(b, [x, y, GROUND], a, wide, deep, high, { gable: true, roof: wide * 0.55, wall: STUFF.STONE, chimney: false, door: false, windows: 0, plain });
  if (plain) return;
  const at = frameAt([x, y, GROUND + 0.06], a), back = frameAt([x, y, GROUND + 0.06], a + Math.PI);
  opening(b, at, 0, deep / 2, 0, wide * 0.36, high * 0.62, { shape: "bogen" }); opening(b, at, 0, deep / 2, high * 0.88, 0.17, 0.2);
  opening(b, back, 0, deep / 2, 0, wide * 0.3, high * 0.55, { shape: "bogen" });
  b.beam(at(0, deep / 2 - 0.05, high * 1.28), at(0, deep / 2 + 0.24, high * 1.28), 0.05, 0.05, STUFF.ROCK);
}

export function buildPelargir(plain = false) {
  const b = new Solid(), rng = dice(1149), S = STUFF.STONE, E = plain ? EDGE.NONE : EDGE.ENDS;
  floor(b, EASTTOWN, plain); floor(b, WESTTOWN, plain);
  // Kais: beide Ufer des Sirith, die Front am Anduin
  seaQuay(b, EASTBANK, { side: -1, wide: 0.5, high: QUAY, step: 1.1, plain }); seaQuay(b, WESTBANK, { side: 1, wide: 0.5, high: QUAY, step: 1.1, plain });
  seaQuay(b, FRONT, { side: 1, wide: 1.25, high: QUAY, step: 0.9, plain }); seaQuay(b, WESTFRONT, { side: 1, wide: 1.0, high: QUAY, step: 0.9, plain });
  // Hafenbecken: große Mole am Ostende, kleine an der Mündung, auf jeder ein Leuchtfeuer
  pier(b, [[7.8, 4.7], [8.55, 6.3], [7.9, 8.0], [6.2, 9.35], [4.2, 10.2]], { wide: 0.8, parapet: -1, plain }); pier(b, [[0.45, 7.9], [0.85, 9.2], [1.05, 10.1]], { wide: 0.6, plain });
  gondorTower(b, [4.05, 10.25, 0.3], 0.46, 1.9, { sink: 1.25, cap: "laterne", helm: 0.6, lights: [[1.2, 1.2], [-1.6, 1.0]], plain }); gondorTower(b, [1.08, 10.2, 0.3], 0.34, 1.1, { sink: 1.25, cap: "laterne", helm: 0.45, band: false, plain });
  // Stadtmauer mit Türmen und zwei Toren
  for (const [line, gate, turn, stop] of [[EASTWALL, NORTHGATE, -0.6, 1], [WESTWALL, WESTGATE, 2.72, 3]]) {
    const s = lengthTo(line, stop) + Math.hypot(gate[0] - line[stop][0], gate[1] - line[stop][1]);
    wallRun(b, line, { high: 1.0, thick: 0.3, sink: 0.2, gaps: [[s - 0.62, s + 0.62]], plain });
    line.forEach(([x, y], i) => { if (!(plain && i % 2)) gondorTower(b, [x, y, 0], i === 0 || i === line.length - 1 ? 0.62 : 0.5, i === 0 || i === line.length - 1 ? 1.95 : 1.55, { sides: 4, turn: Math.atan2(y - 1, x), sink: 0.95, band: false, lights: [[Math.atan2(y - 1, x), 0.95]], plain }); });
    gateHouse(b, [...gate, 0.02], turn, { wide: 0.72, high: 1.25, r: 0.42, tall: 1.8, deep: 0.8, plain });
  }
  // Straßen und die Brücke über den Sirith
  STREETS.forEach((line, i) => { if (!plain || i < 2) ribbon(b, line.map(([x, y]) => [x, y, GROUND + 0.025]), i < 2 ? 0.7 : 0.46, { stuff: STUFF.WALL }); });
  archBridge(b, [-4.35, -4.42, 0], [-1.95, -5.17, 0], { wide: 0.85, arches: 2, rise: 0.36, high: 0.2, water: WATER - 0.2, pier: 0.3, plain });
  // Der Turm der Númenórer: kantig, dreimal abgesetzt, älter als die Stadt ringsum
  const sq = (r, z) => ring(4, r * Math.SQRT2, z, { cx: KEEP[0], cy: KEEP[1], rot: Math.PI / 4 + 0.12 });
  b.loft([sq(1.25, 0), sq(1.2, 0.7)], { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(sq(1.2, 0.7), STUFF.WALL);
  b.loft([sq(0.88, 0.68), sq(0.8, 3.0), sq(0.9, 3.12), sq(0.9, 3.3)], { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(sq(0.9, 3.3), STUFF.WALL);
  b.loft([sq(0.6, 3.28), sq(0.55, 4.7), sq(0.65, 4.82), sq(0.65, 5.0)], { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(sq(0.65, 5.0), STUFF.WALL);
  if (!plain) for (let k = 0; k < 4; k++) {
    const a = 0.12 + k * TAU / 4, at = frameAt([...KEEP, 0], a);
    for (const u of [-1, 1]) { b.box(at(u * 0.77, 0.77, 3.3), a, 0.26, 0.26, 0.2, { stuff: S, edge: EDGE.NONE }); b.box(at(u * 0.54, 0.54, 5.0), a, 0.2, 0.2, 0.26, { stuff: S, edge: EDGE.NONE }); b.box(at(u * 0.8, 0.8, 0.6), a, 0.2, 0.2, 2.3, { stuff: S, edge: EDGE.SIDES }); }
    for (const [u, z] of [[-0.32, 1.35], [0.32, 1.35], [-0.32, 2.15], [0.32, 2.15]]) opening(b, at, u, 0.865 - z * 0.011, z, 0.17, 0.46, { shape: "bogen", stuff: STUFF.WINDOW });
    opening(b, at, 0, 0.6, 3.75, 0.2, 0.55, { shape: "bogen", stuff: STUFF.WINDOW });
    if (k === 1) opening(b, at, 0, 1.24, 0, 0.42, 0.6, { shape: "bogen" });
  }
  banner(b, [...KEEP, 5.0], 1.25, 0.3, STUFF.DARK, 0.9);
  // Kuppelhalle der Schiffsherren
  const n = plain ? 8 : 16, rim = (r, z) => ring(n, r, GROUND + z, { cx: DOME[0], cy: DOME[1] });
  b.loft([rim(1.15, 0), rim(1.15, 0.14), rim(1.02, 0.14), rim(1.0, 0.95), rim(1.12, 1.0), rim(1.12, 1.1)], { stuff: S, edge: E });
  b.loft([rim(1.08, 1.1), rim(1.0, 1.42), rim(0.8, 1.72), rim(0.5, 1.93), rim(0.18, 2.0)], { stuff: STUFF.ROOF, edge: EDGE.NONE }).loft([rim(0.18, 1.98), rim(0.15, 2.22), rim(0.01, 2.5)], { stuff: S, edge: EDGE.NONE });
  if (!plain) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; if (i % 2) opening(b, frameAt([...DOME, GROUND], a), 0, 1.005, 0.24, 0.17, 0.5, { shape: "bogen", stuff: STUFF.WINDOW }); else b.box([DOME[0] + Math.cos(a) * 1.05, DOME[1] + Math.sin(a) * 1.05, GROUND + 0.1], a, 0.09, 0.09, 0.88, { stuff: S, edge: EDGE.NONE }); }
  // Speicher am Hafenbecken und am Westkai, der Giebel schaut aufs Wasser
  for (const [x, y, w, d, h] of [[1.35, 5.3, 1.0, 1.7, 0.85], [2.5, 4.95, 0.95, 1.6, 0.78], [4.5, 4.35, 1.05, 1.75, 0.9], [5.65, 3.75, 1.0, 1.65, 0.8], [6.75, 3.15, 0.95, 1.55, 0.74]]) store(b, [x, y], 1.12, w, d, h, plain);
  for (const [x, y, w, d, h] of [[-4.85, 7.4, 0.9, 1.4, 0.76], [-6.05, 8.2, 0.95, 1.5, 0.8]]) store(b, [x, y], 1.12, w, d, h, plain);
  // Bürgerhäuser in Reihen, von den Straßen und Plätzen frei
  const taken = [[...KEEP, 1.8], [...DOME, 1.5]], row = (poly, turn, rows) => {
    const c = Math.cos(turn), s = Math.sin(turn);
    for (let j = -11; j < 12; j++) for (let i = -11; i < 12; i++) {
      const u = i * 0.92 + (j % 2) * 0.3, v = j * 0.94 + (j & 1 ? 0.06 : -0.06), x = c * u - s * v, y = s * u + c * v, w = 0.68 + rng() * 0.22, d = 0.58 + rng() * 0.1, h = 0.5 + rng() * 0.28, pick = rng();
      if (!inside(poly, x, y) || !rows(x, y) || toLine([...poly, poly[0]], x, y) < 0.6 || toLine(RIVER, x, y) < 1.72 || STREETS.some((l) => toLine(l, x, y) < 0.52) || taken.some(([p, q, r]) => Math.hypot(x - p, y - q) < r)) continue;
      if (plain && pick > 0.36) continue;
      house(b, [x, y, GROUND], turn + (j % 2 ? 0 : Math.PI) + Math.PI / 2 + (rng() - 0.5) * 0.12, w, d, h, { roof: 0.36 + rng() * 0.1, wall: pick < 0.4 ? S : STUFF.WALL, chimney: pick > 0.45, windows: pick > 0.3 ? 2 : 1, plain });
    }
  };
  row(EASTTOWN, -0.38, (x, y) => y < 4.1 - x * 0.3); row(WESTTOWN, 0.08, (x, y) => y < 6.4);
  if (plain) return b;
  // Zwei Krane und die Ladung auf dem Kai
  for (const [x, y, a] of [[3.75, 6.35, 1.12], [-4.35, 9.05, 1.12]]) { const at = frameAt([x, y, QUAY], a); for (const u of [-0.2, 0.2]) b.beam(at(u, -0.2, 0), at(0, 0, 1.25), 0.07, 0.07, STUFF.ROCK); b.beam(at(0, -0.35, 1.0), at(0, 1.15, 1.6), 0.08, 0.08, STUFF.ROCK).beam(at(0, 1.08, 0.5), at(0, 1.1, 1.55), 0.02, 0.02, STUFF.DARK).box(at(0, 1.08, 0.3), a, 0.26, 0.26, 0.22, { stuff: STUFF.ROCK, edge: EDGE.ALL }); }
  for (let i = 0; i < 16; i++) { const t = rng(), k = i % 4 ? [0.9 + t * 6.4, 0] : [-6.2 + t * 2.4, 1], y = (k[1] ? 9.75 - (k[0] + 6.2) * 0.42 : 7.25 - (k[0] - 0.9) * 0.45) - 0.35 - rng() * 0.2, s = 0.13 + rng() * 0.08; b.box([k[0], y, QUAY], rng() * 3, s, s * (1 + rng()), s, { stuff: STUFF.ROCK, edge: EDGE.ALL }); }
  return b;
}

/** Schiffe am Kai und im Becken. ROCK ist Holz, GREEN das Tuch an den Rahen. */
export function buildPelargirShips(plain = false) {
  const b = new Solid(), put = (x, y, a, long, o) => { const first = b.data.length; ship(b, [x, y], a, long, o); shift(b, first, WATER); };
  const A = -0.45;
  put(2.55, 8.35, A, 2.5, { mast: 2.5 }); put(5.3, 7.1, A, 2.3, { mast: 2.3 }); if (!plain) put(6.9, 6.35, A + 0.1, 1.5, { mast: 1.6 });
  put(-5.2, 11.3, A - 0.1, 2.1, { mast: 2.1 }); if (plain) return b;
  put(1.9, 12.6, A + Math.PI, 2.5, { mast: 2.5, sail: true }); // läuft gerade ein
  put(-1.95, 4.3, 1.45, 1.3, { mast: 1.4 }); put(-1.75, 6.4, 1.5, 0.9); put(-2.25, 2.2, 1.45, 0.8); put(4.4, 8.75, A, 0.85);
  return b;
}

export function buildPelargirTrees(plain = false) {
  const b = new Solid(), rng = dice(40);
  for (const [x, y, h] of [[2.2, 1.6, 0.85], [3.0, 2.3, 0.7], [6.1, 0.9, 0.75], [5.3, -2.6, 0.8], [1.9, -3.2, 0.75], [-6.6, 5.0, 0.8], [-4.7, 3.2, 0.7], [-7.9, 0.6, 0.85], [8.4, 0.2, 0.9], [6.9, -3.1, 0.8]].slice(0, plain ? 4 : 9)) tree(b, [x, y, 0.05], h, rng, { plain: true });
  return b;
}
