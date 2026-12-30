/** Nahaufnahmen aus Umbar, Nah-Harad und dem fernen Süden (Stufe 3 bis 6). Texte und Lagen: nah.js. */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape, soil } from "../../hires_kit.js";
import { awning, block, hearth, jars } from "./bau.js";
import { HALB, LASUR, bottich, halme, reif, tuch, werkzeug } from "./nah_teile.js";
import { placed, prints, southron, tube } from "./wesen.js";

// ---------------------------------------------------------------------------------------------- Umbar

// ---------------------------------------------------------------------------------------------- Nah-Harad
/** Werkstatt für Brustpanzer aus Messingschuppen, daneben ein goldener Halsreif. */
export function scaleSmith(p) {
  soil(p, 0, 0.6, 9.6, 3, T.SAND_D);
  block(p, 3.4, -1.8, 8.6, 5, undefined, { d: 3, door: -0.6, win: [[0.3, 0.42]] }); awning(p, -3.2, -0.4, 7.4, 4.2, T.ROOF_RD, T.GOLD_D);
  // Panzer auf dem Ständer, halb beschuppt
  p.group(); p.add(0, T.SHADOW, oval(-5.4, 1.2, 1.5, 0.3, 9)); line(p, 0, T.BARK, [[-5.8, 1.2], [-5.8, -0.4]], 0.34); line(p, 0, T.BARK, [[-6.8, 1.3], [-4.8, 1.3]], 0.3); shape(p, 1, T.BARK, chaikin([[-7.2, -0.2], [-7.4, -2.4], [-6.6, -3.2], [-5.8, -2.8], [-5, -3.2], [-4.2, -2.4], [-4.4, -0.2], [-5.8, 0.2]], 1), 0.14);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { if (row === 0 && i > 2 || row === 1 && i > 4) continue; const x = -6.95 + i * 0.46 + (row % 2) * 0.12, y = -0.35 - (3 - row) * 0.62; if (x > -4.5) continue; p.add(3 + row, T.INK, oval(x, y, 0.28, 0.38, 7)); p.add(4 + row, i < 4 ? T.GOLD : T.GOLD_D, oval(x - 0.03, y - 0.05, 0.21, 0.3, 7)); }
  southron(p, -2.4, 1.4, 0.54, -1, { pose: "sit", robe: T.EARTH, scarf: T.TOWER_M });
  p.group(); shape(p, 0, T.BARK, [[-4.4, 0.4], [-3.4, 0.4], [-3.4, 1.7], [-4.4, 1.7]], 0.12); shape(p, 2, T.STONE, [[-4.7, 0], [-3.1, 0], [-3.4, 0.5], [-4.4, 0.5]], 0.11); werkzeug(p, [-2.9, -0.7], [-3.9, -0.6], "hammer", 0.17); // Amboss
  p.group(); tuchlein(p, 1, 1.7); p.add(3, T.INK, oval(1, 1.45, 1, 0.42, 16)); p.add(4, T.GOLD, oval(1, 1.42, 0.92, 0.36, 16)); p.add(5, T.ROOF_RD, oval(1, 1.4, 0.6, 0.2, 14)); p.add(6, T.WHITE, oval(0.5, 1.2, 0.18, 0.06, 6)); // Halsreif
  jars(p, 5.8, 1.8, 3); p.group(); for (let i = 0; i < 9; i++) p.add(0, i % 3 ? T.GOLD_D : T.GOLD, oval(-1 + (i % 5) * 0.4 - 0.9, 2.1 + Math.floor(i / 5) * 0.28, 0.17, 0.1, 6)); hearth(p, 7.6, -0.2, 0.6);
}
const tuchlein = (p, x, y) => { shape(p, 0, T.ROOF_RD, chaikin([[x - 1.6, y], [x - 1.2, y - 0.7], [x + 1.4, y - 0.7], [x + 1.7, y + 0.1], [x, y + 0.45]], 1), 0.1); };
/** Scharlachrote Tücher: Bottiche, tropfende Bahnen, rote Rinnsale im Sand. */
export function scarletDyers(p) {
  soil(p, 0, 0.6, 11.4, 3, T.SAND_D);
  p.group(); for (const x of [-10, -3.4, 3.2]) { line(p, 0, T.INK, [[x, -0.8], [x + 0.1, -7.4]], 0.42); line(p, 1, T.BARK_L, [[x, -0.8], [x + 0.1, -7.4]], 0.28); } line(p, 0, T.BARK_D, chaikin([[-10, -7.2], [-6.6, -6.7], [-3.3, -7.2], [0, -6.7], [3.3, -7.2]], 1, false), 0.2);
  [[-9.2, -6.6, T.ROOF_R, T.ROOF_RD, 5], [-6.2, -3.8, T.ROOF_RD, T.BARK, 4.2], [-2.8, 0, T.ROOF_R, T.ROOF_RD, 5.3], [0.4, 2.7, T.ROOF_R, T.ROOF_RD, 3.6]].forEach(([a, b, t, d, l]) => { shape(p, 2, t, [[a, -7], [(a + b) / 2, -6.7], [b, -7], [b + 0.2, -7 + l], [(a + b) / 2 + 0.2, -7 + l - 0.3], [a + 0.2, -7 + l + 0.1]], 0.14); for (const f of [0.35, 0.72]) p.add(4, d, [[lerp(a, b, f), -6.8], [lerp(a, b, f) + 0.35, -6.8], [lerp(a, b, f) + 0.2, -7 + l - 0.2]]); p.add(5, T.GOLD_D, [[a + 0.15, -7 + l - 0.55], [b + 0.18, -7 + l - 0.6], [b + 0.18, -7 + l - 0.4], [a + 0.17, -7 + l - 0.35]]); });
  p.group(); p.add(0, T.ROOF_RD, chaikin([[-9, 0.6], [-5, 0.2], [-1, 0.8], [2, 0.4], [1, 1], [-3, 1.3], [-7, 1]], 2), LASUR); p.add(0, T.ROOF_RD, chaikin([[3, 1.6], [6, 2], [9.6, 1.7], [11, 2.4], [7, 2.6]], 2), LASUR);
  bottich(p, 5.4, 0, 3.4, 2.4, T.ROOF_R, T.STONE, T.ROCK_D); bottich(p, 9, 0.6, 3, 2.1, T.ROOF_RD, T.STONE, T.ROCK_D); bottich(p, 2.4, 1.6, 2.8, 1.8, T.GOLD_D, T.STONE, T.ROCK_D);
  southron(p, 6.8, -0.4, 0.54, -1, { pose: "reach", robe: T.WHITE_D, scarf: T.ROOF_RD }); p.group(); line(p, 0, T.BARK_L, [[7.4, -5.2], [5.2, -2]], 0.2); southron(p, -5.4, 1.4, 0.54, 1, { pose: "reach", robe: T.SAND, scarf: T.TOWER_M });
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[-9.4, 2], [-9, 0.9], [-7.4, 0.9], [-7, 2]], 1), 0.12); for (let i = 0; i < 7; i++) p.add(2, i % 2 ? T.ROOF_R : T.ROOF_RD, oval(-8.8 + (i % 4) * 0.42, 0.9 - Math.floor(i / 4) * 0.26, 0.26, 0.2, 7)); // Korb mit Färberwurzel
}
/** Ein Kriegsturm für den Rücken eines Mûmak, aufgebockt: Zimmermann, Lederbahnen, Gurte. */
export function howdahYard(p) {
  soil(p, 0, 0.8, 12.6, 3.4, T.SAND_D);
  p.group(); p.add(0, T.SHADOW, [[-6, 1.6], [6, 1.6], [9.4, -0.2], [-2, -0.4]]); for (const x of [-4.8, 4.8]) for (const s of [-1, 1]) line(p, 0, T.BARK_D, [[x + s * 1.1, 1.6], [x, -1.4]], 0.44, 0.36); // Böcke
  shape(p, 1, T.BARK, [[-6.2, -1.2], [6.2, -1.2], [6, -2], [-6, -2]], 0.16);
  for (const [x, w] of [[-5.2, 0.5], [-1.8, 0.42], [1.8, 0.42], [5.2, 0.5]]) { line(p, 1, T.INK, [[x, -1.9], [x * 0.86, -10.4]], w + 0.2, w); line(p, 2, T.BARK_L, [[x, -1.9], [x * 0.86, -10.4]], w, w * 0.8); }
  shape(p, 4, T.ROOF_RD, [[-5.6, -2], [5.6, -2], [5.2, -5.2], [-5.2, -5.2]], 0.16); p.add(6, T.BARK, [[1.6, -2], [5.6, -2], [5.2, -5.2], [1.5, -5.2]], HALB); for (let i = 0; i < 6; i++) p.add(7, T.GOLD_D, [[-4.8 + i * 1.8, -2.5], [-3.9 + i * 1.8, -4.4], [-3 + i * 1.8, -2.5]]); line(p, 7, T.GOLD_D, [[-5.2, -4.9], [5.2, -4.9]], 0.22);
  shape(p, 4, T.BARK, [[-5, -7.6], [5, -7.6], [4.9, -8.1], [-4.9, -8.1]], 0.12); shape(p, 5, T.THATCH_D, [[-4.8, -7.8], [-0.6, -7.8], [-0.7, -10], [-4.5, -10]], 0.13); for (let i = 0; i < 5; i++) line(p, 7, T.BARK, [[-4.4 + i * 0.85, -7.9], [-4.2 + i * 0.8, -9.9]], 0.12); // Flechtwerk, rechts noch offen
  line(p, 5, T.BARK_L, chaikin([[-4.6, -10.4], [0, -11.6], [4.6, -10.4]], 1, false), 0.32); line(p, 5, T.BARK_L, [[-4.6, -10.4], [4.6, -10.4]], 0.26); shape(p, 6, T.ROOF_R, chaikin([[-4.8, -10.3], [-2, -11.6], [0.2, -12], [0.6, -11], [-1.4, -10.4]], 1), 0.12);
  p.group(); line(p, 0, T.INK, [[7.4, 1.8], [5.4, -6.4]], 0.36); line(p, 1, T.BARK_L, [[7.4, 1.8], [5.4, -6.4]], 0.2); line(p, 1, T.BARK_L, [[8.6, 1.6], [6.4, -6.6]], 0.2); for (let i = 0; i < 6; i++) line(p, 2, T.BARK, [[7.2 - i * 0.29, 0.8 - i * 1.2], [8.35 - i * 0.29, 0.7 - i * 1.2]], 0.18); // Leiter
  southron(p, 6.9, -2.4, 0.5, -1, { pose: "reach", robe: T.WHITE_D, scarf: T.ROOF_RD }); southron(p, -8, 1.6, 0.54, 1, { pose: "reach", robe: T.EARTH, scarf: T.TOWER_M });
  // Bauchgurt, breit wie ein Mann, mit Messingringen
  tuch(p, [[-11.6, 2.4], [-10.6, 1.6], [-5.4, 2.3], [-1.6, 2.1], [-1.4, 3], [-5.6, 3.3], [-11, 3]], T.BARK, T.BARK_D, [[[-10.4, 2.3], [-6, 2.8], [-2, 2.6]]]); p.group(); for (const x of [-9.8, -6.8, -3.4]) { reif(p, 0, T.GOLD, x, 2.5, 0.5, 0.34, 0.17); }
  werkzeug(p, [2.6, 3], [4.6, 2.3], "axt", 0.22); p.group(); for (let i = 0; i < 9; i++) line(p, 0, T.THATCH, [[-1 + i * 0.8, 2.2 + (i % 3) * 0.4], [-0.6 + i * 0.8, 2 + (i % 3) * 0.4]], 0.16, 0.05); // Späne
}

// ---------------------------------------------------------------------------------------------- Wüste und ferner Süden
/** Spießböcke am Wasserloch, einer hält Wache. */
export function oryxPool(p) {
  soil(p, 0, 0.8, 13, 3.4, T.EARTH);
  p.flat(() => {
  p.group(); shape(p, 0, T.EARTH, chaikin([[-5.4, 1.4], [-3.4, 0], [1.4, -0.4], [5.2, 0.4], [5.8, 1.7], [2.4, 2.7], [-3, 2.7]], 2), 0.12); p.add(2, T.WATER, chaikin([[-4.4, 1.5], [-2.6, 0.5], [1.4, 0.2], [4.4, 0.8], [4.6, 1.7], [1.8, 2.2], [-2.4, 2.2]], 2)); p.add(3, T.WATER_L, chaikin([[-3, 1.3], [-1, 0.7], [1.6, 0.7], [0.4, 1.1], [-1.6, 1.5]], 2));
  });
  const bock = (x, y, k, s, pose) => {
    const at = placed(x, y, k, s), w = 0.14, drink = pose === "drink";
    p.group(); p.add(0, T.SHADOW, oval(x + k * 1.6, y + 0.05, 6.4 * k, 0.9 * k, 11));
    for (const l of [[[3.6, -6, 1.7], [3.9, -3, 0.75], [3.8, 0, 0.7]], [[-3.6, -6.2, 2.2], [-3.4, -3.2, 0.85], [-3.8, 0, 0.7]]]) shape(p, 0, T.SAND_D, at(tube(l)), w * 0.6);
    p.group(); for (const l of [[[2.7, -6, 1.9], [2.5, -3, 0.8], [2.4, 0, 0.75]], [[-4.8, -6.4, 2.6], [-5, -3.2, 0.95], [-5.4, 0, 0.75]]]) { shape(p, 0, T.WHITE_D, at(tube(l)), w); p.add(2, T.BARK_D, at(tube([[l[1][0], l[1][1] - 0.6, 0.9], [l[1][0], l[1][1] + 0.5, 0.7]], 0))); }
    line(p, 0, T.BARK_D, at([[-6, -8.6], [-6.8, -5.4], [-6.5, -4]]), 0.2 * k * 5, 0.05);
    shape(p, 0, T.WHITE_D, at(chaikin([[-6.2, -7], [-5.8, -9], [-3, -9.4], [0.4, -9], [3, -9.8], ...(drink ? [[6, -8], [8.6, -4], [9.2, -2.4], [7.4, -2.6], [5.4, -5.4]] : [[5, -12.2], [6.4, -14], [7.6, -13], [6.6, -10.4], [5.2, -7.4]]), [3.4, -5.4], [-1, -5.4], [-4.6, -5.6]], 1)), w);
    p.add(2, T.BARK, at([[-4.4, -6], [3.4, -6], [4, -5.6], [-1, -5.3], [-4.4, -5.5]])); p.add(2, T.SHADOW, at([[-5.8, -7], [0, -7], [4, -7], [3.4, -5.4], [-4.6, -5.6]]));
    shape(p, 3, T.WHITE, at(chaikin(drink ? [[8, -4.4], [9.4, -4], [10.6, -1.2], [10, -0.6], [8.8, -1.6]] : [[6, -14.2], [7.6, -14.4], [10.2, -12], [9.8, -11.3], [7.4, -12.2]], 1)), w * 0.8); p.add(5, T.BARK_D, at(drink ? [[9, -3.4], [9.8, -3], [10, -1.8], [9.4, -2]] : [[7.6, -13.7], [8.8, -13], [8.6, -12.3], [7.4, -12.8]])); // Gesichtsmaske
    for (const u of [0, 0.7]) line(p, 5, T.TOWER_M, at(drink ? [[8.4 + u * 0.4, -4.4], [6.4 + u, -8.8 - u], [3.6 + u, -12.4 - u]] : [[6.6 + u, -14.2], [4.6 + u, -18.6], [2 + u, -22.4]]), 0.55 * k, 0.12 * k);
  };
  bock(-6.8, 0, 0.42, 1, "drink"); bock(8.4, 0.8, 0.44, -1, "drink"); bock(1.4, -1.6, 0.4, -1, "stand"); bock(-10.6, 1.6, 0.36, 1, "stand");
  prints(p, [[-12, 3.4], [-8, 3], [-4.6, 3]], 0.8, 0.22, T.BARK); prints(p, [[11.6, 2.6], [8, 3.2], [5, 2.9]], 0.8, 0.22, T.BARK); halme(p, 5.6, 0.2, 6, 1.8, T.THATCH_D); halme(p, -4, 3, 5, 1.3, T.LEAF_D);
}
/** Einbaum in den Binsen, ein Fischer mit dem Speer, einer am Paddel. */
export function dugout(p) {
  p.group(); p.add(0, T.SHADOW, chaikin([[-7, 1.2], [0, 1.7], [7.4, 1.1], [6, 2], [-5, 2.1]], 1), HALB); line(p, 0, T.FOAM, chaikin([[-9.4, 1.6], [-6, 2.1], [0, 2.2]], 1, false), 0.16, 0.05); line(p, 0, T.FOAM, [[7.8, 1.2], [9.4, 1.6]], 0.16, 0.05);
  southron(p, -3.6, 0.6, 0.54, 1, { pose: "sit", robe: T.THATCH_D, scarf: T.BARK });
  shape(p, 0, T.BARK, chaikin([[-7.8, -1.2], [-6.2, -0.3], [0, 0.1], [6.2, -0.3], [8, -1.4], [6.8, 0.9], [3, 1.6], [-3.6, 1.6], [-6.8, 0.8]], 1), 0.17); p.add(2, T.BARK_D, chaikin([[-6.8, 0.7], [-3, 1], [3, 1], [6.8, 0.7], [3, 1.55], [-3.6, 1.55]], 1)); for (let i = 0; i < 9; i++) p.add(3, T.THATCH, [[-5.6 + i * 1.3, 0.75], [-5 + i * 1.3, 0.2], [-4.4 + i * 1.3, 0.75]]);
  // Stehender mit Dreizack: schmaler Körper im Lendentuch
  p.group(); line(p, 0, T.INK, [[1.6, -6.4], [7, 1.6]], 0.27, 0.22); line(p, 1, T.BARK_L, [[1.6, -6.4], [7, 1.6]], 0.15, 0.12); for (const u of [2.6, 3.7]) shape(p, 0, T.BARK, tube([[3.1, -2.4, 0.62], [u, -1.2, 0.44], [u + 0.1, 0.1, 0.36]], 1), 0.09); shape(p, 2, T.BARK, chaikin([[2.5, -2.4], [2.5, -4.4], [3, -5], [3.7, -4.8], [3.8, -3.4], [3.6, -2.2]], 1), 0.1); shape(p, 4, T.ROOF_RD, [[2.4, -2.7], [3.8, -2.5], [3.9, -1.5], [2.3, -1.6]], 0.09); shape(p, 4, T.BARK, tube([[3.4, -4.6, 0.46], [4.2, -3.8, 0.36], [3.9, -2.9, 0.3]], 1), 0.08); shape(p, 5, T.BARK_D, oval(3.2, -5.5, 0.46, 0.52, 10), 0.09); shape(p, 4, T.BARK, tube([[2.8, -4.6, 0.46], [2, -4.8, 0.36], [2.2, -5.5, 0.3]], 1), 0.08);
  p.group(); line(p, 0, T.BARK_L, [[-2, -1.6], [-1, 2]], 0.18); for (let i = 0; i < 3; i++) p.add(1, i % 2 ? T.STONE_L : T.STONE, chaikin([[-0.8 + i * 0.7, 0.1], [0 + i * 0.7, -0.3], [0.6 + i * 0.7, 0], [0 + i * 0.7, 0.2]], 1)); // Fang
}
