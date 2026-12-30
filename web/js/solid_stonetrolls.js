/**
 * Die drei Steintrolle (solid_stonetrolls.js): mitten im Streit vom Tageslicht überrascht. Achtzig Jahre Regen haben sie zu Fels
 * gemacht: grobe Klötze, erst auf den zweiten Blick Beine, Buckel, Schädel. Moos liegt auf Schultern und Köpfen.
 */

import { EDGE, STRIDE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, frameAt } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";

const noise = noiseOf(dice(1341));

/** Klobiges Glied durch die Punkte [x, y, z, Halbmesser], ringsum vom Wetter zerfressen. */
function limb(b, pts, rng, plain) {
  const n = plain ? 5 : 8, seed = rng() * 40, d = [0, 1, 2].map((k) => pts.at(-1)[k] - pts[0][k]), l = Math.hypot(...d) || 1, w = d.map((v) => v / l);
  const u0 = Math.abs(w[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1], u1 = [w[1] * u0[2] - w[2] * u0[1], w[2] * u0[0] - w[0] * u0[2], w[0] * u0[1] - w[1] * u0[0]], q = Math.hypot(...u1), u = u1.map((v) => v / q), v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const cut = ([x, y, z, r], j) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = r * (1 + noise(seed + i * 0.9, j * 1.3 + seed) * 0.26), c = Math.cos(a) * k, s = Math.sin(a) * k; return [x + u[0] * c + v[0] * s, y + u[1] * c + v[1] * s, z + u[2] * c + v[2] * s]; });
  const rows = pts.map(cut);
  b.loft(rows, { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(rows[0], STUFF.STONE).cap(rows.at(-1), STUFF.STONE);
}

/** Ein Troll. a: Blickrichtung, h: Höhe, stoop: so weit beugt er sich vor, arms: [Ellbogen, Hand] links und rechts in [quer, vor, hoch], Anteile von h. */
function troll(b, [x, y], a, h, stoop, arms, rng, plain) {
  const f = frameAt([x, y, 0], a), at = (u, v, z, r) => [...f(u * h, v * h, z * h), r * h], bend = (z) => stoop * z * z;
  for (const s of [-1, 1]) limb(b, [at(s * 0.2, 0.05 + s * 0.05, -0.08, 0.17), at(s * 0.19, 0.03 + s * 0.04, 0.14, 0.145), at(s * 0.14, 0, 0.42, 0.18)], rng, plain); // Beine, unten in den Boden gewachsen
  limb(b, [at(0, 0, 0.3, 0.2), at(0, bend(0.45) + 0.02, 0.45, 0.27), at(0, bend(0.62), 0.62, 0.285), at(0, bend(0.78) - 0.02, 0.78, 0.25), at(0, bend(0.88), 0.89, 0.12)], rng, plain); // Rumpf mit Buckel
  limb(b, [at(-0.32, bend(0.78), 0.74, 0.1), at(-0.2, bend(0.8), 0.79, 0.15), at(0.2, bend(0.8), 0.79, 0.15), at(0.32, bend(0.78), 0.74, 0.1)], rng, plain);
  const n = bend(0.86) + 0.13; // Kopf: tief zwischen den Schultern, Wulst über den Augen, schwerer Kiefer
  limb(b, [at(0, n - 0.03, 0.78, 0.09), at(0, n + 0.02, 0.85, 0.125), at(0, n, 0.94, 0.12), at(0, n - 0.03, 1.02, 0.06)], rng, plain);
  if (!plain) { limb(b, [at(-0.1, n + 0.09, 0.93, 0.035), at(0, n + 0.125, 0.94, 0.045), at(0.1, n + 0.09, 0.93, 0.035)], rng, plain); limb(b, [at(0, n + 0.1, 0.92, 0.03), at(0, n + 0.17, 0.865, 0.04)], rng, plain); }
  arms.forEach(([e, p], i) => { const s = i ? 1 : -1; limb(b, [at(s * 0.33, bend(0.76), 0.75, 0.11), at(s * e[0], e[1], e[2], 0.085), at(s * p[0], p[1], p[2], 0.1), at(s * p[0] * 1.02, p[1] + 0.05, p[2] + 0.02, 0.07)], rng, plain); });
}

export function buildStoneTrolls(plain = false) {
  const b = new Solid(), rng = dice(2759);
  troll(b, [-1.35, 0.1], -0.1, 1.6, 0.2, [[[0.42, 0.12, 0.56], [0.34, 0.26, 0.42]], [[0.36, 0.28, 0.7], [0.2, 0.52, 0.72]]], rng, plain); // zeigt auf den anderen
  troll(b, [0.35, -1.0], 1.75, 1.75, 0.08, [[[0.48, 0.02, 0.7], [0.42, 0.16, 0.98]], [[0.42, 0.06, 0.52], [0.36, 0.14, 0.34]]], rng, plain); // hebt die Faust
  troll(b, [1.45, 0.75], 3.4, 1.35, 0.46, [[[0.38, 0.3, 0.48], [0.26, 0.42, 0.16]], [[0.4, 0.26, 0.5], [0.3, 0.44, 0.2]]], rng, plain); // stützt sich vornüber
  for (let o = 0; o < b.data.length; o += STRIDE * 6) { // Moos, wo Regen liegen bleibt
    const up = Math.abs(b.data[o + 5]), [x, y, z] = [b.data[o], b.data[o + 1], b.data[o + 2]];
    if (z > 0.35 && up > 0.6 && noise(x * 2.1 + 9, y * 2.1 + z) > -0.25 || z < 0.3 && noise(x * 3 + 40, y * 3) > 0.35) for (let k = 0; k < 6; k++) b.data[o + k * STRIDE + 10] = STUFF.GREEN;
  }
  if (!plain) for (const [x, y, r] of [[-1.9, 0.8, 0.2], [-0.4, 0.75, 0.12], [1.55, 0.15, 0.17], [0.1, -1.4, 0.2], [-0.35, -0.55, 0.13], [0.35, 1.25, 0.15], [1.35, -1.0, 0.12]]) boulder(b, [x, y, -0.05], r, rng, STUFF.STONE);
  return b;
}
