/** Entdeckungen und Streu-Elemente, Bereich Rohan und Gondor. Felder und Regeln: ../README.md. */

import { ROHAN } from "./data_rohan.js";
import { GONDOR } from "./data_gondor.js";
import { COAST } from "./data_coast.js";
import { WEST } from "./data_west.js";

export const DETAILS = [...ROHAN, ...GONDOR, ...COAST, ...WEST];
export { SCATTER } from "./scatter.js";
