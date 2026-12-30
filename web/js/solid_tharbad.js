/**
 * Tharbad als Körper (solid_tharbad.js): die verlassene Doppelstadt an der Gwathló. Der lange Damm der Alten Südstraße läuft durch
 * beide Hälften auf die große Brücke zu, deren Mitte eingestürzt ist, ihre Trümmer liegen im Fluss. Häuser ohne Dach, leere Gassen,
 * Reste der Mauer, dazwischen das Moor mit Tümpeln und Schilf.
 *
 * Zwei Körper um denselben Punkt, die Mitte der Brücke: buildTharbad (Damm, Brücke, Ruinen), buildTharbadMoor (Boden, Tümpel, Schilf).
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, opening, rubble, tree } from "./solid_parts.js";
import { brokenWall } from "./solid_ruins.js";
import { ease, inside, mix, toLine } from "./solid_gondorsea.js";
import { oldBridge, reeds, spill, wetQuad } from "./solid_fords.js";

const A = [-3.3, -5.36], E = [3.3, 5.36], HALF = Math.PI / 2, LONG = Math.hypot(E[0] - A[0], E[1] - A[1]), TURN = Math.atan2(E[1] - A[1], E[0] - A[0]); // Damm und Brücke auf der Straße
const NORTH = [[9.3, -9.2], [4.5, -4.8], [3.5, -4.2], [0.5, -3.1], [-0.8, -2.2], [-3.5, 0.5], [-4.4, 1.8], [-5.5, 3.8], [-7.5, 5.8], [-10.5, 7]]; // Uferlinien
const SOUTH = [[10.5, -5.3], [7.5, -1.9], [3.5, -0.2], [-0.9, 3.8], [-3.5, 7.8], [-6.5, 9.7]];
const SARN = [[-12, -2.7], [-8.8, -2.1], [-6, -1.7], [-3.3, -1.3], [-1.9, -2.6]]; // die Straße von der Sarn-Furt
const ROAD = [[-8.5, -15.3], [-5.5, -10.6], [-3.3, -5.4], [3.3, 5.4], [5.4, 9], [9, 13.3]]; // die Alte Südstraße
const POOLS = [[-6.9, 1.3, 0.85, 0.5, 0.4], [-5.4, -3.6, 0.6, 0.42, -0.5], [1.6, -5.6, 0.7, 0.42, 0.3], [5.6, 4.6, 0.95, 0.55, 0.9], [1.2, 6.6, 0.6, 0.4, 0.2], [6.9, 0.9, 0.55, 0.36, -0.3]];
const wet = (x, y, more) => POOLS.some(([a, c, r]) => Math.hypot(x - a, y - c) < r + more);

const HALL = [-5.6, -5.0], KEEP = [4.6, 2.2];
/** Bauplatz: innerhalb der Mauer, nicht im Wasser, nicht auf einem Weg. */
const free = (x, y, r) => Math.hypot(x, y) < 7.5 && !wet(x, y, r * 0.75) && toLine(ROAD, x, y) > r + 0.35 && toLine(SARN, x, y) > r + 0.3 && toLine(NORTH, x, y) > r && toLine(SOUTH, x, y) > r && !between(x, y) && Math.hypot(x - KEEP[0], y - KEEP[1]) > r + 0.75 && Math.hypot(x - HALL[0], y - HALL[1]) > r + 1.0;
/** Auf dem Fluss: zwischen beiden Uferlinien. */
const between = (x, y) => inside([...NORTH, ...[...SOUTH].reverse()], x, y);

/** Haus ohne Dach: vier Mauern, eine Ecke steht am höchsten. */
function shell(b, x, y, a, w, d, high, rng, plain) {
  const at = frameAt([x, y], a), corner = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => at(u, v).slice(0, 2)), best = Math.floor(rng() * 4), n = plain ? 2 : 4;
  const tall = [0, 1, 2, 3].map((i) => high * [1, 0.6, 0.26, 0.52][(i - best + 4) % 4] * (0.85 + rng() * 0.3));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, tops = Array.from({ length: n + 1 }, (_, k) => Math.max(0.07, mix(tall[i], tall[j], k / n) + (k && k < n ? (rng() - 0.6) * high * 0.34 : 0)));
    brokenWall(b, corner[i], corner[j], tops, 0.13, { holes: plain ? {} : { [1 + Math.floor(rng() * 2)]: i === 2 ? [0, 0.4] : [0.24, 0.5] } });
  }
  b.quad(...corner.map(([p, q]) => [p, q, 0.05]), STUFF.WALL, EDGE.NONE);
  if (!plain) rubble(b, [x, y, 0.05], Math.min(w, d) * 0.45, 3, rng, { size: 0.12 });
}

/** Wohnturm oder Warte, hohl und schräg abgebrochen. */
function stump(b, x, y, r, low, high, turn, rng, plain) {
  const n = plain ? 8 : 14, jag = Array.from({ length: n }, (_, i) => mix(low, high, 0.5 + 0.5 * Math.cos((i / n) * TAU - turn)) + (rng() - 0.5) * (high - low) * 0.26), at = (q, z) => ring(n, q, z, { cx: x, cy: y }), rim = (q) => at(q, 0).map(([p, s], i) => [p, s, jag[i]]);
  b.loft([at(r * 1.12, -0.2), at(r * 1.04, 0.22), rim(r * 0.96)], { stuff: STUFF.STONE, edge: EDGE.NONE }).loft([rim(r * 0.96), rim(r * 0.72)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).loft([rim(r * 0.72), at(r * 0.72, low * 0.3)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(at(r * 0.72, low * 0.3), STUFF.DARK);
  if (!plain) for (const [k, z] of [[-0.6, 0.55], [0.3, 1.05], [0.9, 0.6]]) { const a = turn + k; if (z + 0.35 < high * 0.85) opening(b, frameAt([x, y, z], a), 0, r * 1.02, 0, 0.13, 0.34, { shape: "bogen" }); }
}

export function buildTharbad(plain = false) {
  const b = new Solid(), rng = dice(2912), S = STUFF.STONE;
  // Damm mit Flutbögen auf dem Land, in der Mitte die eingestürzte Brücke
  const deck = (s) => { const t = Math.min(s, LONG - s); return 0.04 + 0.92 * ease(t / 3.4); }, M = LONG / 2;
  const arches = [[2.2, 2.75], [3.15, 3.75], [4.2, 5.35], [5.85, 7.0], [7.5, 8.55], [8.95, 9.5], [9.95, 10.45]];
  const at = oldBridge(b, A, E, { wide: 1.5, deck, arches, breaks: [[4.72, 8.0]], low: -0.6, spring: -0.2, rail: 0.17, ragged: 0.7, plain });
  // zwei Pfeiler im Strom, oben zerschlagen, und was von den Bögen herabfiel
  for (const [s, h, tip] of [[M - 0.68, 0.62, 0.2], [M + 0.9, 0.34, -0.15]]) {
    const cut = (k, z, t = 0) => [[-0.3, -0.82], [0, -1.18], [0.3, -0.82], [0.3, 0.82], [0, 1.18], [-0.3, 0.82]].map(([u, v], i) => at(s + u * k, v * k, z + t * (v + (i % 2) * 0.4)));
    b.loft([cut(1.08, -0.95), cut(1, -0.1), cut(0.94, h, tip)], { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(cut(0.94, h, tip), STUFF.WALL);
  }
  for (const [s, v, r] of [[4.9, 0.5, 0.34], [5.15, -0.6, 0.26], [5.2, 1.25, 0.24], [6.4, 0.1, 0.34], [6.5, -1.3, 0.22], [6.7, 0.95, 0.28], [6.35, 1.7, 0.2], [7.75, 0.3, 0.36], [7.7, -0.8, 0.26], [7.9, 1.35, 0.22], [6.0, 2.3, 0.18], [7.2, 1.9, 0.2]]) if (!plain || r > 0.25) {
    const [x, y] = at(s, v, 0), a = rng() * TAU; b.box([x, y, -0.75], a, r * 1.9, r * 1.3, 0.55 + rng() * 0.42, { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL });
  }
  // Torhaus am Nordende des Damms, nur noch zwei Stümpfe
  for (const v of [-1.15, 1.15]) { const [x, y] = at(1.4, v, 0); stump(b, x, y, 0.5, 0.7, v < 0 ? 1.9 : 1.1, v < 0 ? 0.6 : 2.4, rng, plain); }
  // Kai am Nordufer: Schiffe kamen einst bis hier herauf
  for (const [p, q, h] of [[[-1.7, -1.05], [-3.35, 0.65], 0.3], [[-3.35, 0.65], [-4.3, 2.0], 0.22], [[0.9, -3.05], [3.3, -3.95], 0.26]]) {
    const n = plain ? 2 : 5, tops = Array.from({ length: n + 1 }, () => h + 0.6 + (rng() - 0.5) * 0.14); brokenWall(b, p, q, tops, 0.42, { z: -0.62 });
  }
  // Gassen: Häuserzeilen gleichlaufend zum Damm, manches Haus ist nur noch Schutt
  for (const v of [2.3, 3.85, 5.4, -2.3, -3.85, -5.4]) for (let k = 0; k < 12; k++) {
    const s = -1.6 + k * 1.38 + (Math.abs(v) > 3 && Math.abs(v) < 5 ? 0.5 : 0), [x, y] = at(s, v + (rng() - 0.5) * 0.2, 0), w = 0.95 + rng() * 0.3, a = TURN + (v > 0 ? -HALF : HALF) + (rng() - 0.5) * 0.12, luck = rng(), h = 0.5 + rng() * 0.62, d = 0.85 + rng() * 0.25;
    if (!free(x, y, 0.72)) continue;
    if (luck < 0.16) { if (!plain) rubble(b, [x, y], 0.5, 6, rng, { size: 0.15 }); } else shell(b, x, y, a, w, d, h, rng, plain);
  }
  // Zwei Landmarken: die Halle mit ihren Pfeilern im Norden, der hohe Turmstumpf im Süden
  const hall = frameAt([...HALL], TURN); // Säulen zu beiden Seiten eines Platzes
  if (!plain) for (let i = 0; i < 6; i++) for (const v of [-0.62, 0.62]) { const h = [1.15, 0.4, 1.2, 1.1, 0.25, 0.8][(i + (v > 0 ? 2 : 0)) % 6], [x, y] = hall(i * 0.5 - 1.25, v), pole = (r, z) => ring(7, r, z, { cx: x, cy: y }); b.loft([pole(0.14, 0), pole(0.14, 0.08), pole(0.09, 0.1), pole(0.08, h)], { stuff: S, edge: EDGE.NONE }).cap(pole(0.08, h), S); if (h > 1) b.box([x, y, h], TURN, 0.24, 0.24, 0.09, { stuff: S, edge: EDGE.NONE }); }
  stump(b, ...KEEP, 0.72, 1.2, 3.0, 3.6, rng, plain);
  // Reste der Stadtmauer um beide Hälften
  const arc = (r, a0, a1, parts, h) => { for (let i = 0; i < parts; i++) { const t0 = mix(a0, a1, (i + 0.06) / parts), t1 = mix(a0, a1, (i + (i % 3 === 1 ? 0.55 : 0.94)) / parts), p = [Math.cos(t0) * r, Math.sin(t0) * r], q = [Math.cos(t1) * r, Math.sin(t1) * r]; if ([p, q, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]].some((o) => toLine(SARN, ...o) < 0.8 || toLine(ROAD, ...o) < 0.95)) continue; const n = plain ? 2 : 5; brokenWall(b, p, q, Array.from({ length: n + 1 }, (_, k) => h * (0.45 + rng() * 0.6) * (k === 0 || k === n ? 0.6 : 1)), 0.3, {}); } };
  arc(8.4, 2.75, 5.3, 11, 0.8); arc(8.4, -0.15, 1.75, 8, 0.8);
  for (const [a, r, low, high] of [[2.75, 0.5, 0.4, 1.1], [3.5, 0.62, 0.6, 1.9], [4.38, 0.5, 0.5, 1.3], [5.3, 0.5, 0.4, 1.2], [1.75, 0.5, 0.5, 1.4], [0.82, 0.62, 0.5, 1.9]]) stump(b, Math.cos(a) * 8.4, Math.sin(a) * 8.4, r, low, high, a + 2, rng, plain);
  if (!plain) for (const [x, y] of [[-3.4, -3.3], [-2.6, -6.6], [2.5, -4.6], [2.7, 5.9], [4.3, 5.6], [6.4, 2.4], [-6.6, -0.6]]) rubble(b, [x, y], 0.5, 5, rng, { size: 0.13 });
  return b;
}

export function buildTharbadMoor(plain = false) {
  const b = new Solid(), rng = dice(3018);
  // Das Moor holt die Stadt zurück: dunkler, nasser Boden, der in die Wiese ausläuft
  const patch = (x, y, r, k = 1, n = plain ? 9 : 22) => { const p = rng() * 6, q = rng() * 6; spill(b, [x, y], (a) => r * (0.86 + 0.12 * Math.sin(a * 2 + p) + 0.1 * Math.sin(a * 3 + q)), { high: 0.05 * k, n, sink: 0.01 }); };
  for (const [x, y, r] of [[-5.2, -5, 3.1], [-2, -6.2, 2.5], [1.7, -5.7, 2.2], [-6.2, 0.4, 2.3], [-3.7, -2.9, 2.0], [5.2, 2.6, 2.9], [2.6, 6.2, 2.4], [6.2, 0.1, 2.0], [-0.3, 6.6, 1.7], [5.6, 5.4, 2.1]]) patch(x, y, r, 0.8);
  // Pflaster der Gassen, lückig: Moos und Wasser haben die meisten Platten geschluckt
  const lane = frameAt([0, 0], TURN);
  if (!plain) for (const v of [1.5, 3.1, 4.65, -1.5, -3.1, -4.65]) for (let s = -7.4; s < 7.4; s += 0.36) {
    const [x, y] = lane(v + (rng() - 0.5) * 0.2, s); if (rng() < 0.45 || !free(x, y, 0.2)) continue;
    const q = frameAt([x, y, 0.062 + rng() * 0.012], TURN + (rng() - 0.5) * 0.3), u = 0.12 + rng() * 0.1, w = 0.11 + rng() * 0.05; b.quad(q(-u, -w), q(u, -w), q(u, w), q(-u, w), STUFF.ROOF, EDGE.NONE);
  }
  for (const [x, y, px, py, turn] of POOLS) {
    const rx = px * 0.86, ry = py * 0.86; patch(x, y, rx * 1.9, 1, plain ? 7 : 22);
    const n = plain ? 7 : 16, c = Math.cos(turn), s = Math.sin(turn), wob = Array.from({ length: n }, () => 0.88 + rng() * 0.24), at = (k, i) => { const a = (i / n) * TAU, u = Math.cos(a) * rx * k * wob[i % n], v = Math.sin(a) * ry * k * wob[i % n]; return [x + c * u - s * v, y + s * u + c * v, 0.06]; };
    for (let i = 0; i < n; i++) { const m = [x, y, 0.06]; wetQuad(b, [at(1, i), at(1, i + 1), at(0.5, i + 1), at(0.5, i)], [0.5, 0.5, 1.5, 1.5]); wetQuad(b, [at(0.5, i), at(0.5, i + 1), m.map((v, k) => v + (at(0.5, i + 1)[k] - v) * 0.02), m], [1.5, 1.5, 2.6, 2.6]); b.data.length -= 36; }
    for (let i = 0; i < (plain ? 0 : 8); i++) { const a = rng() * TAU, q = 1.02 + rng() * 0.25, u = Math.cos(a) * rx * q, v = Math.sin(a) * ry * q; reeds(b, [x + c * u - s * v, y + s * u + c * v], 0.42, rng, { n: 6 }); }
  }
  for (const [x, y, r] of [[-3.2, 1.6, 0.6], [-4.9, 3.6, 0.7], [2.6, -3.6, 0.6], [3.0, 1.0, 0.6], [0.2, 3.6, 0.6], [5.4, -0.6, 0.6]]) for (let i = 0; i < (plain ? 0 : 6); i++) reeds(b, [x + (rng() - 0.5) * r * 2, y + (rng() - 0.5) * r], 0.46, rng, { n: 6 });
  for (const [x, y, h] of [[-6.3, -4.6, 0.95], [-7.4, 0.2, 0.85], [6.3, 5.4, 0.9], [7.1, 2.4, 0.8], [0.6, -7.2, 0.85], [2.0, 7.7, 0.8], [-1.6, -7.4, 0.7]]) tree(b, [x, y], h, rng, { plain, stuff: STUFF.WALL });
  return b;
}
