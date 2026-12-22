/** Entdeckungen und Streu-Elemente, Bereich Rohan und Gondor. Felder und Regeln: ../README.md. */

import { TONE as T, chaikin, fx } from "../../hires_art.js";
import { domeRing, line, shape, tufts } from "../../hires_kit.js";

function snowmanesHowe(p) {
  const foot = fx({ foot: { y: 0.6, len: 1.6 } });
  p.add(0, T.GRASS, domeRing(0, 0.6, 7, 4.4, 16), foot);
  p.add(1, T.HILL_D, [[2, 0.6], [3.4, -2.8], [5.6, -1.6], [7, 0.6]], foot);
  p.add(1, T.GRASS_L, chaikin([[-5, -1], [-2, -3.4], [1, -3.6], [-2, -2]], 2), foot);
  tufts(p, 0, -0.4, 6, 2);
  p.group();
  shape(p, 0, T.STONE_L, [[-1.1, -3.2], [-1, -6.6], [0, -7.4], [1, -6.6], [1.1, -3.2]], 0.26);
  line(p, 2, T.HATCH, [[-0.5, -5.6], [0.5, -5.6]], 0.14); line(p, 2, T.HATCH, [[-0.5, -4.8], [0.5, -4.8]], 0.14);
}

/** Pferd von der Seite. v bestimmt Fell, Blickrichtung und ob es grast. */
function horse(p, v) {
  const s = v % 2 ? 1 : -1, coat = [T.BARK, T.BARK_L, T.WHITE_D, T.BARK_D][v % 4], graze = v % 3 === 0;
  const at = (pts) => pts.map(([x, y]) => [x * s, y]);
  for (const x of [-1.9, -1.2, 1.3, 2]) line(p, 0, T.BARK_D, at([[x, -1.8], [x + 0.1, -0.9], [x, 0]]), 0.42, 0.26);
  p.group();
  shape(p, 0, coat, chaikin(at([[-2.6, -3], [-1, -3.4], [1, -3.2], [2.4, -3.3], [2.5, -1.9], [0.6, -1.5], [-1.4, -1.5], [-2.6, -2]]), 2), 0.2);
  const neck = graze ? [[1.8, -3.1], [3.4, -2], [4.2, -0.5], [3.7, -0.1], [3.1, -0.8], [1.9, -1.9]] : [[1.6, -3], [2.6, -5], [3.4, -5.4], [4.5, -4.4], [4.2, -4], [3.2, -4.2], [2.5, -2]];
  shape(p, 0, coat, chaikin(at(neck), 1), 0.2);
  line(p, 2, T.INK, at(graze ? [[1.9, -3.2], [3.4, -2.2], [4, -1]] : [[1.4, -3.3], [2.4, -5], [3.2, -5.5]]), 0.5, 0.2); // Mähne
  line(p, 2, T.INK, at([[-2.5, -3], [-3.3, -2.2], [-3.2, -1]]), 0.5, 0.12);
}

export const DETAILS = [
  {
    id: "gondor-schneemaehnes-grab", x: 4124, y: 1856, stage: 3, scale: 0.55, up: 8, down: 1.5, half: 7.5, clear: true, days: [176, 100000],
    name_de: "Schneemähnes Grab", name_en: "Snowmane's Howe",
    text_de: "Nach der Schlacht auf dem Pelennor wurde hier König Théodens Pferd begraben. Auf dem Hügel wächst das Gras besonders grün.",
    text_en: "King Théoden's horse was buried here after the battle on the Pelennor. The grass grows greener on this mound.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6", draw: snowmanesHowe,
  },
];

export const SCATTER = [
  { id: "gondor-pferde", stage: 2, every: 38, scale: 0.7, up: 5.6, half: 4, shapes: [[3850, 1625, 170, 62]], variants: 12, draw: horse },
];
