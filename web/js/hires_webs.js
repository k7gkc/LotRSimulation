/**
 * Netze der Riesenspinnen im Düsterwald: Radnetz zwischen Stämmen, Trichter, Vorhang über totem Baum, Bodennetz mit
 * Eiern und hängende Beute. Eingebunden in hires_small.js, lokale Koordinaten wie dort.
 */

import { TONE as T, chaikin, fx, lerp } from "./hires_art.js";
import { TAU, line, oval, shape } from "./hires_kit.js";

const between = (p, a, b) => a + p.rng() * (b - a);
const VEIL = fx({ a: 0.3 }), GLOOM = fx({ soft: true, a: 0.6 }), THREAD = 0.15;

/** Kahler Stamm mit krummen Ästen. */
function trunk(p, x, y, h, s, w = 1) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.8, y + 0.1, w * 1.8, 0.4, 10));
  const top = [x + s * h * 0.12, y - h];
  shape(p, 1, T.BARK_D, chaikin([[x - w, y + 0.2], [x - w * 0.42, y - h * 0.18], [x - w * 0.4 - s * h * 0.03, y - h * 0.55], [top[0] - 0.12, top[1]], [top[0] + 0.12, top[1]], [x + w * 0.4 - s * h * 0.02, y - h * 0.5], [x + w * 0.44, y - h * 0.16], [x + w * 1.1, y + 0.25]], 1), 0.16);
  line(p, 3, T.BARK, [[x - w * 0.2, y - 0.3], [x - w * 0.22 - s * h * 0.02, y - h * 0.5]], 0.2 * w, 0.05);
  for (const [f, l, d] of [[0.45, 0.42, -1], [0.62, 0.36, 1], [0.8, 0.22, -1]]) { const a = lerp(x, top[0], f * f), b = y - h * f; line(p, 1, T.BARK_D, [[a, b], [a + d * s * h * l * 0.5, b - h * 0.05], [a + d * s * h * l, b - h * 0.2]], 0.4 * w, 0.06); }
  return top;
}
/** Eingesponnene Beute an einem Faden. */
function bundle(p, x, y0, y, k) {
  line(p, 1, T.FOAM, [[x, y0], [x + 0.1, y - 1.6 * k]], THREAD); shape(p, 2, T.STONE_L, chaikin([[x - 0.3 * k, y - 1.7 * k], [x + 0.35 * k, y - 1.6 * k], [x + 0.72 * k, y - 0.6 * k], [x + 0.5 * k, y + 0.6 * k], [x, y + 1.2 * k], [x - 0.5 * k, y + 0.5 * k], [x - 0.7 * k, y - 0.5 * k]], 1), 0.13);
  p.add(4, T.STONE, chaikin([[x + 0.1 * k, y - 1.4 * k], [x + 0.62 * k, y - 0.6 * k], [x + 0.42 * k, y + 0.6 * k], [x + 0.05 * k, y + k]], 1)); for (const f of [-0.9, -0.3, 0.3]) line(p, 5, T.HATCH, [[x - 0.55 * k, y + f * k], [x + 0.55 * k, y + (f + 0.3) * k]], 0.1);
}
/** Spinne von oben, Beine geknickt. */
function spider(p, x, y, k, a) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k * 0.86];
  for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const u = 0.7 - i * 0.42, f = (1.5 - i) * 0.7; line(p, 1, T.INK, [at(u, d * 0.2), at(u + f * 0.7, d * 1.5), at(u + f * 1.5, d * 2.6)], 0.24 * k, 0.07); }
  p.add(2, T.INK, oval(...at(0.7, 0), 0.62 * k, 0.56 * k, 10)); p.add(2, T.INK, chaikin([at(0.3, 0), at(-0.4, -0.9), at(-1.6, -0.8), at(-2.1, 0), at(-1.6, 0.8), at(-0.4, 0.9)], 1)); p.add(3, T.BARK_D, chaikin([at(-0.5, -0.4), at(-1.3, -0.4), at(-1.6, 0), at(-1.1, 0.1)], 1));
}
/** Radnetz als Teilfläche: Speichen von c zu den Haltepunkten, dazwischen durchhängende Fäden. */
function web(p, c, ends, rows, torn = 0.1) {
  const at = (i, d) => { const e = ends[(i + ends.length) % ends.length]; return [lerp(c[0], e[0], d), lerp(c[1], e[1], d)]; };
  p.add(0, T.MIST, ends, VEIL); for (const e of ends) line(p, 1, T.FOAM, [c, e], THREAD, THREAD * 0.7);
  for (let r = 1; r <= rows; r++) for (let i = 0; i < ends.length; i++) { if (p.rng() < torn) continue; const d = (r / (rows + 0.6)) * between(p, 0.94, 1.04), a = at(i, d), b = at(i + 1, d), m = [lerp((a[0] + b[0]) / 2, c[0], 0.12), lerp((a[1] + b[1]) / 2, c[1], 0.12) + 0.12]; line(p, 1, T.FOAM, [a, m, b], 0.11); }
}

const KINDS = [
  (p, s) => { // Radnetz zwischen zwei Stämmen
    trunk(p, -6.4, 0.6, between(p, 13, 16), 1, 1.1); trunk(p, 6.2, 0, between(p, 12, 15), -1, 0.9); p.group();
    const c = [s * 0.6, -6.6], ends = [[-5.6, -10.8], [-1.2, -11.6], [3.2, -11.2], [5.4, -8.6], [5.6, -4.4], [2.8, -1.6], [-1.4, -1.2], [-5.4, -3], [-5.8, -7]].map(([x, y]) => [x + between(p, -0.4, 0.4), y + between(p, -0.5, 0.5)]);
    web(p, c, ends, 6); p.group(); if (p.rng() < 0.6) spider(p, c[0], c[1], 0.8, between(p, 1, 2.2)); else bundle(p, -2.4, -8.4, -5.4, 0.9);
  },
  (p, s) => { // Trichter zwischen Wurzeln
    trunk(p, -s * 7, -0.6, 14, s, 1.3); p.group(); p.add(0, T.SHADOW, oval(0, 0.6, 7.4, 1.6, 16), GLOOM);
    const rim = [[-6.4, -0.6], [-5.6, -4.4], [-2, -7.2], [2.6, -6.8], [6, -3.8], [6.6, 0], [3.4, 2], [-2.6, 2.2]].map(([x, y]) => [s * x, y]), hole = [s * 1.4, -1.8];
    p.add(1, T.MIST, chaikin(rim, 1), VEIL); for (const d of [0.7, 0.45]) p.add(1, T.MIST, chaikin(rim.map(([x, y]) => [lerp(hole[0], x, d), lerp(hole[1], y, d)]), 1), VEIL);
    web(p, hole, rim, 5, 0.06); p.add(5, T.INK, chaikin([[hole[0] - 1.8, hole[1] + 0.5], [hole[0] - 1.2, hole[1] - 1.1], [hole[0] + 0.4, hole[1] - 1.5], [hole[0] + 1.7, hole[1] - 0.3], [hole[0] + 0.7, hole[1] + 0.9]], 1));
    for (const d of [-0.5, 0.1, 0.6]) line(p, 6, T.INK, [[hole[0] + d, hole[1]], [hole[0] + d * 3.6 - 0.4, hole[1] - 1.2], [hole[0] + d * 5 - 0.6, hole[1] + 1.4]], 0.24, 0.07); // Beine tasten heraus
  },
  (p, s) => { // Vorhang über einem toten Baum
    const t = trunk(p, 0, 0.4, between(p, 14, 17), s, 1.4); p.group(); const y = -9.6;
    const veil = chaikin([[t[0], t[1] + 1.4], [s * 4.4, y - 1.4], [s * 7, y + 2.4], [s * 6.2, -2.2], [s * 4, -4.4], [s * 2.6, -1], [s * 0.8, -4], [-s * 1.6, -1.6], [-s * 3.4, -4.2], [-s * 5.8, -2.4], [-s * 6, y + 1.8], [-s * 3.4, y - 1.8]], 1);
    p.add(0, T.MIST, veil, VEIL); p.add(0, T.MIST, veil.map(([a, b]) => [a * 0.72, lerp(-8, b, 0.86)]), VEIL);
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, e = [u * 6, -2.4 - (i % 3) * 1.1]; line(p, 1, T.FOAM, [[t[0] * 0.8 + u * 1.8, t[1] + 2.2 + Math.abs(u) * 2], [u * 4, y + Math.abs(u) * 1.4], e], THREAD, 0.07); }
    for (const [f, w] of [[0.3, 2.6], [0.5, 4.2], [0.72, 5.4]]) line(p, 1, T.FOAM, chaikin([[-w, lerp(t[1], 0, f)], [-w * 0.3, lerp(t[1], 0, f) + 0.9], [w * 0.4, lerp(t[1], 0, f) + 0.7], [w, lerp(t[1], 0, f) - 0.3]], 1, false), 0.12);
    p.group(); bundle(p, s * 4.6, y - 0.6, -5.4, 1.1); bundle(p, -s * 4.2, y - 0.2, -6.2, 0.8);
  },
  (p, s) => { // Bodennetz mit Gelege
    p.group(); p.add(0, T.SHADOW, oval(0, 0.8, 8, 2, 16), GLOOM);
    const ends = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU + between(p, -0.12, 0.12), r = between(p, 0.85, 1.15); return [Math.cos(a) * 8.4 * r, Math.sin(a) * 3 * r]; }); web(p, [s * 0.8, -0.2], ends, 5, 0.14);
    p.group(); for (const [x, y, r] of [[-1.6, -0.8, 1.05], [0.5, -1.2, 1.25], [2, -0.6, 0.95], [-0.5, 0.1, 1.15], [1.3, 0.3, 0.9]]) { shape(p, 1, T.STONE_L, oval(s * x, y - r * 0.3, r, r * 1.05, 14), 0.13); p.add(3, T.WHITE, oval(s * x - r * 0.3, y - r * 0.7, r * 0.34, r * 0.3, 8)); p.add(3, T.STONE, chaikin([[s * x + r * 0.3, y - r * 1.1], [s * x + r * 0.9, y - r * 0.3], [s * x + r * 0.4, y + r * 0.6], [s * x + r * 0.5, y - r * 0.3]], 1)); }
    p.group(); spider(p, -s * 5, 0.2, 0.95, s > 0 ? 0.3 : 2.8);
  },
  (p, s) => { // Beute hängt in den Ästen
    trunk(p, -5.4, 0.2, between(p, 15, 17), 1, 1.2); trunk(p, 4.8, 0.8, between(p, 12, 14), -1, 1); p.group();
    for (const [a, b, d] of [[[-4.6, -13], [3.6, -10.6], 1.8], [[-5, -10], [4.2, -8], 1.4], [[-4.8, -12], [4, -7], 2.4]]) line(p, 1, T.FOAM, chaikin([a, [lerp(a[0], b[0], 0.35), lerp(a[1], b[1], 0.35) + d], [lerp(a[0], b[0], 0.7), lerp(a[1], b[1], 0.7) + d * 0.9], b], 1, false), THREAD);
    p.add(0, T.MIST, chaikin([[-4.8, -13], [-1.6, -10.4], [1.4, -9.8], [3.8, -10.4], [4, -7], [0.8, -7], [-2, -8.6], [-4.8, -10]], 1), VEIL);
    p.group(); for (const [x, y0, y, k] of [[-2.6, -10, -5.2, 1.3], [0.2, -9, -3.8, 1.5], [2.6, -8.6, -5.4, 1.1]]) bundle(p, x, y0, y, k); if (p.rng() < 0.5) { p.group(); spider(p, s * 1.2, -10.4, 0.7, 1.4); }
  },
];
export function spiderweb(p, v) { KINDS[v % KINDS.length](p, p.rng() < 0.5 ? -1 : 1); }
