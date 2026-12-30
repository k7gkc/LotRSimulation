/** Benannte Orte, Bereich Mordor, Rhun und Harad. Aufbau und Koordinaten: siehe hires_places.js. */

import { deadMarshes } from "../../hires_marsh.js";
import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import {
  rect, oval, shape, line, MAT, courses, opening, tower, wall, tufts, soil, water,
  pond, cliff, nature, either
} from "../../hires_kit.js";
import { HELL, KALK, LEHM, SCHWARZ, awning, block } from "./bau.js";
import { around, body, facet, gableHouse, lathe, turret, upright, wallRun } from "../../hires_solids.js";
import { ruts, southron, tube } from "./wesen.js";
import { haradVillage, nurnVillage, orcLager, rhunVillage } from "./doerfer.js";

/** Fels der Hänge ringsum (ranges.js: stoneAt). Benannte Orte bekommen ihn nicht von selbst. */
const HANG = { l: T.ASH, d: T.MORD_M, hi: T.STONE };
/** Felsschulter in der Farbe des Hangs, der Fuß läuft weit aus. Den Berg dahinter macht das Gelände. */
function schulter(p, outline, split) { const alt = p.stone; p.stone = HANG; cliff(p, outline, split); p.stone = alt; }

const ROT = fx({ a: 0.3 }), SEEP = fx({ a: 0.5 }), HALO = fx({ soft: true, a: 0.55 });
/** Kaltes Licht in einer Öffnung, dazu ein schwacher Schein auf dem Stein direkt daneben. */
const corpse = (p, l, x, y, w, h) => { p.add(l, T.GHOST_D, oval(x, y - h / 2, w * 1.7, h * 0.95, 9), HALO); p.add(l + 1, T.GHOST, [[x - w / 2, y], [x - w / 2, y - h * 0.75], [x, y - h], [x + w / 2, y - h * 0.75], [x + w / 2, y]]); };
/** Gebogene Stadtmauer, von vorn gesehen, mit ungleichen Zacken. Leichenlicht sickert aus den Fugen. */
function deadWall(p, x, y, rx, ry, h, lean = 0) {
  const at = (a, up) => [x - Math.cos(a) * rx + (up / h) * lean, y + Math.sin(a) * ry - up], arc = (a, b, up, n = 14) => Array.from({ length: n + 1 }, (_, i) => at(lerp(a, b, i / n), up));
  p.group();
  shape(p, 1, T.STONE, [...arc(0, Math.PI, 0), ...arc(0, Math.PI, h).reverse()], 0.26);
  p.add(3, T.ROCK_D, [...arc(1.35, Math.PI, 0), ...arc(1.35, Math.PI, h).reverse()]); p.add(4, T.MORD_M, [...arc(2.1, Math.PI, 0, 8), ...arc(2.1, Math.PI, h, 8).reverse()]);
  p.add(5, T.MORD_M, [...arc(0, Math.PI, 0), ...arc(0, Math.PI, h * 0.16).reverse()]);
  for (const f of [0.22, 0.5]) p.add(6, T.GHOST_D, [...arc(0, Math.PI, 0), ...Array.from({ length: 15 }, (_, i) => at(lerp(Math.PI, 0, i / 14), h * f * (1.5 - i / 14)))], ROT); // grünlicher Schatten steigt vom Fuß auf
  line(p, 6, T.STONE_L, arc(0.05, 1.5, h - 0.06), 0.16, 0.05); // letzter Rest vom alten Weiß an der Kante
  const n = Math.round(rx * 1.7);
  for (let i = 0; i <= n; i++) { // Zinnen, viele abgebrochen, manche zu Hörnern gefeilt
    const a = (i / n) * Math.PI, [u, v] = at(a, h), k = p.rng(), t = a > 2.1 ? T.MORD_M : a > 1.35 ? T.ROCK_D : T.STONE;
    if (k > 0.3) shape(p, 5, t, k > 0.66 ? [[u - 0.42, v + 0.1], [u - 0.36, v - 0.9], [u + 0.1, v - 1.5], [u + 0.42, v + 0.1]] : [[u - 0.42, v + 0.1], [u - 0.42, v - 0.75], [u + 0.42, v - 0.6], [u + 0.42, v + 0.1]], 0.16);
  }
  for (let i = 0; i < rx * 1.5; i++) { const a = 0.15 + p.rng() * 2.85, u = h * (0.2 + p.rng() * 0.6), q = at(a, u); line(p, 7, T.HATCH, [q, at(a + 0.07, u)], 0.1); }
  for (let i = 0; i < rx * 1.1; i++) { const a = 0.25 + p.rng() * 2.6, u = h * (0.25 + p.rng() * 0.55), w = 0.5 / rx + p.rng() * (0.9 / rx), r = [at(a, u), at(a + w, u), at(a + w, u - 0.55), at(a + w * 2, u - 0.55)]; line(p, 7, T.GHOST_D, r, 0.42, 0.3, SEEP); line(p, 8, T.GHOST, r, 0.15, 0.08); } // Leichenlicht in den Fugen
  return at;
}
/** Hof hinter der Mauer, liegt immer im Dunkel. Vor den Häusern zeichnen. */
const yard = (p, x, y, rx, ry, h) => { p.group(); p.add(0, T.MORD_D, oval(x, y - h * 0.8, rx * 0.98, ry * 1.1, 22)); };
/** Leeres Haus hinter der Mauer, hoch und schmal. */
function deadHouse(p, x, y, w, h) {
  p.group();
  shape(p, 0, T.ROCK_D, [[x - w / 2, y], [x - w / 2, y - h], [x - w * 0.1, y - h - w * 0.4], [x + w * 0.2, y - h - w * 0.2], [x + w / 2, y - h * 0.94], [x + w / 2, y]], 0.18);
  p.add(2, T.MORD_M, [[x + w * 0.12, y], [x + w * 0.12, y - h - w * 0.2], [x + w / 2, y - h * 0.94], [x + w / 2, y]]);
  if (p.rng() < 0.6) corpse(p, 3, x - w * 0.15, y - h * 0.48, w * 0.24, h * 0.34); else p.add(3, T.INK, rect(x - w * 0.24, y - h * 0.74, x - w * 0.04, y - h * 0.46));
}
function minasMorgul(p) {
  // Die Stadt lehnt am Talschluss: Rechts und links läuft die unterste Mauer in den Fels
  p.card(-13.6, 1, () => schulter(p, [[-19, 2.4], [-17, -1.4], [-14.6, -4.8], [-11.6, -6.6], [-9, -6], [-8.4, 0], [-9, 2.4]], -13.4), { slim: 0.6 });
  p.card(14.4, 1, () => schulter(p, [[9, 2.4], [8.6, -5.4], [11, -8.4], [13.6, -7], [16.2, -3.6], [18.6, -1.6], [20.4, 2.4]], 11.4), { slim: 0.6 });
  soil(p, 0, 2.6, 16, 3.6, T.MORD_M); tufts(p, 0, 2.8, 16, 3.4, T.GHOST_D);
  p.group(); shape(p, 0, T.MORD_M, [[-10, 1], [-8.4, -5], [-6, -8.4], [-3.4, -12], [3.6, -12.4], [6.4, -8.8], [9, -5], [10.4, 1]], 0.24); p.add(2, T.MORD_D, [[1, 1], [2, -12.4], [3.6, -12.4], [6.4, -8.8], [9, -5], [10.4, 1]]); // Felsstufe unter der Stadt
  yard(p, 0, -0.4, 12.2, 3, 3.8); yard(p, 0, -4, 8.8, 2.4, 3.4); yard(p, 0.3, -8.2, 5.4, 1.6, 3.2);
  // Turm: schlank, rissig, oben die Krone, die sich gegen den Schaft verdreht
  p.group();
  shape(p, 0, T.STONE, [[-2, -8], [-1.7, -14], [-1.35, -20.2], [1.75, -20.2], [2.1, -14], [2.5, -8]], 0.26);
  p.add(2, T.ROCK_D, [[0.5, -8], [0.4, -20.2], [1.75, -20.2], [2.1, -14], [2.5, -8]]); p.add(3, T.MORD_M, [[1.5, -8], [1.2, -20.2], [1.75, -20.2], [2.1, -14], [2.5, -8]]);
  for (const y of [-11.4, -14.4, -17.4]) { p.add(3, T.MORD_M, [[-1.95, y], [2.3, y + 0.1], [2.25, y + 0.42], [-1.95, y + 0.3]]); corpse(p, 4, -0.6, y - 0.6, 0.5, 1.6); p.add(4, T.INK, rect(0.75, y - 1.7, 1.05, y - 0.6)); }
  p.add(3, T.GHOST_D, [[-1.98, -8], [-1.7, -14], [2.1, -14], [2.5, -8]], ROT); line(p, 4, T.STONE_L, [[-1.85, -10], [-1.62, -14.4], [-1.28, -20]], 0.2, 0.08); line(p, 4, T.GHOST, [[-0.2, -19.6], [0.1, -18.2], [-0.3, -16.8], [0, -15.6]], 0.2, 0.05);
  p.group();
  shape(p, 0, T.ROCK_D, [[-2.5, -20], [-2.9, -21.4], [-2.5, -22.8], [2.2, -23.3], [3.3, -21.7], [2.9, -20.3]], 0.24); p.add(2, T.MORD_M, [[0.9, -20.2], [0.7, -23.1], [2.2, -23.3], [3.3, -21.7], [2.9, -20.3]]); p.add(2, T.STONE, [[-2.4, -20.4], [-2.7, -21.4], [-2.3, -22.6], [-1.5, -22.7], [-1.8, -20.4]]);
  for (const [x, w] of [[-1.5, 0.34], [-0.4, 0.44], [1.5, 0.3]]) corpse(p, 3, x, -20.8, w * 1.3, 1.5);
  for (const [x, h, b] of [[-2.2, 2, -0.7], [-0.7, 1.5, -0.2], [0.9, 1.7, 0.3], [2.2, 2.1, 0.9]]) shape(p, 4, x > 0.5 ? T.MORD_M : T.ROCK_D, [[x - 0.45, -22.7 - x * 0.1], [x + 0.45, -22.8 - x * 0.1], [x + b, -22.8 - h]], 0.18); // Hörner
  for (const [x, y, w, h] of [[-3.2, -8, 1.8, 4], [4, -8, 2, 3.4]]) deadHouse(p, x, y, w, h);
  deadWall(p, 0.3, -8.2, 5.4, 1.6, 3.2, 0.2);
  for (const [x, y, w, h] of [[-6.4, -4.6, 1.9, 3.6], [-4, -4, 1.7, 2.6], [-1.6, -3.8, 1.8, 3], [2.4, -3.8, 1.9, 2.7], [4.6, -4, 1.7, 3.5], [6.8, -4.6, 1.8, 2.8]]) deadHouse(p, x, y, w, h);
  deadWall(p, 0, -4, 8.8, 2.4, 3.4, -0.2);
  for (const [x, y, w, h] of [[-9.4, -0.6, 2, 3.2], [-6.8, 0.2, 1.9, 2.4], [-3.6, 0.8, 2, 2.8], [3.4, 0.8, 2.1, 2.5], [6.4, 0.2, 1.9, 3.3], [9.2, -0.6, 2, 2.6]]) deadHouse(p, x, y, w, h);
  deadWall(p, 0, -0.4, 12.2, 3, 3.8);
  p.group(); // Tor wie ein Rachen
  shape(p, 0, T.ROCK_D, [[-2.6, 2.8], [-2.4, -2.4], [-1.5, -3.6], [-1.1, -2.4], [1.1, -2.4], [1.6, -3.7], [2.5, -2.4], [2.7, 2.8]], 0.24); p.add(2, T.MORD_M, [[1.2, 2.8], [1.1, -2.4], [1.6, -3.7], [2.5, -2.4], [2.7, 2.8]]);
  opening(p, 2, 0, 2.8, 2.5, 4.4, T.INK, true, T.MORD_M); for (const x of [-0.8, -0.25, 0.3, 0.85]) p.add(4, T.ROCK_D, [[x - 0.17, 0.1 - (0.9 - Math.abs(x)) * 1.1], [x + 0.17, 0.1 - (0.9 - Math.abs(x)) * 1.1], [x, 1 - (0.9 - Math.abs(x)) * 0.8]]);
  // Brücke über den Morgulduin, an beiden Enden verstümmelte Figuren
  // Eigene Wasserfläche statt water(): Die Uferlinie aus shore.js stammt vom alten Lauf und stünde links als Spitze über dem Bach
  const bach = [[-18.6, 1.6, 0.7], [-15.4, 1.6, 1], [-11.8, 2.9, 1.3], [-7, 4.6, 1.8], [-1, 5.3, 2], [6, 5.1, 1.7], [12, 3.9, 1], [17.6, 1.8, 0.3]];
  p.flat(() => { p.group(); p.add(0, T.MORD_D, tube(bach.map(([x, y, w]) => [x, y - 0.15, w * 1.25]), 2), SEEP); p.add(1, T.WATER, tube(bach, 2));
  for (let i = 0; i < 12; i++) { const u = p.rng() * 6.9, [a, b] = [bach[Math.floor(u)], bach[Math.floor(u) + 1]], f = u % 1, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f) + (p.rng() - 0.5) * 0.8; line(p, 2, i % 3 ? T.WATER_L : T.GHOST, [[x - 0.8, y], [x + 0.8, y - 0.08]], 0.15, 0.05); }
  p.group();
  shape(p, 0, T.STONE, [[-1.2, 2.7], [1.2, 2.7], [1.9, 7.4], [-1.9, 7.4]], 0.22); p.add(2, T.ROCK_D, [[0.3, 2.7], [1.2, 2.7], [1.9, 7.4], [0.5, 7.4]]);
  for (const s of [-1, 1]) line(p, 3, s > 0 ? T.MORD_M : T.STONE_L, [[s * 1.15, 2.7], [s * 1.85, 7.4]], 0.34);
  for (const f of [0.25, 0.5, 0.75]) line(p, 3, T.HATCH, [[-1.2 - f * 0.7, 2.7 + f * 4.7], [1.2 + f * 0.7, 2.7 + f * 4.7]], 0.09); });
  p.group();
  for (const [x, y, s] of [[-2.1, 3.6, 1], [2.1, 3.6, -1], [-2.8, 7.2, 1], [2.8, 7.2, -1]]) { shape(p, 4, T.ROCK_D, [[x - 0.45, y], [x - 0.35, y - 1.3], [x - 0.5, y - 1.9], [x + s * 0.1, y - 2.6], [x + s * 0.5, y - 2.2], [x + 0.3, y - 1.4], [x + 0.45, y]], 0.14); p.add(6, T.MORD_M, [[x + 0.05, y], [x + 0.1, y - 1.7], [x + 0.3, y - 1.4], [x + 0.45, y]]); }
  // Fahle Wiesen: Blüten in Schwaden, nicht in Reihen
  p.group();
  for (let i = 0; i < 46; i++) {
    const s = i % 2 ? 1 : -1, c = [4.6, 8, 12][i % 3], x = s * (c + (p.rng() - 0.5) * 3.4), y = (i % 5 < 3 ? 3.4 : 7) + (p.rng() - 0.5) * 1.3 - (c > 10 ? 0.6 : 0);
    p.add(0, i % 4 ? T.WHITE_D : T.GHOST, oval(x, y, 0.24, 0.18, 6)); if (i % 3 === 0) line(p, 0, T.GHOST_D, [[x, y], [x + 0.1, y + 0.6]], 0.1, 0.05);
  }
}

function cirithUngol(p) {
  schulter(p, [[-20, 3], [-18.4, -1.6], [-16.6, -6.4], [-13.4, -10.4], [-9.8, -13], [-6, -12.2], [-3, -8.6], [0, -6.4], [2, 3]], -9.4); // trägt die Stiegen
  schulter(p, [[-2, 3], [-0.6, -5], [2.4, -7.6], [9.4, -8], [13.4, -5.6], [16.6, -2.6], [20, 3]], 6); // Sporn unter dem Turm, der Berg dahinter ist Gelände
  // Stiegen im Fels
  p.group();
  for (let i = 0; i < 17; i++) shape(p, 0, i % 2 ? T.ASH : T.STONE, rect(-9.5 + i * 0.42 - (i > 9 ? (i - 9) * 0.84 : 0), 2 - i * 0.78, -7.5 + i * 0.42 - (i > 9 ? (i - 9) * 0.84 : 0), 2.5 - i * 0.78), 0.1);
  // Dreistufiger Turm
  wall(p, -2, 13, 1.5, 5.2, MAT.dark, {});
  tower(p, 11.8, 1.5, 3.4, 8, MAT.dark, { lit: true });
  tower(p, 5, -3.4, 8.4, 5.4, MAT.dark, { lit: true, win: 1 });
  tower(p, 5, -9.6, 5.6, 5, MAT.dark, { lit: true, win: 1 });
  tower(p, 5, -15.4, 3, 6.4, MAT.dark, { roof: null, lit: true, win: 1 });
  p.group();
  for (const s of [-1, 0, 1]) shape(p, 0, s > 0 ? T.TOWER_D : T.TOWER_M, [[5 + s * 1.1 - 0.5, -21.6], [5 + s * 1.1 + 0.5, -21.6], [5 + s * 1.7, -24.6]], 0.2);
  p.add(2, T.LAVA, oval(5, -20.2, 0.55, 0.7)); p.add(3, T.LAVA_H, oval(5, -20.2, 0.25, 0.4));
  p.group(); opening(p, 0, 4.4, 1.5, 2.6, 3.6, T.INK, true, T.ASH);
  // Kankras Lauer mit Netz
  p.group();
  opening(p, 0, -12.6, 2.4, 4.4, 5.2, T.INK, false, T.ASH);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + i * 0.14); line(p, 2, T.STONE_L, [[-12.6, 0.2], [-12.6 - Math.cos(a) * 2.3, 0.2 - Math.sin(a) * 2.8]], 0.08); }
  for (const r of [0.8, 1.5, 2.1]) line(p, 2, T.STONE_L, Array.from({ length: 9 }, (_, i) => [-12.6 - Math.cos((i / 8) * Math.PI) * r, 0.2 - Math.sin((i / 8) * Math.PI) * r * 1.15]), 0.08);
}

const RUST = fx({ a: 0.55 }), FIRE = [0.5, 0.35].map((a) => fx({ soft: true, a }));
function toothArt(p, at) {
    p.group();
    shape(p, 0, T.TOWER_M, at([[-4.1, 3.4], [-3, -4], [-2.6, -11], [2.6, -11], [3, -4], [4.1, 3.4]]), 0.32); p.add(2, T.TOWER_D, at([[0.8, 3.4], [0.6, -11], [2.6, -11], [3, -4], [4.1, 3.4]])); p.add(3, T.ROCK_D, at([[-3.7, 3], [-2.75, -4], [-2.4, -10.6], [-0.9, -10.6], [-1, -4], [-1.6, 3]])); line(p, 4, T.STONE, at([[-3.75, 3], [-2.8, -4], [-2.45, -10.6]]), 0.26, 0.2);
    for (const y of [-7.6, -3.6]) line(p, 4, T.INK, at([[-2.9, y], [2.9, y]]), 0.16);
    for (const [a, y] of [[-0.7, -8.6], [-0.9, -4.8], [-1.1, -0.6], [1.6, -6.4], [1.9, -1.8]]) { p.add(4, T.INK, at(rect(a - 0.26, y - 1.2, a + 0.26, y + 0.8))); if (a < 0) p.add(5, y < -8 ? T.WINDOW : T.LAVA, at(rect(a - 0.1, y - 0.5, a + 0.1, y + 0.6))); }
    shape(p, 6, T.TOWER_M, at([[-3.5, -10.6], [-3.7, -12.6], [3.7, -12.6], [3.5, -10.6]]), 0.24); p.add(8, T.TOWER_D, at([[0.8, -10.6], [0.8, -12.6], [3.7, -12.6], [3.5, -10.6]]));
    for (const [a, h, b] of [[-3, 4.6, -1], [-1.1, 3, -0.3], [1, 3.2, 0.3], [2.9, 5, 1]]) { shape(p, 8, a > 0 ? T.TOWER_M : T.ROCK_D, at([[a - 0.7, -12.5], [a + 0.7, -12.5], [a + b * 0.7 + 0.2, -12.5 - h * 0.6], [a + b * 0.2, -12.5 - h]]), 0.22); line(p, 10, T.STONE, at([[a - 0.6, -12.6], [a - 0.2 + b * 0.2, -12.5 - h * 0.6], [a + b * 0.2, -12.3 - h]]), 0.2, 0.05); }
    line(p, 10, T.STONE, at([[-3.6, -12.5], [3.6, -12.5]]), 0.24);
    // Wachfeuer: Schein liegt auf Zinnen, Kranz und oberem Schaft
    p.group(); p.add(0, T.LAVA, at(oval(0, -11.4, 3, 2.2, 14)), FIRE[1]); p.add(0, T.LAVA, at(oval(0, -13, 2.4, 1.8, 12)), FIRE[0]); for (const a of [-2.4, 2.2]) line(p, 1, T.LAVA_H, at([[a, -13], [a * 1.06, -14.6]]), 0.22, 0.05);
    p.add(2, T.LAVA, at([[-1.1, -12.5], [-1, -14], [-0.5, -13.5], [-0.1, -15.8], [0.4, -14.2], [0.9, -14.6], [1.1, -12.5]])); p.add(3, T.LAVA_H, at([[-0.55, -12.5], [-0.3, -13.6], [0.1, -14.4], [0.35, -13.4], [0.6, -12.5]]));
}
/** Zahn Mordors als Körper: geböschter Schaft, Kranz mit gekrümmten Hörnern, darüber das Wachfeuer. */
function toothBody(p, x) {
  const cd = -2.4;
  body(p, x, 3.4, (b) => {
    const piece = p.stage.open, tone = ([u, v]) => { const d = u * -0.72 + v * 0.34; return d > 0.5 ? T.ROCK_D : d > 0.02 ? T.TOWER_M : T.TOWER_D; };
    lathe(p, b, 0, [around(3.9, 0, cd), around(2.9, 7.4, cd), around(2.5, 14, cd)], tone, { ink: 0.3, foot: 2, each: ({ at, k, i }) => {
      line(p, 3, T.INK, [at(0, k ? 0.05 : 0.95), at(1, k ? 0.05 : 0.95)], 0.16);
      if (i % 2) for (const h of k ? [0.32, 0.7] : [0.4]) { const slit = (w, z0, z1) => [[-w, z0], [-w, z1], [w, z1], [w, z0]].map(([u, v]) => at(0.5 + u / 2.2, h + v / 7)); p.add(4, T.INK, slit(0.26, 0, 2)); p.add(5, k && i % 4 === 1 ? T.WINDOW : T.LAVA, slit(0.1, 0.2, 1.4)); }
    } });
    lathe(p, b, 6, [around(2.6, 13.8, cd), around(3.5, 15.2, cd), around(3.5, 16, cd)], tone, { ink: 0.24 });
    shape(p, 8, T.TOWER_D, around(3.5, 0, cd).pts.map((q) => b.at(...q, 16)), 0.2);
    const horns = Array.from({ length: 8 }, (_, i) => { const w = ((i + 0.5) / 8) * Math.PI * 2; return { w, h: i % 2 ? 4.8 : 3.1, y: b.at(Math.cos(w), Math.sin(w))[1] }; }).sort((u, v) => u.y - v.y);
    const half = b.at(0, 0)[1];
    const horn = ({ w, h }, l) => { const [c, s] = [Math.cos(w), Math.sin(w)], at = (r, side, z) => b.at(c * r - s * side, cd + s * r + c * side, z), m = tone([c, s]); shape(p, l, m, [at(3.4, -0.7, 15.9), at(3.7, -0.35, 16 + h * 0.6), at(3.2, 0, 16 + h), at(3.7, 0.35, 16 + h * 0.6), at(3.4, 0.7, 15.9)], 0.2); line(p, l + 2, T.STONE, [at(3.5, -0.5, 16), at(3.7, -0.2, 16 + h * 0.6), at(3.2, 0, 15.8 + h)], 0.18, 0.05); };
    horns.filter((q) => q.y < half).forEach((q) => horn(q, 9));
    upright(b, piece, cd, 16, () => {
      p.add(12, T.LAVA, oval(0, 1, 3, 2.2, 14), FIRE[1]); p.add(12, T.LAVA, oval(0, -0.6, 2.4, 1.8, 12), FIRE[0]);
      p.add(13, T.LAVA, [[-1.1, 0], [-1, -1.6], [-0.5, -1.1], [-0.1, -3.4], [0.4, -1.8], [0.9, -2.2], [1.1, 0]]); p.add(14, T.LAVA_H, [[-0.55, 0], [-0.3, -1.2], [0.1, -2], [0.35, -1], [0.6, 0]]);
    });
    horns.filter((q) => q.y >= half).forEach((q) => horn(q, 15));
  }, { half: 3.8, up: 20 });
}

function blackGate(p) {
  // Die Mauer endet im Fels: zwei Schultern, die in die Hänge der Kette auslaufen
  p.card(-20, 2.2, () => schulter(p, [[-31, 3.4], [-28, 0.4], [-24.6, -2.2], [-21.8, -6.6], [-18.6, -8.4], [-15.6, -12.6], [-12.4, -11.4], [-10, -6], [-10, 3.4]], -18), { slim: 0.55 });
  p.card(20, 2.2, () => schulter(p, [[10, 3.4], [10, -6], [12.8, -12], [15.4, -11.2], [18, -13.2], [21, -8], [24.4, -5.4], [27.4, -1], [32, 3.4]], 16.6), { slim: 0.55 });
  soil(p, 0, 3, 20, 4, T.MORD_M);
  // Wall aus zwei Lagen: unten geböschter Fels, darüber Quader
  p.more(() => gableHouse(p, 0, 2.2, 24.6, 9.8, { l: T.TOWER_M, d: T.TOWER_D }, { l: T.ROCK_D, d: T.TOWER_D }, { rh: 0, cren: true, dep: 5, win: 0, door: false, courses: true })); // der Wall hat Tiefe und eine Rückseite
  p.more(() => body(p, 0, 2.2, (b) => { // Torflügel nach Mordor hin
    const at = (pts, d) => pts.map(([u, v]) => [u, d, v]), N = [0, -1, 0], ash = { l: T.ASH, d: T.ASH };
    facet(p, b, 0, at([[-7, 0], [-7, 8.4], [-5.4, 9.6], [5.4, 9.6], [7, 8.4], [7, 0]], -5.1), N, { l: T.ROCK_D, d: T.ROCK_D }, 0.3);
    for (const s of [-1, 1]) { facet(p, b, 2, at([[s * 0.15, 0], [s * 0.15, 8.8], [s * 4.8, 8.8], [s * 6, 7.8], [s * 6, 0]], -5.2), N, ash, 0.2); for (const z of [2, 4.4, 6.8]) facet(p, b, 4, at([[s * 0.4, z], [s * 0.4, z + 0.6], [s * 5.8, z + 0.6], [s * 5.8, z]], -5.3), N, { l: T.TOWER_M, d: T.TOWER_M }, 0.14); }
  }, { near: 0.6, half: 7, up: 10 }));
  p.panel(0, 2.4, () => { p.group();
  shape(p, 0, T.TOWER_M, [[-13, 2.4], [-12, -7.6], [12, -7.6], [13, 2.4]], 0.32); p.add(2, T.MORD_D, [[-13, 2.4], [-12.6, -1.4], [-8, -0.6], [8, -0.6], [12.6, -1.4], [13, 2.4]]);
  for (let i = 0; i < 26; i++) { const x = -11.6 + p.rng() * 23, y = -7 + p.rng() * 6; line(p, 3, T.HATCH, [[x, y], [x + 0.7 + p.rng(), y]], 0.12); }
  for (let i = 0; i < 15; i++) { const x = -11.4 + i * 1.62, h = 1.3 + p.rng() * 1.1; shape(p, 3, T.ROCK_D, [[x - 0.5, -7.4], [x - 0.42, -7.4 - h * 0.6], [x + (i % 2 ? 0.3 : -0.3), -7.6 - h], [x + 0.5, -7.4]], 0.18); line(p, 5, T.STONE, [[x - 0.4, -7.5], [x - 0.34, -7.4 - h * 0.6], [x + (i % 2 ? 0.22 : -0.26), -7.5 - h]], 0.17, 0.05); } // gekrümmte Zinnen
  line(p, 4, T.STONE, [[-12, -7.5], [12, -7.5]], 0.34); p.add(3, T.ROCK_D, [[-12.3, -5], [-12, -7.4], [-8, -7.4], [-8.2, -4.6]]); // Kante, die das Restlicht fängt
  // Das eine Tor: zwei Flügel aus übereinander genieteten Eisenplatten
  p.group();
  shape(p, 0, T.ROCK_D, [[-7.6, 2.4], [-7, -6.6], [-5.6, -8.2], [5.6, -8.2], [7, -6.6], [7.6, 2.4]], 0.3); line(p, 2, T.STONE, [[-7, -6.5], [-5.6, -8], [5.6, -8], [7, -6.5]], 0.3); p.add(2, T.INK, [[-6.5, 2.4], [-6.1, -5.8], [-5, -7], [5, -7], [6.1, -5.8], [6.5, 2.4]]);
  for (const s of [-1, 1]) {
    const at = (pts) => pts.map(([a, b]) => [s * a, b]);
    shape(p, 3, T.ASH, at([[0.12, 2.3], [0.12, -6.8], [4.9, -6.8], [6, -5.7], [6.35, 2.3]]), 0.12);
    const plates = [[[0.3, 2.2], [0.3, -0.7], [3.2, -0.5], [3.3, 2.2]], [[3, 2.2], [2.9, -0.9], [6.1, -0.6], [6.2, 2.2]], [[0.3, -0.4], [0.3, -3.7], [2.5, -3.9], [2.7, -0.3]], [[2.4, -0.5], [2.3, -3.6], [6, -3.4], [6.05, -0.3]], [[0.3, -3.4], [0.3, -6.6], [3.4, -6.6], [3.3, -3.5]], [[3.1, -3.3], [3.2, -6.6], [4.8, -6.6], [5.85, -5.6], [5.95, -3.2]]];
    plates.forEach((c, i) => {
      const r = at(c), [mx, my] = [r.reduce((t, u) => t + u[0], 0) / r.length, r.reduce((t, u) => t + u[1], 0) / r.length];
      shape(p, 5 + i * 3, [T.ROCK_D, T.ASH, T.ASH, T.ROCK_D, T.ASH, T.ROCK_D][(i + (s > 0 ? 1 : 0)) % 6], r, 0.17); line(p, 7 + i * 3, T.STONE, [r[1], r[2]], 0.17, 0.08); // Lichtkante jeder Platte
      for (const [u, v] of r) p.add(7 + i * 3, T.STONE, oval(lerp(u, mx, 0.2), lerp(v, my, 0.2), 0.15, 0.15, 6));
    });
    p.add(26, T.EARTH, at([[4.2, -2.8], [4.7, -2.7], [4.6, -0.8], [4.3, 0.6]]), RUST); p.add(26, T.EARTH, at([[1.4, -5.8], [1.9, -5.8], [1.7, -3.6]]), RUST);
    shape(p, 27, T.TOWER_M, at([[0.12, -2.6], [2.6, -2.2], [2.6, -1.6], [0.12, -1.4]]), 0.14); // Riegelband
  }
  p.add(30, T.INK, rect(-0.12, -6.9, 0.12, 2.4)); });
  // Zähne Mordors: Die Türme waren einst Wachtürme Gondors, darauf sitzt der Umbau
  for (const s of [-1, 1]) {
    const x = s * 11.6, at = (pts) => pts.map(([a, b]) => [x + a, b]);
    either(p, () => toothArt(p, at), () => toothBody(p, x));
  }
  p.group(); for (const s of [-1, 1]) shape(p, 0, T.ROOF_RD, [[s * 9 - 0.8, -7], [s * 9 + 0.8, -7], [s * 9 + 0.7, -3], [s * 9 + 0.3, -3.8], [s * 9 - 0.1, -2.6], [s * 9 - 0.8, -3.6]], 0.14); // zerschlissene Tücher
  // Heerhaufen vor dem Tor, in der Mitte bleibt der Weg frei
  ruts(p, [[0.4, 2.8], [-0.4, 5], [1.2, 8]], 1.3, 0.4, T.INK);
  p.group();
  for (const [bx, by] of [[-8.6, 5], [-4.6, 6.1], [5.6, 5.7], [9.6, 4.8]]) for (let i = 0; i < 10; i++) { const x = bx + (i % 5) * 0.72 - 1.4 + (p.rng() - 0.5) * 0.3, y = by + Math.floor(i / 5) * 0.7 + (p.rng() - 0.5) * 0.2; p.add(i < 5 ? 0 : 2, T.INK, [[x - 0.22, y], [x - 0.26, y - 0.95], [x - 0.1, y - 1.35], [x + 0.12, y - 1.35], [x + 0.26, y - 0.9], [x + 0.2, y]]); line(p, i < 5 ? 0 : 2, T.TOWER_D, [[x + 0.3, y], [x + 0.34, y - 2.3]], 0.09); }
}

/** Rundturm der Númenórer, oben ausgebrochen. */
function oldTower(p, x, y, w, h, m, crown) {
  either(p, () => oldTowerArt(p, x, y, w, h, m, crown), () => { turret(p, x, y, w * 1.1, h, m, { roof: null, taper: 0.9, win: 3 }); p.stage.pieces.at(-1).crown?.(m, 0.8); });
}
function oldTowerArt(p, x, y, w, h, m, crown) {
  p.group();
  shape(p, 0, m.l, [[x - w * 0.58, y], [x - w / 2, y - h], ...crown.map(([a, b]) => [x + a * w, y - h - b]), [x + w / 2, y - h], [x + w * 0.58, y]], 0.24);
  p.add(2, m.d, [[x + w * 0.12, y], [x + w * 0.1, y - h], [x + w / 2, y - h], [x + w * 0.58, y]]);
  courses(p, 3, x, y, w, h, w * 0.9);
  for (const f of [0.35, 0.72]) line(p, 3, m === SCHWARZ ? T.STONE_L : T.TOWER_M, [[x - w * 0.54, y - h * f], [x + w * 0.54, y - h * f]], 0.3); // Bänder im anderen Stein
  for (const f of [0.22, 0.55, 0.84]) p.add(4, T.INK, [[x - w * 0.16, y - h * f], [x - w * 0.16, y - h * f - 1.1], [x - w * 0.08, y - h * f - 1.35], [x, y - h * f - 1.1], [x, y - h * f]]);
}
/** Rippen eines Schiffs auf der Helling, davor Balken und ein Zimmermann. */
function shipyard(p, x, y) {
  p.group(); p.add(0, T.SHADOW, oval(x, y + 0.3, 6, 0.7, 12));
  for (let i = 0; i < 6; i++) line(p, 0, T.BARK_D, [[x - 5 + i * 2, y + 0.5], [x - 4.5 + i * 2, y - 0.5]], 0.34);
  const keel = [[x - 5.6, y - 3.6, 0.3], [x - 4.8, y - 1.2, 0.5], [x - 2, y - 0.4, 0.55], [x + 3, y - 0.4, 0.5], [x + 5, y - 1.6, 0.45], [x + 6, y - 4.6, 0.2]];
  for (let i = 0; i < 9; i++) { const u = x - 4 + i * 1.02, h = 2.2 + Math.abs(i - 4) * 0.22; line(p, 1, T.BARK_D, chaikin([[u, y - 0.4], [u + 0.95, y - 1.1], [u + 1, y - h - 0.5]], 1, false), 0.24, 0.12); } // hintere Spanten
  shape(p, 2, T.BARK, tube(keel, 2), 0.16);
  shape(p, 4, T.BARK, [[x - 4.7, y - 1.3], [x - 2, y - 0.7], [x + 2, y - 0.7], [x + 1.6, y - 1.9], [x - 2, y - 1.8], [x - 5, y - 2.4]], 0.14); line(p, 6, T.HATCH, [[x - 4.8, y - 1.8], [x - 2, y - 1.2], [x + 1.8, y - 1.3]], 0.12); // erste Planken
  for (let i = 0; i < 9; i++) { const u = x - 4.2 + i * 1.05, h = 2.6 + Math.abs(i - 4) * 0.24; line(p, 7, T.BARK_L, chaikin([[u, y - 0.5], [u - 0.75, y - 1.2], [u - 0.65, y - h]], 1, false), 0.32, 0.16); }
  p.group(); line(p, 0, T.BARK_D, [[x + 7, y + 0.4], [x + 5.2, y - 7.4]], 0.34, 0.24); line(p, 0, T.BARK_D, [[x + 3.4, y + 0.2], [x + 5.2, y - 7.4]], 0.34, 0.24); line(p, 1, T.BARK_D, [[x + 5.2, y - 7.3], [x + 5, y - 3.6]], 0.1); line(p, 1, T.BARK, [[x + 4, y - 3.6], [x + 6.2, y - 3.3]], 0.36); // Zweibein mit Last
  southron(p, x - 1, y + 1.5, 0.23, 1, { pose: "reach", robe: T.EARTH, scarf: T.TOWER_M }); southron(p, x + 3.2, y + 1.3, 0.22, -1, { robe: T.ROOF_RD, scarf: T.SAND });
}
function umbar(p) {
  p.group(); const rise = fx({ foot: { y: 2.6, len: 5 }, a: 0.85 });
  p.flat(() => p.add(0, T.SAND_D, chaikin([[-20, 2.6], [-14, -2.4], [-7, -6], [2, -8], [10, -7], [16, -3], [21, 2.6]], 2), rise));
  // Zitadelle der Númenórer: schwarzer Stein mit hellen Lagen, der große Turm seit alters gebrochen
  oldTower(p, -7.6, -5, 3.2, 8.4, HELL, [[-0.3, 1], [-0.12, -0.4], [0.1, 0.5], [0.3, -0.7]]);
  block(p, 6.6, -6, 8, 6.4, SCHWARZ, { batter: 0.05, d: 5, door: false, beams: false });
  oldTower(p, 2.2, -6.4, 5, 13, SCHWARZ, [[-0.42, 1.6], [-0.25, 0.4], [-0.08, 1.9], [0.12, 0.7], [0.26, -0.6], [0.4, -1.5]]);
  p.group(); for (let i = 0; i < 4; i++) { const x = 4.4 + i * 1.7; p.add(0, T.STONE_L, [[x - 0.55, -6], [x - 0.55, -10.2], [x, -11], [x + 0.55, -10.2], [x + 0.55, -6]]); p.add(1, T.TOWER_D, [[x - 0.36, -6], [x - 0.36, -10], [x, -10.6], [x + 0.36, -10], [x + 0.36, -6]]); } // hohe Blendbögen
  p.group(); for (let i = 0; i < 6; i++) shape(p, 0, T.TOWER_M, rect(3 + i * 1.25, -13, 3.7 + i * 1.25, -12.2), 0.14);
  oldTower(p, 13.2, -4.4, 3, 7.4, SCHWARZ, [[-0.5, 0.9], [-0.2, 0.9], [-0.2, 0.2], [0.2, 0.2], [0.2, 0.9], [0.5, 0.9]]);
  p.group(); line(p, 0, T.BARK_D, [[13.2, -12.4], [13.2, -16.6]], 0.2); shape(p, 1, T.TOWER_M, [[13.2, -16.5], [15.4, -16.1], [17, -16.6], [16.4, -15.6], [17.1, -14.6], [15.2, -14.4], [13.2, -14.7]], 0.14); // schwarzes Tuch der Korsaren
  // Häuser der Haradrim, Stufe um Stufe zum Wasser
  const mud = [[-12, -2.6, 3.8, 2.8], [-3.6, -4.4, 3.6, 2.6], [0.6, -4.2, 3.4, 2.2], [9, -3.8, 3.8, 2.6], [15.8, -1.6, 3.6, 2.6], [-14.6, 0, 3.6, 2.4], [-9.4, -1.4, 3.8, 3], [-5.4, -1.8, 3.4, 2.4], [-1.4, -1.6, 3.6, 3], [3.6, -2, 3.8, 2.5], [7.4, -1.2, 3.4, 3], [11.8, -1.2, 3.8, 2.4], [17.4, 0.6, 3.4, 2.2]];
  mud.forEach(([x, y, w, h], i) => block(p, x, y, w, h, i % 5 === 2 ? KALK : LEHM, { door: false, ink: 0.16, beams: i % 2 === 0, win: [[-0.24, 0.35], [0.18, 0.4]] }));
  awning(p, -3.4, 0.2, 3.4, 1.9, T.ROOF_R); awning(p, 9.6, 0.4, 3.6, 1.8, T.ROOF_RD, T.TOWER_M);
  // Hafenmauer: unten schwarz und fugenlos, oben heller Stein, geflickt mit Lehm
  either(p, () => { p.group();
  shape(p, 0, T.TOWER_M, [[-8.6, 3], [-8.4, -0.8], [19.4, -0.8], [19.8, 3]], 0.26); p.add(2, T.STONE_L, [[-8.5, 0.4], [-8.4, -0.8], [19.4, -0.8], [19.5, 0.4]]); p.add(3, T.SAND, [[7, 0.4], [7.2, -0.8], [10.4, -0.8], [10, 0.1], [9.2, 0.4]]); p.add(3, T.TOWER_D, [[-8.6, 3], [-8.55, 2.2], [19.7, 2.2], [19.8, 3]]);
  for (let i = 0; i < 17; i++) if (i !== 5 && i !== 12) shape(p, 3, i > 9 && i < 12 ? T.SAND : T.STONE_L, rect(-8.2 + i * 1.66, -1.7, -7.3 + i * 1.66, -0.75), 0.14);
  for (const x of [-4.4, 5.4, 10.2, 15]) { shape(p, 5, T.TOWER_M, [[x - 0.9, 3.2], [x - 0.6, -0.2], [x + 0.6, -0.2], [x + 0.9, 3.2]], 0.18); p.add(7, T.TOWER_D, [[x + 0.1, 3.2], [x + 0.1, -0.2], [x + 0.6, -0.2], [x + 0.9, 3.2]]); } }, () => wallRun(p, [[-9, -5.4], [-8.6, 3], [19.6, 3], [19.4, -3.6]], 3.9, { l: T.TOWER_M, d: T.TOWER_D }, { size: 1 })); // Strebepfeiler
  for (const [x, h] of [[-9, 5.4], [19.4, 6]]) oldTower(p, x, 3.6, 3.4, h, SCHWARZ, [[-0.5, 0.8], [-0.22, 0.8], [-0.22, 0.1], [0.14, 0.1], [0.14, 0.8], [0.5, 0.8]]);
  for (const x of [-1.6, 2.6]) oldTower(p, x, 3.6, 2, 5.2, SCHWARZ, [[-0.5, 0.7], [0.1, 0.7], [0.2, 0], [0.5, 0.2]]);
  p.group(); opening(p, 0, 0.5, 3.4, 2.4, 3.6, T.TOWER_D, false, T.STONE_L); for (const x of [-0.2, 0.5, 1.2]) line(p, 2, T.ROCK_D, [[x, 3.3], [x, 0.7]], 0.14); // Wassertor mit Fallgitter
  shipyard(p, -16, 2.8);
}

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_minas_morgul: { draw: minasMorgul, scale: 0.8, up: 25, down: 8 },
  landmark_cirith_ungol: { draw: cirithUngol, scale: 0.62, up: 26, down: 4 },
  landmark_black_gate: { draw: blackGate, scale: 0.8, up: 21, down: 7 },
  landmark_umbar: { draw: umbar, scale: 0.9, up: 20, down: 10 },
  closeup_dead_marshes: { draw: deadMarshes, scale: 0.85, up: 10, down: 9 },
};

/** Eigene Fassungen der namenlosen Orte im Bereich, siehe doerfer.js. */
export const SMALL = { village_harad: haradVillage, village_rhun: rhunVillage, village_nurn: nurnVillage, orc_camp: orcLager };
