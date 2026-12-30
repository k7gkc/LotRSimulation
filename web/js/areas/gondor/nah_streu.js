/** Neue Streu-Elemente für den Blick aus der Nähe, Stufe 5 und 6. Jede Zeichnung bleibt unter 625 Punkten. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { outcrop } from "../../hires_masonry.js";
import { r } from "./nah_bausteine.js";

const DIM = fx({ a: 0.55, soft: true });
const five = (p, l, x, y, k, tone, heart = T.GOLD) => { for (let j = 0; j < 5; j++) { const a = (j / 5) * 6.283 + x; p.add(l, tone, oval(x + Math.cos(a) * 0.17 * k, y + Math.sin(a) * 0.14 * k, 0.12 * k, 0.1 * k, 5)); } p.add(l + 1, heart, oval(x, y, 0.07 * k, 0.06 * k, 5)); };
const blades = (p, n, w, h, tones) => { for (let i = 0; i < n; i++) { const x = r(p, -w, w), y = r(p, -0.2, 0.3); line(p, 0, tones[i % tones.length], [[x, y], [x + r(p, -0.4, 0.4), y - h * r(p, 0.6, 1.1)]], 0.13, 0.03); } };

/** Hufspuren: Paare von Halbmonden, im Bogen. */
function hoofs(p) { p.group(); const s = p.rng() < 0.5 ? -1 : 1; for (let i = 0; i < 9; i++) { const x = -3.4 + i * 0.85, y = s * Math.sin(i * 0.35) * 0.6 + (i % 2 ? 0.28 : -0.12); line(p, 0, T.BARK, chaikin([[x + 0.14, y + 0.12], [x - 0.16, y + 0.1], [x - 0.2, y - 0.08], [x + 0.14, y - 0.12]], 1, false), 0.09, 0.07); } }
/** Zwei Lerchen steigen aus dem Gras. */
function larks(p) {
  p.group(); blades(p, 9, 1.6, 0.8, [T.THATCH_D, T.MOSS]);
  for (const [x, y, k, s] of [[-0.6, -2.4, 0.8, 1], [1.3, -3.6, 0.65, -1]]) { const q = (a, b) => [x + a * k * s, y + b * k]; shape(p, 1, T.BARK_L, chaikin([q(-0.9, 0.35), q(-0.3, -0.05), q(0.5, -0.25), q(0.8, -0.1), q(0.4, 0.15), q(-0.3, 0.25)], 1), 0.06); shape(p, 2, T.BARK, chaikin([q(-0.15, -0.02), q(-0.55, -0.55), q(-0.75, -1.15), q(-0.15, -0.85), q(0.3, -0.12)], 1), 0.06); shape(p, 0, T.THATCH_D, chaikin([q(0.1, -0.1), q(0.35, -0.7), q(0.9, -1.05), q(0.7, -0.5), q(0.4, -0.1)], 1), 0.05); p.add(4, T.WHITE_D, oval(...q(0.25, 0.08), 0.16 * k, 0.08 * k, 6)); }
}
/** Steinbrech und Enzian in einer Felsritze. */
function alpine(p, v) {
  p.group(); shape(p, 0, T.STONE, [[-1.6, 0.2], [-1.3, -0.5], [-0.3, -0.75], [0.9, -0.55], [1.7, 0.15]], 0.08); p.add(2, T.STONE_L, [[-1.3, -0.5], [-0.3, -0.75], [0.3, -0.5], [-0.7, -0.25]]);
  for (let i = 0; i < 5; i++) p.add(3, i % 2 ? T.MOSS : T.LEAF_D, blob(-0.9 + i * 0.45, -0.35 + r(p, -0.1, 0.15), 0.3, 0.17, 7, p.rng, 0.25));
  for (let i = 0; i < 4; i++) { const x = -0.8 + i * 0.5, y = -1 - r(p, 0, 0.45); line(p, 3, T.LEAF_D, [[x, -0.4], [x, y]], 0.05); five(p, 4, x, y, 1.15, v % 2 ? T.WHITE : T.ROOF_B); }
}
/** Athelas: lange, schmale Blätter, kleine weiße Blüten; daneben Thymian. */
function athelas(p) {
  p.group(); for (let i = 0; i < 9; i++) { const f = i / 8 - 0.5; line(p, 0, i % 2 ? T.LEAF_M : T.LEAF_D, chaikin([[f * 0.4, 0], [f * 1.9, -0.75], [f * 3, -0.65 - (1 - Math.abs(f)) * 0.5]], 1, false), 0.2, 0.03); }
  for (const f of [-0.5, 0.05, 0.55]) { line(p, 1, T.LEAF_D, [[f * 0.4, -0.1], [f, -1.7]], 0.06); five(p, 2, f, -1.75, 1, T.WHITE); five(p, 2, f + 0.2, -1.4, 0.8, T.WHITE); }
  for (let i = 0; i < 9; i++) p.add(0, i % 2 ? T.MOSS : T.ROOF_R, oval(1.2 + r(p, -0.6, 0.8), r(p, -0.25, 0.25), 0.1, 0.08, 5));
}
/** Bruchstück einer Säule oder eines Frieses, halb eingesunken. */
function fragment(p, v) {
  const L = v % 2 ? T.STONE : T.STONE_L, D = v % 2 ? T.ROCK_M : T.STONE; // verwittert, jedes zweite Stück dunkler
  p.group(); p.add(0, T.SHADOW, oval(0.3, 0.15, 1.9, 0.32, 14));
  if (v % 3 === 0) { shape(p, 1, L, chaikin([[-1.4, 0.1], [-1.5, -0.9], [-1.1, -1.4], [1.1, -1.55], [1.6, -0.8], [1.3, 0.1]], 1), 0.1); shape(p, 3, D, oval(-1.2, -0.65, 0.4, 0.72, 14), 0.08); for (const y of [-1.15, -0.75, -0.35]) line(p, 4, T.HATCH, [[-0.7, y], [1.35, y - 0.08]], 0.07); }
  else if (v % 3 === 1) { shape(p, 1, L, [[-1.6, 0.1], [-1.45, -1], [0.9, -1.35], [1.5, -0.2], [1.3, 0.15]], 0.1); p.add(3, D, [[0.9, -1.35], [1.5, -0.2], [1.3, 0.15], [0.95, 0.12], [1.05, -0.3]]); for (const x of [-1.05, -0.45, 0.15]) line(p, 4, T.ROCK_D, chaikin([[x - 0.2, -0.1], [x - 0.2, -0.7], [x + 0.05, -0.95], [x + 0.28, -0.72], [x + 0.28, -0.12]], 1, false), 0.09); line(p, 4, T.ROCK_D, [[-1.45, -1.0], [0.9, -1.32]], 0.09); }
  else { shape(p, 1, L, [[-1.3, 0.1], [-1.1, -0.5], [-0.9, -0.5], [-0.8, -1.7], [-0.2, -2.1], [0.7, -1.5], [0.8, -0.5], [1, -0.5], [1.2, 0.1]], 0.1); p.add(3, D, [[0.2, -1.8], [0.7, -1.5], [0.8, -0.5], [1, -0.5], [1.2, 0.1], [0.3, 0.1]]); }
  p.add(5, T.MOSS, blob(r(p, -0.8, 0.8), -0.1, 0.8, 0.28, 8, p.rng, 0.35)); p.add(5, T.MOSS, blob(r(p, -0.7, 0.3), -1, 0.45, 0.2, 7, p.rng, 0.35)); blades(p, 14, 1.8, 0.75, [T.LEAF_D, T.MOSS]);
}
/** Schmetterlinge über einer Blume. */
function butterflies(p, v) {
  p.group(); line(p, 0, T.LEAF_D, [[0, 0], [0.1, -1.3]], 0.07); line(p, 0, T.LEAF_M, [[0.05, -0.5], [0.5, -0.8]], 0.15, 0.03); five(p, 1, 0.1, -1.35, 1.4, v % 2 ? T.LAVA_H : T.WHITE); blades(p, 5, 0.8, 0.6, [T.LEAF_D, T.LEAF_M]);
  for (const [x, y, k] of [[-0.9, -2, 1], [1.1, -1.8, 0.85]]) { const t = [T.ROOF_B, T.GOLD, T.WHITE][(v + Math.round(k * 7)) % 3]; for (const s of [-1, 1]) { shape(p, 3, t, chaikin([[x, y], [x + s * 0.18 * k, y - 0.42 * k], [x + s * 0.5 * k, y - 0.36 * k], [x + s * 0.36 * k, y]], 1), 0.04); shape(p, 3, t, chaikin([[x, y], [x + s * 0.34 * k, y + 0.06 * k], [x + s * 0.25 * k, y + 0.3 * k]], 1), 0.04); } line(p, 5, T.INK, [[x, y - 0.2 * k], [x, y + 0.22 * k]], 0.07, 0.04); }
}
/** Reuse aus Weidenruten mit Schwimmer im flachen Wasser. */
function creel(p) {
  p.group(); p.add(0, T.WATER_L, oval(0, 0.15, 2, 0.32, 16), DIM); shape(p, 1, T.THATCH_D, chaikin([[-1.3, 0.1], [-1.4, -0.6], [-0.6, -0.95], [0.7, -0.7], [1.5, -0.2], [1.1, 0.12]], 1), 0.09);
  for (const x of [-0.9, -0.4, 0.1, 0.6]) line(p, 3, T.BARK_D, [[x, -0.85 + Math.abs(x) * 0.2], [x + 0.12, 0.05]], 0.06); for (const y of [-0.55, -0.2]) line(p, 3, T.BARK, [[-1.3, y], [1.1, y + 0.08]], 0.05);
  line(p, 0, T.THATCH, chaikin([[1.4, -0.1], [2.1, 0.1], [2.7, -0.05]], 1, false), 0.07); shape(p, 1, T.ROOF_R, oval(2.8, -0.12, 0.2, 0.18, 8), 0.06); line(p, 4, T.FOAM, [[-1.7, 0.2], [1.4, 0.25]], 0.08, 0.03);
}
/** Spülsaum: Tang, Krebs, Seestern oder Muscheln. */
function tideline(p, v) {
  p.group(); for (let i = 0; i < 6; i++) { const x = -1.8 + i * 0.7; line(p, 0, i % 2 ? T.LEAF_D : T.BARK, chaikin([[x, 0.2], [x + 0.25, -0.05], [x + 0.6, 0.15], [x + 0.9, 0]], 1, false), 0.13, 0.05); }
  if (v % 2) { shape(p, 2, T.ROOF_R, oval(0.2, -0.35, 0.48, 0.3, 12), 0.07); for (const s of [-1, 1]) { for (const a of [0.1, 0.3, 0.5]) line(p, 1, T.ROOF_RD, [[0.2 + s * 0.35, -0.3 + a * 0.4], [0.2 + s * 0.75, -0.35 + a], [0.2 + s * 0.85, -0.1 + a * 0.6]], 0.07); line(p, 1, T.ROOF_RD, [[0.2 + s * 0.4, -0.45], [0.2 + s * 0.8, -0.7]], 0.09); shape(p, 2, T.ROOF_R, oval(0.2 + s * 0.85, -0.82, 0.2, 0.14, 7), 0.05); } }
  else { const star = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283 - 1.57, d = i % 2 ? 0.2 : 0.56; return [-0.3 + Math.cos(a) * d, -0.25 + Math.sin(a) * d * 0.7]; }); shape(p, 2, T.LAVA_H, chaikin(star, 1), 0.06); for (const x of [0.8, 1.4]) shape(p, 2, T.WHITE, chaikin([[x - 0.22, 0], [x, -0.32], [x + 0.22, 0], [x, 0.1]], 1), 0.05); }
}
/** Ork-Abfall: Knochen, Lumpen, ein weggeworfener Stiefel, Asche. */
function orcTrash(p) {
  p.group(); p.add(0, T.ASH, blob(-0.6, 0, 1, 0.3, 9, p.rng, 0.3), DIM);
  for (const [x, y, a] of [[-1.2, 0.1, 0.3], [0.3, 0.3, -0.4]]) { line(p, 1, T.WHITE_D, [[x, y], [x + 0.9, y - a * 0.6]], 0.14); for (const [u, w] of [[x, y - 0.07], [x, y + 0.08], [x + 0.9, y - a * 0.6 - 0.07], [x + 0.9, y - a * 0.6 + 0.08]]) p.add(2, T.WHITE_D, oval(u, w, 0.1, 0.08, 6)); }
  shape(p, 2, T.TOWER_M, chaikin([[0.9, 0.2], [0.85, -0.8], [1.35, -0.85], [1.4, -0.15], [2, 0], [2, 0.22]], 1), 0.08); line(p, 4, T.BARK_L, [[0.95, -0.3], [1.35, -0.35]], 0.08);
  shape(p, 1, T.ROOF_RD, chaikin([[-2, 0.35], [-1.6, -0.1], [-1, 0], [-1.2, 0.4]], 1), 0.06);
}
/** Gespaltene Platte mit Dornbusch, zwischen den Kuppen des Emyn Muil. */
function splitSlab(p, v) {
  const s = v % 2 ? -1 : 1, q = (pts) => pts.map(([x, y]) => [x * s, y]); p.group(); p.add(0, T.SHADOW, oval(0.3, 0.2, 2.6, 0.4, 14));
  shape(p, 1, T.ROCK_M, q([[-2.4, 0.2], [-2.1, -1.1], [-0.9, -1.8], [-0.2, -1.5], [-0.5, 0.2]]), 0.1); shape(p, 1, T.ROCK_M, q([[0.1, 0.2], [0.4, -1.2], [1.4, -1], [2.2, 0.2]]), 0.1);
  p.add(3, T.STONE_L, q([[-2.1, -1.1], [-0.9, -1.8], [-0.6, -1.5], [-1.7, -0.8]])); p.add(3, T.ROCK_D, q([[1, -1.1], [1.4, -1], [2.2, 0.2], [1.3, 0.2]])); line(p, 3, T.INK, q([[-1.5, -1.2], [-1.2, -0.6], [-1.4, 0]]), 0.09, 0.03);
  for (const [a, b] of [[-0.8, -1.2], [-0.2, -1.6], [0.5, -1.4], [0.9, -0.9]]) { line(p, 4, T.BARK_D, chaikin([[0, 0.2], [a * 0.5, b * 0.6], [a, b]], 1, false), 0.1, 0.03); for (const t of [0.5, 0.75, 1]) p.add(5, t < 0.8 ? T.MOSS : T.LEAF_D, oval(a * t + r(p, -0.15, 0.15), b * t, 0.18, 0.12, 6)); }
}
/** Moosiger Stein mit Farn und Wurzel. */
function mossStone(p) {
  p.group(); line(p, 0, T.BARK_D, chaikin([[-2.2, 0.3], [-1.1, -0.15], [0.2, 0.25], [1.9, 0]], 2, false), 0.26, 0.07); shape(p, 1, T.ROCK_M, chaikin([[-1, 0.2], [-0.9, -0.7], [0, -1.15], [0.9, -0.7], [1.1, 0.2]], 1), 0.1); p.add(3, T.MOSS, chaikin([[-0.95, -0.4], [-0.6, -0.95], [0.1, -1.1], [0.7, -0.85], [0.2, -0.55], [-0.4, -0.5]], 1));
  for (const f of [-1, 0.1, 1]) { // Farnwedel mit Mittelrippe
    const m = Array.from({ length: 7 }, (_, i) => [1.4 + f * i * 0.17 + f * i * i * 0.02, 0.25 - i * 0.27 + Math.abs(f) * i * i * 0.025]); line(p, 4, T.LEAF_D, m, 0.07, 0.03);
    for (let i = 1; i < 7; i++) for (const s of [-1, 1]) line(p, 5, s > 0 ? T.LEAF_D : T.LEAF_M, [m[i], [m[i][0] + s * (0.5 - i * 0.06), m[i][1] - 0.2 + s * f * 0.12]], 0.14, 0.03);
  }
}
/** Gämse auf einem Absatz. */
function chamois(p) {
  const s = p.rng() < 0.5 ? -1 : 1, q = (pts) => pts.map(([x, y]) => [x * s + 0.2, y - 2.3]);
  outcrop(p, 0, 0.5, r(p, 5.4, 6.6), 3.3); blades(p, 7, 2.9, 0.6, [T.LEAF_D, T.MOSS]); p.group();
  for (const x of [-0.8, -0.55, 0.55, 0.8]) line(p, 2, T.BARK_D, q([[x, -1.1], [x + 0.05, -0.2]]), 0.18, 0.11); shape(p, 3, T.BARK, chaikin(q([[-1, -1], [-1, -1.7], [0, -1.8], [0.7, -1.9], [1.1, -2.6], [1.6, -2.5], [1.7, -2.2], [1.2, -2], [1, -1.1], [0, -1]]), 1), 0.09);
  p.add(5, T.WHITE_D, q([[1.3, -2.45], [1.65, -2.35], [1.5, -2.15]])); for (const d of [0, 0.16]) line(p, 5, T.INK, chaikin(q([[1.2 + d, -2.6], [1.25 + d, -3.05], [1.05 + d, -3.1]]), 1, false), 0.07, 0.04);
}

export const SCATTER = [
  { id: "gondor-nah-hufspuren", stage: 6, every: 14, scale: 0.55, up: 1.2, half: 3.8, flat: true, shapes: [[3780, 1640, 170, 50]], variants: 8, draw: hoofs },
  { id: "gondor-nah-lerchen", stage: 5, every: 20, scale: 0.55, up: 4.4, half: 2.2, shapes: [[3790, 1645, 180, 60]], variants: 6, draw: larks },
  { id: "gondor-nah-steinbrech", stage: 6, every: 9, scale: 0.55, up: 1.7, half: 1.9, shapes: [[3850, 1800, 170, 24], [3560, 1850, 110, 40]], variants: 8, draw: alpine },
  { id: "gondor-nah-gaemsen", stage: 5, every: 17, scale: 0.62, up: 5.6, half: 3.4, shapes: [[3540, 1822, 110, 14], [3440, 1868, 60, 14], [3700, 1868, 50, 16], [3880, 1806, 120, 16]], variants: 6, draw: chamois },
  { id: "gondor-nah-athelas", stage: 6, every: 7, scale: 0.55, up: 2.1, half: 2, shapes: [[4166, 1840, 26, 100], [4080, 1925, 40, 40]], variants: 8, draw: athelas },
  { id: "gondor-nah-bruchstuecke", stage: 5, every: 7, scale: 0.55, up: 2.2, half: 2.2, shapes: [[4146, 1868, 44, 74], [4010, 1650, 30, 26], [4050, 1625, 34, 30]], variants: 9, draw: fragment },
  { id: "gondor-nah-schmetterlinge", stage: 6, every: 10, scale: 0.5, up: 2.7, half: 1.8, shapes: [[3960, 2010, 130, 50], [4070, 1935, 40, 30]], variants: 9, draw: butterflies },
  { id: "gondor-nah-reusen", stage: 5, every: 8, scale: 0.6, up: 1.1, half: 3, on: "water", shapes: [[3419, 2034, 10, 8], [3464, 2041, 26, 5], [3372, 2061, 22, 6], [3634, 2074, 8, 8], [3606, 2052, 10, 6]], variants: 6, draw: creel },
  { id: "gondor-nah-spuelsaum", apart: true, shore: true, stage: 6, every: 13, scale: 0.5, up: 1.1, half: 2.2, shapes: [[3370, 2046, 190, 26], [3680, 2060, 110, 50]], variants: 8, draw: tideline },
  { id: "gondor-nah-orkabfall", stage: 6, every: 7, scale: 0.55, up: 1.1, half: 2.2, shapes: [[3548, 1556, 46, 34], [4168, 1800, 22, 70]], variants: 6, draw: orcTrash },
  { id: "gondor-nah-spaltplatten", stage: 5, under: true, every: 8, scale: 0.7, up: 2, half: 2.6, shapes: [[4090, 1590, 60, 46]], variants: 10, draw: splitSlab },
  { id: "gondor-nah-moosstein", stage: 5, every: 8, scale: 0.6, up: 1.4, half: 2.3, shapes: [[3650, 1535, 90, 36]], variants: 10, draw: mossStone },
];
