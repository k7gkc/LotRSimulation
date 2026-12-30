/**
 * Wahrzeichen als Vektor (hires_places.js): sucht zu jedem benannten Ort aus symbols*.geojson die Zeichnung
 * und legt sie auf die Karte. Die Zeichnungen selbst liegen je Bereich in areas/<bereich>/places.js,
 * hier stehen nur die Standard-Zeichnungen für Orte ohne eigene. Aufgerufen von hires_worker.js.
 *
 * Lokale Koordinaten: (0, 0) = Mitte der Grundlinie, x nach rechts, y nach unten, etwa ±20 breit.
 * Licht kommt von links oben. Eine Einheit entspricht `scale` Daten-Pixeln.
 */

import { dataToLngLat, lngLatToData } from "./proj.js";
import { placeFx, hashXY, TONE } from "./hires_art.js";
import { Pen } from "./hires_kit.js";
import { around, layDown, middleOf, sight } from "./hires_space.js";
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

/**
 * Größe im Verhältnis zum Gebirge: Die höchsten Berge ragen etwa 25 Daten-Pixel auf, keine Stadt überragt sie. Der Faktor
 * verkleinert die Zeichnung samt den Entdeckungen darin (nestle). Was genau in ein Flussbett passt, bleibt, wie es ist.
 */
const SIZE = {
  landmark_minas_tirith: 0.52, landmark_edoras: 0.66, landmark_helms_deep: 0.62, landmark_isengard: 0.68, landmark_dol_amroth: 0.7, landmark_pelargir: 0.75,
  landmark_argonath: 0.75, landmark_ghost_pass: 0.8, closeup_entmoot: 0.8, landmark_hobbiton: 0.66, landmark_bree: 0.7, landmark_rivendell: 0.68,
  landmark_weathertop: 0.75, landmark_annuminas: 0.85, landmark_fornost: 0.85, landmark_carn_dum: 0.75, landmark_grey_havens: 0.75, landmark_elostirion: 0.8,
  landmark_lothlorien: 0.75, landmark_dol_guldur: 0.7, landmark_elvenking_halls: 0.8, landmark_dwarven_gate: 0.8, landmark_minas_morgul: 0.7,
  landmark_cirith_ungol: 0.8, landmark_umbar: 0.75, Framsburg: 0.7,
};
/** Kreisrunde Anlagen: Ihr Ring ist schräg gesehen gezeichnet und bleibt aus jeder Richtung derselbe Kreis. Tiefe zu Breite des Rings. */
const ROUND = { landmark_isengard: 0.36, closeup_entmoot: 0.38, landmark_weathertop: 0.36, "Amon Hen": 0.36, landmark_atlas_town: 0.34 };
const sized = new Map();
function specOf(props) {
  const spec = drawnOf(props), key = Object.hasOwn(SIZE, props.sprite) ? props.sprite : props.name_en;
  if (!spec || !Object.hasOwn(SIZE, key)) return spec;
  if (!sized.has(spec)) sized.set(spec, { ...spec, scale: spec.scale * SIZE[key], size: SIZE[key] });
  return sized.get(spec);
}

/** Entdeckungen in einem verkleinerten Ort rücken mit, sonst stünden sie davor in der Wiese. */
export function nestle(details, features) {
  const towns = features.filter((f) => isPlace(f.properties) && specOf(f.properties).size).map((f) => {
    const [x, y] = lngLatToData(...f.geometry.coordinates), [dx, dy] = shoreShift(f.properties.name_en), { size, scale, up, down, half = 18 } = specOf(f.properties), k = scale / size;
    return { x: x + dx, y: y + dy + groundDy(f.properties.sprite), size, w: half * k, up: up * k, down: down * k };
  });
  return details.map((d) => {
    const t = towns.find((q) => Math.abs(d.x - q.x) < q.w && d.y > q.y - q.up && d.y < q.y + q.down);
    if (!t) return d;
    const to = (v, m) => m + (v - m) * t.size;
    return { ...d, x: to(d.x, t.x), y: to(d.y, t.y), ...(d.ground === undefined ? {} : { ground: to(d.ground, t.y) }), scale: (d.scale ?? 1) * t.size };
  });
}

function drawnOf({ sprite, name_en }) {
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
export function drawPlace(props, x, y, how = around) {
  let seed = hashXY(x, y, 0x2f6e2b1);
  if (props.sprite.startsWith("icon_")) seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) >>> 0; // sonst gleichen sich Nachbardörfer
  return how(() => {
  const pen = new Pen(seed);
  pen.range = rangeNear(x, y)?.style ?? null;
  pen.shore = shoreOf(props.name_en);
  if (pen.stage) pen.stage.plan = specOf(props).plan ?? ROUND[props.sprite] ?? ROUND[props.name_en] ?? 1; // maßstäblich: Dreht sich die Karte, bleibt jedes Haus auf seinem Fleck
  if (pen.stage) pen.stage.town = true;
  if (pen.stage) pen.stage.rocky = Boolean(specOf(props).rocky);
  specOf(props).draw(pen, seed % 97, props);
  return pen;
  });
}

/** So weit unter dem Punkt des Ortes liegt die Mitte seines Grundrisses: Darum dreht er sich, und dort steht er fest auf der Karte. */
export function placeAxis(props, x, y) {
  const was = sight.dir;
  sight.dir = [0, 1];
  try { return groundDy(props.sprite) + drawPlace(props, x, y, middleOf) * specOf(props).scale; } finally { sight.dir = was; }
}

/** Zeichnet einen Ort in Daten-Pixeln nach out.raw(). Orte liegen über Bergen und Wäldern. */
export function buildPlace({ x, y, props, rank }, out) {
  const { scale } = specOf(props);
  const gy = y + groundDy(props.sprite);
  layDown(drawPlace(props, x, y), out, (sk) => 60000 * 1024 + rank * 8192 + sk, x, gy, scale, placeFx);
}

/** Unsichtbare Klickflächen der Orte als GeoJSON-Features. places: [{ x, y, props }]. */
/** tipOf: oberster Bildpunkt eines Körpers, der höher ragt als die alte Zeichnung. */
export function placeHits(places, tipOf = () => undefined) {
  return places.map((q) => {
    const { x, y, props } = q, { scale, up, down } = specOf(props);
    const gy = y + groundDy(props.sprite), hw = 18 * scale, top = Math.min(gy - up * scale, tipOf(q) ?? Infinity);
    const { name_de, name_en, cat, sprite, tier } = props;
    const ring = [[x - hw, top], [x + hw, top], [x + hw, gy + down * scale], [x - hw, gy + down * scale], [x - hw, top]];
    return { type: "Feature", properties: { name_de, name_en, cat, sprite, tier }, geometry: { type: "Polygon", coordinates: [ring.map(([a, b]) => dataToLngLat(a, b))] } };
  });
}
