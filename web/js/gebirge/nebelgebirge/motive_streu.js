/** Streu-Elemente im Nebelgebirge: Kleines, das die Hänge aus der Nähe erzählen lässt. Maße in Daten-Pixeln. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line } from "../../hires_kit.js";
import { any, blocks, HAZE, SOFT, THIN, windpine } from "./motive_basis.js";

/** Blockhalde, nach unten breiter und gröber. */
export function scree(p) {
  for (let i = 0; i < 3; i++) blocks(p, i * any(p, 0.1, 0.4), -1.1 + i * 0.5, 0.8 + i * 0.6, 0.16, 3 + i, null, 0.2 + i * 0.09);
}
/** Eine bis drei Wetterfichten, darunter auch tote. */
export function pines(p, v) {
  const n = 1 + (v % 3);
  for (let i = 0; i < n; i++) windpine(p, (i - (n - 1) / 2) * 1.6 + any(p, -0.3, 0.3), any(p, -0.4, 0.1), any(p, 1.9, 3.4), any(p, 0.15, 0.4));
  if (v % 3 === 1) line(p, 6, T.BARK_L, [[1.4, 0], [1.7, -1.1], [2.2, -1.9]], 0.2, 0.05);
}
/** Spalten im Firn, leicht gebogen und verschieden lang. */
export function crevasses(p) {
  p.group();
  for (let i = 0; i < 4; i++) { const x = any(p, -0.7, 0.7), y = -0.7 + i * 0.36, l = any(p, 0.5, 1.4); line(p, 0, i % 2 ? T.ROOF_BD : T.ROOF_B, chaikin([[x - l, y + 0.12], [x, y - 0.1], [x + l, y + 0.14]], 1, false), 0.17, 0.04, THIN); line(p, 1, T.SNOW, [[x - l * 0.7, y + 0.18], [x, y + 0.03], [x + l * 0.7, y + 0.2]], 0.08, 0.03); }
}
/** Talwiese: weicher, grüner Grund, der das enge Tal vom trockenen Vorland abhebt. */
export function meadow(p, v) {
  p.add(0, v % 2 ? T.GRASS : T.HILL_M, blob(0, 0, 21, 6.5, 20, p.rng, 0.2), fx({ soft: true, a: 0.68 }));
  p.add(1, T.GRASS_L, blob(any(p, -6, 6), any(p, -1.5, 1.5), 11, 3, 16, p.rng, 0.25), fx({ soft: true, a: 0.4 }));
}
/** Kiesbank am Bergbach: helle Zunge aus Sand und Geröll, am Rand Schwemmholz. */
export function gravel(p, v) {
  p.group(); p.add(0, T.SAND, blob(0, 0, 2.3, 0.55, 14, p.rng, 0.22), fx({ soft: true, a: 0.6 })); p.add(1, T.STONE_L, blob(0.2, -0.05, 1.6, 0.32, 13, p.rng, 0.25), SOFT);
  for (let i = 0; i < 16; i++) { const x = any(p, -1.8, 1.8), y = any(p, -0.3, 0.32), r = any(p, 0.07, 0.2); p.add(2, T.ROCK_D, blob(x + 0.03, y + 0.04, r, r * 0.6, 7, p.rng, 0.1), THIN); p.add(3, i % 3 ? T.STONE : T.STONE_L, blob(x, y, r, r * 0.6, 7, p.rng, 0.1)); }
  if (v % 2) line(p, 4, T.BARK_L, [[-1.2, 0.15], [-0.2, -0.12], [0.6, 0.02]], 0.14, 0.05);
}
/** Auwald im Talgrund: Erlen und Weidenbüsche dicht beieinander, unten Hochstauden. */
export function alders(p, v) {
  p.group(); p.add(0, T.GRASS, blob(0, 0, 3.2, 0.7, 13, p.rng, 0.2), HAZE);
  const n = 3 + (v % 3);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 1.35 + any(p, -0.3, 0.3), y = any(p, -0.35, 0.3), h = any(p, 1.7, 3.1), r = h * 0.3;
    p.group();
    for (const d of [-0.14, 0.12]) line(p, 0, T.BARK_D, [[x + d * 0.4, y], [x + d * h, y - h * 0.6]], 0.17, 0.07);
    for (const [a, b, q] of [[-0.55, 0.62, 0.8], [0.5, 0.58, 0.8], [0.02, 0.86, 1]]) { p.add(1, T.LEAF_D, blob(x + a * r, y - h * b, r * q, r * q * 0.8, 12, p.rng, 0.28)); p.add(2, T.LEAF_M, blob(x + a * r - r * 0.2, y - h * b - r * 0.18, r * q * 0.62, r * q * 0.42, 10, p.rng, 0.3), SOFT); }
  }
  p.group(); for (let i = 0; i < 9; i++) { const x = any(p, -2.6, 2.6); line(p, 0, i % 3 ? T.LEAF_M : T.LEAF_L, [[x, 0.35], [x + any(p, -0.2, 0.2), any(p, -0.5, -0.1)]], 0.11, 0.03); }
}
/** Abgenagte Knochen, dabei ein rostiger Klingenrest. */
export function bones(p, v) {
  p.group();
  for (let i = 0; i < 3; i++) { const x = any(p, -0.6, 0.6), y = any(p, -0.45, -0.05), d = any(p, -0.14, 0.14); line(p, 0, T.STONE_L, [[x - 0.24, y - d], [x + 0.24, y + d]], 0.09, 0.07); }
  if (v % 2) line(p, 1, T.ROOF_RD, [[-0.2, -0.1], [0.5, -0.42]], 0.12, 0.03);
  else p.add(1, T.STONE_L, blob(0.35, -0.3, 0.19, 0.17, 9, p.rng, 0.1));
}
/** Steinmännchen am Weg. */
export function cairn(p) {
  p.group();
  let y = 0;
  for (let i = 0; i < 4; i++) { const w = 0.56 - i * 0.12, x = any(p, -0.08, 0.08), h = any(p, 0.26, 0.4); p.add(i * 3, T.INK, blob(x, y - h / 2, w + 0.05, h * 0.62, 9, p.rng, 0.1), THIN); p.add(i * 3 + 1, i % 2 ? T.ROCK_L : T.ROCK_M, blob(x, y - h / 2, w, h * 0.56, 9, p.rng, 0.1)); p.add(i * 3 + 2, T.ROCK_D, [[x + w * 0.2, y - h * 0.95], [x + w * 0.85, y - h * 0.6], [x + w * 0.8, y - h * 0.2], [x + w * 0.25, y - 0.02]], THIN); y -= h * 0.85; }
}
/** Bergdohlen im Aufwind. */
export function choughs(p) {
  p.group();
  for (let i = 0; i < 3; i++) { const x = -1 + i + any(p, -0.3, 0.3), y = any(p, -2, -0.5), k = any(p, 0.36, 0.55), s = p.rng() < 0.5 ? 1 : -1; p.add(0, T.INK, [[x - k, y - 0.12 * k], [x - k * 0.4, y - 0.36 * k], [x, y - 0.1 * k], [x + s * 0.12, y - 0.2 * k], [x + k * 0.5, y - 0.45 * k], [x + k, y - 0.3 * k], [x + k * 0.4, y - 0.08 * k], [x, y + 0.2 * k], [x - k * 0.4, y - 0.08 * k]]); }
}
/** Blütenpolster in der Felsritze. */
export function cushions(p, v) {
  p.group(); p.add(0, T.MOSS, blob(0, -0.18, 0.62, 0.24, 11, p.rng, 0.2)); p.add(1, T.LEAF_D, blob(0.2, -0.1, 0.4, 0.13, 9, p.rng, 0.2), THIN);
  const tone = [T.WHITE, T.ROOF_B, T.MALL_L][v % 3];
  for (let i = 0; i < 8; i++) p.add(2, tone, blob(any(p, -0.5, 0.45), any(p, -0.36, -0.08), 0.06, 0.05, 6, p.rng, 0));
}
