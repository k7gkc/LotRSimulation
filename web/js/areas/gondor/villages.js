/** Eigene Dörfer: Höfe der Rohirrim und Weiler aus Gondors Stein. Jedes sieht über p.rng anders aus. */

import { TONE as T, blob, chaikin, lerp } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import { either, house, line, merlons, oval, path, rect, shape, smoke, soil, tower, tufts, MAT, ROOF } from "../../hires_kit.js";
import { gableHouse } from "../../hires_solids.js";
import { folk, mound, oldStone, simbelmyne, steed } from "./figures.js";

/** Langhaus der Mark, schräg gesehen: hohes Strohdach, Bohlenwand, gekreuzte Giebelhölzer. */
export function longhouse(p, x, y, w, k) {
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
export function stoneHouse(p, x, y, w, h, tones = [T.WHITE, T.WHITE_D, T.STONE_L]) {
  either(p, () => stoneHouseArt(p, x, y, w, h, tones), () => gableHouse(p, x, y, w, h, { l: tones[0], d: tones[1] }, { l: tones[2], d: tones[1] }, { rh: 0, cren: true, dep: w * 0.85 }));
}
function stoneHouseArt(p, x, y, w, h, [face, shade, cap]) {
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
    foliage(p, 1, [[x, y - 2.3 * k, 1.3 * k, 1.1 * k]], [T.LEAF_M, T.LEAF_D, T.LEAF_L], p.rng);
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

/** Zinnenmauer als gerades Stück, Oberkante bei y - h. */
function curtain(p, x0, x1, y, h) {
  p.group();
  shape(p, 0, T.STONE_L, rect(x0, y - h, x1, y), 0.16);
  p.add(2, T.STONE, rect(x0, y - h * 0.4, x1, y));
  for (let x = x0 + 0.9; x < x1 - 0.5; x += 1.9) line(p, 3, T.HATCH, [[x, y - h + 0.3], [x, y - h * 0.45]], 0.1);
  merlons(p, 4, MAT.stone, x0, x1, y - h, 0.75);
}

/** Wehrhof: rundum ummauert, Tor nach vorn, ein Wachturm in der Ecke. */
function stronghold(p, f) {
  curtain(p, -9.6, 9.6, -3.2, 2.2);
  house(p, f * -4.4, -0.8, 5.8, 2.4, MAT.white, SLATE, { rh: 2.2, win: 2, door: false });
  house(p, f * 1.8, -1.4, 4, 2, MAT.stone, ROOF.thatch, { rh: 1.7, win: 0, door: true, gable: true });
  tower(p, f * 7.4, 0.2, 3.4, 8.4, MAT.stone, { taper: 0.86, roof: null, win: 3 });
  merlons(p, 8, MAT.stone, f * 7.4 - 1.7, f * 7.4 + 1.7, -8.2, 0.7);
  for (const x of [-9.6, 9.6]) { p.group(); line(p, 0, T.INK, [[x, -3.2], [x * 1.08, 3]], 1.5); line(p, 1, T.STONE, [[x, -3.2], [x * 1.08, 3]], 1.2); }
  curtain(p, -10.8, -1.8, 4, 2.2); curtain(p, 1.8, 10.8, 4, 2.2);
  for (const s of [-1, 1]) { p.group(); shape(p, 0, T.WHITE, rect(s * 1.8 - 0.8, 0.6, s * 1.8 + 0.8, 4), 0.18); merlons(p, 3, MAT.white, s * 1.8 - 0.9, s * 1.8 + 0.9, 0.6, 0.6); }
  line(p, 0, T.EARTH, [[0, 3.4], [f * 0.6, 5.6], [f * -0.4, 7]], 2, 1.6);
  folk(p, f * -0.4, 3.6, 0.75, T.TOWER_D, { spear: 5, helm: T.STONE_L });
}

/** Weinhang: Reihen von Reben an Pfählen den Hang hinauf, oben das Winzerhaus mit der Kelter. */
function vineyard(p, f) {
  house(p, f * -1.4, -3.8, 4.6, 2.2, MAT.white, SLATE, { rh: 2, win: 1, gable: false });
  p.group(); shape(p, 0, T.BARK_L, oval(f * 3.2, -3.9, 1.1, 0.95, 12), 0.14); line(p, 2, T.BARK_D, [[f * 3.2 - 1.1, -3.9], [f * 3.2 + 1.1, -3.9]], 0.16); // Fass
  garthTree(p, f * -6.6, -2.4, 0.9, true);
  for (let r = 0; r < 4; r++) {
    const y = -1.4 + r * 1.75, w = 6 + r * 1.5;
    path(p, [[-w - 0.6, y + 0.3], [0, y - 0.35], [w + 0.6, y + 0.4]], 0.9, 0.9, T.EARTH); // Erdstreifen statt eines Hügels mit Kante
    p.group();
    for (let x = -w + 0.6; x < w - 0.3; x += 1.5) {
      const at = y - 0.35 * (1 - (x * x) / (w * w)) + 0.3;
      line(p, 2, T.BARK_D, [[x, at], [x, at - 1.35]], 0.18);
      p.add(3, r % 2 ? T.LEAF_M : T.LEAF_D, blob(x + 0.25, at - 0.95, 0.62, 0.48, 7, p.rng, 0.3));
      if (p.rng() < 0.55) p.add(4, T.ROOF_BD, oval(x + 0.35, at - 0.6, 0.22, 0.26, 6));
    }
  }
  folk(p, f * 3.6, 2.4, 0.7, T.THATCH_D);
}

/** Straßendorf: die Straße schnurgerade mitten hindurch, Haus an Haus zu beiden Seiten. */
function street(p, f) {
  const row = [[-8.6, 4.2], [-3.4, 4.6], [2.2, 4], [7.6, 4.4]];
  row.forEach(([x, w], i) => (i % 2 ? house(p, x, -1.6, w, 2.2, MAT.white, SLATE, { rh: 1.7, win: 1, gable: false }) : stoneHouse(p, x, -1.6, w, 2.6)));
  path(p, [[-15, 1.7], [-9, 0.7], [0, 0.9], [9, 0.6], [15, 1.5]], 2.4, 2.4, T.EARTH);
  p.group(); for (const y of [-0.4, 0.5]) line(p, 0, T.BARK_L, chaikin([[-12, 1.2 + y], [-8, 0.7 + y], [0, 0.9 + y], [8, 0.6 + y], [12, 1 + y]], 2, false), 0.2, 0.14); // Karrenspuren
  stoneHouse(p, f * -6.8, 5.2, 4.4, 2.2);
  house(p, f * 6, 5.4, 4.6, 2, MAT.stone, ROOF.thatch, { rh: 1.6, win: 1, door: true, gable: true });
  p.group(); shape(p, 0, T.STONE_L, oval(f * -0.6, 3.6, 1.1, 0.55, 12), 0.16); p.add(2, T.WATER, oval(f * -0.6, 3.55, 0.7, 0.3, 10));
  for (const d of [-0.9, 0.9]) line(p, 3, T.BARK_D, [[f * -0.6 + d, 3.6], [f * -0.6 + d, 1.9]], 0.22);
  line(p, 4, T.BARK_D, [[f * -0.6 - 1.2, 1.9], [f * -0.6 + 1.2, 1.9]], 0.3);
  folk(p, f * 2.6, 1.2, 0.75, T.ROOF_B, { hood: T.STONE_L });
}

/** Pfahldorf: niedrige Hütten auf Pfosten, Netze und Fische zum Trocknen. */
function stiltFishers(p, f) {
  soil(p, 0, 1.6, 13, 4.6, T.SAND);
  const hut = (x, y, k) => {
    p.group();
    for (const d of [-1.9, 0, 1.9]) line(p, 0, T.BARK_D, [[x + d * k, y - 1.2 * k], [x + d * k, y + 0.3]], 0.4);
    shape(p, 1, T.BARK_L, rect(x - 2.4 * k, y - 3.4 * k, x + 2.4 * k, y - 1 * k), 0.16);
    for (let a = x - 1.8 * k; a < x + 2.2 * k; a += 0.9) line(p, 2, T.BARK_D, [[a, y - 3.3 * k], [a, y - 1.1 * k]], 0.09);
    shape(p, 3, T.THATCH_D, [[x - 3.1 * k, y - 3.1 * k], [x - 0.8 * k, y - 6 * k], [x + 1 * k, y - 6 * k], [x + 3.1 * k, y - 3.1 * k]], 0.18);
    p.add(5, T.INK, rect(x - 0.5 * k, y - 2.8 * k, x + 0.5 * k, y - 1 * k));
  };
  const j = () => (p.rng() - 0.5) * 1.4;
  hut(f * -7 + j(), -1.2 + j(), 1); hut(f * 0.4 + j(), -2.2 + j(), 0.8 + p.rng() * 0.25);
  if (p.rng() < 0.65) hut(f * 7.6 + j(), -0.6 + j(), 0.85);
  else { p.group(); line(p, 0, T.BARK_D, [[f * 7.6, 0.4], [f * 7.6, -5.6]], 0.3); line(p, 1, T.BARK_D, [[f * 6.4, -5], [f * 8.8, -5]], 0.2); p.add(2, T.ROOF_R, [[f * 7.6, -5.6], [f * 10, -5.1], [f * 7.6, -4.4]]); } // Stange mit Wimpel
  const net = (x0, x1, y) => { // Netz zwischen zwei Stangen, durchhängend
    p.group();
    for (const x of [x0, x1]) line(p, 0, T.BARK_D, [[x, y], [x, y - 3.4]], 0.3);
    for (let i = 0; i < 4; i++) line(p, 1, T.INK, [[x0, y - 3.2 + i * 0.6], [(x0 + x1) / 2, y - 2.4 + i * 0.6], [x1, y - 3.2 + i * 0.6]], 0.09);
    for (let i = 1; i < 6; i++) { const x = x0 + ((x1 - x0) * i) / 6, sag = 0.8 * (1 - Math.abs(i - 3) / 3); line(p, 1, T.INK, [[x, y - 3.2 + sag], [x, y - 1.4 + sag]], 0.08); }
  };
  net(f * -10.6, f * -5.4, 4.2);
  if (p.rng() < 0.45) net(f * 8.6, f * 12.4, 1.6);
  p.group(); // Trockengestell mit Fischen
  for (const x of [1.4, 7.4]) line(p, 0, T.BARK_D, [[f * x, 4.8], [f * x, 1.6]], 0.34);
  line(p, 1, T.BARK_D, [[f * 1.2, 1.8], [f * 7.6, 1.8]], 0.26);
  for (let x = 2.2; x < 7; x += 1) { shape(p, 2, T.STONE_L, oval(f * x, 2.7, 0.26, 0.75, 8), 0.1); p.add(4, T.STONE_L, [[f * x - 0.35, 3.75], [f * x, 3.2], [f * x + 0.35, 3.75]]); }
  p.group(); for (const [x, y] of [[-2.6, 3.4], [-1.4, 4], [10, 3]]) { shape(p, 0, T.BARK, oval(f * x, y, 0.65, 0.75, 10), 0.14); line(p, 2, T.BARK_D, [[f * x - 0.65, y], [f * x + 0.65, y]], 0.14); }
  folk(p, f * -4.2, 4.6, 0.75, T.LEAF_D, { sit: true });
  tufts(p, 0, -0.6, 13, 1.4, T.MOSS);
}

/** Trockengestell mit aufgereihten Fischen. */
function rack(p, x0, x1, y) {
  p.group();
  for (const x of [x0, x1]) line(p, 0, T.BARK_D, [[x, y], [x, y - 3.2]], 0.34);
  line(p, 1, T.BARK_D, [[x0 - 0.2, y - 3], [x1 + 0.2, y - 3]], 0.26);
  for (let x = x0 + 0.8; x < x1 - 0.4; x += 1) { shape(p, 2, T.STONE_L, oval(x, y - 2.1, 0.26, 0.75, 8), 0.1); p.add(4, T.STONE_L, [[x - 0.35, y - 1.05], [x, y - 1.6], [x + 0.35, y - 1.05]]); }
}
function barrel(p, x, y) { p.group(); shape(p, 0, T.BARK, oval(x, y, 0.65, 0.75, 10), 0.14); line(p, 2, T.BARK_D, [[x - 0.65, y], [x + 0.65, y]], 0.14); }
/** Fischerort aus Stein: Häuser an einer Kaimauer mit Treppe und Pollern. */
function quayFishers(p, f) {
  soil(p, 0, -1.2, 13.4, 2.6, T.SAND);
  tufts(p, 0, -2.6, 13, 1.6);
  stoneHouse(p, f * -8, -1, 5, 3.2);
  house(p, f * -1.6, -1.8, 4.8, 2.6, MAT.white, SLATE, { rh: 2, win: 2, gable: false });
  stoneHouse(p, f * 4.4, -0.8, 4.2, 2.6);
  stoneHouse(p, f * 9.8, -0.2, 3.6, 4.4); // Speicher mit Obergeschoss
  p.group(); shape(p, 0, T.STONE_L, rect(-12.4, -0.4, 12.4, 1.2), 0.16); // Deck des Kais
  p.group(); shape(p, 0, T.STONE, rect(-12.4, 1.2, 12.4, 4), 0.2); // Kaimauer
  for (const [y, shift] of [[2.1, 0], [3.1, 1.1]]) { line(p, 2, T.HATCH, [[-12.4, y], [12.4, y]], 0.1); for (let x = -11.4 + shift; x < 12; x += 2.2) line(p, 2, T.HATCH, [[x, y - 0.9], [x, y]], 0.1); }
  for (let i = 0; i < 4; i++) shape(p, 3, i % 2 ? T.STONE_L : T.WHITE_D, rect(f * 2 - 1.6 + i * 0.3, 1.2 + i * 0.7, f * 2 + 1.6 - i * 0.3, 1.9 + i * 0.7), 0.1); // Treppe
  p.group(); for (const x of [-10.6, -4, 8, 11.2]) shape(p, 0, T.TOWER_D, rect(x * f - 0.3, 0.3, x * f + 0.3, 1.3), 0.12); // Poller
  barrel(p, f * -7, 0.2); barrel(p, f * -5.6, 0.5); barrel(p, f * 6, 0.3);
  p.group(); for (const [a, b] of [[-12.6, -7.4], [-5.6, 1.2], [3.8, 12.4]]) line(p, 0, T.FOAM, [[a, 4.3], [(a + b) / 2, 4.15], [b, 4.35]], 0.22, 0.1); // Wasser an der Mauer
  folk(p, f * -2, 0.9, 0.75, T.ROOF_B, { hood: T.STONE_L });
}
/** Boot auf den Strand gezogen, auf Kanthölzern. */
function beached(p, x, y, k, f, tone) {
  const at = (pts) => pts.map(([a, b]) => [x + a * f * k, y + b * k]);
  p.group();
  for (const a of [-2, 1.6]) line(p, 0, T.BARK_D, at([[a - 0.5, 0.4], [a + 0.5, 0.4]]), 0.5);
  shape(p, 1, tone, at(chaikin([[-4.6, -2], [-3.2, -0.2], [0, 0.3], [2.8, -0.2], [4.8, -2.6], [3, -1.7], [0, -1.4], [-3, -1.6]], 1)), 0.22);
  p.add(3, T.INK, at([[-3.8, -1.75], [0, -1.45], [3.6, -1.95], [0, -0.95]])); // offener Rumpf
  line(p, 4, T.BARK_D, at([[-3.6, -0.9], [0, -0.45], [3.4, -1.1]]), 0.12);
  line(p, 5, T.BARK_L, at([[-1.6, -1.2], [1.8, -3.4]]), 0.2); // Ruder
}
/** Bootsstrand: Boote im Sand, eine Hütte unter einem umgedrehten Rumpf, große Netze auf Stangen. */
function beachFishers(p, f) {
  soil(p, 0, 1.6, 13.6, 5.2, T.SAND);
  p.group(); // Netze zum Trocknen auf langen Stangen
  const pole = [-12, -8, -4, 0].map((x) => [x * f, -3.4 + (p.rng() - 0.5) * 0.5]);
  for (const [x, y] of pole) line(p, 0, T.BARK_D, [[x, -0.4], [x, y - 1.2]], 0.34);
  for (let i = 1; i < pole.length; i++) {
    const [x0, y0] = pole[i - 1], [x1, y1] = pole[i];
    for (let j = 0; j < 4; j++) line(p, 1, T.INK, [[x0, y0 - 1 + j * 0.7], [(x0 + x1) / 2, y0 + j * 0.7], [x1, y1 - 1 + j * 0.7]], 0.09);
    for (let j = 1; j < 5; j++) { const x = lerp(x0, x1, j / 5), sag = 1 - Math.abs(j - 2.5) / 3; line(p, 1, T.INK, [[x, y0 - 1 + sag], [x, y0 + 1.1 + sag]], 0.08); }
  }
  p.group(); // Hütte: ein alter Rumpf kieloben als Dach
  shape(p, 0, T.STONE, rect(f * 7.4 - 3.4, -1.8, f * 7.4 + 3.4, 0.4), 0.16);
  p.add(2, T.INK, rect(f * 7.4 - 0.7, -1.3, f * 7.4 + 0.7, 0.4));
  shape(p, 3, T.BARK, chaikin([[f * 7.4 - 4.6, -1.6], [f * 7.4 - 2.8, -4], [f * 7.4, -4.6], [f * 7.4 + 2.8, -4], [f * 7.4 + 4.6, -1.6]], 2), 0.2);
  for (const d of [-0.9, 0.1, 1]) line(p, 5, T.BARK_D, chaikin([[f * 7.4 - 4 + d * 0.4, -2.2 - d * 0.3], [f * 7.4, -4 - d * 0.1 + 0.9 * (d + 1) * 0.5], [f * 7.4 + 4 - d * 0.4, -2.2 - d * 0.3]], 2, false), 0.12);
  line(p, 6, T.BARK_D, [[f * 7.4 - 2.6, -4.2], [f * 7.4 + 2.6, -4.2]], 0.3); // Kiel
  beached(p, f * -5.4, 3, 1, f, T.BARK_L);
  beached(p, f * 3.6, 4.6, 0.9, -f, T.ROCK_M);
  if (p.rng() < 0.6) beached(p, f * -9.6, 6, 0.75, f, T.BARK);
  barrel(p, f * 9.6, 2); barrel(p, f * 10.9, 2.5);
  folk(p, f * 0, 2.4, 0.75, T.LEAF_D, { lean: -0.8 }); folk(p, f * 8, 3.2, 0.75, T.BARK_L, { sit: true });
  tufts(p, 0, -1.4, 14, 1.4, T.MOSS);
}
/** Welcher Grundriss: aus der Lage, so dass Nachbarn an der Küste verschieden aussehen. */
const COASTAL = [stiltFishers, quayFishers, beachFishers];
// Die Küstendörfer der Karte mit ihrem Grundriss [x, y, Sorte]; ein neues Dorf erbt die Sorte des nächsten.
const COAST_SPOTS = [[3201, 2072, 0],[3364, 2051, 1],[3527, 2011, 2],[3657, 2002, 0],[3662, 1988, 1],[3663, 2077, 2],[3720, 2157, 1],[3767, 2118, 0],[3796, 2240, 2],[3827, 2089, 2],[3870, 2094, 1],[3948, 2075, 0],[4002, 2066, 2]];
const coastKind = (o) => COAST_SPOTS.reduce((best, s) => (Math.hypot(s[0] - o.x, s[1] - o.y) < Math.hypot(best[0] - o.x, best[1] - o.y) ? s : best))[2];
/** Nordrand des Küstenstreifens an Gondors Südküste, grob nach Augenmaß: [x, y] in Daten-Pixeln. */
const SHORE_EDGE = [[3150, 2040], [3400, 2030], [3550, 1990], [3680, 1975], [3750, 2070], [3960, 2055], [4050, 2050]];
function byTheSea(o) {
  if (!o) return false;
  for (let i = 1; i < SHORE_EDGE.length; i++) {
    const [x0, y0] = SHORE_EDGE[i - 1], [x1, y1] = SHORE_EDGE[i];
    if (o.x >= x0 && o.x <= x1) return o.y > y0 + ((y1 - y0) * (o.x - x0)) / (x1 - x0);
  }
  return false;
}

/** Steht hier der Fischerort mit Kaimauer? hires_worker.js rückt ihn ans Ufer oder setzt o.coast auf eine andere Sorte. */
export const QUAY = 1, BEACH = 2, INLAND = -1;
export const coastVillage = (o) => (o.sprite.startsWith("village_gondor") && byTheSea(o) ? coastKind(o) : null);

function gondorVillage(p, v, o) {
  const flip = p.rng() < 0.5 ? -1 : 1;
  if (o?.coast !== INLAND && byTheSea(o)) { COASTAL[o.coast ?? coastKind(o)](p, flip); return; }
  tufts(p, 0, 1.4, 12, 3.6);
  [stronghold, vineyard, street, farmstead][v % 4](p, flip);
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
