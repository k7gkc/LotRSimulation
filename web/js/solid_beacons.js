/**
 * Die sieben Leuchtfeuer Gondors als Körper (solid_beacons.js). Jeder Gipfel ist oben eben (leuchtberge in export_gebirge.py) und
 * trägt eine runde Plattform aus Bruchstein, darauf den geschichteten Holzstoß. Daneben liegen die Hütte der Wächter, ein Vorrat
 * an Scheiten und die Stufen herauf. Die Flammen malt overlay_fx.js zur Zeit des Films darüber, der Stoß steht dafür an
 * derselben Stelle wie früher die Zeichnung. Maße in Daten-Pixeln um die Mitte des Bergs, z zählt über der Ebene.
 *
 * STONE Bruchstein, ROCK Platten und Fels, WALL Scheite und Stämme, ROOF Stirnholz und Schindeln, GREEN Grassoden.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, rock } from "./solid_parts.js";

/** Fuß der Berge wie in export_gebirge.py: Punkt des Mods, 15 weiter südlich. Reihenfolge der Feuerkette. */
export const BEACONS = [["Amon Dîn", 4072, 1861], ["Eilenach", 4040, 1840], ["Nardol", 4007, 1817], ["Erelas", 3964, 1811], ["Min-Rimmon", 3914, 1801], ["Calenhad", 3884, 1792], ["Halifirien", 3847, 1785]];
const GROUND = 11.6, DECK = 12.1, R = 1.5; // Gipfel, Oberkante und Halbmesser der Plattform

/** Ein Scheit von a nach b, sechseckig und etwas krumm. */
function log(b, a, e, r, plain) {
  const d = e.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map((v) => v / l), s = Math.hypot(u[0], u[1]) > 0.05 ? [-u[1], u[0], 0] : [1, 0, 0], k = Math.hypot(...s), p = s.map((v) => v / k);
  const q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]], n = plain ? 4 : 6;
  const at = (c, f) => Array.from({ length: n }, (_, i) => { const w = (i / n) * TAU; return c.map((v, j) => v + (p[j] * Math.cos(w) + q[j] * Math.sin(w)) * r * f); });
  b.loft([at(a, 1), at(e, 0.86)], { stuff: STUFF.WALL, edge: plain ? EDGE.NONE : EDGE.SIDES });
  if (!plain) { b.cap(at(e, 0.86), STUFF.ROOF); b.cap(at(a, 1).reverse(), STUFF.ROOF); }
}

/** Der Holzstoß: unten ein Rost aus dicken Stämmen, darauf Scheite kreuz und quer, ringsum hoch angelehnte Stangen, dazwischen Reisig. */
function pyre(b, rng, plain) {
  const layers = plain ? 3 : 6, r = plain ? 0.19 : 0.105, tall = plain ? 0.42 : 0.215;
  for (let k = 0; k < layers; k++) {
    const half = 0.98 - k * (plain ? 0.16 : 0.09), turn = (k % 2) * Math.PI / 2 + (rng() - 0.5) * 0.12 + 0.4, n = plain ? 3 : 4 + (k % 2), z = DECK + r + k * tall;
    for (let i = 0; i < n; i++) { const o = ((i / (n - 1)) * 2 - 1) * half * 0.84 + (rng() - 0.5) * 0.06, l = half * (0.94 + rng() * 0.3), at = (s) => [Math.cos(turn) * s - Math.sin(turn) * o, Math.sin(turn) * s + Math.cos(turn) * o, z + (rng() - 0.5) * 0.05]; log(b, at(-l), at(l), r * (0.75 + rng() * 0.5), plain); }
  }
  const poles = plain ? 7 : 17, top = DECK + layers * tall + 1.15;
  for (let i = 0; i < poles; i++) { const a = (i / poles) * TAU + rng() * 0.32, f = 1.12 + rng() * 0.26, h = top + (rng() - 0.45) * 0.9, q = 0.1 + rng() * 0.16; log(b, [Math.cos(a) * f, Math.sin(a) * f, DECK - 0.05], [-Math.cos(a) * q, -Math.sin(a) * q, h], plain ? 0.085 : 0.045 + rng() * 0.03, plain); }
  if (!plain) for (let i = 0; i < 34; i++) { const a = rng() * TAU, z = DECK + 0.15 + rng() * 1.7, f = (1.05 - (z - DECK) * 0.42) * (0.7 + rng() * 0.3); b.beam([Math.cos(a) * f * 0.5, Math.sin(a) * f * 0.5, z], [Math.cos(a + 0.4) * (f + 0.2), Math.sin(a + 0.4) * (f + 0.2), z + rng() * 0.35], 0.02, 0.02, STUFF.WALL); }
}

function build(index, plain) {
  const b = new Solid(), rng = dice(700 + index), side = index % 2 ? 1 : -1, n = plain ? 12 : 26;
  // Trockenmauer: unten weiter, jede Lage etwas zurück, die Krone aus Platten
  const wild = Array.from({ length: n }, () => (rng() - 0.5) * 0.3), at = (r, z, k = 1) => ring(n, r, z).map(([x, y, h], i) => { const q = 1 + (wild[i] * k) / r; return [x * q, y * q, h]; });
  b.loft([at(R + 1.5, GROUND - 3.0, 3), at(R + 0.75, GROUND - 1.0, 2.2), at(R + 0.3, GROUND + 0.05, 1.3), at(R + 0.08, DECK - 0.08)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  b.loft([at(R + 0.13, DECK - 0.12), at(R + 0.13, DECK)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(at(R + 0.13, DECK), STUFF.ROCK);
  pyre(b, rng, plain);
  // Stufen von Süden herauf, etwas seitlich, damit man sie auch von der Straße sieht
  const a = Math.PI / 2 - side * 0.55, steps = plain ? 3 : 7;
  for (let i = 0; i < steps; i++) { const t = (i + 0.5) / steps, d = R + 0.1 + (1 - t) * 1.15; b.box([Math.cos(a) * d, Math.sin(a) * d, GROUND - 2], a, 0.62, (1.2 / steps) * 1.2, 2 - 0.5 * (1 - t) * 1.6 + t * (DECK - GROUND), { stuff: STUFF.ROCK, edge: plain ? EDGE.NONE : EDGE.ENDS }); }
  // Hütte der Wächter auf einem gemauerten Absatz unter der Plattform, dahinter der Vorrat
  const w = side > 0 ? 0.35 : Math.PI - 0.35, [hx, hy] = [Math.cos(w) * 3.05, Math.sin(w) * 3.05], low = GROUND - 1.35;
  b.loft([ring(8, 1.15, low - 2.2, { cx: hx, cy: hy }), ring(8, 0.95, low, { cx: hx, cy: hy })], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(ring(8, 0.95, low, { cx: hx, cy: hy }), STUFF.GREEN);
  house(b, [hx, hy, low], Math.PI / 2 - side * 0.25, 0.95, 0.72, 0.42, { roof: 0.42, wall: STUFF.STONE, plain });
  if (plain) return b;
  const yard = frameAt([hx - side * 0.15, hy + 0.62, low], Math.PI / 2);
  for (let k = 0; k < 9; k++) { const row = k < 4 ? 0 : k < 7 ? 1 : 2, i = k - [0, 4, 7][row]; log(b, yard(-0.36 + row * 0.05 + i * 0.13, 0, 0.06 + row * 0.11), yard(-0.36 + row * 0.05 + i * 0.13, 0.3, 0.06 + row * 0.11), 0.058, false); }
  // Pfahl mit Feuerkorb, den die Wache nachts unterhält
  const p = [Math.cos(w) * 2.05, Math.sin(w) * 2.05 + 0.5];
  b.beam([...p, GROUND - 1], [p[0] + 0.01, p[1], GROUND + 1.05], 0.05, 0.05, STUFF.WALL);
  b.loft([ring(6, 0.05, GROUND + 1.0, { cx: p[0], cy: p[1] }), ring(6, 0.12, GROUND + 1.18, { cx: p[0], cy: p[1] })], { stuff: STUFF.DARK, edge: EDGE.NONE });
  for (let i = 0; i < 16; i++) { const q = rng() * TAU, d = R + 0.55 + rng() * 1.3; rock(b, [Math.cos(q) * d, Math.sin(q) * d, GROUND - 0.5 - (d - R) * 0.5], 0.12 + rng() * 0.2, rng); }
  return b;
}

export const buildBeacon0 = (plain) => build(0, plain), buildBeacon1 = (plain) => build(1, plain), buildBeacon2 = (plain) => build(2, plain), buildBeacon3 = (plain) => build(3, plain);
export const buildBeacon4 = (plain) => build(4, plain), buildBeacon5 = (plain) => build(5, plain), buildBeacon6 = (plain) => build(6, plain);
