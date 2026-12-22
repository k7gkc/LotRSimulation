/** Eigene Dörfer: Höfe der Rohirrim und Weiler aus Gondors Stein. Jedes sieht über p.rng anders aus. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, rect, shape, smoke, tufts } from "../../hires_kit.js";
import { folk, oldStone, steed } from "./figures.js";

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
export function stoneHouse(p, x, y, w, h) {
  p.group();
  shape(p, 0, T.WHITE, rect(x - w / 2, y - h, x + w / 2, y), 0.14);
  p.add(2, T.WHITE_D, rect(x + w * 0.18, y - h, x + w / 2, y));
  shape(p, 3, T.STONE_L, rect(x - w / 2 - 0.25, y - h - 0.45, x + w / 2 + 0.25, y - h), 0.12);
  for (let a = x - w / 2; a < x + w / 2 - 0.3; a += 0.95) p.add(5, T.WHITE_D, rect(a, y - h - 0.85, a + 0.45, y - h - 0.45));
  const d = x - w * 0.2;
  p.add(5, T.BARK_D, [[d - 0.45, y], [d - 0.45, y - 1], [d - 0.25, y - 1.35], [d, y - 1.45], [d + 0.25, y - 1.35], [d + 0.45, y - 1], [d + 0.45, y]]);
  for (let a = x + 0.4; a < x + w / 2 - 0.4; a += 1) p.add(5, p.rng() < 0.35 ? T.WINDOW : T.INK, rect(a, y - h + 0.6, a + 0.28, y - h + 1.3));
  line(p, 6, T.HATCH, [[x - w / 2, y - h * 0.45], [x - w * 0.34, y - h * 0.45]], 0.1);
}

function gondorVillage(p, v) {
  tufts(p, 0, 1.4, 12, 3.6);
  const flip = p.rng() < 0.5 ? -1 : 1;
  stoneHouse(p, flip * (-1 - p.rng() * 2), -2.6, 5 + p.rng() * 2, 3.2 + p.rng());
  const tx = flip * (3.6 + p.rng() * 2), th = 6 + p.rng() * 3; // Turm mit Umgang und Schieferhaube
  p.group();
  shape(p, 0, T.WHITE, [[tx - 1.3, -2], [tx - 1.1, -2 - th], [tx + 1.1, -2 - th], [tx + 1.3, -2]], 0.14);
  p.add(2, T.WHITE_D, rect(tx + 0.3, -2 - th, tx + 1.1, -2));
  shape(p, 3, T.STONE_L, rect(tx - 1.7, -2.6 - th, tx + 1.7, -2 - th), 0.12);
  for (const a of [-1.5, -0.5, 0.5, 1.5]) line(p, 5, T.STONE_L, [[tx + a, -2.6 - th], [tx + a, -3.4 - th]], 0.2);
  line(p, 5, T.STONE_L, [[tx - 1.6, -3.4 - th], [tx + 1.6, -3.4 - th]], 0.18);
  shape(p, 6, T.ROOF_B, [[tx - 1, -3.4 - th], [tx, -5.6 - th], [tx + 1, -3.4 - th]], 0.12);
  for (const a of [-4, -2.2]) p.add(7, T.INK, rect(tx - 0.16, -2 + a - 0.2, tx + 0.16, -2 + a + 0.6));
  stoneHouse(p, flip * (-7 - p.rng()), 0.6, 4 + p.rng(), 2.4);
  if (p.rng() < 0.7) stoneHouse(p, flip * (7.4 + p.rng()), 1.2, 3.8 + p.rng(), 2.2);
  p.group(); // Gartenmauer und Stufen
  line(p, 0, T.STONE, [[-flip * 5, 2.4], [-flip * 1, 3.2], [flip * 3, 2.8]], 0.5);
  for (let i = 0; i < 4; i++) line(p, 1, T.STONE_L, [[flip * 0.4 - 1.1 - i * 0.2, -1.6 + i * 0.9], [flip * 0.4 + 0.7 - i * 0.2, -1.6 + i * 0.9]], 0.34);
  folk(p, flip * (1.6 + p.rng() * 2), 3.8, 0.75, [T.TOWER_D, T.STONE, T.ROOF_B][v % 3], { hood: p.rng() < 0.5 ? T.STONE_L : undefined });
  if (p.rng() < 0.35) oldStone(p, flip * 11, 3.4, 0.9);
  else { p.group(); for (let i = 0; i < 5; i++) p.add(0, i % 2 ? T.LEAF_M : T.LEAF_D, oval(flip * 9.6 + p.rng() * 1.4, 2.6 + p.rng(), 0.6, 0.5, 8)); }
}

export const SMALL = { village_rohan: rohanVillage, village_gondor: gondorVillage };
