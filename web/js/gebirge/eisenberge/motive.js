/** Entdeckungen und Streu-Elemente: Eisenberge. Felder wie in areas/README.md. */

import { ANLAGEN } from "./motive_anlagen.js";
import { FUNDE } from "./motive_funde.js";
import { STREU } from "./motive_streu.js";

export const DETAILS = [...ANLAGEN, ...FUNDE];
export const SCATTER = STREU;
