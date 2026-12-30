/** Streu-Elemente: Kleines auf den Hängen des Nordens, ab 6,5-fach bis zur Nahaufnahme. */

import { ANGMAR, BRAND, GRAU, HAZE, SOFT, T, THIN, any, blob, bruch, brocken, fleck, glut, schnee, strich } from "./motive_stift.js";

/** Felsnadeln: zwei bis vier schwarze Zähne, schief gestaffelt. */
function nadeln(p) {
  const n = 2 + Math.floor(p.rng() * 3), g = { m: T.MORD_M, d: T.MORD_D };
  brocken(p, 0, 0.3, 3, 0.6, 5, ANGMAR, 0.6);
  for (let i = 0; i < n; i++) {
    const x = -2.4 + (i * 5) / n + any(p, -0.4, 0.4), h = any(p, 2.6, 6.4), w = any(p, 0.7, 1.2), k = any(p, -0.9, 0.5);
    p.group();
    p.add(0, g.m, bruch(p, [[x - w, 0.3], [x - w * 0.6 + k * 0.4, -h * 0.55], [x + k, -h], [x + w * 0.6 + k * 0.4, -h * 0.5], [x + w, 0.4]], 0.15));
    p.add(1, g.d, [[x + 0.1, 0.4], [x + k * 0.5, -h * 0.5], [x + k, -h], [x + w * 0.6 + k * 0.4, -h * 0.5], [x + w, 0.4]]);
    strich(p, 2, T.SNOW, [[x + k - 0.05, -h + 0.1], [x - w * 0.4 + k * 0.5, -h * 0.66]], 0.28, 0.06);
  }
}
/** Steinschlag: Rinne mit Schleppe, unten die großen Blöcke. */
const steinschlag = (m) => (p) => {
  const k = any(p, -2, 2);
  strich(p, 0, m.m, [[-k, -6], [-k * 0.3, -3], [k * 0.4, 0.4]], 0.8, 3.6, SOFT);
  brocken(p, -k * 0.4, -3.4, 0.9, 2.2, 7, m, 0.4);
  brocken(p, k * 0.4, 0, 2.6, 0.9, 9, m, 0.85);
};
/** Schneebrett im Schatten eines Felsbands. */
function schneefeld(p) {
  const w = any(p, 2.4, 4.4), s = any(p, -0.8, 0.8);
  schnee(p, 0, bruch(p, [[-w, s], [-w * 0.3, -0.4], [w * 0.4, 0.2], [w, -s]], 0.3), 0.7, 0.4);
  if (p.rng() < 0.6) schnee(p, 0, [[-w * 0.4, 1.5], [w * 0.5, 1.2]], 0.5, 0.2);
  strich(p, 3, T.INK, bruch(p, [[-w * 0.9, s - 0.6], [-w * 0.2, -1], [w * 0.5, -0.5]], 0.2), 0.2, 0.05, THIN);
}
/** Verkohlter Stumpf mit Ascheschleier. */
function stumpf(p) {
  fleck(p, 0, T.MORD_M, 0.4, 0, 3, 0.9);
  const h = any(p, 1.6, 4.4), k = any(p, 0.2, 1.4);
  strich(p, 1, T.MORD_D, [[0, 0.2], [k * 0.3, -h * 0.5], [k, -h]], 0.8, 0.16);
  strich(p, 2, T.ASH, [[-0.2, 0], [k * 0.3 - 0.2, -h * 0.5]], 0.18, 0.05);
  for (let i = 0; i < 2; i++) strich(p, 1, T.MORD_D, [[k * 0.5, -h * 0.6], [k * 0.5 + any(p, 0.5, 1.5), -h * any(p, 0.65, 0.95)]], 0.22, 0.05);
  if (p.rng() < 0.4) strich(p, 1, T.MORD_D, [[-2.8, 0.7], [-0.4, 0.9]], 0.5, 0.2);
}
/** Glasfluss: Fels, den Drachenfeuer verflüssigt hat. */
function glasfluss(p) {
  const ring = blob(0, 0, any(p, 2.4, 3.8), any(p, 0.8, 1.3), 11, p.rng, 0.28);
  p.add(0, T.MORD_M, ring.map(([x, y]) => [x * 1.25, y * 1.3]), HAZE);
  p.add(1, T.TOWER_D, ring, SOFT);
  strich(p, 2, T.STONE_L, [[-1.6, -0.3], [-0.4, -0.55], [0.8, -0.35]], 0.2, 0.05);
  strich(p, 2, T.STONE, [[0.4, 0.3], [1.6, 0.2]], 0.16, 0.04);
}
/** Gämsen: zwei oder drei am Hang, jede in eigener Haltung. */
function gaemsen(p) {
  const n = 2 + Math.floor(p.rng() * 2);
  for (let i = 0; i < n; i++) {
    const x = -3 + i * 3 + any(p, -0.5, 0.5), y = any(p, -1.4, 0.8), k = p.rng() < 0.5 ? 1 : -1, s = any(p, 0.55, 0.75), aese = p.rng() < 0.4, at = (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * s]);
    p.group();
    p.add(0, T.SHADOW, blob(x + 0.3, y, 1.5 * s, 0.25, 9, p.rng, 0.08));
    for (const [a, b] of [[-1.3, -1.45], [-0.95, -0.85], [0.8, 0.95], [1.15, 1.45]]) strich(p, 1, T.MORD_D, at([[a, -1.7], [(a + b) / 2 - 0.1, -0.8], [b, 0]]), 0.3 * s, 0.16 * s);
    p.add(2, T.BARK_D, at([[-1.7, -1.7], [-1.6, -2.7], [-0.6, -2.9], [0.8, -2.85], [1.4, -2.6], [1.4, -1.8], [0.6, -1.4], [-0.8, -1.5]]));
    p.add(3, T.MORD_D, at([[-1.5, -2.5], [0.8, -2.75], [0.8, -2.55], [-1.5, -2.25]]), THIN);
    if (aese) p.add(2, T.BARK_D, at([[1, -2.7], [1.9, -1.8], [2.4, -0.6], [2, -0.4], [1.6, -1.1], [1, -1.7]]));
    else { p.add(2, T.BARK_D, at([[0.9, -2.7], [1.5, -3.8], [1.9, -4.3], [2.7, -3.9], [2.7, -3.6], [2.1, -3.5], [1.6, -2.1]])); strich(p, 4, T.INK, at([[1.95, -4.3], [1.95, -5.2], [1.7, -5.3]]), 0.16 * s, 0.08 * s); }
  }
}
/** Lagerreste der Orks: kalte Feuerstelle, Knochen, zerbrochener Speer. */
function rastplatz(p) {
  fleck(p, 0, T.MORD_D, 0, 0, 3.4, 1.1);
  for (let i = 0; i < 7; i++) p.add(1, i % 2 ? T.STONE : T.ASH, blob(Math.cos(i * 0.9) * 1.5, Math.sin(i * 0.9) * 0.6, 0.36, 0.28, 7, p.rng, 0.15));
  if (p.rng() < 0.4) { p.group(); glut(p, 0, 0.1, 0.7); } else strich(p, 2, T.BARK_D, [[-0.7, 0.2], [0.8, -0.2]], 0.3, 0.2);
  strich(p, 3, T.BARK, [[2, 0.9], [4, 0.2]], 0.2, 0.16); p.add(3, T.STONE, [[4, 0.4], [4.8, -0.1], [3.9, 0]]);
  for (let i = 0; i < 3; i++) { const x = any(p, -4, -2), y = any(p, -0.4, 0.9); strich(p, 3, T.WHITE_D, [[x, y], [x + any(p, 0.6, 1), y + any(p, -0.3, 0.3)]], 0.2, 0.14); }
}
/** Verbrannter Boden der Dürren Heide, liegt unter allem. */
function brandboden(p) {
  fleck(p, 0, T.ASH, any(p, -4, 4), any(p, -1, 1), any(p, 17, 24), any(p, 7, 10), HAZE);
  fleck(p, 1, T.EARTH, any(p, -6, 6), any(p, -2, 2), any(p, 10, 16), any(p, 4, 7), HAZE);
  fleck(p, 2, T.MORD_M, any(p, -8, 8), any(p, -2, 2), any(p, 4, 9), any(p, 1.6, 3), HAZE);
}

const KAMM = [[3440, 660, 60, 30], [3560, 675, 80, 36], [3650, 715, 55, 34]], GUNDABAD = [[3726, 768, 60, 36]], ETTEN = [[3540, 848, 90, 62]];
const GRAU_W = [[3860, 750, 100, 40], [3990, 745, 60, 44]], GRAU_M = [[4100, 720, 90, 44]], NORD = [[4080, 680, 110, 26], [4330, 664, 160, 22], [3860, 712, 90, 24]], KAEMME = [[4340, 766, 130, 44], [4330, 697, 160, 16]], HEIDE = [[4330, 716, 120, 13], [4400, 722, 70, 14]];
const add = (id, stage, every, scale, [up, half], draw, shapes, more = {}) => ({ id: `gebirge-norden-${id}`, stage, every, scale, up, half, shapes, draw, variants: 7, ...more });

export const STREU = [
  add("brandboden", 1, 36, 1.1, [12, 30], brandboden, [[4350, 721, 170, 26]], { under: true, flat: true }),
  add("ascheflecken", 2, 24, 0.8, [12, 30], brandboden, [[4350, 721, 170, 26]], { under: true, flat: true }),
  add("nadeln", 3, 21, 0.62, [7, 4.4], nadeln, [...KAMM, ...GUNDABAD], { apart: true }),
  add("steinschlag", 4, 17, 0.5, [7, 4.6], steinschlag(GRAU), [...GRAU_W, ...GRAU_M], { apart: true }),
  add("steinschlag-schwarz", 4, 18, 0.5, [7, 4.6], steinschlag(ANGMAR), [...KAMM, ...ETTEN], { apart: true }),
  add("steinschlag-brand", 4, 18, 0.5, [7, 4.6], steinschlag(BRAND), KAEMME, { apart: true }),
  add("stumpf", 3, 17, 0.55, [5, 3.6], stumpf, [...HEIDE, [4380, 790, 70, 26]], { apart: true }),
  add("glasfluss", 4, 17, 0.5, [2, 5], glasfluss, KAEMME, { flat: true, apart: true }),
  add("schneefeld", 5, 13, 0.5, [2, 5], schneefeld, NORD, { flat: true }),
  add("gaemsen", 5, 26, 0.46, [5, 5.4], gaemsen, [...GRAU_W, ...GRAU_M]),
  add("rastplatz", 5, 21, 0.44, [2, 5], rastplatz, [...GUNDABAD, [3560, 830, 70, 26]]),
];
