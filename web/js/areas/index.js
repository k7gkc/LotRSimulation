/** Führt die Dateien der vier Bereiche zusammen. Nur im Hintergrund-Prozess und im Schaukasten geladen. */

import * as eriador from "./eriador/places.js";
import * as rhovanion from "./rhovanion/places.js";
import * as gondor from "./gondor/places.js";
import * as mordor from "./mordor/places.js";
import * as eriadorNew from "./eriador/details.js";
import * as rhovanionNew from "./rhovanion/details.js";
import * as gondorNew from "./gondor/details.js";
import * as mordorNew from "./mordor/details.js";

const FILES = { eriador, rhovanion, gondor, mordor };
const each = (get) => Object.fromEntries(Object.entries(FILES).map(([area, m]) => [area, get(m)]));
export const PLACES_BY_AREA = each((m) => m.PLACES);
/** Eigene Fassungen namenloser Dörfer, Ruinen und Gräber je Bereich, freiwilliger Export SMALL in places.js. */
export const SMALL_BY_AREA = each((m) => ({ ...m }).SMALL ?? {});
export const AREA_PLACES = Object.assign({}, ...Object.values(PLACES_BY_AREA));

const NEW = { eriador: eriadorNew, rhovanion: rhovanionNew, gondor: gondorNew, mordor: mordorNew };
const merge = (key) => Object.entries(NEW).flatMap(([area, m]) => m[key].map((d) => ({ ...d, area })));
export const DETAILS = merge("DETAILS");
export const SCATTER = merge("SCATTER");
