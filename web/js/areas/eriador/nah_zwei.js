/** Eriador aus der Nähe, Runde 2: Orte und Szenen, die in Runde 1 nicht dran waren, und bessere Fassungen der schwächsten eigenen Motive. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import { MAT, ROOF, clip, house, line, nature, offset, oval, rect, shape } from "../../hires_kit.js";
import { drum, fallenBlocks, mossy, oldColumn, oldWall, outcrop } from "../../hires_masonry.js";
import { HAZE, PALE, SOFT, THIN, any, blades, board, fire, ground, person, r, shade, side, stone, tool, wicker } from "./nah_kit.js";

const DRY = [T.THATCH_D, T.LEAF_D, T.MOSS], GREEN = [T.LEAF_D, T.GRASS, T.MOSS];
const ELF = { l: T.WHITE_D, m: T.WHITE, d: T.STONE, dd: T.ROCK_M }, HEW = { l: T.STONE, m: T.STONE_L, d: T.ROCK_M, dd: T.ROCK_D };
const ROCK = [T.ROCK_M, T.STONE_L, T.ROCK_D];

/**
 * Gewachsener Fels oder Hang: top ist die Oberkante von links nach rechts, base die Fußlinie. Der Umriss bricht unregelmäßig,
 * Platten im Licht links, Klüfte rechts, der Fuß löst sich auf. o: tones [Mitte, Licht, Schatten], cut Lage der Lichtkante, turf Gras auf der Oberkante
 */
export function bluff(p, top, base, o = {}) {
  // Gedreht bleibt der Fels ein flacher Rücken. Ohne plan würde er so tief wie breit und stünde von der Seite als Klotz da.
  // deep: trägt Mauern, die an ihrem Platz auf dem Fels bleiben müssen. foot: dort steht er im Grundriss, wenn nicht an base.
  p.card((top[0][0] + top.at(-1)[0]) / 2, base, () => bluffArt(p, top, base, o), { rock: true, ...(o.deep ? {} : { plan: 0.2 }), ...(o.foot === undefined ? {} : { d: o.foot }) });
}
function bluffArt(p, top, base, o) {
  const [mid, light, dark] = p.stone ? [p.stone.l, p.stone.hi, p.stone.d] : o.tones ?? ROCK, x0 = top[0][0], x1 = top.at(-1)[0], H = base - Math.min(...top.map((q) => q[1])), f = fx({ foot: { y: base + 0.3, len: H * (o.fade ?? 0.42) } });
  const edge = top.flatMap((a, i) => { const b = top[i + 1]; if (!b) return [a]; const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1)); return Array.from({ length: n }, (_, k) => [lerp(a[0], b[0], k / n) + (k ? r(p, -0.18, 0.18) : 0), lerp(a[1], b[1], k / n) + (k ? r(p, -0.34, 0.2) : 0)]); });
  const topAt = (x) => { for (let i = 1; i < edge.length; i++) if (x <= edge[i][0]) return lerp(edge[i - 1][1], edge[i][1], (x - edge[i - 1][0]) / (edge[i][0] - edge[i - 1][0] || 1)); return base; };
  const ring = [...edge, [lerp(x1, x0, 0.2), base + 0.4], [lerp(x1, x0, 0.8), base + 0.4]], cut = o.cut ?? lerp(x0, x1, 0.6);
  p.group(); p.add(0, dark, offset(ring, 0.8), fx({ soft: true, a: 0.5, foot: f.foot })); p.add(0, T.INK, offset(ring, 0.05), fx({ a: 0.6, foot: f.foot })); p.add(1, mid, ring, f); p.add(2, dark, clip(ring, cut + 0.8, base - H - 1, cut - 0.5, base + 1), fx({ a: 0.7, foot: f.foot }));
  const n = Math.round((x1 - x0) / 1.15);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + r(p, 0.2, 0.8)) / n), t = topAt(x), h = base - t; if (h < 0.9) continue; const w = r(p, 0.4, 1), a = t + h * r(p, 0.04, 0.3), b = a + h * r(p, 0.2, 0.5);
    if (x < cut) p.add(3, light, [[x, a], [x + w, a + r(p, 0, 0.3)], [x + w * 0.8, b], [x - 0.15, b - r(p, 0, 0.5)]], fx({ a: 0.62, foot: f.foot })); else p.add(3, i % 3 ? dark : light, [[x, a], [x + w * 0.7, a + 0.2], [x + w * 0.4, b]], fx({ a: 0.5, foot: f.foot }));
    line(p, 4, T.INK, [[x + w, a - 0.1], [x + w * 0.86 + r(p, -0.15, 0.15), (a + b) / 2], [x + w * 0.9, b + h * 0.1]], 0.09, 0.03, THIN);
  }
  if (o.turf !== false) for (const q of edge) if (p.rng() < 0.75) { const h = r(p, 0.3, 0.7); line(p, 5, any(p, o.grass ?? GREEN), [[q[0], q[1] + 0.12], [q[0] + 0.1, q[1] - h]], 0.12, 0.02, THIN); if (p.rng() < 0.3) p.add(5, T.MOSS, chaikin(blob(q[0], q[1] + 0.1, r(p, 0.4, 0.9), 0.2, 8, p.rng, 0.3), 1), THIN); }
}
/** Bodenwelle mit Gras: weiche Kuppe ohne harten Rand. */
function rise(p, x0, x1, y, h, tone = T.HILL_M, dark = T.HILL_D, blade = DRY) {
  const w = x1 - x0, c = chaikin([[x0, y], [x0 + w * 0.14, y - h * 0.4], [x0 + w * 0.34, y - h * 0.88], [x0 + w * 0.56, y - h], [x0 + w * 0.8, y - h * 0.56], [x1, y]], 2), f = fx({ a: 0.95, feather: 0.6, foot: { y, len: h * 0.85 } });
  p.group(); p.add(0, dark, offset(c, 0.9), fx({ soft: true, a: 0.35, foot: { y: y + 0.6, len: h } })); p.add(0, tone, c, f); p.add(1, dark, clip(c, x0 + w * 0.7, y - h - 1, x0 + w * 0.56, y + 1), fx({ a: 0.5, feather: 1.1, foot: { y, len: h * 1.15 } })); for (let i = 0; i < w * 3; i++) { const u = r(p, -0.94, 0.94), yy = y - h * (1 - u * u) * r(p, 0.1, 1); line(p, 2, any(p, blade), [[x0 + w * (u + 1) / 2, yy], [x0 + w * (u + 1) / 2 + 0.2, yy - r(p, 0.4, 0.8)]], 0.1, 0.02, THIN); }
}
const beam = (p, l, q, w = 0.4, w1 = w, tone = T.BARK) => { line(p, l, T.INK, q, w + 0.14, w1 + 0.12); line(p, l + 1, tone, q, w, w1); line(p, l + 2, T.BARK_L, q.map(([x, y]) => [x - 0.05, y - w * 0.2]), w * 0.24, w1 * 0.2, THIN); };
const surf = (p, x0, x1, y, n) => { p.group(); for (let i = 0; i < n; i++) { const x = r(p, x0, x1), l = r(p, 0.4, 1.1), v = y + r(p, -0.3, 0.3); line(p, 0, T.FOAM, [[x - l, v], [x, v - 0.1], [x + l, v + 0.04]], 0.13, 0.04, THIN); } };
const snow = (p, x, y, w, h = 0.4) => p.add(6, T.SNOW, chaikin([[x - w, y + h * 0.4], [x - w * 0.5, y - h * 0.6], [x + w * 0.3, y - h * 0.8], [x + w, y + h * 0.4], [x, y + h * 0.6]], 1));

// ---------------------------------------------------------------------------------------------- Orte
/** Himling: Gipfel des Himring, der über Wasser blieb. Auf der Kuppe graue Mauern, vom Wind rund gescheuert. */
export function himling(p) {
  p.south(() => rise(p, -13, 12.6, 2.2, 4.6, T.HILL_M, T.HILL_D, [T.MOSS, T.THATCH_D, T.LEAF_D]));
  bluff(p, [[-10, 1.4], [-8.6, -1.6], [-6.4, -3], [-4.6, -5.6], [-1.6, -6.4], [2.6, -6.7], [5, -5.4], [6.8, -3], [9, -1.8], [10.4, 1.4]], 1.6, { tones: [T.ROCK_M, T.STONE, T.ROCK_D], cut: 2.4, deep: true });
  p.on(5.6, () => oldWall(p, -4.6, 1.6, -5.8, [[0, 0.6], [0.12, 1.9], [0.3, 2.7], [0.44, 2.2], [0.6, 4.2], [0.8, 5.4], [0.92, 4.9], [1, 3]], { m: HEW, course: 0.5, arches: [[-2.6, 0.8, 1.4]], round: true }));
  p.on(5, () => oldWall(p, 2.6, 5, -5.2, [[0, 2], [0.3, 2.9], [0.6, 1.3], [1, 0.5]], { m: HEW, course: 0.5 })); p.on(2.6, () => oldWall(p, -8, -5.4, -2.6, [[0, 0.4], [0.4, 1.5], [0.7, 1], [1, 0.4]], { m: HEW, course: 0.46 }));
  p.on(3, () => fallenBlocks(p, 3.4, -3, 2.2, 6, HEW)); fallenBlocks(p, -6, 0.6, 2.6, 5, HEW);
  for (const [x, y, w] of [[-9.6, 1.8, 1.5], [7.8, 1.6, 1.8], [10.4, 2.3, 1], [-4.4, 2.2, 1.1]]) stone(p, x, y, w, w * 0.6, { m: T.ROCK_M, moss: p.rng() < 0.6 }); blades(p, -12, 12, 2.4, 60, 1, DRY); p.on(5.4, () => blades(p, -4.6, 5, -5.5, 24, 0.7, DRY));
}
/** Lond Daer: Molenstümpfe aus Riesenquadern, eine Werftmauer mit Schleusentor, davor faulende Pfähle. */
export function londDaer(p) {
  ground(p, 3, 0.8, 9.4, 1.8, T.SAND_D);
  const M = { l: T.STONE_L, m: T.WHITE_D, d: T.STONE, dd: T.ROCK_M };
  oldWall(p, 2.4, 11, -1.6, [[0, 3], [0.1, 4.6], [0.3, 6], [0.46, 6.6], [0.6, 4.4], [0.74, 4.8], [0.86, 2.4], [1, 0.8]], { m: M, course: 0.95, arches: [[5.6, 1.9, 3.4]], round: true, moss: 0.5 });
  oldWall(p, -3.4, 4.4, 0.4, [[0, 0.9], [0.2, 1.9], [0.5, 1.8], [0.74, 2.6], [1, 1]], { m: M, course: 0.95, moss: 0.6 }); fallenBlocks(p, 8.6, 0.6, 2.6, 8, M);
  for (const [x, y, w, h] of [[-5.2, 0.8, 1.9, 1.3], [-7.2, 1.3, 1.7, 1], [-9.2, 1.7, 1.5, 0.7]]) { stone(p, x, y, w, h, { m: T.STONE_L, l: T.WHITE_D, d: T.STONE, moss: true }); p.group(); line(p, 0, T.FOAM, [[x - w * 0.7, y + 0.1], [x, y + 0.24], [x + w * 0.75, y + 0.06]], 0.17, 0.06, THIN); }
  p.group(); for (const [x, y, h] of [[-3.8, 2.2, 2], [-5.6, 2.6, 1.6], [-7.6, 2.9, 1.9], [-9.8, 3, 1.1], [-2.2, 1.9, 1.3]]) { beam(p, 0, [[x, y], [x + r(p, -0.2, 0.2), y - h]], 0.34, 0.2, T.BARK_D); line(p, 3, T.FOAM, [[x - 0.5, y], [x + 0.6, y + 0.05]], 0.1, 0.04, THIN); }
  p.group(); for (const d of [0, 0.9]) beam(p, 0, [[0.4 + d, 1.7 + d * 0.5], [-3.6 + d, 2.4 + d * 0.5]], 0.34, 0.24, T.BARK_D); // Balken der Helling, ins Wasser geneigt
  foliage(p, 0, [[9.8, -1.6, 1.3, 1.1], [11, -0.6, 1, 0.8], [2.4, -1.2, 0.8, 0.7]], [T.LEAF_D, T.MOSS, T.LEAF_M, T.LEAF_D], p.rng); blades(p, -1, 11.8, 1.6, 44, 1.3, DRY); blades(p, 2, 11, -1.4, 18, 0.9, DRY);
}
/** Letzte Brücke: drei große Bögen, Brüstung mit Fugen, die Fahrbahn vom langen Gebrauch hohl. Der Stein liegt nur an Glorfindels Tagen darauf. */
export function lastBridge(p) {
  const deck = (x) => -1.5 - 2 * (1 - (x / 11) ** 2), P = Array.from({ length: 23 }, (_, i) => -11 + i), base = 2.3, piers = [-9.4, -3.3, 3.3, 9.4], holes = [[-6.35, 4.5, 3], [0, 5, 3.8], [6.35, 4.5, 3]];
  shade(p, 0.6, base, 11, 1); p.group(); const face = [...P.map((x) => [x, deck(x)]), [11.6, base], [-11.6, base]]; p.add(0, T.INK, offset(face, 0.12), fx({ foot: { y: base, len: 0.7 } })); p.add(1, T.STONE, face, fx({ foot: { y: base, len: 0.7 } })); p.add(2, T.ROCK_M, clip(face, 7.4, -9, 6, 4), PALE);
  for (let c = 0; c < 7; c++) for (let i = 0; i < 16; i++) { const x = -11 + i * 1.42 + (c % 2) * 0.7, y = 2 - c * 0.68; if (x > 10.6 || y - 0.62 < deck(x + 0.6) + 0.1 || holes.some(([hx, hw, hh]) => Math.abs(x + 0.6 - hx) < hw / 2 + 0.7 && y > base - hh - 0.5)) continue; p.add(3, p.rng() < 0.6 ? T.STONE_L : T.STONE, [[x, y - 0.6], [x + 1.3, y - 0.6 + r(p, -0.05, 0.05)], [x + 1.3, y], [x, y]], THIN); }
  for (const [x, w, h] of holes) { const arch = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i / 12) * Math.PI; return [x + Math.cos(a) * w / 2, base - 0.5 - Math.sin(a) * (h - 0.5)]; }), hole = [[x - w / 2, base], ...arch, [x + w / 2, base]]; p.add(4, T.STONE_L, offset(hole, 0.42)); p.add(5, T.INK, offset(hole, 0.06)); p.add(6, T.ROCK_D, hole); p.add(7, T.RIVER, [[x - w / 2, base], [x - w / 2, base - 0.7], [x + w / 2, base - 0.8], [x + w / 2, base]]); for (let i = 1; i < 12; i++) { const [a, b] = arch[i], n = Math.hypot(a - x, b - base) || 1; line(p, 5, T.HATCH, [[a, b], [a + (a - x) / n * 0.4, b + (b - base) / n * 0.4]], 0.07); } } // Bogensteine
  for (const x of piers.slice(1, 3)) { p.group(); shape(p, 0, T.STONE_L, [[x - 0.85, base + 0.4], [x - 0.7, -0.2], [x, -0.7], [x + 0.7, -0.2], [x + 0.85, base + 0.4]], 0.08); p.add(2, T.ROCK_M, [[x, -0.7], [x + 0.7, -0.2], [x + 0.85, base + 0.4], [x + 0.05, base + 0.4]], THIN); line(p, 3, T.FOAM, [[x - 1.1, base + 0.36], [x, base + 0.56], [x + 1.2, base + 0.34]], 0.16, 0.05, THIN); }
  p.group(); const road = [...P.map((x) => [x, deck(x) - 0.1]), ...P.slice().reverse().map((x) => [x, deck(x) - 0.95])]; p.add(0, T.INK, offset(road, 0.08)); p.add(1, T.EARTH, road); for (const d of [-0.36, -0.66]) line(p, 2, T.SAND, P.map((x) => [x, deck(x) + d]), 0.13, 0.13, PALE); // Wagenspuren
  for (const [d, h, tone] of [[-0.95, 0.5, T.STONE], [0.12, 0.6, T.STONE_L]]) { p.group(); for (let i = 0; i < 22; i++) { if (p.rng() < 0.08) continue; const a = -11 + i, b = a + 0.95; shape(p, i % 2, tone, [[a, deck(a) + d], [a, deck(a) + d - h], [b, deck(b) + d - h + r(p, -0.06, 0.1)], [b, deck(b) + d]], 0.06); } } // hintere und vordere Brüstung
  mossy(p, -7.4, 0.3, 0.8, 0.3); mossy(p, 4.4, -2.4, 0.9, 0.18); for (const x of [-11.6, 11.4]) stone(p, x, 2.6, 1.6, 1, { moss: true }); blades(p, -13, -8, 2.9, 20, 1.1, DRY); blades(p, 8.4, 13, 2.9, 20, 1.1, DRY);
}
/** Glorfindels Beryll, klein wie er ist, auf einer trockenen Stelle der Fahrbahn. */
export function beryl(p) {
  p.group(); p.add(0, T.GHOST, oval(0, -0.2, 0.75, 0.42, 12), HAZE); p.add(1, T.SHADOW, oval(0.12, 0.04, 0.36, 0.1, 8)); shape(p, 2, T.GHOST_D, [[-0.3, -0.12], [-0.14, -0.36], [0.16, -0.38], [0.32, -0.14], [0.12, 0.06], [-0.14, 0.06]], 0.05); p.add(4, T.GHOST, [[-0.26, -0.13], [-0.12, -0.33], [0.06, -0.34], [0, -0.1]]); p.add(5, T.WHITE, [[-0.12, -0.3], [0.02, -0.31], [-0.06, -0.2]]);
}
/** Tharbad: Zwei Ruinenviertel über dem Sumpf, dazwischen die eingestürzte Brücke, deren Trümmer die Furt bilden. */
export function tharbad(p) {
  const road = [[-3.4, -5], [-1, -2.2], [1.2, 0.6], [3.4, 3.2]]; // hier quert die Straße der Karte den Fluss
  for (const [x, y, rx, ry] of [[-14, -4, 9, 3.6], [1, -9.6, 5, 2], [10, 5, 7.4, 3.6], [-4, 13, 3.6, 1.2]]) ground(p, x, y, rx, ry, T.MOSS);
  // Nordufer: Grundmauern in Zeilen, ein Torturm, eine Halle mit leeren Bögen
  oldWall(p, -21.4, -14.6, -6.6, [[0, 1.4], [0.14, 3.4], [0.36, 4.2], [0.58, 3.6], [0.72, 1.8], [0.9, 1.2], [1, 0.4]], { arches: [[-19.2, 1.1, 2.2], [-17.2, 1.1, 2.2]], round: true });
  oldWall(p, -8.6, -5.4, -7.6, [[0, 5.4], [0.2, 7.2], [0.5, 6.4], [0.7, 7.6], [1, 4.8]], { arches: [[-7, 1.2, 2.4]], round: true }); oldWall(p, 0, 5, -10.4, [[0, 0.6], [0.3, 2.4], [0.6, 1.6], [0.8, 3], [1, 1.6]], {});
  oldWall(p, -20, -15.6, -1.4, [[0, 0.9], [0.4, 1.6], [0.7, 0.8], [1, 1.2]], { moss: 0.7 }); oldWall(p, -13.4, -10.4, -3, [[0, 1.8], [0.4, 1], [1, 0.6]], { moss: 0.7 }); fallenBlocks(p, -11, -5.6, 3, 8); fallenBlocks(p, -18, -3.4, 3, 6);
  // Südufer
  oldWall(p, 8, 15, 3.4, [[0, 0.7], [0.16, 2.2], [0.34, 4], [0.6, 4.4], [0.8, 3], [1, 0.8]], { arches: [[11, 1.1, 2.4], [13, 1.1, 2.2]], round: true }); oldWall(p, 5.8, 8.6, 7.4, [[0, 3], [0.4, 4.6], [0.7, 3.4], [1, 1]], {});
  oldWall(p, 9.8, 14.6, 9.6, [[0, 1.2], [0.3, 0.6], [0.6, 1.7], [1, 0.6]], { moss: 0.7 }); oldWall(p, -6.4, -2.8, 13.4, [[0, 0.8], [0.4, 2.2], [0.7, 1.4], [1, 0.4]], { moss: 0.6 }); fallenBlocks(p, 10.6, 6, 4, 9); fallenBlocks(p, 5.6, 9.4, 2, 4);
  // Brücke: zwei Widerlager, ein Pfeilerstumpf, dazwischen Trümmer mit Gischt
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.RIVER, chaikin(blob(lerp(-7.6, -3.7, i / 8), lerp(-0.6, 4.6, i / 8), 1.5, 0.9, 11, p.rng, 0.12), 1), fx({ a: 0.85, feather: 0.3 })); 
  oldWall(p, -10.8, -7.4, -0.6, [[0, 0.6], [0.3, 1.6], [0.7, 2.4], [0.9, 2.2], [1, 1.2]], { course: 0.7 }); oldWall(p, -3.2, 0.2, 6.2, [[0, 1.2], [0.2, 2.4], [0.5, 2], [0.8, 1], [1, 0.6]], { course: 0.7 });
  for (const [x, y, w, h] of [[-1.3, -1.9, 1.5, 1.4], [0.6, -0.7, 1.9, 1.9], [-0.4, 0.4, 1.2, 0.7], [1.8, 1.3, 1.5, 1], [2.6, -0.8, 1, 0.6], [-2, -0.3, 1, 0.6], [3.4, 0.8, 0.9, 0.5]]) { const X = x - 5.8, Y = y + 2.4; stone(p, X, Y, w, h, { moss: p.rng() < 0.5 }); p.group(); line(p, 0, T.FOAM, [[X - w * 0.7, Y + 0.05], [X, Y + 0.24], [X + w * 0.8, Y + 0.04]], 0.2, 0.07, THIN); }
  for (const [x, y, h] of [[-12.6, 7, 1.9], [-8.6, 1.6, 1.8], [8.6, -8.6, 1.8], [12.4, -8.6, 1.7], [-6.6, 8.2, 1.9], [-15.6, 11.6, 1.9]]) { blades(p, x - 1.1, x + 1.1, y, 9, h, [T.LEAF_D, T.THATCH_D, T.MOSS], 0.3); } // Schilf am Rand
  nature(p, "bush_1", 17.4, 5.6, 3, 2.4); nature(p, "bush_1", -13, -7, 2.6, 2); nature(p, "tree_leaf_1", -23.2, -2.4, 4, 5.6); blades(p, -21, -10, -0.8, 40, 1, DRY); blades(p, 6, 15.4, 4, 24, 1, DRY); blades(p, 7, 15, 10.2, 24, 1, DRY); blades(p, road[0][0] - 3, road[0][0] + 0.6, -2.6, 10, 0.8, DRY);
}
/** Ost-in-Edhil: weiße Arkade einer Straße, ein Turmrest, eine Treppe ins Leere, Stechpalmen in den Höfen. */
export function ostInEdhil(p) {
  ground(p, 0, 2, 16, 3.4, T.MOSS); 
  oldWall(p, 6.4, 11.6, -1.4, [[0, 4.6], [0.16, 7.8], [0.4, 9.2], [0.56, 8.2], [0.7, 5], [0.86, 2.6], [1, 1]], { m: ELF, course: 0.6, arches: [[8.4, 1.1, 3.6]], moss: 0.3 });
  oldWall(p, -15, -4.6, -1.8, [[0, 0.8], [0.1, 2.4], [0.24, 5.4], [0.42, 5.8], [0.62, 6], [0.76, 4], [0.86, 1.6], [1, 0.5]], { m: ELF, course: 0.56, arches: [[-12, 1.5, 3.8], [-9.4, 1.5, 4], [-6.8, 1.5, 3.8]], moss: 0.35 });
  for (const [x, y, h] of [[-3, -0.6, 5.4], [-0.6, -0.4, 6.6], [1.8, -0.2, 3], [4.2, 0, 1.4]]) oldColumn(p, x, y, 0.9, h, ELF);
  p.group(); shape(p, 0, T.WHITE_D, [[-3.6, -6], [-3.4, -6.9], [0.1, -7.6], [0.2, -6.9]], 0.09); p.add(2, T.STONE, [[-3.6, -6], [-3.5, -6.3], [0.15, -7.1], [0.2, -6.9]], THIN); // letzter Balken, schräg
  p.group(); for (let i = 0; i < 5; i++) shape(p, i * 2, i % 2 ? T.STONE_L : T.WHITE_D, [[12.4 - i * 0.2, 2.2 - i * 0.62], [15.6 - i * 0.3, 2.3 - i * 0.62], [15.6 - i * 0.3, 2.9 - i * 0.62], [12.4 - i * 0.2, 2.8 - i * 0.62]], 0.07); // Treppe ohne Haus
  p.group(); for (let i = 0; i < 26; i++) { const x = r(p, -10, 6), y = r(p, 2.4, 4.4), w = r(p, 0.7, 1.3); p.add(0, any(p, [T.WHITE_D, T.STONE_L, T.STONE]), [[x, y], [x + w, y + r(p, -0.05, 0.05)], [x + w + 0.12, y + 0.38], [x + 0.14, y + 0.4]], THIN); } // Pflaster
  drum(p, -1.6, 2.2, 0.6, 2, 1, ELF); drum(p, 5.2, 2.8, 0.55, 1.6, -1, ELF); fallenBlocks(p, 9, 0.6, 3, 9, ELF); fallenBlocks(p, -12.6, 0.6, 3, 6, ELF);
  for (const [x, y, h] of [[-16.4, 0.6, 5], [4.6, -1.4, 3.6]]) { p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y, h * 0.34, 0.3, 10), THIN); line(p, 0, T.BARK_D, [[x, y], [x, y - h * 0.4]], 0.34, 0.24); foliage(p, 1, [[x, y - h * 0.4, h * 0.3, h * 0.24], [x + 0.1, y - h * 0.74, h * 0.2, h * 0.24]], [T.PINE_D, T.LEAF_D, T.PINE_M, T.LEAF_D], p.rng); p.group(); for (let i = 0; i < 7; i++) p.add(0, T.ROOF_R, oval(x + r(p, -0.22, 0.22) * h, y - h * r(p, 0.3, 0.8), 0.11, 0.11, 6)); }
  mossy(p, -9, -7.4, 1.6, 0.24); blades(p, -17, 16, 1.2, 70, 1.1, DRY); blades(p, -12, 12, 4.9, 44, 1.1, DRY);
}
/** Turmberge: Elostirion allein auf seinem grünen Hügel, die beiden kleineren Türme abseits. Schmale Galerien statt Zinnen. */
export function elostirion(p) {
  rise(p, -18.6, -4, 3.2, 3.6, T.HILL_M, T.HILL_D, GREEN); rise(p, 6.6, 19, 3.4, 3.4, T.HILL_M, T.HILL_D, GREEN); rise(p, -11, 12.6, 4.6, 8.2, T.HILL_M, T.HILL_D, GREEN);
  const spire = (x, y, w, h) => {
    const e = w / 2, k = 0.62, q = (u, v) => [x + u * e * lerp(1, k, v), y - h * v], f = fx({ foot: { y: y + 0.2, len: 1 } }); shade(p, x + 0.8, y, w * 1.1, 0.4); p.group();
    const body = [q(-1.15, 0), q(-1, 0.06), q(-1, 1), q(1, 1), q(1, 0.06), q(1.15, 0)]; p.add(0, T.INK, offset(body, 0.09), f); p.add(1, T.WHITE, body, f); p.add(2, T.WHITE_D, [q(0.2, 0), q(0.2, 1), q(1, 1), q(1, 0.06), q(1.15, 0)], f); p.add(3, T.STONE, [q(0.68, 0), q(0.68, 1), q(1, 1), q(1, 0.06), q(1.15, 0)], fx({ a: 0.6, foot: f.foot }));
    for (let c = 1; c < h * 1.1; c++) { const v = c / (h * 1.1); if (p.rng() < 0.8) line(p, 4, T.HATCH, [q(r(p, -1, -0.3), v), q(r(p, 0.2, 1), v)], 0.05, 0.03, PALE); }
    for (const v of [0.34, 0.68]) p.add(5, T.STONE_L, [q(-1.12, v), q(-1.12, v + 0.018), q(1.12, v + 0.018), q(1.12, v)]); // Gesimse
    for (const v of h > 15 ? [0.2, 0.46, 0.58, 0.8] : [0.24, 0.5]) { const [a, b] = q(-0.12, v); p.add(6, T.TOWER_D, chaikin([[a - 0.17, b], [a - 0.17, b - 0.8], [a, b - 1.2], [a + 0.17, b - 0.8], [a + 0.17, b]], 1)); }
    p.group(); const t = y - h, g = e * k; shape(p, 0, T.STONE_L, [[x - g - 0.4, t], [x - g - 0.55, t - 0.28], [x + g + 0.55, t - 0.28], [x + g + 0.4, t]], 0.07); // Kragplatte, darüber offene Laterne mit schlanken Säulen
    p.add(2, T.TOWER_D, rect(x - g * 0.8, t - 1.7, x + g * 0.8, t - 0.28), THIN); for (const u of [-0.9, -0.3, 0.3, 0.9]) line(p, 3, u > 0.4 ? T.WHITE_D : T.WHITE, [[x + u * g, t - 0.28], [x + u * g, t - 1.7]], 0.2, 0.18); shape(p, 4, T.WHITE, chaikin([[x - g - 0.3, t - 1.6], [x - g * 0.7, t - 2.3], [x, t - 2.8], [x + g * 0.7, t - 2.3], [x + g + 0.3, t - 1.6]], 1), 0.08); p.add(6, T.STONE, chaikin([[x + 0.1, t - 1.62], [x + 0.15, t - 2.7], [x + g * 0.7, t - 2.3], [x + g + 0.3, t - 1.62]], 1), PALE);
  };
  spire(-11.6, 0.2, 2, 9.6); spire(13, 0.6, 1.9, 8.4); spire(0.4, -3.2, 3, 19.6);
  p.group(); shape(p, 0, T.TOWER_D, chaikin([[-0.5, -3.1], [-0.5, -4.7], [0.1, -5.5], [0.7, -4.7], [0.7, -3.1]], 1), 0.09); for (let i = 0; i < 4; i++) shape(p, 1 + i, i % 2 ? T.STONE_L : T.WHITE_D, rect(-0.9 - i * 0.2, -3.1 + i * 0.3, 1.1 + i * 0.2, -2.78 + i * 0.3), 0.05);
  p.group(); for (let i = 0; i < 12; i++) { const u = i / 11; p.add(0, T.SAND, chaikin(blob(0.2 + Math.sin(u * 5) * 2.2 * u, -1.6 + u * 6.2, 0.4 + u * 0.24, 0.2, 8, p.rng, 0.2), 1), PALE); } // Trittpfad
  blades(p, -17, -6, 3.2, 34, 1, GREEN); blades(p, 7, 18, 3.4, 34, 1, GREEN); blades(p, -10, 12, 4.8, 50, 1.1, GREEN); nature(p, "bush_1", -16, 2.8, 2.8, 2); nature(p, "bush_1", 16.6, 3, 2.6, 1.9);
}
/** Grab bei Fornost: eingesunkener Hof, eine Platte ohne Namen, der Bogen darüber zur Hälfte gestürzt. */
export function kingsGrave(p) {
  ground(p, 0, 0.6, 7, 1.4, T.MOSS);
  oldWall(p, -5.4, -1.5, -0.8, [[0, 0.8], [0.3, 2.6], [0.6, 4.4], [0.86, 5.6], [1, 5.8]], { m: HEW, course: 0.55 }); oldWall(p, 1.7, 5.2, -0.8, [[0, 3.2], [0.24, 3.8], [0.5, 2], [0.8, 1.3], [1, 0.5]], { m: HEW, course: 0.55 });
  p.group(); const arc = Array.from({ length: 6 }, (_, i) => { const a = Math.PI - i * 0.24; return [0.1 + Math.cos(a) * 1.9, -4.6 - Math.sin(a) * 2]; }); for (let i = 0; i < 5; i++) { const [a, b] = arc[i], [c, d] = arc[i + 1]; shape(p, i, i % 2 ? T.STONE_L : T.STONE, [[a, b], [c, d], [0.1 + (c - 0.1) * 1.36, -4.6 + (d + 4.6) * 1.36], [0.1 + (a - 0.1) * 1.36, -4.6 + (b + 4.6) * 1.36]], 0.07); }
  p.group(); p.add(0, T.SHADOW, oval(0.7, 0.9, 3, 0.5, 14), THIN); shape(p, 1, T.STONE, [[-2.5, 0], [2.3, 0.1], [2.5, 0.9], [-2.6, 0.8]], 0.09); shape(p, 3, T.STONE_L, [[-2.1, -0.7], [2.2, -0.6], [2.4, 0.12], [-2.6, 0]], 0.09); line(p, 5, T.INK, [[0.5, -0.66], [0.2, -0.3], [0.6, 0.06], [0.5, 0.8]], 0.09, 0.05); line(p, 5, T.HATCH, [[-1.6, -0.34], [-0.3, -0.3]], 0.09, 0.09); for (const a of [-0.3, 0, 0.3]) line(p, 5, T.HATCH, [[1.2, -0.3], [1.2 + a, -0.54 + Math.abs(a) * 0.4]], 0.06, 0.03); mossy(p, -1.6, -0.6, 0.7, 0.16);
  fallenBlocks(p, 3.2, 0.7, 2, 6, HEW); foliage(p, 0, [[-5.6, -0.5, 1, 0.8]], [T.LEAF_D, T.MOSS, T.LEAF_M, T.LEAF_D], p.rng); blades(p, -7, 7, 1.7, 40, 1.1, DRY);
}
/** Wachturm der Wetterberge: der halbe Rundbau steht noch, innen Schutt und eine junge Birke. */
export function hillTower(p) {
  rise(p, -7, 7, 1.4, 1.9);
  oldWall(p, -3, 3.2, -0.6, [[0, 7.4], [0.14, 8.4], [0.3, 6.2], [0.44, 4], [0.6, 2.6], [0.76, 3.4], [0.9, 2.2], [1, 1.4]], { course: 0.6, moss: 0.4, arches: [[1.4, 1, 2]] }); oldWall(p, -3.4, -0.6, 0.5, [[0, 3.6], [0.3, 4.2], [0.6, 2], [1, 0.7]], { course: 0.6 }); oldWall(p, 1.8, 3.6, 0.5, [[0, 0.6], [0.5, 1.6], [1, 1]], { course: 0.6 });
  fallenBlocks(p, 2.6, 1.3, 3.4, 10); p.group(); line(p, 0, T.WHITE_D, [[0.6, 0.4], [0.8, -2], [0.6, -4.2]], 0.2, 0.06); foliage(p, 1, [[0.5, -3.6, 1, 1.2], [1.2, -2.6, 0.7, 0.7]], [T.LEAF_L, T.LEAF_M, T.LEAF_Y, T.LEAF_M], p.rng); blades(p, -6.6, 6.6, 1.7, 40, 1.1, DRY);
}
/** Trollspur: eine Kiefer mitsamt dem Wurzelteller aus dem Boden gerissen, das Loch daneben, zwei Fußstapfen so lang wie ein Mensch. */
export function trollClub(p) {
  ground(p, -5.8, 0.4, 2.6, 0.8, T.EARTH); p.group(); p.add(0, T.BARK_D, chaikin(blob(-5.8, 0.4, 1.7, 0.45, 11, p.rng, 0.25), 1), THIN); blades(p, -8, -3.8, 1.1, 14, 0.8, DRY);
  p.group(); p.add(0, T.SHADOW, oval(2.4, 0.7, 7, 0.5, 14), THIN); const trunk = [[-2.6, -0.5], [1, -0.2], [4.6, 0], [8, 0.3]]; line(p, 1, T.INK, trunk, 0.98, 0.3); line(p, 2, T.BARK, trunk, 0.82, 0.2); line(p, 3, T.BARK_L, trunk.map(([x, y]) => [x, y - 0.22]), 0.2, 0.05, THIN); line(p, 3, T.BARK_D, trunk.map(([x, y]) => [x, y + 0.2]), 0.24, 0.06, THIN);
  for (const [x, d, l] of [[1.2, -1, 1.3], [2.4, 1, 1], [3.6, -1, 1.5], [5, -1, 1.1], [5.6, 1, 0.8], [6.8, -1, 0.9]]) line(p, 1, T.BARK_D, [[x, 0], [x + 0.6, d * l * 0.5], [x + 0.8, d * l]], 0.2, 0.05); // geknickte Aststummel
  p.group(); p.add(0, T.INK, chaikin(blob(-3, -0.8, 1.05, 1.7, 13, p.rng, 0.2), 1)); p.add(1, T.EARTH, chaikin(blob(-3, -0.8, 0.95, 1.55, 13, p.rng, 0.2), 1)); p.add(2, T.BARK_D, chaikin(blob(-2.8, -0.6, 0.6, 1.1, 10, p.rng, 0.2), 1), PALE); for (let i = 0; i < 9; i++) { const a = 1.7 + i * 0.36; line(p, 3, T.BARK_D, [[-3 + Math.cos(a) * 0.6, -0.8 - Math.sin(a) * 1.1], [-3 + Math.cos(a) * 1.4, -0.8 - Math.sin(a) * 1.9], [-3 + Math.cos(a + 0.2) * r(p, 1.6, 2.1), -0.8 - Math.sin(a + 0.2) * r(p, 2, 2.6)]], 0.2, 0.04); }
  for (const [x, y] of [[1.2, 2.4], [5.6, 3]]) { p.group(); p.add(0, T.BARK_D, chaikin([[x - 1.4, y], [x - 1, y - 0.42], [x + 0.6, y - 0.5], [x + 1.4, y - 0.2], [x + 1.3, y + 0.24], [x - 0.8, y + 0.3]], 1), THIN); for (let i = 0; i < 4; i++) p.add(0, T.BARK_D, oval(x + 1.75 - Math.abs(i - 1.2) * 0.12, y - 0.42 + i * 0.22, 0.22, 0.12, 8), THIN); } // Zehen nach rechts
  blades(p, -3, 9, 1.2, 24, 0.8, DRY);
}

/** Kleine Elbenruine in Eregion: Turmstumpf mit Wendeltreppe und Rest einer Gartenmauer. Ersetzt die zweite Brunnenterrasse. */
export function hollinRuin(p) {
  ground(p, 0, 0.8, 9.4, 2, T.MOSS); oldWall(p, -3, 3.4, 0, [[0, 6.4], [0.14, 8.6], [0.3, 9.4], [0.44, 7.6], [0.58, 5], [0.74, 3.4], [0.88, 4.2], [1, 2.4]], { m: ELF, course: 0.6, moss: 0.3, arches: [[-1.4, 1.2, 3]] });
  p.group(); for (let i = 0; i < 6; i++) shape(p, i * 2, i % 2 ? T.STONE_L : T.WHITE_D, [[0.4 + i * 0.5, 0.7 - i * 0.56], [2.8 + i * 0.36, 0.7 - i * 0.56], [2.8 + i * 0.36, 1.2 - i * 0.56], [0.4 + i * 0.5, 1.2 - i * 0.56]], 0.07);
  oldWall(p, -9.4, -4.4, 0.6, [[0, 0.5], [0.24, 1.8], [0.6, 2.2], [0.8, 1.2], [1, 0.6]], { m: ELF, course: 0.5, moss: 0.6 }); oldColumn(p, 6.6, 0.8, 0.9, 3.2, ELF); drum(p, 8, 2, 0.5, 1.8, 1, ELF); fallenBlocks(p, 5, 1.6, 2.6, 7, ELF); fallenBlocks(p, -4, 1.7, 2, 4, ELF);
  foliage(p, 0, [[-8.6, -0.4, 1.3, 1.2], [4.6, -0.2, 0.9, 0.8]], [T.PINE_D, T.LEAF_D, T.PINE_M, T.LEAF_D], p.rng); blades(p, -10, 10, 2.4, 50, 1.2, DRY);
}

// ---------------------------------------------------------------------------------------------- eigene Motive aus Runde 1, neue Fassungen
/** Steilküste von Eryn Vorn: gestufter Fels, der rechts in den Waldboden ausläuft, unten Blöcke in der Brandung. */
export function vornCliffs(p) {
  bluff(p, [[-7, 1.6], [-6.4, -0.6], [-5.6, -2.6], [-4.2, -3.6], [-2, -4.4], [0.6, -4.5], [3, -3.8], [5.6, -2.8], [8, -1.6], [10.6, 0.2], [12, 1.6]], 1.8, { tones: [T.ROCK_M, T.STONE, T.ROCK_D], cut: 1.4, fade: 0.5 });
  bluff(p, [[-8.2, 2.2], [-7.4, 0.4], [-5.8, -0.6], [-3.6, -0.8], [-1.4, 0], [0.8, 1], [2.4, 2.2]], 2.4, { tones: [T.ROCK_M, T.STONE_L, T.ROCK_D], cut: -3.4, fade: 0.4 });
  p.group(); p.add(0, T.HILL_D, chaikin([[-5, -2.9], [-2, -4.5], [0.8, -4.6], [3.4, -3.8], [8, -1.7], [11, 0.2], [6, -1], [2, -2.8], [-1.4, -3.5]], 1), fx({ a: 0.75, feather: 0.3 }));
  for (const [x, y, w, h] of [[-9.8, 1.4, 1.6, 1.4], [-8.8, 2.8, 1.3, 0.8], [-11, 2.5, 1, 0.6], [-6.8, 3, 1.1, 0.6]]) { stone(p, x, y, w, h, { m: T.ROCK_M, l: T.STONE }); p.group(); line(p, 0, T.FOAM, [[x - w * 0.7, y + 0.1], [x, y + 0.24], [x + w * 0.75, y + 0.06]], 0.2, 0.07, THIN); } surf(p, -12, -8.4, 1.6, 9);
  for (const [x, y, h] of [[-1.8, -4, 5.2], [1.6, -4, 6.4], [4.8, -2.8, 5.6], [7.4, -1.6, 4.8]]) nature(p, "tree_pine_1", x, y, h * 0.5, h); blades(p, -4.6, 9, -2.8, 32, 0.9, GREEN); blades(p, 1, 12, 2.4, 34, 1.1, GREEN);
}
/** Kohlengrube: Mundloch in einer Felsstufe, davor Halde, Karren und zwei Zwerge bei der Arbeit. */
export function coalPit(p) {
  bluff(p, [[-10.4, 0.8], [-9.6, -1.2], [-7.4, -1.6], [-6.8, -4.4], [-4.2, -5], [-3.4, -7], [-0.4, -7.4], [0.6, -5.2], [3.4, -5.6], [4.2, -3], [6.8, -2.6], [9.4, 0.8]], 1, { cut: 0.8 });
  p.group(); p.add(0, T.TOWER_D, [[-2, 1], [-1.8, -2.2], [0.8, -2.2], [1, 1]]); p.add(1, T.GLOW, oval(-0.2, -0.4, 0.9, 1.1, 12), HAZE); p.add(1, T.LAVA_H, oval(-0.3, -1.3, 0.1, 0.14, 7)); beam(p, 1, [[-2, 1.1], [-1.8, -2.2]], 0.38, 0.36); beam(p, 1, [[1, 1.1], [0.8, -2.2]], 0.38, 0.36); beam(p, 4, [[-2.3, -2.2], [1.3, -2.3]], 0.44, 0.42);
  p.group(); for (const d of [-0.5, 0.5]) line(p, 0, T.BARK_D, [[-0.5 + d, 1], [1.6 + d, 1.8], [4.6 + d, 2.1]], 0.14, 0.12); for (let i = 0; i < 7; i++) line(p, 0, T.BARK, [[-0.9 + i * 0.86, 1.15 + i * 0.14], [0.3 + i * 0.86, 1.05 + i * 0.16]], 0.16, 0.14, THIN); // Bohlenweg
  p.group(); p.add(0, T.SHADOW, oval(6.8, 1.7, 2.8, 0.4, 12), THIN); p.add(1, T.TOWER_M, chaikin([[4.6, 1.8], [5.4, 0.5], [6.6, -0.3], [7.8, 0.4], [9.2, 1.8]], 1)); for (let i = 0; i < 22; i++) { const u = r(p, -1, 1), v = r(p, 0, 1 - Math.abs(u)); p.add(2, any(p, [T.TOWER_D, T.INK, T.ASH]), blob(6.8 + u * 2, 1.7 - v * 1.7, r(p, 0.14, 0.3), 0.16, 6, p.rng, 0.3)); } // Halde
  person(p, -3.6, 1.7, 3.4, 1, T.ROOF_BD, { hood: true, legs: T.BARK }); tool(p, -2.6, 1.7, 2.8, 0.5, "axe"); person(p, 3.8, 2.3, 3.3, 1, T.BARK, { hood: true, pose: "bend" }); wicker(p, -5.6, 1.6, 1.2, 0.8, [T.TOWER_D, T.INK]); for (const [x, w] of [[-8.6, 1.3], [-7.2, 0.8]]) stone(p, x, 1.5, w, w * 0.6, { moss: true }); blades(p, -10, -4.4, 1.6, 22, 1, GREEN); blades(p, 6, 10, 2, 14, 1, GREEN);
}
/** Alte Starrenhöhlen: ein Uferhang, in dem drei Eingänge fast wieder zugewachsen sind. Einer ist eingestürzt. */
export function stoorHoles(p) {
  rise(p, -12, 12, 1.4, 5.4); 
  for (const [x, y, w, fallen] of [[-5.8, 0.9, 1.15, false], [0.6, 0.4, 1.35, false], [6.2, 1, 1.2, true]]) {
    p.group(); p.add(0, T.EARTH, chaikin([[x - w * 1.9, y + 0.5], [x - w * 1.5, y - w * 0.9], [x - w * 0.4, y - w * 1.75], [x + w * 0.8, y - w * 1.6], [x + w * 1.7, y - w * 0.6], [x + w * 2.1, y + 0.5]], 2), fx({ a: 0.8, foot: { y: y + 0.5, len: 0.9 } }));
    if (fallen) { p.add(1, T.BARK_D, chaikin([[x - w * 0.9, y - w * 0.5], [x - w * 0.2, y - w * 1.1], [x + w * 0.7, y - w * 0.8], [x + w * 0.5, y - w * 0.4]], 1)); beam(p, 2, [[x - w * 1.2, y], [x + w * 0.6, y - w * 1.3]], 0.26, 0.2); beam(p, 2, [[x + w, y + 0.1], [x - w * 0.1, y - w * 0.8]], 0.22, 0.16, T.BARK_D); } else { p.add(1, T.INK, chaikin([[x - w * 0.8, y + 0.2], [x - w * 0.85, y - w * 0.8], [x - w * 0.3, y - w * 1.35], [x + w * 0.4, y - w * 1.3], [x + w * 0.85, y - w * 0.7], [x + w * 0.8, y + 0.2]], 1)); for (const s of [-1, 1]) beam(p, 2, [[x + s * w * 0.85, y + 0.2], [x + s * w * 0.72, y - w * 1.05]], 0.22, 0.18); beam(p, 5, [[x - w, y - w * 1.15], [x + w, y - w * 1.22]], 0.26, 0.22); }
    p.group(); for (let i = 0; i < 9; i++) { const a = x + r(p, -1.2, 1.2) * w; line(p, 0, any(p, DRY), [[a, y - w * 1.5], [a + 0.1, y - w * r(p, 0.8, 1.2)]], 0.1, 0.02, THIN); } blades(p, x - w * 1.7, x + w * 1.7, y + 0.6, 14, 1, DRY); // hängendes Gras, zugewachsene Schwelle
  }
  p.group(); p.add(0, T.SHADOW, oval(-0.4, 3, 2.4, 0.24, 10), THIN); shape(p, 1, T.BARK_D, chaikin([[-3, 2.2], [-2.2, 2.9], [0.8, 3], [2.2, 2.1], [1, 2.4], [-1.8, 2.5]], 1), 0.09); for (const x of [-1.4, -0.4, 0.6]) line(p, 3, T.BARK, [[x, 2.5], [x + 0.1, 2.95]], 0.1); p.add(4, T.MOSS, chaikin(blob(-1.4, 2.7, 0.8, 0.2, 9, p.rng, 0.3), 1), THIN); blades(p, -3.4, 2.6, 3.1, 14, 0.9, DRY); blades(p, -12, 12, 2, 44, 1.1, DRY); foliage(p, 0, [[-9.4, -0.2, 1.3, 0.9], [9.8, 0.4, 1.1, 0.8]], [T.LEAF_D, T.MOSS, T.LEAF_Y, T.LEAF_D], p.rng);
}
/** Quelle in Harlindon: Wasser tritt aus moosigem Fels in ein flaches Elbenbecken und läuft als Rinnsal ab. */
export function elfSpring(p) {
  outcrop(p, -2.6, -0.6, 5.6, 4.4, [T.STONE, T.STONE_L, T.ROCK_M]); outcrop(p, 2.4, -0.8, 4.4, 3, [T.STONE, T.STONE_L, T.ROCK_M]); mossy(p, -3, -4.6, 1.5, 0.4); mossy(p, 2.2, -3.5, 1.1, 0.3); mossy(p, -4.4, -2.6, 0.7, 0.5);
  p.group(); line(p, 0, T.WATER_L, [[-0.4, -2.9], [-0.2, -1.6], [-0.3, 0]], 0.3, 0.5, THIN); line(p, 1, T.FOAM, [[-0.45, -2.9], [-0.25, -1.5], [-0.35, 0]], 0.1, 0.2, THIN);
  p.group(); p.add(0, T.SHADOW, oval(0.4, 1, 3.8, 0.7, 16), THIN); shape(p, 1, T.WHITE_D, oval(-0.1, 0.5, 3.5, 0.95, 24), 0.09); p.add(3, T.STONE, clip(oval(-0.1, 0.5, 3.5, 0.95, 24), 1, -2, 0.4, 3), PALE); shape(p, 4, T.WATER, oval(-0.1, 0.36, 2.9, 0.68, 22), 0.06); p.add(6, T.WATER_L, oval(-0.9, 0.24, 1.3, 0.22, 14), PALE); for (const w of [0.5, 0.95]) p.add(7, T.FOAM, offset(oval(-0.3, 0.2, w, w * 0.24, 14), 0.03), fx({ a: 0.22 }));
  for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.32; line(p, 8, T.HATCH, [[-0.1 + Math.cos(a) * 3.1, 0.5 + Math.sin(a) * 0.82], [-0.1 + Math.cos(a) * 3.5, 0.5 + Math.sin(a) * 0.95]], 0.07); } // Fugen im Rand
  p.group(); line(p, 0, T.WATER, [[3, 0.9], [4.4, 1.4], [5.4, 1.4], [7, 2]], 0.4, 0.16, THIN); line(p, 1, T.FOAM, [[3.2, 0.92], [4.4, 1.36], [5.4, 1.36]], 0.1, 0.05, THIN);
  board(p, -7.4, -4.8, 1.2, 0.6, T.STONE_L); p.group(); for (let i = 0; i < 12; i++) p.add(0, any(p, [T.LEAF_Y, T.THATCH, T.LEAF_L]), oval(r(p, -7, 6), r(p, 0.4, 1.9), 0.14, 0.08, 6), THIN);
  p.group(); for (const [x, y] of [[4.2, 0.6], [5, 0.9], [-4, 1.6]]) for (const d of [-0.6, -0.2, 0.2, 0.6]) line(p, 0, T.LEAF_M, [[x, y], [x + d * 0.6, y - 0.7], [x + d * 1.3, y - 0.7]], 0.15, 0.03); blades(p, -7.6, 7, 2, 40, 1, GREEN);
}
/** Alte Königsstiege: die Stufen steigen aus dem Gras einen Hang hinauf, seitlich Wangen und ein gestürztes Pfeilerhaupt. */
export function kingsStair(p) {
  rise(p, -9, 9, 1.8, 5.4);
  for (let i = 0; i < 9; i++) { const y = 1.9 - i * 0.66, w = 3.6 - i * 0.2, x = -0.4 + i * 0.24, gap = i === 3 || i === 6; p.group(); const n = 4; for (let k = 0; k < n; k++) { if (gap && k === (i % 4)) continue; const a = x - w + (k / n) * w * 2, b = a + (w * 2) / n - 0.05, d = r(p, -0.08, 0.08); shape(p, 0, k === n - 1 ? T.STONE : T.STONE_L, [[a, y - 0.46 + d], [b, y - 0.46 + d], [b, y + 0.02 + d], [a, y + 0.02 + d]], 0.06); p.add(2, T.WHITE_D, [[a, y - 0.46 + d], [b, y - 0.46 + d], [b - 0.08, y - 0.28 + d], [a + 0.08, y - 0.28 + d]], THIN); } if (p.rng() < 0.8) blades(p, x - w, x + w, y + 0.06, 5, 0.6, DRY, 0.05); }
  oldWall(p, -5.2, -4.1, 1.6, [[0, 2.2], [0.5, 2.8], [1, 2]], { course: 0.6 }); oldWall(p, 3.6, 4.8, 1.7, [[0, 1.2], [0.6, 0.7], [1, 0.6]], { course: 0.6 }); oldColumn(p, -2.1, -3.7, 0.7, 2.4); oldColumn(p, 3.2, -3.6, 0.7, 1); drum(p, 6.2, 1.9, 0.6, 1.5, 1); fallenBlocks(p, -6.6, 1.9, 1.6, 5); foliage(p, 0, [[5.4, -0.8, 1, 0.8]], [T.LEAF_D, T.MOSS, T.LEAF_M, T.LEAF_D], p.rng); blades(p, -9, 9, 2.4, 40, 1.1, DRY);
}
/** Schlachtfeld bei Fornost: ein langer flacher Grabhügel, darauf verrostete Speere, davor ein Helm und ein Schildbuckel. */
export function battlefield(p) {
  rise(p, -10, 9.6, 0.8, 2.9); for (const [x, h, l] of [[-5.8, 3.4, -0.5], [-3.6, 4.4, 0.3], [-0.6, 5, -0.2], [1.8, 3.2, 0.9], [4.6, 4.2, 0.4]]) { const y = 0.6 - 2.6 * (1 - (x / 10) ** 2); p.group(); beam(p, 0, [[x, y], [x + l, y - h]], 0.2, 0.14); if (h > 3.3) shape(p, 3, T.ROCK_M, [[x + l - 0.24, y - h + 0.1], [x + l + 0.02, y - h - 1], [x + l + 0.26, y - h + 0.1]], 0.06); if (x === -0.6) shape(p, 2, T.ROOF_BD, chaikin([[x + l + 0.1, y - h + 0.4], [x + l + 1.4, y - h + 0.7], [x + l + 1.1, y - h + 1.3], [x + l + 1.7, y - h + 1.9], [x + l + 0.2, y - h + 1.7]], 1), 0.06); } // ein Fetzen Fahne
  p.group(); p.add(0, T.SHADOW, oval(-2.2, 1.5, 1.3, 0.24, 10), THIN); shape(p, 1, T.ROCK_M, chaikin([[-3.3, 1.5], [-3.2, 0.4], [-2.4, -0.2], [-1.6, 0.2], [-1.3, 1.5]], 1), 0.08); p.add(3, T.TOWER_D, [[-2.1, 1.5], [-2.1, 0.8], [-1.5, 0.8], [-1.4, 1.5]]); line(p, 3, T.STONE_L, [[-3, 0.5], [-2.5, 0.06]], 0.13, 0.05); p.add(3, T.EARTH, blob(-3, 0.9, 0.3, 0.2, 7, p.rng, 0.3), THIN); // Helm, Rost
  p.group(); shape(p, 0, T.BARK, chaikin([[1.6, 1.5], [2, 0.7], [3.4, 0.5], [4.5, 0.9], [4.2, 1.7], [2.6, 1.9]], 1), 0.08); p.add(2, T.ROCK_M, oval(3, 1.1, 0.46, 0.3, 11)); p.add(3, T.STONE_L, oval(2.88, 1.02, 0.18, 0.1, 8)); for (const q of [[[1.9, 1.2], [2.6, 1.1]], [[3.5, 1.1], [4.3, 1.2]]]) line(p, 2, T.ROCK_M, q, 0.12); line(p, 0, T.STONE_L, [[-7.4, 1.5], [-5.4, 1.2]], 0.16, 0.04); line(p, 0, T.BARK_D, [[-7.6, 1.2], [-7.4, 1.8]], 0.14); // Schild und Klinge
  blades(p, -10, 10, 1.7, 60, 1.3, DRY); blades(p, -8, 8, -0.6, 26, 0.9, DRY);
}
/** Trollhöhle: breiter Felshang mit tiefer Spalte, die Steintür steht schräg davor. */
export function trollDen(p) {
  bluff(p, [[-9.8, 1], [-9, -0.7], [-7.2, -1.5], [-5.6, -3], [-3.4, -4], [-1.6, -5.1], [1.2, -5.3], [3.4, -4.1], [5.6, -2.8], [8, -1.4], [9.8, 1]], 1.2, { tones: [T.ROCK_D, T.ROCK_M, T.TOWER_M], cut: 1.2 });
  p.group(); p.add(0, T.INK, chaikin([[-2.4, 1.3], [-2.2, -1.4], [-1.3, -3.4], [-0.2, -4], [0.9, -2.8], [1.7, -1.4], [1.9, 1.3]], 1), fx({ a: 0.92 })); p.add(1, T.TOWER_D, chaikin([[-1.4, 1.3], [-1.2, -0.8], [-0.3, -2], [0.6, -0.8], [0.9, 1.3]], 1)); line(p, 2, T.STONE_L, [[-2.3, -1.2], [-1.4, -3.4], [-0.3, -4.1]], 0.2, 0.08, THIN);
  p.group(); p.add(0, T.SHADOW, oval(3.2, 1.7, 2, 0.4, 11), THIN); shape(p, 1, T.STONE, [[1.7, 1.6], [1.9, -2], [2.6, -2.5], [3.9, -2.2], [4.3, 1.8]], 0.1); p.add(3, T.ROCK_D, [[3.2, 1.7], [3.2, -2.3], [3.9, -2.2], [4.3, 1.8]], THIN); line(p, 4, T.HATCH, [[2, -0.4], [3.1, -0.3]], 0.1, 0.05); p.add(4, T.TOWER_M, oval(2.3, 0.2, 0.17, 0.24, 9)); mossy(p, -4.6, -3.4, 1.5, 0.35); mossy(p, 4, -3.7, 1.3, 0.3);
  ground(p, 0, 1.8, 4, 0.8, T.EARTH); p.group(); for (let i = 0; i < 7; i++) { const x = r(p, -3.4, 2.4), y = r(p, 1.6, 2.4), a = r(p, -0.3, 0.3); line(p, 0, T.WHITE_D, [[x - 0.42, y - a * 0.4], [x + 0.42, y + a * 0.4]], 0.11, 0.11); for (const s of [-1, 1]) p.add(0, T.WHITE_D, oval(x + s * 0.43, y + s * a * 0.4, 0.12, 0.1, 7)); } p.add(1, T.WHITE_D, oval(-4.2, 1.8, 0.34, 0.28, 10)); p.add(2, T.INK, oval(-4.3, 1.8, 0.09, 0.08, 6)); // Knochen
  nature(p, "tree_pine_1", -9.6, 0.8, 2.8, 5.8); blades(p, -9.4, -2.6, 1.6, 26, 1.1, DRY); blades(p, 4.4, 10, 1.8, 22, 1.1, DRY);
}
/** Waldleute von Eryn Vorn: Windschirm aus Fichtenzweigen zwischen zwei Stämmen, Glut, Felle zum Trocknen, eine wachsame Gestalt. */
export function woodFolk(p) {
  ground(p, 0.4, 0.8, 6.6, 1.2, T.EARTH); p.group(); p.add(0, T.SHADOW, chaikin([[-5.6, 0.8], [-4.8, -2.6], [-0.4, -3], [0.6, 0.8]], 1), HAZE);
  for (const x of [-5.4, -0.4]) beam(p, 0, [[x, 0.8], [x + 0.3, -4.2]], 0.32, 0.22); beam(p, 0, [[-5.6, -3.7], [0.4, -3.9]], 0.26, 0.22); for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const x = -5.8 + i * 0.72 + (k % 2) * 0.3 - k * 0.12, y = -3.7 + k * 1; line(p, 4 + k, any(p, [T.PINE_D, T.PINE_M, T.LEAF_D, T.PINE_D]), [[x, y], [x - 0.1, y + 0.8], [x - r(p, 0.1, 0.5), y + 1.6]], 0.62, 0.1); line(p, 4 + k, T.PINE_L, [[x - 0.12, y + 0.1], [x - 0.2, y + 0.9]], 0.1, 0.03, THIN); }
  p.group(); for (const x of [3.6, 6]) beam(p, 0, [[x, 0.9], [x, -2.4]], 0.18, 0.14); line(p, 1, T.BARK, [[3.2, -2.3], [6.4, -2.4]], 0.16); for (const [x, t] of [[4.1, T.BARK_L], [5.2, T.STONE]]) shape(p, 2, t, chaikin([[x - 0.4, -2.2], [x + 0.45, -2.2], [x + 0.3, -1.4], [x + 0.55, -0.4], [x, -0.8], [x - 0.5, -0.3], [x - 0.26, -1.4]], 1), 0.06); // Häute
  fire(p, 1.6, 1.6, 0.55, false); person(p, 2.9, 1.8, 4.4, -1, T.BARK, { pose: "sit", hair: T.BARK_D, legs: T.BARK_L }); person(p, -6.6, 1.5, 5, -1, T.PINE_D, { hood: true, legs: T.BARK }); p.group(); line(p, 0, T.BARK_L, [[-7.6, 1.8], [-7.2, -4]], 0.16, 0.1); wicker(p, -1.4, 1.5, 0.9, 0.6, [T.ROOF_RD, T.BARK]); blades(p, -8, 7, 2.2, 34, 1, GREEN);
}
/** Grenzwall: Graben und Erdwall quer über den Rücken, darauf Mauerreste und ein verkohlter Palisadenstumpf. */
export function hillsWall(p) {
  rise(p, -13, 13, 1, 3.4); p.group(); p.add(0, T.HILL_D, chaikin([[-12, 1.6], [-6, 1], [2, 1.2], [12, 1.7], [4, 2.5], [-6, 2.4]], 2), fx({ a: 0.6, feather: 0.5 })); // Graben
  oldWall(p, -9.4, -1.6, -0.9, [[0, 0.5], [0.14, 1.6], [0.32, 2.3], [0.5, 4.2], [0.66, 4.8], [0.78, 2.6], [1, 1]], { course: 0.6, moss: 0.5 }); oldWall(p, 0.6, 5.4, -1.2, [[0, 0.7], [0.3, 1.8], [0.6, 1.3], [1, 0.5]], { course: 0.6, moss: 0.6 }); oldWall(p, 7.2, 10.2, 0, [[0, 0.5], [0.4, 1.4], [1, 0.5]], { course: 0.6, moss: 0.6 });
  p.group(); for (const [x, h] of [[-0.9, 1.6], [-0.3, 2.1], [0.2, 1.2], [5.8, 1.7], [6.3, 1.1], [6.8, 1.9]]) { beam(p, 0, [[x, -0.4], [x + r(p, -0.2, 0.2), -0.6 - h]], 0.36, 0.22, T.TOWER_D); } fallenBlocks(p, -4, 1.2, 4.6, 12); fallenBlocks(p, 4, 1.4, 3, 6);
  blades(p, -12, 12, 0.2, 50, 1, DRY); blades(p, -13, 13, 2.8, 50, 1.2, DRY); foliage(p, 0, [[-10.6, -0.2, 1.1, 0.8], [11.4, 0.6, 0.9, 0.7]], [T.LEAF_D, T.MOSS, T.LEAF_Y, T.LEAF_D], p.rng);
}
/** Das Verlassene Wirtshaus: keine Lichter mehr, das Dach eingesunken, der Hof verwachsen. */
export function forsakenInn(p) {
  ground(p, 0, 0.8, 10.4, 1.9, T.EARTH); house(p, 5.4, -0.6, 5, 2.6, MAT.stone, ROOF.thatch, { rh: 2.2, win: 1, door: false, lit: false }); house(p, -1.6, 0, 11, 3.8, MAT.stone, ROOF.thatch, { rh: 3.5, win: 4, chimney: true, lit: false }); p.group(); // durchgebrochenes Dach, darunter Sparren
  p.add(0, T.INK, chaikin([[-0.6, -4.2], [-0.4, -5.6], [0.6, -7], [2.2, -7.1], [3.1, -5.8], [2.8, -4.4], [1.4, -4]], 1), fx({ a: 0.9 })); for (let i = 0; i < 6; i++) line(p, 1, T.BARK, [[-0.2 + i * 0.52, -4.1], [0.2 + i * 0.46, -6.4 + (i % 3) * 0.5]], 0.2, 0.1); line(p, 2, T.BARK_D, [[-0.4, -5.2], [2.8, -5]], 0.16, 0.1); mossy(p, -4.4, -5.6, 1.7, 0.6); mossy(p, 5.8, -4, 1.1, 0.35); mossy(p, -6, -4.2, 0.9, 0.3);
  for (const [x, y, k] of [[-5.7, -2.2, 1], [-3, -2.2, 0], [2.5, -2.2, 1]]) { p.group(); shape(p, 0, T.BARK, [[x - 0.75, y - 0.4], [x + 0.75, y - 0.15], [x + 0.75, y + 0.18], [x - 0.75, y - 0.06]], 0.06); if (k) shape(p, 1, T.BARK_L, [[x - 0.75, y + 0.45], [x + 0.75, y + 0.1], [x + 0.75, y + 0.4], [x - 0.75, y + 0.76]], 0.06); } // Bretter vor den Fenstern
  p.group(); for (let i = 0; i < 16; i++) p.add(0, any(p, [T.LEAF_D, T.MOSS, T.LEAF_M]), chaikin(blob(-6.4 + r(p, -0.6, 0.8), -r(p, 0, 3.4), r(p, 0.24, 0.5), r(p, 0.2, 0.36), 8, p.rng, 0.3), 1)); // Efeu an der Ecke
  p.group(); beam(p, 0, [[9, 1.1], [8.7, -4.6]], 0.36, 0.3); line(p, 3, T.BARK_D, [[8.7, -4.4], [10.7, -4.1]], 0.24, 0.2); line(p, 4, T.TOWER_M, [[10.4, -4.1], [10.4, -3.4]], 0.08); shape(p, 4, T.BARK, [[9.8, -1.7], [9.2, -2.9], [10.4, -3.5], [11.1, -2.3]], 0.09); line(p, 6, T.HATCH, [[9.7, -2.6], [10.5, -2.9]], 0.1, 0.05); // Schild an einem Haken
  board(p, -9.8, -7.4, 1.6, 0.8); for (const [x, y, w] of [[4.8, 1.2, 1.4], [6, 1.7, 0.9]]) stone(p, x, y, w, w * 0.55, { moss: true }); foliage(p, 0, [[-8, -0.6, 1.3, 1.1], [8, -0.2, 1, 0.8]], [T.MOSS, T.LEAF_D, T.LEAF_Y, T.PINE_D], p.rng); blades(p, -10.4, 10.4, 1.8, 70, 1.7, DRY); blades(p, -7, 7, 0.4, 24, 1.1, DRY);
}
/** Hof nach der Flut: ein Giebel steht noch, das Dach ist auf den Boden gerutscht, Schlamm bis zur Schwelle. */
export function floodedFarm(p) {
  ground(p, 0, 1, 11, 2.1, T.SAND_D); p.group();
  const wall = [[-6.6, 0.6], [-6.6, -3], [-5.2, -3.3], [-3.9, -5.9], [-3, -5.6], [-2.4, -4.2], [-1.6, -3.1], [-0.4, -2.8], [0.6, -1.6], [1.8, -1.4], [2.6, -0.5], [2.8, 0.6]]; p.add(0, T.INK, offset(wall, 0.1), fx({ foot: { y: 0.8, len: 0.6 } })); p.add(1, T.WHITE_D, wall, fx({ foot: { y: 0.8, len: 0.6 } })); p.add(2, T.STONE, clip(wall, -2.2, -8, -2.6, 2), THIN); // gebrochene Wand
  for (let i = 0; i < 16; i++) { const x = r(p, -6.2, 1.6), y = r(p, -2.4, 0.2); if (y > -0.4 - (1 - x) * 0.3) p.add(3, any(p, [T.STONE_L, T.STONE, T.ROCK_M]), rect(x, y - 0.3, x + r(p, 0.5, 0.9), y), THIN); } p.add(4, T.TOWER_D, [[-5.4, 0.6], [-5.4, -1.9], [-4.2, -1.9], [-4.2, 0.6]]); p.add(4, T.TOWER_D, rect(-3, -2.2, -2.2, -1.3)); line(p, 5, T.EARTH, [[-6.6, -0.9], [-3, -1.1], [1.6, -0.9]], 0.18, 0.12, THIN); // Flutmarke
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[-1.2, 1.4], [0, -0.6], [2.6, -2], [5.8, -1.4], [7, 0.4], [6.4, 1.5]], 1), 0.1); for (let i = 0; i < 26; i++) { const x = r(p, -0.4, 6.2), y = r(p, -1.2, 1); line(p, 2, any(p, [T.THATCH, T.BARK, T.THATCH_D]), [[x, y], [x + 0.5, y + 0.6]], 0.1, 0.03, THIN); } p.add(3, T.MOSS, chaikin(blob(3.4, -1.3, 1.5, 0.36, 10, p.rng, 0.25), 1), THIN); for (const q of [[[1.2, -0.9], [2.2, -3.4]], [[3.4, -1.7], [3.2, -3.6]], [[4.8, -1.5], [5.8, -2.9]]]) beam(p, 3, q, 0.22, 0.12); // abgerutschtes Strohdach
  p.group(); for (const q of [[[6.6, 1.6], [8.2, 0.2], [9.8, -1]], [[7.4, 1.8], [9, 1.2], [11, 1.4]], [[7.6, 0.9], [8, -0.8], [7.6, -2]]]) { line(p, 0, T.INK, q, 0.56, 0.22); line(p, 1, T.STONE_L, q, 0.42, 0.12); line(p, 2, T.STONE, q.map(([x, y]) => [x, y + 0.1]), 0.13, 0.05); } // Treibholz
  p.group(); for (const [a, b] of [[1.2, 1.05], [0.95, 0.8]]) for (let i = 0; i < 20; i++) { const s = (i / 20) * 6.283, t = ((i + 1) / 20) * 6.283; line(p, 0, a > 1 ? T.INK : T.BARK, [[-9 + Math.cos(s) * a, 0.7 + Math.sin(s) * b], [-9 + Math.cos(t) * a, 0.7 + Math.sin(t) * b]], 0.24, 0.24); } for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; line(p, 1, T.BARK, [[-9 - Math.cos(a), 0.7 - Math.sin(a) * 0.86], [-9 + Math.cos(a), 0.7 + Math.sin(a) * 0.86]], 0.13); } p.add(3, T.SAND_D, chaikin([[-10.8, 2.1], [-10, 1], [-8.4, 0.9], [-7.2, 2.1]], 1)); // Rad, halb im Schlamm
  blades(p, -10.8, 11, 2.2, 60, 1.4, DRY); blades(p, -6, -1, 0.9, 16, 1.2, DRY);
}
/** Vorwerke von Carn Dûm: das Tor ist nur noch eine Bresche, durch die man den grauen Hang sieht. */
export function outworks(p) {
  const M = { l: T.MORD_M, m: T.ASH, d: T.TOWER_D, dd: T.MORD_D }; ground(p, 0, 0.8, 12.6, 2.2, T.ASH); outcrop(p, -11, 0.8, 5, 4.6, [T.MORD_M, T.ASH, T.MORD_D]); outcrop(p, 11.2, 0.8, 4.6, 3.4, [T.MORD_M, T.ASH, T.MORD_D]);
  oldWall(p, -10.4, -2.4, 0.8, [[0, 1.4], [0.12, 3], [0.26, 4.4], [0.4, 3.2], [0.56, 6], [0.7, 8.6], [0.82, 9.4], [0.92, 8.2], [1, 4.6]], { m: M, moss: 0, course: 0.72, arches: [[-5, 0.7, 5]] });
  oldWall(p, 2.6, 10.6, 0.8, [[0, 4], [0.08, 7], [0.22, 6.2], [0.36, 3.2], [0.55, 4.2], [0.7, 2.4], [0.86, 3], [1, 0.8]], { m: M, moss: 0, course: 0.72 });
  p.group(); for (const [q, w] of [[[[-2.2, 1.4], [-1.4, -3.6]], 0.4], [[[-1, 1.7], [2, -1.6]], 0.36], [[[1.9, 1.5], [2.1, -2.2]], 0.34]]) beam(p, 0, q, w, w * 0.7, T.TOWER_M); line(p, 3, T.ROCK_M, [[-1.9, -0.6], [1.4, -0.9]], 0.14, 0.1); // verkohlte Torbalken
  fallenBlocks(p, 0.4, 1.6, 4.6, 14, M); fallenBlocks(p, -8.6, 1.7, 3, 6, M); p.group(); for (const [x, y, w] of [[-6, 1.6, 2.4], [5.6, 1.7, 2.2], [0, 2, 1.5]]) p.add(0, T.SNOW_S, chaikin([[x - w, y + 0.14], [x - w * 0.5, y - 0.2], [x + w * 0.4, y - 0.26], [x + w, y + 0.14], [x, y + 0.22]], 1), THIN); blades(p, -12, 12, 2, 36, 0.9, [T.THATCH_D, T.ASH, T.BARK]);
}
