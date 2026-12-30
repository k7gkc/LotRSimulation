/**
 * Schiffe im offenen Wasser (hires_ships.js). Sie gehören zu den Häfen, liegen aber davor auf der See oder
 * im Strom und nicht mehr in der Zeichnung der Stadt. Orte und Ufer: shore.js.
 */

import { chaikin, hashXY, placeFx, TONE as T } from "./hires_art.js";
import { line, Pen, shape } from "./hires_kit.js";
import { layDown } from "./hires_space.js";

/** [x, y, Bauart, Größe, Richtung: 1 fährt nach rechts, -1 nach links] in Daten-Pixeln. */
export const SHIPS = [
  // Korsaren: westlich von Umbar in der Bucht und auf dem Weg hinaus
  [3738, 2661, "corsair", 0.6, -1], [3716, 2652, "corsair", 0.72, -1], [3697, 2667, "corsair", 0.62, 1], [3664, 2656, "corsair", 0.78, -1], [3622, 2668, "corsair", 0.7, -1],
  // Gondor: vor Dol Amroth, im Anduin und an seinen Mündungen
  [3578, 2068, "gondor", 0.72, -1], [3546, 2064, "gondor", 0.62, 1], [4059, 2060, "barge", 0.48, 1], [4015, 2081, "gondor", 0.42, -1], [3975, 2091, "barge", 0.5, -1], [3958, 2099, "gondor", 0.45, -1], [3806, 2087, "barge", 0.46, -1],
  // Lindon: Golf von Lhûn und die beiden Häfen
  [2688, 1075, "elven", 0.6, -1], [2492, 1050, "elven", 0.6, 1], [2572, 1100, "elven", 0.5, -1], [2486, 1040, "elven", 0.42, 1], [2595, 1134, "elven", 0.4, 1],
];

/** Kielwasser und Schaum am Rumpf. */
function wake(p, x0, x1, y) {
  p.group();
  for (const [a, b, dy] of [[x0 - 3.2, x0 + 1, 0.2], [x0 + 1.5, x1 - 1, 0.55], [x1 - 0.5, x1 + 1.6, 0.1], [x0 - 5, x0 - 2, 0.8]]) line(p, 0, T.FOAM, [[a, y + dy], [(a + b) / 2, y + dy - 0.12], [b, y + dy + 0.05]], 0.26, 0.07);
}

/** Korsaren: lange, flache Ruderkriegsschiffe mit Rammsporn und zwei dunklen Lateinersegeln. */
function corsair(p) {
  p.group();
  for (let i = 0; i < 11; i++) line(p, 0, T.BARK, [[-5.2 + i, -0.7], [-6.1 + i, 0.75]], 0.13, 0.2);
  shape(p, 1, T.BARK_D, chaikin([[-8.6, -2.9], [-7.6, -1.5], [-5.6, -1.2], [5.6, -1.1], [7.4, -0.5], [9.6, -0.1], [7, 0.4], [-5.6, 0.5], [-7.6, -0.4]], 1), 0.22);
  line(p, 3, T.ROOF_RD, [[-7.2, -1], [6.4, -0.6]], 0.26);
  p.group();
  for (const [x, h, k] of [[-2.6, 8.4, 1], [3.4, 7, 0.82]]) {
    line(p, 0, T.BARK_D, [[x, -1], [x, -h]], 0.3, 0.2);
    line(p, 1, T.BARK, [[x + 4 * k, -h * 0.42], [x - 4.2 * k, -h - 1.2 * k]], 0.22, 0.12);
    shape(p, 2, T.TOWER_D, chaikin([[x + 3.9 * k, -h * 0.42], [x - 4 * k, -h - 1 * k], [x - 4.3 * k, -h * 0.5], [x - 3.2 * k, -1.9], [x, -2.3]], 1), 0.16);
    p.add(4, T.TOWER_M, [[x - 3.6 * k, -h - 0.6 * k], [x - 3.8 * k, -h * 0.5], [x - 3 * k, -2.4], [x - 1.8 * k, -2.6], [x - 2.4 * k, -h * 0.6]]);
  }
  wake(p, -7, 7.4, 0.5);
}

/** Gondor: hochbordiges Seeschiff mit einem Rahsegel, darauf der Weiße Baum nur als blasse Zeichnung. */
function gondor(p) {
  p.group();
  shape(p, 0, T.BARK, chaikin([[-6.6, -3.4], [-5.8, -1], [-4, 0.5], [3.6, 0.5], [5.6, -0.8], [7, -3.3], [5, -2], [-4.4, -1.9]], 1), 0.24);
  p.add(2, T.BARK_D, [[-5.4, -0.7], [-4, 0.4], [3.6, 0.4], [5.2, -0.8]]);
  for (const y of [-1.3, -0.7]) line(p, 3, T.BARK_D, [[-5.4, y - 0.1], [0, y + 0.15], [5.6, y - 0.1]], 0.1);
  p.group();
  line(p, 0, T.BARK_D, [[0.2, -1.8], [0.2, -11.4]], 0.34, 0.2);
  for (const x of [-5.4, 5.8]) line(p, 0, T.INK, [[0.2, -11], [x, -2.4]], 0.09, 0.05);
  shape(p, 1, T.WHITE_D, chaikin([[-3.6, -9.8], [4, -9.8], [4.7, -6.4], [3.9, -3], [-3.2, -3], [-2.5, -6.4]], 1), 0.18);
  p.add(3, T.WHITE, chaikin([[-3.3, -9.6], [1.2, -9.6], [2, -6.4], [1.2, -3.2], [-2.9, -3.2], [-2.2, -6.4]], 1));
  line(p, 4, T.HATCH, [[0.9, -4.2], [0.8, -7]], 0.24, 0.14);
  for (const s of [-1, 1]) line(p, 4, T.HATCH, [[0.8, -6], [0.8 + s * 0.8, -7], [0.8 + s * 1.2, -8]], 0.16, 0.06);
  line(p, 5, T.BARK, [[-3.9, -9.9], [4.3, -9.9]], 0.24);
  wake(p, -5, 5.6, 0.5);
}

/** Flusskahn: flacher Rumpf, Ladung unter Planen, kurzes braunes Segel. */
function barge(p) {
  p.group();
  shape(p, 0, T.BARK_L, [[-6.4, -1.5], [-5.4, 0.3], [5, 0.3], [6.6, -1.7], [5.2, -1.1], [-5.4, -1]], 0.2);
  p.add(2, T.BARK_D, [[-5.8, -0.4], [-5.4, 0.2], [5, 0.2], [5.7, -0.5]]);
  for (const x of [-3.4, 3.4]) shape(p, 2, T.SAND_D, chaikin([[x - 1.6, -1.1], [x - 1.2, -2.3], [x + 1.1, -2.4], [x + 1.6, -1.1]], 1), 0.16);
  p.group();
  line(p, 0, T.BARK_D, [[0, -1], [0, -7.4]], 0.26, 0.16);
  shape(p, 1, T.SAND, chaikin([[-2.4, -6.8], [2.5, -6.8], [3, -4.6], [2.4, -2.6], [-2.1, -2.6], [-1.6, -4.6]], 1), 0.15);
  p.add(3, T.SAND_D, [[1, -6.7], [2.4, -6.7], [2.9, -4.6], [2.3, -2.7], [1.1, -2.7], [1.7, -4.6]]);
  wake(p, -5, 5, 0.3);
}

/** Elben: schmaler grauer Rumpf, hoher Steven, ein geschwungenes Segel. */
function elven(p) {
  p.group();
  shape(p, 0, T.STONE_L, chaikin([[-7.4, -3], [-6.4, -0.8], [-4, 0.4], [4, 0.4], [6.4, -1.2], [7.4, -4.4], [6.6, -5.6], [6, -3], [4, -1.4], [-4.4, -1.2], [-6.4, -2]], 1), 0.2);
  p.add(2, T.STONE, [[-5.6, -0.4], [-4, 0.3], [4, 0.3], [6, -1], [4, -0.5], [-4, -0.4]]);
  p.group();
  line(p, 0, T.BARK_D, [[-0.4, -1.2], [-0.4, -11]], 0.24, 0.12);
  shape(p, 1, T.WHITE, chaikin([[-0.2, -10.6], [3.4, -7.4], [4.4, -3.4], [3.6, -2], [-0.2, -2.2], [0.9, -6]], 1), 0.15);
  p.add(3, T.WHITE_D, chaikin([[1.8, -8.6], [3.3, -7.2], [4.2, -3.4], [3.5, -2.2], [1.9, -2.3], [2.6, -5.6]], 1));
  wake(p, -5.4, 5.8, 0.4);
}

const DRAW = { corsair, gondor, barge, elven };

function buildShip(o, out) {
  const p = new Pen(o.seed);
  DRAW[o.kind](p);
  const items = p.result().map((i) => ({ ...i, polys: i.polys.map((r) => r.map(([x, y]) => [x * o.dir, y])) }));
  layDown(items, out, (sk) => o.sort * 1024 + sk, o.x, o.y, o.scale, placeFx);
}

export const shipObjects = () => SHIPS.map(([x, y, kind, scale, dir]) => ({ x, y, kind, scale, dir, seed: hashXY(x, y, 0x5419), sprite: "schiff", tier: 0, sort: Math.round(20000 + y), draw: buildShip }));
