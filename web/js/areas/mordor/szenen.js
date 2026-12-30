/**
 * Szenen der zweiten Runde: Wege und Orte, an denen Mordor, Harad und der Osten arbeiten, lagern und erinnern.
 * Eingebunden in details.js. Figuren und Spuren: wesen.js, Bauteile: bau.js.
 */

import { TONE as T, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { MAT, cliff, line, oval, rect, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { any, between, hearth, longhouse, plume, scene } from "./bau.js";
import { tail, wagon } from "./doerfer.js";
import { dust, dwarf, halfling, oliphaunt, orc, ox, prints, ruts, soldier, southron, steppeHorse, thrall, tube } from "./wesen.js";

const GLUT = [0.5, 0.3].map((a) => fx({ soft: true, a })), HALB = fx({ a: 0.5 }), VERWEHT = fx({ soft: true, a: 0.7 });

// ---------------------------------------------------------------------------------------------- Tor und Gorgoroth
/** Banner auf hoher Stange, das Tuch weht nach rechts. mark(at, l) malt das Zeichen in Tuchkoordinaten 0 bis 1. */
export function banner(p, x, y, h, w, tone, mark) {
  const at = (pts) => pts.map(([a, b]) => [x + a * w, y - h + b * w * 0.72 + Math.sin(a * 5) * w * 0.07]);
  p.group(); line(p, 0, T.BARK_D, [[x, y], [x, y - h - 0.7]], 0.26, 0.2); p.add(0, T.STONE_L, [[x - 0.22, y - h - 0.6], [x, y - h - 1.7], [x + 0.22, y - h - 0.6]]);
  shape(p, 1, tone, at([[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [1, 0], [0.93, 0.5], [1, 1], [0.75, 1], [0.5, 1], [0.25, 1], [0, 1]]), 0.16); p.add(3, T.SHADOW, at([[0.5, 0], [0.72, 0], [0.66, 1], [0.46, 1]]));
  line(p, 3, T.STONE, at([[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], [1, 0], [0.93, 0.5], [1, 1]]), 0.14); // heller Saum, damit das Tuch auch nachts steht
  mark(at, 4);
}
/** Dichter Haufen Orks, nur als dunkle Köpfe und Spieße. */
function horde(p, x, y, w, rows) {
  p.group();
  for (let r = 0; r < rows; r++) for (let i = 0; i < w; i++) {
    const u = x + (i - w / 2) * 0.86 + (r % 2) * 0.4 + between(p, -0.15, 0.15), v = y + r * 0.8 + between(p, -0.12, 0.12), l = r * 3;
    if (p.rng() < 0.6) line(p, l, T.STONE, [[u + 0.3, v], [u + 0.36 + between(p, -0.1, 0.1), v - 3.2 - p.rng()]], 0.13, 0.09);
    p.add(l, T.INK, [[u - 0.42, v + 0.2], [u - 0.44, v - 1.1], [u - 0.16, v - 1.9], [u + 0.2, v - 1.9], [u + 0.46, v - 1.1], [u + 0.42, v + 0.2]]); p.add(l + 1, r === rows - 1 ? T.STONE : T.ROCK_D, [[u - 0.3, v], [u - 0.32, v - 1], [u - 0.1, v - 1.7], [u + 0.1, v - 1.6], [u, v]]);
    if (r === rows - 1 && i % 3 === 0) p.add(l + 2, i % 2 ? T.ROOF_RD : T.STONE, oval(u, v - 0.6, 0.42, 0.48, 8));
  }
}
function slagHill(p, x, y, w, h) {
  p.group(); p.add(0, T.SHADOW, oval(x + 2, y + 0.2, w * 0.58, 1.3, 14));
  shape(p, 1, T.STONE, [[x - w * 0.52, y + 0.4], [x - w * 0.42, y - h * 0.42], [x - w * 0.3, y - h * 0.52], [x - w * 0.22, y - h * 0.9], [x - w * 0.05, y - h], [x + w * 0.16, y - h * 0.97], [x + w * 0.26, y - h * 0.7], [x + w * 0.36, y - h * 0.6], [x + w * 0.46, y - h * 0.24], [x + w * 0.54, y + 0.4], [x + w * 0.2, y + 1.2], [x - w * 0.24, y + 1.1]], 0.3);
  p.add(3, T.ROCK_D, [[x + w * 0.04, y + 1], [x + w * 0.1, y - h * 0.6], [x + w * 0.16, y - h * 0.96], [x + w * 0.26, y - h * 0.7], [x + w * 0.36, y - h * 0.6], [x + w * 0.46, y - h * 0.24], [x + w * 0.54, y + 0.4], [x + w * 0.2, y + 1.2]]);
  p.add(3, T.STONE_L, [[x - w * 0.4, y - h * 0.4], [x - w * 0.29, y - h * 0.5], [x - w * 0.21, y - h * 0.87], [x - w * 0.12, y - h * 0.5], [x - w * 0.24, y - h * 0.2]]);
  for (const [a, b, c] of [[-0.3, 0.3, 0.1], [-0.02, 0.62, 0.3], [0.2, 0.4, 0.05]]) line(p, 4, T.INK, [[x + a * w, y - h * b], [x + (a + 0.05) * w, y - h * c]], 0.2, 0.05);
  line(p, 5, T.STONE_L, [[x - w * 0.22, y - h * 0.9], [x - w * 0.05, y - h], [x + w * 0.16, y - h * 0.97], [x + w * 0.26, y - h * 0.7]], 0.3, 0.16); // Kante im Licht
}
/** Heer des Westens auf den Schlackenhügeln, ringsum der Feind. */
export function armyOfTheWest(p) {
  soil(p, 0, 1, 21, 5, T.EARTH); dust(p, -15, -3.4, 6, 2.4, T.STONE); dust(p, 15, -3.6, 6, 2.6, T.STONE);
  horde(p, -15, -4.6, 8, 3); horde(p, 15.4, -4.8, 8, 3); horde(p, 0, -6, 7, 2);
  slagHill(p, -8.4, 1.4, 14, 6.4); slagHill(p, 8.8, 0.6, 13, 5.4);
  const top = (x) => (x < 0 ? -4.9 + Math.abs(x + 8.8) * 0.32 : -4.7 + Math.abs(x - 8.6) * 0.34);
  // Banner: Baum und Sterne, das weiße Pferd, der Schwan
  banner(p, -9, -4.4, 11, 6.4, T.TOWER_D, (at, l) => { line(p, l, T.WHITE, at([[0.42, 0.88], [0.42, 0.42]]), 0.3, 0.2); for (const [a, b] of [[0.2, 0.36], [0.3, 0.2], [0.54, 0.2], [0.64, 0.36]]) line(p, l, T.WHITE, at([[0.42, 0.62], [lerp(0.42, a, 0.7), lerp(0.6, b, 0.5)], [a, b]]), 0.24, 0.1); for (const [a, b] of [[0.14, 0.18], [0.28, 0.08], [0.42, 0.05], [0.56, 0.08], [0.7, 0.18]]) p.add(l, T.WHITE, oval(...at([[a, b]])[0], 0.17, 0.17, 5)); });
  banner(p, 10.6, -3.6, 9.4, 5.2, T.LEAF_D, (at, l) => p.add(l, T.WHITE, at([[0.14, 0.72], [0.2, 0.46], [0.36, 0.42], [0.54, 0.42], [0.62, 0.2], [0.76, 0.18], [0.84, 0.34], [0.72, 0.36], [0.68, 0.54], [0.84, 0.7], [0.76, 0.76], [0.6, 0.62], [0.38, 0.6], [0.28, 0.82], [0.2, 0.82], [0.28, 0.58]])));
  banner(p, 5.4, -3.4, 8, 4.4, T.ROOF_B, (at, l) => p.add(l, T.WHITE, at(chaikin([[0.16, 0.6], [0.36, 0.74], [0.7, 0.72], [0.84, 0.46], [0.6, 0.54], [0.4, 0.52], [0.36, 0.3], [0.24, 0.22], [0.16, 0.32], [0.28, 0.36], [0.3, 0.5]], 1))));
  scene([...[-12.4, -10.8, -7.4, -5.8].map((x, i) => [top(x), () => soldier(p, x, top(x) + 0.5, 0.25, i < 2 ? -1 : 1, { spear: i % 2 === 0, sword: i % 2 === 1, shield: T.TOWER_D })]), ...[4, 7, 8.8, 12.2].map((x, i) => [top(x), () => soldier(p, x, top(x) + 0.5, 0.25, i < 2 ? -1 : 1, { spear: i % 2 === 1, coat: i > 1 ? T.LEAF_D : T.ROOF_BD, shield: i > 1 ? T.LEAF_D : T.ROOF_B })])]);
  scene([...Array.from({ length: 9 }, (_, i) => { const x = -14 + i * 1.5, y = 1.9 + Math.sin(i * 0.4) * 1; return [y, () => soldier(p, x, y, 0.24, i < 5 ? -1 : 1, { spear: true, shield: i % 3 === 1 ? T.STONE_L : T.TOWER_D, coat: i % 2 ? T.ASH : T.ROOF_BD })]; }), ...Array.from({ length: 8 }, (_, i) => { const x = 3.6 + i * 1.5, y = 2.2 - Math.sin(i * 0.5) * 0.8; return [y, () => soldier(p, x, y, 0.24, i < 3 ? -1 : 1, { spear: true, shield: i % 2 ? T.LEAF_D : T.THATCH_D, coat: i % 2 ? T.EARTH : T.LEAF_D })]; })]);
  p.group(); p.add(0, T.WHITE, chaikin([[-9.2, -4], [-9.1, -6], [-8.6, -6.7], [-8.1, -6], [-7.9, -4]], 1)); p.add(1, T.STONE_L, [[-8.5, -4], [-8.4, -6.2], [-8.1, -6], [-7.9, -4]]); p.add(1, T.BARK_L, oval(-8.45, -6.1, 0.24, 0.26, 7)); line(p, 1, T.BARK_L, [[-7.7, -4], [-7.6, -7]], 0.14); // einer in Weiß
  horde(p, -12, 5.6, 9, 2); horde(p, 11.4, 5.9, 9, 2);
}

/** Rinnsal im Morgai: zwei Durstige unter der Felswand. */
export function trickle(p) {
  soil(p, 0, 1, 7.6, 2.2, T.ROCK_D);
  cliff(p, [[-9.4, 1.8], [-8, -0.6], [-6.2, -1.8], [-4.6, -4.8], [-2.6, -6], [-1.6, -8.4], [1, -8.8], [2.2, -6.4], [4.4, -5.4], [5.2, -2.4], [7.4, -1.4], [8.8, 1.8]], -1.4, { l: T.ROCK_D, d: T.MORD_M, hi: T.ASH }); // Stufe im Hang, dieselbe Farbe wie die Wand dahinter
  p.group(); p.add(0, T.INK, [[-1.4, 0.6], [-1.5, -3], [-0.9, -6.4], [-0.2, -8], [0.3, -6], [0.1, -3.4], [0.7, 0.6]]); // Kluft
  line(p, 1, T.WATER_L, [[-0.4, -7.2], [-0.2, -5.6], [-0.7, -3.8], [-0.1, -1.8], [-0.3, 0.6]], 0.3, 0.6); line(p, 2, T.FOAM, [[-0.4, -7], [-0.2, -5.6], [-0.7, -3.8], [-0.1, -1.8], [-0.3, 0.5]], 0.12, 0.28);
  p.group(); p.add(0, T.TOWER_D, chaikin([[-2, 1.1], [-1.2, 0.4], [0.6, 0.3], [1.7, 0.9], [1.2, 1.6], [-0.8, 1.8]], 2)); p.add(1, T.WATER_L, chaikin([[-1.7, 1.1], [-0.9, 0.55], [0.5, 0.45], [1.4, 0.9], [1, 1.45], [-0.6, 1.6]], 2)); p.add(2, T.FOAM, chaikin([[-0.9, 0.9], [0, 0.6], [0.8, 0.8], [0, 1.05]], 1)); // ölige Lache
  line(p, 2, T.WATER_L, [[1.3, 1.2], [2.2, 1.8], [3, 1.8]], 0.24, 0.05); // versickert nach drei Schritten
  for (const [x, y, s] of [[-6.6, 1.2, 1], [5.6, 1.1, -1]]) { p.group(); for (let i = 0; i < 6; i++) { const a = 0.3 + i * 0.42, r = 1.8 + p.rng() * 1.2; line(p, 0, i % 2 ? T.BARK_D : T.TOWER_M, chaikin([[x, y], [x + Math.cos(a) * r * 0.5, y - Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 1.3 + s * 0.4, y - Math.sin(a) * r * 0.6]], 1, false), 0.2, 0.05); } }
  prints(p, [[-7.4, 3.2], [-5, 2.7], [-3, 1.9]], 0.7, 0.2, T.INK); prints(p, [[-7, 3.9], [-4, 3.4], [3, 2.9], [7.6, 3.6]], 0.7, 0.2, T.INK);
  halfling(p, -3, 1.9, 0.4, 1, { pose: "drink", cloak: T.STONE, hair: T.BARK_D }); halfling(p, 3.6, 2.6, 0.38, -1, { cloak: T.STONE_L, hair: T.THATCH_D });
  p.group(); shape(p, 0, T.BARK, chaikin([[4.4, 2.6], [4.4, 1.5], [5.1, 1.1], [5.8, 1.5], [5.8, 2.6]], 1), 0.13); p.add(2, T.BARK_D, [[5.2, 2.5], [5.2, 1.3], [5.8, 1.6], [5.8, 2.5]]); line(p, 2, T.STONE, [[4.5, 1.9], [5.7, 1.9]], 0.12); // Sams Rucksack
}

/** Marschkolonne nach Udûn. Zwei in der Reihe sind zu klein. */
export function orcColumn(p) {
  const licht = { coat: T.EARTH, edge: T.STONE_L };
  soil(p, 0, 1.2, 18, 3.4, T.EARTH); ruts(p, [[-18, 1.8], [-6, 1.4], [6, 2], [18, 0.8]], 2, 0.3, T.BARK_D);
  for (const [x, y, a, b] of [[-15, -1.8, 5, 2.6], [-8, -2.2, 6, 2.4], [0, -2, 6, 2], [7, -1.6, 5, 1.6]]) dust(p, x, y, a, b, T.STONE_L); // helle Staubfahne, zieht nach hinten
  const row = [];
  for (let i = 0; i < 9; i++) { const x = 13.4 - i * 3, y = Math.sin(i * 0.7) * 0.4 - 0.5; row.push([y, () => orc(p, x, y, between(p, 0.32, 0.36), 1, { ...licht, spear: i % 3 === 0, torch: i % 4 === 1 })]); }
  for (let i = 0; i < 9; i++) { const x = 12 - i * 3, y = 1.6 + Math.sin(i * 0.7) * 0.4; if (i < 4 || i > 6) row.push([y, () => orc(p, x, y, between(p, 0.32, 0.37), 1, { ...licht, coat: i % 2 ? T.ROCK_D : T.EARTH, spear: i % 2 === 0 })]); }
  row.push([4, () => halfling(p, -0.4, 4.2, 0.42, 1, { helm: true, cloak: T.STONE_L })], [4.1, () => halfling(p, -3.6, 4.4, 0.42, 1, { helm: true, cloak: T.THATCH_D })]); // am Rand, mit Abstand
  row.push([4.6, () => orc(p, -8.8, 4.8, 0.42, 1, { ...licht, whip: true })]);
  scene(row);
  p.group(); line(p, 0, T.BARK_L, [[15.4, 1], [15.2, -8]], 0.3, 0.24); shape(p, 1, T.ROOF_RD, [[15.2, -8], [11, -7.6], [11.8, -6.4], [10.6, -5.2], [15.3, -4.8]], 0.16); p.add(3, T.WHITE_D, chaikin([[11.9, -6.4], [13.2, -7.2], [14.5, -6.4], [13.2, -5.6]], 1)); p.add(4, T.TOWER_D, [[13, -7], [13.4, -7], [13.4, -5.8], [13, -5.8]]);
}

/** Esse: gemauerter Schlund mit schiefem Schlot. */
function furnace(p, x, y, w, h, lean) {
  const at = (pts) => pts.map(([a, b]) => [x + a * w + lean * (-b) * 0.16 * (b < -0.45 ? 1 : 0), y + b * h]);
  p.group();
  shape(p, 0, T.ROCK_D, at([[-0.62, 0.02], [-0.56, -0.3], [-0.42, -0.44], [-0.26, -0.5], [-0.2, -0.96], [-0.28, -1], [0.26, -1.02], [0.2, -0.94], [0.26, -0.5], [0.44, -0.42], [0.58, -0.28], [0.64, 0.02]]), 0.28);
  p.add(2, T.MORD_D, at([[0.12, 0.02], [0.1, -0.5], [0.06, -1], [0.26, -1.02], [0.2, -0.94], [0.26, -0.5], [0.44, -0.42], [0.58, -0.28], [0.64, 0.02]])); p.add(2, T.ASH, at([[-0.56, -0.02], [-0.5, -0.28], [-0.24, -0.46], [-0.17, -0.94], [-0.1, -0.94], [-0.14, -0.44], [-0.36, -0.3], [-0.4, -0.02]]));
  for (const f of [0.62, 0.78]) line(p, 3, T.INK, at([[-0.23, -f], [0.23, -f + 0.01]]), 0.2);
  p.add(3, T.INK, at(chaikin([[-0.34, 0.02], [-0.32, -0.24], [0, -0.38], [0.32, -0.24], [0.34, 0.02]], 1))); p.add(4, T.LAVA, at(chaikin([[-0.26, 0.02], [-0.24, -0.2], [0, -0.31], [0.24, -0.2], [0.26, 0.02]], 1))); p.add(5, T.LAVA_H, at(chaikin([[-0.15, 0.02], [-0.13, -0.12], [0, -0.19], [0.13, -0.12], [0.15, 0.02]], 1)));
  for (const u of [-0.12, 0.1]) line(p, 6, T.INK, at([[u, 0.02], [u, -0.3]]), 0.2);
  p.group(); p.add(0, T.LAVA, oval(x, y + 0.9, w * 0.7, 1.1, 12), GLUT[1]); p.add(1, T.LAVA, at([[-0.2, -1], [-0.08, -1.05], [0.02, -1.02], [0.14, -1.06], [0.22, -1]]));
  plume(p, x + lean * h * 0.16, y - h * 1.12, 1.5, T.SMOKE);
}
/** Schmieden von Gorgoroth: Die Waffen der Heere entstehen hier. */
export function forges(p) {
  soil(p, 0, 1.4, 17, 4.4, T.TOWER_D);
  p.card(0, 0.6, () => {
  p.group(); shape(p, 0, T.MORD_M, chaikin([[-16, 0.6], [-14, -3.6], [-9, -5.8], [-2, -6.6], [6, -6], [12, -5.2], [15.4, -2.4], [17, 0.8]], 1), 0.3); p.add(2, T.MORD_D, chaikin([[-3, 0.6], [2, -5.6], [6, -6], [12, -5.2], [15.4, -2.4], [17, 0.8]], 1));
  // Schlackenberg, in den die Essen gebaut sind
  furnace(p, -10, -0.4, 7.4, 11, -0.6); furnace(p, 0, -1, 8.4, 14.4, 0.5); furnace(p, 9.8, -0.6, 7, 10, 0.8);
  }, { slim: 0.7, fix: true });
  p.flat(() => {
  p.group(); p.add(0, T.INK, chaikin([[-0.8, -0.6], [0.8, -0.6], [1.6, 1.2], [4.6, 2.4], [8.4, 2.5], [8.2, 3.3], [4, 3.3], [0, 1.8]], 1)); p.add(1, T.LAVA, chaikin([[-0.5, -0.6], [0.5, -0.6], [1.2, 1.4], [4.6, 2.7], [7.8, 2.8], [4.2, 3], [0.4, 1.6]], 1)); p.add(2, T.LAVA_H, ribbon([[0, -0.6], [0.7, 1.3], [3.6, 2.6]], 0.34, 0.06));
  });  // Gussrinne
  scene([
    [1, () => { p.group(); shape(p, 0, T.BARK, [[-6.8, 0.6], [-4.4, -0.4], [-4.2, 1], [-6.6, 1.5]], 0.16); shape(p, 0, T.BARK_L, [[-6.8, 0.6], [-6.4, -0.9], [-4.4, -0.4]], 0.14); line(p, 2, T.BARK_D, [[-6.6, -0.8], [-3.2, -1.7]], 0.22); }], [1.2, () => thrall(p, -2.9, 1.2, 0.3, -1, { tone: T.EARTH })], // Blasebalg
    [2.6, () => { p.group(); shape(p, 0, T.BARK_D, rect(-10.8, 1.8, -9.2, 3.2), 0.16); shape(p, 1, T.STONE, [[-11.8, 1.1], [-8.8, 1.1], [-8.3, 1.5], [-9.4, 1.9], [-10.8, 1.9], [-11.4, 1.6]], 0.14); p.add(3, T.LAVA, [[-10.6, 0.8], [-8.4, 0.75], [-8.4, 1.05], [-10.6, 1.1]]); }],
    [2.7, () => orc(p, -12.6, 3, 0.36, 1, { whip: false })], [2.8, () => { p.group(); line(p, 0, T.BARK, [[-11.8, 1.6], [-10.8, -2]], 0.22); shape(p, 1, T.STONE, [[-11.6, -1.7], [-11.3, -2.8], [-9.7, -2.4], [-10, -1.3]], 0.13); }],
    [2, () => { p.group(); for (const x of [10.6, 15]) line(p, 0, T.BARK_D, [[x, 3], [x, -0.8]], 0.26); line(p, 0, T.BARK_D, [[10.4, -0.4], [15.2, -0.4]], 0.24); for (let i = 0; i < 7; i++) { const x = 11 + i * 0.62; p.add(1, i % 2 ? T.STONE_L : T.STONE, [[x - 0.2, -0.3], [x + 0.2, -0.3], [x + 0.26, 2], [x + 0.05, 2.9], [x - 0.22, 2.1]]); line(p, 2, T.INK, [[x - 0.34, -0.2], [x + 0.34, -0.2]], 0.16); } }], // Krummschwerter am Gestell
    [3.6, () => thrall(p, 4.4, 4.6, 0.3, -1, { sack: true })], [3.8, () => thrall(p, 7.2, 4.8, 0.3, -1, { sack: true, tone: T.STONE })], [4.2, () => orc(p, 10.4, 4.7, 0.33, -1, { spear: true })],
  ]);
  rubble(p, -4.4, 4, 3, 7, MAT.dark);
}

// ---------------------------------------------------------------------------------------------- Nurn
/** Flacher Kornkahn. */
function barge(p, x, y, w, load) {
  p.flat(() => {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.8, w * 0.56, 0.7, 14));
  });
  p.card(x, y + 0.6, () => {
  shape(p, 1, T.BARK, [[x - w * 0.54, y - 1.3], [x - w * 0.44, y + 0.6], [x + w * 0.42, y + 0.6], [x + w * 0.56, y - 1.4], [x + w * 0.4, y - 0.8], [x - w * 0.4, y - 0.8]], 0.2); p.add(3, T.BARK_D, [[x - w * 0.47, y], [x - w * 0.44, y + 0.6], [x + w * 0.42, y + 0.6], [x + w * 0.47, y]]); line(p, 3, T.HATCH, [[x - w * 0.46, y - 0.3], [x + w * 0.48, y - 0.3]], 0.12);
  p.group(); if (load) { shape(p, 0, T.THATCH_D, chaikin([[x - w * 0.34, y - 0.8], [x - w * 0.2, y - 2.6], [x + w * 0.05, y - 3.1], [x + w * 0.26, y - 2.4], [x + w * 0.36, y - 0.8]], 1), 0.18); p.add(2, T.THATCH, chaikin([[x - w * 0.3, y - 0.9], [x - w * 0.18, y - 2.4], [x + w * 0.04, y - 2.9], [x - w * 0.02, y - 1.4]], 1)); }
  }, { slim: 0.7 });
  line(p, 3, T.FOAM, [[x - w * 0.6, y + 0.8], [x - w * 0.3, y + 1.05], [x + w * 0.1, y + 0.95]], 0.12, 0.04, HALB);
}
/** Kornhafen: oben Land, unten der See. Die Kette der Träger läuft vom Speicher über den Steg. */
export function grainQuay(p) {
  soil(p, 0, -3.4, 15, 3.2, T.EARTH);
  const HOLZ = { l: T.STONE, d: T.ROCK_D }, DACH = { l: T.ROCK_M, d: T.ROCK_D };
  p.group(); for (const x of [-11.6, -8.6, -5.4]) line(p, 0, T.BARK_D, [[x, -2.6], [x, -5]], 0.5);
  longhouse(p, -8.4, -4.2, 5.4, 7, 4, 3, HOLZ, DACH, { patch: T.THATCH_D }); longhouse(p, 6.4, -4.8, 3.6, 7, 2, 2, HOLZ, DACH, { patch: T.BARK });
  barge(p, -9, 5.4, 9.6, true);
  p.group(); for (const [x, y] of [[-2.2, 0.6], [1.6, 0.6], [-2.2, 4], [1.6, 4], [-2.2, 7.4], [1.6, 7.4]]) line(p, 0, T.BARK_D, [[x, y - 1], [x, y + 1.6]], 0.46);
  shape(p, 1, T.BARK_L, [[-2.6, -2.2], [1.6, -2.2], [2.2, 7.2], [-2.8, 7.2]], 0.2); p.add(3, T.BARK, [[-2.8, 7.2], [2.2, 7.2], [2.2, 7.8], [-2.8, 7.8]]); for (let i = 0; i < 11; i++) line(p, 3, T.HATCH, [[-2.6, -1.4 + i * 0.8], [2, -1.4 + i * 0.8]], 0.1);
  shape(p, 4, T.BARK, [[-2.6, 3.4], [-2.6, 4.2], [-6, 4.6], [-6, 4]], 0.14);
  barge(p, 8.4, 4, 8.6, false);
  p.group(); line(p, 0, T.BARK_D, [[3.4, -0.4], [3.6, -9]], 0.44, 0.34); line(p, 1, T.BARK, [[2.2, -7.6], [9.4, -9.8]], 0.36, 0.22); line(p, 1, T.BARK_D, [[3.6, -5.4], [6.6, -8.8]], 0.2); line(p, 1, T.BARK_D, [[9.2, -9.7], [9.1, -2]], 0.11); shape(p, 2, T.THATCH, chaikin([[8.1, -0.2], [8, -1.6], [9.1, -2.3], [10.2, -1.6], [10.1, -0.2]], 1), 0.15); p.add(4, T.THATCH_D, [[9.3, -0.3], [9.4, -2.1], [10.1, -1.6], [10, -0.3]]); // Kran mit Kornsack
  scene([[-2.6, () => thrall(p, -4.2, -2, 0.3, 1, { sack: true })], [-1.4, () => thrall(p, -1.3, -0.6, 0.3, 1, { sack: true, tone: T.STONE })], [1.4, () => thrall(p, -0.4, 1.8, 0.3, -1, { sack: true, tone: T.EARTH })], [3.6, () => thrall(p, -1.2, 4, 0.3, -1, { sack: true })], [5, () => thrall(p, 0.9, 5.6, 0.3, -1, {})], [-1, () => orc(p, 6.8, -0.8, 0.33, -1, { whip: true })]]);
  p.group(); for (const [x, y] of [[11.6, -1.6], [13, -1.2], [12.4, -2.5]]) { shape(p, y < -2 ? 3 : 0, T.THATCH_D, chaikin([[x - 0.8, y], [x - 0.8, y - 0.9], [x, y - 1.3], [x + 0.8, y - 0.9], [x + 0.8, y]], 1), 0.13); }
}

// ---------------------------------------------------------------------------------------------- Harondor, Umbar, Harad
/** Meilenstein Gondors: umgestoßen, wieder aufgerichtet, übermalt. */
export function milestone(p) {
  path(p); tufts(p, 0, 0.8, 7.4, 2, T.THATCH_D);
  p.group(); p.add(0, T.SHADOW, [[-1, 0.4], [2.6, 0.5], [6.6, -1.2], [5, -1.7]]);
  const turn = (pts) => pts.map(([a, b]) => [a * 0.985 - b * 0.12, b * 0.985 + a * 0.1]);
  shape(p, 1, T.STONE_L, turn([[-1.9, 0.4], [-1.7, -6.2], [-1.3, -7.8], [-0.4, -8.7], [0.3, -8.4], [0.7, -7.2], [1.7, -6.8], [1.9, 0.4]]), 0.26); p.add(3, T.STONE, turn([[0.8, 0.4], [0.7, -7.2], [1.7, -6.8], [1.9, 0.4]])); p.add(3, T.WHITE, turn([[-1.75, 0], [-1.55, -6.2], [-1.2, -7.6], [-1, -5], [-1.2, 0]]));
  for (const [a, b] of [[-0.1, -6.9], [-0.7, -6.4], [0.45, -6.4], [-0.85, -5.7], [0.6, -5.7]]) line(p, 4, T.ROCK_D, turn([[-0.1, -4.4], [lerp(-0.1, a, 0.6), lerp(-5.2, b, 0.4)], [a, b]]), 0.18, 0.09); line(p, 4, T.ROCK_D, turn([[-0.1, -3.8], [-0.1, -5.6]]), 0.24, 0.16); // verwitterter Baum
  for (let i = 0; i < 4; i++) line(p, 4, T.ROCK_D, turn([[-1.1 + i * 0.5, -2], [-1.1 + i * 0.5, -2.9]]), 0.15); // Meilen als Kerben
  line(p, 6, T.ROOF_R, turn(chaikin([[-1.6, -1.2], [-0.8, -3.2], [0.5, -3.3], [0.5, -4.9], [-0.7, -5.4], [-0.8, -6.9], [0.5, -7.3]], 2, false)), 0.52, 0.3); p.add(7, T.ROOF_R, turn([[0.2, -7.8], [1.3, -7.6], [1.1, -7], [0.3, -6.9]])); // die Schlange der Haradrim darüber
  p.group(); for (const [x, y, r] of [[-3, 0.9, 1], [-1.6, 1.2, 1.1], [0.2, 1.3, 1], [1.9, 1, 1.1], [3.1, 0.7, 0.8], [-2.2, 0.2, 0.8], [2.6, 0, 0.7]]) shape(p, y > 0.8 ? 3 : 0, any(p, [T.STONE, T.EARTH, T.STONE_L]), chaikin([[x - r, y], [x - r * 0.8, y - r * 0.7], [x + r * 0.1, y - r * 0.95], [x + r, y - r * 0.4], [x + r * 0.8, y + 0.1]], 1), 0.15); // Lesesteine halten ihn aufrecht
  p.group(); for (const [x, t] of [[3.7, T.ROOF_RD], [4.4, T.GOLD_D]]) shape(p, 0, t, chaikin([[x - 0.35, 1.4], [x - 0.5, 0.7], [x - 0.15, 0.2], [x + 0.15, 0.2], [x + 0.5, 0.7], [x + 0.35, 1.4]], 1), 0.11); // Gaben für die Reise
  p.group(); shape(p, 0, T.MOSS, tube([[-4.6, 0.9, 0.1], [-5.6, 0.7, 0.2], [-5.2, 1.3, 0.34], [-4.2, 1.4, 0.5], [-3.5, 1.2, 0.36], [-3, 1, 0.22]], 1), 0.1); for (const x of [-4.7, -3.9]) line(p, 2, T.LEAF_D, [[x, 1.4], [x - 0.2, 1.9]], 0.1); // Eidechse
}
const path = (p) => { ruts(p, [[-10, 3.6], [-3, 2.8], [4, 3.4], [10, 2.4]], 1.3, 0.3, T.BARK); };

/** Gruft eines Schwarzen Númenórers: Felsfront, halb im Sand. */
export function blackTomb(p) {
  soil(p, 0, 1.2, 13, 3.6, T.SAND_D);
  p.group(); shape(p, 0, T.ROCK_D, [[-12, 1.2], [-11.2, -3.6], [-9, -5], [-8.2, -8.2], [-4.6, -9.6], [-1, -10.8], [3.4, -10.2], [6.4, -8.6], [8, -5.4], [10.4, -4], [12, 1.2]], 0.32); p.add(2, T.MORD_M, [[6, 1.2], [6, -8.6], [8, -5.4], [10.4, -4], [12, 1.2]]); p.add(2, T.ROCK_M, [[-11, -3.4], [-8.9, -4.8], [-8, -8], [-4.6, -9.3], [-1, -10.5], [-3, -8.8], [-6.4, -7.6], [-7, -3], [-9.4, -2.4]]);
  // Front: glatter schwarzer Stein, Stufengiebel
  p.group(); shape(p, 0, T.TOWER_M, [[-6.4, 0.6], [-6.2, -5.6], [-4.8, -5.6], [-4.8, -7], [-2.6, -7], [-2.6, -8.4], [2.6, -8.4], [2.6, -7], [4.8, -7], [4.8, -5.6], [6.2, -5.6], [6.4, 0.6]], 0.28); p.add(2, T.TOWER_D, [[2, 0.6], [2, -8.4], [2.6, -8.4], [2.6, -7], [4.8, -7], [4.8, -5.6], [6.2, -5.6], [6.4, 0.6]]);
  for (const c of [[[-6.2, -5.5], [-4.8, -5.5]], [[-4.8, -6.9], [-2.6, -6.9]], [[-2.6, -8.3], [2.6, -8.3]]]) line(p, 3, T.STONE, c, 0.26);
  p.add(3, T.INK, [[-1.9, 0.6], [-1.7, -4.6], [0, -5.8], [1.7, -4.6], [1.9, 0.6]]); for (const s of [-1, 1]) line(p, 4, T.STONE, [[s * 2.1, 0.6], [s * 1.9, -4.7], [0, -6.1]], 0.24);
  shape(p, 5, T.ROCK_D, [[-1.8, 0.6], [-1.65, -3.6], [0.1, -4], [0.4, -2.4], [-0.3, -1.2], [0.2, 0.6]], 0.16); p.add(7, T.STONE, [[-1.6, 0.4], [-1.5, -3.5], [-1.2, -3.6], [-1.3, 0.4]]); // aufgebrochene Türplatte
  p.add(4, T.STONE, oval(0, -7.2, 0.72, 0.62, 12)); p.add(5, T.TOWER_D, oval(0.26, -7.25, 0.6, 0.52, 12)); // verfinsterter Mond
  for (const y of [-1.4, -2.6, -3.8]) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * 3 + i * 0.7 * s; line(p, 4, T.ASH, [[x, y], [x + 0.1, y - 0.55]], 0.13); if (i % 2) line(p, 4, T.ASH, [[x, y - 0.4], [x + 0.35, y - 0.3]], 0.11); }
  // Zwei Könige, die Gesichter abgeschlagen
  for (const s of [-1, 1]) {
    const at = (pts) => pts.map(([a, b]) => [s * 7.6 + a, b + 1]);
    p.group(); shape(p, 0, T.TOWER_M, at([[-1.8, 0.6], [-1.7, -1.2], [-1.5, -5.6], [1.5, -5.6], [1.7, -1.2], [1.8, 0.6]]), 0.22); shape(p, 2, T.STONE, at([[-1.4, 0.4], [-1.5, -1.8], [-1.2, -3.6], [-1.1, -5.2], [-0.5, -5.8], [0.6, -5.8], [1.1, -5.2], [1.2, -3.6], [1.5, -1.8], [1.4, 0.4]]), 0.2); p.add(4, T.ROCK_D, at([[0.2, 0.4], [0.3, -5.7], [0.6, -5.8], [1.1, -5.2], [1.2, -3.6], [1.5, -1.8], [1.4, 0.4]]));
    for (const u of [-0.8, 0.7]) { shape(p, 5, u < 0 ? T.STONE : T.ROCK_D, at([[u - 0.5, 0.5], [u - 0.45, -1.9], [u + 0.45, -1.9], [u + 0.5, 0.5]]), 0.14); }
    if (s < 0) { shape(p, 5, T.STONE, at([[-0.7, -5.7], [-0.8, -7], [-0.2, -7.5], [0.1, -6.9], [0.5, -6.6], [0.5, -5.7]]), 0.18); } else p.add(5, T.STONE_L, at([[-0.5, -5.7], [-0.2, -6.1], [0.2, -5.8], [0.5, -5.9], [0.5, -5.6]]));
  }
  p.group(); shape(p, 0, T.STONE, chaikin([[4, 2.6], [4, 1.6], [4.8, 1], [5.8, 1.3], [6, 2.4], [5.2, 2.8]], 1), 0.17); p.add(2, T.ROCK_D, [[5, 2.6], [5.2, 1.3], [5.8, 1.5], [5.9, 2.4]]); p.add(3, T.ROCK_D, [[4.3, 1.9], [4.8, 1.8], [4.7, 2.1]]); // der gestürzte Kopf
  p.group(); p.add(0, T.SAND_D, chaikin([[-12, 1.8], [-8, 0], [-4, 0.7], [-1.4, -0.6], [1.6, 0.3], [5, 1.1], [9, 0], [12.4, 1.7], [8, 3], [-7, 3.1]], 2), VERWEHT); p.add(1, T.SAND, chaikin([[-9, 1.4], [-4, 1], [-1.2, -0.1], [1.2, 0.8], [6, 1.9], [1, 2.4], [-6, 2.3]], 2), VERWEHT);
  for (const c of [[[-8, 2.2], [-3, 1.6], [2, 2.3]], [[-4, 2.9], [1, 2.6], [7, 3.1]]]) line(p, 2, T.BARK_L, c, 0.16, 0.04);
  prints(p, [[-9, 4], [-4, 3], [-0.6, 1.2]], 0.9, 0.24, T.BARK); southron(p, -4.4, 3.4, 0.27, 1, { robe: T.EARTH, scarf: T.WHITE_D, pose: "reach" });
}

/** Wilde Mûmakil auf ihrem Pfad, ein Kalb zwischen den Alten. */
export function wildOliphaunts(p) {
  prints(p, [[-31, 3], [-14, 2.2], [4, 3.4], [28, 1.4]], 3, 1, T.EARTH); soil(p, 0, 1.4, 26, 3.6, T.EARTH);
  oliphaunt(p, 14.6, -2.6, 0.56, 1, { step: true }); dust(p, 1, -1, 5, 1.4, T.EARTH);
  oliphaunt(p, -12, 1.6, 0.78, 1, { trunk: "up", step: true });
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.EARTH, oval(1.6 + between(p, -1.6, 1.8), -19.4 + i * 0.5 + between(p, -1, 1), 0.4, 0.3, 6), HALB); // Staubdusche
  oliphaunt(p, 9.6, 3.4, 0.34, 1, { calf: true });
  p.group(); for (const [x, y] of [[-17, -12.9], [-14.6, -13.2], [17.4, 3], [-0.6, 4]]) { p.add(0, T.WHITE, chaikin([[x - 0.9, y], [x - 0.2, y - 0.8], [x + 0.4, y - 0.8], [x + 0.6, y - 1.7], [x + 1, y - 1.7], [x + 0.7, y - 0.5], [x + 0.2, y + 0.1]], 1)); line(p, 1, T.GOLD_D, [[x + 0.9, y - 1.6], [x + 1.4, y - 1.5]], 0.12); line(p, 0, T.BARK_D, [[x + 0.1, y], [x + 0.1, y + 0.7]], 0.09); } // Reiher auf den Rücken
  tufts(p, 0, 3.4, 26, 2, T.THATCH_D);
}

// ---------------------------------------------------------------------------------------------- Rhûn und Orocarni
/** Streitwagen der Wagenfahrer: leichter Korb, zwei Räder, Deichsel am Boden. */
function chariot(p, x, y, s) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s, y + b]);
  p.group(); p.add(0, T.SHADOW, oval(x + 0.4, y, 2.6, 0.4, 10)); line(p, 0, T.BARK, at([[1, -1.6], [5, 0]]), 0.26, 0.18);
  shape(p, 1, T.BARK_L, at([[-1.8, -1.5], [1.4, -1.5], [2, -4], [1.2, -4.2], [0.6, -3], [-1.8, -2.6]]), 0.18); p.add(3, T.ROOF_RD, at([[-1.6, -1.8], [1.2, -1.8], [1.4, -2.6], [-1.6, -2.3]]));
  for (const [r, t] of [[1.6, T.BARK_D], [1.2, T.EARTH]]) p.add(r > 1.3 ? 4 : 5, t, oval(x - 0.2 * s, y - 1.5, r, r, 15)); for (let i = 0; i < 4; i++) { const a = i * 0.785; line(p, 6, T.BARK_D, [[x - 0.2 * s - Math.cos(a) * 1.3, y - 1.5 - Math.sin(a) * 1.3], [x - 0.2 * s + Math.cos(a) * 1.3, y - 1.5 + Math.sin(a) * 1.3]], 0.13); }
}
/** Große Wagenburg: zwei Ringe Wohnwagen, innen Herden und Feuer, außen Streitwagen. */
export function wagonFort(p) {
  soil(p, 0, 1, 21, 7, T.EARTH);
  ruts(p, [[-3, 6], [-10, 9], [-23, 8.4]], 2, 0.34, T.BARK);
  const felt = [T.STONE_L, T.THATCH_D, T.STONE_L, T.STONE_L], band = [T.ROOF_RD, T.ROOF_BD, T.GOLD_D, T.ROOF_RD], items = [], rider = (x, y, s, o = {}) => [y, () => southron(p, x, y, 0.27, s, { robe: any(p, [T.ROOF_RD, T.BARK, T.ROOF_BD, T.GOLD_D]), scarf: any(p, [T.BARK_D, T.STONE_L]), ...o })];
  const n = 13; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 2.02; if (i === 0) continue; const x = Math.cos(a) * 16.4, y = Math.sin(a) * 6.8 - 0.6; items.push([y, () => wagon(p, x, y, Math.sin(a) > 0 ? 1 : -1, felt[i % 4], band[(i * 3) % 4])]); }
  items.push([-1.4, () => tail(p, 0, -1.4, 11)], [0.2, () => hearth(p, 2.6, 0.2, 1)], [-2.6, () => hearth(p, -6, -2.4, 0.7)], rider(0.6, 0.8, 1, { pose: "sit" }), rider(4.8, 0.8, -1, { pose: "sit" }), rider(3, 2, -1, { pose: "sit" }), rider(-4, -2, -1), rider(-7.8, -1.8, 1, { pose: "reach" }));
  for (const [x, y, s, c, o] of [[8.4, -2, -1, T.BARK, "graze"], [10.6, 0.2, 1, T.BARK_L, "stand"], [7.4, 1.6, 1, T.ROCK_D, "graze"]]) items.push([y, () => steppeHorse(p, x, y, 0.27, s, { coat: c, pose: o })]);
  items.push([1.8, () => ox(p, -8.6, 2, 0.28, 1, { pose: "lie", horns: "draft", coat: T.EARTH, dark: T.BARK })], [2.6, () => ox(p, -4.4, 3, 0.28, -1, { pose: "graze", horns: "draft", coat: T.BARK_L, dark: T.BARK })], [9, () => chariot(p, 7, 9.2, 1)], [9.2, () => chariot(p, 14, 8.6, 1)], rider(3.6, 9, 1, { spear: true }));
  scene(items);
}

/** Zwergenhalle in den Orocarni: ein Tor, so hoch wie die Wand es zulässt. */
export function eastDwarfHall(p) {
  cliff(p, [[-12.8, 2.6], [-12, -1.6], [-11.2, -5], [-9.4, -6.2], [-9, -11.4], [-7.4, -12.6], [-6.6, -15.4], [-3.6, -16], [-1.4, -17.8], [1.8, -16.4], [5.4, -16.2], [7.2, -13], [9.2, -12.2], [9.6, -7], [11.6, -5.2], [12.2, -1], [13.4, 2.6]], -7, { l: T.BARK_L, d: T.BARK, hi: T.EARTH }); // nur die behauene Front, die Wand dahinter ist Gelände
  rubble(p, -12, 2.4, 3.4, 9); rubble(p, 12.6, 2.2, 3, 7);
  // Eingetiefte Front mit getrepptem Sturz
  p.group(); shape(p, 0, T.STONE, [[-6.6, 1], [-6.6, -9.4], [-5, -11], [-5, -12.6], [-3, -14.6], [3, -14.6], [5, -12.6], [5, -11], [6.6, -9.4], [6.6, 1]], 0.28); p.add(2, T.ASH, [[-4.6, 1], [-4.6, -9.6], [-2.6, -12], [2.6, -12], [4.6, -9.6], [4.6, 1]]);
  for (const [w, h] of [[3.9, 9.4], [3.2, 8.6]]) { p.add(3, w > 3.5 ? T.STONE_L : T.TOWER_D, [[-w, 1], [-w, -h], [-w * 0.6, -h - 1.8], [w * 0.6, -h - 1.8], [w, -h], [w, 1]]); }
  for (const s of [-1, 1]) { // Bronzeflügel, einer steht offen
    const o = s > 0 ? 0.62 : 1, at = (pts) => pts.map(([a, b]) => [s * (3.1 - (3.1 - a) * o), b + (s > 0 ? (3.1 - a) * 0.16 : 0)]);
    shape(p, 5, T.GOLD_D, at([[0.1, 0.9], [0.1, -10.2], [1.8, -10.2], [3.1, -8.5], [3.1, 0.9]]), 0.16); p.add(7, T.GOLD, at([[2.7, 0.6], [2.7, -8.2], [3, -8.2], [3, 0.6]]));
    for (const y of [-1.4, -4, -6.6]) { p.add(7, T.BARK, at([[0.6, y], [1.55, y - 1.1], [2.5, y], [1.55, y + 1.1]])); p.add(8, T.GOLD, at([[1.1, y], [1.55, y - 0.5], [2, y], [1.55, y + 0.5]])); }
  }
  // Wächter: aus dem Fels gehauen, Hände auf der Axt
  for (const s of [-1, 1]) {
    const at = (pts) => pts.map(([a, b]) => [s * 8.4 + a, b + 1.4]), l = s < 0 ? T.STONE_L : T.STONE, d = s < 0 ? T.STONE : T.ASH;
    p.group(); shape(p, 0, d, at(rect(-2.4, -1, 2.4, 0.5)), 0.22);
    shape(p, 1, l, at([[-2, -1], [-2.1, -2.6], [-1.6, -3.4], [1.6, -3.4], [2.1, -2.6], [2, -1]]), 0.2); // Beine und Rock
    shape(p, 2, l, at([[-2.3, -3], [-2.6, -5.8], [-2, -7.4], [2, -7.4], [2.6, -5.8], [2.3, -3]]), 0.24); p.add(4, d, at([[0.8, -1], [0.8, -7.4], [2, -7.4], [2.6, -5.8], [2.2, -3], [2, -1]]));
    shape(p, 5, l, at([[-1.2, -6.8], [-1.3, -8.6], [-1, -9.8], [0, -10.9], [1, -9.8], [1.3, -8.6], [1.2, -6.8]]), 0.2); p.add(7, d, at([[0.4, -7], [0.4, -10.5], [1, -9.8], [1.3, -8.6], [1.2, -6.8]]));
    shape(p, 7, d, at([[-1.4, -8.9], [1.4, -8.9], [1.4, -8.4], [0.25, -8.4], [0.2, -7.5], [-0.2, -7.5], [-0.25, -8.4], [-1.4, -8.4]]), 0.1); for (const u of [-0.7, 0.7]) p.add(9, T.INK, at(rect(u - 0.28, -8.35, u + 0.28, -8))); // Helmrand, Nasenschiene, Augen
    for (const u of [-0.75, 0, 0.75]) { shape(p, 9, l, at([[u - 0.42, -7.6], [u + 0.42, -7.6], [u + 0.36, -5.4], [u, -4.4 + Math.abs(u) * 0.6], [u - 0.36, -5.4]]), 0.12); for (const v of [-6.9, -6.2, -5.5]) line(p, 11, d, at([[u - 0.32, v], [u + 0.32, v - 0.15]]), 0.13); } // Bart in drei Zöpfen
    line(p, 12, d, at([[0, -4.2], [0, -0.8]]), 0.44); shape(p, 12, l, at([[-1.5, -0.7], [-1.5, -1.9], [1.5, -1.9], [1.5, -0.7]]), 0.18); shape(p, 14, l, at([[-2.3, -5.4], [-1.7, -5.7], [-0.1, -4.2], [0.5, -4.2], [1.8, -5.7], [2.3, -5.4], [0.7, -3.4], [-0.6, -3.4]]), 0.16); // Arme auf dem Hammer
  }
  p.group(); for (let i = 0; i < 4; i++) { shape(p, i * 3, i % 2 ? T.STONE : T.STONE_L, [[-4.2 - i * 0.8, 1.9 + i * 0.8], [-4 - i * 0.8, 1 + i * 0.8], [4 + i * 0.8, 1 + i * 0.8], [4.2 + i * 0.8, 1.9 + i * 0.8]], 0.16); } // Stufen
  p.group(); for (const s of [-1, 1]) { p.add(0, T.GLOW, oval(s * 5.7, -5, 1.4, 1.6, 12), GLUT[0]); line(p, 1, T.BARK_D, [[s * 5.7, -7.4], [s * 5.7, -5.8]], 0.12); shape(p, 1, T.WINDOW, [[s * 5.7 - 0.42, -4.4], [s * 5.7 - 0.5, -5.4], [s * 5.7, -6], [s * 5.7 + 0.5, -5.4], [s * 5.7 + 0.42, -4.4]], 0.14); }
  dwarf(p, -2.4, 3.4, 0.4, 1, { hood: T.ROOF_BD, axe: true }); dwarf(p, 2.8, 4, 0.4, -1, { hood: T.ROOF_RD, beard: T.STONE_L });
  dwarf(p, 9.6, 4.6, 0.38, -1, { hood: T.GOLD_D, beard: T.ROOF_RD }); steppeHorse(p, 12.6, 4.8, 0.22, -1, { coat: T.BARK, rug: T.ROOF_RD });
}
