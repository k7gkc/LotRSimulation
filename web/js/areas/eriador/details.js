/** Entdeckungen und Streu-Elemente, Bereich Eriador. Felder und Regeln: ../README.md. */

import { TONE as T, blob, lerp } from "../../hires_art.js";
import { TAU, line, oval, shape, tufts } from "../../hires_kit.js";

function oldManWillow(p) {
  tufts(p, 0, 0.6, 7, 2);
  p.group();
  for (const [x, y] of [[-6, 1.2], [-3.4, 1.8], [3.8, 1.7], [6.4, 0.9]]) line(p, 0, T.BARK_D, [[x * 0.25, -1.6], [x * 0.6, 0.2], [x, y]], 1.1, 0.2); // Wurzeln
  p.group();
  shape(p, 0, T.BARK, [[-2.6, 0.6], [-2.2, -3], [-3, -6.6], [-1.4, -8.4], [1.2, -8.6], [2.8, -6.4], [2, -3], [2.7, 0.6]], 0.3);
  p.add(2, T.BARK_D, [[0.8, 0.6], [0.7, -4], [1.4, -8.4], [2.8, -6.4], [2, -3], [2.7, 0.6]]);
  p.add(3, T.INK, [[-0.5, 0.3], [-0.9, -2.4], [-0.1, -4.4], [0.5, -2.2], [0.3, 0.3]]); // der Spalt
  for (const s of [-1, 1]) line(p, 3, T.INK, [[s * 1.5 - 0.6, -5.9], [s * 1.4, -5.5], [s * 1.5 + 0.5, -5.9]], 0.24);
  p.group();
  for (let i = 0; i < 6; i++) { const x = -5 + i * 2; shape(p, 0, i % 2 ? T.LEAF_D : T.MOSS, blob(x, -9.4 - Math.sin((i / 5) * Math.PI) * 2.4, 2.4, 1.9, 9, p.rng, 0.2), 0.22); }
  p.group();
  for (let i = 0; i < 22; i++) { const x = -7.2 + i * 0.68, y0 = -8.6 - Math.sin((i / 21) * Math.PI) * 1.8; line(p, i % 2, i % 3 ? T.LEAF_M : T.LEAF_D, [[x, y0], [x + 0.3, lerp(y0, -2, 0.5)], [x + (p.rng() - 0.5), -3.6 + p.rng() * 2.6]], 0.42, 0.1); }
}

function meadowFlowers(p, v) {
  const tone = [T.WHITE, T.GOLD, T.ROOF_R, T.ROOF_B][v % 4];
  for (let i = 0; i < 5; i++) {
    const x = (p.rng() - 0.5) * 5, y = (p.rng() - 0.5) * 2;
    line(p, 0, T.LEAF_D, [[x, y], [x + 0.1, y - 1.1]], 0.16, 0.08);
    for (let k = 0; k < 5; k++) p.add(1, tone, oval(x + 0.1 + Math.cos((k / 5) * TAU) * 0.3, y - 1.3 + Math.sin((k / 5) * TAU) * 0.26, 0.2, 0.18, 6));
    p.add(2, T.GOLD_D, oval(x + 0.1, y - 1.3, 0.14, 0.12, 6));
  }
}

export const DETAILS = [
  {
    id: "eriador-alter-weidenmann", x: 3112, y: 1090, stage: 2, scale: 0.75, up: 14, down: 2.5, half: 8, clear: true,
    name_de: "Der Alte Weidenmann", name_en: "Old Man Willow",
    text_de: "Die uralte Weide am Ufer der Weidenwinde lullt Wanderer in den Schlaf und schließt sie in ihren Spalten ein.",
    text_en: "The ancient willow by the Withywindle lulls travellers to sleep and closes its cracks around them.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 6", draw: oldManWillow,
  },
];

export const SCATTER = [
  { id: "eriador-wiesenblumen", stage: 3, every: 17, scale: 0.6, up: 2, half: 3, shapes: [[2985, 1050, 150, 95]], draw: meadowFlowers },
];
