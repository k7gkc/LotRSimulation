/** Eigene Dörfer: Höfe der Rohirrim und Weiler aus Gondors Stein. Jedes sieht über p.rng anders aus. */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { house, line, merlons, oval, rect, shape, smoke, tower, tufts, MAT, ROOF } from "../../hires_kit.js";
import { folk, mound, oldStone, simbelmyne, steed } from "./figures.js";

/** Langhaus der Mark, schräg gesehen: hohes Strohdach, Bohlenwand, gekreuzte Giebelhölzer. */
function longhouse(p, x, y, w, k) {
  const r = () => p.rng() - 0.5, h = 1.7 * k, rh = (3 + p.rng()) * k;
  p.group();
  shape(p, 0, T.BARK_L, rect(x - w / 2, y - h, x + w / 2, y), 0.14);
  for (let a = x - w / 2 + 0.7; a < x + w / 2; a += 0.8) line(p, 2, T.BARK_D, [[a, y - h], [a, y]], 0.1);
  const roof = [[x - w / 2 - 0.5, y - h + 0.3], [x - w / 2 + 0.7, y - h - rh], [x + w / 2 - 0.7, y - h - rh + r() * 0.3], [x + w / 2 + 0.5, y - h + 0.3]];
  shape(p, 3, p.rng() < 0.25 ? T.THATCH_D : T.THATCH, roof, 0.16);
  p.add(5, T.SHADOW, [[x + w * 0.12, y - h - rh], roof[2], roof[3], [x + w * 0.2, y - h + 0.3]]);
  for (let a = x - w / 2 + 0.6; a < x + w / 2 - 0.4; a += 1.1) line(p, 6, T.BARK_D, [[a + 0.5, y - h - rh + 0.3], [a, y - h]], 0.08);
  if (p.rng() < 0.4) p.add(7, T.MOSS, chaikin([[x - w / 2 + 0.4, y - h - 0.2], [x - w / 4, y - h - rh * 0.5], [x, y - h - 0.6]], 1));
  for (const [gx, s] of [[x - w / 2 + 0.7, -1], [x + w / 2 - 0.7, 1]]) { // Pferdeköpfe am First
    line(p, 8, T.BARK_D, [[gx - 0.7 * s, y - h - rh + 0.5], [gx + 0.3 * s, y - h - rh - 0.8], [gx + 0.9 * s, y - h - rh - 0.5]], 0.26, 0.12);
  }
  const door = x - w / 6 + r() * w * 0.3;
  p.add(9, T.BARK_D, rect(door - 0.5, y - h + 0.15, door + 0.5, y));
  if (p.rng() < 0.6) p.add(9, T.WINDOW, rect(door + 1.3, y - h + 0.5, door + 1.9, y - h + 1.1));
  if (p.rng() < 0.45) smoke(p, x + r() * w * 0.4, y - h - rh - 0.3, 0.45);
}

function rohanVillage(p, v) {
  tufts(p, 0, 1, 13, 4);
  const flip = p.rng() < 0.5 ? -1 : 1;
  longhouse(p, flip * (-3 + p.rng() * 2), -3.4, 9 + p.rng() * 2, 1.05);
  longhouse(p, flip * (7 + p.rng() * 2), -1.2, 5 + p.rng() * 1.5, 0.8);
  if (p.rng() < 0.75) longhouse(p, flip * (-8 + p.rng() * 2), 0.8, 5.5 + p.rng() * 1.5, 0.8);
  const px = flip * (1.5 + p.rng() * 2), py = 3.4; // Pferch
  p.group();
  for (let i = 0; i <= 5; i++) { const a = px + i * 1.5; line(p, 1, T.BARK_D, [[a, py], [a, py - 1.2]], 0.24); if (i < 5) for (const d of [0.45, 0.95]) line(p, 0, T.BARK_L, [[a, py - d], [a + 1.5, py - d]], 0.13); }
  steed(p, px + 3 + p.rng() * 2, py - 0.4, 0.62, p.rng() < 0.5 ? 1 : -1, [T.BARK, T.BARK_D, T.WHITE_D][v % 3], { graze: p.rng() < 0.6 });
  if (p.rng() < 0.5) { p.group(); line(p, 0, T.BARK_D, [[-flip * 2, 2], [-flip * 2, -5]], 0.2); shape(p, 1, T.LEAF_M, [[-flip * 2, -5], [-flip * 2 + 2.6, -4.6], [-flip * 2 + 1.8, -4], [-flip * 2 + 2.4, -3.4], [-flip * 2, -3.3]], 0.1); }
  else folk(p, -flip * 2, 2.4, 0.75, [T.THATCH_D, T.LEAF_D, T.BARK_L][v % 3]);
  line(p, 0, T.EARTH, chaikin([[-flip * 3, 0.6], [-flip * 1, 2.6], [-flip * 4, 5]], 2, false), 0.9, 0.7);
  if (p.rng() < 0.3) oldStone(p, -flip * 11.4, 3.2, 0.9);
}

/** Steinhaus Gondors: flaches Dach mit Brüstung, Rundbogentür, schmale Fenster. */
export function stoneHouse(p, x, y, w, h, [face, shade, cap] = [T.WHITE, T.WHITE_D, T.STONE_L]) {
  p.group();
  shape(p, 0, face, rect(x - w / 2, y - h, x + w / 2, y), 0.14);
  p.add(2, shade, rect(x + w * 0.18, y - h, x + w / 2, y));
  shape(p, 3, cap, rect(x - w / 2 - 0.25, y - h - 0.45, x + w / 2 + 0.25, y - h), 0.12);
  for (let a = x - w / 2; a < x + w / 2 - 0.3; a += 0.95) p.add(5, shade, rect(a, y - h - 0.85, a + 0.45, y - h - 0.45));
  const d = x - w * 0.2;
  p.add(5, T.BARK_D, [[d - 0.45, y], [d - 0.45, y - 1], [d - 0.25, y - 1.35], [d, y - 1.45], [d + 0.25, y - 1.35], [d + 0.45, y - 1], [d + 0.45, y]]);
  for (let a = x + 0.4; a < x + w / 2 - 0.4; a += 1) p.add(5, p.rng() < 0.35 ? T.WINDOW : T.INK, rect(a, y - h + 0.6, a + 0.28, y - h + 1.3));
  line(p, 6, T.HATCH, [[x - w / 2, y - h * 0.45], [x - w * 0.34, y - h * 0.45]], 0.1);
}

/** Baum am Haus: schlanke Zypresse oder runder Obstbaum. */
function garthTree(p, x, y, k, slim) {
  p.group();
  line(p, 0, T.BARK_D, [[x, y], [x, y - (slim ? 0.9 : 1.6) * k]], 0.3 * k);
  if (slim) {
    shape(p, 1, T.PINE_M, chaikin([[x, y - 5.4 * k], [x + 0.75 * k, y - 3 * k], [x + 0.55 * k, y - 0.9 * k], [x - 0.55 * k, y - 0.9 * k], [x - 0.75 * k, y - 3 * k]], 1), 0.12);
    p.add(3, T.PINE_D, chaikin([[x, y - 5 * k], [x + 0.6 * k, y - 2.8 * k], [x + 0.45 * k, y - 1.1 * k], [x + 0.05 * k, y - 1.2 * k]], 1));
  } else {
    shape(p, 1, T.LEAF_M, blob(x, y - 2.3 * k, 1.25 * k, 1.05 * k, 10, p.rng, 0.2), 0.12);
    p.add(3, T.LEAF_D, blob(x + 0.35 * k, y - 2 * k, 0.75 * k, 0.65 * k, 8, p.rng, 0.2));
  }
}

/** Bruchsteinmauer als Linienzug mit Decksteinen. */
function garthWall(p, pts) {
  p.group();
  line(p, 0, T.INK, pts, 0.95); line(p, 1, T.STONE, pts, 0.7); line(p, 2, T.STONE_L, pts.map(([x, y]) => [x, y - 0.3]), 0.22);
}

const SLATE = { l: T.STONE, d: T.ROCK_D };

/** Gehöft: Wohnhaus mit steilem Dach, Scheune und Ummauerung, dahinter Obstbäume. */
function farmstead(p, f) {
  for (let i = 0; i < 4; i++) garthTree(p, f * (-9.4 + i * 2.6 + p.rng()), -4 - (i % 2), 0.85, false);
  house(p, f * -2.4, -1.4, 6.4, 2.8, MAT.white, SLATE, { rh: 2.2, win: 2 });
  house(p, f * 5, 0, 4.4, 2.2, MAT.stone, ROOF.thatch, { rh: 1.8, win: 0, door: true, gable: true });
  garthTree(p, f * 9.4, 0.4, 0.9, true);
  garthWall(p, [[f * -8.6, 0], [f * -8.2, 3], [f * -1.6, 3.8]]); garthWall(p, [[f * 1.2, 3.8], [f * 8, 3], [f * 8.6, 1]]);
  p.group(); shape(p, 0, T.STONE_L, oval(f * 1.6, 1.8, 0.9, 0.45, 12), 0.14); p.add(2, T.WATER, oval(f * 1.6, 1.75, 0.55, 0.26, 10)); // Brunnen
  folk(p, f * -4.4, 2.6, 0.75, T.STONE);
}

/** Weiler am Weg: versetzte Steinhäuser, Beete und Zypressen. */
function lane(p, f) {
  p.group(); line(p, 0, T.EARTH, chaikin([[f * -11, 3.8], [f * -4, 1.2], [f * 2, 1.8], [f * 10.6, -1.8]], 2, false), 1.2, 0.8);
  stoneHouse(p, f * -7, -0.4, 4.2 + p.rng(), 2.4);
  house(p, f * -0.6, -1.8, 4.6, 2.4, MAT.white, SLATE, { rh: 1.5, win: 2, gable: p.rng() < 0.5 });
  stoneHouse(p, f * 6.2, -3, 4, 2.2);
  stoneHouse(p, f * 3.6, 4.6, 3.8, 2);
  for (const x of [-10, 3.4, 9.6]) garthTree(p, f * x, x > 0 && x < 5 ? -2.6 : -1, 0.8, true);
  p.group(); for (let r = 0; r < 3; r++) line(p, 0, r % 2 ? T.LEAF_M : T.MOSS, [[f * -8.4, 3.2 + r * 0.85], [f * -3, 2.6 + r * 0.85]], 0.34);
  folk(p, f * -2.4, 1.8, 0.75, T.ROOF_B, { hood: T.STONE_L });
}

/** Terrassenhof am Hang: Trockenmauern, Reben, ein Haus mit Laube. */
function terraces(p, f) {
  for (let r = 0; r < 3; r++) {
    const y = 0.2 + r * 1.9, w = 6.4 + r * 1.6;
    garthWall(p, [[f * -w, y - 0.3], [0, y + 0.3], [f * w, y - 0.4]]);
    p.group(); for (let x = -w + 0.9; x < w - 0.6; x += 1.35) p.add(0, r % 2 ? T.LEAF_M : T.LEAF_D, blob(f * x, y - 0.8, 0.5, 0.4, 7, p.rng, 0.3));
  }
  stoneHouse(p, f * -1.6, -1.6, 5.4, 2.8);
  house(p, f * 3.4, -1.8, 2.8, 2, MAT.white, SLATE, { rh: 1.4, win: 1, door: false, gable: true });
  garthTree(p, f * -6.4, -0.8, 1, true); garthTree(p, f * 6.6, -0.6, 0.9, false);
  folk(p, f * 2, 3.4, 0.7, T.THATCH_D);
}

/** Alter Wachturm mit Hof, nur selten. */
function watchFarm(p, f) {
  tower(p, f * 3.6, -1.6, 3, 7.4, MAT.stone, { taper: 0.86, roof: null, win: 2 });
  merlons(p, 8, MAT.stone, f * 3.6 - 1.5, f * 3.6 + 1.5, -9, 0.6);
  stoneHouse(p, f * -3, -0.6, 5.2, 2.6);
  garthWall(p, [[f * -8, 0.4], [f * -6, 3], [f * 5, 3.2], [f * 7.6, 0.2]]);
  garthTree(p, f * -8.6, -0.8, 0.9, false); garthTree(p, f * 8.8, 1.2, 0.8, true);
  folk(p, f * 1.4, 2, 0.75, T.TOWER_D, { spear: 5 });
}

function gondorVillage(p, v) {
  tufts(p, 0, 1.4, 12, 3.6);
  const flip = p.rng() < 0.5 ? -1 : 1, kind = v % 7;
  [farmstead, lane, terraces, farmstead, lane, terraces, watchFarm][kind](p, flip);
  if (p.rng() < 0.2) oldStone(p, -flip * 11.6, 3.6, 0.9);
}

/** Reihe alter Königs- und Reitergräber in Rohan. */
function barrows(p) {
  const n = 3 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) {
    const x = -11 + (i * 22) / (n - 1) + (p.rng() - 0.5) * 1.6, y = (i % 2 ? 2.4 : -0.8) + (p.rng() - 0.5) * 1.2;
    const rx = 3.6 + p.rng() * 2, ry = rx * (0.46 + p.rng() * 0.14);
    mound(p, x, y, rx, ry); simbelmyne(p, x, y, rx, ry, 2 + Math.floor(p.rng() * 2));
  }
}

export const SMALL = { village_rohan: rohanVillage, village_gondor: gondorVillage, barrow_rohan: barrows };
