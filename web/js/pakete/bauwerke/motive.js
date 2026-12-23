/** Neue Fassungen vorhandener Motive (REDRAW) des Pakets Bauwerke. */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { ROCK_OF, cliff, line, shape } from "../../hires_kit.js";

const SOOT = fx({ a: 0.5 });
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
  p.add(1, T.INK, [[2.2, B], [4.6, B], [4.8, -13.2], [6.4, -10.6], [6.2, -7.4], [8.6, -4], [6.8, -4.8], [5.2, -7.6], [5, -10.4], [3.2, -13]], SOOT);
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
  shape(p, 0, T.WHITE_D, wall, 0.4);
  p.add(2, T.STONE, [[-2.4, B], [-2.6, -35.8], [-2.5, -35.8], ...breach.slice(2)]);
  line(p, 3, T.WHITE, [[-5.15, B - 0.2], [-4.4, -31.2]], 0.36, 0.3); line(p, 3, T.INK, [[-2.4, B - 0.2], [-2.55, -35]], 0.16);
  for (const y of [-19.4, -21.8, -24.2, -26.6]) { line(p, 3, T.HATCH, [[-5.1, y], [-2.5, y]], 0.14); line(p, 3, T.HATCH, [[-2.4, y + 0.15], [y > -23 ? 1 : -0.6, y + 0.15]], 0.14); }
  line(p, 4, T.GOLD_D, [[-4.5, -29.4], [-4, -30.6], [-3.5, -29.4], [-3, -30.6], [-2.5, -29.4], [-2, -30.6]], 0.36); line(p, 4, T.INK, [[-4.7, -28.8], [-1.3, -28.8]], 0.2); // Winkelband
  for (const y of [-23, -18.4]) { p.add(4, T.STONE_L, [[-4.8, y + 0.3], [-4.8, y - 2.6], [-3.9, y - 3.6], [-3, y - 2.6], [-3, y + 0.3]]); p.add(5, T.INK, [[-4.45, y], [-4.45, y - 2.3], [-3.9, y - 3], [-3.35, y - 2.3], [-3.35, y]]); }
  line(p, 5, T.INK, [[-1.9, -30], [-1.5, -27.6], [-2.1, -25], [-1.2, -22.4], [-1.6, -20]], 0.26, 0.06); // Riss
  p.add(5, T.INK, [[1.7, -23.6], [1.4, -20.8], [3.2, -20.4], [3.6, B], [0.6, B], [0.2, -20]], SOOT); // verbrannter Stein
  p.group(); // Stufensockel, vom Schnee eingeweht
  shape(p, 0, T.STONE, [[-6.4, B + 1.2], [-6.1, B - 0.6], [3.8, B - 0.4], [4.6, B + 1.2]], 0.28); p.add(2, T.ROCK_D, [[-1, B + 1.2], [-1, B - 0.5], [3.8, B - 0.4], [4.6, B + 1.2]]);
  p.add(3, T.SNOW, chaikin([[-7.2, B + 1.9], [-6.2, B + 0.1], [-4.4, B + 0.5], [-2.2, B + 0.2], [-0.8, B + 1.4], [-3, B + 2.2]], 1));
}
