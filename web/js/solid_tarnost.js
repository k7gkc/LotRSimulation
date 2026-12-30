/**
 * Tarnost als Körper (solid_tarnost.js): Hügelburg in den Bergen von Dor-en-Ernil. Der Hügel wächst mit flachem Fuß aus der Wiese, oben
 * schließt eine Ringmauer die Kuppe ab. Dahinter ragt der Rest eines Riesenbogens aus der Zeit der Seekönige über Bergfried und
 * Dächer. Am Südhang liegt das Dorf, ein Fahrweg windet sich von dort zum Tor.
 *
 * buildTarnostHill (Hügel), buildTarnost, buildTarnostTrees.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, frameAt, house, opening, rubble, tower, tree, wallRun } from "./solid_parts.js";
import { boulder, ribbon, smooth } from "./solid_slope.js";
import { thicket } from "./solid_fords.js";
import { banner, gateHouse } from "./solid_gondorsea.js";
import { fanHill } from "./solid_southparts.js";

const TOP = 2.35, SOUTH = Math.PI / 2, GATE = [0.35, 2.0];
const soft = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
/** Höhe des Hügels: Kuppe, Schulter, lang auslaufender Fuß. Nach Süden flacher, dort liegt das Dorf. */
const height = (x, y) => { const a = Math.atan2(y, x), r = Math.hypot(x, y), R = 6.35 + 0.3 * Math.sin(a) + 0.3 * Math.cos(3 * a + 0.6) + 0.14 * Math.sin(5 * a), k = 1 - soft((r - 1.75) / (R - 1.75)); return TOP * k ** 1.6 + 0.09 * Math.sin(x * 2.1 + 1) * Math.sin(y * 1.9) * soft((r - 2) / 1) * soft(k * 5) - (k <= 0 ? 0.03 : 0); };
const WALL = [0.55, 1.3, 2.05, 2.85, 3.65, 4.5, 5.4, 6.25].map((a, i) => { const r = 2.1 + 0.12 * Math.sin(i * 2.4); return [Math.cos(a) * r, Math.sin(a) * r]; });
const WAY = [[-0.9, 6.0], [-0.5, 5.2], [0.7, 4.5], [2.1, 4.0], [2.9, 3.1], [2.35, 2.75], [1.3, 2.95], [0.55, 2.7], [0.38, 2.1]];

export function buildTarnostHill(plain = false) {
  const b = new Solid(), n = plain ? 14 : 30, angles = Array.from({ length: n + 1 }, (_, i) => (i / n) * TAU);
  fanHill(b, [0, 0], (plain ? [0.1, 1.9, 2.9, 4, 5.3, 6.9] : [0.1, 1.2, 1.9, 2.4, 2.9, 3.4, 3.9, 4.4, 4.9, 5.5, 6.1, 6.9]).map((d) => [d, 0]), angles, (x, y) => height(x, y), { calm: 0.4 });
  return b;
}

/** Rest des Riesenbogens: ein ganzer Pfeiler, daran zwei Drittel des Bogens, gegenüber der Stumpf. */
function giantArch(b, plain) {
  const L = [-1.62, -0.95], R = [1.55, -1.25], S = STUFF.STONE, E = plain ? EDGE.NONE : EDGE.ALL, a = Math.atan2(R[1] - L[1], R[0] - L[0]), span = Math.hypot(R[0] - L[0], R[1] - L[1]), f = frameAt([...L, TOP], a - SOUTH); // u nach Osten, v nach hinten
  const at = (u, v, z) => f(u, v, z), rim = (u, w, d, z) => [at(u - w, -d, z), at(u + w, -d, z), at(u + w, d, z), at(u - w, d, z)], r = span / 2, spring = 1.75;
  for (const [u, top] of [[0, spring], [span, 0.95]]) {
    b.loft([rim(u, 0.52, 0.46, -0.6), rim(u, 0.48, 0.42, 0.3), rim(u, 0.38, 0.34, 0.36), rim(u, 0.35, 0.32, top)], { stuff: S, edge: E }).cap(rim(u, 0.35, 0.32, top), S);
    if (u === 0) b.loft([rim(u, 0.42, 0.38, top - 0.05), rim(u, 0.44, 0.4, top + 0.1)], { stuff: S, edge: E });
    else for (const [x, h] of [[-0.18, 0.34], [0.14, 0.6]]) b.box(at(u + x, 0, top - 0.02), a, 0.3, 0.5, h, { stuff: S, edge: E });
  }
  const m = plain ? 6 : 12, last = 0.62, cut = (i) => { const t = Math.PI * (1 - (i / m) * last), c = Math.cos(t), s = Math.sin(t), thin = 0.3 - 0.06 * (i / m), q = (k, v) => at(r + c * (r + k), v, spring + 0.08 + s * (r + k)); return [q(-thin, -0.3), q(thin, -0.3), q(thin, 0.3), q(-thin, 0.3)]; };
  const cuts = Array.from({ length: m + 1 }, (_, i) => cut(i)); b.loft(cuts, { stuff: S, edge: E }).cap(cuts.at(-1), S);
  if (plain) return;
  const [p, q, s, t] = cuts.at(-1), mid = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k), out = p.map((v, i) => v - cuts.at(-2)[0][i]), jut = (x, k) => x.map((v, i) => v + out[i] * k); // Bruchkante
  b.loft([[mid(p, q, 0.45), q, s, mid(t, s, 0.45)], [jut(mid(p, q, 0.6), 0.55), jut(q, 0.4), jut(s, 0.7), jut(mid(t, s, 0.62), 0.4)]], { stuff: S, edge: E });
  opening(b, frameAt([...at(0, 0, 0).slice(0, 2), TOP], a + SOUTH), 0, 0.33, 0.75, 0.24, 0.6, { shape: "bogen" });
}

export function buildTarnost(plain = false) {
  const b = new Solid(), rng = dice(2207), S = STUFF.STONE;
  // Ringmauer, ihr Fuß reicht tief in den Hang. Das Tor schaut nach Süden
  const ringLine = [...WALL.slice(1), WALL[0]].map(([x, y]) => [x, y, height(x, y) - 0.06]); wallRun(b, ringLine, { high: 0.72, thick: 0.26, sink: 0.7, plain });
  const side = (p, q) => wallRun(b, [[...p, height(...p) - 0.06], [...q, height(...q) - 0.06]], { high: 0.72, thick: 0.26, sink: 0.7, plain }); side(WALL[0], [0.8, 1.9]);
  WALL.forEach(([x, y], i) => { if (i % 2 === 0) tower(b, [x, y, height(x, y) - 0.7], 0.36, 1.85, { n: plain ? 6 : 10, top: i === 4 ? "dach" : "zinnen", roof: 0.6, plain }); });
  gateHouse(b, [...GATE, height(...GATE) - 0.08], SOUTH - 0.1, { wide: 0.5, high: 0.9, r: 0.27, tall: 1.25, deep: 0.5, plain });
  giantArch(b, plain);
  // Bergfried unter dem Bogen, die Halle und zwei Häuser im Hof
  const K = [0.35, -0.35], f = frameAt([...K, TOP], SOUTH - 0.1), box = (k, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => f(u * k, v * k, z));
  b.loft([box(0.56, -0.3), box(0.5, 0.35), box(0.46, 1.75), box(0.54, 1.86), box(0.54, 1.96)], { stuff: S, edge: plain ? EDGE.NONE : EDGE.ALL }).loft([box(0.58, 1.94), box(0.3, 2.35), box(0.01, 2.75)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  if (!plain) for (let k = 0; k < 4; k++) { const g = frameAt([...K, TOP], SOUTH - 0.1 + (k * TAU) / 4); for (const u of [-0.18, 0.18]) opening(b, g, u, 0.475, 1.15, 0.13, 0.36, { shape: "bogen", stuff: STUFF.WINDOW }); if (!k) opening(b, g, 0, 0.52, 0, 0.24, 0.42, { shape: "bogen" }); }
  banner(b, [...K, TOP + 2.6], 0.75, 0.4, STUFF.ROOF, 0.55);
  house(b, [-0.95, 0.35, TOP], 0.25, 1.15, 0.72, 0.5, { roof: 0.5, wall: S, windows: 3, plain }); house(b, [1.35, 0.35, TOP], Math.PI - 0.1, 0.72, 0.58, 0.42, { roof: 0.4, plain }); if (!plain) house(b, [-0.35, 1.2, TOP], -1.3, 0.62, 0.5, 0.38, { roof: 0.36, windows: 1, plain });
  // Fahrweg und Dorf am Südhang
  const n = plain ? 9 : 34, way = Array.from({ length: n + 1 }, (_, i) => { const [x, y] = smooth(WAY, (i / n) * (WAY.length - 1)); return [x, y, Math.max(0.02, height(x, y)) + 0.07]; }); ribbon(b, way, 0.38, { stuff: STUFF.WALL, skirt: 0.12 });
  for (const [x, y, t, w, h] of [[-0.55, 4.05, 1.5, 0.76, 0.44], [-1.55, 3.95, 1.75, 0.8, 0.46], [-2.55, 3.55, 2.0, 0.72, 0.42], [-0.05, 5.55, -1.9, 0.78, 0.44], [1.0, 5.3, -1.75, 0.74, 0.42], [2.2, 4.75, -2.0, 0.76, 0.44], [3.35, 3.95, -2.5, 0.72, 0.42], [-1.75, 5.05, -0.7, 0.74, 0.42], [3.75, 2.6, 0.4, 0.7, 0.4]].slice(0, plain ? 7 : 9)) house(b, [x, y, Math.max(0, height(x, y))], t, w, 0.6, h, { roof: 0.38 + rng() * 0.08, wall: rng() < 0.35 ? S : STUFF.WALL, sink: 0.45, windows: 2, plain });
  // Herabgestürzte Bogensteine und Fels, der am Hang austritt
  if (!plain) for (const [x, y, k] of [[0.6, -2.7, 0.34], [1.3, -3.2, 0.26], [2.0, -2.75, 0.22], [0.9, -3.9, 0.2]]) b.box([x, y, height(x, y) - 0.12], x * 2 + y, k * 1.5, k, k * 1.1, { stuff: S, edge: EDGE.ALL });
  if (!plain) rubble(b, [1.2, -2.6, height(1.2, -2.6)], 0.7, 7, rng, { size: 0.13 });
  for (const [x, y, k] of [[-2.7, 0.5, 0.42], [-3.05, 0.0, 0.34], [-2.5, -1.6, 0.4], [-2.95, -1.1, 0.28], [2.75, -0.9, 0.42], [3.1, -0.4, 0.3], [2.65, 1.5, 0.3], [-1.9, 2.45, 0.34], [-0.4, -2.75, 0.4]].slice(0, plain ? 3 : 9)) boulder(b, [x, y, height(x, y) - 0.12], k, rng);
  return b;
}

export function buildTarnostTrees(plain = false) {
  const b = new Solid(), rng = dice(88);
  for (const [x, y, h] of [[-3.7, 1.9, 0.85], [-4.4, 0.7, 0.95], [-4.0, -1.9, 0.9], [-2.6, -3.5, 0.95], [-1.3, -4.4, 0.85], [2.7, -3.6, 0.9], [4.2, -1.6, 0.9], [4.6, 0.6, 0.85], [-3.5, 4.5, 0.85], [4.5, 3.4, 0.8], [0.6, 3.75, 0.6], [2.9, 5.6, 0.8]].slice(0, plain ? 2 : 12)) tree(b, [x, y, Math.max(0, height(x, y)) - 0.03], h, rng, { plain: true });
  // Büsche und Findlinge, die vom Hang in die Wiese streuen: Sie verwischen den Fuß des Hügels
  for (let i = 0, n = plain ? 10 : 44; i < n; i++) {
    const a = rng() * TAU, d = 3.3 + rng() * 3.4, x = Math.cos(a) * d, y = Math.sin(a) * d, z = Math.max(0, height(x, y));
    if (y > 1.8 && Math.abs(x) < 4.4 && d < 6.0) continue; // Dorf und Fahrweg bleiben frei
    if (i % 4) thicket(b, [x, y, z], 0.12 + rng() * 0.2, rng, { lobes: 2 + (i % 3), stuff: STUFF.GREEN, plain: plain || i % 3 > 0 }); else boulder(b, [x, y, z - 0.06], 0.1 + rng() * 0.16, rng, STUFF.STONE);
  }
  return b;
}
