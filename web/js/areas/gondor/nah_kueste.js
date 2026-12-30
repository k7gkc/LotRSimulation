/** Lebennin, Belfalas, Anfalas und Drúwaith Iaur aus der Nähe: Salz, Tau und Schwanenschiffe. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { folk, sub } from "./figures.js";
import { barrel, basket, coil, crate, ferns, fire, grass, herb, r, rod, shadow, stoneBlock, worn } from "./nah_bausteine.js";

const WET = fx({ a: 0.85, feather: 0.2 });

/** Salzgärten: flache, ungleiche Mulden hinter niedrigen Lehmdämmen, am Rand weiße Kruste, dahinter kleine Salzkegel. */
function salt(p) {
  worn(p, 0, 0.2, 8.4, 2.4, T.SAND, 8); worn(p, -2, 0.6, 5, 1.4, T.SAND_D, 5);
  for (const [x, y, w, h, dry] of [[-5.4, -1.1, 2.1, 0.62, 0], [-0.9, -1.3, 1.9, 0.55, 1], [3, -1.1, 1.6, 0.5, 2], [-4.2, 0.9, 2.3, 0.7, 1], [0.6, 0.8, 2, 0.64, 0], [4.8, 0.8, 1.8, 0.56, 2]]) {
    const e = blob(x, y, w, h, 16, p.rng, 0.1), s = (k, d = 0) => e.map(([a, b]) => [x + (a - x) * k, y + (b - y) * k + d]);
    p.group(); shape(p, 0, T.SAND_D, s(1.16, 0.06), 0.09); p.add(2, T.SAND, s(1.1, -0.06)); p.add(3, T.EARTH, s(0.98)); p.add(4, T.WHITE_D, s(0.93, 0.03));
    if (dry < 2) { p.add(5, T.WATER, s(dry ? 0.62 : 0.84, 0.06), WET); line(p, 6, T.WATER_L, [[x - w * 0.4, y - 0.02], [x + w * 0.25, y - 0.08]], 0.09, 0.03); }
    else for (let i = 0; i < 3; i++) line(p, 5, T.STONE, [[x - w * 0.6 + i * w * 0.36, y + h * 0.3], [x - w * 0.4 + i * w * 0.36, y - h * 0.3]], 0.07, 0.03); // Harkspuren
  }
  p.group(); line(p, 0, T.WATER, chaikin([[-7.8, 2.2], [-5, 2], [-1.6, 2.2], [1.2, 1.9]], 2, false), 0.26, 0.14, WET); // Zulauf vom Meer
  for (const [x, y, k] of [[6.4, -1.3, 0.8], [7.3, -0.8, 1], [6.9, 0.2, 0.7]]) { shadow(p, x, y, 0.9 * k); p.group(); shape(p, 0, T.WHITE_D, chaikin([[x - 1 * k, y], [x - 0.3 * k, y - 1 * k], [x + 0.1 * k, y - 1.2 * k], [x + 1 * k, y]], 1), 0.09); p.add(2, T.STONE, [[x + 0.1 * k, y - 1.15 * k], [x + 0.9 * k, y - 0.05], [x + 0.2 * k, y - 0.03]]); }
  folk(p, 1.6, 0.1, 0.95, T.THATCH_D, { hair: T.BARK_D }); p.group(); rod(p, 0, T.BARK_L, [[2, -2.2], [3.5, -0.9]], 0.11); rod(p, 0, T.BARK_L, [[3.2, -0.75], [3.85, -1]], 0.15);
  folk(p, 6.2, 1.9, 0.95, T.ROOF_BD, { hood: T.THATCH }); basket(p, 5.1, 2, 0.75, T.WHITE); basket(p, 7.4, 1.8, 0.65, T.WHITE); grass(p, 0, 2.1, 8, 0.4, 30, 0.7, [T.THATCH_D, T.MOSS]);
}

/** Schwanenschiff auf der Helling: Spanten offen, der Bug als Schwanenhals schon gesetzt. */
function slip(p) {
  worn(p, 0, 0.6, 8.6, 1.8, T.SAND, 8); worn(p, -7, 1, 3, 1.2, T.SAND_D, 4); shadow(p, 0, 0.6, 7, 0.7);
  p.flat(() => { p.group(); for (const d of [0, 1.05]) rod(p, 0, T.BARK, [[4.4, 0.35 + d], [-6, 0.75 + d], [-11.4, 1.9 + d]], 0.3, 0.24); for (let i = 0; i < 6; i++) rod(p, 2, T.BARK_D, [[-10.6 + i * 1.5, 1.4 - i * 0.16], [-10.4 + i * 1.5, 3 - i * 0.2]], 0.24); }); // die Gleitbahn läuft ins Wasser
  p.group(); for (const [x, y, w] of [[-10.6, 2.5, 1.5], [-9.6, 3.2, 1.3], [-11.2, 1.7, 1]]) line(p, 0, T.FOAM, chaikin([[x - w, y + 0.1], [x, y - 0.1], [x + w, y + 0.1]], 1, false), 0.18, 0.05);
  p.card(0, 0.6, () => { p.group(); for (const x of [-5, -2.4, 0.2, 2.8]) rod(p, 0, T.BARK, [[x - 0.7, 0.9], [x + 0.7, 0.35]], 0.34); rod(p, 2, T.BARK_L, [[-6.4, 0.2], [4.6, 0.2]], 0.3);
  p.group(); // Rumpf: hinten beplankt, vorn noch Spanten
  for (let i = 0; i < 7; i++) { const x = -0.4 + i * 0.75, h = 2.5 + i * 0.08; line(p, 0, T.INK, chaikin([[x, -0.05], [x + 0.15, -h * 0.6], [x + 0.32, -h]], 1, false), 0.32, 0.24); line(p, 1, T.THATCH, chaikin([[x, -0.05], [x + 0.15, -h * 0.6], [x + 0.32, -h]], 1, false), 0.2, 0.14); }
  shape(p, 2, T.WHITE, chaikin([[-5.6, -3.3], [-6, -2.4], [-4.9, -0.7], [-3.4, 0.05], [0.4, 0.1], [0.7, -1], [0.5, -2.3], [-2.6, -2.2]], 1), 0.13); p.add(4, T.WHITE_D, chaikin([[-5, -0.8], [-3.4, 0.05], [0.4, 0.1], [0.6, -0.7], [-2.6, -0.7]], 1)); for (const f of [0.35, 0.65]) line(p, 5, T.HATCH, chaikin([[-5.8, -3.1 + f * 2.2], [-3, -2.1 + f * 1.9], [0.5, -2.2 + f * 2]], 1, false), 0.08);
  for (const y of [-1, -1.7]) rod(p, 3, T.BARK_L, [[0.4, y], [4.4, y - 0.25]], 0.17, 0.13);
  const neck = chaikin([[4.4, 0.05], [5.7, -0.9], [6, -2.2], [5.2, -3.6], [5.2, -4.9], [6, -5.7], [6.8, -5.4]], 2, false); line(p, 6, T.INK, neck, 1.1, 0.64); line(p, 7, T.WHITE, neck, 0.86, 0.44); shape(p, 8, T.WHITE, oval(6.7, -5.4, 0.48, 0.38, 12), 0.1); p.add(10, T.GOLD, [[7, -5.6], [7.9, -5.05], [6.95, -5.1]]); p.add(11, T.INK, oval(6.75, -5.5, 0.09, 0.09, 6)); line(p, 9, T.WHITE_D, neck.slice(2, -4).map(([a, b]) => [a + 0.28, b + 0.08]), 0.2, 0.1);
  p.group(); for (const [x, s] of [[-4.2, -1], [-1.4, -1], [2.2, 1]]) rod(p, 0, T.BARK, [[x + s * 0.2, 0.95], [x, -1.7]], 0.2, 0.17); // Stützen
  p.group(); for (const x of [-3.4, -0.6]) rod(p, 0, T.BARK_L, [[x, 1.3], [x + 0.2, -3.6]], 0.15); rod(p, 2, T.BARK_L, [[-4.2, -2.6], [0.4, -2.7]], 0.2); folk(p, -2.2, -2.7, 0.85, T.ROOF_BD, { hair: T.BARK_D }); }, { slim: 0.6 }); folk(p, 1.6, 1.5, 0.92, T.THATCH_D, { hair: T.TOWER_M }); folk(p, 7.2, 1.3, 0.95, T.ROOF_B, { hair: T.BARK_D });
  p.group(); for (let i = 0; i < 4; i++) rod(p, i * 2, T.THATCH, [[3.4, 1.7 - i * 0.22], [6, 1.6 - i * 0.22]], 0.18); coil(p, -5.6, 1.5, 0.85); barrel(p, -6.9, 1.4, 0.7, { open: true });
}

/** Gedenkstein über der Bucht: ein Schiff in den Stein geritzt, Muscheln und Blumen davor. */
function amroth(p) {
  shadow(p, 0.4, 0.2, 2.2); stoneBlock(p, 0, 0.35, 3.4, 0.5);
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[-1.2, -0.1], [-1.25, -3.2], [-0.8, -4.3], [0, -4.8], [0.8, -4.3], [1.25, -3.2], [1.2, -0.1]], 1), 0.13); p.add(2, T.STONE, chaikin([[0.5, -4.5], [0.8, -4.3], [1.25, -3.2], [1.2, -0.1], [0.6, -0.1], [0.75, -2.8]], 1));
  line(p, 3, T.ROCK_D, chaikin([[-0.95, -0.4], [-0.95, -3.1], [0, -4.35], [0.92, -3.1], [0.92, -0.4]], 2, false), 0.09); // Randrille
  line(p, 3, T.ROCK_D, chaikin([[-0.65, -2.3], [-0.4, -1.95], [0.35, -1.95], [0.62, -2.4]], 1, false), 0.12); line(p, 3, T.ROCK_D, [[0, -2], [0, -3.5]], 0.09); line(p, 3, T.ROCK_D, chaikin([[0.05, -3.4], [0.5, -2.9], [0.45, -2.35], [0.05, -2.3]], 1, false), 0.09); for (const y of [-1.55, -1.25]) line(p, 3, T.ROCK_D, chaikin([[-0.7, y], [-0.35, y - 0.14], [0, y], [0.35, y - 0.14], [0.7, y]], 1, false), 0.08); // Schiff und Wellen
  p.add(4, T.MOSS, blob(-0.95, -0.35, 0.4, 0.3, 9, p.rng, 0.35));
  herb(p, -2.2, 0.7, 0.8, T.GOLD, { n: 5, h: 1.3 }); herb(p, 2.3, 0.7, 0.75, T.WHITE, { n: 5, h: 1.2 });
  p.group(); for (const [x, y, t] of [[-0.9, 0.75, T.WHITE], [-0.3, 0.9, T.SAND], [0.4, 0.8, T.WHITE], [0.95, 0.95, T.SAND_D]]) { shape(p, 0, t, chaikin([[x - 0.26, y - 0.1], [x, y - 0.32], [x + 0.26, y - 0.1], [x + 0.08, y + 0.08], [x - 0.08, y + 0.08]], 1), 0.05); for (const a of [-0.1, 0, 0.1]) line(p, 2, T.HATCH, [[x, y + 0.05], [x + a, y - 0.24]], 0.03); }
  grass(p, 0, 0.9, 3, 0.4, 22, 0.7, [T.MOSS, T.THATCH_D, T.LEAF_D]);
}

/** Wrack eines Korsarenschiffs am Strand, bis zur Bordwand im Sand, das schwarze Segel in Fetzen, um den Rumpf läuft die Brandung. */
function wreck(p) {
  worn(p, 0, 0.6, 8.4, 2.3, T.SAND, 9); worn(p, 0, 1, 7, 1.4, T.SAND, 7); shadow(p, 0.4, 0.4, 6);
  p.group(); for (let i = 0; i < 8; i++) { const x = -3.6 + i * 0.95, h = 2.6 - Math.abs(i - 3) * 0.28; line(p, 0, T.INK, chaikin([[x, 0.1], [x + 0.5, -h * 0.6], [x + 0.3, -h]], 1, false), 0.32, 0.16); line(p, 1, T.TOWER_M, chaikin([[x, 0.1], [x + 0.5, -h * 0.6], [x + 0.3, -h]], 1, false), 0.2, 0.08); }
  shape(p, 2, T.TOWER_M, chaikin([[-5.8, -2.6], [-5.4, -1.2], [-4, 0.3], [0, 0.7], [3.6, 0.5], [4.4, -0.3], [2.6, -0.5], [1.4, -0.2], [0.8, -0.9], [-0.6, -0.7], [-1.4, -1.4], [-3.4, -1.3], [-4.6, -2]], 1), 0.13); p.add(4, T.TOWER_D, chaikin([[-5.2, -0.9], [-4, 0.3], [0, 0.7], [3.6, 0.5], [4.3, -0.2], [0, 0.1], [-3.6, -0.3]], 1)); for (const f of [0, 0.4]) line(p, 5, T.ROCK_D, chaikin([[-5.3, -1.6 + f], [-3.6, -0.8 + f], [-0.4, -0.35 + f]], 1, false), 0.08);
  rod(p, 0, T.BARK_D, chaikin([[-5.6, -2.4], [-6.3, -3.4], [-6, -4.2]], 1, false), 0.34, 0.16); // geschwungener Steven
  p.group(); rod(p, 0, T.BARK, [[-1.2, -0.4], [2.2, -5.2]], 0.28, 0.16); rod(p, 0, T.BARK, [[0, -4.4], [3.4, -3.2]], 0.16, 0.12); shape(p, 2, T.TOWER_D, chaikin([[0.2, -4.2], [3.2, -3.1], [2.9, -1.9], [2.2, -2.3], [2, -1.3], [1.3, -2.2], [0.9, -1.6], [0.6, -2.8]], 1), 0.09); line(p, 4, T.TOWER_M, [[1.2, -3.7], [1.3, -2.5]], 0.09, 0.03);
  p.group(); // angewehter Sand deckt Kiel und Heck
  shape(p, 0, T.SAND, chaikin([[-6.6, 1.2], [-5.2, 0.3], [-3.6, 0.1], [-1.6, 0.45], [0.8, 0.2], [2.8, -0.15], [4.6, -0.2], [6, 0.6], [6.6, 1.3], [0, 1.8]], 2), 0.05); p.add(2, T.SAND_D, chaikin([[-5, 0.45], [-3.6, 0.2], [-1.6, 0.55], [0.8, 0.32], [2.8, 0], [4.4, -0.05], [2.6, 0.4], [0.4, 0.62], [-1.8, 0.8], [-3.8, 0.5]], 1), WET); for (let i = 0; i < 6; i++) { const x = r(p, -5, 4), y = r(p, 0.9, 1.4); line(p, 2, T.SAND_D, chaikin([[x, y], [x + 0.7, y - 0.1], [x + 1.5, y]], 1, false), 0.07, 0.03); }
  for (const [x, y] of [[-6.4, 1.9], [-2.4, 2.2], [2, 2.1], [5.6, 1.8]]) line(p, 3, T.FOAM, chaikin([[x - 1.6, y + 0.1], [x, y - 0.1], [x + 1.7, y + 0.12]], 2, false), 0.2, 0.05);
  barrel(p, 5, 0.8, 0.75, { lying: true }); crate(p, -6.2, 1, 0.62); coil(p, 3.2, 1.4, 0.6); p.group(); for (let i = 0; i < 9; i++) { const x = r(p, -5, 6), y = r(p, 0.9, 1.6); line(p, 0, T.LEAF_D, [[x, y], [x + r(p, 0.3, 0.8), y - 0.1]], 0.14, 0.04); } grass(p, -2, 1.6, 4, 0.2, 10, 0.6, [T.THATCH_D, T.MOSS]);
}


/** Am Kai abgeworfene Ruderketten: Schellen, ein Hammer, ein liegen gebliebenes Tuch. */
function chains(p) {
  worn(p, 0, 0.3, 4.2, 1, T.EARTH); shadow(p, -2.4, 0.2, 1.4);
  p.group(); shape(p, 0, T.BARK, [[-3.5, 0.2], [-3.4, -1], [-1.5, -1.05], [-1.4, 0.2]], 0.12); shape(p, 2, T.THATCH_D, oval(-2.45, -1.03, 0.97, 0.34, 16), 0.1); // Richtklotz mit Hammer
  rod(p, 4, T.BARK_L, [[-2.8, -1], [-1.3, -2.1]], 0.16); shape(p, 5, T.ROCK_D, [[-3.35, -1.35], [-2.9, -1.65], [-2.4, -0.95], [-2.85, -0.7]], 0.1);
  p.group(); const path = chaikin([[-1.2, 0.8], [-0.2, 0.2], [0.8, 0.9], [1.8, 0.3], [2.6, 0.9], [3.6, 0.5]], 3, false); for (let i = 0; i < path.length; i += 2) { const [x, y] = path[i], [u, v] = path[Math.min(i + 1, path.length - 1)], a = Math.atan2(v - y, u - x), w = i % 4 ? 0.1 : 0.17, e = Array.from({ length: 11 }, (_, j) => { const t = (j / 10) * 6.283, c = Math.cos(t) * 0.28, s = Math.sin(t) * w; return [x + c * Math.cos(a) - s * Math.sin(a), y + c * Math.sin(a) + s * Math.cos(a)]; }); line(p, 0, T.INK, e, 0.17); line(p, 1, T.STONE, e, 0.09); }
  for (const [x, y] of [[-1.3, 0.75], [3.8, 0.45], [0.7, -0.4]]) { const e = Array.from({ length: 12 }, (_, i) => [x + Math.cos(0.4 + i * 0.47) * 0.5, y - 0.15 + Math.sin(0.4 + i * 0.47) * 0.3]); line(p, 2, T.INK, e, 0.28); line(p, 3, T.ROCK_M, e, 0.17); } // aufgeschlagene Schellen
  p.group(); shape(p, 0, T.TOWER_D, chaikin([[1.6, -0.7], [2.4, -1], [3.6, -0.7], [3.9, -0.2], [2.8, -0.1], [2, -0.3]], 1), 0.08); line(p, 2, T.TOWER_M, [[2, -0.7], [3.1, -0.4]], 0.09, 0.03); rod(p.group(), 0, T.BARK_L, [[-3.8, 1.4], [2.4, 1.6]], 0.17); shape(p, 1, T.BARK_L, chaikin([[2.3, 1.45], [3.2, 1.35], [4.1, 1.55], [3.2, 1.85], [2.3, 1.75]], 1), 0.08); grass(p, 0, 1, 4, 0.6, 12, 0.6);
}

/** Zweighütten der Drúedain am Waldrand, daneben geschnitzte Wachsteine und ein Feuer. */
function woses(p) {
  worn(p, 0, 0.4, 5.6, 1.2, T.EARTH);
  for (const [x, y, k] of [[-3.2, -0.6, 1], [2.6, -0.9, 1.1]]) { shadow(p, x, y, 2.4 * k); const q = sub(p, x, y, k).group(); shape(q, 0, T.THATCH_D, chaikin([[-2.3, 0.1], [-2, -1.6], [-0.9, -2.9], [0.6, -3], [1.9, -1.8], [2.3, 0.1]], 1), 0.13); q.add(2, T.BARK, chaikin([[0.6, -3], [1.9, -1.8], [2.3, 0.1], [1, 0.1], [1.1, -1.6]], 1)); for (let i = 0; i < 34; i++) { const a = r(p, -2, 1.9), t = r(p, 0.15, 0.95), h = -2.9 * Math.sqrt(Math.max(0, 1 - (a / 2.35) ** 2)) * t; line(q, 3, [T.LEAF_D, T.MOSS, T.BARK_L, T.THATCH][i % 4], [[a, h], [a + r(p, -0.3, 0.4), h + r(p, 0.3, 0.7)]], 0.16, 0.04); } q.add(5, T.INK, chaikin([[-0.75, 0.12], [-0.6, -1.1], [0, -1.5], [0.55, -1.1], [0.7, 0.12]], 1)); line(q, 6, T.BARK_L, chaikin([[-0.8, 0.1], [-0.65, -1.15], [0, -1.6], [0.6, -1.15], [0.75, 0.1]], 1, false), 0.16); }
  fire(p, -0.4, 0.8, 0.75); folk(p, -1.7, 1.2, 0.82, T.BARK, { sit: true, hair: T.THATCH_D }); folk(p, 1, 1.3, 0.8, T.THATCH_D, { sit: true, hair: T.BARK_L });
  for (const [x, y, k] of [[5.2, 0.6, 0.9], [-5.6, 0.7, 0.75]]) { shadow(p, x, y, 0.9 * k); const q = sub(p, x, y, k).group(); shape(q, 0, T.ROCK_M, chaikin([[-0.8, 0.1], [-0.85, -1], [-0.55, -1.7], [-0.5, -2.4], [0, -2.7], [0.5, -2.4], [0.55, -1.7], [0.85, -1], [0.8, 0.1]], 1), 0.12); q.add(2, T.ROCK_D, chaikin([[0.15, -2.65], [0.5, -2.4], [0.55, -1.7], [0.85, -1], [0.8, 0.1], [0.3, 0.1], [0.35, -1.4]], 1)); line(q, 3, T.INK, [[-0.35, -2.15], [0.35, -2.15]], 0.12); line(q, 3, T.INK, [[-0.15, -1.75], [0.18, -1.75]], 0.09); line(q, 3, T.INK, chaikin([[-0.7, -0.9], [0, -0.6], [0.7, -0.9]], 1, false), 0.1); }
  ferns(p, -4.8, 1.3, 0.8, 4); ferns(p, 4, 1.4, 0.8, 4); grass(p, 0, 1.5, 5.4, 0.3, 20, 0.7, [T.MOSS, T.LEAF_D]);
}

const B = "Der Herr der Ringe, Buch ";
export const DETAILS = [
  {
    id: "gondor-nah-salzgarten", x: 3322, y: 2063, stage: 4, scale: 0.52, up: 4.4, down: 3, half: 9.4, clear: true,
    name_de: "Salzgärten in Anfalas", name_en: "Salt-pans of Anfalas",
    text_de: "Becken für Becken trocknet die Sonne das Meer aus. Was übrig bleibt, geht in Körben nach Pelargir und weiter in die Stadt. Fisch und Fleisch müssen durch einen langen Winter.",
    text_en: "Pan by pan the sun dries out the sea. What remains goes in baskets to Pelargir and on to the City. Fish and meat must last through a long winter.",
    canon: "frei", source: "Frei ergänzt (belegt: das Küstenland Anfalas in Buch V, Kapitel 1; erfunden: die Salzgärten)", draw: salt,
  },
  {
    id: "gondor-nah-werft", x: 3649, y: 2094, stage: 3, scale: 0.55, up: 6.6, down: 3.4, half: 12.6, clear: "all",
    name_de: "Ein Schwan auf der Helling", name_en: "A Swan on the Slipway",
    text_de: "In Belfalas baut man noch Schiffe, die den Hals biegen wie Schwäne. Die Leute hier sagen, die Kunst käme von den Elben, die einst von dieser Küste fortsegelten.",
    text_en: "In Belfalas they still build ships that curve their necks like swans. The people here say the craft came from the Elves who once sailed from this shore.",
    canon: "frei", source: "Frei ergänzt (belegt: Schiff und Schwan im Wappen von Dol Amroth in Buch V, Kapitel 1; erfunden: die Werft)", draw: slip,
  },
  {
    id: "gondor-nah-amroth", x: 3638, y: 2039, stage: 6, scale: 0.6, up: 5, down: 1.4, half: 3.6,
    name_de: "Der Stein für Amroth", name_en: "The Stone for Amroth",
    text_de: "Von hier sah man zuletzt das Schiff, das ohne Nimrodel hinaustrieb. Amroth sprang ins Meer, um zu ihr zurückzuschwimmen. Manchmal liegen frische Muscheln am Stein.",
    text_en: "From here the ship was last seen, driven out to sea without Nimrodel. Amroth leapt overboard to swim back to her. Sometimes there are fresh shells by the stone.",
    canon: "frei", source: "Frei ergänzt (belegt: Amroth und Nimrodel in Buch II, Kapitel 6; erfunden: der Gedenkstein)", draw: amroth,
  },
  {
    id: "gondor-nah-wrack", x: 3430, y: 2041, stage: 4, scale: 0.52, up: 5.8, down: 3.2, half: 9.9,
    name_de: "Schwarze Rippen im Sand", name_en: "Black Ribs in the Sand",
    text_de: "Ein Korsarenschiff aus Umbar, vor Jahren im Sturm gestrandet. Die Fischer holen sich Nägel und Planken davon. Das Segel lassen sie hängen, damit niemand die Schiffe vergisst.",
    text_en: "A corsair ship of Umbar, stranded in a storm years ago. The fishermen take nails and planks from it. The sail they leave hanging, so that no one forgets the ships.",
    canon: "frei", source: "Frei ergänzt (belegt: Überfälle der Korsaren von Umbar auf Gondors Küsten in Anhang A; erfunden: das Wrack)", draw: wreck,
  },
  {
    id: "gondor-nah-ketten", x: 3997, y: 2077, stage: 6, scale: 0.6, up: 2.4, down: 2.1, half: 4.6, days: [173, 185],
    name_de: "Zerschlagene Ketten", name_en: "Broken Chains",
    text_de: "Unter den Decks der Korsaren saßen Gefangene an den Rudern. Nun liegen ihre Ketten am Ufer von Pelargir. Wer frei war, ruderte trotzdem weiter, nach Norden, zur Stadt.",
    text_en: "Beneath the corsairs' decks sat captives chained to the oars. Now their fetters lie on the bank at Pelargir. Free at last, they rowed on all the same, north to the City.",
    canon: "buch", source: `${B}V, Kapitel 9`, draw: chains,
  },
  {
    id: "gondor-nah-druwaith", x: 3240, y: 1880, stage: 4, clear: "all", scale: 0.55, up: 4.6, down: 2, half: 6.6,
    name_de: "Hütten in Drúwaith Iaur", name_en: "Huts in Drúwaith Iaur",
    text_de: "Das alte Púkel-Land gilt als menschenleer. Doch die Drúedain sind nicht verschwunden. Nach den Kämpfen an den Furten überfielen sie versprengte Leute Sarumans, die hierher flohen.",
    text_en: "The old Púkel-land is held to be empty of men. Yet the Drúedain have not vanished. After the fighting at the Fords they fell upon scattered men of Saruman who fled this way.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Drúedain; Hütten und Wachsteine sind ergänzt, belegt sind Höhlen", draw: woses,
  },
];
