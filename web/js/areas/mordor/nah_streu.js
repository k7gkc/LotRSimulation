/** Kleines, das überall liegen und wachsen kann: Streu-Elemente des Bereichs für Stufe 5 und 6. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { HALB, fels, halme, kies, r, reif, werkzeug } from "./nah_teile.js";
import { talufer } from "./nah_tal.js";
import { tube } from "./wesen.js";

/** Vor Haradhöfen: Scherben, Dattelkerne, ein Korb, ein gestürzter Krug, ein Mahlstein. */
function hofrest(p, v) {
  const s = v % 2 ? 1 : -1, f = v % 4;
  p.add(0, T.SAND_D, oval(0, 0.2, 3.6, 1, 12), HALB);
  if (f === 0) { for (const [x, y, a] of [[-2, 0.2, 0.3], [-0.4, 0.5, 1.2], [1, 0, 2], [2.2, 0.6, 0.8]]) { shape(p, 1, x < 0 ? T.ROOF_RD : T.EARTH, [[x - 0.6, y], [x - 0.2, y - 0.7 * Math.cos(a * 0.4)], [x + 0.6, y - 0.4], [x + 0.4, y + 0.2]], 0.09); line(p, 3, T.SAND, [[x - 0.4, y - 0.1], [x + 0.4, y - 0.25]], 0.13, 0.08); } }
  else if (f === 1) { shape(p, 1, T.THATCH_D, chaikin([[-1.6, 0.4], [-1.9, -0.9], [1.7, -0.9], [1.4, 0.4]], 1), 0.12); for (let i = 0; i < 4; i++) line(p, 3, T.BARK, [[-1.5 + i, -0.8], [-1.3 + i * 0.88, 0.3]], 0.12); line(p, 3, T.THATCH, [[-1.7, -0.45], [1.6, -0.45]], 0.16); for (let i = 0; i < 6; i++) p.add(4, i % 2 ? T.BARK : T.EARTH, oval(-1.2 + i * 0.48, -1 - (i % 3) * 0.16, 0.34, 0.24, 7)); for (let i = 0; i < 4; i++) p.add(1, T.BARK, oval(2 + r(p, 0, 1.4), r(p, 0, 0.7), 0.2, 0.11, 6)); }
  else if (f === 2) { shape(p, 1, T.ROOF_RD, chaikin([[-1.8 * s, 0.5], [-2 * s, -0.7], [-0.4 * s, -1.2], [0.8 * s, -0.7], [1.6 * s, -0.8], [1.6 * s, 0.1], [0.7 * s, 0.2], [-0.4 * s, 0.7]], 1), 0.13); p.add(3, T.BARK, oval(1.55 * s, -0.35, 0.17, 0.4, 8)); p.add(3, T.BARK, [[-1.9 * s, 0.3], [0.6 * s, 0.1], [-0.4 * s, 0.65]]); p.add(1, T.EARTH, chaikin([[1.7 * s, 0], [3.4 * s, 0.1], [3 * s, 0.6], [1.9 * s, 0.4]], 1), HALB); }
  else { shape(p, 1, T.STONE, chaikin([[-2.2, 0.4], [-2, -0.3], [0, -0.6], [2, -0.3], [2.2, 0.4], [0, 0.8]], 1), 0.13); p.add(3, T.SAND, oval(0, 0, 1.4, 0.28, 11)); shape(p, 4, T.STONE_L, oval(0.3 * s, -0.4, 0.7, 0.36, 10), 0.1); for (let i = 0; i < 5; i++) p.add(3, T.THATCH, oval(r(p, -1.2, 1.2), r(p, -0.1, 0.2), 0.12, 0.07, 5)); }
}
/** Unter dem heißen Stein: Skorpion, Eidechse, Schlangenspur. */
function steingast(p, v) {
  const f = v % 3, s = v % 2 ? 1 : -1; fels(p, -1.6 * s, 0.2, 3, 1.7, T.EARTH, T.BARK, T.SAND); p.group();
  if (f === 0) { const x = 1.7 * s; for (let i = 0; i < 4; i++) for (const t of [-1, 1]) line(p, 0, T.BARK_D, [[x - 0.35 + i * 0.24, 0.5], [x - 0.45 + i * 0.27, 0.5 + t * 0.32], [x - 0.6 + i * 0.35, 0.5 + t * 0.5]], 0.1, 0.05); shape(p, 1, T.BARK_D, tube([[x - 0.8, 0.5, 0.3], [x, 0.5, 0.42], [x + 0.6, 0.5, 0.26]], 1), 0); line(p, 2, T.BARK_D, chaikin([[x + 0.5, 0.5], [x + 1.1, 0.3], [x + 1.2, -0.3], [x + 0.7, -0.6]], 2, false), 0.2, 0.08); for (const t of [-1, 1]) line(p, 1, T.BARK_D, [[x - 0.7, 0.5 + t * 0.1], [x - 1.1, 0.5 + t * 0.42], [x - 1.5, 0.5 + t * 0.2]], 0.13, 0.19); }
  else if (f === 1) { const y = -1.55, x = -1.5 * s; for (const [u, w] of [[-0.4, -0.35], [0.5, -0.3]]) line(p, 0, T.THATCH_D, [[x + u, y], [x + u * 1.7, y - w]], 0.14, 0.08); line(p, 1, T.THATCH_D, chaikin([[x + 0.7 * s, y - 0.25], [x, y - 0.2], [x - 0.8 * s, y + 0.05], [x - 1.6 * s, y + 0.6], [x - 1.5 * s, y + 1.2]], 2, false), 0.38, 0.05); p.add(2, T.THATCH_D, [[x + 0.5 * s, y - 0.45], [x + 1.3 * s, y - 0.4], [x + 0.6 * s, y - 0.05]]); line(p, 3, T.BARK, [[x + 0.4 * s, y - 0.3], [x - 0.7 * s, y - 0.05]], 0.1, 0.05); }
  else { line(p, 0, T.EARTH, chaikin([[0.4 * s, 0.6], [1.2 * s, 0.1], [2 * s, 0.9], [2.9 * s, 0.3], [3.7 * s, 1], [4.6 * s, 0.5]], 2, false), 0.24, 0.12, HALB); kies(p, 1.8 * s, 0.4, 1.6, 0.4, 4, [T.SAND, T.EARTH]); }
}
/** Dornpolster, Kameldorn, wilde Koloquinte. */
function wuestengruen(p, v) {
  const f = v % 3; p.add(0, T.SHADOW, oval(0.4, 0.1, 2.4, 0.4, 10));
  if (f === 0) { for (let i = 0; i < 13; i++) { const a = 0.25 + (i / 12) * 2.65, l = r(p, 1.3, 2.1); line(p, 1 + (i % 2), i % 3 ? T.LEAF_D : T.THATCH_D, [[Math.cos(a) * 0.3, 0], [Math.cos(a) * l * 0.7, -Math.sin(a) * l * 0.62], [Math.cos(a) * l * 1.1, -Math.sin(a) * l * 0.8]], 0.2, 0.05); } }
  else if (f === 1) { for (let i = 0; i < 22; i++) { const a = 0.15 + p.rng() * 2.85, l = r(p, 0.7, 1.7), x = Math.cos(a) * l, y = -Math.sin(a) * l * 0.62; p.add(1 + (i % 2), i % 4 === 0 ? T.THATCH : i % 2 ? T.LEAF_D : T.LEAF_M, chaikin([[x - 0.38, y + 0.12], [x - 0.1, y - 0.24], [x + 0.36, y - 0.08], [x + 0.14, y + 0.22]], 1)); } for (const d of [-0.8, 0, 0.7]) line(p, 0, T.BARK, [[0, 0.1], [d, -0.8]], 0.17, 0.06); }
  else { for (const d of [-1, 1]) line(p, 1, T.LEAF_D, chaikin([[0, 0], [d * 1.4, -0.3], [d * 2.4, 0.3], [d * 3.4, 0.1]], 2, false), 0.17, 0.05); for (const [x, y] of [[-2, 0.1], [-0.9, -0.3], [1.1, -0.3], [2.4, 0.1]]) p.add(2, T.LEAF_M, chaikin([[x - 0.5, y], [x - 0.1, y - 0.5], [x + 0.5, y - 0.2], [x + 0.2, y + 0.2]], 1)); for (const [x, y] of [[-1.4, 0.4], [1.7, 0.5]]) { shape(p, 3, T.GOLD, oval(x, y, 0.42, 0.37, 11), 0.09); line(p, 5, T.LEAF_D, [[x - 0.15, y - 0.3], [x - 0.15, y + 0.28]], 0.1); } }
}
/** Ziesel, aufrecht am Bau, oder nur der Hügel mit dem Loch. */
function ziesel(p, v) {
  const s = v % 2 ? 1 : -1; p.add(0, T.EARTH, chaikin([[-2.8, 0.5], [-1.8, -0.5], [0.4, -0.8], [2, -0.1], [2.8, 0.6], [0, 1]], 2)); p.add(1, T.THATCH_D, chaikin([[-1.8, -0.2], [-0.8, -0.6], [0.6, -0.6], [0, -0.2]], 1), HALB); p.add(2, T.BARK_D, oval(0.6 * s, -0.02, 0.72, 0.32, 11)); halme(p, -2.6 * s, 0.6, 4, 1.1);
  if (v % 4) return; // meist nur der Bau, sonst steht überall dasselbe Tier
  p.group(); const at = (pts) => pts.map(([a, b, ...c]) => [-1 * s + a * s, b, ...c]); line(p, 0, T.BARK, at([[-0.4, -0.2], [-1, -0.15], [-1.4, -0.35]]), 0.24, 0.08); shape(p, 1, T.THATCH_D, at(chaikin([[-0.6, 0], [-0.65, -1], [-0.35, -1.7], [-0.25, -2.3], [0.15, -2.55], [0.75, -2.15], [0.35, -1.8], [0.4, -0.9], [0.5, 0]], 1)), 0.11); p.add(3, T.SAND, at(chaikin([[0.05, -0.1], [0.05, -1.5], [0.35, -1.6], [0.38, -0.8], [0.42, -0.1]], 1))); p.add(3, T.BARK, at([[-0.6, -0.2], [-0.6, -1], [-0.32, -1.6], [-0.35, -0.3]])); line(p, 4, T.BARK, at([[0.2, -1.3], [0.55, -1.15]]), 0.17, 0.08); line(p, 4, T.INK, at([[0.2, -2.24], [0.38, -2.2]]), 0.1);
}
/** Federgras im Ostwind, manchmal eine Lerche am Halm. */
function federgras(p, v) {
  const n = 7 + (v % 3) * 2; for (let i = 0; i < n; i++) { const x = r(p, -1.7, 1.5), l = r(p, 2.4, 4), c = chaikin([[x, 0], [x + 0.25, -l * 0.6], [x + 1.1, -l * 0.95], [x + 2.4, -l * 0.86]], 1, false); line(p, 0, T.THATCH_D, c.slice(0, 4), 0.13, 0.08); line(p, 1, i % 3 ? T.THATCH : T.WHITE_D, c.slice(3), 0.3, 0.05); }
  if (v % 4 === 1) { p.group(); shape(p, 0, T.THATCH_D, chaikin([[-2.9, 0], [-2.2, -0.65], [-1.6, -1.1], [-1.1, -0.95], [-1.2, -0.5], [-1.7, -0.05]], 1), 0.09); line(p, 2, T.BARK_D, [[-2.5, -0.25], [-1.6, -0.55]], 0.14, 0.05); p.add(2, T.BARK_D, [[-1.12, -0.92], [-0.75, -0.8], [-1.12, -0.72]]); }
}
/** In Nurn: Garben, eine liegengelassene Sichel, Ährenreste. */
function ernterest(p, v) {
  p.add(0, T.EARTH, oval(0, 0.2, 3.2, 0.8, 12), HALB); const f = v % 3;
  if (f === 0) { p.group(); for (let i = 0; i < 9; i++) { const u = (i - 4) * 0.3; line(p, i % 2, i % 2 ? T.THATCH : T.THATCH_D, [[u * 1.1, 0.3], [u * 0.45, -1.3], [u * 1.7, -2.8]], 0.27, 0.16); } line(p, 3, T.BARK, [[-0.75, -1.25], [0.75, -1.3]], 0.28); }
  else if (f === 1) { line(p, 1, T.BARK, [[-2.2, 0.7], [-0.9, 0.2]], 0.32); line(p, 1, T.INK, chaikin([[-0.9, 0.2], [0.4, -1.3], [2, -1.1], [2.3, 0]], 2, false), 0.4, 0.1); line(p, 2, T.STONE_L, chaikin([[-0.9, 0.2], [0.4, -1.3], [2, -1.1], [2.3, 0]], 2, false), 0.24, 0.05); }
  for (let i = 0; i < 9; i++) { const x = r(p, -3, 2.6), y = r(p, -0.2, 0.9); line(p, 1, i % 2 ? T.THATCH : T.THATCH_D, [[x, y], [x + r(p, 0.4, 1), y - r(p, -0.2, 0.3)]], 0.14, 0.06); }
}
/** Straßenrand in Gorgoroth: Nägel, ein Kettenstück, ein gerissener Riemen, ein leerer Wasserschlauch. */
function schlackenrand(p, v) {
  const f = v % 4; kies(p, 0, 0.2, 3, 0.8, 7, [T.ASH, T.TOWER_M, T.ROCK_D]); p.group();
  if (f === 0) for (const [x, y, a] of [[-1.6, 0.2, 0.3], [0.2, 0.6, -0.4], [1.4, -0.1, 0.8]]) { const c = Math.cos(a), n = Math.sin(a); line(p, 1, T.STONE, [[x, y], [x + c * 1.1, y + n * 0.6]], 0.24, 0.07); line(p, 2, T.STONE_L, [[x - n * 0.24, y + c * 0.2], [x + n * 0.24, y - c * 0.2]], 0.2); }
  else if (f === 1) for (let i = 0; i < 5; i++) reif(p, i % 2, i % 2 ? T.ASH : T.STONE, -1.8 + i * 0.85, 0.2 + Math.sin(i * 1.4) * 0.25, 0.52, 0.28, 0.2);
  else if (f === 2) { line(p, 1, T.BARK, chaikin([[-2.2, 0.4], [-1, -0.4], [0.2, 0.3], [1.6, -0.1]], 2, false), 0.36, 0.26); reif(p, 2, T.STONE, 1.9, -0.15, 0.36, 0.3, 0.16); }
  else { shape(p, 1, T.BARK, chaikin([[-1.6, 0.5], [-1.8, -0.2], [-0.6, -0.8], [0.8, -0.5], [1.7, -0.6], [1.8, -0.2], [0.9, 0.2], [0.2, 0.6]], 1), 0.13); p.add(3, T.BARK_D, [[-1.4, 0.4], [0.7, 0], [0.2, 0.55]]); line(p, 3, T.THATCH_D, [[1.1, -0.6], [1.1, 0.1]], 0.17); }
}
/** Morgai: harte Ranken mit Stacheln, darüber graue und braune Fliegen. */
function morgairanke(p, v) {
  const s = v % 2 ? 1 : -1; for (let k = 0; k < 4; k++) { const e = (1.6 + k * 0.7) * (k % 2 ? s : -s), c = chaikin([[k * 0.2, 0.1], [e * 0.4, -1.6 - (k % 3) * 0.4], [e, -0.7], [e * 1.35, 0.2]], 2, false); line(p, k % 2, k % 2 ? T.BARK : T.EARTH, c, 0.3, 0.1); for (let i = 2; i < c.length - 1; i += 2) line(p, 2, T.THATCH_D, [c[i], [c[i][0] + (i % 4 ? 0.3 : -0.25), c[i][1] - 0.32]], 0.13, 0.03); }
  if (v % 3) for (let i = 0; i < 4; i++) { const x = r(p, -2, 2), y = r(p, -3.4, -2); p.add(3, T.INK, oval(x, y, 0.17, 0.11, 6)); p.add(3, T.STONE, [[x, y], [x - 0.3, y - 0.28], [x - 0.02, y - 0.1]], HALB); p.add(3, T.STONE, [[x, y], [x + 0.3, y - 0.26], [x + 0.04, y - 0.1]], HALB); }
}
/** Totensümpfe: Binsen im faulen Wasser, Blasen, ein Schädelrand oder Schildbuckel im Schlamm. */
function sumpfbinsen(p, v) {
  p.add(0, T.PINE_D, chaikin(oval(0, 0.2, 2.9, 0.9, 10), 1), HALB); p.add(1, T.WATER, oval(0.3, 0.25, 1.9, 0.45, 12), HALB); for (let i = 0; i < 8; i++) { const x = r(p, -2.4, 2.2), l = r(p, 1.4, 3), d = r(p, -0.3, 0.7); line(p, 2, i % 3 ? T.THATCH_D : T.LEAF_D, [[x, 0.2], [x + d * 0.4, -l * 0.7], [x + d, -l]], 0.16, 0.05); if (i % 4 === 0) line(p, 3, T.BARK, [[x + d * 0.7, -l * 0.82], [x + d, -l]], 0.3, 0.24); }
  if (v % 3 === 0) reif(p, 3, T.STONE_L, 0.6, 0.35, 0.35, 0.16, 0.1); if (v % 4 === 1) { shape(p, 3, T.EARTH, chaikin([[-0.6, 0.6], [-0.4, 0], [0.4, -0.1], [0.8, 0.5]], 1), 0.1); p.add(5, T.STONE, oval(0.1, 0.18, 0.24, 0.17, 8)); }
}
/** Dorwinion: Rebmesser, Butte mit Trauben, Bund Rebstecken. */
function winzerrest(p, v) {
  const f = v % 3; p.add(0, T.EARTH, oval(0, 0.3, 2.8, 0.7, 11), HALB);
  if (f === 0) { shape(p, 1, T.THATCH_D, [[-1.3, -1.7], [1.3, -1.7], [0.9, 0.4], [-0.9, 0.4]], 0.13); for (const y of [-1.2, -0.6, 0]) line(p, 3, T.BARK, [[-1.2 + (y + 1.7) * 0.15, y], [1.2 - (y + 1.7) * 0.15, y]], 0.13); for (let i = 0; i < 9; i++) p.add(4, i % 3 ? T.ROOF_BD : T.ROOF_RD, oval(-1 + (i % 5) * 0.5, -1.75 - Math.floor(i / 5) * 0.34, 0.31, 0.29, 8)); p.add(5, T.LEAF_M, chaikin([[0.6, -2], [1.3, -2.5], [1.8, -1.9], [1.2, -1.6]], 1)); }
  else if (f === 1) { for (let i = 0; i < 6; i++) line(p, i % 2, i % 2 ? T.BARK_L : T.BARK, [[-2.6 + i * 0.16, 0.5 - i * 0.13], [2.4 + i * 0.12, -0.1 - i * 0.13]], 0.24, 0.18); line(p, 3, T.THATCH, [[-0.4, 0.5], [-0.1, -0.5]], 0.26); }
  else { werkzeug(p, [-1.8, 0.5], [0, 0], "messer", 0.24); p.group(); for (let i = 0; i < 6; i++) p.add(0, T.ROOF_BD, oval(1 + (i % 3) * 0.42, 0.6 + Math.floor(i / 3) * 0.3, 0.24, 0.22, 7)); p.add(1, T.LEAF_M, chaikin([[1, 0.4], [1.5, -0.2], [2.1, 0.3]], 1)); }
}
/** Weit im Süden: hohes Gras, Kalebassen, ein Termitenhügel. */
function suedgras(p, v) {
  const f = v === 4 || v === 9 ? 1 : v % 4 === 3 ? 2 : 0, k = v === 9 ? 0.55 : 1; p.add(0, T.SHADOW, oval(0.4, 0.1, 2 * k, 0.35, 10));
  if (f === 0) { for (let i = 0; i < 11; i++) { const x = r(p, -1.5, 1.3), l = r(p, 2, 3.8), d = r(p, -0.5, 1.2); line(p, i % 2, i % 3 ? T.THATCH_D : T.LEAF_M, [[x, 0.1], [x + d * 0.3, -l * 0.6], [x + d, -l]], 0.2, 0.05); if (i % 4 === 0) p.add(2, T.THATCH, oval(x + d, -l, 0.2, 0.32, 7)); } }
  else if (f === 1) { // ein hoher Bau oder ein niedriger, abgeschliffener, nie derselbe Umriss
    const at = (pts) => pts.map(([a, b]) => [a * (k + 0.15), b * k]), hoch = k === 1 ? [[-1.7, 0.2], [-1.4, -1.6], [-0.9, -3], [-0.5, -3.7], [0, -2.8], [0.5, -3.2], [1, -1.7], [1.7, 0.2], [0, 0.4]] : [[-2, 0.2], [-1.6, -1.2], [-0.5, -2.1], [0.6, -1.9], [1.5, -0.9], [2.1, 0.2], [0, 0.5]];
    shape(p, 1, T.ROOF_RD, at(chaikin(hoch, 1)), 0.13); p.add(3, T.BARK_D, at(chaikin(k === 1 ? [[0.2, 0.3], [0.3, -1.4], [0.5, -2.8], [1, -1.6], [1.6, 0.2]] : [[0.4, 0.4], [0.7, -1], [1, -1.4], [1.5, -0.8], [2, 0.2]], 1)), HALB); for (const [x, y] of [[-0.6, -1.4], [-0.2, -1.8], [-0.9, -0.5]]) p.add(4, T.BARK_D, at(oval(x, y, 0.13, 0.17, 6))); halme(p, 1.6, 0.3, 4, 1.2);
  }
  else { line(p, 0, T.LEAF_D, chaikin([[-2.6, 0.3], [-1, -0.2], [1, 0.3], [2.8, 0]], 2, false), 0.17, 0.06); for (const [x, y, k] of [[-1.4, 0.2, 1], [1, 0.4, 0.8]]) shape(p, 1, k === 1 ? T.THATCH : T.LEAF_M, chaikin([[x - 0.7 * k, y], [x - 0.6 * k, y - 0.7 * k], [x - 0.16 * k, y - 1 * k], [x, y - 1.7 * k], [x + 0.26 * k, y - 1.7 * k], [x + 0.2 * k, y - 1 * k], [x + 0.7 * k, y - 0.6 * k], [x + 0.6 * k, y]], 1), 0.11); for (const x of [-0.2, 2]) p.add(1, T.LEAF_M, chaikin([[x - 0.6, 0.1], [x, -0.6], [x + 0.7, 0], [x, 0.3]], 1)); }
}
/** Ufer des bitteren Sees: Salzblumen, totes Holz mit weißer Kruste. */
function salzkruste(p, v) {
  p.add(0, T.WHITE_D, chaikin([[-3, 0.3], [-1.6, -0.5], [0.8, -0.4], [2.8, 0.1], [1.6, 0.7], [-1.2, 0.8]], 2), HALB); p.add(1, T.WHITE, chaikin([[-2, 0.2], [-0.8, -0.25], [1.4, 0], [0, 0.4]], 2), HALB);
  if (v % 3 === 0) { shape(p, 2, T.BARK, tube([[-2.4, 0.3, 0.5], [-0.4, -0.2, 0.42], [1.4, -0.9, 0.26], [2.2, -1.6, 0.12]], 1), 0.12); line(p, 4, T.WHITE, [[-2.3, 0.1], [-0.4, -0.38], [1, -0.85]], 0.17, 0.05); line(p, 2, T.BARK, [[0.4, -0.5], [0.8, 0.3]], 0.22, 0.08); }
  else for (let i = 0; i < 6; i++) { const x = r(p, -2.2, 2.2), y = r(p, -0.1, 0.5), h = r(p, 0.4, 0.9); shape(p, 2, T.WHITE_D, [[x - 0.26, y], [x - 0.12, y - h], [x + 0.14, y - h * 0.9], [x + 0.28, y]], 0.07); p.add(4, T.STONE_L, [[x + 0.02, y], [x + 0.05, y - h * 0.95], [x + 0.14, y - h * 0.9], [x + 0.28, y]]); }
}

/** Stellen, an denen ein Bach zwischen Hängen läuft: „x y“, gemessen an Wasserlauf und Höhe des neuen Geländes. */
const BACHTAL = `
  5859 969, 4954 982, 5763 1044, 5789 1092, 4756 1361, 4788 1433, 4811 1475, 4934 1482, 4918 1685, 4191 1825, 4210 1912, 4960 2020, 4213 2048, 4235 2088, 5357 2148, 5386 2183, 3935 2260, 5593 2296, 5506
  2330, 5392 2376, 5481 2376, 3974 2417, 5421 2421, 5337 2445, 5475 2486, 3843 2527, 5393 2533, 3790 2545, 3844 2624, 5431 2660, 3822 2708, 5598 2743, 5703 2744, 5542 2749, 5742 2773, 5775 2809, 5962
  2819, 6117 2868, 6328 2903, 6229 2960, 3719 3078, 5722 3137, 5519 3195, 5639 3201, 5722 3207, 6203 3213, 6097 3223, 5422 4016, 5529 4024, 5164 4028, 5477 4075, 5147 4079, 5328 4082, 5183 4105, 5011
  4108, 5079 4110, 5256 4120, 5470 4196, 4987 4210, 5187 4215, 5735 964, 4861 969, 5580 974, 5805 1004, 4817 1005, 5666 1005, 4887 1011, 5347 1011, 5057 1029, 5226 1032, 5150 1034, 5107 1042, 5719 1049,
  5632 1074, 5033 1089, 5731 1104, 5850 1105, 5774 1138, 5904 1139, 5827 1149, 5930 1189, 5865 1199, 6026 1238, 5968 1246, 6086 1279, 6159 1305, 4724 1327, 6062 1332, 6216 1356, 4643 1390, 4719 1407,
  6311 1481, 4741 1483, 4796 1515, 4899 1518, 4725 1520, 6344 1544, 6393 1590, 4957 1672, 4860 1691, 4820 1692, 4728 1710, 4649 1716, 4940 1980, 4894 2003, 5007 2029, 4868 2062, 5228 2089, 4833 2093,
  4769 2140, 4244 2170, 4167 2183, 4737 2183, 6406 2186, 4685 2206, 4237 2217, 4593 2238, 6355 2241, 4330 2243, 4411 2243, 4479 2243, 5434 2244, 5494 2265, 4292 2269, 5559 2274, 6366 2285, 4333 2315,
  6427 2333, 6347 2340, 6405 2375, 4271 2386, 6353 2386, 6303 2426, 5374 2427, 6263 2455, 5573 2497, 5345 2511, 5443 2528, 5305 2557, 5257 2569, 5529 2577, 5763 2619, 5371 2627, 5471 2692, 5584 2700,
  5449 2728, 5987 2738, 5835 2763, 5466 2767, 5962 2770, 5893 2777, 5564 2786, 5640 2790, 6005 2796, 5841 2807, 6061 2819, 5989 2855, 5681 2872, 5604 2879, 5754 2888, 6064 2905, 6136 2912, 5915 2917,
  6364 2941, 6183 2967, 6378 3021, 6272 3026, 5450 3028, 6206 3031, 3774 3052, 6095 3060, 6267 3071, 5817 3066, 3827 3079, 6042 3085, 6213 3090, 6278 3110, 5475 3119, 6214 3137, 3786 3139, 6421 3154,
  5655 3152, 6382 3176, 3710 3182, 6272 3189, 6166 3192, 6032 3195, 6320 3202, 6391 3215, 5105 3996, 5295 3998, 5232 4007, 5336 4007, 5014 4026, 5063 4033, 4910 4055, 5419 4064, 4974 4078, 4967 4163,
  5296 4187, 5323 4236, 5014 4261, 5209 4269, 5369 4278, 5325 4280, 4283 1725, 4720 1756, 4564 1847, 4505 2196, 4298 2209, 4417 1741, 4767 1752, 4613 1822, 4452 1900, 4415 1930, 4337 1966, 4311 1997,
  4261 2007, 4275 2099, 4722 2124, 5726 1156, 4192 2003, 4199 2114, 4243 2257, 5519 2517, 5393 2685, 5889 2827, 6116 2827, 5693 2925, 5539 3159, 6117 3184, 4964 4033, 5385 4088, 4921 4095, 5437 4113,
  5307 4119, 5016 4180, 4951 4232, 5507 2413, 5220 4142, 5824 1055, 5417 2156, 5734 2849, 3743 3216, 5118 4128, 5038 4138, 5257 4169, 5636 959, 5879 1048, 6115 1359, 6205 1399, 6260 1496, 6292 1565,
  6421 1695, 6375 1717, 6348 2195, 6299 2231, 5527 2217, 5603 2353, 5388 2580, 5816 2855, 5971 2897, 6038 2956, 6097 2939, 6151 2994, 6340 2991, 6160 3055, 6316 3031, 6160 3108, 6174 3146, 6303 3144,
  5459 3987, 5337 4173, 5509 4157, 5921 1092, 4687 1358, 5443 2590, 5581 2838, 5861 2873, 5807 2909, 6120 3093, 4926 4158, 4832 1733
`.split(",").map((q) => q.trim().split(/\s+/).map(Number)).map(([x, y]) => [x, y, 8, 6]);

const s = (id, stage, every, scale, up, half, draw, shapes, rest) => ({ id: `mordor-nah-${id}`, stage, every, scale, up, half, draw, shapes, apart: true, variants: 12, ...rest });
export const SCATTER = [
  s("hofrest", 6, 7, 0.5, 2.5, 3.8, hofrest, [[3770, 2640, 140, 100], [3950, 2580, 110, 110], [4100, 2400, 90, 100]], { by: ["hof", 17] }),
  s("steingast", 6, 13, 0.5, 2.6, 4.8, steingast, [[4350, 2900, 170, 110], [4300, 3140, 130, 90], [4650, 2900, 130, 80], [3960, 2600, 100, 80]]),
  s("wuestengruen", 5, 13, 0.6, 2.3, 3.6, wuestengruen, [[4350, 2900, 230, 160], [4300, 3140, 170, 120], [4650, 2900, 170, 110], [4110, 2420, 120, 150]]),
  s("ziesel", 6, 12, 0.5, 2.8, 3, ziesel, [[5200, 1570, 150, 100], [4762, 1560, 110, 80], [5480, 1660, 90, 70]]),
  s("federgras", 5, 10, 0.55, 4.2, 4.2, federgras, [[5130, 1640, 240, 140], [4762, 1560, 130, 90], [5480, 1660, 120, 90]]),
  s("ernterest", 5, 8, 0.5, 3, 3.4, ernterest, [[4560, 2010, 140, 70], [4650, 2120, 130, 60]], { by: ["hof", 18] }),
  s("schlackenrand", 6, 10, 0.5, 1.2, 3.4, schlackenrand, [[4420, 1790, 190, 80], [4275, 1800, 60, 50], [4230, 1735, 50, 30]]),
  s("morgairanke", 6, 8, 0.55, 3.6, 4.4, morgairanke, [[4264, 1835, 34, 56]]),
  s("sumpfbinsen", 5, 8, 0.55, 3.2, 3.2, sumpfbinsen, [[4175, 1608, 80, 46], [4215, 1645, 50, 30]]),
  s("winzerrest", 5, 8, 0.5, 2.8, 3, winzerrest, [[4885, 1270, 100, 80], [4940, 1320, 80, 60]], { by: ["hof", 17] }),
  s("suedgras", 5, 14, 0.6, 5, 3.2, suedgras, [[4800, 3560, 200, 130], [4300, 3400, 130, 100]]),
  s("salzkruste", 5, 8, 0.55, 1.8, 3.2, salzkruste, [[4640, 2095, 170, 44]]),
  s("talufer", 4, 8, 0.75, 3, 3.6, talufer, BACHTAL, { wood: true, apart: false }),
];
