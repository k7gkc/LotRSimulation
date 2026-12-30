/**
 * Henneth Annûn (solid_henneth.js): ein Felsrücken im Wald von Ithilien. Über seine Stirn fällt der Bach als Vorhang in ein Becken,
 * dahinter öffnet sich dunkel die Höhle. Ringsum Lorbeer und Zedern. Maße in Daten-Pixeln um den Fels.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3 } from "./solid_kit.js";
import { TAU, dice } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { shallows, wetQuad } from "./solid_fords.js";
import { crag, curve, evergreen, oak, turnTo } from "./solid_nature.js";

const FACE = 2.12, HIGH = 2.7, C = Math.cos(FACE), S = Math.sin(FACE), noise = noiseOf(dice(1770));
const near = (a, w) => Math.exp(-((turnTo(a, FACE) / w) ** 2));
const edge = (a) => 2.65 - 0.45 * Math.cos(2 * turnTo(a, FACE)) - 0.42 * near(a, 0.2) + 0.12 * Math.sin(a * 3);
const high = (a) => HIGH - 0.42 * near(a, 0.17) + 0.3 * near(a, 0.7) - 0.35 * near(a + Math.PI, 1);
const FRONT = [[0, 1.02], [0.2, 0.98], [0.5, 0.93], [0.85, 0.9], [1, 0.82]], BACK = [[0, 1.26], [0.22, 1.16], [0.3, 1.0], [0.55, 0.93], [0.62, 0.78], [0.85, 0.7], [1, 0.52]];
const steep = (a, t) => { const k = near(a, 1.15); return curve(FRONT, t) * k + curve(BACK, t) * (1 - k); };
/** Punkt vor der Stirn: u quer nach rechts, v vom Mittelpunkt nach vorn. */
const at = (u, v, z) => [C * v - S * u, S * v + C * u, z];
const POOL = at(0, 3.25, 0);

export function buildHenneth(plain = false) {
  const b = new Solid(), rng = dice(4158);
  const wall = crag(b, [0, 0], { edge, steep, high, noise, rough: 0.42, bump: 0.34, sink: 0.4, n: plain ? 22 : 60, m: plain ? 5 : 11 });
  const lip = high(FACE), r = wall(FACE, lip) + 0.05, out = 2.42; // Oberkante des Falls, so weit springt das Wasser vor
  // Höhle hinter dem Vorhang
  const mouth = [[-0.78, 0.02], [-0.85, 0.6], [-0.62, 1.12], [-0.2, 1.42], [0.24, 1.38], [0.66, 1.05], [0.82, 0.5], [0.74, 0.02]], back = 2.2;
  for (let i = 1; i + 1 < mouth.length; i++) { const [p, q, s] = [mouth[0], mouth[i], mouth[i + 1]].map(([u, z]) => at(u, back, z)); b.quad(p, q, s, lerp3(p, s, 0.01), STUFF.DARK, EDGE.NONE); }
  if (!plain) for (const [u, z] of [[0.52, 0.42], [-0.5, 0.36]]) b.quad(at(u - 0.05, back + 0.02, z), at(u + 0.05, back + 0.02, z), at(u + 0.03, back + 0.02, z + 0.16), at(u - 0.03, back + 0.02, z + 0.16), STUFF.WINDOW, EDGE.NONE); // nachts ein Licht der Wache
  // Bach oben auf dem Fels bis zur Kante
  const mid = [0, 1.57, 3.14, 4.71].reduce((s, a) => s + high(a) / 4, 0), top = (q) => lip * q + mid * (1 - q) + 0.05 + 0.13 * Math.sin(q * Math.PI), w = 0.24;
  for (let i = 0, n = 4; i < n; i++) { const p = 0.3 + (0.7 * i) / n, q = 0.3 + (0.7 * (i + 1)) / n, k = (t) => w * (0.45 + 0.55 * t); wetQuad(b, [at(-k(p), r * p, top(p)), at(k(p), r * p, top(p)), at(k(q), r * q, top(q)), at(-k(q), r * q, top(q))], [0.12, 0.12, 0.12, 0.12], [p, p, q, q].map((t) => t * 0.3)); }
  // Der Fall: drei Bahnen, die sich nach unten etwas öffnen
  const lanes = plain ? 1 : 3, drop = [[r, lip + 0.05, 0], [r + 0.16, lip - 0.18, 0.1], [out, lip * 0.5, 0.55], [out + 0.1, 0.05, 1]];
  for (let l = 0; l < lanes; l++) for (let i = 0; i + 1 < drop.length; i++) {
    const wide = (t) => w * (1 + t * 0.55), u = (s, t) => (-1 + (2 * s) / lanes) * wide(t), [p, q] = [drop[i], drop[i + 1]], first = b.data.length;
    b.quad(at(u(l, q[2]), q[0], q[1]), at(u(l + 1, q[2]), q[0], q[1]), at(u(l + 1, p[2]), p[0], p[1]), at(u(l, p[2]), p[0], p[1]), STUFF.FALL, EDGE.NONE);
    [[0, q[2]], [1, q[2]], [1, p[2]], [0, q[2]], [1, p[2]], [0, p[2]]].forEach(([s, t], k) => { b.data[first + k * STRIDE + 6] = (l + s) * 0.42; b.data[first + k * STRIDE + 7] = t; });
  }
  // Becken und Ablauf in den Bach der Karte
  const n = plain ? 10 : 22, shore = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = 1.02 + 0.13 * Math.sin(a * 2 + 1) + 0.07 * Math.sin(a * 5); return [POOL[0] + Math.cos(a) * q * 1.1, POOL[1] + Math.sin(a) * q * 0.95, 0.03]; }), foot = at(0, out + 0.2, 0.03);
  shore.forEach((p, i) => { const q = shore[(i + 1) % n], m = (v) => lerp3(v, foot, 0.55); wetQuad(b, [p, q, m(q), m(p)], [0.03, 0.03, 0.6, 0.6], [0, 0, 0.12, 0.12]); wetQuad(b, [m(p), m(q), lerp3(q, foot, 0.98), lerp3(p, foot, 0.98)], [0.6, 0.6, 0.5, 0.5], [0.12, 0.12, 0.9, 0.9]); });
  shallows(b, [at(-0.1, 3.9, 0), at(0.05, 4.5, 0), at(0.1, 5.0, 0)], (t) => 0.34 * (1 - t) ** 0.6 + 0.015, { z: 0.028, n: plain ? 3 : 8, foamy: () => 0.08 });
  if (plain) return b;
  for (let i = 0; i < 34; i++) { const a = rng() * TAU, d = 1.12 + rng() * 0.3, p = [POOL[0] + Math.cos(a) * d * 1.1, POOL[1] + Math.sin(a) * d * 0.95]; if (Math.abs(turnTo(a, FACE)) < 0.35 || Math.abs(turnTo(a, FACE + Math.PI)) < 0.3) continue; boulder(b, [...p, -0.04], 0.09 + rng() * 0.17, rng, STUFF.STONE); }
  for (let i = 0; i < 16; i++) { const a = rng() * TAU, d = wall(a, 0) + rng() * 0.5; if (Math.abs(turnTo(a, FACE)) < 0.6) continue; boulder(b, [Math.cos(a) * d, Math.sin(a) * d, -0.04], 0.1 + rng() * 0.2, rng, STUFF.STONE); }
  return b;
}

export function buildHennethTrees(plain = false) {
  const b = new Solid(), rng = dice(3019), up = (a, q) => high(a) * q + HIGH * 0.95 * (1 - q) - 0.1;
  for (const [da, q, h, tall] of [[0.75, 0.6, 1.0, 1.7], [-0.8, 0.62, 1.15, 1.8], [2.4, 0.5, 0.95, 1.6], [-2.2, 0.55, 0.75, 1], [1.5, 0.62, 0.7, 1], [-1.4, 0.35, 0.8, 1]]) { const a = FACE + da, r = edge(a) * q * 0.72; evergreen(b, [Math.cos(a) * r, Math.sin(a) * r, up(a, q)], h, rng, { tall, plain }); } // auf dem Fels: Zedern und Lorbeer
  for (const [u, v, h, tall] of [[-1.9, 3.0, 1.25, 1.7], [-2.35, 3.8, 0.8, 1], [1.95, 3.1, 0.85, 1], [2.5, 2.5, 1.35, 1.8], [-3.3, 1.2, 0.9, 1], [3.5, 0.4, 0.95, 1], [-1.5, 4.5, 0.6, 0.9], [1.6, 4.3, 0.7, 0.9], [3.3, 3.4, 0.8, 1]]) evergreen(b, at(u, v, 0), h, rng, { tall, plain });
  for (const [u, v, h] of [[-3.4, 2.7, 1.35], [3.9, 1.6, 1.25], [-3.3, -1.4, 1.3]]) oak(b, at(u, v, 0), h, rng, { plain });
  return b;
}
