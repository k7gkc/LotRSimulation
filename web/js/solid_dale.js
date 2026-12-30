/**
 * Thal als Körper (solid_dale.js): die wiederaufgebaute Stadt der Menschen in der Schleife des Eilend, südlich des Haustors. Helle
 * Ringmauer mit zwei Toren, dichte Dächer, Glockentürme, dahinter die Halle des Königs auf einer Terrasse. Auf dem Markt ein Brunnen
 * mit buntem Pflaster, von ihm laufen Rinnen durch die Gassen. Der Weg zum Haustor führt über eine Steinbrücke.
 *
 * Drei Körper: buildDaleWalls (Mauer, Türme, Halle, Boden), buildDaleHouses (Häuser, Markt), buildDaleRoad (Weg und Brücke, eigener
 * Punkt). Maße in Daten-Pixeln um site.at, das Land liegt auf Höhe 0.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, archBridge, dice, frameAt, lengthOf, opening, shrub, steps, tower, tree, wallRun } from "./solid_parts.js";

const FLOOR = 0.12, HILL = 0.78; // Höhe der Gassen und der Terrasse
/** Ecken der Ringmauer: Winkel und Halbmesser, kein Kreis. Zwischen den Toren stehen Türme. */
const RIM = [[-1.96, 4.25], [-1.62, 4.3], [-1.0, 4.45], [-0.42, 4.7], [0.12, 4.5], [0.72, 4.55], [1.3, 4.35], [1.72, 4.3], [2.35, 4.6], [2.95, 4.75], [3.55, 4.4], [4.02, 4.45]].map(([a, r]) => [Math.cos(a) * r, Math.sin(a) * r]);
const NORTH = 0, SOUTH = 6; // zwischen diesen Ecken und der nächsten liegt ein Tor
const inRim = (q, z) => RIM.map(([x, y]) => [x * q, y * q, z]);
const midOf = (i) => { const p = RIM[i], q = RIM[(i + 1) % RIM.length]; return { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], face: Math.atan2(-(q[0] - p[0]), q[1] - p[1]), wide: Math.hypot(q[0] - p[0], q[1] - p[1]) }; };
const TERRACE = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU + 0.1, r = 1 + 0.07 * Math.sin(i * 2.3); return [0.55 + Math.cos(a) * 1.75 * r, -1.5 + Math.sin(a) * 1.22 * r]; });
const MARKET = [0.15, 1.35];
const onHill = (x, y, grow = 1) => Math.hypot((x - 0.55) / 1.75, (y + 1.5) / 1.22) < grow;
const noEdge = (plain, edge = EDGE.SIDES) => (plain ? EDGE.NONE : edge);

/** Haus dicht an dicht: Mauern, steiles Dach mit Überstand, Tür, Fenster vorn und hinten. */
function dwelling(b, [x, y, z], a, wide, deep, high, roof, { gable = false, chimney = true, plain = false } = {}) {
  const at = frameAt([x, y, z], a), turned = gable ? (u, v, h) => at(v, u, h) : at, [half, run] = gable ? [deep / 2, wide / 2] : [wide / 2, deep / 2], over = 0.05, eave = high - (over / run) * roof + 0.012, top = high + roof + 0.012;
  b.box([x, y, z - 0.1], a, wide, deep, high + 0.1, { stuff: STUFF.WALL, roof, along: !gable, edge: noEdge(plain) });
  if (plain) return;
  for (const s of [-1, 1]) b.quad(turned(-half - over, s * (run + over), eave), turned(half + over, s * (run + over), eave), turned(half + over, 0, top), turned(-half - over, 0, top), STUFF.ROOF, EDGE.ALL);
  opening(b, at, -wide * 0.12, deep / 2, 0, Math.min(0.15, wide * 0.26), Math.min(0.3, high * 0.6));
  opening(b, at, wide * 0.24, deep / 2, high * 0.52, 0.1, high * 0.28, { stuff: STUFF.WINDOW });
  opening(b, frameAt([x, y, z], a + Math.PI), wide * 0.1, deep / 2, high * 0.5, 0.1, high * 0.28, { stuff: STUFF.WINDOW });
  if (chimney) { const [px, py, pz] = turned(half * 0.55, run * 0.3, high + roof * 0.45); b.box([px, py, pz], a, 0.1, 0.1, roof * 0.8, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
}

/** Glockenturm: vierkantig, oben eine offene Laube mit der Glocke, darüber ein spitzer Helm. */
function belfry(b, [x, y, z], a, wide, high, helm, plain) {
  const at = frameAt([x, y, z], a), sq = (w, h) => [[-w, -w], [w, -w], [w, w], [-w, w]].map(([u, v]) => at(u, v, h)), w = wide / 2, room = wide * 0.95;
  b.loft([sq(w * 1.12, -0.1), sq(w, high * 0.22), sq(w * 0.94, high)], { stuff: STUFF.STONE, edge: noEdge(plain) });
  b.loft([sq(w * 1.16, high), sq(w * 1.16, high + 0.07)], { stuff: STUFF.STONE, edge: noEdge(plain, EDGE.ENDS) }).cap(sq(w * 1.16, high + 0.07), STUFF.STONE);
  const sill = high + 0.07, eave = sill + room;
  if (plain) b.loft([sq(w * 0.9, sill), sq(w * 0.9, eave)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  else {
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box(at(u * w * 0.8, v * w * 0.8, sill), a, w * 0.34, w * 0.34, room, { stuff: STUFF.STONE, edge: EDGE.NONE });
    const [cx, cy] = at(0, 0), bell = (r, h) => ring(7, r, z + h, { cx, cy });
    b.loft([bell(w * 0.56, sill + room * 0.2), bell(w * 0.36, sill + room * 0.5), bell(w * 0.14, sill + room * 0.78)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
    for (let i = 0; i < 4; i++) { const side = frameAt([x, y, z], a + (i * Math.PI) / 2); opening(b, side, 0, w * 1.0, high * 0.62, w * 0.36, high * 0.13, { shape: "bogen" }); opening(b, side, 0, w * 1.05, high * 0.3, w * 0.3, high * 0.1); }
    opening(b, at, 0, w * 1.13, 0, w * 0.7, 0.32, { shape: "bogen" });
  }
  b.loft([sq(w * 1.26, eave - 0.03), sq(w * 1.26, eave + 0.03), sq(w * 0.62, eave + helm * 0.36), sq(0.008, eave + helm)], { stuff: STUFF.ROOF, edge: noEdge(plain) });
}

/** Tor: zwei Rundtürme mit Helm, dazwischen der Bogen mit Wehrgang. */
function gatehouse(b, i, plain) {
  const { at: p, face, wide } = midOf(i), at = frameAt([p[0], p[1], 0], face), half = wide / 2;
  b.box(at(0, 0, -0.2), face, wide, 0.46, 1.28, { stuff: STUFF.STONE, edge: EDGE.NONE });
  for (const s of [-1, 1]) {
    const [x, y] = at(s * half, 0.06);
    tower(b, [x, y, 0], 0.37, 1.35, { top: "dach", roof: 0.85, n: plain ? 6 : 10, plain });
    if (!plain) opening(b, frameAt([x, y, 0], face), 0, 0.345, 0.78, 0.08, 0.24, { shape: "bogen", stuff: STUFF.WINDOW });
  }
  for (const turn of [0, Math.PI]) opening(b, frameAt([p[0], p[1], 0], face + turn), 0, 0.23, 0, 0.62, 0.78, { shape: "bogen" });
  if (!plain) for (const u of [-0.4, -0.13, 0.13, 0.4]) b.box(at(u, 0.16, 1.08), face, 0.15, 0.1, 0.13, { stuff: STUFF.STONE, edge: EDGE.NONE });
}

/** Halle des Königs: hohe Fenster, Strebepfeiler, steiles Schieferdach, Giebel zum Markt. */
function hall(b, [x, y, z], a, wide, deep, high, roof, plain) {
  const at = frameAt([x, y, z], a);
  b.box([x, y, z - 0.1], a, wide + 0.18, deep + 0.18, 0.18, { stuff: STUFF.WALL, edge: EDGE.NONE });
  b.box([x, y, z + 0.08], a, wide, deep, high, { stuff: STUFF.STONE, roof, along: true, edge: noEdge(plain) });
  for (const s of [-1, 1]) b.quad(at(-wide / 2 - 0.07, s * (deep / 2 + 0.07), high + 0.02), at(wide / 2 + 0.07, s * (deep / 2 + 0.07), high + 0.02), at(wide / 2 + 0.07, 0, high + roof + 0.1), at(-wide / 2 - 0.07, 0, high + roof + 0.1), STUFF.ROOF, noEdge(plain, EDGE.ALL));
  // Vorbau mit eigenem Giebel
  const [px, py] = at(0, deep / 2 + 0.12); b.box([px, py, z], a, 0.62, 0.5, high * 0.96, { stuff: STUFF.STONE, roof: roof * 0.8, along: false, edge: noEdge(plain) });
  if (plain) return;
  opening(b, at, 0, deep / 2 + 0.37, 0.08, 0.34, high * 0.72, { shape: "bogen" });
  for (const turn of [0, Math.PI]) for (const u of turn ? [-0.62, -0.2, 0.2, 0.62] : [-0.72, -0.48, 0.48, 0.72]) {
    const side = frameAt([x, y, z], a + turn); opening(b, side, u * wide * 0.56, deep / 2, 0.24, 0.12, high * 0.62, { shape: "bogen", stuff: STUFF.WINDOW });
  }
  for (const turn of [Math.PI / 2, -Math.PI / 2]) opening(b, frameAt([x, y, z], a + turn), 0, wide / 2, 0.24, 0.24, high * 0.9, { shape: "bogen", stuff: STUFF.WINDOW });
}

/** Mauer, Türme, Boden und Halle. */
export function buildDaleWalls(plain = false) {
  const b = new Solid(), n = RIM.length, rng = dice(2941);
  // Böschung, die im Boden ausläuft, und das Pflaster der Stadt
  const skirt = (q, z) => { const m = plain ? 1 : 3; return RIM.flatMap((p, i) => { const e = RIM[(i + 1) % n]; return Array.from({ length: m }, (_, k) => { const t = k / m, x = p[0] + (e[0] - p[0]) * t, y = p[1] + (e[1] - p[1]) * t, w = q > 1.05 ? 1 + 0.05 * Math.sin(i * 1.9 + k * 1.3) : 1; return [x * q * w, y * q * w, z]; }); }); };
  b.loft([skirt(1.24, -0.12), skirt(1.13, 0.03), skirt(1.0, 0.13)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
  b.cap(inRim(0.99, FLOOR), STUFF.WALL);
  for (let i = 0; i < n; i++) if (i !== NORTH && i !== SOUTH) wallRun(b, [RIM[i], RIM[(i + 1) % n]], { high: 0.82, thick: 0.26, plain });
  for (const i of [NORTH, SOUTH]) gatehouse(b, i, plain);
  for (let i = 2; i < n; i++) if (i !== SOUTH && i !== SOUTH + 1) tower(b, [...RIM[i], 0], 0.34, 1.02, { n: plain ? 6 : 8, plain });

  // Terrasse mit Stützmauer und Treppe zum Markt
  const hill = (q, z) => TERRACE.map(([x, y]) => [0.55 + (x - 0.55) * q, -1.5 + (y + 1.5) * q, z]);
  b.loft([hill(1.05, 0), hill(1, HILL + 0.07)], { stuff: STUFF.STONE, edge: noEdge(plain, EDGE.ENDS) }).loft([hill(1, HILL + 0.07), hill(0.94, HILL + 0.07), hill(0.94, HILL)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(hill(0.94, HILL), STUFF.WALL);
  steps(b, [0.35, 0.42, FLOOR], [0.42, -0.4, HILL + 0.02], 0.62, { n: 6, plain });
  hall(b, [0.35, -1.62, HILL], Math.PI / 2, 1.75, 0.86, 0.72, 0.66, plain);
  belfry(b, [1.62, -1.78, HILL], Math.PI / 2, 0.52, 1.75, 1.05, plain);
  belfry(b, [-2.35, 0.55, FLOOR], 0.25, 0.42, 1.55, 0.8, plain);
  belfry(b, [2.55, 1.75, FLOOR], 2.7, 0.4, 1.35, 0.78, plain);
  for (const [x, y, h] of plain ? [] : [[-0.95, -1.55, 0.62], [1.55, -0.85, 0.55], [-0.45, -0.72, 0.5]]) tree(b, [x, y, HILL], h, rng, { plain: true });
  if (!plain) for (const [a, r] of [[0.35, 4.95], [0.55, 5.0], [2.6, 5.05], [3.2, 5.05], [-0.75, 4.95], [4.3, 4.85]]) shrub(b, [Math.cos(a) * r, Math.sin(a) * r], 0.17, rng);
  return b;
}

/** Marktstand: Tisch und schräges Tuch auf vier Stangen. */
function stall(b, x, y, a, cloth, plain) {
  const at = frameAt([x, y, FLOOR], a);
  b.quad(at(-0.21, 0.17, 0.27), at(0.21, 0.17, 0.27), at(0.21, -0.15, 0.4), at(-0.21, -0.15, 0.4), cloth, noEdge(plain, EDGE.ALL));
  if (plain) return;
  b.box(at(0, 0.04, 0), a, 0.34, 0.15, 0.14, { stuff: STUFF.ROCK, edge: EDGE.NONE });
  for (const [u, v, h] of [[-0.2, 0.16, 0.27], [0.2, 0.16, 0.27], [-0.2, -0.14, 0.4], [0.2, -0.14, 0.4]]) b.beam(at(u, v, 0), at(u + 0.002, v, h), 0.025, 0.01, STUFF.DARK);
}
/** Rinne mit Wasser zwischen zwei Randsteinen. */
function gutter(b, line) {
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), [nx, ny] = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l], at = ([x, y], s, z) => [x + nx * s, y + ny * s, FLOOR + z];
    b.quad(at(p, -0.13, 0.012), at(p, 0.13, 0.012), at(q, 0.13, 0.012), at(q, -0.13, 0.012), STUFF.STONE, EDGE.NONE);
    b.quad(at(p, -0.075, 0.022), at(p, 0.075, 0.022), at(q, 0.075, 0.022), at(q, -0.075, 0.022), STUFF.WATER, EDGE.NONE);
  }
}
const basin = (b, x, y, r, high, n) => { const at = (q, z) => ring(n, q, FLOOR + z, { cx: x, cy: y }); b.loft([at(r, -0.05), at(r, high), at(r * 0.84, high), at(r * 0.84, high * 0.6)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(at(r * 0.84, high * 0.72), STUFF.WATER); };

const STREETS = [[[-0.95, -4.3], [-1.75, -2.6], [-1.95, -0.9], [-1.15, 0.6], [0.15, 1.35], [0.25, 4.3]], [[0.15, 1.35], [2.1, 0.4], [3.1, -0.9]]]; // Gassen: vom Nordtor zum Markt und zum Südtor, dazu eine nach Osten
const besideStreet = (x, y, room) => STREETS.every((line) => line.slice(1).every((q, i) => { const p = line[i], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - p[0] - dx * t, y - p[1] - dy * t) > room; }));

/** Häuser in Reihen am Mauerring entlang, von außen nach innen, dazu Markt und Brunnen. */
export function buildDaleHouses(plain = false) {
  const b = new Solid(), rng = dice(1901), taken = [[-2.35, 0.55, 0.32], [2.55, 1.75, 0.32]];
  for (const q of [0.85, 0.635, 0.43, 0.24]) {
    const line = [...inRim(q, 0), inRim(q, 0)[0]], total = lengthOf(line);
    for (let s = 0; s < total;) {
      const wide = 0.5 + rng() * 0.3, deep = 0.46 + rng() * 0.12, high = 0.4 + rng() * 0.26, gable = rng() < 0.4, chimney = rng() < 0.55, lean = (rng() - 0.5) * 0.14, roof = 0.36 + rng() * 0.12;
      let t = s + wide / 2, i = 1; while (i < line.length - 1 && t > Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])) { t -= Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); i++; }
      const [p, e] = [line[i - 1], line[i]], l = Math.hypot(e[0] - p[0], e[1] - p[1]), x = p[0] + ((e[0] - p[0]) * t) / l, y = p[1] + ((e[1] - p[1]) * t) / l, r = Math.max(wide, deep) * 0.5;
      const inward = Math.atan2(-y, -x), free = besideStreet(x, y, r + 0.12) && !onHill(x, y, 1.27) && Math.hypot((x - MARKET[0]) / 1.3, (y - MARKET[1]) / 1.0) > 1.05 && taken.every(([u, v, w]) => Math.hypot(u - x, v - y) > w + r * 0.92);
      if (!free) { s += 0.12; continue; }
      taken.push([x, y, r * 0.92]);
      dwelling(b, [x, y, FLOOR], (q === 0.635 ? inward + Math.PI : inward) + lean, wide, deep, high, roof, { gable, chimney, plain });
      s += wide + 0.05;
    }
  }
  // Markt: buntes Pflaster in Ringen, Brunnen, Stände mit Zwergenware
  const [mx, my] = MARKET, n = plain ? 8 : 16;
  for (const [r0, r1, odd] of plain ? [[0.34, 0.92, 0]] : [[0.36, 0.56, 0], [0.56, 0.76, 1], [0.76, 0.95, 0]]) for (let i = 0; i < n; i++) {
    const [a, c] = [i, i + 1].map((k) => (k / n) * TAU), put = (q, r) => [mx + Math.cos(q) * r * 1.2, my + Math.sin(q) * r * 0.95, FLOOR + 0.012];
    b.quad(put(a, r1), put(c, r1), put(c, r0), put(a, r0), (i + odd) % 2 ? STUFF.STONE : odd ? STUFF.GREEN : STUFF.ROOF, EDGE.NONE);
  }
  basin(b, mx, my, 0.33, 0.13, plain ? 6 : 10);
  b.loft([ring(6, 0.07, FLOOR, { cx: mx, cy: my }), ring(6, 0.05, FLOOR + 0.34, { cx: mx, cy: my }), ring(6, 0.15, FLOOR + 0.4, { cx: mx, cy: my })], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(ring(6, 0.14, FLOOR + 0.4, { cx: mx, cy: my }), STUFF.WATER);
  [[-0.78, -0.42, 0.5], [-0.98, 0.18, -0.1], [-0.6, 0.66, -0.8], [0.72, 0.62, -2.3], [1.02, 0.1, 3.1], [0.92, -0.45, 2.5]].forEach(([u, v, a], i) => stall(b, mx + u, my + v, a, i % 3 === 0 ? STUFF.GREEN : i % 3 === 1 ? STUFF.ROOF : STUFF.STONE, plain));
  gutter(b, [[mx + 0.08, my + 0.33], [0.42, 2.6], [0.46, 3.72]]);
  if (!plain) { gutter(b, [[-1.62, -0.35], [-0.95, 0.75], [mx - 0.32, my - 0.05]]); basin(b, -1.66, -0.42, 0.17, 0.12, 8); }
  return b;
}

/** Weg vom Haustor des Erebor zur Stadt. Punkte [x, y, Höhe des Geländes] um ROAD_AT, die Brücke überspannt den Eilend. */
export const ROAD_AT = [4341, 894.6];
const WAY = {
  north: [[-2.45, -7.3, 0.22], [-2.33, -6.9, 0.24], [-2.22, -6.5, 0.29], [-2.1, -6.1, 0.34], [-1.83, -5.6, 0.39], [-1.57, -5.1, 0.43], [-1.3, -4.6, 0.43], [-1.03, -4.13, 0.43], [-0.77, -3.67, 0.41], [-0.5, -3.2, 0.38], [-0.37, -2.87, 0.36], [-0.23, -2.53, 0.34], [-0.1, -2.2, 0.32], [-0.05, -1.8, 0.3], [0, -1.35, 0.28]],
  south: [[0.05, 1.35, 0.2], [0.13, 1.73, 0.18], [0.22, 2.02, 0.17], [0.3, 2.3, 0.16], [0.4, 2.57, 0.14], [0.5, 2.83, 0.13], [0.56, 3.1, 0.12], [0.58, 3.3, 0.12], [0.6, 3.75, 0.12]],
  gate: [[3.0, 14.4, 0], [2.75, 13.9, 0], [2.45, 13.45, 0], [2.1, 13.0, 0], [1.9, 12.55, 0], [1.8, 11.95, 0.1]], // vor dem Südtor verliert sich der Weg im Gras
};
/** Getretener Weg mit ungleichem Rand. Am ersten Punkt läuft er schmal aus. */
function track(b, line, wide, seed) {
  const rng = dice(seed), side = line.map(([x, y, z], i) => {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), w = (i ? 0.5 : 0.2) * wide, [u, v] = [w * (0.78 + rng() * 0.44), w * (0.78 + rng() * 0.44)], nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
    return [[x - nx * u, y - ny * u, z + 0.03], [x + nx * v, y + ny * v, z + 0.03]];
  });
  const first = b.data.length;
  for (let i = 0; i + 1 < side.length; i++) b.quad(side[i][0], side[i][1], side[i + 1][1], side[i + 1][0], STUFF.GREEN, EDGE.NONE);
  for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0.1; b.data[o + 4] = 0; b.data[o + 5] = 1; } // überall dasselbe Licht, sonst zerfällt der Weg in Streifen
}
export function buildDaleRoad(plain = false) {
  const b = new Solid();
  track(b, WAY.north, 0.5, 21); track(b, WAY.south, 0.54, 22); track(b, WAY.gate, 0.6, 23);
  archBridge(b, [0, -1.45, 0.27], [0.06, 1.45, 0.19], { wide: 0.86, arches: 2, rise: 0.42, high: 0.05, water: -0.45, rail: 0.14, pier: 0.24, road: STUFF.ROCK, plain });
  return b;
}
