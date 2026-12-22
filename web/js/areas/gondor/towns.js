/** Eigene Zeichnungen für die Städte in Lamedon und am Gilrain. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, rect, shape, smoke, tufts, water } from "../../hires_kit.js";
import { folk, oldStone, steed } from "./figures.js";
import { stoneHouse } from "./villages.js";

function hall(p, x, y, h) { // Turm mit offenem Umgang und Schieferhaube
  p.group();
  shape(p, 0, T.WHITE, [[x - 2, y], [x - 1.7, y - h], [x + 1.7, y - h], [x + 2, y]], 0.16);
  p.add(2, T.WHITE_D, rect(x + 0.5, y - h, x + 1.7, y));
  shape(p, 3, T.STONE_L, rect(x - 2.5, y - h - 0.7, x + 2.5, y - h), 0.14);
  for (const a of [-2.2, -0.75, 0.75, 2.2]) line(p, 5, T.STONE_L, [[x + a, y - h - 0.7], [x + a, y - h - 2.6]], 0.34);
  shape(p, 6, T.ROOF_B, [[x - 2.8, y - h - 2.5], [x, y - h - 6], [x + 2.8, y - h - 2.5]], 0.14);
  for (const a of [3, 6]) p.add(7, T.INK, rect(x - 0.25, y - a - 0.6, x + 0.25, y - a + 0.6));
}

const arc = (rx, ry, y, from, to, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * rx, y + Math.sin(a) * ry]; });

function calembel(p) { // die grüne Einfriedung: eine ovale Mauer um Gärten und Häuser
  tufts(p, 0, 2, 17, 5);
  line(p, 0, T.WHITE_D, arc(16, 6.4, -2, Math.PI, Math.PI * 2), 1.4);
  p.add(1, T.GRASS_L, oval(0, -2, 14.6, 5.4, 30));
  for (const [x, y, w, h] of [[-9, -4, 5, 3.2], [-2.6, -5.4, 4.6, 3], [8.6, -3.6, 5.4, 3.4], [-7, 0.2, 4.4, 2.6], [6, 1, 4.6, 2.8]]) stoneHouse(p, x, y, w, h);
  hall(p, 2.4, -1.6, 9);
  p.group(); for (let i = 0; i < 14; i++) p.add(0, i % 2 ? T.LEAF_M : T.LEAF_D, oval(-12 + p.rng() * 24, -1 + p.rng() * 4, 0.9, 0.8, 9));
  line(p, 2, T.WHITE, arc(16, 6.4, -2, 0.12, Math.PI - 0.12), 2);
  for (let a = 0.2; a < Math.PI - 0.1; a += 0.17) p.add(3, T.WHITE, rect(Math.cos(a) * 16 - 0.4, -2 + Math.sin(a) * 6.4 - 1.9, Math.cos(a) * 16 + 0.4, -2 + Math.sin(a) * 6.4 - 0.9));
  p.group(); p.add(0, T.BARK_D, [[-1.4, 4.4], [-1.4, 2.4], [0, 1.4], [1.4, 2.4], [1.4, 4.4]]);
  line(p, 1, T.EARTH, chaikin([[0, 4.4], [-1, 6], [1, 8]], 2, false), 1.4, 1.1);
  oldStone(p, 13, 6, 1.1);
}

function ethring(p) { // die Stadt an der Furt: Trittsteine im Ring, Häuser auf beiden Ufern
  water(p, chaikin([[-5, -10], [3, -10], [6, -3], [4, 3], [7, 8], [-3, 8], [-5, 2], [-3, -3]], 2), 0, -1, 4, 7);
  tufts(p, -11, 1, 7, 5); tufts(p, 12, 1, 6, 5);
  for (const [x, y, w, h] of [[-12, -4.6, 5, 3.4], [-8.4, 0, 4.6, 2.8], [-13, 3.6, 4, 2.4], [11, -4, 5.4, 3.2], [13.6, 1.4, 4.2, 2.6]]) stoneHouse(p, x, y, w, h);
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
  for (const [x, y, w, h] of [[-12, -3.6, 5.4, 4], [-5.6, -4.4, 5, 3.4], [6.4, -3.8, 6, 4.2], [12.6, -2.6, 4.4, 3]]) stoneHouse(p, x, y, w, h);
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
