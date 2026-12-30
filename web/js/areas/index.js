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
import * as stimmung from "../pakete/stimmung/index.js";
import * as eriadorNear from "./eriador/nah.js";
import * as rhovanionNear from "./rhovanion/nah.js";
import * as gondorNear from "./gondor/nah.js";
import * as mordorNear from "./mordor/nah.js";
import * as blaueBerge from "../gebirge/blaue_berge/motive.js";
import * as weisseBerge from "../gebirge/weisse_berge/motive.js";
import * as nebelgebirge from "../gebirge/nebelgebirge/motive.js";
import * as norden from "../gebirge/norden/motive.js";
import * as mordorBerge from "../gebirge/mordor/motive.js";
import * as eisenberge from "../gebirge/eisenberge/motive.js";
import * as rand from "../gebirge/rand/motive.js";
import { areaAt } from "./list.js";
import { fitted } from "./sizes.js";

const PLACE_FILES = { eriador, rhovanion, gondor, mordor };
const DETAIL_FILES = { eriador: eriadorNew, rhovanion: rhovanionNew, gondor: gondorNew, mordor: mordorNew };
const PACK_FILES = { szenen, bauwerke, landschaft, feinschliff, stimmung };
const packs = Object.entries(PACK_FILES);
/** Der Blick aus der Nähe: Neues und Verbessertes je Bereich, geht allem Älteren vor. Felder: README.md, Abschnitt „nah.js“. */
const NEAR_FILES = { eriador: eriadorNear, rhovanion: rhovanionNear, gondor: gondorNear, mordor: mordorNear };
const nears = Object.entries(NEAR_FILES);
/** Motive der sieben Gebirge, pack ist gebirge-<id>. */
const PEAK_FILES = Object.entries({ blaue_berge: blaueBerge, weisse_berge: weisseBerge, nebelgebirge, norden, mordor: mordorBerge, eisenberge, rand });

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
const numbered = (list) => list.map((d, n) => ({ ...d, n })); // Nummer für die Verteilung, damit Neues oder Gestrichenes nichts verschiebt
const numberOf = (id) => 1000 + ([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 90000);
const before = (key) => numbered([
  ...old(key).map((d) => (redraw.has(d.id) ? { ...d, ...redraw.get(d.id) } : d)),
  ...packs.flatMap(([pack, m]) => m[key].map((d) => ({ ...d, pack, area: areaAt(...(d.shapes?.[0] ?? [d.x, d.y])) }))),
]);
const older = { DETAILS: before("DETAILS"), SCATTER: before("SCATTER") };
const byId = new Map(Object.values(older).flat().map((d) => [d.id, d])), better = new Map();
for (const [area, m] of nears) {
  for (const [id, fields] of Object.entries(m.REDRAW)) {
    const d = byId.get(id), foreign = d && (d.shapes ? d.shapes.some(([x, y]) => areaAt(x, y) !== area) : d.area !== area);
    if (!d || foreign) CONFLICTS.push({ pack: area, text: `REDRAW in nah.js: "${id}" ${d ? "liegt auch in einem anderen Bereich, bitte ins Protokoll statt ändern" : "gibt es nicht"}` });
    else better.set(id, fields);
  }
}
/** near: aus nah.js, neu oder dort überarbeitet. */
const merge = (key) => [
  ...older[key].filter((d) => !better.get(d.id)?.gone).map((d) => (better.has(d.id) ? { ...d, ...better.get(d.id), id: d.id, near: true } : d)),
  ...nears.flatMap(([area, m]) => m[key].map((d) => ({ ...d, area, near: true, n: numberOf(d.id) }))),
  ...PEAK_FILES.flatMap(([id, m]) => m[key].map((d) => ({ ...d, pack: `gebirge-${id}`, area: areaAt(...(d.shapes?.[0] ?? [d.x, d.y])), near: true, n: numberOf(d.id) }))),
];
export const DETAILS = merge("DETAILS").map((d) => fitted(d));
export const SCATTER = merge("SCATTER").map((d) => fitted(d, true));

/** Benannte Orte je Bereich und Paket. Eine Fassung aus einem Paket geht vor. */
export const PLACES_BY = Object.fromEntries(Object.entries({ ...PLACE_FILES, ...PACK_FILES }).map(([id, m]) => [id, { ...m.PLACES, ...NEAR_FILES[id]?.PLACES }]));
export const AREA_PLACES = Object.assign({}, ...Object.values(PLACES_BY), ...nears.map(([, m]) => m.PLACES));
/** Orte und Dörfer aus nah.js, für die Ansicht „nur Neues“ im Schaukasten. */
export const NEAR_PLACES = Object.fromEntries(nears.map(([area, m]) => [area, m.PLACES]));
export const NEAR_SMALL = Object.fromEntries(nears.map(([area, m]) => [area, Object.entries(m.SMALL)]));
/** Eigene Fassungen namenloser Dörfer, Ruinen und Gräber je Bereich, freiwilliger Export SMALL in places.js. */
export const SMALL_BY_AREA = Object.fromEntries(Object.entries(PLACE_FILES).map(([area, m]) => [area, Object.assign({}, { ...m }.SMALL, ...packs.map(([, q]) => q.SMALL[area]), NEAR_FILES[area].SMALL)]));

/** Gehört ein Motiv zu diesem Bereich oder Paket? */
export const belongs = (d, scope) => d.area === scope || d.pack === scope;
/** Namenlose Dörfer eines Bereichs oder Pakets: [[Sorte, Zeichnung]]. */
export const smallOf = (scope) => (PACK_FILES[scope] ? Object.values(PACK_FILES[scope].SMALL).flatMap(Object.entries) : Object.entries(SMALL_BY_AREA[scope] ?? {}));
