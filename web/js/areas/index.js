/** Führt die Dateien der vier Bereiche und der Pakete zusammen. Nur im Hintergrund-Prozess und im Schaukasten geladen. */

import * as eriador from "./eriador/places.js";
import * as rhovanion from "./rhovanion/places.js";
import * as gondor from "./gondor/places.js";
import * as mordor from "./mordor/places.js";
import * as eriadorNew from "./eriador/details.js";
import * as rhovanionNew from "./rhovanion/details.js";
import * as gondorNew from "./gondor/details.js";
import * as mordorNew from "./mordor/details.js";
import * as szenen from "../pakete/szenen/index.js";
import * as bauwerke from "../pakete/bauwerke/index.js";
import * as landschaft from "../pakete/landschaft/index.js";
import * as feinschliff from "../pakete/feinschliff/index.js";
import { areaAt } from "./list.js";

const PLACE_FILES = { eriador, rhovanion, gondor, mordor };
const DETAIL_FILES = { eriador: eriadorNew, rhovanion: rhovanionNew, gondor: gondorNew, mordor: mordorNew };
const PACK_FILES = { szenen, bauwerke, landschaft, feinschliff };
const packs = Object.entries(PACK_FILES);

/** Fehler zwischen den Paketen: unbekannte oder doppelt vergebene Motive. [{ pack, text }] */
export const CONFLICTS = [];
const owner = new Map();
function claim(pack, what) {
  if (owner.has(what)) CONFLICTS.push(...[pack, owner.get(what)].map((p) => ({ pack: p, text: `${what} ändern zwei Pakete: ${owner.get(what)} und ${pack}` })));
  else owner.set(what, pack);
}

const old = (key) => Object.entries(DETAIL_FILES).flatMap(([area, m]) => m[key].map((d) => ({ ...d, area })));
const known = new Set(["DETAILS", "SCATTER"].flatMap(old).map((d) => d.id)), redraw = new Map();
for (const [pack, m] of packs) {
  for (const [id, fields] of Object.entries(m.REDRAW)) {
    claim(pack, id);
    if (known.has(id)) redraw.set(id, { ...fields, id, pack });
    else CONFLICTS.push({ pack, text: `REDRAW: "${id}" gibt es in den vier Bereichen nicht` });
  }
  for (const name of Object.keys(m.PLACES)) claim(pack, `Ort ${name}`);
  for (const [area, kinds] of Object.entries(m.SMALL)) {
    if (!DETAIL_FILES[area]) CONFLICTS.push({ pack, text: `SMALL: Bereich "${area}" gibt es nicht` });
    for (const kind of Object.keys(kinds)) claim(pack, `${kind} in ${area}`);
  }
}

/** area: wo es liegt, pack: welches Paket es gezeichnet hat. */
const merge = (key) => [
  ...old(key).map((d) => (redraw.has(d.id) ? { ...d, ...redraw.get(d.id) } : d)),
  ...packs.flatMap(([pack, m]) => m[key].map((d) => ({ ...d, pack, area: areaAt(...(d.shapes?.[0] ?? [d.x, d.y])) }))),
];
export const DETAILS = merge("DETAILS");
export const SCATTER = merge("SCATTER");

/** Benannte Orte je Bereich und Paket. Eine Fassung aus einem Paket geht vor. */
export const PLACES_BY = Object.fromEntries(Object.entries({ ...PLACE_FILES, ...PACK_FILES }).map(([id, m]) => [id, m.PLACES]));
export const AREA_PLACES = Object.assign({}, ...Object.values(PLACES_BY));
/** Eigene Fassungen namenloser Dörfer, Ruinen und Gräber je Bereich, freiwilliger Export SMALL in places.js. */
export const SMALL_BY_AREA = Object.fromEntries(Object.entries(PLACE_FILES).map(([area, m]) => [area, Object.assign({}, { ...m }.SMALL, ...packs.map(([, q]) => q.SMALL[area]))]));

/** Gehört ein Motiv zu diesem Bereich oder Paket? */
export const belongs = (d, scope) => d.area === scope || d.pack === scope;
/** Namenlose Dörfer eines Bereichs oder Pakets: [[Sorte, Zeichnung]]. */
export const smallOf = (scope) => (PACK_FILES[scope] ? Object.values(PACK_FILES[scope].SMALL).flatMap(Object.entries) : Object.entries(SMALL_BY_AREA[scope]));
