/**
 * MapLibre GL JS Stil-Definitionen für die High-Res Vektor-Mittelerde-Karte.
 *
 * Drei authentische Tolkien-Folio-Stile (Vorbild: Pygame-Karte & Josh Puckett):
 *  - 'papier': Warmes Pergament, Eisengallustinte, sanfte Aquarell-Lasuren
 *  - 'farbe':  Topografischer Farbatlas mit leuchtendem Aquarell-Wasser
 *  - 'nacht':  Tiefes Mitternachtsblau mit mattem Altgold & Schiefer-Küsten
 *
 * Kernprinzipien:
 *  - Volle, überlappende Tolkien-Gebirge & Wälder (icon-allow-overlap: true,
 *    icon-ignore-placement: true, 2.5D Painter's-Order via sort_key).
 *  - Reine Ringkrieg-Außengrenzen (war_borders.geojson) & zarte Aquarell-Füllung
 *    UNTER Flüssen, Küsten, Straßen, Gebirgen und Wäldern.
 *  - 5 gestaffelte Kupferstich-Küstenwellen & Doppel-Küstenlinie.
 *  - 3-Lagen-Aquarell-Flüsse (glow + casing + core, width_tier 1..4).
 *  - Authentische Tolkien-Straßen als feine gepunktete/gestrichelte Sepia-Spuren.
 *
 * Verbindliche Verträge: web/contracts.md
 */

import { growExpr } from "./far_marks.js";
import { LED_MARCHES } from "./armies.js";
import { PHONE } from "./device.js";
import { dataToLngLat, karteZoomToMapZoom } from "./proj.js";
import { addTable } from "./map_table.js";
import { GRADE, graded, buildToneColorExpression, buildHeroFeatures, buildBaradDurFeatures, sepia } from "./hires_art.js";

// Flaches 4-Element-Array [w, s, e, n] für MapLibre v4.7.1 source_raster.bounds
export const WORLD_BASE_BOUNDS = Object.freeze([
  -40.0,
  -26.501165,
  40.0,
  26.501165,
]);

export const BARAD_DUR_LAYER_ID = "sym-barad-dur";
export const BARAD_DUR_FALL_DAY = 185.85;

export const LAYER_GROUPS = Object.freeze({
  war_borders: Object.freeze([
    "counties-fill",
    "counties-occupied-fill",
    "counties-occupied-border",
    "war-borders-glow",
    "war-borders-line",
    "duchies-outline",
    "counties-outline",
  ]),
  battles: Object.freeze([
    "battle-marches-line",
    "battles-halo",
    "battles-points",
  ]),
  fundstuecke: Object.freeze([
    "fundstuecke-ring",
    "fundstuecke-points",
  ]),
  symbols: Object.freeze([
    "sym-sea-vignette",
    "sym-terrain",
    "hires-volcano",
    "hires-beacon-peaks",
    "sym-landmarks-major",
    "sym-landmarks-minor",
    "hires-landmarks",
    BARAD_DUR_LAYER_ID,
  ]),
  moria: Object.freeze([
    "moria-hall-shade-p1",
    "moria-hall-shade-p2",
    "moria-hall-light-p1",
    "moria-hall-light-p2",
    "moria-hall-fill-p1",
    "moria-hall-outline-p1",
    "moria-hall-fill-p2",
    "moria-hall-outline-p2",
    "moria-passage-p1",
    "moria-passage-p2",
    "moria-bridge-glow",
    "moria-bridge",
    "moria-gate",
  ]),
  atmosphere: Object.freeze([
    "beacons-hit",
  ]),
});

export const INTERACTIVE_HIT_LAYERS = Object.freeze([
  "beacons-hit",
  "battles-points",
  "fundstuecke-points",
  "sym-barad-dur",
  "hires-landmarks",
  "sym-landmarks-major",
  "sym-landmarks-minor",
  "counties-fill",
]);

const STYLE_PALETTES = Object.freeze({
  papier: {
    waveColor: "#6a563c",
    waveAlphaScale: 1.0,
    coastLandShadow: "rgba(104, 80, 48, 0.24)",
    coastLineOuter: "rgba(232, 220, 194, 0.44)",
    coastLineInner: "#3a2b1d",
    lakeFill: "#c3bda5",
    bitterFill: "#8f8468", bitterDeep: "#4d4230", bitterStream: "#8f8468", bitterBank: "#4d4230", bitterSalt: "#e0d5b4", deadLand: "#7d6644",
    seaOpacity: [4, 0.5, 6.5, 0.88], // Zoom, Deckkraft
    damp: "rgba(112, 98, 62, 0.30)", sand: "#efe3c2", bankShade: "#54452f", bankLight: "#8d7c5b", shallow: "#ded7bd", ripple: "#8a7f66",
    riverCore: "#bdb698",
    countyOutline: "rgba(92, 68, 42, 0.11)",
    duchyOutline: "rgba(82, 58, 34, 0.14)",
    warFillOpacity: 0.13,
    warBorderGlowOpacity: 0.16,
    warBorderLineOpacity: 0.74,
    warBorderFallback: "#5c4328",
    occupiedFill: "rgba(112, 52, 34, 0.09)",
    occupiedBorder: "rgba(112, 48, 32, 0.52)",
    hoverFill: "rgba(202, 162, 78, 0.13)",
    hoverLine: "rgba(128, 86, 26, 0.72)",
    selectLine: "#8a5a18",
    roadHauptCasing: "#47301b",
    roadHauptBed: "#eadab4",
    roadNeben: "#704a24",
    roadPath: "#5e3f20",
    roadDashed: "#543b22",
    roadFortWall: "#48392a",
    moriaHallFill: "rgba(44, 34, 26, 0.93)",
    moriaHallFillDeep: "rgba(54, 41, 30, 0.90)",
    moriaHallLine: "rgba(218, 182, 112, 0.82)",
    moriaPassage: "rgba(192, 154, 90, 0.82)",
    moriaBridge: "#e4bc62",
    moriaBridgeGlow: "rgba(255, 226, 152, 0.48)",
    moriaGateFill: "#d6ad5a",
    moriaGateStroke: "#2b2016",
    seaArtOpacity: 0.90,
    terrainOpacity: 0.96,
    landmarkOpacity: 0.99,
    battleFree: "#4b5f72",
    battleEnemy: "#8a3f30",
    battleContested: "#86703f",
    battleStroke: "#efe3c4",
    battleActiveRing: "#e0ad48",
    marchIsengard: "#5e5162",
    marchRohan: "#5e6a45",
    marchGondor: "#4c5f77",
    relicFill: "#b98d47",
    relicRing: "#4d3618",
    relicOuter: "rgba(232, 198, 118, 0.46)",
    beaconRing: "rgba(236, 162, 62, 0.44)",
  },
  farbe: {
    waveColor: "#cde6f6",
    waveAlphaScale: 0.96,
    coastLandShadow: "rgba(52, 74, 52, 0.22)",
    coastLineOuter: "rgba(214, 234, 244, 0.42)",
    coastLineInner: "#26363e",
    lakeFill: "#6f9aa6",
    bitterFill: "#4d5f60", bitterDeep: "#2e3533", bitterStream: "#4d5f60", bitterBank: "#2e3533", bitterSalt: "#b9b094", deadLand: "#5d4a38",
    seaOpacity: [6.2, 0, 7.3, 0.88], // Zoom, Deckkraft
    damp: "rgba(54, 92, 50, 0.34)", sand: "#ddd0a2", bankShade: "#33504f", bankLight: "#6c8a7c", shallow: "#a3c4c1", ripple: "#c3dcdd",
    riverCore: "#83adb3",
    countyOutline: "rgba(74, 56, 36, 0.11)",
    duchyOutline: "rgba(62, 46, 30, 0.14)",
    warFillOpacity: 0.30,
    warBorderGlowOpacity: 0.32,
    warBorderLineOpacity: 0.86,
    warBorderFallback: "#4a3824",
    occupiedFill: "rgba(148, 36, 26, 0.12)",
    occupiedBorder: "rgba(140, 30, 22, 0.60)",
    hoverFill: "rgba(244, 210, 112, 0.13)",
    hoverLine: "rgba(164, 112, 26, 0.78)",
    selectLine: "#a87018",
    roadHauptCasing: "#3e2b18",
    roadHauptBed: "#f0e1be",
    roadNeben: "#6f4822",
    roadPath: "#583c1e",
    roadDashed: "#503920",
    roadFortWall: "#453930",
    moriaHallFill: "rgba(38, 32, 28, 0.93)",
    moriaHallFillDeep: "rgba(48, 38, 32, 0.90)",
    moriaHallLine: "rgba(234, 192, 110, 0.86)",
    moriaPassage: "rgba(208, 164, 92, 0.84)",
    moriaBridge: "#f0c660",
    moriaBridgeGlow: "rgba(255, 228, 146, 0.52)",
    moriaGateFill: "#e4b85a",
    moriaGateStroke: "#241d16",
    seaArtOpacity: 0.90,
    terrainOpacity: 0.96,
    landmarkOpacity: 0.99,
    battleFree: "#2c6ea8",
    battleEnemy: "#b33830",
    battleContested: "#a88234",
    battleStroke: "#f5edda",
    battleActiveRing: "#f2be4c",
    marchIsengard: "#6e4e90",
    marchRohan: "#468036",
    marchGondor: "#2f66aa",
    relicFill: "#e2b246",
    relicRing: "#463014",
    relicOuter: "rgba(250, 214, 118, 0.52)",
    beaconRing: "rgba(248, 168, 56, 0.46)",
  },
  nacht: {
    waveColor: "#7ca2c0",
    waveAlphaScale: 0.66,
    coastLandShadow: "rgba(6, 10, 16, 0.42)",
    coastLineOuter: "rgba(182, 154, 102, 0.24)",
    coastLineInner: "#a89d86",
    lakeFill: "#1a2d40",
    bitterFill: "#1e2d35", bitterDeep: "#070b0f", bitterStream: "#4a6470", bitterBank: "#1f2d36", bitterSalt: "#4a4c4e", deadLand: "#120f12",
    seaOpacity: [6.2, 0, 7.3, 0.92], // Zoom, Deckkraft
    damp: "rgba(8, 16, 20, 0.50)", sand: "#4c5a5c", bankShade: "#0e1822", bankLight: "#4f7086", shallow: "#355672", ripple: "#5f86a6",
    riverCore: "#3f6580",
    countyOutline: "rgba(198, 170, 116, 0.11)",
    duchyOutline: "rgba(208, 178, 120, 0.14)",
    warFillOpacity: 0.24,
    warBorderGlowOpacity: 0.28,
    warBorderLineOpacity: 0.78,
    warBorderFallback: "#c8a462",
    occupiedFill: "rgba(190, 52, 40, 0.14)",
    occupiedBorder: "rgba(218, 88, 68, 0.58)",
    hoverFill: "rgba(232, 194, 108, 0.13)",
    hoverLine: "rgba(236, 196, 104, 0.78)",
    selectLine: "#e8be62",
    roadHauptCasing: "#141a24",
    roadHauptBed: "#9f8454",
    roadNeben: "#c8a362",
    roadPath: "#b89658",
    roadDashed: "#a48a5a",
    roadFortWall: "#9b9282",
    moriaHallFill: "rgba(24, 20, 16, 0.93)",
    moriaHallFillDeep: "rgba(32, 26, 20, 0.90)",
    moriaHallLine: "rgba(244, 202, 114, 0.90)",
    moriaPassage: "rgba(224, 180, 98, 0.86)",
    moriaBridge: "#f6cf6e",
    moriaBridgeGlow: "rgba(255, 224, 132, 0.64)",
    moriaGateFill: "#ecc266",
    moriaGateStroke: "#161412",
    seaArtOpacity: 0.80,
    terrainOpacity: 0.90,
    landmarkOpacity: 0.97,
    battleFree: "#4e92cc",
    battleEnemy: "#d45046",
    battleContested: "#d0a44e",
    battleStroke: "#161b24",
    battleActiveRing: "#f4ca62",
    marchIsengard: "#9874c0",
    marchRohan: "#6ea85c",
    marchGondor: "#5892d4",
    relicFill: "#f0c258",
    relicRing: "#1f1910",
    relicOuter: "rgba(244, 204, 102, 0.42)",
    beaconRing: "rgba(255, 182, 74, 0.50)",
  },
});

/** Farben für räumliches Wasser (water_look.js), 0 bis 1: Wasser, flaches Wasser, Glanz, Ufer. */
export const waterTones = (style) => { const p = getPalette(style); return [p.lakeFill, p.shallow, p.ripple === undefined || style === "papier" ? p.sand : p.ripple, mixHex(p.bankShade, p.bankLight, 0.6), p.sand, p.bankShade].flatMap((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)); };
const STRONG = {}; // die Farben oben, je Stil gekräftigt
function getPalette(styleName) {
  const name = STYLE_PALETTES[styleName] ? styleName : "papier";
  STRONG[name] ??= Object.fromEntries(Object.entries(STYLE_PALETTES[name]).map(([k, v]) => [k, typeof v === "string" ? graded(v, name) : v]));
  return STRONG[name];
}

/** Reichsfarben auf Papier: gedeckte Tinte statt Farbe. */
const inkOf = (arr, styleName, keep) => (styleName === "papier" && Array.isArray(arr) ? [...sepia(arr, keep), ...arr.slice(3)] : arr);

function solidRgb(arr, fallback = "rgb(140, 112, 68)") {
  if (!Array.isArray(arr) || arr.length < 3) return fallback;
  const r = Math.max(0, Math.min(255, Math.round(arr[0])));
  const g = Math.max(0, Math.min(255, Math.round(arr[1])));
  const b = Math.max(0, Math.min(255, Math.round(arr[2])));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Normalisiert die Alpha-Gewichtung der Fraktions-Aquarelllasur, sodass
 * `counties-fill` über seine Layer-`fill-opacity` (0.24..0.30) zart und
 * harmonisch *hinter* den Bergen, Wäldern und Flüssen leuchtet.
 */
function washRgbaFromArray(arr, fallback = "rgba(0,0,0,0)") {
  if (!Array.isArray(arr) || arr.length < 3) return fallback;
  const r = Math.max(0, Math.min(255, Math.round(arr[0])));
  const g = Math.max(0, Math.min(255, Math.round(arr[1])));
  const b = Math.max(0, Math.min(255, Math.round(arr[2])));
  const rawA = arr.length >= 4 ? (arr[3] > 1 ? arr[3] / 255 : arr[3]) : 0.18;
  // Relative Stärke erhalten (z. B. Mordor > Gondor > Rohan > Freie Völker)
  const rel = Math.max(0.42, Math.min(1.0, rawA / 0.22));
  return `rgba(${r}, ${g}, ${b}, ${rel.toFixed(3)})`;
}

function resolveOrigin() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "http://127.0.0.1:8765";
}

/**
 * Erzeugt eine MapLibre `match`-Expression für die dynamische Ringkrieg-Färbung
 * auf `counties-fill` (sanfte Aquarell-Lasur).
 */
export function buildWarColorExpression(phase, factions, styleName = "papier") {
  const facMap = factions || {};
  const factionColors = {};
  for (const [fid, fdef] of Object.entries(facMap)) {
    factionColors[fid] = washRgbaFromArray(inkOf(fdef?.fill, styleName, 0.4), "rgba(0,0,0,0)");
  }

  const cf = phase?.county_factions || {};
  const pairs = [];
  for (const [titleKey, facId] of Object.entries(cf)) {
    const col = factionColors[facId];
    if (col) pairs.push(titleKey, col);
  }

  const baseFallback = (() => {
    const bfPairs = [];
    for (const [fid, col] of Object.entries(factionColors)) {
      bfPairs.push(fid, col);
    }
    if (bfPairs.length === 0) return "rgba(0,0,0,0)";
    return ["match", ["get", "base_faction"], ...bfPairs, "rgba(0,0,0,0)"];
  })();

  if (pairs.length === 0) {
    return baseFallback;
  }
  return ["match", ["get", "title_key"], ...pairs, baseFallback];
}

/**
 * Fraktions-Farbausdruck für reine Ringkrieg-Außengrenzen (`war_borders.geojson`).
 */
export function buildWarBorderFactionColorExpression(factions, styleName = "papier") {
  const pal = getPalette(styleName);
  const facMap = factions || {};
  const pairs = [];
  for (const [fid, fdef] of Object.entries(facMap)) {
    const rgb = solidRgb(inkOf(fdef?.border, styleName, 0.62), pal.warBorderFallback);
    pairs.push(fid, rgb);
  }
  if (pairs.length === 0) return pal.warBorderFallback;
  return ["match", ["get", "faction"], ...pairs, pal.warBorderFallback];
}

/**
 * Optionaler Randfarben-Ausdruck für feine Grafschaftsgrenzen nach Fraktion.
 */
export function buildWarBorderExpression(phase, factions, styleName = "papier") {
  const pal = getPalette(styleName);
  const facMap = factions || {};
  const factionBorders = {};
  for (const [fid, fdef] of Object.entries(facMap)) {
    factionBorders[fid] = washRgbaFromArray(fdef?.border, pal.countyOutline);
  }
  const cf = phase?.county_factions || {};
  const pairs = [];
  for (const [titleKey, facId] of Object.entries(cf)) {
    const col = factionBorders[facId];
    if (col) pairs.push(titleKey, col);
  }
  if (pairs.length === 0) return pal.countyOutline;
  return ["match", ["get", "title_key"], ...pairs, pal.countyOutline];
}

/** Punkt neben die Zeichnung des Ortes rücken, wenn er sonst mitten darauf läge. */
function besidePlace(world, x, y) {
  for (const c of world?.cities || []) {
    const dx = x - Number(c.x), dy = y - Number(c.y);
    if (Math.abs(dx) < 13 && dy > -18 && dy < 8) return [Number(c.x) + (dx < 0 ? -16 : 16), Math.max(y, Number(c.y) - 2)];
  }
  return [x, y];
}

/**
 * Erzeugt GeoJSON für interaktive Schlachten-Punkte aus `world.battles.battles`.
 */
export function buildBattlesGeoJSON(world) {
  const list = world?.battles?.battles || [];
  const features = [];
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (!Array.isArray(b?.pos_1x) || b.pos_1x.length < 2) continue;
    const [lng, lat] = dataToLngLat(...besidePlace(world, Number(b.pos_1x[0]), Number(b.pos_1x[1])));
    features.push({
      type: "Feature",
      id: i + 1,
      geometry: { type: "Point", coordinates: [lng, lat] },
      properties: {
        id: b.id,
        kind: "battle",
        idx: i,
        outcome_side: b.outcome_side || "contested",
        side_theater: Boolean(b.side_theater),
        start_day: Number(b.start_day ?? 0),
        end_day: Number(b.end_day ?? b.start_day ?? 0),
      },
    });
  }
  return { type: "FeatureCollection", features };
}

/**
 * Erzeugt GeoJSON für Heereszüge aus `world.battles.marches`.
 */
export function buildBattleMarchesGeoJSON(world) {
  const list = world?.battles?.marches || [];
  const features = [];
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    if (LED_MARCHES.has(m?.id)) continue; // dort zeigt die Route der Anführer den Weg
    const pts = m?.points_1x;
    if (!Array.isArray(pts) || pts.length < 2) continue;
    const coords = pts.map(([x, y]) => dataToLngLat(Number(x), Number(y)));
    features.push({
      type: "Feature",
      id: i + 1,
      geometry: { type: "LineString", coordinates: coords },
      properties: {
        id: m.id,
        faction: m.faction || "gondor",
        start_day: Number(m.start_day ?? 0),
        end_day: Number(m.end_day ?? m.start_day ?? 0),
        width_px: Number(m.width_px ?? 10),
      },
    });
  }
  return { type: "FeatureCollection", features };
}

/**
 * Erzeugt GeoJSON für alle 47 Fundstücke aus `world.fundstuecke.items`.
 */
export function buildFundstueckeGeoJSON(world) {
  const list = world?.fundstuecke?.items || [];
  const features = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (item?.x == null || item?.y == null) continue;
    const [lng, lat] = dataToLngLat(...(item.fixed ? [item.x, item.y] : besidePlace(world, Number(item.x), Number(item.y))));
    features.push({
      type: "Feature",
      id: i + 1,
      geometry: { type: "Point", coordinates: [lng, lat] },
      properties: {
        id: item.id,
        kind: "fundstueck",
        idx: i,
        region: item.region || "",
        icon: item.icon || "relic",
        min_zoom: Number(item.min_zoom ?? 2.65),
      },
    });
  }
  return { type: "FeatureCollection", features };
}

/**
 * Erzeugt GeoJSON für die 7 Leuchtfeuer-Gipfel Gondors aus `world.atmosphere.beacons.peaks`.
 */
export function buildBeaconsGeoJSON(world) {
  const peaks = world?.atmosphere?.beacons?.peaks || [];
  const features = [];
  for (let i = 0; i < peaks.length; i++) {
    const p = peaks[i];
    if (!Array.isArray(p?.pos_1x) || p.pos_1x.length < 2) continue;
    const [lng, lat] = dataToLngLat(Number(p.pos_1x[0]), Number(p.pos_1x[1]));
    features.push({
      type: "Feature",
      id: i + 1,
      geometry: { type: "Point", coordinates: [lng, lat] },
      properties: {
        id: p.id,
        kind: "beacon",
        idx: i,
        source_ref: p.source_ref || "",
      },
    });
  }
  return { type: "FeatureCollection", features };
}

/** Tal, Pass und die beiden Tore liegen im Freien und bekommen keine Hallen-Fläche. */
const MORIA_INSIDE = ["!", ["in", ["get", "title_key"], ["literal", ["c_dimrill_dale", "c_caradhras_pass", "c_west_hall", "c_east_hall"]]]];

/** Unter Stufe 5 die grobe Fassung der gebackenen Bilder (hires_stamps.js), sonst flimmern feine Striche. */
const FAR_IMAGE = ["image", ["concat", ["get", "sprite"], "~l"]];
const OVERVIEW_IMAGE = ["step", ["zoom"],
  ["case", ["has", "grow"], FAR_IMAGE, ["coalesce", ["image", ["concat", ["get", "sprite"], "~s"]], ["image", ["get", "sprite"]]]],
  5, ["case", ["has", "grow"], FAR_IMAGE, ["image", ["get", "sprite"]]]];

/** Ab dieser Kartenstufe öffnet sich der Berg über Moria. */
export const MORIA_MIN_K = 8;
/** Welche Zoomstufe das ist, hängt von der Fensterbreite ab, map_engine.js führt sie nach. */
/** Der Berg öffnet sich nur, solange die Gefährten darin sind (13. bis 15. Januar). Sonst zeigen sich Hang und Gipfel. */
export const moriaOpen = (day) => day >= 111.5 && day < 115;
const moriaFade = (opacity) => {
  const z = karteZoomToMapZoom(MORIA_MIN_K - 0.15, document.getElementById("map-container")?.clientWidth);
  return ["interpolate", ["linear"], ["zoom"], z, 0.0, z + 0.12, opacity];
};
const full = {}; // Deckkraft je Ebene, wenn die Hallen offen sind
export function applyMoriaZoom(map, day = 0) {
  const open = moriaOpen(day);
  for (const id of LAYER_GROUPS.moria) {
    const type = map.getLayer(id)?.type;
    if (!type) continue;
    const now = map.getPaintProperty(id, `${type}-opacity`);
    if (Array.isArray(now)) full[id] ??= now[now.length - 1];
    map.setPaintProperty(id, `${type}-opacity`, moriaFade(full[id] * (open || type === "circle" ? 1 : /outline/.test(id) ? 0.22 : 0)));
    if (type === "circle") map.setPaintProperty(id, "circle-stroke-opacity", moriaFade(1));
  }
}

/** Wege-Ebenen: [id, Art, Farbe, erscheint ab, Breite je Zoom, Deckkraft, Strichmuster]. */
const ROADS = [
  ["roads-fort-wall", "fort_wall", "roadFortWall", 5.8, [5.8, 0.9, 8.2, 1.8, 10.5, 3], 0.9],
  ["roads-dashed", "dashed", "roadDashed", 5.6, [5.6, 0.5, 8.2, 0.8, 10.5, 1.1], 0.5, [1.5, 4]],
  ["roads-path", "path", "roadPath", 5.2, [5.2, 0.5, 7.6, 0.8, 10.5, 1.2], 0.66, [3.5, 1.8]],
  ["roads-neben-bed", "neben", "roadNeben", 5.0, [5.0, 0.7, 7.4, 1.4, 10.5, 2.8], 0.66],
  ["roads-neben", "neben", "roadHauptBed", 5.6, [5.6, 0.35, 7.4, 0.8, 10.5, 2], 0.76],
  ["roads-haupt-casing", "haupt", "roadHauptCasing", 4.4, [4.4, 0.8, 6.0, 1.5, 7.4, 2.4, 10.5, 4.8], 0.78],
  ["roads-haupt-bed", "haupt", "roadHauptBed", 4.4, [4.4, 0.4, 6.0, 0.85, 7.4, 1.5, 10.5, 3.6], 0.9],
];
/** Im Nahzoom blenden die Linien langsam aus, weil dort die Zeichnung liegt. Ist sie abgeschaltet (drawn = false), bleiben sie. */
const roadOpacity = ([, kind, , from, , alpha], drawn) => ["interpolate", ["linear"], ["zoom"], from, 0, from + 0.4, alpha,
  ...(drawn && kind !== "dashed" ? [Math.max(from + 0.41, HIRES_MIN_ZOOM), alpha, ROADS_END_ZOOM, 0] : [])];

/** Breite in Daten-Pixeln, wächst mit der Karte. */
const worldWidth = (w) => ["interpolate", ["exponential", 2], ["zoom"], 0, (w * 512) / 36864, 12, (w * 512 * 4096) / 36864];

/** Ufer des Núrnen-Meers: Salzkruste an Land (i = 0), im Wasser zwei feine Tiefenlinien. */
function saltShore(pal, i) {
  return {
    id: `bitter-shore-${i}`, type: "line", source: "water", filter: ["==", ["get", "kind"], i ? "tide" : "salt"], layout: { "line-join": "round", "line-cap": "round" },
    paint: {
      "line-color": i ? pal.bitterDeep : pal.bitterSalt, "line-width": worldWidth([6.2, 0.5, 0.34][i]), "line-blur": worldWidth([2, 0.1, 0.1][i]),
      "line-offset": worldWidth([0, 2, 4.4][i]), "line-opacity": [0.5, 0.42, 0.26][i],
    },
  };
}

/** Weiche Flecken, die das Grundbild nicht kennt: [x, y, Radius, Deckkraft]. */
const SOFT_SPOTS = {
  "dead-land": [
    [4310, 1640, 104, 0.44], [4390, 1622, 116, 0.46], [4470, 1636, 104, 0.42], [4350, 1580, 76, 0.3], [4530, 1622, 76, 0.28], [4420, 1690, 80, 0.36], [4262, 1690, 56, 0.3], // Dagorlad
    [4392, 706, 46, 0.34], [4470, 716, 52, 0.42], [4320, 728, 34, 0.26], // Dürre Heide
  ],
  "bitter-deep": [[4646, 2028, 49, 0.5], [4686, 2004, 47, 0.5], [4558, 2044, 41, 0.5], [4618, 2032, 38, 0.5], [4586, 2032, 34, 0.5], [4674, 2028, 33, 0.5], [4706, 1988, 32, 0.36], [4538, 2056, 31, 0.36], [4634, 2052, 29, 0.36], [4658, 2004, 28, 0.36], [4690, 1976, 26, 0.36], [4534, 2036, 25, 0.36], [4666, 2048, 25, 0.36], [4602, 2016, 25, 0.36], [4714, 2004, 24, 0.36], [4634, 2004, 21, 0.36], [4706, 2020, 21, 0.36], [4674, 1980, 21, 0.36], [4726, 1996, 20, 0.36], [4550, 2068, 20, 0.36], [4666, 1988, 18, 0.36], [4622, 2008, 17, 0.36], [4650, 2056, 17, 0.36], [4574, 2060, 17, 0.36], [4698, 2028, 17, 0.36], [4546, 2024, 17, 0.36], [4618, 2056, 17, 0.36], [4582, 2052, 17, 0.36], [4530, 2072, 16, 0.36], [4570, 2020, 15, 0.36], [4562, 2068, 15, 0.36], [4558, 2020, 15, 0.36], [4522, 2028, 14, 0.36], [4602, 2048, 14, 0.36], [4690, 1960, 14, 0.36], [4682, 2048, 14, 0.36]], // Tiefe des Núrnen-Meers
};
const spotSource = (id) => ({
  type: "geojson", maxzoom: 0, // eine einzige Kachel, sonst verschwinden große Flecken am Bildrand
  data: { type: "FeatureCollection", features: SOFT_SPOTS[id].map(([x, y, r, a]) => ({ type: "Feature", properties: { r, a }, geometry: { type: "Point", coordinates: dataToLngLat(x, y) } })) },
});
const softSpots = (id, color) => ({
  id, type: "circle", source: id,
  paint: {
    "circle-color": color, "circle-blur": 1, "circle-opacity": ["get", "a"], "circle-pitch-alignment": "map",
    "circle-radius": ["interpolate", ["exponential", 2], ["zoom"], 0, ["*", ["get", "r"], 512 / 36864], 12, ["*", ["get", "r"], (512 * 4096) / 36864]],
  },
});

function roadLayers(pal) {
  return ROADS.map((r) => ({
    id: r[0], type: "line", source: "roads", minzoom: r[3],
    filter: ["==", ["get", "kind"], r[1]],
    layout: { "line-cap": r[6] ? "butt" : "round", "line-join": "round" },
    paint: { "line-color": pal[r[2]], "line-width": ["interpolate", ["linear"], ["zoom"], ...r[4]], "line-opacity": roadOpacity(r, true), ...(r[6] ? { "line-dasharray": r[6] } : {}) },
  }));
}

/** Schaltet die Linien im Nahzoom ein, wenn die gezeichneten Wege nicht zu sehen sind. */
export function setRoadsDrawn(map, drawn) {
  for (const r of ROADS) if (map.getLayer(r[0])) map.setPaintProperty(r[0], "line-opacity", roadOpacity(r, drawn));
}

/** Schmuckbilder aus dem Export. Die Drachen darunter sind durch gezeichnete ersetzt (areas/rhovanion/drachen.js). */
export const SEA_ART = ["all", ["in", ["get", "cat"], ["literal", ["sea_art", "vignette"]]],
  ["!", ["in", ["get", "sprite"], ["literal", ["withered_dragon", "grey_mtns_cold_drake", "east_wyrm"].map((n) => `vignette_${n}`)]]]];

const TERRAIN_CATS = [
  "mountain",
  "forest",
  "terrain",
  "biome_detail",
  "farmland",
  "mordor",
  "village",
  "ruin",
  "foliage",
  "detail",
];

const EMPTY_GEOJSON = Object.freeze({ type: "FeatureCollection", features: [] });

// Echte weltgekoppelte Exponential-Skalierung (Basis 2) — Berge & Wälder schrumpfen im Nahzoom NIE!
// Wahrzeichen stehen in der Ferne größer da (far_marks.js), und was unter ihnen läge, bleibt so lange weg.
const TRUE_WORLD_ICON_SIZE = [
  "interpolate",
  ["exponential", 2],
  ["zoom"],
  ...[2, 3.46, 4.4, 4.7, 4.95, 5.3, 5.65, 6.1, 6.56, 7.25, 9, 10.5].flatMap((z) => [z, ["*", ["coalesce", ["get", "scale"], 1], 0.511 * 2 ** (z - 5.2),
    ["case", ["has", "grow"], growExpr(z), [">", ["coalesce", ["get", "until"], 0], z], 0, 1]]]),
];

// Ab hier zeichnet hires_art.js Berge, Wälder und Hügel als Vektoren. hires_layer.js blendet die Zeichnung als
// Ganzes über die Bilder derselben Formen, deshalb gibt es weder doppelte Kanten noch einen sichtbaren Sprung.
export const HIRES_MIN_ZOOM = 6.1;
export const HIRES_FULL_ZOOM = 6.55;
const ROADS_END_ZOOM = 7.1; // bis hier ist der gezeichnete Weg breit genug, um allein zu stehen
export const SPRITES_END_ZOOM = 6.56; // gleich nach dem vollen Einblenden, die Formen sind dieselben

// Benannte Orte (hires_places.js): Die Vektoren blenden über den Übersichts-Symbolen ein, danach fallen diese weg.
export const PLACES_MIN_ZOOM = HIRES_MIN_ZOOM;
const PLACES_FULL_ZOOM = HIRES_FULL_ZOOM;

// 2.5D Painter's-Order: nutzt `sort_key` (Nord→Süd & Boden→Hügel→Berge→Landmarks), Fallback auf priority
const SYMBOL_SORT_KEY = [
  "coalesce",
  ["get", "sort_key"],
  ["-", 100, ["coalesce", ["get", "priority"], 0]],
];

const COAST_WAVES = [
  { id: "coast-wave-5", kind: "wave_5", opacity: 0.05, w0: 0.68, w1: 0.86 },
  { id: "coast-wave-4", kind: "wave_4", opacity: 0.10, w0: 0.72, w1: 0.92 },
  { id: "coast-wave-3", kind: "wave_3", opacity: 0.18, w0: 0.75, w1: 0.98 },
  { id: "coast-wave-2", kind: "wave_2", opacity: 0.28, w0: 0.80, w1: 1.05 },
  { id: "coast-wave-1", kind: "wave_1", opacity: 0.42, w0: 0.85, w1: 1.15 },
];

// Bäche und Flüsse (tools/web_export/wasser.py): w ist die Breite von 0 bis 5, sie wächst stufenlos von der Quelle zur Mündung
const STREAM_TIERS = [[4, 2.0], [3, 3.6], [2, 4.6], [1, 6.1]]; // Stufe, ab Zoom
/** Breite eines Laufs in Bildpunkten: mal * Wasserbreite + plus, plus wächst im Nahzoom mit. */
const streamWidth = (mal, plus) => ["interpolate", ["exponential", 1.5], ["zoom"], ...[[3, 0.3, 0.17], [5.2, 0.3, 0.33], [7.4, 0.35, 0.92], [8.5, 0.5, 1.6], [12, 4.4, 14]]
  .flatMap(([z, base, k]) => [z, ["+", (base * mal + plus * (z / 8.5) ** 2), ["*", k * mal, ["get", "w"]]]])];
const ofKind = (...kinds) => ["in", ["get", "kind"], ["literal", kinds]];

function streamLayers(id, paint) {
  return STREAM_TIERS.map(([tier, from]) => ({
    id: `rivers-t${tier}-${id}`, type: "line", source: "water", minzoom: from,
    filter: ["all", ofKind("stream"), ["==", ["get", "tier"], tier]],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { ...paint, "line-opacity": from <= 2 ? 1 : ["interpolate", ["linear"], ["zoom"], from, 0, from + 0.5, 1] },
  }));
}

/** Anfang der Bäche (hires_springs.js), wie der Bach gezeichnet und nur um f schmaler, damit man keinen Ansatz sieht. */
const springLayer = (id, paint, mal, plus) => ({
  id: `springs-${id}`, type: "line", source: "springs", minzoom: 5.2, filter: ["==", ["get", "kind"], id === "damp" ? "damp" : "rill"],
  layout: { "line-cap": "round", "line-join": "round" },
  paint: { ...paint, "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.2, 0, 6, 1],
    "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], ...streamWidth(mal, plus).slice(3).map((v, i) => (i % 2 ? ["*", ["get", "f"], v] : v))] },
});

/** Linie am Ufer der verschmolzenen Wasserflächen. Das Wasser liegt rechts, ein positiver Versatz führt hinein. */
const shoreLayer = (id, paint, minzoom = 0) => ({ id, type: "line", source: "water", minzoom, filter: ofKind("shore"), layout: { "line-cap": "round", "line-join": "round" }, paint });
/** Ganz nah (ab etwa 14x): Kante am Ufer, Lichtstreifen und dunklere Rinnen auf Bächen und Flüssen. */
const nearStream = (id, paint, opacity) => ({ id: `stream-near-${id}`, type: "line", source: "water", minzoom: 8.4, filter: ofKind("stream"), layout: { "line-cap": "round", "line-join": "round" }, paint: { ...paint, "line-opacity": ["interpolate", ["linear"], ["zoom"], 8.4, 0, 9.1, opacity] } });
const nearGlints = (pal) => [[pal.ripple, 0.21, [7, 13, 2, 19], 0.6], [pal.bankLight, -0.2, [11, 17, 3, 9], 0.34], [pal.ripple, -0.06, [3, 23, 5, 31], 0.45]].map(([color, at, dash, opacity], i) =>
  nearStream(`glint-${i + 1}`, { "line-color": color, "line-width": ["interpolate", ["linear"], ["zoom"], 8.4, 0.6, 10, 1.2], "line-offset": streamWidth(at, 0), "line-dasharray": dash }, opacity));
const RIVER = ["-", 1, ["get", "t"]]; // 1 am Fluss, 0 an der Meeresküste

/** Alles Wasser von unten nach oben: feuchter Boden, Bäche, Flächen, flaches Wasser, Strömung, Uferlinie. */
function waterLayers(pal) {
  return [
    shoreLayer("bank-damp", { "line-color": pal.damp, "line-width": worldWidth(6), "line-blur": worldWidth(3.4), "line-opacity": RIVER }, 4.5),
    ...streamLayers("damp", { "line-color": pal.damp, "line-width": streamWidth(1.7, 5), "line-blur": ["interpolate", ["linear"], ["zoom"], 5, 1, 8.5, 5] }),
    springLayer("damp", { "line-color": pal.damp, "line-blur": ["interpolate", ["linear"], ["zoom"], 5, 1, 8.5, 5] }, 1.7, 5),
    ...streamLayers("bank", { "line-color": ["case", ["has", "bitter"], pal.bitterBank, mixHex(pal.bankShade, pal.bankLight, 0.2)], "line-width": streamWidth(1.08, 1.5), "line-blur": 0.35 }),
    springLayer("bank", { "line-color": mixHex(pal.bankShade, pal.bankLight, 0.2), "line-blur": 0.35 }, 1.08, 1.5),
    nearStream("edge", { "line-color": ["case", ["has", "bitter"], pal.bitterBank, pal.bankShade], "line-width": streamWidth(1, 1.3) }, 0.7),
    ...streamLayers("core", { "line-color": ["case", ["has", "bitter"], pal.bitterStream, ["interpolate", ["linear"], ["get", "c"], 0.4, pal.riverCore, 1, pal.lakeFill]], "line-width": streamWidth(1, 0) }).reverse(),
    springLayer("core", { "line-color": ["interpolate", ["linear"], ["get", "c"], 0.4, pal.riverCore, 1, pal.lakeFill] }, 1, 0),
    ...nearGlints(pal),
    {
      id: "sea-fill", type: "fill", source: "water", filter: ofKind("sea"),
      paint: { "fill-color": pal.lakeFill, "fill-opacity": ["interpolate", ["linear"], ["zoom"], ...pal.seaOpacity], "fill-antialias": false },
    },
    saltShore(pal, 0),
    {
      id: "lakes-fill", type: "fill", source: "water", filter: ofKind("lake", "river_body", "bitter", "mouth"),
      paint: { "fill-color": ["case", ["has", "bitter"], pal.bitterFill, pal.lakeFill], "fill-opacity": 0.94 },
    },
    softSpots("bitter-deep", pal.bitterDeep),
    ...[1, 2].map((i) => saltShore(pal, i)),
    shoreLayer("bank-shallow", { "line-color": pal.shallow, "line-width": worldWidth(1.5), "line-blur": worldWidth(1.1), "line-offset": worldWidth(0.6), "line-opacity": ["*", 0.75, RIVER] }, 5.6),
    {
      id: "river-ripples", type: "line", source: "water", minzoom: 6.2, filter: ofKind("ripple"), layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": pal.ripple, "line-width": ["interpolate", ["linear"], ["zoom"], 6.2, 0.5, 8.5, 1.1], "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.2, 0, 7, ["match", ["get", "n"], 1, 0.55, 0.4]] },
    },
    // 5 gestaffelte Kupferstich-Küstenwellen im Meer. Davor legt relief_layer.js das räumliche Wasser
    ...COAST_WAVES.map((w) => ({
      id: w.id, type: "line", source: "coastline", filter: ["==", ["get", "kind"], w.kind], layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.waveColor,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, w.w0, 6.2, (w.w0 + w.w1) * 0.52, 9.8, w.w1],
        "line-opacity": Number((w.opacity * pal.waveAlphaScale).toFixed(3)),
      },
    })),
    // Heller Kiesrand auf der Sonnenseite, Tinte und Böschung auf der Schattenseite
    shoreLayer("bank-sand", { "line-color": pal.sand, "line-width": worldWidth(0.55), "line-blur": worldWidth(0.3), "line-offset": worldWidth(-0.36), "line-opacity": ["*", RIVER, ["-", 0.85, ["*", 0.75, ["get", "s"]]]] }, 6),
    shoreLayer("coast-line-outer", { "line-color": pal.coastLineOuter, "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.8, 5.5, 2.9, 8.5, 4.2], "line-opacity": ["get", "t"] }),
    shoreLayer("shore-line", {
      "line-color": ["interpolate", ["linear"], ["get", "t"], 0, ["interpolate", ["linear"], ["get", "s"], 0, pal.bankLight, 1, pal.bankShade], 1, pal.coastLineInner],
      "line-width": ["interpolate", ["linear"], ["zoom"],
        3.0, ["+", 0.7, ["*", 0.15, ["get", "t"]]],
        5.2, ["+", ["+", 0.8, ["*", 0.5, ["get", "s"]]], ["*", ["get", "t"], ["-", 0.45, ["*", 0.5, ["get", "s"]]]]],
        8.5, ["+", ["+", 0.5, ["*", 1.5, ["get", "s"]]], ["*", ["get", "t"], ["-", 1.1, ["*", 1.5, ["get", "s"]]]]]],
      "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.6, 1, 7.2, ["+", 0.62, ["*", 0.2, RIVER]]],
    }),
  ];
}
const mixHex = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;

/** Deckkraft der Reichsfarben. Nah dran zählt das Gelände, die Farbe bleibt dann nur als Saum an der Grenze. */
export function warFillOpacity(styleName) {
  const full = getPalette(styleName).warFillOpacity;
  return ["interpolate", ["linear"], ["zoom"], 5.4, full, 7.0, full * 0.18];
}

/**
 * Erstellt das vollständige MapLibre-Style-Objekt für 'papier' | 'farbe' | 'nacht'.
 */
export function buildMapStyle(styleName = "papier", world = null) {
  const safeStyle = STYLE_PALETTES[styleName] ? styleName : "papier";
  const pal = getPalette(safeStyle);
  const origin = resolveOrigin();

  const initialPhase = world?.war_timeline?.phases?.[0] || null;
  const factions = world?.war_timeline?.factions || {};
  const warFillExpr = buildWarColorExpression(initialPhase, factions, safeStyle);
  const warBorderColorExpr = buildWarBorderFactionColorExpression(factions, safeStyle);

  const sources = {
    "relief-base": {
      type: "raster",
      tiles: [`${origin}/base/${safeStyle}/{z}/{x}/{y}.jpg`],
      tileSize: 512,
      minzoom: 2,
      maxzoom: 6,
      bounds: WORLD_BASE_BOUNDS,
    },
    coastline: {
      type: "geojson",
      data: `${origin}/data/coastline.geojson`,
    },
    // Meer, Seen, Flüsse und ihre Ufer aus tools/web_export/wasser.py
    water: {
      type: "geojson",
      data: `${origin}/data/water.geojson`,
    },
    springs: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
    "dead-land": spotSource("dead-land"),
    "bitter-deep": spotSource("bitter-deep"),
    war_borders: {
      type: "geojson",
      data: `${origin}/data/war_borders.geojson`,
    },
    duchies: {
      type: "geojson",
      data: `${origin}/data/duchies.geojson`,
    },
    counties: {
      type: "geojson",
      data: `${origin}/data/counties.geojson`,
    },
    roads: {
      type: "geojson",
      data: `${origin}/data/roads.geojson`,
    },
    moria_halls: {
      type: "geojson",
      data: `${origin}/data/moria_halls.geojson`,
    },
    symbols: {
      type: "geojson",
      data: `${origin}/data/symbols.geojson`,
    },
    "hires-landmarks": {
      type: "geojson",
      data: EMPTY_GEOJSON,
      tolerance: 0.05,
      buffer: 64,
    },
    "hires-heroes": {
      type: "geojson",
      data: buildHeroFeatures(world),
      tolerance: 0.05,
      buffer: 64,
    },
    "hires-barad-dur": {
      type: "geojson",
      data: buildBaradDurFeatures(),
      tolerance: 0.05,
      buffer: 64,
    },
    "battles-src": {
      type: "geojson",
      data: buildBattlesGeoJSON(world),
    },
    "battle-marches-src": {
      type: "geojson",
      data: buildBattleMarchesGeoJSON(world),
    },
    "fundstuecke-src": {
      type: "geojson",
      data: buildFundstueckeGeoJSON(world),
    },
    "beacons-src": {
      type: "geojson",
      data: buildBeaconsGeoJSON(world),
    },
  };

  const layers = [
    // 1. Hintergrund
    {
      id: "background",
      type: "background",
      paint: {
        "background-color": "#1c1009", // dunkles Holz, bis der Tisch geladen ist
      },
    },

    // 2. Weiches Relief-, Pergament- und Tiefmeer-Basisraster (überzoomt sauber bis z=10.5)
    {
      id: "relief-base",
      type: "raster",
      source: "relief-base",
      paint: {
        "raster-opacity": 1.0,
        "raster-contrast": GRADE[safeStyle].contrast,
        // Die Lasurfarben in hires_art.js sind im Farbstil um 6 % entsättigt, das wird hier mitgerechnet
        "raster-saturation": 1.001 - (1.001 - GRADE[safeStyle].saturation) / (safeStyle === "farbe" ? 0.94 : 1),
        "raster-resampling": "linear",
        "raster-fade-duration": 180,
      },
    },

    softSpots("dead-land", pal.deadLand),

    // 4. Subtile warme innere Küstenschattierung auf der Landmasse
    {
      id: "coast-land-shadow",
      type: "line",
      source: "water",
      filter: ofKind("shore"),
      layout: { "line-join": "round" },
      paint: {
        "line-opacity": ["get", "t"],
        "line-color": pal.coastLandShadow,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 2.2, 5.5, 5.2, 9.2, 9.8],
        "line-blur": ["interpolate", ["linear"], ["zoom"], 3.0, 1.8, 6.0, 3.8, 9.2, 6.5],
      },
    },

    // 5. Sanfte Aquarell-Fraktionslasur (UNTER Flüssen, Küsten, Straßen, Bergen & Wäldern!)
    {
      id: "counties-fill",
      type: "fill",
      source: "counties",
      paint: {
        "fill-color": warFillExpr,
        "fill-opacity": warFillOpacity(safeStyle),
        "fill-antialias": false,
      },
    },
    {
      id: "counties-occupied-fill",
      type: "fill",
      source: "counties",
      filter: ["in", ["get", "title_key"], ["literal", []]],
      paint: {
        "fill-color": pal.occupiedFill,
        "fill-opacity": 1.0,
        "fill-antialias": false,
      },
    },

    // 6. Reine Ringkrieg-Außengrenzen (war_borders.geojson) — KEINE statischen Kasten-Realms!
    {
      id: "war-borders-glow",
      type: "line",
      source: "war_borders",
      filter: ["==", ["get", "phase_idx"], 0],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": warBorderColorExpr,
        "line-blur": ["interpolate", ["linear"], ["zoom"], 5.4, 3.5, 7.0, 12.0],
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 4.5, 5.4, 7.0, 7.0, 18.0, 8.4, 26.0],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.4, pal.warBorderGlowOpacity, 7.0, pal.warBorderGlowOpacity * 0.55],
      },
    },
    {
      id: "war-borders-line",
      type: "line",
      source: "war_borders",
      filter: ["==", ["get", "phase_idx"], 0],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": warBorderColorExpr,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.3, 5.4, 1.85, 8.2, 2.35, 10.5, 2.6],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.4, pal.warBorderLineOpacity, 7.0, pal.warBorderLineOpacity * 0.32],
      },
    },

    // 7. Besetzungsrand, Hover/Select & hauchzarte historische Unterteilungen (nur tief im Zoom)
    {
      id: "counties-occupied-border",
      type: "line",
      source: "counties",
      minzoom: 4.8,
      filter: ["in", ["get", "title_key"], ["literal", []]],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": pal.occupiedBorder,
        "line-dasharray": [3, 2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.8, 0.85, 7.2, 1.4, 9.5, 2.0],
      },
    },
    {
      id: "duchies-outline",
      type: "line",
      source: "duchies",
      minzoom: 6.5,
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": pal.duchyOutline,
        "line-dasharray": [3.5, 2.5],
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.5, 0.65, 8.5, 1.0, 10.5, 1.3],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.5, 0.0, 6.9, 1.0],
      },
    },
    {
      id: "counties-outline",
      type: "line",
      source: "counties",
      minzoom: 7.3,
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": pal.countyOutline,
        "line-dasharray": [1.2, 2.2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 7.3, 0.55, 9.0, 0.85, 10.5, 1.1],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 7.3, 0.0, 7.65, 1.0],
      },
    },
    {
      id: "counties-hover",
      type: "fill",
      source: "counties",
      paint: {
        "fill-color": pal.hoverFill,
        "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 1.0, 0.0],
      },
    },
    {
      id: "counties-hover-line",
      type: "line",
      source: "counties",
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.hoverLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.0, 6.5, 1.65, 9.5, 2.3],
        "line-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.88, 0.0],
      },
    },
    {
      id: "counties-selected",
      type: "line",
      source: "counties",
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.selectLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.5, 6.5, 2.3, 9.5, 3.0],
        "line-opacity": ["case", ["boolean", ["feature-state", "selected"], false], 0.94, 0.0],
      },
    },

    // 7b. Meer, Seen, Flüsse und Ufer
    ...waterLayers(pal),

    // 11. Wege: in der Übersicht feine gewundene Linien, im Nahzoom gezeichnet (hires_roads.js)
    ...roadLayers(pal),

    // 13. High-Res GPU-Sprites: Meer-Illustrationen & Vignetten (weltgekoppelt, überlappend)
    {
      id: "sym-sea-vignette",
      type: "symbol",
      source: "symbols",
      minzoom: 2.0,
      maxzoom: 7.45,
      filter: SEA_ART,
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.0, pal.seaArtOpacity,
          6.8, pal.seaArtOpacity,
          7.37, 0.0,
        ],
      },
    },

    // 14. Berge, Wälder, Hügel, Dörfer und Einzelberge in einer Ebene, nach Fußpunkt gestapelt wie im
    //     Nahzoom. "hires-gl" blendet darüber dieselben Formen ein, erst danach fallen die Bilder weg.
    {
      id: "sym-terrain",
      type: "symbol",
      source: "symbols",
      minzoom: 2.0,
      maxzoom: SPRITES_END_ZOOM,
      filter: [
        "all",
        ["in", ["get", "cat"], ["literal", [...TERRAIN_CATS, "hero_mountain"]]],
        ["!=", ["get", "sprite"], "mtn_volcano"],
        ["<=", ["get", "tier"], ["step", ["zoom"], 0, 4, 1, 5, 2]],
      ],
      layout: {
        "icon-image": OVERVIEW_IMAGE,
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"],
          4, ["case", ["<=", ["get", "tier"], 0], 1, 0],
          5, ["case", ["<=", ["get", "tier"], 1], 1, 0],
          6, 1],
      },
    },

    // 15. Ab HIRES_MIN_ZOOM setzt hires_layer.js hier die Ebene "hires-gl" ein (Berge, Wälder, Dörfer, Felder ...)

    // 16a. Schicksalsberg (jede Stufe) und Leuchtfeuer-Gipfel als Vektor. Im Nacht-Stil sind die
    //      Berg-Sprites hell, dort kommen die dunklen Vektor-Gipfel erst zusammen mit den Vektor-Bergen.
    {
      id: "hires-beacon-peaks",
      type: "fill",
      source: "hires-heroes",
      minzoom: safeStyle === "nacht" ? HIRES_MIN_ZOOM : 5.6,
      maxzoom: HIRES_FULL_ZOOM, // danach zeichnet "hires-gl"
      filter: ["==", ["get", "hero"], "beacon"],
      layout: { "fill-sort-key": ["get", "sk"] },
      paint: { "fill-color": buildToneColorExpression(safeStyle), "fill-antialias": false },
    },
    {
      id: "hires-volcano",
      type: "fill",
      source: "hires-heroes",
      maxzoom: HIRES_FULL_ZOOM,
      filter: ["==", ["get", "hero"], "volcano"],
      layout: { "fill-sort-key": ["get", "sk"] },
      paint: { "fill-color": buildToneColorExpression(safeStyle), "fill-antialias": false },
    },

    // 16b. Moria: Blick in den Berg. Hallen, Gänge, Brücke und Tore liegen über den gezeichneten Bergen.
    {
      id: "moria-hall-shade-p2", // dunkler Saum: der Fels ist rundherum aufgeschnitten
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 2], MORIA_INSIDE],
      layout: { "line-join": "round" },
      paint: {
        "line-color": "#1c140e",
        "line-width": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 5, 8.8, 16],
        "line-blur": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 4, 8.8, 13],
        "line-opacity": moriaFade(0.75),
      },
    },
    {
      id: "moria-hall-shade-p1", // dunkler Saum: der Fels ist rundherum aufgeschnitten
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 1], MORIA_INSIDE],
      layout: { "line-join": "round" },
      paint: {
        "line-color": "#1c140e",
        "line-width": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 5, 8.8, 16],
        "line-blur": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 4, 8.8, 13],
        "line-opacity": moriaFade(0.75),
      },
    },
    {
      id: "moria-hall-fill-p1",
      type: "fill",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 1], MORIA_INSIDE],
      paint: {
        "fill-color": pal.moriaHallFill,
        "fill-opacity": moriaFade(0.95),
      },
    },
    {
      id: "moria-hall-light-p1", // Fackelschein an den Wänden, nach innen versetzt
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 1], MORIA_INSIDE],
      layout: { "line-join": "round" },
      paint: {
        "line-color": "#c98a3c",
        "line-offset": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 1.2, 8.8, 5],
        "line-width": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 3, 8.8, 12],
        "line-blur": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 2.5, 8.8, 11],
        "line-opacity": moriaFade(0.6),
      },
    },
    {
      id: "moria-hall-outline-p1",
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 1], MORIA_INSIDE],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.moriaHallLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 0.7, 8.8, 1.5],
        "line-opacity": moriaFade(0.95),
      },
    },
    {
      id: "moria-hall-fill-p2",
      type: "fill",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 2], MORIA_INSIDE],
      paint: {
        "fill-color": pal.moriaHallFillDeep,
        "fill-opacity": moriaFade(0.92),
      },
    },
    {
      id: "moria-hall-light-p2", // Fackelschein an den Wänden, nach innen versetzt
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 2], MORIA_INSIDE],
      layout: { "line-join": "round" },
      paint: {
        "line-color": "#c98a3c",
        "line-offset": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 1.2, 8.8, 5],
        "line-width": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 3, 8.8, 12],
        "line-blur": ["interpolate", ["exponential", 2], ["zoom"], 6.78, 2.5, 8.8, 11],
        "line-opacity": moriaFade(0.42),
      },
    },
    {
      id: "moria-hall-outline-p2",
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 2], MORIA_INSIDE],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.moriaHallLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 7.27, 0.6, 9.0, 1.2],
        "line-opacity": moriaFade(0.88),
      },
    },
    {
      id: "moria-passage-p1",
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "passage"], ["==", ["get", "prio"], 1]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaPassage,
        "line-dasharray": [3, 2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 1.2, 8.8, 2.8],
        "line-opacity": moriaFade(0.92),
      },
    },
    {
      id: "moria-passage-p2",
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "passage"], ["==", ["get", "prio"], 2]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaPassage,
        "line-dasharray": [2, 2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 7.27, 0.95, 9.0, 2.1],
        "line-opacity": moriaFade(0.86),
      },
    },
    {
      id: "moria-bridge-glow",
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "bridge"]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaBridgeGlow,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 4.5, 8.8, 9.5],
        "line-blur": 2.2,
        "line-opacity": moriaFade(0.8),
      },
    },
    {
      id: "moria-bridge",
      type: "line",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "bridge"]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaBridge,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 2.2, 8.8, 4.8],
        "line-opacity": moriaFade(1.0),
      },
    },
    {
      id: "moria-gate",
      type: "circle",
      source: "moria_halls",
      filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get", "kind"], "gate"]],
      paint: {
        "circle-color": pal.moriaGateFill,
        "circle-stroke-color": pal.moriaGateStroke,
        "circle-stroke-width": 0.8,
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 6.78, 1.6, 8.8, 2.6],
        "circle-opacity": moriaFade(0.96),
        "circle-stroke-opacity": moriaFade(1.0),
      },
    },

    // 17. Benannte Orte: Übersichts-Symbole, im Nahzoom Vektor-Zeichnungen
    {
      id: "sym-landmarks-minor",
      type: "symbol",
      source: "symbols",
      minzoom: 5.5,
      maxzoom: PLACES_FULL_ZOOM,
      filter: [
        "all",
        ["in", ["get", "cat"], ["literal", ["landmark", "poi"]]],
        [">=", ["get", "tier"], 2],
      ],
      layout: {
        "icon-image": OVERVIEW_IMAGE,
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 5.5, 0.0, 5.9, pal.landmarkOpacity],
      },
    },
    {
      id: "sym-landmarks-major",
      type: "symbol",
      source: "symbols",
      minzoom: 4.4,
      maxzoom: PLACES_FULL_ZOOM,
      filter: [
        "all",
        ["in", ["get", "cat"], ["literal", ["landmark", "poi"]]],
        ["<=", ["get", "tier"], 1],
      ],
      layout: {
        "icon-image": OVERVIEW_IMAGE,
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.88, pal.landmarkOpacity],
      },
    },
    {
      id: "hires-landmarks", // nur Klickflächen, gezeichnet werden die Orte in "hires-gl"
      type: "fill",
      source: "hires-landmarks",
      minzoom: 4.4, // von Anfang an: Auch bei 1x stehen Körper statt der alten Symbole da. Entdeckungen zählen erst, wenn sie zu sehen sind (pickHitFeature)
      paint: { "fill-opacity": 0 },
    },
    {
      id: BARAD_DUR_LAYER_ID, // verschwindet nach dem Fall Saurons, im Nahzoom nur noch Klickfläche
      type: "fill",
      source: "hires-barad-dur",
      minzoom: 4.4,
      layout: { "fill-sort-key": ["get", "sk"] },
      paint: {
        "fill-color": buildToneColorExpression(safeStyle),
        "fill-antialias": false,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.88, 1.0, HIRES_FULL_ZOOM, 1.0, SPRITES_END_ZOOM, 0.0],
      },
    },

    // 18. Wege der Heereszüge aus world.battles.marches. Das Heer selbst zeichnet armies.js
    {
      id: "battle-marches-line",
      type: "line",
      source: "battle-marches-src",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": [
          "match",
          ["get", "faction"],
          "isengard", pal.marchIsengard,
          "rohan", pal.marchRohan,
          "gondor", pal.marchGondor,
          pal.marchGondor,
        ],
        "line-dasharray": [2.2, 1.8],
        "line-width": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.5, ["case", ["boolean", ["feature-state", "active"], false], 1.5, 0.7],
          5.4, ["case", ["boolean", ["feature-state", "active"], false], 2.4, 1.2],
          8.5, ["case", ["boolean", ["feature-state", "active"], false], 4, 2.2],
        ],
        "line-opacity": [
          "case",
          ["boolean", ["feature-state", "active"], false], 0.92,
          ["boolean", ["feature-state", "past"], false], 0.42,
          0.26,
        ],
      },
    },

    // 19. Interaktive Schlachten-Marker (15 Schlachten aus world.battles.battles, ab Stufe 2)
    {
      id: "battles-halo",
      type: "circle",
      source: "battles-src",
      minzoom: 5.4,
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["zoom"],
          5.4, ["case", ["boolean", ["feature-state", "active"], false], 7, 4],
          8.5, ["case", ["boolean", ["feature-state", "active"], false], 10, 6],
        ],
        "circle-color": pal.battleActiveRing,
        // in der Nähe stehen die Heere selbst da, dort braucht die Schlacht keinen Schein
        "circle-opacity": [
          "interpolate", ["linear"], ["zoom"],
          6, ["case", ["boolean", ["feature-state", "active"], false], 0.45, 0],
          7, 0,
        ],
        "circle-blur": 0.45,
      },
    },
    {
      id: "battles-points",
      type: "circle",
      source: "battles-src",
      minzoom: 5.4,
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["zoom"],
          5.4, ["case", ["get", "side_theater"], 1.8, 2.3],
          7.2, ["case", ["get", "side_theater"], 2.3, 2.9],
          9.5, ["case", ["get", "side_theater"], 3.0, 3.7],
        ],
        "circle-color": [
          "match",
          ["get", "outcome_side"],
          "free", pal.battleFree,
          "enemy", pal.battleEnemy,
          "contested", pal.battleContested,
          pal.battleContested,
        ],
        "circle-stroke-color": [
          "case",
          ["boolean", ["feature-state", "active"], false], pal.battleActiveRing,
          pal.battleStroke,
        ],
        "circle-stroke-width": [
          "case",
          ["boolean", ["feature-state", "active"], false], 1.4,
          0.8,
        ],
        "circle-opacity": [
          "case",
          ["boolean", ["feature-state", "active"], false], 0.98,
          ["boolean", ["feature-state", "past"], false], 0.86,
          0.66,
        ],
      },
    },

    // 20. Interaktive Fundstücke (47 Relikte aus world.fundstuecke.items, ab Stufe 3)
    {
      id: "fundstuecke-ring",
      type: "circle",
      source: "fundstuecke-src",
      minzoom: 6.55,
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 6.55, 2.6, 9.0, 4.2],
        "circle-color": pal.relicOuter,
        "circle-blur": 0.4,
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 6.55, 0.0, 6.85, 0.45],
      },
    },
    {
      id: "fundstuecke-points",
      type: "circle",
      source: "fundstuecke-src",
      minzoom: 6.55,
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 6.55, 1.4, 9.0, 2.4],
        "circle-color": pal.relicFill,
        "circle-stroke-color": pal.relicRing,
        "circle-stroke-width": 0.7,
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 6.55, 0.0, 6.85, 0.96],
      },
    },

    // 21. Interaktive Leuchtfeuer-Trefferpunkte (7 Gipfel Gondors, zeitgesteuert in map_engine.js)
    {
      id: "beacons-hit",
      type: "circle",
      source: "beacons-src",
      minzoom: 4.5,
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 4.5, 14, 8.5, 20],
        "circle-color": "rgba(0,0,0,0)",
        "circle-opacity": 0.0,
      },
    },
  ];

  addTable(sources, layers, origin, safeStyle);

  // Auf dem Handy Linien und Flächen auf einen Bildpunkt genau und mit schmalerem Rand je Kachel: weniger Punkte, weniger Speicher
  if (PHONE) for (const src of Object.values(sources)) if (src.type === "geojson" && src.maxzoom !== 0) { src.tolerance ??= 1; src.buffer ??= 48; }

  return {
    version: 8,
    name: `Mittelerde (${safeStyle})`,
    sprite: `${origin}/sprites/${safeStyle}/sprite`,
    sources,
    layers,
  };
}
