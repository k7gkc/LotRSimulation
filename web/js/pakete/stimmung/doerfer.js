/**
 * Weitere Fassungen für Dörfer, Höfe und Ruinen (Paket Stimmung). Etwa die Hälfte der Dörfer behält die Zeichnung aus den
 * Bereichen, die andere Hälfte bekommt eine von hier. Der Zufallswert v ist je Dorf fest.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, ROOF, archRing, column, courses, fence, hobbitHole, house, line, nature, oval, path, pond, rect, rubble, ruinWall, shape, smoke, soil, tower, tufts } from "../../hires_kit.js";
import { LEAFY, palisade } from "../../hires_hamlet.js";
import { villageMen } from "../../hires_small.js";
import { drum, fallenBlocks, oldColumn, oldWall, turf } from "../../hires_masonry.js";
import { cart, folk, mound, oldStone, steed, stump } from "../../areas/gondor/figures.js";
import { SMALL as GONDOR, longhouse, stoneHouse } from "../../areas/gondor/villages.js";
import { SMALL as ERIADOR } from "../../areas/eriador/places.js";
import { ARNOR, GONDOR as GONDOR_SPOTS, ROHAN, versionAt } from "./verteilung.js";
import { any, blade, r, side, spread } from "./boden.js";

const SLATE = { l: T.STONE, d: T.ROCK_D }, TURF = { l: T.GRASS, d: T.HILL_D };
const tree = (p, x, y, h = r(p, 5, 7)) => nature(p, any(p, LEAFY), x, y, h * 0.76, h);
/** Kornfeld mit Furchen, ein Streifen ist schon gemäht. */
function field(p, x, y, w, h, tone = T.THATCH) {
  p.group(); const s = 0.3, at = (a, b) => [x + a * w + b * h * s, y + b * h];
  p.add(0, tone, [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)]); p.add(1, T.GRASS_L, [at(0.24, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(0.24, 0.5)]);
  for (let i = 1; i < 7; i++) line(p, 2, i < 5 ? T.THATCH_D : T.HILL_D, [at(-0.5 + i / 7, -0.5), at(-0.5 + i / 7, 0.5)], 0.16);
  for (let i = 0; i < 3; i++) { const [a, b] = at(0.3 + (i % 2) * 0.1, -0.3 + i * 0.3); shape(p, 3, T.THATCH, [[a - 0.35, b], [a - 0.12, b - 0.7], [a + 0.12, b - 0.7], [a + 0.35, b]], 0.1); }
}
const smokeless = (o) => ({ ...o, lit: false, chimney: false });

// ---------------------------------------------------------------------------------------------- Rohan
/** Gestüt: lange Koppel mit der Herde, daneben Stall und Wohnhaus. */
function stud(p, s) {
  tufts(p, 0, 1, 14, 4); longhouse(p, s * -7.6, -2.6, 8.4, 0.95); longhouse(p, s * -9.4, 2.2, 5, 0.75);
  const x0 = s * -1.6, x1 = s * 13, back = -2.4, front = 4.4;
  palisade(p, [[x0, 1], [x0 + s * 0.6, back], [s * 6, back - 0.8], [x1 - s, back], [x1, 1]], 1.1, 1.7);
  const coats = [T.BARK, T.BARK_L, T.BARK_D, T.WHITE_D, T.ROCK_L];
  for (const [x, y] of spread(p, 5, 5, 2, s * 5.6, 1.2)) steed(p, x, y, r(p, 0.42, 0.56), side(p), any(p, coats), { graze: p.rng() < 0.6 });
  palisade(p, [[x0, 1], [x0 + s * 0.8, front], [s * 6, front + 0.7], [x1 - s * 0.6, front], [x1, 1]], 1.1, 1.7);
  folk(p, s * -3.4, 3.6, 0.75, T.LEAF_D);
}
/** Fluchtburg auf einem Hügel: Ringwall aus Pfählen, eine Halle, das Tor offen. */
function hillFort(p, s) {
  mound(p, 0, 4.4, 14, 5.4, T.HILL_M);
  palisade(p, Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return [Math.cos(a) * 9.4, Math.sin(a) * 3.4 - 0.8]; }), 1.9, 0.7);
  longhouse(p, s * -1.6, -1.6, 8, 0.95); longhouse(p, s * 5, 0.2, 4.4, 0.7);
  palisade(p, [[-9.4, -0.8], [-8.4, 1.6], [-5, 2.8], [-1.6, 3.1]], 1.9, 0.7); palisade(p, [[1.6, 3.1], [5, 2.8], [8.4, 1.6], [9.4, -0.8]], 1.9, 0.7);
  path(p, [[0, 2.4], [s * 0.8, 4.4], [s * 4, 6.2]], 1.3, 1); p.group();
  for (const x of [-1.6, 1.6]) line(p, 0, T.BARK_D, [[x, 3.2], [x, 0]], 0.5); line(p, 1, T.BARK_D, [[-2, 0.2], [2, 0.2]], 0.45);
  line(p, 0, T.BARK_D, [[s * 3, -3], [s * 3, -9]], 0.22); shape(p, 1, T.LEAF_D, [[s * 3, -9], [s * 5.8, -8.6], [s * 4.8, -7.9], [s * 5.8, -7.2], [s * 3, -7]], 0.13);
}
/** Ackerhof: zwei Häuser unter einem alten Baum, davor Korn und Heu. */
function cornFarm(p, s) {
  tufts(p, 0, 1, 14, 4); field(p, s * 7, 1.8, 10, 4.6); tree(p, s * -9.6, -1.6, 8); longhouse(p, s * -4.4, -1.6, 7.4, 0.95);
  house(p, s * 2.2, -2.6, 3.8, 1.7, MAT.wood, TURF, { rh: 1.6, win: 0, gable: true });
  cart(p, s * -7, 3.2, 0.7, -s); folk(p, s * -2.6, 3, 0.75, T.THATCH_D, { sit: p.rng() < 0.4 });
  p.group(); for (const x of [-0.8, 1.4]) { shape(p, 0, T.THATCH, chaikin([[s * x - 1.2, 3.8], [s * x - 0.9, 2.2], [s * x, 1.4], [s * x + 0.9, 2.2], [s * x + 1.2, 3.8]], 1), 0.15); line(p, 2, T.THATCH_D, [[s * x + 0.4, 2], [s * x + 0.7, 3.7]], 0.2); }
}
function rohan(p, v, o) { const s = side(p), k = versionAt(ROHAN, o, v, 5); k < 2 ? GONDOR.village_rohan(p, v, o) : [stud, hillFort, cornFarm][k - 2](p, s); }

// ---------------------------------------------------------------------------------------------- Gondor
/** Wassermühle am Mühlteich. */
function watermill(p, s) {
  tufts(p, 0, 1.4, 13, 3.6); pond(p, s * 6.4, 1.6, 6.4, 2.2); house(p, s * -1.4, 0, 6.6, 3.4, MAT.stone, SLATE, { rh: 2.4, win: 2, chimney: "smoke" });
  p.group(); const x = s * 3.2, y = -0.4; // Wasserrad
  shape(p, 0, T.BARK, oval(x, y, 2.5, 2.5, 20), 0.2); p.add(2, T.INK, oval(x, y, 1.95, 1.95, 18)); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI + 0.2; line(p, 3, T.BARK_L, [[x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4], [x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4]], 0.28); } p.add(4, T.BARK_D, oval(x, y, 0.45, 0.45, 9));
  line(p, 5, T.FOAM, [[x - 1.8, 2], [x + 2, 2.1]], 0.3, 0.1); stoneHouse(p, s * -9, 0.8, 4, 2.2); cart(p, s * -5.2, 3.8, 0.7, s); folk(p, s * -2, 3.2, 0.75, T.WHITE_D); tree(p, s * -11.6, -0.6);
}
/** Ölberg: Terrassen mit silbrigen Bäumen, unten die Presse. */
function oliveTerraces(p, s) {
  p.group(); shape(p, 0, T.HILL_M, chaikin([[-13, 4.8], [-10, -1], [-4, -5], [3, -5.4], [10, -1.6], [13, 4.8]], 2), 0.16); p.add(2, T.HILL_D, chaikin([[s * 3, -5.4], [s * 10, -1.6], [s * 13, 4.8], [s * 7.6, 4.6]], 2));
  for (let row = 0; row < 3; row++) {
    const y = -2.4 + row * 2.5, w = 5.4 + row * 2.6; p.group(); line(p, 0, T.INK, chaikin([[-w, y + 0.4], [0, y], [w, y + 0.4]], 1, false), 0.8); line(p, 1, T.STONE_L, chaikin([[-w, y + 0.35], [0, y - 0.05], [w, y + 0.35]], 1, false), 0.55);
    for (let x = -w + 1.4; x < w - 0.8; x += 2.5) { if (Math.abs(x - s * 3) < 2 && row === 2) continue; const q = y - 0.2; line(p, 2, T.BARK_D, [[x, q], [x + 0.2, q - 0.7], [x - 0.1, q - 1.3]], 0.34, 0.2); p.add(3, T.PINE_M, blob(x, q - 1.8, 1.05, 0.7, 8, p.rng, 0.22)); p.add(4, T.PINE_L, blob(x - 0.3, q - 2, 0.62, 0.36, 7, p.rng, 0.22)); }
  }
  house(p, s * 3, 4.6, 5.4, 2.2, MAT.white, ROOF.red, { rh: 1.4, win: 1 }); folk(p, s * -3.4, 4.8, 0.75, T.STONE);
}
/** Marktflecken um einen Laubengang und einen kleinen Turm. */
function market(p, s) {
  tufts(p, 0, 1.4, 13, 3.6); stoneHouse(p, s * -8.4, -1, 5, 2.8); tower(p, s * -3.4, -1.6, 2.8, 7.6, MAT.white, { roof: SLATE, roofH: 2.4, win: 2, door: true });
  house(p, s * 2.4, -1.4, 6.6, 2.6, MAT.white, SLATE, { rh: 1.8, win: 3 }); stoneHouse(p, s * 9, -0.4, 4.4, 3.4); soil(p, 0, 2.4, 8.6, 2, T.SAND);
  for (const [x, t] of [[-5, T.ROOF_B], [-0.6, T.WHITE], [4, T.ROOF_R]]) { p.group(); for (const d of [-1.3, 1.3]) line(p, 0, T.BARK_D, [[s * x + d, 3.2], [s * x + d, 1]], 0.2); shape(p, 1, T.BARK_L, rect(s * x - 1.4, 2.1, s * x + 1.4, 2.5), 0.1); shape(p, 2, t, [[s * x - 1.8, 1.4], [s * x - 1.2, 0.3], [s * x + 1.2, 0.3], [s * x + 1.8, 1.4]], 0.14); for (const d of [-0.7, 0.5]) p.add(4, T.SHADOW, [[s * x + d, 0.3], [s * x + d + 0.5, 0.3], [s * x + d * 1.3 + 0.55, 1.4], [s * x + d * 1.3, 1.4]]); }
  folk(p, s * 1.8, 3.8, 0.75, T.TOWER_M); folk(p, s * -2.6, 4, 0.7, T.ROOF_BD);
}
/** Verlassener Ort: Dächer eingefallen, Efeu, ein Baum wächst durch die Stube. In Ithilien wohnt niemand mehr. */
function abandoned(p, s) {
  tufts(p, 0, 1.4, 13, 4); ruinWall(p, s < 0 ? 2 : -9, s < 0 ? 9 : -2, -1, 3.6, MAT.white, { fall: true, ivy: true }); tree(p, s * -5.4, -0.8, 6.6);
  house(p, s * 2.8, -0.8, 5.4, 2.4, MAT.white, SLATE, smokeless({ rh: 2, win: 2 })); p.group(); p.add(0, T.INK, blob(s * 2.2, -4, 1.3, 0.7, 8, p.rng, 0.3)); for (let i = 0; i < 4; i++) p.add(1, T.LEAF_D, blob(s * 2.8 + r(p, -2.6, 2.6), -r(p, 0.6, 3.8), 0.9, 0.5, 8, p.rng, 0.3));
  ruinWall(p, s * 9.6 - 2.2, s * 9.6 + 2.2, 1.4, 2, MAT.stone, { ivy: true }); column(p, s * -10, 2.4, 0.9, 2.6); rubble(p, 0, 3, 8, 9, MAT.stone); p.group(); for (let i = 0; i < 16; i++) blade(p, 0, r(p, -11, 11), r(p, 2, 4), r(p, -0.2, 0.3), r(p, 0.7, 1.5), T.LEAF_M);
}
function gondor(p, v, o) {
  const s = side(p), k = versionAt(GONDOR_SPOTS, o, v, 7);
  if (o && o.x > 4130 && o.y < 2150) return abandoned(p, s);
  k < 4 || (o && nearSea(o)) ? GONDOR.village_gondor(p, o ? k : v, o) : [watermill, oliveTerraces, market][k - 4](p, s);
}
const nearSea = (o) => o.coast !== -1 && o.y > 1985 && o.x < 4060; // Küstendörfer haben schon drei eigene Fassungen

// ---------------------------------------------------------------------------------------------- Breeland und Eriador
/** Dorf hinter der Dornhecke, Menschen- und Hobbithäuser nebeneinander. */
export function hedgeVillage(p, s) {
  tufts(p, 0, 1.4, 13, 3.6); p.group();
  for (let i = 0; i < 15; i++) { const a = Math.PI + (i / 14) * Math.PI; p.add(i % 2, i % 3 ? T.LEAF_D : T.LEAF_M, blob(Math.cos(a) * 12.6, Math.sin(a) * 5 + 0.8, 1.4, 0.95, 8, p.rng, 0.25)); }
  house(p, s * -6.4, -0.8, 6, 2.8, MAT.stone, ROOF.thatch, { rh: 2.6, chimney: "smoke", win: 2 }); hobbitHole(p, s * 6.4, -0.4, 8.4, 4, { door: T.ROOF_B, chimney: true, wins: [-s] }); house(p, s * 0.2, 0.8, 4.6, 2.1, MAT.white, ROOF.wood, { rh: 2.2, gable: true, beams: true });
  path(p, [[s * -13, 3.6], [s * -4, 2.4], [s * 4, 2.8], [s * 13, 4.4]], 1.2, 1); p.group(); for (const x of [-10.6, -8.4]) line(p, 0, T.BARK_D, [[s * x, 4], [s * x, 0.8]], 0.5); line(p, 1, T.BARK_L, [[s * -10.6, 2], [s * -8.4, 2]], 0.3); folk(p, s * 2.6, 3.8, 0.72, T.BARK_L);
}
/** Gasthof an der Straße mit Schild, Hof und Stall. */
export function wayInn(p, s) {
  tufts(p, 0, 1.4, 13, 3.4); house(p, s * -2.4, -0.6, 8.8, 4.2, MAT.white, ROOF.thatch, { rh: 3, beams: true, win: 4, chimney: "smoke" }); house(p, s * 6.6, 0.2, 5, 2.2, MAT.wood, ROOF.wood, { rh: 1.9, win: 0, gable: true }); path(p, [[-13.6, 3], [-4, 2.4], [5, 2.8], [13.6, 2.2]], 1.6, 1.5);
  p.group(); line(p, 0, T.BARK_D, [[s * -8.4, 1.8], [s * -8.4, -3.6]], 0.36); line(p, 0, T.BARK_D, [[s * -8.4, -3.3], [s * -6.2, -3.3]], 0.24); shape(p, 1, T.THATCH, rect(s * -7.3 - 0.85, -3, s * -7.3 + 0.85, -1.4), 0.14); p.add(3, T.ROOF_RD, oval(s * -7.3, -2.2, 0.46, 0.46, 10));
  cart(p, s * 9.6, 4.2, 0.75, s, T.WHITE_D); steed(p, s * 2.4, 3.8, 0.55, s, T.BARK); fence(p, s * 6 - 3, s * 6 + 3, 2, 1);
}
/** Köhlerplatz: rauchende Meiler zwischen Stümpfen, eine Hütte aus Rinde. */
export function charcoal(p, s) {
  soil(p, 0, 1, 12, 4.4, T.MORD_M); tree(p, s * -10.6, -1.4, 8); tree(p, s * 10.8, -0.8, 7);
  for (const [x, y, k] of [[-3.4, -0.6, 1], [4.6, 0.6, 0.85]]) { p.group(); const h = 4.4 * k, d = chaikin([[s * x - 3.6 * k, y], [s * x - 2.7 * k, y - h * 0.62], [s * x, y - h], [s * x + 2.7 * k, y - h * 0.62], [s * x + 3.6 * k, y]], 2); shape(p, 0, T.BARK, d, 0.18); p.add(2, T.BARK_D, chaikin([[s * x + 0.4, y - h], [s * x + 2.7 * k, y - h * 0.62], [s * x + 3.5 * k, y], [s * x + 1.2, y]], 1)); for (let i = 0; i < 7; i++) p.add(3, i % 2 ? T.MOSS : T.EARTH, blob(s * x + r(p, -2.4, 1) * k, y - r(p, 0.2, 0.7) * h, 0.6, 0.25, 6, p.rng, 0.3)); smoke(p, s * x, y - h, 1.05 * k); }
  p.group(); shape(p, 0, T.BARK_L, [[s * -8.6 - 2, 2.6], [s * -8.6, -1], [s * -8.6 + 2, 2.6]], 0.16); p.add(2, T.INK, [[s * -8.6 - 0.7, 2.6], [s * -8.6, 0.6], [s * -8.6 + 0.7, 2.6]]); stump(p, s * 0.6, 3.6, 0.7); stump(p, s * 8.6, 3.2, 0.6); folk(p, s * -0.8, 2.8, 0.75, T.TOWER_M);
}
/** Einödhof, seit Jahren leer: Im Norden von Eriador ist kaum noch jemand. */
export function lostFarm(p, s) {
  tufts(p, 0, 1.4, 12, 4, T.MOSS); house(p, s * -3.4, -0.6, 6, 2.4, MAT.stone, { l: T.THATCH_D, d: T.BARK_D }, smokeless({ rh: 2.4, win: 2 })); p.group(); p.add(0, T.INK, blob(s * -4.2, -3.8, 1.4, 0.7, 8, p.rng, 0.3)); line(p, 1, T.BARK_D, [[s * -5.4, -3.4], [s * -3.2, -4.4]], 0.24);
  ruinWall(p, s * 5.4 - 2.6, s * 5.4 + 2.6, 0.4, 2.2, MAT.stone, { fall: true, ivy: true }); nature(p, "dead_tree_1", s * 10, 0.4, 5, 7); cart(p, s * 0.8, 3.4, 0.7, s); rubble(p, s * 5, 1.4, 3, 5); p.group(); for (let i = 0; i < 18; i++) blade(p, 0, r(p, -11, 11), r(p, 1.4, 4.2), r(p, 0, 0.5), r(p, 0.8, 1.8), T.THATCH_D);
}
function eriador(p, v, o) {
  const s = side(p), k = v % 6, wild = o && (o.y < 960 || o.x > 3390 || (o.y > 1240 && o.x < 3380));
  k < 2 && !wild ? villageMen(p, v, o) : (wild ? [charcoal, lostFarm, lostFarm, wayInn, charcoal, villageMen] : [hedgeVillage, wayInn, hedgeVillage, charcoal, wayInn, hedgeVillage])[k](p, wild && k === 5 ? v : s, o);
}

// ---------------------------------------------------------------------------------------------- Ruinen des Nordens
/** Stumpf eines Wachturms, daneben ein herausgebrochenes Mauerstück. */
function towerStump(p, s) {
  tufts(p, 0, 1.4, 10, 2.6);
  oldWall(p, -3.4, 3.6, 0.8, s > 0 ? [[0, 8.2], [0.2, 9.4], [0.4, 7.2], [0.6, 7.6], [0.8, 4.4], [1, 2.6]] : [[0, 2.8], [0.2, 4.6], [0.42, 7.8], [0.6, 7.2], [0.82, 9.2], [1, 8]], { arches: [[0.2, 1.5, 2.8]] });
  p.group(); for (const [x, y] of [[-1.7, -4.4], [1.9, -3]]) p.add(0, T.INK, archRing(x, y, 0.5, 1.3, true));
  oldWall(p, s > 0 ? 4.6 : -8, s > 0 ? 8 : -4.6, 1.6, [[0, 1.5], [0.4, 0.8], [1, 0.5]]); fallenBlocks(p, s * 5.4, 2.2, 3.6, 8);
}
/** Fundament eines Gehöfts: kniehohe Mauern im Geviert, innen wächst Gras. */
function groundWalls(p, s) {
  p.group(); p.add(0, T.GRASS_L, blob(0, 0.4, 7, 2, 14, p.rng, 0.12), fx({ soft: true, a: 0.4 }));
  const low = { moss: 0.85, course: 0.5 }, run = (x0, x1, y0, y1, h, n) => { // schräge Mauerzüge in Stücken, dazwischen hat das Gras sie verschluckt
    for (let i = 0; i < n; i++) { if (p.rng() < 0.22) continue; const u = i / n, v = (i + 0.86) / n, a = lerp(x0, x1, u), b = lerp(x0, x1, v); oldWall(p, s > 0 ? a : -b, s > 0 ? b : -a, lerp(y0, y1, (u + v) / 2), [[0, h * (0.3 + p.rng() * 0.5)], [0.3 + p.rng() * 0.4, h * (0.7 + p.rng() * 0.5)], [1, h * (0.2 + p.rng() * 0.5)]], low); }
  };
  run(-6, 6.4, -2.2, -0.9, 1.1, 5); run(-7.6, -6.2, 0.2, -1.4, 0.8, 1); turf(p, -5, 5, 0.2, 1); run(6, 7.4, 1.2, 0.2, 0.9, 1);
  run(-7.8, 5.6, 1.5, 3, 0.8, 5); fallenBlocks(p, s * 2.4, 1.2, 1.6, 3);
  nature(p, "bush_2", s * 3.6, 0.3, 2.6, 2); turf(p, -8, 8, 3.1, 0.8);
}
/** Gestürzte Säulenreihe einer Halle, die Trommeln liegen, wie sie fielen. */
function toppledRow(p, s) {
  tufts(p, 0, 1.4, 10, 2.6);
  oldColumn(p, s * -7, -0.4, 1.2, 5.2); oldColumn(p, s * -3.6, -0.6, 1.2, 2);
  for (let i = 0; i < 4; i++) drum(p, s * (-0.4 + i * 2.3), 0.2 + i * 0.42, 0.66, 1.7, s);
  oldColumn(p, s * 5.4, -1.4, 1.1, 1.2); fallenBlocks(p, s * -5, 1.8, 3, 5);
}
/** Grundmauern unter einer alten Buche: Der Wald hat das Haus vergessen. */
function treeHouse(p, s) {
  tufts(p, 0, 1.4, 12, 3.4); oldWall(p, -8.4, 8, -1.4, [[0, 1.6], [0.12, 3.4], [0.34, 2.8], [0.5, 1.2], [0.7, 3], [0.88, 2.4], [1, 1]], { arches: [[-5, 1.3, 1.9], [4.4, 1.3, 1.9]], moss: 0.7 }); tree(p, s * 1.4, 0.6, 10.5); p.group();
  for (const q of [-1, 1]) line(p, 0, T.BARK, chaikin([[s * 1.4, 0], [s * 1.4 + q * 2.2, 0.8], [s * 1.4 + q * 4, 2.4]], 2, false), 0.7, 0.14); oldWall(p, -8.6, -3.4, 2.4, [[0, 1.5], [0.6, 0.9], [1, 0.5]], { moss: 0.7 }); oldWall(p, 4, 8.8, 2.2, [[0, 0.6], [0.5, 1.4], [1, 1.1]], { moss: 0.7 }); oldStone(p, s * -10.6, 2.6, 0.9);
}
function arnor(p, v, o) { const k = versionAt(ARNOR, o, v, 7); k < 3 ? ERIADOR.ruin_arnor(p, k, o) : [towerStump, groundWalls, treeHouse, toppledRow][k - 3](p, side(p)); }

export const SMALL = { eriador: { village_: eriador, ruin_arnor: arnor }, gondor: { village_rohan: rohan, village_gondor: gondor } };
