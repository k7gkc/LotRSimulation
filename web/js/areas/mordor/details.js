/** Entdeckungen und Streu-Elemente, Bereich Mordor, Rhûn und Harad. Felder und Regeln: ../README.md. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { flag, line, oval, rect, shape, soil } from "../../hires_kit.js";

function mumak(p) {
  soil(p, 0, 0.4, 8, 1.4, T.SHADOW);
  p.group();
  for (const x of [-4.4, 2.6]) shape(p, 0, T.ROCK_D, [[x, -4], [x + 0.1, 0], [x + 2, 0], [x + 2.1, -4]], 0.26); // hintere Beine
  p.group();
  shape(p, 0, T.STONE, chaikin([[-6.6, -4.4], [-6, -8.2], [-2.6, -9.8], [2, -9.6], [5, -8.4], [5.6, -4.6], [3, -3], [-4, -3]], 2), 0.32);
  p.add(2, T.ROCK_D, chaikin([[-6.4, -4.6], [-2, -4.2], [3, -4.2], [5.4, -4.8], [3, -3], [-4, -3]], 1));
  for (const x of [-6, 1.4]) { shape(p, 2, T.STONE, [[x, -4.4], [x + 0.1, 0.4], [x + 2.4, 0.4], [x + 2.5, -4.4]], 0.28); for (let i = 0; i < 3; i++) p.add(4, T.WHITE_D, oval(x + 0.5 + i * 0.7, 0.2, 0.24, 0.2, 6)); }
  p.group();
  shape(p, 0, T.STONE, chaikin([[4.2, -9.4], [7.4, -10], [9.2, -8.2], [8.8, -5.8], [6.6, -5], [4.6, -6]], 2), 0.32);
  line(p, 2, T.INK, [[8.6, -6.6], [10, -4], [9.8, -1.6], [11, -0.8]], 1.7, 0.7); line(p, 3, T.STONE, [[8.6, -6.6], [10, -4], [9.8, -1.6], [11, -0.8]], 1.3, 0.45); // Rüssel
  for (const d of [0, 0.9]) { line(p, 4, T.INK, [[8, -5.6 + d], [10.4, -4 + d], [13, -4.8 + d]], 0.75, 0.2); line(p, 5, T.WHITE, [[8, -5.6 + d], [10.4, -4 + d], [12.8, -4.75 + d]], 0.5, 0.1); }
  shape(p, 4, T.ROCK_D, chaikin([[4.4, -9], [6.4, -9.2], [6.8, -6.4], [5.2, -5], [4, -6.8]], 2), 0.26); // Ohr
  p.add(6, T.INK, oval(7.8, -8, 0.24, 0.24, 7));
  p.group(); // Kriegsturm der Haradrim
  shape(p, 0, T.ROOF_R, [[-4.6, -9], [2.6, -9.2], [3, -6.4], [-5, -6.2]], 0.24);
  for (let i = 0; i < 6; i++) p.add(2, T.GOLD, [[-4.6 + i * 1.3, -6.7], [-4 + i * 1.3, -7.5], [-3.4 + i * 1.3, -6.7]]);
  shape(p, 2, T.BARK_L, rect(-3.8, -13, 1.8, -9.2), 0.28);
  for (let i = 0; i < 3; i++) line(p, 4, T.BARK_D, [[-3.8, -10.1 - i], [1.8, -10.1 - i]], 0.16);
  flag(p, 5, -1, -13, 4, T.ROOF_R);
}

function bones(p, v) {
  for (let i = 0; i < 4 + (v % 3); i++) line(p, 0, T.WHITE_D, [[-2 + i * 0.8, 0.3], [-2.2 + i * 0.8, -1], [-1.5 + i * 0.8, -1.7]], 0.3, 0.12); // Rippen
  line(p, 1, T.WHITE, [[-2.6, 0.3], [1.8, 0.2]], 0.34, 0.2);
  shape(p, 2, T.WHITE, chaikin([[1.6, 0.4], [1.8, -0.9], [2.8, -1.2], [3.8, -0.2], [3.4, 0.4]], 1), 0.16);
  p.add(4, T.INK, oval(2.6, -0.45, 0.2, 0.2, 6));
}

export const DETAILS = [
  {
    id: "mordor-mumak", x: 4180, y: 2480, stage: 1, scale: 1, up: 18, down: 2, half: 13.5, clear: true,
    name_de: "Mûmak der Haradrim", name_en: "Mûmak of the Haradrim",
    text_de: "Die Kriegselefanten aus dem Süden tragen Türme voller Bogenschützen. Hobbits kennen sie nur als Olifanten aus alten Reimen.",
    text_en: "The war beasts of the South carry towers full of archers. Hobbits know them only as Oliphaunts from old rhymes.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: mumak,
  },
];

export const SCATTER = [
  { id: "mordor-knochen", stage: 2, every: 46, scale: 0.8, up: 2.2, half: 4, shapes: [[4420, 1790, 180, 80], [4600, 2900, 420, 300]], draw: bones },
];
