/**
 * Runde 3: Neues in den Ebenen, an Küsten, Flüssen und Straßen. Berge bleiben hier ganz außen vor.
 * Oben die neuen Szenen, darunter neue Fassungen von Motiven aus der ersten Runde.
 */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape, soil } from "../../hires_kit.js";
import { hearth, jars, longTent, lowWall, roundHut } from "./bau.js";
import { shadoof } from "./nah_mordor.js";
import { wehe } from "./nah_neu.js";
import { HALB, HAUCH, SCHEIN, fass, fels, halme, kies, krug, r, rad, reif, tuch } from "./nah_teile.js";
import { banner } from "./szenen.js";
import { camel, orc, ox, placed, prints, southron, steppeHorse, thrall, tube } from "./wesen.js";

const zug = (p, l, t, pts, w = 0.18, e = 0.06) => line(p, l, t, chaikin(pts, 2, false), w, e);
const wurf = (p, x0, x1, y, h) => p.add(0, T.SHADOW, [[x0, y], [x1, y + 0.1], [x1 + h * 0.55, y - h * 0.24], [x0 + h * 0.6, y - h * 0.26]]);

// ---------------------------------------------------------------------------------------------- Mordor und Dagorlad
/** Offener Wagen von der Seite, Deichsel nach s. */
function karren(p, x, y, s, last) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.1, 5, 0.6, 12)); line(p, 0, T.BARK_D, [[x + s * 4, y - 1.6], [x + s * 7.4, y - 1.9]], 0.34, 0.24);
  shape(p, 1, T.BARK, [[x - 4.3, y - 1.4], [x - 4.6, y - 3], [x + 4.6, y - 3], [x + 4.3, y - 1.4]], 0.15); for (const u of [-2.4, 0, 2.4]) line(p, 3, T.BARK_D, [[x + u, y - 2.9], [x + u, y - 1.5]], 0.18); line(p, 3, T.BARK_L, [[x - 4.4, y - 2.8], [x + 4.4, y - 2.8]], 0.16);
  last(x, y - 3); for (const u of [-2.6, 2.6]) rad(p, x + u, y - 1.2, 1.3, 1, { spokes: 6 });
}
/** Tribut auf der Straße nach Nurn: Krüge, Ballen, neue Gefangene, ein Ork zählt mit. */
export function tributeRoad(p) {
  soil(p, 0, 1.2, 23, 2.8, T.EARTH); p.flat(() => {
  p.group(); for (const d of [0, 0.9]) zug(p, 0, T.BARK, [[-24, 1.2 + d], [-8, 0.7 + d], [8, 1.1 + d], [24, 0.4 + d]], 0.24, 0.2);
  });
  ox(p, -19.4, 0.6, 0.36, -1, { horns: "draft", coat: T.BARK, dark: T.BARK_D });
  p.card(-9.6, 0.8, () => {
  karren(p, -9.6, 0.8, -1, (x, y) => { p.group(); for (const [u, h, t] of [[-3.2, 2.3, T.ROOF_RD], [-1.5, 2.6, T.EARTH], [0.2, 2.3, T.ROOF_RD]]) krug(p, x + u, y + 0.4, 1.5, h, t, T.BARK); shape(p, 5, T.THATCH_D, chaikin([[x + 1.2, y + 0.3], [x + 1.1, y - 1.6], [x + 3.8, y - 1.8], [x + 4, y + 0.3]], 1), 0.12); line(p, 7, T.BARK_D, [[x + 2.5, y - 1.7], [x + 2.6, y + 0.2]], 0.16); });
  }, { slim: 0.7 });
  ox(p, 2.6, 0.5, 0.36, -1, { horns: "draft", coat: T.ROCK_D, dark: T.BARK_D });
  p.card(12.6, 0.7, () => {
  karren(p, 12.6, 0.7, -1, (x, y) => { p.group(); for (let i = 0; i < 5; i++) shape(p, i, [T.ROOF_RD, T.ROOF_BD, T.THATCH_D, T.ROOF_RD, T.EARTH][i], oval(x - 2.6 + i * 1.3, y - 0.7 - (i % 2) * 0.5, 0.95, 0.85, 12), 0.12); for (let i = 0; i < 5; i++) reif(p, 7, T.HATCH, x - 2.6 + i * 1.3, y - 0.7 - (i % 2) * 0.5, 0.45, 0.4, 0.12); });
  }, { slim: 0.7 });  // Teppichrollen
  p.group(); line(p, 0, T.THATCH_D, [[17, -1.4], [22.6, -0.6]], 0.14); thrall(p, 18.4, 2.6, 0.38, -1, { tone: T.ROOF_BD }); thrall(p, 21.4, 2.9, 0.37, -1, { tone: T.STONE });
  orc(p, -2.6, 3.8, 0.4, 1, { spear: true }); orc(p, -22.6, 2.8, 0.38, -1, { whip: true });
  kies(p, 0, 3, 20, 1, 12, [T.STONE, T.ASH, T.EARTH]); halme(p, -13, 3.6, 7, 1.4); halme(p, 9, 3.4, 7, 1.3);
}
/** Gräber von Dagorlad: links noch trocken, nach rechts nimmt sie der Sumpf. */
export function drownedGraves(p) {
  p.group(); wehe(p, 4, 0.8, 11, 3, T.PINE_D, SCHEIN); wehe(p, 5.6, 1, 8, 1.7, T.WATER, SCHEIN);
  const grab = (x, y, k, tief, hinweis) => {
    p.group(); if (!tief) p.add(0, T.SHADOW, oval(x + 0.8 * k, y + 0.1, 2.6 * k, 0.5 * k, 12));
    shape(p, 1, tief ? T.MOSS : T.EARTH, chaikin([[x - 2.4 * k, y], [x - 1.4 * k, y - 0.9 * k], [x + 0.4 * k, y - 1.1 * k], [x + 1.8 * k, y - 0.6 * k], [x + 2.4 * k, y], [x, y + 0.4 * k]], 2), 0.1);
    p.add(3, tief ? T.PINE_D : T.BARK, chaikin([[x + 0.3 * k, y + 0.2 * k], [x + 0.6 * k, y - 0.9 * k], [x + 1.8 * k, y - 0.5 * k], [x + 2.2 * k, y]], 1), HALB);
    if (hinweis === "stein") { shape(p, 4, T.STONE, chaikin([[x - 2.6 * k, y - 0.2], [x - 2.7 * k, y - 2.2 * k], [x - 2 * k, y - 2.7 * k], [x - 1.4 * k, y - 2.1 * k], [x - 1.5 * k, y - 0.1]], 1), 0.12); p.add(6, T.ASH, [[x - 1.9 * k, y - 0.2], [x - 1.8 * k, y - 2.4 * k], [x - 1.45 * k, y - 2 * k], [x - 1.55 * k, y - 0.2]]); }
    if (hinweis === "speer") { line(p, 4, T.INK, [[x - 1.9 * k, y], [x - 1.3 * k, y - 4.6 * k]], 0.3); line(p, 5, T.BARK_L, [[x - 1.9 * k, y], [x - 1.3 * k, y - 4.6 * k]], 0.17); shape(p, 5, T.STONE_L, [[x - 1.5 * k, y - 4.5 * k], [x - 1.2 * k, y - 5.6 * k], [x - 1.05 * k, y - 4.4 * k]], 0.08); }
    if (tief) { zug(p, 5, T.WATER_L, [[x - 2.8 * k, y + 0.2], [x, y + 0.5 * k], [x + 2.8 * k, y + 0.1]], 0.16, 0.05); }
  };
  grab(-8.4, -1.4, 0.95, false, "speer"); grab(-3, -2, 0.9, false, "stein"); grab(3.2, -1.7, 0.85, true, "stein"); grab(9, -1.1, 0.75, true);
  grab(-6.4, 1.7, 1.1, false, "stein"); grab(0.2, 1.6, 1.05, true, "speer"); grab(6.6, 1.9, 0.95, true);
  p.group(); for (const [x, y] of [[4.6, 0.4], [11, 0.9]]) { p.add(0, T.GHOST, oval(x, y - 1, 1.2, 1.5, 12), HAUCH); p.add(1, T.GHOST, chaikin([[x - 0.2, y - 0.4], [x - 0.24, y - 1], [x, y - 1.8], [x + 0.24, y - 1], [x + 0.2, y - 0.4]], 1)); }
  halme(p, 10.6, 2.4, 9, 2.4, T.PINE_M, 1.4); halme(p, 2.8, 3.2, 7, 1.7, T.PINE_M, 1.4); halme(p, -10.6, 1.8, 6, 1.3); halme(p, -3.6, 3, 6, 1.1);
}
/** Zisterne an der Straße durch Gorgoroth: gemauertes Becken, halb offener Deckel, unten ein Rest Wasser. */
export function roadCistern(p) {
  p.group(); wehe(p, 0, 1, 10, 2.8, T.ASH, HAUCH); wurf(p, -4.6, 4.8, 1.5, 3);
  p.card(0, 1.7, () => {
  shape(p, 0, T.ASH, [[-5, -1], [5, -1.2], [5.4, 1.6], [-5.4, 1.9]], 0.16); shape(p, 2, T.ROCK_D, [[-5, -1], [-4, -2.4], [4, -2.6], [5, -1.2]], 0.14); p.add(4, T.INK, [[-3.9, -1.2], [-3.2, -2.1], [3.3, -2.3], [3.9, -1.35]]); p.add(5, T.WATER, [[-2.9, -1.3], [-2.4, -1.65], [1.4, -1.75], [1.6, -1.42]]); zug(p, 6, T.WATER_L, [[-2.4, -1.42], [-1, -1.55], [0.2, -1.5]], 0.12, 0.04);
  for (const y of [-0.1, 0.8]) line(p, 3, T.INK, [[-5.2, y], [5.2, y - 0.2]], 0.12); for (const [x, y] of [[-3.4, -1], [0.2, -1], [3.4, -1.1], [-1.8, -0.1], [1.9, -0.2], [-3.6, 0.8], [0.4, 0.7], [3.6, 0.6]]) line(p, 3, T.INK, [[x, y], [x + 0.05, y + 0.9]], 0.12); line(p, 4, T.STONE, [[-5, -1], [5, -1.2]], 0.16);
  p.group(); shape(p, 0, T.TOWER_M, [[1.2, -1.7], [2, -3.5], [5.8, -3.6], [5.2, -1.6]], 0.15); for (const u of [0.3, 0.7]) line(p, 2, T.ASH, [[lerp(1.4, 5.3, u), -1.8], [lerp(2, 5.7, u), -3.4]], 0.2); reif(p, 2, T.STONE, 3.6, -2.6, 0.4, 0.3, 0.13); // Eisendeckel
  }, { slim: 0.7, fix: true });
  p.group(); line(p, 0, T.TOWER_M, [[-6.6, 1.8], [-6.4, -3.6]], 0.36, 0.28); line(p, 1, T.STONE, [[-6.7, 1.6], [-6.5, -3.4]], 0.1); for (let i = 0; i < 6; i++) reif(p, 2, i % 2 ? T.STONE : T.ROCK_D, lerp(-6.3, -3.3, i / 5), -3.2 + Math.sin((i / 5) * 3.14) * 0.9 + i * 0.32, 0.27, 0.2, 0.11); shape(p, 4, T.STONE, chaikin([[-3.7, -1.4], [-3.6, -0.7], [-2.8, -0.7], [-2.7, -1.4]], 1), 0.1);
  p.group(); shape(p, 0, T.BARK, chaikin([[5.8, 2.6], [6, 1.7], [7.2, 1.5], [8, 2.1], [7.4, 2.8]], 1), 0.12); line(p, 2, T.BARK_D, [[7.9, 2.1], [8.6, 1.8]], 0.26); // leerer Schlauch
  prints(p, [[-9, 3.4], [-3, 3], [3, 3.2], [9, 2.4]], 0.9, 0.3, T.TOWER_M); prints(p, [[-1.6, 4], [-0.6, 3], [0.2, 2.2]], 0.7, 0.17, T.STONE); kies(p, 0, 2.6, 8, 0.8, 12, [T.ROCK_D, T.ASH, T.TOWER_M]);
}

// ---------------------------------------------------------------------------------------------- Harad
/** Schlankes Boot von der Seite, Bug nach s. */
function boot(p, x, y, w, h, s, t = T.BARK, d = T.BARK_D, rand = T.BARK_L) {
  const at = (pts) => pts.map(([a, b]) => [x + a * w * s, y + b * h]);
  shape(p, 1, t, at(chaikin([[-0.5, -1.1], [-0.42, -0.2], [-0.24, 0.1], [0.26, 0.1], [0.42, -0.3], [0.54, -1.5], [0.34, -0.85], [-0.3, -0.75]], 2)), 0.15); p.add(3, d, at(chaikin([[-0.42, -0.3], [-0.24, 0.05], [0.26, 0.05], [0.4, -0.35], [0.2, -0.2], [-0.2, -0.2]], 1))); line(p, 4, rand, at(chaikin([[-0.48, -1], [-0.3, -0.74], [0.34, -0.82], [0.52, -1.4]], 2, false)), 0.2, 0.12);
}
/** Versteckte Bucht der Korsaren: zwei Langboote an Land, mit Zweigen bedeckt, Fässer, eine Wache. */
export function corsairCove(p) {
  soil(p, 0, 1, 14, 3.4, T.SAND_D); p.group(); for (const x of [-9, -5.4, -2]) zug(p, 0, T.EARTH, [[x - 3, 3.6], [x - 1, 2.6], [x, 1.2]], 0.4, 0.14); // Schleifspuren vom Wasser
  p.group(); p.add(0, T.SHADOW, oval(-4.6, -1.6, 8, 0.9, 14)); p.card(-5.4, -1.8, () => {
  boot(p, -5.4, -2, 14, 2, -1, T.TOWER_M, T.INK, T.ROCK_D);
  }, { slim: 0.7 });
  p.group(); p.add(0, T.SHADOW, oval(1.6, 1.7, 8.4, 1, 14)); p.card(0.8, 1.6, () => {
  boot(p, 0.8, 1.4, 15.4, 2.3, -1, T.TOWER_M, T.INK, T.STONE); for (let i = 0; i < 5; i++) p.add(5, T.ROOF_RD, oval(-3.6 + i * 2.1, 0.2, 0.5, 0.5, 10)); for (let i = 0; i < 5; i++) p.add(6, T.GOLD_D, oval(-3.6 + i * 2.1, 0.2, 0.17, 0.17, 7));
  }, { slim: 0.7 });  // Schilde an der Bordwand
  p.card(-5.4, -1.8, () => {
    p.group(); for (let i = 0; i < 16; i++) { const x = r(p, -10.4, -1), y = -3 + r(p, -0.4, 0.9); zug(p, i % 2, i % 3 ? T.LEAF_D : T.PINE_M, [[x, y], [x + 1.2, y - 0.8], [x + 2.6, y - 0.5]], 0.5, 0.08); } }, { slim: 0.7 }); // Zweige als Deckung
  p.card(9.8, 2.6, () => {
    p.group(); for (let i = 0; i < 5; i++) { line(p, i, T.INK, [[8.6 + i * 0.5, 2.6], [10.6 + i * 0.36, -4.2]], 0.26); line(p, i, T.BARK_L, [[8.6 + i * 0.5, 2.6], [10.6 + i * 0.36, -4.2]], 0.15); shape(p, i, T.BARK_L, [[10.3 + i * 0.36, -4], [10.5 + i * 0.36, -5.6], [11 + i * 0.36, -5.5], [10.9 + i * 0.36, -4]], 0.08); } }); // Riemen
  fass(p, -9, 3.8, 2.4, 1.7); fass(p, -6, 4.2, 2.4, 1.7); hearth(p, 5.4, 4, 0.7);
  southron(p, 3, 4.3, 0.46, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.ROOF_R }); southron(p, 7.8, 4.1, 0.46, -1, { pose: "sit", robe: T.ROOF_RD, scarf: T.WHITE_D }); southron(p, -12.6, 1, 0.47, -1, { spear: true, robe: T.TOWER_M, scarf: T.ROOF_RD });
}
/** Grenzpfeiler am Harnen: einer steht mit Helm und Baum, der andere liegt in Trommeln, ein Kameltreiber zieht vorbei. */
export function harnenPillars(p) {
  soil(p, 0, 0.8, 13, 3, T.SAND_D); p.group(); wurf(p, -8, -2.8, 0.6, 11);
  shape(p, 0, T.STONE, [[-8.6, 1], [-8.4, -0.4], [-2.4, -0.4], [-2.2, 1]], 0.16); shape(p, 1, T.STONE_L, [[-7.6, -0.4], [-7.2, -10], [-3.8, -10], [-3.3, -0.4]], 0.17); p.add(3, T.STONE, [[-4.9, -0.5], [-4.8, -9.9], [-3.9, -9.9], [-3.4, -0.5]]); shape(p, 4, T.STONE_L, [[-8, -10], [-7.7, -11], [-3.3, -11], [-3, -10]], 0.15);
  for (const y of [-2.4, -4.6, -7, -8.8]) line(p, 4, T.HATCH, [[-7.5, y], [-3.6, y - 0.05]], 0.11); zug(p, 5, T.INK, [[-3.9, -8.6], [-4.8, -7], [-4.3, -5.4], [-5.2, -4]], 0.18, 0.04);
  p.group(); line(p, 0, T.ASH, [[-6.1, -3], [-6.1, -6.4]], 0.24); for (const s of [-1, 1]) for (const [a, b] of [[-4.2, -5.4], [-5, -6.4]]) line(p, 0, T.ASH, [[-6.1, a], [-6.1 + s * 0.9, b]], 0.2, 0.12); for (let i = 0; i < 7; i++) { const a = 3.14 + (i / 6) * 3.14; p.add(1, T.ASH, oval(-6.1 + Math.cos(a) * 1.05, -7 + Math.sin(a) * 1.05, 0.15, 0.15, 6)); } // Baum und sieben Sterne
  p.group(); shape(p, 0, T.STONE, chaikin([[-6.7, -11], [-6.7, -12.4], [-5.6, -13.3], [-4.5, -12.5], [-4.4, -11]], 1), 0.13); line(p, 2, T.INK, [[-6.5, -11.6], [-4.6, -11.7]], 0.26); for (const s of [-1, 1]) for (let i = 0; i < (s < 0 ? 4 : 2); i++) shape(p, 6 - i, T.STONE_L, tube([[-5.6 + s * 0.85, -11.7, 0.5], [-5.6 + s * (1.5 + i * 0.32), -12.9 + i * 0.3, 0.9], [-5.6 + s * (1.75 + i * 0.4), -15 + i * 0.7, 0.24]], 2), 0.09); // Seevogelschwingen, rechts gebrochen
  const trommel = (x, y, w, h) => { p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.1, w * 0.62, 0.5, 12)); shape(p, 1, T.STONE_L, [[x - w / 2, y - h], [x + w / 2, y - h * 0.86], [x + w / 2 + 0.3, y + 0.3], [x - w / 2 + 0.2, y + 0.2]], 0.15); p.add(3, T.STONE, [[x - w / 2 + 0.1, y - h * 0.4], [x + w / 2 + 0.2, y - h * 0.3], [x + w / 2 + 0.2, y + 0.2], [x - w / 2 + 0.2, y + 0.1]]); line(p, 4, T.HATCH, [[x - 0.2, y - h * 0.9], [x, y]], 0.12); };
  trommel(1.4, 0.8, 3.6, 2.2); trommel(5.8, 1.6, 3.4, 2.1); trommel(9.4, 1, 2.2, 1.8); p.group(); wehe(p, 5, 2.2, 7.4, 0.8, T.SAND, SCHEIN); wehe(p, -5.6, 1.4, 4.6, 0.7, T.SAND, SCHEIN);
  camel(p, 3.6, 4.6, 0.42, -1, { pack: T.ROOF_RD }); southron(p, -1.8, 4.4, 0.46, -1, { robe: T.ROOF_BD, scarf: T.WHITE_D }); prints(p, [[6, 4.9], [11, 4.5]], 1, 0.3, T.BARK); halme(p, -9.6, 1.4, 6, 1.6); halme(p, 11, 1.8, 6, 1.4);
}
/** Zelt des Häuptlings unter der schwarzen Schlange auf Scharlach. */
export function serpentTent(p) {
  soil(p, 0, 1, 15, 3.4, T.SAND_D); kies(p, 0, 4.2, 13, 0.5, 9, [T.SAND_D, T.STONE, T.EARTH]); longTent(p, -2, 0, 15, 7, T.ROOF_R, T.TOWER_M);
  banner(p, 9, 1.6, 9, 5.6, T.ROOF_R, (at, l) => { line(p, l, T.INK, at(chaikin([[0.12, 0.8], [0.3, 0.4], [0.46, 0.7], [0.62, 0.3], [0.78, 0.5], [0.86, 0.24]], 2, false)), 0.6, 0.3); });
  tuch(p, [[-7.6, 3.4], [-6.8, 1.8], [1.8, 1.7], [2.8, 3.3], [-2, 3.7]], T.ROOF_RD, T.BARK, []); p.group(); for (let i = 0; i < 6; i++) line(p, 0, T.GOLD_D, [[-6 + i * 1.5, 2], [-6.6 + i * 1.65, 3.3]], 0.13);
  southron(p, -4.6, 3, 0.5, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.GOLD_D }); southron(p, 0.4, 3.1, 0.47, -1, { pose: "sit", robe: T.EARTH, scarf: T.ROOF_R }); p.group(); zug(p, 0, T.STONE_L, [[-3, 2.9], [-2, 2.7], [-1, 3]], 0.28, 0.06); line(p, 1, T.GOLD_D, [[-3.4, 2.8], [-2.9, 3]], 0.3); // Krummschwert zwischen beiden
  southron(p, -11, 2, 0.5, 1, { spear: true, robe: T.ROOF_RD, scarf: T.TOWER_M }); southron(p, 6.6, 2.4, 0.5, -1, { spear: true, robe: T.ROOF_RD, scarf: T.TOWER_M });
  steppeHorse(p, 13.4, 3.6, 0.46, -1, { coat: T.TOWER_M, dark: T.INK, rug: T.ROOF_R }); jars(p, 4.4, 3.8, 2);
}
/** Muscheltaucher vor der Küste von Harad: einer hält das Seil, einer kommt hoch. */
export function shellDivers(p) {
  p.group(); p.add(0, T.SHADOW, oval(0, 0.8, 8, 0.9, 14), HALB); p.card(-1, 0.8, () => {
  boot(p, -1, 0, 13, 2.2, 1, T.BARK_L, T.BARK, T.THATCH);
  southron(p, -4.4, -0.7, 0.46, 1, { pose: "sit", robe: T.ROOF_BD, scarf: T.WHITE_D }); southron(p, 1.8, -0.4, 0.48, 1, { pose: "reach", robe: T.EARTH, scarf: T.ROOF_R });
  p.group(); zug(p, 0, T.THATCH, [[3.4, -3.6], [5.6, -2.2], [7.2, 0.6]], 0.16, 0.12); shape(p, 1, T.BARK, oval(7.4, 0.1, 0.62, 0.72, 11), 0.1); p.add(3, T.BARK_D, chaikin([[6.8, -0.1], [7.1, -0.7], [7.8, -0.7], [8, 0], [7.5, -0.3]], 1)); shape(p, 0, T.BARK, tube([[7.9, 0.9, 0.5], [8.8, 0, 0.4], [9.2, -1.2, 0.36]], 1), 0.09); shape(p, 3, T.STONE_L, chaikin([[8.6, -1.2], [8.8, -2.1], [9.6, -2.1], [9.9, -1.3], [9.2, -0.9]], 1), 0.1); for (const u of [8.95, 9.25, 9.55]) line(p, 5, T.STONE, [[u, -2], [9.2, -1.1]], 0.09); // Kopf, Arm, Muschel
  }, { slim: 0.7 });
  p.group(); for (const [x, y, w] of [[7.6, 0.9, 1.9], [7.6, 1.3, 3], [-6, 1.3, 2.6], [-1, 1.8, 4]]) zug(p, 0, T.FOAM, [[x - w, y], [x, y + 0.3], [x + w, y]], 0.17, 0.05); shape(p, 1, T.THATCH_D, chaikin([[-0.9, -1.6], [-0.7, -0.7], [0.7, -0.7], [0.9, -1.6]], 1), 0.1); for (const x of [-0.5, 0, 0.5]) p.add(3, T.WHITE_D, oval(x, -1.7, 0.34, 0.22, 8));
}

// ---------------------------------------------------------------------------------------------- Khand und Rhûn
/** Bundstein: drei Platten lehnen aneinander, darauf Rad, Schlange und zwei Äxte. */
export function leagueStones(p) {
  soil(p, 0, 0.8, 10, 2.8, T.SAND_D);
  const platte = (x, w, h, n) => { const at = (pts) => pts.map(([a, b]) => [x + a * w + b * n, 0.8 - b * h]); p.group(); p.add(0, T.SHADOW, at([[-0.4, 0], [0.55, 0], [1.4, 0.16], [0.5, 0.2]])); shape(p, 1, T.STONE, at([[-0.5, -0.04], [-0.46, 0.7], [-0.3, 0.95], [0.1, 1], [0.4, 0.86], [0.5, 0.4], [0.52, -0.04]]), 0.17); p.add(3, T.ASH, at([[0.24, -0.02], [0.2, 0.7], [0.1, 0.98], [0.4, 0.85], [0.49, 0.4], [0.5, -0.02]])); p.add(3, T.STONE_L, at([[-0.45, 0.6], [-0.29, 0.93], [0.06, 0.98], [-0.2, 0.8]])); return at; };
  let at = platte(-4.6, 4.2, 6.6, 0.8); reif(p, 4, T.INK, ...at([[-0.1, 0.52]])[0], 1.05, 1.1, 0.22); for (let i = 0; i < 3; i++) { const [x, y] = at([[-0.1, 0.52]])[0], a = i * 1.047; line(p, 4, T.INK, [[x - Math.cos(a), y - Math.sin(a)], [x + Math.cos(a), y + Math.sin(a)]], 0.16); }
  at = platte(4.8, 4.2, 6.2, -0.8); for (const s of [-1, 1]) { line(p, 4, T.INK, at([[-0.1 - s * 0.24, 0.24], [-0.1 + s * 0.22, 0.74]]), 0.2); p.add(4, T.INK, at([[-0.1 + s * 0.1, 0.72], [-0.1 + s * 0.34, 0.82], [-0.1 + s * 0.38, 0.58]])); }
  at = platte(0.1, 4.6, 8, 0); zug(p, 4, T.INK, at([[-0.24, 0.2], [0.06, 0.28], [-0.26, 0.42], [0.08, 0.54], [-0.2, 0.68], [0.02, 0.8]]), 0.36, 0.2);
  p.group(); for (const [x, y, t] of [[-6.5, -3, T.ROOF_RD], [2.4, -4, T.ROOF_BD], [6.6, -3, T.THATCH]]) { line(p, 0, T.BARK, [[x, y - 0.5], [x + 0.2, 1]], 0.17); zug(p, 1, t, [[x, y - 0.3], [x + 1, y], [x + 1.5, y + 0.9]], 0.42, 0.1); } // Stoffstreifen der Vorbeiziehenden
  wehe(p, 0, 1.6, 9, 0.9, T.SAND, SCHEIN); krug(p, -1.4, 2.6, 1.1, 1.2, T.ROOF_RD, T.BARK); p.group(); shape(p, 0, T.TOWER_M, oval(1.2, 2.4, 0.9, 0.34, 12), 0.1);
  southron(p, -9, 2.6, 0.46, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.ROOF_RD }); steppeHorse(p, 10.6, 3, 0.44, -1, { pose: "graze", coat: T.BARK, rug: T.ROOF_BD }); halme(p, -6.6, 2, 7, 1.5); halme(p, 7, 1.8, 7, 1.4); kies(p, 0, 2.6, 8, 0.7, 9, [T.SAND, T.STONE, T.EARTH]);
}
/** Schädel eines Rindes aus Araws Herde auf einem Pfahl. Ein Horn ist abgesägt. */
export function hornSkull(p) {
  soil(p, 0, 0.8, 8.6, 2.4, T.EARTH); p.group(); wurf(p, -0.6, 0.8, 0.8, 7); line(p, 0, T.INK, [[0, 1], [0.1, -4.4]], 0.9, 0.76); line(p, 1, T.BARK, [[0, 1], [0.1, -4.4]], 0.66, 0.54); line(p, 2, T.BARK_L, [[-0.16, 0.8], [-0.06, -4]], 0.14);
  p.group(); shape(p, 0, T.THATCH, tube([[-1.4, -6.9, 1.05], [-3.8, -7.3, 0.95], [-6, -8.8, 0.72], [-6.6, -11, 0.42], [-5.8, -12.6, 0.08]], 2), 0.14); zug(p, 2, T.BARK, [[-2, -6.7], [-4.4, -7.1], [-6, -8.7], [-6.3, -10.8]], 0.26, 0.06); // langes Horn
  shape(p, 0, T.THATCH, [[1.4, -7.5], [2.6, -7.7], [2.7, -6.6], [1.4, -6.4]], 0.13); p.add(2, T.WHITE, oval(2.68, -7.15, 0.2, 0.54, 9)); // Stumpf, glatte Schnittfläche
  shape(p, 3, T.WHITE_D, chaikin([[-1.7, -7.6], [-0.6, -8.1], [0.7, -8.1], [1.8, -7.6], [1.6, -6.2], [0.9, -5], [0.75, -3.4], [0.35, -2.7], [-0.25, -2.7], [-0.65, -3.4], [-0.8, -5], [-1.5, -6.2]], 1), 0.15); p.add(5, T.STONE, chaikin([[0.4, -7.9], [1.7, -7.5], [1.5, -6.2], [0.85, -5], [0.65, -3.3], [0.3, -2.8], [0.4, -5]], 1), HALB);
  for (const s of [-1, 1]) { p.add(6, T.BARK_D, chaikin([[s * 0.7 + 0.05, -6.6], [s * 1.35 + 0.05, -6.8], [s * 1.3 + 0.05, -6], [s * 0.8 + 0.05, -5.9]], 1)); line(p, 6, T.BARK_D, [[s * 0.2 + 0.05, -4.3], [s * 0.34 + 0.05, -3.4]], 0.24, 0.1); } zug(p, 6, T.HATCH, [[0, -7.8], [0.15, -6.8], [-0.05, -5.6]], 0.12, 0.04);
  for (let i = 0; i < 6; i++) { const a = 3.4 + i * 1.05; fels(p, Math.cos(a) * 3.2, 1 + Math.sin(a) * 1, r(p, 1.1, 1.7), r(p, 0.6, 1)); } hearth(p, 5.4, 2, 0.8);
  southron(p, 7.8, 2.2, 0.46, -1, { pose: "sit", robe: T.EARTH, scarf: T.WHITE_D }); halme(p, -5, 1.8, 10, 2, T.THATCH_D, 1.8); halme(p, 3, 2.4, 6, 1.5); halme(p, -1.4, 2, 6, 1.6, T.LEAF_D);
}
/** Alte Herdplätze: drei überwachsene Hausringe, Feuerstellen, vorn liegt ein Steinbeil frei. */
export function firstHearths(p) {
  const ring = (x, y, w, h, licht) => { p.group(); p.add(0, T.EARTH, oval(x, y, w * 0.8, h * 0.8, 16), SCHEIN); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283 + r(p, -0.1, 0.1); if (Math.abs(a - licht) < 0.4) continue; const u = x + Math.cos(a) * w, v = y + Math.sin(a) * h, k = r(p, 0.45, 0.8); fels(p, u, v, k * 1.6, k * 0.95, i % 3 ? T.STONE : T.EARTH, T.ASH, T.STONE_L, 0.09); } p.group(); for (const [a, b] of [[-0.9, 0.1], [0.4, -0.95], [0.9, 0.5]]) p.add(0, T.MOSS, oval(x + a * w, y + b * h, 1.1, 0.3, 9), HALB); p.add(1, T.TOWER_M, oval(x, y, w * 0.2, h * 0.2, 10), HALB); };
  ring(-6.6, -1.6, 4.4, 1.7, 1.2); ring(4.6, -2.2, 3.8, 1.5, 1.8); ring(-0.2, 2.2, 5, 1.8, 0.4);
  p.group(); for (const [x, y] of [[-3, 1.6], [2.6, 2], [0.4, 3.2]]) p.add(0, T.BARK_D, oval(x, y, 0.34, 0.17, 8)); shape(p, 1, T.STONE, chaikin([[6.4, 3], [6.8, 2.2], [8, 2.1], [8.6, 2.7], [7.6, 3.2]], 1), 0.12); line(p, 2, T.STONE_L, [[6.9, 2.4], [8, 2.3]], 0.14); // Beil
  southron(p, 10.4, 2.8, 0.46, -1, { pose: "sit", robe: T.ROOF_BD, scarf: T.SAND }); halme(p, -10.4, 0.8, 8, 1.7, T.LEAF_D, 1.4); halme(p, 9, -1, 7, 1.6, T.LEAF_D, 1.4); halme(p, -6, 2.8, 6, 1.4, T.LEAF_D); halme(p, 5.6, 0.8, 6, 1.4, T.LEAF_D);
}
/** Herde am Fluss in Rhûn, ein Reiter wacht. */
export function horseBank(p) {
  soil(p, 0, 0.6, 16, 3.2, T.THATCH_D); prints(p, [[-15, -2.4], [-6, -1], [2, 0.6]], 1, 0.26); prints(p, [[14, -2.6], [8, -0.8], [4, 1]], 1, 0.26);
  steppeHorse(p, -2.6, -2.8, 0.4, 1, { pose: "stand", coat: T.STONE_L, dark: T.STONE }); steppeHorse(p, 9.8, -2.2, 0.44, -1, { pose: "stand", coat: T.BARK, rug: T.ROOF_RD }); southron(p, 6.6, -1.8, 0.45, -1, { robe: T.ROOF_BD, scarf: T.THATCH, spear: true });
  steppeHorse(p, -10.6, 0.8, 0.5, 1, { pose: "graze", coat: T.BARK_L }); steppeHorse(p, -4.6, 2, 0.52, -1, { pose: "graze", coat: T.EARTH, dark: T.BARK }); steppeHorse(p, 3.4, 2.4, 0.54, 1, { pose: "graze", coat: T.TOWER_M, dark: T.INK }); steppeHorse(p, 11.6, 2.2, 0.3, -1, { pose: "stand", coat: T.BARK_L });
  halme(p, -14, 2.4, 8, 1.8, T.LEAF_D, 1.4); halme(p, 0, 3.4, 6, 1.4, T.LEAF_D); halme(p, 14, 2.6, 8, 1.8, T.LEAF_D, 1.4);
}
/** Reusenfischer auf dem See in Khand: Kahn aus Schilf, eine gehobene Reuse, Schwimmer in Reihe. */
export function trapFishers(p) {
  p.group(); p.add(0, T.SHADOW, oval(-1.4, 0.8, 7.2, 0.8, 14), HALB); p.card(-1, 0.8, () => {
  boot(p, -2, 0, 12, 2.3, 1, T.THATCH, T.THATCH_D, T.THATCH); for (let i = 0; i < 6; i++) line(p, 5, T.BARK, [[-6 + i * 1.6, -1.6], [-5.8 + i * 1.5, 0.1]], 0.16);
  southron(p, -5.2, -0.8, 0.46, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.SAND }); southron(p, 1, -0.6, 0.48, 1, { pose: "reach", robe: T.EARTH, scarf: T.ROOF_RD });
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[2.9, -4.2], [5.2, -5], [6.4, -3.4], [5.8, -1.8], [3.7, -2.4]], 2), 0.13); for (let i = 0; i < 4; i++) line(p, 2, T.BARK, [[3.2 + i * 0.8, -4.3 - (i % 2) * 0.2], [3.9 + i * 0.6, -2.3]], 0.12); for (const k of [0.33, 0.66]) line(p, 2, T.BARK, [[lerp(3, 3.7, k), lerp(-4.2, -2.4, k)], [lerp(5.9, 6.1, k), lerp(-4.4, -2, k)]], 0.12); for (const [x, y] of [[4.4, -1.6], [5.3, -1], [5, -0.2]]) p.add(1, T.WATER_L, oval(x, y, 0.11, 0.2, 6));
  }, { slim: 0.7 });
  p.group(); for (let i = 0; i < 6; i++) { const x = 6.6 + i * 1.3, y = 0.6 - i * 0.3; shape(p, 0, i % 2 ? T.ROOF_R : T.BARK_L, oval(x, y, 0.36, 0.27, 9), 0.08); zug(p, 0, T.FOAM, [[x - 0.6, y + 0.3], [x, y + 0.4], [x + 0.7, y + 0.3]], 0.1, 0.03); } for (const [x, y, w] of [[-2, 1.5, 4], [-7, 0.9, 2.2], [4, 1.1, 1.8]]) zug(p, 0, T.FOAM, [[x - w, y], [x, y + 0.3], [x + w, y]], 0.16, 0.05);
}

// ---------------------------------------------------------------------------------------------- Zweite Fassungen
/** Trappen: der Hahn mit gefächertem Stoß und umgestülptem Flügel, Hennen im Gras. */
export function bustardDance(p) {
  soil(p, 0, 0.8, 10, 2.2, T.THATCH_D);
  const vogel = (x, y, k, s, hahn) => {
    const at = placed(x, y, k, s); p.group(); p.add(0, T.SHADOW, oval(x + 0.4, y, 3.4 * k, 0.6 * k, 11)); for (const u of [-0.6, 0.9]) line(p, 0, T.ROCK_D, at([[u, -3], [u + 0.3, -1.5], [u, 0], [u + 0.8, 0.1]]), 0.42 * k, 0.26 * k);
    if (hahn) for (let i = 0; i < 9; i++) { const a = 2.5 + i * 0.2, e = [-3.4 + Math.cos(a) * 4.2, -5.6 - Math.sin(a) * 0.4 - Math.sin(i / 8 * 3.14) * 3.4]; shape(p, 1, i % 2 ? T.WHITE : T.WHITE_D, at(tube([[-3, -5.4, 0.7], [lerp(-3, e[0], 0.6), lerp(-5.4, e[1], 0.6), 1.5], [e[0], e[1], 0.5]], 1)), 0.07); }
    shape(p, 2, T.THATCH_D, at(chaikin([[-4.8, -5.2], [-3, -6.8], [0, -7.2], [2.6, -6.8], [3.6, -5.4], [2.6, -3.6], [0, -2.8], [-3, -3.4]], 2)), 0.13); p.add(4, T.WHITE_D, at(chaikin([[-3.4, -3.7], [0, -3.1], [2.8, -3.8], [1, -4.4], [-2, -4.4]], 1)));
    for (let i = 0; i < 6; i++) line(p, 4, T.BARK_D, at([[-3.6 + i * 1, -6 - (i % 2) * 0.3], [-3 + i, -5.4 - (i % 2) * 0.3]]), 0.24 * k + 0.03, 0.05);
    if (hahn) for (let i = 0; i < 6; i++) shape(p, 5, i % 2 ? T.WHITE : T.WHITE_D, at(tube([[-0.2, -5.4, 0.6], [-1.8 + i * 0.5, -6.4 - i * 0.1, 1.1], [-3 + i * 0.9, -7.4 + Math.abs(i - 2.5) * 0.4, 0.3]], 1)), 0.06);
    shape(p, 6, T.STONE, at(tube(hahn ? [[2.4, -5.8, 2.1], [3.4, -8, 1.5], [3, -10, 1.05]] : [[2.4, -5.8, 1.6], [3.4, -8, 0.9], [3.2, -10.6, 0.8]], 2)), 0.1); if (hahn) p.add(7, T.ROOF_RD, at(chaikin([[2, -5.6], [4, -6.4], [3.9, -7.4], [2.4, -7]], 1)), HALB);
    const h = hahn ? -10.4 : -11; shape(p, 8, T.STONE, at(chaikin([[2.4, h + 0.5], [2.5, h - 0.5], [3.4, h - 0.7], [4.2, h - 0.2], [4, h + 0.5], [3, h + 0.7]], 1)), 0.09); p.add(10, T.ROCK_D, at([[4.1, h - 0.2], [5.2, h + 0.1], [4.1, h + 0.35]])); p.add(10, T.INK, at(oval(3.5, h - 0.1, 0.2, 0.2, 6))); if (hahn) for (const u of [0, 0.4]) line(p, 10, T.WHITE, at(chaikin([[3.9, h + 0.3], [2.8, h + 0.7 + u], [1.2, h + 0.2 + u]], 1, false)), 0.13, 0.03);
  };
  vogel(-7.4, 0.4, 0.38, 1); vogel(7.6, 1.5, 0.4, -1); vogel(0.4, 0.9, 0.56, 1, true);
  halme(p, -4, 1.7, 8, 1.8, T.THATCH, 1.6); halme(p, 4, 2, 8, 1.7, T.THATCH_D, 1.6); halme(p, -9.6, 1.4, 6, 1.7); halme(p, 9.8, 2.2, 6, 1.6);
}
/** Hufspur: gewachsener Fels, der bündig im Boden liegt, darin zwei tiefe Tritte. */
export function rockHoofs(p) {
  p.group(); wehe(p, 0, 0, 10, 3, T.STONE, SCHEIN); wehe(p, -1.2, -0.3, 7.4, 2, T.STONE_L, HAUCH); for (const c of [[[-8.4, 0.6], [-6, -0.4], [-6.4, -1.8], [-4.6, -2.6]], [[7.6, -1.4], [5.8, -0.2], [6.6, 1], [5, 2.2]], [[-1.4, 2.4], [-0.6, 1.2], [-1.2, 0]]]) zug(p, 1, T.STONE, c, 0.2, 0.05);
  const huf = (x, y, s, nass) => { const at = (pts) => pts.map(([a, b]) => [x + (a * 0.88 - b * 0.47) * s, y + (a * 0.47 + b * 0.88) * s * 0.7]), rund = (k) => chaikin([[-1.3 * k, 1.7 * k], [-1.75 * k, 0.4 * k], [-1.5 * k, -1.1 * k], [-0.5 * k, -1.8 * k], [0.5 * k, -1.8 * k], [1.5 * k, -1.1 * k], [1.75 * k, 0.4 * k], [1.3 * k, 1.7 * k], [0.6 * k, 1.35 * k], [0, 0.8 * k], [-0.6 * k, 1.35 * k]], 2);
    p.group(); p.add(0, T.STONE, at(rund(1.14)), HALB); p.add(1, T.STONE, at(rund(1))); p.add(2, T.SHADOW, at(rund(0.86))); if (nass) { p.add(3, T.WATER, at(chaikin([[-1.2, 1], [-1.3, 0], [-0.3, -0.7], [0.9, -0.5], [1.2, 0.5], [0.4, 0.5], [0, 0.2], [-0.5, 0.6]], 2))); zug(p, 4, T.WATER_L, at([[-0.9, 0.2], [-0.3, -0.35], [0.5, -0.3]]), 0.2, 0.05); } else for (const u of [-1, 1]) line(p, 3, T.STONE_L, at([[0, -0.4], [u * 0.4, 0.5], [u * 0.6, 1.2]]), 0.26, 0.12); zug(p, 5, T.STONE_L, at([[1.3, 1.4], [1.72, 0.3], [1.4, -1]]), 0.17, 0.05); };
  huf(-3.8, 0.5, 1.15, true); huf(3.6, -0.9, 1.15, false);
  p.group(); for (const [x, y] of [[-7.8, 1.6], [-7, 2], [-0.4, 2.3], [6.8, 1.7]]) { line(p, 0, T.LEAF_D, [[x, y], [x + 0.1, y - 0.9]], 0.12); for (let i = 0; i < 5; i++) p.add(1, T.WHITE, oval(x + 0.1 + Math.cos(i * 1.257) * 0.2, y - 1 + Math.sin(i * 1.257) * 0.15, 0.14, 0.1, 6)); p.add(2, T.GOLD, oval(x + 0.1, y - 1, 0.09, 0.07, 5)); }
  halme(p, -9, 1.6, 7, 1.4, T.LEAF_D); halme(p, 8.4, 1.4, 7, 1.5, T.LEAF_D); kies(p, 0, 1.4, 8.4, 1.6, 12, [T.STONE, T.SAND_D, T.EARTH]);
}
/** Stein der fremden Sterne: eine schräg liegende Platte, vom Sand halb gehalten, die Bohrungen fangen den Schatten. */
export function starSlab(p) {
  soil(p, 0, 0.8, 9.4, 2.8, T.SAND_D); p.group(); p.add(0, T.SHADOW, [[-6, 1.8], [6.4, 1.6], [9, 0.2], [7, -1]]);
  shape(p, 1, T.ASH, [[-6.8, 0.8], [-6.6, 1.8], [-2, 2.4], [4.6, 2.1], [6.8, 0.9], [6.7, -0.2]], 0.15); shape(p, 2, T.STONE, [[-6.8, 0.8], [-5.8, -2.4], [-3.2, -4.6], [1.6, -5], [4.9, -3.6], [6.7, -0.2], [4.4, 1.1], [-2, 1.5]], 0.16); p.add(4, T.STONE_L, [[-6.4, 0.4], [-5.6, -2.3], [-3.1, -4.4], [0.4, -4.7], [-2.4, -3], [-4.4, -0.6]], HALB);
  zug(p, 5, T.ASH, [[5, -3.4], [3.6, -1.8], [4.2, -0.2], [3.2, 1.2]], 0.2, 0.05); const st = [[-4.4, -1.2], [-2.8, -2.6], [-1, -1.8], [0.4, -3.2], [2.2, -2.4], [1.2, -0.6], [-0.8, 0.1], [-2.8, 0.3]];
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7]]) line(p, 5, T.ASH, [st[a], st[b]], 0.12, 0.1); st.forEach(([x, y], i) => { const k = i === 2 ? 0.46 : 0.3; p.add(6, T.TOWER_D, oval(x, y, k, k * 0.72, 11)); p.add(7, T.STONE_L, oval(x + k * 0.3, y + k * 0.36, k * 0.5, k * 0.2, 7)); });
  p.group(); wehe(p, -4.8, 1.9, 4, 0.9, T.SAND, SCHEIN); wehe(p, 3.4, 2.2, 5, 0.8, T.SAND, SCHEIN); krug(p, 6.8, 2.8, 1, 1.2, T.ROOF_RD, T.BARK); p.group(); shape(p, 0, T.TOWER_M, oval(-0.4, 3, 1, 0.32, 12), 0.1); p.add(2, T.ASH, oval(-0.4, 2.92, 0.7, 0.18, 9));
  southron(p, -8, 2.6, 0.46, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.SAND }); halme(p, 7.6, 1.4, 6, 1.4); halme(p, -6.6, 1.8, 6, 1.3); kies(p, 0, 2.7, 7, 0.6, 8, [T.SAND, T.EARTH, T.STONE]);
}
/** Tränke im Fußabdruck: rissiger Rand aus getrocknetem Schlamm, kleine Flughühner. */
export function trackPool(p) {
  soil(p, 0, 0.2, 7.4, 2.6, T.EARTH); p.flat(() => {
  p.group(); p.add(0, T.EARTH, chaikin([[-5, 0.2], [-3.8, -1.6], [-0.6, -2.2], [3, -1.8], [4.8, -0.4], [4.2, 1.4], [1, 2.2], [-3, 1.9]], 2), SCHEIN); p.add(1, T.BARK, chaikin([[-3.9, 0.1], [-2.9, -1.2], [0, -1.6], [2.8, -1.2], [3.8, -0.1], [3, 1.1], [0.4, 1.5], [-2.8, 1.2]], 2), HALB);
  p.add(2, T.WATER, chaikin([[-3.4, 0.3], [-2.4, -0.7], [0.4, -1], [2.8, -0.5], [3.3, 0.4], [1.8, 1.1], [-1.6, 1.1]], 2)); p.add(3, T.WATER_L, chaikin([[-2.8, 0.2], [-1.6, -0.4], [0.4, -0.6], [-0.4, 0], [-1.8, 0.5]], 2), HALB); for (const c of [[[-4, -0.6], [-5.4, -1.1], [-6, -0.8]], [[-1.4, -1.6], [-1.8, -2.5], [-1.2, -3]], [[3.4, -1], [4.8, -1.6], [5.2, -1.3]], [[3.4, 1], [4.8, 1.7], [5.6, 1.5]], [[-2.4, 1.4], [-3, 2.3], [-4, 2.4]]]) zug(p, 1, T.BARK, c, 0.18, 0.04);
  });
  p.flat(() => {
  for (const [x, y] of [[-4.6, 0.9], [-4.4, -0.3], [-3.7, -1.3]]) p.add(1, T.BARK, oval(x, y, 0.55, 0.36, 9), HALB);
  });  // Nägel des Fußes
  const huhn = (x, y, s, trinkt) => { const k = 0.8, at = (pts) => pts.map(([a, b, ...c]) => [x + a * s * k, y + b * k, ...c.map((w) => w * k)]); p.group(); p.add(0, T.SHADOW, oval(x + 0.2, y, 0.8, 0.13, 8)); for (const u of [0, 0.3]) line(p, 0, T.BARK, at([[u, -0.5], [u, 0]]), 0.09); shape(p, 1, T.THATCH_D, at(tube(trinkt ? [[-2, -1.5, 0.08], [-1.1, -1.2, 0.5], [0, -0.9, 0.95], [0.7, -0.6, 0.6], [1.1, -0.2, 0.42]] : [[-2.1, -0.6, 0.08], [-1.1, -0.8, 0.5], [0, -1, 0.95], [0.6, -1.4, 0.6], [0.8, -1.9, 0.46]], 1)), 0.09); p.add(3, T.THATCH, at(tube(trinkt ? [[-0.4, -0.7, 0.3], [0.4, -0.5, 0.3]] : [[-0.5, -0.7, 0.3], [0.4, -0.9, 0.3]], 1))); for (const u of [-0.9, -0.5, -0.1]) p.add(3, T.BARK_D, at(oval(u, trinkt ? -1.15 : -1.05, 0.12, 0.09, 6))); line(p, 4, T.BARK_D, at(trinkt ? [[1.15, -0.15], [1.35, 0.05]] : [[0.95, -1.95], [1.25, -1.85]]), 0.12, 0.04); };
  huhn(-1.4, 2.6, 1); huhn(4.4, 0.3, -1, true); huhn(6.2, 1.2, -1); huhn(1.6, 2.1, -1, true); halme(p, -6, 1.6, 5, 1.3); halme(p, 6.4, -0.8, 5, 1.2); kies(p, 0, 0.6, 6.4, 2, 9, [T.SAND_D, T.EARTH, T.STONE]);
}
/** Haus mit der Lampe: runder Lehmbau mit Hofmauer, das Licht steht in der offenen Tür. */
export function lampDoor(p) {
  soil(p, 0, 0.6, 9.6, 2.6, T.SAND_D); roundHut(p, 1.6, -0.6, 3.6); lowWall(p, 5, 0.2, 9, 1, 1.5);
  p.group(); p.add(0, T.GLOW, oval(-2.6, 0.2, 3, 2, 16), SCHEIN); line(p, 0, T.BARK, [[-2.6, 1.2], [-2.6, -1.4]], 0.24); shape(p, 1, T.GOLD_D, chaikin([[-3.1, -1.3], [-3, -2], [-2.6, -2.2], [-2.2, -2], [-2.1, -1.3]], 1), 0.1); p.add(3, T.LAVA_H, chaikin([[-2.85, -2], [-2.75, -2.7], [-2.55, -3.3], [-2.4, -2.6], [-2.35, -2]], 1)); p.add(4, T.WHITE, oval(-2.6, -2.3, 0.1, 0.24, 7));
  tuch(p, [[-8, 2], [-7.2, 0.8], [-3.4, 0.8], [-3.2, 1.9], [-5.6, 2.2]], T.ROOF_RD, T.BARK, []); southron(p, -5.8, 1.7, 0.54, 1, { pose: "sit", robe: T.TOWER_M, scarf: T.WHITE_D });
  p.group(); for (const [x, y] of [[-0.6, 1.9], [0.3, 2.05]]) { p.add(0, T.INK, oval(x, y, 0.46, 0.2, 9)); p.add(1, T.BARK_L, oval(x, y - 0.03, 0.36, 0.13, 9)); line(p, 2, T.BARK_D, [[x - 0.05, y - 0.18], [x + 0.1, y + 0.1]], 0.11); }
  p.group(); line(p, 0, T.BARK, [[5.6, 0.4], [5.2, -5]], 0.24); shape(p, 1, T.GOLD_D, [[4.9, -4.8], [5.2, -6.4], [5.6, -4.9]], 0.1); jars(p, 7, 2.2, 2); prints(p, [[0.6, 2.8], [4, 3], [9, 2.4]], 0.9, 0.24, T.BARK);
}
/** Segelmacher: das schwarze Dreieck hängt an der Rah über zwei Böcken, das Ende liegt im Sand. */
export function blackSail(p) {
  soil(p, 0, 0.8, 14, 3.4, T.SAND_D); p.group(); wurf(p, -9, 8, 1.6, 6); for (const x of [-10.6, 8.6]) for (const s of [-1, 1]) line(p, 0, T.BARK_D, [[x + s * 1.1, 1.6], [x, x < 0 ? -2.4 : -5.8]], 0.36, 0.26);
  shape(p, 1, T.TOWER_M, chaikin([[-10.4, -2.1], [-1, -3.7], [8.2, -5.3], [8, -1], [9.4, 1.6], [5, 2.8], [0, 2.2], [-4, 3], [-7.6, 1.2]], 1), 0.17); for (const c of [[[-6.4, -2.6], [-5.8, 0], [-6.2, 1.8]], [[-1.4, -3.4], [-1, -0.4], [-2, 2.6]], [[3.6, -4.2], [3.8, -0.8], [3, 2.4]]]) zug(p, 3, T.INK, c, 0.5, 0.1); for (const c of [[[-4, -3], [-3.6, -0.2], [-4.4, 2.8]], [[1.2, -3.8], [1.4, -0.8], [0.6, 2.2]], [[6, -4.7], [6, -1], [6.6, 2.4]]]) zug(p, 4, T.ROCK_D, c, 0.14, 0.12); // Falten, dazwischen Nähte
  line(p, 5, T.INK, [[-13, -1.9], [11.4, -6.1]], 0.62, 0.42); line(p, 6, T.BARK_L, [[-13, -1.9], [11.4, -6.1]], 0.38, 0.24); for (let i = 0; i < 9; i++) line(p, 7, T.THATCH, [[-9.6 + i * 2.1, -2.9 - i * 0.36], [-9.4 + i * 2.1, -1.9 - i * 0.36]], 0.17); shape(p, 5, T.TOWER_D, [[2, -0.6], [4.6, -0.8], [4.8, 0.8], [2.2, 1]], 0.09); for (let i = 0; i < 5; i++) line(p, 7, T.STONE, [[2.2 + i * 0.5, 0.8], [2.4 + i * 0.5, 1.2]], 0.11);
  southron(p, -8.2, 3.4, 0.52, 1, { pose: "sit", robe: T.ROOF_RD, scarf: T.STONE_L }); southron(p, 2.6, 4, 0.52, 1, { pose: "sit", robe: T.ROOF_BD, scarf: T.SAND }); southron(p, 11.8, 2, 0.5, -1, { pose: "reach", robe: T.EARTH, scarf: T.WHITE_D });
  p.group(); for (let i = 0; i < 3; i++) shape(p, i * 2, i % 2 ? T.THATCH_D : T.THATCH, oval(-12.4, 2.6 - i * 0.42, 1.3 - i * 0.12, 0.44, 13), 0.1); krug(p, 7.6, 3.8, 1.2, 1.6, T.ROOF_RD, T.BARK);
}
/** Schöpfbaum: die alte Zeichnung, dazu grüne Saat, verschüttetes Wasser und ein Aufseher. */
export function fieldSweep(p) {
  shadoof(p); p.flat(() => {
  p.group(); p.add(0, T.TOWER_M, oval(-3.4, 1.4, 1.9, 0.4, 11), SCHEIN); zug(p, 1, T.WATER_L, [[-4.4, 1.3], [-3.6, 1.45], [-2.8, 1.35]], 0.16, 0.05);
  });
  p.group(); for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) { const x = 4.6 + i * 0.8 + k * 0.76, y = 2.45 - i * 0.9; p.card(x, y, () => { for (const s of [-1, 1]) line(p, 0, T.LEAF_M, [[x, y], [x + s * 0.26, y - 0.6]], 0.16, 0.05); }); }
  orc(p, -10.4, 0.2, 0.44, 1, { whip: true }); halme(p, -8.6, 2.8, 7, 1.5); halme(p, 1, 2.6, 5, 1.2);
}
