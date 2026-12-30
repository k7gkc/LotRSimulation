/**
 * Vorhandene Orte und Szenen aus der Nähe: Die Zeichnung bleibt, darüber kommen Einzelheiten, die erst ab etwa 11x
 * groß genug sind. Größe und Umriss der Orte ändern sich nicht. Dazu Funde, die für ihre Umgebung zu groß waren.
 */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { hung, jars } from "./bau.js";
import { corsairYard } from "./funde.js";
import { HALB, HAUCH, bottich, fass, kies, r, reif, werkzeug } from "./nah_teile.js";
import { PLACES as ORTE } from "./places.js";
import { pileVillage } from "./doerfer.js";
import { eastDwarfHall, forges, grainQuay, wagonFort } from "./szenen.js";
import { southron, thrall, tube } from "./wesen.js";

/** Alte Zeichnung, darüber das Neue. */
const mit = (draw, mehr) => (p, v) => { draw(p, v); mehr(p); };
const seil = (p, l, pts, w = 0.12, t = T.THATCH_D) => line(p, l, t, chaikin(pts, 2, false), w);
/** Möwe im Flug, nur zwei Schwingen. */
const moewe = (p, x, y, k) => line(p, 0, T.WHITE, chaikin([[x - k, y - k * 0.3], [x - k * 0.4, y - k * 0.5], [x, y], [x + k * 0.5, y - k * 0.55], [x + k, y - k * 0.2]], 1, false), k * 0.2, k * 0.1);
/** Ork auf der Mauer, nur Kopf, Schultern und Speer. */
const posten = (p, x, y) => { p.add(0, T.INK, chaikin([[x - 0.34, y], [x - 0.3, y - 0.5], [x - 0.12, y - 0.95], [x + 0.14, y - 0.95], [x + 0.32, y - 0.5], [x + 0.34, y]], 1)); line(p, 0, T.INK, [[x + 0.42, y], [x + 0.46, y - 1.9]], 0.12, 0.08); p.add(1, T.STONE, [[x + 0.36, y - 1.85], [x + 0.47, y - 2.3], [x + 0.57, y - 1.85]]); };

/** Umbar: Anlegeringe, Algen am Kai, Netze, Lasten und Leute auf der Hafenmauer. */
function umbarNah(p) {
  p.group(); for (let i = 0; i < 26; i++) { const x = -8.2 + i * 1.08 + r(p, -0.2, 0.2); if (Math.abs(x - 0.5) < 1.6) continue; p.add(0, T.MOSS, [[x - 0.4, 3], [x - 0.3, 2.5 - p.rng() * 0.4], [x + 0.1, 2.3 - p.rng() * 0.5], [x + 0.4, 3]], HALB); } // Algen, wo das Wasser steht
  for (const x of [-6.6, 3.9, 7.8, 12.6, 16.8]) { reif(p, 1, T.BARK_D, x, 1.4, 0.3, 0.36, 0.13); p.add(1, T.STONE, oval(x, 1, 0.13, 0.13, 6)); }
  seil(p, 1, [[7.8, 1.7], [8.6, 2.7], [9.3, 3.1]]); seil(p, 1, [[-6.6, 1.7], [-7.4, 2.7], [-8, 3]]);
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[11, -0.9], [14.1, -0.9], [13.8, 1.3], [12.9, 0.7], [12, 1.5], [11.2, 0.8]], 1), 0.08); for (let i = 0; i < 6; i++) { line(p, 2, T.BARK_D, [[11.1 + i * 0.5, -0.8], [11.4 + i * 0.42, 1]], 0.07); line(p, 2, T.BARK_D, [[13.9 - i * 0.5, -0.8], [13.6 - i * 0.42, 1]], 0.07); } // Netz über der Mauer
  jars(p, -5.8, -1.1, 3); for (const [x, s, t, c, o] of [[-3.4, 1, T.ROOF_RD, T.STONE_L, "reach"], [4.4, -1, T.EARTH, T.WHITE_D, "stand"], [9.2, 1, T.TOWER_M, T.ROOF_R, "stand"], [15.9, -1, T.ROOF_BD, T.SAND, "reach"]]) southron(p, x, -0.9, 0.17, s, { robe: t, scarf: c, pose: o, spear: x > 9 && x < 10 });
  hung(p, -5.2, -2.4, -4.6, 1.4, [T.ROOF_R, T.WHITE_D, T.ROOF_BD]); // Wäsche auf dem Dach
  p.group(); for (const [x, y] of [[-0.4, -8.4], [3.8, -11.2], [1.2, -15.2]]) line(p, 0, T.TOWER_D, chaikin([[x, y], [x + 0.4, y + 1.1], [x + 0.1, y + 1.9], [x + 0.6, y + 3]], 1, false), 0.14, 0.05); // Risse im Turm der Númenórer
  for (let i = 0; i < 5; i++) p.add(0, T.STONE, oval(6 + i * 0.5, -5.8 + (i % 2) * 0.2, 0.3, 0.2, 6)); moewe(p, -11, -9, 0.9); moewe(p, 9.4, -15.6, 0.7); moewe(p, 17.6, -8.6, 0.8);
}
/** Minas Morgul: Tropfen am Tor, Ketten, Blumen mit Stiel am Bach, Nebel auf der Brücke. */
function morgulNah(p) {
  p.group(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.add(0, i % 2 ? T.STONE : T.ASH, oval(s * 2.55, -1.4 + i * 0.62, 0.16, 0.26, 7)); // Kette am Tor
  for (const s of [-1, 1]) { shape(p, 1, T.ROCK_D, tube([[s * 2.1, 2.6, 0.34], [s * 2.3, 0.8, 0.34], [s * 1.9, -0.8, 0.3], [s * 2.2, -2, 0.36], [s * 1.7, -2.6, 0.2]], 2), 0.08); p.add(3, T.GHOST, oval(s * 1.98, -2.36, 0.08, 0.08, 5)); } // Schlangen an den Pfosten
  for (const [x, y] of [[-8.6, -1.6], [-4.8, 0.4], [5.6, 0], [9.8, -1.8], [-5.4, -5.4], [4.2, -5.2], [1.8, -9.2]]) { p.add(1, T.GHOST_D, chaikin([[x - 0.14, y], [x + 0.14, y], [x + 0.1, y + 1.6], [x, y + 2.1], [x - 0.12, y + 1.5]], 1), HALB); line(p, 2, T.GHOST, [[x, y], [x + 0.03, y + 1.1]], 0.1, 0.04); }
  p.group(); for (const [x, y] of [[-4.6, 7.2], [-6, 7.7], [-3.6, 8], [4.4, 7.5], [5.8, 7.9], [7.2, 7.2], [-7.6, 6.9]]) { line(p, 0, T.GHOST_D, chaikin([[x, y], [x + 0.14, y - 0.6], [x + 0.1, y - 1]], 1, false), 0.12, 0.08); p.add(1, T.WHITE_D, chaikin([[x + 0.1, y - 0.9], [x - 0.34, y - 1.4], [x - 0.02, y - 1.24], [x + 0.12, y - 1.6], [x + 0.26, y - 1.24], [x + 0.56, y - 1.36]], 1)); }
  for (const c of [[[-3, 4.8], [-1, 4.4], [1.2, 5], [3.4, 4.5]], [[-2.4, 6.6], [0, 6.2], [2.6, 6.8]]]) line(p, 2, T.GHOST, chaikin(c, 2, false), 0.8, 0.2, HAUCH);
}
/** Cirith Ungol: eingesponnene Beute, Knochen auf den Stiegen, die Wächter am Tor, Seile und Schilde am Turm. */
function cirithNah(p) {
  p.group(); for (const [x, y, k] of [[-13.6, -1, 1], [-11.6, -0.6, 0.8]]) { line(p, 0, T.STONE_L, [[x, y - 1.6 * k], [x, y - 0.6 * k]], 0.09); shape(p, 1, T.STONE_L, chaikin([[x - 0.32 * k, y - 0.6 * k], [x + 0.32 * k, y - 0.6 * k], [x + 0.42 * k, y + 0.6 * k], [x, y + 1.3 * k], [x - 0.42 * k, y + 0.5 * k]], 1), 0.08); for (let i = 0; i < 4; i++) line(p, 3, T.STONE, [[x - 0.36 * k, y - 0.3 * k + i * 0.36 * k], [x + 0.36 * k, y - 0.14 * k + i * 0.36 * k]], 0.08); }
  for (const c of [[[-14.6, 0.4], [-15.4, 1.4], [-16.4, 2.2]], [[-10.6, 0.4], [-10, 1.4], [-9.2, 2.2]], [[-12.6, -2.6], [-12, -4.2], [-10.6, -5.4]]]) line(p, 1, T.STONE_L, chaikin(c, 1, false), 0.1, 0.05);
  for (const [x, y] of [[-15, 2.6], [-14, 2.9], [-10.4, 2.8]]) { p.add(1, T.WHITE_D, oval(x, y, 0.34, 0.28, 9)); p.add(2, T.INK, oval(x + 0.1, y, 0.09, 0.08, 5)); line(p, 1, T.WHITE_D, [[x + 0.4, y + 0.2], [x + 1.1, y + 0.05]], 0.13); }
  p.group(); for (const s of [-1, 1]) { const x = 4.4 + s * 2; shape(p, 0, T.ASH, [[x - 0.6, 1.9], [x - 0.5, 1], [x + 0.5, 1], [x + 0.6, 1.9]], 0.1); shape(p, 1, T.ASH, chaikin([[x - 0.5, 1.1], [x - 0.5, -0.1], [x - 0.8, -0.9], [x - 0.3, -0.7], [x, -1.4], [x + 0.3, -0.7], [x + 0.8, -0.9], [x + 0.5, -0.1], [x + 0.5, 1.1]], 1), 0.1); p.add(3, T.WINDOW, oval(x, -0.95, 0.08, 0.07, 5)); }
  for (const [x, y, t] of [[8.6, -1.4, T.ROOF_RD], [9.8, -1.2, T.TOWER_M], [7.5, -1.2, T.BARK]]) { shape(p, 2, t, oval(x, y, 0.46, 0.52, 12), 0.09); p.add(4, T.STONE, oval(x, y, 0.13, 0.14, 7)); } seil(p, 2, [[6.9, -9.4], [8.4, -6], [10.6, -5.2]], 0.1, T.BARK_L);
  for (const [x, y] of [[2.2, -8.8], [7.6, -14.4], [10.4, -6.2]]) { posten(p, x, y); }
}
/** Schwarzes Tor: Nieten, Ketten und Pfeilnarben, Wachen zwischen den Zinnen, Werkzeug der Trolle am Fuß. Form unverändert. */
function torNah(p) {
  p.group(); for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { p.add(0, T.STONE, oval(s * (0.5 + i * 0.34), -2.35 + i * 0.05, 0.08, 0.08, 6)); p.add(0, T.STONE, oval(s * (0.5 + i * 0.34), -1.65 - i * 0.02, 0.08, 0.08, 6)); } reif(p, 1, T.TOWER_D, s * 1.2, 0.4, 0.52, 0.62, 0.22); reif(p, 2, T.ASH, s * 1.2, 0.4, 0.52, 0.62, 0.1); p.add(2, T.STONE, oval(s * 1.2, -0.3, 0.2, 0.15, 8)); }
  for (const [x, y] of [[-3.8, -4.9], [-4.4, 0.6], [2.1, -5], [4.8, -1.9], [3.7, 1]]) { line(p, 1, T.STONE_L, [[x - 0.3, y - 0.24], [x + 0.34, y + 0.2]], 0.1, 0.04); line(p, 1, T.INK, [[x - 0.26, y - 0.14], [x + 0.36, y + 0.3]], 0.1, 0.04); } // Kratzer im Eisen
  for (const [x, y] of [[-9.6, -2.8], [-8.2, -5.2], [8.8, -1.6]]) { line(p, 1, T.BARK, [[x, y], [x - 0.8, y - 0.7]], 0.11); p.add(2, T.STONE_L, [[x - 0.7, y - 0.6], [x - 1.1, y - 0.7], [x - 0.95, y - 1]]); } // alte Pfeile Gondors
  p.group(); for (const x of [-8.9, -4.2, 0.6, 5.6, 9]) posten(p, x, -7.7);
  werkzeug(p, [-7.6, 3.3], [-5.9, 2.9], "hammer", 0.2); p.group(); for (let i = 0; i < 5; i++) reif(p, i % 2, i % 2 ? T.ASH : T.STONE, 4.4 + i * 0.6, 3.1 + (i % 2) * 0.1, 0.38, 0.2, 0.13); kies(p, 0, 3.4, 8, 0.4, 9, [T.ROCK_D, T.STONE, T.TOWER_M]);
}
/** Werft: Nähte aus Werg, Pechnasen, Werkzeug, ein Auge am Steven. */
function werftNah(p) {
  p.group(); for (let i = 0; i < 22; i++) { const x = -11.4 + (i % 11) * 1.15, y = -1.9 - Math.floor(i / 11) * 1.5 - (x < -8 ? 0.8 : 0); p.add(0, T.STONE, oval(x, y, 0.09, 0.09, 5)); } for (const x of [-7.6, -4.4, -1.2]) line(p, 0, T.INK, [[x, -1.2], [x + 0.05, 0.2]], 0.24, 0.06);
  p.add(1, T.WHITE_D, chaikin([[-13, -5.4], [-12.4, -5.9], [-11.6, -5.4], [-12.4, -5]], 1)); p.add(2, T.ROOF_RD, oval(-12.35, -5.42, 0.24, 0.27, 9)); p.add(3, T.INK, oval(-12.35, -5.42, 0.11, 0.2, 7)); // gemaltes Auge
  p.group(); line(p, 0, T.BARK_L, [[-6.8, 2.2], [-6.2, -4.6]], 0.17); line(p, 0, T.BARK_L, [[-5.9, 2.2], [-5.5, -4.6]], 0.17); for (let i = 0; i < 8; i++) line(p, 1, T.BARK_L, [[-6.7 + i * 0.07, 1.4 - i * 0.8], [-5.9 + i * 0.05, 1.4 - i * 0.8]], 0.12); southron(p, -6.1, -2.6, 0.24, 1, { pose: "reach", robe: T.EARTH, scarf: T.ROOF_R }); // Kalfaterer auf der Leiter
  werkzeug(p, [7.4, 4.9], [8.6, 4.5], "axt", 0.13); p.group(); for (let i = 0; i < 12; i++) line(p, 0, T.THATCH, [[5.4 + (i % 6) * 0.7, 4.6 + (i % 4) * 0.28], [5.8 + (i % 6) * 0.7, 4.5 + (i % 4) * 0.28]], 0.12, 0.05); seil(p, 1, [[-10, 4.6], [-9, 4.2], [-8.2, 4.8], [-7.4, 4.4]], 0.16); for (let i = 0; i < 3; i++) shape(p, 2 + i * 2, i % 2 ? T.THATCH : T.THATCH_D, oval(2.8, 4.7 - i * 0.2, 0.72 - i * 0.1, 0.26, 11), 0.07);
}
/** Wagenburg: Kessel am Dreibein, Sättel, Wäscheleine, ein Rad auf dem Bock, Milchschläuche. */
function wagenNah(p) {
  p.group(); for (const c of [[[1.6, 0.4], [2.6, -2.6]], [[3.6, 0.4], [2.6, -2.6]], [[2.8, -0.3], [2.6, -2.6]]]) line(p, 0, T.BARK_D, c, 0.13); line(p, 0, T.INK, [[2.6, -2.5], [2.6, -1.4]], 0.08); shape(p, 1, T.TOWER_M, chaikin([[2, -1.4], [3.2, -1.4], [3, -0.6], [2.2, -0.6]], 1), 0.1); p.add(3, T.SMOKE, chaikin([[2.4, -1.6], [2.2, -2.8], [2.9, -4], [3, -2.6]], 2), HAUCH);
  p.group(); line(p, 0, T.BARK, [[-2.2, 4.4], [1.2, 4.4]], 0.16); for (const x of [-1.8, 0.8]) line(p, 0, T.BARK, [[x, 4.4], [x, 5.1]], 0.14); for (const [x, t] of [[-1.2, T.ROOF_RD], [0.2, T.BARK_L]]) { shape(p, 1, t, chaikin([[x - 0.55, 4.5], [x - 0.5, 4], [x - 0.1, 4.2], [x + 0.5, 3.9], [x + 0.55, 4.5], [x + 0.3, 5], [x - 0.3, 5]], 1), 0.09); line(p, 3, T.GOLD_D, [[x - 0.4, 4.5], [x + 0.4, 4.5]], 0.1); } // Sättel auf dem Balken
  hung(p, -9.6, -6.8, -0.2, 2.2, [T.WHITE_D, T.ROOF_BD, T.ROOF_RD]); bottich(p, 6, 3.4, 1.3, 0.9, T.WATER); 
  p.group(); for (const [x, y] of [[-2.6, 2], [-1.9, 2.2]]) { line(p, 0, T.BARK_D, [[x, y], [x + 0.3, y - 1.5]], 0.1); shape(p, 1, T.EARTH, chaikin([[x + 0.1, y - 1.3], [x + 0.6, y - 1.2], [x + 0.7, y - 0.4], [x + 0.3, y - 0.1], [x, y - 0.5]], 1), 0.08); } // Milchschläuche
}
/** Zwergenhalle: Knoten im Sturz, Angeln, Türring, Erz und Waage auf den Stufen. */
function halleNah(p) {
  p.group(); for (let i = 0; i < 8; i++) { const x = -2.4 + i * 0.68; reif(p, i % 2, T.GOLD_D, x, -12.9, 0.42, 0.34, 0.11); } // Flechtband über dem Tor
  for (const [x, y] of [[-3, 0], [-3, -4.4], [-3, -8.2]]) { shape(p, 1, T.BARK, [[x, y - 0.3], [x + 0.9, y - 0.12], [x + 0.9, y + 0.12], [x, y + 0.3]], 0.07); p.add(3, T.GOLD, oval(x + 0.2, y, 0.08, 0.08, 6)); }
  reif(p, 2, T.BARK_D, -0.5, -4.1, 0.26, 0.38, 0.13); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) line(p, 1, T.ASH, [[s * 5.75, -8.8 + i * 0.44], [s * (5.45 + (i % 2) * 0.55), -8.6 + i * 0.44]], 0.1); // Zickzack am Rahmen
  p.group(); line(p, 0, T.GOLD_D, [[5.2, 2.6], [5.2, 0.6]], 0.13); line(p, 0, T.GOLD_D, [[4.2, 0.8], [6.2, 0.7]], 0.11); for (const x of [4.3, 6.1]) { line(p, 0, T.GOLD_D, [[x, 0.8], [x - 0.3, 1.6]], 0.06); line(p, 0, T.GOLD_D, [[x, 0.8], [x + 0.3, 1.6]], 0.06); shape(p, 1, T.GOLD, chaikin([[x - 0.4, 1.6], [x + 0.4, 1.6], [x + 0.2, 1.85], [x - 0.2, 1.85]], 1), 0.06); } for (const [x, t] of [[6, T.WATER_L], [6.2, T.LAVA]]) p.add(3, t, [[x - 0.13, 1.6], [x, 1.35], [x + 0.13, 1.6]]);
  shape(p, 2, T.BARK, [[-6.6, 4.4], [-6.8, 3.4], [-4.8, 3.4], [-5, 4.4]], 0.1); for (let i = 0; i < 6; i++) shape(p, 4, i % 3 ? T.EARTH : T.GOLD_D, [[-6.6 + i * 0.32, 3.5], [-6.5 + i * 0.32, 3.05], [-6.2 + i * 0.32, 3], [-6.1 + i * 0.32, 3.5]], 0.06); for (const x of [-6.4, -5.2]) { p.add(5, T.INK, oval(x, 4.5, 0.32, 0.32, 10)); p.add(6, T.STONE, oval(x, 4.5, 0.15, 0.15, 8)); } // Karren mit Erz
}
/** Schmieden: Zange, Löschtrog, Rohlinge, Funken über dem Amboss. */
function schmiedeNah(p) {
  bottich(p, -7.6, 3.9, 2, 1, T.WATER, T.BARK, T.BARK_D); p.group(); p.add(0, T.SMOKE, chaikin([[-8, 2.8], [-8.4, 1.4], [-7.4, 0.2], [-6.9, 1.6]], 2), HAUCH);
  for (let i = 0; i < 8; i++) { const a = -2.6 + i * 0.3, l = r(p, 0.8, 1.7); line(p, 1, i % 2 ? T.LAVA_H : T.LAVA, [[-9.6 + Math.cos(a) * l * 0.6, 0.8 + Math.sin(a) * l * 0.6], [-9.6 + Math.cos(a) * l, 0.8 + Math.sin(a) * l]], 0.13, 0.04); }
  werkzeug(p, [-13.4, 4.5], [-11.9, 4.2], "hammer", 0.15); p.group(); for (const s of [-1, 1]) line(p, 0, T.STONE, chaikin([[-10.8, 4.6 + s * 0.2], [-9.9, 4.5], [-9.2, 4.5 - s * 0.24], [-8.8, 4.5 - s * 0.05]], 1, false), 0.12);
  for (let i = 0; i < 6; i++) shape(p, i, i === 2 ? T.LAVA : T.ASH, [[1.4 + i * 0.26, 5.3 - i * 0.16], [3 + i * 0.26, 5.1 - i * 0.16], [3.05 + i * 0.26, 5.25 - i * 0.16], [1.45 + i * 0.26, 5.45 - i * 0.16]], 0.06); // Rohlinge
  p.group(); for (const [x, y] of [[-10, -11.8], [0.6, -15.2], [10.6, -10.8]]) for (let i = 0; i < 4; i++) p.add(0, i % 2 ? T.LAVA_H : T.LAVA, oval(x + r(p, -0.9, 0.9), y - r(p, 0, 1.6), 0.11, 0.13, 5));
}
/** Kornhafen: verschüttetes Korn, Krähen auf dem First, ein Zählbrett, Taue um die Poller. */
function hafenNah(p) {
  p.group(); for (let i = 0; i < 24; i++) p.add(0, i % 3 ? T.THATCH : T.THATCH_D, oval(r(p, -2.2, 1.6), r(p, -1.8, 6.8), 0.13, 0.08, 5)); for (const y of [0.4, 4, 6.8]) for (const x of [-2.4, 1.9]) { line(p, 1, T.THATCH_D, [[x - 0.3, y - 0.3], [x + 0.3, y - 0.24]], 0.14); line(p, 1, T.THATCH_D, [[x - 0.3, y - 0.1], [x + 0.3, y - 0.04]], 0.14); }
  seil(p, 1, [[-2.6, 6.6], [-3.6, 7.1], [-4.6, 5.6]], 0.11); seil(p, 1, [[1.9, 3.8], [3, 4.6], [4.2, 3.2]], 0.11);
  for (const [x, y, s] of [[-7.4, -11.4, 1], [-6.2, -11.4, -1], [6, -9, 1]]) { p.add(2, T.INK, chaikin([[x - 0.7 * s, y], [x - 0.2 * s, y - 0.42], [x + 0.3 * s, y - 0.72], [x + 0.75 * s, y - 0.5], [x + 0.3 * s, y - 0.1]], 1)); } // Krähen
  p.group(); line(p, 0, T.BARK_D, [[7.9, 0.2], [7.9, -1.5]], 0.13); shape(p, 1, T.BARK_L, [[7.3, -1.2], [8.5, -1.3], [8.5, -2.2], [7.3, -2.1]], 0.08); for (let i = 0; i < 5; i++) line(p, 3, T.INK, [[7.5 + i * 0.19, -1.4], [7.5 + i * 0.19, -1.9]], 0.07);
  thrall(p, 12.2, 0.7, 0.27, -1, { sack: true, tone: T.STONE }); for (const [x, y] of [[-10.6, 4.4], [-8.4, 4.5]]) { p.group(); line(p, 0, T.BARK_L, [[x, y], [x + 2.6, y - 0.7]], 0.13); }
}
/** Pfahldorf: Trockenfisch, ein angebundenes Boot, Herdrauch, Krüge. */
function pfahlNah(p) {
  p.group();
  for (let i = 0; i < 7; i++) { const x = 3.4 + i * 0.62; line(p, 1, T.BARK_D, [[x, -0.2], [x, 0.1]], 0.06); p.add(1, i % 2 ? T.STONE : T.THATCH_D, chaikin([[x - 0.12, 0.1], [x + 0.14, 0.1], [x + 0.08, 0.8], [x + 0.18, 1.05], [x - 0.14, 1.05], [x - 0.05, 0.8]], 1)); } line(p, 1, T.BARK, [[3, -0.2], [7.6, -0.25]], 0.13);
  p.group(); shape(p, 0, T.BARK, chaikin([[-1.6, 1], [-0.9, 1.4], [1.4, 1.4], [2.2, 0.8], [1.7, 2.1], [-1, 2.1]], 1), 0.12); p.add(2, T.BARK_D, chaikin([[-1.1, 1.4], [0.2, 1.6], [1.6, 1.3], [1, 1.75], [-0.6, 1.75]], 1)); line(p, 3, T.BARK_L, [[-0.7, 1.2], [1.3, 1.9]], 0.1); seil(p, 3, [[-1.4, 1.1], [-2, 0.4], [-2.4, -1.8]], 0.08);
  for (const [x, y] of [[-3.6, -10.4], [6.2, -7]]) p.add(3, T.SMOKE, chaikin([[x, y], [x - 0.5, y - 1.2], [x + 0.2, y - 2.6], [x + 0.6, y - 1.2]], 2), HAUCH);
  jars(p, 1.2, 5, 2); fass(p, 10, 4.8, 1.6, 1.3);
}

const ort = (key, mehr) => ({ [key]: { ...ORTE[key], draw: mit(ORTE[key].draw, mehr) } });
export const PLACES = { ...ort("landmark_umbar", umbarNah), ...ort("landmark_minas_morgul", morgulNah), ...ort("landmark_cirith_ungol", cirithNah), ...ort("landmark_black_gate", torNah) };
export const REDRAW = {
  "mordor-korsarenwerft": { draw: mit(corsairYard, werftNah) },
  "mordor-wagenburg": { draw: mit(wagonFort, wagenNah) },
  "mordor-zwergenhalle": { draw: mit(eastDwarfHall, halleNah) },
  "mordor-schmieden": { draw: mit(forges, schmiedeNah) },
  "mordor-kornhafen": { draw: mit(grainQuay, hafenNah) },
  "mordor-pfahldorf": { draw: mit(pileVillage, pfahlNah) },
  // Zu groß für ihre Umgebung (Schritt A)
  "mordor-kornzug": { scale: 1.15 },
  "mordor-helm-buendnis": { stage: 5, scale: 0.36 },
  "mordor-zwei-staebe": { stage: 5, scale: 0.4 },
  "mordor-abgelegt": { stage: 5, scale: 0.5 },
  "mordor-morgulblumen": { stage: 5, scale: 0.4 },
  "mordor-kankras-beute": { stage: 5, scale: 0.45 },
  "mordor-stern": { x: 4264, y: 1807, stage: 5, scale: 0.45 },
  "bauwerke-fischgraeten": { stage: 5, scale: 0.3 },
  "bauwerke-schlangenbanner": { stage: 5, scale: 0.4 },
  // Lag gleichmäßig wie auf einem Raster, jetzt kleiner und in lockeren Gruppen
  "mordor-knochen": { scale: 0.55, every: 40, apart: true },
};
