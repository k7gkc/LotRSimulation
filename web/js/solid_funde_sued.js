/**
 * Entdeckungen im Süden als Körper (solid_funde_sued.js): Rohan, Gondor, Ithilien, Umbar, Harad und der Weg nach Khand. Jeder zeigt, wovon
 * sein Text erzählt. Maße in Daten-Pixeln um site.at, y zeigt nach Süden. Winkel: 0 Osten, PI / 2 Süden. Die Stoffe haben je Ort eigene
 * Farben, siehe orte/funde_sued.js. Wo der Boden nicht auf 0 liegt, steht die Höhe als Zahl bei der Baufunktion.
 */

import { EDGE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, mound, opening, rubble, steps, tower } from "./solid_parts.js";
import { boulder } from "./solid_slope.js";
import { pine, rampart, reeds, spear, standingStone, wetQuad } from "./solid_fords.js";
import { bush, column, fallen, freeArch, keep, ragged } from "./solid_ruinen.js";
import { ball } from "./solid_nature.js";
import { shed, woodpile } from "./solid_bree.js";
import { lane } from "./solid_smials.js";
import { fell, landOf } from "./solid_hang.js";
import { gondorTower } from "./solid_gondorsea.js";
import { flatHouse, lift, palm } from "./solid_southparts.js";

const S = Math.PI / 2, N = -S, W = Math.PI, O = 0, { STONE, ROCK, ROOF, WALL, GREEN, DARK, FIRE, WINDOW } = STUFF;
/** Baufunktion(plain) aus einem Plan. up: Höhe des Bodens, auf dem alles steht. */
const make = (seed, plan, up = 0) => (plain = false) => { const b = new Solid(); plan(b, plain, dice(seed)); if (up) lift(b, 0, up); return b; };

/** Stamm von p nach q, beide [x, y, z], mit hellen Schnittflächen. */
function trunk(b, p, q, r, plain, { stuff = WALL, face = ROOF } = {}) {
  const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d) || 1, u = d.map((v) => v / l), k = Math.hypot(u[0], u[1]), s = k > 0.05 ? [-u[1] / k, u[0] / k, 0] : [1, 0, 0], t = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], n = plain ? 4 : 6;
  const at = (c, f) => Array.from({ length: n }, (_, i) => { const w = (i / n) * TAU; return c.map((v, j) => v + (s[j] * Math.cos(w) + t[j] * Math.sin(w)) * r * f); });
  b.loft([at(p, 1), at(q, 0.86)], { stuff, edge: EDGE.NONE });
  if (!plain) b.cap(at(q, 0.86), face).cap(at(p, 1), face);
}
/** Stapel aus Stämmen, Achse in Richtung a. */
function stack(b, [x, y], a, long, r, rows, plain) {
  const at = frameAt([x, y, 0], a);
  for (let k = 0; k < rows; k++) for (let i = 0; i < rows + 1 - k; i++) { const u = (i - (rows - k) / 2) * r * 2.05, z = r + k * r * 1.75; trunk(b, at(u, -long / 2 + 0.05 * ((i * 7) % 3), z), at(u, long / 2, z), r, plain); }
}
/** Baumstumpf mit hellem Schnitt. */
function stubble(b, [x, y], r, high, plain) {
  const n = plain ? 5 : 7, at = (k, z) => ring(n, r * k, z, { cx: x, cy: y, rot: x });
  b.loft([at(1.35, -0.05), at(1, high * 0.4), at(0.94, high)], { stuff: WALL, edge: EDGE.NONE }).cap(at(0.94, high), ROOF);
}
/** Eiserner Feuerkorb auf einem Pfahl oder einer Mauer, z ist der Boden des Korbs. */
function brazier(b, [x, y, z], r, plain) {
  const n = plain ? 5 : 8, at = (k, h) => ring(n, r * k, z + h * r, { cx: x, cy: y });
  b.loft([at(0.5, 0), at(1, 0.9)], { stuff: DARK, edge: EDGE.NONE }).cap(at(0.94, 0.86), FIRE);
  for (const [dx, dy, h, k] of plain ? [[0, 0, 1.9, 0.6]] : [[0, 0, 2.3, 0.5], [0.35, 0.2, 1.7, 0.38], [-0.3, 0.25, 1.6, 0.36], [0.05, -0.38, 1.8, 0.34]]) { const f = (q, v) => ring(5, r * k * q, z + r * v, { cx: x + dx * r, cy: y + dy * r }); b.loft([f(0.8, 0.8), f(1, 1.15), f(0.05, h)], { stuff: FIRE, edge: EDGE.NONE }); }
}
/** Ruhiges Wasser in einem ungleichen Becken. */
function pool(b, [x, y], rx, ry, z, rng, plain) {
  const n = plain ? 10 : 18, rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = 0.9 + 0.12 * Math.sin(a * 2 + 1) + rng() * 0.06; return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, z]; }), c = [x, y, z];
  rim.forEach((p, i) => { const q = rim[(i + 1) % n], m = (v) => lerp3(v, c, 0.5); wetQuad(b, [p, q, m(q), m(p)], [0.03, 0.03, 0.4, 0.4]); wetQuad(b, [m(p), m(q), c, c.map((k) => k + 0.001)], [0.4, 0.4, 0.7, 0.7]); });
}
/** Runder Schild am Boden oder angelehnt: Mitte, Halbmesser, Neigung zum Himmel. */
function shield(b, [x, y, z], r, a, tilt, stuff = DARK) {
  const c = Math.cos(a), s = Math.sin(a), at = (k, d) => Array.from({ length: 8 }, (_, i) => { const w = (i / 8) * TAU, u = Math.cos(w) * r * k, v = Math.sin(w) * r * k; return [x + c * v * Math.cos(tilt) - s * u, y + s * v * Math.cos(tilt) + c * u, z + v * Math.sin(tilt) + d]; });
  b.loft([at(1, 0), at(0.35, 0.05)], { stuff, edge: EDGE.NONE }).cap(at(0.35, 0.05), STONE);
}
const scatter = (b, n, [x0, y0, x1, y1], rng, size, stuff, free = () => true) => { for (let i = 0, t = 0; i < n && t < n * 6; t++) { const x = x0 + rng() * (x1 - x0), y = y0 + rng() * (y1 - y0); if (!free(x, y)) continue; boulder(b, [x, y, 0], size * (0.6 + rng() * 0.8), rng, stuff); i++; } };

/** Sarumans Holzplatz: Stümpfe, Stapel, ein glimmender Meiler, Sägebock und Karren. */
export const buildLumberYard = make(2941, (b, plain, rng) => {
  const free = (x, y) => Math.hypot(x - 1.2, y + 0.5) > 1.5 && Math.hypot(x + 1.7, y - 1.3) > 1.5 && Math.abs(x - 0.3 - y * 0.1) > 0.3 && Math.hypot(x + 2.2, y + 1.3) > 1.1;
  for (let i = 0, t = 0; i < (plain ? 14 : 34) && t < 300; t++) { const a = rng() * TAU, d = 1.2 + 3.3 * rng() ** 0.6, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.9; if (!free(x, y)) continue; stubble(b, [x, y], 0.13 + rng() * 0.08, 0.13 + rng() * 0.12, plain); i++; }
  const top = mound(b, [1.3, -0.6, 0], 1.05, 1.0, 1.05, { stuff: ROCK, plain }); // Meiler
  for (const [dx, dy] of [[-0.35, 0.55], [0.4, 0.5], [0.05, 0.72]]) b.box([1.3 + dx, -0.6 + dy, top(1.3 + dx, -0.6 + dy) - 0.05], 1.2, 0.16, 0.14, 0.09, { stuff: FIRE, edge: EDGE.NONE });
  if (!plain) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, p = [1.3 + Math.cos(a) * 0.98, -0.6 + Math.sin(a) * 0.94, 0], q = [1.3 + Math.cos(a) * 0.32, -0.6 + Math.sin(a) * 0.3, 0.98]; b.beam(p, q, 0.05, 0.05, WALL); }
  stack(b, [-1.7, 1.1], 0.15, 1.7, 0.13, plain ? 2 : 3, plain); stack(b, [-1.4, 2.4], 0.1, 1.5, 0.12, 2, plain); stack(b, [2.6, 1.3], S + 0.3, 1.5, 0.12, 2, plain);
  shed(b, [-2.3, -1.4, 0], S, { plain }); lane(b, [[0.6, 4.4], [0.4, 2.4], [0.1, 0.4], [-0.5, -1.6], [-1.6, -3.6]], 0.34);
  if (plain) return;
  for (const x of [0.75, 1.55]) { b.beam([x - 0.16, 1.62, 0], [x + 0.12, 1.62, 0.44], 0.05, 0.05, WALL).beam([x + 0.16, 1.62, 0], [x - 0.12, 1.62, 0.44], 0.05, 0.05, WALL); } // Sägebock
  trunk(b, [0.45, 1.62, 0.42], [1.95, 1.62, 0.42], 0.1, false);
  trunk(b, [-3.4, 0.2, 0.12], [-2.0, 0.0, 0.12], 0.12, false); trunk(b, [2.2, -2.6, 0.13], [3.5, -1.9, 0.13], 0.13, false); trunk(b, [-0.4, 3.2, 0.1], [-1.7, 3.6, 0.1], 0.1, false);
  b.box([0.35, 3.0, 0.24], S + 0.08, 0.5, 1.0, 0.07, { stuff: ROOF, edge: EDGE.NONE }); // Karren
  for (const u of [-0.29, 0.29]) for (const v of [-0.3, 0.3]) { const at = (k, o) => ring(8, 0, 0).map((_, i) => { const w = (i / 8) * TAU; return [0.35 + u + o, 3.0 + v + Math.cos(w) * 0.17 * k, 0.18 + Math.sin(w) * 0.17 * k]; }); b.loft([at(1, -0.03), at(1, 0.03)], { stuff: WALL, edge: EDGE.NONE }).cap(at(1, u > 0 ? 0.03 : -0.03), WALL); }
});

/** Der Damm der Ents quer im Isen: Blöcke und entwurzelte Stämme, dahinter staut sich das Wasser. Fluss von Norden nach Süden. */
export const buildEntDam = make(3019, (b, plain, rng) => {
  const m = plain ? 5 : 11, row = (t) => { const x = 0.12 + 1.05 * t * t, y = -0.35 - 3.5 * t, w = 0.42 + 0.95 * Math.sin(Math.PI * Math.min(1, 0.42 + 0.58 * t)) ** 1.4 + 0.06 * Math.sin(t * 11), z = -0.12 - 0.26 * t * t; return [-1, -0.5, 0.5, 1].map((k) => [x + k * w, y + k * 0.15, z]); };
  for (let i = 0; i < m; i++) { const p = row(i / m), q = row((i + 1) / m), near = [0.03, 0.4, 0.4, 0.03]; for (let k = 0; k < 3; k++) wetQuad(b, [p[k], p[k + 1], q[k + 1], q[k]], [near[k], near[k + 1], near[k + 1], near[k]]); } // das gestaute Wasser wird flussauf schmaler
  const spot = (t) => [-2.0 + 4.2 * t, -0.35 + 0.5 * Math.sin(t * Math.PI) + 0.12 * t, 0];
  for (let row = 0; row < (plain ? 2 : 3); row++) for (let i = 0, n = plain ? 7 : 10 - row; i < n; i++) {
    const t = (i + 0.5 + row * 0.35) / (n + row * 0.7), [x, y] = spot(t), deep = Math.sin(Math.PI * t), r = (0.3 + rng() * 0.12) * (plain ? 1.25 : 1);
    boulder(b, [x + (rng() - 0.5) * 0.12, y + (rng() - 0.5) * 0.24, -0.62 * deep + row * 0.36 + 0.06], r, rng, rng() < 0.3 ? ROCK : STONE);
  }
  for (const [p, q, r] of [[[-1.9, 0.55, 0.12], [0.7, -0.5, 0.52], 0.12], [[2.3, 0.5, 0.14], [0.2, -0.2, 0.6], 0.11], [[-1.2, -0.7, 0.2], [1.6, -0.55, 0.42], 0.1]]) trunk(b, p, q, r, plain);
  if (!plain) { for (const [x, y, z] of [[-1.9, 0.55, 0.12], [2.3, 0.5, 0.14]]) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.beam([x, y, z], [x + (x < 0 ? -0.22 : 0.22), y + Math.cos(a) * 0.3, z + Math.sin(a) * 0.26], 0.04, 0.04, WALL); } } // Wurzelteller
  scatter(b, plain ? 4 : 12, [-3.2, -1.8, 3.3, 2.0], rng, 0.17, STONE, (x, y) => Math.abs(x) > 1.7);
  for (const [x, y] of [[-2.4, -1.2], [2.7, -1.3], [-2.9, 0.9]]) bush(b, [x, y, 0], 0.22, rng);
});

/** Der Totenhügel: ein kahler Haufen aus Steinen, ringsum zerbrochene Speere und Schilde. */
export const buildDeathDown = make(3020, (b, plain, rng) => {
  const top = mound(b, [0, 0, 0], 2.5, 1.9, 1.15, { stuff: ROCK, turn: 0.15, plain });
  for (let i = 0; i < (plain ? 26 : 96); i++) { const a = rng() * TAU, d = Math.sqrt(rng()) * 0.95, x = Math.cos(a) * 2.45 * d, y = Math.sin(a) * 1.85 * d, r = (0.13 + rng() * 0.13) * (plain ? 1.5 : 1); boulder(b, [x, y, top(x, y) - r * 0.3], r, rng, rng() < 0.45 ? STONE : ROCK); }
  for (const [x, y, a, l] of [[-2.6, 0.9, 2.6, 0.5], [2.4, 1.2, 0.4, 0.4], [2.7, -0.6, 5.6, 0.5], [-1.4, 1.9, 1.9, 0.35]]) spear(b, [x, y, 0], 0.72, a, l, { wood: WALL, plain });
  if (!plain) for (const [x, y, a, t] of [[-2.3, 1.5, 0.4, 0.25], [2.0, 1.75, 1.2, 0.2], [3.0, 0.4, 2.0, 0.3], [-3.0, -0.3, 3.3, 0.35], [0.4, 2.2, 1.6, 0.15]]) shield(b, [x, y, 0.1], 0.2, a, t);
});

/** Der verbrannte Haufen: Asche und verkohlte Stämme mit Helm auf dem Pfahl, daneben der Hügel der Gefallenen Rohans unter Speeren. */
export const buildUrukPyre = make(3021, (b, plain, rng) => {
  const top = mound(b, [-1.3, 0, 0], 1.25, 0.95, 0.5, { stuff: ROCK, plain });
  for (let i = 0; i < (plain ? 8 : 26); i++) { const a = rng() * TAU, d = 0.25 + rng() * 0.75, x = -1.3 + Math.cos(a) * d, y = Math.sin(a) * d * 0.8, w = rng() * TAU, l = 0.3 + rng() * 0.4, z = top(x, y); b.beam([x, y, z], [x + Math.cos(w) * l, y + Math.sin(w) * l * 0.8, z + 0.04 + rng() * 0.3], 0.07, 0.07, i % 4 ? DARK : WALL); }
  for (let i = 0; i < (plain ? 8 : 26); i++) { const a = rng() * TAU, d = 0.85 + rng() * 0.5; boulder(b, [-1.3 + Math.cos(a) * d * 1.2, Math.sin(a) * d * 0.95, 0], 0.08 + rng() * 0.12, rng, ROCK); }
  for (let i = 0; i < (plain ? 3 : 8); i++) { const a = rng() * TAU, d = rng() * 0.7, x = -1.3 + Math.cos(a) * d, y = Math.sin(a) * d * 0.7; b.box([x, y, top(x, y) - 0.02], a, 0.12, 0.1, 0.08, { stuff: FIRE, edge: EDGE.NONE }); }
  b.beam([-1.25, 0.05, 0.4], [-1.18, 0.05, 1.5], 0.06, 0.06, WALL); ball(b, [-1.18, 0.05, 1.55], 0.17, rng, { stuff: ROCK, flat: 1 });
  const hill = mound(b, [1.75, 0.15, 0], 1.3, 0.95, 0.6, { turn: 0.1, plain });
  for (let i = 0, n = plain ? 7 : 13; i < n; i++) { const a = (i / n) * TAU + 0.2, x = 1.75 + Math.cos(a) * 1.02, y = 0.15 + Math.sin(a) * 0.72; spear(b, [x, y, hill(x, y)], 0.8 + rng() * 0.12, a, 0.05, { wood: WALL, plain }); }
  if (!plain) { for (const [x, y, a, t] of [[-2.9, 0.7, 2.4, 0.3], [-0.2, 1.2, 1.1, 0.2], [-2.3, -1.1, 4, 0.3]]) shield(b, [x, y, 0.1], 0.19, a, t); for (let i = 0; i < 5; i++) shield(b, [1.05 + i * 0.35, 0.98, 0.2], 0.16, S, 1.1, GREEN); }
});

/** Gelände um das Grab auf dem Halifirien in Zehnteln, ab (-6, -6) vom Ort aus. */
const TOMB = 10.3, SHOULDER = landOf([
  "27 37 45 55 62 63 62 61 60 58 56 54 52",
  "26 38 52 63 69 70 69 68 66 65 63 61 59",
  "27 40 52 63 72 73 74 74 73 72 70 68 65",
  "29 42 55 66 76 81 82 82 81 83 77 74 73",
  "33 46 58 70 82 88 89 89 92 94 86 84 84",
  "39 51 63 76 88 95 97 97 99 101 90 89 87",
  "47 57 68 80 92 100 104 107 103 100 71 88 83",
  "59 66 74 83 92 97 100 101 69 73 76 75 76",
  "72 75 81 86 91 89 70 74 76 81 83 78 70",
  "69 78 71 71 70 72 78 81 83 89 89 80 71",
  "72 76 80 83 82 81 86 89 90 95 90 81 74",
  "80 83 85 89 93 92 94 98 98 98 90 84 78",
  "83 89 91 93 97 103 103 107 107 100 95 88 77",
], -6, -6);
/** Das leere Grab auf dem Halifirien: hinter dem Leuchtfeuer, ein flacher Hügel und ein schwarzer Stein auf einer grünen Kuppe. Boden auf 10,3. */
export const buildElendilTomb = make(2510, (b, plain, rng) => {
  const height = (x, y) => TOMB - 1.75 * Math.max(0, Math.hypot(x / 1.35, y) * (1 + 0.1 * Math.sin(Math.atan2(y, x) * 3 + 1)) - 1.05) ** 1.15;
  fell(b, { at: [0, 0], box: [-5.4, -4.8, 5.4, 4.8], step: plain ? 0.9 : 0.4, ground: SHOULDER, height, stuffOf: () => GREEN }); lift(b, 0, -TOMB);
  mound(b, [0.15, -0.25, 0.02], 1.05, 0.75, 0.5, { plain });
  standingStone(b, [0.15, 0.62, 0.02], S, 0.42, 0.46, { deep: 0.22, tip: 0.9, stuff: ROCK, plain });
  for (const [x, a] of [[-0.95, 0.2], [1.2, -0.2]]) standingStone(b, [x, 0.35, 0.02], S + a, 0.2, 0.62, { deep: 0.16, plain });
  if (!plain) for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3; boulder(b, [0.15 + Math.cos(a) * 1.12, -0.25 + Math.sin(a) * 0.8, 0.02], 0.09 + rng() * 0.05, rng, STONE); }
}, 10.3);

/** Tirith Aear: schlanker weißer Turm auf einem Felsen am Meer, oben die Glocke unter blauem Helm. */
export const buildSeaTower = make(1693, (b, plain, rng) => {
  const n = plain ? 10 : 18, wild = Array.from({ length: n }, () => 0.86 + rng() * 0.26), at = (rx, ry, z, dy = 0) => ring(n, 1, z).map(([x, y], i) => [x * rx * wild[i], dy + y * ry * wild[(i + 1) % n], z]);
  b.loft([at(1.75, 1.75, -0.12, 0.25), at(1.4, 1.34, 0.2, 0.12), at(1.32, 1.2, 0.44, 0.08), at(0.98, 0.86, 0.62)], { stuff: ROCK, edge: EDGE.NONE }).cap(at(0.98, 0.86, 0.62), GREEN);
  gondorTower(b, [0, 0, 0.62], 0.44, 3.0, { sides: 10, cap: "laterne", helm: 0.95, lights: [[S, 0.95], [S, 1.95], [N, 1.4], [O, 1.5], [W, 1.7]], plain });
  for (let i = 0; i < (plain ? 6 : 15); i++) { const a = 0.9 + (i / (plain ? 6 : 15)) * TAU, d = 1.15 + rng() * 0.5; if (Math.abs(a - 2.0) > 0.35) boulder(b, [Math.cos(a) * d, 0.12 + Math.sin(a) * d * 0.95, 0.42 - (d - 1.15) * 0.8], 0.2 + rng() * 0.16, rng, ROCK); }
  opening(b, frameAt([0, 0, 0.62], S), 0, 0.47, 0, 0.24, 0.42, { shape: "bogen" });
  steps(b, [-0.75, 1.55, 0.05], [-0.1, 0.62, 0.64], 0.34, { n: 6, plain });
  for (const [x, y, r] of [[0.6, 2.0, 0.34], [1.35, 1.75, 0.28], [1.75, 1.1, 0.24], ...(plain ? [] : [[-0.2, 2.15, 0.24], [1.0, 2.45, 0.24], [0.1, 2.6, 0.17], [1.8, 2.05, 0.2]])]) boulder(b, [x, y, y > 1.9 ? -0.35 : -0.05], r, rng, ROCK);
  if (!plain) { house(b, [-1.75, -0.35, 0], S, 0.85, 0.55, 0.32, { roof: 0.32, wall: STONE }); for (const [x, y] of [[-1.2, 0.75], [1.35, -0.75], [-0.6, -1.4]]) bush(b, [x, y, 0], 0.19, rng); }
});

/** Alte Wälle in den Hügeln: zwei Ringwälle, gestürzte Mauern, ein Tor ohne Sturz. */
export const buildRingFort = make(1000, (b, plain, rng) => {
  const arc = (rx, ry, from, to) => Array.from({ length: 13 }, (_, i) => { const a = from + ((to - from) * i) / 12; return [Math.cos(a) * rx, Math.sin(a) * ry]; }), dip = (k) => (t) => 0.8 + 0.2 * Math.sin(t * 17 + k);
  rampart(b, arc(4.3, 3.5, S + 0.2, S + TAU - 0.2), { high: 0.5, wide: 1.3, n: 44, dip: dip(0), plain }); rampart(b, arc(2.6, 2.05, S + 0.3, S + TAU - 0.3), { high: 0.48, wide: 1.1, n: 32, dip: dip(2), plain });
  for (const s of [-1, 1]) standingStone(b, [s * 0.5, 2.08, 0], S, 0.32, 1.15 - (s > 0 ? 0.25 : 0), { deep: 0.32, tip: 0.92, plain }); b.box([0.85, 2.75, -0.02], 0.5, 1.2, 0.28, 0.24, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }); // der Sturz liegt im Gras
  ragged(b, [[-1.5, -0.9, 0, 0.55], [-1.5, 0.5, 0, 0.25]], { thick: 0.26, crown: STONE, rng, plain }); ragged(b, [[-1.5, -0.95, 0, 0.6], [0.3, -1.05, 0, 0.3]], { thick: 0.26, crown: STONE, rng, plain }); ragged(b, [[1.3, -0.3, 0, 0.2], [1.2, 0.65, 0, 0.45]], { thick: 0.24, crown: STONE, rng, plain });
  if (!plain) { rubble(b, [0.7, -0.7, 0], 0.8, 14, rng, { size: 0.15 }); rubble(b, [-0.9, 0.7, 0], 0.6, 9, rng, { size: 0.13 }); for (const [x, y] of [[-3.4, 0.9], [2.9, -2.0], [3.6, 1.4], [-0.4, -2.75]]) bush(b, [x, y, 0], 0.24, rng); }
});

/** Das Feuer der Küstenwache: niedriger Turm auf der Klippe, oben der Feuerkorb, daneben die Hütte. */
export const buildCoastBeacon = make(1810, (b, plain, rng) => {
  tower(b, [0, 0, 0], 0.62, 1.5, { n: plain ? 8 : 12, taper: 0.84, plain }); brazier(b, [0, 0, 1.72], 0.34, plain); opening(b, frameAt([0, 0, 0], S), 0, 0.6, 0, 0.26, 0.5, { shape: "bogen" });
  opening(b, frameAt([0, 0, 0], O), 0, 0.55, 0.85, 0.12, 0.24, { stuff: WINDOW });
  house(b, [-1.75, 0.25, 0], S, 1.1, 0.68, 0.36, { roof: 0.42, plain }); woodpile(b, [-0.85, -0.65, 0], O, { plain }); lane(b, [[-4.0, 1.7], [-2.6, 1.2], [-1.2, 0.95], [0, 0.8]], 0.2);
  if (!plain) { woodpile(b, [-1.15, -0.65, 0], O, {}); ragged(b, [[1.0, -0.9, 0, 0.35], [1.3, 0.3, 0, 0.3], [0.95, 1.2, 0, 0.22]], { thick: 0.18, crown: STONE, rng }); scatter(b, 7, [0.9, -1.6, 2.2, 1.8], rng, 0.14, STONE); for (const [x, y] of [[-2.7, -0.5], [1.9, -1.4]]) bush(b, [x, y, 0], 0.2, rng); }
});

/** Die Feuerwache: ein Holzstoß bereit zum Anzünden, daneben die Hütte der Wächter. Boden auf 0,3. */
export const buildBeaconWatch = make(1700, (b, plain, rng) => {
  const layers = plain ? 3 : 6, r = plain ? 0.15 : 0.085;
  for (let k = 0; k < layers; k++) { const half = 0.72 - k * (plain ? 0.12 : 0.06), a = (k % 2) * S + 0.35, n = plain ? 3 : 5; for (let i = 0; i < n; i++) { const o = ((i / (n - 1)) * 2 - 1) * half * 0.85, f = frameAt([-1.0, 0.1, r + k * r * 1.9], a); trunk(b, f(o, -half, 0), f(o, half, 0), r, plain); } }
  for (let i = 0, n = plain ? 5 : 11; i < n; i++) { const a = (i / n) * TAU; trunk(b, [-1.0 + Math.cos(a) * 0.95, 0.1 + Math.sin(a) * 0.95, -0.05], [-1.0 - Math.cos(a) * 0.1, 0.1 - Math.sin(a) * 0.1, 1.6 + rng() * 0.3], plain ? 0.06 : 0.042, true); }
  house(b, [1.35, -0.35, 0], S, 1.3, 0.8, 0.42, { roof: 0.5, sink: 0.6, plain }); woodpile(b, [0.45, -0.75, 0], O, { plain }); lane(b, [[1.3, 0.2], [0.5, 0.9], [-0.3, 1.8], [-0.4, 3.0]], 0.2);
  if (plain) return;
  b.beam([0.35, 0.75, -0.2], [0.35, 0.75, 1.15], 0.05, 0.05, WALL); brazier(b, [0.35, 0.75, 1.1], 0.12, true); standingStone(b, [-0.75, 2.0, -0.1], S, 0.24, 0.5);
  for (const [x, y, h] of [[2.5, -1.1, 0.95], [2.8, 0.4, 0.8], [-2.4, -1.1, 0.9]]) pine(b, [x, y, -0.1], h, rng); scatter(b, 6, [-2.6, -1.5, 2.6, 1.8], rng, 0.11, STONE, (x, y) => Math.hypot(x + 1, y) > 1.2 && Math.hypot(x - 1.3, y + 0.3) > 1);
}, 0.3);

/** Gelände am Steinbruch in Zehnteln, ab (-10, -6) vom Ort aus. */
const QUARRY = landOf([
  "65 53 39 24 16 10 6 5 5 5 26 33 29 38 44 53 60 66", "59 44 34 26 24 20 11 5 5 5 5 10 20 27 37 52 60 63", "55 45 36 35 35 25 16 11 6 5 6 6 8 20 39 56 67 73", "70 65 56 47 36 27 24 17 10 7 6 6 6 12 28 42 53 68",
  "85 76 64 45 34 37 34 24 16 10 6 6 6 6 12 21 31 47", "88 68 52 42 45 49 41 31 20 13 9 6 6 7 7 15 32 48", "82 64 54 56 63 56 42 33 25 16 14 11 8 7 7 19 41 56", "82 80 79 74 67 50 39 42 35 19 18 20 12 7 7 16 31 44",
  "97 99 93 79 59 45 51 54 37 24 26 26 15 7 7 11 21 40", "111 106 94 73 58 62 70 59 34 30 39 33 16 7 7 7 18 44", "116 105 87 71 75 82 75 53 37 44 51 38 17 7 7 7 18 42", "118 101 87 88 95 91 74 48 45 57 53 39 24 11 5 5 11 24", "118 104 102 107 101 85 67 54 58 63 52 38 25 12 3 3 3 6",
], -10, -6);
/** Der alte Steinbruch: hohe Stufen im Hang, davor liegen behauene Blöcke und eine halbfertige Säule. Talboden auf 0,6. */
export const buildQuarry = make(1640, (b, plain, rng) => {
  const near = (x, y) => Math.min(1, Math.max(0, (4.6 - Math.hypot((x + 3.1) * 0.95, y - 0.6)) / 0.9)), BENCH = 1.15;
  const height = (x, y, g) => { const k = near(x, y); if (k <= 0 || g < 0.9) return g - 0.3; const wob = 0.14 * Math.sin(x * 1.7 + y) + 0.1 * Math.sin(y * 2.3), mean = [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3], [0.9, 0.9], [-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9]].reduce((m, [p, q]) => m + QUARRY(x + p, y + q) / 9, 0), level = Math.ceil((mean - 0.45 + wob) / BENCH) * BENCH + 0.55; return g - 0.3 + (Math.max(level, g - 0.2) - g + 0.34) * Math.min(1, k * 1.6); };
  fell(b, { at: [0, 0], box: [-8, -4.4, 1.6, 5.2], step: plain ? 0.6 : 0.24, ground: QUARRY, height, stuffOf: (x, y, z, steep) => (steep > 0.35 ? STONE : ROCK) });
  const z = (x, y) => QUARRY(x, y) - 0.03, block = (x, y, a, w, d, h, up = 0) => b.box([x, y, z(x, y) + up], a, w, d, h, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  block(0.4, -1.9, 0.3, 0.7, 0.5, 0.42); block(1.1, -1.3, 0.9, 0.62, 0.46, 0.4); block(1.9, 0.6, 0.2, 0.75, 0.5, 0.42); block(2.4, 1.2, 1.1, 0.6, 0.45, 0.38); block(1.95, 0.6, 0.35, 0.6, 0.42, 0.36, 0.42); block(2.9, 2.6, 0.7, 0.7, 0.48, 0.4);
  if (plain) return;
  fallen(b, [1.9, -0.6, 0.62], 0.5, 1.7, 0.2, rng, { parts: 2 });
  b.beam([0.6, -0.6, 0.4], [1.0, -0.9, 2.3], 0.08, 0.08, WALL).beam([1.4, -0.3, 0.4], [1.0, -0.9, 2.3], 0.08, 0.08, WALL).beam([0.7, -1.4, 0.4], [1.0, -0.9, 2.3], 0.08, 0.08, WALL).beam([1.0, -0.9, 1.5], [1.0, -0.9, 2.25], 0.025, 0.025, DARK); // alter Dreibaum
  for (let i = 0; i < 16; i++) { const x = -0.2 + rng() * 3.4, y = -2.6 + rng() * 5; if (QUARRY(x, y) > 1.3) continue; boulder(b, [x, y, z(x, y)], 0.08 + rng() * 0.1, rng, STONE); }
  for (const [x, y, h] of [[3.0, -2.2, 0.95], [3.2, -0.9, 0.8], [3.5, 1.5, 0.9], [-0.7, -3.6, 0.85]]) pine(b, [x, y, z(x, y)], h, rng);
});

/** Wachburg Gondors: ein eckiger Turm, halb eingestürzt, mit den Resten seiner Ringmauer und des Tors. */
export const buildWatchCastle = make(1636, (b, plain, rng) => {
  keep(b, [-0.5, -0.7, 0], 0.98, 3.1, { low: 1.3, turn: N - 0.6, wall: 0.3, row: 0.3, block: 0.6, slits: [[S, 0.75, 0.16, 0.4], [O, 1.0, 0.16, 0.4], [W, 1.2, 0.16, 0.4]], belts: [1.0], rng, plain });
  const wall = (line) => ragged(b, line, { thick: 0.32, rng, plain });
  wall([[-2.6, -1.4, 0, 0.9], [-2.75, 0.4, 0, 0.6], [-2.4, 1.6, 0, 0.95], [-0.9, 2.1, 0, 0.75]]); wall([[0.6, 2.15, 0, 0.85], [2.0, 1.7, 0, 0.5], [2.5, 0.4, 0, 0.2]]); wall([[2.4, -0.7, 0, 0.45], [1.9, -1.7, 0, 0.9], [0.8, -2.1, 0, 0.7]]);
  freeArch(b, frameAt([-0.15, 2.12, 0], S), 0.72, 1.1, { thick: 0.24, deep: 0.36, plain }); lane(b, [[-0.18, 2.85], [-0.15, 2.4], [-0.3, 0.6]], 0.26);
  rubble(b, [0.9, 0.2, 0], 1.0, plain ? 8 : 26, rng, { size: 0.2 }); if (plain) return;
  rubble(b, [2.7, 0.0, 0], 0.5, 9, rng, { size: 0.16 }); column(b, [1.4, 1.1, 0], 0.11, 0.6, { cap: false });
  for (const [x, y] of [[-1.8, 0.9], [1.6, -0.9], [-3.1, 1.3], [0.3, 1.2]]) bush(b, [x, y, 0], 0.2, rng);
});

/** Feuerturm der Korsaren: dunkle númenórische Mauern, darauf der große Feuerkorb. Boden auf 0,6. */
export const buildCorsairBeacon = make(1810, (b, plain, rng) => {
  const sq = (r, z) => ring(4, r * Math.SQRT2, z, { rot: Math.PI / 4 }), E = plain ? EDGE.NONE : EDGE.ALL;
  b.loft([sq(1.25, -0.9), sq(1.08, 0.42)], { stuff: STONE, edge: E }).cap(sq(1.08, 0.42), STONE).loft([sq(0.8, 0.42), sq(0.64, 2.5), sq(0.78, 2.66), sq(0.78, 2.86)], { stuff: STONE, edge: E }).cap(sq(0.78, 2.86), STONE);
  if (!plain) for (let i = 0; i < 4; i++) for (const u of [-0.62, 0, 0.62]) { const f = frameAt([0, 0, 2.86], i * S), p = f(u, 0.7, 0); b.box(p, i * S, 0.26, 0.16, 0.2, { stuff: STONE, edge: EDGE.NONE }); }
  brazier(b, [0, 0, 2.95], 0.44, plain); opening(b, frameAt([0, 0, 0.42], S), 0, 0.79, 0, 0.32, 0.62, { shape: "bogen" });
  for (const a of [S, O, W, N]) opening(b, frameAt([0, 0, 0], a), 0, 0.72, 1.55, 0.13, 0.36, { shape: "bogen", stuff: WINDOW });
  steps(b, [0, 2.0, -0.25], [0, 1.1, 0.42], 0.6, { n: 6, plain }); flatHouse(b, [-2.15, 0.5, 0], S, 1.05, 0.75, 0.52, { plain });
  if (plain) return;
  spear(b, [0.72, -0.72, 2.9], 0.85, 0, 0, { flag: 0.5, wood: WALL }); ragged(b, [[1.5, -1.3, -0.1, 0.6], [2.0, 0.2, -0.1, 0.45], [1.6, 1.5, -0.1, 0.25]], { thick: 0.24, crown: STONE, rng });
  woodpile(b, [-1.7, -0.6, 0], O, {}); scatter(b, 9, [-2.8, -1.8, 2.8, 2.4], rng, 0.13, STONE, (x, y) => Math.hypot(x, y) > 1.7 && Math.hypot(x + 2.1, y - 0.5) > 1);
}, 0.6);

/** Werft der Korsaren: ein Rumpf auf Pallhölzern, vorn beplankt und geteert, hinten stehen noch die Spanten. Bug schräg zur Bucht. */
export const buildCorsairYard = make(3018, (b, plain, rng) => {
  const L = 4.4, TURN = -0.62, put = (u, v, z) => [v * Math.cos(TURN) + u * L * Math.sin(TURN), 0.2 + v * Math.sin(TURN) - u * L * Math.cos(TURN), z + 0.32], shape = (u) => { const k = u > 0 ? 1 - (u / 0.5) ** 2.4 : 1 - 0.55 * (-u / 0.5) ** 3; return [0.68 * Math.max(0.03, k), 0.62 + 1.7 * Math.abs(u) ** 2.6]; };
  const rib = (u, s) => { const [w, h] = shape(u), keel = 0.55 * Math.max(0, Math.abs(u) - 0.34); return [put(u, 0, keel), put(u, s * w * 0.62, 0.14 + keel), put(u, s * w * 0.95, 0.36 + keel * 0.7), put(u, s * w, h)]; };
  const n = plain ? 8 : 16, split = -0.08;
  for (let i = 0; i < n; i++) { const u0 = split + ((0.5 - split) * i) / n, u1 = split + ((0.5 - split) * (i + 1)) / n; for (const s of [-1, 1]) { const p = rib(u0, s), q = rib(u1, s); for (let k = 0; k < 3; k++) b.quad(p[k], q[k], q[k + 1], p[k + 1], k === 2 ? ROCK : DARK, plain ? EDGE.NONE : EDGE.ENDS); } const [w0, h0] = shape(u0), [w1, h1] = shape(u1); b.quad(put(u0, -w0, h0 - 0.12), put(u0, w0, h0 - 0.12), put(u1, w1, h1 - 0.12), put(u1, -w1, h1 - 0.12), WALL, plain ? EDGE.NONE : EDGE.ENDS); }
  for (let i = 0, m = plain ? 4 : 9; i < m; i++) { const u = split - ((0.5 + split) * (i + 0.4)) / m; for (const s of [-1, 1]) { const r = rib(u, s); for (let k = 0; k < 3; k++) b.beam(r[k], r[k + 1], 0.075, 0.075, WALL); } } // offene Spanten
  for (let i = 0; i < 12; i++) { const u0 = -0.5 + i / 12, u1 = u0 + 1 / 12, z = (u) => 0.55 * Math.max(0, Math.abs(u) - 0.34) - 0.1; b.beam(put(u0, 0, z(u0)), put(u1, 0, z(u1)), 0.12, 0.13, WALL); } b.beam(put(0.5, 0, 0.05), put(0.58, 0, 1.25), 0.12, 0.12, WALL).beam(put(-0.5, 0, 0.0), put(-0.57, 0, 1.35), 0.12, 0.12, WALL);
  for (const u of [-0.38, -0.19, 0, 0.19, 0.38]) { b.box(put(u, 0, -0.36), S + TURN, 0.95, 0.16, 0.24, { stuff: WALL, edge: EDGE.NONE }); if (!plain) for (const s of [-1, 1]) b.beam(put(u, s * 1.15, -0.34), put(u, s * shape(u)[0] * 0.92, 0.42), 0.06, 0.06, WALL); }
  stack(b, [2.7, 0.2], S, 1.6, 0.1, plain ? 1 : 2, plain); shed(b, [-2.0, 1.4, 0], O, { plain });
  if (plain) return;
  for (const v of [-0.42, 0.42]) b.beam(put(0.58, v, -0.34), put(1.02, v, -0.5), 0.12, 0.12, WALL); // Helling hinab zum Wasser
  for (let i = 0; i < 5; i++) b.box(put(0.61 + i * 0.09, 0, -0.38 - i * 0.03), S + TURN, 1.15, 0.1, 0.09, { stuff: WALL, edge: EDGE.NONE });
  for (let i = 0; i < 5; i++) b.box([1.7 + (i % 2) * 0.05, -1.4, i * 0.07], S + 0.04 * i, 1.5, 0.5, 0.06, { stuff: ROOF, edge: EDGE.SIDES }); // Planken
  const pot = (k, z) => ring(8, 0.2 * k, z, { cx: -2.3, cy: 0.0 }); b.box([-2.3, 0.0, 0], 0.4, 0.34, 0.34, 0.08, { stuff: FIRE, edge: EDGE.NONE }).loft([pot(0.7, 0.12), pot(1, 0.26), pot(0.95, 0.4)], { stuff: DARK, edge: EDGE.NONE }).cap(pot(0.9, 0.37), DARK); // Pechkessel
  for (const u of [-0.02, 0.04]) b.beam(put(u, -1.1, -0.32), put(u, -0.7, 0.75), 0.05, 0.05, WALL); for (let i = 1; i < 5; i++) b.beam(put(-0.02, -1.1 + i * 0.08, -0.32 + i * 0.21), put(0.04, -1.1 + i * 0.08, -0.32 + i * 0.21), 0.03, 0.03, WALL); // Leiter
});

/** Felsenquelle in Harad: rissiger Sandstein, davor ein klares Becken mit Schilf, Dattelpalmen und eine schiefe Akazie. */
export const buildOasis = make(3140, (b, plain, rng) => {
  const block = (x, y, rx, ry, h, n = plain ? 7 : 10) => { const w = Array.from({ length: n }, () => 0.84 + rng() * 0.3), at = (k, z) => ring(n, 1, z, { rot: x }).map(([p, q], i) => [x + p * rx * k * w[i], y + q * ry * k * w[i], z]), rows = plain ? [at(1.12, -0.1), at(0.72, h)] : [at(1.2, -0.1), at(1.0, h * 0.3), at(1.04, h * 0.34), at(0.86, h * 0.64), at(0.9, h * 0.68), at(0.64, h)]; b.loft(rows, { stuff: ROCK, edge: EDGE.NONE }).cap(rows.at(-1), ROCK); };
  block(-0.9, -1.5, 1.15, 0.8, 1.7); block(0.5, -1.75, 0.95, 0.7, 1.15); block(-2.05, -0.8, 0.75, 0.65, 0.95); block(1.45, -1.35, 0.55, 0.45, 0.6);
  pool(b, [-0.15, 0.25], 1.45, 0.85, 0.035, rng, plain);
  const fall = [[-0.35, -0.92, 0.62], [-0.05, -0.92, 0.62], [-0.02, -0.45, 0.04], [-0.38, -0.45, 0.04]]; wetQuad(b, fall, [0.2, 0.2, 0.2, 0.2], [0.5, 0.5, 0.9, 0.9]);
  for (let i = 0, n = plain ? 7 : 17; i < n; i++) { const a = -0.15 + (i / (n - 1)) * (Math.PI + 0.3); boulder(b, [-0.15 + Math.cos(a) * 1.62, 0.25 + Math.sin(a) * 0.98, 0], 0.09 + rng() * 0.1, rng, ROCK); }
  for (const [x, y, h] of [[1.55, 0.0, 1.9], [1.95, 0.55, 1.5], [-1.95, 0.55, 1.75], [1.2, -0.65, 1.6], ...(plain ? [] : [[-2.4, 0.05, 1.3]])]) palm(b, [x, y, 0], h, rng, { plain });
  if (!plain) { for (const [x, y] of [[-1.35, 0.75], [-1.0, 1.0], [1.1, 0.8], [0.7, 1.08], [-1.45, 0.1]]) reeds(b, [x, y, 0], 0.42, rng, { stuff: GREEN, n: 6 }); for (const [x, y] of [[2.2, -0.4], [-2.5, 0.9], [0.1, 1.45]]) bush(b, [x, y, 0], 0.17, rng); }
  b.beam([3.0, 1.0, -0.1], [3.25, 0.95, 0.55], 0.09, 0.09, WALL).beam([3.25, 0.95, 0.5], [3.0, 0.85, 0.95], 0.06, 0.06, WALL).beam([3.25, 0.95, 0.5], [3.75, 0.95, 0.9], 0.06, 0.06, WALL); // Akazie mit flacher Krone
  for (const [x, y, z, r] of [[3.0, 0.85, 0.92, 0.5], [3.7, 0.95, 0.88, 0.58], [3.35, 0.75, 1.04, 0.45]]) ball(b, [x, y, z], r, rng, { flat: 0.17, stuff: GREEN });
});

/** Gräber in der Felswand: drei Fassaden, aus dem Tafelberg geschlagen, die mittlere mit Stufen. Die Wand schaut nach Süden. */
export const buildRockTombs = make(3085, (b, plain, rng) => {
  const n = plain ? 14 : 34, prof = (t) => [-4.3 + 8.6 * t, 2.7 * Math.min(1, Math.sin(Math.PI * t) * 2.1) * (0.88 + 0.08 * Math.sin(t * 19) + 0.05 * Math.sin(t * 31))];
  const ledge = (t, k) => { const [x, h] = prof(t), end = 1 - Math.min(1, Math.sin(Math.PI * t) * 2.4), j = 0.1 * Math.sin(t * 43 + k * 2) + 0.07 * Math.sin(t * 71 + k), y = -0.2 - end * 1.1; return [[x, y + 0.42 + j, -0.1], [x, y + 0.1 + j, h * 0.3], [x, y + 0.15 + j * 0.6, h * 0.34], [x, y - 0.12 + j, h * 0.92], [x, y - 0.5, h], [x, y - 2.4 * (1 - 0.7 * end), h * 0.94], [x, y - 3.3 * (1 - 0.7 * end), -0.1]]; };
  for (let i = 0; i < n; i++) { const p = ledge(i / n, 0), q = ledge((i + 1) / n, 0); for (let k = 0; k + 1 < p.length; k++) b.quad(p[k], q[k], q[k + 1], p[k + 1], ROCK, EDGE.NONE); }
  const front = (x, w, h, z, big) => { // Vorsprung mit Säulen, Gebälk, Giebel und dunklem Eingang
    const y = 0.36, at = frameAt([x, y, z], S), E = plain ? EDGE.NONE : EDGE.ALL; // Seite nach Süden, u läuft nach Westen
    b.box([x, y - 0.45, z - 0.12], S, w, 0.7, h + 0.12, { stuff: STONE, edge: E }); b.box([x, y - 0.4, z + h], S, w * 1.1, 0.8, 0.14, { stuff: STONE, edge: E });
    const g = [at(-w * 0.55, 0, h + 0.14), at(w * 0.55, 0, h + 0.14), at(0, 0, h + 0.14 + w * 0.26)], back = g.map(([p, q, r]) => [p, q - 0.7, r]); b.quad(g[0], g[1], g[2], lerp3(g[2], g[0], 0.01), STONE, EDGE.NONE); for (const [p, q] of [[0, 2], [1, 2]]) b.quad(g[p], g[q], back[q], back[p], STONE, E);
    for (const s of plain ? [-1, 1] : big ? [-1, -0.5, 0.5, 1] : [-1, 1]) column(b, [x + s * w * 0.42, y + 0.02, z], w * 0.055, h, { plain, sink: 0.12 });
    opening(b, at, 0, -0.09, 0, w * 0.3, h * 0.72);
  };
  front(0, 1.75, 1.45, 0.3, true); front(-2.1, 1.25, 1.05, 0.55, false); front(2.1, 1.25, 1.05, 0.5, false);
  steps(b, [0, 1.3, 0], [0, 0.42, 0.3], 1.3, { n: 4, plain }); for (const s of [-1, 1]) b.box([s * 2.1, 0.36, -0.1], S, 1.3, 0.4, 0.55, { stuff: ROCK, edge: EDGE.NONE });
  if (!plain) { for (const [x, z] of [[-1.05, 1.95], [1.08, 1.85], [-3.1, 1.2], [3.05, 1.25]]) opening(b, frameAt([x, -0.24, z], S), 0, 0.03, 0, 0.2, 0.26); scatter(b, 14, [-3.8, 0.7, 3.8, 2.0], rng, 0.13, ROCK, (x) => Math.abs(x) > 0.9); fallen(b, [-1.6, 1.5, 0.1], 0.4, 1.0, 0.1, rng, { parts: 2 }); }
});

/** Wacht am Weg nach Khand: ein Torturm quer über dem Weg, daneben das Haus der Wächter. Boden auf 0,25. */
export const buildPassWatch = make(2492, (b, plain, rng) => {
  const E = plain ? EDGE.NONE : EDGE.ALL, sq = (r, z, x = 0) => ring(4, r * Math.SQRT2, z, { rot: Math.PI / 4, cx: x });
  b.loft([sq(0.82, -0.7, -1.15), sq(0.68, 2.2, -1.15), sq(0.8, 2.34, -1.15), sq(0.8, 2.54, -1.15)], { stuff: STONE, edge: E }).cap(sq(0.8, 2.54, -1.15), STONE);
  if (!plain) for (let i = 0; i < 4; i++) for (const u of [-0.6, 0, 0.6]) b.box(frameAt([-1.15, 0, 2.54], i * S)(u, 0.71, 0), i * S, 0.24, 0.15, 0.19, { stuff: STONE, edge: EDGE.NONE });
  for (const a of [S, W, N]) opening(b, frameAt([-1.15, 0, 0], a), 0, 0.76, 1.4, 0.13, 0.34, { shape: "bogen", stuff: WINDOW });
  freeArch(b, frameAt([0.22, 0, 0], S), 0.95, 1.2, { thick: 0.28, deep: 0.5, sink: 0.6, plain }); b.box([0.22, 0, 1.38], S, 1.45, 0.5, 0.26, { stuff: STONE, edge: E }); b.box([1.3, 0, -0.6], S, 0.9, 0.6, 2.1, { stuff: STONE, edge: E });
  ragged(b, [[1.7, 0, -0.1, 1.1], [2.6, -0.3, 0.1, 0.7], [3.2, -0.9, 0.4, 0.6]], { thick: 0.34, crown: STONE, rng, plain }); ragged(b, [[-1.9, 0, -0.1, 1.0], [-2.9, 0.2, -0.1, 0.45]], { thick: 0.34, crown: STONE, rng, plain });
  lane(b, [[0.5, 3.6], [0.3, 1.8], [0.22, 0], [0.3, -1.8], [0.0, -3.4]], 0.26); flatHouse(b, [1.95, 1.55, 0], W, 1.1, 0.8, 0.5, { awning: 0.35, plain });
  if (plain) return;
  spear(b, [-1.15, 0, 2.5], 1.0, 0, 0, { flag: 0.6, wood: WALL }); brazier(b, [0.95, 0.62, 0.5], 0.13, false); b.beam([0.95, 0.62, -0.2], [0.95, 0.62, 0.52], 0.05, 0.05, WALL); b.beam([-0.4, 0.62, 0.42], [0.85, 0.62, 0.42], 0.06, 0.06, WALL); // Schlagbaum
  scatter(b, 9, [-3.0, -2.2, 3.2, 2.8], rng, 0.14, ROCK, (x, y) => Math.abs(x - 0.2) > 0.6 && Math.hypot(x + 1.1, y) > 1.3 && Math.hypot(x - 1.9, y - 1.5) > 1.1 && !(x < 0 && y > 1.2)); for (const [x, y] of [[2.9, 0.7], [-2.6, -1.0]]) bush(b, [x, y, 0], 0.18, rng);
}, 0.25);
