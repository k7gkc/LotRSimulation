/** Neue Fassungen vorhandener Motive (REDRAW) des Pakets Bauwerke. */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { ROCK_OF, cliff, line, nature, oval, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { buildMassif } from "../../hires_mountains.js";
import { between, scene } from "../../areas/mordor/bau.js";
import { placed, prints, tube } from "../../areas/mordor/wesen.js";

const SCAR = fx({ a: 0.28 }), GLIMMER = fx({ soft: true, a: 0.5 }), AURA = fx({ soft: true, a: 0.32 }), THIN = fx({ a: 0.6 }), LANE = fx({ soft: true, a: 0.8 });
/** Behauener Block mit heller Oberseite, a: Drehung. */
function ashlar(p, l, x, y, s, a) {
  const c = Math.cos(a) * s, d = Math.sin(a) * s, at = (u, v) => [x + u * c - v * d, y + u * d + v * c];
  shape(p, l, T.STONE, [at(-1, -0.5), at(0.8, -0.5), at(1.2, -0.1), at(1.2, 0.7), at(-0.6, 0.7), at(-1, 0.3)], 0.2);
  p.add(l + 2, T.WHITE_D, [at(-1, -0.5), at(0.8, -0.5), at(1.2, -0.1), at(-0.6, -0.1)]); p.add(l + 2, T.ROCK_D, [at(-1, -0.5), at(-0.6, -0.1), at(-0.6, 0.7), at(-1, 0.3)]);
}

/** Durins Turm auf dem Silbergipfel: Die Westwand steht noch, die Ostseite ist mit dem halben Gipfel ausgebrochen. */
export function durinsTower(p) {
  const B = -17; // Höhe des Gipfels
  cliff(p, [[-16, 2], [-13.4, -2.6], [-11, -4.4], [-10, -9.4], [-7.6, -11], [-6.8, -15.6], [-5.2, B], [4.8, B], [5.6, -14], [7.4, -12.6], [8.4, -7.6], [11.4, -5], [13, -1.8], [16, 2]], 1.4, ROCK_OF.rock);
  p.group(); // Schnee auf den Absätzen links, rechts hat ihn der Sturz weggerissen
  for (const c of [
    [[-6.9, -15.2], [-5.3, B], [-1, B], [-1.4, -15], [-2.2, -13.2], [-3, -14.8], [-4, -11.8], [-5, -14], [-6, -12.4]],
    [[-10, -9], [-7.7, -10.9], [-6, -11.2], [-5.4, -9], [-6.2, -7], [-7, -8.6], [-8, -5.8], [-8.8, -7.6]],
    [[-13.2, -2.4], [-11, -4.3], [-9.2, -4.8], [-8.8, -3], [-9.8, -1.2], [-10.8, -2.6], [-11.6, -0.8]],
  ]) { p.add(0, T.SNOW, c); p.add(1, T.SNOW_S, c.slice(2).map(([x, y], i) => (i % 2 ? [x, y] : [x - 0.5, y - 0.5]))); }
  // Sturzbahn: aufgerissener Fels vom Turmfuß bis ins Tal, darin Blöcke aus der Mauer
  p.group();
  p.add(0, T.ROCK_D, [[1.6, B], [4.9, B], [5.8, -13.8], [7.8, -12], [8.2, -7.6], [11.2, -4.6], [12.6, -0.4], [6.8, 0], [7.2, -4], [4.6, -7], [5, -10], [2.6, -12.4]]);
  p.add(1, T.INK, [[2.2, B], [4.6, B], [4.8, -13.2], [6.4, -10.6], [6.2, -7.4], [8.6, -4], [6.8, -4.8], [5.2, -7.6], [5, -10.4], [3.2, -13]], SCAR);
  for (const [x, y, s, a] of [[5.2, -11.6, 0.8, 0.5], [7, -7.6, 0.9, -0.4], [9.4, -3.6, 1.2, 0.7], [7.4, -1.6, 1, -0.2], [11.2, 0.4, 1.4, 0.3], [8.4, 1.2, 0.9, 1], [13.8, 1.4, 0.8, -0.3]]) ashlar(p, 2, x, y, s, a);

  // Innenseite der Rückwand mit dem Rest der Wendeltreppe
  p.group();
  shape(p, 0, T.ROCK_D, [[-3.6, B], [-3.4, -31], [-1.2, -32], [0.4, -29.4], [1.8, -29], [2.4, -25.8], [3.8, -25], [3.8, -22], [4.6, -21], [4.6, B]], 0.3);
  p.add(2, T.TOWER_M, [[-0.6, B], [-0.6, -31], [0.4, -29.4], [1.8, -29], [2.4, -25.8], [3.2, -25.4], [2.6, B]]);
  for (let i = 0; i < 8; i++) { const f = i / 7, x = lerp(3.7, 0, f), y = lerp(-18.2, -28, f); p.add(3, T.STONE_L, [[x - 1, y], [x + 0.9, y - 0.1], [x + 0.8, y + 0.45], [x - 0.9, y + 0.5]]); p.add(3, T.INK, [[x - 0.9, y + 0.5], [x + 0.8, y + 0.45], [x + 0.6, y + 0.95], [x - 0.8, y + 0.95]]); }
  // Außenwand: kantig, mit Winkelband, zum Bruch hin in Quadern ausgezackt
  p.group();
  const breach = [[-3.6, -36.2], [-2.5, -35.8], [-2.7, -33.6], [-1.5, -33.2], [-1.8, -30.6], [-0.6, -30.2], [-0.9, -27.4], [0.5, -27], [0.2, -24], [1.7, -23.6], [1.4, -20.8], [3.2, -20.4], [3.6, B]];
  const wall = [[-5.4, B], [-4.6, -31.4], [-5.5, -31.8], [-5.5, -34], [-4.9, -34.2], [-4.7, -35.4], ...breach];
  shape(p, 0, T.WHITE, wall, 0.4);
  p.add(2, T.STONE_L, [[-2.4, B], [-2.6, -35.8], [-2.5, -35.8], ...breach.slice(2)]);
  line(p, 6, T.SNOW, breach, 0.62, 0.5); // frische Bruchkante, das Hellste am Turm
  line(p, 3, T.INK, [[-2.4, B - 0.2], [-2.55, -35]], 0.16);
  for (const y of [-19.4, -21.8, -24.2, -26.6]) { line(p, 3, T.HATCH, [[-5.1, y], [-2.5, y]], 0.14); line(p, 3, T.HATCH, [[-2.4, y + 0.15], [y > -23 ? 1 : -0.6, y + 0.15]], 0.14); }
  line(p, 4, T.GOLD_D, [[-4.5, -29.4], [-4, -30.6], [-3.5, -29.4], [-3, -30.6], [-2.5, -29.4], [-2, -30.6]], 0.36); line(p, 4, T.INK, [[-4.7, -28.8], [-1.3, -28.8]], 0.2); // Winkelband
  for (const y of [-23, -18.4]) { p.add(4, T.STONE_L, [[-4.8, y + 0.3], [-4.8, y - 2.6], [-3.9, y - 3.6], [-3, y - 2.6], [-3, y + 0.3]]); p.add(5, T.INK, [[-4.45, y], [-4.45, y - 2.3], [-3.9, y - 3], [-3.35, y - 2.3], [-3.35, y]]); }
  line(p, 5, T.INK, [[-1.9, -30], [-1.5, -27.6], [-2.1, -25], [-1.2, -22.4], [-1.6, -20]], 0.26, 0.06); // Riss
  p.add(5, T.INK, [[1.7, -23.6], [1.4, -20.8], [3.2, -20.4], [3.6, B], [1.8, B], [0.9, -20]], SCAR); // verbrannter Stein
  p.group(); // Stufensockel, vom Schnee eingeweht
  shape(p, 0, T.STONE, [[-6.4, B + 1.2], [-6.1, B - 0.6], [3.8, B - 0.4], [4.6, B + 1.2]], 0.28); p.add(2, T.ROCK_D, [[-1, B + 1.2], [-1, B - 0.5], [3.8, B - 0.4], [4.6, B + 1.2]]);
  p.add(3, T.SNOW, chaikin([[-7.2, B + 1.9], [-6.2, B + 0.1], [-4.4, B + 0.5], [-2.2, B + 0.2], [-0.8, B + 1.4], [-3, B + 2.2]], 1));
}

/** Durins Stein: kantige Säule auf zwei Stufen, schräg gesplittert. Das Kopfstück liegt daneben im Gras. */
export function durinsStone(p) {
  p.group(); p.add(0, T.SHADOW, [[-3, 0.6], [3.4, 0.9], [7.4, 0.2], [6, -0.7], [2, -0.6]], THIN);
  shape(p, 1, T.STONE, [[-3.7, 1], [-3.4, -0.1], [3.5, -0.1], [3.9, 1]], 0.26); p.add(3, T.STONE_L, [[-3.4, -0.1], [-2.6, -0.6], [2.7, -0.6], [3.5, -0.1]]); p.add(3, T.ROCK_D, [[1.2, 1], [1.2, -0.1], [3.5, -0.1], [3.9, 1]]);
  p.group(); shape(p, 0, T.STONE, [[-2.8, -0.2], [-2.6, -1.2], [2.6, -1.2], [2.9, -0.2]], 0.24); p.add(2, T.ROCK_D, [[1, -0.2], [1, -1.2], [2.6, -1.2], [2.9, -0.2]]);
  // Schaft: drei Seiten im Licht, Halblicht und Schatten, oben schräg weggesplittert
  p.group();
  const top = [[-1.9, -9.2], [-1.5, -10.9], [-1.1, -10.1], [-0.7, -12.2], [-0.2, -10.3], [0.3, -10.8], [0.8, -8.6], [1.2, -8.9], [1.8, -6.9]];
  shape(p, 0, T.STONE_L, [[-2.1, -1.2], ...top, [2.1, -1.2]], 0.42);
  p.add(2, T.WHITE, [[-2.1, -1.2], ...top.slice(0, 3), [-0.85, -11.2], [-0.9, -1.2]]); p.add(2, T.STONE, [[1, -1.2], [0.85, -8.6], [1.2, -8.9], [1.8, -6.9], [2.1, -1.2]]);
  line(p, 3, T.INK, [[-0.9, -1.2], [-0.85, -10.4]], 0.14); line(p, 3, T.INK, [[1, -1.2], [0.85, -8.5]], 0.14);
  line(p, 5, T.SNOW, top.slice(0, 6), 0.4, 0.2); // frische Splitterkante
  line(p, 4, T.INK, [[0.2, -10.4], [-0.3, -8.6], [0.5, -7], [0.1, -5.4], [0.7, -3.9]], 0.34, 0.06); // Riss
  for (const [y, e] of [[-2.1, 1.98], [-6.7, 1.7]]) line(p, 3, T.ROCK_D, [[-1.95, y], [e, y]], 0.2); // Ringband
  for (let i = 0; i < 4; i++) { const y = -3.1 - i * 1.25; line(p, 4, T.INK, [[-0.55, y], [-0.55, y - 0.8]], 0.13, 0.1); line(p, 4, T.INK, i % 2 ? [[-0.55, y - 0.8], [-0.1, y - 0.45]] : [[-0.55, y - 0.45], [-0.15, y - 0.75]], 0.12, 0.05); } // verwitterte Runen
  for (const [x, a, b] of [[-1.6, -8, -4.4], [1.5, -6.4, -3]]) line(p, 4, T.HATCH, [[x, a], [x + 0.1, b]], 0.3, 0.05); // Regenspuren
  p.add(5, T.MOSS, [[-2.1, -1.2], [-2, -3.2], [-1.6, -2.2], [-1.2, -2.9], [-0.9, -1.2]]);
  // Kopfstück mit Krone, im Fallen zerbrochen
  p.group(); p.add(0, T.SHADOW, oval(-6, 2.3, 3, 0.5, 12), THIN);
  shape(p, 0, T.STONE, [[-4.3, 0.2], [-3.7, 1.1], [-4.2, 2.3], [-7.4, 2.2], [-7.9, 1], [-7.2, -0.1]], 0.3); p.add(2, T.WHITE_D, [[-4.3, 0.2], [-4, 0.75], [-7.7, 0.6], [-7.2, -0.1]]); p.add(2, T.ROCK_D, [[-3.8, 1.5], [-4.2, 2.3], [-7.4, 2.2], [-7.7, 1.5]]);
  shape(p, 3, T.STONE_L, [[-7, -0.7], [-6.2, -0.6], [-6.4, 2.6], [-7.3, 2.6], [-8.1, 1]], 0.24); p.add(5, T.ROCK_D, [[-7.7, 1.7], [-6.35, 1.6], [-6.4, 2.6], [-7.3, 2.6]]);
  rubble(p, -2.6, 2.1, 1.8, 5); tufts(p, -2, 1.9, 6.4, 0.9);
}

/** Felswand des Passes: links im Schatten, rechts im Licht. Tusche nur an der Kante zur Kerbe, außen geht sie in den Berg über. */
function passWall(p, dx, pts, edge, tone, planes) {
  const at = (c) => c.map(([x, y]) => [x + dx, y]);
  const foot = fx({ foot: { y: 4, len: 4 } });
  p.group(); p.add(0, tone, at(pts), foot); for (const [t, c] of planes) p.add(1, t, at(c), foot);
  line(p, 2, T.INK, at(pts.slice(...edge)), 0.5, 0.14);
}

/** Tarlangs Hals: eine Kerbe zwischen zwei Bergen. Die helle Straße steigt in Kehren hinauf und verschwindet im Durchbruch. */
export function tarlangNeck(p) {
  const hill = (px, baseY, hw, H, form = "chalk") => { p.group(); buildMassif(p, 0, { form }, { px, baseY, hw, H, rough: 1 }, p.rng); };
  hill(-17.6, -0.6, 5.6, 9); hill(17.6, 0, 5, 7.6); // Schultern, damit die Kerbe im Gebirge liegt
  hill(-13, 0.8, 9.6, 20); hill(13.4, 1, 9, 17.5);
  // Sattel: flacher Rücken, davor der Hang, auf dem die Straße liegt
  p.group();
  const floor = [[-6, -6.4], [-3.4, -5.9], [0, -5.5], [3.4, -5.8], [6, -6.4], [8.4, 0], [9.6, 3.4], [2, 4.6], [-6, 4.2], [-9.4, 2.4], [-8, -1]];
  p.add(0, T.HILL_M, floor, fx({ foot: { y: 4.6, len: 5 } })); p.add(1, T.HILL_L, [[-6, -6.4], [-3.4, -5.9], [0, -5.5], [2, -5.6], [-1, -2], [-5, 1], [-7.6, -1]], fx({ a: 0.7 }));
  line(p, 2, T.INK, floor.slice(0, 5), 0.3);
  passWall(p, -0.9, [[-11.4, -14.6], [-9.6, -16.4], [-8.2, -13.8], [-7.4, -11.4], [-6, -10.2], [-5.4, -7.4], [-3.9, -5.4], [-4.5, -2.8], [-5.8, -0.6], [-6.2, 1.8], [-8.6, 3.6], [-10.4, 2], [-13, 3]], [1, 11], T.ROCK_D, [[T.ROCK_M, [[-11.4, -14.6], [-9.6, -16.4], [-9, -11.6], [-9.6, -6.4], [-9, -1.4], [-10.4, 2], [-13, 3]]], [T.MORD_M, [[-6, -10.2], [-5.4, -7.4], [-3.9, -5.4], [-4.5, -2.8], [-5.8, -0.6], [-6.2, 1.8], [-6.8, -2], [-6, -5]]], [T.ROCK_L, [[-10.6, -13.6], [-9.7, -15.8], [-9.6, -11.4], [-10.6, -7]]]]);
  passWall(p, 0.9, [[13, 3.2], [10.4, 2.4], [8.6, 4], [6.6, 2], [6.2, -0.4], [4.7, -2.8], [4.2, -5.4], [5.6, -7.2], [6, -9.4], [7.6, -10.8], [8.4, -13], [10, -14.2], [12, -11.4], [13.4, -4]], [2, 12], T.ROCK_L, [[T.ROCK_M, [[13, 3.2], [10.4, 2.4], [8.6, 4], [8.2, -1.6], [7.4, -5], [8.4, -9], [10, -14.2], [12, -11.4], [13.4, -4]]], [T.ROCK_D, [[13, 3.2], [11.4, 2.4], [10.2, -3], [10.4, -8.6], [10, -14.2], [12, -11.4], [13.4, -4]]]]);
  p.group(); for (const c of [[[-10.8, -14.6], [-9.6, -16.4], [-8.2, -13.8], [-8.8, -14.2], [-9.4, -12.6], [-10, -14]].map(([x, y]) => [x - 0.9, y]), [[8.6, -13], [10, -14.2], [11.6, -11.8], [10.4, -12.4], [9.8, -10.8], [9.2, -12.4]].map(([x, y]) => [x + 0.9, y])]) p.add(0, T.SNOW, c);
  for (const [a, b] of [[[-8.3, -10.6], [-7.9, -4]], [[7.5, -8.6], [7.9, -2.4]], [[-9.3, -5], [-8.9, 1.4]], [[6.5, -6.4], [6.9, -2]]]) line(p, 1, T.INK, [a, b], 0.26, 0.05);
  p.group(); // Matten am Fuß der Wände, damit sie aus dem Hang wachsen
  const turf = fx({ foot: { y: 4.4, len: 3.6 } });
  p.add(0, T.HILL_M, [[-14.6, 2.6], [-12.8, 0.4], [-11.6, 1.4], [-10.4, -0.4], [-9.4, 1.2], [-8.2, 0.2], [-7.2, 1.4], [-5.6, 0.6], [-4.4, 4.4], [-13, 4.4]], turf); p.add(0, T.HILL_M, [[5.4, 4.4], [6.4, 0.8], [7.8, 1.6], [9, 0.2], [10.2, 1.4], [11.6, 0], [12.6, 1.2], [14.2, 0.6], [15, 2.8], [13.4, 4.4]], turf);
  // Straße: hell und gleich breit, vom Durchbruch bis auf die Straße der Karte
  p.group();
  const road = chaikin([[0.2, -5.7], [1.4, -4.4], [-1.6, -2.8], [-1.8, -1.6], [2.6, -0.2], [3.4, 1.4], [4.6, 3.6], [9, 8]], 2, false);
  line(p, 0, T.INK, road.slice(0, -5), 1.9, 2, THIN); line(p, 1, T.SAND, road, 1.5, 1.5);
  for (const [x, y] of [[-3, -1.2], [1.2, 0.4], [2, 2.6]]) line(p, 2, T.STONE, [[x - 0.7, y], [x + 0.9, y + 0.5]], 0.5, 0.3); // Stützmauern der Kehren
  // Zwei Wegpfeiler Gondors auf dem Sattel, der rechte gekippt
  for (const [x, y, h, t] of [[-2.7, -4.7, 4.2, 0], [3.4, -4.8, 3.2, 0.9]]) { p.group(); shape(p, 0, T.WHITE_D, [[x - 0.6, y], [x - 0.45 + t, y - h], [x + 0.45 + t, y - h], [x + 0.6, y]], 0.24); p.add(2, T.STONE, [[x + 0.1, y], [x + 0.1 + t, y - h], [x + 0.45 + t, y - h], [x + 0.6, y]]); if (!t) shape(p, 2, T.WHITE_D, [[x - 0.8, y - h], [x - 0.7, y - h - 0.6], [x + 0.7, y - h - 0.6], [x + 0.8, y - h]], 0.2); }
  // Säumer mit Packpferd auf dem Weg hinauf
  const horse = placed(5.4, 4.6, 0.2, -1), man = placed(3.1, 2.4, 0.24, -1);
  p.group(); p.add(0, T.SHADOW, oval(5.8, 4.7, 1.8, 0.3, 10));
  for (const l of [[[-4, -6, 2], [-4.6, 0, 0.9]], [[-3, -6, 1.8], [-2.6, 0, 0.9]], [[3, -6, 1.8], [2.4, 0, 0.9]], [[4, -6, 1.8], [5, 0, 0.9]]]) p.add(1, T.BARK_D, horse(tube(l, 0)));
  shape(p, 2, T.BARK, horse(chaikin([[-5, -5], [-5, -9], [3, -9], [5.4, -13], [8.6, -13], [9.2, -11.4], [7, -10.8], [5.4, -6], [2, -5]], 1)), 0.14); shape(p, 4, T.STONE_L, horse([[-3.4, -5.4], [-3.6, -11], [2, -11.4], [2.4, -5.8]]), 0.14);
  p.group(); shape(p, 0, T.TOWER_M, man(chaikin([[-2, 0], [-1.8, -5], [-0.6, -8.6], [0.8, -10.6], [2, -9.4], [1.8, -5], [2.2, 0]], 1)), 0.14); line(p, 2, T.BARK_L, man([[3.6, 0], [2.6, -11]]), 0.16);
  nature(p, "tree_pine_4", -10.6, 3.2, 2, 4.4); nature(p, "tree_pine_4", -12.6, 3.8, 1.7, 3.6); nature(p, "tree_pine_4", 13.6, 4, 1.9, 4);
  rubble(p, -7, 3.2, 1.8, 6); rubble(p, 9.2, 3.8, 2, 6);
}

/** Kelch der Morgulblume: verdrehter Schlund mit nach außen gerollten, spitzen Blättern. a: Neigung */
function calyx(p, x, y, r, a, crushed) {
  const c = Math.cos(a) * r, d = Math.sin(a) * r, at = (pts) => pts.map(([u, v]) => [x + u * c - v * d, y + u * d + v * c]);
  p.group(); if (!crushed) p.add(0, T.GHOST, oval(x + d, y - c, r * 2, r * 1.8, 14), AURA);
  shape(p, 1, crushed ? T.STONE : T.GHOST_D, at(chaikin([[-0.8, -1.4], [-0.75, -2.5], [-0.3, -3.1], [0, -2.3], [0.4, -3.2], [0.85, -2.4], [0.8, -1.4], [0, -1]], 1)), 0.1); // hintere Blätter
  p.add(3, T.GHOST, at(oval(0, -1.8, 0.62, 0.5, 12))); // fahles Licht aus dem Schlund
  // Kelch wie eine Lilie: schmaler Hals, bauchig, die Spitzen eben nach außen gebogen
  shape(p, 4, crushed ? T.STONE_L : T.WHITE_D, at(chaikin([[-0.16, 0.3], [-0.7, -0.4], [-0.95, -1.3], [-1.1, -2], [-1.6, -2.7], [-0.75, -2.35], [-0.35, -1.6], [0, -2.25], [0.35, -1.6], [0.75, -2.35], [1.6, -2.7], [1.1, -2], [0.95, -1.3], [0.7, -0.4], [0.16, 0.3]], 1)), 0.13);
  p.add(6, crushed ? T.ROCK_D : T.GHOST_D, at(chaikin([[0.1, 0.2], [0.2, -0.8], [0.45, -1.6], [0.85, -2.1], [0.9, -1.3], [0.65, -0.45]], 1))); for (const u of [-0.55, -0.15]) line(p, 6, T.GHOST_D, at([[u * 0.3, 0], [u, -0.7], [u * 1.3, -1.6]]), 0.12, 0.04); // Schattenseite, Adern
}

/** Morgulblumen beiderseits der Schneise. Hinten und vorn stehen sie hoch, in der Mitte liegen sie im Dreck. */
export function morgulFlowers(p) {
  soil(p, 0, 0.8, 8.6, 3.4, T.TOWER_D);
  p.group(); p.add(0, T.GHOST_D, oval(-2.6, -1.2, 5, 1.5, 16), GLIMMER); p.add(0, T.GHOST_D, oval(3.2, 3, 5, 1.6, 16), GLIMMER);
  p.add(1, T.MORD_D, chaikin([[-9, 3], [-4.6, 1], [0.6, 0.4], [5.6, -1.2], [9, -2], [8.6, 0], [4.4, 1.2], [0, 2.4], [-4, 3.2], [-8.4, 4.8]], 2), LANE); // Schneise
  prints(p, [[-8.4, 3.8], [-3.6, 2], [1, 1.3], [8.4, -1]], 1.3, 0.5, T.INK); prints(p, [[-6, 3.6], [-1, 2.2], [4, 0.7]], 1.3, 0.45, T.INK);
  const stand = (x, y, h, r, a) => { // Stiel, zwei Blätter, Kelch
    const tx = x + a * h * 0.7, ty = y - h;
    p.group(); line(p, 0, T.PINE_D, chaikin([[x, y], [x - a * 0.8, y - h * 0.55], [tx, ty]], 2, false), 0.34, 0.22);
    p.add(0, T.PINE_M, chaikin([[x, y], [x - 1.3, y - 1], [x - 1.9, y - 0.5], [x - 1, y - 0.3]], 1)); p.add(0, T.PINE_M, chaikin([[x, y], [x + 1, y - 1.5], [x + 1.7, y - 1.5], [x + 0.7, y - 0.4]], 1));
    calyx(p, tx, ty, r, a, false);
  };
  const lie = (x, y, r, a) => { p.group(); line(p, 0, T.PINE_D, chaikin([[x - 2 * r, y + 0.5], [x - r, y - 0.1], [x, y]], 1, false), 0.3, 0.2); calyx(p, x, y, r, a, true); };
  scene([
    ...[[-6.6, 0.6, 1.5, 0.85, -0.2], [-3.6, -0.2, 2.1, 1, 0.08], [-0.6, -0.7, 1.5, 0.85, -0.1], [2.8, -1.2, 1.8, 0.95, 0.16], [-1.8, 4.2, 1.6, 0.95, -0.16], [2, 3.5, 2.2, 1.1, 0.1], [5.8, 2.4, 1.7, 0.9, 0.22]].map(([x, y, h, r, a]) => [y, () => stand(x + between(p, -0.2, 0.2), y, h, r, a)]), // niedrig: Darüber fließt der Bach
    ...[[-5, 2.7, 0.9, 1.5], [0.2, 1.4, 0.85, 1.8], [7.4, -0.4, 0.8, 1.4]].map(([x, y, r, a]) => [y, () => lie(x, y, r, a)]),
  ]);
}
