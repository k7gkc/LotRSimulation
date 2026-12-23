/**
 * Wahrzeichen als Vektor (hires_places.js): sucht zu jedem benannten Ort aus symbols*.geojson die Zeichnung
 * und legt sie auf die Karte. Die Zeichnungen selbst liegen je Bereich in areas/<bereich>/places.js,
 * hier stehen nur die Standard-Zeichnungen für Orte ohne eigene. Aufgerufen von hires_worker.js.
 *
 * Lokale Koordinaten: (0, 0) = Mitte der Grundlinie, x nach rechts, y nach unten, etwa ±20 breit.
 * Licht kommt von links oben. Eine Einheit entspricht `scale` Daten-Pixeln.
 */

import { dataToLngLat } from "./proj.js";
import { placeFx, hashXY } from "./hires_art.js";
import { Pen } from "./hires_kit.js";
import { stoneBridge, ford, namedVillage } from "./hires_small.js";
import { smallTown, smallHarbor, smallRuin, darkFort } from "./hires_commons.js";
import { AREA_PLACES } from "./areas/index.js";
import { rangeNear } from "./ranges.js";
import { shoreOf, shoreShift } from "./shore.js";

/** Für Orte ohne eigene Zeichnung. Ein Bereich kann jeden davon über den englischen Namen ersetzen. */
const STANDARD = {
  landmark_atlas_town: { draw: (p, v) => smallTown(p, v), scale: 0.62, up: 14, down: 6 },
  landmark_atlas_harbor: { draw: smallHarbor, scale: 0.68, up: 17, down: 8 },
  landmark_atlas_ruin: { draw: smallRuin, scale: 0.62, up: 13, down: 6 },
  landmark_atlas_fort: { draw: darkFort, scale: 0.55, up: 15, down: 6 },
  icon_village_dot: { draw: namedVillage, scale: 0.58, up: 10, down: 8 },
  icon_ford_mark: { draw: (p, v, props) => (/bridge/i.test(props.name_en) ? stoneBridge(p, 0, 22, 4, 3) : ford(p)), scale: 0.6, up: 8, down: 6 },
};

function specOf({ sprite, name_en }) {
  if (Object.hasOwn(STANDARD, sprite)) return Object.hasOwn(AREA_PLACES, name_en) ? AREA_PLACES[name_en] : STANDARD[sprite];
  if (sprite === "icon_beacon_peak") return name_en === "Ravenhill" ? AREA_PLACES.Ravenhill : null; // die Leuchtfeuer zeichnet hires_art.js
  return Object.hasOwn(AREA_PLACES, sprite) ? AREA_PLACES[sprite] : null;
}

/** Die Übersichts-Symbole sitzen 8 Daten-Pixel über dem Ort, damit ihr Fuß auf ihm steht. */
const GROUND_DY = 8;
const groundDy = (sprite) => (sprite.startsWith("icon_") ? 0 : GROUND_DY);

/** Gehört ein Symbol zu den benannten Orten? */
export const isPlace = (props) => Boolean(specOf(props));

/** Platzbedarf der Zeichnungen je Ort in Daten-Pixeln, damit die Beschriftung daneben steht. */
export function placeExtents(places) {
  const out = {};
  for (const { props } of places) {
    const { scale, up, down } = specOf(props);
    const [dx, dy] = shoreShift(props.name_en);
    out[props.name_de] = { up: up * scale, down: down * scale, dx, dy };
  }
  return out;
}

/** Kasten der Zeichnung in Daten-Pixeln. */
export function placeBox(props, x, y) {
  const { scale, up, down, half = 18 } = specOf(props), gy = y + groundDy(props.sprite);
  return [x - half * scale, gy - up * scale, x + half * scale, gy + down * scale];
}

/** Zeichnet einen Ort in lokalen Koordinaten: Liste aus { sk, tone, polys }. */
export function drawPlace(props, x, y) {
  let seed = hashXY(x, y, 0x2f6e2b1);
  if (props.sprite.startsWith("icon_")) seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) >>> 0; // sonst gleichen sich Nachbardörfer
  const pen = new Pen(seed);
  pen.range = rangeNear(x, y)?.style ?? null;
  pen.shore = shoreOf(props.name_en);
  specOf(props).draw(pen, seed % 97, props);
  return [...pen.items.values()];
}

/** Zeichnet einen Ort in Daten-Pixeln nach out.raw(). Orte liegen über Bergen und Wäldern. */
export function buildPlace({ x, y, props, rank }, out) {
  const { scale } = specOf(props);
  const gy = y + groundDy(props.sprite);
  for (const { sk, tone, polys, fx: f } of drawPlace(props, x, y)) {
    out.raw(60000 * 1024 + rank * 8192 + sk, tone, polys.map((ring) => ring.map(([lx, ly]) => [x + lx * scale, gy + ly * scale])), placeFx(f, gy, scale));
  }
}

/** Unsichtbare Klickflächen der Orte als GeoJSON-Features. places: [{ x, y, props }]. */
export function placeHits(places) {
  return places.map(({ x, y, props }) => {
    const { scale, up, down } = specOf(props);
    const gy = y + groundDy(props.sprite), hw = 18 * scale;
    const { name_de, name_en, cat, sprite, tier } = props;
    const ring = [[x - hw, gy - up * scale], [x + hw, gy - up * scale], [x + hw, gy + down * scale], [x - hw, gy + down * scale], [x - hw, gy - up * scale]];
    return { type: "Feature", properties: { name_de, name_en, cat, sprite, tier }, geometry: { type: "Polygon", coordinates: [ring.map(([a, b]) => dataToLngLat(a, b))] } };
  });
}
