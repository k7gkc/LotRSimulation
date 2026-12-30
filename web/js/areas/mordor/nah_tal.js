/**
 * Talböden im neuen Gelände (Runde 2): was das Wasser liegen lässt und wovon die Leute in den Tälern leben.
 * Szenen für nah.js, Streu für nah_streu.js. Kein Motiv bringt einen eigenen Hang mit.
 */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape, soil } from "../../hires_kit.js";
import { hearth, jars, plume, yurt } from "./bau.js";
import { HALB, HAUCH, fels, halme, kies, r } from "./nah_teile.js";
import { camel, ox, prints, southron, steppeHorse, tube } from "./wesen.js";

/** Schwemmland am Bach: Kiesbank, Treibholz, Schilf, ein rund geschliffener Block. */
export function talufer(p, v) {
  const s = v % 2 ? 1 : -1, f = v % 4;
  p.add(0, T.STONE_L, chaikin([[-4.4 * s, 0.4], [-2.4 * s, -0.7], [0.8 * s, -0.8], [3.8 * s, -0.1], [2 * s, 0.7], [-1.4 * s, 0.9]], 2), HAUCH);
  kies(p, 0, 0.1, 3.4, 0.7, f === 1 ? 7 : 12);
  if (f === 0) { p.group(); shape(p, 0, T.BARK_L, tube([[-2.6 * s, 0.5, 0.5], [-0.6 * s, 0.05, 0.46], [1.4 * s, -0.5, 0.3], [2.5 * s, -1.2, 0.12]], 1), 0.1); line(p, 2, T.BARK_L, [[0.3 * s, -0.2], [0.7 * s, -1.2]], 0.2, 0.06); line(p, 2, T.STONE_L, [[-2.4 * s, 0.35], [0.8 * s, -0.4]], 0.12, 0.05); }
  else if (f === 1) { halme(p, -1.2 * s, 0.4, 8, 2.8, T.LEAF_D, 1.1); halme(p, 1.4 * s, 0.2, 5, 2.1, T.LEAF_M, 0.8); }
  else if (f === 2) { fels(p, -0.9 * s, 0.4, 2.3, 1.2); fels(p, 1.3 * s, 0.6, 1.2, 0.7); }
  else { p.group(); for (let i = 0; i < 9; i++) { const x = r(p, -1.7, 1.7), y = -r(p, 0.2, 1.4); p.add(i % 2, i % 3 ? T.LEAF_D : T.LEAF_M, chaikin([[x - 0.6, y + 0.3], [x - 0.3, y - 0.4], [x + 0.4, y - 0.35], [x + 0.6, y + 0.25]], 1)); } }
}

/** Trockenes Flussbett: gewundene Kiesrinne zwischen abgebrochenen Ufern, in der Mitte ein gegrabenes Wasserloch. */
export function trockenbett(p) {
  const lauf = [[-19, -4.6], [-13.4, -2.4], [-8, -2.8], [-2.6, 0.4], [3.4, 1.2], [8.8, -0.4], [13.6, 1.6], [19.4, 4.8]], b = [0.3, 1.7, 2.7, 4, 4.4, 3.4, 2, 0.3];
  p.group(); p.add(0, T.EARTH, tube(lauf.map(([x, y], i) => [x, y - 0.5, b[i] * 1.3]), 2)); // Schatten der Uferkante
  p.add(1, T.SAND_D, tube(lauf.map(([x, y], i) => [x, y, b[i]]), 2)); p.add(2, T.SAND, tube(lauf.map(([x, y], i) => [x, y + 0.2, b[i] * 0.42]), 2), HALB);
  for (const [k, w] of [[-0.44, 0.24], [0.46, 0.1]]) for (const [a, z] of [[0, 3], [3, 5], [5, 7]]) line(p, 3, T.BARK_L, chaikin(lauf.slice(a, z + 1).map(([x, y], i) => [x, y + b[a + i] * k]), 2, false), w, 0.05); // Abbruchkanten, nicht durchgezogen
  for (let i = 0; i < 6; i++) { const [x, y] = lauf[i + 1]; if (b[i + 1] > 2.2) kies(p, x + r(p, -1, 1), y + 0.2, 2.6, b[i + 1] * 0.32, 8, [T.STONE, T.STONE_L, T.EARTH]); }
  fels(p, -9.8, -1.6, 2, 1.2, T.EARTH, T.BARK, T.SAND); fels(p, 11.2, 0.5, 1.6, 0.9, T.EARTH, T.BARK, T.SAND);
  p.group(); shape(p, 0, T.EARTH, chaikin([[-1.4, 1.6], [-0.2, 0.4], [2.6, 0.3], [4, 1.2], [3, 2.2], [0, 2.4]], 2), 0.13); p.add(2, T.BARK, oval(1.4, 1.4, 1.6, 0.56, 16)); p.add(3, T.WATER, oval(1.4, 1.55, 1.15, 0.34, 14)); p.add(4, T.WATER_L, oval(1, 1.45, 0.5, 0.1, 9)); // Wasserloch
  southron(p, -1, 2.2, 0.26, 1, { pose: "reach", robe: T.ROOF_BD, scarf: T.SAND }); jars(p, 4.6, 2.7, 3);
  camel(p, 8.6, 3.4, 0.24, -1, { pose: "kneel" }); camel(p, 6, -1.6, 0.24, 1, { coat: T.BARK_L });
  prints(p, [[17, 7], [12, 4.8], [8, 3.8]], 1, 0.24, T.BARK_L); halme(p, -15.4, -0.6, 7, 1.9); halme(p, 15.4, 0.8, 6, 1.7);
}

/** Terrassen am Talrand: drei Stufen mit Trockenmauern, ein Graben führt das Bachwasser herein. */
export function terrassen(p) {
  soil(p, 0, 0, 13, 4.6, T.EARTH);
  p.flat(() => {
  [[-10.6, 9, -4.2, T.LEAF_M], [-12, 10.6, -1.4, T.THATCH], [-10.4, 12.4, 1.6, T.LEAF_D]].forEach(([a, b, y, t], n) => {
    p.group(); p.add(0, t, chaikin([[a + 1.4, y - 2.2], [(a + b) / 2, y - 2.6], [b - 1.2, y - 2], [b, y - 0.3], [(a + b) / 2, y + 0.3], [a, y - 0.2]], 2), HALB);
    for (let i = 0; i < 20; i++) { const u = (i + 0.5) / 20, x = lerp(a + 1, b - 1, u); for (const q of [-1.6, -0.8]) line(p, 1, n === 1 ? T.THATCH_D : T.LEAF_D, [[x + r(p, -0.2, 0.2), y + q], [x + r(p, -0.1, 0.4), y + q - r(p, 0.5, 0.9)]], 0.2, 0.06); }
    const rand = (u) => [lerp(a, b, u), y + Math.sin(u * 3.1) * 0.5];
    shape(p, 3, T.STONE, [...Array.from({ length: 9 }, (_, i) => rand(i / 8)), ...Array.from({ length: 9 }, (_, i) => { const [x, z] = rand(1 - i / 8); return [x, z + 0.9]; })], 0.1); // Mauer
    for (let i = 0; i < 15; i++) { const [x, z] = rand((i + 0.6) / 16); line(p, 5, i % 3 ? T.ROCK_D : T.STONE_L, [[x, z + 0.15 + (i % 2) * 0.3], [x + 0.7, z + 0.2 + (i % 2) * 0.3]], 0.12); }
  });
  });
  p.flat(() => {
  p.group(); line(p, 0, T.WATER, chaikin([[-13.4, -5], [-11.4, -3.6], [-11.8, -1], [-12.6, 0.8], [-10.8, 2.8], [-2, 3.4]], 2, false), 0.5, 0.2); line(p, 1, T.WATER_L, chaikin([[-13.2, -5], [-11.3, -3.6], [-11.7, -1]], 2, false), 0.16, 0.06);
  });
  southron(p, -4.6, -1.9, 0.25, 1, { pose: "reach", robe: T.EARTH, scarf: T.WHITE_D }); southron(p, 5, 1.4, 0.25, -1, { robe: T.ROOF_BD, scarf: T.THATCH }); ox(p, 9.6, 4.6, 0.25, -1, { pose: "graze", horns: "draft", coat: T.BARK_L, dark: T.BARK });
}

/** Sommerweide in Khand: zwei Jurten am Bach, Stuten im Gras, Schläuche am Gestell. */
export function sommerweide(p) {
  soil(p, -3, 0.4, 8, 2.6, T.EARTH); yurt(p, -6.6, -1.6, 2.8, T.STONE_L, T.ROOF_RD); yurt(p, -0.8, -2.4, 2.4, T.THATCH_D, T.ROOF_BD); hearth(p, -3.4, 1, 0.6); plume(p, -3.2, 0.2, 0.7);
  p.group(); for (const x of [1.8, 4.4]) line(p, 0, T.BARK, [[x, 0.8], [x + 0.1, -1.7]], 0.17); line(p, 0, T.BARK, [[1.6, -1.6], [4.7, -1.6]], 0.15); for (const x of [2.5, 3.6]) shape(p, 1, T.BARK_L, chaikin([[x - 0.35, -1.5], [x + 0.3, -1.5], [x + 0.5, -0.3], [x, 0.1], [x - 0.5, -0.3]], 1), 0.09);
  southron(p, -4.8, 1.8, 0.25, 1, { pose: "sit", robe: T.ROOF_RD, scarf: T.BARK_D }); southron(p, 3, 1.4, 0.25, 1, { pose: "reach", robe: T.BARK, scarf: T.STONE_L });
  steppeHorse(p, 7.4, -0.8, 0.26, 1, { pose: "graze", coat: T.BARK }); steppeHorse(p, 10.6, 1.4, 0.26, -1, { coat: T.BARK_L }); steppeHorse(p, 8, 3, 0.17, 1, { coat: T.BARK_L }); steppeHorse(p, -10.8, 2.6, 0.26, 1, { pose: "graze", coat: T.ROCK_D });
}
