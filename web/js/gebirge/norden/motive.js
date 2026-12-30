/**
 * Entdeckungen und Streu-Elemente: Angmar, Gundabad und Graue Berge (Ered Mithrin). Felder wie in areas/README.md.
 * Zeichnungen: motive_angmar.js, motive_gundabad.js, motive_grau.js, motive_streu.js. Stift: motive_stift.js.
 */

import { ANGMAR_FUNDE } from "./motive_angmar.js";
import { GUNDABAD_FUNDE } from "./motive_gundabad.js";
import { GRAUE_FUNDE } from "./motive_grau.js";
import { STREU } from "./motive_streu.js";

export const DETAILS = [...ANGMAR_FUNDE, ...GUNDABAD_FUNDE, ...GRAUE_FUNDE];
export const SCATTER = STREU;
