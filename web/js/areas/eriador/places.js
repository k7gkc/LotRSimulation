/** Benannte Orte, Bereich Eriador. Aufbau und Koordinaten: siehe hires_places.js. */

import { TONE as T, blob, chaikin, fx, ribbon, stroke } from "../../hires_art.js";
import {
  TAU, rect, oval, shape, line, MAT, ROOF, archRing, opening, tower, wall, house, smoke, tufts,
  water, pond, waterfall, cliff, clip, crag, nature, column, ruinWall, rubble, path, fence, boat, bridge,
  hobbitHole,
} from "../../hires_kit.js";
import { ruinedCity } from "../../hires_commons.js";
import { stoneBridge } from "../../hires_small.js";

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
  // Schild mit steigendem Pony
  shape(p, 4, T.BARK, rect(4, -4.8, 7, -4.55), 0.08); shape(p, 4, T.GOLD, rect(4.8, -4.3, 7, -1.9), 0.16);
  p.add(6, T.INK, rect(5, -4.6, 5.08, -4.2)); p.add(6, T.INK, rect(6.7, -4.6, 6.78, -4.2));
  p.add(6, T.WHITE, chaikin([[5.3, -2.3], [5.35, -3.1], [5.8, -3.4], [5.95, -4], [6.4, -3.7], [6.2, -3.3], [6.6, -3], [6.1, -2.9], [5.9, -2.5], [5.75, -2.15], [5.65, -2.7]], 1));
  house(p, -12.6, 3.4, 5, 2.4, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: true });
  house(p, 13, 3.4, 5, 2.4, MAT.white, ROOF.thatch, { rh: 2.4, win: 2, beams: true, chimney: "smoke" });
  // Hecke, Tor und Straße
  p.group();
  for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 26), x = -Math.cos(a) * 19.4; if (Math.abs(x) < 2) continue; shape(p, 0, i % 3 ? T.LEAF_D : T.LEAF_M, blob(x, 3 + Math.sin(a) * 3.6, 1.05, 0.95, 8, p.rng, 0.14), 0.16); }
  path(p, [[0.2, 1.4], [0.6, 4], [-0.6, 6.2], [0, 9]], 1.6, 2.2);
  p.group(); for (const s of [-1, 1]) shape(p, 0, T.BARK, rect(s * 2 - 0.3, 3.8, s * 2 + 0.3, 7.2), 0.16); shape(p, 0, T.BARK_L, rect(-2.6, 3.4, 2.6, 4), 0.16);
}

function rivendell(p) {
  crag(p, -7, -8, 9, 15, "snow"); crag(p, 7, -8, 10, 17, "snow");
  cliff(p, [[-21, 4], [-21, -13], [-18, -18], [-13, -16], [-9.6, -9], [-9.4, -2], [-11, 4]], -15);
  cliff(p, [[21, 4], [21, -14], [17, -19], [12.6, -16], [9.4, -9], [9.6, -2], [11, 4]], 14);
  waterfall(p, -11.6, -13, 3, 1.8); waterfall(p, 11.6, -13, 3, 2);
  waterfall(p, -15.8, -15.6, -6, 1); waterfall(p, 16, -16, -5, 1.1);
  cliff(p, [[-10, 3], [-9.6, -5], [-6, -7], [6, -7], [9.8, -5], [10, 3]], 3);
  nature(p, "tree_pine_1", -8.4, -5, 2.6, 6); nature(p, "tree_pine_2", 8.6, -5, 2.6, 6);
  // Elronds Haus: geschwungene elbische Hallen in Silberweiß, Schieferblau und Gold (klar anders als Bree)
  tower(p, -5.0, -6.2, 2.2, 8.2, MAT.white, { roof: ROOF.blue, roofH: 4.2, pointed: true, lit: true });
  tower(p, 5.2, -6.2, 2.2, 7.2, MAT.white, { roof: ROOF.blue, roofH: 3.8, pointed: true, lit: true });
  tower(p, 0.3, -7.2, 3.0, 10.6, MAT.white, { roof: ROOF.blue, roofH: 5.2, pointed: true, lit: true });
  // Feine goldene Elben-Firste & schlanke Kreuzbögen auf den Türmen
  p.group();
  for (const [sx, sy] of [[-5.0, -18.6], [5.2, -17.2], [0.3, -23.0]]) {
    line(p, 0, T.GOLD, [[sx, sy], [sx, sy - 1.5]], 0.22, 0.08);
    p.add(1, T.WHITE, oval(sx, sy - 1.6, 0.26, 0.26, 6));
  }
  const hall = (x, y, w, h, n, roof) => {
    p.group();
    // Helle Halle mit hohen schlanken Spitzbögen
    shape(p, 0, T.WHITE, rect(x - w / 2, y - h, x + w / 2, y), 0.16);
    p.add(2, T.WHITE_D, rect(x + w * 0.22, y - h, x + w / 2, y));
    for (let i = 0; i < n; i++) opening(p, 2, x - w / 2 + ((i + 0.5) * w) / n, y - 0.12, (w / n) * 0.58, h * 0.82, i % 3 === 1 ? T.WINDOW : T.ROOF_BD, true, T.WHITE_D);
    // Geschwungenes, auskragendes Elbendach mit Goldsaum
    const rh = h * 0.72, e = w / 2 + 0.9;
    shape(p, 3, roof.l, chaikin([[x - e, y - h + 0.25], [x - w * 0.34, y - h - rh * 0.52], [x, y - h - rh], [x + w * 0.34, y - h - rh * 0.52], [x + e, y - h + 0.25]], 1), 0.18);
    p.add(5, roof.d, [[x, y - h - rh], [x + w * 0.34, y - h - rh * 0.52], [x + e, y - h + 0.25], [x + 0.4, y - h + 0.18]]);
    line(p, 5, T.GOLD, [[x - e, y - h + 0.22], [x, y - h - rh + 0.08], [x + e, y - h + 0.22]], 0.14, 0.14);
  };
  hall(-5.6, -3, 6.4, 3.1, 5, ROOF.blue); hall(5.6, -2.8, 6.4, 3.1, 5, ROOF.blue); hall(0, -1.6, 7.6, 3.9, 5, ROOF.gold);
  // Terrasse mit Rat, Ring aus Sitzen und warmen Elbenlaternen (inkl. Bogen an der Westlaterne)
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[-6.4, -1.4], [6.4, -1.4], [5, 0.8], [-5, 0.8]], 1)); p.add(2, T.WHITE, oval(0, -0.4, 3.6, 0.7)); for (let i = 0; i < 9; i++) p.add(3, T.BARK, oval(-Math.cos((i / 8) * Math.PI) * 3, -0.6 + Math.sin((i / 8) * Math.PI) * 0.7, 0.2, 0.2, 6));
  line(p, 2, T.WHITE, [[-8.6, 0.6], [-8.2, -2.5], [-7.2, -3.5], [-6.2, -2.5], [-5.8, 0.6]], 0.34, 0.26);
  line(p, 3, T.GOLD, [[-8.2, -2.5], [-7.2, -3.5], [-6.2, -2.5]], 0.12, 0.12);
  for (const [lx, ly] of [[-7.2, -1.6], [7.2, -1.6], [-2.8, 0.9], [2.8, 0.9]]) { p.add(3, T.GLOW, oval(lx, ly, 0.75, 0.75, 8)); p.add(4, T.WINDOW, oval(lx, ly, 0.28, 0.34, 8)); }
  // Goldene & kupferfarbene Herbstkronen in den Schluchten von Imladris
  p.group();
  for (const [tx, ty, rx, ry, body, hi] of [
    [-14.5, -1.8, 3.4, 2.3, T.GOLD_D, T.GOLD],
    [14.2, -1.4, 3.2, 2.2, T.ROOF_R, T.MALL_L],
    [-10.6, 0.8, 2.6, 1.8, T.ROOF_RD, T.GOLD],
    [10.8, 1.0, 2.8, 1.9, T.GOLD_D, T.MALL_L],
    [-18.6, 1.6, 2.4, 1.8, T.LEAF_Y, T.GOLD],
    [18.8, 1.8, 2.5, 1.8, T.ROOF_R, T.GOLD],
  ]) {
    shape(p, 0, body, chaikin(blob(tx, ty, rx, ry, 8, p.rng, 0.16), 2), 0.18);
    p.add(2, hi, chaikin(blob(tx - rx * 0.28, ty - ry * 0.25, rx * 0.56, ry * 0.52, 7, p.rng, 0.14), 1));
  }
  // Feiner Wasserfallnebel über dem Bruinen
  p.group();
  for (const [mx, my, rx] of [[-11.2, 3.0, 3.2], [11.4, 3.2, 3.4], [0.2, 5.4, 5.0]]) p.add(0, T.MIST, chaikin(blob(mx, my, rx, 1.1, 10, p.rng, 0.16), 1));
  water(p, chaikin([[-14, 2.4], [-6, 2], [6, 2], [14, 2.4], [16, 5.4], [6, 7.8], [-7, 7.6], [-16, 5.2]], 2), 0, 4.8, 12, 2.2);
  bridge(p, -7, 7, 3.4, 2.4, 3, MAT.white, { rise: 1.6 });
  for (const [x, y, w] of [[-8.4, 0.6, 3.6], [8.6, 0.8, 3.6], [-17.6, 4.6, 4.6], [17.8, 4.8, 4.6], [-13.8, 6.8, 3.6], [14.4, 7, 3.6]]) nature(p, Math.abs(x) > 15 ? "tree_pine_1" : "tree_leaf_1", x, y, w, w * 1.45);
}

function weathertop(p) {
  p.group();
  const hill = [[-20, 3], [-15, -3.4], [-10, -9], [-6.8, -14.6], [-4, -16], [5, -16.2], [8, -13.6], [11, -8], [16, -2.6], [20, 3], [6, 5], [-8, 5]];
  shape(p, 0, T.HILL_M, hill, 0.4);
  p.add(2, T.HILL_D, clip(hill, 4, -17, 1, 6), p.foot);
  cliff(p, [[-7.6, -9], [-6.6, -14.4], [-4, -16], [5, -16.2], [7.8, -13.4], [8.6, -9], [5, -7.6], [1, -9.4], [-3.4, -7.8]], 2);
  p.group(); for (let i = 0; i < 34; i++) { const x = -15 + p.rng() * 30, y = -1 + p.rng() * 4 - (1 - Math.abs(x) / 15) * 4; for (const k of [-0.2, 0.2]) p.add(0, T.GRASS_L, stroke(x + k, y, x + k * 2, y - 0.8, 0.16, 0.04)); }
  path(p, [[-9, 4], [-3, 1.4], [6, -1.6], [2, -5], [-4, -7.6], [-2, -12], [0, -15.6]], 1.1, 0.5);
  // Ruinenkranz von Amon Sûl
  p.group(); p.add(0, T.STONE, oval(0.5, -16.2, 6.4, 1.3, 20));
  ruinWall(p, -5.6, -1.6, -16.6, 4.6, MAT.stone, { arches: 1, pointed: true }); ruinWall(p, 2.4, 6.2, -16.6, 5.4, MAT.stone, { arches: 1, pointed: true, fall: true });
  ruinWall(p, -5.6, -3.4, -15.4, 2.4, MAT.stone, {}); ruinWall(p, 4, 6.8, -15.4, 2.2, MAT.stone, {});
  p.group(); for (const [x, h] of [[-2, 3.6], [0.6, 2], [3, 3]]) column(p, x, -15.4, 0.8, h, MAT.stone);
  rubble(p, 0.4, -14.8, 5, 9);
  p.group(); p.add(0, T.GLOW, oval(0.4, -15.4, 1.6, 1.2)); p.add(1, T.LAVA, [[-0.1, -15], [0.2, -16.2], [0.45, -15.6], [0.8, -16.6], [1, -15]]); p.add(2, T.LAVA_H, [[0.2, -15], [0.45, -15.7], [0.75, -15]]);
  nature(p, "rock_1", -13, 3, 3, 2.6); nature(p, "rock_2", 12.6, 3.4, 3.4, 2.8); nature(p, "bush_1", 16, 3.4, 3, 2.6);
}

function carnDum(p) {
  crag(p, -11, 2, 11, 24, "sharp"); crag(p, 12, 2, 11, 22, "sharp"); crag(p, 1, 0, 11, 18, "sharp");
  wall(p, -11, 11, 2, 5.6, MAT.dark, {}); tower(p, 0, -1.6, 6, 13, MAT.dark, { taper: 0.74, roof: null, win: 3, pointed: true });
  p.group(); for (const s of [-1, 0, 1]) shape(p, 0, s > 0 ? T.TOWER_D : T.TOWER_M, [[s * 1.6 - 0.7, -14.4], [s * 1.6 + 0.7, -14.4], [s * 2.4, -19.4 + Math.abs(s) * 1.4]], 0.22);
  for (const x of [-10.6, -5.6, 5.6, 10.6]) tower(p, x, 2.6, 2.8, Math.abs(x) > 8 ? 8 : 9.6, MAT.dark, { roof: ROOF.blue, roofH: 4.4, pointed: true });
  p.group(); opening(p, 0, 0, 2, 2.8, 4, T.INK, true, T.ROCK_M);
  p.group(); p.add(0, T.SNOW, chaikin(blob(0, 4, 17, 1.7, 20, p.rng, 0.1), 1)); for (let i = 0; i < 24; i++) { const x = -10.6 + i * 0.92; if (Math.abs(x) > 1.6) p.add(1, T.SNOW, [[x - 0.2, -3.6], [x + 0.2, -3.6], [x, -2.4 + p.rng() * 0.8]]); }
}

function greyHavens(p) {
  cliff(p, [[-20, 2], [-19, -9], [-15, -13], [-9, -9], [-6, -2], [-7, 3]], -13); cliff(p, [[20, 2], [19, -8], [14, -12], [10, -8], [8, -2], [9, 3]], 14);
  water(p, chaikin([[-9, -5], [8, -5], [20, 1.6], [20, 7.6], [0, 9.4], [-20, 7.6], [-20, 1.6]], 2), 0, 3, 16, 4.6);
  for (const [x, y, h, w] of [[-14, -3, 9, 2.8], [-9.6, -1.6, 12, 3], [10.4, -1.8, 10, 3], [15, -2.6, 8, 2.8]]) tower(p, x, y, w, h, MAT.white, { roof: ROOF.blue, roofH: 5, pointed: true, lit: true });
  for (const [x, y] of [[-16.6, 0], [-12, 1], [12.8, 1], [17.4, 0.2]]) { house(p, x, y, 4.4, 2.8, MAT.white, ROOF.blue, { rh: 2, win: 0, door: false }); p.group(); for (let i = 0; i < 3; i++) opening(p, 0, x - 1.4 + i * 1.4, y, 0.8, 2, T.ROCK_D, true, T.WHITE_D); }
  bridge(p, -19, -6, 1.6, 1.6, 5, MAT.white, {}); bridge(p, 7, 19.6, 1.8, 1.6, 5, MAT.white, {});
  for (const x of [-5.4, 6.4]) tower(p, x, 3.4, 1.8, 6.4, MAT.white, { roof: ROOF.gold, roofH: 2, lit: true, win: 1 });
  // Weißes Schiff mit Schwanenbug
  p.group();
  shape(p, 0, T.WHITE, chaikin([[-4.6, 3], [-3.4, 5.6], [3, 5.6], [5, 3.4], [5.6, 0.8], [6.7, 0.6], [6.3, 0], [5.2, 0], [4.4, 1.6], [3, 3.2], [-2, 3.4]], 1)); p.add(2, T.WHITE_D, [[-3.9, 4.6], [-3.3, 5.5], [2.9, 5.5], [4.4, 4.2]]);
  p.add(2, T.BARK, rect(-0.14, -8, 0.14, 3.4)); shape(p, 2, T.WHITE, chaikin([[0.2, -7.6], [3.8, -4], [3.4, 1.4], [0.2, 2]], 1), 0.18); p.add(4, T.WHITE_D, [[2, -5.6], [3.6, -3.6], [3.3, 1.2], [2, 1.6]]); shape(p, 2, T.WHITE_D, [[-0.2, -6.4], [-3, 1.6], [-0.2, 2]], 0.18);
  boat(p, -13, 6.4, 0.6); boat(p, 14, 6.2, 0.6);
  p.group(); for (let i = 0; i < 7; i++) line(p, 0, T.INK, [[-3 + i * 2.6, -10 - (i % 3)], [-2.5 + i * 2.6, -10.5 - (i % 3)], [-2 + i * 2.6, -10 - (i % 3)]], 0.14); // Möwen
}

function elostirion(p) {
  p.group(); const hill = chaikin([[-19, 3], [-12, -3], [-5, -5.6], [4, -6], [12, -3], [19, 3], [0, 5.6]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 7, -7, 3, 6), p.foot); p.add(3, T.HILL_L, chaikin([[-12, -2], [-5, -5], [2, -5.4], [-4, -2.6]], 2), p.foot);
  tower(p, -11, -1.6, 3, 10, MAT.white, { roof: ROOF.blue, roofH: 4.4, pointed: true, lit: true }); tower(p, 11.4, -1.4, 3, 9, MAT.white, { roof: ROOF.blue, roofH: 4.2, pointed: true, lit: true });
  tower(p, 0, -4.6, 4.4, 17, MAT.white, { taper: 0.72, roof: ROOF.blue, roofH: 5.4, pointed: true, lit: true, door: true, win: 4 });
  p.group(); p.add(0, T.GLOW, oval(0, -20.4, 2.4, 2.4)); p.add(1, T.WINDOW, oval(0, -20.4, 0.7, 0.9)); // der Palantír
  path(p, [[-4, 5], [3, 2], [-2, -1.6], [0, -4.6]], 1.2, 0.7); for (const x of [-15, 15.4, 6.8]) nature(p, "tree_leaf_2", x, 2.4, 4, 5.4);
}

function stoneTrolls(p) {
  tufts(p, 0, 1.6, 17, 5.6); for (const [x, y] of [[-14, -1.6], [-8.6, -3.6], [9, -3.6], [14.4, -1.6]]) nature(p, "tree_leaf_1", x, y, 6.6, 9.6);
  for (const [x, y, s, d] of [[-6.4, 1, 1.05, 1], [6.6, 1.2, 1.1, -1], [0, -0.6, 1.2, 1]]) {
    const q = (dx, dy) => [x + dx * s * d, y + dy * s];
    p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.2, 3.6 * s, 0.8));
    shape(p, 0, T.STONE, chaikin([q(-2.4, 0), q(-2.7, -3), q(-3, -6), q(-1.9, -8), q(1.7, -8.2), q(2.6, -6), q(2.4, -3), q(2.6, 0), q(0.8, 0), q(0.3, -2), q(-0.4, -2), q(-0.7, 0)], 1));
    p.add(2, T.ROCK_D, chaikin([q(0.8, -8), q(1.7, -8.2), q(2.6, -6), q(2.4, -3), q(2.6, 0), q(0.8, 0), q(1, -4)].map((a) => a), 1));
    shape(p, 0, T.STONE, chaikin([q(2, -7), q(4.4, -5.2), q(5.2, -3.4), q(4, -3), q(3.2, -4.6), q(1.6, -5.4)], 1)); shape(p, 0, T.STONE, chaikin([q(-1.5, -8), q(-1.6, -10.4), q(-0.4, -11.3), q(1.2, -10.8), q(1.7, -9.6), q(1.3, -8)], 1));
    p.add(3, T.INK, oval(...q(0.2, -9.8), 0.2, 0.18, 6)); p.add(3, T.INK, oval(...q(1, -9.8), 0.2, 0.18, 6)); line(p, 3, T.INK, [q(0, -8.8), q(0.7, -9), q(1.3, -8.7)], 0.16); shape(p, 3, T.STONE_L, chaikin([q(0.4, -9.6), q(1, -9.4), q(0.8, -9)], 1), 0.1);
    for (let i = 0; i < 4; i++) p.add(4, T.MOSS, blob(...q(-1.8 + p.rng() * 3.2, -1 - p.rng() * 6.6), 0.7, 0.42, 8, p.rng, 0.25)); for (let i = 0; i < 5; i++) { const c = q(-1.8 + p.rng() * 3.2, -1.4 - p.rng() * 5.4); line(p, 4, T.HATCH, [c, [c[0] + 0.3, c[1] + 0.7], [c[0], c[1] + 1.3]], 0.13, 0.05); }
  }
  p.group(); for (let i = 0; i < 7; i++) shape(p, 0, i % 2 ? T.STONE : T.ROCK_M, oval(Math.cos((i / 7) * TAU) * 1.7, 4.2 + Math.sin((i / 7) * TAU) * 0.7, 0.45, 0.34, 8), 0.12); line(p, 2, T.BARK_D, [[-1, 4.5], [1, 4]], 0.36); line(p, 2, T.BARK_D, [[-0.9, 3.9], [1, 4.6]], 0.36);
}

// ---------------------------------------------------------------------------------------------- Eigene Zeichnungen für Orte mit Standard-Vorlage
/** Forlond (Nordhafen von Lindon): silberweiße Elbentürme mit blauen Dächern, Bögen & Sternenlaternen. */
function forlond(p) {
  tufts(p, 0, -1.2, 16, 3.2, T.PINE_D);
  water(p, chaikin([[-18, 1.2], [18, 1.2], [19, 6.8], [0, 8.2], [-19, 6.8]], 2), 0, 4.4, 15, 3.0);
  // Schlanke Elben-Bogenhalle & blaue Turmspitzen
  tower(p, -10.4, -0.8, 2.8, 10.6, MAT.white, { roof: ROOF.blue, roofH: 4.8, pointed: true, lit: true });
  tower(p, -3.0, -1.2, 2.4, 8.2, MAT.white, { roof: ROOF.blue, roofH: 3.8, pointed: true, lit: true });
  tower(p, 9.6, -1.0, 2.8, 9.6, MAT.white, { roof: ROOF.blue, roofH: 4.6, pointed: true, lit: true });
  house(p, 3.2, -0.4, 9.0, 3.2, MAT.white, ROOF.blue, { rh: 2.2, win: 0, door: false });
  p.group();
  for (let i = 0; i < 5; i++) opening(p, 0, -0.2 + i * 1.7, -0.4, 1.0, 2.3, i % 2 ? T.WINDOW : T.ROOF_BD, true, T.WHITE_D);
  bridge(p, -15.5, -5.2, 2.1, 1.5, 4, MAT.white, {});
  bridge(p, 5.2, 15.5, 2.1, 1.5, 4, MAT.white, {});
  for (const lx of [-5.2, 5.2]) { p.add(3, T.GLOW, oval(lx, 0.2, 0.85, 0.85, 8)); p.add(4, T.WINDOW, oval(lx, 0.2, 0.3, 0.38, 8)); }
  boat(p, -8.8, 5.2, 0.72, T.WHITE);
  boat(p, 8.4, 6.0, 0.88, T.ROOF_B);
  nature(p, "tree_pine_1", -14.8, -0.8, 3.6, 5.8);
  nature(p, "tree_pine_2", 14.6, -0.6, 3.6, 5.6);
}

/** Harlond (Südhafen von Lindon): elfenbeinfarbene Terrassenhallen mit Gold- und Kupferdächern. */
function harlondLindon(p) {
  tufts(p, 0, -1.0, 16, 3.0);
  water(p, chaikin([[-18, 1.4], [18, 1.4], [18.5, 6.6], [0, 8.0], [-18.5, 6.6]], 2), 0, 4.4, 15, 2.8);
  tower(p, -11.2, -1.0, 2.6, 9.0, MAT.white, { roof: ROOF.gold, roofH: 4.0, pointed: true, lit: true });
  tower(p, 0.0, -1.6, 3.0, 11.4, MAT.white, { roof: ROOF.gold, roofH: 4.6, dome: true, lit: true });
  tower(p, 11.0, -1.0, 2.6, 8.6, MAT.white, { roof: ROOF.red, roofH: 3.8, pointed: true, lit: true });
  for (const [hx, r] of [[-5.8, ROOF.gold], [5.8, ROOF.red]]) {
    house(p, hx, -0.4, 6.2, 2.8, MAT.white, r, { rh: 2.0, win: 0, door: false });
    p.group();
    for (let i = 0; i < 3; i++) opening(p, 0, hx - 1.8 + i * 1.8, -0.4, 1.0, 2.1, T.WINDOW, true, T.WHITE_D);
  }
  bridge(p, -16, -2, 2.2, 1.5, 5, MAT.white, {});
  bridge(p, 2, 16, 2.2, 1.5, 5, MAT.white, {});
  boat(p, -6.5, 5.6, 0.78, T.GOLD);
  boat(p, 7.6, 5.0, 0.68, T.WHITE);
  // Goldene Küstenbäume statt einheitlichem Grün
  for (const tx of [-14.8, 14.8]) {
    shape(p, 0, T.GOLD_D, chaikin(blob(tx, -3.2, 2.4, 1.9, 8, p.rng, 0.16), 1), 0.18);
    p.add(2, T.GOLD, chaikin(blob(tx - 0.6, -3.7, 1.3, 1.0, 7, p.rng, 0.14), 1));
  }
}

/** Michelbinge: Hauptort des Auenlands mit Mathomhaus-Kuppel, Kreidehügel und Lockholes. */
function michelDelving(p) {
  tufts(p, 0, 1.4, 16, 4.2);
  const hill = chaikin([[-16, 1.2], [-10, -4.6], [0, -6.8], [10, -4.2], [16, 1.2]], 2);
  shape(p, 0, T.STONE_L, hill, 0.24); // weiße Kreidehöhen (White Downs)
  p.add(2, T.HILL_M, chaikin([[-13, -1.6], [-6, -5.6], [3, -6.0], [11, -2.6], [5, -1.8], [-8, -1.4]], 2), p.foot);
  // Mathomhaus mit rundem Kuppeldach oben
  tower(p, -3.2, -3.8, 5.2, 4.8, MAT.white, { roof: ROOF.green, roofH: 2.6, dome: true, lit: true, door: true });
  hobbitHole(p, 6.2, -1.6, 7.8, 4.0, { door: T.ROOF_R, chimney: true, wins: [-1, 1] });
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
  const mode = (v ?? Math.floor(p.rng() * 3)) % 3;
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
  } else if (mode === 1) { // Großer gestaffelter Hang-Bau mit kleinem Schuppen & Trockenmauer
    ownSmial(p, -1.6, -0.2, 13.8, 4.9, d1, { chimney: true, smoke: true, wins: [-1, 1], lit: true, hillTone: T.GRASS });
    ownSmial(p, 8.2, 1.8, 8.0, 3.1, d2, { chimney: false, wins: [-1], shift: -1 });
    for (let i = 0; i < 6; i++) shape(p, 2, i % 2 ? T.STONE : T.STONE_L, oval(-10.2 + i * 1.35, 1.8 + Math.sin(i * 0.6) * 0.35, 0.72, 0.4, 6), 0.1);
    nature(p, "tree_leaf_2", -10.4, -0.2, 3.8, 5.0);
  } else { // Drei kleine versetzte Erdhöhlen um einen schmalen Hofplatz
    path(p, [[-11, 2.6], [-2, 1.9], [4, 2.5], [11.5, 1.4]], 0.7, 0.9, T.EARTH);
    ownSmial(p, -6.8, -0.1, 9.2, 3.6, d2, { chimney: true, wins: [1], lit: true });
    ownSmial(p, 1.8, -0.6, 8.6, 3.4, d1, { chimney: true, smoke: true, wins: [-1] });
    ownSmial(p, 7.6, 2.0, 7.4, 2.8, T.DOOR, { wins: [-1], lit: true });
    fence(p, -4.2, 1.0, 2.4, 0.8);
    nature(p, "bush_1", -11.4, 1.2, 2.6, 2.1);
  }
}

/** Eigene Arnor-Ruine (3 echte Umrisse, KEINE Zinnen!): großer offener gebrochener Spitzbogen + schräge Abbruchkante. */
function smallArnorRuin(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 3)) % 3;
  tufts(p, 0, 1.4, 12.2, 2.8, T.LEAF_D);
  // Eingesunkenes Nordreich-Pflaster (Leitmotiv)
  for (let i = 0; i < 6; i++) {
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, oval(-7.2 + i * 2.8 + (p.rng() - 0.5) * 0.9, 1.2 + (p.rng() - 0.5) * 0.8, 0.92, 0.3, 6), 0.1);
  }
  if (mode === 0) { // Großer, offener, gebrochener Spitzbogen mit schräg abfallender Mauer
    p.group();
    // Linker Pfeiler & schräg wegbrechender Mauerflügel
    shape(p, 0, T.STONE_L, [[-10.2, 1.0], [-9.4, -2.4], [-6.8, -4.6], [-4.8, -8.2], [-2.6, -9.2], [-2.8, -4.4], [-4.2, -1.8], [-4.4, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[-4.8, -8.2], [-2.6, -9.2], [-2.8, -4.4], [-4.2, -1.8], [-4.4, 1.0], [-5.3, 1.0]]);
    // Rechter Pfeiler mit offener Spitze (Landschaft scheint durch den Bogen!)
    shape(p, 0, T.STONE, [[3.6, 1.0], [3.4, -2.6], [1.8, -5.8], [0.4, -8.0], [2.4, -8.6], [4.8, -5.2], [6.4, -2.8], [8.8, -1.2], [9.2, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[2.4, -8.6], [4.8, -5.2], [6.4, -2.8], [8.8, -1.2], [9.2, 1.0], [4.6, 1.0]]);
    // Oberer Bogenansatz links (gerissen, nicht geschlossen — zeigt echte Ruine)
    shape(p, 1, T.STONE_L, [[-2.8, -9.2], [-0.8, -10.8], [0.3, -9.6], [-1.0, -8.4], [-2.8, -7.8]], 0.16);
    p.add(3, T.MOSS, oval(-5.4, -2.6, 1.0, 0.55, 6));
    p.add(3, T.MOSS, oval(5.4, -1.2, 0.9, 0.45, 6));
    for (const [ax, ay] of [[-7.2, -1.8], [-5.2, -5.4], [3.9, -4.0]]) line(p, 3, T.HATCH, [[ax, ay], [ax + 0.9, ay + 0.2]], 0.12);
    rubble(p, 0.4, 1.3, 4.2, 6, MAT.stone);
  } else if (mode === 1) { // Zwei verwitterte Torpfeiler mit fehlendem Sturz & schrägem Mauerstumpf
    p.group();
    shape(p, 0, T.STONE_L, [[-6.8, 1.0], [-6.6, -7.6], [-5.2, -9.4], [-3.8, -7.4], [-3.6, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[-5.0, -9.0], [-3.8, -7.4], [-3.6, 1.0], [-4.8, 1.0]]);
    shape(p, 0, T.STONE, [[3.8, 1.0], [4.0, -5.8], [5.4, -6.8], [6.6, -4.8], [8.6, -2.2], [9.2, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[5.4, -6.8], [6.6, -4.8], [8.6, -2.2], [9.2, 1.0], [5.4, 1.0]]);
    // Gestürzte Säulentrommel schräg im Gras zwischen den Pfeilern
    shape(p, 1, T.STONE_L, [[-1.6, 1.0], [1.6, 0.3], [1.9, 1.5], [-1.3, 2.1]], 0.16);
    p.add(2, T.STONE, oval(-1.45, 1.55, 0.34, 0.56, 8));
    p.add(3, T.MOSS, oval(-5.8, -1.6, 0.85, 0.5, 6));
    rubble(p, -0.5, 1.4, 6.2, 6, MAT.stone);
  } else { // Hang-Apsis mit offenem rundem Restbogen & gestürztem Schlussstein
    p.group();
    shape(p, 0, T.STONE_L, [[-9.6, 1.0], [-8.8, -5.4], [-5.4, -8.8], [-2.2, -7.4], [-0.4, -4.2], [-2.4, -4.0], [-3.8, -6.4], [-5.6, -6.6], [-6.6, -3.6], [-6.8, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[-5.4, -8.8], [-2.2, -7.4], [-0.4, -4.2], [-2.4, -4.0], [-3.8, -6.4]]);
    shape(p, 0, T.STONE, [[3.0, 1.0], [3.6, -2.8], [6.2, -4.2], [8.8, -2.0], [9.6, 1.0]], 0.18);
    p.add(3, T.MOSS, oval(-7.6, -2.0, 0.9, 0.6, 6));
    p.add(3, T.MOSS, oval(6.2, -1.6, 0.9, 0.48, 6));
    rubble(p, 0.8, 1.4, 5.4, 7, MAT.stone);
  }
  nature(p, "bush_1", -9.8, 1.2, 2.5, 2.0);
}

/** Eigene Fassungen namenloser Dörfer und Ruinen im Bereich Eriador (Stilrunde). */
export const SMALL = {
  village_shire: smallShireVillage,
  ruin_arnor: smallArnorRuin,
};

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_hobbiton: { draw: hobbiton, scale: 1.1, up: 18, down: 9 },
  landmark_bree: { draw: bree, scale: 0.95, up: 14, down: 9 },
  landmark_rivendell: { draw: rivendell, scale: 1.05, up: 26, down: 9 },
  landmark_weathertop: { draw: weathertop, scale: 0.85, up: 23, down: 6 },
  landmark_annuminas: { draw: (p) => ruinedCity(p, { dome: true, lake: true }), scale: 0.75, up: 13, down: 9 },
  landmark_fornost: { draw: (p) => ruinedCity(p, { keep: true }), scale: 0.75, up: 15, down: 7 },
  landmark_tharbad: { draw: (p) => ruinedCity(p, { river: true, walls: false }), scale: 0.75, up: 10, down: 9 },
  landmark_ost_edhil: { draw: (p) => ruinedCity(p, { elven: true }), scale: 0.75, up: 11, down: 7 },
  landmark_carn_dum: { draw: carnDum, scale: 0.85, up: 24, down: 6 },
  landmark_grey_havens: { draw: greyHavens, scale: 0.85, up: 19, down: 9 },
  landmark_elostirion: { draw: elostirion, scale: 0.75, up: 28, down: 6 },
  landmark_stone_trolls: { draw: stoneTrolls, scale: 0.55, up: 14, down: 7 },
  // Eigene Zeichnungen für bisherige Standard-Orte:
  Forlond: { draw: forlond, scale: 0.7, up: 17, down: 8 },
  "Harlond (Lindon)": { draw: harlondLindon, scale: 0.7, up: 17, down: 8 },
  "Michel Delving": { draw: michelDelving, scale: 0.62, up: 11, down: 6 },
  Bywater: { draw: bywater, scale: 0.6, up: 10, down: 7 },
  Bucklebury: { draw: bucklebury, scale: 0.62, up: 11, down: 6 },
  "Brandywine Bridge": { draw: brandywineBridge, scale: 0.66, up: 9, down: 7 },
  "Last Bridge": { draw: lastBridge, scale: 0.6, up: 8, down: 6 },
};
