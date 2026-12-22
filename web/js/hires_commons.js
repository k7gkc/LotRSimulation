/** Standard-Zeichnungen, die mehrere Bereiche nutzen: Kleinstadt, Ruinenstadt, Ruine, Hafen, dunkle Festung. */

import { TONE as T, chaikin, ribbon } from "./hires_art.js";
import { LINDON_ROOFS, elfTower, shipHouse } from "./hires_elves.js";
import { gondorHouse, gondorTower } from "./hires_peoples.js";
import {
  rect, shape, line, MAT, ROOF, opening, flag, domeRing, tower, wall, ringWall, tufts,
  soil, water, pond, crag, nature, column, ruinWall, rubble, boat, bridge,
} from "./hires_kit.js";

export function smallTown(p, seedVar) {
  tufts(p, 0, 1, 15, 4.8);
  nature(p, "tree_leaf_1", -13, 0, 4.4, 6); nature(p, "tree_leaf_2", 13, 1, 4, 5.4);
  gondorTower(p, -3 + (seedVar % 5), -2.4, 3.6, 8 + (seedVar % 3), { banner: true });
  for (let i = 0; i < 6; i++) gondorHouse(p, -9 + i * 3.7 + p.rng(), -1.6 + (i % 2) * 2.2, 3.4 + p.rng(), 2.3 + p.rng() * 0.6, { m: p.rng() < 0.7 ? MAT.white : MAT.stone, flat: p.rng() < 0.25, lit: i % 3 });
  ringWall(p, 0, 0.2, 13, 3.4, 1.7, MAT.stone, { size: 0.5 });
  p.group(); opening(p, 0, 0, 3.6, 1.7, 2.1, T.BARK_D, false, T.STONE);
}

export function ruinedCity(p, o = {}) {
  tufts(p, 0, 1.6, 19, 5.6);
  if (o.lake) pond(p, 0, 5, 20, 4);
  if (o.river) water(p, ribbon(chaikin([[-3, -8], [-1, -3], [1, 2], [-1, 9]], 2, false), 4, 7), 0, 0, 2.4, 7);
  ruinWall(p, -17, -8, -4, 5, MAT.stone, { arches: 3, pointed: o.elven }); ruinWall(p, 8, 17, -4, 5.4, MAT.stone, { arches: 3, pointed: o.elven, fall: true });
  if (o.keep) { tower(p, 0, -4, 5.6, 8.6, MAT.stone, { roof: null, door: true }); ruinWall(p, -2.5, 2.5, -12.4, 2.6, MAT.stone, { fall: true }); }
  if (o.dome) {
    p.group(); const d = domeRing(0, -7, 5.4, 5.4, 16);
    shape(p, 0, T.WHITE, [...d.slice(0, 10), [2, -10.4], [3.4, -9.8], [3.6, -8], [5.4, -7]], 0.3); p.add(2, T.WHITE_D, [d[8], d[9], [2, -10.4], [3.4, -9.8], [3.6, -8], [5.4, -7], [1, -7]]);
    wall(p, -5.6, 5.6, -3.4, 3.8, MAT.white, { cren: false }); p.group(); for (let i = 0; i < 5; i++) opening(p, 0, -4.4 + i * 2.2, -3.5, 1.2, 2.8, T.INK, true, T.WHITE_D);
  }
  if (o.elven) { p.group(); for (let i = 0; i < 9; i++) column(p, -13 + i * 3.2, 0.4 + (i % 2) * 0.8, 0.9, 3 + p.rng() * 5.4, MAT.white); p.group(); line(p, 0, T.INK, [[-4, -6], [-2.6, -8.6], [0, -9.6], [2.6, -8.6], [4, -6]], 1.3); line(p, 1, T.WHITE, [[-4, -6], [-2.6, -8.6], [0, -9.6], [2.6, -8.6], [4, -6]], 0.8); for (const x of [-4, 4]) column(p, x, 0.6, 1.1, 6.8, MAT.white); nature(p, "bush_1", -9, 3, 3.6, 3); nature(p, "bush_2", 9, 3.4, 3.6, 3); }
  if (o.river) bridge(p, -8, 8, 0, 4, 4, MAT.stone, { rise: 0.8, gap: [0.5, 0.75] });
  tower(p, -11.4, 1.6, 3, 7.6, MAT.stone, { roof: null, door: true }); tower(p, 11.8, 1.8, 3.2, 5.4, MAT.stone, { roof: null });
  if (o.walls !== false) { ruinWall(p, -18, -13, 2.6, 3.4, MAT.stone, { ivy: true }); ruinWall(p, 13.6, 18.4, 2.8, 3, MAT.stone, { ivy: true, fall: true }); }
  rubble(p, -7, 3.2, 5, 11); rubble(p, 8, 3.6, 5, 11);
  nature(p, "tree_leaf_1", -16.6, 4.6, 4.4, 6); nature(p, "bush_1", 15.6, 5, 3.2, 2.8);
}

export function smallRuin(p, v) {
  tufts(p, 0, 1.4, 14, 4.4);
  if (v % 2) { p.group(); shape(p, 0, T.HILL_M, chaikin([[-13, 2], [-7, -4], [0, -6.4], [7, -4], [13, 2]], 2)); }
  const y = v % 2 ? -4 : -1.4;
  ruinWall(p, -8, -2, y, 4.6, MAT.stone, { arches: 2 }); tower(p, 3, y + 0.6, 3.8, 7.4, MAT.stone, { roof: null, door: true }); ruinWall(p, 1.4, 4.6, y - 6.6, 2, MAT.stone, { fall: true });
  ruinWall(p, 5.4, 9.6, y + 1.4, 3, MAT.stone, { fall: true, ivy: true });
  p.group(); for (let i = 0; i < 4; i++) column(p, -9 + i * 2.8, 2.6, 0.8, 1.6 + p.rng() * 2.6, MAT.stone);
  rubble(p, 2, 3.4, 8, 14); nature(p, "bush_2", 11, 3, 3, 2.6);
}

export function darkFort(p, v) {
  crag(p, -8 + (v % 5), 1, 9, 13, "mordor"); soil(p, 0, 2.4, 15, 3.6, T.MORD_M);
  wall(p, -10.6, 10.6, 2, 4.4, MAT.dark, {});
  const kx = (v % 7) - 3, kh = 8.6 + (v % 5);
  tower(p, kx, -0.6, 6, kh, MAT.dark, { taper: 0.78, lit: true });
  for (const x of [-10.4, 10.4]) { tower(p, x, 2.4, 3.2, 8, MAT.dark, { roof: ROOF.dark, roofH: 4, lit: true }); }
  p.group(); opening(p, 0, 0, 2, 2.6, 3.4, T.INK, true, T.ASH); for (let i = 0; i < 4; i++) p.add(3, T.ASH, rect(-0.9 + i * 0.6, -0.6, -0.8 + i * 0.6, 2)); flag(p, 3, kx, -kh - 1.6, 3.4, T.LAVA);
  p.group(); for (let i = 0; i < 9; i++) shape(p, 0, T.BARK_D, [[-12 + i * 3, 5], [-11.6 + i * 3, 5], [-12.4 + i * 3, 2.8]], 0.12);
}

/** Elbenhafen, im Export nur Forlond und Harlond in Lindon. */
export function smallHarbor(p, v) {
  const s = v % 2 ? 1 : -1;
  tufts(p, 0, -1, 15, 4); pond(p, 0, 4, 17, 3.8);
  const roof = LINDON_ROOFS[v % LINDON_ROOFS.length];
  elfTower(p, -7.4 * s, -1.2, 3, 9 + (v % 4), roof, { door: true }); elfTower(p, -3.8 * s, -2, 2.1, 6, roof);
  for (const x of [0.6, 7.2]) shipHouse(p, x * s, x > 1 ? 0 : -1.2, 5.6, 2.2 + p.rng() * 0.4, roof, x > 1 ? s : -s);
  wall(p, -11, 11, 1.4, 1.6, MAT.stone, { cren: false }); bridge(p, s > 0 ? 5 : -13, s > 0 ? 13 : -5, 2.8, 1.4, 4, MAT.stone, {}); boat(p, -5 * s, 4.4, 0.8); boat(p, 5 * s, 6.2, 0.95);
}
