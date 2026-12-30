/** Dritte Runde: weitere Orte aus der Nähe. Tarnost, die Furten und Poros behalten ihre Grundzeichnung, Tumladen, Grimslade und Cormallen sind neu gezeichnet. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { archRing, line, nature, oval, rect, shape, smoke } from "../../hires_kit.js";
import { crossingsOfPoros, fordsOfIsen } from "../../pakete/bauwerke/furten.js";
import { tarnost } from "../../pakete/bauwerke/orte.js";
import { cart, folk, steed, stump, sub } from "./figures.js";
import { barrel, basket, bedroll, boulder, crate, dryWall, ferns, fire, grass, r, rail, rod, sack, shadow, shield, spears, stoneBlock, worn } from "./nah_bausteine.js";
import { filtered } from "./nah_korrekturen.js";
import { SMALL as OLD, longhouse, stoneHouse } from "./villages.js";

const WET = fx({ a: 0.8, feather: 0.25 }), SOFT = fx({ a: 0.6, soft: true });
const DRY = [T.THATCH_D, T.MOSS, T.HILL_D], GREEN = [T.MOSS, T.LEAF_D, T.HILL_D];

/** Huhn, 0,6 Einheiten hoch. */
function hen(p, x, y, tone, s = 1) {
  const q = sub(p, x, y, 0.8, s).group(); shape(q, 0, tone, chaikin([[-0.6, -0.75], [-0.35, -0.55], [0.15, -0.6], [0.3, -0.95], [0.5, -0.9], [0.45, -0.4], [0.1, -0.18], [-0.35, -0.2]], 1), 0.06); q.add(2, T.ROOF_R, oval(0.4, -0.98, 0.1, 0.07, 6)); line(q, 0, T.THATCH_D, [[0.02, -0.2], [0.02, 0]], 0.05);
}

/** Tumladen: ein Tal, das Flüchtlinge aufnimmt. Höfe um einen Brunnen, Trockenmauern, Obstbäume, voll beladene Karren. */
function tumladen(p) {
  worn(p, 0, 0.8, 12, 2.2, T.EARTH, 8);
  dryWall(p, [[-15, -4.6], [-9, -6.4], [-2, -7]], 1); for (const [x, y] of [[-12.6, -6.6], [-9.6, -7.6], [-6, -8.2], [-2.8, -8.4]]) nature(p, "tree_leaf_2", x, y, 3, 3.6);
  for (const [x, y, w, h] of [[-7.6, -2.4, 5.4, 3.4], [6.4, -3.4, 5.8, 3.6], [0.4, -4.8, 4.6, 4.4], [11.6, -0.6, 4.4, 2.8]]) { shadow(p, x + 0.4, y, w * 0.6, 0.5); stoneHouse(p, x, y, w, h); }
  p.group(); for (let i = 0; i < 6; i++) rod(p, 0, T.BARK, [[-10.8 + i * 1.3, -2.2], [-10.8 + i * 1.3, -4.8]], 0.13, 0.1); // Weinlaube vor dem linken Hof
  for (let i = 0; i < 22; i++) p.add(3, i % 3 ? T.LEAF_M : T.LEAF_D, blob(-10.8 + (i / 21) * 6.6, -4.9 + r(p, -0.25, 0.3), 0.5, 0.3, 8, p.rng, 0.3)); for (let i = 0; i < 7; i++) p.add(4, T.ROOF_BD, oval(-10.2 + i * 0.95, -4.35, 0.13, 0.22, 7));
  shadow(p, 0.4, 0.4, 1.5); p.group(); shape(p, 0, T.STONE_L, [[-1.1, 0.4], [-1.1, -0.8], [1.9, -0.8], [1.9, 0.4]], 0.1); shape(p, 2, T.WATER, oval(0.4, -0.85, 1.4, 0.34, 16), 0.1); for (const x of [-0.9, 1.7]) rod(p, 3, T.STONE, [[x, -0.7], [x, -3]], 0.26); rod(p, 5, T.BARK, [[-1.2, -3], [2, -3]], 0.24); line(p, 5, T.INK, [[0.4, -2.9], [0.4, -1]], 0.06);
  cart(p, -6.4, 2.6, 0.9, -1); steed(p, -10.8, 2.6, 0.85, -1, T.BARK, {}); cart(p, 7, 2.8, 0.85, -1, T.SAND);
  for (const [x, y, k, t, h] of [[2.8, 1.4, 0.95, T.ROOF_RD, T.WHITE_D], [4, 1.8, 0.6, T.LEAF_M, undefined], [-2.4, 2.2, 0.9, T.THATCH_D, T.BARK], [-3.4, 2.6, 0.55, T.ROOF_BD, undefined], [10.8, 2.2, 0.92, T.BARK_L, T.STONE]]) { shadow(p, x, y, 0.7); folk(p, x, y, k, t, { hood: h, hair: h === undefined ? T.BARK_D : undefined }); }
  crate(p, 3, 3.4, 0.7); sack(p, 1.8, 3.4, 0.8); basket(p, -1, 3.3, 0.7, T.ROOF_R); bedroll(p, 4.8, 3.5, 0.8, T.ROOF_BD);
  for (const [x, y, t, s] of [[-4.6, 0.2, T.WHITE, 1], [-5.6, 0.7, T.BARK_L, -1], [8.2, 0.4, T.WHITE_D, -1]]) hen(p, x, y, t, s); smoke(p, 7.6, -8.4, 0.5);
  dryWall(p, [[9.4, 4.6], [13, 4], [15.6, 2]], 1); grass(p, 0, 4, 13, 0.7, 50, 0.85, GREEN); grass(p, -11, -5.6, 4, 0.8, 18, 0.8, GREEN);
}

/** Grimslade: Hof des Grimbold. Langhaus mit Schilden am Giebel, Scheune, Pfahlzaun mit offenem Tor, Pferde und Holz. */
function grimslade(p) {
  worn(p, 0, 1, 11, 2, T.EARTH, 8);
  p.group(); const back = Array.from({ length: 13 }, (_, i) => [-12 + i * 2, -4.6 - Math.sin((i / 12) * Math.PI) * 2.2]); rail(p, back, 1.5);
  shadow(p, 0, -1.8, 7, 0.7); longhouse(p, -0.6, -1.9, 12.4, 1.5); shadow(p, 9.4, -0.4, 3); longhouse(p, 9.4, -0.6, 5.4, 0.95); shadow(p, -9.8, 0.2, 2.8); longhouse(p, -9.8, 0, 5, 0.95);
  for (const x of [-5.6, 1.6, 3.2, 4.8]) shield(p, x, -2.4, 0.5, [T.LEAF_D, T.ROOF_RD, T.THATCH_D][Math.round(x + 8) % 3], { mark: x === 1.6 ? "ross" : undefined });
  p.group(); for (let i = 0; i < 11; i++) { const x = 11.2 + (i % 5) * 0.52 + (i > 4 ? 0.26 : 0), y = 1.8 - Math.floor(i / 5) * 0.48; shape(p, Math.floor(i / 5), T.THATCH, oval(x, y, 0.28, 0.26, 9), 0.09); line(p, Math.floor(i / 5) + 2, T.BARK_L, oval(x, y, 0.13, 0.12, 7), 0.05); }
  stump(p, 9.4, 2, 0.5); p.group(); rod(p, 0, T.BARK_L, [[9.5, 1.2], [8.5, -0.1]], 0.13, 0.13, 0.06); shape(p, 2, T.STONE_L, [[9.3, 1.3], [9.7, 0.8], [10, 1], [9.7, 1.45]], 0.06);
  for (const [x, y, k, s, c, o] of [[-6.6, 3, 0.85, 1, T.BARK, { graze: true }], [-3.6, 2.6, 0.9, 1, T.STONE_L, { mane: T.STONE }]]) { shadow(p, x, y, 2); steed(p, x, y, k, s, c, o); }
  folk(p, -1.2, 2.7, 0.95, T.LEAF_D, { helm: T.STONE_L, shield: T.LEAF_M }); folk(p, 0.4, 2.3, 0.92, T.ROOF_RD, { hair: T.THATCH }); folk(p, 6.6, 2.4, 0.9, T.BARK_L, { hair: T.THATCH_D }); spears(p, 3.8, 1.6, 0.75, 4); barrel(p, 5.4, 0.4, 0.75);
  for (const [x, y, t, s] of [[1.8, 3.3, T.BARK_L, 1], [2.8, 3.6, T.WHITE_D, -1], [-8.6, 1.6, T.BARK, 1]]) hen(p, x, y, t, s);
  rail(p, [[-13, 1], [-11.4, 3.4], [-8, 4.8], [-4.4, 5.2]], 1.3); rail(p, [[3.4, 5.2], [7.6, 4.8], [11.4, 3.4], [13, 1.2]], 1.3); p.group(); for (const x of [-3, 2]) rod(p, 0, T.BARK, [[x, 5.4], [x, 2.7]], 0.32); rod(p, 2, T.BARK_L, [[2.2, 4.8], [4.4, 6]], 0.16); rod(p, 2, T.BARK_L, [[2.2, 4], [4.4, 5.2]], 0.16);
  grass(p, 0, 5.4, 13, 0.7, 46, 0.85, DRY);
}

/** Feld von Cormallen: Rundzelte zwischen Lorbeer, ein Sitz aus Rasen unter drei Bannern, die Wiese voller Blumen. */
function cormallen(p) {
  worn(p, 0, 1, 10, 1.6, T.HILL_L, 6);
  for (const [x, w] of [[-15.4, 5.4], [15.6, 5.6], [-6.8, 4], [7.6, 4.4]]) nature(p, x < 0 ? "tree_leaf_1" : "tree_leaf_2", x, x * x > 100 ? 1.6 : -5, w, w * 1.3);
  const pavilion = (x, y, k, tone, dark, flag) => {
    shadow(p, x + 0.4, y, 3.4 * k, 0.6 * k); const q = sub(p, x, y, k).group();
    shape(q, 0, tone, [[-2.7, 0], [-2.8, -2.6], [2.8, -2.6], [2.7, 0], [1, 0.3], [-1, 0.3]], 0.11); q.add(2, dark, [[1, -2.6], [2.8, -2.6], [2.7, 0], [1.1, 0.28]]); for (const a of [-1.9, -0.95, 0.95, 1.9]) line(q, 3, T.HATCH, [[a, -2.5], [a * 0.98, 0.1]], 0.07); q.add(3, T.INK, [[-0.6, 0.26], [-0.35, -2], [0.35, -2], [0.6, 0.26]]); shape(q, 4, tone, [[-0.6, 0.26], [-0.35, -2], [-1, -1], [-1.15, 0.22]], 0.07);
    shape(q, 5, tone, chaikin([[-3.2, -2.4], [-1.4, -3.8], [0, -5.9], [1.4, -3.8], [3.2, -2.4], [1.6, -2.15], [0, -2.05], [-1.6, -2.15]], 1), 0.11); q.add(7, dark, chaikin([[0.2, -5.6], [1.4, -3.8], [3.2, -2.4], [1.6, -2.15], [0.6, -2.1]], 1)); line(q, 8, T.GOLD, chaikin([[-3, -2.3], [-1.6, -2.08], [0, -1.98], [1.6, -2.08], [3, -2.3]], 1, false), 0.16); line(q, 8, T.BARK_D, [[0, -5.7], [0, -7.6]], 0.12); shape(q, 8, flag, chaikin([[0.05, -7.6], [1.1, -7.4], [2, -7.6], [1.7, -7.1], [0.05, -6.7]], 1), 0.07);
  };
  pavilion(-10, -1.6, 0.95, T.WHITE, T.STONE_L, T.TOWER_D); pavilion(10.4, -1.8, 0.95, T.WHITE, T.STONE_L, T.LEAF_D); pavilion(-4.6, -3.6, 0.72, T.SAND, T.SAND_D, T.ROOF_B); pavilion(5.2, -3.8, 0.72, T.SAND, T.SAND_D, T.ROOF_BD);
  p.group(); shape(p, 0, T.HILL_D, chaikin([[-3, 0.4], [-2.6, -1.4], [-1.4, -1.9], [1.4, -1.9], [2.6, -1.4], [3, 0.4], [0, 0.8]], 1), 0.1); p.add(2, T.GRASS, chaikin([[-2.6, -1.3], [-1.4, -1.8], [1.4, -1.8], [2.6, -1.3], [0, -0.9]], 1)); shape(p, 3, T.HILL_D, chaikin([[-1.1, -1.5], [-1, -3.1], [1, -3.1], [1.1, -1.5]], 1), 0.09); // Rasenthron
  for (const [x, h, t] of [[-2.4, 6.6, T.LEAF_D], [0, 8, T.TOWER_D], [2.4, 6.6, T.ROOF_B]]) { p.group(); rod(p, 0, T.BARK_D, [[x, -1.6], [x, -1.6 - h]], 0.15, 0.1); shape(p, 2, t, [[x - 0.8, -1.5 - h], [x + 0.8, -1.5 - h], [x + 0.75, 1.2 - h], [x, 1.7 - h], [x - 0.75, 1.2 - h]], 0.09); line(p, 4, T.WHITE, x ? chaikin([[x - 0.45, 0.4 - h], [x - 0.1, -0.2 - h], [x + 0.4, -0.5 - h]], 1, false) : [[x, 0.9 - h], [x, -0.7 - h]], 0.2, 0.09); if (!x) for (const s of [-1, 1]) for (const b of [-0.6, 0]) line(p, 4, T.WHITE, [[0, 0.3 + b - h], [s * 0.45, -0.1 + b - h]], 0.12, 0.05); }
  const flowers = (n, y0, y1) => { p.group(); for (let i = 0; i < n; i++) { const x = r(p, -15, 15), y = r(p, y0, y1); line(p, 0, T.LEAF_D, [[x, y + 0.5], [x, y]], 0.07, 0.04); p.add(1, [T.GOLD, T.GOLD, T.WHITE, T.ROOF_R][i % 4], blob(x, y, 0.21, 0.17, 7, p.rng, 0.2)); } };
  flowers(44, 1.2, 5.2); grass(p, 0, 3.4, 15, 1.8, 70, 0.85, GREEN); rail(p, [[12.6, 3.6], [14.6, 3.4], [16.4, 3.8]], 1.1); fire(p, -12.6, 2.6, 0.7, false);
}

/** Tarnost: Efeu am alten Bogen, Gerüst an der Bruchstelle, Markt am Tor. */
function tarnostNear(p) {
  tarnost(p);
  const ivy = (pts, n) => { p.group(); const c = chaikin(pts, 2, false); line(p, 0, T.BARK_D, c, 0.16, 0.06); for (let i = 0; i < n; i++) { const [x, y] = c[Math.floor(p.rng() * c.length)]; p.add(1, i % 3 ? T.LEAF_D : T.LEAF_M, blob(x + r(p, -0.5, 0.5), y + r(p, -0.35, 0.35), 0.3, 0.22, 7, p.rng, 0.3)); } };
  ivy([[-11.6, -4], [-11.2, -7.6], [-10.6, -10.4], [-11, -13.4]], 30); ivy([[-6.2, -4.4], [-6.6, -8], [-5.8, -12]], 20);
  p.group(); for (const x of [8.4, 10.2, 12]) rod(p, 0, T.BARK_L, [[x, -9.2], [x, -13.4]], 0.17, 0.14, 0.07); 
  for (const [x, y, t] of [[-10.6, 6, T.ROOF_R], [-7.2, 6.6, T.ROOF_B]]) { shadow(p, x, y, 1.7); p.group(); for (const d of [-1.3, 1.3]) rod(p, 0, T.BARK, [[x + d, y], [x + d, y - 2.6]], 0.16); shape(p, 2, t, [[x - 1.7, y - 2.4], [x - 1.2, y - 3.4], [x + 1.2, y - 3.4], [x + 1.7, y - 2.4]], 0.1); for (const d of [-0.9, 0.1, 1]) p.add(4, T.WHITE, [[x + d - 0.2, y - 2.42], [x + d - 0.14, y - 3.35], [x + d + 0.16, y - 3.35], [x + d + 0.22, y - 2.42]]); shape(p, 2, T.BARK_L, rect(x - 1.4, y - 1.2, x + 1.4, y - 0.8), 0.09); for (let i = 0; i < 7; i++) p.add(4, [T.ROOF_R, T.LEAF_L, T.GOLD][i % 3], oval(x - 1.1 + i * 0.36, y - 1.3, 0.18, 0.15, 7)); }
  for (const [x, y, t, h] of [[-4.4, 6.4, T.ROOF_RD, T.WHITE_D], [-9, 7.2, T.BARK_L, undefined], [-3, 6.8, T.LEAF_D, undefined]]) folk(p, x, y, 0.62, t, { hood: h, hair: h === undefined ? T.BARK_D : undefined });
  for (const x of [-3.3, 2.9]) folk(p, x, 4.2, 0.62, T.TOWER_M, { spear: 5, helm: T.STONE_L, shield: T.TOWER_D }); cart(p, 2.8, 7.2, 0.62, 1); steed(p, 6, 7.3, 0.6, 1, T.BARK, {}); grass(p, 0, 7.4, 14, 0.6, 44, 0.8, GREEN);
}

/** Furten des Isen: der Hof der Schanze ist gefüllt, damit Vorder- und Rückwall zusammenhängen. Dazu Wachen, Vorräte, Feuer. */
function fordsNear(p) {
  p.group(); p.add(0, T.EARTH, chaikin([[-17.6, 2.4], [-17.4, -2.6], [-14.4, -4.6], [-10, -5.4], [-5.8, -4.4], [-3.4, -2.6], [-4.2, 2.8], [-8, 4.4], [-14, 4.2]], 2), fx({ a: 0.95, feather: 0.6 }));
  fordsOfIsen(p);
  p.group(); for (let i = 0; i < 26; i++) p.add(0, i % 2 ? T.BARK_L : T.SAND_D, blob(r(p, -15.6, -4.6), r(p, -3.4, 1.4), 0.5, 0.13, 8, p.rng, 0.3), WET);
  fire(p, -7.4, -0.5, 0.7); for (const [x, y] of [[-14.6, 0.5], [-13.8, 0.8]]) barrel(p, x, y, 0.62); sack(p, -12.7, 1, 0.65); bedroll(p, -6.2, 0.7, 0.7, T.LEAF_D); spears(p, -5.4, -1, 0.62, 4);
  for (const [x, y, o] of [[-9, 0.2, { helm: T.STONE_L, shield: T.LEAF_M }], [-6.2, -1, { hair: T.THATCH, sit: true }], [5, 0.2, { helm: T.STONE_L, spear: 5 }], [8, -9.9, { helm: T.STONE_L, spear: 4.6 }]]) folk(p, x, y, 0.68, T.LEAF_D, o);
  steed(p, 13, -3, 0.72, -1, T.BARK, { graze: true }); steed(p, 15.6, -2.2, 0.72, 1, T.STONE_L, {}); grass(p, 12, -2.4, 5, 0.7, 24, 0.8, DRY); grass(p, -11, 6, 7, 0.6, 28, 0.85, DRY);
}

/** Übergänge des Poros: gedämpfte Standarten, Moos und Risse am Pfeiler, Flechten und Farn am Grabhügel der Zwillinge. */
function porosNear(p) {
  filtered(p, crossingsOfPoros, (t) => (t === T.ROOF_R ? { tone: T.ROOF_RD } : undefined));
  p.group(); for (const pts of [[[-7.2, -14.6], [-6.9, -12.4], [-7.5, -10.8]], [[-4.8, -9.4], [-5.2, -7.6], [-4.6, -6.2]]]) line(p, 0, T.INK, chaikin(pts, 1, false), 0.15, 0.04); for (const [x, y, w] of [[-7.8, -5.4, 0.9], [-4.4, -4.6, 0.8], [-7.4, -16.2, 0.8], [4.2, -5, 0.8], [10, -7.4, 0.8], [13.8, -7.6, 0.7]]) p.add(1, T.MOSS, blob(x, y, w, w * 0.35, 10, p.rng, 0.35), WET);
  for (const [x, y] of [[-9.4, -3.8], [8, -6], [15.8, -6.2]]) ferns(p, x, y, 0.85, 5); boulder(p, -2.9, -4.2, 1.4, 0.7, undefined, 1); boulder(p, 6.8, 5, 1.2, 0.6, undefined, 1); stoneBlock(p, 2.4, -3.4, 1.3, 0.8);
  p.group(); for (let i = 0; i < 9; i++) p.add(0, i % 2 ? T.WHITE : T.GOLD, oval(r(p, 8.6, 15), r(p, -6.8, -5.8), 0.15, 0.12, 7)); fire(p, -6.6, 8.2, 0.75, false); shield(p, -4, 8.8, 0.62, T.ROOF_RD, { flat: 0.45 }); grass(p, -4, -3.6, 5, 0.5, 24, 0.85, GREEN); grass(p, 3, 8.4, 9, 0.6, 30, 0.85, DRY);
}

/** Höfe der Mark: Hühner, Hackklotz, Tränke, Heubund und Zaumzeug am Pfosten, von Hof zu Hof anders. */
function rohanFarm(p, v, o) {
  OLD.village_rohan(p, v, o);
  const s = p.rng() < 0.5 ? -1 : 1; for (let i = 0; i < 3; i++) hen(p, s * r(p, -7, -3), r(p, 2.6, 4.2), [T.WHITE_D, T.BARK_L, T.BARK][i], i % 2 ? 1 : -1);
  if (v % 2) { stump(p, s * 6.4, 5.4, 0.42); p.group(); rod(p, 0, T.BARK_L, [[s * 6.4, 4.6], [s * 5.6, 3.4]], 0.12, 0.12, 0.05); barrel(p, s * 8, 5.2, 0.6); }
  else { shadow(p, s * 7, 5.4, 1.4); p.group(); shape(p, 0, T.BARK, [[s * 5.8, 4.6], [s * 8.2, 4.6], [s * 8, 5.4], [s * 6, 5.4]], 0.1); p.add(2, T.WATER, oval(s * 7, 4.63, 1.05, 0.15, 12)); sack(p, s * 9, 5.2, 0.6); }
}

export const PLACES = {
  Tumladen: { draw: tumladen, scale: 0.46, up: 13, down: 6, half: 16 },
  Grimslade: { draw: grimslade, scale: 0.46, up: 11, down: 7, half: 14 },
  "Field of Cormallen": { draw: cormallen, scale: 0.46, up: 12, down: 6, half: 18 },
  Tarnost: { draw: tarnostNear, scale: 0.68, up: 26, down: 8.2, half: 18 },
  "Fords of Isen": { draw: fordsNear, scale: 0.8, up: 16.5, down: 6.8, half: 19 },
  "Crossings of Poros": { draw: porosNear, scale: 0.8, up: 20.5, down: 9.8, half: 19 },
};
export const SMALL = { village_rohan: rohanFarm };
