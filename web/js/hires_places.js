/**
 * Wahrzeichen als Vektor (hires_places.js): sucht zu jedem benannten Ort aus symbols*.geojson die Zeichnung
 * und legt sie auf die Karte. Die Zeichnungen selbst liegen je Bereich in areas/<bereich>/places.js,
 * hier stehen nur die Standard-Zeichnungen für Orte ohne eigene. Aufgerufen von hires_worker.js.
 *
 * Lokale Koordinaten: (0, 0) = Mitte der Grundlinie, x nach rechts, y nach unten, etwa ±20 breit.
 * Licht kommt von links oben. Eine Einheit entspricht `scale` Daten-Pixeln.
 */

import { dataToLngLat } from "./proj.js";
import { placeFx, hashXY, TONE } from "./hires_art.js";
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

/** Dunst, Wasser und Gras gehören nicht zum Bauwerk. */
const HAZE = new Set([TONE.SHADOW, TONE.MIST, TONE.GLOW, TONE.SMOKE, TONE.WATER, TONE.WATER_L, TONE.FOAM, TONE.GRASS, TONE.HATCH]);
const STRAY = 0.04; // Anteil der Fläche
/** Wirklich gezeichneter Kasten je Ort, gemessen vom Ort aus, und die Mitte: Daran richtet sich die Schrift aus. */
export function placeFrames(places) {
  const out = {};
  for (const { x, y, props } of places) {
    const { scale, down } = specOf(props), gy = groundDy(props.sprite);
    const boxes = [];
    for (const { tone, polys, fx: f } of drawPlace(props, x, y)) {
      if (HAZE.has(tone) || f?.soft || (f?.a ?? 1) < 0.5) continue;
      for (const ring of polys) {
        const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]);
        const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        boxes.push({ box, area: (box[2] - box[0]) * (box[3] - box[1]) });
      }
    }
    const total = boxes.reduce((s, q) => s + q.area, 0);
    // Je Seite zählt der Rand erst, wenn draußen mehr als ein paar lose Striche liegen
    const [x0, y0, x1, y1] = [0, 1, 2, 3].map((i) => {
      let sum = 0;
      for (const { box, area } of [...boxes].sort((p, q) => (i < 2 ? p.box[i] - q.box[i] : q.box[i] - p.box[i]))) if ((sum += area) > total * STRAY) return box[i];
      return 0;
    });
    const [dx, dy] = shoreShift(props.name_en);
    out[props.name_de] = [dx + x0 * scale, dy + gy + y0 * scale, dx + x1 * scale, dy + gy + Math.min(y1, down) * scale, dx]; // Bäche und Stege davor zählen nicht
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
