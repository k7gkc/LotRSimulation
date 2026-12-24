/**
 * Der Schicksalsberg (hires_doom.js): ein Aschekegel mit zerbrochenem Kraterrand, tiefen Rinnen, Saurons Straße
 * und der Tür zu den Kammern des Feuers. Am Fuß greift er mit Klingen in die Form des Schattengebirges.
 *
 * Koordinaten: (0, 0) = Mitte des Kraters, Fuß bei y = 42, x von -34 bis 34, eine Einheit = SCALE Daten-Pixel.
 */

import { TONE, MOUNT_DOOM_CRATER, blob, chaikin, footed, fx, grow, lerp, ribbon } from "./hires_art.js";
import { buildMassif } from "./hires_mountains.js";

/** Läufe der Lava vom Krater abwärts in Daten-Pixeln, overlay_fx.js lässt Glut darin wandern: [Punkte, Breite]. */
export const LAVA_RUNS = [];
const SCALE = 1; // rund 42 Daten-Pixel hoch: überragt Barad-dûr und die Berge ringsum, sprengt aber die Ebene nicht
const FOOT = 42;
const LEFT = [[-34, 42], [-27, 38], [-20.5, 31], [-15.5, 23], [-11.5, 14], [-8, 5.6], [-6, 0.4]];
const RIM = [[-4.4, -0.8], [-3, 0.6], [-1.2, 1.4], [0.8, 1.1], [2.4, -0.4], [3.8, -1.6]];
const RIGHT = [[5.4, 0], [7.6, 6], [11, 14.6], [15.6, 24], [21, 32], [27.6, 38.4], [35, 42]];

export function buildVolcano(sink, rng) {
  const [cx, cy] = MOUNT_DOOM_CRATER;
  const at = ([x, y]) => [cx + x * SCALE, cy + y * SCALE], g = (pts) => pts.map(at);
  const acc = footed(sink, cy + (FOOT + 5) * SCALE, 11 * SCALE);
  const any = (a, b) => a + rng() * (b - a);
  const spur = (sub, x, y, hw, H) => buildMassif(sink, sub, { form: "blade", tones: "mordor" }, { px: cx + x * SCALE, baseY: cy + y * SCALE, hw: hw * SCALE, H: H * SCALE }, rng);
  spur(0, -22, 40, 11, 13); spur(8, 24, 40.6, 11, 12);

  // Kegel, die Kanten brechen aus
  const rough = (line) => line.flatMap((a, i) => {
    const b = line[i + 1];
    return b ? [a, [lerp(a[0], b[0], 0.5) + any(-0.7, 0.7), lerp(a[1], b[1], 0.5) + any(-0.8, 0.5)]] : [a];
  });
  const left = rough(LEFT), right = rough(RIGHT);
  const foot = [[27, 45], [20, 42.4], [13, 46.4], [6, 43], [-2, 47], [-9, 43.2], [-16, 46.2], [-24, 42.6], [-29, 44]];
  const ring = [...left, ...RIM, ...right, ...foot];
  acc.add(17, TONE.INK, grow(g(ring), 0.8));
  acc.add(18, TONE.MORD_M, g(ring));
  const spine = [[1.6, 1], [0.6, 7], [3, 13], [0.8, 20], [4.4, 27], [2, 34], [6, 43]];
  acc.add(19, TONE.MORD_D, g([...spine, [13, 46.4], [20, 42.4], [27, 45], ...right.slice().reverse(), [3.8, -1.6], [2.4, -0.4]]));

  // Rinnen und Aschegrate laufen vom Rand auseinander
  const slope = (k, t) => { // k von -1 (linker Umriss) bis 1 (rechter), t von 0 (Rand) bis 1 (Fuß)
    const side = k < 0 ? LEFT.slice().reverse() : RIGHT, y = lerp(3, 43, t);
    let x = side[side.length - 1][0];
    for (let i = 1; i < side.length; i++) if (y <= side[i][1]) { const [a, b] = [side[i - 1], side[i]]; x = lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)); break; }
    return [x * Math.abs(k), y];
  };
  const run = (k, t0, t1, wander = 0.5) => Array.from({ length: 6 }, (_, i) => { const [x, y] = slope(k, lerp(t0, t1, i / 5)); return [x + any(-wander, wander), y]; });
  for (const [k, t0, t1] of [[-0.82, 0.1, 0.62], [-0.6, 0.05, 0.9], [-0.34, 0.16, 0.74], [0.42, 0.14, 0.7], [0.7, 0.06, 0.92]]) acc.add(20, k < 0 ? TONE.ASH : TONE.MORD_M, ribbon(g(run(k, t0, t1)), 0.7 * SCALE, 2.6 * SCALE));
  for (const [k, t0, t1] of [[-0.9, 0.2, 0.8], [-0.7, 0, 0.7], [-0.47, 0.08, 0.95], [-0.2, 0.1, 0.6], [0.2, 0.3, 0.9], [0.55, 0.02, 0.8], [0.86, 0.12, 0.7]]) acc.add(21, k < 0 ? TONE.MORD_D : TONE.INK, ribbon(g(run(k, t0, t1)), 1.1 * SCALE, 0.3 * SCALE));

  // Saurons Straße windet sich bis zur Tür
  const road = chaikin([[-31, 43.4], [-20, 37.4], [-4, 38.6], [9, 33.4], [6, 29], [-6, 28.6], [-12, 24.6], [-8, 20.8], [0, 19.6], [4.2, 16.8]], 2, false);
  acc.add(22, TONE.INK, ribbon(g(road), 1.7 * SCALE, 0.9 * SCALE));
  acc.add(23, TONE.ASH, ribbon(g(road), 1.1 * SCALE, 0.5 * SCALE));

  // Glut: dünne Ströme in den Rinnen, einer bricht an der Flanke aus
  LAVA_RUNS.length = 0;
  for (const [k, t0, t1, w] of [[-0.14, 0, 0.5, 1.7], [0.3, 0.02, 0.36, 1.3], [-0.52, 0.34, 0.8, 1.2], [0.62, 0.5, 0.86, 1]]) {
    const path = g(run(k, t0, t1, 0.8));
    LAVA_RUNS.push([path, w * SCALE]);
    acc.add(24, TONE.LAVA, ribbon(path, w * SCALE, w * 0.45 * SCALE));
    acc.add(25, TONE.LAVA_H, ribbon(path.slice(0, 4), w * 0.42 * SCALE, 0.16 * SCALE));
  }

  // Sammath Naur, die Tür im Osthang
  sink.add(26, TONE.LAVA, g(blob(5, 15, 2.8, 2.8, 14, rng, 0)), fx({ soft: true, a: 0.5 }));
  acc.add(27, TONE.INK, g([[3.7, 17], [3.8, 14.2], [5, 12.8], [6.2, 14.2], [6.3, 17]]));
  acc.add(28, TONE.LAVA, g([[4.5, 17], [4.5, 14.8], [5, 14], [5.5, 14.8], [5.5, 17]]));

  // Krater: man sieht über den eingebrochenen Rand in die Glut
  acc.add(29, TONE.INK, g(blob(-0.3, 0.6, 5.4, 1.9, 20, rng, 0.05)));
  acc.add(30, TONE.LAVA, g(blob(-0.3, 0.9, 4.2, 1.2, 18, rng, 0.05)));
  acc.add(31, TONE.LAVA_H, g(blob(-0.4, 1.1, 2.3, 0.6, 14, rng, 0)));
  acc.add(32, TONE.MORD_M, g([[-6, 0.6], [-5, 1.2], [-3.4, 2.6], [-1, 2], [1.4, 2.8], [3.6, 1.6], [5.4, 0.2], [5.2, 2.6], [1.6, 4], [-2.4, 3.6], [-6.2, 2.8]]));
  sink.add(33, TONE.SMOKE, g(blob(1, -3.4, 4.4, 2.6, 16, rng, 0.1)), fx({ soft: true, a: 0.4 }));
}
