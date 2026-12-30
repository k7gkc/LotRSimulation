/**
 * Beorns Haus (solid_beorn.js): eine lange, niedrige Halle aus Balken, zwei Flügel um einen Hof, darum eine hohe Dornhecke mit
 * breitem Tor, alte Eichen und Reihen von Bienenkörben. Alles Holz und Stroh, schlicht und zu groß für gewöhnliche Leute.
 * buildBeorn (Bauten), buildBeornYard (Erde), buildBeornTrees (Eichen und Hecke). Maße in Daten-Pixeln, die Halle schaut nach Süden.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, opening } from "./solid_parts.js";
import { spill } from "./solid_fords.js";
import { ball, oak, thornHedge } from "./solid_nature.js";

const LOG = STUFF.ROCK, THATCH = STUFF.ROOF, PLANK = STUFF.WALL, S = Math.PI / 2;
const GATE = 1.86; // Richtung des Tors: Südsüdwest
const HEDGE = { x: 0, y: 0.55, rx: 4.25, ry: 3.75 };
const onHedge = (a, k = 1) => { const w = 1 + 0.035 * Math.sin(a * 3 + 1) + 0.025 * Math.sin(a * 5); return [HEDGE.x + Math.cos(a) * HEDGE.rx * k * w, HEDGE.y + Math.sin(a) * HEDGE.ry * k * w]; };

const post = (b, [x, y, z], h, r = 0.05, n = 5) => b.loft([ring(n, r, z - 0.1, { cx: x, cy: y }), ring(n, r * 0.85, z + h, { cx: x, cy: y })], { stuff: LOG, edge: EDGE.NONE });
/** Balken der Wand: runde Stämme übereinander, an den Ecken stehen sie vor. */
function logs(b, pos, a, wide, deep, high, rows) {
  const at = frameAt([...pos, 0.08], a), w = wide / 2, d = deep / 2;
  for (let i = 0; i < rows; i++) { const z = (i + 0.12) * (high / rows), t = (high / rows) * 0.74;
    for (const s of [-1, 1]) { b.beam(at(-w - 0.09, s * d, z), at(w + 0.09, s * d, z), 0.07, t, LOG); b.beam(at(s * w, -d - 0.09, z + t * 0.3), at(s * w, d + 0.09, z + t * 0.3), 0.07, t, LOG); } }
}
/** Bienenkorb: hohe Glocke aus Stroh mit Wülsten. */
function skep(b, [x, y, z], r) {
  b.loft([[1, 0], [1.04, 0.5], [0.9, 1.1], [0.55, 1.6], [0.08, 1.85]].map(([k, h]) => ring(8, r * k, z + h * r, { cx: x, cy: y })), { stuff: THATCH, edge: EDGE.ENDS });
  b.quad([x - r * 0.25, y + r * 1.06, z + 0.01], [x + r * 0.25, y + r * 1.06, z + 0.01], [x + r * 0.2, y + r * 1.05, z + r * 0.4], [x - r * 0.2, y + r * 1.05, z + r * 0.4], STUFF.DARK, EDGE.NONE);
}
/** Bank mit Bienenkörben unter einem schmalen Dach. */
function hives(b, [x, y], a, n, plain) {
  const at = frameAt([x, y, 0], a), l = n * 0.34;
  b.beam(at(-l / 2, 0, 0.12), at(l / 2, 0, 0.12), 0.26, 0.04, PLANK);
  for (let i = 0; i < n; i++) if (!plain || i % 2 === 0) skep(b, at((i + 0.5) * 0.34 - l / 2, 0, 0.16), 0.13);
  if (!plain) for (const u of [-l / 2 + 0.06, 0, l / 2 - 0.06]) post(b, at(u, 0, 0), 0.13, 0.03, 4);
}

export function buildBeorn(plain = false) {
  const b = new Solid(), hall = [0, -1.35], HW = 3.7, HD = 1.3, HH = 0.62, HR = 0.86;
  house(b, hall, S, HW, HD, HH, { roof: HR, over: 0.16, base: 0.08, wall: PLANK, tiles: THATCH, chimney: false, door: false, windows: 0, plain });
  const wings = [[-1.72, 0.42, 0], [1.72, 0.42, Math.PI]];
  for (const [x, y, a] of wings) house(b, [x, y], a, 2.3, 0.95, 0.46, { roof: 0.6, over: 0.12, base: 0.06, wall: PLANK, tiles: THATCH, chimney: false, windows: plain ? 0 : 2, plain });
  // Rauchabzug: ein kleines Dach auf dem First
  b.box([0, hall[1], HH + 0.08 + HR - 0.2], S, 0.62, 0.3, 0.26, { stuff: PLANK, roof: 0.14, tiles: THATCH, edge: EDGE.NONE });
  // Vorbau zum Hof: Pultdach auf Stämmen
  const y0 = hall[1] + HD / 2, eave = HH + 0.06;
  b.quad([-1.2, y0 + 0.62, eave - 0.14], [1.2, y0 + 0.62, eave - 0.14], [1.2, y0 + 0.02, eave + 0.16], [-1.2, y0 + 0.02, eave + 0.16], THATCH, plain ? EDGE.NONE : EDGE.ALL);
  b.quad([-1.2, y0 + 0.62, eave - 0.2], [1.2, y0 + 0.62, eave - 0.2], [1.2, y0 + 0.62, eave - 0.14], [-1.2, y0 + 0.62, eave - 0.14], THATCH, EDGE.NONE);
  const front = frameAt([hall[0], hall[1], 0.08], S);
  opening(b, front, 0, HD / 2 + 0.05, 0, 0.44, 0.52); // Tür für einen Riesen
  for (const u of [-1.55, 1.55]) opening(b, front, u, HD / 2 + 0.05, 0.22, 0.2, 0.2, { stuff: STUFF.WINDOW });
  const back = frameAt([hall[0], hall[1], 0.08], -S);
  for (const u of [-1.2, 0, 1.2]) opening(b, back, u, HD / 2 + 0.05, 0.24, 0.2, 0.18, { stuff: STUFF.WINDOW });
  for (const [x, y] of wings) opening(b, frameAt([x, y, 0.06], S), 0, 1.15 + 0.06, 0.16, 0.24, 0.2, { stuff: STUFF.WINDOW }); // Fenster in den Giebeln der Flügel
  const [gx, gy] = onHedge(GATE), side = [-Math.sin(GATE), Math.cos(GATE)];
  for (const s of [-1, 1]) post(b, [gx + side[0] * s * 0.62, gy + side[1] * s * 0.62, 0], 0.92, 0.085, 6);
  b.beam([gx - side[0] * 0.8, gy - side[1] * 0.8, 0.84], [gx + side[0] * 0.8, gy + side[1] * 0.8, 0.84], 0.12, 0.1, LOG);
  for (const s of [-1, 1]) { // zwei Flügel aus Bohlen, halb offen nach innen
    const p = [gx + side[0] * s * 0.56, gy + side[1] * s * 0.56], a = GATE + Math.PI + s * 0.5, q = [p[0] + Math.cos(a) * 0.54, p[1] + Math.sin(a) * 0.54];
    b.quad([...p, 0.03], [...q, 0.03], [...q, 0.6], [...p, 0.66], PLANK, EDGE.ALL);
  }
  hives(b, [-2.5, 2.55], S - 0.35, 4, plain); hives(b, [2.35, 2.6], S + 0.3, 5, plain); hives(b, [2.55, 3.15], S + 0.42, 3, plain);
  if (plain) return b;
  logs(b, hall, S, HW, HD, HH, 5);
  for (const [x, y, a] of wings) logs(b, [x, y], a, 2.3, 0.95, 0.46, 4);
  for (const x of [-1.1, -0.42, 0.42, 1.1]) post(b, [x, y0 + 0.54, 0], eave - 0.16, 0.06, 6);
  b.box([0, y0 + 0.32, 0], S, 2.4, 0.66, 0.07, { stuff: PLANK, edge: EDGE.ENDS }); // Boden des Vorbaus
  for (const s of [-1, 1]) for (const k of [-1, 1]) { // gekreuzte Windbretter an den Giebeln
    const x = s * (HW / 2 + 0.17), top = HH + 0.08 + HR; b.beam([x, hall[1] + k * 0.74, HH - 0.02], [x, hall[1] - k * 0.13, top + 0.17], 0.06, 0.07, LOG);
  }
  for (const [x, , a] of wings) for (const v of [-1, 1]) for (const k of [-1, 1]) b.beam([x + k * 0.54, 0.42 + v * 1.28, 0.48], [x - k * 0.1, 0.42 + v * 1.28, 1.26], 0.05, 0.06, LOG);
  // Im Hof: ein gefällter Eichenstamm, Hackklotz und Holzstoß
  const trunk = (p, q, r) => { const d = Math.atan2(q[1] - p[1], q[0] - p[0]), cut = ([x, y], k) => Array.from({ length: 8 }, (_, i) => { const e = (i / 8) * TAU; return [x - Math.sin(d) * Math.cos(e) * k, y + Math.cos(d) * Math.cos(e) * k, r * 0.85 + Math.sin(e) * k]; }); b.loft([cut(p, r), cut(q, r * 0.8)], { stuff: LOG, edge: EDGE.SIDES }).cap(cut(p, r), PLANK).cap(cut(q, r * 0.8), PLANK); };
  trunk([-0.75, 1.15], [0.55, 0.75], 0.15);
  b.loft([ring(7, 0.12, -0.05, { cx: 0.85, cy: 1.25 }), ring(7, 0.12, 0.17, { cx: 0.85, cy: 1.25 })], { stuff: LOG, edge: EDGE.NONE }).cap(ring(7, 0.12, 0.17, { cx: 0.85, cy: 1.25 }), PLANK);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) trunkPile(b, 0.62 + (i + r * 0.5) * 0.12, -1.35 - HD / 2 - 0.16, 0.05 + r * 0.1);
  return b;
}
const trunkPile = (b, x, y, z) => b.box([x, y, z - 0.04], S, 0.1, 0.34, 0.09, { stuff: LOG, edge: EDGE.NONE });

/** Festgetretene Erde im Hof und am Tor, läuft in die Wiese aus. */
export function buildBeornYard(plain = false) {
  const b = new Solid(), n = plain ? 12 : 26, blob = (rx, ry, w) => (a) => (1 / Math.hypot(Math.cos(a) / rx, Math.sin(a) / ry)) * (1 + 0.1 * Math.sin(a * 3 + w) + 0.06 * Math.sin(a * 7 + w * 2)), [gx, gy] = onHedge(GATE);
  spill(b, [0, 0.75], blob(1.5, 1.45, 1), { high: 0.05, n });
  spill(b, [-0.55, 2.5], blob(0.6, 1.3, 2), { high: 0.045, n });
  spill(b, [gx - 0.05, gy + 0.2], blob(0.75, 0.85, 4), { high: 0.045, n });
  return b;
}

export function buildBeornTrees(plain = false) {
  const b = new Solid(), rng = dice(1118), line = Array.from({ length: 33 }, (_, i) => onHedge(GATE + (i / 32) * TAU));
  thornHedge(b, line, 0.46, 0.42, rng, { n: plain ? 30 : 110, gap: (s) => Math.min(s, 1 - s) * 23.5 < 0.62 });
  for (const [x, y, h] of [[-2.85, -2.0, 2.05], [2.95, -1.75, 1.85], [-3.3, 0.95, 1.6], [3.35, 1.25, 1.75], [0.9, -3.05, 1.6], [-5.1, 2.9, 1.75], [5.0, -1.2, 1.45]]) oak(b, [x, y], h, rng, { plain });
  if (!plain) for (let i = 0; i < 26; i++) { const a = GATE + 0.3 + rng() * (TAU - 0.6), [x, y] = onHedge(a, 0.99 + rng() * 0.05), r = 0.12 + rng() * 0.12; ball(b, [x, y, 0.1 + rng() * 0.3], r, rng, { n: 6, m: 3 }); } // einzelne Büsche brechen die Linie der Hecke
  return b;
}
