/** Entdeckungen aus Schritt 5: ein Banner auf der Flucht, Wasser an der Heerstraße, Spuren alter Zeit am Meer von Rhûn. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, house, line, oval, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { between } from "../../areas/mordor/bau.js";
import { orc, prints, tube } from "../../areas/mordor/wesen.js";
import { rook } from "./funde.js";

const THIN = fx({ a: 0.55 }), GLINT = fx({ soft: true, a: 0.55 });

/** Verlorenes Schlangenbanner: Das Tuch hat sich in einem toten Dornbaum verfangen, die Stange liegt zerbrochen darunter. */
export function lostStandard(p) {
  soil(p, 0, 1.4, 11, 2.6, T.EARTH);
  prints(p, [[-13, 4.6], [-6, 3.6], [1, 4.2], [8, 3.4], [14, 4.8]], 1.3, 0.4, T.BARK_D);
  p.group(); p.add(0, T.SHADOW, oval(2, 1.4, 9, 1, 14), THIN);
  // Dornbaum, vom Wind nach Osten gedrückt
  const limb = (pts, w = 0.2) => shape(p, 1, T.BARK, tube(pts, 1), w);
  limb([[-0.2, -5.4, 0.9], [2.8, -8.2, 0.7], [7, -10, 0.4], [11, -10.4, 0.1]]); limb([[-1, -6, 0.8], [-3.2, -9, 0.6], [-6.4, -11, 0.36], [-9, -11.4, 0.1]]); limb([[0, -6, 0.7], [0.8, -10, 0.5], [3.4, -13, 0.1]]);
  limb([[-3, 1.4, 2.2], [-2.4, -1, 1.6], [-1.2, -3.4, 1.4], [-0.4, -6.4, 0.9]], 0.28); p.add(3, T.BARK_L, [[-3.8, 1.2], [-3, -1], [-1.8, -3.4], [-1.4, -3.3], [-2.5, -0.8], [-3, 1.2]]);
  for (const c of [[[5, -9.2], [6.4, -11.6]], [[8.6, -10.2], [9.6, -9]], [[-4.6, -10], [-5, -12.4]], [[-7.2, -11.2], [-8, -9.8]], [[1.6, -11], [0.6, -12.6]], [[2.2, -7.6], [3.6, -6.4]]]) line(p, 1, T.BARK, c, 0.34, 0.06);
  // Tuch: links am Ast, rechts frei im Wind, unten zerrissen
  p.group();
  shape(p, 0, T.ROOF_R, chaikin([[-5.6, -10.8], [-2.4, -9.2], [1, -8.8], [4.6, -9.8], [8.4, -8.6], [12.4, -9.2], [11, -7.2], [12.6, -5.4], [9.6, -5.2], [9, -3.2], [6.4, -4], [4, -2.2], [2.6, -3.4], [0, -2.6], [-1.6, -4], [-4.2, -3.4], [-4, -6], [-5.8, -7.8]], 1), 0.3);
  for (const c of [[[-2.6, -9], [-0.6, -8.8], [-1.8, -4], [-3, -4]], [[4.8, -9.6], [6.6, -9], [5.4, -3.8], [4.2, -2.6]], [[9.6, -8.6], [10.8, -8.8], [9.6, -5.6], [9, -4]]]) p.add(2, T.ROOF_RD, chaikin(c, 1));
  const snake = [[-3.8, -5.4, 0.3], [-2.4, -7.6, 0.75], [0, -7.2, 0.95], [1, -4.8, 0.95], [3.4, -4.2, 0.95], [4.6, -6.8, 0.9], [7, -7.6, 0.8], [8.4, -6.6, 0.7]];
  p.add(4, T.INK, tube(snake, 2)); p.add(5, T.TOWER_D, tube(snake, 2)); p.add(6, T.TOWER_D, [[7.8, -7.4], [9.4, -7.6], [10.6, -6.6], [9.2, -5.9], [8, -6.1]]); line(p, 6, T.TOWER_D, [[10.4, -6.6], [11.6, -6.9]], 0.16, 0.06); // schwarze Schlange
  p.add(6, T.HILL_M, [[2, -8.6], [2.8, -8.4], [2.6, -5.4], [2, -4.6]]); p.add(7, T.BARK_D, [[2.6, -8.4], [2.8, -8.4], [2.6, -5.4], [2.3, -5]]); // Schwerthieb durchs Tuch
  // Stange in zwei Teilen, die Spitze im Staub
  p.group(); line(p, 0, T.INK, [[-11.4, 3], [-4.4, 1.6]], 0.66, 0.6); line(p, 1, T.BARK_L, [[-11.4, 3], [-4.4, 1.6]], 0.42, 0.38); line(p, 0, T.INK, [[3, 2.8], [9.6, 1.4]], 0.6, 0.5); line(p, 1, T.BARK_L, [[3, 2.8], [9.6, 1.4]], 0.38, 0.3); shape(p, 2, T.GOLD, [[9.4, 0.8], [12.2, 0.9], [9.6, 2]], 0.18);
  for (const [x, y] of [[-4.4, 1.6], [3, 2.8]]) p.add(2, T.THATCH, [[x - 0.3, y - 0.3], [x + 0.6, y - 0.5], [x + 0.2, y], [x + 0.5, y + 0.3], [x - 0.3, y + 0.3]]);
  rook(p, -8, -12, 0.46, 1); rook(p, 3.4, -13.6, 0.4, -1);
  tufts(p, 0, 3, 12, 1.4, T.THATCH_D);
}

/** Zisterne an der Heerstraße: gemauertes Becken im Boden, darüber ein Schwingbaum mit Kette und Kübel. */
export function roadCistern(p) {
  p.group(); p.add(0, T.ASH, chaikin(blob(0, 1.2, 10.4, 3.4, 16, p.rng, 0.16), 1), GLINT);
  // Schwingbaum hinter dem Becken: Gabel, Balken, Steingewicht
  p.group(); shape(p, 0, T.BARK_D, tube([[5.4, 1, 1.2], [5.2, -4, 1], [5, -7.4, 0.9]], 0), 0.24); shape(p, 0, T.BARK_D, tube([[5, -6.6, 0.7], [4.2, -8, 0.6], [4, -9.4, 0.3]], 0), 0.18); shape(p, 0, T.BARK_D, tube([[5, -6.6, 0.7], [6, -8, 0.6], [6.2, -9.4, 0.3]], 0), 0.18);
  shape(p, 2, T.BARK, tube([[-3.4, -13.4, 0.5], [2, -9.8, 0.8], [9.6, -4.8, 1.1]], 0), 0.24); line(p, 4, T.BARK_L, [[-3.2, -13.5], [2, -10.1], [9.4, -5.2]], 0.2);
  for (const f of [0.25, 0.55]) line(p, 4, T.TOWER_M, [[lerp(-3.4, 9.6, f) - 0.4, lerp(-13.4, -4.8, f) - 0.1], [lerp(-3.4, 9.6, f) + 0.2, lerp(-13.4, -4.8, f) + 0.9]], 0.3);
  shape(p, 5, T.STONE, [[8, -5.4], [9.4, -6.4], [11.2, -5], [11, -2.8], [9, -2.2], [7.8, -3.4]], 0.28); p.add(7, T.ROCK_D, [[10, -6], [11.2, -5], [11, -2.8], [9.6, -2.4]]); line(p, 8, T.TOWER_D, [[8, -4.6], [11.1, -4]], 0.3);
  // Becken: hintere Wand, dunkles Wasser, vordere Brüstung aus Blöcken mit Eisendornen
  const ring = (rx, ry, y, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n) * Math.PI; return [-3 + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
  p.group(); p.add(0, T.SHADOW, oval(-2, 1.8, 7.2, 1.8, 16), THIN);
  shape(p, 1, T.ROCK_D, oval(-3, -0.6, 6, 2, 24), 0.3); p.add(3, T.STONE, ring(6, 2, -0.6, 1, 2).concat(ring(5, 1.5, -0.4, 2, 1)));
  p.add(4, T.TOWER_D, oval(-3, -0.4, 5, 1.5, 22)); p.add(5, T.WATER, ring(4.7, 1.1, 0, 0, 2, 20), fx({ a: 0.55 })); line(p, 6, T.WATER_L, [[-6, 0.1], [-4.6, -0.05], [-3, 0.1]], 0.2, 0.05); line(p, 6, T.LAVA, [[-2, 0.5], [-0.8, 0.45], [0.2, 0.3]], 0.16, 0.05, THIN);
  shape(p, 7, T.STONE, ring(6, 2, -0.6, 1, 0).concat([[3, 1], ...ring(6, 2.1, 1.1, 0, 1)]), 0.3); p.add(9, T.ROCK_D, ring(6, 2, -0.6, 0.36, 0, 6).concat(ring(6, 2.1, 1.1, 0, 0.36, 6)));
  for (const t of [0.12, 0.27, 0.42, 0.57, 0.72, 0.88]) { const x = -3 + Math.cos(t * Math.PI) * 6, y = Math.sin(t * Math.PI) * 2; line(p, 10, T.INK, [[x, y - 0.5], [x, y + 1]], 0.2); }
  p.add(10, T.EARTH, [[-6.2, 1.4], [-5.4, 1.7], [-5.6, 2.8], [-6, 2.7]], THIN); p.add(10, T.STONE_L, ring(6, 2, -0.6, 1, 0.5, 6).concat(ring(5.5, 1.75, -0.55, 0.5, 1, 6)));
  for (const t of [0.05, 0.95, 1.2, 1.8]) { const x = -3 + Math.cos(t * Math.PI) * 5.8, y = -0.6 + Math.sin(t * Math.PI) * 1.9; shape(p, t > 1 ? 3 : 11, T.TOWER_M, [[x - 0.3, y], [x + 0.1, y - 2.2], [x + 0.35, y]], 0.14); }
  // Kette und Kübel
  p.group(); for (let i = 0; i < 12; i++) p.add(0, i % 2 ? T.TOWER_M : T.STONE, oval(-3.4 + Math.sin(i * 0.4) * 0.12, -13 + i * 0.72, 0.17, 0.42, 7)); shape(p, 1, T.BARK, [[-4.5, -4.4], [-2.3, -4.4], [-2.6, -2.2], [-4.2, -2.2]], 0.22); line(p, 3, T.TOWER_M, [[-4.4, -3.7], [-2.4, -3.7]], 0.24); p.add(3, T.BARK_D, [[-3, -4.3], [-2.4, -4.3], [-2.7, -2.3], [-3.2, -2.3]]);
  orc(p, -11.4, 2, 0.34, 1, { spear: true, coat: T.THATCH_D });
  // Zwei kleine, nackte Fußpaare führen heran und wieder fort
  prints(p, [[12, 4.4], [7, 3.8], [2.4, 3.8]], 0.9, 0.34, T.ASH); prints(p, [[11, 5.6], [6, 5], [1.4, 4.9]], 0.9, 0.34, T.ASH);
  rubble(p, 6, 2, 1.6, 4, { l: T.STONE, d: T.ROCK_D });
}

/** Grenzzeichen Gondors: von einem Riesenbild steht nur noch die erhobene Hand. Fischer haben sich daran eingerichtet. */
export function borderHand(p) {
  p.group(); p.add(0, T.SHADOW, [[-4, 1.4], [6, 1.6], [12, -0.4], [5, -1.4]], THIN);
  // Sockel in zwei Stufen, links abgesackt
  shape(p, 1, T.STONE, [[-7.4, 2], [-7, -0.2], [6.6, -0.6], [7.2, 1.6], [0, 2.4]], 0.3); p.add(3, T.ROCK_D, [[2.4, 2.1], [2.2, -0.5], [6.6, -0.6], [7.2, 1.6]]); shape(p, 4, T.STONE, [[-5.4, -0.2], [-5, -2], [5, -2.2], [5.4, -0.5]], 0.26); p.add(6, T.ROCK_D, [[1.8, -0.4], [1.6, -2.1], [5, -2.2], [5.4, -0.5]]); line(p, 6, T.INK, [[-3.4, -1.9], [-3, -0.4], [-3.8, 0.8], [-3.2, 2]], 0.2, 0.08);
  // Ärmel mit Falten, daraus das Handgelenk
  p.group(); shape(p, 0, T.STONE_L, [[-4.2, -2], [-3.9, -5], [-3, -8.2], [-1.8, -8.8], [1.9, -8.8], [3, -7.8], [3.7, -5], [4.2, -2.1]], 0.34); p.add(2, T.STONE, [[0.8, -2.1], [1, -8.8], [1.9, -8.8], [3, -7.8], [3.7, -5], [4.2, -2.1]]); for (const c of [[[-2.4, -8], [-2.8, -5], [-2.6, -2.4]], [[-0.6, -8.4], [-1, -5.4], [-0.6, -2.4]], [[1.6, -8], [2, -5], [2.4, -2.6]]]) line(p, 3, T.HATCH, c, 0.34, 0.2);
  line(p, 3, T.STONE, [[-3.1, -7.6], [0, -7.2], [3.1, -7.4]], 0.4);
  // Handfläche und Finger, der kleine Finger ist abgebrochen
  const finger = (x0, x1, y, top, lean) => { p.group(); shape(p, 0, T.STONE_L, [[x0, y], [x0 + lean * 0.5, lerp(y, top, 0.6)], [x0 + 0.1 + lean, top + 0.5], [(x0 + x1) / 2 + lean, top], [x1 - 0.05 + lean, top + 0.6], [x1 + lean * 0.5, lerp(y, top, 0.55)], [x1, y]], 0.26); p.add(2, T.STONE, [[lerp(x0, x1, 0.62), y], [lerp(x0, x1, 0.62) + lean, top + 0.3], [x1 - 0.05 + lean, top + 0.6], [x1 + lean * 0.5, lerp(y, top, 0.55)], [x1, y]]); for (const f of [0.36, 0.68]) line(p, 3, T.HATCH, [[x0 + 0.2 + lean * f, lerp(y, top, f)], [x1 - 0.2 + lean * f, lerp(y, top, f) - 0.06]], 0.2); };
  finger(-3, -1.5, -13.4, -18.4, -0.3); finger(-1.5, 0.1, -13.6, -19.6, 0); finger(0.1, 1.6, -13.5, -18.6, 0.2);
  p.group(); shape(p, 0, T.STONE_L, [[-3.2, -10.8], [-4.8, -12.2], [-6, -14.4], [-5.6, -15.2], [-4.8, -14.9], [-3.8, -13.4], [-2.8, -12.6]], 0.26); // Daumen
  shape(p, 1, T.STONE_L, [[-1.9, -8.6], [-2.6, -10], [-3.2, -11.6], [-3, -13.7], [1.6, -13.8], [1.8, -14.8], [2.2, -14.3], [2.5, -14.9], [2.9, -13.6], [2.8, -11.4], [1.9, -8.6]], 0.28); p.add(3, T.STONE, [[0.9, -8.7], [1.4, -11], [1.2, -13.7], [1.6, -13.8], [1.8, -14.8], [2.2, -14.3], [2.5, -14.9], [2.9, -13.6], [2.8, -11.4], [1.9, -8.6]]);
  p.add(3, T.STONE_L, [[-2.9, -13.6], [1.2, -13.7], [1.2, -13.3], [-2.9, -13.2]]); for (const c of [[[-2.6, -11.4], [-1, -11.8], [0.6, -11.2]], [[-2.4, -10.4], [-0.8, -10.6], [0, -9.4]]]) line(p, 4, T.HATCH, c, 0.24, 0.1); line(p, 4, T.INK, [[1.8, -13], [1, -11.4], [1.6, -10], [0.8, -8.8]], 0.22, 0.08);
  p.add(5, T.MOSS, blob(-3.4, -4.6, 0.7, 1.3, 9, p.rng, 0.25)); p.add(5, T.MOSS, blob(0.4, -9.2, 1.1, 0.4, 9, p.rng, 0.25)); p.add(5, T.WHITE, [[-1.2, -19.3], [-0.4, -19.6], [-0.2, -18.6], [-0.7, -17.6], [-0.9, -18.6]]); // Spuren der Möwen
  // Der kleine Finger liegt am Boden
  p.group(); shape(p, 0, T.STONE, [[5.6, 3.4], [5.8, 2.2], [9.2, 1.8], [10, 2.4], [9.6, 3.2]], 0.24); p.add(2, T.STONE_L, [[5.8, 2.2], [9.2, 1.8], [10, 2.4], [6, 2.7]]);
  // Fischerhütte am Sockel, Netz vom Daumen zum Pfahl
  p.group(); line(p, 0, T.BARK_D, [[-12, 2.6], [-11.8, -4.4]], 0.4, 0.3); line(p, 1, T.BARK, chaikin([[-5.4, -13.2], [-9.4, -6], [-11.8, -4.2]], 2, false), 0.16);
  const hem = (f) => [lerp(-5.6, -11.8, f), -1 + Math.sin(f * 9) * 0.5], rope = (f) => [lerp(-5.8, -11.8, f), lerp(-12, -4.3, f) + Math.sin(f * Math.PI) * 1.8]; p.add(1, T.BARK_L, [0, 0.25, 0.5, 0.75, 1].map(rope).concat([1, 0.75, 0.5, 0.25, 0].map(hem)), fx({ a: 0.24 }));
  for (let i = 0; i <= 7; i++) { line(p, 2, T.BARK, [rope(i / 7), hem(i / 7)], 0.13); } for (const v of [0.25, 0.5, 0.75, 1]) line(p, 2, T.BARK, Array.from({ length: 8 }, (_, i) => { const a = rope(i / 7), b = hem(i / 7); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; }), 0.13);
  house(p, -8, 3.4, 4, 2, MAT.wood, { l: T.THATCH, d: T.THATCH_D });
  p.group(); for (const [x, y, s] of [[4.6, -18.6, 1], [7.4, -16.2, 0.8]]) line(p, 0, T.WHITE, chaikin([[x - 1.5 * s, y - 0.6 * s], [x - 0.5 * s, y - 0.5 * s], [x, y], [x + 0.6 * s, y - 0.6 * s], [x + 1.6 * s, y - 0.4 * s]], 1, false), 0.32 * s, 0.2 * s);
  tufts(p, 0, 2.8, 10, 1);
}

/** Stille Bucht: Mulden im Moos, Paar neben Paar, als hätte dort jemand geschlafen. Ein uralter Baum neigt sich zum Wasser. */
export function quietBay(p) {
  p.group(); p.add(0, T.MOSS, chaikin(blob(-1, 0.8, 12.5, 3.8, 18, p.rng, 0.16), 1), GLINT);
  // Baum: gespaltener Stamm, die Krone zieht nach Westen über die Mulden
  p.group(); p.add(0, T.SHADOW, oval(7, 1.4, 8, 1.2, 14), THIN);
  const crown = [[-9.4, -12.4, 3.2, 1.7], [-5, -14.6, 4.2, 2.3], [0.6, -16, 4.6, 2.6], [6, -14.8, 4.2, 2.4], [10.4, -12.2, 3, 1.8]];
  for (const [x, y, a, b] of crown) shape(p, 0, T.PINE_M, blob(x, y, a, b, 13, p.rng, 0.12), 0.3);
  shape(p, 2, T.BARK, tube([[11.4, 1.8, 2], [10.2, -2, 2.4], [8.4, -6, 2], [4.6, -10, 1.5], [0, -12.6, 0.9], [-5.6, -13.4, 0.4]], 1), 0.3); shape(p, 2, T.BARK, tube([[8.4, 2, 1.7], [9, -1.6, 1.5], [9.4, -6, 1.3], [9, -10, 0.9], [9.6, -12.4, 0.4]], 1), 0.26);
  p.add(4, T.BARK_L, tube([[10.4, 1.4, 0.4], [9.2, -2.4, 0.5], [7.5, -6, 0.5], [4, -9.6, 0.4], [0, -12.4, 0.2]], 1)); for (const c of [[[11.2, 1], [10.6, -2.4], [9.4, -5]], [[9, 1.4], [9.6, -3]]]) line(p, 5, T.BARK_D, c, 0.24, 0.08);
  for (const [x, y, w] of [[12.6, 2.4, 2], [7, 2.6, -2]]) shape(p, 3, T.BARK, tube([[10, 1.2, 1.3], [lerp(10, x, 0.6), 1.7, 0.7], [x + w * 0.4, y, 0.1]], 1), 0.18);
  for (const [x, y, a, b] of crown) { p.add(6, T.LEAF_M, blob(x - a * 0.2, y - b * 0.3, a * 0.72, b * 0.55, 11, p.rng, 0.18)); p.add(7, T.LEAF_L, blob(x - a * 0.36, y - b * 0.46, a * 0.36, b * 0.26, 9, p.rng, 0.2)); }
  for (let i = 0; i < 15; i++) { const x = -11.6 + i * 1.06, y = -11.6 - Math.sin((i / 15) * Math.PI) * 2, l = between(p, 2, 5.6); line(p, 6, i % 3 ? T.PINE_M : T.LEAF_M, [[x, y], [x - 0.3, y + l * 0.5], [x - 0.8, y + l]], 0.5, 0.08); } // hängende Zweige
  // Mulden, je zwei nebeneinander, am Rand weiße Blüten
  for (const [x, y, k] of [[-8.6, -0.8, 0.8], [-1.4, -1.4, 0.76], [4, 0, 0.8], [-10.6, 2.2, 1], [-4, 1.6, 0.95], [2.4, 3.2, 1]]) {
    p.group(); for (const d of [-1.35, 1.35]) { const u = x + d * k; p.add(0, T.LEAF_L, oval(u - 0.1, y - 0.1, 1.3 * k, 0.74 * k, 14)); p.add(1, T.PINE_D, oval(u, y, 1.12 * k, 0.6 * k, 14)); p.add(2, T.LEAF_D, oval(u + 0.1, y + 0.16 * k, 0.92 * k, 0.4 * k, 12)); }
    for (let i = 0; i < 7; i++) { const a = p.rng() * 6.28; p.add(3, T.WHITE, oval(x + Math.cos(a) * 2.9 * k, y + Math.sin(a) * 0.95 * k, 0.2, 0.17, 6)); }
  }
  for (const [x, y] of [[-12.6, -3.4], [-6, -4.4], [0.6, -5.2], [-9.6, -6.2], [4, -4]]) { p.group(); p.add(0, T.GLOW, oval(x, y, 0.9, 0.9, 10), GLINT); p.add(1, T.WHITE, [[x, y - 0.55], [x + 0.13, y - 0.13], [x + 0.55, y], [x + 0.13, y + 0.13], [x, y + 0.55], [x - 0.13, y + 0.13], [x - 0.55, y], [x - 0.13, y - 0.13]]); } // Lichter unter den Zweigen
  prints(p, [[-12, 4.4], [-16, 3.6]], 1.1, 0.26, T.PINE_D);
}
