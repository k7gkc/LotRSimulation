/** Zeichnungen für das Weiße Gebirge, Anórien, Minas Tirith und Ithilien. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { cliff, domeRing, line, oval, path, rect, rubble, ROCK_OF, shape, smoke, soil, tufts, water } from "../../hires_kit.js";
import { blossoms, folk, log, mound, rider, steed, oldStone } from "./figures.js";

/** Der sitzende Steinkönig am Scheideweg: ein roher Block mit verschmiertem Auge statt des Hauptes, das am Weg liegt. */
export function crossroadsKing(p) {
  tufts(p, -1.5, 0.4, 8, 1.6);
  p.group(); // Stufensockel
  shape(p, 0, T.STONE, rect(-7, -1.2, 3.6, 0.5), 0.2); p.add(2, T.ROCK_D, rect(1.8, -1.2, 3.6, 0.5));
  shape(p, 2, T.STONE_L, rect(-6, -2.5, 2.6, -1.2), 0.18); p.add(4, T.STONE, rect(1.2, -2.5, 2.6, -1.2));
  line(p, 5, T.HATCH, [[-3.6, -1.2], [-3.3, -0.4], [-3.5, 0.3]], 0.14);
  for (const s of [[[-5.6, -0.2], [-5, -0.9], [-4.7, -0.3], [-4.1, -0.7]], [[-1.8, -0.6], [-1.2, -0.1], [-0.6, -0.8], [0, -0.3]]]) line(p, 6, T.ROOF_RD, s, 0.2, 0.1); // Geschmier der Orks
  p.group(); // hohe, schlichte Lehne aus dunklerem Stein, oben ausgebrochen
  shape(p, 0, T.ROCK_M, [[-5.3, -2.5], [-5.3, -11.6], [-4.4, -12.4], [-3.9, -11.4], [0.4, -11.2], [1, -12.2], [1.7, -10.8], [1.7, -2.5]], 0.18);
  p.add(2, T.ROCK_D, [[0.7, -11.4], [1.7, -10.8], [1.7, -2.5], [0.7, -2.5]]);
  line(p, 3, T.ROCK_D, [[-4.5, -11.2], [-4.2, -9.4], [-4.7, -8]], 0.16, 0.06);
  p.group(); // Seitenwangen des Sitzes
  for (const x of [-6.2, 1]) { shape(p, 0, T.STONE_L, [[x, -2.5], [x, -6.2], [x + 0.3, -6.8], [x + 1.3, -6.8], [x + 1.6, -6.2], [x + 1.6, -2.5]], 0.16); p.add(2, T.STONE, rect(x + 1, -6.5, x + 1.6, -2.5)); }
  p.group(); // Unterleib im Gewand, Knie vorn, Falten bis zu den Füßen
  const robe = [[-4.6, -5.9], [-3.6, -6.5], [-2.5, -5.9], [-1.8, -5.6], [-1.1, -5.9], [0, -6.5], [1, -5.9], [0.8, -4.2], [1.2, -2.5], [-0.3, -2.8], [-1.8, -2.4], [-3.3, -2.8], [-4.8, -2.5], [-4.4, -4.2]];
  shape(p, 0, T.STONE_L, robe, 0.2);
  p.add(2, T.STONE, [[0, -6.5], [1, -5.9], [0.8, -4.2], [1.2, -2.5], [0, -2.7], [0.1, -4.6]]);
  for (const f of [[[-3.6, -6], [-3.9, -4.4], [-4.2, -2.7]], [[-3.2, -5.4], [-3, -4], [-3.3, -2.9]], [[-1.8, -5.5], [-2.1, -4], [-1.8, -2.5]], [[-1.2, -5.2], [-1, -3.8], [-0.6, -2.8]], [[-0.1, -6], [0.3, -4.4], [0.2, -2.8]]]) line(p, 3, T.ROCK_D, f, 0.3, 0.1);
  for (const f of [[[-4.1, -5.6], [-4.4, -4], [-4.6, -2.7]], [[-2.5, -5.4], [-2.6, -4], [-2.5, -2.7]], [[-0.6, -5.6], [-0.4, -4.2], [-0.1, -2.9]]]) line(p, 3, T.WHITE_D, f, 0.18, 0.06);
  for (const x of [-3.1, -0.9]) p.add(4, T.ROCK_D, [[x - 0.6, -2.5], [x - 0.4, -3], [x + 0.4, -3], [x + 0.7, -2.5]]); // Füße
  p.group(); // Rumpf mit breiten Schultern, Mantel in langen Falten
  shape(p, 0, T.STONE_L, [[-3.2, -5.8], [-3.5, -8], [-4.5, -9.4], [-3.9, -10.5], [-2.5, -11.1], [-1.1, -11.1], [0.3, -10.5], [0.9, -9.4], [-0.1, -8], [-0.4, -5.8]], 0.2);
  p.add(2, T.STONE, [[-1, -11.1], [0.3, -10.5], [0.9, -9.4], [-0.1, -8], [-0.4, -5.8], [-1.4, -5.9], [-0.9, -8.6]]);
  for (const [f, w] of [[[[-2.6, -10.6], [-2.3, -8.6], [-2.5, -6]], 0.3], [[[-1.8, -10.8], [-1.5, -8.8], [-1.6, -6]], 0.26], [[[-3, -9.8], [-3, -8], [-2.9, -6.2]], 0.2]]) line(p, 3, T.ROCK_D, f, 0.08, w);
  line(p, 3, T.WHITE_D, [[-3.4, -10.2], [-2.2, -10.9], [-1.2, -10.9]], 0.22, 0.1);
  p.group(); // Ärmel fallen an den Seiten herab, die Hände schwer auf den Knien
  for (const s of [-1, 1]) {
    const m = -1.8, tone = s < 0 ? T.STONE_L : T.STONE;
    shape(p, 0, tone, chaikin([[m + s * 1.7, -10.3], [m + s * 2.7, -9.4], [m + s * 3, -7.4], [m + s * 2.3, -6.3], [m + s * 1.1, -6.4], [m + s * 1.9, -7.6], [m + s * 1.6, -9]], 1), 0.12);
    line(p, 2, T.ROCK_D, [[m + s * 2.4, -9], [m + s * 2.5, -7.6], [m + s * 2, -6.8]], 0.18, 0.06);
    const hx = m + s * 1.4;
    shape(p, 3, T.WHITE_D, [[hx - 0.6, -6.7], [hx + 0.6, -6.7], [hx + 0.65, -5.8], [hx - 0.65, -5.8]], 0.1);
    for (const d of [-0.25, 0.1, 0.42]) line(p, 5, T.HATCH, [[hx + d, -6.35], [hx + d, -5.7]], 0.1);
  }
  p.group(); // Halsbruch
  p.add(0, T.ROCK_D, [[-2.7, -10.8], [-2.3, -11.3], [-1.8, -11], [-1.3, -11.4], [-0.9, -10.8]]);
  p.group(); // der rohe Block: kantig, dunkel, schief aufgesetzt
  shape(p, 0, T.ROCK_M, [[-3.2, -11.2], [-3.5, -13], [-2.3, -14.1], [-0.4, -13.6], [0.1, -12], [-0.7, -10.9]], 0.24);
  p.add(2, T.ROCK_D, [[-0.4, -13.6], [0.1, -12], [-0.7, -10.9], [-1.1, -12.2], [-0.9, -13.4]]);
  p.add(2, T.ROCK_L, [[-3.5, -13], [-2.3, -14.1], [-0.9, -13.75], [-2.4, -13.1]]);
  p.add(3, T.ROOF_RD, [[-2.6, -12.4], [-2.1, -12.9], [-1.6, -12.6], [-0.9, -12.8], [-1.1, -12.2], [-1.6, -12.05], [-1.9, -11.7], [-2.4, -12]]); // hingeschmiertes Auge
  line(p, 4, T.ROOF_R, [[-2.9, -12.1], [-2.1, -12.45], [-1.2, -12.3], [-0.5, -12.7]], 0.22, 0.06);
  for (const [x, len] of [[-2.2, 1], [-1.45, 0.6]]) line(p, 4, T.ROOF_RD, [[x, -12.1], [x + 0.04, -12.1 + len]], 0.17, 0.05);
  p.group(); p.add(0, T.MOSS, blob(-5.4, -6.9, 0.8, 0.35, 8, p.rng, 0.3)); p.add(0, T.MOSS, blob(1.6, -2.7, 0.9, 0.35, 8, p.rng, 0.3)); p.add(0, T.MOSS, blob(-5.2, -11.6, 0.5, 0.7, 8, p.rng, 0.3));
  fallenHead(p, -11.4, 0.9, 1.75, -0.2); // am Straßenrand: die Straße selbst kommt aus der Karte
  oldStone(p, 6.4, 0.9, 1.05, -0.3);
}

/** Das abgeschlagene Haupt im Gras: Profil nach links, um die Stirn weiße Sterne und gelber Mauerpfeffer. */
function fallenHead(p, x, y, k, tilt) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const q = ([a, b]) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k], w = (pts) => pts.map(q);
  soil(p, x, y, 3.4 * k, 0.8 * k, T.HILL_D);
  p.group();
  shape(p, 0, T.WHITE_D, w([[0.1, -4.1], [-1.1, -3.9], [-1.75, -3.1], [-1.7, -2.45], [-2.45, -1.5], [-1.8, -1.35], [-1.95, -1.05], [-1.65, -0.9], [-1.95, -0.55], [-1.55, 0.2], [-0.5, 0.55], [0.3, 0], [0.8, 0.5], [1.8, 0.2], [2.3, -1], [2.15, -2.7], [1.35, -3.75]]), 0.28);
  p.add(2, T.ROCK_M, w([[1.35, -3.75], [2.15, -2.7], [2.3, -1], [1.8, 0.2], [0.8, 0.5], [0.3, -0.4], [0.9, -1.4], [0.6, -2.9]])); // Haar im Schatten
  p.add(3, T.ROCK_D, w([[-1.7, -2.55], [-0.5, -2.45], [-0.65, -1.9], [-1.65, -1.95]])); // Augenhöhle unter der Braue
  line(p, 4, T.INK, w([[-1.75, -2.6], [-1.1, -2.75], [-0.45, -2.5]]), 0.2, 0.08);
  line(p, 4, T.INK, w([[-1.75, -0.95], [-1.05, -0.85]]), 0.14, 0.06);
  line(p, 4, T.INK, w([[-0.45, -2.45], [-0.25, -1.6], [-0.8, -1.35]]), 0.12, 0.05); // Wange
  for (const h of [[[-1.6, -0.5], [-1, 0], [-0.9, 0.4]], [[-0.9, -0.55], [-0.4, -0.1], [-0.25, 0.25]], [[0.9, -2.8], [1.6, -1.8], [1.4, -0.6]], [[0.4, -2.6], [0.8, -1.6], [0.5, -0.5]]]) line(p, 4, T.HATCH, w(h), 0.14, 0.05);
  p.group(); // die Ranke
  const vine = [[-1.95, -2.85], [-0.9, -3.3], [0.2, -3.3], [1.2, -3.05], [2, -2.5]];
  line(p, 0, T.LEAF_D, w(vine), 0.3, 0.12);
  for (const [a, b] of vine) { p.add(1, T.LEAF_M, oval(...q([a - 0.25, b - 0.3]), 0.36 * k, 0.24 * k, 7)); p.add(1, T.MOSS, oval(...q([a + 0.35, b + 0.22]), 0.3 * k, 0.2 * k, 7)); }
  for (const [a, b] of [[-1.6, -3.15], [-0.4, -3.45], [0.8, -3.3], [1.85, -2.7]]) {
    const [cx, cy] = q([a, b]);
    for (let i = 0; i < 3; i++) { const r = 0.3 + (i * Math.PI) / 3; line(p, 2, T.WHITE, [[cx - Math.cos(r) * 0.34, cy - Math.sin(r) * 0.34], [cx + Math.cos(r) * 0.34, cy + Math.sin(r) * 0.34]], 0.14); }
  }
  for (const [a, b] of [[-0.9, -3.95], [-0.35, -4.1], [0.25, -4.05]]) p.add(3, T.GOLD, oval(...q([a, b]), 0.24 * k, 0.2 * k, 6));
  tufts(p, x, y + 0.5, 3.2 * k, 0.5);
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


export const flame = (p, x, y, k) => {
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
  p.group(); // der Widerschein der Brände, vor dem sich das Belagerungsgerät abhebt
  for (const [x, y, rx, ry, a] of [[0, -6, 17, 9, 0.4], [-13, -9, 6, 9, 0.5], [13, -10, 7, 9, 0.5], [0, -5, 11, 5.6, 0.55]]) p.add(0, T.LAVA, blob(x, y, rx, ry, 18, p.rng, 0.16), fx({ a, feather: 3.2 }));
  for (const [x, y, rx, ry] of [[-12, -1.6, 5, 1.6], [0, -1, 9, 1.8], [13, -2, 5, 1.6]]) p.add(1, T.LAVA_H, blob(x, y, rx, ry, 14, p.rng, 0.2), fx({ a: 0.6, feather: 1.4 }));
  const tower = (x, y, k) => {
    p.group();
    shape(p, 0, T.TOWER_M, [[x - 3.2 * k, y - 1], [x - 2 * k, y - 15 * k], [x + 2 * k, y - 15 * k], [x + 3.2 * k, y - 1]], 0.5);
    p.add(2, T.TOWER_D, [[x + 0.6 * k, y - 15 * k], [x + 2 * k, y - 15 * k], [x + 3.2 * k, y - 1], [x + 1.2 * k, y - 1]]);
    for (let i = 1; i < 5; i++) line(p, 3, T.INK, [[x - (3.2 - i * 0.24) * k, y - 1 - i * 2.8 * k], [x + (3.2 - i * 0.24) * k, y - 1 - i * 2.8 * k]], 0.3);
    line(p, 4, T.SAND, [[x - 3 * k, y - 1.2], [x - 1.9 * k, y - 14.8 * k]], 0.36, 0.2);
    for (let i = 1; i < 5; i++) p.add(4, T.LAVA_H, rect(x - 0.5 * k, y - i * 2.8 * k + 0.2, x + 0.1 * k, y - i * 2.8 * k + 1.1));
    shape(p, 3, T.BARK_D, rect(x - 2.6 * k, y - 17 * k, x + 2.6 * k, y - 15 * k), 0.34);
    line(p, 6, T.SAND, [[x - 2.6 * k, y - 17 * k], [x + 1 * k, y - 17 * k]], 0.3);
    for (let i = 0; i < 4; i++) p.add(5, T.TOWER_D, rect(x - 2.6 * k + i * 1.5 * k, y - 17.8 * k, x - 1.9 * k + i * 1.5 * k, y - 17 * k));
    wheel(p, x - 2.2 * k, y - 0.4, 1.2 * k); wheel(p, x + 2.2 * k, y - 0.4, 1.2 * k);
    flame(p, x + 0.6 * k, y - 17.6 * k, 0.9 * k);
  };
  tower(13, -3.6, 0.82); tower(-14.6, -2.4, 0.7);
  p.group(); // Gestell mit Dach, darunter hängt der Rammbock
  for (const x of [-7.6, 0, 7.6]) { line(p, 0, T.INK, [[x, -8.4], [x + 0.4, -0.8]], 1.1); line(p, 1, T.BARK_D, [[x, -8.4], [x + 0.4, -0.8]], 0.7); line(p, 2, T.SAND_D, [[x - 0.26, -8.2], [x + 0.14, -1]], 0.18); }
  line(p, 3, T.INK, [[-6, -8], [-5.4, -4.8]], 0.26); line(p, 3, T.INK, [[4.6, -8], [4, -4.8]], 0.26);
  p.group(); shape(p, 0, T.TOWER_M, [[-9.6, -7.8], [-6.6, -11.2], [6.6, -11.2], [9.6, -7.8]], 0.45);
  p.add(2, T.TOWER_D, [[1, -11.2], [6.6, -11.2], [9.6, -7.8], [2.4, -7.8]]);
  line(p, 3, T.SAND, [[-9.3, -8], [-6.5, -11.1], [6, -11.1]], 0.36, 0.2);
  p.group(); // der Bock, Wolfskopf voran nach Westen
  shape(p, 0, T.ROCK_D, [[-9, -5.4], [9.4, -5.4], [10, -4.2], [9.4, -3], [-9, -3]], 0.45);
  line(p, 2, T.ROCK_L, [[-8.8, -5.1], [9.3, -5.1]], 0.4);
  for (const x of [-5, 0, 5]) p.add(3, T.INK, rect(x, -5.4, x + 0.6, -3));
  const head = [[-8.6, -5.8], [-10.6, -6.6], [-11, -5.4], [-13.6, -4.8], [-13.8, -4], [-12, -3.9], [-13.2, -2.8], [-12.4, -2.2], [-10, -2.8], [-8.6, -2.6]];
  p.group(); shape(p, 0, T.TOWER_D, head, 0.5);
  line(p, 2, T.LAVA_H, [[-10.6, -6.4], [-11, -5.3], [-13.5, -4.7]], 0.34, 0.2); line(p, 2, T.LAVA, [[-13, -2.8], [-12.3, -2.2], [-10, -2.8]], 0.34, 0.2);
  p.add(4, T.LAVA_H, oval(-11.2, -4.8, 0.55, 0.38, 7)); flame(p, -12.8, -3.2, 1.15); flame(p, -11.4, -3, 0.7);
  for (const x of [-7, -2.6, 2.2, 6.6]) wheel(p, x, -0.5, 1.5);
  for (const [x, y, k] of [[-19, 1.6, 1.9], [18.4, 2.2, 1.6], [6.8, -12.6, 0.8]]) { flame(p, x, y, k); smoke(p, x, y - 3.8, 0.8 * k); }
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

/** Elendils Grab: ein niedriger grüner Hügel voll weißer Sterne, davor ein schwarzer Stein. */
export function halifirien(p) {
  mound(p, 0, 1.6, 11.5, 5.4, T.HILL_L);
  p.group();
  for (let i = 0; i < 9; i++) { // verwitterte Stufen den Hang hinauf
    const y = 1.6 - i * 0.42, x = 7.4 - i * 0.55 + Math.sin(i * 1.3) * 0.5;
    line(p, 0, T.STONE, [[x - 1, y], [x + 0.6, y - 0.1]], 0.34);
  }
  mound(p, -0.6, -2.2, 5.2, 3, T.GRASS);
  p.group(); for (let i = 0; i < 46; i++) { const a = p.rng() * Math.PI, r = Math.sqrt(p.rng()); p.add(0, i % 9 ? T.WHITE : T.MOSS, oval(-0.6 + Math.cos(a) * r * 4.6, -2.2 - Math.sin(a) * r * 2.6, 0.2, 0.17, 6)); }
  p.group(); p.add(0, T.SHADOW, oval(0.2, -1.4, 1.8, 0.45, 12));
  shape(p, 1, T.TOWER_M, [[-1.3, -1.4], [-1.1, -4.2], [-0.2, -5], [0.9, -4.4], [1.2, -1.4]], 0.18);
  p.add(3, T.TOWER_D, [[0.3, -4.7], [0.9, -4.4], [1.2, -1.4], [0.4, -1.4]]);
  for (const [x, s] of [[-0.6, 1], [0, -1], [0.55, 1]]) line(p, 4, T.STONE_L, [[x - 0.14, -3.6], [x, -3.1 - s * 0.3], [x + 0.16, -3.6 + s * 0.15]], 0.09);
  tufts(p, 0, 1, 9, 2.4);
}

/** Brunnenhof der Veste: der dürre Weiße Baum am Wasser, zwei Wächter in Schwarz. Steht im Stadtbild (places.js). */
export function courtTree(p, x, y) {
  p.group(); shape(p, 0, T.TOWER_M, [[x - 2.3, y], [x - 2.3, y - 3.4], [x - 1.4, y - 4.8], [x, y - 5.3], [x + 1.4, y - 4.8], [x + 2.3, y - 3.4], [x + 2.3, y]], 0.12); // dunkle Nische, damit der helle Baum vor dem Turm steht
  p.group(); shape(p, 0, T.STONE_L, oval(x, y, 2.3, 0.6, 16), 0.14); p.add(2, T.WATER, oval(x, y, 1.6, 0.36, 14));
  p.group();
  const branch = (pts, w0, w1) => { const at = pts.map(([a, b]) => [x + a, y + b]); line(p, 0, T.INK, at, w0 + 0.3, w1 + 0.22); line(p, 1, T.WHITE, at, w0, w1); };
  branch([[0, 0], [-0.1, -1.6], [0.1, -2.7]], 0.6, 0.34);
  for (const pts of [[[0, -1.9], [-0.9, -2.7], [-1.7, -2.8]], [[0, -2.4], [-0.6, -3.5], [-0.7, -4.3]], [[0, -2.5], [0.8, -3.3], [0.9, -4.2]], [[0, -1.8], [1, -2.3], [1.8, -2.3]], [[0.1, -2.7], [0.2, -4], [0.4, -4.7]]]) branch(pts, 0.18, 0.05);
  for (const a of [-2.9, 2.9]) folk(p, x + a, y + 0.5, 0.6, T.TOWER_D, { spear: 4.6, hood: T.STONE_L });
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

/** Der verbotene Weiher am Fuß des Falls von Henneth Annûn: schwarzes Wasser, der Mond darin, zwei Schützen in den Felsen. */
export function forbiddenPool(p) {
  water(p, chaikin([[-2.4, -6.6], [-0.4, -6.4], [0.6, -4.2], [3.6, -3.4], [7.6, -1.4], [6.4, 1.6], [1, 2.8], [-5, 2.2], [-7.8, -0.2], [-4.8, -2.8], [-1.6, -3.8]], 2), 0, 0, 7, 2.6);
  p.group(); p.add(0, T.WHITE, oval(1.6, 0.2, 1.1, 0.5, 14)); for (const d of [0.9, 1.5]) line(p, 1, T.WHITE, [[0.8, d], [2.4, d]], 0.16, 0.05); // Mond im Wasser
  for (const [x, y, w, h] of [[-7.6, 0.4, 2.2, 1.5], [7.8, -0.6, 2, 1.6], [-4.4, 2.6, 1.6, 0.9], [5.4, 2.4, 1.4, 0.8]]) { p.group(); shape(p, 0, T.ROCK_M, blob(x, y - 0.5, w, h, 9, p.rng, 0.2), 0.16); p.add(2, T.ROCK_D, blob(x + 0.5, y - 0.2, w * 0.55, h * 0.55, 7, p.rng, 0.2)); }
  folk(p, -8, -1.4, 0.75, T.PINE_D, { hood: T.PINE_M, sit: true }); folk(p, 8.2, -2.2, 0.75, T.MOSS, { hood: T.PINE_M, sit: true });
  for (const [x, s] of [[-7.2, 1], [7.4, -1]]) { p.group(); line(p, 0, T.BARK_D, chaikin([[x, -4], [x + s * 0.9, -2.9], [x, -1.8]], 2, false), 0.18); line(p, 1, T.STONE_L, [[x, -4], [x, -1.8]], 0.05); }
  tufts(p, 0, 2.6, 8, 1);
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
  soil(p, 0, 0.2, 9.4, 3, T.SAND); // heller Grund, damit die grünen Mäntel sich abheben
  bush(-3.6, -2.6, 2.2, T.LEAF_D); bush(2.4, -3, 2, T.LEAF_D);
  for (const [x, y] of [[-4.6, 0], [0, -0.6], [4.4, 0.4]]) {
    folk(p, x, y, 1.12, T.PINE_D, { hood: T.PINE_M, lean: 1 });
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

/** Eulen an der Flussfeste: eine hockt als Umriss auf der geborstenen Mauer, die andere streicht lautlos ab. */
export function owlNest(p) {
  p.group(); // Mauerrest mit ausgebrochenen Zinnen
  shape(p, 0, T.WHITE_D, [[-3, 0.8], [-2.8, -4.6], [-2.2, -4.4], [-2.2, -5.8], [0.2, -5.8], [0.1, -4.4], [1.5, -4.8], [1.5, -6.6], [2.6, -7.2], [3, -5.9], [4.2, -6.2], [4.8, 0.8]], 0.14);
  p.add(2, T.STONE, [[3, -5.9], [4.2, -6.2], [4.8, 0.8], [3.2, 0.8]]);
  for (let i = 1; i < 5; i++) for (let j = 0; j < 4; j++) line(p, 3, T.HATCH, [[-2.3 + j * 1.6 + (i % 2) * 0.7, -i * 1.05], [-1.4 + j * 1.6 + (i % 2) * 0.7, -i * 1.05]], 0.1);
  p.add(4, T.INK, [[0.9, -1.8], [0.9, -3.2], [1.25, -3.7], [1.6, -3.2], [1.6, -1.8]]); // Scharte
  p.group(); // die erste Eule: dunkler Umriss mit Federohren, Schwanz über der Kante
  shape(p, 0, T.BARK_D, [[-1.45, -5.6], [-1.85, -6.4], [-1.85, -7.1], [-1.55, -7.6], [-1.75, -8.35], [-1.2, -7.95], [-0.8, -8], [-0.3, -8.35], [-0.35, -7.6], [-0.1, -7.1], [-0.15, -6.4], [-0.55, -5.6], [-0.7, -4.8], [-1.05, -4.7], [-1.15, -5.55]], 0.1);
  line(p, 3, T.BARK_L, [[-1.65, -6.2], [-1.68, -7], [-1.4, -7.55]], 0.16, 0.07); // Lichtkante
  line(p, 3, T.BARK, [[-0.45, -6.9], [-0.65, -5.9]], 0.14, 0.05); // angelegter Flügel
  // die zweite im Flug, schräg von vorn: breiter Kopf mit Schleier, runde Schwingen, Fänge
  const fly = (pts) => pts.map(([a, b]) => [-5.6 + a, -8.6 + b]);
  const wing = [[-0.7, -0.2], [-1.6, -1.7], [-2.9, -2.2], [-3.9, -1.8], [-4.1, -1.2], [-3.6, -1.15], [-3.9, -0.6], [-3.3, -0.55], [-3.4, 0], [-2.6, -0.1], [-1.7, 0.35], [-0.6, 0.8]];
  p.group(); for (const s of [1, -1]) {
    shape(p, 0, s < 0 ? T.BARK_L : T.BARK, fly(chaikin(wing.map(([a, b]) => [-s * a, b - (s > 0 ? 0.25 : 0)]), 1)), 0.14);
    for (const [a, b, c, d] of [[-3.3, -1.45, -1.3, -0.5], [-3, -0.85, -1.2, -0.05], [-2.4, -0.35, -1.1, 0.35]]) line(p, 2, T.BARK_D, fly([[-s * a, b], [-s * c, d]]), 0.16, 0.06); // Schwungfedern
  }
  p.group(); shape(p, 0, T.BARK, fly(chaikin([[-0.8, 0], [0.8, 0], [0.55, 1.5], [0.7, 2.1], [-0.7, 2.1], [-0.55, 1.5]], 1)), 0.12); // Leib und Schwanz
  for (const d of [-0.35, 0.35]) { line(p, 3, T.THATCH, fly([[d, 1.4], [d * 1.3, 2.35]]), 0.2, 0.14); } // Fänge
  p.group(); shape(p, 0, T.BARK_L, fly(chaikin([[-1.25, -1], [-0.8, -1.55], [0, -1.35], [0.8, -1.55], [1.25, -1], [1.1, 0], [0.4, 0.5], [-0.4, 0.5], [-1.1, 0]], 1)), 0.16); // breiter Kopf
  for (const s of [-1, 1]) p.add(2, T.SAND, fly(oval(s * 0.48, -0.55, 0.56, 0.66, 14))); // Schleier in zwei Hälften
  p.add(3, T.BARK_D, fly([[-0.17, -0.65], [0.17, -0.65], [0, -0.02]])); // Schnabel
  for (const s of [-1, 1]) line(p, 3, T.BARK_D, fly([[0, -0.75], [s * 0.45, -1.02], [s * 0.85, -0.85]]), 0.2, 0.08); // Brauenfedern
  p.group(); for (let i = 0; i < 16; i++) p.add(0, i % 2 ? T.LEAF_D : T.MOSS, oval(-2.9 + p.rng() * 1.2 + i * 0.03, 0.6 - (i / 16) * 3.6 - p.rng() * 0.7, 0.42, 0.34, 6));
  oldStone(p, 5.8, 1, 0.8, -0.4);
  rubble(p, -4.4, 1.4, 1.4, 4);
}

/** Baldors Gebeine: ein Gerippe im Kettenhemd kniet vor der Steintür im Berg, die Finger noch im Spalt. */
export function baldor(p) {
  cliff(p, [[-7.6, 0.6], [-7.2, -3.6], [-5.8, -4.6], [-5.6, -7.8], [-3.8, -8], [-2.2, -10.8], [-0.4, -9.8], [1.4, -11.4], [3.4, -9], [4.8, -9.2], [5.8, -5.8], [7.4, -4.4], [7.8, 0.6]], 1.6, ROCK_OF.rock);
  p.group(); // tiefe Laibung, darin die Tür
  shape(p, 0, T.INK, [[-2.3, 0.3], [-2.3, -6.6], [-1.6, -7.4], [2.6, -7.4], [3.3, -6.6], [3.3, 0.3]], 0.16);
  shape(p, 2, T.STONE, [[-1.6, 0.2], [-1.6, -6.3], [2.7, -6.3], [2.7, 0.2]], 0.12);
  p.add(4, T.ROCK_M, [[1.7, -6.3], [2.7, -6.3], [2.7, 0.2], [1.7, 0.2]]);
  line(p, 5, T.INK, [[0.55, -6.3], [0.5, -3.8], [0.62, -2], [0.55, 0.2]], 0.2); // der Spalt
  for (const y of [-5.2, -1.2]) line(p, 5, T.HATCH, [[-1.4, y], [2.5, y]], 0.12);
  p.group(); shape(p, 0, T.STONE_L, [[-2.7, -7.2], [-2.4, -8.1], [3.4, -8.1], [3.7, -7.2]], 0.14); // Sturz
  p.group(); for (const k of [[[0.9, -5.4], [1.3, -4.4]], [[1.2, -5.5], [1.6, -4.6]], [[0.9, -3.3], [1.5, -2.6]], [[1.3, -3.5], [1.8, -2.9]]]) line(p, 0, T.WHITE, k, 0.11, 0.04); // Kratzspuren
  p.group();
  soil(p, -1, 0.9, 5.6, 1.1, T.HATCH);
  const bone = (pts, w = 0.34) => { line(p, 0, T.INK, pts, w + 0.24, w * 0.8 + 0.2); line(p, 1, T.WHITE_D, pts, w, w * 0.8); };
  const hand = (x, y) => { for (const [a, b] of [[0.95, -0.75], [1.15, -0.2], [1.05, 0.35]]) bone([[x, y], [x + a * 0.55, y + b * 0.5 - 0.15], [x + a, y + b]], 0.14); };
  p.group(); bone([[-2.9, -0.8], [-4.6, 0.2]], 0.36); bone([[-4.6, 0.2], [-5.6, 1.1]], 0.26); // abgewandtes Bein, nach hinten gestreckt
  p.group(); bone([[-2.8, -0.8], [-1, 0.9]], 0.56); bone([[-1, 0.9], [-4, 1.4]], 0.4); bone([[-4, 1.4], [-4.7, 1.7]], 0.2); // Knie am Boden
  p.group(); p.add(0, T.WHITE_D, oval(-1, 0.9, 0.42, 0.38, 8)); p.add(1, T.WHITE_D, oval(-2.8, -0.8, 0.5, 0.45, 8));
  p.group(); // der höher gereckte Arm
  bone([[-1.7, -3.7], [-0.6, -3.9]], 0.4); bone([[-0.6, -3.9], [-0.5, -5.6]], 0.3); hand(-0.5, -5.6);
  p.group(); // Kettenhemd über dem Rumpf, unten zerfetzt
  const mail = [[-2.3, -4.3], [-1.3, -4], [-1.2, -2.9], [-2, -1.6], [-1.9, -0.2], [-2.4, 0.3], [-2.7, -0.3], [-3.2, 0.4], [-3.5, -0.2], [-4, 0.2], [-3.9, -1], [-3.3, -2.8]];
  shape(p, 0, T.ROCK_M, mail, 0.18);
  p.add(2, T.ROCK_D, [[-2.3, -4.3], [-3.3, -2.8], [-3.9, -1], [-4, 0.2], [-3.3, 0], [-2.9, -2.4]]);
  for (let r = 0; r < 8; r++) for (let i = 0; i < 5; i++) {
    const x = -3.45 + i * 0.44 + r * 0.14 + (r % 2) * 0.2, y = -0.3 - r * 0.46;
    if (x > -3.9 + r * 0.2 && x < -1.55 + r * 0.02) line(p, 3, T.STONE_L, [[x - 0.14, y], [x, y + 0.12], [x + 0.14, y]], 0.08);
  }
  line(p, 4, T.GOLD_D, [[-3.6, -0.8], [-2, -1.4]], 0.34);
  p.group(); for (const d of [0, 0.55, 1.1]) bone([[-2.1 - d * 0.1, -2.8 + d], [-1.3, -2.5 + d], [-1.1, -2 + d]], 0.13); // Rippen im Riss
  const kopf = (pts) => pts.map(([x, y]) => [-1.5 + (x + 1.15) * 1.14, -4.9 + (y + 4.7) * 1.14]);
  p.group(); // Schädel im Halbprofil, zum Spalt gewandt
  shape(p, 0, T.WHITE_D, kopf([[-1.68, -4.7], [-1.45, -5.15], [-0.95, -5.2], [-0.68, -4.85], [-0.72, -4.45], [-0.86, -4.32], [-0.84, -4.05], [-1.2, -3.96], [-1.36, -4.24], [-1.64, -4.34]]), 0.12);
  p.add(2, T.ROCK_M, kopf([[-1.55, -5], [-0.7, -4.9], [-0.72, -4.48], [-1.05, -4.52], [-1.5, -4.5]])); // Schatten des Helms
  line(p, 3, T.INK, kopf([[-1.02, -4.7], [-0.78, -4.62]]), 0.17, 0.08);
  line(p, 3, T.HATCH, kopf([[-1.14, -4.16], [-0.86, -4.2]]), 0.09);
  p.group(); // der vergoldete Helm, matt geworden: Kuppe mit Spitze, Nacken- und Wangenschutz
  shape(p, 0, T.GOLD_D, kopf([[-1.95, -4.2], [-1.84, -5.15], [-1.48, -5.62], [-1.22, -6.05], [-0.98, -5.62], [-0.64, -5.2], [-0.56, -4.92], [-1.3, -4.92], [-1.28, -4.45], [-1.52, -4.4], [-1.66, -4.14]]), 0.13);
  line(p, 2, T.GOLD, kopf([[-1.72, -5.05], [-1.42, -5.45], [-1.22, -5.9]]), 0.13, 0.05);
  line(p, 3, T.INK, kopf([[-1.82, -5], [-1.2, -5.1], [-0.6, -4.98]]), 0.09);
  line(p, 4, T.GOLD_D, kopf([[-0.74, -4.94], [-0.66, -4.52]]), 0.16, 0.08); // Nasenbügel
  p.group(); // der nähere Arm
  bone([[-2, -3.5], [-0.8, -2.5]], 0.42); bone([[-0.8, -2.5], [-0.3, -3.6]], 0.32); hand(-0.3, -3.6);
  p.group(); // das schartige Schwert, abgebrochen an der Schwelle
  shape(p, 0, T.STONE_L, [[1.4, 1.1], [3, 0.95], [3.2, 1.2], [3.5, 0.85], [4.4, 0.75], [4.2, 1.05], [4.6, 1.3], [1.5, 1.5]], 0.1);
  line(p, 2, T.ROCK_D, [[1.6, 1.3], [4, 1]], 0.1);
  line(p, 3, T.GOLD_D, [[1.35, 0.7], [1.45, 1.9]], 0.3); line(p, 3, T.BARK_D, [[1.3, 1.3], [0.3, 1.4]], 0.34);
  p.add(4, T.GOLD, oval(0.2, 1.4, 0.24, 0.24, 6));
  shape(p, 0, T.STONE_L, [[4.9, 1.6], [5.7, 1.2], [6.4, 1.5], [5.8, 1.9]], 0.1);
  rubble(p, 5.6, 0.7, 1.8, 6); rubble(p, -6.2, 1.3, 1.4, 4);
}

/** Der Heilergarten im sechsten Ring: Beete an der Mauer, ein Bäumchen, eine Heilerin. Steht im Stadtbild (places.js). */
export function healGarden(p, x, y) {
  p.group(); shape(p, 0, T.EARTH, [[x - 2.3, y], [x - 1.9, y - 1.1], [x + 1.9, y - 1.1], [x + 2.3, y]], 0.14);
  p.group();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) p.add(0, [T.LEAF_M, T.LEAF_L][(r + i) % 2], oval(x - 1.6 + i * 0.66 + r * 0.2, y - 0.85 + r * 0.55, 0.3, 0.24, 7));
  p.add(1, T.GOLD, oval(x - 0.9, y - 0.5, 0.14, 0.12, 6)); p.add(1, T.WHITE, oval(x + 0.5, y - 0.9, 0.14, 0.12, 6));
  p.group(); line(p, 0, T.BARK_D, [[x + 2, y - 0.6], [x + 2, y - 1.6]], 0.2); shape(p, 1, T.LEAF_D, oval(x + 2, y - 2, 0.6, 0.7, 10), 0.1);
  folk(p, x - 1.9, y - 0.1, 0.5, T.WHITE, { hood: T.WHITE_D });
}

/** Die Ställe und die Jungen von Gondor: ein Bote sattelt sein Pferd vor dem Tor. */
export function errandRider(p) {
  tufts(p, 0, 0.8, 7, 1.6);
  steed(p, 0.6, 0, 1, -1, T.WHITE_D, { mane: T.STONE, leg: T.STONE_L }); // ein Schimmel hebt sich auch nachts ab
  folk(p, 4.4, 0.6, 1, T.STONE_L, { hood: T.WHITE_D });
  p.group(); line(p, 0, T.ROOF_R, [[3.6, -1.8], [5.6, -2.2]], 0.5, 0.3); // der rote Pfeil
  p.add(2, T.ROOF_RD, [[5.4, -2.7], [6.6, -2.4], [5.5, -1.7]]);
  folk(p, -5.2, 1, 0.66, T.BARK_L);
}

/** Das Reis: ein dünner heller Stamm in einer Felsnische, ringsum Schneereste. */
export function sapling(p) {
  const ridge = [[-6.4, 1], [-4.8, -0.3], [-3.7, -0.9], [-3, -2.4], [-2.1, -3], [-1.6, -4.3], [-0.5, -4.7], [0.7, -4.4], [1.6, -5.1], [2.7, -4.3], [3.2, -3], [4.5, -2.3], [5, -1], [6.2, 0.9]];
  p.group(); // ein Grat des Berges, sein Fuß läuft ins Gelände aus
  shape(p, 0, T.ROCK_M, [...ridge, [4.2, 1.3], [1.4, 0.8], [-1.6, 1.3], [-4.4, 0.8]], 0.08);
  p.add(2, T.ROCK_D, [[1.6, -5.1], [2.7, -4.3], [3.2, -3], [4.5, -2.3], [5, -1], [6.2, 0.9], [4.2, 1.3], [3.4, -0.4], [2.6, -0.9], [2.4, -2.5], [1.4, -3.5]]);
  p.add(2, T.ROCK_L, [[-1.6, -4.3], [-0.5, -4.7], [0.7, -4.4], [-0.6, -3.9], [-1.5, -2.9], [-2.1, -3]]);
  for (const [pts, w] of [[[[-4.2, -0.1], [-2.8, -0.9], [-1.7, -0.6], [-0.9, -1.1]], 0.13], [[[1.1, -0.5], [2.3, -1.3], [3, -0.9]], 0.13], [[[-2.2, -2.1], [-1.4, -2.2], [-0.8, -2.8]], 0.11], [[[2.4, -1.7], [3.4, -1.3], [3.9, -0.4]], 0.11]]) line(p, 3, T.HATCH, pts, w, 0.03);
  p.group(); // Schnee nur in Rinnen und auf schmalen Absätzen
  for (const pts of [[[-1.6, -4.3], [-0.5, -4.7], [0.7, -4.4], [0.2, -4], [-0.3, -4.2], [-0.9, -3.4], [-1, -4]], [[1.6, -5.1], [2.7, -4.3], [2.9, -3.6], [2.3, -4], [2.4, -3], [1.6, -4.1]], [[-3, -2.4], [-2.1, -3], [-2.5, -2], [-3.4, -1.2]], [[3.2, -3], [4.5, -2.3], [4.1, -1.9], [4.6, -1.2], [3.7, -1.9]]]) p.add(0, T.SNOW, pts);
  for (const [x, y, rx, ry] of [[-3.8, 0.7, 1.4, 0.28], [-1.2, 0.9, 0.9, 0.22], [1.3, 0.5, 1.6, 0.3], [4.3, 0.8, 1, 0.2]]) p.add(1, T.SNOW, blob(x, y, rx, ry, 11, p.rng, 0.35));
  tufts(p, 0, 1.3, 6, 0.6);
  p.group();
  const twig = (pts, w0, w1) => { line(p, 0, T.INK, pts, w0 + 0.2, w1 + 0.14); line(p, 1, T.WHITE, pts, w0 * 1.3, w1 * 1.3); };
  twig(chaikin([[0, 0.6], [-0.25, -1.4], [0.15, -3], [-0.05, -4.6], [0.1, -6]], 2, false), 0.34, 0.1);
  for (const pts of [[[-0.15, -1.8], [-1.1, -2.6], [-1.5, -3.5]], [[0.05, -2.7], [1.1, -3.4], [1.7, -4.3]], [[0.05, -3.9], [-0.8, -4.6], [-1.05, -5.5]], [[-0.02, -4.7], [0.8, -5.3], [1, -6.1]]]) twig(pts, 0.16, 0.05);
  p.group(); // schmale Blätter, silbrig an der Unterseite
  for (const [x, y] of [[-1.5, -3.5], [1.7, -4.3], [-1.05, -5.5], [1, -6.1], [0.1, -6]]) for (let i = 0; i < 6; i++) {
    const a = p.rng() * Math.PI * 2, r = 0.25 + p.rng() * 0.45, lx = x + Math.cos(a) * r, ly = y + Math.sin(a) * r * 0.7;
    line(p, i % 2, [T.LEAF_D, T.LEAF_M][i % 2], [[lx, ly], [lx + Math.cos(a) * 0.5, ly + Math.sin(a) * 0.3 + 0.12]], 0.22, 0.04);
  }
  for (const [x, y] of [[0.15, -6.55], [-0.2, -6.3], [0.42, -6.25], [0.1, -6.15]]) p.add(3, T.SNOW, oval(x, y, 0.2, 0.18, 7));
}

/** Ein Drúadan, halb hinter einem Stamm: gedrungen, breit, nur mit Gras gegürtet. */
export function wose(p) {
  soil(p, 0, 0.4, 6, 1.7, T.HILL_D);
  p.group(); for (let i = 0; i < 14; i++) p.add(0, i % 2 ? T.PINE_D : T.LEAF_D, blob(-3.4 + p.rng() * 5.4, -5.6 + p.rng() * 4.4, 1.1 + p.rng(), 0.9 + p.rng() * 0.7, 9, p.rng, 0.3));
  p.group(); // der Mann, leicht geduckt, lugt nach links
  for (const [x, d] of [[-0.7, -0.5], [0.8, 0.45]]) line(p, 0, T.SAND_D, [[x * 0.7, -2.3], [x + d, -1.3], [x + d * 0.6, 0.1]], 0.75, 0.4);
  shape(p, 1, T.SAND, chaikin([[-1.35, -4.3], [-0.6, -4.9], [0.8, -4.8], [1.5, -4], [1, -2.9], [0.9, -2.1], [-0.85, -2.1], [-0.95, -3]], 1), 0.16);
  p.add(3, T.SHADOW, chaikin([[0.3, -4.8], [1.5, -4], [1, -2.9], [0.9, -2.1], [0.2, -2.2], [0.6, -3.6]], 1));
  line(p, 4, T.INK, [[-1.25, -4.1], [-2.1, -3], [-1.95, -1.9]], 0.6, 0.34); line(p, 5, T.SAND, [[-1.25, -4.1], [-2.1, -3], [-1.95, -1.9]], 0.38, 0.16);
  p.group(); // Grasschurz
  for (let i = 0; i < 17; i++) { const x = -0.95 + i * 0.115; line(p, 0, i % 3 ? T.THATCH_D : T.MOSS, [[x, -2.5], [x + (p.rng() - 0.5) * 0.5, -1.1 - p.rng() * 0.5]], 0.22, 0.05); }
  p.group(); // flacher Kopf, schwere Braue, dünner Kinnbart
  shape(p, 0, T.SAND, [[-1.05, -5.35], [-0.8, -5.9], [0, -6.02], [0.45, -5.7], [0.5, -5.05], [0.15, -4.62], [-0.55, -4.62], [-0.85, -4.9], [-1.15, -5.05]], 0.12);
  p.add(2, T.BARK_D, [[-1.05, -5.4], [0.2, -5.5], [0.15, -5.24], [-0.98, -5.14]]);
  p.add(2, T.BARK_D, chaikin([[-0.5, -6], [0.45, -5.9], [0.62, -5.1], [0.35, -4.9], [0.2, -5.6]], 1));
  for (const x of [-0.7, -0.45, -0.2]) line(p, 3, T.BARK_D, [[x, -4.68], [x - 0.1, -4.2]], 0.1, 0.03);
  p.group(); // Stamm davor, die Finger greifen um die Rinde
  shape(p, 0, T.BARK_D, [[0.9, 0.5], [1.4, -2], [1.25, -5], [1.5, -8.6], [3, -8.8], [2.85, -5.4], [3.05, -2.4], [3.8, 0.5]], 0.16);
  for (const x of [1.75, 2.3]) line(p, 2, T.BARK, [[x, -8], [x - 0.15, -4], [x + 0.2, -0.4]], 0.18, 0.1);
  for (const y of [-3.9, -3.55, -3.2]) line(p, 3, T.SAND, [[1.9, y], [1.15, y + 0.1]], 0.24, 0.16);
  p.group(); for (let i = 0; i < 16; i++) p.add(0, [T.LEAF_D, T.PINE_M, T.LEAF_M][i % 3], blob(-0.6 + p.rng() * 6.4, -9.2 + p.rng() * 2.4, 1.1 + p.rng(), 0.7 + p.rng() * 0.6, 9, p.rng, 0.35));
  p.group(); for (let i = 0; i < 18; i++) { const x = -3.4 + i * 0.38; line(p, 0, i % 2 ? T.LEAF_D : T.MOSS, [[x, 0.7], [x + (p.rng() - 0.5) * 0.7, -0.1 - p.rng() * 0.8]], 0.18, 0.04); }
}

/** Gollum am Wasser: dürr, Knie höher als der Rücken, ein Fisch in den langen Fingern. */
export function gollumFish(p) {
  water(p, chaikin([[-5, 0], [-2, -1.4], [3, -1.2], [5, 0.8], [1.6, 2.6], [-3.6, 2.2]], 2), 0, 0.4, 4, 1.8, 0.14);
  p.group(); shape(p, 0, T.STONE_L, chaikin([[-3, 1.2], [-2.6, -0.2], [-0.8, -0.8], [1, -0.4], [1.8, 1], [0, 1.6]], 1), 0.24); p.add(2, T.STONE, [[-1, 1.5], [1.7, 0.9], [1, -0.3], [0.2, 0.6]]);
  const limb = (l, pts, w0, w1) => { line(p, l, T.INK, pts, w0 + 0.42, w1 + 0.34); line(p, l + 1, T.ROCK_D, pts, w0, w1); };
  p.group(); limb(0, [[-1.3, -1.5], [-0.1, -2.9], [-0.5, -0.8]], 0.36, 0.16); // abgewandtes Bein
  p.group(); // Rücken: hoch gekrümmt, die Rippen zeichnen sich ab
  shape(p, 0, T.ROCK_D, chaikin([[-1.9, -1], [-2.1, -2], [-1.4, -3], [-0.2, -3.45], [0.7, -3.05], [0.5, -2.5], [-0.4, -2.5], [-0.9, -1.7], [-1.1, -0.9]], 1), 0.28);
  p.add(2, T.ROCK_M, chaikin([[-1.9, -2.1], [-1.3, -2.95], [-0.2, -3.3], [0.4, -3.05], [-0.6, -2.9], [-1.4, -2.3]], 1));
  for (let i = 0; i < 3; i++) line(p, 3, T.INK, [[-1.2 + i * 0.4, -3.05 - i * 0.1], [-0.9 + i * 0.4, -2.5 - i * 0.05]], 0.11);
  p.group(); limb(0, [[-1.6, -1.4], [-0.5, -3.3], [-1.1, -0.5]], 0.48, 0.2); for (const d of [0.55, 0.8, 1]) line(p, 3, T.INK, [[-1.1, -0.5], [-1.1 + d, -0.35 + d * 0.15]], 0.18, 0.07);
  p.group(); // Kopf: lang gezogen, wenige Strähnen, spitzes Kinn
  shape(p, 0, T.ROCK_M, [[0.45, -3.55], [0.7, -4.15], [1.25, -4.28], [1.75, -3.95], [1.82, -3.6], [2.05, -3.42], [1.78, -3.3], [1.86, -2.95], [1.5, -2.72], [1.05, -2.92], [0.6, -3]], 0.26);
  p.add(2, T.ROCK_D, [[0.45, -3.55], [0.6, -3], [1.05, -2.92], [1.2, -3.3], [0.8, -3.75]]);
  line(p, 3, T.INK, [[1.34, -3.68], [1.72, -3.6]], 0.14); line(p, 3, T.INK, [[1.45, -3.08], [1.82, -3.12]], 0.09);
  shape(p, 3, T.ROCK_M, [[0.78, -3.55], [0.34, -3.95], [0.66, -3.3]], 0.12);
  for (const [x, y] of [[0.3, -4.5], [0.55, -4.75], [1.05, -4.8]]) line(p, 4, T.INK, chaikin([[1, -4.2], [(x + 1) / 2, y + 0.2], [x, y + 0.1]], 1, false), 0.11, 0.04);
  p.group(); // Arme greifen nach vorn zum Fisch
  limb(0, [[-0.1, -2.9], [0.9, -1.7], [2.3, -2.3]], 0.32, 0.14);
  for (const d of [-0.2, 0.05, 0.3]) line(p, 3, T.INK, [[2.25, -2.3], [2.75, -2.3 + d]], 0.15, 0.07);
  p.group(); shape(p, 0, T.WHITE, [[2.1, -2.5], [2.8, -2.9], [3.5, -2.6], [3.9, -2.95], [3.85, -2.2], [3.5, -2.35], [2.8, -2.05]], 0.2); line(p, 2, T.STONE, [[2.4, -2.6], [3.3, -2.6]], 0.12);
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
