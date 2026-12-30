/** Benannte Orte, Bereich Eriador. Aufbau und Koordinaten: siehe hires_places.js. */

import { TONE as T, blob, chaikin, fx, lerp, ribbon, stroke } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import {
  TAU, rect, oval, shape, line, MAT, ROOF, archRing, opening, tower, wall, house, smoke, tufts,
  water, pond, waterfall, cliff, domeRing, clip, crag, nature, column, ruinWall, rubble, path, fence, boat, bridge,
  hobbitHole,
} from "../../hires_kit.js";
import { ruinedCity } from "../../hires_commons.js";
import { MOTHER_OF_PEARL, elfDome, elfGate, elfHall, elfSpire } from "../../hires_elves.js";
import { bank, drowned, jetty, pavement, quay } from "../../hires_harbour.js";
import { drum, fallenBlocks, oldColumn, oldWall, outcrop, turf } from "../../hires_masonry.js";
import { stoneBridge } from "../../hires_small.js";
import { carnDum, harlond, rivendell, weathertop } from "./nah_tal.js";

/** Unregelmäßiger organischer Moosfleck (vermeidet gleichmäßige Sechsecke/Ovale). */
function mossPatch(p, l, cx, cy, rx, ry, tone = T.MOSS) {
  const n = 8 + Math.floor(p.rng() * 4), pts = [], rot = p.rng() * TAU;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU + (p.rng() - 0.5) * 0.28;
    const f = 0.56 + p.rng() * 0.72 + (i % 3 === 0 ? 0.16 : -0.08);
    pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
  }
  p.add(l, tone, chaikin(pts, 1));
  if (p.rng() < 0.7) {
    const sa = p.rng() * TAU;
    const sx = cx + Math.cos(sa) * rx * 0.95, sy = cy + Math.sin(sa) * ry * 0.85;
    const sat = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * TAU, f = 0.6 + p.rng() * 0.65;
      return [sx + Math.cos(a) * rx * 0.36 * f, sy + Math.sin(a) * ry * 0.36 * f];
    });
    p.add(l, tone, chaikin(sat, 1));
  }
}

/** Schlankes graues Elbenschiff mit Schwanenhals-Bug (für Elbenhäfen). */
function harbourGreyShip(p, x, y, k = 1, s = 1, sail = true) {
  if (p.shore && !p.shore.boats) return; // liegt sonst an Land, Schiffe dort zeichnet hires_ships.js
  const m = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  p.group();
  line(p, 0, T.FOAM, m([[-7.4, 0.7], [0, 1.0], [7.2, 0.5]]), 0.28 * k, 0.08 * k);
  // Schlanker, tief liegender grauer Rumpf mit vorwärts blickendem Schwanenhals am Bug
  const hull = chaikin([
    [-7.6, -1.6], [-6.8, -0.3], [-4.8, 0.65], [3.6, 0.65], [6.2, -0.35],
    [7.6, -2.1], [8.1, -3.5], [7.9, -4.6], [8.4, -5.0], [8.5, -5.5], [7.8, -5.8],
    [7.2, -5.4], [7.1, -4.5], [7.2, -3.3], [6.3, -1.7], [4.6, -0.9], [-5.2, -0.8], [-6.8, -1.9],
  ], 1);
  shape(p, 0, T.STONE_L, m(hull), 0.16 * k);
  p.add(2, T.GOLD_D, m([[8.4, -5.45], [9.0, -5.2], [8.4, -4.98]]));
  p.add(2, T.STONE, m([[-6.4, 0.0], [3.6, 0.6], [6.0, -0.35], [4.5, -0.05], [-5.4, -0.15]]));
  line(p, 2, T.WHITE_D, m([[-6.6, -0.8], [4.8, -0.85], [6.4, -1.8]]), 0.16 * k, 0.1 * k);
  // Mast & fein geschwungenes graues Segel
  shape(p, 1, T.BARK_D, m([[-0.18, -9.8], [0.18, -9.8], [0.18, -0.75], [-0.18, -0.75]]), 0.08 * k);
  line(p, 1, T.INK, m([[0, -9.5], [-6.4, -1.4]]), 0.09 * k, 0.05 * k);
  line(p, 1, T.INK, m([[0, -9.5], [5.8, -1.8]]), 0.09 * k, 0.05 * k);
  if (sail) {
    shape(p, 2, T.WHITE_D, m(chaikin([[0.15, -9.2], [4.4, -6.2], [3.8, -1.8], [0.15, -1.7], [1.1, -5.2]], 1)), 0.12 * k);
    p.add(3, T.STONE_L, m([[2.1, -7.2], [4.2, -6.0], [3.7, -2.0], [1.8, -2.0]]));
  } else {
    // Gerefftes graues Segel an der Rah
    line(p, 2, T.BARK_D, m([[-2.8, -7.2], [3.0, -7.0]]), 0.2 * k, 0.14 * k);
    shape(p, 3, T.STONE_L, m(chaikin([[-2.6, -7.1], [-1.1, -5.9], [1.2, -5.9], [2.7, -6.9], [0.1, -6.7]], 1)), 0.1 * k);
  }
}

/** Elbenhalle mit so vielen Bögen und dem Dachton, den der Ort vorgibt. */
function elvenPortHall(p, x, y, w, h, arches, roofTone = T.STONE, roofDark = T.ROCK_D) {
  elfHall(p, x, y, w, h, { bays: Math.round(arches * 1.3), gable: w > 9, roof: { l: roofTone === T.STONE ? T.STONE_L : roofTone, d: roofDark, wash: T.ROOF_B } });
}

/** Heller Steinkai mit gewölbten Uferbögen. */
function stoneQuay(p, x0, x1, y, h, arches) {
  p.group();
  shape(p, 0, T.WHITE_D, rect(x0, y - h, x1, y + 0.3), 0.15);
  p.add(2, T.STONE_L, rect(x0, y - h, x1, y - h + 0.55));
  const w = x1 - x0;
  for (let i = 0; i < arches; i++) {
    const ax = x0 + ((i + 0.5) * w) / arches;
    opening(p, 2, ax, y + 0.25, (w / arches) * 0.52, h * 0.72, T.TOWER_D, false, T.STONE);
  }
  for (const bx of [x0 + 0.7, x1 - 0.7]) {
    shape(p, 3, T.STONE, rect(bx - 0.22, y - h - 0.55, bx + 0.22, y - h + 0.08), 0.08);
  }
}

function hobbiton(p) {
  tufts(p, 0, 2, 21, 7.4);
  // Der Bühl mit Beutelsend und dem Baum obenauf
  p.group();
  const hill = chaikin([[-19, 0], [-13, -5.6], [-6, -9.4], [3, -10], [10, -7], [18, 0]], 2);
  shape(p, 0, T.HILL_M, hill, 0.3); p.add(2, T.HILL_D, clip(hill, 9, -11, 5, 1), p.foot); p.add(3, T.HILL_L, chaikin([[-14, -4], [-7, -8.4], [0, -9], [-6, -5.6]], 2), p.foot);
  nature(p, "tree_leaf_1", -6.6, -8.6, 6, 8);
  nature(p, "tree_leaf_2", 13.6, -1.8, 5, 6.6);
  hobbitHole(p, 1, -3, 12, 7.2, { chimney: true });
  hobbitHole(p, -13, 0.4, 7.4, 4, { door: T.ROOF_B, chimney: true, wins: [1] });
  hobbitHole(p, 12.4, 1.4, 7.6, 4.2, { door: T.GOLD_D, wins: [-1] });
  path(p, [[1, -3], [2.4, 0], [-1.4, 2.6], [0, 8]], 1, 1.6);
  path(p, [[-13, 0.6], [-9, 2.4], [-1.4, 2.8], [6, 3], [12.4, 1.6]], 0.7, 0.7);
  hobbitHole(p, -7.4, 5, 7, 3.7, { door: T.ROOF_R, chimney: true, wins: [-1] });
  fence(p, 3.4, 8.8, -1.4, 1); fence(p, -6.4, -1, -1.4, 1);
  // Mühle am Wasser
  pond(p, 11.4, 7, 7, 1.7);
  house(p, 7.8, 5.8, 4, 3, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: true });
  p.group(); p.add(0, T.INK, oval(10.8, 5.2, 1.95, 1.95, 20)); p.add(1, T.BARK, oval(10.8, 5.2, 1.7, 1.7, 20)); p.add(2, T.INK, oval(10.8, 5.2, 1.3, 1.3, 18)); p.add(3, T.THATCH_D, oval(10.8, 5.2, 0.4, 0.4, 10));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; line(p, 3, T.BARK_L, [[10.8, 5.2], [10.8 + Math.cos(a) * 1.9, 5.2 + Math.sin(a) * 1.9]], 0.18); }
  // Festbaum und Gemüsebeete
  nature(p, "tree_leaf_1", -15, 6.4, 5.6, 7);
  p.group();
  for (let r = 0; r < 3; r++) { p.add(0, T.EARTH, rect(-4 + 0.2 * r, 6.4 + r * 0.7, -1.4, 6.75 + r * 0.7)); for (let i = 0; i < 5; i++) p.add(1, T.LEAF_D, oval(-3.6 + i * 0.5, 6.4 + r * 0.7, 0.2, 0.2, 6)); }
}

function bree(p) {
  p.group();
  const hill = chaikin([[-3, -3], [4, -11], [11, -13], [18, -8], [21, 0], [2, 1]], 2);
  shape(p, 0, T.HILL_M, hill, 0.3); p.add(2, T.HILL_D, clip(hill, 14, -14, 10, 1), p.foot);
  tufts(p, 0, 1.8, 20, 6);
  nature(p, "tree_leaf_2", 13, -6.6, 5, 6.4); nature(p, "tree_leaf_1", 7.4, -7, 4.6, 6);
  for (const [x, y, w] of [[13.6, -4, 4], [8.6, -4.2, 3.8], [-15, -1.6, 4.4], [17, -0.8, 4]]) house(p, x, y, w, 2.2, MAT.stone, p.rng() < 0.5 ? ROOF.thatch : ROOF.red, { rh: 2, win: 2, chimney: p.rng() < 0.7 ? "smoke" : true, beams: true });
  // Das Gasthaus Zum Tänzelnden Pony
  house(p, 6.6, 0.4, 7, 5, MAT.white, ROOF.red, { rh: 3.6, win: 4, beams: true, door: false, chimney: "smoke" });
  house(p, -6.2, 0.4, 7, 5, MAT.white, ROOF.red, { rh: 3.6, win: 4, beams: true, door: false, chimney: true });
  house(p, 0.2, 1.2, 8.4, 7, MAT.white, ROOF.red, { gable: true, rh: 4.6, win: 4, beams: true, door: false });
  p.group();
  opening(p, 0, 0.2, 1.2, 3, 3.8, T.BARK_D, false, T.INK); p.add(2, T.WINDOW, archRing(0.2, 1.2, 1.6, 2.6));
  for (const x of [-1.8, 0.2, 2.2]) { p.add(2, T.INK, rect(x - 0.62, -8, x + 0.62, -6.4)); p.add(3, T.WINDOW, rect(x - 0.48, -7.86, x + 0.48, -6.54)); p.add(4, T.INK, rect(x - 0.05, -7.9, x + 0.05, -6.5)); }
  // Schild mit steigendem Pony (gut erkennbar, direkt in Bree eingebaut)
  shape(p, 4, T.BARK_D, rect(3.9, -4.95, 7.15, -4.65), 0.1);
  p.add(5, T.INK, rect(5.0, -4.7, 5.1, -4.2)); p.add(5, T.INK, rect(6.72, -4.7, 6.82, -4.2));
  shape(p, 4, T.GOLD_D, rect(4.75, -4.28, 7.08, -1.8), 0.14);
  p.add(5, T.BARK_D, rect(4.92, -4.1, 6.9, -1.98));
  p.add(6, T.WHITE, chaikin([[5.25, -2.25], [5.4, -3.05], [5.82, -3.38], [6.02, -3.95], [6.46, -3.65], [6.22, -3.26], [6.62, -2.92], [6.12, -2.85], [5.92, -2.42], [5.75, -2.14], [5.62, -2.68]], 1));
  // Fässer & warme Laterne am Gasthofstor
  shape(p, 4, T.BARK_L, oval(-2.4, 0.9, 0.45, 0.58, 8), 0.1);
  shape(p, 4, T.BARK, oval(-3.3, 1.0, 0.42, 0.52, 8), 0.1);
  p.add(4, T.GLOW, oval(2.2, -2.1, 0.72, 0.72, 8));
  p.add(5, T.WINDOW, rect(2.0, -2.35, 2.4, -1.85));
  house(p, -12.6, 3.4, 5, 2.4, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: true });
  house(p, 13, 3.4, 5, 2.4, MAT.white, ROOF.thatch, { rh: 2.4, win: 2, beams: true, chimney: "smoke" });
  // Hecke, Tor und Straße
  p.group();
  for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 26), x = -Math.cos(a) * 19.4; if (Math.abs(x) < 2) continue; shape(p, 0, i % 3 ? T.LEAF_D : T.LEAF_M, blob(x, 3 + Math.sin(a) * 3.6, 1.05, 0.95, 8, p.rng, 0.14), 0.16); }
  path(p, [[0.2, 1.4], [0.6, 4], [-0.6, 6.2], [0, 9]], 1.6, 2.2);
  p.group(); for (const s of [-1, 1]) shape(p, 0, T.BARK, rect(s * 2 - 0.3, 3.8, s * 2 + 0.3, 7.2), 0.16); shape(p, 0, T.BARK_L, rect(-2.6, 3.4, 2.6, 4), 0.16);
}

/** Mithlond an der Mündung des Lhûn, in Daten-Pixeln gezeichnet: beide Ufer folgen der Uferlinie der Karte. */
const MITHLOND = [2726, 1045]; // Ort samt Versatz aus shore.js
const WEST_SHORE = [[2694, 1062.1], [2699.6, 1058.8], [2705.6, 1057.6], [2712.3, 1054.8], [2721.4, 1049], [2729.1, 1045.7], [2736.2, 1039.8], [2740, 1033.8], [2742.3, 1028.1]];
const EAST_SHORE = [[2752.6, 1033.2], [2750.9, 1037.8], [2748, 1042], [2741, 1049.2], [2738, 1053.5], [2735.8, 1058.2], [2731.6, 1061.6], [2725.5, 1065.7], [2720.5, 1068.6]];
const mith = (pts) => pts.map(([x, y]) => [x - MITHLOND[0], y - MITHLOND[1]]);

/** Kai entlang eines Ufers: helle Platten, Fugen quer dazu, auf der Schauseite eine Mauer mit dunklen Bögen. */
function shoreQuay(p, shore, inland, face) {
  const edge = chaikin(mith(shore), 2, false), back = edge.map(([x, y]) => [x + inland[0], y + inland[1]]);
  p.group();
  if (face) {
    shape(p, 0, T.STONE, [...edge, ...edge.map(([x, y]) => [x, y + face]).reverse()], 0.16);
    for (let i = 3; i < edge.length - 2; i += 3) p.add(2, T.ROCK_D, archRing(edge[i][0], edge[i][1] + face * 0.97, 0.7, face * 0.66, true));
    line(p, 3, T.FOAM, edge.map(([x, y]) => [x + 0.2, y + face + 0.35]), 0.18, 0.18);
  }
  shape(p, 4, T.STONE_L, [...edge, ...back.slice().reverse()], 0.14);
  for (let i = 1; i < edge.length - 1; i += 2) line(p, 6, T.STONE, [edge[i], back[i]], 0.1, 0.06);
  line(p, 7, T.WHITE, edge, 0.3, 0.3);
}

/** Steinerner Steg vom Kai ins Wasser. */
function stonePier(p, x0, y0, x1, y1) {
  const [[ax, ay], [bx, by]] = mith([[x0, y0], [x1, y1]]);
  p.group();
  shape(p, 0, T.STONE, [[ax - 0.8, ay], [bx - 0.8, by], [bx - 0.8, by + 0.9], [bx + 0.9, by + 0.9], [bx + 0.9, by], [ax + 0.9, ay]], 0.14);
  shape(p, 2, T.STONE_L, [[ax - 0.8, ay], [bx - 0.8, by], [bx + 0.9, by], [ax + 0.9, ay]], 0.1);
  line(p, 4, T.FOAM, [[bx - 1.5, by + 1.2], [bx + 1.7, by + 1.15]], 0.16, 0.08);
  for (const s of [0.55, 1]) line(p, 5, T.BARK_D, [[ax + (bx - ax) * s + 0.6, ay + (by - ay) * s], [ax + (bx - ax) * s + 0.6, ay + (by - ay) * s - 0.9]], 0.2, 0.16);
}

/** Schlanker Leuchtpfeiler mit offener Laterne. */
function harbourLight(p, x, y, h) {
  const [[lx, ly]] = mith([[x, y]]);
  p.group();
  shape(p, 0, T.STONE, [[lx - 1.5, ly + 0.4], [lx - 1.2, ly - 0.8], [lx + 1.2, ly - 0.8], [lx + 1.5, ly + 0.4]], 0.12);
  shape(p, 1, T.WHITE, [[lx - 0.8, ly - 0.7], [lx - 0.5, ly - h], [lx + 0.5, ly - h], [lx + 0.8, ly - 0.7]], 0.12);
  p.add(3, T.WHITE_D, [[lx + 0.15, ly - 0.7], [lx + 0.1, ly - h], [lx + 0.5, ly - h], [lx + 0.8, ly - 0.7]]);
  p.add(3, T.GLOW, oval(lx, ly - h - 0.9, 0.9, 0.9, 10));
  p.add(4, T.WINDOW, rect(lx - 0.28, ly - h - 1.4, lx + 0.28, ly - h));
  shape(p, 4, T.STONE, [[lx - 0.9, ly - h - 1.4], [lx, ly - h - 2.3], [lx + 0.9, ly - h - 1.4]], 0.1);
}

/** Pflaster und Gärten hinter dem Kai, damit die Häuser zusammengehören. */
function harbourGround(p, ring) {
  p.group();
  p.add(0, T.STONE_L, chaikin(mith(ring), 2), fx({ feather: 4, a: 0.16 }));
}

/** Terrassenmauer im Bogen, darüber eine helle Brüstung. */
function terrace(p, pts) {
  const c = chaikin(mith(pts), 2, false);
  p.flat(() => {
  p.group();
  p.add(0, T.HILL_D, [...c, ...c.map(([x, y]) => [x + 0.8, y + 1.6]).reverse()], fx({ a: 0.4, feather: 0.7 }));
  line(p, 1, T.INK, c, 0.66, 0.2); line(p, 2, T.STONE, c, 0.52, 0.1); line(p, 3, T.WHITE, c.map(([x, y]) => [x, y - 0.2]), 0.2, 0.06);
  });
}

function greyHavens(p) {
  const at = (x, y) => mith([[x, y]])[0];
  const hall = (x, y, w, h, o) => elfHall(p, ...at(x, y), w, h, o), dome = (x, y, w, h, o) => elfDome(p, ...at(x, y), w, h, o);
  const spire = (x, y, w, h) => elfSpire(p, ...at(x, y), w, h);
  const tree = (kind, x, y, h) => nature(p, `tree_leaf_${kind}`, ...at(x, y), h * 0.6, h);
  const ship = (x, y, k, s, sail) => harbourGreyShip(p, ...at(x, y), k, s, sail);
  // Westufer: Terrassen vom Hang zum Wasser, in der Mitte Círdans Halle zwischen zwei Türmen
  harbourGround(p, [[2692, 1060], [2693, 1046], [2706, 1034], [2724, 1025], [2740, 1021], [2742, 1030], [2734, 1041], [2720, 1049], [2706, 1057]]);
  tree(1, 2718, 1026, 6); tree(3, 2704, 1034, 6.4);
  hall(2737.6, 1024.8, 5.6, 2.2, { roof: MOTHER_OF_PEARL });
  hall(2726, 1028, 7.4, 2.5, { gable: true });
  spire(2732.4, 1030.4, 1.5, 11.4);
  hall(2711, 1032.6, 7, 2.4, { roof: MOTHER_OF_PEARL });
  terrace(p, [[2716, 1035.4], [2719.6, 1031.6], [2726, 1030.4], [2730.6, 1031.8]]); terrace(p, [[2704.6, 1036.6], [2708, 1034.6], [2713, 1034.8], [2716, 1037]]);
  tree(5, 2692.6, 1043, 6.6); tree(2, 2721.4, 1036.6, 5);
  dome(2701, 1042.6, 6, 2.8);
  hall(2734.6, 1036.4, 7.6, 2.7, { roof: MOTHER_OF_PEARL });
  spire(2708.8, 1045, 1.9, 16.5); spire(2726, 1044.4, 1.7, 13.4);
  hall(2717.4, 1040.2, 9.6, 3.4, { gable: true, rh: 4 }); // Círdans Halle, oberes Geschoss
  hall(2717.4, 1045.6, 14, 3.6, { rh: 1.7, bays: 11 });
  terrace(p, [[2708, 1050.6], [2712, 1048], [2719, 1047.4], [2725.4, 1045.8]]); terrace(p, [[2695.6, 1046.4], [2699, 1044.8], [2704, 1045.4], [2706.6, 1047.6]]);
  tree(4, 2729.6, 1042.8, 4.8); tree(2, 2692.8, 1055, 5.6);
  hall(2702.4, 1054, 10.4, 3, { gable: true });
  shoreQuay(p, WEST_SHORE, [-1.1, -1.4], 1.5);
  harbourLight(p, 2741.6, 1029.4, 4.4); // Kopf des Kais
  // Ostufer: mit dem Rücken zum Strom
  harbourGround(p, [[2752, 1038], [2760, 1040], [2758, 1050], [2748, 1062], [2734, 1077], [2724, 1077], [2722, 1069], [2734, 1062], [2741, 1052]]);
  shoreQuay(p, EAST_SHORE, [1.3, 1.1], 0);
  dome(2756.8, 1044.4, 4.8, 2.3, { roof: MOTHER_OF_PEARL, bays: 4 });
  tree(1, 2750.4, 1048.4, 5.4);
  spire(2752.6, 1056.6, 1.5, 11);
  hall(2746.6, 1057.4, 8.6, 2.8, { gable: true });
  tree(4, 2756.6, 1056, 6); tree(3, 2741.6, 1064.6, 5.6);
  dome(2735, 1067.6, 5, 2.4);
  hall(2744, 1069.4, 6, 2.3, { roof: MOTHER_OF_PEARL });
  tree(2, 2737.6, 1076, 5.6);
  hall(2728.6, 1076, 7, 2.4, { gable: true });
  // Stege, Hafentore und Schiffe im Strom
  ship(2744, 1039.6, 0.34, 1, false);
  stonePier(p, 2729.6, 1046.8, 2732, 1051);
  ship(2727.4, 1055.4, 0.46, -1, false);
  stonePier(p, 2712.6, 1056, 2715, 1060); elfGate(p, ...at(2712.4, 1056), 5, 7.4);
  ship(2714.6, 1065.4, 0.46, 1, true);
  stonePier(p, 2697.6, 1061, 2700, 1066);
  harbourLight(p, 2700.1, 1066.2, 7.4);
  ship(2707.6, 1074.6, 0.6, -1, true);
  harbourLight(p, 2722, 1069.4, 6);
}

function elostirion(p) {
  p.group();
  const hill = chaikin([[-19, 3], [-12, -3], [-5, -5.6], [4, -6], [12, -3], [19, 3], [0, 5.6]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 7, -7, 3, 6), p.foot); p.add(3, T.HILL_L, chaikin([[-12, -2], [-5, -5], [2, -5.4], [-4, -2.6]], 2), p.foot);
  // Schlichter weißer Elbenturm ohne Spitzdach (flache offene Wehrplatte/Galerie)
  const whiteTower = (tx, ty, w, h, hasBeacon = false) => {
    p.group();
    const tw = w * 0.68;
    shape(p, 0, T.WHITE, [[tx - w / 2, ty], [tx - tw / 2, ty - h], [tx + tw / 2, ty - h], [tx + w / 2, ty]], 0.16);
    p.add(2, T.WHITE_D, [[tx + w * 0.12, ty], [tx + tw * 0.12, ty - h], [tx + tw / 2, ty - h], [tx + w / 2, ty]]);
    // Schlichte offene Galerie / flache Krone statt spitzem Dach
    shape(p, 2, T.STONE_L, rect(tx - tw / 2 - 0.35, ty - h - 0.65, tx + tw / 2 + 0.35, ty - h + 0.08), 0.12);
    for (let i = 0; i < 3; i++) {
      const mx = tx - tw / 2 - 0.15 + i * (tw * 0.5 + 0.15);
      shape(p, 3, T.WHITE, rect(mx - 0.22, ty - h - 1.15, mx + 0.22, ty - h - 0.62), 0.08);
    }
    // Hohe schmale Bogenfenster
    for (let r = 0; r < (hasBeacon ? 4 : 2); r++) {
      const wy = ty - h * (0.24 + r * (hasBeacon ? 0.18 : 0.32));
      p.add(3, T.TOWER_D, rect(tx - 0.18, wy - 0.72, tx + 0.18, wy + 0.2));
    }
    if (hasBeacon) {
      opening(p, 2, tx, ty - 0.05, 1.05, 2.2, T.TOWER_D, true, T.WHITE_D);
      // Ruhiger Schimmer des Palantír im offenen obersten Fenster
      p.add(4, T.GLOW, oval(tx, ty - h + 1.05, 1.45, 1.45, 10));
      p.add(5, T.WINDOW, oval(tx, ty - h + 1.05, 0.42, 0.54, 8));
    }
  };
  // Zwei kleinere schlanke weiße Begleittürme + hoher schlanker Elostirion in der Mitte
  whiteTower(-10.4, -1.2, 2.6, 12.2, false);
  whiteTower(10.8, -0.8, 2.4, 10.6, false);
  whiteTower(0.0, -4.4, 3.3, 21.8, true);
  path(p, [[-4, 5], [3, 2], [-2, -1.6], [0, -4.4]], 1.2, 0.7);
  for (const x of [-15, 15.4, 6.8]) nature(p, "tree_leaf_2", x, 2.4, 4, 5.4);
}

function stoneTrolls(p) {
  tufts(p, 0, 1.6, 17, 5.6);
  for (const [x, y] of [[-14, -1.6], [-8.6, -3.6], [9, -3.6], [14.4, -1.6]]) nature(p, "tree_leaf_1", x, y, 6.6, 9.6);
  // Drei erstarrte, massige Steintrolle (keine Elefanten, keine Lebkuchenmänner, keine Punktaugen!):
  // links tief gebückt, Mitte hoch mit erhobenem Steinarm, rechts mit kleinem Vogelnest auf der Schulter
  const cracked = (x, y, s, pts) => {
    for (const [ax, ay, bx, by] of pts) line(p, 4, T.HATCH, [[x + ax * s, y + ay * s], [x + bx * s, y + by * s]], 0.12, 0.05);
  };
  // 1) Links (Bert/Tom): tief vorgebeugt, massige Schultern, nach unten greifender Arm
  p.group();
  p.add(0, T.SHADOW, oval(-6.4, 1.35, 3.6, 0.85, 10));
  shape(p, 0, T.STONE, chaikin([[-9.1, 1.1], [-8.8, -3.4], [-8.2, -7.2], [-6.2, -9.2], [-4.2, -8.4], [-3.8, -5.2], [-4.4, 1.1], [-5.8, 1.1], [-6.2, -2.4], [-7.4, -2.4], [-7.6, 1.1]], 1), 0.18);
  p.add(2, T.ROCK_D, [[-6.1, -8.8], [-4.2, -8.4], [-3.8, -5.2], [-4.4, 1.1], [-5.8, 1.1], [-5.9, -4.4]]);
  shape(p, 1, T.STONE_L, chaikin([[-4.6, -7.4], [-2.5, -5.4], [-2.2, -2.1], [-3.4, -1.6], [-4.2, -4.4], [-5.2, -6.0]], 1), 0.15);
  // Tief zwischen die Schultern gezogener Kopf mit Schattenfurche
  shape(p, 2, T.ROCK_M, chaikin([[-5.6, -8.2], [-4.9, -10.3], [-3.4, -9.8], [-3.1, -8.1], [-4.6, -7.5]], 1), 0.15);
  p.add(4, T.TOWER_D, [[-4.4, -9.2], [-3.2, -9.0], [-3.3, -8.4], [-4.4, -8.6]]);
  mossPatch(p, 4, -7.4, -7.8, 1.15, 0.55);
  cracked(-6.4, 1.1, 1.0, [[-1.6, -5.8, -1.2, -3.4], [0.4, -6.2, 0.7, -3.8], [-0.8, -4.2, 0.1, -2.8]]);
  // 2) Mitte: groß, aufrecht erstarrt mit massigem, hoch erhobenem Steinarm
  p.group();
  p.add(0, T.SHADOW, oval(0.0, 0.0, 3.8, 0.9, 10));
  shape(p, 0, T.STONE, chaikin([[-2.6, -0.2], [-2.8, -4.8], [-3.1, -9.4], [-1.0, -11.2], [1.6, -10.8], [2.8, -8.2], [2.5, -4.6], [2.6, -0.2], [0.8, -0.2], [0.4, -3.8], [-0.5, -3.8], [-0.9, -0.2]], 1), 0.18);
  p.add(2, T.ROCK_D, [[0.3, -10.8], [1.6, -10.8], [2.8, -8.2], [2.5, -4.6], [2.6, -0.2], [0.8, -0.2], [0.5, -5.6]]);
  // Hoch erhobener Arm mit geballter Steinfaust
  shape(p, 1, T.STONE_L, chaikin([[1.9, -9.6], [3.6, -11.4], [4.4, -13.8], [3.1, -14.5], [1.9, -12.6], [1.1, -10.4]], 1), 0.15);
  p.add(3, T.ROCK_D, [[3.0, -14.2], [4.4, -13.8], [3.6, -11.4], [2.5, -11.8]]);
  // Kopf
  shape(p, 2, T.STONE_L, chaikin([[-1.3, -10.8], [-1.1, -13.1], [0.6, -13.2], [1.2, -11.6], [0.7, -10.4]], 1), 0.15);
  p.add(4, T.TOWER_D, [[-0.5, -12.2], [0.8, -12.0], [0.7, -11.4], [-0.5, -11.5]]);
  mossPatch(p, 4, -1.6, -9.8, 1.0, 0.55);
  mossPatch(p, 4, 1.2, -5.8, 0.8, 0.45);
  cracked(0.0, -0.2, 1.0, [[-1.6, -7.8, -1.1, -5.0], [0.8, -8.2, 1.2, -5.6], [-0.4, -6.2, 0.2, -4.2]]);
  // 3) Rechts: gedrungene Gestalt mit kleinem Vogelnest auf der breiten Felsschulter
  p.group();
  p.add(0, T.SHADOW, oval(6.7, 1.45, 3.5, 0.85, 10));
  shape(p, 0, T.STONE, chaikin([[4.2, 1.2], [4.1, -3.2], [4.6, -7.6], [6.8, -9.4], [9.0, -8.4], [9.2, -4.2], [9.0, 1.2], [7.2, 1.2], [6.9, -2.6], [6.0, -2.6], [5.8, 1.2]], 1), 0.18);
  p.add(2, T.ROCK_D, [[6.8, -9.4], [9.0, -8.4], [9.2, -4.2], [9.0, 1.2], [7.2, 1.2], [7.0, -4.6]]);
  shape(p, 2, T.ROCK_M, chaikin([[5.2, -8.8], [5.4, -11.1], [7.1, -11.2], [7.7, -9.4], [6.8, -8.5]], 1), 0.15);
  p.add(4, T.TOWER_D, [[5.4, -10.1], [6.7, -10.0], [6.6, -9.4], [5.4, -9.5]]);
  mossPatch(p, 4, 8.2, -7.4, 0.95, 0.48);
  // Kleines Vogelnest aus Reisig auf der rechten Schulter
  shape(p, 4, T.BARK_D, chaikin([[7.5, -8.9], [8.1, -9.5], [9.4, -9.4], [9.7, -8.7], [8.6, -8.3]], 1), 0.1);
  line(p, 5, T.BARK_L, [[7.7, -9.0], [9.5, -9.05]], 0.12, 0.08);
  cracked(6.7, 1.2, 1.0, [[-1.4, -6.4, -1.0, -3.6], [0.8, -6.0, 1.1, -3.4]]);
  // Erloschene Feuerstelle aus Steinen und verfaulten Balken
  p.group();
  for (let i = 0; i < 7; i++) shape(p, 0, i % 2 ? T.STONE : T.ROCK_M, oval(Math.cos((i / 7) * TAU) * 1.7, 4.2 + Math.sin((i / 7) * TAU) * 0.7, 0.45, 0.34, 8), 0.12);
  line(p, 2, T.BARK_D, [[-1, 4.5], [1, 4]], 0.36); line(p, 2, T.BARK_D, [[-0.9, 3.9], [1, 4.6]], 0.36);
}

// ---------------------------------------------------------------------------------------------- Eigene Zeichnungen für Orte mit Standard-Vorlage
/** Forlond (Nordhafen von Lindon): helle Steinkais, Bögen, niedrige Hallen & graue Elbenschiffe. */
function forlond(p) {
  const shore = [[-18.4, 0.4], [-17, -1], [-14.5, -2.1], [-9.9, -2.6], [-5.6, -1.4], [1.6, 1.3], [4.4, 2.1], [9.4, 4.9], [14.4, 7.8]]; // Uferlinie der Karte
  pavement(p, [[-16, -2.4], [-15, -7.6], [14, -5.6], [15, 5.4], [9, 3.6], [2, 0.6], [-6, -2]]);
  tufts(p, 0, -5.6, 16, 2.6, T.PINE_D);
  // Hallen am Hang, zum Wasser hin gestaffelt
  elvenPortHall(p, -8.8, -5.2, 9.8, 3.1, 5, T.STONE, T.ROCK_D);
  elvenPortHall(p, 0.4, -2.9, 7.6, 3.8, 4, T.STONE_L, T.STONE);
  elvenPortHall(p, 9.8, -0.6, 9.8, 3.0, 5, T.STONE, T.ROCK_D);
  bank(p, shore.slice(0, 3)); bank(p, shore.slice(-2), { stones: 12 });
  // Heller Steinkai mit Uferbögen, folgt der Bucht
  quay(p, shore.slice(2, -1), { face: 1.8, back: [0, -1.6], top: T.WHITE_D, wall: T.STONE_L, arches: true });
  elfSpire(p, -12.9, -3.2, 1.3, 7.6); // Licht am Kai
  jetty(p, -3, 1.2, 3.2, 1.3);
  nature(p, "tree_pine_1", -16.6, -3.4, 3.6, 5.8);
  nature(p, "tree_pine_2", 16.2, 3.4, 3.6, 5.6);
}

/** Annúminas am Südostufer des Nenuial: Kuppelhalle über dem Wasser, Kai halb versunken, Säulen stehen im See. */
function annuminas(p) {
  const shore = [[-24, 3.6], [-22.4, 2.3], [-20.1, 1.7], [-9.9, 1.2], [-6.9, 0.3], [-6.4, -1], [-0.3, -4.2], [2.1, -8], [4.1, -14], [5.9, -14.8]];
  pavement(p, [[-20, 2.6], [-6, 1.6], [2, -4], [5, -11], [17, -10], [20, 3], [6, 9], [-16, 8]]);
  tufts(p, 6, 3, 15, 5); tufts(p, -13, 5, 8, 2.6);
  // Versunkener Teil: Säulen und ein Mauerbogen im Flachwasser
  for (const [x, y, h] of [[-17.6, -1.4, 3.4], [-14.4, -2.2, 5], [-11.2, -1.6, 2.4], [-8.6, -4, 4.2], [-5.2, -5.8, 2.6], [-1.6, -8.4, 3.8]]) { p.group(); column(p, x, y, 0.95, h, MAT.white); drowned(p, x, y, 1); }
  bank(p, shore.slice(0, 4), { reeds: 8, stones: 10 }); bank(p, shore.slice(-4), { reeds: 5, stones: 8 });
  // Ufermauer hinter der Bucht, halb eingestürzt
  ruinWall(p, 6.4, 14.6, -9, 4.6, MAT.stone, { arches: 2, fall: true });
  tower(p, 17, -4.4, 3.2, 7.6, MAT.stone, { roof: null, door: true });
  quay(p, shore.slice(2, -2), { face: 0, back: [1.3, 1.5], gaps: [[-15, -12.6], [-3.6, -1.8]] });
  // Kuppelhalle der Könige
  const X = 7; p.card(X, -0.8, () => { p.group(); const d = domeRing(X, -4.4, 5.4, 5.4, 16), at = (pts) => pts.map(([x, y]) => [x + X, y + 2.6]);
  shape(p, 0, T.WHITE, [...d.slice(0, 10), ...at([[2, -10.4], [3.4, -9.8], [3.6, -8], [5.4, -7]])], 0.3); p.add(2, T.WHITE_D, [d[8], d[9], ...at([[2, -10.4], [3.4, -9.8], [3.6, -8], [5.4, -7], [1, -7]])]);
  wall(p, X - 5.6, X + 5.6, -0.8, 3.8, MAT.white, { cren: false }); p.group(); for (let i = 0; i < 5; i++) opening(p, 0, X - 4.4 + i * 2.2, -0.9, 1.2, 2.8, T.INK, true, T.WHITE_D); });
  p.group(); for (let i = 0; i < 3; i++) shape(p, i, i % 2 ? T.STONE_L : T.WHITE_D, rect(X - 5.8 - i * 0.7, -0.8 + i * 0.7, X + 5.8 + i * 0.7, -0.1 + i * 0.7), 0.12); // Stufen
  tower(p, -4.6, 5, 3, 7, MAT.stone, { roof: null, door: true });
  ruinWall(p, -14.6, -7.4, 5.4, 3.6, MAT.stone, { arches: 3, fall: true, ivy: true }); ruinWall(p, 13.6, 18.4, 4, 3, MAT.stone, { ivy: true, fall: true });
  rubble(p, 0.6, 5, 4, 9); rubble(p, 13, 1.8, 3.4, 8); rubble(p, -9, 1.9, 2, 5);
  nature(p, "tree_leaf_1", -18, 7.4, 4.4, 6); nature(p, "bush_1", 10.4, 6, 3.2, 2.8); nature(p, "bush_2", 19.6, 1, 3.4, 2.8);
}

/** Tharbad: Ruinen auf beiden Ufern des Gwathló, dazwischen führt die Straße an die gebrochene Brücke (details.js). */
function tharbad(p) {
  const north = [[-22, 11.6], [-14.5, 9], [-12.7, 6.6], [-11.2, 2.8], [-7.7, -1], [-4.2, -3.5], [0, -4.5], [5.7, -10.5], [10, -12]];
  const south = [[-20.3, 15.6], [-8.2, 11.2], [-7.3, 10], [-6.8, 7.2], [-5, 5.6], [-2.4, 2.3], [1.6, 1.2], [5.5, -1.4], [11.7, -7.2], [13.6, -9.6]];
  tufts(p, -15, -4, 8, 6); tufts(p, 9, 5, 9, 5);
  bank(p, north.slice(0, 4), { reeds: 7 }); bank(p, north.slice(-3), { reeds: 5 }); bank(p, south.slice(0, 4), { side: 1, reeds: 7 }); bank(p, south.slice(-3), { side: 1, reeds: 5 });
  // Nordufer, gestaffelt über der Straße
  ruinWall(p, -22, -14.6, -7, 5, MAT.stone, { arches: 3 }); tower(p, -4.6, -7, 3.2, 8, MAT.stone, { roof: null, door: true });
  ruinWall(p, -2.4, 3.6, -9.6, 4.4, MAT.stone, { arches: 2, fall: true });
  ruinWall(p, -20.4, -15, 3, 3.4, MAT.stone, { ivy: true, fall: true }); rubble(p, -14.4, -2.6, 3.6, 8);
  quay(p, north.slice(2, -2), { face: 1.7, gaps: [[-9.6, -8.6], [-2.4, -0.6]] });
  // Südufer
  quay(p, south.slice(3, -2), { face: 0, back: [0.9, 1.3], gaps: [[-3.8, -2.8], [2.6, 4]] });
  tower(p, 5, 6.6, 3.2, 5.6, MAT.stone, { roof: null });
  ruinWall(p, 8.4, 16.4, 4, 5, MAT.stone, { arches: 3, fall: true }); ruinWall(p, 6.8, 11.4, 11.4, 3, MAT.stone, { ivy: true });
  ruinWall(p, -6, -1.4, 14.4, 3.4, MAT.stone, { arches: 1, fall: true, ivy: true });
  rubble(p, 12, 6.8, 4, 9); rubble(p, -2.6, 9, 1.6, 4);
  nature(p, "bush_1", 17.6, 6, 3.2, 2.8); nature(p, "tree_leaf_1", -23.4, -2, 4.4, 6);
}

/** Michelbinge: Hauptort des Auenlands mit Mathomhaus-Kuppel, Kreidehügel und Lockholes. */
function michelDelving(p) {
  tufts(p, 0, 1.4, 16, 4.2);
  const hill = chaikin([[-16, 1.2], [-10, -4.6], [0, -6.8], [10, -4.2], [16, 1.2]], 2);
  p.card(0, 0.2, () => {
  shape(p, 0, T.STONE_L, hill, 0.24); // weiße Kreidehöhen (White Downs)
  p.add(2, T.HILL_M, chaikin([[-13, -1.6], [-6, -5.6], [3, -6.0], [11, -2.6], [5, -1.8], [-8, -1.4]], 2), p.foot); });
  // Mathomhaus mit rundem Kuppeldach oben
  p.on(4, () => tower(p, -3.2, -3.8, 5.2, 4.8, MAT.white, { roof: ROOF.green, roofH: 2.6, dome: true, lit: true, door: true }), 1);
  p.on(2.6, () => hobbitHole(p, 6.2, -1.6, 7.8, 4.0, { door: T.ROOF_R, chimney: true, wins: [-1, 1] }), 0.5);
  hobbitHole(p, -9.8, 1.0, 7.4, 3.8, { door: T.ROOF_B, chimney: true, wins: [1] });
  hobbitHole(p, 2.6, 2.6, 7.2, 3.6, { door: T.GOLD_D, wins: [-1] });
  // Kleine runde Häuser & Weg
  house(p, 11.4, 2.2, 4.0, 2.2, MAT.white, ROOF.red, { rh: 2.0, win: 2, door: 0, round: true });
  path(p, [[-3.2, -3.8], [-1.0, 0.8], [2.4, 5.2]], 1.0, 1.4);
  nature(p, "tree_leaf_1", -13.6, 2.6, 4.4, 5.8);
}

/** Wasserau: Weiher, Holzsteg und freundliche Hobbithäuser mit Reetdächern. */
function bywater(p) {
  tufts(p, 0, 1.4, 15, 4.2);
  pond(p, 0.6, 3.4, 11.0, 2.8);
  house(p, -5.2, -0.6, 5.4, 2.8, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: "smoke", round: true });
  house(p, 5.8, -0.4, 5.0, 2.6, MAT.white, ROOF.red, { rh: 2.2, win: 2, chimney: true, round: true });
  hobbitHole(p, -10.8, 1.6, 6.8, 3.4, { door: T.DOOR, wins: [1] });
  hobbitHole(p, 11.0, 1.8, 6.6, 3.3, { door: T.GOLD_D, wins: [-1] });
  bridge(p, -3.4, 4.6, 2.4, 1.4, 2, MAT.wood, { rise: 0.7 });
  nature(p, "tree_leaf_2", 12.6, -2.0, 4.4, 5.8);
}

/** Bockenburg: Großbau von Brandyhall tief im grünen Bockhügel mit gestaffelten Türen. */
function bucklebury(p) {
  tufts(p, 0, 1.4, 16, 4.2);
  const hill = chaikin([[-16, 1.8], [-11, -5.8], [-2, -8.8], [8, -7.2], [15.5, 1.8]], 2);
  shape(p, 0, T.HILL_M, hill, 0.28);
  p.add(2, T.HILL_D, clip(hill, 6, -9, 3, 2), p.foot);
  // Mehrstöckige Eingänge von Brandyhall
  hobbitHole(p, -5.6, 0.8, 8.6, 4.2, { door: T.DOOR, chimney: true, wins: [-1, 1] });
  hobbitHole(p, 4.8, 1.2, 8.8, 4.4, { door: T.ROOF_R, chimney: true, wins: [-1, 1] });
  hobbitHole(p, -0.6, -3.2, 7.2, 3.4, { door: T.GOLD_D, wins: [-1, 1] });
  fence(p, -13.4, -9.2, 2.6, 1.1);
  fence(p, 9.2, 13.6, 2.6, 1.1);
  nature(p, "tree_leaf_1", -12.4, -1.6, 4.6, 6.4);
  nature(p, "tree_leaf_2", 12.0, -1.8, 4.4, 6.0);
}

/** Brandyweinbrücke: lange steinerne Bogenbrücke mit Zwillings-Torhäusern & Laternen. */
function brandywineBridge(p) {
  water(p, ribbon(chaikin([[-1.8, -7.0], [-0.4, 0], [0.8, 6.5]], 2, false), 6.2, 8.4), 0, 0, 4.0, 5.2);
  bridge(p, -15.5, 15.5, -0.4, 3.2, 5, MAT.stone, { rise: 1.4 });
  for (const gx of [-11.8, 11.8]) {
    tower(p, gx, -0.8, 2.8, 5.6, MAT.white, { roof: ROOF.blue, roofH: 2.2, lit: true });
    p.add(3, T.GLOW, oval(gx * 0.72, -1.8, 0.7, 0.7, 8));
    p.add(4, T.WINDOW, oval(gx * 0.72, -1.8, 0.25, 0.32, 8));
  }
}

/** Letzte Brücke: Steinbrücke mit kleinem, fein gefasstem blaugrünem Beryll Glorfindels auf der Brüstung. */
function lastBridge(p) {
  stoneBridge(p, 0, 22, 4, 3);
  p.group();
  p.add(0, T.TOWER_D, oval(0, -2.0, 0.9, 0.8, 8));
  p.add(1, T.GLOW, oval(0, -2.0, 1.35, 1.25, 10));
  shape(p, 2, T.GHOST_D, [[0, -3.2], [0.85, -2.0], [0, -0.95], [-0.85, -2.0]], 0.16);
  p.add(4, T.GHOST, [[0, -2.95], [-0.62, -2.0], [0, -1.4]]);
  p.add(5, T.WHITE, [[0, -2.65], [-0.28, -2.05], [0, -1.85]]);
}

// ---------------------------------------------------------------------------------------------- Eigene Dörfer & Ruinen (SMALL)
/** Eigene Hobbithöhle (NICHT aus hires_kit.js!): flach in den Hang gezogen, kleine Fassade, gedämpfte Töne. */
function ownSmial(p, x, y, w, h, doorTone, o = {}) {
  const foot = fx({ foot: { y, len: h * 0.55 } });
  const mound = chaikin([
    [x - w * 0.55, y + 0.3], [x - w * 0.42, y - h * 0.52], [x - w * 0.12, y - h * 0.96],
    [x + w * 0.22, y - h * 0.88], [x + w * 0.44, y - h * 0.42], [x + w * 0.56, y + 0.3],
  ], 2);
  p.group();
  p.add(0, T.INK, mound.map(([a, b]) => [a, b - 0.08]), foot);
  p.add(1, o.hillTone ?? T.HILL_M, mound, foot);
  p.add(2, T.HILL_D, clip(mound, x + w * 0.18, y - h, x + w * 0.1, y), foot);
  p.add(2, T.GRASS_L, chaikin([[x - w * 0.36, y - h * 0.42], [x - w * 0.14, y - h * 0.82], [x + w * 0.08, y - h * 0.78], [x - w * 0.12, y - h * 0.45]], 1), foot);
  // Dezenter Rauchfang aus dunklem Ziegel/Stein, leicht schief
  if (o.chimney) {
    const cx = x + w * 0.16;
    shape(p, 2, T.BARK_D, [[cx, y - h * 0.82], [cx + 0.08, y - h - 0.95], [cx + 0.68, y - h - 0.9], [cx + 0.62, y - h * 0.78]], 0.11);
    p.add(3, T.STONE_L, rect(cx - 0.04, y - h - 1.12, cx + 0.78, y - h - 0.9));
    if (o.smoke) smoke(p, cx + 0.38, y - h - 1.35, 0.62);
  }
  // Kleine geduckte Fassade (deutlich schmaler als der Rasenhügel!)
  const fw = w * 0.28, fh = h * 0.42;
  const fx0 = x + (o.shift ?? 0) * w * 0.08;
  shape(p, 3, T.THATCH_D, [[fx0 - fw * 0.65, y], [fx0 - fw * 0.56, y - fh * 0.8], [fx0, y - fh * 1.12], [fx0 + fw * 0.56, y - fh * 0.8], [fx0 + fw * 0.65, y]], 0.11);
  // Niedrige runde Holztür
  const r = Math.min(fh * 0.52, 0.92), dy = y - r;
  p.add(4, T.BARK_D, oval(fx0, dy, r * 1.15, r * 1.15, 14));
  p.add(5, doorTone, oval(fx0, dy, r * 0.92, r * 0.92, 14));
  p.add(6, T.GOLD_D, oval(fx0 + r * 0.28, dy, 0.14, 0.14, 6));
  // Kleine seitliche Rundfenster tief im Hang
  for (const s of o.wins ?? [-1, 1]) {
    const wx = fx0 + s * (fw * 0.98), wy = y - r * 0.95, wr = r * 0.48;
    p.add(4, T.BARK_D, oval(wx, wy, wr * 1.25, wr * 1.25, 10));
    p.add(5, o.lit ? T.WINDOW : T.STONE_L, oval(wx, wy, wr * 0.88, wr * 0.88, 10));
    p.add(6, T.INK, rect(wx - 0.04, wy - wr * 0.88, wx + 0.04, wy + wr * 0.88));
  }
}

/** Eigenes Auenland-Dorf: 3 deutlich verschiedene Hang-Siedlungen mit eigenen Smials, Trockenmauer & Nutzgarten. */
function smallShireVillage(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 8)) % 3;
  const muted = [T.DOOR, T.BARK_D, T.GOLD_D, T.ROOF_RD];
  const d1 = muted[Math.floor(p.rng() * muted.length)], d2 = muted[(Math.floor(p.rng() * 3) + 1) % muted.length];
  tufts(p, 0, 1.4, 12.6, 3.2, T.LEAF_D);
  if (mode === 0) { // Zwei geduckte Smials am sanften Hohlweg + Bohnengarten
    path(p, [[-12, 2.8], [-2.5, 1.2], [5.5, 1.6], [12.5, 3.2]], 0.8, 1.0, T.EARTH);
    ownSmial(p, -5.8, 0.2, 11.4, 4.3, d1, { chimney: true, smoke: true, wins: [1], lit: true });
    ownSmial(p, 6.2, 1.1, 9.8, 3.6, d2, { chimney: true, wins: [-1] });
    for (let r = 0; r < 3; r++) {
      p.add(1, T.EARTH, rect(-9.8, 1.9 + r * 0.62, -5.4, 2.2 + r * 0.62));
      for (let i = 0; i < 4; i++) p.add(2, T.LEAF_D, oval(-9.2 + i * 1.1, 1.95 + r * 0.62, 0.22, 0.16, 6));
    }
    fence(p, -10.2, -5.0, 1.65, 0.85);
    nature(p, "tree_leaf_1", 11.0, -0.8, 3.8, 5.2);
  } else if (mode === 1) { // Einzelnes herrschaftliches Groß-Smial mit Stützmauer & Terrasse
    ownSmial(p, 0.0, -0.8, 15.2, 5.4, d1, { chimney: true, smoke: true, wins: [-1, 1], lit: true, hillTone: T.GRASS });
    // Niedrige geschwungene Trockenmauer-Terrasse davor
    for (let i = 0; i < 9; i++) {
      shape(p, 2, i % 2 ? T.STONE : T.STONE_L, oval(-8.8 + i * 2.2, 1.7 + Math.sin((i / 8) * Math.PI) * 0.7, 0.92, 0.42, 6), 0.1);
    }
    path(p, [[0.0, -0.5], [0.4, 1.8], [-1.2, 3.8]], 0.9, 1.1, T.EARTH);
    nature(p, "tree_leaf_2", -10.8, -0.1, 4.0, 5.4);
  } else { // Drei versetzte Höhlen im Bogen um einen kleinen Weiher mit Holzsteg
    pond(p, -0.8, 2.5, 6.2, 1.7);
    bridge(p, -3.0, 2.2, 1.6, 1.0, 2, MAT.wood, { rise: 0.45 });
    ownSmial(p, -8.2, 0.9, 7.6, 3.1, d2, { chimney: true, wins: [1], lit: true });
    ownSmial(p, 2.4, -0.9, 8.8, 3.5, d1, { chimney: true, smoke: true, wins: [-1] });
    ownSmial(p, 9.2, 1.4, 6.8, 2.7, T.DOOR, { wins: [-1], lit: true });
    nature(p, "bush_1", -11.8, 1.5, 2.4, 1.9);
  }
}

/** Eigene Arnor-Ruine (3 echte Umrisse, KEINE Zinnen!): großer offener gebrochener Spitzbogen + schräge Abbruchkante. */
function smallArnorRuin(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 3)) % 3;
  tufts(p, 0, 1.4, 11, 2.4, T.LEAF_D);
  if (mode === 0) { // Torbogen einer Wegfeste, die Mauer fällt nach beiden Seiten ab
    oldWall(p, -7.4, 5.6, 0.8, [[0, 1.2], [0.14, 2.6], [0.3, 5.8], [0.42, 7.4], [0.58, 7], [0.7, 4.4], [0.86, 2], [1, 0.8]], { arches: [[-0.9, 3, 5.4]] });
    oldWall(p, 6.6, 9.6, 1.4, [[0, 0.9], [0.5, 1.6], [1, 0.6]]);
    fallenBlocks(p, 5.4, 2, 3.4, 8); fallenBlocks(p, -8, 1.8, 1.8, 3);
  } else if (mode === 1) { // Hof mit Säulenstümpfen vor einer Rückwand
    oldWall(p, -8.4, 7.6, -0.8, [[0, 3.6], [0.1, 4.8], [0.24, 2.6], [0.5, 1.4], [0.66, 2.8], [0.8, 3.6], [1, 1]], { arches: [[4.2, 1.5, 2.3]] });
    for (const [x, h] of [[-6.4, 4.4], [-2.4, 1.8], [5.8, 3]]) oldColumn(p, x, 1.4, 1.05, h);
    drum(p, 1.6, 2.2, 0.55, 2, -1); fallenBlocks(p, -4, 2.2, 2.6, 5);
  } else { // Ecke eines Wachhauses, davor die Schwelle
    oldWall(p, -7.6, 1.6, 0.4, [[0, 6.2], [0.1, 6.8], [0.3, 4.6], [0.55, 3.4], [0.8, 1.8], [1, 1]], { arches: [[-4.6, 1.3, 2.7]] });
    oldWall(p, 2.8, 8.4, 1.2, [[0, 0.7], [0.4, 1.5], [0.7, 0.9], [1, 0.5]]);
    fallenBlocks(p, 1.4, 1.8, 4, 9);
  }
  nature(p, "bush_1", mode === 1 ? 9 : -9.4, 1.4, 2.5, 2);
}

/** Eigene Elbensiedlung von Lindon (Runde 4): niedrig, lang gestreckt, geschwungenes Kiel-/Schieferdach, KEINE blauen Spitztürme! */
function smallLindonVillage(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 8)) % 6, s = p.rng() < 0.5 ? -1 : 1, pearl = { roof: MOTHER_OF_PEARL };
  tufts(p, 0, 1.3, 12.2, 2.4, T.LEAF_D);
  if (mode === 0) { // Halle, dahinter ein Rundbau
    elfDome(p, s * 5.8, -1.2, 5, 2.3, pearl); elfHall(p, s * -2.8, 0.8, 9.2, 2.7, { gable: true });
    nature(p, "tree_leaf_2", s * -10, 0.6, 3.6, 5.2);
  } else if (mode === 1) { // eine große Halle am Turm
    elfSpire(p, s * 7.6, -0.6, 1.5, 10.5); elfHall(p, 0, 0.7, 12.6, 3, { gable: true, bays: 9 });
    nature(p, "tree_leaf_5", s * -9.4, 0.8, 3.4, 5);
  } else if (mode === 2) { // zwei Hallen, versetzt am Weg
    elfHall(p, s * 4.6, -1.4, 8, 2.4, pearl); path(p, [[-9.6, 2.2], [-1, 1.5], [8.8, 0.8]], 0.5, 0.6, T.EARTH); elfHall(p, s * -4.8, 0.9, 8.4, 2.6, { gable: true });
    nature(p, "tree_leaf_4", s * 10, 0.4, 3.4, 5);
  } else if (mode === 3) { // Rundbau unter Bäumen
    nature(p, "tree_leaf_1", -5.6, -0.6, 4.6, 6.8); nature(p, "tree_leaf_3", 5.4, -0.9, 4.4, 6.4); elfDome(p, 0, 0.8, 6.2, 2.8);
  } else if (mode === 4) { // kleiner Hof: zwei Häuser, dazwischen ein Tor
    elfHall(p, s * -6, 0.2, 6, 2.2, pearl); elfHall(p, s * 5.8, 0.9, 6.4, 2.4); elfGate(p, s * -0.2, 0.9, 3, 4.6);
    nature(p, "tree_leaf_0", s * 10.4, 0.7, 3.2, 4.8);
  } else { // Turm, Halle und Baum am Hang
    elfHall(p, s * 3.4, 0.8, 8.6, 2.7, { gable: true }); elfSpire(p, s * -3.6, 0.4, 1.4, 9); nature(p, "tree_pine_2", s * -7.6, 0.8, 3, 4.8);
  }
}

/** Eigene Elben-Bauten in Lindon (Nachbesserung): 6 verschiedene niedrige Formen, nur eine davon ein Turm! */
function smallElvenSpire(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 8)) % 6;
  tufts(p, 0, 1.0, 6.2, 1.4, T.LEAF_D);
  if (mode === 0) { // Gartenhaus zwischen goldenen Bäumen
    nature(p, "tree_leaf_2", -5, 0.2, 3, 4.6); elfHall(p, 0, 0.8, 7, 2.4, { gable: false, roof: MOTHER_OF_PEARL }); nature(p, "tree_leaf_4", 5, 0.8, 2.8, 4.2);
  } else if (mode === 1) { // Aussichtsterrasse mit Stufen & flacher Brüstung
    shape(p, 0, T.STONE, [[-6.2, 1.1], [-5.6, -1.8], [5.6, -1.8], [6.2, 1.1]], 0.12);
    p.add(2, T.WHITE_D, rect(-5.2, -1.8, 5.2, -0.4));
    shape(p, 2, T.WHITE, rect(-5.8, -2.6, 5.8, -1.75), 0.1);
    for (let i = 0; i < 5; i++) line(p, 3, T.STONE_L, [[-4.4 + i * 2.2, -2.5], [-4.4 + i * 2.2, -1.8]], 0.14, 0.1);
    for (let s = 0; s < 3; s++) shape(p, 3, s % 2 ? T.STONE_L : T.WHITE_D, rect(-1.4 - s * 0.4, -0.6 + s * 0.5, 1.4 + s * 0.4, -0.05 + s * 0.5), 0.08);
    nature(p, "tree_pine_1", 4.6, -2.0, 2.2, 3.6);
  } else if (mode === 2) { // Kleiner Rundbau unter Bäumen
    nature(p, "tree_leaf_1", -4.4, 0.2, 3.6, 5.4); nature(p, "tree_pine_2", 4.4, 0.4, 3, 4.8); elfDome(p, 0, 0.8, 4.8, 2.2);
  } else if (mode === 3) { // Brunnen mit schlankem Bogen
    p.group();
    shape(p, 0, T.STONE_L, oval(0, 0.45, 3.4, 1.1, 12), 0.12);
    p.add(2, T.WATER_L, oval(0, 0.35, 2.5, 0.68, 10));
    line(p, 3, T.FOAM, [[-1.0, 0.35], [0.1, 0.25], [1.1, 0.42]], 0.14, 0.04);
    const outer = chaikin([[-3.1, 0.5], [-2.9, -2.8], [-1.8, -4.8], [0, -5.6], [1.8, -4.8], [2.9, -2.8], [3.1, 0.5]], 1);
    const inner = chaikin([[2.3, 0.5], [2.2, -2.5], [1.3, -4.1], [0, -4.8], [-1.3, -4.1], [-2.2, -2.5], [-2.3, 0.5]], 1);
    shape(p, 2, T.WHITE, outer.concat(inner), 0.12);
    mossPatch(p, 4, -2.5, -0.3, 0.72, 0.42);
  } else if (mode === 4) { // Bewachsene Ruine aus dem Zweiten Zeitalter
    shape(p, 0, T.WHITE_D, [[-3.8, 0.9], [-3.6, -4.6], [-2.4, -5.2], [-2.1, -3.4], [-2.4, 0.9]], 0.12);
    shape(p, 0, T.STONE_L, [[1.6, 0.9], [1.8, -2.8], [2.9, -3.2], [3.2, 0.9]], 0.12);
    shape(p, 1, T.STONE, [[-1.4, 0.95], [1.2, 0.45], [1.3, 1.25], [-1.3, 1.65]], 0.11);
    mossPatch(p, 3, -3.0, -1.8, 0.78, 0.65);
    mossPatch(p, 3, 2.4, -0.8, 0.72, 0.52);
    mossPatch(p, 3, -0.4, 0.6, 0.9, 0.42, T.LEAF_D);
  } else { // Einzige Turm-Variante (niedriger & schlichter als bisher)
    elfSpire(p, 0, 0.8, 1.5, 9.4);
  }
}

/** Eigene Steinkreise / stehende Steine (84× in Eriador!): 6 echt unterschiedliche Grundrisse statt Kopie. */
function smallStandingStones(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 8)) % 6;
  tufts(p, 0, 1.0, 7.6, 1.8, T.LEAF_D);
  const stoneSlab = (x, y, w, h, lean, tone = T.STONE) => {
    shape(p, 1, tone, [[x - w, y], [x - w * 0.78 + lean, y - h * 0.86], [x + lean, y - h], [x + w * 0.82 + lean, y - h * 0.78], [x + w, y]], 0.12);
    p.add(3, T.ROCK_D, [[x + lean * 0.4, y - h * 0.9], [x + w * 0.82 + lean, y - h * 0.78], [x + w, y], [x + w * 0.15, y]]);
  };
  if (mode === 0) { // Gebrochener Halbkreis
    for (const [x, y, h, l] of [[-5.2, 0.6, 3.4, -0.4], [-2.2, -0.6, 4.6, 0.2], [1.6, -0.5, 2.8, 0.5], [4.8, 0.7, 3.9, -0.2]]) {
      stoneSlab(x, y, 0.68, h, l, h > 4 ? T.STONE_L : T.STONE);
    }
    shape(p, 2, T.STONE, [[-0.4, 1.1], [2.4, 0.8], [2.6, 1.4], [-0.2, 1.6]], 0.11);
  } else if (mode === 1) { // Zwei hohe schiefe Wächtersteine
    stoneSlab(-2.8, 0.8, 0.82, 5.4, -0.5, T.STONE_L);
    stoneSlab(2.6, 0.7, 0.76, 4.2, 0.65, T.STONE);
    mossPatch(p, 3, -2.9, -0.5, 0.65, 0.4);
  } else if (mode === 2) { // Eingesunkener Trilithon + einzelner Begleitstein
    stoneSlab(-2.6, 0.8, 0.68, 3.6, 0.1, T.STONE_L);
    stoneSlab(0.4, 0.8, 0.68, 3.4, -0.1, T.STONE);
    shape(p, 2, T.STONE_L, [[-3.4, -2.8], [1.3, -2.3], [1.5, -3.1], [-3.2, -3.6]], 0.12);
    stoneSlab(4.6, 0.9, 0.55, 2.2, 0.4, T.ROCK_M);
  } else if (mode === 3) { // Umgestürzter alter Ring mit Moos
    for (const [x, y, rx, ry] of [[-4.0, 0.4, 1.3, 0.45], [-0.2, 0.9, 1.5, 0.5], [3.8, 0.2, 1.2, 0.42]]) {
      shape(p, 1, T.STONE, oval(x, y, rx, ry, 7), 0.11);
      mossPatch(p, 2, x - 0.3, y - 0.15, rx * 0.55, ry * 0.65);
    }
    stoneSlab(-2.1, -0.4, 0.58, 2.4, -0.3, T.STONE_L);
  } else if (mode === 4) { // Drei gestaffelte Wegsteine
    stoneSlab(-4.8, 0.9, 0.58, 2.8, 0.15, T.ROCK_M);
    stoneSlab(0.0, 0.2, 0.72, 3.8, -0.25, T.STONE_L);
    stoneSlab(4.6, 0.8, 0.52, 2.0, 0.35, T.STONE);
  } else { // Niedriger Steinhaufen-Kreis (Cairn)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      shape(p, 1, i % 2 ? T.STONE_L : T.ROCK_M, oval(Math.cos(a) * 3.0, 0.3 + Math.sin(a) * 0.9, 0.78, 0.42, 6), 0.11);
    }
    stoneSlab(0.0, 0.2, 0.65, 2.6, 0.2, T.STONE);
  }
}

/** Eigene Fassungen namenloser Dörfer, Ruinen und Steine im Bereich Eriador (Stilrunde + Runde 4). */
export const SMALL = {
  village_shire: smallShireVillage,
  village_lindon: smallLindonVillage,
  elven_spire: smallElvenSpire,
  ruin_arnor: smallArnorRuin,
  detail_standing_stones: smallStandingStones,
};

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_hobbiton: { draw: hobbiton, scale: 1.1, up: 18, down: 9 },
  landmark_bree: { draw: bree, scale: 0.95, up: 14, down: 9 },
  landmark_rivendell: { draw: rivendell, scale: 1.05, up: 26, down: 9 },
  landmark_weathertop: { draw: weathertop, scale: 0.98, up: 23, down: 6 },
  landmark_annuminas: { draw: annuminas, scale: 0.75, up: 15, down: 9 },
  landmark_fornost: { draw: (p) => ruinedCity(p, { keep: true }), scale: 0.75, up: 15, down: 7 },
  landmark_tharbad: { draw: tharbad, scale: 0.75, up: 16, down: 16 },
  landmark_ost_edhil: { draw: (p) => ruinedCity(p, { elven: true }), scale: 0.75, up: 11, down: 7 },
  landmark_carn_dum: { draw: carnDum, scale: 0.85, up: 24, down: 6 },
  landmark_grey_havens: { draw: greyHavens, scale: 1, up: 26, down: 32, half: 36 },
  landmark_elostirion: { draw: elostirion, scale: 0.75, up: 28, down: 6 },
  landmark_stone_trolls: { draw: stoneTrolls, scale: 0.55, up: 14, down: 7 },
  // Eigene Zeichnungen für bisherige Standard-Orte:
  Forlond: { draw: forlond, scale: 0.7, up: 17, down: 8 },
  "Harlond (Lindon)": { draw: harlond, scale: 0.7, up: 17, down: 8 },
  "Michel Delving": { draw: michelDelving, scale: 0.62, up: 11, down: 6 },
  Bywater: { draw: bywater, scale: 0.6, up: 10, down: 7 },
  Bucklebury: { draw: bucklebury, scale: 0.62, up: 11, down: 6 },
  "Brandywine Bridge": { draw: brandywineBridge, scale: 0.66, up: 9, down: 7 },
  "Last Bridge": { draw: lastBridge, scale: 0.6, up: 8, down: 6 },
};
