/**
 * Entdeckungen und Streu-Elemente: Blaue Berge (Ered Luin). Felder wie in areas/README.md.
 * Leitmotiv: Spuren von Völkern, die hier durchzogen oder blieben, vom Berg fast wieder verschluckt.
 */

import { VOELKER } from "./motive_voelker.js";
import { NATUR } from "./motive_natur.js";

export { SCATTER } from "./motive_streu.js";
export const DETAILS = [...VOELKER, ...NATUR];
