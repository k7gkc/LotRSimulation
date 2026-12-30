/**
 * Annúminas (solid_annuminas.js): die alte Hauptstadt Arnors am Südostufer des Abendrotsees. Die Kuppelhalle hat ihr Dach verloren, nur
 * Rippen und ein Rest der Schale stehen noch. Von ihr führt eine breite Treppe zum Kai und weiter ins Wasser, wo zwei Säulenreihen im
 * See stehen. Dazu der Turm am See, eine Bogenwand mit zwei Reihen Bögen und ein paar Häuser.
 *
 * Stoffe: STONE heller Stein, WALL Pflaster, ROOF Rest der Kuppelschale, GREEN Gras, ROCK Büsche. Der Kai folgt der Uferlinie der Karte.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, steps, tree } from "./solid_parts.js";
import { noiseOf } from "./solid_slope.js";
import { fell, outside, soft } from "./solid_hang.js";
import { DEEP, seaQuay } from "./solid_gondorsea.js";
import { brokenDome, bush, column, fallen, freeArch, graph, husk, panel, stump } from "./solid_ruinen.js";

const SOUTH = Math.PI / 2, LAKE = 3.65, HALL = [2.6, 0.6]; // LAKE: von der Halle senkrecht auf das Ufer
const GROUND = 0.34, KAI = 0.45, HIGH = 1.25;
const CITY = [[1.9, -5.9], [4.2, -5.2], [6.1, -3.0], [6.3, 1.6], [4.6, 4.3], [0.2, 5.6], [-3.9, 5.1], [-2.4, 2.4], [1.0, -3.4]];
const NORTH = [[1.6, -6.7], [0.8, -5.6], [-0.3, -3.6], [-2.5, 0.2]], WEST = [[-3.4, 1.6], [-4.3, 2.7], [-5.9, 3.95]];

export function buildAnnuminas(plain = false) {
  const b = new Solid(), rng = dice(861), noise = noiseOf(rng), o = { rng, plain }, at = frameAt([...HALL, 0], LAKE);
  // Boden der Stadt: Pflaster, durch das Gras wächst
  fell(b, { at: [0, 0], box: [-6.6, -7.6, 8.2, 7.4], step: plain ? 0.75 : 0.36, ground: () => 0, height: (x, y) => { const h = GROUND * (1 - soft(outside(CITY, x, y) / (0.9 + noise(x * 0.8, y * 0.8) * 0.25))) + noise(x, y) * 0.03; return h > 0.04 ? h : -1; }, stuffOf: (x, y) => (outside(CITY, x, y) < 0.3 && noise(x * 0.75 + 4, y * 0.75) > -0.02 ? STUFF.WALL : STUFF.GREEN) });
  // Kai, an einer Stelle in den See gestürzt
  seaQuay(b, NORTH, { side: 1, wide: 1.5, high: KAI, step: 0.7, plain }); seaQuay(b, WEST, { side: 1, wide: 1.6, high: KAI, step: 0.7, plain });
  // Sockel der Halle und die Treppe zum See
  const base = (r, z) => ring(12, r, z, { cx: HALL[0], cy: HALL[1], rot: LAKE + Math.PI / 12 });
  b.loft([base(3.25, 0), base(3.2, HIGH - 0.45), base(3.0, HIGH - 0.45), base(2.95, HIGH - 0.2), base(2.8, HIGH - 0.2), base(2.75, HIGH)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(base(2.75, HIGH), STUFF.WALL);
  steps(b, at(0, 3.95, KAI - 0.02), at(0, 2.65, HIGH), 2.1, { n: plain ? 3 : 6, stuff: STUFF.STONE, plain });
  steps(b, at(0, 6.1, DEEP), at(0, 4.35, KAI), 2.6, { n: plain ? 3 : 8, stuff: STUFF.STONE, plain });
  // Trommel der Halle: zwölf Seiten mit Bögen, nach Südwesten eingestürzt
  const R = 2.3, tear = 2.15, half = R * Math.tan(Math.PI / 12) + 0.03;
  for (let i = 0; i < 12; i++) {
    const a = LAKE + (i / 12) * TAU, off = Math.abs(Math.atan2(Math.sin(a - tear), Math.cos(a - tear))), f = frameAt([...HALL, HIGH], a), high = off < 0.4 ? 0.6 : off < 0.85 ? 1.35 : 2.2;
    panel(b, (u, v, z) => f(u, v + R - 0.12, z), -half, half, () => high, { ...o, deep: 0.26, step: 0.32, jag: off < 0.85 ? 0.25 : 0, holes: [{ u: 0, wide: 0.7, high: i ? 1.5 : 1.75 }], sink: 0.05 });
    if (!plain && off > 0.85) for (const u of [-half, half]) column(b, f(u, R + 0.12, 0), 0.085, 2.05, { sink: 0.02 });
  }
  const gone = 1.0, cornice = (r, z) => Array.from({ length: 19 }, (_, i) => { const a = tear + gone + (i / 18) * (TAU - 2 * gone); return [HALL[0] + Math.cos(a) * r, HALL[1] + Math.sin(a) * r, HIGH + z]; });
  for (const [r0, z0, r1, z1] of [[2.36, 2.1, 2.62, 2.14], [2.62, 2.14, 2.62, 2.32], [2.62, 2.32, 2.1, 2.34]]) { const p = cornice(r0, z0), q = cornice(r1, z1); for (let i = 0; i < 18; i++) b.quad(p[i], p[i + 1], q[i + 1], q[i], STUFF.STONE, plain ? EDGE.NONE : EDGE.ENDS); }
  brokenDome(b, [...HALL, HIGH + 2.3], 2.34, 2.5, { turn: tear, gap: 1.75, ribs: 12, plain });
  // Säulen im See: zwei Reihen setzen die Treppe fort, eine dritte folgt dem versunkenen Kai
  const tall = [[1, 2.5], [1, 2.5], [0, 1.5], [1, 2.4], [0, 0.6]], low = [[1, 2.5], [0, 1.9], [1, 2.5], [0, 0.9], [0, 1.5]];
  for (const [u, row] of [[1.55, tall], [-1.55, low]]) row.forEach(([cap, h], i) => { const [x, y] = at(u, 4.75 + i * 0.95, 0); if (Math.hypot(x, y) < 7.9) column(b, [x, y, -0.1], 0.17, h, { cap: !!cap, sink: 0.9, plain }); });
  if (!plain) { const p = at(1.55, 4.75, 2.42), q = at(1.55, 5.7, 2.42); b.beam(p, q, 0.36, 0.2, STUFF.STONE); }
  for (const [x, y, h, cap] of [[-0.6, -5.5, 2.1, 1], [-1.3, -4.4, 1.1, 0], [-4.7, 1.2, 2.0, 1], [-5.6, 2.2, 0.8, 0], [-6.3, 2.9, 1.9, 1]]) column(b, [x, y, -0.1], 0.16, h, { cap: !!cap, sink: 0.9, plain });
  // Säulengang auf dem Kai
  for (const [u, h, cap] of [[5.2, 1.7, 1], [4.5, 1.7, 1], [3.8, 1.7, 1], [3.1, 0.7, 0], [-2.6, 1.2, 0]]) column(b, at(u, 3.4, KAI), 0.13, h, { cap: !!cap, plain });
  if (!plain) b.beam(at(5.35, 3.4, KAI + 1.72), at(3.65, 3.4, KAI + 1.72), 0.3, 0.18, STUFF.STONE);
  // Der Turm am See und der Stumpf an der Bucht
  stump(b, [2.75, -5.35, GROUND], 0.92, 5.2, { ...o, sides: 12, rot: 0, low: 3.3, turn: -1.1, belts: [0.42, 0.86], slits: [[1.7, 0.1, 0.42, 0.95], [2.5, 1.9, 0.24, 0.6], [1.0, 2.0, 0.24, 0.6], [1.7, 2.0, 0.24, 0.6], [3.4, 1.9, 0.24, 0.6]] });
  stump(b, [-4.6, 4.3, KAI - 0.05], 0.88, 2.5, { ...o, sides: 12, rot: 0, low: 1.2, turn: 2.9, belts: [0.8], slits: [[1.2, 0.1, 0.36, 0.8]] });
  // Bogenwand der Königsstraße: unten hohe Bögen, darüber eine zweite Reihe, nach Westen abgebrochen
  const wall = frameAt([0.4, 5.3, GROUND], SOUTH - 0.12), under = [-2, -1, 0, 1, 2].map((i) => ({ u: i * 1.08, wide: 0.72, high: 1.25 }));
  panel(b, wall, -2.75, 2.75, graph([[-2.75, 3.0], [-0.9, 2.9], [0.2, 1.7], [1.5, 1.6], [2.75, 0.8]]), { ...o, deep: 0.36, holes: under, jag: 0.1 });
  if (!plain) for (const i of [-2, -1]) freeArch(b, (u, v, z) => wall(u + i * 1.08, v + 0.22, z + 1.75), 0.5, 0.85, { thick: 0.12, deep: 0.1, sink: 0 });
  // Häuser und Hof im Osten
  for (const [x, y, a, w, d, h] of [[5.4, -3.3, 2.0, 1.5, 1.0, 1.2], [5.9, 2.6, 1.0, 1.4, 1.0, 1.1], [3.9, 4.1, 1.45, 1.3, 0.9, 0.95], [-2.3, 4.0, 1.9, 1.2, 0.85, 0.9]]) husk(b, [x, y, GROUND], a, w, d, h, o);
  freeArch(b, frameAt([6.55, -0.5, GROUND], 0.05), 1.0, 1.9, { thick: 0.28, deep: 0.45, plain });
  if (plain) return b;
  fallen(b, [-0.2, 2.6, GROUND], 0.9, 1.7, 0.14, rng); fallen(b, [-3.0, 0.9, -0.55], 3.9, 1.5, 0.17, rng); fallen(b, [4.7, -4.7, GROUND], 0.3, 1.3, 0.13, rng);
  for (const [x, y, z, r, n] of [[-2.9, 1.0, -0.5, 0.7, 12], [1.4, 3.3, GROUND, 0.8, 14], [1.9, 1.7, HIGH, 0.8, 9], [2.4, 5.6, GROUND, 0.5, 8]]) rubble(b, [x, y, z], r, n, rng, { size: 0.24 });
  for (const [x, y, h] of [[6.6, -2.2, 1.2], [-3.3, 5.7, 1.25], [4.5, 5.2, 1.0]]) tree(b, [x, y, 0.1], h, rng);
  for (let i = 0; i < 26; i++) { const a = -0.9 + rng() * 2.9, r = 6.0 + rng() * 1.3; bush(b, [0.4 + Math.cos(a) * r, Math.sin(a) * r * 0.95, 0], 0.12 + rng() * 0.12, rng, STUFF.ROCK); }
  for (let i = 0; i < 20; i++) { const a = -0.7 + rng() * 2.5, r = 5.9 + rng() ** 1.6 * 1.6, s = 0.14 + rng() * 0.18; b.box([0.4 + Math.cos(a) * r, Math.sin(a) * r * 0.95, -0.05], rng() * 6, s * 1.4, s, s * 0.8, { stuff: STUFF.STONE, edge: EDGE.NONE }); } // Steine im Gras, nach außen weniger
  return b;
}
