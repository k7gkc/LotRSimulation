/** Entdeckungen und Streu-Elemente, Bereich Nebelgebirge und Rhovanion. Felder und Regeln: ../README.md. */

import { TONE as T } from "../../hires_art.js";
import { MAT, TAU, column, line, oval, rubble, shape, tufts } from "../../hires_kit.js";

function durinsStone(p) {
  tufts(p, 0, 0.8, 6, 1.6);
  rubble(p, 0, 0.8, 4.6, 7, MAT.stone);
  column(p, 0, 0.4, 2.2, 8.4, MAT.stone);
  p.group();
  shape(p, 0, T.STONE_L, [[-1.5, -7.6], [-1.2, -9.4], [-0.3, -8.6], [0.4, -10.2], [1.4, -8.8], [1.5, -7.6]], 0.24); // abgebrochen
  for (let i = 0; i < 4; i++) line(p, 2, T.HATCH, [[-0.7, -2 - i * 1.4], [-0.2, -2.5 - i * 1.4], [0.4, -1.9 - i * 1.4]], 0.14); // verwitterte Runen
  p.add(3, T.MOSS, [[-1.1, 0.4], [-1.1, -2.6], [-0.7, -1.4], [-0.4, 0.4]]);
}

function elanor(p) {
  for (let i = 0; i < 4; i++) {
    const x = (p.rng() - 0.5) * 4.4, y = (p.rng() - 0.5) * 1.8, tone = i % 3 ? T.GOLD : T.WHITE; // Elanor golden, Niphredil weiß
    line(p, 0, T.LEAF_D, [[x, y], [x, y - 1.2]], 0.15, 0.08);
    p.add(1, tone, Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 0.2 : 0.62; return [x + Math.sin((k / 10) * TAU) * r, y - 1.5 - Math.cos((k / 10) * TAU) * r]; }));
    p.add(2, T.GOLD_D, oval(x, y - 1.5, 0.13, 0.13, 6));
  }
}

export const DETAILS = [
  {
    id: "rhovanion-durins-stein", x: 3735, y: 1323, stage: 3, scale: 0.6, up: 11, down: 2, half: 6, clear: true,
    name_de: "Durins Stein", name_en: "Durin's Stone",
    text_de: "Die geborstene Säule steht am Spiegelsee, wo Durin der Unsterbliche zum ersten Mal ins Wasser blickte.",
    text_en: "The broken column stands beside the Mirrormere, where Durin the Deathless first looked into the water.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: durinsStone,
  },
];

export const SCATTER = [
  { id: "rhovanion-elanor", stage: 3, every: 14, scale: 0.65, up: 2.4, half: 2.6, shapes: [[3845, 1350, 85, 62]], draw: elanor },
];
