/** Zeichnungen für den Westen Gondors: Anfalas, Pinnath Gelin, Andrast und das Tal des Morthond. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { cliff, line, oval, path, rect, rubble, ROCK_OF, shape, smoke, soil, tufts, water } from "../../hires_kit.js";
import { flame } from "./draw_gondor.js";
import { folk, oldStone, rider, steed } from "./figures.js";

/** Bogen vor der Brust oder über der Schulter. */
function bow(p, x, y, k, side = -1) {
  line(p, 6, T.BARK_L, chaikin([[x, y - 4.2 * k], [x + side * 0.9 * k, y - 2.2 * k], [x, y - 0.3 * k]], 2, false), 0.24);
  line(p, 6, T.INK, [[x, y - 4.2 * k], [x, y - 0.3 * k]], 0.07);
}

/** Hirtenhund von der Seite. */
function dog(p, x, y, k) {
  p.group();
  for (const d of [-0.7, -0.4, 0.5, 0.8]) line(p, 0, T.BARK_D, [[x + d * k, y - 0.7 * k], [x + d * k * 1.05, y]], 0.2);
  shape(p, 1, T.BARK, chaikin([[x - 1 * k, y - 1.1 * k], [x + 0.2 * k, y - 1.3 * k], [x + 0.9 * k, y - 1.5 * k], [x + 1.6 * k, y - 1.3 * k], [x + 1.1 * k, y - 0.9 * k], [x + 0.5 * k, y - 0.6 * k], [x - 0.8 * k, y - 0.6 * k]], 1), 0.09);
  line(p, 2, T.BARK, [[x - 0.95 * k, y - 1.05 * k], [x - 1.6 * k, y - 1.6 * k]], 0.2, 0.05);
}

/** Jäger und Hirten aus Anfalas: ein lockerer Zug nach Osten, ungleich gerüstet, mit Packpony und Hund. */
export function anfalasMarch(p) {
  path(p, [[-17, 2.6], [-6, 1.2], [4, 1.8], [17, 0.6]], 2.4, 2.4, T.SAND);
  tufts(p, -2, -1.4, 16, 1.6);
  folk(p, -14.6, 1, 0.9, T.BARK_L, { hood: T.BARK, lean: 0.8 }); line(p, 7, T.BARK_D, [[-13.8, 1], [-13.2, -3.8]], 0.2); // Hirtenstab
  dog(p, -11.6, 2.6, 0.95);
  steed(p, -8, 0.6, 0.74, 1, T.BARK_L, { mane: T.BARK_D });
  p.group(); shape(p, 0, T.SAND, blob(-8.6, -2.6, 1.3, 0.9, 9, p.rng, 0.15), 0.14); line(p, 2, T.BARK_D, [[-9.6, -2.4], [-7.6, -2.7]], 0.14); // Traglast
  folk(p, -4.6, 1.8, 0.92, T.THATCH_D, { lean: 0.9 }); bow(p, -5.7, 1.8, 0.9);
  folk(p, -1.2, 0.4, 0.86, T.STONE, { hood: T.STONE_L, lean: 1 }); line(p, 7, T.BARK_D, [[-2, -1.6], [0.2, -3.9]], 0.26); p.add(8, T.SAND, oval(0.4, -4.1, 0.55, 0.5, 8)); // Bündel am Stock
  folk(p, 2.6, 2, 0.94, T.BARK, { hood: T.THATCH_D, lean: 0.8 }); bow(p, 1.5, 2, 0.92);
  folk(p, 6, 0.6, 0.9, T.LEAF_D, { lean: 0.7, spear: 4.6 });
  folk(p, 9.6, 1.6, 0.98, T.ROOF_B, { spear: 5.4, shield: T.ROOF_BD, helm: T.STONE_L }); // Golasgils Haus
  folk(p, 12.8, 0.6, 0.98, T.ROOF_B, { spear: 5.4, shield: T.ROOF_BD, helm: T.STONE_L });
}

/** Hirluins Schar: alle in Grün, voran der Fürst zu Pferd mit grünem Banner. */
export function greenCompany(p) {
  path(p, [[-15, 2.4], [-4, 1], [6, 1.8], [15, 0.8]], 2.4, 2.4, T.SAND);
  const green = [T.PINE_M, T.LEAF_D]; // dunkler als die Wiese, sonst verschwinden sie
  [[-13, -0.4], [-9.8, 1.6], [-7, -0.8], [-3.8, 1.2], [-1, -1], [2.2, 1.4]].forEach(([x, y], i) => folk(p, x, y, 0.92, green[i % 2], { spear: 5.2, hood: green[(i + 1) % 2], lean: 0.6 }));
  p.group(); // das grüne Banner
  line(p, 0, T.BARK_D, [[7.6, -1], [7.6, -12]], 0.36);
  shape(p, 1, T.LEAF_M, [[7.5, -12], [1.6, -11.6], [3.2, -9.9], [1.6, -8.2], [7.5, -8]], 0.2);
  p.add(3, T.WHITE, chaikin([[3.4, -10.2], [4.6, -10.9], [5.8, -10.2], [6.8, -10.6], [6.4, -9.4], [5, -9], [4, -9.4]], 1)); // grüne Hügel im Banner
  rider(p, 8.6, 0.6, 1.08, 1, T.WHITE_D, T.PINE_M, { hair: T.GOLD, helm: T.GOLD_D });
  tufts(p, 0, 2.4, 13, 1.4);
}

/** Bogenschützen vom Morthond üben auf Strohscheiben. */
export function archers(p) {
  soil(p, 0, 0.6, 14, 3.4, T.GRASS_L);
  const shooter = (x, y) => { // gespannter Bogen, Pfeil zur Scheibe
    folk(p, x, y, 1, T.TOWER_M, { hood: T.ROCK_M });
    line(p, 6, T.BARK_D, [[x + 0.1, y - 3], [x + 2, y - 3.05]], 0.3);
    line(p, 7, T.BARK_L, chaikin([[x + 1.5, y - 5.2], [x + 2.5, y - 3.05], [x + 1.5, y - 0.9]], 2, false), 0.3);
    line(p, 7, T.INK, [[x + 1.5, y - 5.2], [x + 0.1, y - 3.05], [x + 1.5, y - 0.9]], 0.08);
    line(p, 8, T.INK, [[x + 0.1, y - 3.05], [x + 3.1, y - 3.1]], 0.11);
  };
  shooter(-11.6, -0.4); shooter(-8.6, 1.4); shooter(-5.4, 3);
  const target = (x, y, k) => {
    p.group();
    for (const d of [-1, 1]) line(p, 0, T.BARK_D, [[x + d * 1.4 * k, y], [x, y - 3.4 * k]], 0.34);
    shape(p, 1, T.THATCH, oval(x, y - 3 * k, 2 * k, 2.2 * k, 16), 0.18);
    p.add(3, T.THATCH_D, oval(x, y - 3 * k, 1.4 * k, 1.54 * k, 14)); p.add(4, T.SAND, oval(x, y - 3 * k, 0.9 * k, 1 * k, 12)); p.add(5, T.BARK_D, oval(x, y - 3 * k, 0.34 * k, 0.38 * k, 8)); // gewickeltes Stroh
    for (const [a, b] of [[-0.3, -0.5], [0.6, 0.4]]) { line(p, 6, T.BARK_D, [[x + a * k, y - 3 * k + b * k], [x + a * k - 2 * k, y - 3 * k + b * k - 0.3]], 0.16); line(p, 7, T.WHITE_D, [[x + a * k - 2.3 * k, y - 3 * k + b * k - 0.7], [x + a * k - 1.8 * k, y - 3 * k + b * k - 0.28], [x + a * k - 2.3 * k, y - 3 * k + b * k + 0.12]], 0.14); }
  };
  target(7.4, 0, 1); target(11.6, 2.8, 0.85);
  tufts(p, 0, 2, 12, 2);
}

/** Feuer der Küstenwache: ein gedrungener Steinturm auf der Klippe, oben brennt der Korb. */
export function coastBeacon(p) {
  cliff(p, [[-9, 1.6], [-7.4, -2.8], [-4, -4.2], [2.6, -3.8], [6, -1.6], [7.4, 1.8]], 2);
  p.group();
  shape(p, 0, T.STONE_L, [[-3.6, -3], [-2.8, -10.6], [2.2, -10.6], [3, -3]], 0.2);
  p.add(2, T.STONE, [[0.6, -10.6], [2.2, -10.6], [3, -3], [1.1, -3]]);
  for (let i = 0; i < 6; i++) line(p, 3, T.HATCH, [[-2.8 + (i % 2) * 1.2, -4 - i * 1.15], [-1.4 + (i % 2) * 1.2, -4 - i * 1.15]], 0.11);
  p.add(4, T.INK, [[-0.9, -3], [-0.9, -4.6], [-0.3, -5.3], [0.3, -4.6], [0.3, -3]]);
  p.group(); shape(p, 0, T.WHITE_D, rect(-3.5, -11.8, 2.9, -10.6), 0.2);
  p.group(); // Feuerkorb mit Flammen und Rauch
  shape(p, 0, T.TOWER_D, [[-1.8, -11.8], [-2.2, -13.2], [1.6, -13.2], [1.2, -11.8]], 0.16);
  flame(p, -1, -12.9, 1.5); flame(p, 0.4, -12.9, 1.9);
  smoke(p, 0.6, -17.4, 0.85);
  folk(p, -5.4, -2.8, 0.85, T.ROOF_B, { spear: 5, helm: T.STONE_L });
  p.group(); for (let i = 0; i < 5; i++) line(p, 0, T.BARK_D, [[3.8 + i * 0.5, -2.6 + i * 0.5], [6 + i * 0.3, -3 + i * 0.6]], 0.45); // Holzvorrat
  for (const [x, y] of [[-10, -9], [7.4, -12.4]]) line(p, 1, T.WHITE, [[x - 1, y - 0.3], [x, y + 0.2], [x + 1, y - 0.3]], 0.26, 0.1);
  tufts(p, 0, 2, 8, 1.2);
}

/** Zwei Fischer ziehen das Netz an Land, daneben der Korb mit dem Fang. */
export function netHaul(p) {
  soil(p, 0, 0.8, 13, 3.8, T.SAND);
  p.group(); // das Netz im Sand, prall mit Fischen
  const bag = oval(6.4, 0.5, 5.1, 2.4, 28);
  shape(p, 0, T.ROCK_L, bag, 0.16);
  for (const [x, y, a] of [[4.4, 0.4, 0.2], [6.4, -0.4, -0.3], [8.4, 0.8, 0.4], [6, 1.6, -0.1], [9.2, -0.2, 0.1], [4.8, 2, 0.5]]) { p.add(2, T.WHITE, oval(x, y, 1, 0.42, 10)); p.add(3, T.WHITE, [[x + 0.8, y + a * 0.3], [x + 1.6, y - 0.45 + a], [x + 1.5, y + 0.55 + a]]); p.add(4, T.INK, oval(x - 0.55, y - 0.05, 0.11, 0.11, 6)); }
  for (const s of [-1, 1]) for (let c = -4; c <= 4; c++) { // Sehnen einer Ellipse, damit keine Masche übersteht
    const at = (u) => [6.4 + u * 0.707 - c * 0.9 * 0.707 * s, 0.5 + u * 0.707 * s + c * 0.9 * 0.707];
    const inside = Array.from({ length: 61 }, (_, i) => (i - 30) * 0.22).filter((u) => { const [x, y] = at(u); return ((x - 6.4) / 4.9) ** 2 + ((y - 0.5) / 2.2) ** 2 <= 1; });
    if (inside.length > 1) line(p, 5, T.INK, [at(inside[0]), at(inside.at(-1))], 0.07);
  }
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.BARK_L, oval(1.6 + i * 1.2, -0.6 - Math.sin((i / 8) * Math.PI) * 1.5, 0.42, 0.34, 7)); // Korkschwimmer
  line(p, 1, T.BARK_D, [[1.6, -0.6], [-2.4, -2], [-6.4, -0.6]], 0.3); line(p, 1, T.BARK_D, [[2.2, 2], [-3.4, 1.4], [-8.6, 2]], 0.3); // Zugleinen
  folk(p, -5.4, 0.6, 1, T.BARK_L, { hood: T.THATCH_D, lean: -1.6 }); folk(p, -8.2, 3, 1, T.STONE, { lean: -1.8 });
  p.group(); shape(p, 0, T.THATCH_D, [[-12.6, -0.6], [-9.8, -0.6], [-10.4, 1.4], [-12, 1.4]], 0.16); for (const x of [-12, -11.2, -10.4]) p.add(2, T.WHITE, oval(x, -0.8, 0.7, 0.3, 8));
  p.group(); for (const x of [-2, 1]) line(p, 0, T.BARK_D, [[x - 1, -2.4], [x - 1, -6.4]], 0.32); // Netzstangen
  for (let i = 0; i < 4; i++) line(p, 1, T.INK, [[-3, -6.1 + i * 0.6], [-1.5, -5.2 + i * 0.6], [0, -6.1 + i * 0.6]], 0.08);
  tufts(p, 0, -2.4, 12, 1.2, T.MOSS);
}

/** Alte Wallburg in den Grünen Bergen: zwei Ringwälle, Mauerreste und ein gestürztes Tor. */
export function ringFort(p) {
  const ring = (rx, ry, y, tone) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return [Math.cos(a) * rx * (1 + (p.rng() - 0.5) * 0.05), y + Math.sin(a) * ry]; });
  p.group(); shape(p, 0, T.HILL_M, ring(15, 7.4, -2.4), 0.18); p.add(2, T.HILL_D, ring(12.6, 5.8, -3)); p.add(3, T.GRASS, ring(11.4, 4.8, -3.4));
  p.group(); shape(p, 0, T.HILL_M, ring(8.6, 3.8, -4), 0.16); p.add(2, T.HILL_D, ring(7, 2.8, -4.4)); p.add(3, T.GRASS_L, ring(6.2, 2.3, -4.7));
  const arc = (rx, ry, cy, from, to, h) => { // Rest einer Mauer entlang des Walls, oben ausgebrochen
    const pts = Array.from({ length: 9 }, (_, i) => { const a = from + ((to - from) * i) / 8; return [Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    const top = pts.map(([x, y], i) => [x, y - h * (i === 0 || i === 8 ? 0.35 : 0.65 + p.rng() * 0.5)]);
    p.group(); shape(p, 0, T.STONE_L, [...pts, ...top.reverse()], 0.16);
    line(p, 2, T.HATCH, pts.map(([x, y]) => [x, y - h * 0.34]), 0.12);
  };
  arc(13.6, 6.6, -2.6, Math.PI * 1.08, Math.PI * 1.34, 2); arc(13.6, 6.6, -2.6, Math.PI * 1.44, Math.PI * 1.62, 1.6); arc(13.6, 6.6, -2.6, Math.PI * 1.74, Math.PI * 1.94, 2.2);
  arc(7.6, 3.2, -4.2, Math.PI * 1.15, Math.PI * 1.45, 2.4); arc(7.6, 3.2, -4.2, Math.PI * 1.62, Math.PI * 1.86, 3);
  arc(13.8, 6.8, -2.4, Math.PI * 0.68, Math.PI * 0.86, 1.8); arc(13.8, 6.8, -2.4, Math.PI * 0.14, Math.PI * 0.32, 1.8);
  p.group(); // Torpfosten, der Sturz liegt davor
  for (const s of [-1, 1]) shape(p, 0, T.WHITE_D, [[s * 2.6 - 0.8, 4.4], [s * 2.6 - 0.7, -0.4], [s * 2.6 + 0.7, -0.8], [s * 2.6 + 0.8, 4.4]], 0.18);
  p.group(); shape(p, 0, T.STONE_L, [[-1.6, 4.6], [4.2, 6], [3.8, 7], [-2, 5.6]], 0.16);
  path(p, [[0, -2], [0.4, 2], [-0.6, 5], [0.6, 8]], 1.2, 2, T.SAND);
  rubble(p, -5, 5, 2.6, 6); rubble(p, 11, 3.4, 2, 4);
  oldStone(p, 12, 5.6, 1, 0.3);
}

/** Zwei Drúedain an ihrem Wachstein: breit, reglos, ein kleines rauchiges Feuer. */
export function druedainWatch(p) {
  soil(p, 0, 0.6, 9, 3, T.HILL_D);
  p.group(); for (let i = 0; i < 44; i++) p.add(0, [T.PINE_D, T.LEAF_D, T.PINE_M][i % 3], blob(-7.4 + p.rng() * 14.8, -2.4 - p.rng() * 4.2, 0.7 + p.rng() * 0.7, 0.55 + p.rng() * 0.5, 8, p.rng, 0.4));
  p.group(); // der Wachstein: ein hockender Mann aus Fels
  shape(p, 0, T.STONE, chaikin([[-2.4, 0.2], [-2.8, -2.2], [-1.6, -3.4], [-1.9, -5], [-0.9, -6.2], [0.9, -6.2], [1.9, -5], [1.6, -3.4], [2.8, -2.2], [2.4, 0.2]], 1), 0.22);
  p.add(2, T.ROCK_M, chaikin([[0.4, -6.2], [1.9, -5], [1.6, -3.4], [2.8, -2.2], [2.4, 0.2], [0.8, 0.2]], 1));
  p.add(3, T.ROCK_D, rect(-1.2, -5.2, 1.2, -4.7)); // schwere Braue
  for (const s of [-1, 1]) line(p, 3, T.ROCK_D, [[s * 1.6, -3.2], [s * 2, -1.8], [s * 0.5, -1.2]], 0.34, 0.2); // Arme auf den Knien
  for (const [a, b] of [[-1.4, -0.4], [0.3, -2.6], [1.3, -0.7]]) line(p, 4, T.HATCH, [[a, b], [a + 0.5, b - 0.7]], 0.12);
  p.add(4, T.MOSS, blob(-1.7, -3.3, 0.8, 0.45, 8, p.rng, 0.35));
  const man = (x, y, s) => { // Drúadan im Schneidersitz, Gesicht unter der schweren Braue
    p.group();
    line(p, 0, T.SAND_D, [[x - 1.6 * s, y - 0.3], [x, y - 0.1], [x + 1.7 * s, y - 0.5]], 0.9, 0.6);
    shape(p, 1, T.SAND, chaikin([[x - 1.2, y - 0.6], [x - 1.3, y - 2.3], [x - 0.6, y - 2.9], [x + 0.7, y - 2.8], [x + 1.3, y - 2], [x + 1, y - 0.6]], 1), 0.15);
    p.add(3, T.SHADOW, chaikin([[x + 0.2, y - 2.8], [x + 1.3, y - 2], [x + 1, y - 0.6], [x + 0.2, y - 0.8]], 1));
    for (let i = 0; i < 9; i++) line(p, 4, i % 3 ? T.THATCH_D : T.MOSS, [[x - 0.9 + i * 0.22, y - 1.1], [x - 1 + i * 0.25, y - 0.1]], 0.2, 0.05);
    shape(p, 5, T.SAND, [[x - 0.65, y - 3], [x - 0.8, y - 3.7], [x - 0.3, y - 4.1], [x + 0.45, y - 4], [x + 0.75, y - 3.5], [x + 0.55, y - 2.85]], 0.11);
    p.add(7, T.BARK_D, [[x - 0.75, y - 3.55], [x + 0.7, y - 3.6], [x + 0.6, y - 3.28], [x - 0.65, y - 3.22]]);
    p.add(7, T.BARK_D, [[x - 0.3, y - 4.15], [x + 0.55, y - 4.05], [x + 0.8, y - 3.5], [x + 0.35, y - 3.75]]);
  };
  man(-5.2, 1.6, 1); man(5.4, 1.8, -1);
  line(p, 6, T.BARK_D, [[6.8, 1.6], [7.6, -4.4]], 0.26); // Blasrohr
  p.group(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; shape(p, 0, T.STONE_L, oval(Math.cos(a) * 1.2, 2.6 + Math.sin(a) * 0.55, 0.4, 0.28, 7), 0.1); }
  flame(p, 0, 2.8, 0.75); smoke(p, 0.2, 0.2, 0.3);
}

/** Quelle des Morthond: unter dunklem Fels bricht kaltes Wasser hervor, bleicher Dunst liegt darüber. */
export function morthondSpring(p) {
  cliff(p, [[-9.6, 0.4], [-8.4, -6], [-5, -9.4], [-1.6, -8.4], [1.4, -12], [4.6, -8.6], [7.6, -7.4], [9.4, 0.6]], 1.4, ROCK_OF.grim);
  p.group(); shape(p, 0, T.INK, [[-2.6, 0.2], [-2, -3.6], [-0.6, -6], [0.4, -5], [1.4, -6.4], [2.6, -3.2], [3, 0.2]], 0.16);
  p.group(); // der Quellschwall und sein Lauf
  p.add(0, T.WATER_L, [[-0.8, -2.6], [1, -2.8], [1.8, 0], [-1.6, 0]]);
  for (const x of [-0.6, 0, 0.6]) line(p, 1, T.FOAM, [[x * 0.6, -2.5], [x * 1.6, -0.2]], 0.22, 0.1);
  path(p, [[0, 0], [-1.4, 2.4], [1, 4.4], [-0.4, 7]], 3.6, 2, T.WATER);
  for (const [a, b] of [[-0.6, 1.2], [0.2, 3.6], [0, 5.8]]) line(p, 2, T.FOAM, [[a - 0.9, b], [a, b + 0.35], [a + 0.9, b]], 0.2, 0.08);
  for (let i = 0; i < 8; i++) p.add(3, T.FOAM, blob(-2 + p.rng() * 4, -0.2 + p.rng() * 0.8, 0.5, 0.26, 8, p.rng, 0.2));
  p.group(); for (const [x, y, r, a] of [[-4.6, -0.8, 3.4, 0.3], [4.2, -0.2, 3, 0.26], [-1, -4.6, 2.4, 0.2], [2.4, -2.2, 1.8, 0.24]]) p.add(0, T.MIST, blob(x, y, r, r * 0.3, 14, p.rng, 0.35), fx({ soft: true, a }));
  p.group(); for (const [x, y, rx] of [[-4, 1.4, 1.3], [-2.8, 3.4, 0.9], [3.4, 1.8, 1.5], [2.8, 4.6, 0.9], [-7.4, 1, 1]]) shape(p, 0, T.STONE, blob(x, y, rx, rx * 0.65, 8, p.rng, 0.25), 0.14);
  oldStone(p, 7, 2.6, 1, 0.3);
}

/** Tarlangs Hals: der schmale Sattel, über den der einzige Weg führt, mit Steinmal und Wanderer. */
export function tarlangNeck(p) {
  cliff(p, [[-7, 0.6], [-4.6, -3.6], [-1.6, -4.4], [1.6, -4], [4.6, -4.6], [7.4, 0.6]], 1); // der Grat
  cliff(p, [[-14, 1.6], [-12.6, -5], [-9.4, -11], [-6.4, -8.4], [-3.6, -3.6], [-2.6, 1]], -8);
  cliff(p, [[2.6, 1], [4, -4], [7, -9.6], [10, -12], [13, -6], [14.2, 1.8]], 9);
  path(p, [[-9, 5.4], [-1.6, 2.8], [0.6, -0.4], [-0.4, -3], [0.4, -5]], 3.4, 1.2, T.SAND);
  p.group(); let y = 2; for (const [w, h] of [[1.5, 0.9], [1.2, 0.85], [0.9, 0.8], [0.55, 0.7]]) { shape(p, 0, y % 2 ? T.STONE : T.STONE_L, blob(4, y - h / 2, w, h / 2 + 0.1, 8, p.rng, 0.15), 0.14); y -= h; } // Steinmal
  folk(p, -3.6, 4.2, 0.9, T.ROCK_M, { hood: T.STONE_L, lean: 0.8 }); line(p, 7, T.BARK_D, [[-2.8, 4.2], [-2.2, -0.2]], 0.18);
  steed(p, -8, 5.8, 0.62, 1, T.BARK, { mane: T.BARK_D });
  p.group(); shape(p, 0, T.SAND, blob(-8.4, 3, 1.1, 0.75, 8, p.rng, 0.15), 0.12);
  tufts(p, 0, 3.4, 12, 2);
  oldStone(p, 8.6, 4.2, 1.1, 0.3);
}

/** Verbrannte Fischerkate: verkohlte Balken, ein liegengebliebenes Korsarenbanner. */
export function burntHut(p) {
  soil(p, 0, 0.4, 9.6, 3.2, T.ASH);
  p.group(); // die stehengebliebene Giebelwand
  shape(p, 0, T.STONE, [[-6, 0], [-6, -3.6], [-4.4, -5.8], [-3.4, -4.2], [-2.4, -4.8], [-2, 0]], 0.18);
  p.add(2, T.TOWER_D, [[-6, -3.6], [-4.4, -5.8], [-3.4, -4.2], [-2.4, -4.8], [-2.6, -3.2], [-4, -2.6], [-5.2, -3.4]]); // Ruß
  p.add(3, T.INK, rect(-4.8, -2.4, -3.4, -0.2));
  p.group(); // verkohlte Pfosten und eingestürzte Balken
  for (const [x, h] of [[-0.6, 4.4], [3, 2.8], [6, 3.6]]) line(p, 0, T.TOWER_D, [[x, 0.2], [x + 0.2, -h]], 0.8, 0.4);
  line(p, 1, T.TOWER_D, [[-2, -4], [3.6, -0.2]], 0.7, 0.5); line(p, 1, T.TOWER_D, [[0, -0.4], [6.2, -2.8]], 0.6, 0.35); line(p, 2, T.TOWER_M, [[1, 1.2], [6.6, 0.2]], 0.6);
  for (const [x, y] of [[0.8, -1.6], [3.6, -0.6], [-1.4, -0.4]]) { p.add(3, T.LAVA, oval(x, y, 0.34, 0.2, 7)); }
  smoke(p, 1.6, -4.6, 0.7); smoke(p, 5, -3.8, 0.45);
  p.group(); line(p, 0, T.BARK_D, [[9, 1.6], [7.8, -5.4]], 0.34); shape(p, 1, T.ROOF_RD, [[7.9, -5.4], [11.4, -4.2], [10.2, -3.6], [11, -2.4], [8.3, -2.8]], 0.16); p.add(3, T.INK, oval(9.3, -3.9, 0.6, 0.5, 8)); // Banner der Korsaren
  folk(p, -8.6, 2, 0.95, T.BARK_L, { hood: T.BARK }); line(p, 7, T.BARK_D, [[-7.8, 2], [-7.4, -2.8]], 0.2);
  p.group(); shape(p, 0, T.THATCH_D, oval(4.4, 2.2, 1.1, 0.6, 10), 0.14); // umgestürzter Korb
  tufts(p, -6, 2.4, 4, 1);
}
