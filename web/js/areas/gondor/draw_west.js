/** Zeichnungen für den Westen Gondors: Anfalas, Pinnath Gelin, Andrast und das Tal des Morthond. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { buildMassif } from "../../hires_mountains.js";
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

/** Trittspur: ungleiche, blasse Tritte statt eines Bodenstreifens. */
function trail(p, pts) {
  p.group();
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.9));
    for (let j = 0; j < n; j++) if (p.rng() < 0.7) p.add(0, T.EARTH, blob(lerp(x0, x1, j / n) + (p.rng() - 0.5) * 0.7, lerp(y0, y1, j / n) + (p.rng() - 0.5) * 1.1, 0.3 + p.rng() * 0.25, 0.14 + p.rng() * 0.1, 7, p.rng, 0.35), TRAMPLED);
  }
}
const TRAMPLED = fx({ a: 0.4 });

/** Jäger und Hirten aus Anfalas: ein lockerer Zug nach Osten, ungleich gerüstet, mit Packpony und Hund. */
export function anfalasMarch(p) {
  trail(p, [[-19, 2.4], [-7, 1.6], [4, 2.2], [19, 1.2]]);
  tufts(p, -2, -1.4, 17, 1.6);
  folk(p, -16.2, 1.2, 1.2, T.BARK_D, { hood: T.BARK, lean: 0.8 }); line(p, 7, T.BARK_D, [[-15.1, 1.2], [-14.3, -5.2]], 0.3); // Hirtenstab
  dog(p, -12.4, 3, 1.25);
  steed(p, -8.4, 0.8, 0.98, 1, T.BARK, { mane: T.INK });
  p.group(); shape(p, 0, T.THATCH, blob(-8.6, -3, 1.9, 1.2, 9, p.rng, 0.15), 0.18); line(p, 2, T.BARK_D, [[-10, -3], [-7.2, -3]], 0.2); // Packlast
  folk(p, -4.6, 2.2, 1.22, T.ROOF_RD, { lean: 0.9 }); bow(p, -6, 2.2, 1.18);
  folk(p, -0.8, 0.6, 1.16, T.TOWER_M, { hood: T.STONE_L, lean: 1 }); line(p, 7, T.BARK_D, [[-1.9, -2], [1, -5]], 0.34); p.add(8, T.WHITE_D, oval(1.3, -5.3, 0.75, 0.68, 9)); // Bündel am Stock
  folk(p, 3.4, 2.4, 1.24, T.BARK_D, { hood: T.THATCH_D, lean: 0.8 }); bow(p, 2, 2.4, 1.2);
  folk(p, 7.2, 0.8, 1.2, T.PINE_D, { lean: 0.7, spear: 4.6 });
  folk(p, 11.4, 1.8, 1.3, T.ROOF_BD, { spear: 5.4, shield: T.ROOF_B, helm: T.WHITE_D }); // Golasgils Haus
  folk(p, 15.6, 0.8, 1.3, T.ROOF_BD, { spear: 5.4, shield: T.ROOF_B, helm: T.WHITE_D });
}

/** Hirluins Schar: alle in Grün, voran der Fürst zu Pferd mit grünem Banner. */
export function greenCompany(p) {
  trail(p, [[-17, 2.4], [-5, 1.6], [6, 2.4], [15, 1.4]]);
  const green = [T.PINE_D, T.PINE_M]; // dunkler als die Wiese, sonst verschwinden sie
  [[-15.4, -0.4], [-11.8, 2], [-8.4, -0.8], [-4.8, 1.6], [-1.4, -1.2], [2.2, 1.8]].forEach(([x, y], i) => folk(p, x, y, 1.24, green[i % 2], { spear: 5.2, hood: green[(i + 1) % 2], helm: undefined, shield: i % 2 ? undefined : T.LEAF_M, lean: 0.6 }));
  p.group(); // das grüne Banner
  line(p, 0, T.BARK_D, [[7.6, -1], [7.6, -13]], 0.46);
  shape(p, 1, T.LEAF_D, [[7.5, -13], [0.8, -12.5], [2.6, -10.5], [0.8, -8.5], [7.5, -8.2]], 0.24);
  p.add(3, T.WHITE, chaikin([[2.8, -10.8], [4.2, -11.6], [5.6, -10.8], [6.8, -11.3], [6.4, -9.8], [4.8, -9.4], [3.6, -9.8]], 1)); // grüne Hügel im Banner
  rider(p, 9.4, 0.8, 1.34, 1, T.WHITE, T.PINE_D, { hair: T.GOLD, helm: T.GOLD });
  tufts(p, 0, 2.4, 14, 1.4);
}

/** Bogenschützen vom Morthond üben auf Strohscheiben. */
export function archers(p) {
  trail(p, [[-15, 0.6], [-10, 2.4], [-6, 4]]);
  trail(p, [[-4, 2], [4, 1.4], [10, 2.8]]);
  const shooter = (x, y) => { // gespannter Bogen, Pfeil zur Scheibe
    folk(p, x, y, 1.3, T.BARK_D, { hood: T.TOWER_D });
    line(p, 6, T.BARK_D, [[x + 0.1, y - 3.9], [x + 2.6, y - 3.95]], 0.4);
    line(p, 7, T.BARK, chaikin([[x + 2, y - 6.8], [x + 3.3, y - 3.95], [x + 2, y - 1.1]], 2, false), 0.42);
    line(p, 7, T.INK, [[x + 2, y - 6.8], [x + 0.1, y - 3.95], [x + 2, y - 1.1]], 0.11);
    line(p, 8, T.INK, [[x + 0.1, y - 3.95], [x + 4, y - 4.05]], 0.15);
  };
  shooter(-13, -0.6); shooter(-9.4, 1.8); shooter(-5.4, 3.8);
  const target = (x, y, k) => {
    p.group();
    for (const d of [-1, 1]) line(p, 0, T.BARK_D, [[x + d * 1.4 * k, y], [x, y - 3.4 * k]], 0.44);
    shape(p, 1, T.THATCH, oval(x, y - 3 * k, 2 * k, 2.2 * k, 16), 0.24);
    p.add(3, T.THATCH_D, oval(x, y - 3 * k, 1.4 * k, 1.54 * k, 14)); p.add(4, T.SAND, oval(x, y - 3 * k, 0.9 * k, 1 * k, 12)); p.add(5, T.BARK_D, oval(x, y - 3 * k, 0.34 * k, 0.38 * k, 8)); // gewickeltes Stroh
    for (const [a, b] of [[-0.3, -0.5], [0.6, 0.4]]) { line(p, 6, T.BARK_D, [[x + a * k, y - 3 * k + b * k], [x + a * k - 2 * k, y - 3 * k + b * k - 0.3]], 0.16); line(p, 7, T.WHITE_D, [[x + a * k - 2.3 * k, y - 3 * k + b * k - 0.7], [x + a * k - 1.8 * k, y - 3 * k + b * k - 0.28], [x + a * k - 2.3 * k, y - 3 * k + b * k + 0.12]], 0.14); }
  };
  target(7.8, 0.2, 1.2); target(12.6, 3.4, 1.05);
  tufts(p, 0, 2, 13, 2.4);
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
  p.group(); // der Wachstein: ein hockender Mann, kantig, von Wind und Regen zernagt
  shape(p, 0, T.STONE, [[-2.7, 0.2], [-2.9, -1.1], [-3.2, -2.2], [-2.3, -2.7], [-2.5, -3.6], [-1.7, -4.2], [-1.5, -5.4], [-0.9, -6.3], [-0.1, -6.1], [0.4, -6.5], [1.3, -5.8], [1.2, -4.9], [1.9, -4.3], [2.6, -3.5], [2.1, -3], [3, -2], [2.7, -0.9], [3, 0.2]], 0.24);
  p.add(2, T.ROCK_M, [[0.4, -6.5], [1.3, -5.8], [1.2, -4.9], [1.9, -4.3], [2.6, -3.5], [2.1, -3], [3, -2], [2.7, -0.9], [3, 0.2], [0.9, 0.2], [1.3, -1.6], [0.6, -3], [0.9, -4.6]]);
  p.add(3, T.STONE_L, [[-1.5, -5.4], [-0.9, -6.3], [-0.1, -6.1], [-0.7, -5.5]]);
  p.add(3, T.ROCK_D, [[-1.3, -5.2], [1.1, -5.3], [0.9, -4.5], [0.1, -4.7], [-1, -4.4]]); // tiefe Braue, das Gesicht im Schatten
  for (const s of [-1, 1]) line(p, 3, T.ROCK_D, [[s * 2.1, -3.3], [s * 2.4, -1.9], [s * 0.4, -1.5]], 0.4, 0.22); // Arme um die Knie
  line(p, 3, T.ROCK_D, [[0.05, -1.5], [-0.1, 0.1]], 0.2);
  for (const c of [[[-0.6, -6.1], [-0.3, -5.6], [-0.7, -5.2]], [[1.7, -4.2], [1.1, -3.4], [1.4, -2.6]], [[-2.6, -2.3], [-1.9, -1.9], [-2.2, -1.1]], [[-1.1, -3.6], [-0.3, -3], [-0.6, -2.2]]]) line(p, 4, T.HATCH, c, 0.14, 0.06);
  for (const [x, y, rx] of [[-2.1, -3.3, 0.8], [-0.5, -6.1, 0.6], [2.2, -0.6, 0.9], [-2.4, -0.3, 0.7]]) p.add(5, T.MOSS, blob(x, y, rx, rx * 0.5, 8, p.rng, 0.45));
  rubble(p, 2.6, 0.9, 1.4, 4);
  const man = (x, y, s) => { // Drúadan, stehend: kurz und sehr breit, schwere Glieder, Augen unter der Braue
    const at = (pts) => pts.map(([a, b]) => [x + a * s, y + b]);
    p.group();
    for (const d of [-1, 1]) { line(p, 0, T.INK, at([[d * 0.45, -1.8], [d * 0.72, -0.95], [d * 0.7, 0]]), 0.82, 0.55); line(p, 1, T.BARK_L, at([[d * 0.45, -1.8], [d * 0.72, -0.95], [d * 0.7, 0]]), 0.6, 0.36); }
    shape(p, 2, T.BARK_L, at([[-1.35, -3.45], [-0.55, -3.8], [0.55, -3.8], [1.35, -3.45], [1.1, -2.5], [0.75, -1.6], [-0.75, -1.6], [-1.1, -2.5]]), 0.14);
    p.add(3, T.BARK, at([[0.2, -3.8], [1.35, -3.45], [1.1, -2.5], [0.75, -1.6], [0.2, -1.6], [0.45, -2.7]]));
    line(p, 4, T.BARK_D, at([[-0.8, -2.9], [0, -2.75], [0.8, -2.9]]), 0.1); line(p, 4, T.BARK_D, at([[0, -2.75], [0, -1.9]]), 0.08);
    for (let i = 0; i < 13; i++) line(p, 5, [T.THATCH_D, T.THATCH, T.MOSS][i % 3], at([[-0.75 + i * 0.125, -1.85], [-1.05 + i * 0.175 + (p.rng() - 0.5) * 0.15, -0.65 - p.rng() * 0.25]]), 0.19, 0.06); // Grasschurz
    p.group(); // Kopf tief zwischen den Schultern
    shape(p, 0, T.BARK_L, at([[-0.5, -3.7], [-0.62, -4.35], [-0.4, -4.85], [0.4, -4.85], [0.62, -4.35], [0.5, -3.7], [0.15, -3.45], [-0.15, -3.45]]), 0.12);
    p.add(2, T.BARK_D, at([[-0.62, -4.35], [-0.4, -4.85], [0.4, -4.85], [0.62, -4.35], [0.5, -4.5], [-0.5, -4.5]])); // kurzes Haar
    p.add(3, T.INK, at([[-0.55, -4.42], [0.55, -4.42], [0.4, -4.12], [0.08, -4.24], [-0.08, -4.24], [-0.4, -4.12]])); // Schatten unter der Braue
    line(p, 4, T.BARK_D, at([[-0.2, -3.75], [0.2, -3.75]]), 0.09);
    for (const d of [-1, 1]) { const arm = at([[d * 1.15, -3.35], [d * 1.5, -2.45], [d * 1.35, -1.6]]); line(p, 5, T.INK, arm, 0.78, 0.5); line(p, 6, d * s < 0 ? T.BARK_L : T.BARK, arm, 0.56, 0.32); }
  };
  man(-5.2, 1.4, 1); man(5.6, 1.6, -1);
  line(p, 7, T.INK, [[7.2, 2], [6.5, -4.8]], 0.42); line(p, 8, T.BARK, [[7.2, 2], [6.5, -4.8]], 0.24); // Stab in der Faust
  p.group(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; shape(p, 0, T.STONE_L, oval(Math.cos(a) * 1.2, 2.8 + Math.sin(a) * 0.55, 0.4, 0.28, 7), 0.1); }
  flame(p, 0, 3, 0.75); smoke(p, 0.2, 0.4, 0.3);
}

/** Quelle des Morthond: unter dunklem Fels bricht kaltes Wasser hervor, bleicher Dunst liegt darüber. */
export function morthondSpring(p) {
  p.card(0, 0.6, () => { cliff(p, [[-9.6, 0.4], [-8.4, -6], [-5, -9.4], [-1.6, -8.4], [1.4, -12], [4.6, -8.6], [7.6, -7.4], [9.4, 0.6]], 1.4, ROCK_OF.grim);
  p.group(); shape(p, 0, T.INK, [[-2.6, 0.2], [-2, -3.6], [-0.6, -6], [0.4, -5], [1.4, -6.4], [2.6, -3.2], [3, 0.2]], 0.16);
  p.group(); // der Quellschwall und sein Lauf
  p.add(0, T.WATER_L, [[-0.8, -2.6], [1, -2.8], [1.8, 0], [-1.6, 0]]);
  for (const x of [-0.6, 0, 0.6]) line(p, 1, T.FOAM, [[x * 0.6, -2.5], [x * 1.6, -0.2]], 0.22, 0.1);
  }, { fix: true }); p.group();
  path(p, [[0, 0], [-1.4, 2.4], [1, 4.4], [-0.4, 7]], 3.6, 2, T.WATER);
  for (const [a, b] of [[-0.6, 1.2], [0.2, 3.6], [0, 5.8]]) line(p, 2, T.FOAM, [[a - 0.9, b], [a, b + 0.35], [a + 0.9, b]], 0.2, 0.08);
  for (let i = 0; i < 8; i++) p.add(3, T.FOAM, blob(-2 + p.rng() * 4, -0.2 + p.rng() * 0.8, 0.5, 0.26, 8, p.rng, 0.2));
  p.group(); for (const [x, y, r, a] of [[-4.6, -0.8, 3.4, 0.3], [4.2, -0.2, 3, 0.26], [-1, -4.6, 2.4, 0.2], [2.4, -2.2, 1.8, 0.24]]) p.add(0, T.MIST, blob(x, y, r, r * 0.3, 14, p.rng, 0.35), fx({ soft: true, a }));
  p.group(); for (const [x, y, rx] of [[-4, 1.4, 1.3], [-2.8, 3.4, 0.9], [3.4, 1.8, 1.5], [2.8, 4.6, 0.9], [-7.4, 1, 1]]) shape(p, 0, T.STONE, blob(x, y, rx, rx * 0.65, 8, p.rng, 0.25), 0.14);
  oldStone(p, 7, 2.6, 1, 0.3);
}

/** Tarlangs Hals: der schmale Sattel, über den der einzige Weg führt, mit Steinmal und Wanderer. */
export function tarlangNeck(p) {
  const hill = (px, baseY, hw, H) => { p.group(); buildMassif(p, 0, { form: "chalk" }, { px, baseY, hw, H, rough: 1 }, p.rng); };
  hill(0.6, -2.4, 8, 6); // der Sattel, über den der Weg führt
  hill(-9.6, 0.6, 8.8, 13.5); hill(10.8, 1, 8.2, 11.5);
  hill(-14.6, 2.4, 5, 5); hill(16, 2.8, 4.4, 4.2); // Ausläufer ins Gras
  path(p, [[0.2, -5.6], [0.8, -3.6], [1, -1], [2.4, 1.6], [5.4, 4.6], [9, 8]], 0.8, 3, T.SAND); // setzt die Straße der Karte fort
  rubble(p, -5, 2.4, 3.4, 9); rubble(p, 8.6, 2.4, 2.8, 7); rubble(p, -1.4, -0.4, 1.4, 3);
  p.group(); let y = 2; for (const [w, h] of [[1.5, 0.9], [1.2, 0.85], [0.9, 0.8], [0.55, 0.7]]) { shape(p, 0, y % 2 ? T.STONE : T.STONE_L, blob(-2.6, y - h / 2, w, h / 2 + 0.1, 8, p.rng, 0.15), 0.14); y -= h; } // Steinmal
  folk(p, 3.6, 3.8, 1, T.TOWER_D, { hood: T.STONE_L, lean: -0.8 }); line(p, 7, T.BARK_D, [[2.7, 3.8], [2, -1]], 0.2);
  steed(p, 7.8, 7, 0.7, -1, T.BARK, { mane: T.BARK_D });
  p.group(); shape(p, 0, T.SAND, blob(8.2, 4, 1.1, 0.75, 8, p.rng, 0.15), 0.12);
  tufts(p, 0, 4, 16, 2.6); tufts(p, 0, 1.4, 15, 1.6, T.MOSS);
  oldStone(p, -7.6, 5.4, 1.1, 0.3);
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
