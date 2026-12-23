/** Eigene Zeichnungen für die Städte in Lamedon und am Gilrain. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { house, line, merlons, oval, rect, shape, smoke, tufts, water, MAT, ROOF } from "../../hires_kit.js";
import { folk, oldStone, steed } from "./figures.js";
import { stoneHouse } from "./villages.js";

const GREY = [T.STONE_L, T.STONE, T.STONE]; // Häuser der Städte: Bruchstein statt Kalkweiß
const SLATE = { l: T.STONE, d: T.ROCK_D };

/** Gedrungener Wehrturm: Gurtgesimse, Rundbogenfenster, flaches Dach mit Zinnen. */
function hall(p, x, y, h) {
  p.group();
  shape(p, 0, T.STONE_L, [[x - 2.4, y], [x - 2, y - h], [x + 2, y - h], [x + 2.4, y]], 0.16);
  p.add(2, T.STONE, [[x + 0.6, y - h], [x + 2, y - h], [x + 2.4, y], [x + 0.9, y]]);
  for (const f of [0.34, 0.68]) line(p, 3, T.HATCH, [[x - 2.3, y - h * f], [x + 2.3, y - h * f]], 0.16);
  for (const f of [0.5, 0.82]) p.add(4, T.INK, [[x - 0.6, y - h * f + 0.7], [x - 0.6, y - h * f - 0.3], [x - 0.3, y - h * f - 0.7], [x, y - h * f - 0.3], [x, y - h * f + 0.7]]);
  p.group(); shape(p, 0, T.STONE_L, rect(x - 2.7, y - h - 1.1, x + 2.7, y - h), 0.14); p.add(2, T.STONE, rect(x + 0.7, y - h - 1.1, x + 2.7, y - h));
  merlons(p, 3, MAT.stone, x - 2.7, x + 2.7, y - h - 1.1, 0.85);
}

const arc = (rx, ry, y, from, to, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * rx, y + Math.sin(a) * ry]; });

function calembel(p) { // die grüne Einfriedung: eine ovale Mauer um Gärten und Häuser
  tufts(p, 0, 2, 17, 5);
  line(p, 0, T.STONE, arc(16, 6.4, -2, Math.PI, Math.PI * 2), 1.4);
  p.add(1, T.GRASS_L, oval(0, -2, 14.6, 5.4, 30));
  house(p, -2.6, -5.4, 4.8, 2.4, MAT.stone, SLATE, { rh: 1.8, win: 1, door: false, gable: false });
  for (const [x, y, w, h] of [[-9, -4, 5, 3.2], [8.6, -3.6, 5.4, 3.4], [-7, 0.2, 4.4, 2.6]]) stoneHouse(p, x, y, w, h, GREY);
  house(p, 6, 1, 4.6, 2.2, MAT.stone, ROOF.thatch, { rh: 1.9, win: 1, door: true, gable: true });
  hall(p, 2.4, -1.6, 9);
  p.group(); for (let i = 0; i < 14; i++) p.add(0, i % 2 ? T.LEAF_M : T.LEAF_D, oval(-12 + p.rng() * 24, -1 + p.rng() * 4, 0.9, 0.8, 9));
  line(p, 2, T.STONE_L, arc(16, 6.4, -2, 0.12, Math.PI - 0.12), 2);
  for (let a = 0.2; a < Math.PI - 0.1; a += 0.17) p.add(3, T.STONE_L, rect(Math.cos(a) * 16 - 0.4, -2 + Math.sin(a) * 6.4 - 1.9, Math.cos(a) * 16 + 0.4, -2 + Math.sin(a) * 6.4 - 0.9));
  p.group(); p.add(0, T.BARK_D, [[-1.4, 4.4], [-1.4, 2.4], [0, 1.4], [1.4, 2.4], [1.4, 4.4]]);
  line(p, 1, T.EARTH, chaikin([[0, 4.4], [-1, 6], [1, 8]], 2, false), 1.4, 1.1);
  oldStone(p, 13, 6, 1.1);
}

function ethring(p) { // die Stadt an der Furt: Trittsteine im Ring, Häuser auf beiden Ufern
  water(p, chaikin([[-5, -10], [3, -10], [6, -3], [4, 3], [7, 8], [-3, 8], [-5, 2], [-3, -3]], 2), 0, -1, 4, 7);
  tufts(p, -11, 1, 7, 5); tufts(p, 12, 1, 6, 5);
  for (const [x, y, w, h] of [[-12, -4.6, 5, 3.4], [-13, 3.6, 4, 2.4], [11, -4, 5.4, 3.2]]) stoneHouse(p, x, y, w, h, GREY);
  house(p, -8.4, 0, 4.6, 2.2, MAT.stone, ROOF.thatch, { rh: 1.9, win: 1, gable: false });
  house(p, 13.6, 1.4, 4.2, 2, MAT.stone, SLATE, { rh: 1.7, win: 1, gable: true });
  hall(p, -5.8, -3, 7.4);
  p.group();
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; shape(p, 0, T.STONE_L, oval(0.6 + Math.cos(a) * 4.6, 1.6 + Math.sin(a) * 2, 0.9, 0.55, 9), 0.1); }
  folk(p, 2.4, 0.4, 0.9, T.LEAF_D, { spear: 4.4, helm: T.STONE_L });
  steed(p, 8.4, 6, 0.75, -1, T.BARK_L, { graze: true });
  oldStone(p, -9, 7, 1.1, -0.3);
}

function linhir(p) { // Flussstadt am Gilrain: Kai, Lagerhäuser, Kähne
  water(p, chaikin([[-18, 0], [-6, -1.4], [8, -1], [18, 1], [14, 7], [-2, 8.6], [-16, 6]], 2), 0, 3.6, 14, 3.6);
  tufts(p, 0, -1, 16, 2);
  for (const [x, y, w, h] of [[-12, -3.6, 5.4, 4], [6.4, -3.8, 6, 4.2]]) stoneHouse(p, x, y, w, h, GREY);
  house(p, -5.6, -4.4, 5, 2.8, MAT.stone, SLATE, { rh: 2, win: 2, door: false, gable: false });
  house(p, 12.6, -2.6, 4.4, 2.4, MAT.stone, ROOF.wood, { rh: 2, win: 1, gable: true });
  hall(p, 0.4, -3, 8.6);
  p.group(); shape(p, 0, T.STONE, [[-15, -1.6], [15, -1.6], [15.4, 0.8], [-15.4, 0.8]], 0.16);
  for (let x = -14; x < 15; x += 2.4) line(p, 2, T.HATCH, [[x, -1.4], [x, 0.6]], 0.12);
  const barge = (x, y, s, sail) => {
    p.group();
    shape(p, 0, T.BARK, chaikin([[x - 3.4 * s, y - 0.6], [x - 2.4 * s, y + 0.9], [x + 2.6 * s, y + 0.9], [x + 4 * s, y - 1], [x + 2 * s, y - 0.3]], 1), 0.14);
    line(p, 2, T.BARK_D, [[x, y], [x, y - 6 * Math.abs(s)]], 0.22);
    if (sail) shape(p, 3, T.WHITE_D, [[x + 0.2, y - 5.8 * Math.abs(s)], [x + 3 * s, y - 2], [x + 0.2, y - 1.4]], 0.1);
  };
  barge(-9, 3, 1, true); barge(3, 4.6, -1.1, false); barge(11, 3.4, 0.8, true);
  smoke(p, -4.4, -9, 0.6);
  oldStone(p, -17, -2, 1);
}

export const TOWNS = {
  "Calembel": { draw: calembel, scale: 0.62, up: 14, down: 6 },
  "Ethring": { draw: ethring, scale: 0.62, up: 14, down: 6 },
  "Linhir": { draw: linhir, scale: 0.62, up: 14, down: 6 },
};
