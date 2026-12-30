/** Runde 2: acht weitere Orte aus der Nähe. Die alte Zeichnung bleibt, darüber kommt, was erst ab etwa 11x zählt. */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { battlePlain, saltRakers, siegeWreck } from "./ebene.js";
import { variagCamp, wineRafts } from "./funde.js";
import { wehe } from "./nah_neu.js";
import { HALB, HAUCH, SCHEIN, halme, kies, r, reif, werkzeug } from "./nah_teile.js";
import { blackTomb, milestone, wildOliphaunts } from "./szenen.js";
import { orc, prints, southron } from "./wesen.js";

const mit = (draw, mehr) => (p, v) => { draw(p, v); mehr(p); };
const zug = (p, l, t, pts, w = 0.16, e = 0.05) => line(p, l, t, chaikin(pts, 2, false), w, e);
const flechte = (p, l, x, y, k, t = T.MOSS) => p.add(l, t, chaikin([[x - k, y], [x - k * 0.2, y - k * 0.6], [x + k * 0.9, y - k * 0.2], [x + k * 0.4, y + k * 0.5], [x - k * 0.5, y + k * 0.4]], 2), HALB);

/** Lager der Variags: Pflöcke, Nähte der Zeltbahnen, Sättel, geteilte Holzschilde vom Üben, jemand schärft eine Axt. */
function variagNah(p) {
  p.group(); for (const [a, b, c, d] of [[-14.6, -4.2, -16.4, -2.6], [-6, -4.2, -6.8, -2.6], [7.6, -4.2, 8, -2.6], [15.6, -4.2, 17, -2.8]]) { line(p, 0, T.THATCH_D, [[a, b - 1.6], [c, d]], 0.13); line(p, 0, T.BARK_D, [[c, d + 0.2], [c - 0.1, d - 0.7]], 0.2); }
  for (const [x, y0, y1] of [[-3.4, -9.4, -4], [3, -9.4, -4], [-12.4, -7, -3.8], [11.6, -7, -3.8]]) for (let i = 0; i < 7; i++) line(p, 1, T.THATCH_D, [[x, lerp(y0, y1, i / 7)], [x + 0.4, lerp(y0, y1, (i + 0.5) / 7)]], 0.1); // Nähte
  southron(p, -9.4, 5.4, 0.42, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.ROOF_RD }); werkzeug(p, [-7.4, 5.2], [-5.6, 4.2], "axt", 0.17);
  p.group(); for (const [x, y, t] of [[-13.4, 4.6, T.BARK_L], [-14.8, 5.4, T.EARTH]]) { shape(p, 0, t, chaikin([[x - 0.9, y], [x - 0.8, y - 0.8], [x - 0.2, y - 0.4], [x + 0.7, y - 0.9], [x + 0.9, y], [x, y + 0.3]], 1), 0.1); line(p, 2, T.GOLD_D, [[x - 0.6, y - 0.1], [x + 0.6, y - 0.1]], 0.12); }
  p.group(); for (const [x, y] of [[4.4, 5.2], [7, 5.6]]) { shape(p, 0, T.BARK_L, chaikin([[x - 1, y], [x - 0.8, y - 0.6], [x, y - 0.8], [x + 0.1, y - 0.2], [x - 0.1, y + 0.4]], 1), 0.1); shape(p, 0, T.BARK, chaikin([[x + 0.4, y - 0.6], [x + 1.2, y - 0.4], [x + 1.2, y + 0.1], [x + 0.5, y + 0.5], [x + 0.3, y]], 1), 0.1); } for (let i = 0; i < 9; i++) line(p, 0, T.THATCH, [[3 + i * 0.6, 6 + (i % 3) * 0.2], [3.4 + i * 0.6, 5.9 + (i % 3) * 0.2]], 0.1, 0.04);
  kies(p, 0, 5.4, 16, 0.9, 10, [T.SAND_D, T.STONE, T.EARTH]);
}
/** Weinflöße: Reifen und Spundlöcher, Taue um die Lagen, eine Laterne, ein Tuch zum Trocknen, Wellen am Bug. */
function flossNah(p) {
  p.group(); for (const [x, y, w] of [[2.9, -1.9, 1], [4.8, -1.9, 1], [-9.3, -6.6, 1], [-7.4, -6.6, 1], [-10, 1.9, 0.95], [-8.2, 1.9, 0.95]]) { p.add(0, T.BARK_D, oval(x, y + 0.1, 0.16, 0.18, 7)); line(p, 0, T.TOWER_M, [[x - 0.7 * w, y - 0.5], [x + 0.7 * w, y - 0.5]], 0.11); line(p, 0, T.TOWER_M, [[x - 0.72 * w, y + 0.55], [x + 0.72 * w, y + 0.55]], 0.11); p.add(0, T.WHITE_D, [[x - 0.4, y - 0.4], [x - 0.24, y - 0.4], [x - 0.24, y + 0.4], [x - 0.4, y + 0.4]], HALB); }
  for (const [x, y0, y1] of [[2, -0.9, 1.6], [6, -0.9, 1.6], [10, -0.9, 1.6], [-10, -5.6, -3.4], [-6.4, -5.6, -3.4], [-3.8, -5.6, -3.4], [-10.6, 2.7, 4.8], [-7, 2.7, 4.8]]) { line(p, 1, T.INK, [[x, y0], [x + 0.1, y1]], 0.24); line(p, 2, T.THATCH, [[x, y0], [x + 0.1, y1]], 0.13); }
  line(p, 1, T.BARK_D, [[10.4, -1.2], [10.4, -4]], 0.16); shape(p, 2, T.GOLD_D, chaikin([[10, -3.8], [10.8, -3.8], [10.9, -3], [9.9, -3]], 1), 0.09); p.add(4, T.LAVA_H, oval(10.4, -3.4, 0.2, 0.26, 7)); p.add(4, T.GLOW, oval(10.4, -3.4, 1.2, 1, 12), HAUCH);
  for (const [x, y, l] of [[-0.4, 2.6, 5], [6, 3.2, 6], [-12.6, -2.6, 5], [-13, 5.6, 6], [-4, 5.8, 4]]) zug(p, 1, T.FOAM, [[x, y], [x + l * 0.4, y - 0.24], [x + l, y + 0.05]], 0.17, 0.04);
}
/** Belagerungsturm: Pfeile im Holz, eiserne Bänder, ein Vogelnest im Gebälk, Winden und Gras durch die Speichen. */
function turmNah(p) {
  const bahn = (u, h) => [lerp(-7.6, 13, u), lerp(-1.4, -14.4, u) - h];
  p.group(); for (const [u, h] of [[0.18, 1.2], [0.36, 2.6], [0.58, 0.8], [0.74, 2.2], [0.9, 1.4]]) { const [x, y] = bahn(u, h); line(p, 0, T.INK, [[x, y], [x + 0.7, y - 2.1]], 0.22); line(p, 1, T.THATCH, [[x, y], [x + 0.7, y - 2.1]], 0.12); for (const s of [-1, 1]) line(p, 1, T.STONE_L, [[x + 0.66, y - 1.9], [x + 0.66 + s * 0.3, y - 2.5]], 0.16, 0.05); }
  for (const u of [0.12, 0.3, 0.5, 0.7, 0.88]) for (const h of [0.2, 3.4]) { const [x, y] = bahn(u, h); p.add(1, T.ASH, oval(x, y, 0.24, 0.24, 8)); p.add(2, T.STONE, oval(x - 0.06, y - 0.06, 0.1, 0.1, 6)); }
  p.group(); const [nx, ny] = bahn(0.8, 3.9); for (let i = 0; i < 14; i++) line(p, 0, i % 2 ? T.THATCH_D : T.BARK, [[nx - 1.2 + i * 0.17, ny + r(p, -0.2, 0.3)], [nx - 0.8 + i * 0.17, ny - r(p, 0.2, 0.6)]], 0.13, 0.05); p.add(1, T.INK, chaikin([[nx - 0.5, ny - 0.4], [nx, ny - 1.1], [nx + 0.7, ny - 1.4], [nx + 1.1, ny - 1.1], [nx + 0.4, ny - 0.4]], 1)); // Krähe im Nest
  p.group(); reif(p, 0, T.ASH, -11.7, 0.8, 2.7, 2.7, 0.24); for (let i = 0; i < 8; i++) p.add(1, T.STONE, oval(-11.7 + Math.cos(i * 0.785) * 2.7, 0.8 + Math.sin(i * 0.785) * 2.7, 0.15, 0.15, 6)); zug(p, 2, T.LEAF_D, [[-9.6, 3.2], [-9.2, 0.6], [-7.4, -1.4], [-5.4, -2]], 0.22, 0.08); for (let i = 0; i < 9; i++) p.add(3, i % 2 ? T.LEAF_M : T.LEAF_D, oval(lerp(-9.5, -5.6, i / 8) + r(p, -0.4, 0.4), [2.4, 1.2, 0.2, -0.6, -1.1, -1.4, -1.6, -1.9, -2.1][i] + r(p, -0.4, 0.4), 0.34, 0.22, 7));
  halme(p, -11.6, 3.8, 11, 2.2, T.THATCH_D, 2.6); halme(p, -3, 2.4, 14, 2, T.LEAF_D, 3.4); halme(p, 5.4, 2.6, 10, 1.8, T.THATCH_D, 2); kies(p, 0, 3.4, 13, 0.8, 9);
}
/** Dagorlad: Schrift und Flechten auf den Steinen, ein zerbrochenes Schwert, verblasste Kränze, Pfeilschäfte im Gras. */
function ebeneNah(p) {
  p.group(); for (const [x, y] of [[-3.7, -7.2], [0.6, -8.8], [4.6, -6.4]]) { for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) line(p, 0, T.TOWER_M, [[x - 0.6 + i * 0.44, y + k * 1.1], [x - 0.5 + i * 0.44, y + 0.6 + k * 1.1]], 0.13, 0.07); flechte(p, 1, x - 0.4, y + 3.8, 0.7); flechte(p, 1, x + 0.6, y + 4.6, 0.5, T.THATCH_D); }
  p.group(); line(p, 0, T.INK, [[-6, 2.6], [-3.4, 1.8]], 0.5, 0.36); line(p, 1, T.STONE_L, [[-6, 2.6], [-3.4, 1.8]], 0.3, 0.18); line(p, 1, T.GOLD_D, [[-6.4, 2.1], [-5.7, 3.2]], 0.22); line(p, 1, T.STONE, [[-2.4, 1.7], [-0.8, 1.3]], 0.28, 0.05); // zerbrochene Klinge
  for (const [x, y] of [[-2.2, -0.9], [2.4, -0.9]]) { reif(p, 1, T.LEAF_D, x, y, 0.8, 0.5, 0.26); for (let i = 0; i < 5; i++) p.add(2, i % 2 ? T.WHITE_D : T.THATCH, oval(x + Math.cos(i * 1.25) * 0.8, y + Math.sin(i * 1.25) * 0.5, 0.16, 0.13, 6)); }
  p.group(); for (let i = 0; i < 13; i++) { const x = r(p, -22, 22), y = r(p, 1.6, 5.4); line(p, 0, T.THATCH_D, [[x, y], [x + r(p, -0.5, 0.5), y - r(p, 0.8, 1.7)]], 0.13, 0.08); } for (const x of [-20, -13.4, 10.6, 19]) halme(p, x, 2.6, 8, 1.7, T.THATCH_D, 1.8); halme(p, -8, -0.4, 10, 1.5, T.LEAF_D, 2.4); halme(p, 8, -0.4, 9, 1.4, T.LEAF_D, 2.2);
}
/** Salzufer am Núrnen-Meer: Krusten an den Becken, Fußspuren, Säcke mit Zählstrichen, ein Aufseher. */
function salzNah(p) {
  p.group(); for (const [x, y, w] of [[-12.5, 0, 3.6], [-5.5, -1.6, 3.6], [0.4, 0.2, 3.6], [9.6, -0.7, 3.5]]) { for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2; p.add(0, i % 3 ? T.WHITE : T.WHITE_D, oval(x + Math.cos(a) * w * 0.8, y + Math.sin(a) * w * 0.24, r(p, 0.24, 0.5), r(p, 0.12, 0.2), 7)); } line(p, 1, T.FOAM, [[x - 1.6, y - 0.1], [x + 0.6, y - 0.2]], 0.13, 0.04); }
  prints(p, [[-10, 2.4], [-3, 2.6], [4, 2], [11, 2.6]], 1, 0.24, T.BARK_D);
  orc(p, 18, 1.4, 0.46, -1, { whip: true }); p.group(); for (const [x, y] of [[14.8, 3.4], [16, 3.7], [15.4, 2.8]]) { shape(p, y < 3 ? 0 : 2, T.THATCH_D, chaikin([[x - 0.6, y], [x - 0.6, y - 0.9], [x - 0.2, y - 1.2], [x + 0.3, y - 1.2], [x + 0.6, y - 0.8], [x + 0.6, y]], 1), 0.1); for (let i = 0; i < 3; i++) line(p, 4, T.TOWER_D, [[x - 0.3 + i * 0.24, y - 0.7], [x - 0.3 + i * 0.24, y - 0.3]], 0.08); }
  p.group(); for (const [x, y] of [[-15.6, 3.2], [6.4, 4]]) { p.add(0, T.STONE_L, chaikin([[x - 0.9, y], [x, y - 0.3], [x + 0.8, y], [x + 1.3, y - 0.3], [x + 1.3, y + 0.3], [x + 0.8, y + 0.05], [x, y + 0.3]], 1)); p.add(1, T.INK, oval(x - 0.55, y - 0.03, 0.09, 0.08, 5)); } // tote Fische, das Meer ist bitter
  kies(p, 0, 4, 18, 1.2, 14, [T.WHITE_D, T.STONE, T.ROCK_D]);
}
/** Gruft: Sand auf der Schwelle, Schlangen an den Pfeilern, Ruß aus alten Schalen, Tritte hinein und keine heraus. */
function gruftNah(p) {
  p.group(); for (const [x, s] of [[-7.6, 1], [7.4, -1]]) { zug(p, 0, T.TOWER_D, [[x - 0.7 * s, 0.4], [x + 0.6 * s, -1], [x - 0.6 * s, -2.6], [x + 0.6 * s, -4], [x, -5.2]], 0.36, 0.2); p.add(1, T.TOWER_D, chaikin([[x - 0.4, -5], [x, -5.8], [x + 0.5, -5.1], [x, -4.8]], 1)); p.add(2, T.ROOF_R, oval(x + 0.05, -5.2, 0.1, 0.09, 6)); }
  for (const c of [[[-5, -8.4], [-4.4, -6.8], [-4.8, -5.4], [-4, -4]], [[4.6, -7.4], [4, -6], [4.6, -4.6]], [[-9.8, -3], [-9, -1.6], [-9.4, -0.4]]]) zug(p, 0, T.INK, c, 0.2, 0.05);
  p.group(); for (const x of [-3.2, 3.2]) { shape(p, 0, T.BARK_D, chaikin([[x - 0.7, -0.3], [x + 0.7, -0.3], [x + 0.4, 0.4], [x - 0.4, 0.4]], 1), 0.1); p.add(2, T.ASH, oval(x, -0.3, 0.5, 0.14, 9)); p.add(0, T.INK, chaikin([[x - 0.5, -0.6], [x - 0.6, -2.2], [x + 0.2, -3.4], [x + 0.5, -1.8], [x + 0.5, -0.6]], 2), HAUCH); }
  p.group(); wehe(p, 0.2, 0.9, 3.4, 0.8, T.SAND); wehe(p, -10, 1.4, 3.6, 0.7, T.SAND, SCHEIN); wehe(p, 10.4, 1.4, 3.4, 0.7, T.SAND, SCHEIN); prints(p, [[-1.4, 4.2], [-0.6, 2.4], [0, 0.7]], 0.8, 0.24, T.BARK_D); kies(p, 0, 2.6, 11, 1, 13, [T.SAND_D, T.TOWER_M, T.STONE]);
}
/** Meilenstein in Harondor: alte Zählstriche Gondors, Farbe läuft aus der Schlange, eine Eidechse in der Sonne. */
function steinNah(p) {
  p.group(); for (let i = 0; i < 7; i++) line(p, 0, T.ROCK_D, [[-1.1 + i * 0.3, -0.5], [-1.08 + i * 0.3, -1.1]], 0.09, 0.05); line(p, 0, T.ROCK_D, [[-1.2, -0.3], [1, -0.35]], 0.08); for (const [x, y, l] of [[-0.1, -5.6, 0.7], [0.4, -3.8, 0.9], [-0.8, -2.2, 0.6], [1.2, -6, 0.5]]) line(p, 1, T.ROOF_R, [[x, y], [x + 0.03, y + l]], 0.14, 0.06);
  flechte(p, 1, 1.9, -4.4, 0.5); flechte(p, 1, -0.9, -6.6, 0.4, T.THATCH); flechte(p, 1, 1.7, -1.4, 0.44); zug(p, 1, T.HATCH, [[1.6, -7.2], [1.1, -6], [1.6, -5.1]], 0.11, 0.03);
  p.group(); shape(p, 0, T.LEAF_D, chaikin([[2.2, -0.2], [2.7, -0.5], [3.3, -0.4], [3.7, -0.6], [3.9, -0.4], [3.5, -0.15], [2.8, -0.1]], 1), 0.06); zug(p, 0, T.LEAF_D, [[2.3, -0.2], [1.8, 0.1], [1.4, -0.1]], 0.14, 0.03); for (const [x, y] of [[2.6, 0.1], [3.3, 0.1], [2.7, -0.8], [3.3, -0.7]]) line(p, 0, T.LEAF_D, [[x + 0.1, -0.3], [x, y]], 0.09, 0.05); // Eidechse
  halme(p, -2.4, 1.6, 9, 1.4, T.THATCH_D, 1.6); halme(p, 1.4, 1.8, 7, 1, T.LEAF_D, 1.4); kies(p, 0, 2, 5, 0.6, 9);
}
/** Wilde Mûmakil: Schlamm an den Beinen, zertretenes Gras, ein ausgerissener Busch, Madenhacker auf dem Rücken. */
function herdeNah(p) {
  p.group(); for (const [x, y, w] of [[-18.2, 1.4, 1.9], [-9.2, 1.4, 1.9], [10, -2.7, 1.3], [16.6, -2.7, 1.3]]) p.add(0, T.EARTH, chaikin([[x - w * 0.7, y], [x - w * 0.66, y - 1.6], [x - w * 0.2, y - 2.1], [x + w * 0.3, y - 1.5], [x + w * 0.7, y - 1.9], [x + w * 0.7, y]], 1), HALB); // getrockneter Schlamm
  for (const [x, y] of [[-14.4, -13.2], [-10, -12.6], [12.4, -13], [9, -12]]) { p.add(1, T.BARK, chaikin([[x - 0.5, y], [x, y - 0.5], [x + 0.5, y - 0.4], [x + 0.2, y + 0.1]], 1)); line(p, 2, T.ROOF_R, [[x + 0.45, y - 0.4], [x + 0.8, y - 0.35]], 0.14, 0.05); }
  p.group(); shape(p, 0, T.BARK, chaikin([[1.6, 4.4], [4, 3.8], [6.6, 4.3], [4.2, 4.6]], 1), 0.1); for (let i = 0; i < 9; i++) zug(p, 1, i % 2 ? T.BARK_D : T.LEAF_D, [[6, 4.2], [7.2 + r(p, 0, 1), 4.2 + r(p, -1.4, 0.8)], [8.4 + r(p, 0, 1.6), 4 + r(p, -2, 1.2)]], 0.17, 0.04); for (let i = 0; i < 5; i++) zug(p, 1, T.BARK_D, [[1.8, 4.3], [0.8, 4.1 + r(p, -0.6, 0.6)], [0, 4.2 + r(p, -1, 1)]], 0.13, 0.03);
  for (let i = 0; i < 16; i++) { const x = r(p, -26, 26), y = r(p, 2.6, 5); zug(p, 0, T.LEAF_D, [[x, y], [x + 0.7, y - 0.4], [x + 1.6, y - 0.3]], 0.16, 0.04); } kies(p, -8, 4, 14, 0.8, 10, [T.EARTH, T.BARK, T.STONE]);
}
export const REDRAW2 = {
  "mordor-variags": { draw: mit(variagCamp, variagNah) }, "mordor-weinfloesse": { draw: mit(wineRafts, flossNah) },
  "mordor-belagerungsturm": { draw: mit(siegeWreck, turmNah) }, "mordor-schlachtfeld": { draw: mit(battlePlain, ebeneNah) },
  "mordor-salzufer": { draw: mit(saltRakers, salzNah) }, "mordor-gruft": { draw: mit(blackTomb, gruftNah) },
  "mordor-meilenstein": { draw: mit(milestone, steinNah) }, "mordor-wilde-muemakil": { draw: mit(wildOliphaunts, herdeNah) },
};
