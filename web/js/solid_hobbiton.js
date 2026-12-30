/**
 * Hobbingen als echter 3D-Körper (solid_hobbiton.js): Leitstück für das Auenland (Runde 2).
 * Zehn kleine Hügel, der höchste misst 1.4. Höhlen 1.0–1.4 breit und 0.5–0.6 hoch, Beutelsend 2.3 breit. Alte Mühle 1.6 breit mit Wasserrad (Durchmesser 1.0) im Bach.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, mound, soften } from "./solid_parts.js";
import { gardenPatch, hedgerow, hobbitHole, orchardTree, shireHouse } from "./solid_auenland.js";

/**
 * Die Hügel [x, y, halbe Länge, halbe Breite, Höhe, Drehung]: vorn der Bühl, ringsum kleinere, die ineinander auslaufen.
 * In fast jedem steckt eine Höhle, siehe HOLES.
 */
const HILLS = [
  [-0.6, -0.5, 3.3, 2.5, 1.42, 0.12],
  [2.6, -1.3, 2.5, 1.7, 0.86, -0.3],
  [-3.9, -1.5, 2.3, 1.6, 0.92, 0.35],
  [-3.7, 1.55, 1.9, 1.35, 0.74, -0.2],
  [3.9, 1.05, 2.0, 1.4, 0.8, 0.3],
  [-1.6, 3.0, 1.7, 1.15, 0.62, 0.1],
  [1.6, 2.75, 1.75, 1.2, 0.68, -0.18],
  [-1.7, -4.1, 2.3, 1.5, 0.78, -0.15],
  [1.9, -4.3, 1.9, 1.3, 0.66, 0.25],
  [5.0, -2.9, 1.5, 1.1, 0.52, 0.4],
];
const bell = (q) => (q < 1 ? (1 - q * q) ** 1.6 : 0);
const wobble = (a, n) => 1 + 0.07 * Math.cos(a * 2 + n) + 0.05 * Math.sin(a * 3 + n * 1.7);

/** Höhe des Bodens an (x, y): der höchste Hügel, wo sich zwei treffen, etwas mehr. */
function hillHeight(x, y) {
  let top = 0, sum = 0;
  HILLS.forEach(([cx, cy, rx, ry, h, w], n) => {
    const c = Math.cos(w), s = Math.sin(w), u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
    const z = h * bell(Math.hypot(u, v) / wobble(Math.atan2(v, u), n));
    top = Math.max(top, z); sum += z;
  });
  return top + 0.3 * (sum - top);
}

/** Baut jeden Hügel aus versetzten Ringen. Ihre Höhe kommt aus hillHeight, so gehen Nachbarn ohne Kante ineinander über. */
function buildHills(b, plain) {
  const first = b.data.length, n = plain ? 14 : 26, radii = plain ? [1.0, 0.72, 0.44, 0.18] : [1.0, 0.86, 0.7, 0.54, 0.38, 0.22, 0.08];
  HILLS.forEach(([cx, cy, rx, ry, , w], m) => {
    const c = Math.cos(w), s = Math.sin(w);
    const rings = radii.map((r, k) => Array.from({ length: n }, (_, i) => {
      const a = ((i + (k % 2) * 0.5) / n) * TAU, q = r * wobble(a, m), u = Math.cos(a) * rx * q, v = Math.sin(a) * ry * q;
      const x = cx + u * c - v * s, y = cy + u * s + v * c;
      return [x, y, k ? hillHeight(x, y) - 0.004 * m : hillHeight(x, y) - 0.1];
    }));
    b.loft(rings, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rings.at(-1), STUFF.GREEN, EDGE.NONE);
  });
  const e = 0.16;
  soften(b, first, (x, y) => [(hillHeight(x - e, y) - hillHeight(x + e, y)) / (2 * e), (hillHeight(x, y - e) - hillHeight(x, y + e)) / (2 * e)], STUFF.GREEN);
}

/**
 * Höhlen [x, y, Richtung der Front, breit, hoch, Fenster]. Die Front sitzt im unteren Hang, der Hügel deckt sie von hinten.
 * Beutelsend zuerst, dann der Beutelhaldenweg, dann das Dorf.
 */
const S = Math.PI / 2;
const HOLES = [
  [-0.55, 0.72, S, 2.3, 0.74, 4],
  [-1.6, 3.55, S + 0.1, 1.2, 0.56, 2], [1.5, 3.35, S - 0.16, 1.28, 0.58, 2], [-3.8, 2.2, S + 0.2, 1.3, 0.6, 2], [3.75, 1.75, S - 0.2, 1.36, 0.62, 2],
  [2.75, -0.5, S - 0.24, 1.4, 0.6, 2], [-4.3, -0.72, S + 0.34, 1.3, 0.6, 1], [-5.15, -1.95, Math.PI + 0.1, 1.0, 0.52, 1],
  [-1.65, -3.35, S - 0.1, 1.3, 0.58, 2], [2.1, -3.65, S + 0.2, 1.15, 0.52, 1], [5.45, -2.45, S - 0.7, 0.95, 0.46, 1],
];

/** Hobbingen: der Bühl mit Beutelsend zwischen kleinen Hügeln, die Höhlen stecken in den Hängen, wenige Häuser im Tal. */
export function buildHobbiton(plain = false) {
  const b = new Solid(), rng = dice(3018), z = hillHeight;
  buildHills(b, plain);
  HOLES.forEach(([x, y, angle, wide, high, windows], n) => {
    const step = [x + Math.cos(angle) * 0.3, y + Math.sin(angle) * 0.3]; // die Schwelle liegt so hoch wie der Boden davor
    const deep = 0.52 + wide * 0.1, over = [step[0] - Math.cos(angle) * deep * 0.86, step[1] - Math.sin(angle) * deep * 0.86];
    mound(b, [...over, z(...step) - 0.02], wide * 0.62, deep, high * 1.02, { turn: angle - S, plain }); // Grasdach, das in den Hang läuft
    hobbitHole(b, [...step, z(...step) - 0.01], angle, {
      wide, high, windows, doorSize: n ? undefined : 0.42, hasMound: false, chimney: true, garden: n < 5, hedge: rng() < 0.45, gate: !n, plain, rng,
    });
  });
  orchardTree(b, [-0.85, -0.75, z(-0.85, -0.75) - 0.04], 0.6, rng, { plain }); // der alte Baum über Beutelsend

  if (!plain) {
    const lane = (points, half = 0.12) => points.slice(1).forEach((to, i) => { // Trampelpfad, folgt dem Boden
      const from = points[i], l = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.ceil(l / 0.3), nx = (-(to[1] - from[1]) / l) * half, ny = ((to[0] - from[0]) / l) * half;
      const p = (t, k) => { const x = from[0] + (to[0] - from[0]) * t + nx * k, y = from[1] + (to[1] - from[1]) * t + ny * k; return [x, y, z(x, y) + 0.03]; };
      for (let k = 0; k < n; k++) b.quad(p(k / n, 1), p(k / n, -1), p((k + 1) / n, -1), p((k + 1) / n, 1), STUFF.STONE, EDGE.NONE);
    });
    lane([[-0.5, 1.3], [-0.1, 2.0], [0.0, 3.0], [0.1, 4.3], [0.9, 5.6]], 0.14);
    lane([[-5.4, 2.9], [-3.8, 3.1], [-2.6, 2.3], [-0.05, 2.05], [2.4, 1.45], [2.9, 2.5], [3.8, 2.7], [5.2, 2.6]]);
    lane([[-0.05, 2.05], [2.0, 0.5], [3.5, 0.0], [5.1, -0.7]], 0.1);
  }
  for (const [x, y, angle, w, d, h] of [ // Häuser unten am Weg
    [-2.95, 4.35, S + 0.28, 0.92, 0.52, 0.32], [2.9, 4.05, S - 0.36, 0.84, 0.48, 0.28], [5.35, 1.9, 0.25, 0.72, 0.44, 0.26], [-0.45, 4.75, S - 0.18, 0.76, 0.46, 0.27],
  ]) shireHouse(b, [x, y, z(x, y) - 0.02], angle, w, d, h, { plain, windows: 2 });

  if (!plain) {
    gardenPatch(b, [-2.2, 4.95, 0], 0.15, 0.78, 0.44, { plain });
    gardenPatch(b, [1.75, 4.5, 0], -0.24, 0.84, 0.48, { plain });
    gardenPatch(b, [4.6, 3.4, 0], 0.12, 0.68, 0.44, { plain });
    hedgerow(b, [[-5.6, 2.2], [-4.9, 3.5], [-3.9, 4.3]], { high: 0.15, thick: 0.11, plain });
    hedgerow(b, [[3.7, 4.5], [4.9, 4.0], [5.6, 3.1]], { high: 0.15, thick: 0.11, plain });
    hedgerow(b, [[-6.1, -0.4], [-6.3, -1.6], [-5.7, -2.9]], { high: 0.14, thick: 0.1, plain });
    for (const [x, y, high] of [[-2.3, 1.1, 0.54], [1.75, 0.95, 0.56], [4.2, -1.85, 0.52], [-3.2, -2.95, 0.54], [0.2, -5.0, 0.5], [3.6, -4.6, 0.48], [-5.6, 0.75, 0.5], [0.75, 3.95, 0.42]]) {
      orchardTree(b, [x, y, z(x, y) - 0.03], high, rng, { plain });
    }
  }
  return b;
}

/**
 * Die alte Mühle am Nordufer der Wässer bei Sandymans Mühlrad (2998.0 / 1037.4).
 * Maße: 1.6 breit, Wasserrad Durchmesser 1.0 auf der Südseite (vom Süden gut sichtbar), bis unter z=-0.3 im Bach.
 */
export function buildMill(plain = false) {
  const b = new Solid();
  const rng = dice(3021);

  // Schlichtes Steinhaus (1.6 breit) am Nordufer; tiefer Sockel bis unter den Wasserspiegel
  shireHouse(b, [0, -0.22, 0], Math.PI / 2, 1.60, 0.92, 0.52, { plain, windows: 3, chimney: true });
  b.box([0, -0.22, -0.55], Math.PI / 2, 1.64, 0.96, 0.58, { stuff: STUFF.STONE, edge: EDGE.NONE });

  // Stützmauer zum Bach
  b.box([0, 0.28, -0.55], Math.PI / 2, 0.85, 0.24, 0.46, { stuff: STUFF.STONE, edge: EDGE.NONE });

  // Großes hölzernes Wasserrad (Durchmesser 1.0 -> rOut = 0.50) an der Südostseite, von Süden und oben klar erkennbar
  const wx = 0.48, wy = 0.44, wz = 0.08;
  const rOut = 0.50, rIn = 0.36, thick = 0.30;
  const segs = plain ? 10 : 16;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
    const p = (x, a, r) => [wx + x, wy + Math.cos(a) * r, wz + Math.sin(a) * r];
    b.quad(p(-thick / 2, a0, rOut), p(thick / 2, a0, rOut), p(thick / 2, a1, rOut), p(-thick / 2, a1, rOut), STUFF.ROCK, EDGE.NONE);
    b.quad(p(-thick / 2, a0, rIn), p(-thick / 2, a1, rIn), p(thick / 2, a1, rIn), p(thick / 2, a0, rIn), STUFF.ROCK, EDGE.NONE);
    for (const sx of [-thick / 2, thick / 2]) {
      b.quad(p(sx, a0, rIn), p(sx, a0, rOut), p(sx, a1, rOut), p(sx, a1, rIn), STUFF.ROCK, EDGE.NONE);
    }
    if (!plain && i % 2 === 0) {
      b.beam([wx, wy, wz], p(0, a0, rOut), 0.055, 0.055, STUFF.ROCK);
    }
  }
  // Kräftige Achse vom Haus ins Wasserrad
  b.beam([wx, 0.14, wz], [wx, wy + 0.18, wz], 0.09, 0.09, STUFF.DARK);

  if (!plain) {
    orchardTree(b, [-1.18, -0.32, 0], 0.60, rng, { plain });
  }

  return b;
}
