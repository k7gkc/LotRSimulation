/** Weißes Gebirge, Anórien, Minas Tirith und Ithilien aus der Nähe: bearbeiteter Stein, alte Zeichen, ein Land in Erwartung des Angriffs. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { cliff, line, nature, oval, rect, shape, smoke } from "../../hires_kit.js";
import { blossoms, cart, folk, log, steed, stump, sub } from "./figures.js";
import { arrow, barrel, basket, bedroll, boulder, bow, coil, crate, dryWall, fern, ferns, fire, grass, helm, herb, jug, pack, pot, quiver, r, rail, rod, rose, sack, shadow, shield, spears, stoneBlock, sword, worn } from "./nah_bausteine.js";

const WET = fx({ a: 0.8, feather: 0.25 }), DIM = fx({ a: 0.5, soft: true });

/** Altes Wasserbecken im Farn: gehauener Rand mit Ranken und einem Riss, Seerosenblätter, Schwertlilien. */
function basin(p) {
  for (const [x, y, k, n] of [[-4.6, -0.6, 1, 5], [4.4, -0.9, 1.1, 5], [-1.6, -1.5, 0.8, 4], [2, -1.6, 0.8, 4]]) ferns(p, x, y, k, n);
  shadow(p, 0, 0.9, 4.6, 0.7);
  p.group(); // Rand aus gehauenen Blöcken, rechts eingebrochen
  const ring = (a, rx, ry, dy = 0) => [Math.cos(a) * rx, -0.2 + Math.sin(a) * ry + dy], N = 14;
  shape(p, 0, T.STONE, Array.from({ length: 24 }, (_, i) => ring((i / 24) * 6.283, 4.05, 1.32, 0.45)), 0.1);
  for (let i = 0; i < N; i++) {
    if (i === 1) continue; // fehlender Block
    const a = (i / N) * 6.283 + 0.03, b = ((i + 1) / N) * 6.283 - 0.03, drop = i === 2 ? 0.22 : 0;
    shape(p, 2, i % 3 ? T.STONE_L : T.WHITE_D, [ring(a, 4, 1.3, drop), ring((a + b) / 2, 4.04, 1.32, drop), ring(b, 4, 1.3, drop), ring(b, 3.3, 0.95, drop), ring((a + b) / 2, 3.33, 0.96, drop), ring(a, 3.3, 0.95, drop)], 0.06);
    if (b < 3.2) p.add(4, T.STONE, [ring(a, 4, 1.3, drop), ring((a + b) / 2, 4.04, 1.32, drop), ring(b, 4, 1.3, drop), ring(b, 4.02, 1.3, 0.46), ring(a, 4.02, 1.3, 0.46)]);
    if (i % 2) line(p, 5, T.HATCH, [ring(a + 0.08, 3.62, 1.1, drop), ring((a + b) / 2, 3.74, 1.18, drop), ring(b - 0.08, 3.62, 1.1, drop)], 0.06); // Rankenrelief
  }
  p.group(); p.add(0, T.INK, oval(0, -0.16, 3.32, 0.98, 26)); p.add(1, T.WATER, oval(0, -0.1, 3.2, 0.88, 26)); p.add(1, T.PINE_D, oval(0, -0.1, 3.2, 0.88, 26), fx({ a: 0.5 })); // dunkles, stehendes Wasser
  p.add(2, T.WATER_L, chaikin([[-2.6, -0.3], [-1, -0.75], [0.6, -0.72], [-0.8, -0.42]], 1), WET);
  for (const [x, y, rx] of [[-1.7, 0.18, 0.46], [-0.8, 0.36, 0.38], [1.5, 0.2, 0.42], [2.1, -0.12, 0.3]]) { p.add(3, T.LEAF_D, oval(x, y + 0.03, rx, rx * 0.34, 12)); p.add(4, T.LEAF_M, oval(x, y, rx * 0.9, rx * 0.28, 12)); line(p, 5, T.WATER, [[x, y], [x + rx, y - 0.05]], 0.05); }
  p.add(6, T.WHITE, oval(-0.75, 0.24, 0.16, 0.12, 7)); p.add(7, T.GOLD, oval(-0.75, 0.22, 0.05, 0.05, 6));
  p.group(); for (const [x, y, s] of [[3, 0.75, 1], [3.5, 0.5, 1], [2.7, 0.9, -1]]) { line(p, 0, T.LEAF_D, [[x, y + 0.3], [x + s * 0.12, y - 1], [x + s * 0.4, y - 1.8]], 0.2, 0.03); line(p, 0, T.LEAF_M, [[x - 0.12, y + 0.3], [x - 0.35, y - 1.4]], 0.17, 0.03); }
  for (const [x, y] of [[3.2, -1.25], [2.75, -0.75]]) { line(p, 1, T.LEAF_D, [[x, y + 1.5], [x, y]], 0.08); for (const s of [-1, 0, 1]) p.add(2, s ? T.ROOF_BD : T.ROOF_B, chaikin([[x, y + 0.1], [x + s * 0.32 - 0.1, y - 0.22], [x + s * 0.42, y - (s ? 0.02 : 0.45)], [x + s * 0.2 + 0.12, y + 0.12]], 1)); } // Schwertlilien
  p.add(4, T.MOSS, blob(-3.7, 0.15, 0.75, 0.26, 9, p.rng, 0.35)); p.add(4, T.MOSS, blob(-1.5, 1.1, 0.8, 0.2, 9, p.rng, 0.35));
  stoneBlock(p, 4.7, 1.35, 1, 0.55, undefined, 0.2);
  ferns(p, -4.4, 1.2, 0.75, 4); grass(p, 0, 1.45, 5, 0.3, 26, 0.6);
}

/** Der Gefallene aus dem Süden: scharlachroter Mantel, goldener Reif am dunklen Haar, das Schwert in der Hand zerbrochen. */
function southron(p) {
  worn(p, 0, 0.3, 4.4, 1, T.EARTH, 6); ferns(p, -4, -0.5, 0.85, 5); ferns(p, 4, -0.4, 0.8, 5); shadow(p, 0.2, 0.4, 3.4, 0.5);
  const q = sub(p, 0.2, 0.3, 1.25).group();
  rod(q, 0, T.BARK_D, [[1.2, -0.1], [2, -0.4], [2.7, 0.02]], 0.3, 0.22, 0.1); rod(q, 0, T.BARK_D, [[1.2, 0.1], [2.1, 0.35], [2.8, 0.3]], 0.3, 0.22, 0.1);
  shape(q, 2, T.ROOF_R, chaikin([[-1.5, 0.05], [-1.3, -0.65], [-0.4, -0.9], [0.6, -0.75], [1.5, -0.35], [1.9, 0.5], [0.8, 0.75], [-0.4, 0.45], [-1.1, 0.4]], 1), 0.1); // Mantel, Gesicht zum Boden
  for (const c of [[[-0.9, -0.65], [-0.2, -0.2], [0.2, 0.5]], [[0, -0.8], [0.7, -0.25], [1, 0.6]], [[0.7, -0.65], [1.3, -0.1], [1.6, 0.45]]]) line(q, 4, T.ROOF_RD, chaikin(c, 1, false), 0.16, 0.04); line(q, 5, T.GOLD_D, chaikin([[1.5, -0.35], [1.88, 0.45], [0.85, 0.7], [-0.4, 0.4]], 1, false), 0.08);
  shape(q, 4, T.TOWER_D, chaikin([[-2.25, 0], [-2.2, -0.5], [-1.75, -0.7], [-1.35, -0.4], [-1.4, 0.05]], 1), 0.09); line(q, 6, T.TOWER_M, chaikin([[-1.9, -0.05], [-2.3, 0.25], [-2.8, 0.3]], 1, false), 0.2, 0.07); for (const t of [0.35, 0.7]) line(q, 7, T.GOLD, [[-1.95 - t * 0.85, 0.02 + t * 0.2], [-2.02 - t * 0.85, 0.24 + t * 0.2]], 0.07); // Zöpfe mit Gold
  line(q, 7, T.GOLD, chaikin([[-1.5, -0.62], [-1.28, -0.3], [-1.38, 0.08]], 1, false), 0.17); // Halsreif
  rod(q, 6, T.BARK, [[-0.9, 0.1], [-1.4, 0.75], [-1.9, 0.9]], 0.22, 0.16, 0.08); arrow(q, 8, [0.7, -2.1], [0.45, -0.5], T.LEAF_M);
  sword(p, -2.3, 1.45, 0.02, 2.4, { broken: true, hilt: T.GOLD_D }); p.group(); shape(p, 0, T.STONE_L, [[0.3, 1.7], [1.3, 1.5], [1.7, 1.62], [0.4, 1.9]], 0.06); // abgebrochene Spitze
  arrow(p, 1, [3, -1.4], [3.3, 0.3], T.LEAF_M); grass(p, 0, 1.4, 4.2, 0.4, 28, 0.65);
}

/** Station der Botenreiter: Stall aus Bruchstein, gesatteltes Pferd, Wasserfass und Laterne. */
function post(p) {
  worn(p, 0.5, 0.2, 5.6, 1.1, T.EARTH); shadow(p, -1.2, 0, 4.2, 0.5);
  p.group(); shape(p, 0, T.STONE_L, [[-4.7, 0], [-4.7, -2.8], [1.6, -2.8], [1.6, 0]], 0.12); p.add(2, T.STONE, [[0.6, -2.8], [1.6, -2.8], [1.6, 0], [0.4, 0]]);
  for (let i = 0; i < 15; i++) { const x = r(p, -4.4, 1), y = r(p, -2.5, -0.3); line(p, 3, T.HATCH, [[x, y], [x + 0.6, y]], 0.07); }
  p.add(4, T.INK, [[-3.9, 0], [-3.9, -1.9], [-2, -1.9], [-2, 0]]); rod(p, 5, T.BARK, [[-4, -1.95], [-1.9, -1.95]], 0.24); rod(p, 5, T.BARK_L, [[-3.9, -0.9], [-2, -0.9]], 0.16);
  shape(p, 4, T.BARK, [[-0.7, 0], [-0.7, -1.8], [0.3, -1.8], [0.3, 0]], 0.09); line(p, 6, T.BARK_D, [[-0.2, -1.75], [-0.2, 0]], 0.07);
  shape(p, 7, T.ROCK_M, [[-5.2, -2.6], [-4.2, -4.4], [1.1, -4.4], [2.2, -2.6]], 0.12); p.add(9, T.ROCK_D, [[0, -4.4], [1.1, -4.4], [2.2, -2.6], [0.6, -2.6]]); for (const f of [0.35, 0.7]) line(p, 10, T.HATCH, [[-4.2 - f, -4.4 + f * 1.8], [1.1 + f * 1.1, -4.4 + f * 1.8]], 0.07);
  const q = sub(p, -3, -0.1, 0.8, -1).group(); shape(q, 0, T.BARK, chaikin([[-0.2, -2], [0.3, -2.7], [1.3, -1.9], [1.1, -1.6], [0.4, -1.8], [0.3, -1.1], [-0.3, -1.1]], 1), 0.1); // Kopf über der Stalltür
  p.group(); rod(p, 0, T.BARK, [[2.5, 0.3], [2.5, -3.3]], 0.22); rod(p, 0, T.BARK, [[2.5, -3.2], [3.2, -3.2]], 0.13); shape(p, 2, T.WINDOW, rect(3, -3.1, 3.4, -2.5), 0.09); p.add(1, T.GLOW, oval(3.2, -2.8, 0.8, 0.7, 12), DIM);
  shadow(p, 4.4, 0.4, 2.3); steed(p, 4.3, 0.4, 0.9, 1, T.STONE_L, {}); const w = sub(p, 4.1, -2.7, 0.62).group(); shape(w, 0, T.BARK, chaikin([[-1.2, -0.5], [0, -0.1], [1.1, -0.7], [1, 0.4], [0.3, 1.4], [-0.5, 1.3], [-1.1, 0.4]], 1), 0.12);
  folk(p, 1.9, 0.7, 0.95, T.TOWER_M, { hair: T.BARK_D }); barrel(p, -5.6, 0.4, 0.75, { open: true }); grass(p, 0, 0.9, 5.8, 0.3, 18, 0.7);
}

/** Winterpferch der Hirten von Lamedon: Trockenmauer, Hütte, Schafe und ein Hund. */
function fold(p) {
  dryWall(p, [[-5.2, -1.6], [-3.2, -3], [1.2, -3.3], [4.6, -2.3], [5.6, -0.6]], 1.1);
  worn(p, 0, -0.9, 4.6, 1.3, T.EARTH);
  shadow(p, -3.1, -1.3, 1.7); p.group(); shape(p, 0, T.STONE, [[-4.6, -1.3], [-4.6, -2.9], [-1.9, -2.9], [-1.9, -1.3]], 0.1); p.add(2, T.INK, [[-3.6, -1.3], [-3.6, -2.4], [-2.8, -2.4], [-2.8, -1.3]]); shape(p, 3, T.THATCH_D, [[-5, -2.7], [-4.2, -4.3], [-2.2, -4.3], [-1.5, -2.7]], 0.1); for (const a of [-4.2, -3.5, -2.8, -2.2]) line(p, 5, T.HATCH, [[a * 0.95 - 0.2, -4.2], [a, -2.8]], 0.07);
  for (const [x, y, s] of [[-0.6, -1.9, 1], [1.1, -2.2, -1], [2.8, -1.6, 1], [0.4, -0.8, -1], [2.1, -0.5, 1], [3.9, -0.9, -1]]) {
    const q = sub(p, x, y, 0.62, s).group(); shadow(q, 0, 0, 1); q.group(); for (const a of [-0.6, -0.35, 0.4, 0.62]) line(q, 0, T.TOWER_M, [[a, -0.7], [a, 0]], 0.17, 0.12);
    shape(q, 1, T.WHITE_D, chaikin([[-1.05, -0.8], [-0.8, -1.45], [0, -1.6], [0.75, -1.4], [0.95, -0.85], [0.5, -0.5], [-0.6, -0.5]], 2), 0.1); q.add(3, T.WHITE, chaikin([[-0.8, -1.1], [-0.6, -1.42], [0.1, -1.52], [0.3, -1.25], [-0.3, -1.15]], 1));
    shape(q, 4, T.TOWER_M, y < -1.2 ? chaikin([[0.7, -1.35], [1.1, -1.6], [1.5, -1.25], [1.4, -1.05], [0.9, -1.05]], 1) : chaikin([[0.8, -1], [1.2, -0.9], [1.45, -0.3], [1.25, -0.22], [0.85, -0.6]], 1), 0.07);
  }
  dryWall(p, [[-5.4, -0.4], [-4, 0.7], [0, 1.1], [4, 0.8], [5.6, -0.4]], 1, [5, 7]);
  p.group(); for (const f of [0.35, 0.75]) rod(p, 0, T.BARK_L, [[-1.7, 1 - f], [0.6, 1.15 - f]], 0.14); // Gatter
  folk(p, 1.7, 2.2, 0.95, T.BARK, { spear: 4.6, hood: T.THATCH_D }); const d = sub(p, 3.4, 2.1, 0.5).group(); shape(d, 0, T.TOWER_M, chaikin([[-1.3, -0.9], [-1.8, -1.5], [-1, -1.35], [0.7, -1.4], [1.2, -2], [1.9, -1.6], [1.2, -1.2], [0.9, 0], [0.6, 0], [0.5, -0.7], [-0.8, -0.7], [-0.9, 0], [-1.2, 0]], 1), 0.1);
  grass(p, 0, 1.8, 5.6, 0.5, 26, 0.7);
}

/** Trommelstamm der Wildmenschen auf einer Lichtung: hohler Stamm auf zwei Steinen, Schlägel, ein Steinwächter. */
function drum(p) {
  ferns(p, -4, -0.8, 1, 5); ferns(p, 4.2, -0.9, 1, 5); worn(p, 0, 0.3, 4, 0.9, T.EARTH);
  boulder(p, -1.9, 0.3, 1.1, 0.7, undefined, 1); boulder(p, 1.9, 0.3, 1.1, 0.7, undefined, 1); shadow(p, 0, 0.3, 3.2);
  p.group(); shape(p, 0, T.BARK, chaikin([[-3, -0.8], [-2.8, -2], [2.6, -2.15], [3, -1.5], [2.7, -0.7]], 1), 0.13); p.add(2, T.BARK_D, chaikin([[-3, -1.05], [2.9, -1.2], [2.7, -0.7], [-2.9, -0.75]], 1));
  shape(p, 3, T.INK, chaikin([[-1.9, -1.62], [-1.7, -1.85], [1.6, -1.95], [1.8, -1.7], [1.5, -1.58], [-1.6, -1.45]], 1), 0.05); shape(p, 3, T.THATCH_D, oval(-2.95, -1.4, 0.34, 0.6, 14), 0.1); p.add(5, T.INK, oval(-2.95, -1.4, 0.2, 0.4, 12));
  for (const x of [-2.3, 2.25]) for (const d of [0, 0.22]) line(p, 4, T.THATCH, [[x + d, -2.03], [x + d + 0.05, -0.74]], 0.13); for (const x of [-0.8, 0.2, 1.2]) line(p, 4, T.THATCH_D, [[x - 0.3, -0.85], [x, -1.15], [x + 0.3, -0.85]], 0.09); // Bast, Kerben
  p.group(); for (const [a, b] of [[[-0.6, 0.9], [1, 0.45]], [[-0.3, 0.45], [1.2, 0.95]]]) { rod(p, 0, T.BARK_L, [a, b], 0.14, 0.12); shape(p, 2, T.SAND_D, oval(...b, 0.27, 0.23, 9), 0.08); }
  shadow(p, 3.8, 0.6, 1); p.group(); // Hockender Steinwächter
  shape(p, 0, T.ROCK_M, chaikin([[2.9, 0.7], [2.85, -0.4], [3.1, -1.1], [3.2, -2], [3.8, -2.3], [4.4, -2], [4.5, -1.1], [4.8, -0.4], [4.75, 0.7]], 1), 0.11); p.add(2, T.ROCK_D, chaikin([[4, -2.25], [4.4, -2], [4.5, -1.1], [4.8, -0.4], [4.75, 0.7], [4.1, 0.7], [4.2, -0.6]], 1)); line(p, 3, T.INK, [[3.35, -1.72], [4.15, -1.72]], 0.1); line(p, 3, T.INK, [[3.75, -1.7], [3.75, -1.4]], 0.1); line(p, 3, T.HATCH, chaikin([[3, -0.5], [3.7, -0.1], [4.6, -0.5]], 1, false), 0.13); p.add(4, T.MOSS, chaikin([[3.1, -1.9], [3.8, -2.3], [4.1, -2.15], [3.6, -1.95]], 1));
  grass(p, 0, 1.1, 4.6, 0.3, 24, 0.7, [T.MOSS, T.LEAF_D]);
}

/** Wagen der Abziehenden: Frauen, Kinder und Alte verlassen die Stadt nach Süden. */
function wains(p) {
  worn(p, 0, 0.3, 8, 0.8, T.EARTH, 7); p.group(); for (const b of [0.1, 0.65]) line(p, 0, T.BARK, [[-8.6, b + 0.1], [-3, b], [3, b + 0.08], [8.6, b]], 0.08);
  for (const [x, y, c] of [[-4.6, 0, T.SAND], [4.4, 0.1, T.STONE_L]]) { shadow(p, x, y, 3); p.card(x - 1.6, y, () => { steed(p, x - 4.1, y, 0.78, -1, x < 0 ? T.BARK : T.THATCH_D, {}); cart(p, x, y, 0.82, -1, c); p.group(); line(p, 0, T.BARK_D, [[x - 2.8, y - 1.8], [x - 1.4, y - 1.3]], 0.1); }); }
  folk(p, -0.9, 0.7, 0.98, T.ROOF_BD, { hood: T.STONE }); folk(p, 0.1, 0.9, 0.62, T.THATCH_D, { hair: T.BARK_D }); folk(p, -7.2, 0.8, 0.98, T.BARK, { spear: 3.6, hood: T.STONE_L }); folk(p, 7.6, 0.8, 0.95, T.ROOF_RD, { hair: T.TOWER_M });
  basket(p, 6.7, 1, 0.55); sack(p, -2, 1.1, 0.6); grass(p, 0, 1.3, 8, 0.2, 18, 0.6);
}

/** Bauleute am Rammas: Gerüst vor einer Bresche, Kran mit Block, Mörtelwanne. */
function wallRepair(p) {
  worn(p, 0, 0.4, 5.8, 1.1, T.EARTH); shadow(p, 0, 0, 5.4, 0.5);
  p.group(); const top = [[-5.4, -3.2], [-3.2, -3.2], [-2.9, -2.5], [-1.8, -2.4], [-1.4, -1.5], [0.5, -1.4], [0.9, -2.1], [2, -2.2], [2.3, -3.2], [5.4, -3.2]];
  shape(p, 0, T.STONE, [[-5.4, 0], ...top, [5.4, 0]], 0.13); for (let row = 0; row < 7; row++) for (let x = -5.2 + (row % 2) * 0.55; x < 5.2; x += 1.1) { const y = -0.05 - row * 0.45, t = top.findIndex((q, i) => i && x >= top[i - 1][0] && x <= q[0]), h = t > 0 ? Math.max(top[t - 1][1], top[t][1]) : -3.2; if (y - 0.42 < h) continue; p.add(2, [T.STONE_L, T.WHITE_D, T.STONE][Math.floor(r(p, 0, 3))], rect(x, y - 0.4, Math.min(x + 1.03, 5.3), y - 0.03)); }
  for (const s of [-1, 1]) for (const a of [2.9, 4.1, 5.2]) shape(p, 3, T.STONE_L, rect(s * a - 0.35, -3.75, s * a + 0.35, -3.15), 0.09);
  p.group(); for (const x of [-2.6, 0, 2.4]) rod(p, 0, T.BARK_L, [[x, 0.6], [x + 0.05, -3.9]], 0.18, 0.15); for (const y of [-1.3, -2.8]) rod(p, 2, T.BARK_L, [[-3, y], [2.8, y + 0.06]], 0.16); shape(p, 4, T.BARK, [[-2.9, -1.4], [2.7, -1.35], [2.7, -1.16], [-2.9, -1.2]], 0.07); line(p, 3, T.BARK, [[-2.6, 0.4], [0, -1.3]], 0.12);
  p.group(); rod(p, 0, T.BARK, [[4.2, 0.6], [3.4, -5.3]], 0.26, 0.2); rod(p, 0, T.BARK, [[3, 0.6], [3.5, -5.2]], 0.22, 0.18); rod(p, 0, T.BARK, [[3.9, -4], [0.9, -5.1]], 0.22, 0.16); line(p, 2, T.INK, [[1, -5.05], [1, -3.3]], 0.08); line(p, 2, T.INK, [[0.5, -2.9], [1, -3.4], [1.5, -2.9]], 0.07); stoneBlock(p, 1, -2.1, 1.3, 0.8);
  folk(p, -1.2, -1.35, 0.85, T.THATCH_D, { hair: T.BARK_D }); folk(p, 4.9, 0.7, 0.9, T.BARK, { hair: T.TOWER_M }); folk(p, -3.8, 0.8, 0.9, T.ROOF_BD, { hair: T.BARK });
  for (const [x, y] of [[-0.6, 0.8], [0.6, 1], [-0.1, 0.4]]) stoneBlock(p, x, y, 1.05, 0.55); const q = sub(p, -2.4, 1, 0.8).group(); shape(q, 0, T.BARK_L, [[-1, -0.6], [1, -0.6], [0.75, 0], [-0.75, 0]], 0.1); q.add(2, T.WHITE_D, oval(0, -0.6, 0.9, 0.2, 12));
}

/** Verkohlter Belagerungsturm: steht noch schief auf seinen Rädern, die Fallbrücke hängt, das Balkenwerk ist ausgebrannt. */
function siegeTower(p) {
  worn(p, 0, 0.4, 6.4, 1.4, T.ASH, 7); shadow(p, 1.2, 0.3, 5, 0.9);
  const at = (u, v) => [u * lerp(3.1, 2.1, v) + v * 0.9, -1.1 - v * 9.2 + u * 0.12]; // u −1 bis 1 quer, v 0 bis 1 hoch, leicht geneigt
  p.group(); p.add(0, T.INK, [at(-0.94, 0), at(-0.94, 1), at(0.94, 0.9), at(0.94, 0)], fx({ a: 0.8 }));
  for (const v of [0.02, 0.26, 0.5, 0.74]) { rod(p, 2, T.BARK_D, [at(-1, v), at(1, v)], 0.34, 0.3); for (const s of [-1, 1]) if (!(v > 0.6 && s > 0)) rod(p, 1, T.BARK, [at(-0.95 * s, v), at(0.95 * s, v + 0.22)], 0.22, 0.2); }
  for (const [u, v] of [[-1, 1], [1, 0.9], [0.1, 0.8]]) { rod(p, 3, T.BARK, [at(u, 0), at(u, v)], 0.42, 0.28); line(p, 5, T.ASH, [at(u, v * 0.45), at(u, v)], 0.26, 0.26); } // unten Holz, oben Kohle
  for (const [u, v, w, h, t] of [[-0.95, 0.27, 1, 0.24, T.BARK], [0.1, 0.02, 0.85, 0.22, T.BARK_D], [-0.95, 0.76, 0.7, 0.18, T.BARK]]) { const a = (x, y) => at(u + x * w, v + y * h); shape(p, 5, t, [a(0, 0.1), a(0.02, 1), a(1, 0.95), a(0.96, 0.35), a(0.72, 0.5), a(0.56, 0), a(0.3, 0.32)], 0.09); line(p, 7, T.INK, [a(0.4, 0.9), a(0.36, 0.45)], 0.07, 0.03); } // zerrissene Häute
  p.group(); const b = at(-1, 0.8); shape(p, 0, T.TOWER_M, [[b[0], b[1] - 0.2], [b[0], b[1] + 0.25], [b[0] - 3, b[1] + 3], [b[0] - 3.2, b[1] + 2.5]], 0.12); for (const f of [0.25, 0.5, 0.75]) line(p, 2, T.INK, [[b[0] - 3.1 * f, b[1] - 0.2 + 2.7 * f], [b[0] - 3 * f, b[1] + 0.25 + 2.75 * f]], 0.09); line(p, 2, T.ROCK_D, [at(-1, 1), [b[0] - 3, b[1] + 2.5]], 0.12); // Fallbrücke an der Kette
  p.group(); for (const [x, y, k] of [[-2.4, 0.7, 1], [2.7, 0.8, 1]]) { shape(p, 0, T.TOWER_M, oval(x, y - 1.2 * k, 1.2 * k, 1.25 * k, 22), 0.14); shape(p, 2, T.BARK_D, oval(x, y - 1.2 * k, 0.92 * k, 0.95 * k, 20), 0.08); for (const a of [-0.4, 0, 0.4]) line(p, 4, T.INK, [[x + a, y - 2 * k], [x + a, y - 0.4 * k]], 0.08); shape(p, 5, T.ROCK_D, oval(x, y - 1.2 * k, 0.3, 0.3, 10), 0.08); }
  p.group(); for (const [a, c] of [[[4, 0.9], [6.4, -0.2]], [[3.6, 1.3], [5.6, 1.3]], [[-5.6, 1.1], [-3.4, 0.8]], [[5, 0.8], [5.6, -1.6]]]) rod(p, 0, T.TOWER_M, [a, c], 0.28, 0.13);
  smoke(p, 1.4, -10, 0.55); p.group(); arrow(p, 0, [-3.6, -5.4], [-2, -4.4], T.WHITE_D); arrow(p, 0, [-3.4, -3.8], [-2.2, -3], T.WHITE_D); arrow(p, 0, [-4.4, -0.7], [-4, 0.8], T.WHITE_D); grass(p, 0, 1.4, 6, 0.3, 14, 0.6, [T.THATCH_D, T.MOSS]);
}

/** Gestürzte Statue: Haupt und Hand eines Königs zwischen Trommelstücken, Efeu, Pfeilschäfte. */
function fallen(p) {
  shadow(p, 0, 0.5, 4.4, 0.6);
  p.group(); // Säulentrommel, liegend
  shape(p, 0, T.STONE_L, chaikin([[1.7, 0.4], [1.5, -0.6], [1.8, -1.4], [3.6, -1.6], [4.1, -0.7], [3.8, 0.3]], 1), 0.11); shape(p, 2, T.STONE, oval(1.75, -0.5, 0.5, 0.95, 16), 0.1); for (const y of [-1.2, -0.75, -0.3, 0.1]) line(p, 3, T.HATCH, [[2.2, y], [3.9, y - 0.12]], 0.08);
  p.group(); // Haupt mit Kronreif, auf der Wange liegend
  shape(p, 0, T.STONE_L, chaikin([[-3.6, 0.5], [-4, -0.5], [-3.8, -1.7], [-2.9, -2.6], [-1.6, -2.7], [-0.5, -2.1], [0.1, -1.3], [0.35, -0.5], [0.2, 0.2], [-0.6, 0.55]], 1), 0.13); p.add(2, T.STONE, chaikin([[-3.6, 0.5], [-3.9, -0.4], [-3, -0.4], [-1.7, -0.1], [-0.3, 0.1], [0.2, 0.2], [-0.6, 0.55]], 1));
  shape(p, 3, T.WHITE_D, [[-3.4, -2.2], [-2.7, -2.75], [-2, 0.4], [-2.75, 0.55]], 0.08); for (const f of [0.15, 0.5, 0.85]) p.add(5, T.STONE, oval(-3 + f * 0.6, -2.2 + f * 2.5, 0.17, 0.17, 8)); // Reif
  shape(p, 4, T.STONE, chaikin([[-1.75, -1.75], [-1.2, -1.6], [-0.95, -1.1], [-1.1, -0.5], [-1.5, -0.6], [-1.4, -1.1]], 1), 0.06); line(p, 6, T.INK, chaikin([[-1.35, -1.45], [-1.12, -1.1], [-1.2, -0.7]], 1, false), 0.2, 0.08); for (let i = 0; i < 6; i++) line(p, 4, T.STONE, [[-0.9 - i * 0.28, 0.45], [-0.5 - i * 0.3, -0.1]], 0.12, 0.04); line(p, 4, T.INK, [[-1.5, -0.4], [-1.25, 0]], 0.1, 0.04); shape(p, 4, T.STONE_L, chaikin([[-0.9, -1.1], [0.25, -1.05], [0.5, -0.75], [-0.7, -0.6]], 1), 0.07); line(p, 4, T.INK, chaikin([[-0.1, -0.35], [-0.4, -0.2], [-0.35, 0.05]], 1, false), 0.08, 0.04); line(p, 5, T.INK, [[-2.2, -2.65], [-1.9, -1.9], [-2.3, -1.2], [-1.8, -0.6]], 0.08, 0.02); // Auge, Nase, Mund, Riss
  p.group(); shape(p, 0, T.STONE_L, chaikin([[1, 1.3], [0.9, 0.8], [1.7, 0.6], [2.4, 0.5], [2.9, 0.75], [2.4, 0.9], [3, 1.05], [2.5, 1.15], [2.8, 1.4], [1.9, 1.5]], 1), 0.08); // Hand
  p.group(); line(p, 0, T.LEAF_D, chaikin([[-3.9, 0.6], [-3.4, -1], [-3.1, -2.2], [-2, -2.7]], 2, false), 0.09); for (let i = 0; i < 16; i++) { const f = i / 15; p.add(1, i % 2 ? T.LEAF_M : T.LEAF_D, oval(-3.9 + f * 1.9 + r(p, -0.2, 0.2), 0.5 - f * 3.2 + r(p, -0.15, 0.15), 0.2, 0.16, 6)); }
  arrow(p, 2, [-0.9, -4], [-0.7, -2.2], T.WHITE_D); arrow(p, 2, [2.9, -3], [2.7, -1.4], T.TOWER_D); arrow(p, 2, [4.6, -1.1], [4.5, 0.6], T.WHITE_D); grass(p, 0, 1.1, 4.8, 0.5, 26, 0.7);
}

/** Verdecktes Lager der Waldläufer: Tarnplane aus Zweigen, Bogen am Fels, kalte Feuerstelle, grüne Mäntel. */
function hideout(p) {
  cliff(p, [[-5.4, 0], [-4.8, -2.6], [-3, -3.8], [-0.4, -3.5], [2.2, -4.2], [4.4, -3], [5.4, 0]], 0.2);
  p.group(); p.add(0, T.INK, chaikin([[-3.4, 0.2], [-2.8, -1.8], [0.4, -2.2], [1.7, -1.6], [2.2, 0.2]], 1), fx({ a: 0.72 })); shape(p, 1, T.LEAF_D, chaikin([[-4.6, -0.3], [-3.4, -2.1], [0.2, -2.8], [2.4, -2.2], [1.8, -1.6], [0.2, -1.9], [-2.4, -1.3], [-3.6, 0.1]], 1), 0.1);
  for (let i = 0; i < 26; i++) { const f = r(p, 0, 1), x = -4.4 + f * 6.6, y = -0.4 - Math.sin(f * 2.2) * 2 + r(p, -0.35, 0.35); line(p, 3, i % 2 ? T.LEAF_M : T.MOSS, [[x, y], [x + r(p, -0.6, 0.6), y + r(p, 0.1, 0.6)]], 0.24, 0.04); }
  folk(p, -1.4, 0.6, 1, T.LEAF_D, { sit: true, hood: T.LEAF_M }); folk(p, 3.4, 0.4, 1.05, T.MOSS, { hood: T.LEAF_D, spear: 4.8 });
  bow(p, 2.2, 0.3, 0.9, -1); quiver(p, 1.6, 0.4, 0.75); fire(p, 0.4, 1, 0.6, false); pack(p, -3, 0.7, 0.8); bedroll(p, -4.1, 1.1, 0.75, T.LEAF_D);
  ferns(p, -5.1, 0.7, 0.9, 4); ferns(p, 5, 0.7, 0.95, 5); grass(p, 0, 1.4, 5, 0.3, 22, 0.6);
}

/** Mutwillig angehackter Baum, in die Rinde ist ein Auge geschnitten. Daneben Abfall und Beilspuren. */
function eyeTree(p) {
  worn(p, 0, 0.3, 3.4, 0.7, T.EARTH); shadow(p, 0.5, 0.1, 3);
  p.group(); const b = chaikin([[-2.4, 0.4], [-1.2, -0.4], [-1.05, -2.6], [-1.15, -5], [-0.7, -6.8], [-0.4, -5.7], [0, -7.1], [0.35, -5.9], [0.9, -6.4], [1, -4.6], [0.95, -2.2], [1.3, -0.4], [2.5, 0.4], [0.6, 0.1], [-0.8, 0.15]], 1);
  shape(p, 0, T.BARK, b, 0.14); p.add(2, T.BARK_D, chaikin([[0, -7.1], [0.35, -5.9], [0.9, -6.4], [1, -4.6], [0.95, -2.2], [1.3, -0.4], [2.5, 0.4], [0.6, 0.1], [0.4, -3]], 1));
  rod(p, 0, T.BARK, chaikin([[-0.9, -4.6], [-2.2, -5.4], [-2.6, -6.3]], 1, false), 0.42, 0.14); rod(p, 0, T.BARK, [[0.8, -4.9], [2, -5.3]], 0.38, 0.28); shape(p, 2, T.THATCH, oval(2.05, -5.3, 0.13, 0.22, 8), 0.07);
  for (const [y, w] of [[-0.9, 0.9], [-1.25, 0.6]]) shape(p, 3, T.THATCH, [[-1.15, y - 0.15], [-1.15 + w, y + 0.05], [-1.15, y + 0.3]], 0.07); // Beilkerben
  shape(p, 4, T.THATCH, chaikin([[-0.95, -3.25], [0, -4], [0.9, -3.25], [0, -2.5]], 2), 0.12); line(p, 6, T.ROOF_RD, chaikin([[-0.72, -3.25], [0, -3.78], [0.7, -3.25], [0, -2.72], [-0.72, -3.25]], 1, false), 0.13); p.add(6, T.INK, chaikin([[0, -3.72], [0.14, -3.25], [0, -2.78], [-0.14, -3.25]], 1)); line(p, 6, T.ROOF_RD, [[0.1, -2.6], [0.05, -1.9]], 0.1, 0.03);
  p.group(); for (let i = 0; i < 12; i++) { const x = r(p, -2.8, 2.4), y = r(p, 0.3, 1); shape(p, 0, T.THATCH, [[x, y], [x + 0.35, y - 0.12], [x + 0.4, y + 0.05]], 0.05); }
  sword(p, 2.6, 0.7, 0.2, 1.6, { hilt: T.TOWER_M, broken: true }); p.group(); line(p, 0, T.WHITE_D, [[-3, 0.8], [-2.2, 0.6]], 0.16); for (const [x, y] of [[-3.05, 0.72], [-3, 0.9], [-2.2, 0.52], [-2.15, 0.68]]) p.add(1, T.WHITE_D, oval(x, y, 0.12, 0.1, 7));
}

/** Verlassener Rastplatz am See: Zwei Bündel fehlen, ihr Abdruck ist noch im Gras, eine Schleifspur führt zum Wasser. */
function partedCamp(p) {
  worn(p, 0, 0.3, 5.6, 1.3, T.HILL_D, 7); shadow(p, 0, 0.3, 1.4);
  fire(p, 0, 0.2, 1.2, false);
  for (const [x, y, k, s, t] of [[-4.4, -0.3, 1.25, 1, T.BARK], [-3, 0.2, 1.05, -1, T.LEAF_D]]) { shadow(p, x, y, 1.1 * k); pack(p, x, y, k, s, t); }
  shadow(p, 3.3, -0.2, 1.3); bedroll(p, 3.2, -0.3, 1.15, T.STONE); pot(p, 1.9, 0.1, 0.75);
  p.group(); for (const [x, y] of [[-2.6, 1.5], [-0.9, 1.7]]) { p.add(0, T.HILL_D, blob(x, y, 0.85, 0.36, 12, p.rng, 0.15), fx({ a: 0.9, soft: true })); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; line(p, 1, T.THATCH_D, [[x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.95, y + Math.sin(a) * 0.38]], 0.09, 0.03); } } // hier standen die beiden anderen
  p.group(); for (const d of [0, 0.7]) line(p, 0, T.EARTH, chaikin([[1.4, 1.6 + d * 0.5], [3.4, 1.2 + d * 0.6], [5.8, 1.3 + d * 0.7]], 1, false), 0.26, 0.12, fx({ a: 0.8, soft: true })); // Kielspur
  p.group(); for (let i = 0; i < 8; i++) p.add(0, T.BARK, oval(0.2 + i * 0.62, 1.05 + (i % 2) * 0.24, 0.15, 0.08, 7), DIM);
  p.group(); rod(p, 0, T.BARK_L, [[3.6, 0.7], [5.9, 0.2]], 0.14); shape(p, 1, T.BARK_L, chaikin([[5.8, 0.1], [6.4, -0.1], [7, -0.05], [6.6, 0.25], [5.9, 0.35]], 1), 0.08);
  grass(p, 0, 1.6, 5.8, 0.7, 34, 0.75, [T.LEAF_D, T.HILL_D, T.MOSS]); blossoms(p, -0.5, 1.6, 5, 0.6, 10, T.GOLD);
}

/** Bauernhof hinter dem Außenwall: Haus aus Bruchstein, Darre für Hopfen, Pflug, Beete. */
function farm(p) {
  worn(p, 0, 0.4, 6.4, 1.4, T.EARTH, 6); shadow(p, -1.4, 0, 4.4, 0.6);
  p.group(); shape(p, 0, T.WHITE_D, [[-5, 0], [-5, -2.6], [0.6, -2.6], [0.6, 0]], 0.13); p.add(2, T.STONE, [[-0.3, -2.6], [0.6, -2.6], [0.6, 0], [-0.6, 0]]); for (const x of [-4.3, -1.6]) { shape(p, 3, T.INK, rect(x, -1.8, x + 0.65, -1), 0.06); line(p, 5, T.BARK_L, [[x + 0.33, -1.8], [x + 0.33, -1]], 0.09); } shape(p, 3, T.BARK, [[-3.1, 0], [-3.1, -1.6], [-2.6, -1.85], [-2.1, -1.6], [-2.1, 0]], 0.08);
  shape(p, 6, T.THATCH, chaikin([[-5.6, -2.3], [-4.5, -4.5], [0, -4.5], [1.2, -2.3], [-2.2, -2.45]], 1), 0.13); p.add(8, T.THATCH_D, [[-0.9, -4.45], [0, -4.5], [1.1, -2.35], [-0.4, -2.45]]); for (let i = 0; i < 12; i++) line(p, 9, T.HATCH, [[-4.4 + i * 0.39, -4.4], [-5.2 + i * 0.52, -2.5]], 0.07); shape(p, 5, T.STONE_L, rect(-4, -5.4, -3.3, -4.3), 0.09); smoke(p, -3.6, -5.4, 0.45);
  shadow(p, 2.9, 0.2, 1.7); p.group(); shape(p, 0, T.STONE_L, [[1.8, 0.2], [1.85, -3], [4.1, -3], [4.2, 0.2]], 0.12); p.add(2, T.STONE, [[3.3, -3], [4.1, -3], [4.2, 0.2], [3.2, 0.2]]); shape(p, 3, T.ROOF_R, [[1.5, -2.8], [2.9, -5.7], [4.5, -2.8]], 0.12); p.add(5, T.ROOF_RD, [[2.9, -5.7], [4.5, -2.8], [3.2, -2.8]]); shape(p, 6, T.WHITE, [[2.6, -5.4], [2.8, -6.3], [3.3, -6], [3.2, -5.2]], 0.08); p.add(4, T.INK, rect(2.5, -1.4, 3.1, 0.1)); // Darre
  p.group(); for (let i = 0; i < 4; i++) { const y = 1 + i * 0.36; line(p, 0, T.BARK, [[-5.8 + i * 0.3, y], [0.8 + i * 0.3, y]], 0.17, 0.12); for (let j = 0; j < 12; j++) p.add(1, j % 2 ? T.LEAF_M : T.LEAF_D, blob(-5.6 + i * 0.3 + j * 0.55, y - 0.1, 0.2, 0.16, 7, p.rng, 0.3)); }
  p.group(); rod(p, 0, T.BARK_L, [[2.2, 1.6], [4.6, 1.2], [5.6, 0.2]], 0.18, 0.13); rod(p, 0, T.BARK_L, [[4.4, 1.2], [5.9, 0.6]], 0.14, 0.11); shape(p, 2, T.ROCK_D, [[3, 1.5], [4, 1.35], [3.3, 2.1]], 0.08); folk(p, 6.1, 1.3, 0.92, T.BARK, { hair: T.TOWER_M }); // Pflug
}

/** Elbenseil im Emyn Muil: eine lange, zerklüftete Wand, das graue Seil hängt frei bis zum Fuß, unten warten zwei Gestalten. */
function rope(p) {
  cliff(p, [[-8.6, 0.4], [-8, -3.2], [-6.6, -5.8], [-4.4, -8.6], [-1.4, -9.4], [2, -9], [4.4, -7.2], [6.4, -4.8], [7.8, -2.2], [8.6, 0.4]], 2.4);
  cliff(p, [[-7.6, 0.9], [-7, -2], [-5.4, -3.4], [-3.4, -2.6], [-2.8, 0.9]], -4.4); cliff(p, [[3, 1], [3.6, -2.4], [5.2, -3.2], [6.8, -1.6], [7.4, 1]], 5.4); // vorgelagerte Rippen
  p.group(); for (const pts of [[[-3.4, -7.8], [-3, -5.6], [-3.5, -3.4]], [[2.6, -7.8], [2.4, -5], [3, -3.2]], [[-1.4, -8.6], [-1.6, -6], [-1.2, -3.6], [-1.6, -0.8]]]) line(p, 0, T.INK, pts, 0.13, 0.04); for (const [x, y, w] of [[-2.2, -5.2, 1.6], [1.5, -3.4, 1.9], [1.4, -6.6, 1.4], [-2.1, -2.6, 1.2]]) { line(p, 0, T.ROCK_D, [[x - w / 2, y], [x + w / 2, y + 0.12]], 0.22, 0.08); line(p, 1, T.ROCK_L, [[x - w / 2, y - 0.16], [x + w * 0.3, y - 0.08]], 0.1, 0.03); }
  p.group(); shape(p, 0, T.BARK, chaikin([[-0.9, -8.8], [-0.6, -9.7], [-0.8, -10.5], [-0.2, -10.7], [0, -9.8], [0.5, -8.9]], 1), 0.1); for (const [a, b] of [[-1.5, -11.2], [0.5, -11.4]]) line(p, 0, T.BARK, [[-0.5, -10.4], [a, b]], 0.18, 0.05); // Baumstumpf an der Kante
  const c = chaikin([[-0.45, -9.8], [0.1, -8.8], [0.25, -6.5], [0, -4], [0.3, -1.6], [0.1, 0.1]], 2, false); line(p, 2, T.SHADOW, c.map(([x, y]) => [x + 0.24, y + 0.1]), 0.2); line(p, 3, T.INK, c, 0.3); line(p, 4, T.WHITE, c, 0.17); coil(p, 0.6, 0.8, 0.7, T.WHITE_D);
  folk(p, -1.4, 1.2, 0.72, T.STONE, { hood: T.STONE_L }); folk(p, 1.9, 1.1, 0.72, T.ASH, { hood: T.STONE });
  boulder(p, -3.6, 1.3, 1.6, 0.9); boulder(p, -5.6, 1.2, 1, 0.5); boulder(p, 3.2, 1.3, 1.1, 0.6); grass(p, 0, 1.4, 7, 0.3, 14, 0.6, [T.THATCH_D, T.MOSS]);
}

export const DETAILS = [
  {
    id: "gondor-nah-becken", x: 4144, y: 1827, stage: 5, scale: 0.55, up: 4, down: 2.4, half: 7.6,
    name_de: "Das Becken im Farn", name_en: "The Basin among the Ferns",
    text_de: "Ein kleines Wasser in einem gehauenen Becken, der Rand voller Moos und halb verfallen. Ithilien war einst der Garten Gondors, und es duftet noch danach.",
    text_en: "A little water in a hewn basin, its rim mossy and half broken. Ithilien was once the garden of Gondor, and it still smells like one.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: basin,
  },
  {
    id: "gondor-nah-suedlaender", x: 4162, y: 1916, stage: 5, clear: true, scale: 0.6, up: 3.2, down: 2, half: 6.9, days: [168, 176],
    name_de: "Gold und Scharlach", name_en: "Gold and Scarlet",
    text_de: "Ein zerbrochenes Schwert, ein roter Mantel, ein goldener Reif. Wer war der Mann aus dem Süden, und welche Drohung trieb ihn so weit von zu Hause fort? Sam hätte es gern gewusst.",
    text_en: "A broken sword, a red cloak, a golden collar. Who was the man from the South, and what threat drove him so far from home? Sam would have liked to know.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: southron,
  },
  {
    id: "gondor-nah-botenpferd", x: 3985, y: 1802, stage: 5, scale: 0.5, up: 6, down: 1.4, half: 7, place: "Erelas",
    name_de: "Pferde für die Boten", name_en: "Horses for the Errand-riders",
    text_de: "Unter den Feuerbergen stehen Tag und Nacht frische Pferde bereit. Wer Nachricht nach Rohan bringt oder nach Süden, wechselt hier und reitet weiter.",
    text_en: "Below the beacon hills fresh horses stand ready day and night. Whoever bears word to Rohan or the south changes mounts here and rides on.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: post,
  },
  {
    id: "gondor-nah-pferch", x: 3708, y: 1882, stage: 4, scale: 0.52, up: 5, down: 2.6, half: 6.6,
    name_de: "Winterpferch in Lamedon", name_en: "Winter Fold in Lamedon",
    text_de: "Eine Mauer aus Lesesteinen, eine niedrige Hütte und ein Hund, der alles im Blick hat. Wenn es in den Bergen unruhig wird, bleiben die Herden nachts enger beisammen.",
    text_en: "A wall of field stones, a low hut and a dog that misses nothing. When the mountains grow uneasy, the flocks are kept closer at night.",
    canon: "frei", source: "Frei ergänzt (belegt: Lamedon, dessen Bergvolk nur wenige Männer schickte, in Buch V, Kapitel 1; erfunden: der Pferch)", draw: fold,
  },
  {
    id: "gondor-nah-trommel", x: 4040, y: 1797, stage: 5, scale: 0.52, up: 3.6, down: 1.6, half: 7.8, place: "Eilenach", clear: true,
    name_de: "Trommeln im Wald", name_en: "Drums in the Forest",
    text_de: "Nachts antwortet im Drúadan-Wald eine Trommel der anderen. Die Wildmenschen sprechen so über weite Wege, und sie wissen genau, wie viele auf der Straße warten.",
    text_en: "By night one drum answers another in Drúadan Forest. The Wild Men speak so over long distances, and they know exactly how many are waiting on the road.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 5", draw: drum,
  },
  {
    id: "gondor-nah-wagen", x: 4045, y: 1955, stage: 4, scale: 0.52, up: 4.4, down: 1.8, half: 11.6, clear: "all", place: "Lossarnach & Lebennin", days: [167, 170],
    name_de: "Die Wagen nach Süden", name_en: "The Wains Going South",
    text_de: "Frauen, Kinder und Alte verlassen Minas Tirith, ehe die Straße gesperrt wird. Die Wagen sind schwer beladen, und niemand winkt lange zurück.",
    text_en: "Women, children and the old leave Minas Tirith before the road is closed. The wains are heavily laden, and no one waves for long.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: wains,
  },
  {
    id: "gondor-nah-hof", x: 4089, y: 1904, stage: 4, scale: 0.5, up: 8.4, down: 2.6, half: 7.2, clear: "all", days: [0, 172], place: "Minas Tirith",
    name_de: "Ein Hof am Pelennor", name_en: "A Farmstead on the Pelennor",
    text_de: "Obstgärten, Darren und volle Scheunen: Das Land vor der Stadt ist reich und gut bestellt. Noch steht das Haus. Der Bauer pflügt, als wäre es ein Frühling wie jeder andere.",
    text_en: "Orchards, oast-houses and full barns: the land before the City is rich and well tilled. The house still stands. The farmer ploughs as though this were a spring like any other.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: farm,
  },
  {
    id: "gondor-nah-mauerbau", x: 4094, y: 1849, stage: 5, scale: 0.5, up: 5.8, down: 1.6, half: 6, place: "Minas Tirith", days: [160, 171],
    name_de: "Maurer am Außenwall", name_en: "Masons at the Outer Wall",
    text_de: "Überall am Rammas Echor flicken Männer die Breschen. Ein Reiter hält an und rät ihnen, die Kellen liegen zu lassen und die Schwerter zu schärfen.",
    text_en: "All along the Rammas Echor men are mending the breaches. A rider halts and advises them to leave their trowels and sharpen their swords.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: wallRepair,
  },
  {
    id: "gondor-nah-belagerungsturm", x: 4100, y: 1852, stage: 5, scale: 0.5, up: 15, down: 1.9, half: 7, place: "Minas Tirith", clear: true, days: [175, 190],
    name_de: "Turm ohne Heer", name_en: "A Tower without an Army",
    text_de: "Die Mûmakil zogen die Türme über das Feld, doch einer stürzte weit vor der Mauer. Niemand räumt ihn fort, solange es Verwundete zu tragen gibt.",
    text_en: "Mûmakil hauled the towers across the field, but one fell far short of the wall. No one will clear it while there are wounded to carry.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 4 und 6", draw: siegeTower,
  },
  {
    id: "gondor-nah-statue", x: 4163, y: 1852, stage: 5, scale: 0.55, up: 4.4, down: 1.8, half: 5.4, place: "Osgiliath", clear: true,
    name_de: "Ein König im Gras", name_en: "A King in the Grass",
    text_de: "Als Osgiliath noch die Hauptstadt war, säumten steinerne Könige die Straßen. Dieser hier sieht nur noch Efeu und den Himmel. Einige der Pfeile sind neu.",
    text_en: "When Osgiliath was the chief city, kings of stone lined the streets. This one now sees only ivy and sky. Some of the arrows are new.",
    canon: "frei", source: "Frei ergänzt (belegt: das zerstörte Osgiliath in Buch II, Kapitel 2 und Buch V, Kapitel 1; erfunden: diese Statue)", draw: fallen,
  },
  {
    id: "gondor-nah-waldlager", x: 4124, y: 1770, stage: 5, scale: 0.55, up: 5, down: 1.8, half: 8, place: "Field of Cormallen", clear: true, off_mountain: true, days: [150, 172],
    name_de: "Grün auf Grün", name_en: "Green upon Green",
    text_de: "Wer weitergeht, bemerkt sie nicht: Mäntel in Grün und Braun, eine Plane aus Zweigen, kein Feuer. Faramirs Waldläufer beobachten von hier aus die Straße nach Süden.",
    text_en: "Walk on, and you will not notice them: cloaks of green and brown, a roof of boughs, no fire. From here Faramir's Rangers watch the southward road.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: hideout,
  },
  {
    id: "gondor-nah-augenbaum", x: 4167, y: 1804, stage: 6, scale: 0.55, up: 7.4, down: 1.4, half: 3.6, place: "Cair Andros", clear: true,
    name_de: "Das Auge in der Rinde", name_en: "The Eye in the Bark",
    text_de: "Orks haben diesen Baum nicht gefällt, um das Holz zu nutzen. Sie hackten auf ihn ein und schnitten ein Zeichen in die Rinde, damit jeder weiß, wem das Land gehören soll.",
    text_en: "Orcs did not hew this tree for timber. They hacked at it and cut a sign into the bark, so that all should know who claims this land.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: eyeTree,
  },
  {
    id: "gondor-nah-parth-galen", x: 4000, y: 1670, stage: 5, scale: 0.6, up: 2.6, down: 2.6, half: 7.2, clear: true, days: [156, 165],
    name_de: "Kalte Asche", name_en: "Cold Ashes",
    text_de: "Zwei Bündel fehlen, und eines der Boote ist fort. Wer Spuren lesen kann, versteht auch ohne Worte, wohin der Ringträger gegangen ist und mit wem.",
    text_en: "Two packs are missing, and one of the boats is gone. Those who can read signs know without a word where the Ring-bearer went, and with whom.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 10 und Buch III, Kapitel 1", draw: partedCamp,
  },
  {
    id: "gondor-nah-elbenseil", x: 4137, y: 1606, stage: 4, scale: 0.55, up: 11.6, down: 1.8, half: 9.4, off_mountain: true, clear: "all", days: [157, 160],
    name_de: "Das Seil aus Lórien", name_en: "The Rope from Lórien",
    text_de: "Dünn, grau und stark genug für zwei Hobbits. Sam mochte es nicht zurücklassen. Er zog noch einmal daran, und das Seil kam von selbst herunter.",
    text_en: "Thin, grey, and strong enough for two hobbits. Sam hated to leave it behind. He gave it one last pull, and down it came of its own accord.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 1", draw: rope,
  },
];
