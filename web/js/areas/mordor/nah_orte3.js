/** Runde 3: sechs Orte, die bisher nicht dran waren. Die alte Zeichnung bleibt, darüber kommt, was ab etwa 11x zählt. */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { DETAILS } from "./details.js";
import { HALB, SCHEIN, halme, kies, krug, r } from "./nah_teile.js";
import { prints, southron } from "./wesen.js";

const alt = Object.fromEntries(DETAILS.map((d) => [d.id, d.draw]));
const dazu = (id, mehr, rest) => ({ [id]: { ...rest, draw: (p, v) => { alt[id](p, v); mehr(p); } } });
const zug = (p, l, t, pts, w = 0.14, e = 0.05) => line(p, l, t, chaikin(pts, 2, false), w, e);
/** Krähe am Boden, Schnabel nach s. */
const kraehe = (p, x, y, k, s) => { const at = (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]); p.group(); shape(p, 0, T.TOWER_D, at(chaikin([[-1.5, -0.3], [-0.6, -0.9], [0.3, -1.1], [0.7, -1.4], [1.1, -1.2], [1, -0.8], [0.4, -0.3], [-0.5, -0.2]], 1)), 0.06); p.add(2, T.ASH, at([[1.05, -1.2], [1.55, -1], [1.05, -0.95]])); for (const u of [-0.1, 0.25]) line(p, 0, T.TOWER_M, at([[u, -0.3], [u, 0.1]]), 0.08); };

/** Kriegsmûmak: Hautfalten, Schlamm bis zum Knie, Köcher am Turm, Kette am Zahn, ein Pfeil steckt in der Decke. */
function mumakNah(p) {
  p.group(); for (const [x, y] of [[-5.7, 0], [3.8, 0], [7.3, -0.3]]) p.add(0, T.SAND_D, chaikin([[x - 1.4, y], [x - 1.3, y - 1.4], [x - 0.5, y - 2], [x + 0.3, y - 1.4], [x + 1.2, y - 1.8], [x + 1.4, y]], 1), HALB);
  for (const [x, y] of [[-6.4, -5.4], [-4.8, -5], [3, -5.2], [4.6, -4.6]]) for (let i = 0; i < 3; i++) zug(p, 1, T.HATCH, [[x - 0.5, y + i * 0.5], [x, y + 0.15 + i * 0.5], [x + 0.6, y + i * 0.5]], 0.09, 0.03);
  p.group(); for (const x of [-6, -3, 0.4, 3.6]) { shape(p, 0, T.BARK_L, [[x - 0.26, -16.4], [x + 0.26, -16.5], [x + 0.2, -15], [x - 0.2, -15]], 0.07); for (const u of [-0.14, 0, 0.14]) line(p, 1, T.WHITE_D, [[x + u, -16.4], [x + u * 1.6, -17]], 0.08); } // Köcher
  for (const y of [-12.9, -14.6]) for (let i = 0; i < 8; i++) line(p, 1, T.THATCH_D, [[-6.6 + i * 1.5, y - i * 0.06], [-6.2 + i * 1.5, y + 0.5 - i * 0.06]], 0.08); // Verschnürung
  line(p, 2, T.BARK_L, [[-0.4, -9.2], [-1.6, -11.4]], 0.1); for (const u of [0, 0.25]) line(p, 2, T.WHITE, [[-1.5 + u * 0.4, -11.2 + u], [-1.9 + u * 0.4, -11.4 + u]], 0.09); // Pfeil
  p.group(); for (let i = 0; i < 9; i++) p.add(i % 2, i % 2 ? T.GOLD : T.GOLD_D, oval(lerp(11.6, 13.6, i / 8), -3.6 + Math.sin((i / 8) * 3.14) * 1.1 + i * 0.06, 0.2, 0.15, 7));
  prints(p, [[-19, 2.6], [-14, 2.8], [-9, 3.2]], 0.7, 0.17, T.BARK); kies(p, 0, 1.8, 14, 0.7, 12, [T.SAND, T.STONE, T.SAND_D]); halme(p, 12, 2, 5, 1); halme(p, -13, 1.6, 5, 1);
}
/** Kornzug: ein geplatzter Sack, Krähen darüber, Halme und Stroh in der Spur. */
function kornNah(p) {
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[-3, 4.4], [-3.1, 3.7], [-2.2, 3.5], [-1.5, 3.9], [-1.6, 4.4]], 1), 0.08); for (let i = 0; i < 9; i++) p.add(1, i % 2 ? T.GOLD : T.THATCH, oval(-1.2 + r(p, -0.3, 2.4), 4.3 + r(p, -0.3, 0.4), 0.12, 0.07, 5));
  kraehe(p, 0.4, 5, 0.55, -1); kraehe(p, 2.2, 4.6, 0.5, -1); kraehe(p, -4.6, 4.7, 0.5, 1); p.group(); for (let i = 0; i < 9; i++) { const x = r(p, 10, 24), y = 2.2 + x * 0.05 + r(p, -0.5, 0.8); line(p, 0, T.THATCH, [[x, y], [x + 0.6, y - 0.1]], 0.09, 0.04); }
  halme(p, -15, 4.8, 5, 1.1, T.THATCH_D, 1.4); halme(p, 8, 5, 5, 1, T.THATCH_D, 1.6); kies(p, 0, 2.8, 22, 1, 5, [T.STONE, T.ASH, T.EARTH]);
}
/** Brunnen an der Haradstraße: Wasserkrüge, Spatzen am verschütteten Wasser, Zaumzeug, Fugen im alten Stein. */
function brunnenNah(p) {
  p.group(); for (const y of [0.4, 0.85]) line(p, 0, T.HATCH, [[0.35, y - 0.3], [1.2, y + 0.05], [2, y + 0.12]], 0.08); p.add(0, T.EARTH, oval(3.2, 2.9, 2.2, 0.42, 12), SCHEIN); p.add(1, T.WATER_L, oval(3.4, 2.9, 0.9, 0.15, 10), HALB);
  for (const [x, y, h] of [[-1.1, 1.4, 0.9], [-1.8, 1.7, 1.1], [0.2, 1.8, 0.8]]) krug(p, x, y, h * 0.8, h, T.ROOF_RD, T.BARK);
  p.group(); for (const [x, y] of [[4.6, 3.2], [5.3, 3], [2.2, 3.4]]) { p.add(0, T.BARK, oval(x, y - 0.14, 0.22, 0.13, 7)); p.add(1, T.THATCH_D, oval(x + 0.18, y - 0.27, 0.1, 0.09, 6)); line(p, 0, T.BARK_D, [[x - 0.2, y - 0.15], [x - 0.44, y - 0.24]], 0.08, 0.03); }
  for (const [a, b] of [[[11.6, -2.6], [9.8, 0.4]], [[8, 0.2], [6.9, 1.4]]]) zug(p, 2, T.ROOF_RD, [a, [lerp(a[0], b[0], 0.5), Math.max(a[1], b[1])], b], 0.09, 0.07); prints(p, [[-12, 1.8], [-8, 2], [-4, 1.7]], 0.5, 0.15, T.BARK);
  halme(p, -11, 1.2, 5, 0.9); halme(p, 13, 0.6, 5, 0.9); kies(p, 0, 2.6, 12, 1.4, 16, [T.SAND, T.STONE, T.EARTH]);
}
/** Säule von Umbar: Möwen auf dem Stumpf, Flechten, Splitter der Kugel, abgelegte Asche. */
function saeuleNah(p) {
  p.south(() => {
  p.group(); for (const [x, y, s] of [[-2.9, -8.2, 1], [7.4, -0.5, -1]]) { p.add(0, T.WHITE, chaikin([[x - 0.7 * s, y - 0.1], [x - 0.2 * s, y - 0.5], [x + 0.3 * s, y - 0.7], [x + 0.5 * s, y - 0.5], [x + 0.2 * s, y]], 1)); p.add(1, T.STONE, [[x - 0.8 * s, y - 0.15], [x - 0.2 * s, y - 0.42], [x + 0.1 * s, y - 0.2]]); line(p, 1, T.GOLD_D, [[x + 0.5 * s, y - 0.55], [x + 0.8 * s, y - 0.5]], 0.08, 0.03); }
  for (const [x, y, k] of [[-3.7, -3, 0.5], [-1, -2.4, 0.4], [3, 0.4, 0.5], [8, 1.8, 0.4], [-6.4, 0.2, 0.6]]) p.add(0, T.MOSS, chaikin([[x - k, y], [x - k * 0.2, y - k * 0.5], [x + k, y - k * 0.1], [x + k * 0.3, y + k * 0.4]], 2), HALB);
  });
  p.flat(() => {
  for (let i = 0; i < 11; i++) { const x = r(p, 1.6, 8), y = r(p, 2.8, 3.9), k = r(p, 0.1, 0.24); shape(p, 2, i % 2 ? T.WATER_L : T.STONE_L, [[x - k, y], [x, y - k * 1.6], [x + k, y + k * 0.3]], 0.05); }
  for (let i = 0; i < 4; i++) line(p, 1, T.HATCH, [[-7 + i * 2.4, 1.3 - (i % 2) * 0.1], [-6 + i * 2.4, 1.5]], 0.09, 0.03);
  });  halme(p, -6.6, 1.8, 7, 1.1, T.LEAF_D); halme(p, 5.4, 1.6, 6, 1, T.LEAF_D); halme(p, 9.6, 2.4, 6, 1.1); kies(p, 0, 2.6, 9, 0.8, 12, [T.WHITE_D, T.STONE, T.SAND_D]);
}
/** Araws Rinder: zertretener Boden, Kuhreiher, Fellflocken am Dorn, Fliegen über den Rücken. */
function rinderNah(p) {
  p.group(); for (let i = 0; i < 22; i++) p.add(0, T.BARK, oval(r(p, -17, 17), r(p, 1, 5.6), 0.24, 0.12, 6), HALB); for (const [x, y] of [[-9, 2.6], [6.6, 4.4], [9.6, 3.8]]) { p.add(1, T.WHITE, chaikin([[x - 0.6, y - 0.4], [x, y - 0.8], [x + 0.3, y - 1.4], [x + 0.55, y - 1.4], [x + 0.35, y - 0.6], [x, y - 0.25]], 1)); line(p, 2, T.GOLD_D, [[x + 0.5, y - 1.35], [x + 0.85, y - 1.2]], 0.08, 0.03); line(p, 1, T.TOWER_M, [[x, y - 0.3], [x + 0.03, y + 0.1]], 0.07); }
  for (const [x, y] of [[-12, -4], [3, -5.4], [14, -0.4]]) for (let i = 0; i < 4; i++) p.add(3, T.INK, oval(x + r(p, -1, 1), y + r(p, -0.6, 0.4), 0.06, 0.05, 5)); halme(p, -16, 5.4, 9, 1.4, T.LEAF_D, 1.6); halme(p, 1, 6, 9, 1.3, T.LEAF_D, 1.8); halme(p, 17, 5.2, 7, 1.4, T.LEAF_D); kies(p, 0, 4, 16, 1.6, 8);
}
/** Freie Äcker in Nurn: Vogelscheuche aus Orkhelm, Körbe, Wäsche an der Leine, ein Grenzstein mit Handabdruck. */
function aeckerNah(p) {
  p.group(); line(p, 0, T.BARK_D, [[14, 1.4], [14, -2.6]], 0.24); line(p, 0, T.BARK_D, [[12.6, -1.4], [15.4, -1.6]], 0.2); shape(p, 1, T.STONE, chaikin([[13, -1.7], [12.8, 0.4], [13.6, 0.1], [14.2, 0.6], [15, 0], [15, -1.7]], 1), 0.1); shape(p, 2, T.TOWER_M, chaikin([[13.3, -2.4], [13.4, -3.4], [14, -3.8], [14.7, -3.4], [14.8, -2.4]], 1), 0.1); line(p, 4, T.ROCK_D, [[14, -3.7], [14, -2.5]], 0.12);
  p.group(); line(p, 0, T.THATCH_D, [[11.6, -5], [16, -4.6]], 0.09); for (const [x, t] of [[12.4, T.WHITE_D], [13.6, T.ROOF_BD], [14.8, T.THATCH]]) shape(p, 1, t, [[x - 0.42, -4.9], [x + 0.42, -4.84], [x + 0.36, -3.9], [x - 0.36, -4]], 0.07); line(p, 0, T.BARK, [[16, -2.8], [16, -4.8]], 0.16);
  for (const [x, y] of [[-1.6, -3.4], [-0.6, -3.1]]) { p.group(); shape(p, 0, T.THATCH_D, chaikin([[x - 0.45, y - 0.5], [x - 0.34, y], [x + 0.34, y], [x + 0.45, y - 0.5]], 1), 0.08); for (let i = 0; i < 4; i++) p.add(2, i % 2 ? T.LEAF_L : T.LEAF_M, oval(x - 0.3 + i * 0.2, y - 0.56, 0.17, 0.14, 6)); }
  southron(p, -10.6, 0.4, 0.3, 1, { robe: T.EARTH, scarf: T.WHITE_D }); halme(p, -4, 5.4, 6, 1, T.LEAF_D); halme(p, 16, 3.4, 7, 1.1, T.LEAF_D); kies(p, 0, 4.8, 14, 0.7, 9);
}
export const REDRAW3 = {
  ...dazu("mordor-mumak", mumakNah), ...dazu("mordor-kornzug", kornNah, { scale: 1.15 }), ...dazu("mordor-brunnen", brunnenNah),
  ...dazu("mordor-saeule-umbar", saeuleNah), ...dazu("mordor-araws-rinder", rinderNah), ...dazu("mordor-freie-aecker", aeckerNah),
};
