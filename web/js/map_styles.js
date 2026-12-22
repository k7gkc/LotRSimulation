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

import { dataToLngLat } from "./proj.js";
import { buildToneColorExpression, buildHeroFeatures, buildBaradDurFeatures, VECTOR_SPRITE_PREFIXES } from "./hires_art.js";

export const DEEP_SEA_COLORS = Object.freeze({
  papier: "#849690",
  farbe: "#4a7694",
  nacht: "#121920",
});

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
    "sym-terrain-t0",
    "sym-terrain-t1",
    "sym-terrain-t2",
    "sym-detail-t3",
    "hires-ground",
    "hires-ground-detail",
    "hires-art",
    "hires-places",
    "hires-places-detail",
    "hires-volcano",
    "hires-beacon-peaks",
    "sym-hero-mountains",
    "sym-landmarks-major",
    "sym-landmarks-minor",
    "sym-closeup-landmarks",
    BARAD_DUR_LAYER_ID,
  ]),
  moria: Object.freeze([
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
    "beacons-ring",
    "beacons-hit",
  ]),
});

export const INTERACTIVE_HIT_LAYERS = Object.freeze([
  "beacons-hit",
  "battles-points",
  "fundstuecke-points",
  "sym-barad-dur",
  "sym-closeup-landmarks",
  "sym-landmarks-major",
  "sym-landmarks-minor",
  "sym-detail-t3",
  "hires-places-detail",
  "counties-fill",
]);

const STYLE_PALETTES = Object.freeze({
  papier: {
    deepSea: DEEP_SEA_COLORS.papier,
    waveColor: "#334744",
    waveAlphaScale: 1.0,
    coastLandShadow: "rgba(104, 80, 48, 0.24)",
    coastLineOuter: "rgba(232, 220, 194, 0.44)",
    coastLineInner: "#3a2b1d",
    lakeFill: "#8ea6a2",
    lakeLine: "rgba(48, 62, 58, 0.56)",
    riverGlow: "rgba(72, 96, 98, 0.34)",
    riverCasing: "#3f5355",
    riverCore: "#8db0b2",
    countyOutline: "rgba(92, 68, 42, 0.11)",
    duchyOutline: "rgba(82, 58, 34, 0.14)",
    warFillOpacity: 0.28,
    warBorderGlowOpacity: 0.30,
    warBorderLineOpacity: 0.84,
    warBorderFallback: "#5c4328",
    occupiedFill: "rgba(132, 34, 26, 0.11)",
    occupiedBorder: "rgba(128, 34, 24, 0.56)",
    hoverFill: "rgba(202, 162, 78, 0.13)",
    hoverLine: "rgba(128, 86, 26, 0.72)",
    selectLine: "#8a5a18",
    roadHauptCasing: "#47301b",
    roadHauptBed: "#eadab4",
    roadHaupt: "#6a4522",
    roadNebenBed: "rgba(218, 194, 146, 0.72)",
    roadNeben: "#704a24",
    roadPath: "#5e3f20",
    roadDashed: "#543b22",
    roadFortWall: "#48392a",
    moriaHallFill: "rgba(44, 34, 26, 0.76)",
    moriaHallFillDeep: "rgba(54, 41, 30, 0.80)",
    moriaHallLine: "rgba(218, 182, 112, 0.82)",
    moriaPassage: "rgba(192, 154, 90, 0.82)",
    moriaBridge: "#e4bc62",
    moriaBridgeGlow: "rgba(255, 226, 152, 0.48)",
    moriaGateFill: "#d6ad5a",
    moriaGateStroke: "#2b2016",
    seaArtOpacity: 0.90,
    terrainOpacity: 0.96,
    landmarkOpacity: 0.99,
    battleFree: "#2f6496",
    battleEnemy: "#9e342e",
    battleContested: "#8f6f36",
    battleStroke: "#efe3c4",
    battleActiveRing: "#e0ad48",
    marchIsengard: "#5f4978",
    marchRohan: "#446e38",
    marchGondor: "#355e94",
    relicFill: "#d4a448",
    relicRing: "#4d3618",
    relicOuter: "rgba(232, 198, 118, 0.46)",
    beaconRing: "rgba(236, 162, 62, 0.44)",
  },
  farbe: {
    deepSea: DEEP_SEA_COLORS.farbe,
    waveColor: "#cde6f6",
    waveAlphaScale: 0.96,
    coastLandShadow: "rgba(52, 74, 52, 0.22)",
    coastLineOuter: "rgba(214, 234, 244, 0.42)",
    coastLineInner: "#26363e",
    lakeFill: "#5c94b8",
    lakeLine: "rgba(34, 62, 82, 0.58)",
    riverGlow: "rgba(38, 76, 102, 0.34)",
    riverCasing: "#2d5876",
    riverCore: "#7bb8d8",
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
    roadHaupt: "#6b431e",
    roadNebenBed: "rgba(226, 200, 152, 0.72)",
    roadNeben: "#6f4822",
    roadPath: "#583c1e",
    roadDashed: "#503920",
    roadFortWall: "#453930",
    moriaHallFill: "rgba(38, 32, 28, 0.76)",
    moriaHallFillDeep: "rgba(48, 38, 32, 0.82)",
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
    deepSea: DEEP_SEA_COLORS.nacht,
    waveColor: "#7ca2c0",
    waveAlphaScale: 0.66,
    coastLandShadow: "rgba(6, 10, 16, 0.42)",
    coastLineOuter: "rgba(182, 154, 102, 0.24)",
    coastLineInner: "#a89d86",
    lakeFill: "#1a2d40",
    lakeLine: "rgba(128, 164, 194, 0.42)",
    riverGlow: "rgba(14, 24, 36, 0.48)",
    riverCasing: "#27445e",
    riverCore: "#6da0c4",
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
    roadHaupt: "#e4c478",
    roadNebenBed: "rgba(42, 38, 30, 0.70)",
    roadNeben: "#c8a362",
    roadPath: "#b89658",
    roadDashed: "#a48a5a",
    roadFortWall: "#9b9282",
    moriaHallFill: "rgba(24, 20, 16, 0.86)",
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

function getPalette(styleName) {
  return STYLE_PALETTES[styleName] || STYLE_PALETTES.papier;
}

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
  const _pal = getPalette(styleName);
  const facMap = factions || {};
  const factionColors = {};
  for (const [fid, fdef] of Object.entries(facMap)) {
    factionColors[fid] = washRgbaFromArray(fdef?.fill, "rgba(0,0,0,0)");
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
    const rgb = solidRgb(fdef?.border, pal.warBorderFallback);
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

/**
 * Erzeugt GeoJSON für interaktive Schlachten-Punkte aus `world.battles.battles`.
 */
export function buildBattlesGeoJSON(world) {
  const list = world?.battles?.battles || [];
  const features = [];
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (!Array.isArray(b?.pos_1x) || b.pos_1x.length < 2) continue;
    const [lng, lat] = dataToLngLat(Number(b.pos_1x[0]), Number(b.pos_1x[1]));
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
    const [lng, lat] = dataToLngLat(Number(item.x), Number(item.y));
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
const TRUE_WORLD_ICON_SIZE = [
  "interpolate",
  ["exponential", 2],
  ["zoom"],
  3.46, ["*", ["coalesce", ["get", "scale"], 1], 0.153],
  5.20, ["*", ["coalesce", ["get", "scale"], 1], 0.511],
  7.52, ["*", ["coalesce", ["get", "scale"], 1], 2.555],
  9.00, ["*", ["coalesce", ["get", "scale"], 1], 7.111],
  10.50, ["*", ["coalesce", ["get", "scale"], 1], 20.11],
];

// Sanfte weltgekoppelte Skalierung für Tier-3/4 Nah-Details (exakt bis z=9.0, dann sanft abgebremst)
const DETAIL_WORLD_ICON_SIZE = [
  "interpolate",
  ["exponential", 2],
  ["zoom"],
  6.00, ["*", ["coalesce", ["get", "scale"], 1], 0.89],
  7.52, ["*", ["coalesce", ["get", "scale"], 1], 2.555],
  9.00, ["*", ["coalesce", ["get", "scale"], 1], 7.111],
  10.50, ["*", ["coalesce", ["get", "scale"], 1], 10.50],
];

// Hochauflösende Multi-LOD Close-Up Landmarks (scharf im Nahzoom 4×–13×)
const CLOSEUP_LANDMARK_ICON_SIZE = [
  "interpolate",
  ["exponential", 2],
  ["zoom"],
  6.10, ["*", ["coalesce", ["get", "scale"], 1], 0.52],
  7.52, ["*", ["coalesce", ["get", "scale"], 1], 1.38],
  9.00, ["*", ["coalesce", ["get", "scale"], 1], 3.20],
  10.50, ["*", ["coalesce", ["get", "scale"], 1], 6.80],
];

// Ab hier zeichnet hires_art.js Berge, Wälder und Hügel als Vektoren. Die Vektoren blenden über den
// noch voll deckenden Sprites ein, erst danach fallen die Sprites weg (kein Durchscheinen).
export const HIRES_MIN_ZOOM = 7.0;
const HIRES_FULL_ZOOM = 7.3;

const IS_VECTOR_SPRITE = [
  "any",
  ...VECTOR_SPRITE_PREFIXES.map((p) => ["==", ["slice", ["get", "sprite"], 0, p.length], p]),
];
const GROUND_PREFIXES = ["marsh", "dune", "ice_floe", "field_patch", "vineyard", "mordor_crack", "mordor_pit", "oasis"];
const IS_GROUND_SPRITE = [
  "any",
  ...GROUND_PREFIXES.map((p) => ["==", ["slice", ["get", "sprite"], 0, p.length], p]),
];
// Kategorien, die eigene Ebenen haben und nicht in hires-ground/hires-places gehören
const OWN_LAYER_CATS = Object.freeze({
  symbols: ["sea_art", "vignette", "hero_mountain", "landmark", "poi", "landmark_barad_dur"],
  symbols_detail: ["closeup_landmark"],
});

// Übersichts-Symbole, an deren Stelle im Nahzoom ein Nahansichts-Wahrzeichen tritt
const LANDMARKS_WITH_CLOSEUP = [
  "landmark_hobbiton", "landmark_bree", "landmark_rivendell", "landmark_lothlorien", "landmark_isengard",
  "landmark_argonath", "landmark_helms_deep", "landmark_edoras", "landmark_black_gate", "landmark_ghost_pass",
  "landmark_cirith_ungol", "landmark_minas_morgul", "landmark_osgiliath", "landmark_minas_tirith",
];
const landmarkOpacity = (z0, z1, op) => [
  "interpolate", ["linear"], ["zoom"],
  z0, 0.0,
  z1, op,
  6.3, op,
  6.6, ["case", ["in", ["get", "sprite"], ["literal", LANDMARKS_WITH_CLOSEUP]], 0.0, op],
];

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

const RIVER_TIERS = [
  { tier: 4, minzoom: 3.0, fadeEnd: 3.3, glow: [1.8, 3.6, 7.2, 12.0], casing: [1.25, 2.5, 5.2, 8.8], core: [0.75, 1.55, 3.4, 6.2] },
  { tier: 3, minzoom: 3.6, fadeEnd: 4.1, glow: [1.5, 3.0, 6.0, 10.2], casing: [1.0, 2.0, 4.2, 7.2], core: [0.60, 1.25, 2.8, 5.0] },
  { tier: 2, minzoom: 4.6, fadeEnd: 5.15, glow: [1.2, 2.2, 4.0, 6.8], casing: [0.80, 1.45, 2.7, 4.6], core: [0.48, 0.92, 1.85, 3.2] },
  { tier: 1, minzoom: 6.1, fadeEnd: 6.6, glow: [0.95, 1.65, 2.8, 4.4], casing: [0.62, 1.05, 1.85, 2.9], core: [0.38, 0.68, 1.25, 2.0] },
];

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
    lakes: {
      type: "geojson",
      data: `${origin}/data/lakes.geojson`,
    },
    rivers: {
      type: "geojson",
      data: `${origin}/data/rivers.geojson`,
    },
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
    symbols_detail: {
      type: "geojson",
      data: `${origin}/data/symbols_detail.geojson`,
    },
    "hires-art": {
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

  const riverLayers = [];
  for (const rt of RIVER_TIERS) {
    const fadeExpr = rt.minzoom <= 3.0
      ? 1.0
      : ["interpolate", ["linear"], ["zoom"], rt.minzoom, 0.0, rt.fadeEnd, 1.0];
    const glowOpacityExpr = rt.minzoom <= 3.0
      ? 0.22
      : ["interpolate", ["linear"], ["zoom"], rt.minzoom, 0.0, rt.fadeEnd, 0.22];

    riverLayers.push(
      {
        id: `rivers-t${rt.tier}-glow`,
        type: "line",
        source: "rivers",
        minzoom: rt.minzoom,
        filter: ["==", ["get", "width_tier"], rt.tier],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": pal.riverGlow,
          "line-blur": 1.5,
          "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, rt.glow[0], 5.2, rt.glow[1], 7.4, rt.glow[2], 10.2, rt.glow[3]],
          "line-opacity": glowOpacityExpr,
        },
      },
      {
        id: `rivers-t${rt.tier}-casing`,
        type: "line",
        source: "rivers",
        minzoom: rt.minzoom,
        filter: ["==", ["get", "width_tier"], rt.tier],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": pal.riverCasing,
          "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, rt.casing[0], 5.2, rt.casing[1], 7.4, rt.casing[2], 10.2, rt.casing[3]],
          "line-opacity": fadeExpr,
        },
      },
      {
        id: `rivers-t${rt.tier}-core`,
        type: "line",
        source: "rivers",
        minzoom: rt.minzoom,
        filter: ["==", ["get", "width_tier"], rt.tier],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": pal.riverCore,
          "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, rt.core[0], 5.2, rt.core[1], 7.4, rt.core[2], 10.2, rt.core[3]],
          "line-opacity": fadeExpr,
        },
      },
    );
  }

  const layers = [
    // 1. Tiefmeer-Hintergrund exakt aus meta.json
    {
      id: "background",
      type: "background",
      paint: {
        "background-color": pal.deepSea,
      },
    },

    // 2. Weiches Relief-, Pergament- und Tiefmeer-Basisraster (überzoomt sauber bis z=10.5)
    {
      id: "relief-base",
      type: "raster",
      source: "relief-base",
      paint: {
        "raster-opacity": 1.0,
        "raster-resampling": "linear",
        "raster-fade-duration": 180,
      },
    },

    // 3. 5 gestaffelte Kupferstich-Küstenwellen im Meer
    ...COAST_WAVES.map((w) => ({
      id: w.id,
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], w.kind],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.waveColor,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, w.w0, 6.2, (w.w0 + w.w1) * 0.52, 9.8, w.w1],
        "line-opacity": Number((w.opacity * pal.waveAlphaScale).toFixed(3)),
      },
    })),

    // 4. Subtile warme innere Küstenschattierung auf der Landmasse
    {
      id: "coast-land-shadow",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "land"],
      layout: { "line-join": "round" },
      paint: {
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
        "fill-opacity": pal.warFillOpacity,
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
        "line-blur": 3.5,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 4.5, 5.4, 7.0, 8.2, 10.5, 10.5, 12.5],
        "line-opacity": pal.warBorderGlowOpacity,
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
        "line-opacity": pal.warBorderLineOpacity,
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

    // 8. Seen & breite Flussmündungen
    {
      id: "lakes-fill",
      type: "fill",
      source: "lakes",
      paint: {
        "fill-color": pal.lakeFill,
        "fill-opacity": safeStyle === "nacht" ? 0.92 : 0.88,
      },
    },
    {
      id: "lakes-outline",
      type: "line",
      source: "lakes",
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.lakeLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.45, 6.0, 0.9, 9.5, 1.55],
      },
    },

    // 9. 3-Lagen-Aquarell-Flüsse (glow + casing + core, width_tier 4..1)
    ...riverLayers,

    // 10. Doppel-Küstenlinie (weicher Außenrand + präzise Tinte / mattes Altgold in 'nacht')
    {
      id: "coast-line-outer",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "land"],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.coastLineOuter,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.8, 5.5, 2.9, 8.5, 4.2, 10.5, 5.0],
      },
    },
    {
      id: "coast-line-inner",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "land"],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.coastLineInner,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.85, 5.2, 1.25, 7.5, 1.75, 10.5, 2.45],
      },
    },

    // 11. Deutlich sichtbare, edle Tolkien-/Josh-Straßen (Doppel-Tinte + warmes Pergament-Bett)
    {
      id: "roads-fort-wall",
      type: "line",
      source: "roads",
      minzoom: 5.8,
      filter: ["==", ["get", "kind"], "fort_wall"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadFortWall,
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.8, 1.4, 8.2, 2.5, 10.5, 3.8],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.8, 0.0, 6.2, 0.92],
      },
    },
    {
      id: "roads-dashed",
      type: "line",
      source: "roads",
      minzoom: 5.6,
      filter: ["==", ["get", "kind"], "dashed"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadDashed,
        "line-dasharray": [2.8, 2.2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.6, 1.0, 8.2, 2.0, 10.5, 3.2],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.6, 0.0, 6.0, 0.80],
      },
    },
    {
      id: "roads-path",
      type: "line",
      source: "roads",
      minzoom: 5.2,
      filter: ["==", ["get", "kind"], "path"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadPath,
        "line-dasharray": [2.2, 2.2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.2, 1.2, 7.6, 2.6, 10.5, 4.8],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.2, 0.0, 5.6, 0.78],
      },
    },
    {
      id: "roads-neben-bed",
      type: "line",
      source: "roads",
      minzoom: 5.0,
      filter: ["==", ["get", "kind"], "neben"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadNebenBed,
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.0, 1.5, 7.4, 3.4, 10.5, 6.5],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.0, 0.0, 5.4, 0.82],
      },
    },
    {
      id: "roads-neben",
      type: "line",
      source: "roads",
      minzoom: 5.0,
      filter: ["==", ["get", "kind"], "neben"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadNeben,
        "line-dasharray": [2.8, 2.0],
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.0, 0.95, 7.4, 1.85, 10.5, 3.1],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.0, 0.0, 5.4, 0.88],
      },
    },
    {
      id: "roads-haupt-casing",
      type: "line",
      source: "roads",
      minzoom: 4.4,
      filter: ["==", ["get", "kind"], "haupt"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadHauptCasing,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.4, 3.0, 7.0, 6.9, 10.5, 12.6],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.8, 0.90],
      },
    },
    {
      id: "roads-haupt-bed",
      type: "line",
      source: "roads",
      minzoom: 4.4,
      filter: ["==", ["get", "kind"], "haupt"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadHauptBed,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.4, 2.2, 7.0, 5.5, 10.5, 10.5],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.8, 0.88],
      },
    },
    {
      id: "roads-haupt-dash",
      type: "line",
      source: "roads",
      minzoom: 4.4,
      filter: ["==", ["get", "kind"], "haupt"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadHaupt,
        "line-dasharray": [3.4, 2.4],
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.4, 0.95, 7.0, 1.85, 10.5, 3.1],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.8, 0.90],
      },
    },

    // 12. Moria-Innenkammern, Gänge, Brücke von Khazad-dûm & Tore
    {
      id: "moria-hall-fill-p1",
      type: "fill",
      source: "moria_halls",
      minzoom: 6.78,
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 1]],
      paint: {
        "fill-color": pal.moriaHallFill,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 6.78, 0.0, 7.05, 0.95],
      },
    },
    {
      id: "moria-hall-outline-p1",
      type: "line",
      source: "moria_halls",
      minzoom: 6.78,
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 1]],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.moriaHallLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 1.0, 8.8, 2.2],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.78, 0.0, 7.05, 0.95],
      },
    },
    {
      id: "moria-hall-fill-p2",
      type: "fill",
      source: "moria_halls",
      minzoom: 7.27,
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 2]],
      paint: {
        "fill-color": pal.moriaHallFillDeep,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 7.27, 0.0, 7.55, 0.92],
      },
    },
    {
      id: "moria-hall-outline-p2",
      type: "line",
      source: "moria_halls",
      minzoom: 7.27,
      filter: ["all", ["==", ["geometry-type"], "Polygon"], ["==", ["get", "kind"], "hall"], ["==", ["get", "prio"], 2]],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.moriaHallLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 7.27, 0.85, 9.0, 1.85],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 7.27, 0.0, 7.55, 0.88],
      },
    },
    {
      id: "moria-passage-p1",
      type: "line",
      source: "moria_halls",
      minzoom: 6.78,
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "passage"], ["==", ["get", "prio"], 1]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaPassage,
        "line-dasharray": [3, 2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 1.2, 8.8, 2.8],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.78, 0.0, 7.05, 0.92],
      },
    },
    {
      id: "moria-passage-p2",
      type: "line",
      source: "moria_halls",
      minzoom: 7.27,
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "passage"], ["==", ["get", "prio"], 2]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaPassage,
        "line-dasharray": [2, 2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 7.27, 0.95, 9.0, 2.1],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 7.27, 0.0, 7.55, 0.86],
      },
    },
    {
      id: "moria-bridge-glow",
      type: "line",
      source: "moria_halls",
      minzoom: 6.78,
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "bridge"]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaBridgeGlow,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 4.5, 8.8, 9.5],
        "line-blur": 2.2,
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.78, 0.0, 7.05, 0.8],
      },
    },
    {
      id: "moria-bridge",
      type: "line",
      source: "moria_halls",
      minzoom: 6.78,
      filter: ["all", ["==", ["geometry-type"], "LineString"], ["==", ["get", "kind"], "bridge"]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.moriaBridge,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.78, 2.2, 8.8, 4.8],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.78, 0.0, 7.05, 1.0],
      },
    },
    {
      id: "moria-gate",
      type: "circle",
      source: "moria_halls",
      minzoom: 6.78,
      filter: ["all", ["==", ["geometry-type"], "Point"], ["==", ["get", "kind"], "gate"]],
      paint: {
        "circle-color": pal.moriaGateFill,
        "circle-stroke-color": pal.moriaGateStroke,
        "circle-stroke-width": 1.6,
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 6.78, 4.2, 8.8, 7.5],
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 6.78, 0.0, 7.05, 0.96],
      },
    },

    // 13. High-Res GPU-Sprites: Meer-Illustrationen & Vignetten (weltgekoppelt, überlappend)
    {
      id: "sym-sea-vignette",
      type: "symbol",
      source: "symbols",
      minzoom: 3.0,
      maxzoom: 7.45,
      filter: ["in", ["get", "cat"], ["literal", ["sea_art", "vignette"]]],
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

    // 14. VOLLE, ÜBERLAPPENDE TOLKIEN-GEBIRGE, WÄLDER, HÜGEL & DÖRFER (2.5D Painter's-Order!)
    {
      id: "sym-terrain-t0",
      type: "symbol",
      source: "symbols",
      minzoom: 3.0,
      maxzoom: HIRES_FULL_ZOOM,
      filter: [
        "all",
        ["==", ["get", "tier"], 0],
        ["in", ["get", "cat"], ["literal", TERRAIN_CATS]],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": pal.terrainOpacity,
      },
    },
    {
      id: "sym-terrain-t1",
      type: "symbol",
      source: "symbols",
      minzoom: 4.6,
      maxzoom: HIRES_FULL_ZOOM,
      filter: [
        "all",
        ["==", ["get", "tier"], 1],
        ["in", ["get", "cat"], ["literal", TERRAIN_CATS]],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 4.6, 0.0, 4.95, pal.terrainOpacity],
      },
    },
    {
      id: "sym-terrain-t2",
      type: "symbol",
      source: "symbols",
      minzoom: 5.6,
      maxzoom: HIRES_FULL_ZOOM,
      filter: [
        "all",
        ["==", ["get", "tier"], 2],
        ["in", ["get", "cat"], ["literal", TERRAIN_CATS]],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 5.6, 0.0, 6.0, pal.terrainOpacity],
      },
    },

    // 15. Detail-Layer aus symbols_detail.geojson (Tier 3 & 4: Nah-Bäume, Grate, Brücken, Felder, Dörfer)
    {
      id: "sym-detail-t3",
      type: "symbol",
      source: "symbols_detail",
      minzoom: 6.0,
      maxzoom: HIRES_FULL_ZOOM,
      filter: [
        "all",
        ["==", ["get", "tier"], 3],
        ["!=", ["get", "cat"], "closeup_landmark"],
        ["any", safeStyle === "nacht", ["!=", ["get", "sprite"], "icon_beacon_peak"]],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": DETAIL_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 6.0, 0.0, 6.45, pal.terrainOpacity],
      },
    },
    // 15b. Nahzoom: Boden-Sprites, darüber Vektor-Kunst (Berge, Wälder, Hügel), darüber Dörfer und Brücken.
    //      Stufe-4-Details (Gras, Felsen, Baumstämme) gibt es nur noch als Vektoren.
    ...["ground", "art", "places"].flatMap((part) => {
      if (part === "art") {
        return [{
          id: "hires-art",
          type: "fill",
          source: "hires-art",
          minzoom: HIRES_MIN_ZOOM,
          layout: { "fill-sort-key": ["get", "sk"] },
          paint: {
            "fill-color": buildToneColorExpression(safeStyle),
            "fill-antialias": false,
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], HIRES_MIN_ZOOM, 0.0, HIRES_FULL_ZOOM, 1.0],
          },
        }];
      }
      return ["symbols", "symbols_detail"].map((source) => ({
        id: source === "symbols" ? `hires-${part}` : `hires-${part}-detail`,
        type: "symbol",
        source,
        minzoom: HIRES_FULL_ZOOM,
        filter: [
          "all",
          ["!", ["in", ["get", "cat"], ["literal", OWN_LAYER_CATS[source]]]],
          ["!", IS_VECTOR_SPRITE],
          ["!=", ["get", "sprite"], "icon_beacon_peak"], // ersetzt durch hires-beacon-peaks
          part === "ground" ? IS_GROUND_SPRITE : ["!", IS_GROUND_SPRITE],
        ],
        layout: {
          "icon-image": ["get", "sprite"],
          "icon-size": source === "symbols" ? TRUE_WORLD_ICON_SIZE : DETAIL_WORLD_ICON_SIZE,
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          "symbol-sort-key": SYMBOL_SORT_KEY,
        },
        paint: { "icon-opacity": pal.terrainOpacity },
      }));
    }),

    // 16a. Schicksalsberg (jede Stufe) und Leuchtfeuer-Gipfel als Vektor. Im Nacht-Stil sind die
    //      Berg-Sprites hell, dort kommen die dunklen Vektor-Gipfel erst zusammen mit den Vektor-Bergen.
    {
      id: "hires-beacon-peaks",
      type: "fill",
      source: "hires-heroes",
      minzoom: safeStyle === "nacht" ? HIRES_MIN_ZOOM : 5.6,
      filter: ["==", ["get", "hero"], "beacon"],
      layout: { "fill-sort-key": ["get", "sk"] },
      paint: { "fill-color": buildToneColorExpression(safeStyle), "fill-antialias": false },
    },
    {
      id: "hires-volcano",
      type: "fill",
      source: "hires-heroes",
      filter: ["==", ["get", "hero"], "volcano"],
      layout: { "fill-sort-key": ["get", "sk"] },
      paint: { "fill-color": buildToneColorExpression(safeStyle), "fill-antialias": false },
    },

    // 16. Hero-Berge (Erebor, Caradhras, Gundabad) — echte 2^z Skalierung!
    {
      id: "sym-hero-mountains",
      type: "symbol",
      source: "symbols",
      minzoom: 3.0,
      maxzoom: HIRES_FULL_ZOOM,
      filter: ["all", ["==", ["get", "cat"], "hero_mountain"], ["!=", ["get", "sprite"], "mtn_volcano"]],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": pal.landmarkOpacity,
      },
    },

    // 17. Wahrzeichen, POIs & 18 handgezeichnete Multi-LOD Close-Up Landmarks
    {
      id: "sym-landmarks-minor",
      type: "symbol",
      source: "symbols",
      minzoom: 5.5,
      filter: [
        "all",
        ["in", ["get", "cat"], ["literal", ["landmark", "poi"]]],
        [">=", ["get", "tier"], 2],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": landmarkOpacity(5.5, 5.9, pal.landmarkOpacity),
      },
    },
    {
      id: "sym-landmarks-major",
      type: "symbol",
      source: "symbols",
      minzoom: 4.4,
      filter: [
        "all",
        ["in", ["get", "cat"], ["literal", ["landmark", "poi"]]],
        ["<=", ["get", "tier"], 1],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TRUE_WORLD_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": landmarkOpacity(4.4, 4.88, pal.landmarkOpacity),
      },
    },
    {
      id: "sym-closeup-landmarks",
      type: "symbol",
      source: "symbols_detail",
      minzoom: 6.1,
      filter: ["all", ["==", ["get", "cat"], "closeup_landmark"], ["!=", ["get", "sprite"], "closeup_mount_doom_crater"]],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": CLOSEUP_LANDMARK_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 6.1, 0.0, 6.5, 1.0],
      },
    },
    {
      id: BARAD_DUR_LAYER_ID, // als Vektor auf jeder Stufe, verschwindet nach dem Fall Saurons
      type: "fill",
      source: "hires-barad-dur",
      minzoom: 4.4,
      layout: { "fill-sort-key": ["get", "sk"] },
      paint: {
        "fill-color": buildToneColorExpression(safeStyle),
        "fill-antialias": false,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.88, 1.0],
      },
    },

    // 18. Interaktive Heereszüge (3 Züge aus world.battles.marches, ab Stufe 2)
    {
      id: "battle-marches-line",
      type: "line",
      source: "battle-marches-src",
      minzoom: 5.4,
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
          5.4, ["case", ["boolean", ["feature-state", "active"], false], 3.2, 1.8],
          8.5, ["case", ["boolean", ["feature-state", "active"], false], 5.6, 3.2],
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
          5.4, ["case", ["boolean", ["feature-state", "active"], false], 12.5, 7.5],
          8.5, ["case", ["boolean", ["feature-state", "active"], false], 18.0, 11.0],
        ],
        "circle-color": pal.battleActiveRing,
        "circle-opacity": [
          "case",
          ["boolean", ["feature-state", "active"], false], 0.45,
          0.0,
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
          5.4, ["case", ["get", "side_theater"], 4.8, 6.2],
          7.2, ["case", ["get", "side_theater"], 6.4, 8.2],
          9.5, ["case", ["get", "side_theater"], 8.0, 10.2],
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
          ["boolean", ["feature-state", "active"], false], 2.6,
          1.7,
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
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 6.55, 6.8, 9.0, 10.2],
        "circle-color": pal.relicOuter,
        "circle-blur": 0.4,
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 6.55, 0.0, 6.85, 0.9],
      },
    },
    {
      id: "fundstuecke-points",
      type: "circle",
      source: "fundstuecke-src",
      minzoom: 6.55,
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 6.55, 3.6, 9.0, 5.4],
        "circle-color": pal.relicFill,
        "circle-stroke-color": pal.relicRing,
        "circle-stroke-width": 1.35,
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 6.55, 0.0, 6.85, 0.96],
      },
    },

    // 21. Interaktive Leuchtfeuer-Trefferpunkte (7 Gipfel Gondors, zeitgesteuert in map_engine.js)
    {
      id: "beacons-ring",
      type: "circle",
      source: "beacons-src",
      minzoom: 5.0,
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 5.0, 4.5, 8.0, 7.2],
        "circle-color": "rgba(0,0,0,0)",
        "circle-stroke-color": pal.beaconRing,
        "circle-stroke-width": 1.4,
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 5.0, 0.0, 5.6, 0.65],
      },
    },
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

  return {
    version: 8,
    name: `Mittelerde (${safeStyle})`,
    sprite: `${origin}/sprites/${safeStyle}/sprite`,
    sources,
    layers,
  };
}
