/**
 * MapLibre GL JS Engine für die High-Res Vektor-Mittelerde-Karte.
 *
 * Verantwortlichkeiten:
 *  - Bootstrapping der WebGL-Karte mit idempotentem initMapEngine()
 *  - Natives Ein-Finger-Pan & Zwei-Finger-Pinch-to-Zoom (ohne Rotation/Pitch)
 *  - Dynamische Ringkrieg-Phasenfärbung, Besetzungs-Filter & Barad-dûr-Sichtbarkeit
 *  - Schlachten- & Heereszug-Hervorhebung nach aktuellem Handlungstag
 *  - Stilwechsel ('papier' | 'farbe' | 'nacht') & Ebenen-Umschaltung
 *  - Touch-/Click-Feature-Auswahl (EV.SELECT_FEATURE) & Desktop-Hover (EV.HOVER_FEATURE)
 *  - Kamera-Befehle (EV.CAMERA_CMD) & Telemetrie (EV.CAMERA_MOVE)
 *
 * Exklusiver Dateibesitz: web/js/map_engine.js & web/js/map_styles.js
 */

import { PHONE } from "./device.js";
import { initMapCursor } from "./map_cursor.js";
import { bus, appState, EV } from "./bus.js";
import {
  JOURNEY_CX,
  JOURNEY_CY,
  MIN_KARTE_ZOOM,
  MAX_KARTE_ZOOM,
  dataToLngLat,
  lngLatToData,
  karteZoomToMapZoom,
  mapZoomToKarteZoom,
  styleZToK,
} from "./proj.js";
import {
  applyMoriaZoom,
  moriaOpen,
  buildMapStyle,
  SEA_ART,
  buildWarColorExpression,
  buildBattlesGeoJSON,
  buildBattleMarchesGeoJSON,
  buildFundstueckeGeoJSON,
  buildBeaconsGeoJSON,
  BARAD_DUR_LAYER_ID,
  BARAD_DUR_FALL_DAY,
  LAYER_GROUPS,
  setRoadsDrawn,
  INTERACTIVE_HIT_LAYERS,
  warFillOpacity,
} from "./map_styles.js";
import { buildHeroFeatures } from "./hires_art.js";
import { initHiresLayer } from "./hires_layer.js";
import { ARMY_UNITS, hitArmy } from "./armies.js";
import { STAGE_ZOOM } from "./hires_details.js";
import { TABLE_BOUNDS, SHEET, boundsOf } from "./map_table.js";
import { initViewCompass } from "./view_compass.js";

const BATTLE_ACTIVE_BEFORE_DAYS = 1.5;
const BATTLE_ACTIVE_AFTER_DAYS = 2.0;
const BEACON_MIN_MINUTE = 532.0;
const BEACON_MAX_DAY = 175.5;
const SEAL_GUARD_LAYERS = Object.freeze(["routes-seals", "routes-seals-halo"]);

let initialized = false;
let initialLoadDone = false;
let mapInstance = null;
let worldRef = null;
let appliedPhaseIndex = -1;
let lastBaradDurVisible = null;
let lastBeaconsVisible = null;
let lastSeaFilterKey = "";
let hoveredCountyId = null;
let selectedCountyId = null;
let lastBattleStateById = new Map();
let lastMarchStateById = new Map();
let lookupMaps = {
  battles: new Map(),
  fundstuecke: new Map(),
  beacons: new Map(),
  citiesByDataKey: [],
};

function isCoarsePointer() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
}

function getContainerWidth() {
  const el = document.getElementById("map-container");
  return Math.max(240, el?.clientWidth || window.innerWidth || 1126);
}

const MAX_PITCH = 55; // flacher sähe man über den Rand der gezeichneten Karte
let MAX_RATIO = PHONE ? 2 : 4;
const MAX_PIXELS = 5.5e6; // mehr Bildpunkte schafft die Zeichnung nicht flüssig, etwa ein 5K-Bildschirm
/** Bildpunkte je CSS-Pixel. Sehr große Fenster rechnen etwas gröber, übliche in voller Schärfe. */
function pixelRatio() {
  const el = document.getElementById("map-container"), area = (el?.clientWidth || 1) * (el?.clientHeight || 1);
  return Math.min(MAX_RATIO, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(MAX_PIXELS / area)));
}

/** Kommt das Handy nicht nach, zeichnet es die Karte etwas gröber statt ruckelig: höchstens zwei Stufen, erst wenn zweimal 45 Bilder hintereinander zu langsam waren. */
const SLOW_MS = 23, LEAST_RATIO = 1.4;
function easeLoad(map) {
  if (!PHONE) return;
  let last = 0, slow = 0, gaps = [];
  map.on("render", () => {
    const now = performance.now(), gap = now - last;
    last = now;
    if (gap > 150) { gaps = []; slow = 0; return; } // stand dazwischen still oder lädt
    if (gaps.push(gap) < 45) return;
    const mid = gaps.sort((a, b) => a - b)[22];
    gaps = [];
    slow = mid < SLOW_MS ? 0 : slow + 1;
    if (slow < 2 || MAX_RATIO < LEAST_RATIO + 0.05) return;
    slow = 0;
    MAX_RATIO = Math.max(LEAST_RATIO, MAX_RATIO * 0.84);
    // Der Wechsel leert die Leinwand. Sofort neu zeichnen, sonst fehlt das Land, sobald die Kamera danach stillsteht
    requestAnimationFrame(() => { map.setPixelRatio(pixelRatio()); map.redraw(); });
  });
}

function setLayerVisibility(layerId, visible) {
  if (!mapInstance || !mapInstance.getLayer(layerId)) return;
  mapInstance.setLayoutProperty(layerId, "visibility", visible ? "visible" : "none");
}

function buildLookupMaps(world) {
  const battles = new Map();
  for (const b of world?.battles?.battles || []) {
    if (b?.id) battles.set(b.id, b);
  }
  const fundstuecke = new Map();
  for (const f of world?.fundstuecke?.items || []) {
    if (f?.id) fundstuecke.set(f.id, f);
  }
  const beacons = new Map();
  for (const p of world?.atmosphere?.beacons?.peaks || []) {
    if (p?.id) beacons.set(p.id, p);
  }
  const citiesByDataKey = (world?.cities || []).filter(
    (c) => c && c.x != null && c.y != null
  );
  lookupMaps = { battles, fundstuecke, beacons, citiesByDataKey };
}

function refreshWorldMarkerSources(world) {
  if (!mapInstance || !world) return;
  const setGeo = (sourceId, data) => {
    const src = mapInstance.getSource(sourceId);
    if (src && typeof src.setData === "function") {
      src.setData(data);
    }
  };
  setGeo("battles-src", buildBattlesGeoJSON(world));
  setGeo("battle-marches-src", buildBattleMarchesGeoJSON(world));
  setGeo("fundstuecke-src", buildFundstueckeGeoJSON(world));
  setGeo("beacons-src", buildBeaconsGeoJSON(world));
  setGeo("hires-heroes", buildHeroFeatures(world));
  lastBattleStateById.clear();
  lastMarchStateById.clear();
}

function resolveWarPhaseIndex(day, world) {
  const phases = world?.war_timeline?.phases;
  if (!Array.isArray(phases) || phases.length === 0) return -1;
  let idx = 0;
  for (let i = 0; i < phases.length; i++) {
    if (Number(phases[i].day ?? 0) <= day + 1e-6) {
      idx = i;
    } else {
      break;
    }
  }
  return idx;
}

function applyWarPhasePaint(phaseIndex, force = false) {
  if (!mapInstance || !worldRef) return;
  const phases = worldRef?.war_timeline?.phases;
  if (!Array.isArray(phases) || phases.length === 0) return;

  const safeIdx = Math.max(0, Math.min(phases.length - 1, phaseIndex));
  if (!force && safeIdx === appliedPhaseIndex) return;

  appliedPhaseIndex = safeIdx;
  const phase = phases[safeIdx];
  const factions = worldRef?.war_timeline?.factions || {};

  if (mapInstance.getLayer("counties-fill")) {
    const expr = buildWarColorExpression(phase, factions, appState.style);
    mapInstance.setPaintProperty("counties-fill", "fill-color", expr);
  }

  const occupied = Array.isArray(phase?.occupied_counties) ? phase.occupied_counties : [];
  const occFilter = ["in", ["get", "title_key"], ["literal", occupied]];
  if (mapInstance.getLayer("counties-occupied-fill")) {
    mapInstance.setFilter("counties-occupied-fill", occFilter);
  }
  if (mapInstance.getLayer("counties-occupied-border")) {
    mapInstance.setFilter("counties-occupied-border", occFilter);
  }

  const warBorderFilter = ["==", ["get", "phase_idx"], safeIdx];
  if (mapInstance.getLayer("war-borders-glow")) {
    mapInstance.setFilter("war-borders-glow", warBorderFilter);
  }
  if (mapInstance.getLayer("war-borders-line")) {
    mapInstance.setFilter("war-borders-line", warBorderFilter);
  }
}

function applyBaradDurVisibility(day, force = false) {
  if (!mapInstance) return;
  appState.hiresStats?.dayChanged?.(day);
  const symbolsOn = Boolean(appState.layers?.symbols);
  const alive = Number(day ?? 0) < BARAD_DUR_FALL_DAY;
  const visible = symbolsOn && alive;
  if (!force && visible === lastBaradDurVisible) return;
  lastBaradDurVisible = visible;
  setLayerVisibility(BARAD_DUR_LAYER_ID, visible);
  appState.hiresStats?.refresh();
}

function applyBeaconsVisibility(minute, day, force = false) {
  if (!mapInstance) return;
  const atmoOn = Boolean(appState.layers?.atmosphere);
  const inWindow = Number(minute ?? 0) >= BEACON_MIN_MINUTE && Number(day ?? 0) <= BEACON_MAX_DAY;
  const visible = atmoOn && inWindow;
  if (!force && visible === lastBeaconsVisible) return;
  lastBeaconsVisible = visible;
  for (const lid of LAYER_GROUPS.atmosphere) {
    setLayerVisibility(lid, visible);
  }
}

function applySeaVignetteFilter(mapZoom, force = false) {
  if (!mapInstance || !mapInstance.getLayer("sym-sea-vignette")) return;
  const k = styleZToK(mapZoom);
  // Quantisieren an den tatsächlichen Schwellenwerten der See-/Vignetten-Symbole
  const thresholds = [0.2, 0.25, 0.3, 0.35, 3.4, 3.5, 4.0, 4.5, 5.0];
  let kBin = 5.0;
  for (const t of thresholds) {
    if (k <= t) {
      kBin = t;
      break;
    }
  }
  const key = String(kBin);
  if (!force && key === lastSeaFilterKey) return;
  lastSeaFilterKey = key;

  mapInstance.setFilter("sym-sea-vignette", [
    "all",
    SEA_ART,
    ["<=", ["coalesce", ["get", "min_zoom_k"], 0], kBin],
    [">=", ["coalesce", ["get", "max_zoom_k"], 12], kBin],
  ]);
}

function applyBattleTimeStates(day, force = false) {
  if (!mapInstance || !worldRef) return;
  const d = Number(day ?? 0);

  if (mapInstance.getSource("battles-src")) {
    const battles = worldRef?.battles?.battles || [];
    for (let i = 0; i < battles.length; i++) {
      const b = battles[i];
      const id = i + 1;
      const start = Number(b.start_day ?? 0);
      const end = Number(b.end_day ?? start);
      const active = d >= start - BATTLE_ACTIVE_BEFORE_DAYS && d <= end + BATTLE_ACTIVE_AFTER_DAYS;
      const past = d > end + BATTLE_ACTIVE_AFTER_DAYS;
      const token = active ? "A" : (past ? "P" : "F");
      if (!force && lastBattleStateById.get(id) === token) continue;
      lastBattleStateById.set(id, token);
      try {
        mapInstance.setFeatureState({ source: "battles-src", id }, { active, past });
      } catch {
        // Quelle evtl. während eines Stilwechsels noch nicht bereit
      }
    }
  }

  if (mapInstance.getSource("battle-marches-src")) {
    const marches = worldRef?.battles?.marches || [];
    for (let i = 0; i < marches.length; i++) {
      const m = marches[i];
      const id = i + 1;
      const start = Number(m.start_day ?? 0);
      const end = Number(m.end_day ?? start);
      const active = d >= start - 1.0 && d <= end + 1.5;
      const past = d > end + 1.5;
      const token = active ? "A" : (past ? "P" : "F");
      if (!force && lastMarchStateById.get(id) === token) continue;
      lastMarchStateById.set(id, token);
      try {
        mapInstance.setFeatureState({ source: "battle-marches-src", id }, { active, past });
      } catch {
        // Quelle evtl. während eines Stilwechsels noch nicht bereit
      }
    }
  }
}

function applyAllLayersVisibility() {
  if (!mapInstance) return;
  const beaconsVisible = Boolean(appState.layers?.atmosphere)
    && Number(appState.minute ?? 0) >= BEACON_MIN_MINUTE
    && Number(appState.day ?? 0) <= BEACON_MAX_DAY;

  for (const [groupKey, layerIds] of Object.entries(LAYER_GROUPS)) {
    const on = Boolean(appState.layers?.[groupKey]);
    for (const lid of layerIds) {
      if (lid === BARAD_DUR_LAYER_ID) {
        setLayerVisibility(lid, on && Number(appState.day ?? 0) < BARAD_DUR_FALL_DAY);
      } else if (groupKey === "atmosphere") {
        setLayerVisibility(lid, beaconsVisible);
      } else if (lid === "counties-fill") {
        // `counties-fill` bleibt für Regionen-Tap aktiv, nur Deckkraft schaltet die Aquarell-Lasur um
        setLayerVisibility(lid, true);
        if (mapInstance.getLayer(lid)) {
          mapInstance.setPaintProperty(lid, "fill-opacity", on ? warFillOpacity(appState.style) : 0.0);
        }
      } else {
        setLayerVisibility(lid, on);
      }
    }
  }
  setRoadsDrawn(mapInstance, Boolean(appState.layers?.symbols) && !appState.hiresStats?.error);
  lastBaradDurVisible = Boolean(appState.layers?.symbols) && Number(appState.day ?? 0) < BARAD_DUR_FALL_DAY;
  lastBeaconsVisible = beaconsVisible;
}

function applyDynamicState(force = false) {
  if (!mapInstance) return;
  applyAllLayersVisibility();
  if (worldRef) {
    const targetIdx = appState.warPhaseIndex >= 0
      ? appState.warPhaseIndex
      : resolveWarPhaseIndex(appState.day, worldRef);
    if (targetIdx >= 0) {
      applyWarPhasePaint(targetIdx, force);
    }
  }
  applyBaradDurVisibility(appState.day, force);
  applyBeaconsVisibility(appState.minute, appState.day, force);
  applyBattleTimeStates(appState.day, force);
  applyMoriaDay(appState.day, force);
  applySeaVignetteFilter(mapInstance.getZoom(), force);
}

function emitCameraMove() {
  if (!mapInstance) return;
  const center = mapInstance.getCenter();
  const [x, y] = lngLatToData(center.lng, center.lat);
  const mapZoom = mapInstance.getZoom();
  const kZoom = mapZoomToKarteZoom(mapZoom, getContainerWidth());
  const b = mapInstance.getBounds();
  const [x0, y0] = lngLatToData(b.getWest(), b.getNorth());
  const [x1, y1] = lngLatToData(b.getEast(), b.getSouth());
  const boundsData = [x0, y0, x1, y1];

  appState.camX = x;
  appState.camY = y;
  appState.mapZoom = mapZoom;
  appState.kZoom = kZoom;

  bus.emit(EV.CAMERA_MOVE, { x, y, kZoom, mapZoom, boundsData });
}

function resolveRegionNamePair(titleKey) {
  if (!titleKey) return null;
  const entry = worldRef?.region_names?.titles?.[titleKey];
  if (!entry) return null;
  return {
    de: entry.de || entry.name_de || null,
    en: entry.en || entry.name_en || null,
  };
}

function enrichCountyProps(rawProps) {
  const props = { ...(rawProps || {}) };
  const titleKey = props.title_key;
  const phases = worldRef?.war_timeline?.phases;
  const phaseIdx = appliedPhaseIndex >= 0
    ? appliedPhaseIndex
    : resolveWarPhaseIndex(appState.day, worldRef);
  const phase = (Array.isArray(phases) && phaseIdx >= 0) ? phases[phaseIdx] : null;

  const currentFaction = phase?.county_factions?.[titleKey] || props.base_faction || null;
  const occupied = Boolean(
    Array.isArray(phase?.occupied_counties) &&
    titleKey &&
    phase.occupied_counties.includes(titleKey)
  );

  const realmNames = resolveRegionNamePair(props.realm_key);
  const duchyNames = resolveRegionNamePair(props.duchy_key);

  props.tier = props.tier || "county";
  props.current_faction = currentFaction;
  props.occupied = occupied;
  if (occupied && currentFaction) {
    props.occupied_by = currentFaction;
  }
  if (realmNames) {
    props.realm_name_de = realmNames.de || props.realm_key;
    props.realm_name_en = realmNames.en || props.realm_key;
  }
  if (duchyNames) {
    props.duchy_name_de = duchyNames.de || props.duchy_key;
    props.duchy_name_en = duchyNames.en || props.duchy_key;
  }
  return props;
}

function matchCityFromSymbol(props, lngLat) {
  const [x, y] = lngLat ? lngLatToData(lngLat.lng, lngLat.lat) : [null, null];
  const nmDe = String(props?.name_de || "").trim().toLowerCase();
  const nmEn = String(props?.name_en || "").trim().toLowerCase();

  let best = null;
  let bestDist = Infinity;
  for (const c of lookupMaps.citiesByDataKey) {
    const cDe = String(c.name_de || "").trim().toLowerCase();
    const cEn = String(c.name_en || "").trim().toLowerCase();
    if ((nmDe && cDe === nmDe) || (nmEn && cEn === nmEn)) {
      return c;
    }
    if (x != null && y != null) {
      const d = Math.hypot(Number(c.x) - x, Number(c.y) - y);
      if (d < 22 && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
  }
  if (best) return best;

  return {
    name_de: props?.name_de || "",
    name_en: props?.name_en || "",
    x,
    y,
    tier: props?.tier ?? 1,
    kind: props?.cat || "landmark",
    icon: props?.sprite || "",
  };
}

function setCountySelectedState(featureId) {
  if (!mapInstance || !mapInstance.getSource("counties")) return;
  if (selectedCountyId !== null && selectedCountyId !== featureId) {
    try {
      mapInstance.setFeatureState({ source: "counties", id: selectedCountyId }, { selected: false });
    } catch {
      // ignoriert
    }
  }
  selectedCountyId = featureId ?? null;
  if (selectedCountyId !== null) {
    try {
      mapInstance.setFeatureState({ source: "counties", id: selectedCountyId }, { selected: true });
    } catch {
      // ignoriert
    }
  }
}

function clearCountyHover() {
  if (!mapInstance || hoveredCountyId === null) return;
  try {
    mapInstance.setFeatureState({ source: "counties", id: hoveredCountyId }, { hover: false });
  } catch {
    // ignoriert
  }
  hoveredCountyId = null;
}

function activeQueryableLayers() {
  if (!mapInstance) return [];
  return INTERACTIVE_HIT_LAYERS.filter((lid) => {
    if (!mapInstance.getLayer(lid)) return false;
    const vis = mapInstance.getLayoutProperty(lid, "visibility");
    return vis !== "none";
  });
}

/** Bei 1x liegen Nachbarorte unter demselben Klick: Es gilt der nächste, ein großer Ort zählt etwas mehr als ein Dorf daneben. */
function nearestPlace(found, point) {
  const far = (f) => {
    const [a, , c] = f.geometry.coordinates[0], p = mapInstance.project([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]);
    return Math.hypot(p.x - point.x, p.y - point.y) + 5 * (Number(f.properties.tier) || 1);
  };
  return found.reduce((best, f) => (far(f) < far(best) ? f : best));
}

function pickHitFeature(point, useTouchBox = false) {
  if (!mapInstance) return null;
  const battle = hitArmy(point, useTouchBox ? 8 : 1); // Heere liegen auf der Leinwand über der Karte
  if (battle) return { layer: { id: ARMY_UNITS }, properties: { battle }, geometry: null };
  const layers = activeQueryableLayers();
  if (layers.length === 0) return null;

  const pad = useTouchBox ? 14 : 6;
  const bbox = [
    [point.x - pad, point.y - pad],
    [point.x + pad, point.y + pad],
  ];
  const features = mapInstance.queryRenderedFeatures(bbox, { layers });
  if (!features || features.length === 0) return null;

  // Entdeckungen liegen oft auf einem Ort und gehen vor, aber nur, wenn sie gerade zu sehen sind
  const k = mapZoomToKarteZoom(mapInstance.getZoom(), getContainerWidth()), day = Number(appState.day ?? 0);
  const shown = ({ properties: p }) => k >= STAGE_ZOOM[p.stage - 1] && day >= p.from && day < p.to;
  const discovery = features.filter((f) => f.properties.detail && shown(f)).sort((a, b) => b.properties.stage - a.properties.stage)[0];
  if (discovery) return discovery;

  for (const lid of INTERACTIVE_HIT_LAYERS) {
    const found = features.filter((f) => f.layer?.id === lid && !f.properties.detail);
    if (found.length > 1 && lid === "hires-landmarks") return nearestPlace(found, point);
    if (found.length) return found[0];
  }
  return null;
}

function isPointOnSeal(point, useTouchBox = false) {
  if (!mapInstance) return false;
  const sealLayers = SEAL_GUARD_LAYERS.filter((lid) => {
    if (!mapInstance.getLayer(lid)) return false;
    return mapInstance.getLayoutProperty(lid, "visibility") !== "none";
  });
  if (sealLayers.length === 0) return false;

  const pad = useTouchBox ? 14 : 6;
  const bbox = [
    [point.x - pad, point.y - pad],
    [point.x + pad, point.y + pad],
  ];
  const hits = mapInstance.queryRenderedFeatures(bbox, { layers: sealLayers });
  return Boolean(hits && hits.length > 0);
}

function handleMapClick(e) {
  if (isPointOnSeal(e.point, isCoarsePointer())) {
    // Der Klick gilt dem Zeichen (routes_follow.js). Eine alte Info-Karte würde sonst wie die Antwort darauf aussehen.
    setCountySelectedState(null);
    bus.emit(EV.SELECT_FEATURE, { kind: null, data: null, lngLat: null });
    return;
  }

  const hit = pickHitFeature(e.point, isCoarsePointer());
  if (!hit) {
    setCountySelectedState(null);
    bus.emit(EV.SELECT_FEATURE, { kind: null, data: null, lngLat: null });
    return;
  }

  const lid = hit.layer?.id;
  const props = hit.properties || {};
  const lngLatArr = Array.isArray(hit.geometry?.coordinates) && hit.geometry.type === "Point"
    ? hit.geometry.coordinates
    : [e.lngLat.lng, e.lngLat.lat];

  if (lid === "beacons-hit") {
    const peak = lookupMaps.beacons.get(props.id);
    setCountySelectedState(null);
    if (peak) {
      bus.emit(EV.SELECT_FEATURE, { kind: "beacon", data: peak, lngLat: lngLatArr });
      return;
    }
  }

  if (lid === "battles-points" || lid === ARMY_UNITS) {
    const battle = lookupMaps.battles.get(props.battle ?? props.id);
    setCountySelectedState(null);
    if (battle) {
      bus.emit(EV.SELECT_FEATURE, { kind: "battle", data: battle, lngLat: lngLatArr });
      return;
    }
  }

  if (lid === "fundstuecke-points") {
    const item = lookupMaps.fundstuecke.get(props.id);
    setCountySelectedState(null);
    if (item) {
      bus.emit(EV.SELECT_FEATURE, { kind: "fundstueck", data: item, lngLat: lngLatArr });
      return;
    }
  }

  if (props.detail) {
    setCountySelectedState(null);
    bus.emit(EV.SELECT_FEATURE, { kind: "detail", data: props, lngLat: lngLatArr });
    return;
  }

  if (lid === "sym-barad-dur" || lid === "hires-landmarks" || lid === "sym-landmarks-major" || lid === "sym-landmarks-minor") {
    const cityData = matchCityFromSymbol(props, { lng: lngLatArr[0], lat: lngLatArr[1] });
    setCountySelectedState(null);
    bus.emit(EV.SELECT_FEATURE, { kind: "city", data: cityData, lngLat: lngLatArr });
    return;
  }

  if (lid === "counties-fill") {
    setCountySelectedState(hit.id ?? null);
    const enriched = enrichCountyProps(props);
    bus.emit(EV.SELECT_FEATURE, { kind: "region", data: enriched, lngLat: [e.lngLat.lng, e.lngLat.lat] });
    return;
  }

  setCountySelectedState(null);
  bus.emit(EV.SELECT_FEATURE, { kind: null, data: null, lngLat: null });
}

function handleMapMouseMove(e) {
  if (!mapInstance || isCoarsePointer()) return;
  const canvas = mapInstance.getCanvas();
  if (isPointOnSeal(e.point, false)) {
    if (canvas) canvas.style.cursor = "pointer";
    return;
  }

  const hit = pickHitFeature(e.point, false);
  if (canvas) canvas.title = hit?.properties.detail ? hit.properties[appState.lang === "en" ? "name_en" : "name_de"] : "";

  if (!hit) {
    clearCountyHover();
    if (canvas) canvas.style.cursor = "";
    bus.emit(EV.HOVER_FEATURE, null);
    return;
  }

  const lid = hit.layer?.id;
  const props = hit.properties || {};
  if (canvas) canvas.style.cursor = lid === "counties-fill" ? "" : "pointer"; // Gegenden liegen überall, dort bleibt der Handschuh

  if (lid === "counties-fill") {
    const nextId = hit.id ?? null;
    if (nextId !== hoveredCountyId) {
      clearCountyHover();
      if (nextId !== null) {
        hoveredCountyId = nextId;
        try {
          mapInstance.setFeatureState({ source: "counties", id: nextId }, { hover: true });
        } catch {
          // ignoriert
        }
      }
    }
    bus.emit(EV.HOVER_FEATURE, {
      kind: "region",
      data: enrichCountyProps(props),
      x: e.point.x,
      y: e.point.y,
    });
    return;
  }

  clearCountyHover();
  if (lid === "beacons-hit") {
    const peak = lookupMaps.beacons.get(props.id);
    bus.emit(EV.HOVER_FEATURE, peak ? { kind: "beacon", data: peak, x: e.point.x, y: e.point.y } : null);
  } else if (lid === "battles-points" || lid === ARMY_UNITS) {
    const battle = lookupMaps.battles.get(props.battle ?? props.id);
    bus.emit(EV.HOVER_FEATURE, battle ? { kind: "battle", data: battle, x: e.point.x, y: e.point.y } : null);
  } else if (lid === "fundstuecke-points") {
    const item = lookupMaps.fundstuecke.get(props.id);
    bus.emit(EV.HOVER_FEATURE, item ? { kind: "fundstueck", data: item, x: e.point.x, y: e.point.y } : null);
  } else if (props.detail) {
    bus.emit(EV.HOVER_FEATURE, { kind: "detail", data: props, x: e.point.x, y: e.point.y });
  } else if (lid === "sym-barad-dur" || lid === "hires-landmarks" || lid === "sym-landmarks-major" || lid === "sym-landmarks-minor") {
    bus.emit(EV.HOVER_FEATURE, {
      kind: "city",
      data: matchCityFromSymbol(props, e.lngLat),
      x: e.point.x,
      y: e.point.y,
    });
  } else {
    bus.emit(EV.HOVER_FEATURE, null);
  }
}

function handleCameraCmd(cmd) {
  if (!mapInstance || !cmd || !cmd.action) return;
  const viewW = getContainerWidth();
  const minZ = mapInstance.getMinZoom();
  const maxZ = mapInstance.getMaxZoom();

  const clampZoom = (z) => Math.max(minZ, Math.min(maxZ, z));

  if (cmd.action === "world") { // ganzes Kartenblatt mit etwas Tisch
    const [x0, y0, x1, y1] = SHEET;
    mapInstance.fitBounds(boundsOf([x0 - 1500, y0 - 900, x1 + 1300, y1 + 700]), { duration: cmd.duration ?? 720, essential: true });
    return;
  }

  if (cmd.action === "reset") {
    const targetZ = clampZoom(karteZoomToMapZoom(1.0, viewW));
    mapInstance.flyTo({
      center: dataToLngLat(JOURNEY_CX, JOURNEY_CY),
      bearing: 0,
      pitch: 0,
      zoom: targetZ,
      duration: cmd.duration ?? 720,
      essential: true,
    });
    return;
  }

  if (cmd.action === "zoomBy") {
    const factor = Math.max(0.1, Number(cmd.factor) || 1.0);
    const targetZ = clampZoom(mapInstance.getZoom() + Math.log2(factor));
    mapInstance.easeTo({
      zoom: targetZ,
      duration: cmd.duration ?? 260,
      essential: true,
    });
    return;
  }

  if (cmd.action === "zoomTo" || cmd.action === "flyTo") {
    let center = mapInstance.getCenter();
    if (Array.isArray(cmd.lngLat) && cmd.lngLat.length >= 2) {
      center = [Number(cmd.lngLat[0]), Number(cmd.lngLat[1])];
    } else if (cmd.x != null && cmd.y != null) {
      center = dataToLngLat(Number(cmd.x), Number(cmd.y));
    }

    let targetZ = mapInstance.getZoom();
    if (cmd.kZoom != null) {
      const clampedK = Math.max(MIN_KARTE_ZOOM, Math.min(MAX_KARTE_ZOOM, Number(cmd.kZoom)));
      targetZ = clampZoom(karteZoomToMapZoom(clampedK, viewW));
    } else if (cmd.zoom != null) {
      targetZ = clampZoom(Number(cmd.zoom));
    }

    mapInstance.flyTo({
      center,
      zoom: targetZ,
      duration: cmd.duration ?? (cmd.action === "flyTo" ? 820 : 480),
      essential: true,
    });
  }
}

let moriaWasOpen = null;
/** Die Hallen von Moria öffnen sich nur, solange die Gefährten darin sind. */
function applyMoriaDay(day, force = false) {
  const open = moriaOpen(Number(day ?? 0));
  if (!mapInstance || (open === moriaWasOpen && !force)) return;
  moriaWasOpen = open;
  applyMoriaZoom(mapInstance, day);
}

function handleTimeChange(detail) {
  const minute = Number(detail?.minute ?? appState.minute ?? 0);
  const day = Number(detail?.day ?? appState.day ?? 0);
  if (worldRef) {
    const phaseIdx = resolveWarPhaseIndex(day, worldRef);
    if (phaseIdx >= 0 && phaseIdx !== appliedPhaseIndex) {
      appState.warPhaseIndex = phaseIdx;
      const phase = worldRef.war_timeline.phases[phaseIdx];
      applyWarPhasePaint(phaseIdx, false);
      bus.emit(EV.WAR_PHASE_CHANGE, { phaseIndex: phaseIdx, phase });
    }
  }
  applyBaradDurVisibility(day, false);
  applyBeaconsVisibility(minute, day, false);
  applyBattleTimeStates(day, false);
  applyMoriaDay(day);
}

function onStyleLoaded() {
  if (!initialLoadDone || !mapInstance) return;
  if (worldRef) {
    refreshWorldMarkerSources(worldRef);
  }
  applyDynamicState(true);
  if (selectedCountyId !== null) {
    try {
      mapInstance.setFeatureState({ source: "counties", id: selectedCountyId }, { selected: true });
    } catch {
      // ignoriert
    }
  }
  emitCameraMove();
}

function wireBusListeners() {
  bus.on(EV.WORLD_READY, ({ world }) => {
    if (!world) return;
    worldRef = world;
    buildLookupMaps(world);
    if (mapInstance && mapInstance.isStyleLoaded()) {
      refreshWorldMarkerSources(world);
      const phaseIdx = resolveWarPhaseIndex(appState.day, world);
      if (phaseIdx >= 0) {
        appState.warPhaseIndex = phaseIdx;
        applyWarPhasePaint(phaseIdx, true);
        bus.emit(EV.WAR_PHASE_CHANGE, {
          phaseIndex: phaseIdx,
          phase: world.war_timeline.phases[phaseIdx],
        });
      }
      applyDynamicState(true);
    }
  });

  bus.on(EV.STYLE_CHANGE, ({ style }) => {
    if (!mapInstance) return;
    const nextStyle = style || appState.style || "papier";
    appState.style = nextStyle;
    appliedPhaseIndex = -1;
    lastBaradDurVisible = null;
    lastBeaconsVisible = null;
    lastSeaFilterKey = "";
    lastBattleStateById.clear();
    lastMarchStateById.clear();
    hoveredCountyId = null;

    mapInstance.setStyle(buildMapStyle(nextStyle, worldRef || appState.world), { diff: false });
  });

  bus.on(EV.LAYER_CHANGE, () => {
    applyAllLayersVisibility();
  });

  bus.on(EV.WAR_PHASE_CHANGE, ({ phaseIndex }) => {
    if (phaseIndex == null || phaseIndex === appliedPhaseIndex) return;
    applyWarPhasePaint(phaseIndex, true);
  });

  bus.on(EV.TIME_CHANGE, handleTimeChange);
  bus.on(EV.CAMERA_CMD, handleCameraCmd);
  bus.on(EV.SELECT_FEATURE, (payload) => {
    if (!payload || !payload.kind) {
      setCountySelectedState(null);
    }
  });
}

/**
 * Initialisiert die MapLibre GL JS Karte idempotent.
 */
export function initMapEngine() {
  if (initialized) return;
  initialized = true;

  const container = document.getElementById("map-container");
  if (!container) {
    console.error("[LotRMap] #map-container fehlt im DOM.");
    return;
  }
  if (typeof window.maplibregl === "undefined") {
    console.error("[LotRMap] window.maplibregl ist nicht geladen.");
    return;
  }

  worldRef = appState.world || null;
  if (worldRef) {
    buildLookupMaps(worldRef);
  }

  const initialStyleName = appState.style || "papier";
  const viewW = getContainerWidth();
  const startZoom = Math.max(3.0, karteZoomToMapZoom(1.0, viewW));

  initMapCursor();
  window.maplibregl.setWorkerCount?.(PHONE ? 1 : 3); // Küsten, Grenzen und Symbole nebeneinander statt nacheinander zerlegen
  window.maplibregl.importScriptInWorkers?.(new URL("./blob_protocol.js", import.meta.url).href)?.catch?.((err) => console.warn("[LotRMap] blob_protocol.js nicht geladen, Drehen ruckelt:", err.message));
  const map = new window.maplibregl.Map({
    container: "map-container",
    style: buildMapStyle(initialStyleName, worldRef),
    center: dataToLngLat(JOURNEY_CX, JOURNEY_CY),
    zoom: startZoom,
    minZoom: 2.0, // weit draußen hält der Tischrand (maxBounds) die Kamera auf
    maxZoom: karteZoomToMapZoom(MAX_KARTE_ZOOM, viewW), // näher dran fehlt noch eigenes Detail
    maxBounds: TABLE_BOUNDS,
    dragRotate: true, // rechte Maustaste, siehe view_compass.js
    maxPitch: MAX_PITCH,
    pitchWithRotate: true, // rauf und runter gezogen: neigen
    touchPitch: true,
    attributionControl: false,
    pixelRatio: pixelRatio(),
    fadeDuration: 180,
    ...(PHONE ? { maxTileCacheSize: 6 } : {}),
    doubleClickZoom: true,
    cooperativeGestures: false,
    antialias: true, // Kantenglättung für die Vektor-Kunst (hires-gl zeichnet ohne eigene Umrisslinie)
  });

  // Natives iPad Zwei-Finger-Pinch-to-Zoom & Ein-Finger-Pan ohne Kartenrotation
  map.touchZoomRotate.enable();
  map.touchZoomRotate.enableRotation(); // zwei Finger drehen, zwei Finger gemeinsam nach oben neigen
  map.transform.fov = 0.6; // kein Fluchtpunkt: Alle eigenen Ebenen rechnen ohne, siehe view_dir.js

  mapInstance = map;
  appState.hiresStats = initHiresLayer(map);
  initViewCompass(map);

  map.on("move", emitCameraMove);
  map.on("zoom", () => {
    applySeaVignetteFilter(map.getZoom(), false);
    emitCameraMove();
  });
  map.on("resize", () => {
    const width = getContainerWidth(), max = karteZoomToMapZoom(MAX_KARTE_ZOOM, width); // die Obergrenze hängt an der Kartenbreite
    const atMax = map.getMaxZoom() - map.getZoom() < 0.01;
    map.setMaxZoom(max);
    if (atMax && !map.isMoving()) map.jumpTo({ zoom: max }); // sonst fielen beim Breiterwerden die feinsten Motive weg
    applyMoriaZoom(map, appState.day);
    if (Math.abs(map.getPixelRatio() - pixelRatio()) > 0.01) map.setPixelRatio(pixelRatio()); // löst selbst noch einmal "resize" aus
    emitCameraMove();
  });
  // Ändert sich das Fenster während des Ladens, verpasst MapLibre das. Die Leinwand hätte dann die alte Größe.
  const matchSize = () => {
    const c = map.getCanvas();
    if (Math.abs(c.clientWidth - container.clientWidth) > 1 || Math.abs(c.clientHeight - container.clientHeight) > 1) map.resize();
  };
  // iPhone und iPad entziehen einer Karte im Hintergrund manchmal die Grafik. Die eigenen Schichten kämen nicht zurück, also neu laden.
  easeLoad(map);
  map.on("webglcontextrestored", () => { window.dispatchEvent(new Event("lotr:reload")); window.location.reload(); }); // keep_place.js merkt sich vorher die Stelle
  map.on("load", matchSize);
  map.on("idle", matchSize);
  window.addEventListener("resize", matchSize);
  document.addEventListener("visibilitychange", matchSize);
  map.on("click", handleMapClick);
  map.on("mousemove", handleMapMouseMove);
  map.on("mouseout", () => {
    clearCountyHover();
    bus.emit(EV.HOVER_FEATURE, null);
  });

  map.on("style.load", onStyleLoaded);

  const ready = () => {
    if (initialLoadDone) return;
    initialLoadDone = true;
    if (worldRef) {
      const phaseIdx = appState.warPhaseIndex >= 0
        ? appState.warPhaseIndex
        : resolveWarPhaseIndex(appState.day, worldRef);
      if (phaseIdx >= 0) {
        appState.warPhaseIndex = phaseIdx;
        applyWarPhasePaint(phaseIdx, true);
        bus.emit(EV.WAR_PHASE_CHANGE, {
          phaseIndex: phaseIdx,
          phase: worldRef.war_timeline.phases[phaseIdx],
        });
      }
    }
    applyDynamicState(true);
    appState.map = map;
    bus.emit(EV.MAP_READY, { map });
    emitCameraMove();
  };
  map.on("load", ready);
  // Ersetzt hires_layer.js eine Quelle, während sie noch lädt, zählt MapLibre die abgebrochene Anfrage weiter mit, und
  // "load" kommt nie: Namen, Wege und Kamerafahrt blieben aus. Dann genügt, dass alle Kacheln da sind.
  map.once("style.load", () => {
    const from = performance.now(), look = setInterval(() => {
      const waited = performance.now() - from;
      if (!initialLoadDone && (waited < 2500 || (waited < 7000 && !map.areTilesLoaded()))) return;
      clearInterval(look);
      ready();
    }, 250);
  });

  wireBusListeners();
}
