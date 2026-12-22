/** Führt die Dateien der vier Bereiche zusammen. Nur im Hintergrund-Prozess und im Schaukasten geladen. */

import { PLACES as eriador } from "./eriador/places.js";
import { PLACES as rhovanion } from "./rhovanion/places.js";
import { PLACES as gondor } from "./gondor/places.js";
import { PLACES as mordor } from "./mordor/places.js";
import * as eriadorNew from "./eriador/details.js";
import * as rhovanionNew from "./rhovanion/details.js";
import * as gondorNew from "./gondor/details.js";
import * as mordorNew from "./mordor/details.js";

export const PLACES_BY_AREA = { eriador, rhovanion, gondor, mordor };
export const AREA_PLACES = Object.assign({}, ...Object.values(PLACES_BY_AREA));

const NEW = { eriador: eriadorNew, rhovanion: rhovanionNew, gondor: gondorNew, mordor: mordorNew };
const merge = (key) => Object.entries(NEW).flatMap(([area, m]) => m[key].map((d) => ({ ...d, area })));
export const DETAILS = merge("DETAILS");
export const SCATTER = merge("SCATTER");
