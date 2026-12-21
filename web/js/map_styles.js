/**
 * MapLibre GL JS Stil-Definitionen für die High-Res Vektor-Mittelerde-Karte.
 *
 * Drei authentische Tolkien-Folio-Stile:
 *  - 'papier': Warmes Pergament, Eisengallustinte, gedeckte See- & Flussfarben
 *  - 'farbe':  Topografischer Farbatlas mit lebendigem Wasser & zarten Lasuren
 *  - 'nacht':  Tiefes Mitternachtsblau mit Antikgold-Linien & dezenten Gebietsfarben
 *
 * Verbindliche Verträge: web/contracts.md
 */

import { dataToLngLat } from "./proj.js";

export const DEEP_SEA_COLORS = Object.freeze({
  papier: "#849690",
  farbe: "#4a7694",
  nacht: "#121920",
});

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
    "counties-border",
    "duchies-border",
    "realms-border",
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
    "sym-terrain-t3",
    "sym-terrain-t4",
    "sym-hero-mountains",
    "sym-landmarks-major",
    "sym-landmarks-minor",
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
  "sym-landmarks-major",
  "sym-landmarks-minor",
  "counties-fill",
]);

const STYLE_PALETTES = Object.freeze({
  papier: {
    deepSea: DEEP_SEA_COLORS.papier,
    wave1: "rgba(56, 76, 72, 0.34)",
    wave2: "rgba(62, 82, 78, 0.22)",
    wave3: "rgba(70, 90, 86, 0.13)",
    coastInner: "rgba(116, 94, 62, 0.16)",
    coastLine: "#3c2f21",
    coastGlow: "rgba(232, 220, 192, 0.28)",
    lakeFill: "#8ea09a",
    lakeLine: "rgba(56, 68, 64, 0.62)",
    riverColor: "#5e7a7d",
    riverCasing: "rgba(218, 210, 188, 0.32)",
    countyBorder: "rgba(86, 68, 46, 0.26)",
    duchyBorder: "rgba(76, 56, 36, 0.44)",
    realmBorder: "rgba(56, 39, 24, 0.64)",
    occupiedFill: "rgba(128, 34, 28, 0.14)",
    occupiedBorder: "rgba(122, 32, 24, 0.68)",
    hoverFill: "rgba(202, 162, 78, 0.14)",
    hoverLine: "rgba(128, 86, 26, 0.72)",
    selectLine: "#8a5a18",
    roadHauptCasing: "rgba(226, 212, 180, 0.56)",
    roadHaupt: "#6c4b2a",
    roadNeben: "#7d5d3b",
    roadPath: "#6c5236",
    roadDashed: "#5b4834",
    roadFortWall: "#483a2c",
    moriaHallFill: "rgba(44, 34, 26, 0.74)",
    moriaHallFillDeep: "rgba(54, 41, 30, 0.78)",
    moriaHallLine: "rgba(214, 178, 108, 0.78)",
    moriaPassage: "rgba(186, 148, 86, 0.78)",
    moriaBridge: "#e2b85e",
    moriaBridgeGlow: "rgba(255, 224, 148, 0.45)",
    moriaGateFill: "#d6ad5a",
    moriaGateStroke: "#2b2016",
    seaArtOpacity: 0.90,
    terrainOpacity: 0.94,
    landmarkOpacity: 0.98,
    warFillAlphaScale: 0.88,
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
    relicOuter: "rgba(232, 198, 118, 0.45)",
    beaconRing: "rgba(236, 162, 62, 0.42)",
  },
  farbe: {
    deepSea: DEEP_SEA_COLORS.farbe,
    wave1: "rgba(202, 228, 244, 0.34)",
    wave2: "rgba(190, 220, 238, 0.22)",
    wave3: "rgba(176, 210, 232, 0.13)",
    coastInner: "rgba(58, 76, 56, 0.16)",
    coastLine: "#28363c",
    coastGlow: "rgba(208, 228, 236, 0.30)",
    lakeFill: "#5c8eb0",
    lakeLine: "rgba(38, 66, 86, 0.64)",
    riverColor: "#4f84a8",
    riverCasing: "rgba(196, 222, 236, 0.34)",
    countyBorder: "rgba(68, 56, 40, 0.25)",
    duchyBorder: "rgba(58, 46, 32, 0.46)",
    realmBorder: "rgba(42, 30, 20, 0.66)",
    occupiedFill: "rgba(146, 36, 28, 0.15)",
    occupiedBorder: "rgba(138, 30, 22, 0.72)",
    hoverFill: "rgba(244, 210, 112, 0.14)",
    hoverLine: "rgba(164, 112, 26, 0.78)",
    selectLine: "#a87018",
    roadHauptCasing: "rgba(236, 224, 196, 0.56)",
    roadHaupt: "#7b5328",
    roadNeben: "#8c663a",
    roadPath: "#6f5434",
    roadDashed: "#5b4a34",
    roadFortWall: "#453b32",
    moriaHallFill: "rgba(38, 32, 28, 0.74)",
    moriaHallFillDeep: "rgba(48, 38, 32, 0.80)",
    moriaHallLine: "rgba(232, 190, 108, 0.84)",
    moriaPassage: "rgba(204, 160, 88, 0.82)",
    moriaBridge: "#f0c45e",
    moriaBridgeGlow: "rgba(255, 228, 146, 0.50)",
    moriaGateFill: "#e4b85a",
    moriaGateStroke: "#241d16",
    seaArtOpacity: 0.90,
    terrainOpacity: 0.95,
    landmarkOpacity: 0.98,
    warFillAlphaScale: 0.92,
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
    wave1: "rgba(116, 152, 182, 0.24)",
    wave2: "rgba(96, 132, 162, 0.16)",
    wave3: "rgba(80, 112, 142, 0.10)",
    coastInner: "rgba(8, 12, 18, 0.34)",
    coastLine: "#8d9aa8",
    coastGlow: "rgba(130, 164, 196, 0.18)",
    lakeFill: "#1a2b3c",
    lakeLine: "rgba(118, 152, 182, 0.42)",
    riverColor: "#5880a2",
    riverCasing: "rgba(14, 22, 32, 0.45)",
    countyBorder: "rgba(182, 156, 108, 0.16)",
    duchyBorder: "rgba(198, 168, 110, 0.28)",
    realmBorder: "rgba(218, 184, 116, 0.48)",
    occupiedFill: "rgba(188, 54, 42, 0.18)",
    occupiedBorder: "rgba(218, 88, 68, 0.68)",
    hoverFill: "rgba(232, 194, 108, 0.14)",
    hoverLine: "rgba(236, 196, 104, 0.78)",
    selectLine: "#e8be62",
    roadHauptCasing: "rgba(14, 18, 26, 0.65)",
    roadHaupt: "#c8a362",
    roadNeben: "#a88b58",
    roadPath: "#9a825a",
    roadDashed: "#8c7a5c",
    roadFortWall: "#9b9384",
    moriaHallFill: "rgba(26, 22, 18, 0.84)",
    moriaHallFillDeep: "rgba(34, 28, 22, 0.88)",
    moriaHallLine: "rgba(242, 200, 112, 0.88)",
    moriaPassage: "rgba(222, 178, 96, 0.84)",
    moriaBridge: "#f6cf6e",
    moriaBridgeGlow: "rgba(255, 224, 132, 0.62)",
    moriaGateFill: "#ecc266",
    moriaGateStroke: "#161412",
    seaArtOpacity: 0.78,
    terrainOpacity: 0.88,
    landmarkOpacity: 0.96,
    warFillAlphaScale: 0.74,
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

function rgbaFromArray(arr, alphaScale = 1.0, fallback = "rgba(0,0,0,0)") {
  if (!Array.isArray(arr) || arr.length < 3) return fallback;
  const r = Math.max(0, Math.min(255, Math.round(arr[0])));
  const g = Math.max(0, Math.min(255, Math.round(arr[1])));
  const b = Math.max(0, Math.min(255, Math.round(arr[2])));
  const rawA = arr.length >= 4 ? (arr[3] > 1 ? arr[3] / 255 : arr[3]) : 0.25;
  const a = Math.max(0, Math.min(1, rawA * alphaScale));
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

function resolveOrigin() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "http://127.0.0.1:8765";
}

/**
 * Erzeugt eine MapLibre `match`-Expression für die dynamische Ringkrieg-Färbung
 * auf `counties` (Fill-Layer).
 *
 * MapLibre fordert bei `match` mindestens ein Paar und einen Fallback-Wert.
 */
export function buildWarColorExpression(phase, factions, styleName = "papier") {
  const pal = getPalette(styleName);
  const facMap = factions || {};
  const factionColors = {};
  for (const [fid, fdef] of Object.entries(facMap)) {
    factionColors[fid] = rgbaFromArray(fdef?.fill, pal.warFillAlphaScale, "rgba(0,0,0,0)");
  }

  const cf = phase?.county_factions || {};
  const entries = Object.entries(cf);
  const pairs = [];
  for (const [titleKey, facId] of entries) {
    const col = factionColors[facId];
    if (col) {
      pairs.push(titleKey, col);
    }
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
 * Optionaler Randfarben-Ausdruck für feine Grafschaftsgrenzen nach Fraktion.
 */
export function buildWarBorderExpression(phase, factions, styleName = "papier") {
  const pal = getPalette(styleName);
  const facMap = factions || {};
  const alphaScale = styleName === "nacht" ? 0.42 : 0.34;
  const factionBorders = {};
  for (const [fid, fdef] of Object.entries(facMap)) {
    factionBorders[fid] = rgbaFromArray(fdef?.border, alphaScale, pal.countyBorder);
  }
  const cf = phase?.county_factions || {};
  const pairs = [];
  for (const [titleKey, facId] of Object.entries(cf)) {
    const col = factionBorders[facId];
    if (col) pairs.push(titleKey, col);
  }
  if (pairs.length === 0) return pal.countyBorder;
  return ["match", ["get", "title_key"], ...pairs, pal.countyBorder];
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

const TERRAIN_ICON_SIZE = [
  "interpolate",
  ["linear"],
  ["zoom"],
  3.46, ["*", ["coalesce", ["get", "scale"], 1], 0.20],
  5.20, ["*", ["coalesce", ["get", "scale"], 1], 0.50],
  6.20, ["*", ["coalesce", ["get", "scale"], 1], 0.92],
  8.80, ["*", ["coalesce", ["get", "scale"], 1], 1.60],
];

const SEA_VIGNETTE_ICON_SIZE = [
  "interpolate",
  ["exponential", 2],
  ["zoom"],
  3.46, ["*", ["coalesce", ["get", "scale"], 1], 0.153],
  6.20, ["*", ["coalesce", ["get", "scale"], 1], 1.02],
  7.37, ["*", ["coalesce", ["get", "scale"], 1], 2.30],
];

const SYMBOL_SORT_KEY = ["-", 100, ["coalesce", ["get", "priority"], 0]];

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
    realms: {
      type: "geojson",
      data: `${origin}/data/realms.geojson`,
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

  const terrainTierConfigs = [
    { id: "sym-terrain-t0", tier: 0, minzoom: 3.0 },
    { id: "sym-terrain-t1", tier: 1, minzoom: 4.88 },
    { id: "sym-terrain-t2", tier: 2, minzoom: 5.69 },
    { id: "sym-terrain-t3", tier: 3, minzoom: 6.52 },
    { id: "sym-terrain-t4", tier: 4, minzoom: 7.52 },
  ];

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

    // 3. Gestaffelte Küstenwellen im Meer
    {
      id: "coast-wave-3",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "wave_3"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.wave3,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.55, 6.0, 0.95, 9.5, 1.5],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 3.0, 0.55, 5.2, 0.95, 9.5, 0.72],
      },
    },
    {
      id: "coast-wave-2",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "wave_2"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.wave2,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.65, 6.0, 1.15, 9.5, 1.8],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 3.0, 0.65, 5.2, 1.0, 9.5, 0.8],
      },
    },
    {
      id: "coast-wave-1",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "wave_1"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.wave1,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.8, 6.0, 1.35, 9.5, 2.2],
      },
    },

    // 4. Subtile innere Küstenschattierung auf der Landmasse
    {
      id: "coast-land-inner",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "land"],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.coastInner,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 2.0, 5.5, 4.5, 9.0, 8.5],
        "line-blur": ["interpolate", ["linear"], ["zoom"], 3.0, 1.2, 6.0, 3.0, 9.0, 5.5],
      },
    },

    // 5. Dynamische Ringkrieg-Färbung (zugleich Regions-Hit-Layer)
    {
      id: "counties-fill",
      type: "fill",
      source: "counties",
      paint: {
        "fill-color": warFillExpr,
        "fill-opacity": 1.0,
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
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.0, 6.5, 1.7, 9.5, 2.4],
        "line-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.9, 0.0],
      },
    },
    {
      id: "counties-selected",
      type: "line",
      source: "counties",
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.selectLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.6, 6.5, 2.4, 9.5, 3.2],
        "line-opacity": ["case", ["boolean", ["feature-state", "selected"], false], 0.95, 0.0],
      },
    },

    // 6. Seen & breite Flussmündungen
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
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.45, 6.0, 0.9, 9.5, 1.6],
      },
    },

    // 7. Flüsse (4.373 Vektorläufe, nach width_tier gestaffelt)
    {
      id: "rivers-t3-casing",
      type: "line",
      source: "rivers",
      minzoom: 3.0,
      filter: ["==", ["get", "width_tier"], 3],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.riverCasing,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.4, 5.2, 2.9, 7.2, 5.4, 10.0, 9.2],
      },
    },
    {
      id: "rivers-t3",
      type: "line",
      source: "rivers",
      minzoom: 3.0,
      filter: ["==", ["get", "width_tier"], 3],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.riverColor,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.85, 5.2, 1.85, 7.2, 3.6, 10.0, 6.4],
      },
    },
    {
      id: "rivers-t2",
      type: "line",
      source: "rivers",
      minzoom: 4.75,
      filter: ["==", ["get", "width_tier"], 2],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.riverColor,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.75, 0.65, 6.2, 1.25, 8.0, 2.2, 10.0, 3.6],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.75, 0.0, 5.25, 0.88, 9.0, 0.96],
      },
    },
    {
      id: "rivers-t1",
      type: "line",
      source: "rivers",
      minzoom: 6.45,
      filter: ["==", ["get", "width_tier"], 1],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.riverColor,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.45, 0.55, 7.8, 1.05, 10.0, 1.9],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.45, 0.0, 6.95, 0.78, 9.0, 0.92],
      },
    },

    // 8. Gestochen scharfe Küstenlinie (bis 12x messerscharf)
    {
      id: "coast-glow",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "land"],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.coastGlow,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 1.6, 6.0, 2.6, 9.5, 4.0],
      },
    },
    {
      id: "coast-line",
      type: "line",
      source: "coastline",
      filter: ["==", ["get", "kind"], "land"],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.coastLine,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.85, 5.2, 1.25, 7.5, 1.75, 10.5, 2.55],
      },
    },

    // 9. Hierarchische Grenzen (Grafschaften → Herzogtümer → Reiche)
    {
      id: "counties-occupied-border",
      type: "line",
      source: "counties",
      minzoom: 4.5,
      filter: ["in", ["get", "title_key"], ["literal", []]],
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.occupiedBorder,
        "line-dasharray": [3, 2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.5, 0.9, 6.8, 1.5, 9.5, 2.2],
      },
    },
    {
      id: "counties-border",
      type: "line",
      source: "counties",
      minzoom: 6.52,
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.countyBorder,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.52, 0.55, 8.2, 0.95, 10.5, 1.35],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.52, 0.0, 6.9, 0.88],
      },
    },
    {
      id: "duchies-border",
      type: "line",
      source: "duchies",
      minzoom: 5.69,
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.duchyBorder,
        "line-dasharray": [4, 2.5],
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.69, 0.85, 7.5, 1.35, 10.0, 1.9],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.69, 0.0, 6.05, 0.9],
      },
    },
    {
      id: "realms-border",
      type: "line",
      source: "realms",
      minzoom: 3.0,
      layout: { "line-join": "round" },
      paint: {
        "line-color": pal.realmBorder,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3.0, 0.95, 5.2, 1.45, 7.8, 2.05, 10.5, 2.7],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 3.0, 0.65, 5.2, 0.88, 9.0, 0.95],
      },
    },

    // 10. Straßen & Mikro-Linien (Doppel- & Strichlinien, bis 12x scharf)
    {
      id: "roads-fort-wall",
      type: "line",
      source: "roads",
      minzoom: 6.45,
      filter: ["==", ["get", "kind"], "fort_wall"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadFortWall,
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.45, 1.4, 8.2, 2.4, 10.5, 3.8],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.45, 0.0, 6.75, 0.92],
      },
    },
    {
      id: "roads-dashed",
      type: "line",
      source: "roads",
      minzoom: 6.45,
      filter: ["==", ["get", "kind"], "dashed"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadDashed,
        "line-dasharray": [4, 3],
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.45, 0.9, 8.5, 1.55, 10.5, 2.2],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.45, 0.0, 6.8, 0.82],
      },
    },
    {
      id: "roads-path",
      type: "line",
      source: "roads",
      minzoom: 6.45,
      filter: ["==", ["get", "kind"], "path"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadPath,
        "line-dasharray": [1.5, 2.2],
        "line-width": ["interpolate", ["linear"], ["zoom"], 6.45, 0.9, 8.5, 1.6, 10.5, 2.4],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 6.45, 0.0, 6.8, 0.86],
      },
    },
    {
      id: "roads-neben",
      type: "line",
      source: "roads",
      minzoom: 5.5,
      filter: ["==", ["get", "kind"], "neben"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadNeben,
        "line-dasharray": [5, 2.5],
        "line-width": ["interpolate", ["linear"], ["zoom"], 5.5, 0.85, 7.2, 1.45, 10.0, 2.3],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5.5, 0.0, 5.9, 0.85],
      },
    },
    {
      id: "roads-haupt-casing",
      type: "line",
      source: "roads",
      minzoom: 4.7,
      filter: ["==", ["get", "kind"], "haupt"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadHauptCasing,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.7, 2.0, 6.5, 3.3, 9.0, 5.0, 10.5, 6.2],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.7, 0.0, 5.1, 0.9],
      },
    },
    {
      id: "roads-haupt",
      type: "line",
      source: "roads",
      minzoom: 4.7,
      filter: ["==", ["get", "kind"], "haupt"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": pal.roadHaupt,
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.7, 0.95, 6.5, 1.65, 9.0, 2.55, 10.5, 3.3],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.7, 0.0, 5.1, 0.92],
      },
    },

    // 11. Moria-Innenkammern, Gänge, Brücke von Khazad-dûm & Tore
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

    // 12. High-Res GPU-Sprites: Gruppe 1 – Meer-Illustrationen & Vignetten (weltgekoppelt!)
    {
      id: "sym-sea-vignette",
      type: "symbol",
      source: "symbols",
      minzoom: 3.0,
      maxzoom: 7.45,
      filter: ["in", ["get", "cat"], ["literal", ["sea_art", "vignette"]]],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": SEA_VIGNETTE_ICON_SIZE,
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

    // 13. High-Res GPU-Sprites: Gruppe 2 – Gelände, Wälder, Gebirge, Dörfer (tier 0..4)
    ...terrainTierConfigs.map(({ id, tier, minzoom }) => ({
      id,
      type: "symbol",
      source: "symbols",
      minzoom,
      filter: [
        "all",
        ["==", ["get", "tier"], tier],
        ["in", ["get", "cat"], ["literal", TERRAIN_CATS]],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TERRAIN_ICON_SIZE,
        "icon-padding": 1,
        "icon-allow-overlap": false,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": tier === 0
          ? pal.terrainOpacity
          : ["interpolate", ["linear"], ["zoom"], minzoom, 0.0, minzoom + 0.32, pal.terrainOpacity],
      },
    })),

    // Hero-Berge (Erebor, Caradhras, Gundabad, Schicksalsberg) immer überlappungsfrei sichtbar
    {
      id: "sym-hero-mountains",
      type: "symbol",
      source: "symbols",
      minzoom: 3.0,
      filter: ["==", ["get", "cat"], "hero_mountain"],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TERRAIN_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": pal.landmarkOpacity,
      },
    },

    // 14. High-Res GPU-Sprites: Gruppe 3 – Wahrzeichen & POIs (inkl. separatem Barad-dûr)
    {
      id: "sym-landmarks-minor",
      type: "symbol",
      source: "symbols",
      minzoom: 6.2,
      filter: [
        "all",
        ["in", ["get", "cat"], ["literal", ["landmark", "poi"]]],
        [">=", ["get", "tier"], 3],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TERRAIN_ICON_SIZE,
        "icon-padding": 1,
        "icon-allow-overlap": false,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 6.2, 0.0, 6.6, pal.landmarkOpacity],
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
        ["<=", ["get", "tier"], 2],
      ],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TERRAIN_ICON_SIZE,
        "icon-allow-overlap": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.88, pal.landmarkOpacity],
      },
    },
    {
      id: BARAD_DUR_LAYER_ID,
      type: "symbol",
      source: "symbols",
      minzoom: 4.4,
      filter: ["==", ["get", "cat"], "landmark_barad_dur"],
      layout: {
        "icon-image": ["get", "sprite"],
        "icon-size": TERRAIN_ICON_SIZE,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "symbol-sort-key": SYMBOL_SORT_KEY,
      },
      paint: {
        "icon-opacity": ["interpolate", ["linear"], ["zoom"], 4.4, 0.0, 4.88, pal.landmarkOpacity],
      },
    },

    // 15. Interaktive Heereszüge (3 Züge aus world.battles.marches, ab Stufe 2)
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

    // 16. Interaktive Schlachten-Marker (15 Schlachten aus world.battles.battles, ab Stufe 2)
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

    // 17. Interaktive Fundstücke (47 Relikte aus world.fundstuecke.items, ab Stufe 3)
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

    // 18. Interaktive Leuchtfeuer-Trefferpunkte (7 Gipfel Gondors)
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
