/**
 * Die drei kleinen Dörfer des Breelands als Körper (solid_breeland.js), aus den Bauteilen von Bree und dem Auenland:
 * - Stadel: beiderseits der Oststraße, vor allem Hobbits. Höhlen in einem flachen Südosthang, wenige Häuser.
 * - Schlucht: tief in einem engen Tal zwischen hohen Hängen, Häuser am Hang, Höhlen darin, nach Süden offen.
 * - Archet: Holzhäuser auf einer Lichtung im Chetwald, dazwischen Holzstapel und Stümpfe.
 * Maße in Daten-Pixeln um site.at, das Land liegt auf Höhe 0.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, shrub, soften, tree } from "./solid_parts.js";
import { pine } from "./solid_fords.js";
import { gardenPatch, hobbitHole, orchardTree } from "./solid_auenland.js";
import { breeHouse, shed, woodpile } from "./solid_bree.js";

const smooth = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

/**
 * Hang als Streifen um einen Mittelpunkt: von Winkel a0 bis a1, von Halbmesser r0 bis r1. high(x, y) gibt die Höhe, an allen
 * Rändern taucht er in den Boden. Zeilen und Spalten sind versetzt, damit keine Strahlen entstehen.
 */
function bank(b, [cx, cy], [a0, a1], [r0, r1], high, plain) {
  const n = plain ? 12 : 26, m = plain ? 4 : 8, first = b.data.length;
  const at = (i, k) => {
    const a = a0 + ((a1 - a0) * Math.max(0, Math.min(n, i + (k % 2) * 0.5 * (i > 0 && i < n)))) / n, r = r0 + ((r1 - r0) * k) / m;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    return [x, y, i === 0 || i === n || k === 0 || k === m ? -0.12 : high(x, y)];
  };
  for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) b.quad(at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), STUFF.GREEN, EDGE.NONE);
  const e = 0.15;
  soften(b, first, (x, y) => [(high(x - e, y) - high(x + e, y)) / (2 * e), (high(x, y - e) - high(x, y + e)) / (2 * e)], STUFF.GREEN);
}

/** Getretener Weg, folgt der Höhe und läuft an beiden Enden schmal aus. */
function track(b, line, wide, zOf = () => 0) {
  const side = line.map(([x, y], i) => {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const w = (i === 0 || i === line.length - 1 ? 0.12 : 0.5) * wide, nx = (-(q[1] - p[1]) / l) * w, ny = ((q[0] - p[0]) / l) * w;
    return [[x - nx, y - ny, zOf(x - nx, y - ny) + 0.02], [x + nx, y + ny, zOf(x + nx, y + ny) + 0.02]];
  });
  for (let i = 0; i + 1 < side.length; i++) b.quad(side[i][0], side[i][1], side[i + 1][1], side[i + 1][0], STUFF.WALL, EDGE.NONE);
}

/** Ziehbrunnen mit kleinem Dach. */
export function well(b, [x, y, z = 0], angle, { plain = false } = {}) {
  b.loft([ring(8, 0.19, z - 0.08, { cx: x, cy: y }), ring(8, 0.18, z + 0.17, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(ring(8, 0.18, z + 0.17, { cx: x, cy: y }), STUFF.DARK);
  if (plain) return b;
  const at = frameAt([x, y, z], angle);
  for (const s of [-1, 1]) b.beam(at(s * 0.19, 0, 0), at(s * 0.19, 0, 0.46), 0.045, 0.045, STUFF.ROCK);
  for (const s of [-1, 1]) b.quad(at(-0.27, s * 0.17, 0.42), at(0.27, s * 0.17, 0.42), at(0.27, 0, 0.56), at(-0.27, 0, 0.56), STUFF.ROOF, EDGE.NONE);
  return b;
}

/** Häuser aus einer Liste [x, y, Winkel, Breite, Giebel nach vorn]. */
function houses(b, list, plain, zOf = () => 0) {
  for (const [x, y, a, w, gable] of list) breeHouse(b, [x, y, zOf(x, y)], a, { wide: w, deep: w * 0.6, high: 0.27 + w * 0.09, roof: 0.2 + w * 0.09, gable: Boolean(gable), plain });
}
function holes(b, list, plain, zOf, rng) {
  for (const [x, y, a, w, n] of list) hobbitHole(b, [x, y, zOf(x, y) - 0.06], a, { wide: w, high: w * 0.46, doorSize: 0.35, windows: n, hasMound: true, garden: true, hedge: rng() < 0.5, plain, rng });
}
function trees(b, list, plain, zOf, rng) { for (const [x, y, h] of list) orchardTree(b, [x, y, zOf(x, y) - 0.04], h, rng, { plain }); }

/** Stadel: Die Oststraße läuft bei y = 0 frei hindurch. */
export function buildStaddle(plain = false) {
  const b = new Solid(), rng = dice(1409);
  // flacher Rücken im Nordwesten, seine Seite nach Südosten trägt die Höhlen
  const high = (x, y) => 0.85 * smooth(1.05 - Math.hypot((x + 1.0) / 3.1, (y + 2.75) / 1.55)) - 0.03;
  const first = b.data.length, n = plain ? 16 : 28, turns = plain ? [1, 0.7, 0.35] : [1, 0.84, 0.67, 0.5, 0.33, 0.16];
  const rings = turns.map((q, k) => Array.from({ length: n }, (_, i) => {
    const a = ((i + (k % 2) * 0.5) / n) * TAU, x = -1.0 + Math.cos(a) * 3.25 * q, y = -2.75 + Math.sin(a) * 1.62 * q;
    return [x, y, k ? high(x, y) : -0.12];
  }));
  b.loft(rings, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rings.at(-1), STUFF.GREEN, EDGE.NONE);
  const e = 0.15;
  soften(b, first, (x, y) => [(high(x - e, y) - high(x + e, y)) / (2 * e), (high(x, y - e) - high(x, y + e)) / (2 * e)], STUFF.GREEN);

  holes(b, [
    [-2.75, -1.75, 1.75, 1.15, 2], [-0.95, -1.55, 1.5, 1.35, 2], [0.95, -1.95, 1.05, 1.2, 1], // im Hang nördlich der Straße
    [-2.5, 2.1, -1.35, 1.15, 2], [1.0, 2.35, -1.75, 1.2, 2], // eigene kleine Kuppen im Süden
  ], plain, () => 0, rng);
  houses(b, [
    [2.5, -1.45, 1.62, 0.84], [3.55, -2.3, 1.2, 0.68, 1], [2.85, 1.4, -1.5, 0.8], [-0.7, 1.35, -1.66, 0.74],
    [-3.75, 1.35, -1.4, 0.66, 1], [-3.95, -1.3, 1.72, 0.7],
  ], plain);
  if (!plain) {
    gardenPatch(b, [2.35, 2.75, 0], 0.2, 1.05, 0.72); gardenPatch(b, [-0.75, 2.75, 0], -0.15, 0.95, 0.62); gardenPatch(b, [2.35, -2.75, 0], 0.1, 0.9, 0.62);
    shed(b, [3.75, 1.95, 0], 0.5); woodpile(b, [1.9, 1.55, 0], 0.1); woodpile(b, [-3.2, -1.35, 0], 1.6);
  }
  trees(b, [[-3.7, -2.7, 0.6], [1.7, -3.1, 0.56], [-1.6, 2.2, 0.52], [3.6, -3.2, 0.58], [-3.5, 2.6, 0.6], [0.2, 3.3, 0.54], [3.7, 2.9, 0.56]].slice(0, plain ? 3 : 7), plain, () => 0, rng);
  return b;
}

/** Schlucht: tiefes, enges Tal zwischen zwei hohen Hangrücken, offen nach Süden. Unten Weg und Brunnen, Häuser stehen am Hang, die Hobbits wohnen darin. */
export function buildCombe(plain = false) {
  const b = new Solid(), rng = dice(1410);
  const from = 2.0, to = 7.42; // Winkel von Südwesten über Norden bis Südosten
  const high = (x, y) => {
    let a = Math.atan2(y, x * 1.12); if (a < 1.57) a += TAU;
    const along = smooth((a - from) / 1.0) * smooth((to - a) / 1.0), r = Math.hypot(x * 1.12, y) / (1 + 0.05 * Math.sin(a * 3 + 1) + 0.04 * Math.cos(a * 5));
    const across = smooth((r - 1.35) / 1.95) * smooth((6.5 - r) / 3.9);
    return along * across * (2.45 + 0.5 * Math.sin(a * 2.6 + 0.6) + 0.2 * Math.sin(a * 6 + r)) - 0.04; // Kuppen und Sättel statt eines gleichmäßigen Walls
  };
  bank(b, [0, 0], [from, to], [1.3, 6.5], high, plain);
  const sit = (x, y) => Math.max(0, high(x, y));
  track(b, [[0.55, 5.7], [0.4, 4.6], [0.0, 3.5], [0.2, 2.4], [0.1, 1.3], [-0.05, 0.3]], 0.34);
  // Häuser quer zum Hang, der Sockel gleicht die Neigung aus
  for (const [x, y, a, w, gable] of [[-2.6, -0.65, 0.75, 0.84], [2.75, -0.55, 2.4, 0.8], [-1.6, 2.35, 0.1, 0.84, 1], [1.8, 2.5, 3.0, 0.84], [-0.75, -2.55, 1.4, 0.8], [1.15, -2.65, 1.75, 0.74, 1]])
    house(b, [x, y, sit(x + Math.cos(a) * w * 0.15, y + Math.sin(a) * w * 0.15)], a, w, w * 0.6, 0.27 + w * 0.09, { roof: 0.2 + w * 0.09, sink: 0.75, over: 0.055, wall: STUFF.STONE, gable: Boolean(gable), plain });
  // Höhlen im Hang, die runden Türen schauen ins Tal
  for (const [x, y, a, w, n] of [[0.05, -1.4, 1.57, 1.45, 2], [-1.15, -0.65, 1.05, 1.2, 2], [1.25, -0.7, 2.05, 1.25, 2], [-1.35, 0.95, 0.6, 1.1, 1], [1.45, 1.0, 2.5, 1.1, 1]])
    hobbitHole(b, [x, y, 0.02], a, { wide: w, high: w * 0.5, doorSize: 0.46, windows: n, hasMound: true, chimney: true, garden: n > 1, plain, rng });
  if (!plain) {
    well(b, [0.45, 0.5, 0], 0.4); woodpile(b, [-0.75, 1.75, 0], 0.2);
    gardenPatch(b, [-1.0, 4.1, 0], 0.1, 0.95, 0.65); gardenPatch(b, [1.75, 4.25, 0], -0.12, 0.9, 0.62);
    for (const [x, y] of [[-2.6, 0.35], [2.0, -1.75], [-2.45, 1.75], [2.6, 1.9]]) shrub(b, [x, y, sit(x, y) - 0.02], 0.17 + rng() * 0.08, rng); // Hecken an den Stufen im Hang
  }
  // Obstbäume im Tal und wenige einzelne auf den Rücken: Hier ist Wiese, kein Wald
  trees(b, [[-0.95, 3.4, 0.5], [1.05, 3.6, 0.52], [-3.75, -1.7, 0.66], [-3.5, 0.9, 0.6], [3.7, -1.45, 0.68], [0.95, -3.6, 0.62], [-0.8, -3.8, 0.7], [3.45, 1.7, 0.58], [-0.45, 0.35, 0.46]].slice(0, plain ? 6 : 9), plain, sit, rng);
  return b;
}

/** Gestapelte Stämme, quer zu a, rows Lagen hoch. */
function logs(b, [x, y], a, long, r, rows, plain) {
  const at = frameAt([x, y, 0], a), n = plain ? 5 : 7;
  for (let k = 0; k < rows; k++) for (let i = 0; i < rows + 1 - k; i++) {
    const v = (i - (rows - k) / 2) * r * 2.02, z = r * (0.9 + k * 1.72), off = ((i * 7 + k * 3) % 5) * 0.03 - 0.06, end = (u) => Array.from({ length: n }, (_, q) => { const w = (q / n) * TAU; return at(u, v + Math.cos(w) * r, z + Math.sin(w) * r); });
    const [p, q] = [end(-long / 2 + off), end(long / 2 + off)];
    b.loft([p, q], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(p, STUFF.WALL).cap(q, STUFF.WALL);
  }
}

/** Archet: wenige Holzhäuser auf einer Lichtung, ringsum der Chetwald. Man lebt vom Holz: Stapel, Sägebock, Stümpfe. */
export function buildArchet(plain = false) {
  const b = new Solid(), rng = dice(1412);
  track(b, [[0.9, 5.5], [0.8, 4.5], [0.3, 3.4], [0.2, 2.3], [0.35, 1.2], [0.0, 0.4]], 0.34);
  for (const [x, y, a, w, gable] of [[-0.35, -1.75, 1.5, 1.05], [-2.05, -0.35, 0.35, 0.86, 1], [1.85, -0.85, 2.6, 0.9], [-1.85, 1.75, -0.25, 0.8], [2.2, 1.25, 3.3, 0.76, 1]])
    house(b, [x, y, 0], a, w, w * 0.62, 0.3 + w * 0.06, { roof: 0.3 + w * 0.08, over: 0.09, wall: STUFF.ROCK, gable: Boolean(gable), plain });
  const piles = [[0.75, -0.55, 0.3, 1.1, 3], [-0.75, 2.6, 1.35, 1.2, 3], [2.1, 2.75, 0.2, 1.3, 2], [-2.95, 0.9, 1.5, 0.95, 2]];
  for (const [x, y, a, l, n] of plain ? piles.slice(0, 3) : piles) logs(b, [x, y], a, l, 0.1, n, plain);
  if (plain) return b;
  shed(b, [3.0, 0.1, 0], 1.4); shed(b, [-1.2, -0.75, 0], 0.6);
  well(b, [-0.55, 0.65, 0], 0.3);
  for (const s of [-1, 1]) { const at = frameAt([1.15, 1.95, 0], 0.7); b.beam(at(s * 0.3, -0.13, 0), at(s * 0.3, 0.13, 0.3), 0.04, 0.04, STUFF.ROCK).beam(at(s * 0.3, 0.13, 0), at(s * 0.3, -0.13, 0.3), 0.04, 0.04, STUFF.ROCK); if (s > 0) b.beam(at(-0.55, 0, 0.2), at(0.55, 0, 0.22), 0.13, 0.13, STUFF.ROCK); } // Sägebock
  for (let i = 0, set = []; i < 200 && set.length < 17; i++) { // Stümpfe am Rand des Schlags
    const a = -0.2 + rng() * 3.6, r = 2.9 + rng() * 2.3, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (Math.abs(x - 0.7) < 0.5 && y > 0 || set.some(([p, q]) => Math.hypot(p - x, q - y) < 0.6) || Math.hypot(x - 2.1, y - 2.75) < 0.95 || Math.hypot(x + 0.75, y - 2.6) < 0.8) continue;
    set.push([x, y]); const w = 0.09 + rng() * 0.05, top = ring(6, w, 0.13 + rng() * 0.06, { cx: x, cy: y }); b.loft([ring(6, w * 1.35, -0.05, { cx: x, cy: y }), top], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(top, STUFF.WALL);
  }
  return b;
}

/** Wald um Archet als eigener Körper: Das Laub ist hier STONE, nur dieser Stoff nimmt den Farbton des Kartenstils an. */
export function buildArchetWood(plain = false) {
  const b = new Solid(), rng = dice(1411), wood = [];
  for (let i = 0; i < 400 && wood.length < (plain ? 24 : 58); i++) { // auf drei Seiten dicht, nach Süden offen
    const a = 2.3 + rng() * 4.35, r = 3.25 + rng() * 2.7, p = [Math.cos(a) * r, Math.sin(a) * r];
    if (!wood.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < (plain ? 0.85 : 0.56))) wood.push([...p, 1.05 + rng() * 0.6]);
  }
  for (const [x, y, h] of wood) (h > 1.5 ? pine : tree)(b, [x, y, -0.04], h > 1.5 ? h * 1.15 : h, rng, { stuff: STUFF.STONE, needles: STUFF.STONE, plain: true });
  return b;
}
