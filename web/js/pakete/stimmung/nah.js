/**
 * Kleines für den Blick aus der Nähe (Paket Stimmung, Stufe 5 ab 11x): Zäune, Wegsteine, Feuerstellen, kleine Tiere, Spuren.
 * Maß: 1 Einheit ist etwa ein halber Schritt, ein Fuchs ist 3 Einheiten lang. scale in index.js bringt das auf die Karte.
 */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, rect, shape, smoke } from "../../hires_kit.js";
import { bird } from "../../hires_figures.js";
import { prints } from "../../areas/mordor/wesen.js";
import { any, blade, patch, r, side, spread, stone } from "./boden.js";

// ---------------------------------------------------------------------------------------------- Menschenwerk
/** Alter Weidezaun, ein Feld ist umgefallen. */
export function pasture(p) {
  const s = side(p), xs = [-5, -2.5, 0, 2.5, 5].map((x) => x * s), gap = Math.floor(p.rng() * 4), yy = (x) => x * 0.06; p.group();
  xs.forEach((x, i) => {
    const l = r(p, -0.18, 0.18), h = r(p, 2, 2.4);
    if (i < 4) for (const f of [0.45, 0.85]) { const drop = i === gap && f > 0.6 ? 1.5 : 0; line(p, 0, T.INK, [[x, yy(x) - h * f], [xs[i + 1], yy(xs[i + 1]) - h * f + drop]], 0.32, 0.3); line(p, 1, T.BARK_L, [[x, yy(x) - h * f], [xs[i + 1], yy(xs[i + 1]) - h * f + drop]], 0.2, 0.18); }
    shape(p, 2, T.BARK, [[x - 0.2, yy(x) + 0.1], [x - 0.18 + l, yy(x) - h], [x + 0.18 + l, yy(x) - h - 0.12], [x + 0.2, yy(x) + 0.1]], 0.11);
    for (let j = 0; j < 3; j++) blade(p, 5, x + r(p, -0.5, 0.5), yy(x) + 0.2, r(p, -0.2, 0.2), r(p, 0.5, 1.1), T.LEAF_D);
  });
}
/** Trockenmauer aus Feldsteinen. */
export function dryWall(p) {
  p.group(); p.add(0, T.SHADOW, oval(0.3, 0.2, 5.4, 0.5, 12));
  for (let row = 0; row < 3; row++) for (let x = -4.8 + row * 0.35; x < 4.6 - row * 0.3; ) {
    const w = r(p, 0.8, 1.5); if (row < 2 || p.rng() < 0.8) shape(p, row * 2 + 1, any(p, [T.STONE, T.STONE_L, T.ROCK_M]), chaikin([[x, -row * 0.62], [x, -row * 0.62 - 0.62], [x + w - 0.06, -row * 0.62 - 0.66], [x + w - 0.06, -row * 0.62]], 1), 0.09); x += w;
  }
  for (let i = 0; i < 3; i++) p.add(8, T.MOSS, oval(r(p, -4, 4), -r(p, 1.2, 1.9), 0.6, 0.18, 8));
}
/** Wegstein mit eingeritzten Strichen. */
export function milestone(p, tone = T.STONE_L) {
  const l = r(p, -0.35, 0.35), h = r(p, 2.6, 3.4), q = (x, y) => [x - y * l * 0.3, y]; p.group(); p.add(0, T.SHADOW, oval(0.5, 0.1, 1.5, 0.3, 9));
  shape(p, 1, tone, chaikin([q(-0.8, 0.1), q(-0.72, -h * 0.8), q(-0.1, -h), q(0.6, -h * 0.85), q(0.8, 0.1)], 1), 0.13); p.add(3, T.ROCK_D, [q(0.25, -h * 0.94), q(0.6, -h * 0.82), q(0.78, 0.05), q(0.3, 0.05)]);
  for (let i = 0; i < 3; i++) line(p, 4, T.INK, [q(-0.45, -h * 0.7 + i * 0.45), q(0.1, -h * 0.72 + i * 0.45)], 0.1);
  for (let i = 0; i < 8; i++) blade(p, 5, r(p, -1.4, 1.4), 0.25, r(p, -0.2, 0.2), r(p, 0.4, 1), T.LEAF_D);
}
/** Viehtränke aus einem ausgehöhlten Stamm. */
export function trough(p) {
  p.group(); p.add(0, T.SHADOW, oval(0.4, 0.2, 2.9, 0.4, 10));
  for (const x of [-1.6, 1.6]) shape(p, 0, T.BARK_D, rect(x - 0.25, -0.5, x + 0.25, 0.15), 0.1);
  shape(p, 1, T.BARK, [[-2.4, -1.4], [2.4, -1.4], [2.1, -0.35], [-2.1, -0.35]], 0.13); p.add(3, T.BARK_D, [[-2.2, -0.75], [2.2, -0.75], [2.1, -0.35], [-2.1, -0.35]]);
  shape(p, 3, T.WATER, oval(0, -1.4, 2.2, 0.32, 14), 0.12); line(p, 5, T.WATER_L, [[-1.3, -1.45], [0.4, -1.48]], 0.1, 0.03);
}
/** Kalte oder noch glimmende Feuerstelle. */
export function campfire(p, lit = p.rng() < 0.4) {
  patch(p, 0, 0, 2.6, 0.9, T.ASH); p.group();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, x = Math.cos(a) * 1.5, y = Math.sin(a) * 0.58; shape(p, y > 0 ? 6 : 1, i % 2 ? T.STONE : T.ROCK_M, oval(x, y - 0.12, 0.34, 0.26, 7), 0.09); }
  for (const s of [-1, 1]) line(p, 3, T.BARK_D, [[s * 0.95, 0.15], [-s * 0.5, -0.35]], 0.32, 0.22);
  if (lit) { p.add(4, T.LAVA, chaikin([[-0.45, 0], [-0.4, -0.7], [0, -1.6], [0.4, -0.7], [0.45, 0]], 1)); p.add(5, T.LAVA_H, chaikin([[-0.22, 0], [-0.16, -0.5], [0.04, -1], [0.22, -0.4], [0.2, 0]], 1)); smoke(p, 0.1, -1.7, 0.55); }
  if (p.rng() < 0.6) { const s = side(p); p.group(); line(p, 0, T.INK, [[s * 2.6, 0.6], [s * 4.8, 0.3]], 0.8, 0.7); line(p, 1, T.BARK_L, [[s * 2.6, 0.6], [s * 4.8, 0.3]], 0.6, 0.5); }
}
/** Korb und Hacke am Feldrain. */
export function basket(p) {
  const s = side(p); p.group(); p.add(0, T.SHADOW, oval(0.3, 0.1, 1.6, 0.3, 9)); shape(p, 1, T.THATCH_D, [[-1, -1.2], [1, -1.2], [0.75, 0.1], [-0.75, 0.1]], 0.12);
  for (const y of [-0.8, -0.4]) line(p, 3, T.HATCH, [[-0.92, y], [0.92, y]], 0.1);
  for (const [x, y] of [[-0.5, -1.35], [0.1, -1.5], [0.6, -1.3]]) shape(p, 2, any(p, [T.ROOF_R, T.LEAF_L, T.GOLD]), oval(x, y, 0.38, 0.34, 8), 0.08);
  line(p, 0, T.BARK_L, [[s * 1.6, 0.4], [s * 3.6, -0.5]], 0.18, 0.16); line(p, 1, T.STONE, [[s * 3.4, -0.9], [s * 3.8, -0.1]], 0.3, 0.2);
}
/** Bienenkörbe auf einem Brett. */
export function beehives(p) {
  p.group(); p.add(0, T.SHADOW, oval(0.4, 0.2, 3.2, 0.4, 10)); shape(p, 0, T.BARK_L, rect(-3, -0.7, 3, -0.4), 0.1); for (const x of [-2.5, 2.5]) shape(p, 0, T.BARK, rect(x - 0.18, -0.4, x + 0.18, 0.15), 0.08);
  for (const x of [-1.9, 0, 1.9]) { const h = r(p, 1.5, 1.9); shape(p, 1, T.THATCH, chaikin([[x - 0.8, -0.7], [x - 0.75, -0.7 - h * 0.6], [x, -0.7 - h], [x + 0.75, -0.7 - h * 0.6], [x + 0.8, -0.7]], 1), 0.11); p.add(3, T.THATCH_D, chaikin([[x + 0.1, -0.7 - h * 0.95], [x + 0.7, -0.7 - h * 0.6], [x + 0.76, -0.72], [x + 0.3, -0.72]], 1)); for (const f of [0.3, 0.55, 0.8]) line(p, 4, T.HATCH, [[x - 0.7 * (1.1 - f * 0.6), -0.7 - h * f], [x + 0.7 * (1.1 - f * 0.6), -0.7 - h * f]], 0.07); p.add(5, T.INK, oval(x, -0.92, 0.17, 0.13, 7)); }
}
/** Angefangener Holzstoß mit Axt im Hackklotz. */
export function chopping(p) {
  const s = side(p); p.group(); p.add(0, T.SHADOW, oval(0.3, 0.2, 3.4, 0.45, 10));
  shape(p, 1, T.BARK, rect(-0.8, -1.2, 0.8, 0.1), 0.12); shape(p, 3, T.THATCH, oval(0, -1.2, 0.8, 0.3, 11), 0.1); line(p, 5, T.BARK_L, [[0.1, -1.4], [s * 1.5, -3]], 0.22, 0.16); p.add(5, T.STONE, [[-0.4, -1.75], [0.5, -1.95], [0.35, -1.2], [-0.2, -1.2]]);
  for (let i = 0; i < 5; i++) { const x = -s * (1.7 + (i % 3) * 0.75), y = 0.05 - Math.floor(i / 3) * 0.6; shape(p, 1, T.BARK_L, oval(x, y - 0.3, 0.34, 0.3, 8), 0.09); }
}

// ---------------------------------------------------------------------------------------------- Tiere
const placed = (x, y, k, s) => (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]);
/** Hase im Gras, mal aufgerichtet, mal geduckt. */
export function hare(p, x = 0, y = 0, k = 1, tone = T.BARK_L) {
  const s = side(p), up = p.rng() < 0.5, at = placed(x, y, k, s); p.group(); p.add(0, T.SHADOW, oval(x + 0.2, y + 0.05, 1.2 * k, 0.2 * k, 8));
  shape(p, 1, tone, at(chaikin(up ? [[-1, 0], [-1.1, -0.9], [-0.5, -1.7], [0.2, -2.2], [0.75, -2.3], [1, -1.85], [0.6, -1.4], [0.55, -0.6], [0.6, 0]] : [[-1.3, 0], [-1.35, -0.7], [-0.6, -1.25], [0.4, -1.15], [1, -1.4], [1.5, -1.05], [1.2, -0.6], [0.9, 0]], 1)), 0.1);
  const [ex, ey] = up ? [0.4, -2.2] : [0.85, -1.3]; for (const d of [0, -0.3]) line(p, 2, tone, at([[ex + d, ey + 0.1], [ex + d - 0.35, ey - 0.4], [ex + d - 0.75, ey - 0.75]]), 0.34 * k, 0.1 * k);
  p.add(3, T.WHITE, at(oval(up ? -1.1 : -1.35, -0.35, 0.24, 0.22, 7)));
  for (let i = 0; i < 6; i++) blade(p, 4, x + r(p, -1.8, 1.8), y + 0.25, r(p, -0.2, 0.2), r(p, 0.4, 0.9), T.LEAF_D);
}
/** Fuchs, schnürend. tone ändert ihn zum Wolf. */
export function fox(p, x = 0, y = 0, k = 1, tone = T.ROOF_R, chest = T.WHITE) {
  const s = side(p), at = placed(x, y, k, s); p.group(); p.add(0, T.SHADOW, oval(x + 0.2, y + 0.05, 2.2 * k, 0.24 * k, 9));
  for (const [a, b] of [[-1.1, -1.3], [-0.6, -0.4], [0.9, 1.3], [1.2, 0.7]]) line(p, 0, T.BARK_D, at([[a, -1.1], [b, 0]]), 0.26 * k, 0.16 * k);
  shape(p, 1, tone, at(chaikin([[-1.5, -0.9], [-1.5, -1.6], [0.2, -1.6], [1.2, -1.9], [1.6, -2.2], [2.1, -2], [2.7, -1.45], [2, -1.35], [1.4, -0.95], [0.2, -0.95]], 1)), 0.1);
  shape(p, 1, tone, at(chaikin([[-1.4, -1.5], [-2.4, -1.4], [-3.5, -0.7], [-2.6, -0.65], [-1.5, -1]], 1)), 0.1); p.add(3, chest, at([[-3, -0.95], [-3.5, -0.7], [-2.9, -0.68]])); p.add(3, chest, at([[2.05, -1.4], [1.5, -1], [1.2, -1], [1.7, -1.5]]));
  for (const d of [0, 0.35]) p.add(3, d ? T.BARK_D : tone, at([[1.4 + d, -2.05], [1.4 + d, -2.65], [1.8 + d, -2.1]]));
}
export const wolf = (p) => fox(p, 0, 0, 1.35, T.ROCK_D, T.ROCK_M);
/** Krähen auf dem Boden, um etwas versammelt. */
export function crows(p, tone = T.TOWER_D) {
  const n = 2 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) bird(p, lerp(-3, 3, n > 1 ? i / (n - 1) : 0.5) + r(p, -0.5, 0.5), r(p, -0.5, 0.6), r(p, 0.24, 0.3), i < n / 2 ? 1 : -1, tone);
}
/** Schaf- oder Ziegenbock, Dachs: rundlich, dicht am Boden. */
export function badger(p) {
  const s = side(p), at = placed(0, 0, 1, s); p.group(); p.add(0, T.SHADOW, oval(0.2, 0.05, 2, 0.25, 9));
  for (const a of [-1, 0.7]) line(p, 0, T.TOWER_D, at([[a, -0.6], [a + 0.1, 0]]), 0.4);
  shape(p, 1, T.ROCK_D, at(chaikin([[-1.9, -0.4], [-1.6, -1.2], [-0.2, -1.5], [1, -1.25], [1.7, -1], [2.4, -0.5], [1.6, -0.3], [0, -0.25]], 1)), 0.1); p.add(3, T.WHITE, at([[1.1, -1.15], [1.75, -0.98], [2.35, -0.52], [1.8, -0.62], [1.2, -0.8]])); line(p, 4, T.INK, at([[1.1, -0.98], [2.1, -0.66]]), 0.16, 0.08);
}
/** Eidechse auf einem warmen Stein. */
export function lizard(p) {
  stone(p, 0, 0, 3.4, 1.4, { l: T.SAND, m: T.SAND_D, d: T.BARK_L }); const s = side(p); p.group();
  line(p, 0, T.LEAF_D, chaikin([[-1.5 * s, -0.75], [-0.5 * s, -1.15], [0.4 * s, -1.2], [1 * s, -1.4]], 1, false), 0.1, 0.34); for (const x of [-0.1, 0.6]) line(p, 0, T.LEAF_D, [[x * s, -1.2], [x * s + 0.35, -0.85]], 0.12, 0.06);
}
/** Schnecken, Käfer, Frösche wären zu klein: Ameisenhügel mit Straße. */
export function anthill(p) { p.group(); p.add(0, T.SHADOW, oval(0.4, 0.1, 2, 0.35, 9)); shape(p, 1, T.EARTH, chaikin([[-1.8, 0.1], [-1, -1.1], [0, -1.6], [1.1, -1], [1.8, 0.1]], 1), 0.11); p.add(3, T.BARK, chaikin([[0.1, -1.5], [1.1, -1], [1.7, 0], [0.5, 0]], 1)); for (let i = 0; i < 14; i++) line(p, 4, T.BARK_D, [[r(p, -1.2, 1.2), -r(p, 0.1, 1)], [r(p, -1.2, 1.2), -r(p, 0.1, 1)]].map(([x, y], j, a) => (j ? [a[0][0] + 0.35, a[0][1] - 0.15] : [x, y])), 0.07); }
/** Eule auf einem Pfahl. */
export function owlPost(p) { p.group(); line(p, 0, T.INK, [[0, 0.1], [0.1, -2.6]], 0.6, 0.5); line(p, 1, T.BARK, [[0, 0.1], [0.1, -2.6]], 0.4, 0.34); shape(p, 2, T.THATCH_D, chaikin([[-0.45, -2.6], [-0.6, -3.6], [-0.3, -4.4], [0.4, -4.4], [0.7, -3.6], [0.5, -2.6]], 1), 0.1); p.add(4, T.WHITE_D, chaikin([[-0.25, -2.8], [-0.35, -3.5], [0.35, -3.5], [0.3, -2.8]], 1)); p.add(4, T.BARK_D, chaikin([[0.3, -4.2], [0.7, -3.6], [0.5, -2.7], [0.35, -3.4]], 1)); for (let i = 0; i < 6; i++) blade(p, 5, r(p, -1.2, 1.2), 0.2, r(p, -0.2, 0.2), r(p, 0.5, 1), T.LEAF_D); }

// ---------------------------------------------------------------------------------------------- Spuren und Reste
const track = (p) => { const s = side(p); return [[-5 * s, r(p, -0.8, 0.8)], [-1.6 * s, r(p, -0.8, 0.8)], [1.8 * s, r(p, -0.8, 0.8)], [5 * s, r(p, -0.8, 0.8)]]; };
/** Fährte im Boden oder Schnee. */
export const tracks = (p, tone = T.BARK_D, size = 0.42) => prints(p, track(p), size * 2.4, size, tone);
/** Pfütze mit Himmel darin. */
export function puddle(p, tone = T.WATER) { const w = r(p, 1.6, 2.8); patch(p, 0, 0, w * 1.4, w * 0.5, T.EARTH); p.group(); shape(p, 0, tone, chaikin(oval(0, 0, w, w * 0.27, 9).map(([x, y]) => [x * r(p, 0.8, 1.1), y]), 2), 0.09); line(p, 2, T.WATER_L, [[-w * 0.5, -0.1], [w * 0.2, -0.14]], 0.12, 0.03); for (let i = 0; i < 6; i++) blade(p, 3, side(p) * w * r(p, 0.85, 1.1), r(p, -0.1, 0.4), r(p, -0.2, 0.2), r(p, 0.5, 1.1), T.LEAF_D); }
/** Pilze unter Laub. */
export function mushrooms(p, cap = T.BARK_L) { p.group(); for (const [x, y] of spread(p, 5, 1.8, 0.5)) { const h = r(p, 0.6, 1.2); line(p, 0, T.WHITE, [[x, y], [x, y - h * 0.7]], 0.28, 0.22); shape(p, 1, cap, chaikin([[x - h * 0.55, y - h * 0.6], [x - h * 0.3, y - h], [x + h * 0.3, y - h], [x + h * 0.55, y - h * 0.6]], 1), 0.09); } for (let i = 0; i < 7; i++) p.add(3, any(p, [T.THATCH_D, T.BARK, T.MOSS]), oval(r(p, -2.4, 2.4), r(p, 0.2, 0.8), 0.32, 0.14, 6)); }
/** Wildblumen aus der Nähe: eine Art je Fleck, dünne Stiele, die Köpfe nicken nach allen Seiten. */
export function posy(p, tones) {
  const tone = any(p, tones), lean = r(p, -0.3, 0.5); p.group();
  for (let i = 0; i < 9; i++) blade(p, 0, r(p, -2.4, 2.4), r(p, -0.3, 0.7), r(p, -0.5, 0.6), r(p, 0.6, 1.5), i % 2 ? T.LEAF_D : T.LEAF_M, 0.12);
  for (const [x, y] of spread(p, 11, 2.3, 0.6)) {
    const h = r(p, 0.8, 2.1), dx = lean + r(p, -0.35, 0.35), a0 = r(p, -0.6, 0.6), q = r(p, 0.13, 0.2); blade(p, 1, x, y, dx, h, T.LEAF_D, 0.08);
    for (const a of [-1.1, -0.4, 0.3, 1]) line(p, 2, tone, [[x + dx, y - h], [x + dx + Math.sin(a + a0) * q * 1.7, y - h - Math.cos(a + a0) * q * 1.5]], q * 0.9, 0.04);
  }
}
/** Pfeile im Boden und ein zersplitterter Bogen. */
export function arrows(p) { p.group(); for (let i = 0; i < 4; i++) { const x = r(p, -2.6, 2.6), y = r(p, -0.4, 0.6), a = r(p, -0.7, 0.7), h = r(p, 1.6, 2.4); line(p, i, T.BARK_L, [[x, y], [x + a, y - h]], 0.14); p.add(i, any(p, [T.WHITE_D, T.TOWER_D, T.ROOF_RD]), [[x + a - 0.2, y - h - 0.1], [x + a * 0.8 - 0.16, y - h * 0.76], [x + a * 0.8 + 0.18, y - h * 0.76], [x + a + 0.22, y - h - 0.1]]); } 
  const s = side(p), at = placed(r(p, -0.6, 0.6), 1.1, 1, s); // zwei Hälften, die nur noch die Sehne hält
  line(p, 5, T.BARK, at(chaikin([[-2.6, 0.1], [-1.7, -0.5], [-0.5, -0.35]], 1, false)), 0.08, 0.26); line(p, 5, T.BARK, at(chaikin([[0, 0.1], [0.9, 0.35], [2.1, -0.15]], 1, false)), 0.26, 0.08); line(p, 6, T.WHITE_D, at([[-2.6, 0.1], [-0.9, 0.35], [2.1, -0.15]]), 0.05, 0.05);
  for (let i = 0; i < 9; i++) blade(p, 6, r(p, -2.8, 2.8), r(p, 0.4, 1.2), r(p, -0.25, 0.25), r(p, 0.4, 0.9), T.LEAF_D);
}
/** Schädel im Gras oder in der Asche. */
export function skull(p, grass = T.THATCH_D) { const s = side(p), at = placed(0, 0, 1, s); p.group(); p.add(0, T.SHADOW, oval(0.3, 0.1, 1.3, 0.25, 9)); shape(p, 1, T.WHITE_D, at(chaikin([[-0.9, -0.3], [-0.9, -1.1], [-0.2, -1.6], [0.6, -1.4], [0.9, -0.8], [0.75, -0.3], [0.7, 0.1], [-0.1, 0.1], [-0.2, -0.2]], 1)), 0.11); p.add(3, T.INK, at(oval(0.35, -0.8, 0.22, 0.24, 8))); p.add(3, T.INK, at([[0.72, -0.62], [0.86, -0.4], [0.64, -0.4]])); for (const x of [0.05, 0.28, 0.5]) line(p, 3, T.INK, at([[x, -0.2], [x, 0.08]]), 0.08); for (let i = 0; i < 9; i++) blade(p, 4, r(p, -1.9, 1.9), 0.3, r(p, -0.3, 0.3), r(p, 0.5, 1.3), grass); }
/** Netz im Unterholz, nah genug, um die Fäden zu sehen. */
export function web(p) {
  const s = side(p), c = [s * 0.2, -1.9], pegs = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.28 + 0.2; return [c[0] + Math.cos(a) * r(p, 1.9, 2.5), Math.min(0.1, c[1] + Math.sin(a) * 1.9)]; }); p.group();
  for (const [x, l] of [[-2.7, -0.3], [2.6, 0.4]]) { line(p, 0, T.BARK_D, chaikin([[x, 0.2], [x + l, -2.2], [x - l * 0.5, -4.4]], 1, false), 0.42, 0.08); line(p, 0, T.BARK_D, [[x + l, -2.4], [x + l * 4, -3.6]], 0.2, 0.04); }
  for (const q of pegs) line(p, 1, T.WHITE_D, [c, q], 0.06, 0.06); for (const f of [0.3, 0.55, 0.8]) line(p, 1, T.WHITE, [...pegs, pegs[0]].map(([x, y]) => [lerp(c[0], x, f), lerp(c[1], y, f)]), 0.055);
}
/** Glut und verbrannte Erde. */
export function embers(p) { patch(p, 0, 0, 3, 0.9, T.MORD_D); p.group(); for (let i = 0; i < 9; i++) { const x = r(p, -2.4, 2.4), y = r(p, -0.5, 0.5), q = r(p, 0.14, 0.34); shape(p, 0, T.MORD_M, oval(x, y, q * 1.4, q, 6), 0.06); if (p.rng() < 0.5) p.add(2, p.rng() < 0.5 ? T.LAVA : T.LAVA_H, oval(x, y, q * 0.6, q * 0.4, 6)); } }
/** Schwarzer Schlamm, in dem Blasen stehen. */
export function mire(p) { p.group(); shape(p, 0, T.MIRK_D, chaikin(oval(0, 0, 2.6, 0.8, 9).map(([x, y]) => [x * r(p, 0.8, 1.1), y * r(p, 0.8, 1.1)]), 2), 0.11); for (let i = 0; i < 4; i++) { const x = r(p, -1.7, 1.7), q = r(p, 0.14, 0.3); shape(p, 2, T.MIRK_M, oval(x, r(p, -0.3, 0.3), q, q * 0.8, 8), 0.06); } for (let i = 0; i < 8; i++) blade(p, 3, r(p, -2.8, 2.8), r(p, 0.3, 0.8), r(p, -0.3, 0.3), r(p, 0.4, 1.2), T.MOSS); }
/** Muscheln, Tang und ein Stück Treibholz. */
export function shells(p) { p.group(); line(p, 0, T.INK, [[-2.4, 0.2], [0.6, -0.3]], 0.52, 0.3); line(p, 1, T.BARK_L, [[-2.4, 0.2], [0.6, -0.3]], 0.34, 0.16); for (let i = 0; i < 5; i++) { const x = r(p, -2.4, 2.6), y = r(p, 0.2, 0.9); shape(p, 2, any(p, [T.WHITE, T.SAND, T.WHITE_D]), [[x - 0.32, y], [x - 0.2, y - 0.3], [x + 0.2, y - 0.3], [x + 0.32, y], [x, y + 0.12]], 0.06); } line(p, 2, T.LEAF_D, chaikin([[1, 0.4], [1.8, 0], [2.6, 0.5], [3.2, 0.2]], 1, false), 0.26, 0.08); }
/** Eisige Gräser mit Reif. */
export function rime(p) { patch(p, 0, 0, 3, 0.9, T.SNOW); p.group(); for (let i = 0; i < 16; i++) blade(p, i % 2, r(p, -2.3, 2.3), r(p, -0.4, 0.5), r(p, -0.4, 0.6), r(p, 0.7, 1.6), i % 3 ? T.SNOW_S : T.THATCH_D); }
