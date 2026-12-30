/** Streu-Elemente der übrigen Gebirge: Kleines, das jedem Zug sein eigenes Gesicht gibt. Lage in motive.js. */
import { TONE as T, blob, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { BLACK, GREY, ICE, RED, SANDY, THIN, curve, ground, halme, limb, polster, shade, smooth, stein, steine } from "./motive_kit.js";

const ast = (p, l, pts, tone, ink = 0.14) => shape(p, l, tone, limb(pts), ink);

/** Emyn Muil: vom Ostwind gebeugte Kiefer auf einem Felsbuckel. */
export function kruppelkiefer(p) {
  const s = p.rng() < 0.75 ? 1 : 0.7, h = 5 + p.rng() * 2.4, w = -2 - p.rng() * 2; // alle beugen sich nach Westen
  stein(p, 0.8, 0.6, 2.4 + p.rng(), 0.5, GREY); p.group();
  ast(p, 0, [[0.6, 0, 1], [1 * s, -h * 0.4, 0.7], [w * 0.5, -h * 0.75, 0.5], [w, -h, 0.25]], T.BARK_D); if (p.rng() < 0.7) ast(p, 0, [[0.9, -h * 0.4, 0.45], [2.4, -h * 0.62, 0.12]], T.BARK_D);
  polster(p, [[w, -h, 2.4, 1.2], [w * 0.3 + 0.6, -h * 0.8, 1.9, 1]]);
}
/** Erebor: Stumpf aus Smaugs Zeit. */
export function aschestumpf(p) {
  ground(p, 0, 0.3, 3.6, 1, T.ASH, true); p.group(); const h = 2 + p.rng() * 4, l = (p.rng() - 0.5) * 1.6;
  shape(p, 0, T.MORD_M, [[-1.1, 0.2], [-0.6, -0.8], [l - 0.55, -h], [l - 0.2, -h + 0.7], [l + 0.05, -h - 1], [l + 0.3, -h + 0.5], [l + 0.55, -h - 0.2], [0.7, -0.8], [1.2, 0.2]], 0.16); p.add(2, T.MORD_D, [[0.1, 0.2], [l + 0.1, -h - 0.4], [l + 0.3, -h + 0.5], [l + 0.55, -h - 0.2], [0.7, -0.8], [1.2, 0.2]]);
  if (h > 3.6) ast(p, 0, [[l * 0.6, -h * 0.6, 0.5], [l * 0.6 + 1.6, -h * 0.86, 0.12]], T.MORD_M); if (p.rng() < 0.5) halme(p, 1.4, 0.5, 1.4, 0.3, 2, 1.1, T.LEAF_M);
}
/** Düsterwald: Netz zwischen zwei toten Stämmen. */
export function spinnweben(p) {
  const a = -4 - p.rng(), b = 4 + p.rng(), h = 8 + p.rng() * 2; p.group();
  ast(p, 0, [[a, 0.3, 1.1], [a + 0.4, -h * 0.5, 0.8], [a - 0.4, -h, 0.3]], T.MORD_M); ast(p, 0, [[b, 0.3, 1.2], [b - 0.5, -h * 0.5, 0.8], [b + 0.2, -h, 0.3]], T.MORD_M); ast(p, 0, [[a + 0.2, -h * 0.75, 0.4], [a + 2.6, -h * 0.98, 0.1]], T.MORD_M);
  const c = [(p.rng() - 0.5) * 1.4, -h * 0.5], e = [[a + 0.2, -h * 0.86], [0, -h * 0.92], [b - 0.2, -h * 0.9], [b - 0.5, -h * 0.5], [b - 0.2, -h * 0.14], [0.2, -h * 0.1], [a + 0.3, -h * 0.12], [a + 0.5, -h * 0.5]]; p.group();
  for (const q of e) line(p, 0, T.FOAM, [c, q], 0.12, 0.14, THIN); for (let k = 1; k < 5; k++) e.forEach((q, i) => { const r = e[(i + 1) % 8], t = k / 4.6; line(p, 0, T.FOAM, [[lerp(c[0], q[0], t), lerp(c[1], q[1], t)], [lerp(c[0], r[0], t), lerp(c[1], r[1], t)]], 0.12, 0.12, THIN); });
  if (p.rng() < 0.5) shape(p, 1, T.WHITE_D, smooth([[c[0] - 0.7, c[1] - 0.8], [c[0] + 0.7, c[1] - 0.8], [c[0] + 0.5, c[1] + 1.6], [c[0] - 0.5, c[1] + 1.6]], 1), 0.1);
}
/** Orocarni: Steinmann am Weg, manchmal mit Bändern. */
export function steinmann(p) {
  shade(p, 0.3, 0.3, 3, 0.7); let y = 0.3; const n = 4 + Math.floor(p.rng() * 3); for (let i = 0; i < n; i++) { const r = lerp(2.5, 0.7, i / (n - 1)) * (0.9 + p.rng() * 0.2); stein(p, (p.rng() - 0.5) * 0.7, y, r, 0.62, RED); y -= r * 0.66; }
  if (p.rng() < 0.4) { p.group(); line(p, 0, T.BARK, [[2.6, 0.3], [2.9, -7.6]], 0.3, 0.2); for (const [k, t] of [[0, T.ROOF_R], [1, T.GOLD], [2, T.ROOF_B]]) shape(p, 1, t, [[2.8, -7.2 + k], [4.6, -7 + k * 1.1], [4.4, -6.5 + k * 1.1], [2.8, -6.6 + k]], 0.08); }
}
/** Tafelland: Felsnadel mit breitem Hut, vom Wind geschliffen. */
export function felsnadel(p) {
  const w = 1.3 + p.rng() * 0.8, h = 9 + p.rng() * 5.5, l = (p.rng() - 0.5) * 1.4; shade(p, 1, 0.4, w * 2, 0.9); p.group();
  const L = [[-w * 2, 0.4], [-w * 1.1, -h * 0.16], [-w * 0.7 + l * 0.4, -h * 0.5], [-w * 0.55 + l, -h * 0.76], [-w * 1.25 + l, -h * 0.82], [-w * 1.1 + l, -h * 0.96]], R = [[w * 0.9 + l, -h], [w * 1.35 + l, -h * 0.86], [w * 0.62 + l, -h * 0.76], [w * 0.75 + l * 0.4, -h * 0.5], [w * 1.2, -h * 0.16], [w * 2.2, 0.4]];
  shape(p, 0, T.SAND, [...L, ...R], 0.24); p.add(2, T.SAND_D, [[w * 0.2 + l, -h * 0.99], ...R, [w * 0.4, 0.4], [w * 0.1 + l * 0.4, -h * 0.5]]);
  for (const t of [0.2, 0.36, 0.5, 0.64, 0.88]) line(p, 3, T.HATCH, curve([[-w * 0.5 + l * t, -h * t], [l * t, -h * t - 0.25], [w * 0.55 + l * t, -h * t + 0.1]], 1), 0.24, 0.1); if (p.rng() < 0.6) steine(p, -w, 0.7, 3, 3, 0.8, SANDY);
}
/** Umbar und Khand: Dornstrauch mit flacher Krone. */
export function dornstrauch(p) {
  p.group(); const s = p.rng() < 0.5 ? 1 : -1; ast(p, 0, [[0, 0.3, 0.8], [0.4 * s, -1.8, 0.55], [2.6 * s, -4.2, 0.2]], T.BARK_D); ast(p, 0, [[0.2 * s, -1.2, 0.5], [-1.4 * s, -3, 0.35], [-3 * s, -4, 0.15]], T.BARK_D); ast(p, 0, [[0.4 * s, -1.8, 0.45], [0.2 * s, -4.6, 0.15]], T.BARK_D);
  for (let i = 0; i < 16; i++) { const x = (p.rng() + p.rng() - 1) * 5, y = -4.4 - (1 - Math.abs(x) / 5) * 1.4 + (p.rng() - 0.5) * 1.3; p.add(1 + (i % 2), i % 3 ? T.LEAF_Y : T.HILL_D, blob(x, y, 0.95, 0.5, 7, p.rng, 0.3)); }
  for (let i = 0; i < 6; i++) { const x = (p.rng() - 0.5) * 7; line(p, 3, T.BARK_D, [[x, -4.4], [x + (p.rng() - 0.5), -5.8 - p.rng()]], 0.14, 0.04); }
}
/** Nordöde: aufgeschobene Eisplatten. */
export function eiszacken(p) {
  ground(p, 0, 0.4, 7, 1.4, T.SNOW_S, true); const n = 3 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) { const x = lerp(-5.4, 5, i / (n - 1)) + (p.rng() - 0.5), h = 4 + p.rng() * 6.6, l = (p.rng() - 0.3) * 3, w = 1 + p.rng() * 0.7; p.group(); shape(p, 0, T.SNOW_S, [[x - w, 0.4], [x - w * 0.6 + l * 0.8, -h * 0.86], [x + l, -h], [x + w, 0.6]], 0.16); p.add(2, T.WATER, [[x + w * 0.1, 0.5], [x + l * 0.9, -h * 0.9], [x + l, -h], [x + w, 0.6]], THIN); line(p, 3, T.WHITE, [[x - w * 0.4, -h * 0.2], [x + l * 0.6, -h * 0.66]], 0.2, 0.06); }
  steine(p, 0, 0.9, 6, 3, 0.7, ICE);
}
/** Gelbe und Graue Berge des Südens: hohe Blütenkerze über einem Blattschopf. */
export function schopf(p) {
  p.group(); const h = 7 + p.rng() * 5, l = (p.rng() - 0.5) * 1.4; for (const [a, b] of [[-4.6, -1.4], [-3.8, -3.2], [-2, -4.6], [0.2, -5], [2.2, -4.5], [3.9, -3], [4.6, -1.2]]) shape(p, 0, b < -4 ? T.LEAF_D : T.JUNG_M, limb([[0, 0.2, 0.4], [a * 0.5, b * 0.72, 1.05], [a, b, 0.1]]), 0.12);
  if (p.rng() < 0.65) { ast(p, 2, [[0, -1, 0.7], [l * 0.6, -h * 0.6, 0.5], [l, -h, 0.2]], T.LEAF_M, 0.1); const t = p.rng() < 0.5 ? T.ROOF_B : T.THATCH; for (let i = 0; i < 12; i++) { const k = i / 11, y = lerp(-h * 0.45, -h - 0.8, k), r = lerp(1.1, 0.35, k); p.add(4 + (i % 2), i % 3 ? t : T.WHITE_D, blob(l * lerp(0.5, 1, k) + (i % 2 ? r * 0.5 : -r * 0.5), y, r * 0.6, 0.42, 7, p.rng, 0.2)); } }
}
