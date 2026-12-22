/** Entdeckungen und Streu-Elemente, Bereich Rohan und Gondor. Felder und Regeln: ../README.md. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, shape } from "../../hires_kit.js";
import * as R from "./draw_rohan.js";
import { ROHAN } from "./data_rohan.js";
import { GONDOR } from "./data_gondor.js";
import { COAST } from "./data_coast.js";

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

export const DETAILS = [...ROHAN, ...GONDOR, ...COAST];


export const SCATTER = [
  { id: "gondor-stuempfe", stage: 3, every: 13, scale: 0.85, up: 4.5, half: 3.6, shapes: [[3508, 1566, 30, 44], [3552, 1556, 34, 40], [3604, 1552, 42, 30], [3586, 1590, 46, 24]], variants: 12, draw: R.felled },
  { id: "gondor-pferde", stage: 2, every: 38, scale: 0.7, up: 5.6, half: 4, shapes: [[3850, 1625, 170, 62]], variants: 12, draw: horse },
];
