/** Zeichnungen für die Küste, die Häfen und den Westen: Lebennin, Belfalas, Anfalas, Andrast. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { boat, cliff, domeRing, line, oval, rect, rubble, shape, smoke, soil, tufts, water } from "../../hires_kit.js";
import { blossoms, folk, mound, oldStone } from "./figures.js";

/** Galeere der Korsaren von der Seite, Bug nach links (s = -1) oder rechts. */
function galley(p, x, y, k, s) {
  const q = (dx, dy) => [x + dx * k * s, y + dy * k];
  const w = (pts) => pts.map(([a, b]) => q(a, b));
  p.group();
  for (let i = 0; i < 7; i++) line(p, 0, T.BARK_D, w([[-4 + i * 1.25, -0.8], [-5 + i * 1.25, 1.3]]), 0.24 * k, 0.12 * k); // Riemen
  p.group();
  shape(p, 0, T.TOWER_M, w([[-6.4, -3.4], [-5, -1.8], [3.6, -1.7], [6.6, -3], [8.2, -2.4], [5.6, -0.2], [4, 0.5], [-3.8, 0.5], [-5.4, -0.6]]), 0.24);
  p.add(2, T.TOWER_D, w([[-5.4, -0.6], [4.8, -0.6], [4, 0.5], [-3.8, 0.5]]));
  p.add(3, T.ROOF_R, w([[-5, -1.5], [4.6, -1.4], [4.5, -1], [-4.9, -1.1]]));
  shape(p, 2, T.TOWER_M, w([[-6.4, -3.4], [-6.8, -4.6], [-4.4, -4.4], [-4.2, -1.8]]), 0.18); // Heckaufbau
  p.add(4, T.WINDOW, rect(...q(-5.9, -3.7), ...q(-5.3, -3))); // Hecklicht, nachts zu sehen
  p.group();
  line(p, 0, T.BARK_D, w([[0, -1.6], [0, -11.4]]), 0.45 * k);
  line(p, 1, T.BARK_D, w([[-4, -9.8], [4.2, -10.2]]), 0.3 * k);
  shape(p, 2, T.TOWER_D, w([[-3.8, -9.8], [4, -10.1], [4.6, -7], [3.6, -3.6], [-3.2, -3.4], [-2.6, -6.6]]), 0.2);
  for (const d of [-1.4, 1.2]) line(p, 4, T.ASH, w([[d, -9.8], [d + 0.7, -6.8], [d + 0.2, -3.6]]), 0.16 * k);
  p.add(4, T.ROOF_R, w([[0, -11.4], [2.8, -11], [1.6, -10.7], [2.6, -10.2], [0, -10.6]]));
}

export function blackShips(p) {
  galley(p, -9, -6.6, 0.72, 1);
  galley(p, 9.4, -3.6, 0.82, 1);
  galley(p, -2, 1.4, 1, 1);
  p.group();
  for (const [x, y, w] of [[-2, 2.6, 7], [9.6, -2.6, 6], [-9, -5.8, 5]]) for (const d of [-0.5, 0.5]) line(p, 0, T.FOAM, [[x + d * w - 2, y + 0.2], [x + d * w, y - 0.1], [x + d * w + 2.2, y + 0.3]], 0.3, 0.08);
}


/** Edhellond: der verlassene Elbenhafen, weiße Stege und Säulen, ein letztes graues Schiff zieht davon. */
export function edhellond(p) {
  water(p, chaikin([[-18, -3], [-8, -6], [6, -5.4], [18, -2], [14, 4], [0, 5.6], [-14, 3.6]], 2), 0, 0, 15, 4.6);
  p.group(); // Ufer mit Stufen
  shape(p, 0, T.GRASS, chaikin([[-19, -1], [-17, -6.4], [-9, -8], [-4, -6], [-6, -2], [-12, 0]], 2), 0.24);
  for (let i = 0; i < 4; i++) shape(p, 2, i % 2 ? T.WHITE_D : T.WHITE, [[-11 + i, -3.6 + i * 1.1], [-5 + i, -4.4 + i * 1.1], [-4.6 + i, -3.4 + i * 1.1], [-10.6 + i, -2.6 + i * 1.1]], 0.14);
  const column = (x, y, h) => {
    p.group(); shape(p, 0, T.WHITE, [[x - 0.6, y], [x - 0.45, y - h], [x + 0.45, y - h], [x + 0.6, y]], 0.2);
    p.add(2, T.WHITE_D, rect(x + 0.1, y - h, x + 0.45, y)); shape(p, 3, T.WHITE, rect(x - 0.85, y - h - 0.6, x + 0.85, y - h), 0.16);
  };
  column(-15.4, -4.4, 7); column(-12.4, -5.6, 8.4); column(-9.4, -5.8, 5);
  p.group(); line(p, 0, T.INK, chaikin([[-15.4, -11.6], [-14, -14.6], [-12.4, -14.6]], 2, false), 0.9, 0.5); line(p, 1, T.WHITE, chaikin([[-15.4, -11.6], [-14, -14.6], [-12.4, -14.6]], 2, false), 0.55, 0.2); // halber Bogen
  p.group(); // der Steg
  for (const x of [-3, 0, 3, 6]) line(p, 0, T.STONE, [[x, -1.6], [x, 1]], 0.6);
  shape(p, 1, T.WHITE, [[-5, -2.6], [7, -2], [6.8, -1], [-5, -1.6]], 0.2);
  p.group(); // das graue Schiff mit Schwanenhals
  shape(p, 0, T.WHITE_D, chaikin([[6, 0.8], [8, 2.8], [13, 2.8], [15.2, 0.6], [13, 1.4], [8, 1.4]], 1), 0.22);
  line(p, 2, T.INK, chaikin([[6.4, 1], [5, -0.6], [5.2, -2.4], [6.4, -2.2]], 2, false), 0.8, 0.4); line(p, 3, T.WHITE, chaikin([[6.4, 1], [5, -0.6], [5.2, -2.4], [6.4, -2.2]], 2, false), 0.5, 0.2);
  line(p, 2, T.BARK_D, [[10.6, 1.4], [10.6, -6.4]], 0.3); shape(p, 3, T.SNOW, [[10.8, -6], [14.2, -1.2], [10.8, -0.4]], 0.18);
  for (const y of [3.6, 4.4]) line(p, 4, T.FOAM, [[14, y - 0.6], [17.4, y]], 0.28, 0.08);
}

/** Tirith Aear: schlanker weißer Turm auf einer Klippe, die Glocke oben ruft die Seefahrer. */
export function seaTower(p) {
  water(p, chaikin([[-9, 0], [-3, -2], [8, -1], [10, 2], [2, 4], [-7, 3]], 2), 0, 1, 7.6, 2.6);
  cliff(p, [[-6, 1.6], [-5, -3.6], [-2, -5.6], [3, -5], [5.6, -1.4], [6, 1.8]], 2);
  p.group();
  shape(p, 0, T.WHITE, [[-2, -4.8], [-1.4, -15.6], [1.4, -15.6], [2, -4.8]], 0.26);
  p.add(2, T.WHITE_D, [[0.3, -15.6], [1.4, -15.6], [2, -4.8], [0.5, -4.8]]);
  for (const y of [-8, -11.4]) p.add(3, T.WINDOW, rect(-0.6, y - 1, 0, y));
  p.group(); // offene Glockenstube
  for (const x of [-1.6, 0, 1.6]) line(p, 0, T.WHITE, [[x, -15.6], [x, -18.6]], 0.45);
  shape(p, 1, T.GOLD, chaikin([[-0.8, -16.2], [-0.5, -17.8], [0, -18.1], [0.5, -17.8], [0.8, -16.2]], 1), 0.14);
  shape(p, 2, T.ROOF_B, [[-2.3, -18.4], [0, -22.6], [2.3, -18.4]], 0.22);
  line(p, 4, T.INK, [[0, -22.6], [0, -24.2]], 0.16); p.add(5, T.ROOF_B, [[0, -24.2], [2.6, -23.6], [0, -23]]);
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.FOAM, blob(-6.6 + i * 1.6, 1.8 + p.rng() * 0.8, 1, 0.34, 8, p.rng, 0.2));
  for (const [x, y] of [[-6, -13], [5, -17], [7, -11]]) line(p, 1, T.WHITE, [[x - 1, y - 0.3], [x, y + 0.2], [x + 1, y - 0.3]], 0.26, 0.1);
  oldStone(p, -9, 2, 0.8, 0.3);
}

/** Pfahlhütten der Fischer im Mündungsgebiet, mit Netzen zum Trocknen und einem Kahn. */
export function stiltHuts(p) {
  water(p, chaikin([[-13, -4], [-2, -6], [12, -4.4], [13.6, 0.6], [4, 3.6], [-9, 3], [-13.6, 0]], 2), 0, -1, 11.6, 3.6);
  const hut = (x, y, k) => {
    p.group();
    for (const d of [-2.2, 0, 2.2]) line(p, 0, T.BARK_D, [[x + d * k, y - 2 * k], [x + d * k * 1.08, y + 0.4]], 0.36);
    shape(p, 1, T.BARK_L, rect(x - 3 * k, y - 2.5 * k, x + 3 * k, y - 1.9 * k), 0.16);
    shape(p, 2, T.SAND, rect(x - 2.2 * k, y - 5.2 * k, x + 2.2 * k, y - 2.5 * k), 0.2);
    shape(p, 3, T.THATCH_D, [[x - 3 * k, y - 4.9 * k], [x - 0.6 * k, y - 8 * k], [x + 0.8 * k, y - 8 * k], [x + 3 * k, y - 4.9 * k]], 0.22);
    p.add(5, T.INK, rect(x - 1.4 * k, y - 4.4 * k, x - 0.4 * k, y - 2.5 * k)); p.add(5, T.WINDOW, rect(x + 0.6 * k, y - 4.4 * k, x + 1.4 * k, y - 3.6 * k));
  };
  hut(-7, -2.4, 0.9); hut(4.6, -3, 1); 
  smoke(p, 5, -11.6, 0.55);
  p.group(); // Netze an Stangen
  for (const x of [-3, 0.4]) line(p, 0, T.BARK_D, [[x, 0.6], [x, -3.6]], 0.26);
  for (let i = 0; i < 5; i++) line(p, 1, T.HATCH, [[-3, -3.4 + i * 0.6], [-1.3, -2.8 + i * 0.6], [0.4, -3.4 + i * 0.6]], 0.1);
  for (let i = 1; i < 7; i++) line(p, 1, T.HATCH, [[-3 + i * 0.49, -3.3], [-3 + i * 0.49, -0.6]], 0.08);
  boat(p, 9, 1.6, 0.5);
  p.group(); for (let i = 0; i < 26; i++) { const x = (i < 13 ? -12.6 : 9.6) + (i % 13) * 0.25, y = 0.6 + p.rng() * 1.6; line(p, 0, i % 3 ? T.MOSS : T.THATCH, [[x, y], [x + p.rng() - 0.5, y - 1.6 - p.rng()]], 0.2, 0.06); }
  oldStone(p, -12, 3, 0.9, 0.3);
}

/** Ganggrab der Drúedain: niedrige Steinplatten, davor ein hockender Steinwächter. */
export function druedainBarrow(p) {
  mound(p, 0, 0, 8, 4.6, T.HILL_M);
  p.group();
  for (const x of [-2.4, 1.2]) shape(p, 0, T.STONE, [[x, 0.4], [x + 0.1, -2.6], [x + 1.2, -2.8], [x + 1.3, 0.4]], 0.2);
  shape(p, 1, T.STONE_L, [[-3, -2.6], [-2.4, -3.8], [2.8, -3.9], [3.2, -2.7]], 0.22);
  p.add(3, T.INK, rect(-1.1, -2.6, 1.2, 0.4));
  p.group(); shape(p, 0, T.STONE, chaikin([[4.4, 1.4], [4.2, -0.4], [5, -1], [4.8, -2.2], [5.8, -3], [6.8, -2.2], [6.6, -1], [7.4, -0.4], [7.2, 1.4]], 1), 0.22);
  line(p, 2, T.HATCH, [[5.2, -1.8], [6.4, -1.8]], 0.18); line(p, 2, T.HATCH, [[4.6, 0.2], [5.8, 0.6], [7, 0.2]], 0.24);
  p.group(); for (const [x, y] of [[-8, 1], [-6, 2.2], [-9.4, 2.4]]) shape(p, 0, T.STONE_L, [[x - 0.5, y], [x - 0.3, y - 1.6], [x + 0.3, y - 1.7], [x + 0.5, y]], 0.16);
  tufts(p, 0, 1.6, 8, 1.4);
}

/** Ein Fischreiher steht reglos auf einem alten Pfahl im Wasser. */
export function heron(p) {
  water(p, chaikin([[-4, -1], [0, -2], [4, -0.6], [2.6, 1.4], [-2.6, 1.6]], 2), 0, 0, 3.4, 1.4);
  p.group(); shape(p, 0, T.BARK, [[-0.6, 0.4], [-0.5, -2.2], [0.5, -2.4], [0.6, 0.4]], 0.16); p.add(2, T.THATCH, oval(0, -2.3, 0.55, 0.22, 8));
  for (const d of [-0.25, 0.3]) line(p, 3, T.INK, [[d, -2.3], [d + 0.1, -3.8]], 0.18);
  p.group(); shape(p, 0, T.STONE_L, chaikin([[-1.6, -3.6], [-0.4, -4.9], [1.2, -4.6], [2.4, -3.4], [0.6, -3.5]], 2), 0.16);
  line(p, 2, T.INK, chaikin([[-0.9, -4.4], [-1.8, -5.4], [-1, -6.2], [-1.4, -6.8]], 2, false), 0.7, 0.5); line(p, 3, T.STONE_L, chaikin([[-0.9, -4.4], [-1.8, -5.4], [-1, -6.2], [-1.4, -6.8]], 2, false), 0.42, 0.3);
  shape(p, 4, T.WHITE, oval(-1.5, -7, 0.55, 0.42, 8), 0.12);
  line(p, 5, T.GOLD, [[-1.9, -7], [-3.6, -6.6]], 0.26, 0.06); line(p, 6, T.INK, [[-1.6, -7.2], [-0.2, -7.6]], 0.16, 0.05);
}

/** Die grauen Boote der Elben, auf den Rasen von Parth Galen gezogen. */
export function lorienBoats(p) {
  water(p, chaikin([[2, -6], [9, -5], [11, 1], [8, 4], [3, 1]], 2), 7, -1, 4, 4.6);
  soil(p, -3, 0, 9, 4, T.GRASS_L);
  const hull = (x, y, a) => {
    const c = Math.cos(a), d = Math.sin(a), at = (u, v) => [x + u * c - v * d, y + u * d + v * c];
    p.group();
    shape(p, 0, T.STONE, chaikin([at(-5.4, -0.9), at(-2.6, -0.2), at(2.6, -0.2), at(5.4, -0.9), at(3, 1.2), at(-3, 1.2)], 1), 0.24);
    p.add(2, T.ROCK_D, chaikin([at(-4.2, -0.2), at(-2, 0.2), at(2, 0.2), at(4.2, -0.2), at(2.6, 0.5), at(-2.6, 0.5)], 1));
    for (const u of [-1.6, 1.4]) line(p, 3, T.BARK_L, [at(u, -0.2), at(u, 0.5)], 0.34);
  };
  hull(-4.4, -2.4, 0.1); hull(-2.6, 0.6, -0.06); hull(3.4, 2, 0.2);
  p.group(); line(p, 0, T.BARK_L, [[-8, 2], [-3.4, 2.6]], 0.3); shape(p, 1, T.BARK_L, oval(-8.4, 1.95, 0.9, 0.34, 9), 0.12);
  for (const x of [-9, -7.6]) { p.group(); shape(p, 0, T.LEAF_D, blob(x, -1, 0.9, 1.1, 8, p.rng, 0.2), 0.16); }
  tufts(p, -3, 2.6, 8, 1.6);
  oldStone(p, -11, 1.6, 1, 0.3);
}

/** Boromirs Boot treibt still auf dem Strom, ein blasses Licht liegt darauf. */
export function funeralBoat(p) {
  p.group(); p.add(0, T.GHOST, oval(0, -1.4, 6.8, 3, 24), fx({ a: 0.3, soft: true })); p.add(0, T.GHOST, oval(0, -1.2, 4.6, 2, 20), fx({ a: 0.35, soft: true }));
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[-6, -1.8], [-3, -0.8], [3, -0.8], [6, -1.8], [3.4, 0.8], [-3.4, 0.8]], 1), 0.22);
  p.add(2, T.WATER_L, chaikin([[-4.2, -1], [0, -0.5], [4.2, -1], [2, -0.1], [-2, -0.1]], 1));
  p.group(); shape(p, 0, T.TOWER_D, chaikin([[-3.6, -0.8], [-2.6, -1.8], [2.8, -1.6], [3.8, -0.8]], 1), 0.14);
  shape(p, 2, T.SAND, oval(-3, -1.7, 0.65, 0.55, 9), 0.12); line(p, 3, T.THATCH_D, [[-3.8, -1.6], [-3, -2.3], [-2.2, -1.9]], 0.3);
  shape(p, 4, T.STONE_L, rect(-1.6, -1.6, 2.6, -1.3), 0.08); line(p, 6, T.GOLD, [[-1, -2], [-1, -0.9]], 0.24);
  p.add(5, T.GOLD_D, oval(1, -1.5, 0.75, 0.42, 9));
  for (const y of [1.6, 2.4]) line(p, 0, T.FOAM, [[-7, y], [-3, y - 0.3], [1, y]], 0.24, 0.06);
  line(p, 0, T.FOAM, [[2, 1.4], [7, 1.1]], 0.24, 0.06);
}

/** Ein großes Horn, in der Mitte geborsten: Mundstück und Spitze liegen getrennt im Schilf. */
export function clovenHorn(p) {
  water(p, chaikin([[-7, 0.6], [-2, -1.4], [4, -1], [7, 0.8], [2, 3.2], [-4, 2.8]], 2), 0, 0.8, 6, 2.2);
  soil(p, 0, 0.9, 7.4, 2.6, T.HATCH);
  const axis = (t) => { const u = 1 - t; return [u * u * -5.6 + 2 * u * t * -0.4 + t * t * 5.8, u * u * -2.2 + 2 * u * t * 3.8 + t * t * -2.6]; };
  const wide = (t) => 0.2 + 1.3 * Math.pow(1 - t, 1.3);
  const side = (t, s, dx, dy) => { const [ax, ay] = axis(t), [bx, by] = axis(t + 0.01), l = Math.hypot(bx - ax, by - ay); return [ax - ((by - ay) / l) * wide(t) * s + dx, ay + ((bx - ax) / l) * wide(t) * s + dy]; };
  const piece = (t0, t1, dx, dy, ends) => { // ein Stück: beide Flanken, an der Bruchstelle gezackt
    const ts = Array.from({ length: 9 }, (_, i) => t0 + ((t1 - t0) * i) / 8);
    const edge = (t, way) => [-0.5, 0, 0.5].map((s, i) => { const [x, y] = side(t, s * way, dx, dy); return [x + (i % 2 ? -0.55 : 0.4), y]; });
    const ring = [...ts.map((t) => side(t, 1, dx, dy)), ...(ends === 1 ? edge(t1, -1) : []), ...ts.slice().reverse().map((t) => side(t, -1, dx, dy)), ...(ends === 0 ? edge(t0, 1) : [])];
    p.group();
    shape(p, 0, T.SAND, ring, 0.22);
    p.add(2, T.SAND_D, [...ts.map((t) => side(t, 0.95, dx, dy)), ...ts.slice().reverse().map((t) => side(t, 0.25, dx, dy))]);
    line(p, 3, T.WHITE, ts.slice(1, -1).map((t) => side(t, -0.5, dx, dy)), 0.34, 0.14);
  };
  const band = (t, dx, dy) => { // Silberbeschlag quer um das Horn
    p.group();
    const ring = [side(t, 1.14, dx, dy), side(t + 0.06, 1.14, dx, dy), side(t + 0.06, -1.14, dx, dy), side(t, -1.14, dx, dy)];
    shape(p, 0, T.STONE_L, ring, 0.14);
    line(p, 2, T.WHITE, [side(t + 0.03, -1, dx, dy), side(t + 0.03, 0.1, dx, dy)], 0.2, 0.1);
  };
  piece(0, 0.43, -0.5, -0.1, 1);
  band(0.04, -0.5, -0.1); band(0.28, -0.5, -0.1);
  p.group(); // der Schalltrichter mit breitem Silberrand
  const [mx, my] = axis(0), open = (rx, ry) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, c = 0.74, s = -0.67; return [mx - 0.5 + Math.cos(a) * rx * c - Math.sin(a) * ry * s, my - 0.1 + Math.cos(a) * rx * s + Math.sin(a) * ry * c]; });
  shape(p, 0, T.STONE_L, open(1.75, 0.85), 0.2); p.add(2, T.INK, open(1.25, 0.5));
  piece(0.57, 1, 0.6, 0.35, 0);
  band(0.66, 0.6, 0.35); band(0.87, 0.6, 0.35);
  p.group(); p.add(0, T.STONE_L, oval(6.45, -2.35, 0.34, 0.5, 9)); // Mundstück
  p.group();
  for (let i = 0; i < 18; i++) { const x = (i < 9 ? -7.8 : 5.6) + (i % 9) * 0.28, y = 1.4 + p.rng() * 1.4; line(p, 0, i % 2 ? T.MOSS : T.THATCH, [[x, y], [x + p.rng() * 1.2 - 0.6, y - 2.4 - p.rng() * 1.8]], 0.24, 0.05); }
  for (let i = 0; i < 6; i++) { const x = -1.4 + i * 0.55, y = 3.4 + p.rng() * 0.5; line(p, 0, i % 2 ? T.MOSS : T.THATCH, [[x, y], [x + p.rng() - 0.5, y - 1 - p.rng()]], 0.2, 0.05); }
}

/** Um den schwarzen Stein sammelt sich die Schar der Toten, bleich und mit Speeren. */
export function shadowHost(p) {
  p.group(); p.add(0, T.GHOST, oval(0, -1.6, 12, 4.6, 26), fx({ a: 0.22, soft: true }));
  p.group(); shape(p, 0, T.TOWER_M, domeRing(0, -2, 2.8, 3.6, 16), 0.26); p.add(2, T.ASH, chaikin([[-2, -3], [-1.2, -4.8], [-0.2, -5.2], [-1.2, -3.4]], 2));
  const shade = (x, y, k) => {
    p.group();
    p.add(0, T.GHOST, chaikin([[x - 1.1 * k, y], [x - 0.7 * k, y - 2.6 * k], [x, y - 3.3 * k], [x + 0.7 * k, y - 2.6 * k], [x + 1.1 * k, y], [x + 0.3 * k, y - 0.6 * k], [x - 0.4 * k, y + 0.2]], 1), fx({ a: 0.7, soft: true }));
    p.add(1, T.GHOST, oval(x, y - 3.5 * k, 0.46 * k, 0.52 * k, 8));
    p.add(2, T.SHADOW, [[x - 0.32 * k, y - 3.72 * k], [x + 0.34 * k, y - 3.72 * k], [x + 0.2 * k, y - 3.2 * k], [x - 0.2 * k, y - 3.2 * k]]);
    line(p, 2, T.GHOST_D, [[x + 0.9 * k, y - 0.2], [x + 0.9 * k, y - 5 * k]], 0.2);
  };
  for (const [x, y, k] of [[-7.6, -2.6, 0.75], [-4.4, -4, 0.7], [4.6, -3.8, 0.72], [7.8, -2.4, 0.76], [-10, 0.4, 0.95], [-5.6, 1.6, 1.05], [5.2, 1.8, 1], [9.8, 0.2, 0.9]]) shade(x, y, k);
  folk(p, -0.6, 2.6, 1.15, T.LEAF_D, { spear: 4.6 });
  p.group(); line(p, 0, T.BARK_D, [[2, 2.6], [2, -2.8]], 0.24); shape(p, 1, T.TOWER_D, [[2.1, -2.8], [4.6, -2.4], [2.1, -0.8]], 0.14);
}
