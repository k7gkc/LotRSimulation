/**
 * Benannte Orte aus der Nähe verfeinert. Die Grundzeichnung bleibt die aus places.js, darüber kommt, was man erst ab 11x sieht:
 * Wachen, Wäsche, Schnitzwerk, Vorräte. Maße hier sind die der jeweiligen Ortszeichnung.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape, smoke } from "../../hires_kit.js";
import { PLACES as OLD, deeper } from "./places.js";
import { blossoms, folk, simbelmyne, steed, stump, sub } from "./figures.js";
import { arrow, barrel, basket, bedroll, boulder, coil, crate, ferns, fire, grass, r, rail, rod, sack, shadow, shield, spears, stoneBlock, worn } from "./nah_bausteine.js";
import { filtered } from "./nah_korrekturen.js";

const SOFT = fx({ a: 0.5, soft: true });
/** Hängendes Banner mit dem Weißen Baum (tree) oder dem Schwan (Strichzeichen). */
function hanging(p, x, y, w, h, tone, sign) {
  p.group(); shape(p, 0, tone, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h * 0.85], [x, y + h], [x - w / 2, y + h * 0.85]], 0.06);
  if (sign === "tree") { line(p, 2, T.WHITE, [[x, y + h * 0.8], [x, y + h * 0.35]], w * 0.11); for (const [a, b] of [[-0.3, 0.2], [0.3, 0.2], [-0.2, 0.4], [0.2, 0.4], [0, 0.12]]) line(p, 2, T.WHITE, [[x, y + h * 0.55], [x + a * w, y + h * b]], w * 0.08, w * 0.03); }
  else line(p, 2, T.WHITE, chaikin([[x - w * 0.25, y + h * 0.65], [x + w * 0.1, y + h * 0.68], [x + w * 0.25, y + h * 0.5], [x + w * 0.1, y + h * 0.33], [x + w * 0.28, y + h * 0.25]], 1, false), w * 0.15, w * 0.06);
}
/** Wäscheleine zwischen zwei Punkten. */
function laundry(p, a, b, n, k = 1) {
  p.group(); const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * 0.22 * k]; line(p, 0, T.INK, [0, 0.25, 0.5, 0.75, 1].map(at), 0.05);
  for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.6) / (n + 0.2)), w = 0.34 * k, h = r(p, 0.5, 0.8) * k; shape(p, 1, [T.WHITE, T.ROOF_B, T.SAND, T.ROOF_R][i % 4], [[x - w / 2, y], [x + w / 2, y], [x + w / 2 + 0.05, y + h], [x - w / 2 + 0.04, y + h * 0.95]], 0.04); }
}

/** Edoras: Schnitzwerk an der Halle, Torwachen, Schilde an der Terrasse, der Brunnen mit dem Pferdekopf, Pferde vor dem Tor. */
function edoras(p) {
  OLD.landmark_edoras.draw(p);
  p.group(); // Flechtband und Ranken an den Wänden
  for (let i = 0; i < 5; i++) { const x = -3.84 + i * 1.92; if (Math.abs(x) < 0.6) continue; line(p, 0, T.GOLD_D, chaikin([[x - 0.5, -10.8], [x - 0.15, -11.5], [x + 0.35, -11.3], [x + 0.2, -10.9], [x - 0.1, -11.05]], 2, false), 0.09); line(p, 0, T.GOLD, chaikin([[x + 0.45, -12.9], [x + 0.1, -12.35], [x - 0.35, -12.55], [x - 0.2, -12.9]], 2, false), 0.08); }
  line(p, 0, T.GOLD, Array.from({ length: 41 }, (_, i) => [-5.4 + i * 0.27, -13.35 + (i % 2 ? 0.09 : -0.09)]), 0.09);
  for (let i = 0; i < 9; i++) { const x = -5 + i * 1.25; if (Math.abs(x) > 0.9) shield(p, x, -9.1, 0.36, [T.LEAF_D, T.ROOF_RD, T.THATCH_D][i % 3], { boss: T.GOLD }); }
  for (const s of [-1, 1]) folk(p, s * 1.45, -9, 0.46, T.LEAF_D, { spear: 4.8, helm: T.GOLD, shield: T.LEAF_M });
  // Brunnen am Fuß der Treppe: Pferdekopf aus Stein, Wasser fällt in ein weites Becken
  shadow(p, 3.4, -7.2, 1.2); p.group(); shape(p, 0, T.STONE_L, oval(3.3, -7.35, 1.05, 0.36, 16), 0.08); p.add(2, T.WATER, oval(3.3, -7.42, 0.82, 0.24, 14)); shape(p, 3, T.STONE, [[2.6, -7.5], [2.65, -8.7], [3.05, -8.7], [3.1, -7.5]], 0.07);
  shape(p, 4, T.STONE_L, chaikin([[2.55, -8.6], [2.6, -9.3], [2.9, -9.6], [3.6, -9.05], [3.55, -8.85], [3.1, -8.95], [3.05, -8.6]], 1), 0.07); line(p, 6, T.WATER_L, chaikin([[3.5, -8.9], [3.75, -8.5], [3.75, -7.45]], 1, false), 0.1);
  for (const [x, y, s, c] of [[-4.6, 8.4, 1, T.BARK], [-7, 8.9, 1, T.STONE_L], [5.2, 8.7, -1, T.THATCH_D]]) { shadow(p, x, y, 1); steed(p, x, y, 0.55, s, c, {}); }
  folk(p, 3.5, 8.9, 0.52, T.LEAF_D, { spear: 4.8, helm: T.STONE_L }); folk(p, -3, 9, 0.5, T.BARK, { hair: T.THATCH });
  for (const [x, y] of [[-15.6, 8.2], [-11.2, 7.6], [11.4, 7.8], [15.8, 8.3]]) simbelmyne(p, x, y, 1.8, 1.1, 2);
  laundry(p, [-10.9, -1.9], [-8, -2.4], 4); laundry(p, [9.6, -1.7], [11.6, -1.6], 3); p.group(); rail(p, [[-8.2, 9.4], [-6, 9.6], [-3.8, 9.5]], 0.8);
}

/** Minas Tirith: Banner mit dem Weißen Baum, Wäsche über den Gassen, Läden hinter dem Tor, Wachen, Schwalben um die Ringe. */
function minasTirith(p) {
  OLD.landmark_minas_tirith.draw(p);
  const at = (i, a, up = 0) => { const f = i / 6, rx = lerp(19.5, 4.6, Math.pow(f, 0.86)), y = lerp(0, -19.5, f), ry = lerp(6, 1.6, f); return [-Math.cos(a) * rx, y + Math.sin(a) * ry - up]; };
  for (const [i, a] of [[1, 0.8], [1, 2.3], [2, 1.02], [2, 2.12], [3, 0.72], [3, 2.42], [4, 1.05], [4, 2.1]]) { const [x, y] = at(i, a, 2.05); hanging(p, x, y, 0.72, 1.5, T.TOWER_D, "tree"); }
  for (const [i, a, b, n] of [[0, 0.55, 0.68, 5], [0, 2.32, 2.46, 5], [1, 0.52, 0.68, 4], [2, 2.44, 2.62, 4], [3, 1.0, 1.16, 3]]) { const A = at(i, a, 4.05), B = at(i, b, 4.15); laundry(p, A, B, n, 0.9); }
  for (const [a, t] of [[0.95, T.ROOF_B], [1.08, T.ROOF_R], [2.05, T.GOLD_D], [2.18, T.ROOF_BD]]) { const [x, y] = at(0, a, 3.15); p.group(); shape(p, 0, t, [[x - 0.8, y], [x - 0.6, y - 0.62], [x + 0.6, y - 0.62], [x + 0.8, y]], 0.07); for (const d of [-0.32, 0.12]) p.add(2, T.WHITE, [[x + d, y - 0.03], [x + d * 0.8, y - 0.58], [x + d * 0.8 + 0.18, y - 0.58], [x + d + 0.24, y - 0.03]]); } // Markisen der Läden
  for (const s of [-1, 1]) folk(p, s * 4.2, 7.4, 0.52, T.TOWER_D, { spear: 5, helm: T.STONE_L, shield: T.TOWER_M });
  for (const [i, a] of [[0, 0.75], [0, 1.2], [0, 1.9], [0, 2.6], [1, 1.1], [1, 2]]) { const [x, y] = at(i, a, 2.35); p.group(); p.add(0, T.TOWER_D, [[x - 0.2, y], [x - 0.16, y - 0.5], [x + 0.16, y - 0.5], [x + 0.2, y]]); p.add(1, T.STONE_L, oval(x, y - 0.66, 0.15, 0.2, 8)); line(p, 0, T.INK, [[x + 0.3, y], [x + 0.32, y - 1.5]], 0.07); } // Posten hinter den Zinnen
  p.group(); for (let i = 0; i < 9; i++) { const x = r(p, -10, 11), y = r(p, -24, -10) - Math.abs(x) * 0.2; line(p, 0, T.TOWER_D, [[x - 0.35, y - 0.16], [x, y], [x + 0.36, y - 0.2]], 0.07, 0.04); }
}

/** Osgiliath: Verhau am Brückenkopf, Wachtposten der Waldläufer, Sockel eines Königs, Pfeile im Pflaster. */
function osgiliath(p) {
  OLD.landmark_osgiliath.draw(p);
  p.group(); for (const [a, b] of [[[4.4, 0.9], [6.2, -1.2]], [[4.6, -1], [6.1, 0.9]], [[5.6, 1.1], [7, -0.9]], [[5.8, -0.9], [6.9, 1.1]]]) rod(p, 0, T.BARK, [a, b], 0.24, 0.1); // spanische Reiter
  for (const [x, y] of [[-6.4, -1.2], [-7.6, 0.9]]) { shadow(p, x, y, 0.8); folk(p, x, y, 0.72, T.LEAF_D, { hood: T.LEAF_M, spear: 4.8 }); } folk(p, -12, 2.2, 0.72, T.MOSS, { sit: true, hood: T.LEAF_D }); fire(p, -10.6, 7, 0.55);
  stoneBlock(p, 13, 0.6, 3, 1); stoneBlock(p, 13, -0.4, 2.3, 0.8); p.group(); for (const x of [12.5, 13.4]) { shape(p, 0, T.STONE_L, chaikin([[x - 0.4, -1.1], [x - 0.35, -2.3 - (x > 13 ? 0.9 : 0)], [x + 0.3, -2.1 - (x > 13 ? 1.3 : 0)], [x + 0.4, -1.1]], 1), 0.09); } p.add(2, T.LEAF_D, blob(12.2, -0.2, 0.7, 0.4, 9, p.rng, 0.35)); // vom Standbild sind nur die Beine geblieben
  p.group(); for (const [x, y] of [[8.6, 6.8], [9.4, 7.4], [11.2, 2.4], [15, 6.8], [6.6, 5.4], [-9.8, -2.2], [-11.4, 5.2]]) arrow(p, 0, [x - 0.5, y - 1.5], [x, y], p.rng() < 0.5 ? T.TOWER_D : T.WHITE_D);
  shield(p, 10.4, 7.6, 0.6, T.TOWER_D, { flat: 0.55, broken: true }); grass(p, -13, 7, 4, 1.4, 20, 0.7); grass(p, 13, 7, 3.6, 1.6, 20, 0.7); for (const [x, y] of [[-15.6, 5], [15.4, 5.2], [9.6, -1.6]]) ferns(p, x, y, 0.55, 4);
}

/** Dol Amroth: Schwäne am Kai, blaue Banner, Netze, Kisten und Taue, eine Wache am Seeturm. */
function dolAmroth(p) {
  OLD.landmark_dol_amroth.draw(p);
  deeper(p, 0.5, () => p.on(9.2, () => { for (const x of [-10.4, -6, 1.4, 10.6]) hanging(p, x, x < -3 ? -8.8 + (x + 13) * -0.2 : -10 + x * 0.12, 0.95, 2.1, T.ROOF_BD, "swan"); }, 2.2));
  for (const [x, y, s, k] of [[1, 9.4, 1, 1], [3.4, 10.4, 1, 0.9], [-0.8, 11.2, -1, 0.95]]) { // Schwäne auf dem Wasser
    const q = sub(p, x, y, k * 0.62, s).group(); q.add(0, T.WATER_L, oval(0, 0.1, 1.7, 0.24, 14)); shape(q, 1, T.WHITE, chaikin([[-1.4, -0.7], [-0.6, -0.95], [0.5, -0.8], [0.95, -0.3], [0.4, 0.05], [-0.8, 0.05]], 1), 0.09); const n = chaikin([[0.7, -0.4], [1.2, -0.9], [0.8, -1.6], [1.15, -2], [1.45, -1.8]], 2, false); line(q, 3, T.INK, n, 0.38, 0.28); line(q, 4, T.WHITE, n, 0.25, 0.17); q.add(5, T.LAVA_H, [[1.4, -1.9], [1.85, -1.65], [1.4, -1.68]]); line(q, 3, T.WHITE_D, chaikin([[-1.1, -0.6], [-0.3, -0.7], [0.3, -0.4]], 1, false), 0.12, 0.04);
  }
  crate(p, -5.4, 5.7, 0.55); crate(p, -4.3, 5.85, 0.5); barrel(p, -1.4, 6, 0.55); barrel(p, -0.5, 6.1, 0.5); coil(p, 1.6, 6.3, 0.55); folk(p, 0.5, 6.2, 0.5, T.ROOF_BD, { hair: T.BARK_D }); folk(p, 3.4, 6.6, 0.5, T.THATCH_D, { hair: T.TOWER_M });
  p.group(); for (const x of [17.4, 20, 22.4]) line(p, 0, T.BARK_D, [[x, 4.6], [x + 0.1, 2.2]], 0.15); for (let i = 0; i < 4; i++) line(p, 1, T.INK, chaikin([[17.4, 2.5 + i * 0.4], [18.7, 3 + i * 0.4], [20, 2.4 + i * 0.4], [21.2, 2.9 + i * 0.4], [22.4, 2.5 + i * 0.4]], 1, false), 0.05); for (let i = 1; i < 12; i++) line(p, 1, T.INK, [[17.4 + i * 0.42, 2.7], [17.5 + i * 0.42, 4]], 0.04); // Netze an der Landseite
  folk(p, 18.6, 5.3, 0.5, T.BARK, { sit: true, hair: T.THATCH_D });
}

/** Helms Klamm: Fackeln am Höhleneingang, Posten und Schilde auf dem Klammwall, Vorräte im Hof. */
function helmsDeep(p) {
  OLD.landmark_helms_deep.draw(p);
  p.panel(5.2, 1.1, () => { for (const x of [3.1, 7.3]) { p.group(); p.add(0, T.GLOW, oval(x, -6.4, 1.3, 1.2, 14), SOFT); line(p, 1, T.BARK_D, [[x, -4.8], [x, -6.2]], 0.16); p.add(2, T.LAVA, [[x - 0.22, -6.1], [x, -7.1], [x + 0.24, -6.1]]); p.add(3, T.LAVA_H, [[x - 0.1, -6.1], [x, -6.7], [x + 0.12, -6.1]]); }
  p.group(); for (const [x, y] of [[4.4, -7.4], [5.9, -8.1], [6.3, -6.6], [4.8, -6], [5.4, -7]]) { p.add(0, T.WHITE, [[x, y - 0.22], [x + 0.08, y], [x, y + 0.2], [x - 0.08, y]]); } }, { front: true, z: 0, d: 1, near: 0.1 }); // Kristalle fangen das Licht
  p.on(6, () => { for (const [x, c] of [[-0.8, T.LEAF_D], [2.6, T.BARK], [5.6, T.LEAF_D], [9.4, T.LEAF_M], [12.4, T.BARK]]) { p.group(); p.add(0, c, [[x - 0.32, -4.7], [x - 0.24, -5.6], [x + 0.24, -5.6], [x + 0.32, -4.7]]); p.add(1, T.STONE_L, oval(x, -5.85, 0.22, 0.28, 9)); line(p, 0, T.INK, [[x + 0.45, -4.7], [x + 0.5, -7.1]], 0.1); } }, 0.5);
  p.panel(6, 1.5, () => { for (const x of [1, 4.2, 11]) shield(p, x, -3, 0.46, x > 5 ? T.ROOF_RD : T.LEAF_D, { mark: "ross" }); }, { front: true, z: 0, d: 1.5, near: 0.6 });
  spears(p, -1.2, 3.4, 0.55, 4); barrel(p, 1, 3.6, 0.6); barrel(p, 2, 3.8, 0.55); sack(p, 3, 3.9, 0.55); crate(p, 10.6, 3.4, 0.6); folk(p, -3.6, 5.8, 0.52, T.LEAF_D, { spear: 4.8, helm: T.STONE_L }); steed(p, 12.8, 4.8, 0.55, -1, T.BARK, { graze: true });
}

/** Isengart: Pfeiler mit schweren Ketten entlang der Wege, gestapeltes Holz, Karren. */
function isengard(p) {
  OLD.landmark_isengard.draw(p);
  p.group();
  for (const a of [0.2, 0.985, 2.156, 2.94]) { // vordere Wege; dahinter stünden die Pfeiler im Turm
    const pts = [0.46, 0.62, 0.78, 0.92].map((f) => [Math.cos(a) * 17 * f + 0.7, -0.6 + Math.sin(a) * 6 * f]);
    pts.forEach(([x, y], i) => { p.group(); if (i) { const [u, v] = pts[i - 1]; p.south(() => line(p, 0, T.INK, chaikin([[u, v - 1], [(u + x) / 2, (v + y) / 2 - 0.45], [x, y - 1]], 2, false), 0.1)); } shape(p, 1, i % 2 ? T.ROCK_M : T.STONE_L, [[x - 0.2, y], [x - 0.16, y - 1.25], [x + 0.16, y - 1.25], [x + 0.2, y]], 0.07); });
  }
  for (const [x, y] of [[-15.4, -0.6], [15.2, -0.4]]) { shadow(p, x, y, 1.4); p.group(); for (let i = 0; i < 6; i++) { const cx = x - 0.7 + (i % 3) * 0.6 + (i > 2 ? 0.3 : 0), cy = y - 0.25 - (i > 2 ? 0.48 : 0); shape(p, i > 2 ? 2 : 0, T.THATCH_D, oval(cx, cy, 0.29, 0.29, 10), 0.08); p.add(i > 2 ? 4 : 2, T.BARK, oval(cx, cy, 0.12, 0.12, 7)); } }
  for (const [x, y] of [[-3.8, 9.2], [4.2, 9], [6.4, 9.4], [-6.8, 9.2]]) stump(p, x, y, 0.42);
}

/** Erech: der grüne Schein fällt weg, der Hügel ist kahl und vom Gras gemieden, ringsum Steine mit verwitterten Zeichen. */
function erech(p) {
  filtered(p, OLD.Erech.draw, (t) => (t === T.MIST ? false : t === T.HILL_M ? { tone: T.HILL_D } : t === T.HILL_L ? { tone: T.MOSS, fx: SOFT } : undefined));
  worn(p, 0, -3.4, 7, 0.8, T.ASH, 5); p.group(); line(p, 0, T.INK, chaikin([[-4.8, -3.4], [-3, -3.2], [0, -3], [3, -3.2], [4.8, -3.5]], 1, false), 0.16, 0.05);
  for (const [a, b, c] of [[-3.6, -2.7, -5.4], [2.6, -2.6, 5.2], [0.4, -2.5, 0.9]]) line(p, 0, T.INK, chaikin([[a, -3.1], [b, -2.2], [c, -1.4]], 1, false), 0.13, 0.03); // Risse, wo der Stein einsank
  p.group(); line(p, 0, T.ROCK_M, chaikin([[-2.6, -8.6], [-1.6, -9.9], [-0.4, -10.4]], 2, false), 0.14, 0.04);
  for (const [x, y] of [[-12, 1.4], [-8, -0.8], [8, -0.8], [12.4, 1.4]]) { p.group(); for (let i = 0; i < 3; i++) line(p, 0, T.INK, [[x - 0.35, y - 0.9 - i * 0.6], [x - 0.05, y - 1.05 - i * 0.6], [x - 0.3, y - 1.25 - i * 0.6]], 0.09); }
  grass(p, 0, 2.2, 14, 1.4, 46, 0.8, [T.THATCH_D, T.HILL_D, T.MOSS]);
}

/** Dunharg: Gesichter an den Púkel-Männern, Lasttiere auf den Kehren, Rauch und Pferde auf dem Firienfeld. */
function dunharrow(p) {
  filtered(p, OLD.Dunharrow.draw, (t) => (t === T.GRASS ? { tone: T.HILL_D } : undefined));
  p.panel(0, 1.2, () => { p.group(); const road = chaikin([[-11, 4], [11, 2.2], [-9, -0.2], [9, -2.4], [-6, -4.4], [5, -6.2], [0, -7.6]], 2, false); line(p, 0, T.ROCK_D, road.map(([x, y]) => [x, y + 0.22]), 1.15, 0.6); line(p, 1, T.SAND_D, road, 0.9, 0.45); // die Kehren, in den Fels gehauen
  for (const [x, y] of [[11.6, 2], [-9.8, -0.6], [9.8, -3], [-6.8, -5]]) { p.group(); line(p, 0, T.INK, [[x - 0.28, y - 1.95], [x - 0.06, y - 1.9]], 0.11); line(p, 0, T.INK, [[x + 0.08, y - 1.9], [x + 0.3, y - 1.95]], 0.11); line(p, 0, T.INK, chaikin([[x - 0.55, y - 1], [x, y - 0.65], [x + 0.55, y - 1]], 1, false), 0.12); p.add(1, T.MOSS, blob(x - 0.4, y - 0.15, 0.35, 0.2, 8, p.rng, 0.3)); }
  for (const [x, y, s] of [[-2.6, 0.9, -1], [2.6, -1.4, 1], [6.6, 2.5, -1]]) { steed(p, x, y, 0.62, s, T.BARK, {}); sack(p, x - s * 0.2, y - 1.75, 0.5); folk(p, x + s * 2.4, y + 0.1, 0.62, T.LEAF_D, { hood: T.THATCH }); } }, { front: true, near: 0.7, d: 1.2, z: 0 });
  p.on(7.4, () => { smoke(p, -5, -9.6, 0.4); smoke(p, 6.4, -9.4, 0.4); for (const [x, s] of [[-10, 1], [10.8, -1]]) steed(p, x, -8.2, 0.5, s, T.STONE_L, { graze: true }); p.south(() => grass(p, 0, -7.4, 10, 0.4, 30, 0.5, [T.MOSS, T.LEAF_D, T.GRASS])); });
}

/** Aldburg: Rossköpfe an den Giebeln, Ziehbrunnen, Webrahmen vor der Halle, Heu und Fohlen. */
function aldburg(p) {
  OLD.Aldburg.draw(p);
  p.group(); for (const s of [-1, 1]) { const h = chaikin([[s * 3.6, -8.4], [s * 4.4, -9.6], [s * 5.4, -9.5], [s * 5.5, -9.1]], 1, false); line(p, 0, T.INK, h, 0.5, 0.34); line(p, 1, T.BARK_L, h, 0.3, 0.17); } line(p, 0, T.GOLD, Array.from({ length: 25 }, (_, i) => [-4.3 + i * 0.358, -4.4 + (i % 2 ? 0.12 : -0.12)]), 0.11);
  shadow(p, -0.2, 4, 1.4); p.group(); shape(p, 0, T.STONE_L, [[-1.2, 4], [-1.15, 3], [0.9, 3], [0.95, 4]], 0.1); shape(p, 2, T.INK, oval(-0.12, 3, 1.02, 0.3, 14), 0.1); for (const x of [-1, 0.8]) rod(p, 3, T.BARK, [[x, 3], [x, 0.9]], 0.17); shape(p, 5, T.THATCH_D, [[-1.5, 1.3], [-0.1, 0.2], [1.3, 1.3]], 0.1); line(p, 4, T.INK, [[-0.1, 1.3], [-0.1, 2.9]], 0.06);
  p.group(); for (const x of [4.6, 6.7]) rod(p, 0, T.BARK, [[x, 4], [x, 0.9]], 0.18); rod(p, 0, T.BARK, [[4.3, 1.1], [7, 1.1]], 0.2); shape(p, 2, T.LEAF_D, [[4.8, 1.2], [6.5, 1.2], [6.5, 3], [4.8, 3.05]], 0.07); line(p, 4, T.WHITE, chaikin([[5.1, 2.6], [5.4, 2.1], [5.9, 2.1], [6.2, 1.6]], 1, false), 0.17, 0.07); for (let i = 0; i < 7; i++) line(p, 3, T.WHITE_D, [[4.9 + i * 0.25, 3], [4.9 + i * 0.25, 3.8]], 0.05); // Webrahmen mit dem Weißen Pferd
  folk(p, 7.7, 4.2, 0.72, T.ROOF_RD, { hair: T.THATCH }); folk(p, -2.7, 4.2, 0.72, T.LEAF_D, { hair: T.THATCH_D }); steed(p, -7.6, 5.9, 0.68, 1, T.THATCH_D, { graze: true }); steed(p, -4.8, 6.1, 0.42, -1, T.BARK, {});
}

/** Entthing: statt der grellen Schale ein zertretener, weicher Grund mit Laub und Trinkschalen der Ents. */
function entmoot(p) {
  filtered(p, OLD.closeup_entmoot.draw, (t, ring) => (ring.length >= 28 && (t === T.GRASS_L || t === T.HILL_D) ? (t === T.GRASS_L ? { tone: T.MOSS, fx: SOFT } : { fx: SOFT }) : undefined));
  p.group(); for (let i = 0; i < 46; i++) { const a = r(p, 0, 6.283), d = Math.sqrt(p.rng()), x = Math.cos(a) * 12 * d, y = 2.4 + Math.sin(a) * 4.2 * d; p.add(0, [T.LEAF_Y, T.THATCH_D, T.LEAF_L, T.BARK_L][i % 4], blob(x, y, 0.2, 0.11, 6, p.rng, 0.3)); }
  grass(p, 0, 5.4, 12, 1.6, 50, 0.7, [T.MOSS, T.LEAF_D, T.HILL_D]); for (const [x, y] of [[-12.8, 5.6], [13.4, 6], [-2.6, 7.2]]) ferns(p, x, y, 0.8, 5);
  for (const [x, y] of [[-1.8, 3.4], [2.2, 3.1]]) { p.group(); shape(p, 0, T.STONE_L, chaikin([[x - 0.7, y - 0.45], [x + 0.7, y - 0.45], [x + 0.4, y], [x - 0.4, y]], 1), 0.07); p.add(2, T.GHOST, oval(x, y - 0.44, 0.52, 0.13, 12)); } // zwei Schalen mit Enttrank
}

const near = (key, draw, more = {}) => ({ [key]: { ...OLD[key], draw, ...more } });
export const PLACES = {
  ...near("landmark_edoras", edoras, { down: 10 }), ...near("landmark_minas_tirith", minasTirith), ...near("landmark_osgiliath", osgiliath), ...near("landmark_dol_amroth", dolAmroth),
  ...near("landmark_helms_deep", helmsDeep), ...near("landmark_isengard", isengard, { down: 10 }), ...near("Erech", erech), ...near("Dunharrow", dunharrow), ...near("Aldburg", aldburg), ...near("closeup_entmoot", entmoot),
};
