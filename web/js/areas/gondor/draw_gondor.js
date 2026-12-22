/** Zeichnungen für das Weiße Gebirge, Anórien, Minas Tirith und Ithilien. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { cliff, domeRing, line, oval, rect, rubble, shape, smoke, soil, tufts, water } from "../../hires_kit.js";
import { blossoms, folk, log, mound, rider, steed, oldStone } from "./figures.js";

/** Der sitzende Steinkönig am Scheideweg: Orks haben ihm einen rohen Kopf aufgesetzt, der alte liegt blumenbekränzt daneben. */
export function crossroadsKing(p) {
  tufts(p, 0, 0.8, 8, 2);
  p.group();
  shape(p, 0, T.STONE, rect(-4.6, -2.2, 1.6, 0.6), 0.26);
  p.add(2, T.ROCK_D, rect(0, -2.2, 1.6, 0.6));
  shape(p, 2, T.STONE_L, rect(-4.2, -9.6, -2.8, -2.2), 0.24); // Lehne
  p.group(); // Sitzfigur ohne eigenen Kopf
  shape(p, 0, T.STONE_L, [[-3.2, -2.2], [-3.4, -8], [-2.4, -9.2], [-0.4, -9], [0.2, -7], [-0.4, -5.4], [1.4, -5.2], [1.6, -2.2], [0.6, -2.2], [0.4, -4], [-1.2, -4], [-1, -2.2]], 0.24);
  p.add(2, T.STONE, [[-1.4, -9.1], [-0.4, -9], [0.2, -7], [-0.4, -5.4], [-1.4, -5.6]]);
  line(p, 3, T.HATCH, [[-2.4, -8], [-2.2, -5.6], [-2.6, -2.6]], 0.16);
  line(p, 3, T.HATCH, [[-1.6, -6.6], [-0.2, -5.8], [1, -5]], 0.16);
  p.group(); // der rohe Ersatzkopf mit dem roten Auge
  shape(p, 0, T.ROCK_M, blob(-1.8, -10.4, 1.2, 1.25, 7, p.rng, 0.22), 0.22);
  p.add(2, T.ROOF_R, oval(-1.4, -10.5, 0.5, 0.3, 8));
  p.add(3, T.INK, rect(-1.48, -10.8, -1.32, -10.2));
  p.group(); // der alte Kopf, umgestürzt
  const head = chaikin([[2.6, -0.2], [2.6, -2.2], [4, -3.2], [5.6, -2.6], [6.2, -1], [5.4, 0.4], [3.6, 0.6]], 1);
  shape(p, 0, T.STONE_L, head, 0.26);
  p.add(2, T.STONE, [[4.8, -3], [5.6, -2.6], [6.2, -1], [5.4, 0.4], [4.4, 0.5], [5, -1.2]]);
  p.add(3, T.SHADOW, [[3.1, -1.7], [4.1, -1.45], [5.3, -1.25], [5.1, -0.85], [3.3, -1.15]]);
  line(p, 3, T.HATCH, [[4.1, -1.4], [4.3, -0.4], [4, -0.2]], 0.16);
  for (let i = 0; i < 12; i++) { // Kranz aus Ranken und Blüten um die Stirn
    const a = Math.PI * (0.02 + 0.96 * (i / 11)), x = 4.4 - Math.cos(a) * 2, y = -1.9 - Math.sin(a) * 1.25;
    p.add(4, T.MOSS, oval(x, y, 0.45, 0.3, 7));
    p.add(5, i % 2 ? T.WHITE : T.GOLD, oval(x + 0.05, y - 0.15, 0.24, 0.22, 6));
  }
  oldStone(p, -6.6, 1, 1, 0.3);
}

/** Púkel-Männer: hockende Steinfiguren an den Kehren des Weges, jede anders verwittert. */
export function pukelMen(p) {
  const man = (x, y, k, lean) => {
    const q = (dx, dy) => [x + (dx + lean * -dy * 0.06) * k, y + dy * k];
    const w = (pts) => pts.map(([a, b]) => q(a, b));
    p.group();
    shape(p, 0, T.STONE, chaikin(w([[-2.2, 0], [-2.6, -1.4], [-1.4, -2], [-1.6, -3.4], [-0.9, -4.4], [0.9, -4.4], [1.6, -3.4], [1.4, -2], [2.6, -1.4], [2.2, 0]]), 1), 0.24);
    p.add(2, T.ROCK_D, w([[0.5, -4.3], [1.6, -3.4], [1.4, -2], [2.6, -1.4], [2.2, 0], [0.8, 0], [1.2, -2]]));
    line(p, 3, T.HATCH, w([[-1.5, -2], [-0.2, -1.1], [1.3, -1.9]]), 0.3, 0.3); // Arme über dem Bauch
    p.add(3, T.SHADOW, w([[-0.85, -3.75], [0.85, -3.75], [0.7, -3.05], [-0.7, -3.05]])); // Antlitz im Schatten
    p.add(4, T.MOSS, blob(...q(-1.7, -1), 0.6 * k, 0.4 * k, 7, p.rng, 0.3));
  };
  line(p, 0, T.EARTH, chaikin([[-8, 2.4], [-2, 1], [4.6, -0.6], [1, -3.4], [-4, -4.6]], 2, false), 1.3, 0.8, fx({ a: 0.75, feather: 0.4 }));
  man(-3.6, -4.8, 0.82, -1);
  man(6.4, -0.2, 0.95, 1);
  man(-6.4, 1.4, 1.15, 0);
  rubble(p, -6, 1.8, 2.6, 5);
  tufts(p, 0, 0, 9, 3.6);
  oldStone(p, 9.4, 1.8, 0.9, 0.3);
}

export function snowmanesHowe(p) {
  const foot = fx({ foot: { y: 0.6, len: 1.6 } });
  p.add(0, T.GRASS, domeRing(-0.6, 0.6, 8.4, 4.6, 18), foot);
  p.add(1, T.HILL_D, [[1.6, 0.6], [3, -3], [5.6, -2], [7.8, 0.6]], foot);
  p.add(1, T.GRASS_L, chaikin([[-6.6, -1], [-3.6, -3.6], [0, -3.8], [-3, -2]], 2), foot);
  tufts(p, -1, -0.4, 7, 2.2);
  p.group(); // Stein mit eingeritztem Ross
  shape(p, 0, T.STONE_L, [[-2.2, -3.4], [-2, -7], [-1.1, -7.7], [0.2, -7.6], [0.7, -6.8], [0.8, -3.4]], 0.14);
  p.add(2, T.ROCK_D, [[0, -7.6], [0.2, -7.6], [0.7, -6.8], [0.8, -3.4], [0.1, -3.4]]);
  line(p, 3, T.INK, chaikin([[-1.7, -5], [-1.2, -5.8], [-0.5, -5.7], [-0.2, -6.4], [0.2, -6.1]], 1, false), 0.16, 0.08);
  for (const dx of [-1.4, -0.6]) line(p, 3, T.INK, [[dx, -5.4], [dx - 0.2, -4.4]], 0.1);
  blossoms(p, -3.4, -1.6, 2.6, 1.2, 13); blossoms(p, 2.4, -1, 2, 0.8, 8);
  folk(p, 5.4, 1.4, 1.05, T.LEAF_D, { lean: -1.2, hair: T.GOLD_D });
  p.group(); for (const x of [-6, -5.2]) line(p, 0, T.BARK_D, [[x, 0], [x - 0.6, -5]], 0.14); line(p, 1, T.ROOF_R, [[-6.5, -4.4], [-8.6, -3.8]], 0.3, 0.06);
}


const flame = (p, x, y, k) => {
  p.add(6, T.LAVA, chaikin([[x - 0.8 * k, y], [x - 0.5 * k, y - 1.6 * k], [x - 0.1 * k, y - 1 * k], [x + 0.2 * k, y - 2.4 * k], [x + 0.8 * k, y - 0.8 * k], [x + 0.6 * k, y]], 1));
  p.add(7, T.LAVA_H, chaikin([[x - 0.35 * k, y], [x, y - 1.3 * k], [x + 0.35 * k, y]], 1));
};

function wheel(p, x, y, r) {
  p.group();
  shape(p, 0, T.BARK_D, oval(x, y, r, r, 12), 0.2);
  p.add(2, T.BARK, oval(x, y, r * 0.55, r * 0.55, 9)); p.add(3, T.INK, oval(x, y, r * 0.18, r * 0.18, 6));
}

/** Grond vor der Stadt: der große Rammbock mit Wolfskopf, zwei Belagerungstürme, Brände. */
export function grond(p) {
  soil(p, 0, 0.6, 21, 4.6, T.EARTH);
  const tower = (x, y, k) => {
    p.group();
    shape(p, 0, T.TOWER_M, [[x - 3.2 * k, y - 1], [x - 2 * k, y - 15 * k], [x + 2 * k, y - 15 * k], [x + 3.2 * k, y - 1]], 0.26);
    p.add(2, T.TOWER_D, [[x + 0.6 * k, y - 15 * k], [x + 2 * k, y - 15 * k], [x + 3.2 * k, y - 1], [x + 1.2 * k, y - 1]]);
    for (let i = 1; i < 5; i++) line(p, 3, T.HATCH, [[x - (3.2 - i * 0.24) * k, y - 1 - i * 2.8 * k], [x + (3.2 - i * 0.24) * k, y - 1 - i * 2.8 * k]], 0.22);
    shape(p, 3, T.BARK_D, rect(x - 2.6 * k, y - 17 * k, x + 2.6 * k, y - 15 * k), 0.2);
    for (let i = 0; i < 4; i++) p.add(5, T.TOWER_D, rect(x - 2.6 * k + i * 1.5 * k, y - 17.8 * k, x - 1.9 * k + i * 1.5 * k, y - 17 * k));
    wheel(p, x - 2.2 * k, y - 0.4, 1.2 * k); wheel(p, x + 2.2 * k, y - 0.4, 1.2 * k);
  };
  tower(13, -3.6, 0.82); tower(-14.6, -2.4, 0.7);
  p.group(); // Gestell mit Dach, darunter hängt der Rammbock
  for (const x of [-7.6, 0, 7.6]) line(p, 0, T.BARK_D, [[x, -8.4], [x + 0.4, -0.8]], 0.7);
  line(p, 1, T.INK, [[-6, -8], [-5.4, -4.8]], 0.2); line(p, 1, T.INK, [[4.6, -8], [4, -4.8]], 0.2);
  shape(p, 2, T.TOWER_M, [[-9.6, -7.8], [-6.6, -11.2], [6.6, -11.2], [9.6, -7.8]], 0.24);
  p.add(4, T.TOWER_D, [[1, -11.2], [6.6, -11.2], [9.6, -7.8], [2.4, -7.8]]);
  p.group(); // der Bock, Wolfskopf voran nach Westen
  shape(p, 0, T.ROCK_D, [[-9, -5.4], [9.4, -5.4], [10, -4.2], [9.4, -3], [-9, -3]], 0.26);
  for (const x of [-5, 0, 5]) p.add(2, T.INK, rect(x, -5.4, x + 0.6, -3));
  shape(p, 2, T.TOWER_D, [[-8.6, -5.8], [-10.6, -6.6], [-11, -5.4], [-13.6, -4.8], [-13.8, -4], [-12, -3.9], [-13.2, -2.8], [-12.4, -2.2], [-10, -2.8], [-8.6, -2.6]], 0.26);
  p.add(4, T.LAVA_H, oval(-11.2, -4.8, 0.45, 0.3, 7)); flame(p, -12.8, -3.2, 0.8);
  for (const x of [-7, -2.6, 2.2, 6.6]) wheel(p, x, -0.5, 1.5);
  for (const [x, y, k] of [[-18.6, 1.6, 1.3], [17.6, 2.2, 1.1]]) { flame(p, x, y, k); smoke(p, x, y - 3.4, 0.8 * k); }
  for (let i = 0; i < 9; i++) folk(p, -13 + i * 3.2 + p.rng(), 3 + p.rng() * 1.4, 0.62, T.TOWER_D, { skin: T.MOSS, spear: 3.4 });
}

/** Die Ringmauer Rammas Echor mit Tor und zwei Wachtürmen, dahinter Felder. */
export function rammas(p) {
  p.group();
  for (const [x, y, w, tone] of [[-13, -7.6, 8, T.THATCH], [-4, -8.4, 7, T.GRASS_L], [4, -7.8, 8.4, T.EARTH], [13, -6.6, 6, T.THATCH]]) {
    p.add(0, tone, [[x - w / 2, y], [x + w / 2 - 0.6, y - 0.8], [x + w / 2, y + 2.4], [x - w / 2 + 0.4, y + 3]]);
    for (let i = 1; i < 4; i++) line(p, 1, T.HATCH, [[x - w / 2 + 0.6, y + i * 0.7 - 0.2], [x + w / 2 - 0.4, y + i * 0.7 - 0.9]], 0.14);
  }
  const wall = (pts) => {
    p.group();
    const top = pts.map(([x, y]) => [x, y - 3.6]);
    shape(p, 0, T.WHITE_D, top.concat(pts.slice().reverse()), 0.24);
    line(p, 2, T.WHITE, top, 0.9);
    for (let i = 0; i + 1 < pts.length; i++) for (let t = 0.1; t < 1; t += 0.22) p.add(3, T.WHITE, rect(lerp(top[i][0], top[i + 1][0], t) - 0.4, lerp(top[i][1], top[i + 1][1], t) - 1, lerp(top[i][0], top[i + 1][0], t) + 0.4, lerp(top[i][1], top[i + 1][1], t)));
  };
  wall([[-17, -3.6], [-11, -0.8], [-4.4, 0.4]]);
  wall([[4.4, 0.4], [11, -0.8], [17, -3.6]]);
  for (const x of [-4.4, 4.4]) {
    p.group();
    shape(p, 0, T.WHITE, [[x - 2, 0.8], [x - 1.7, -8], [x + 1.7, -8], [x + 2, 0.8]], 0.26);
    p.add(2, T.WHITE_D, [[x + 0.3, -8], [x + 1.7, -8], [x + 2, 0.8], [x + 0.5, 0.8]]);
    shape(p, 3, T.ROOF_B, [[x - 2.2, -7.8], [x, -10.8], [x + 2.2, -7.8]], 0.2);
    p.add(5, T.WINDOW, rect(x - 0.3, -6, x + 0.3, -4.6));
  }
  p.group(); shape(p, 0, T.WHITE_D, rect(-2.6, -6, 2.6, -3.6), 0.2); p.add(2, T.BARK_D, rect(-2.4, -3.6, 2.4, 0.6)); for (const x of [-1.2, 0, 1.2]) line(p, 3, T.INK, [[x, -3.4], [x, 0.4]], 0.14);
  line(p, 4, T.EARTH, chaikin([[0, 0.8], [0.6, 2], [3, 2.4]], 2, false), 2.6, 1.6, fx({ a: 0.8 }));
}

/** Das leere Königsgrab auf dem Halifirien: steinerne Kammer im Ring alter Steine, darum Heidekraut. */
export function halifirien(p) {
  mound(p, 0, 1.4, 11, 5, T.HILL_L);
  p.group();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2, x = Math.cos(a) * 7.6, y = -3 + Math.sin(a) * 2.2;
    if (y > -1.4 && Math.abs(x) < 3) continue;
    shape(p, i < 6 ? 2 : 0, T.STONE_L, [[x - 0.55, y], [x - 0.4, y - 1.8], [x + 0.35, y - 2], [x + 0.55, y]], 0.16);
  }
  p.group();
  shape(p, 0, T.WHITE, [[-3.4, -2.4], [-3, -6], [3, -6], [3.4, -2.4]], 0.24);
  p.add(2, T.WHITE_D, [[0.8, -6], [3, -6], [3.4, -2.4], [1.2, -2.4]]);
  shape(p, 3, T.STONE_L, [[-3.8, -5.8], [0, -8.6], [3.8, -5.8]], 0.24);
  p.add(5, T.INK, rect(-1, -5, 1, -2.4));
  for (let i = 0; i < 22; i++) p.add(6, i % 2 ? T.LEAF_M : T.MOSS, blob(-9 + p.rng() * 18, -1.6 + p.rng() * 3, 0.55, 0.36, 7, p.rng, 0.3));
  oldStone(p, 9.6, 2, 1, 0.3);
}

/** Der Weiße Baum am Brunnen, dürr, davor vier Wächter der Veste. */
export function whiteTree(p) {
  p.group();
  shape(p, 0, T.STONE_L, oval(0, -0.6, 9.4, 3.4, 28), 0.26);
  p.add(2, T.GRASS_L, oval(0, -0.9, 7.4, 2.4, 24));
  shape(p, 3, T.WATER, oval(0, -0.6, 4.4, 1.5, 20), 0.2);
  p.add(5, T.WATER_L, oval(-1.2, -0.9, 1.8, 0.5, 10));
  p.group(); // der dürre Stamm mit kahlen Ästen
  const branch = (pts, w0, w1) => { line(p, 0, T.INK, pts, w0 + 0.45, w1 + 0.35); line(p, 1, T.WHITE, pts, w0, w1); };
  branch([[0.4, -1.4], [0, -5], [0.3, -8]], 1.5, 0.9);
  for (const pts of [[[0.1, -6], [-2.6, -8], [-4.6, -8.4]], [[0.2, -7], [-1.6, -10], [-2, -12]], [[0.2, -7.6], [2.4, -9.8], [2.6, -11.8]], [[0.1, -5.6], [2.8, -7], [5, -7]], [[0.3, -8], [0.4, -11], [1, -12.8]], [[-2.6, -8], [-3.4, -10.2]], [[2.4, -9.8], [4.2, -10.4]]]) branch(pts, 0.55, 0.14);
  p.group();
  line(p, 0, T.WATER_L, chaikin([[-3, -1], [-3.4, -3.4], [-4.4, -1.2]], 2, false), 0.24, 0.1);
  for (const [x, y] of [[-7.6, -2.2], [7.6, -2.2], [-6, 1.8], [6, 1.8]]) folk(p, x, y, 0.95, T.TOWER_D, { spear: 5, hood: T.STONE_L });
}

/** Holzstoß eines Leuchtfeuers mit Wachhütte, die Wächter halten Ausschau. */
export function beaconPile(p) {
  mound(p, 0, 1.2, 9.4, 4, T.HILL_L);
  p.group();
  for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) {
    const y = -2.4 - r * 1.15, w = 4.4 - r * 0.6;
    if (r % 2) log(p, -3 - w / 2 + i * 0.6, y - i * 0.3, w + 0.4, -0.12, 0.85);
    else log(p, -3 - w / 2, y + i * 0.2 - 0.2, w, 0.1, 0.85);
  }
  p.group(); line(p, 0, T.BARK_D, [[-3, -6.6], [-3, -8.6]], 0.3); shape(p, 1, T.ROOF_R, [[-2.9, -8.6], [-0.9, -8], [-2.9, -7.4]], 0.14);
  p.group(); // Wachhütte
  shape(p, 0, T.STONE, rect(2.4, -5, 6.8, -1.4), 0.22);
  shape(p, 2, T.THATCH_D, [[1.8, -4.8], [4.6, -7.6], [7.4, -4.8]], 0.22);
  p.add(4, T.INK, rect(3.4, -3.6, 4.6, -1.4)); p.add(4, T.WINDOW, rect(5.4, -3.8, 6.2, -3));
  folk(p, 0.6, -0.4, 1, T.LEAF_D, { spear: 4.6, hood: T.STONE });
  folk(p, 7.8, 0.4, 0.9, T.BARK_L, { sit: true });
  oldStone(p, -8.6, 1.4, 0.9, -0.3);
}

/** Die Schwanenritter von Dol Amroth ziehen unter ihrem Banner zur Stadt. */
export function swanKnights(p) {
  p.group();
  for (let i = 0; i < 7; i++) p.add(0, T.SMOKE, blob(-11 - i * 1.4 + p.rng(), 1 - i * 0.3, 1.2 + p.rng(), 0.8, 9, p.rng, 0.2));
  const coat = [T.WHITE_D, T.BARK_L, T.WHITE, T.BARK, T.WHITE_D];
  [[-9.6, -2.4, 0.82], [-4.6, -3.2, 0.82], [-6.6, 0.4, 0.9], [-1, -0.6, 0.9], [4.4, -1, 0.96]].forEach(([x, y, k], i) => {
    rider(p, x, y, k, 1, coat[i], T.ROOF_B, { spear: 5.4, hood: T.STONE_L });
  });
  p.group(); // das Banner mit dem silbernen Schwan
  line(p, 0, T.BARK_D, [[8.6, -2], [8.6, -13]], 0.34);
  shape(p, 1, T.ROOF_B, [[8.5, -13], [2.4, -12.2], [3.6, -10.6], [2.6, -9], [8.5, -8.8]], 0.18);
  p.add(3, T.WHITE, chaikin([[4.6, -10], [5.6, -10.6], [6.6, -10.4], [6.8, -11.6], [7.6, -12], [8, -11.5], [7.3, -11.4], [7.4, -10], [6, -9.4]], 1));
  rider(p, 8.8, 0.6, 1.05, 1, T.SNOW, T.WHITE, { hood: T.GOLD });
  tufts(p, 0, 2, 11, 2);
}

/** Verbotener Weiher unter dem Wasserfall: Mondlicht, und am Rand eine dünne Gestalt. */
export function forbiddenPool(p) {
  cliff(p, [[-10, -2], [-9, -8], [-6, -10.6], [-2.4, -10], [-1.6, -5], [-2, -1.6]], -8);
  cliff(p, [[10, -2], [9.6, -7], [6, -10], [2, -9.6], [1.4, -5], [1.8, -1.6]], 7);
  water(p, chaikin([[-9, -2], [-2, -3.2], [6, -3], [10, -0.6], [6, 2.6], [-4, 3], [-9.6, 1]], 2), 0, 0, 8.4, 2.8);
  p.group();
  shape(p, 0, T.WATER_L, [[-1.4, -9.8], [1.4, -9.8], [1.8, -2], [-1.8, -2]], 0.14);
  for (const x of [-0.9, -0.1, 0.8]) line(p, 2, T.FOAM, [[x * 0.8, -9.6], [x, -5.6], [x * 1.2, -2.2]], 0.34, 0.12);
  for (let i = 0; i < 9; i++) p.add(3, T.FOAM, blob(-2.6 + p.rng() * 5.2, -2.2 + p.rng(), 0.7, 0.42, 8, p.rng, 0.2));
  p.group(); p.add(0, T.WHITE, oval(5.2, 0.2, 1.1, 0.5, 14)); for (const d of [0.9, 1.5]) line(p, 1, T.WHITE, [[4.4, d], [6, d]], 0.16, 0.05); // Mond im Wasser
  p.group(); shape(p, 0, T.ROCK_M, blob(-6.4, 1.6, 2.2, 1, 8, p.rng, 0.2), 0.2);
  line(p, 2, T.ROCK_D, [[-6.8, 0.8], [-6, -0.4], [-4.8, -0.2], [-4, 1]], 0.55, 0.3);
  p.add(3, T.ROCK_D, oval(-4.4, -0.8, 0.7, 0.6, 9));
  line(p, 3, T.ROCK_D, [[-6, -0.2], [-6.4, 0.8], [-5.2, 1.2]], 0.3);
  tufts(p, 0, 3, 9, 1);
}

/** Olifant mit Turm auf dem Rücken, unter ihm kleine Krieger aus dem Süden. */
export function mumak(p) {
  tufts(p, 0, 0.6, 15, 3);
  p.group(); p.add(0, T.SHADOW, oval(2, 0.4, 10, 1.6));
  const leg = (x, w, tone) => shape(p, 0, tone, [[x - w, -8], [x - w * 0.8, -1], [x - w, 0.2], [x + w, 0.2], [x + w * 0.8, -1], [x + w, -8]], 0.26);
  p.group(); leg(-2.6, 1.3, T.ROCK_D); leg(6.4, 1.4, T.ROCK_D);
  p.group();
  shape(p, 0, T.ROCK_M, chaikin([[-5.6, -8], [-5, -14], [-1, -16.4], [4, -16], [8.6, -13.4], [9.6, -9], [8, -6.6], [2, -6], [-3, -6.4]], 2), 0.32);
  p.group(); leg(-4.4, 1.5, T.ROCK_M); leg(4, 1.6, T.ROCK_M);
  line(p, 2, T.ROCK_D, [[9, -12], [10.4, -9], [10, -6]], 0.5, 0.15);
  p.group(); // Kopf, Ohr, Rüssel, Stoßzähne
  shape(p, 0, T.ROCK_M, chaikin([[-4, -13], [-7, -15], [-10, -13.6], [-10.6, -10], [-9, -8], [-5.4, -8.6]], 2), 0.3);
  const trunk = chaikin([[-9.4, -10], [-10.8, -6.4], [-10, -3], [-11.6, -1.4]], 2, false);
  line(p, 2, T.INK, trunk, 2.3, 0.8); line(p, 3, T.ROCK_M, trunk, 1.8, 0.45);
  shape(p, 4, T.ROCK_D, chaikin([[-6, -14], [-3, -13.6], [-2.8, -9.4], [-4.6, -7.6], [-6.2, -10]], 2), 0.24);
  for (const [dx, tone] of [[1.2, T.WHITE_D], [0, T.WHITE]]) line(p, 5, tone, chaikin([[-8.6 + dx, -9.4], [-11 + dx, -6], [-13.8 + dx, -6.6], [-14.6 + dx, -9]], 2, false), 0.85, 0.16);
  line(p, 6, T.ROCK_D, [[-8.8, -12.4], [-7.8, -12.1]], 0.3, 0.1); // das Auge nur als Falte
  p.group(); // Turm und Decke
  shape(p, 0, T.ROOF_R, [[-2.6, -15.6], [5, -15.6], [5.6, -10.6], [3.6, -11.4], [1.6, -10.4], [-0.6, -11.4], [-3, -10.6]], 0.24);
  line(p, 2, T.GOLD, [[-2.8, -12.4], [5.4, -12.4]], 0.45);
  shape(p, 2, T.BARK_L, rect(-2, -20, 4.4, -15.8), 0.24);
  for (const x of [-0.6, 1.2, 3]) line(p, 4, T.BARK_D, [[x, -19.8], [x, -16]], 0.2);
  for (const x of [-1.2, 1.2, 3.6]) folk(p, x, -19.4, 0.55, T.ROOF_R, { spear: 4 });
  shape(p, 6, T.BARK, rect(-2.4, -20.4, 4.8, -19.4), 0.2);
  p.group(); line(p, 0, T.BARK_D, [[4, -20], [4, -24.4]], 0.24); shape(p, 1, T.ROOF_R, [[4.1, -24.4], [8.4, -23.6], [4.1, -22]], 0.16); p.add(3, T.INK, oval(5.6, -23.4, 0.6, 0.45, 8));
  for (let i = 0; i < 6; i++) folk(p, -9 + i * 4 + p.rng(), 1.6 + p.rng(), 0.6, i % 2 ? T.ROOF_R : T.GOLD_D, { spear: 3.6 });
  oldStone(p, -15, 1.2, 1.1, 0.6);
}

/** Sams Kochtopf: kleines Feuer, zwei Kaninchen, Kräuter, die Decke daneben. */
export function rabbitStew(p) {
  soil(p, 0, 0, 6.4, 2.4, T.HILL_L);
  p.group();
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; shape(p, 0, T.STONE, oval(-1 + Math.cos(a) * 1.7, Math.sin(a) * 0.7, 0.45, 0.32, 7), 0.12); }
  flame(p, -1, 0.2, 0.9);
  p.group(); shape(p, 0, T.TOWER_M, chaikin([[-2, -2.6], [-1.8, -1.4], [-1, -1], [-0.2, -1.4], [0, -2.6]], 1), 0.16); p.add(2, T.BARK_L, oval(-1, -2.6, 0.95, 0.34, 10));
  smoke(p, -1, -3.2, 0.32);
  p.group(); for (const x of [2, 3.6]) { shape(p, 0, T.SAND, blob(x, 0.4, 0.9, 0.55, 8, p.rng, 0.1), 0.14); for (const d of [-0.2, 0.25]) line(p, 2, T.BARK_L, [[x + 0.5, 0], [x + 1 + d, -0.9]], 0.24, 0.12); }
  p.group(); for (let i = 0; i < 16; i++) p.add(0, i % 2 ? T.LEAF_M : T.LEAF_L, oval(-4.6 + p.rng() * 2.2, -0.8 + p.rng() * 1.6, 0.34, 0.2, 6));
  p.group(); shape(p, 0, T.LEAF_D, [[1, -2.4], [3.8, -2.8], [4.2, -1.4], [1.4, -1]], 0.14);
}

/** Faramirs Waldläufer im Versteck: drei Gestalten in Grün mit Bögen, halb vom Laub gedeckt. */
export function rangers(p) {
  const bush = (x, y, r, tone) => { // viele kleine Blattbüschel, kein runder Klumpen
    p.group();
    for (let i = 0; i < 9; i++) shape(p, 0, tone, blob(x + (p.rng() - 0.5) * r * 1.5, y + (p.rng() - 0.5) * r * 0.9, r * 0.36, r * 0.28, 7, p.rng, 0.4), 0.08);
    for (let i = 0; i < 7; i++) line(p, 2, T.LEAF_L, [[x + (p.rng() - 0.5) * r * 1.4, y - p.rng() * r * 0.5], [x + (p.rng() - 0.5) * r * 1.4, y - p.rng() * r * 0.8]], 0.2, 0.04);
  };
  bush(-3.6, -2.6, 2.2, T.LEAF_D); bush(2.4, -3, 2, T.LEAF_D);
  for (const [x, y] of [[-4.6, 0], [0, -0.6], [4.4, 0.4]]) {
    folk(p, x, y, 0.95, T.LEAF_D, { hood: T.LEAF_M, lean: 1 });
    line(p, 4, T.BARK_L, chaikin([[x - 0.8, y - 3.4], [x - 1.8, y - 1.8], [x - 0.8, y - 0.2]], 2, false), 0.22);
    line(p, 4, T.INK, [[x - 0.8, y - 3.4], [x - 0.8, y - 0.2]], 0.07);
  }
  bush(-2.2, 0.6, 1.6, T.LEAF_M); bush(2.2, 0.8, 1.7, T.LEAF_M); bush(6.2, 0.6, 1.2, T.LEAF_D);
  oldStone(p, -7.6, 1, 1, 0.3);
}

/** Verwitterter Meilenstein an der alten Straße, halb im Gras. */
export function milestone(p) {
  line(p, 0, T.EARTH, [[-8, 2], [-2, 0.9], [7, 1.6]], 2, 1.6, fx({ a: 0.7, feather: 0.4 }));
  p.group(); // Reste des alten Pflasters
  for (const [x, y] of [[-6, 1.7], [-4.6, 1.2], [-3, 1.5], [0.6, 1], [2.2, 1.6], [3.8, 1.3], [5.6, 1.8]]) shape(p, 0, T.STONE, oval(x, y, 0.7, 0.34, 7), 0.08);
  oldStone(p, -1, 0.2, 1.5, 0.35);
  p.group(); // umgestürzte Säule des Wegmals
  shape(p, 0, T.STONE_L, [[1.4, -1.2], [5.2, -0.6], [5, 0.4], [1.2, -0.2]], 0.12);
  p.add(2, T.ROCK_D, [[1.3, -0.6], [5.1, 0], [5, 0.4], [1.2, -0.2]]);
  shape(p, 3, T.STONE, oval(5.2, -0.1, 0.32, 0.55, 8), 0.08);
  folk(p, -5.6, -0.2, 0.85, T.BARK_L, { hood: T.BARK, lean: 1.4 });
  line(p, 8, T.BARK_D, [[-4.6, -3], [-4.2, -0.2]], 0.1);
  tufts(p, 0, 0.4, 5, 1.4);
}

/** Eulen in einer Mauernische: die Alte wacht, zwei Junge schauen. */
export function owlNest(p) {
  p.group(); // Stumpf eines alten Wachturms
  shape(p, 0, T.WHITE_D, [[-3.2, 0.6], [-2.8, -7.6], [-2, -8.8], [-1.2, -7.4], [0, -9.6], [0.8, -8.2], [2, -9], [2.8, -7.8], [3.2, 0.6]], 0.14);
  p.add(2, T.STONE, [[1.2, -8.4], [2, -9], [2.8, -7.8], [3.2, 0.6], [1.4, 0.6]]);
  for (let i = 1; i < 6; i++) for (let j = 0; j < 4; j++) line(p, 3, T.HATCH, [[-2.6 + j * 1.4 + (i % 2) * 0.6, -i * 1.3], [-1.8 + j * 1.4 + (i % 2) * 0.6, -i * 1.3]], 0.1);
  p.add(4, T.INK, [[-1, -4.4], [-1, -6], [-0.5, -6.7], [0.1, -6.8], [0.7, -6.4], [0.9, -5.6], [0.9, -4.4]]);
  p.group(); // die Eule nur als Umriss in der Nische
  shape(p, 0, T.THATCH_D, [[-0.55, -4.5], [-0.72, -5.3], [-0.55, -5.9], [-0.62, -6.35], [-0.24, -6.05], [0.14, -6.08], [0.5, -6.4], [0.46, -5.85], [0.62, -5.2], [0.42, -4.5]], 0.08);
  p.add(2, T.SAND, [[-0.4, -5.75], [-0.04, -5.85], [0.34, -5.75], [-0.04, -5.3]]);
  p.group(); line(p, 0, T.STONE_L, [[-1.3, -4.4], [1.2, -4.4]], 0.34);
  p.group(); for (let i = 0; i < 24; i++) p.add(0, i % 2 ? T.LEAF_D : T.MOSS, oval(-3 + p.rng() * 1.6 + i * 0.03, 0.4 - (i / 24) * 6 - p.rng(), 0.42, 0.34, 6));
  oldStone(p, 4.6, 0.8, 0.8, -0.4);
  rubble(p, -4, 1, 1.6, 4);
}

/** Baldors Gebeine vor der verschlossenen Tür unter dem Berg. */
export function baldor(p) {
  p.group(); shape(p, 0, T.ROCK_D, chaikin([[-5, 0.6], [-4.4, -5.4], [-1.6, -7.4], [1.4, -7], [4.4, -5], [5, 0.6]], 1), 0.16);
  p.add(1, T.SHADOW, [[1.2, -6.8], [4.4, -5], [5, 0.6], [2.4, 0.6]]);
  shape(p, 2, T.STONE, [[-2.2, 0], [-2.2, -4.4], [0, -5.8], [2.2, -4.4], [2.2, 0]], 0.14);
  line(p, 4, T.INK, [[0, -5.6], [0, 0]], 0.1);
  for (const x of [-1.2, 1.2]) line(p, 4, T.HATCH, [[x, -4], [x, -0.4]], 0.1);
  p.group(); // zusammengesunken an der Schwelle, die Hand noch am Spalt
  const bone = (pts, w = 0.2) => { line(p, 0, T.INK, pts, w + 0.14); line(p, 1, T.WHITE_D, pts, w); };
  bone([[-2.4, 1.2], [-1.2, -0.2]], 0.3); bone([[-1.2, -0.2], [-0.2, -2.2]]); bone([[-1.9, 0.8], [-0.6, 1.4]]); bone([[-2.3, 1], [-3.8, 1.6]]);
  for (const d of [0, 0.35, 0.7]) bone([[-1.9 + d * 0.5, 0.4 - d], [-1 + d * 0.5, 0.8 - d]], 0.12);
  shape(p, 2, T.WHITE_D, oval(-0.85, -0.75, 0.42, 0.46, 9), 0.08);
  shape(p, 3, T.GOLD_D, [[-1.35, -0.9], [-1.2, -1.45], [-0.8, -1.65], [-0.42, -1.3], [-0.38, -0.85]], 0.08);
  line(p, 2, T.STONE_L, [[0.6, 1.6], [3.4, 0.9]], 0.2, 0.06); line(p, 2, T.GOLD_D, [[0.9, 1.1], [1.2, 1.9]], 0.18);
  rubble(p, 4, 1.4, 1.6, 4); rubble(p, -4.4, 1.6, 1.4, 3);
}

/** Zwei Kinder und ein Kräutergarten der Häuser der Heilung. */
export function herbGarden(p) {
  p.group(); shape(p, 0, T.WHITE_D, [[-7, 1.4], [-6.4, -2.4], [6.4, -2.4], [7, 1.4]], 0.22); p.add(2, T.EARTH, [[-6, 0.8], [-5.6, -1.8], [5.6, -1.8], [6, 0.8]]);
  p.group();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) p.add(0, [T.LEAF_M, T.LEAF_L, T.MOSS][r], blob(-5 + i * 1.25, -1.4 + r * 0.9, 0.5, 0.34, 7, p.rng, 0.3));
  blossoms(p, -2.6, -0.6, 1.6, 0.8, 7); blossoms(p, 3, 0, 1.4, 0.6, 5, T.GOLD);
  folk(p, -5.6, -2.2, 0.95, T.WHITE, { hood: T.WHITE_D });
  folk(p, 5.4, 1.8, 0.85, T.STONE_L, { hood: T.WHITE });
}

/** Die Ställe und die Jungen von Gondor: ein Bote sattelt sein Pferd vor dem Tor. */
export function errandRider(p) {
  tufts(p, 0, 0.8, 7, 1.6);
  steed(p, 0.6, 0, 1, -1, T.BARK_D, {});
  folk(p, 4.4, 0.6, 1, T.TOWER_D, { hood: T.STONE_L });
  p.group(); line(p, 0, T.ROOF_R, [[3.6, -1.8], [5.6, -2.2]], 0.5, 0.3); // der rote Pfeil
  p.add(2, T.ROOF_RD, [[5.4, -2.7], [6.6, -2.4], [5.5, -1.7]]);
  folk(p, -5.2, 1, 0.66, T.BARK_L);
}

/** Der Setzling des Weißen Baumes im Geröll am Hang. */
export function sapling(p) {
  p.group(); shape(p, 0, T.SNOW, chaikin([[-4, 0.8], [-2.6, -1.4], [0, -1.8], [3, -1], [4.2, 0.8], [0, 1.6]], 2), 0.2);
  p.add(2, T.SNOW_S, chaikin([[1, -1.4], [3, -1], [4.2, 0.8], [1.6, 1.2]], 2));
  line(p, 3, T.INK, [[0, -0.6], [-0.1, -3.4], [0.2, -5]], 0.6, 0.3); line(p, 4, T.WHITE, [[0, -0.6], [-0.1, -3.4], [0.2, -5]], 0.3, 0.14);
  for (const [x, y] of [[-1.1, -3.6], [1, -4], [-0.6, -5], [0.9, -5.4], [0.2, -5.8], [-1.4, -4.4]]) shape(p, 5, T.LEAF_L, oval(x, y, 0.62, 0.36, 8), 0.12);
  p.add(7, T.WHITE, oval(0.3, -6.4, 0.3, 0.3, 7));
  rubble(p, -3.8, 1.2, 1.6, 4); rubble(p, 3.6, 1.4, 1.6, 3);
}

/** Ein Wilder Mann steht reglos zwischen den Stämmen und sieht zu. */
export function wose(p) {
  const tree = (x, y, h) => { p.group(); shape(p, 0, T.BARK_D, [[x - 0.7, y], [x - 0.4, y - h], [x + 0.4, y - h], [x + 0.7, y]], 0.16); shape(p, 2, T.LEAF_D, blob(x, y - h, 2.4, 1.9, 10, p.rng, 0.2), 0.2); };
  tree(-3.4, -1, 5); tree(3.2, -0.6, 4.4);
  p.group();
  shape(p, 0, T.BARK_L, [[-0.9, 0], [-1.1, -1.4], [-0.7, -2.4], [0.8, -2.4], [1.2, -1.4], [1, 0]], 0.18);
  shape(p, 2, T.MOSS, [[-1.2, -1.3], [1.3, -1.3], [1, -0.4], [0.3, -0.8], [-0.3, -0.3], [-1, -0.5]], 0.12);
  shape(p, 3, T.BARK_L, oval(0, -2.9, 0.72, 0.62, 9), 0.16);
  p.add(5, T.SHADOW, [[-0.56, -3.2], [0.56, -3.2], [0.46, -2.8], [-0.46, -2.8]]);
  line(p, 5, T.THATCH_D, [[-0.3, -2.5], [0, -1.9], [0.3, -2.5]], 0.3, 0.1);
  line(p, 5, T.BARK_D, [[1.4, 0], [1.6, -3.8]], 0.2);
  tufts(p, 0, 0.6, 4, 1);
}

/** Gollum kauert auf einem Stein und hält einen Fisch. */
export function gollumFish(p) {
  water(p, chaikin([[-5, 0], [-2, -1.6], [3, -1.4], [5, 0.6], [1, 2], [-3.6, 1.8]], 2), 0, 0.2, 4, 1.6);
  p.group(); shape(p, 0, T.ROCK_D, blob(-0.6, 0.4, 2.2, 1.1, 8, p.rng, 0.22), 0.2);
  p.group();
  shape(p, 0, T.STONE, chaikin([[-1.8, -0.4], [-1.6, -2.2], [-0.2, -2.8], [0.8, -1.8], [0.4, -0.4]], 2), 0.16);
  line(p, 2, T.STONE, [[-1.2, -0.6], [-2.2, -1.6], [-1.6, 0.2]], 0.34);
  shape(p, 3, T.STONE, oval(0.7, -2.9, 0.75, 0.68, 9), 0.14);
  p.add(5, T.SHADOW, [[0.6, -3.3], [1.4, -3.1], [1.3, -2.7], [0.6, -2.8]]);
  line(p, 4, T.STONE, [[0, -2], [1.2, -1.2], [2, -1.6]], 0.28);
  shape(p, 5, T.WATER_L, [[1.6, -1.7], [2.4, -2.2], [3.3, -1.6], [3.9, -2], [3.8, -1], [3.3, -1.4], [2.4, -0.9]], 0.12);
  
}

/** Pippin in der Tracht der Veste und der Junge Bergil sitzen auf der Mauer. */
export function guardAndBoy(p) {
  p.group(); shape(p, 0, T.WHITE, rect(-5.4, -2.6, 5.4, 0.8), 0.24); p.add(2, T.WHITE_D, rect(-5.4, -0.6, 5.4, 0.8));
  for (let x = -5.4; x < 5; x += 2.2) p.add(3, T.WHITE, rect(x, -3.4, x + 1.2, -2.6));
  for (let i = 1; i < 5; i++) line(p, 4, T.HATCH, [[-5.4 + i * 2.1, -2.4], [-5.4 + i * 2.1, 0.6]], 0.12);
  folk(p, -1.4, -2.8, 0.85, T.TOWER_D, { sit: true, hood: T.STONE_L });
  folk(p, 1.6, -2.8, 0.9, T.BARK_L, { sit: true, lean: -1 });
  p.group(); p.add(0, T.WHITE, oval(-1.4, -3.9, 0.22, 0.3, 6)); line(p, 0, T.BARK_D, [[-4.2, -2.4], [-4.2, -7.4]], 0.24); shape(p, 1, T.TOWER_D, [[-4.1, -7.4], [-1.8, -7], [-4.1, -5.6]], 0.14);
}
