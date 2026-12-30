/**
 * Kleine Orte rund um die großen (solid_weiler.js): Höfe, Gräber, Fähren, Ruinen. Jeder steht für eine Entdeckung oder einen Namen der
 * Karte und zeigt, wovon deren Text erzählt. Maße in Daten-Pixeln um site.at, das Land liegt auf Höhe 0, y zeigt nach Süden.
 * Winkel: 0 Osten, PI / 2 Süden. Stoffe: siehe orte/weiler.js, je Ort eigene Farben.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, jetty, mound, opening, palisade, rubble, tower, tree } from "./solid_parts.js";
import { boulder } from "./solid_slope.js";
import { barrow, pine, reeds, spear, standingStone, thicket, wetQuad } from "./solid_fords.js";
import { bush, column, fallen, freeArch, husk, ragged } from "./solid_ruinen.js";
import { ball, oak } from "./solid_nature.js";
import { shed, woodpile } from "./solid_bree.js";
import { well } from "./solid_breeland.js";
import { barn, lane, rick } from "./solid_smials.js";
import { fence, hall, horse, horseHeads } from "./solid_aldburg.js";
import { elfBoat } from "./solid_lindon.js";
import { ship } from "./solid_harbour.js";

const S = Math.PI / 2, N = -S, W = Math.PI, O = 0;
/** Baufunktion(plain) aus einem Plan: b ist der Körper, rng der Würfel. */
const make = (seed, plan) => (plain = false) => { const b = new Solid(); plan(b, plain, dice(seed)); return b; };

const trees = (b, list, rng, plain) => { for (const [x, y, h] of list) tree(b, [x, y, 0], h, rng, { plain }); };
/** Acker aus Erde mit Reihen aus Stroh oder Kraut. */
function acre(b, [x, y], a, wide, deep, plain, stuff = STUFF.ROOF) {
  const at = frameAt([x, y, 0], a + S), n = Math.max(3, Math.round(deep / (plain ? 0.44 : 0.27)));
  b.quad(at(-wide / 2, -deep / 2, 0.012), at(wide / 2, -deep / 2, 0.012), at(wide / 2, deep / 2, 0.012), at(-wide / 2, deep / 2, 0.012), STUFF.ROCK, EDGE.NONE);
  for (let i = 0; i < n; i++) b.box(at(0, ((i + 0.5) / n - 0.5) * deep, -0.02), a + S, wide * 0.94, (deep / n) * 0.55, 0.1, { stuff, edge: EDGE.NONE });
}
/** Teich mit ungleichem Ufer. */
function pond(b, [x, y], r, rng, plain) {
  const n = plain ? 8 : 16, rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = r * (0.86 + 0.2 * Math.sin(a * 2 + x) + rng() * 0.1); return [x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q, 0.03]; }), c = [x, y, 0.03];
  rim.forEach((p, i) => { const q = rim[(i + 1) % n], m = (v) => v.map((k, j) => (k + c[j]) / 2); wetQuad(b, [p, q, m(q), m(p)], [0.03, 0.03, 0.35, 0.35]); wetQuad(b, [m(p), m(q), c, c.map((k) => k + 0.001)], [0.35, 0.35, 0.6, 0.6]); });
}
/** Schaf oder Ziege. */
function sheep(b, [x, y], a) {
  const q = frameAt([x, y, 0], a); b.beam(q(-0.08, 0, 0.13), q(0.08, 0, 0.13), 0.1, 0.1, STUFF.WALL).beam(q(0.08, 0, 0.16), q(0.15, 0, 0.17), 0.05, 0.05, STUFF.DARK);
  for (const u of [-0.06, 0.06]) b.beam(q(u, 0, 0), q(u, 0, 0.1), 0.02, 0.06, STUFF.DARK);
}
/** Trockenmauer aus Feldstein. */
const drystone = (b, line, plain) => { for (let i = 1; i < line.length; i++) { const [p, q] = [line[i - 1], line[i]], a = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = plain ? 1 : Math.max(1, Math.round(l / 0.45)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; b.box([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, -0.06], a - S, l / n + 0.02, 0.13, 0.22 + 0.05 * Math.sin(k * 2.3 + i), { stuff: STUFF.STONE, edge: EDGE.NONE }); } } };
/** Weiße Blumen im Gras, z(x, y): Höhe des Bodens. */
function flowers(b, n, spot, z, rng) {
  for (let i = 0; i < n; i++) { const [x, y] = spot(), h = z(x, y); for (let k = 0; k < 3; k++) { const px = x + (rng() - 0.5) * 0.22, py = y + (rng() - 0.5) * 0.18; b.box([px, py, h - 0.02], rng() * 3, 0.06, 0.06, 0.12, { stuff: STUFF.WALL, edge: EDGE.NONE }); } }
}
/** Pfosten einer Halle, von der nur das Gerüst blieb. */
const posts = (b, at, us, vs, high, rng) => { for (const u of us) for (const v of vs) { const h = high * (0.55 + rng() * 0.45); b.beam(at(u, v, -0.1), at(u + (rng() - 0.5) * 0.08, v, h), 0.08, 0.08, STUFF.ROCK); } };

/** Grimslade: Grimbolds Hof an der Straße zur Hornburg. Halle, Stall, Scheune, Koppel. */
export const buildGrimslade = make(1636, (b, plain, rng) => {
  b.box([0.2, -1.75, -0.1], S, 3.3, 1.7, 0.2, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  house(b, [0.2, -1.75, 0.1], S, 2.9, 1.15, 0.5, { roof: 0.8, base: 0.05, over: 0.13, chimney: false, windows: 6, plain });
  house(b, [0.2, -1.15, 0.1], S, 0.7, 0.42, 0.42, { gable: true, roof: 0.4, base: 0.05, over: 0.07, chimney: false, windows: 0, plain });
  if (!plain) horseHeads(b, frameAt([0.2, -1.75, 0.15], S), 1.58, 1.3, 1.15, 0.5);
  hall(b, [-2.6, 0.5], O, 1.5, 0.7, 0.34, plain); hall(b, [3.0, 0.1], W, 1.7, 0.72, 0.34, plain); house(b, [-2.3, 2.4, 0], N, 0.95, 0.6, 0.3, { roof: 0.38, plain }); house(b, [2.7, 2.6, 0], N - 0.3, 0.9, 0.58, 0.3, { roof: 0.36, plain });
  lane(b, [[-0.9, 5.0], [-0.5, 3.6], [0.0, 1.8], [0.2, -0.4]], 0.34); // vom Karrenweg zur Halle
  if (!plain) { fence(b, [[-3.6, -2.9], [-3.9, -0.6], [-3.6, 1.0]]); fence(b, [[-3.5, 2.0], [-3.2, 3.4], [-1.1, 3.6]]); fence(b, [[0.1, 3.7], [2.0, 3.6], [3.7, 3.2], [4.3, 1.6], [4.4, -1.0], [3.9, -2.8], [2.2, -3.1]]); }
  for (const [x, y, a, k] of [[0.9, 0.7, 0.4, 1.2], [1.6, 1.3, 2.7, 1.2], ...(plain ? [] : [[1.5, 2.6, 5.4, 1.15], [3.6, 1.5, 1.2, 1.2]])]) horse(b, [x, y], a, k);
  rick(b, [3.6, -1.6], 0.24, plain); rick(b, [3.0, -2.2], 0.2, plain); rick(b, [-2.9, -1.0], 0.2, plain); well(b, [-0.9, 0.0, 0], 0.4, { plain }); woodpile(b, [2.0, -1.0, 0], S, { plain });
  trees(b, [[-1.9, -3.4, 0.95], [1.6, -3.7, 1.0], [-4.5, 2.9, 0.9], [4.9, 2.7, 0.95], [-4.6, -1.8, 0.8]], rng, plain);
  b.beam([1.25, -0.7, -0.1], [1.25, -0.7, 1.25], 0.04, 0.04, STUFF.ROCK).quad([1.27, -0.7, 1.22], [1.68, -0.74, 1.19], [1.66, -0.74, 0.94], [1.27, -0.7, 0.92], STUFF.GREEN, EDGE.NONE);
});

/** Eorls Hügel: ein stiller Grabhügel im weiten Gras, weiße Blumen, ein Stein. Mehr steht hier nicht. */
export const buildEorlMound = make(2545, (b, plain, rng) => {
  const top = barrow(b, [0, 0, 0], 3.7, 1.0, { plain }); standingStone(b, [0.1, 0.1, 0.9], 0.2, 0.5, 1.0, { deep: 0.26, tip: 0.72, plain });
  if (plain) return;
  for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU + rng() * 0.12; if (Math.abs(a - S) < 0.2) continue; boulder(b, [Math.cos(a) * 3.35, Math.sin(a) * 3.1, 0], 0.13 + rng() * 0.09, rng, STUFF.STONE); }
  flowers(b, 40, () => { const a = rng() * TAU, d = 0.5 + 2.7 * rng() ** 0.8; return [Math.cos(a) * d, Math.sin(a) * d * 0.92]; }, top, rng);
});

/** Koppel unter Edoras: Stuten, Fohlen, eine Tränke. */
export const buildHorseField = make(2491, (b, plain, rng) => {
  if (!plain) { fence(b, [[-3.2, -1.7], [-0.4, -2.2], [2.9, -1.8], [3.5, 0.3], [2.6, 2.1], [0.6, 2.4]]); fence(b, [[-0.3, 2.4], [-2.8, 2.0], [-3.5, 0.2], [-3.2, -1.7]]); }
  for (const [x, y, a, k] of [[-1.6, -0.7, 0.4, 1.25], [-1.0, -0.4, 0.5, 0.75], [0.8, 0.7, 3.5, 1.25], [1.3, 1.0, 3.2, 0.75], [1.7, -0.9, 1.9, 1.25], ...(plain ? [] : [[-1.9, 1.0, 5.3, 1.2], [0.1, -1.4, 2.6, 1.2], [2.0, -0.4, 2.2, 0.72]])]) horse(b, [x, y], a, k, rng() < 0.35 ? STUFF.ROCK : STUFF.WALL);
  b.box([-0.2, 1.7, 0], 0.1, 0.7, 0.24, 0.16, { stuff: STUFF.ROCK, edge: EDGE.NONE }); barn(b, [-2.3, -2.9], S, 1.3, 0.6, { plain }); rick(b, [-1.1, -2.9], 0.22, plain); trees(b, [[3.6, -2.7, 0.9], [-4.2, 1.5, 0.85]], rng, plain);
});

/** Schneemähnes Hügel: ein länglicher grüner Hügel mit einem behauenen Stein. */
export const buildSnowmane = make(3019, (b, plain, rng) => {
  const top = mound(b, [0, 0, 0], 2.0, 1.2, 0.75, { turn: 0.2, plain }); standingStone(b, [-1.75, -0.2, 0], 0.2, 0.42, 0.72, { tip: 0.8, plain });
  if (!plain) { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.3; boulder(b, [Math.cos(a) * 2.0, Math.sin(a) * 1.25, 0], 0.09 + rng() * 0.06, rng, STUFF.STONE); } flowers(b, 10, () => [(rng() - 0.5) * 2.2, (rng() - 0.5) * 1.2], top, rng); }
});

/** Feldschmiede bei Aldburg: ein offenes Dach über der glühenden Esse, daneben das Haus. */
export const buildFieldForge = make(1555, (b, plain, rng) => {
  barn(b, [-0.3, 0], S, 1.5, 0.95, { open: true, plain: true }); b.box([-0.65, -0.12, 0], S, 0.42, 0.34, 0.24, { stuff: STUFF.STONE, edge: EDGE.NONE }).box([-0.65, -0.12, 0.24], S, 0.26, 0.2, 0.05, { stuff: STUFF.FIRE, edge: EDGE.NONE }).box([-0.65, -0.32, 0.2], S, 0.22, 0.16, 1.0, { stuff: STUFF.STONE, edge: EDGE.NONE });
  b.box([0.05, 0.1, 0], 0.3, 0.12, 0.1, 0.16, { stuff: STUFF.ROCK, edge: EDGE.NONE }).box([0.05, 0.1, 0.16], 0.3, 0.22, 0.08, 0.06, { stuff: STUFF.DARK, edge: EDGE.NONE });
  horse(b, [1.05, 0.35], N + 0.3, 1.25); if (!plain) { horse(b, [1.7, 1.2], 2.4, 1.2); fence(b, [[1.5, -0.6], [2.6, -0.4], [2.8, 1.0], [2.3, 1.9]]); }
  hall(b, [-2.3, -0.5], S, 1.4, 0.75, 0.34, plain); woodpile(b, [-1.35, 0.55, 0], 0, { plain }); woodpile(b, [-1.35, 0.75, 0], 0, { plain }); shed(b, [-2.7, 0.9, 0], O, { plain }); lane(b, [[0.2, -5.4], [0.4, -3.0], [0.2, -1.2], [0.1, 0.8]], 0.26);
  trees(b, [[-3.4, 0.3, 0.9], [2.9, -1.5, 0.85]], rng, plain);
});

/** Hof auf dem Pelennor: weißes Haus, Darre mit spitzem Dach, Scheune, Obstgarten. Bis das Heer kommt. */
export const buildPelennorFarm = make(3018, (b, plain, rng) => {
  house(b, [0, -0.6, 0], S, 1.5, 0.8, 0.46, { roof: 0.5, windows: 4, plain }); house(b, [0.95, -0.35, 0], S, 0.7, 0.62, 0.36, { gable: true, roof: 0.4, windows: 2, chimney: false, plain });
  tower(b, [-1.35, -0.7, 0], 0.3, 0.72, { top: "dach", roof: 0.7, n: plain ? 6 : 10, stuff: STUFF.WALL, plain }); barn(b, [-1.7, 0.9], O, 1.5, 0.75, { plain });
  drystone(b, [[-2.7, -1.6], [-2.8, 1.9], [-0.5, 2.3]], plain); drystone(b, [[0.6, 2.3], [2.4, 1.9], [2.6, -1.4]], plain); lane(b, [[0.0, 0.0], [0.0, 1.2], [0.1, 3.0]], 0.24);
  acre(b, [1.5, 1.1], 0.08, 1.3, 1.0, plain, STUFF.GREEN); rick(b, [-0.9, 1.5], 0.2, plain); well(b, [0.5, 0.5, 0], 0.4, { plain });
  trees(b, [[1.8, -1.8, 0.62], [0.9, -1.9, 0.6], [0.0, -1.9, 0.64], [-0.9, -1.9, 0.6], [1.4, -2.6, 0.62], [0.5, -2.7, 0.58], [-0.5, -2.6, 0.62]], rng, plain);
});

/** Der König am Scheideweg: enthauptet auf seinem Sitz, ein grober Klotz mit rotem Auge auf den Schultern, das alte Haupt mit Blütenkranz im Gras. */
export const buildCrossRoadsKing = make(3441, (b, plain, rng) => {
  const E = plain ? EDGE.NONE : EDGE.ALL, st = { stuff: STUFF.STONE, edge: E };
  b.box([0, 0, -0.1], S, 1.9, 1.9, 0.24, st).box([0, 0, 0.14], S, 1.55, 1.55, 0.2, st).box([0, -0.35, 0.34], S, 1.15, 0.24, 1.5, st).box([0, 0.0, 0.34], S, 1.05, 0.8, 0.45, st);
  for (const s of [-1, 1]) { b.box([s * 0.48, 0.08, 0.34], S, 0.16, 0.85, 0.78, st).box([s * 0.18, 0.45, 0.34], S, 0.22, 0.24, 0.5, st).box([s * 0.18, 0.2, 0.79], S, 0.22, 0.62, 0.14, st).box([s * 0.36, -0.08, 0.95], S, 0.14, 0.18, 0.5, st); }
  const q = (k, z) => [[-0.3 * k, -0.24], [0.3 * k, -0.24], [0.3 * k, 0.06], [-0.3 * k, 0.06]].map(([x, y]) => [x, y, z]); b.loft([q(0.95, 0.8), q(1.15, 1.4), q(0.7, 1.58)], st).cap(q(0.7, 1.58), STUFF.STONE);
  boulder(b, [0, -0.1, 1.72], 0.27, rng, STUFF.ROCK); b.box([0, 0.13, 1.72], S, 0.15, 0.08, 0.09, { stuff: STUFF.FIRE, edge: EDGE.NONE });
  ball(b, [-2.0, 0.9, 0.24], 0.36, rng, { flat: 0.95, stuff: STUFF.STONE }); if (plain) return; // das Haupt
  b.box([-1.92, 1.2, 0.16], 0.2, 0.1, 0.12, 0.16, { stuff: STUFF.STONE, edge: EDGE.NONE });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; b.box([-2.0 + Math.cos(a) * 0.34, 0.9 + Math.sin(a) * 0.32, 0.4 + 0.03 * Math.sin(a * 3)], a, 0.09, 0.09, 0.08, { stuff: i % 2 ? STUFF.WALL : STUFF.GREEN, edge: EDGE.NONE }); }
  rubble(b, [0.3, 0.6, 0], 1.6, 14, rng, { size: 0.12 }); for (const [x, y] of [[-0.9, -0.6], [0.95, 0.4], [-0.7, 0.9]]) bush(b, [x, y, 0], 0.18, rng);
});
/** Der Kreis alter Bäume um den Scheideweg. */
export const buildCrossRoadsTrees = make(3442, (b, plain, rng) => { for (const [x, y, h] of [[-1.9, -2.2, 1.9], [-4.1, -0.7, 2.1], [-3.5, 2.6, 1.9], [-0.7, 3.5, 2.0], [0.2, -3.6, 1.8]]) oak(b, [x, y, 0], h, rng, { leaf: STUFF.GREEN, wood: STUFF.ROCK, plain }); });

/** Tom Bombadils Haus: langes Steinhaus unter Stroh mit blauer Tür, Garten mit Bohnen, ein Seerosenteich. */
export const buildBombadil = make(1954, (b, plain, rng) => {
  house(b, [0, -0.5, 0], S, 2.1, 0.95, 0.44, { roof: 0.62, over: 0.1, windows: 4, door: false, plain }); house(b, [-1.35, -0.35, 0], S, 0.8, 0.7, 0.34, { roof: 0.42, chimney: false, plain });
  const f = frameAt([0, -0.5, 0.06], S), at = (u, z) => f(u, 0.49, z); b.quad(at(-0.09, 0), at(0.09, 0), at(0.09, 0.3), at(-0.09, 0.3), STUFF.GREEN, EDGE.NONE); // GREEN ist hier das Blau der Tür
  pond(b, [1.9, 0.9], 0.62, rng, plain); lane(b, [[0, 0.1], [0.1, 1.1], [-0.2, 2.6]], 0.24);
  acre(b, [-1.4, 0.95], 0.05, 1.5, 0.85, plain); if (!plain) { fence(b, [[-2.4, 0.4], [-2.4, 1.6], [-0.5, 1.7]]); for (let i = 0; i < 6; i++) { const x = -2.0 + i * 0.24; b.beam([x, 0.75, 0], [x + 0.06, 0.75, 0.42], 0.02, 0.02, STUFF.ROCK); } for (let i = 0; i < 7; i++) b.box([1.6 + rng() * 0.8, 0.65 + rng() * 0.5, 0.03], rng() * 3, 0.1, 0.09, 0.03, { stuff: STUFF.WALL, edge: EDGE.NONE }); }
  woodpile(b, [1.25, -0.4, 0], S, { plain }); shed(b, [1.9, -0.9, 0], W, { plain });
});
export const buildBombadilTrees = make(1955, (b, plain, rng) => { trees(b, [[-2.7, -0.9, 0.95], [2.7, -0.3, 0.8], [0.9, -1.6, 1.0], [-0.8, -1.7, 0.95], [2.8, 1.6, 0.6]], rng, plain); for (const [x, y, r] of [[2.6, 1.0, 0.18], [1.1, 1.0, 0.16], [0.7, 0.2, 0.14], [-0.55, 0.15, 0.14]]) bush(b, [x, y, 0], r, rng); });

/** Bockenburger Fähre: Steg mit weißen Pollern und Laternen, am Ende der flache Prahm. */
export const buildFerry = make(1418, (b, plain, rng) => {
  jetty(b, [-2.0, 0.1, 0.12], [1.35, -0.2, 0.16], { wide: 0.62, plain }); lane(b, [[-5.2, 0.4], [-3.4, 0.2], [-1.9, 0.1]], 0.36);
  for (const t of [0.12, 0.5, 0.9]) for (const s of [-1, 1]) { const x = -2.0 + 3.35 * t, y = 0.1 - 0.3 * t + s * 0.36; b.beam([x, y, 0], [x, y, 0.38], 0.08, 0.08, STUFF.WALL); }
  for (const [x, y] of [[-2.0, -0.35], [1.3, -0.62]]) b.beam([x, y, 0], [x, y, 0.95], 0.05, 0.05, STUFF.ROCK).beam([x, y, 0.92], [x + 0.2, y, 0.92], 0.04, 0.04, STUFF.ROCK).box([x + 0.2, y, 0.72], S, 0.1, 0.1, 0.15, { stuff: STUFF.WINDOW, edge: EDGE.NONE });
  const f = frameAt([2.25, -0.2, 0.03], 0.7 - S), r = (k, z) => [[-0.75, -0.36], [0.75, -0.36], [0.75, 0.36], [-0.75, 0.36]].map(([u, v]) => f(u * k, v * k, z)); b.loft([r(0.92, -0.05), r(1, 0.13)], { stuff: STUFF.ROCK, edge: EDGE.ALL }).cap(r(1, 0.13), STUFF.ROCK);
  for (const s of [-1, 1]) b.beam(f(-0.7, s * 0.34, 0.24), f(0.7, s * 0.34, 0.24), 0.035, 0.035, STUFF.ROCK); b.beam(f(0.3, 0.2, 0.1), f(0.62, 0.34, 1.1), 0.03, 0.03, STUFF.ROCK);
  if (!plain) for (const [x, y] of [[0.9, 0.5], [1.1, -0.9], [0.6, 0.6]]) reeds(b, [x, y, 0], 0.4, rng, { stuff: STUFF.GREEN }); shed(b, [-2.7, -0.8, 0], S, { plain });
});

/** Das Verlassene Wirtshaus: Löcher im Dach, der Schornstein schief, das Schild hängt noch. */
export const buildForsakenInn = make(1409, (b, plain, rng) => {
  house(b, [0, -0.4, 0], S, 2.5, 1.0, 0.62, { roof: 0.72, windows: 6, plain }); house(b, [1.5, 0.15, 0], S, 0.95, 0.9, 0.42, { gable: true, roof: 0.5, chimney: false, plain });
  if (!plain) for (const [u, k, w] of [[-0.7, 0.4, 0.4], [0.55, 0.6, 0.3]]) { const y = (t) => -0.4 + 0.55 * (1 - t), z = (t) => 0.71 + 0.72 * t; b.quad([u, y(k), z(k)], [u + w, y(k - 0.04), z(k - 0.04)], [u + w * 0.8, y(k + 0.3), z(k + 0.3)], [u + w * 0.1, y(k + 0.24), z(k + 0.24)], STUFF.DARK, EDGE.NONE); }
  husk(b, [-2.3, 0.7, 0], O, 1.3, 0.8, 0.5, { rng, thick: 0.12, plain }); b.beam([1.15, 1.1, -0.1], [1.2, 1.1, 1.0], 0.06, 0.06, STUFF.ROCK).beam([1.2, 1.1, 0.92], [1.62, 1.1, 0.88], 0.04, 0.04, STUFF.ROCK).box([1.42, 1.1, 0.6], 0.15, 0.28, 0.03, 0.24, { stuff: STUFF.ROCK, edge: EDGE.NONE });
  well(b, [-0.8, 1.4, 0], 0.7, { plain }); lane(b, [[0, 0.3], [0.5, 1.2], [2.6, 0.6], [2.7, -2.6], [2.2, -5.0]], 0.26);
  if (!plain) { fence(b, [[-3.2, 1.5], [-2.6, 2.2], [-1.4, 2.3]]); fence(b, [[-0.7, 2.4], [0.5, 2.2]]); rubble(b, [-2.2, 0.8, 0], 0.7, 10, rng, { size: 0.1 }); for (const [x, y, r] of [[-1.5, 0.5, 0.2], [1.0, 0.9, 0.15], [-3.1, 0.2, 0.22], [2.4, -0.5, 0.2]]) bush(b, [x, y, 0], r, rng); }
  trees(b, [[-1.7, -1.5, 0.9], [3.3, 1.2, 0.8]], rng, plain);
});

/** Rhosgobel: Radagasts Haus am Waldrand, eng an einen alten Baum gebaut, Bienenkörbe, Dornhecke. */
export const buildRhosgobel = make(3900, (b, plain, rng) => {
  house(b, [0, 0, 0], S, 1.6, 0.95, 0.42, { roof: 0.8, over: 0.14, windows: 2, plain }); house(b, [-0.95, 0.3, 0], S, 0.65, 0.6, 0.32, { gable: true, roof: 0.45, chimney: false, windows: 1, plain }); shed(b, [2.4, 1.0, 0], W - 0.3, { plain });
  if (!plain) for (const [x, y] of [[-2.0, 1.1], [-1.65, 1.3], [-2.3, 1.45]]) rick(b, [x, y], 0.13, false); woodpile(b, [1.2, 0.9, 0], 0, { plain }); acre(b, [0.9, 1.9], 0.1, 1.1, 0.7, plain, STUFF.GREEN); lane(b, [[0, 0.5], [-0.3, 1.6], [0, 3.4]], 0.2);
});
export const buildRhosgobelTrees = make(3901, (b, plain, rng) => {
  oak(b, [1.15, -0.45, 0], 2.6, rng, { leaf: STUFF.GREEN, wood: STUFF.ROCK, plain }); oak(b, [-1.7, -1.0, 0], 1.9, rng, { leaf: STUFF.GREEN, wood: STUFF.ROCK, plain });
  for (let i = 0, n = plain ? 9 : 22; i < n; i++) { const a = S + 0.35 + ((TAU - 0.7) * i) / (n - 1), r = 2.95 + 0.2 * Math.sin(i * 2); thicket(b, [Math.cos(a) * r * 1.05, 0.5 + Math.sin(a) * r * 0.85, 0], 0.3, rng, { stuff: STUFF.GREEN, lobes: 2, plain }); }
});

/** Edhellond: der alte Elbenhafen, weiße Säulen über den Stufen zum Fluss, ein graues Schiff liegt noch da. */
export const buildEdhellond = make(1981, (b, plain, rng) => {
  const P = STUFF.STONE; b.box([-0.8, 0, -0.1], S, 4.4, 2.4, 0.42, { stuff: P, edge: plain ? EDGE.NONE : EDGE.ALL }).box([-1.0, 0, 0.32], S, 3.4, 1.7, 0.16, { stuff: P, edge: plain ? EDGE.NONE : EDGE.ALL });
  [-2.4, -1.7, -1.0, -0.3, 0.4].forEach((x, i) => { for (const y of [-0.62, 0.62]) { const whole = (i * 3 + (y > 0 ? 1 : 0)) % 4 !== 1; column(b, [x, y, 0.48], 0.09, whole ? 1.35 : 0.35 + rng() * 0.6, { cap: whole, plain }); } });
  for (const y of [-0.62, 0.62]) for (const [p, q] of y < 0 ? [[-2.4, -1.0]] : [[-1.7, -0.3]]) b.box([(p + q) / 2, y, 1.83], S, q - p + 0.24, 0.22, 0.14, { stuff: P, edge: plain ? EDGE.NONE : EDGE.SIDES });
  freeArch(b, frameAt([-2.95, 0, 0.32], 0), 0.9, 1.7, { thick: 0.16, deep: 0.24, spitz: true, plain }); freeArch(b, frameAt([1.0, 0, 0.32], 0), 0.9, 1.5, { thick: 0.16, deep: 0.24, spitz: true, upto: 0.62, plain });
  for (let i = 0; i < (plain ? 2 : 5); i++) b.box([1.55 + i * 0.2, 0, -0.1], S, 0.22, 1.5, 0.36 - i * 0.055, { stuff: P, edge: EDGE.NONE });
  jetty(b, [2.4, 0, 0.12], [4.3, 0.15, 0.12], { wide: 0.5, stuff: P, plain }); elfBoat(b, [4.7, 1.25, 0.02], S + 0.15, 1.9, { plain });
  if (!plain) { fallen(b, [-0.6, 1.5, 0], 0.4, 1.2, 0.09, rng, { stuff: P }); rubble(b, [0.3, -1.4, 0], 0.9, 12, rng, { size: 0.13 }); for (const [x, y, r] of [[-3.3, 1.1, 0.25], [-1.6, 1.5, 0.2], [1.2, -1.3, 0.22], [-2.6, -1.5, 0.26]]) bush(b, [x, y, 0], r, rng); }
  trees(b, [[-3.9, -1.0, 1.0], [-3.8, 1.8, 0.95], [-0.2, -2.3, 0.95]], rng, plain);
});

/** Lond Daer: Kaimauern der Númenórer, ein gebrochener Turm, die morsche Slipanlage zum Wasser. */
export const buildLondDaer = make(883, (b, plain, rng) => {
  const mur = (l) => ragged(b, l, { rng, plain }); mur([[-0.6, -2.3, 0, 0.9], [1.0, -2.6, 0, 1.6], [2.4, -1.8, 0, 1.0], [2.9, -0.3, 0, 0.5]]); mur([[2.6, 1.0, 0, 0.9], [1.6, 2.2, 0, 1.3], [0.2, 2.5, 0, 0.5]]);
  tower(b, [1.5, -0.2, 0], 0.72, 1.5, { top: "bruch", n: plain ? 7 : 12, plain }); husk(b, [0.2, 0.9, 0], 0.7, 1.5, 1.0, 0.8, { rng, thick: 0.18, plain });
  const A = Math.PI * 1.25 - S, f = frameAt([-0.8, -0.6, 0], A); for (const v of [-0.4, 0.4]) b.beam(f(-0.2, v, 0.22), f(2.6, v, 0.0), 0.1, 0.1, STUFF.ROCK); // Slip nach Nordwesten
  for (let i = 0; i < (plain ? 4 : 9); i++) { if (i === 4) continue; const u = -0.1 + i * 0.32; b.beam(f(u, -0.6, 0.12 - u * 0.03), f(u, 0.6, 0.12 - u * 0.03), 0.07, 0.06, STUFF.ROCK); }
  for (const [u, v] of [[2.7, -0.8], [3.0, 0.7], [2.2, 1.0], [2.0, -1.0]]) b.beam(f(u, v, -0.2), f(u, v, 0.35 + rng() * 0.3), 0.09, 0.09, STUFF.ROCK);
  if (!plain) { rubble(b, [0.9, 0.6, 0], 2.2, 34, rng, { size: 0.16 }); for (const [x, y, r] of [[2.9, 0.4, 0.3], [0.9, -1.6, 0.26], [-0.6, 2.0, 0.28], [2.0, 1.2, 0.22]]) bush(b, [x, y, 0], r, rng); }
  trees(b, [[3.5, -1.6, 0.9], [3.3, 1.9, 0.95]], rng, plain);
});

/** Gilraens Haus: klein, sauber, ein wenig abseits. Garten, Mauer, eine Bank vor der Tür. */
export const buildGilraen = make(3007, (b, plain, rng) => {
  house(b, [0, -0.3, 0], S, 1.35, 0.8, 0.38, { roof: 0.5, windows: 2, plain }); shed(b, [1.2, -0.5, 0], S, { plain }); woodpile(b, [0.9, -0.1, 0], S, { plain }); acre(b, [1.2, 1.0], 0.1, 1.0, 0.7, plain, STUFF.GREEN);
  b.box([-0.45, 0.25, 0], S, 0.36, 0.1, 0.12, { stuff: STUFF.ROCK, edge: EDGE.NONE }); drystone(b, [[-1.9, -1.0], [-2.0, 1.4], [-0.4, 1.7]], plain); drystone(b, [[0.3, 1.7], [2.0, 1.5], [2.1, -0.6]], plain); lane(b, [[0, 0.2], [-0.05, 1.2], [-0.4, 2.8]], 0.2);
  trees(b, [[-1.3, -0.9, 0.95], [0.7, -1.3, 0.9], [-1.4, 0.7, 0.6]], rng, plain); if (!plain) flowers(b, 8, () => [-0.9 + rng() * 0.6, 0.4 + rng() * 0.5], () => 0, rng);
});

/** Dunländischer Weiler: runde Hütten aus Stein und Torf hinter Trockenmauern, Schafe. */
export const buildDunlandHamlet = make(2758, (b, plain, rng) => {
  for (const [x, y, r, a] of [[-1.9, -0.8, 0.62, 1.2], [0.2, -1.3, 0.72, S], [2.0, -0.6, 0.6, 2.0], [-1.1, 1.3, 0.55, -0.6], [1.5, 1.4, 0.58, -2.2]]) {
    const n = plain ? 8 : 14, at = (k, z) => ring(n, r * k, z, { cx: x, cy: y }); b.loft([at(1.04, -0.1), at(1, 0.34)], { stuff: STUFF.STONE, edge: EDGE.NONE }).loft([at(1.24, 0.27), at(0.8, 0.66), at(0.32, 1.02), at(0.05, 1.14)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
    if (!plain) opening(b, frameAt([x, y, 0], a), 0, r * 1.0, 0, 0.18, 0.27);
  }
  drystone(b, [[-3.0, -1.6], [-3.2, 0.7], [-2.3, 2.3], [-0.2, 2.6]], plain); drystone(b, [[0.7, 2.6], [2.7, 2.1], [3.2, 0.2], [2.8, -1.7]], plain);
  if (!plain) { for (const [x, y, a] of [[0.4, 1.0, 0.4], [0.1, 1.5, 2.5], [0.8, 1.5, 4.0], [-2.3, 0.6, 1.0]]) sheep(b, [x, y], a); for (const [x, y] of [[-0.8, -0.2], [2.7, 0.7]]) b.loft([ring(4, 0.24, -0.02, { cx: x, cy: y }), ring(4, 0.1, 0.32, { cx: x, cy: y })], { stuff: STUFF.ROCK, edge: EDGE.NONE }); }
  b.box([0.1, 0.1, 0], S, 0.2, 0.2, 0.06, { stuff: STUFF.FIRE, edge: EDGE.NONE }); rubble(b, [0.1, 0.1, 0], 0.22, 7, rng, { size: 0.08 }); lane(b, [[-0.1, 0.2], [0.2, 1.6], [0.3, 3.4]], 0.2);
});

/** Vidugavias Halle: vom Sitz des Königs von Rhovanion steht noch ein Teil des Dachs, sonst Pfosten im Gras. */
export const buildVidugavia = make(1248, (b, plain, rng) => {
  b.box([0.2, 0, -0.1], S, 4.0, 1.5, 0.14, { stuff: STUFF.ROCK, edge: EDGE.NONE }); house(b, [-1.35, 0, 0.06], S, 1.4, 1.3, 0.55, { roof: 0.8, over: 0.14, chimney: false, windows: 2, plain });
  if (!plain) horseHeads(b, frameAt([-1.35, 0, 0.12], S), 0.8, 1.35, 1.3, 0.55); posts(b, frameAt([0, 0, 0.08], N), [-0.4, 0.2, 0.8, 1.4, 2.0], [-0.65, 0.65], 0.9, rng);
  b.beam([-0.6, 0, 1.25], [0.9, 0, 1.1], 0.09, 0.09, STUFF.ROCK).beam([0.9, 0.0, -0.05], [0.9, 0, 1.12], 0.08, 0.08, STUFF.ROCK).beam([1.3, 0.3, 0.14], [2.3, -0.4, 0.14], 0.1, 0.1, STUFF.ROCK);
  if (!plain) { rubble(b, [1.4, 0, 0.1], 1.0, 16, rng, { size: 0.09 }); for (const [x, y, r] of [[2.5, 0.8, 0.24], [0.4, 1.3, 0.2], [-2.6, 0.7, 0.24], [1.5, -1.2, 0.24]]) bush(b, [x, y, 0], r, rng); posts(b, frameAt([0.6, 2.3, 0], N + 0.2), [-1, -0.4, 0.3, 0.9], [0], 0.6, rng); }
  husk(b, [-2.8, 2.1, 0], 0.4, 1.1, 0.8, 0.4, { rng, thick: 0.12, plain }); standingStone(b, [3.2, 1.4, 0], 0.4, 0.34, 0.9, { plain }); trees(b, [[-3.4, -0.9, 1.0], [2.9, -1.4, 0.95]], rng, plain);
});

/** Hütten auf Pfählen in der Mündung des Anduin, dazwischen Stege und Netze. */
export const buildStiltHuts = make(2095, (b, plain, rng) => {
  const Z = 0.42; for (const [x, y, a, w] of [[-1.7, 0.5, 0.2, 1.0], [0.2, 0.9, -0.1, 1.15], [2.0, 0.6, 0.25, 0.95], [0.9, 2.3, 0.05, 1.0]]) {
    const f = frameAt([x, y, 0], a); for (const u of [-1, 1]) for (const v of [-1, 1]) b.beam(f(u * w * 0.55, v * 0.45, -0.25), f(u * w * 0.55, v * 0.45, Z), 0.07, 0.07, STUFF.ROCK);
    b.box([x, y, Z - 0.04], a, w * 1.35, 1.12, 0.07, { stuff: STUFF.ROCK, edge: plain ? EDGE.NONE : EDGE.ALL }); house(b, [x, y, Z + 0.03], a + S, w * 0.85, 0.66, 0.34, { base: 0, sink: 0, roof: 0.42, over: 0.12, chimney: false, plain });
  }
  jetty(b, [-1.0, 0.65, Z], [-0.5, 0.8, Z], { plain, low: -0.25 }); jetty(b, [0.95, 0.85, Z], [1.4, 0.75, Z], { plain, low: -0.25 }); jetty(b, [0.45, 1.45, Z], [0.75, 1.8, Z], { plain, low: -0.25 }); jetty(b, [-0.2, -1.6, 0.06], [0.1, 0.35, Z], { plain, low: -0.25 });
  if (!plain) for (const [x, y] of [[-1.2, 2.2], [2.6, 1.9]]) { for (const s of [-0.4, 0.4]) b.beam([x + s, y, -0.2], [x + s, y, 0.62], 0.04, 0.04, STUFF.ROCK); for (let i = 0; i <= 5; i++) b.beam([x - 0.4 + i * 0.16, y, 0.58], [x - 0.4 + i * 0.16, y, 0.12], 0.015, 0.015, STUFF.WALL); for (const z of [0.2, 0.34, 0.48]) b.beam([x - 0.4, y, z], [x + 0.4, y, z], 0.015, 0.015, STUFF.WALL); }
  ship(b, [-1.0, 1.6], 0.5, 0.95); ship(b, [2.2, 2.7], 2.4, 0.9); if (!plain) for (const [x, y] of [[-2.4, -0.4], [1.2, -0.5], [2.7, -0.3], [-0.9, -0.5]]) reeds(b, [x, y, 0], 0.5, rng, { stuff: STUFF.GREEN });
});

/** Verfallene Jagdhütte in den Mückenwassermooren. */
export const buildMidgeHut = make(3017, (b, plain, rng) => {
  pond(b, [1.5, 0.7], 0.75, rng, plain); pond(b, [-1.9, 1.0], 0.55, rng, plain); house(b, [-0.3, -0.3, 0], S + 0.2, 1.1, 0.75, 0.32, { roof: 0.5, chimney: false, plain }); jetty(b, [0.1, 0.4, 0.1], [1.3, 0.7, 0.08], { wide: 0.26, plain });
  if (plain) return; b.quad([-0.75, 0.08, 0.44], [-0.4, 0.14, 0.42], [-0.36, -0.08, 0.68], [-0.66, -0.12, 0.7], STUFF.DARK, EDGE.NONE); for (let i = 0; i < 20; i++) { const a = rng() * TAU, [cx, cy, r] = i % 2 ? [1.5, 0.7, 0.95] : [-1.9, 1.0, 0.72]; reeds(b, [cx + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r, 0], 0.42 + rng() * 0.2, rng, { stuff: STUFF.GREEN }); }
  b.beam([-1.3, -0.9, 0], [-1.25, -0.9, 0.7], 0.06, 0.05, STUFF.ROCK).beam([-1.25, -0.9, 0.45], [-1.0, -0.8, 0.72], 0.04, 0.04, STUFF.ROCK); woodpile(b, [0.6, -0.5, 0], S);
});

/** Winterhof der Dúnedain: ein Langhaus unter Grassoden, Pferch, Tannen ringsum. */
export const buildDunedainSteading = make(1976, (b, plain, rng) => {
  house(b, [0, -0.3, 0], S, 2.4, 0.95, 0.3, { roof: 0.6, over: 0.18, wall: STUFF.ROCK, windows: 2, plain }); house(b, [1.9, 0.6, 0], W, 1.0, 0.65, 0.26, { roof: 0.42, wall: STUFF.ROCK, chimney: false, windows: 0, plain }); woodpile(b, [-1.5, 0.0, 0], S, { plain }); woodpile(b, [-1.5, 0.3, 0], S, { plain });
  palisade(b, [[-2.9, 0.6, 0], [-2.7, 2.0, 0], [-1.0, 2.3, 0], [-0.8, 0.9, 0]], { high: 0.32, rng, plain }); for (const [x, y, a] of [[-1.9, 1.3, 0.6], [-1.6, 1.7, 3.0]]) horse(b, [x, y], a, 1.05); lane(b, [[0, 0.3], [0.4, 1.3], [0.3, 3.0]], 0.2);
  b.box([0.75, 1.0, 0], S, 0.18, 0.18, 0.06, { stuff: STUFF.FIRE, edge: EDGE.NONE }); rubble(b, [0.75, 1.0, 0], 0.2, 7, rng, { size: 0.07 });
  for (const [x, y, h] of [[-2.4, -1.3, 1.3], [-1.1, -1.7, 1.45], [0.6, -1.6, 1.3], [2.0, -1.2, 1.5], [3.2, 0.2, 1.3], [-3.6, -0.2, 1.4], [2.9, 1.9, 1.2]]) pine(b, [x, y, 0], h, rng, { plain });
});

/** Pestdorf in Cardolan: leere Mauern, der Brunnen zugedeckt, eine lange Reihe Gräber. */
export const buildPlagueVillage = make(1636, (b, plain, rng) => {
  for (const [x, y, a, w, d, h] of [[-2.3, -0.9, 0.2, 1.4, 0.9, 0.6], [0.1, -1.5, S, 1.5, 0.9, 0.7], [2.3, -0.7, 2.8, 1.3, 0.9, 0.55], [-2.1, 1.4, -0.4, 1.2, 0.8, 0.5]]) husk(b, [x, y, 0], a, w, d, h, { rng, thick: 0.13, plain });
  const c = (r, z) => ring(9, r, z, { cx: 0, cy: 0.4 }); b.loft([c(0.28, -0.05), c(0.27, 0.2)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(c(0.27, 0.2), STUFF.STONE); for (const y of [0.24, 0.4, 0.56]) b.beam([-0.34, y, 0.23], [0.34, y, 0.23], 0.13, 0.04, STUFF.ROCK); boulder(b, [0.02, 0.4, 0.28], 0.1, rng, STUFF.STONE);
  for (let i = 0; i < 7; i++) { mound(b, [0.7 + i * 0.46, 1.7 + 0.1 * Math.sin(i), 0], 0.17, 0.4, 0.2, { stuff: STUFF.ROCK, plain: true }); b.box([0.7 + i * 0.46, 1.32 + 0.1 * Math.sin(i), 0], 0.1 * Math.sin(i * 3), 0.13, 0.05, 0.24, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  if (!plain) { rubble(b, [0, -0.4, 0], 2.8, 30, rng, { size: 0.11 }); for (const [x, y, r] of [[-1.3, -0.3, 0.24], [1.3, -1.3, 0.26], [-3.0, 0.3, 0.26], [3.2, 0.3, 0.22], [-0.9, 1.9, 0.2]]) bush(b, [x, y, 0], r, rng); } trees(b, [[3.5, 1.0, 0.85], [-3.4, -1.7, 0.9]], rng, plain);
});

/** Hof nach der Flut: Mauern im Schlick, das Dach der Scheune fort, Treibholz im Zaun. */
export const buildFloodFarm = make(2912, (b, plain, rng) => {
  husk(b, [-0.7, -0.6, 0], S, 1.6, 1.0, 0.6, { rng, thick: 0.13, plain }); posts(b, frameAt([1.7, -0.7, 0], N + 0.15), [-0.8, -0.25, 0.3, 0.85], [-0.42, 0.42], 0.65, rng); b.beam([0.8, -1.0, 0.5], [2.0, -0.95, 0.12], 0.08, 0.08, STUFF.ROCK).beam([1.4, -0.2, 0.1], [2.6, -0.5, 0.08], 0.08, 0.08, STUFF.ROCK);
  if (plain) return; fence(b, [[-2.6, 0.2], [-2.4, 1.6], [-1.0, 1.9]]); fence(b, [[0.0, 2.1], [0.9, 2.2]]); for (let i = 0; i < 9; i++) { const x = -2.4 + rng() * 2.6, y = 1.3 + rng() * 0.9, a = rng() * 0.8 - 0.2, l = 0.4 + rng() * 0.6; b.beam([x, y, 0.05], [x + Math.cos(a) * l, y + Math.sin(a) * l, 0.08], 0.05, 0.05, STUFF.ROCK); }
  for (let i = 0; i < 8; i++) { const a = rng() * TAU; reeds(b, [1.7 + Math.cos(a) * 0.95, 1.2 + Math.sin(a) * 0.75, 0], 0.4, rng, { stuff: STUFF.GREEN }); } rubble(b, [-0.6, -0.4, 0], 1.2, 14, rng, { size: 0.1 });
});

/** Wache an der Alten Furt: Blockhütte, ein Ausguck auf vier Pfosten, ein Feuerkorb. */
export const buildFordWatch = make(2770, (b, plain, rng) => {
  house(b, [-0.8, -0.2, 0], S, 1.35, 0.85, 0.36, { roof: 0.5, wall: STUFF.ROCK, plain }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.beam([1.3 + u * 0.36, -0.2 + v * 0.36, -0.1], [1.3 + u * 0.26, -0.2 + v * 0.26, 1.35], 0.07, 0.07, STUFF.ROCK);
  b.box([1.3, -0.2, 1.3], S, 0.85, 0.85, 0.08, { stuff: STUFF.ROCK, edge: plain ? EDGE.NONE : EDGE.ALL }).box([1.3, -0.2, 1.72], S, 0.7, 0.7, 0.04, { stuff: STUFF.ROCK, roof: 0.4, tiles: STUFF.ROOF, edge: EDGE.NONE }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.beam([1.3 + u * 0.32, -0.2 + v * 0.32, 1.36], [1.3 + u * 0.32, -0.2 + v * 0.32, 1.74], 0.045, 0.045, STUFF.ROCK);
  b.beam([0.4, 0.9, 0], [0.4, 0.9, 0.42], 0.06, 0.06, STUFF.ROCK).box([0.4, 0.9, 0.42], 0.6, 0.18, 0.18, 0.12, { stuff: STUFF.FIRE, edge: EDGE.NONE }); woodpile(b, [-1.75, 0.0, 0], S, { plain }); palisade(b, [[-2.2, 0.8, 0], [-1.4, 1.5, 0], [-0.3, 1.7, 0]], { high: 0.4, rng, plain }); palisade(b, [[0.9, 1.6, 0], [2.0, 1.2, 0], [2.5, 0.4, 0]], { high: 0.4, rng, plain });
  spear(b, [0.3, 0.1, 0], 0.7, 0, 0.1, { plain }); trees(b, [[-1.9, -1.3, 0.9], [2.4, -1.2, 0.85]], rng, plain);
});
