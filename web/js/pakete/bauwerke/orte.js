/** Benannte Orte des Pakets Bauwerke. Koordinaten und Licht: siehe hires_places.js. */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { DARK_ROCK, cliff, line, oval, shape, soil } from "../../hires_kit.js";
import { orc, ruts, tube } from "../../areas/mordor/wesen.js";

const HAZE = fx({ soft: true, a: 0.6 }), DIM = fx({ soft: true, a: 0.35 }), FIRE = fx({ soft: true, a: 0.5 }), RUST = fx({ a: 0.6 });

/** Eisenzahn: dicker Fuß, zur Spitze gekrümmt. Die helle Kante links trägt ihn vor dunklem Grund. */
function fang(p, l, x, y, h, bend, w) {
  const at = (f, k) => [x + bend * f * f, y - h * f, w * k];
  shape(p, l, T.TOWER_M, tube([at(0, 1), at(0.4, 0.86), at(0.75, 0.52), at(1, 0.06)], 1), 0.2);
  line(p, l + 2, T.STONE_L, [[x - w * 0.34, y - 0.1], [x - w * 0.28 + bend * 0.16, y - h * 0.4], [x - w * 0.1 + bend * 0.6, y - h * 0.78], [x + bend * 0.98, y - h * 0.97]], w * 0.2, 0.05);
}

/** Warte aus altem Stein, die sich nach innen neigt. Oben sitzt ein eiserner Kranz der Orks. */
function jawTower(p, x, y, w, h, s, slits) {
  const at = (pts) => pts.map(([a, b]) => [x + s * (a * w + b * b * w * 0.42), y - b * h]);
  p.group();
  const edge = [[-0.62, 0], [-0.46, 0.3], [-0.4, 0.62], [-0.38, 0.84]], other = [[0.38, 0.84], [0.4, 0.62], [0.46, 0.3], [0.62, 0]];
  const lit = s > 0 ? edge : other, dim = s > 0 ? other : edge, mid = [[0.1 * s, 0], [0.06 * s, 0.4], [0.04 * s, 0.84]];
  shape(p, 0, T.ROCK_D, at([...edge, ...other]), 0.3);
  p.add(2, T.TOWER_M, at(s > 0 ? [...mid, ...dim] : [...dim, ...mid.slice().reverse()]));
  line(p, 3, T.STONE_L, at(lit), 0.3, 0.22);
  for (const f of [0.13, 0.27, 0.42, 0.56, 0.7]) { // Lagerfugen, dazwischen versetzte Stöße
    line(p, 3, T.HATCH, at([[-0.52, f], [0.52, f]]), 0.13);
    for (const u of [-0.3, -0.05, 0.22]) if (p.rng() < 0.7) line(p, 3, T.HATCH, at([[u + p.rng() * 0.12, f], [u + p.rng() * 0.12, f + 0.12]]), 0.1);
  }
  for (const [u, f] of slits) { const [cx, cy] = at([[u, f]])[0]; p.add(4, T.INK, [[cx - 0.36, cy], [cx - 0.3, cy - 1.7], [cx + 0.3, cy - 1.7], [cx + 0.36, cy]]); p.add(5, T.LAVA, [[cx - 0.14, cy - 0.2], [cx - 0.1, cy - 1.4], [cx + 0.14, cy - 1.4], [cx + 0.16, cy - 0.2]]); }
  p.group(); // Kranz: Balken, Blechschürze, Haken
  shape(p, 0, T.TOWER_M, at([[-0.4, 0.8], [-0.62, 0.88], [-0.6, 0.99], [0.6, 0.99], [0.62, 0.88], [0.4, 0.8]]), 0.24);
  line(p, 2, T.STONE, at([[-0.6, 0.985], [0.6, 0.985]]), 0.24);
  p.add(2, T.EARTH, at([[-0.2, 0.97], [0, 0.97], [-0.06, 0.86]]), RUST); p.add(2, T.EARTH, at([[0.3, 0.97], [0.44, 0.97], [0.4, 0.88]]), RUST);
  for (const [u, k, b] of [[-0.44, 0.2, 0.2], [0.04, 0.16, 0.3], [0.5, 0.32, 0.6]]) { const [cx, cy] = at([[u, 0.97]])[0]; fang(p, 3, cx, cy, h * k, s * b * w * 0.62, w * 0.26); }
}

/** Isenmünde: zwei Gebirgsarme mit alten Warten, dazwischen ein Wall mit Zähnen aus Eisen, davor der Graben mit der einen Brücke. */
export function carachAngren(p) {
  p.group(); p.add(0, T.ASH, chaikin(oval(1, -8, 15, 7, 14), 1), HAZE); p.add(1, T.STONE, chaikin(oval(1, -8, 10, 4, 12), 1), DIM); // Rauch aus Udûn hinter dem Wall
  p.group(); for (const [x, y, rx, ry] of [[-3.6, -11, 2.2, 3.4], [-2.4, -15.4, 2.8, 3.2], [-0.4, -19.4, 3.8, 2.6], [5.4, -11.6, 1.8, 3], [6.6, -15.4, 2.6, 2.6]]) p.add(0, T.ASH, chaikin(oval(x, y, rx, ry, 9), 1), DIM); // Rauchfahnen, vom Wind nach Osten gezogen
  soil(p, 1, 4, 19, 4.6, T.MORD_D);
  jawTower(p, -12.2, -6.4, 5, 12, 1, [[-0.1, 0.24], [-0.04, 0.56]]);
  jawTower(p, 14.6, -8, 5.8, 15, -1, [[0.14, 0.2], [0.08, 0.44], [0.02, 0.68]]);

  // Wall: Böschung aus Schlacke, darauf Quader. Er hängt in der Mitte durch wie ein Unterkiefer
  const crest = (x) => -4.4 - Math.pow(Math.abs(x - 1.4) / 11, 2) * 2.6, X = Array.from({ length: 15 }, (_, i) => lerp(-11, 13.6, i / 14));
  p.group();
  shape(p, 0, T.TOWER_M, [...X.map((x) => [x, crest(x)]), [14, 3], [-12, 3]], 0.3);
  p.add(2, T.ROCK_D, [...X.map((x) => [x, crest(x)]), ...X.slice().reverse().map((x) => [x, crest(x) + 2.3])]);
  line(p, 3, T.STONE_L, X.map((x) => [x, crest(x) + 0.1]), 0.34); line(p, 3, T.INK, X.map((x) => [x, crest(x) + 2.3]), 0.18);
  for (let i = 0; i < 24; i++) { const x = -10.6 + i * 1.02; p.add(3, T.HATCH, [[x, crest(x) + 0.4], [x + 0.13, crest(x) + 0.4], [x + 0.13, crest(x) + 1.3], [x, crest(x) + 1.3]]); }
  for (let i = 0; i < 22; i++) { const x = -10 + p.rng() * 23, y = -1.6 + p.rng() * 2.4; line(p, 3, i % 3 ? T.HATCH : T.ASH, [[x, y], [x - 0.3 + p.rng() * 0.6, y + 1 + p.rng()]], 0.2, 0.05); } // Rinnen in der Schlacke
  p.group(); // obere Zahnreihe: ungleich, zur Mitte gekrümmt, ein Zahn ist abgebrochen
  for (const [x, h, w] of [[-9.4, 5.8, 1.7], [-6.8, 4.2, 1.4], [-4.6, 5.4, 1.5], [-2.2, 1.5, 1.4], [5.4, 5, 1.5], [7.7, 3.7, 1.3], [10, 6, 1.7], [12.2, 4.4, 1.4]]) fang(p, 0, x, crest(x) + 0.6, h, (1.6 - x) * 0.26, w);

  // Tor: niedriger Schlund, Fallgitter halb gesenkt
  p.group();
  shape(p, 0, T.ROCK_D, [[-1.6, 3], [-1.1, -4.4], [0, -6.6], [2.8, -6.6], [3.9, -4.4], [4.4, 3]], 0.28); line(p, 2, T.STONE_L, [[-1.5, 2.8], [-1, -4.4], [0.05, -6.4], [2.7, -6.4]], 0.28, 0.2);
  p.add(2, T.INK, [[-0.6, 3], [-0.3, -2.6], [0.5, -4.4], [2.3, -4.4], [3.1, -2.6], [3.4, 3]]); p.add(3, T.LAVA, oval(1.5, 1.4, 1.2, 1.5, 12), FIRE);
  for (const x of [0.2, 0.95, 1.75, 2.5]) p.add(4, T.STONE, [[x - 0.15, -4.1], [x + 0.15, -4.1], [x + 0.15, -1.2], [x, -0.3], [x - 0.15, -1.2]]);
  line(p, 4, T.STONE, [[-0.3, -2.4], [3.1, -2.4]], 0.2);

  // Graben: ein gebrochener Riss von Fels zu Fels, ohne geschlossenen Rand
  p.group();
  const far = [[-15, 3.4], [-11, 2.6], [-7.4, 3.2], [-3, 2.7], [1.6, 3.1], [6, 2.6], [10, 3.2], [14, 2.7], [19, 3.8]], near = [[17, 5.2], [13.4, 5.4], [10.6, 6.5], [6.4, 6.1], [2.6, 7], [-2.6, 6.3], [-6, 6.7], [-9.4, 5.4], [-12.6, 5.2]];
  p.add(0, T.INK, [...far, ...near]); p.add(1, T.TOWER_D, [...far, ...near.map(([x, y]) => [x + 0.2, y - 1.1])]);
  for (let i = 0; i < near.length - 1; i++) line(p, 2, i % 3 ? T.ASH : T.ROCK_D, [near[i], near[i + 1]], 0.34, 0.2); // Kante des Aushubs, nur vorn
  for (const [x, h] of [[-10.4, 2.9], [-7.6, 3.8], [-4.8, 3], [-2.4, 3.9], [6.8, 3.8], [9.2, 2.9], [11.8, 3.8], [14.4, 2.9]]) fang(p, 4, x, 5.6 - Math.abs(x - 1) * 0.05, h, (x < 1 ? -1 : 1) * 0.8, 1); // Gegenzähne im Graben

  // Fels vor den Enden von Wall und Graben. Die Warten wachsen daraus hervor
  cliff(p, [[-19, 6.4], [-17.8, 0], [-16.6, -4.6], [-14.8, -8.4], [-13, -6.6], [-11.4, -7.4], [-9.6, -3.4], [-9.8, 0.6], [-8.4, 4.4], [-9.4, 6.4]], -13.2, DARK_ROCK);
  cliff(p, [[11.4, 6.6], [10.6, 3.6], [12.2, 0.4], [12, -4.6], [13.4, -8.8], [15, -8], [17, -10.6], [18.4, -5.8], [20.4, -3.4], [22, 6.6]], 15.4, DARK_ROCK);

  p.group(); // Bruchflächen im Streiflicht, wie an den Bergen daneben
  for (const [t, c] of [[T.ASH, [[-14.8, -8.2], [-16.4, -4.4], [-17, 0.6], [-15.4, -1.6], [-14.6, -4.6]]], [T.ROCK_D, [[-15.2, -1.2], [-17, 1.4], [-17.6, 4], [-15, 2.4], [-14.2, -0.6]]], [T.ASH, [[13.4, -8.6], [12.3, -4.4], [12.6, -0.4], [13.8, -2.8], [14.2, -6]]], [T.ROCK_D, [[12.6, 0.2], [11.2, 3.6], [12, 4.8], [13.8, 2.4], [13.9, -1.6]]], [T.MORD_M, [[17, -10.2], [16.4, -5], [17.6, -0.6], [18.6, -3.4], [18.2, -5.8]]], [T.MORD_M, [[-11.4, -7.2], [-12, -3], [-10.8, 0.4], [-10.1, -1], [-9.8, -3.4]]]]) p.add(0, t, c);

  // Die eine Brücke
  p.group();
  shape(p, 0, T.TOWER_M, [[2.8, 4.6], [5.6, 4.6], [5.5, 7.4], [3.4, 7.4]], 0.2);
  shape(p, 2, T.STONE, [[0, 2.9], [3, 2.9], [7.2, 7.6], [3.6, 7.6]], 0.26); p.add(4, T.ROCK_D, [[2, 2.9], [3, 2.9], [7.2, 7.6], [5.9, 7.6]]);
  for (const f of [0.2, 0.42, 0.64, 0.86]) line(p, 5, T.HATCH, [[lerp(0, 3.6, f), lerp(2.9, 7.6, f)], [lerp(3, 7.2, f), lerp(2.9, 7.6, f)]], 0.12);
  for (const [a, b] of [[[0, 2.8], [3.6, 7.5]], [[3, 2.8], [7.2, 7.5]]]) line(p, 6, T.STONE_L, [a, b], 0.24, 0.32);
  ruts(p, [[5.6, 7.4], [8, 8.4], [12, 9]], 1.1, 0.26, T.ASH);
  orc(p, 4.4, 6.6, 0.2, -1, { spear: true, edge: T.STONE }); orc(p, 8.8, 8, 0.2, -1, { spear: true, edge: T.STONE });
}
