/** Nahaufnahmen aus Rhûn, Dorwinion und dem fernen Osten (Stufe 4 bis 6). Texte und Lagen: nah.js. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, rect, shape, soil } from "../../hires_kit.js";
import { hearth, yurt } from "./bau.js";
import { HAUCH, bottich, fass, fels, halme, rad, reif, werkzeug } from "./nah_teile.js";
import { prints, southron, tube } from "./wesen.js";

/** Fässer für den Keller des Waldelbenkönigs: gerollt, gestempelt, bereit für das Floß. */
export function elvenkingBarrels(p) {
  soil(p, 0, 0.8, 11.4, 3, T.EARTH);
  const blatt = [[[0, 0.7], [0, -0.7]], [[0, 0.1], [0.55, -0.35]], [[0, 0.1], [-0.55, -0.35]], [[0, 0.5], [0.45, 0.2]], [[0, 0.5], [-0.45, 0.2]]];
  p.flat(() => {
  p.group(); for (const y of [0.2, 1.6]) { line(p, 0, T.INK, [[-9.6, y], [7.4, y - 0.4]], 0.42); line(p, 1, T.BARK_L, [[-9.6, y], [7.4, y - 0.4]], 0.27); }
  });  // Rollbalken
  p.card(-1, 0.8, () => {
  fass(p, -5.6, 0.6, 4, 3.6, blatt, T.ROOF_RD); fass(p, -1.2, 0.5, 4, 3.6, blatt, T.ROOF_RD); fass(p, -3.2, -2.6, 4, 3.5, blatt, T.ROOF_RD); fass(p, 4.4, 1.1, 4.2, 3.8, blatt, T.ROOF_RD);
  }, { slim: 0.7 });
  southron(p, 8, 1.6, 0.56, -1, { pose: "reach", robe: T.LEAF_D, scarf: T.THATCH });
  // Böttcher kniet mit dem Brenneisen
  southron(p, -9.4, 1.9, 0.56, 1, { pose: "sit", robe: T.ROOF_BD, scarf: T.THATCH_D }); p.group(); line(p, 0, T.INK, [[-8.4, -0.2], [-6.9, -1]], 0.32); line(p, 1, T.STONE, [[-8.4, -0.2], [-6.9, -1]], 0.18); p.add(2, T.LAVA, oval(-6.9, -1, 0.26, 0.32, 9)); p.add(3, T.SMOKE, chaikin([[-6.9, -1.4], [-7.2, -2.6], [-6.6, -3.8], [-6.2, -2.6]], 2), HAUCH);
  hearth(p, -11.2, 1.4, 0.6); p.group(); for (let i = 0; i < 6; i++) line(p, 0, i % 2 ? T.BARK_L : T.THATCH_D, chaikin([[-3 + i * 0.7, 2.6], [-1.2 + i * 0.7, 2.3], [0.6 + i * 0.7, 2.7]], 1, false), 0.28); // Dauben
  p.group(); for (const [x, y] of [[4.4, 2.9], [5.6, 3.1]]) reif(p, 0, T.ASH, x, y, 1.1, 0.42, 0.17); werkzeug(p, [7, 3.1], [8.6, 2.6], "hammer", 0.2);
}
/** Stellmacher der Wagenfahrer: Rad auf dem Bock, Felgen, Nabe, ein Wagenkasten ohne Räder. */
export function wheelwright(p) {
  soil(p, 0, 0.8, 12.4, 3.2, T.EARTH);
  // Wagenkasten auf Klötzen
  p.group(); p.add(0, T.SHADOW, [[1, 0.6], [11, 0.6], [12.4, -0.4], [3, -0.6]]); for (const x of [2.6, 9.4]) shape(p, 0, T.BARK_D, rect(x - 0.5, -1.2, x + 0.5, 0.6), 0.12); shape(p, 1, T.BARK, [[1, -1.1], [11, -1.1], [11.6, -4.6], [0.4, -4.6]], 0.17); p.add(3, T.BARK_D, [[1, -1.1], [11, -1.1], [11.15, -2], [0.85, -2]]);
  for (let i = 0; i < 7; i++) line(p, 4, T.INK, [[1.8 + i * 1.4, -1.2], [1.6 + i * 1.45, -4.5]], 0.12); for (const y of [-2.4, -4]) line(p, 4, T.ROOF_RD, [[0.7, y], [11.3, y]], 0.34); for (let i = 0; i < 6; i++) p.add(5, T.GOLD_D, [[1.4 + i * 1.7, -3], [2 + i * 1.7, -3.7], [2.6 + i * 1.7, -3], [2 + i * 1.7, -2.6]]);
  p.group(); for (const x of [1.4, 4.4, 7.6, 10.6]) line(p, 0, T.BARK_L, chaikin([[x, -4.6], [x - 0.2, -7.4], [x + 0.6, -9]], 1, false), 0.26); line(p, 1, T.BARK_L, [[2, -9], [11.2, -9]], 0.22); // Spriegel ohne Plane
  // Rad in Arbeit auf dem Bock
  p.group(); for (const s of [-1, 1]) line(p, 0, T.BARK_D, [[-4 + s * 1.7, 1], [-4 + s * 0.4, -2.4]], 0.4); rad(p, -4, -2.6, 2.7, 0.92, { spokes: 10, tone: T.BARK_L });
  southron(p, -7.4, 1.2, 0.58, 1, { pose: "reach", robe: T.EARTH, scarf: T.ROOF_RD }); werkzeug(p, [-5.4, -3], [-3.6, -4.6], "hammer", 0.2);
  // Nabe, Felgenstücke, Speichen
  p.group(); for (let i = 0; i < 7; i++) line(p, i % 2, i % 2 ? T.THATCH : T.BARK_L, [[-11.6 + i * 0.34, 1.6], [-9.6 + i * 0.3, 0.6 - (i % 3) * 0.2]], 0.26); for (const [x, y] of [[-1.4, 2.2], [0.6, 2.6], [2.8, 2.2]]) shape(p, 2, T.BARK_L, tube([[x - 1, y, 0.42], [x, y - 0.5, 0.46], [x + 1, y, 0.42]], 1), 0.1);
  bottich(p, 5.6, 2.2, 2, 1.2, T.WATER); for (let i = 0; i < 14; i++) line(p, 9, T.THATCH, [[-7 + i * 0.5, 2 + (i % 4) * 0.28], [-6.7 + i * 0.5, 1.9 + (i % 4) * 0.28]], 0.14, 0.05);
}
/** Filz für die Jurten: Eine Rolle liegt im Gras, zwei Frauen rollen sie mit den Unterarmen. */
export function feltRollers(p) {
  soil(p, 0, 0.8, 11, 3, T.THATCH_D); yurt(p, 7.6, -1.6, 3.2);
  p.flat(() => {
  p.group(); p.add(0, T.SHADOW, [[-7.6, 2.1], [2.6, 2.1], [2.8, 1.2], [-7.4, 1.2]]); shape(p, 0, T.WHITE_D, chaikin([[-9.4, 2.4], [-8.8, 0.8], [-3, 0.4], [2.2, 0.6], [3.2, 2], [-3, 2.7]], 1), 0.13); // Filzbahn
  for (const c of [[[-8, 1.7], [-6.8, 1.2], [-5.6, 1.8], [-6.8, 2.2]], [[-3.6, 2.3], [-2.4, 1.9], [-1.2, 2.3], [-2.4, 2.6]], [[-0.4, 2.2], [0.8, 1.8], [2, 2.1], [0.8, 2.4]]]) shape(p, 2, T.ROOF_RD, chaikin(c, 1), 0.08);
  });
  p.card(-2.8, 1, () => {
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[-7.6, 0.9], [-7.8, -0.3], [-3, -0.6], [2, -0.4], [2.2, 0.8], [-3, 1.1]], 1), 0.15); p.add(2, T.STONE_L, [[-7.5, 0.5], [2.1, 0.3], [2.1, 0.8], [-3, 1.05], [-7.5, 0.85]]); p.add(3, T.THATCH_D, oval(2.1, 0.2, 0.34, 0.6, 12)); reif(p, 4, T.BARK, 2.1, 0.2, 0.18, 0.36, 0.1); for (const x of [-6, -3.4, -0.8]) line(p, 4, T.BARK, chaikin([[x, -0.6], [x + 0.25, 0.2], [x, 1]], 1, false), 0.18);
  }, { slim: 0.7 });  // Schnüre
  southron(p, -5.4, -0.4, 0.56, 1, { pose: "sit", robe: T.ROOF_BD, scarf: T.WHITE_D }); southron(p, -1.2, -0.4, 0.56, -1, { pose: "sit", robe: T.ROOF_RD, scarf: T.THATCH });
  // Wolle auf der Matte, Rute, Wasserkanne
  p.group(); for (let i = 0; i < 8; i++) shape(p, i % 2, i % 3 ? T.WHITE_D : T.STONE_L, chaikin(oval(-10 + (i % 4) * 0.8, 0.3 - Math.floor(i / 4) * 0.6, 0.72, 0.5, 8), 1), 0.08); line(p, 3, T.BARK, [[-11.4, 1.4], [-8.4, 0.2]], 0.17); bottich(p, 4.8, 2.4, 1.8, 1.3, T.WATER);
  halme(p, -11.6, 1.8, 6, 1.4); halme(p, 9.6, 1.6, 6, 1.6);
}
/** Stein am Weg, vor dem die Spur ausweicht: dunkler Keil, umgekehrt gelegte Hufeisen, erloschene Schalen. */
export function shunnedStone(p) {
  soil(p, 0, 0.8, 9.4, 2.8, T.EARTH);
  prints(p, [[-12, 2.4], [-7.4, 2.4], [-4.6, 4.2], [2, 4.8], [6.4, 3], [11.4, 2.4]], 1, 0.26, T.BARK_D);
  p.group(); p.add(0, T.SHADOW, [[-2, 0.8], [2.2, 0.8], [7.4, -1.6], [5, -2.6], [0, -1]]);
  shape(p, 1, T.TOWER_M, [[-2.2, 0.7], [-1.9, -4.4], [-1.1, -9.8], [-0.2, -12.6], [0.7, -10.4], [1.6, -5], [2.2, 0.7]], 0.22); p.add(3, T.TOWER_D, [[0.4, 0.7], [0.4, -6], [-0.2, -12.6], [0.7, -10.4], [1.6, -5], [2.2, 0.7]]); line(p, 4, T.ROCK_D, [[-1.8, -4.4], [-1, -9.6], [-0.3, -12.2]], 0.24, 0.07);
  shape(p, 4, T.INK, [[-1.1, -6.8], [-0.4, -7.7], [0.4, -7], [0.3, -5.4], [-0.4, -4.8], [-1, -5.4]], 0.1); for (let i = 0; i < 3; i++) line(p, 4, T.ASH, [[-1.4 + i * 0.2, -3.6 + i * 0.9], [1.2, -3.3 + i * 0.9]], 0.13, 0.05); // leere Nische: ein Gesicht, das fehlt
  for (const [x, y] of [[-3.6, 1.5], [-1.6, 2.1], [0.9, 2.1], [3, 1.5]]) { p.group(); shape(p, 0, T.TOWER_M, chaikin([[x - 0.8, y - 0.5], [x + 0.8, y - 0.5], [x + 0.4, y], [x - 0.4, y]], 1), 0.1); p.add(2, T.ASH, oval(x, y - 0.5, 0.62, 0.17, 9)); }
  p.group(); for (let i = 0; i < 4; i++) { const x = -6.6 + i * 0.5, y = 0.9 - (i % 2) * 0.3; line(p, i, T.STONE, Array.from({ length: 9 }, (_, j) => [x + Math.cos(0.5 - j * 0.52) * 0.6, y + Math.sin(0.5 - j * 0.52) * 0.5]), 0.24, 0.16); }
  p.group(); line(p, 0, T.BARK_D, [[5.6, 1], [5.2, -3.6]], 0.28); for (let i = 0; i < 3; i++) line(p, 1, T.TOWER_M, chaikin([[5.2, -3.5 + i * 0.5], [6.4, -3.2 + i * 0.5], [7.4, -2.6 + i * 0.7]], 1, false), 0.26, 0.05); halme(p, 7, 1.6, 6, 1.6); fels(p, -7.8, 0, 1.5, 1);
}
