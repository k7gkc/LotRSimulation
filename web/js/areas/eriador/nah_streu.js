/** Eriador aus der Nähe: kleine Streu-Elemente der Stufen 5 und 6. Jede Gegend bekommt etwas, das nur dort vorkommt. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { PALE, THIN, any, at, blades, ground, r, shade, side, stone } from "./nah_kit.js";

const DRY = [T.THATCH_D, T.LEAF_D, T.MOSS];

/** Laub aus wenigen eckigen Flecken, sparsamer als foliage und für viele Exemplare gedacht. */
function leaves(p, list, [mid, dark, light]) {
  for (const [x, y, w, h] of list) p.add(1, T.INK, blob(x, y, w * 1.05, h * 1.08, 9, p.rng, 0.14)); for (const [x, y, w, h] of list) p.add(2, dark, blob(x, y, w, h, 9, p.rng, 0.14));
  for (const [x, y, w, h] of list) { p.add(3, mid, blob(x - w * 0.12, y - h * 0.14, w * 0.8, h * 0.74, 8, p.rng, 0.2)); for (let i = 0; i < 4; i++) p.add(4, i % 2 ? light : dark, blob(x + r(p, -0.6, 0.4) * w, y + r(p, -0.6, 0.4) * h, w * 0.22, h * 0.17, 5, p.rng, 0.3), THIN); }
}

/** Gänse vor dem Hof, eine wacht mit gestrecktem Hals. */
function geese(p) {
  for (let i = 0; i < 4; i++) { const m = at(-3 + i * 1.9 + r(p, -0.3, 0.3), r(p, -0.5, 0.6), r(p, 0.85, 1), side(p)), up = i === 1 || p.rng() < 0.3; p.group(); p.add(0, T.SHADOW, m(oval(0.2, 0, 0.8, 0.12, 9)), THIN); for (const x of [-0.1, 0.16]) line(p, 0, T.GOLD_D, m([[x, -0.4], [x, 0]]), 0.07);
    const neck = up ? [[0.5, -0.9], [0.66, -1.4], [0.64, -1.8]] : [[0.5, -0.8], [0.95, -0.7], [1.1, -0.2]]; line(p, 1, T.INK, m(neck), 0.3, 0.24); line(p, 2, T.WHITE, m(neck), 0.22, 0.17); shape(p, 1, T.WHITE, m(chaikin([[-1, -0.75], [-0.5, -1.02], [0.3, -1.05], [0.62, -0.8], [0.4, -0.42], [-0.3, -0.34]], 1)), 0.05); p.add(3, T.STONE_L, m(chaikin([[-0.9, -0.74], [-0.3, -0.9], [0.2, -0.76], [-0.3, -0.5]], 1))); const [hx, hy] = neck[2]; p.add(3, T.WHITE, m(oval(hx + 0.05, hy, 0.17, 0.12, 9))); p.add(4, T.GOLD_D, m([[hx + 0.18, hy - 0.06], [hx + 0.42, hy + 0.05], [hx + 0.18, hy + 0.07]])); }
  blades(p, -4, 4, 0.7, 10, 0.5);
}
/** Schubkarre mit Heu oder Rüben. */
function barrow(p) {
  const m = at(0, 0, 1, side(p)), hay = p.rng() < 0.5; shade(p, 0, 0, 1.9, 0.26); p.group(); if (hay) p.add(0, T.THATCH_D, m(chaikin(blob(-0.1, -1.7, 1.4, 0.6, 11, p.rng, 0.2), 1))); else for (let i = 0; i < 9; i++) shape(p, 0, i % 2 ? T.ROOF_R : T.SAND_D, m(oval(-1 + (i % 5) * 0.5, -1.5 - (i > 4 ? 0.26 : 0), 0.26, 0.22, 9)), 0.04);
  if (hay) for (let i = 0; i < 12; i++) { const x = r(p, -1.2, 1); line(p, 1, T.THATCH, m([[x, -1.3], [x + r(p, -0.5, 0.5), -2.2]]), 0.06, 0.03); } shape(p, 2, T.BARK_L, m([[-1.5, -1.4], [1.2, -1.4], [0.8, -0.6], [-1, -0.6]]), 0.08); line(p, 4, T.HATCH, m([[-1.3, -1], [1, -1]]), 0.05); line(p, 1, T.BARK, m([[1.7, -0.4], [-0.8, -0.6], [-2.6, -1.1]]), 0.15, 0.12); line(p, 1, T.BARK_D, m([[-0.9, -0.6], [-1, 0]]), 0.13); shape(p, 5, T.BARK, m(oval(1.6, -0.45, 0.48, 0.46, 14)), 0.07); p.add(6, T.BARK_L, m(oval(1.6, -0.45, 0.16, 0.15, 8))); blades(p, -2, 2.2, 0.2, 6, 0.5);
}
/** Wurzelwerk im Alten Wald, moosig, mit Trichterpilzen und einem Loch darunter. */
function oldRoots(p) {
  const s = side(p); ground(p, 0, 0.1, 3.6, 0.7, T.LEAF_D); p.group(); for (const q of [[[-3.6, 0.4], [-2.4, -0.5], [-0.9, -0.2], [0.2, -0.7], [1.6, 0.4]], [[-1.4, 0.5], [-0.2, -0.9], [1.1, -0.7], [2.2, 0], [3.6, 0.3]], [[-2.6, 0.6], [-1.4, 0.1], [0.2, 0.3], [1.2, 0.65]]]) { const c = chaikin(q.map(([x, y]) => [x * s, y]), 2, false); line(p, 0, T.INK, c, 0.62, 0.24); line(p, 1, T.BARK, c, 0.5, 0.14); line(p, 2, T.BARK_L, c.map(([x, y]) => [x - 0.05, y - 0.13]), 0.13, 0.04, THIN); line(p, 3, T.MOSS, c.slice(2, 7).map(([x, y]) => [x, y - 0.2]), 0.22, 0.08, THIN); }
  p.group(); p.add(0, T.INK, chaikin([[-0.5 * s, 0.4], [0.1 * s, -0.5], [0.9 * s, 0.4]], 1), PALE); for (let i = 0; i < 4; i++) { const x = r(p, -2.8, 2.8), y = r(p, 0.2, 0.5); p.add(0, T.SAND, rect(x - 0.05, y - 0.35, x + 0.05, y)); shape(p, 1, any(p, [T.THATCH_D, T.ROOF_RD]), chaikin([[x - 0.26, y - 0.32], [x, y - 0.56], [x + 0.26, y - 0.32]], 1), 0.04); } blades(p, -3.4, 3.4, 0.6, 14, 0.8);
}
/** Kalte Senke der Grabhöhen: kleine gesetzte Steine, bleiche Halme, ein Schwaden Dunst. */
function coldHollow(p) {
  ground(p, 0, 0, 4.4, 1, T.MOSS); const n = 4 + Math.floor(p.rng() * 3); for (let i = 0; i < n; i++) { const a = 3.3 + (i / n) * 5.6; stone(p, Math.cos(a) * 2.6, Math.sin(a) * 0.7 + 0.2, r(p, 0.7, 1.3), r(p, 0.35, 0.8), { moss: p.rng() < 0.6 }); } blades(p, -4, 4, 0.4, 26, 1.4, [T.THATCH_D, T.STONE_L, T.MOSS]); p.group(); p.add(0, T.MIST, chaikin(blob(0, -0.2, 3.8, 0.5, 13, p.rng, 0.15), 1), fx({ soft: true, a: 0.4 }));
}
/** Heckenrose mit Hagebutten in den Wetterbergen. */
function roseHips(p) {
  shade(p, 0, 0, 2.1, 0.32); p.group(); for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.32, l = r(p, 1.6, 2.6); line(p, 0, i % 2 ? T.BARK : T.ROOF_RD, chaikin([[a * 0.3, 0], [a * 0.8, -l * 0.8], [a * 1.7, -l * 0.86], [a * 2.1, -l * 0.5]], 1, false), 0.11, 0.03); } leaves(p, [[-0.9, -1.1, 0.9, 0.6], [0.9, -1, 1, 0.6], [0, -1.6, 0.8, 0.5]], [T.MOSS, T.LEAF_D, T.LEAF_Y]); p.group(); for (let i = 0; i < 13; i++) { const x = r(p, -1.6, 1.7), y = -r(p, 0.6, 1.9 - Math.abs(x) * 0.4); p.add(0, T.ROOF_R, oval(x, y, 0.09, 0.13, 7)); } blades(p, -2, 2, 0.2, 9, 0.7, DRY);
}
/** Farnwedel und Zapfen am Boden der Trollhöhen. */
function conesAndFern(p) {
  ground(p, 0, 0.1, 2.8, 0.6, T.BARK); p.group(); for (const [a, l] of [[-1.7, 1.7], [-0.9, 2], [0, 2.2], [0.9, 1.9], [1.7, 1.6]]) { const q = [[-0.6, 0.1], [-0.6 + a * 0.6, -l * 0.8], [-0.6 + a * 1.3, -l * 0.7]]; line(p, 0, T.LEAF_D, q, 0.08, 0.03); for (let k = 1; k < 7; k++) { const t = k / 7, x = -0.6 + a * 1.2 * t, y = 0.1 - l * Math.sin(t * 2.1) * 0.92; for (const s of [-1, 1]) line(p, 1, k % 2 ? T.LEAF_M : T.LEAF_D, [[x, y], [x + s * 0.34 * (1.1 - t), y - 0.12 + s * a * 0.06]], 0.12, 0.03); } }
  p.group(); for (const x of [1.4, 2.1, -2.3]) { const y = r(p, 0.1, 0.4); shape(p, 0, T.BARK, chaikin([[x - 0.36, y], [x - 0.1, y - 0.2], [x + 0.3, y - 0.12], [x + 0.36, y + 0.04], [x, y + 0.12]], 1), 0.05); for (const d of [-0.15, 0.03, 0.2]) line(p, 2, T.BARK_L, [[x + d, y - 0.12], [x + d + 0.05, y + 0.06]], 0.05); }
}
/** Junge Stechpalme mit Beeren, das Zeichen Eregions. */
function holly(p) {
  const h = r(p, 2, 3); shade(p, 0, 0, 1.6, 0.28); p.group(); line(p, 0, T.BARK, [[0, 0], [0.05, -h * 0.6]], 0.26, 0.16); leaves(p, [[0, -h * 0.45, 1.2, 0.75], [0.1, -h * 0.75, 0.85, 0.6], [0, -h, 0.45, 0.45]], [T.PINE_M, T.PINE_D, T.LEAF_D]); p.group(); for (let i = 0; i < 9; i++) for (const d of [0, 0.16]) p.add(0, T.ROOF_R, oval(r(p, -0.9, 0.9) * (1 - i * 0.05) + d, -h * r(p, 0.3, 1), 0.09, 0.09, 6)); if (p.rng() < 0.5) stone(p, 1.5, 0.1, 0.9, 0.5, { moss: true }); blades(p, -1.7, 1.7, 0.2, 8, 0.6);
}
/** Schneehühner in Forochel, halb im Schnee geduckt. */
function ptarmigan(p) {
  for (let i = 0; i < 3; i++) { const m = at(-1.9 + i * 1.8, r(p, -0.3, 0.4), 0.9, side(p)); p.group(); p.add(0, T.SNOW_S, m(oval(0.2, 0.02, 0.9, 0.16, 10)), THIN); shape(p, 1, T.WHITE, m(chaikin([[-0.9, -0.5], [-0.4, -0.72], [0.2, -0.74], [0.45, -1], [0.72, -0.96], [0.74, -0.7], [0.5, -0.2], [0, 0], [-0.5, -0.1]], 1)), 0.06); p.add(3, T.ROCK_M, m(chaikin([[-0.6, -0.5], [0, -0.56], [0.2, -0.3], [-0.3, -0.24]], 1)), THIN); p.add(3, T.TOWER_D, m([[-0.95, -0.52], [-0.5, -0.6], [-0.6, -0.4]])); p.add(3, T.TOWER_D, m([[0.73, -0.86], [0.88, -0.8], [0.73, -0.76]])); } blades(p, -2.6, 2.6, 0.5, 6, 0.6, [T.THATCH_D, T.BARK]);
}
/** Reste eines Orkzugs in Angmar: Rippen, ein rostiger Helm, eine zerbrochene Klinge. */
function angmarRemains(p) {
  const s = side(p); ground(p, 0, 0.1, 3, 0.6, T.ASH); p.group(); for (let i = 0; i < 5; i++) { const x = s * (-1.7 + i * 0.4); line(p, 0, T.WHITE_D, chaikin([[x, 0.2], [x - 0.2 * s, -0.7 + i * 0.06], [x + 0.35 * s, -1 + i * 0.1]], 1, false), 0.13, 0.05); } line(p, 0, T.WHITE_D, [[s * -2.1, 0.24], [s * 0.2, 0.2]], 0.16, 0.1);
  p.group(); shape(p, 0, T.BARK_L, chaikin([[s * 0.9, 0.3], [s * 0.86, -0.3], [s * 1.3, -0.72], [s * 1.8, -0.4], [s * 1.9, 0.26]], 1), 0.07); line(p, 2, T.BARK_D, [[s * 1.3, -0.6], [s * 1.36, 0.2]], 0.08); line(p, 0, T.ROCK_D, [[s * 2.2, 0.4], [s * 2.9, -0.5]], 0.2, 0.12); p.add(1, T.SNOW_S, chaikin(blob(0.2, 0.36, 1.3, 0.14, 9, p.rng, 0.2), 1), THIN); blades(p, -2.8, 2.8, 0.4, 9, 0.6, [T.THATCH_D, T.ASH]);
}
/** Torfstich in Dunland: gestapelte Soden, Spaten, dunkle Wanne. */
function peatStack(p) {
  const s = side(p); ground(p, 0, 0.2, 3.8, 0.8, T.BARK_D); p.group(); for (let k = 0; k < 4; k++) for (let i = 0; i < 5 - k; i++) shape(p, k, any(p, [T.BARK_D, T.BARK, T.BARK]), rect(s * -0.6 - 1.4 + i * 0.62 + k * 0.31, -0.34 - k * 0.36, s * -0.6 - 0.84 + i * 0.62 + k * 0.31, -k * 0.36), 0.06); line(p, 0, T.INK, [[s * 2, 0.3], [s * 2.4, -2.4]], 0.17); line(p, 1, T.BARK_L, [[s * 2, 0.3], [s * 2.4, -2.4]], 0.11); line(p, 1, T.BARK_L, [[s * 2.4 - 0.28, -2.4], [s * 2.4 + 0.28, -2.44]], 0.13); shape(p, 1, T.ROCK_D, [[s * 2 - 0.22, -0.3], [s * 2 + 0.26, -0.26], [s * 2 + 0.16, 0.44], [s * 2 - 0.2, 0.4]], 0.05); blades(p, -3.6, 3.6, 0.6, 14, 0.7, DRY);
}

const S = (id, stage, every, scale, [up, down, half], draw, shapes, o = {}) => ({ id: `eriador-nah-${id}`, stage, every, scale, up, down, half, draw, shapes, variants: 5, apart: true, ...o });
export const SCATTER = [
  S("gaense", 5, 9, 0.44, [2.6, 0.9, 5], geese, [[2985, 1050, 70, 55]], { by: ["hof", 16] }),
  S("schubkarre", 6, 8, 0.44, [2.5, 0.6, 3], barrow, [[2985, 1050, 70, 55], [3235, 1048, 34, 26]], { by: ["hof", 14] }),
  S("wurzeln", 5, 7, 0.48, [2, 0.9, 4], oldRoots, [[3108, 1064, 34, 42]], { wood: true }),
  S("kalte-senke", 5, 11, 0.48, [2, 1, 4.6], coldHollow, [[3154, 1070, 30, 44]]),
  S("hagebutten", 5, 9, 0.46, [3, 0.6, 2.9], roseHips, [[3335, 1030, 56, 60]]),
  S("farn-zapfen", 6, 7, 0.46, [2.5, 0.7, 3.2], conesAndFern, [[3556, 1045, 46, 46]], { wood: true }),
  S("stechpalme", 5, 12, 0.52, [4, 0.6, 2.6], holly, [[3486, 1318, 60, 48]]),
  S("schneehuhn", 5, 10, 0.44, [1.7, 0.9, 3.6], ptarmigan, [[3040, 596, 70, 34]]),
  S("orkreste", 5, 10, 0.46, [1.6, 0.8, 3.5], angmarRemains, [[3440, 690, 62, 52]]),
  S("torfstich", 5, 12, 0.46, [3, 1, 4.2], peatStack, [[3420, 1480, 60, 50]]),
];
