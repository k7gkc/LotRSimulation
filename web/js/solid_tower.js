/**
 * Barad-dûr als Körper (solid_tower.js): Felssockel, Ringmauer mit Türmen, Kernburg mit Strebepfeilern, gerippter Schaft in
 * drei Geschossen, sechs Nebentürme, Hörnerkrone mit dem Auge. Maße in Einheiten der alten Zeichnung (hires_heroes.js),
 * Fuß bei (0, 0, 0), die Hörner enden bei 76.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";

const TAU = Math.PI * 2, SOUTH = Math.PI / 2;
const GATE = (Math.PI * 2) / 3; // Südsüdwesten, dort kommt Saurons Straße an
export const EYE_HIGH = 64.5;

/** Schlanker Turm mit ausladendem Kranz und Spitze. */
function turret(b, cx, cy, z0, z1, r, tip, n = 8) {
  const at = (q, z) => ring(n, q, z, { cx, cy, rot: Math.PI / n });
  b.loft([at(r, z0), at(r * 0.78, z1), at(r * 1.12, z1 + r * 0.45), at(r * 1.12, z1 + r * 0.8)], { edge: EDGE.ALL });
  b.loft([at(r * 1.12, z1 + r * 0.8), at(r * 0.62, z1 + r * 0.9), at(r * 0.34, z1 + (tip - z1) * 0.45), at(0.04, tip)]);
}

/** Zinnen auf einem Ring: spitze Zacken statt Quader. */
function crown(b, n, r, z, high, wide) {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU, cx = Math.cos(a) * r, cy = Math.sin(a) * r;
    b.loft([ring(4, wide, z, { cx, cy, rot: a }), ring(4, wide * 0.8, z + high * 0.45, { cx, cy, rot: a }), ring(4, 0.04, z + high * (i % 2 ? 0.8 : 1), { cx, cy, rot: a })]);
  }
}

/** Glühende Schlitze: wenige, unregelmäßig verteilt. */
const slits = (b, rng, share, u0 = 0.38, u1 = 0.62) => ({ at }) => {
  if (rng() > share) return;
  const v = 0.2 + rng() * 0.5, h = 0.1 + rng() * 0.06;
  b.quad(at(u0, v), at(u1, v), at(u1 - 0.05, v + h), at(u0 + 0.05, v + h), STUFF.FIRE, EDGE.NONE);
};

export function buildTower() {
  const b = new Solid(), rng = mulberry32(3019);
  // Felssockel: steile Wand mit Rippen, Spalten und Absätzen
  const SEG = 84, side = Array.from({ length: SEG }, (_, i) => { const u = (i / SEG) * TAU; return 0.9 * Math.sin(u * 5 + 1) + 0.7 * Math.sin(u * 13 + 2.2) + (rng() - 0.5) * 1.5; });
  const cliff = [[27, -2, 1.9], [24.4, 0.6, 1.6], [23.6, 2, 1.1], [22.9, 2.6, 1.3], [22.2, 4.4, 0.9], [21.3, 5, 1.1], [20.7, 6.6, 0.6], [19.6, 7.2, 0.3]].map(([r, z, wild]) =>
    ring(SEG, 1, z).map(([x, y], i) => { const q = r + (side[i] + (rng() - 0.5) * 0.7) * wild; return [x * q, y * q, z + (rng() - 0.5) * wild * 0.7]; }));
  b.loft(cliff, { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(cliff.at(-1), STUFF.ROCK);

  // Ringmauer: zwölf Seiten, Tor in der Seite nach Südsüdwesten
  const W = { rot: TAU / 24 }, wall = [ring(12, 20.4, 3, W), ring(12, 18.4, 13, W), ring(12, 19.5, 14, W), ring(12, 19.5, 15, W)];
  b.loft(wall, { edge: EDGE.ALL, each: ({ k, at, angle }) => {
    if (k || Math.cos(angle - GATE) > 0.97) return;
    for (const u of [0.3, 0.7]) if (rng() < 0.6) b.quad(at(u - 0.035, 0.5), at(u + 0.035, 0.5), at(u + 0.025, 0.68), at(u - 0.025, 0.68), STUFF.FIRE, EDGE.NONE);
  } });
  b.cap(wall[3]);
  crown(b, 48, 18.9, 15, 1.9, 0.62);
  for (let i = 0; i < 12; i++) { const a = W.rot + (i / 12) * TAU; turret(b, Math.cos(a) * 19.6, Math.sin(a) * 19.6, 2, i % 2 ? 17 : 19.5, i % 2 ? 2 : 2.5, i % 2 ? 25 : 30); }
  for (const g of [GATE]) { // Tor: zwei Pfeiler, Sturz mit Zacke, dahinter Glut, davor eine Rampe
    const [c, s] = [Math.cos(g), Math.sin(g)], at = (out, side, z) => [c * out - s * side, s * out + c * side, z];
    for (const side of [-3.6, 3.6]) { const [cx, cy] = at(20.6, side, 0); turret(b, cx, cy, 0, 14, 1.5, 22, 6); }
    b.quad(at(20.6, -2.6, 2.5), at(20.6, 2.6, 2.5), at(20.1, 2.6, 8), at(20.1, -2.6, 8), STUFF.DARK, EDGE.ALL);
    b.quad(at(20.1, -2.6, 8), at(20.1, 2.6, 8), at(19.8, 0.08, 12), at(19.8, -0.08, 12), STUFF.DARK, EDGE.SIDES);
    b.quad(at(20.8, -1.3, 2.5), at(20.8, 1.3, 2.5), at(20.4, 0.9, 6.5), at(20.4, -0.9, 6.5), STUFF.FIRE, EDGE.NONE);
    b.fin([[19, 11], [21.6, 11.6], [21.8, 14], [20.4, 21], [19, 15]], g, 1.6);
    b.beam(at(29, 0, -1.4), at(20, 0, 1.6), 4.6, 1.3, STUFF.ROCK);
  }

  // Kernburg
  const F = { flute: 0.1, rot: TAU / 32 }, keep = [ring(16, 15, 14, F), ring(16, 12.6, 27, F), ring(16, 13.8, 28.4, F), ring(16, 13.8, 29.4, F)];
  b.loft(keep, { edge: EDGE.ALL, each: (f) => { if (f.k === 0) slits(b, rng, 0.45, 0.42, 0.58)(f); } }).cap(keep[3]);
  crown(b, 28, 12.8, 29.4, 2.6, 0.6);
  for (let i = 0; i < 8; i++) { // Strebepfeiler lehnen sich an den Schaft
    const a = ((i + 0.5) / 8) * TAU;
    b.fin([[17.6, 14], [17.8, 21], [16.6, 26], [12.2, 33], [9, 41], [7, 41], [7, 14]], a, 1.5);
    const [cx, cy] = [Math.cos(a) * 17, Math.sin(a) * 17];
    b.loft([ring(4, 1.25, 20.5, { cx, cy, rot: a }), ring(4, 0.9, 25, { cx, cy, rot: a }), ring(4, 0.04, 32, { cx, cy, rot: a })]);
  }

  // Schaft in drei Geschossen, jedes setzt mit einem Kranz ab
  const tiers = [[28, 10.6, 43, 8.2], [44.6, 7.6, 53, 6.1], [54.4, 5.7, 60, 4.9]];
  tiers.forEach(([z0, r0, z1, r1], n) => {
    const G = { flute: 0.17, rot: TAU / 32 }, half = [(r0 + r1) / 2, (z0 + z1) / 2], out = r1 * 1.2;
    b.loft([ring(16, r0, z0, G), ring(16, half[0] * 0.97, half[1], G), ring(16, r1, z1, G)], { each: slits(b, rng, 0.3 - n * 0.06, 0.4, 0.6) });
    const lip = [ring(16, r1, z1, G), ring(16, out, z1 + 1, { ...G, flute: 0.08 }), ring(16, out, z1 + 1.7, { ...G, flute: 0.08 })];
    b.loft(lip, { edge: EDGE.ALL }).cap(lip[2]);
    crown(b, 16 - n * 2, out * 0.92, z1 + 1.7, 3.4 - n * 0.5, 0.55);
  });

  // Sechs Nebentürme, durch Bogen mit dem Schaft verbunden
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.25) / 6) * TAU, r = 11.4, cx = Math.cos(a) * r, cy = Math.sin(a) * r, top = [44, 38, 47, 40, 45, 37][i];
    turret(b, cx, cy, 24, top, 2, top + 11);
    b.beam([cx, cy, top - 5], [cx * 0.5, cy * 0.5, top - 3.5], 0.9, 1, STUFF.STONE);
    b.quad(...[[-0.35, -7], [0.35, -7], [0.28, -5.2], [-0.28, -5.2]].map(([u, z]) => [cx + Math.cos(a) * 1.95 - Math.sin(a) * u, cy + Math.sin(a) * 1.95 + Math.cos(a) * u, top + z]), STUFF.FIRE, EDGE.NONE);
  }

  // Krone: zwei große Hörner nach Osten und Westen, zwei kurze davor und dahinter
  const horn = (a, path) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    b.loft(path.map(([r, z, w]) => [[w, 0], [0, w * 0.8], [-w, 0], [0, -w * 0.8]].map(([u, v]) => [c * (r + u) - s * v, s * (r + u) + c * v, z + u * 0.35])));
  };
  for (const a of [0, Math.PI]) {
    horn(a, [[3, 57, 2.6], [7, 60, 2.5], [10.4, 64, 1.9], [11.6, 69, 1.2], [10.6, 76, 0.05]]);
    for (const [r, z, l] of [[8.6, 60.4, 4.2], [11.4, 64.6, 3.4], [12.2, 69, 2.4]]) b.fin([[r, z], [r + l, z + l * 1.1], [r - 0.4, z + 1.7]], a, 0.7); // Dornen
  }
  for (const a of [SOUTH, -SOUTH]) horn(a, [[3, 57, 1.8], [5.4, 58.8, 1.4], [6.2, 61.5, 0.05]]);

  // Das Auge ist eine Scheibe, die solid_layer.js zum Betrachter dreht: Ort in der Mitte, Lage -1 bis 1
  const eye = (s, t) => b.data.push(0, 0, EYE_HIGH, 0, 0, 1, s, t, 9, 7, STUFF.EYE, 0);
  for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) eye(s, t);
  return b;
}
