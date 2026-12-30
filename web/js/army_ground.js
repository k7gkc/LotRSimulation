/**
 * Boden unter den Heeren (army_ground.js): Wie hoch liegt das Land hier, und was verdeckt ein Berg davor?
 * Reisende und ihre Routen heben nur die sanften Wellen des offenen Landes: Straßen liegen flach, und neben ihnen ist es eben.
 * hires_worker.js liest die Höhen aus dem Gelände und schickt sie einmal für die Länder, in denen Heere ziehen. Ohne Gelände
 * ist alles eben und nichts verdeckt.
 */

import { dataToLngLat } from "./proj.js";
import { back, lean } from "./view_dir.js";

/** Rohan, Gondor und der Westen Mordors: [x0, y0, x1, y1] in Daten-Pixeln, ein Wert je STEP. */
export const WAR_LANDS = [3480, 1500, 4420, 1960], STEP = 2;
const SCALE = 1000; // Höhen kommen in 1/1000 Daten-Pixeln

/** Alles Land, durch das gereist wird, für die Wellen allein. */
export const ROAMED = [2640, 760, 4920, 2760], WAVE_STEP = 5;

/** Der Pass unter dem Caradhras: Dort zählt das ganze Gebirge, der Weg führt über die Hochebene. */
export const PASS = [3606, 1200, 3672, 1296];

let grid = null, waves = null, wide = 0, high = 0;
export function setArmyGround(data, soft) { grid = data; waves = soft; wide = (WAR_LANDS[2] - WAR_LANDS[0]) / STEP + 1; high = (WAR_LANDS[3] - WAR_LANDS[1]) / STEP + 1; }
export const hasGround = () => Boolean(grid);

/** Höhe in Daten-Pixeln: So weit rückt nach oben, was hier steht. */
export function groundAt(x, y) {
  if (!grid) return 0;
  const u = (x - WAR_LANDS[0]) / STEP, v = (y - WAR_LANDS[1]) / STEP, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i + 1 >= wide || j + 1 >= high) return 0;
  const f = u - i, g = v - j, k = j * wide + i;
  return ((grid[k] * (1 - f) + grid[k + 1] * f) * (1 - g) + (grid[k + wide] * (1 - f) + grid[k + wide + 1] * f) * g) / SCALE;
}

/** Höhe der Hügelwellen allein, ohne Gebirge. */
export function waveAt(x, y) {
  if (!waves) return 0;
  const w = (ROAMED[2] - ROAMED[0]) / WAVE_STEP + 1, u = (x - ROAMED[0]) / WAVE_STEP, v = (y - ROAMED[1]) / WAVE_STEP, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i + 1 >= w || (j + 2) * w > waves.length) return 0;
  const f = u - i, g = v - j, k = j * w + i;
  return ((waves[k] * (1 - f) + waves[k + 1] * f) * (1 - g) + (waves[k + w] * (1 - f) + waves[k + w + 1] * f) * g) / SCALE;
}

/** Kartenpunkt eines Reisenden, mit dem welligen Boden nach oben gerückt. (x, y) ist der gezeigte Punkt, `foot` die Stelle, an der er steht. */
export function raised(x, y, dir, foot = null) {
  const h = foot ? waveAt(...foot) : waveAt(x, y);
  if (h < 0.05) return dataToLngLat(x, y);
  const [dx, dy] = back(dir, 0, -h * lean());
  return dataToLngLat(x + dx, y + dy);
}

/** So hoch ragt das Land weiter vorn über den Fuß (Höhe h) hinaus: 0 ist frei, sonst Daten-Pixel, die unten verdeckt sind. */
export function coveredAt(x, y, h, [c, s]) {
  if (!grid) return 0;
  let most = 0;
  for (let t = 1.5; t <= 27; t *= 1.28) most = Math.max(most, groundAt(x - s * t, y + c * t) - t - h - 0.25);
  return most;
}

/** Steiler Fels, auf dem niemand steht: Gefälle über 2 Daten-Pixel je Seite. */
export const tooSteep = (x, y) => Math.hypot(groundAt(x + 1.5, y) - groundAt(x - 1.5, y), groundAt(x, y + 1.5) - groundAt(x, y - 1.5)) > 3;
