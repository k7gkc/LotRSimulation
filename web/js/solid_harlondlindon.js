/**
 * Harlond in Lindon als Körper (solid_harlondlindon.js): der Hafen am Südufer des Golfs von Lhûn, ganz anders als Forlond. Er liegt
 * geschützt im Ende einer engen Bucht, wo ein Bach mündet: rundes Hafenbecken, darüber eine Kuppelhalle auf Stufen, am Ostufer zwei
 * Bootshäuser mit Tonnendach, deren Tore sich aufs Wasser öffnen. Eine Bogenbrücke führt über den Bach. Maße in Daten-Pixeln um HARLOND.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, archBridge, dice, frameAt, tree } from "./solid_parts.js";
import { DEEP, QUAY, WATER, elfBoat, hall, inlandOf, kai, lampOf, lantern, lawn, pane, shoreOf } from "./solid_lindon.js";

export const HARLOND = [2581.2, 1155];
const WEST = shoreOf([[2576.4, 1141.5], [2576, 1144], [2576, 1146.5], [2576.3, 1149], [2577.3, 1151.5], [2578.4, 1153.5], [2579.5, 1155.2], [2581.5, 1157.8], [2582.5, 1158.8], [2583.4, 1160.4]], HARLOND, 1);
const EAST = shoreOf([[2589.5, 1140.5], [2588.4, 1143.4], [2587.2, 1146.5], [2585.4, 1149.5], [2584.4, 1151.5], [2584.1, 1153.5], [2584.5, 1156], [2584.9, 1158], [2586, 1159.6]], HARLOND, -1);
const LIGHTS = [{ bank: WEST, s: 11.55 }, { bank: EAST, s: 16.6 }], R = 0.24, HIGH = 1.7;
const lightAt = ({ bank, s }) => bank.at(s, 0.45, QUAY);

/** Rundbau mit Säulenumgang und Kuppel, zum Wasser hin eine breite Treppe. */
function dome(b, [x, y, z], r, a, plain) {
  const n = plain ? 10 : 16, at = (q, h, m = n) => ring(m, q, z + h, { cx: x, cy: y, rot: a + Math.PI / n });
  for (const [i, k] of [[0, 1.62], [1, 1.47], [2, 1.34]]) b.loft([at(r * k, i ? i * 0.12 : -0.3), at(r * k, (i + 1) * 0.12)], { stuff: i === 2 ? STUFF.STONE : STUFF.WALL, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(at(r * k, (i + 1) * 0.12), STUFF.WALL);
  const floor = 0.36, wall = 0.95;
  b.loft([at(r * 0.92, floor), at(r * 0.92, floor + wall + 0.3)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  for (let i = 0; i < (plain ? 0 : n); i++) { const q = a + (i / n) * TAU; pane(b, frameAt([x, y, z + floor], q), 0, r * 0.92 * Math.cos(Math.PI / n) + 0.012, 0, i ? 0.2 : 0.34, i ? 0.6 : 0.78, { stuff: i && i % 3 === 0 ? STUFF.WINDOW : STUFF.DARK }); }
  if (!plain) for (let i = 0; i < n; i++) { const q = a + ((i + 0.5) / n) * TAU, px = x + Math.cos(q) * r * 1.24, py = y + Math.sin(q) * r * 1.24, col = (k, h) => ring(6, k, z + floor + h, { cx: px, cy: py }); b.loft([col(0.06, 0), col(0.045, wall - 0.12), col(0.085, wall)], { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  b.loft([at(r * 1.18, floor + wall), at(r * 1.33, floor + wall), at(r * 1.33, floor + wall + 0.1)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  if (plain) b.loft([at(r * 1.22, floor), at(r * 1.22, floor + wall)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  b.loft([at(r * 1.36, floor + wall + 0.1), at(r * 0.98, floor + wall + 0.3)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  const base = floor + wall + 0.3, m = plain ? 3 : 6, shell = Array.from({ length: m + 1 }, (_, i) => { const t = (i / m) * 1.42; return at(r * 0.98 * Math.cos(t), base + 0.14 + r * 1.02 * Math.sin(t)); });
  b.loft([at(r * 0.98, base), at(r * 0.98, base + 0.14)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).loft(shell, { stuff: STUFF.ROOF, edge: plain ? EDGE.NONE : EDGE.SIDES });
  const top = base + 0.14 + r * 1.0, small = (q, h) => ring(6, q, z + top + h, { cx: x, cy: y });
  b.loft([small(0.2, -0.05), small(0.2, 0.26), small(0.26, 0.28), small(0.1, 0.44), small(0.01, 0.8)], { stuff: STUFF.STONE, edge: EDGE.NONE });
}

/** Bootshaus: Tonnendach, das Tor steht über dem Wasser, darin liegt ein Rumpf. */
function boatHouse(b, s, long, { hull = false, plain = false } = {}) {
  const a = EAST.out(s), at = frameAt(EAST.at(s, 0), a), W = 0.62, back = -long, front = 0.42, p = at(0, (front + back) / 2);
  for (const k of [-1, 1]) b.quad(at(k * W, front, DEEP), at(k * W, back, DEEP), at(k * W, back, 0.2), at(k * W, front, 0.2), STUFF.WALL, EDGE.NONE);
  hall(b, [p[0], p[1], 0.14], a, W * 2, front - back, 0.62, { round: true, roof: 0.56, side: 3, gate: 0.1, gateWide: 0.1, empty: !hull, eave: 0.1, plain });
  pane(b, at, 0, front + 0.11, WATER, 0.9, 1.44, { plain }); // das Tor reicht bis unter den Wasserspiegel
  for (const k of [-1, 1]) b.box(at(k * 0.56, front + 0.04, DEEP), a, 0.2, 0.2, 0.75 - DEEP, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  if (hull && !plain) elfBoat(b, at(0, front + 0.45, WATER), a, 1.5, { mast: false });
}

export function buildHarlondLindon(plain = false) {
  const b = new Solid(), rng = dice(23);
  kai(b, WEST, 11.1, 17.9, { deep: 1.05, arches: [12.4, 16.4], rng, plain });
  kai(b, EAST, 15.8, 17.4, { deep: 0.8, rng, plain });
  for (const l of LIGHTS) lantern(b, lightAt(l), R, HIGH, { door: l.bank.out(l.s) + Math.PI, sides: 8, plain });
  const heart = 14.85, a = WEST.out(heart); // Kuppelhalle über der Mitte des Beckens
  dome(b, WEST.at(heart, 2.35, 0), 0.94, a, plain);
  hall(b, WEST.at(12.65, 1.85, 0.02), WEST.out(12.65), 1.05, 1.4, 0.7, { round: true, roof: 0.5, side: 3, gate: 0.62, gateWide: 0.36, plain });
  hall(b, WEST.at(17.05, 1.85, 0.02), WEST.out(17.05), 1.05, 1.4, 0.7, { round: true, roof: 0.5, side: 3, gate: 0.62, gateWide: 0.36, empty: true, plain });
  boatHouse(b, 13.05, 1.5, { plain }); boatHouse(b, 14.75, 1.5, { hull: true, plain });
  const l = WEST.at(18.3, 0.1), e = EAST.at(17.7, 0.1); // über die Mündung des Bachs
  archBridge(b, [...l.slice(0, 2), 0], [...e.slice(0, 2), 0], { wide: 0.62, arches: 1, rise: 0.42, high: 0.2, water: WATER, pier: 0.2, plain });
  elfBoat(b, WEST.at(13.6, -1.35, WATER), WEST.out(13.6) - Math.PI / 2, 1.9, { plain });
  return b;
}

/** Wiese um die Halle und hinter den Bootshäusern. */
export function buildHarlondGreen(plain = false) {
  const west = inlandOf(WEST, 6, 20), east = inlandOf(EAST, 7, 19), b = new Solid();
  lawn(b, [[-2.6, 2.1, 2.1], [-1.3, 3.3, 1.8]], 0.13, { mask: (x, y) => x < 1.4 && west(x, y), plain });
  return lawn(b, [[4.0, -1.0, 1.4], [4.4, 0.9, 1.3]], 0.13, { mask: (x, y) => x > 1.8 && east(x, y), plain });
}
export function buildHarlondTrees(plain = false) {
  const b = new Solid(), rng = dice(8);
  for (const [bank, s, d, h] of [[WEST, 13.2, 3.2, 0.95], [WEST, 15.9, 2.9, 1.0], [WEST, 14.7, 3.9, 0.85], [EAST, 13.9, 1.85, 0.8], [EAST, 15.6, 1.75, 0.86]]) if (!plain || h > 0.84) tree(b, bank.at(s, d, 0.04), h, rng, { plain });
  return b;
}
export function buildHarlondLight(plain = false) { const b = new Solid(); for (const l of LIGHTS) lampOf(b, lightAt(l), R, HIGH, plain); return b; }
