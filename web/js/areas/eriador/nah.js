/**
 * Eriador aus der Nähe: Neues und Verbessertes, vor allem für Stufe 5 und 6 (ab 11x und ab 16x).
 * Führt zusammen, was die eigenen Dateien daneben (nah_*.js) beitragen. Felder: ../README.md, Abschnitt „nah.js“.
 */

import { PLACES, SMALL } from "./nah_orte.js";
import { REDRAW } from "./nah_szenen.js";
import { WEST } from "./nah_west.js";
import { OST } from "./nah_ost.js";
import { NEU } from "./nah_neu.js";
import { NEU3 } from "./nah_neu3.js";
import { SCATTER as STREU } from "./nah_streu.js";
import { TAL, UFER } from "./nah_tal.js";

export const DETAILS = [...WEST, ...OST, ...NEU, ...NEU3, ...TAL];
/** Vorhandenes Motiv dieses Bereichs ändern: { "id": { x, y, scale, draw … } }, streichen: { "id": { gone: true } }. */
export const SCATTER = [...STREU, ...UFER];
export { PLACES, REDRAW, SMALL };
