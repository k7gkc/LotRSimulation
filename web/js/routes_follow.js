/**
 * Gefährten-Routen (6 Catmull-Rom-Splines), 9 Weitere Wege (inkl. Prolog-Timing),
 * Gruppen-Siegel, Gefallenen-Gedenkmarker & flüssige Follow-Along-Kamera als echte
 * WebGL-Vektorlayer in MapLibre GL JS (High-Res, messerscharf bis 12× Zoom).
 */

import { bus, appState, EV } from "./bus.js";
import { dataToLngLat, karteZoomToMapZoom } from "./proj.js";
import { currentEvent } from "./timeline.js";
import { isPrologueMinute } from "./i18n.js";

/**
 * Exakt konsistent mit AUTO_EVENT_FOCUS in web/js/hud.js.
 */
const AUTO_EVENT_FOCUS = Object.freeze({
  12: "Pippin",
  13: "Aragorn, Legolas & Gimli",
  14: "Frodo & Sam",
  15: "Aragorn, Legolas & Gimli",
  16: "Aragorn, Legolas & Gimli",
  17: "Frodo & Sam",
  18: "Frodo & Sam",
  19: "Gandalf the White",
  20: "Frodo & Sam",
  21: "Aragorn, Legolas & Gimli",
  22: "Frodo & Sam",
  23: "Aragorn, Legolas & Gimli",
});

// Source-IDs
const SRC_OTHER_FUTURE = "rf-other-future";
const SRC_OTHER_PAST = "rf-other-past";
const SRC_OTHER_MARKERS = "rf-other-markers";
const SRC_ROUTES_FUTURE = "rf-routes-future";
const SRC_ROUTES_PAST = "rf-routes-past";
const SRC_ROUTES_STATIONS = "rf-routes-stations";
const SRC_ROUTES_SEALS = "rf-routes-seals";
const SRC_ROUTES_FALLEN = "rf-routes-fallen";

// Layer-IDs (unten -> oben)
const LYR_OTHER_FUTURE = "other-future-line";
const LYR_OTHER_PAST_CASING = "other-past-casing";
const LYR_OTHER_PAST_CORE = "other-past-core";
const LYR_ROUTES_FUTURE = "routes-future";
const LYR_ROUTES_PAST_GLOW = "routes-past-glow";
const LYR_ROUTES_PAST_CASING = "routes-past-casing";
const LYR_ROUTES_PAST_CORE = "routes-past-core";
const LYR_ROUTES_STATIONS = "routes-stations";
const LYR_OTHER_MARKERS = "other-markers";
const LYR_ROUTES_FALLEN_HALO = "routes-fallen-halo";
const LYR_ROUTES_FALLEN = "routes-fallen";
const LYR_ROUTES_FALLEN_DOT = "routes-fallen-dot";
const LYR_ROUTES_SEALS_HALO = "routes-seals-halo";
const LYR_ROUTES_SEALS = "routes-seals";
const LYR_ROUTES_SEALS_INNER = "routes-seals-inner";
const LYR_ROUTES_SEALS_DOT = "routes-seals-dot";

const FELLOWSHIP_LAYER_IDS = [
  LYR_ROUTES_FUTURE,
  LYR_ROUTES_PAST_GLOW,
  LYR_ROUTES_PAST_CASING,
  LYR_ROUTES_PAST_CORE,
  LYR_ROUTES_STATIONS,
  LYR_ROUTES_FALLEN_HALO,
  LYR_ROUTES_FALLEN,
  LYR_ROUTES_FALLEN_DOT,
  LYR_ROUTES_SEALS_HALO,
  LYR_ROUTES_SEALS,
  LYR_ROUTES_SEALS_INNER,
  LYR_ROUTES_SEALS_DOT,
];

const OTHER_LAYER_IDS = [
  LYR_OTHER_FUTURE,
  LYR_OTHER_PAST_CASING,
  LYR_OTHER_PAST_CORE,
  LYR_OTHER_MARKERS,
];

const SEAL_HIT_LAYERS = [LYR_ROUTES_SEALS, LYR_ROUTES_SEALS_HALO];

const EMPTY_FC = Object.freeze({ type: "FeatureCollection", features: [] });

// Modulzustand
let initialized = false;
let boundMap = null;
let preparedWorldRef = null;
let preparedTracks = [];
let preparedOtherPaths = [];
let preparedFallen = [];
let stationsFC = EMPTY_FC;

// Dirty-Keys für minimales source.setData()
let lastFellowshipKey = "";
let lastOtherKey = "";
let lastFallenKey = "";
let syncRafId = null;

// Follow-Along-Zustand
let isProgrammaticMove = false;
let isEaseActive = false;
let easeEndTs = 0;
let followRafId = null;
let followLastTs = 0;
let lastTouchTs = 0;
let prevFollowActive = false;
let prevFollowTarget = "auto";

/* -------------------------------------------------------------------------- */
/*                               Farb-Helfer                                  */
/* -------------------------------------------------------------------------- */

function rgbToHex(c, fallback = "#c49438") {
  if (!Array.isArray(c) || c.length < 3) return fallback;
  const clampByte = (v) => Math.max(0, Math.min(255, Math.round(Number(v) || 0)));
  const hex = (v) => clampByte(v).toString(16).padStart(2, "0");
  return `#${hex(c[0])}${hex(c[1])}${hex(c[2])}`;
}

function mixRgbToHex(a, b, t) {
  const u = Math.max(0, Math.min(1, t));
  return rgbToHex([
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ]);
}

function getStylePalette(styleName) {
  if (styleName === "nacht") {
    return {
      pastCasing: "rgba(18, 12, 10, 0.92)",
      pastGlow: "rgba(222, 182, 98, 0.44)",
      pastGlowOpacity: 0.46,
      otherCasing: "rgba(10, 8, 12, 0.80)",
      futureOpacity: 0.42,
      futureInactiveOpacity: 0.24,
      otherFutureOpacity: 0.28,
      stationFill: "#e9d8b0",
      stationStroke: "#141016",
      sealStroke: "#161116",
      sealFollowStroke: "#fbe094",
      sealHalo: "rgba(218, 180, 102, 0.30)",
      sealFollowHalo: "rgba(244, 198, 96, 0.62)",
      sealInnerRing: "rgba(255, 244, 210, 0.86)",
      sealCenterDot: "#fdf6e4",
      otherMarkerStroke: "#141016",
      fallenFill: "#1a151d",
      fallenStroke: "#e6c36c",
      fallenHalo: "rgba(226, 188, 94, 0.42)",
      fallenDot: "#f7e3ad",
    };
  }
  if (styleName === "farbe") {
    return {
      pastCasing: "rgba(28, 19, 13, 0.88)",
      pastGlow: "rgba(222, 182, 98, 0.0)",
      pastGlowOpacity: 0.0,
      otherCasing: "rgba(28, 20, 14, 0.62)",
      futureOpacity: 0.36,
      futureInactiveOpacity: 0.22,
      otherFutureOpacity: 0.24,
      stationFill: "#f6efda",
      stationStroke: "#2b1e14",
      sealStroke: "#211710",
      sealFollowStroke: "#f6d98a",
      sealHalo: "rgba(248, 242, 226, 0.44)",
      sealFollowHalo: "rgba(222, 176, 80, 0.56)",
      sealInnerRing: "rgba(255, 248, 230, 0.82)",
      sealCenterDot: "#faf3e0",
      otherMarkerStroke: "#241911",
      fallenFill: "#251c16",
      fallenStroke: "#e0bc6a",
      fallenHalo: "rgba(214, 174, 84, 0.36)",
      fallenDot: "#f5e2ae",
    };
  }
  // papier (default)
  return {
    pastCasing: "rgba(38, 26, 17, 0.86)",
    pastGlow: "rgba(222, 182, 98, 0.0)",
    pastGlowOpacity: 0.0,
    otherCasing: "rgba(42, 30, 20, 0.56)",
    futureOpacity: 0.35,
    futureInactiveOpacity: 0.21,
    otherFutureOpacity: 0.22,
    stationFill: "#f4ebd4",
    stationStroke: "#332519",
    sealStroke: "#251a11",
    sealFollowStroke: "#f3d284",
    sealHalo: "rgba(248, 240, 222, 0.42)",
    sealFollowHalo: "rgba(214, 168, 76, 0.54)",
    sealInnerRing: "rgba(255, 248, 230, 0.80)",
    sealCenterDot: "#faf3e0",
    otherMarkerStroke: "#2a1e14",
    fallenFill: "#2b211a",
    fallenStroke: "#d8b262",
    fallenHalo: "rgba(206, 166, 82, 0.34)",
    fallenDot: "#f4dfaa",
  };
}

/* -------------------------------------------------------------------------- */
/*                     Catmull-Rom-Splines & Interpolation                    */
/* -------------------------------------------------------------------------- */

function crEval(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  const x =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * t +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
  const y =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * t +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
  return [x, y];
}

/**
 * Erzeugt hochaufgelöste Catmull-Rom-Stützpunkte im 1x-Datenraum (x, y)
 * und cached direkt [lng, lat] über dataToLngLat().
 * Rückgabe: Array<{ d: number, x: number, y: number, ll: [number, number] }>
 */
function samplePolyline(kfs, steps = 12) {
  if (!Array.isArray(kfs) || kfs.length === 0) return [];
  if (kfs.length === 1) {
    const [d, x, y] = kfs[0];
    return [{ d, x, y, ll: dataToLngLat(x, y) }];
  }

  const out = [];
  const n = kfs.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = kfs[Math.max(0, i - 1)];
    const p1 = kfs[i];
    const p2 = kfs[i + 1];
    const p3 = kfs[Math.min(n - 1, i + 2)];
    const segLen = Math.hypot(p2[1] - p1[1], p2[2] - p1[2]);
    // Sehr kurze Segmente brauchen weniger Zwischenpunkte; weite Strecken bleiben rund
    const segSteps = segLen < 1.5 ? 1 : steps;
    for (let s = 0; s < segSteps; s++) {
      const t = s / segSteps;
      const d = p1[0] + (p2[0] - p1[0]) * t;
      const [x, y] = crEval([p0[1], p0[2]], [p1[1], p1[2]], [p2[1], p2[2]], [p3[1], p3[2]], t);
      out.push({ d, x, y, ll: dataToLngLat(x, y) });
    }
  }
  const last = kfs[n - 1];
  out.push({ d: last[0], x: last[1], y: last[2], ll: dataToLngLat(last[1], last[2]) });
  return out;
}

function posAtDay(dense, d) {
  if (!dense || dense.length === 0) return null;
  if (d <= dense[0].d) return dense[0];
  const last = dense[dense.length - 1];
  if (d >= last.d) return last;

  let lo = 0;
  let hi = dense.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (dense[mid].d <= d) lo = mid;
    else hi = mid;
  }
  const a = dense[lo];
  const b = dense[hi];
  const span = Math.max(1e-6, b.d - a.d);
  const t = (d - a.d) / span;
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  return { d, x, y, ll: dataToLngLat(x, y) };
}

function sameCoord(a, b) {
  return Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7;
}

function buildSubCoords(dense, dStart, dEnd, startTip = null, endTip = null) {
  const coords = [];
  if (startTip) coords.push(startTip.ll);
  for (let i = 0; i < dense.length; i++) {
    const pt = dense[i];
    if (pt.d < dStart) continue;
    if (pt.d > dEnd) break;
    if (coords.length === 0 || !sameCoord(coords[coords.length - 1], pt.ll)) {
      coords.push(pt.ll);
    }
  }
  if (endTip && (coords.length === 0 || !sameCoord(coords[coords.length - 1], endTip.ll))) {
    coords.push(endTip.ll);
  }
  return coords;
}

/**
 * Exakt identisch zu otherEffectiveDay() in web/js/hud.js (Gate-1-Prolog-Timing).
 */
function otherEffectiveDay(entry, day, minute) {
  const anchors = entry?._preAnchors;
  if (anchors && anchors.length >= 2 && day <= 0.0) {
    if (minute < anchors[0][0]) return anchors[0][1] - 1;
    if (minute <= anchors[anchors.length - 1][0]) {
      for (let i = 0; i < anchors.length - 1; i++) {
        const [ma, da] = anchors[i];
        const [mb, db] = anchors[i + 1];
        if (minute >= ma && minute <= mb) {
          return da + (db - da) * ((minute - ma) / Math.max(1e-6, mb - ma));
        }
      }
      return anchors[anchors.length - 1][1];
    }
  }
  return day;
}

function getOtherMarkerColorHex(entry, day) {
  if (entry._switchDay != null && entry.color_after_switch) {
    const span = 1.0;
    const t = (day - (entry._switchDay - span * 0.5)) / span;
    if (t <= 0) return entry._colorHex;
    if (t >= 1) return entry._colorAfterHex;
    return mixRgbToHex(entry.color, entry.color_after_switch, t);
  }
  return entry._colorHex;
}

/* -------------------------------------------------------------------------- */
/*                           Welt-Daten aufbereiten                           */
/* -------------------------------------------------------------------------- */

function prepareWorld(world) {
  if (!world || world === preparedWorldRef) return;
  preparedWorldRef = world;

  preparedTracks = (world.tracks || []).map((tr) => {
    const kfs = (tr.keyframes || [])
      .map((k) => [Number(k[0]), Number(k[1]), Number(k[2])])
      .sort((a, b) => a[0] - b[0]);
    const dense = samplePolyline(kfs, 12);
    return {
      ...tr,
      _dense: dense,
      _allCoords: dense.map((p) => p.ll),
      _startDay: kfs.length ? kfs[0][0] : 0,
      _endDay: kfs.length ? kfs[kfs.length - 1][0] : 0,
      _colorHex: rgbToHex(tr.color, "#c49438"),
    };
  });

  preparedOtherPaths = (world.other_paths?.paths || []).map((p) => {
    if (!(p.id in appState.otherEnabled)) {
      appState.otherEnabled[p.id] = true;
    }
    const kfs = (p.keyframes || [])
      .filter((k) => Array.isArray(k.pos_1x) && k.pos_1x.length >= 2)
      .map((k) => [Number(k.day), Number(k.pos_1x[0]), Number(k.pos_1x[1])])
      .sort((a, b) => a[0] - b[0]);
    const dense = samplePolyline(kfs, 10);
    const preAnchors = (p.keyframes || [])
      .filter((k) => k.film_minute != null)
      .map((k) => [Number(k.film_minute), Number(k.day)])
      .sort((a, b) => a[0] - b[0]);
    return {
      ...p,
      _dense: dense,
      _allCoords: dense.map((pt) => pt.ll),
      _startDay: kfs.length ? kfs[0][0] : 0,
      _endDay: kfs.length ? kfs[kfs.length - 1][0] : 0,
      _preAnchors: preAnchors,
      _switchDay: p.switch_day != null ? Number(p.switch_day) : null,
      _colorHex: rgbToHex(p.color, "#7a6d62"),
      _colorAfterHex: p.color_after_switch ? rgbToHex(p.color_after_switch, "#547ca6") : null,
    };
  });

  preparedFallen = (world.fallen || [])
    .filter((f) => Array.isArray(f.pos) && f.pos.length >= 2)
    .map((f) => ({
      ...f,
      day: Number(f.day) || 0,
      _ll: dataToLngLat(Number(f.pos[0]), Number(f.pos[1])),
      _colorHex: rgbToHex(f.color, "#d8d4cc"),
    }));

  const stationFeatures = [];
  for (const [locName, pos] of Object.entries(world.locations || {})) {
    if (!Array.isArray(pos) || pos.length < 2) continue;
    stationFeatures.push({
      type: "Feature",
      properties: { name: locName },
      geometry: {
        type: "Point",
        coordinates: dataToLngLat(Number(pos[0]), Number(pos[1])),
      },
    });
  }
  stationsFC = { type: "FeatureCollection", features: stationFeatures };

  lastFellowshipKey = "";
  lastOtherKey = "";
  lastFallenKey = "";
}

/* -------------------------------------------------------------------------- */
/*                       Follow-Along Ziel-Auflösung                          */
/* -------------------------------------------------------------------------- */

function resolveFollowTrackName(day, minute) {
  const world = appState.world;
  if (!world || preparedTracks.length === 0) return null;
  const target = appState.followTarget || "auto";

  if (target === "auto") {
    if (isPrologueMinute(minute, world)) return null;
    if (day < 156.0) return preparedTracks[0].name;
    const ev = currentEvent(minute, world);
    let tName = (ev && AUTO_EVENT_FOCUS[ev.idx]) || "Frodo & Sam";
    if (ev?.idx === 12 && day >= 160.0) tName = "Aragorn, Legolas & Gimli";
    const tr = preparedTracks.find((x) => x.name === tName) || preparedTracks[1] || preparedTracks[0];
    return tr ? tr.name : null;
  }

  if (target.startsWith("other:")) return null;
  const tr = preparedTracks.find((x) => x.name === target);
  return tr ? tr.name : null;
}

function resolveFollowTarget(day, minute) {
  const world = appState.world;
  if (!world) return null;
  const target = appState.followTarget || "auto";

  if (target === "auto") {
    if (isPrologueMinute(minute, world)) {
      if (minute >= 18.0) {
        const br = preparedOtherPaths.find((p) => p.id === "black_riders");
        if (br) {
          const ed = otherEffectiveDay(br, day, minute);
          const pt = posAtDay(br._dense, ed);
          if (pt) return { lngLat: pt.ll, trackName: null };
        }
      }
      const hob = world.locations?.Hobbiton;
      if (Array.isArray(hob) && hob.length >= 2) {
        return { lngLat: dataToLngLat(Number(hob[0]), Number(hob[1])), trackName: null };
      }
      return null;
    }

    if (day < 156.0 && preparedTracks[0]) {
      const pt = posAtDay(preparedTracks[0]._dense, day);
      return pt ? { lngLat: pt.ll, trackName: preparedTracks[0].name } : null;
    }

    const ev = currentEvent(minute, world);
    let tName = (ev && AUTO_EVENT_FOCUS[ev.idx]) || "Frodo & Sam";
    if (ev?.idx === 12 && day >= 160.0) tName = "Aragorn, Legolas & Gimli";
    const tr = preparedTracks.find((x) => x.name === tName) || preparedTracks[1] || preparedTracks[0];
    if (tr) {
      const pt = posAtDay(tr._dense, day);
      if (pt) return { lngLat: pt.ll, trackName: tr.name };
    }
    const activeFallback = preparedTracks.find((x) => day >= x._startDay && day <= x._endDay) || preparedTracks[0];
    const fbPt = activeFallback ? posAtDay(activeFallback._dense, day) : null;
    return fbPt ? { lngLat: fbPt.ll, trackName: activeFallback.name } : null;
  }

  if (target.startsWith("other:")) {
    const pid = target.slice(6);
    const p = preparedOtherPaths.find((x) => x.id === pid);
    if (p) {
      const ed = otherEffectiveDay(p, day, minute);
      const pt = posAtDay(p._dense, ed);
      if (pt) return { lngLat: pt.ll, trackName: null };
    }
    return null;
  }

  const tr = preparedTracks.find((x) => x.name === target);
  if (tr) {
    let src = tr;
    if (day < tr._startDay) {
      if (tr.before === "with Pippin") {
        const pip = preparedTracks.find((x) => x.name === "Pippin");
        if (pip && day >= pip._startDay) src = pip;
        else if (preparedTracks[0]) src = preparedTracks[0];
      } else if (tr.name !== "Gandalf the White" && day < 156.0 && preparedTracks[0]) {
        src = preparedTracks[0];
      }
    }
    const pt = posAtDay(src._dense, day);
    return pt ? { lngLat: pt.ll, trackName: tr.name } : null;
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/*                     MapLibre WebGL-Sources & -Layer                        */
/* -------------------------------------------------------------------------- */

function ensureSource(map, id, initialData = EMPTY_FC) {
  if (!map.getSource(id)) {
    map.addSource(id, {
      type: "geojson",
      data: initialData,
      tolerance: 0.08,
    });
  }
}

function addLayerIfMissing(map, def) {
  if (!map.getLayer(def.id)) {
    map.addLayer(def);
  }
}

function ensureLayers(map) {
  if (!map) return;
  try {
    if (typeof map.getStyle === "function" && !map.getStyle()) return;
  } catch {
    return;
  }

  const pal = getStylePalette(appState.style);

  // Sources
  ensureSource(map, SRC_OTHER_FUTURE);
  ensureSource(map, SRC_OTHER_PAST);
  ensureSource(map, SRC_OTHER_MARKERS);
  ensureSource(map, SRC_ROUTES_FUTURE);
  ensureSource(map, SRC_ROUTES_PAST);
  ensureSource(map, SRC_ROUTES_STATIONS, stationsFC);
  ensureSource(map, SRC_ROUTES_SEALS);
  ensureSource(map, SRC_ROUTES_FALLEN);

  // 1. Weitere Wege – Zukunft (zart gestrichelt)
  addLayerIfMissing(map, {
    id: LYR_OTHER_FUTURE,
    type: "line",
    source: SRC_OTHER_FUTURE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": pal.otherFutureOpacity,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 0.85, 5.2, 1.15, 7.5, 1.65, 10.5, 2.2],
      "line-dasharray": [3, 3],
    },
  });

  // 2. Weitere Wege – Vergangenheit (dezenter Rand + gestrichelter Farbkern)
  addLayerIfMissing(map, {
    id: LYR_OTHER_PAST_CASING,
    type: "line",
    source: SRC_OTHER_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": pal.otherCasing,
      "line-opacity": ["get", "casingOpacity"],
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 2.3, 5.2, 3.2, 7.5, 4.4, 10.5, 5.6],
    },
  });

  addLayerIfMissing(map, {
    id: LYR_OTHER_PAST_CORE,
    type: "line",
    source: SRC_OTHER_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": ["get", "opacity"],
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.35, 5.2, 1.95, 7.5, 2.8, 10.5, 3.6],
      "line-dasharray": [4, 2.4],
    },
  });

  // 3. Gefährten – Zukunft (feine gestrichelte Vektorlinie)
  addLayerIfMissing(map, {
    id: LYR_ROUTES_FUTURE,
    type: "line",
    source: SRC_ROUTES_FUTURE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": ["get", "opacity"],
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.0, 5.2, 1.45, 7.5, 2.05, 10.5, 2.6],
      "line-dasharray": [3, 3],
    },
  });

  // 4. Gefährten – Vergangenheit: warmer Goldkontrast im Nacht-Stil
  addLayerIfMissing(map, {
    id: LYR_ROUTES_PAST_GLOW,
    type: "line",
    source: SRC_ROUTES_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": pal.pastGlow,
      "line-opacity": pal.pastGlowOpacity,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 5.0, 5.2, 6.8, 7.5, 9.2, 10.5, 11.4],
    },
  });

  // 5. Gefährten – Vergangenheit: Tintenrand
  addLayerIfMissing(map, {
    id: LYR_ROUTES_PAST_CASING,
    type: "line",
    source: SRC_ROUTES_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": pal.pastCasing,
      "line-opacity": 0.94,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 3.3, 5.2, 4.7, 7.5, 6.6, 10.5, 8.2],
    },
  });

  // 6. Gefährten – Vergangenheit: Tolkien-Gruppenfarbe
  addLayerIfMissing(map, {
    id: LYR_ROUTES_PAST_CORE,
    type: "line",
    source: SRC_ROUTES_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": 0.97,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.9, 5.2, 2.8, 7.5, 4.0, 10.5, 5.1],
    },
  });

  // 7. Dezente Stations-Punkte entlang der Reisewege
  addLayerIfMissing(map, {
    id: LYR_ROUTES_STATIONS,
    type: "circle",
    source: SRC_ROUTES_STATIONS,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 1.4, 5.2, 2.1, 7.5, 3.0, 10.5, 3.9],
      "circle-color": pal.stationFill,
      "circle-stroke-color": pal.stationStroke,
      "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 3.5, 0.8, 7.5, 1.3],
      "circle-opacity": 0.9,
      "circle-stroke-opacity": 0.85,
    },
  });

  // 8. Aktive Marker der Weiteren Wege
  addLayerIfMissing(map, {
    id: LYR_OTHER_MARKERS,
    type: "circle",
    source: SRC_OTHER_MARKERS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "active"], 3.6, 2.6],
        5.2, ["case", ["get", "active"], 5.2, 3.8],
        7.5, ["case", ["get", "active"], 6.8, 4.9],
        10.5, ["case", ["get", "active"], 8.0, 5.8],
      ],
      "circle-color": ["get", "color"],
      "circle-opacity": ["case", ["get", "active"], 0.96, 0.62],
      "circle-stroke-color": pal.otherMarkerStroke,
      "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.0, 7.5, 1.6],
      "circle-stroke-opacity": ["case", ["get", "active"], 0.92, 0.64],
    },
  });

  // 9. Gefallenen-Gedenksiegel (Boromir, Gandalf der Graue an der Brücke von Khazad-dûm)
  addLayerIfMissing(map, {
    id: LYR_ROUTES_FALLEN_HALO,
    type: "circle",
    source: SRC_ROUTES_FALLEN,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 6.8, 5.2, 9.6, 7.5, 12.6, 10.5, 14.8],
      "circle-color": pal.fallenHalo,
      "circle-blur": 0.35,
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_FALLEN,
    type: "circle",
    source: SRC_ROUTES_FALLEN,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 4.4, 5.2, 6.4, 7.5, 8.6, 10.5, 10.2],
      "circle-color": pal.fallenFill,
      "circle-stroke-color": pal.fallenStroke,
      "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.2, 5.2, 1.7, 7.5, 2.2],
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_FALLEN_DOT,
    type: "circle",
    source: SRC_ROUTES_FALLEN,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 1.5, 5.2, 2.2, 7.5, 3.0, 10.5, 3.5],
      "circle-color": pal.fallenDot,
      "circle-opacity": 0.94,
    },
  });

  // 10. Filigrane Gruppen-Siegel (Halo -> Tintenrand/Farbkern -> Akzentring -> Zentrum)
  addLayerIfMissing(map, {
    id: LYR_ROUTES_SEALS_HALO,
    type: "circle",
    source: SRC_ROUTES_SEALS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 10.5, 7.4],
        5.2, ["case", ["get", "isFollow"], 14.8, 10.4],
        7.5, ["case", ["get", "isFollow"], 18.8, 13.4],
        10.5, ["case", ["get", "isFollow"], 21.8, 15.6],
      ],
      "circle-color": ["case", ["get", "isFollow"], pal.sealFollowHalo, pal.sealHalo],
      "circle-blur": ["case", ["get", "isFollow"], 0.42, 0.25],
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_SEALS,
    type: "circle",
    source: SRC_ROUTES_SEALS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 6.6, 5.4],
        5.2, ["case", ["get", "isFollow"], 9.2, 7.6],
        7.5, ["case", ["get", "isFollow"], 11.8, 9.8],
        10.5, ["case", ["get", "isFollow"], 13.6, 11.4],
      ],
      "circle-color": ["get", "color"],
      "circle-stroke-color": ["case", ["get", "isFollow"], pal.sealFollowStroke, pal.sealStroke],
      "circle-stroke-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 1.8, 1.3],
        5.2, ["case", ["get", "isFollow"], 2.5, 1.8],
        7.5, ["case", ["get", "isFollow"], 3.0, 2.2],
      ],
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_SEALS_INNER,
    type: "circle",
    source: SRC_ROUTES_SEALS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 4.8, 3.8],
        5.2, ["case", ["get", "isFollow"], 6.8, 5.4],
        7.5, ["case", ["get", "isFollow"], 8.9, 7.1],
        10.5, ["case", ["get", "isFollow"], 10.4, 8.4],
      ],
      "circle-color": "rgba(0,0,0,0)",
      "circle-stroke-color": pal.sealInnerRing,
      "circle-stroke-width": 1.0,
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_SEALS_DOT,
    type: "circle",
    source: SRC_ROUTES_SEALS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 1.9, 1.5],
        5.2, ["case", ["get", "isFollow"], 2.7, 2.2],
        7.5, ["case", ["get", "isFollow"], 3.5, 2.8],
        10.5, ["case", ["get", "isFollow"], 4.1, 3.3],
      ],
      "circle-color": pal.sealCenterDot,
      "circle-opacity": 0.96,
    },
  });

  applyStylePalette(map, appState.style);
  applyLayerVisibility(map);
}

function applyStylePalette(map, styleName) {
  if (!map) return;
  const pal = getStylePalette(styleName);
  const setPaint = (layerId, prop, val) => {
    if (map.getLayer(layerId)) {
      map.setPaintProperty(layerId, prop, val);
    }
  };

  setPaint(LYR_OTHER_FUTURE, "line-opacity", pal.otherFutureOpacity);
  setPaint(LYR_OTHER_PAST_CASING, "line-color", pal.otherCasing);
  setPaint(LYR_ROUTES_PAST_GLOW, "line-color", pal.pastGlow);
  setPaint(LYR_ROUTES_PAST_GLOW, "line-opacity", pal.pastGlowOpacity);
  setPaint(LYR_ROUTES_PAST_CASING, "line-color", pal.pastCasing);
  setPaint(LYR_ROUTES_STATIONS, "circle-color", pal.stationFill);
  setPaint(LYR_ROUTES_STATIONS, "circle-stroke-color", pal.stationStroke);
  setPaint(LYR_OTHER_MARKERS, "circle-stroke-color", pal.otherMarkerStroke);
  setPaint(LYR_ROUTES_FALLEN_HALO, "circle-color", pal.fallenHalo);
  setPaint(LYR_ROUTES_FALLEN, "circle-color", pal.fallenFill);
  setPaint(LYR_ROUTES_FALLEN, "circle-stroke-color", pal.fallenStroke);
  setPaint(LYR_ROUTES_FALLEN_DOT, "circle-color", pal.fallenDot);
  setPaint(LYR_ROUTES_SEALS_HALO, "circle-color", ["case", ["get", "isFollow"], pal.sealFollowHalo, pal.sealHalo]);
  setPaint(LYR_ROUTES_SEALS, "circle-stroke-color", ["case", ["get", "isFollow"], pal.sealFollowStroke, pal.sealStroke]);
  setPaint(LYR_ROUTES_SEALS_INNER, "circle-stroke-color", pal.sealInnerRing);
  setPaint(LYR_ROUTES_SEALS_DOT, "circle-color", pal.sealCenterDot);
}

function applyLayerVisibility(map) {
  if (!map) return;
  const fVis = appState.layers.fellowship ? "visible" : "none";
  const oVis = appState.layers.other_paths ? "visible" : "none";
  for (const id of FELLOWSHIP_LAYER_IDS) {
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", fVis);
  }
  for (const id of OTHER_LAYER_IDS) {
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", oVis);
  }
}

/* -------------------------------------------------------------------------- */
/*                       GeoJSON-Daten synchronisieren                        */
/* -------------------------------------------------------------------------- */

function setSourceData(map, sourceId, fc) {
  const src = map.getSource(sourceId);
  if (src && typeof src.setData === "function") {
    src.setData(fc);
  }
}

function syncFellowshipSources(map, day, minute, force = false) {
  const pal = getStylePalette(appState.style);
  const show = Boolean(appState.layers.fellowship);
  const activeFollowTrack = appState.followActive ? resolveFollowTrackName(day, minute) : null;
  const key = `${show ? 1 : 0}|${day.toFixed(3)}|${activeFollowTrack || ""}|${appState.style}`;
  if (!force && key === lastFellowshipKey) return;
  lastFellowshipKey = key;

  if (!show) {
    setSourceData(map, SRC_ROUTES_FUTURE, EMPTY_FC);
    setSourceData(map, SRC_ROUTES_PAST, EMPTY_FC);
    setSourceData(map, SRC_ROUTES_SEALS, EMPTY_FC);
    return;
  }

  const futureFeatures = [];
  const pastFeatures = [];
  const sealFeatures = [];

  for (const tr of preparedTracks) {
    if (tr._dense.length === 0) continue;
    const isActive = day >= tr._startDay && day <= tr._endDay;
    const hasStarted = day >= tr._startDay;

    // Zukunft (gesamte bevorstehende Strecke; vor Start etwas dezenter)
    if (day < tr._endDay) {
      const clampedStart = Math.max(tr._startDay, day);
      const startTip = day > tr._startDay ? posAtDay(tr._dense, clampedStart) : null;
      const futCoords =
        day <= tr._startDay
          ? tr._allCoords
          : buildSubCoords(tr._dense, clampedStart, tr._endDay, startTip, null);
      if (futCoords.length >= 2) {
        futureFeatures.push({
          type: "Feature",
          properties: {
            trackName: tr.name,
            color: tr._colorHex,
            opacity: hasStarted ? pal.futureOpacity : pal.futureInactiveOpacity,
          },
          geometry: { type: "LineString", coordinates: futCoords },
        });
      }
    }

    // Vergangenheit (Start bis exakter aktueller Tag)
    if (hasStarted) {
      const clampedEnd = Math.min(day, tr._endDay);
      const endTip = posAtDay(tr._dense, clampedEnd);
      const pastCoords =
        day >= tr._endDay
          ? tr._allCoords
          : buildSubCoords(tr._dense, tr._startDay, clampedEnd, null, endTip);
      if (pastCoords.length >= 2) {
        pastFeatures.push({
          type: "Feature",
          properties: {
            trackName: tr.name,
            color: tr._colorHex,
          },
          geometry: { type: "LineString", coordinates: pastCoords },
        });
      }
    }

    // Gruppen-Siegel für zur Zeit `day` aktive Gruppen
    if (isActive) {
      const tip = posAtDay(tr._dense, day);
      if (tip) {
        const isFollow = Boolean(appState.followActive && activeFollowTrack === tr.name);
        sealFeatures.push({
          type: "Feature",
          properties: {
            trackName: tr.name,
            color: tr._colorHex,
            isFollow,
          },
          geometry: { type: "Point", coordinates: tip.ll },
        });
      }
    }
  }

  // Aktive Follow-Siegel nach oben sortieren, damit der Gold-Halo immer vorn liegt
  sealFeatures.sort((a, b) => Number(a.properties.isFollow) - Number(b.properties.isFollow));

  setSourceData(map, SRC_ROUTES_FUTURE, { type: "FeatureCollection", features: futureFeatures });
  setSourceData(map, SRC_ROUTES_PAST, { type: "FeatureCollection", features: pastFeatures });
  setSourceData(map, SRC_ROUTES_SEALS, { type: "FeatureCollection", features: sealFeatures });
}

function syncFallenSource(map, day, force = false) {
  const show = Boolean(appState.layers.fellowship);
  let mask = 0;
  if (show) {
    for (let i = 0; i < preparedFallen.length; i++) {
      if (day >= preparedFallen[i].day) mask |= 1 << i;
    }
  }
  const key = `${show ? 1 : 0}|${mask}`;
  if (!force && key === lastFallenKey) return;
  lastFallenKey = key;

  if (!show || mask === 0) {
    setSourceData(map, SRC_ROUTES_FALLEN, EMPTY_FC);
    return;
  }

  const features = [];
  for (let i = 0; i < preparedFallen.length; i++) {
    if (!(mask & (1 << i))) continue;
    const f = preparedFallen[i];
    features.push({
      type: "Feature",
      properties: {
        name: f.name,
        symbol: f.symbol || "",
        color: f._colorHex,
        day: f.day,
      },
      geometry: { type: "Point", coordinates: f._ll },
    });
  }
  setSourceData(map, SRC_ROUTES_FALLEN, { type: "FeatureCollection", features });
}

function syncOtherPathSources(map, day, minute, force = false) {
  const show = Boolean(appState.layers.other_paths);
  const enabledFlags = preparedOtherPaths.map((p) => (appState.otherEnabled[p.id] ? "1" : "0")).join("");
  // Prolog-Minute nur relevant, solange day <= 0
  const minPart = day <= 0.0 ? minute.toFixed(3) : "0";
  const key = `${show ? 1 : 0}|${day.toFixed(3)}|${minPart}|${enabledFlags}`;
  if (!force && key === lastOtherKey) return;
  lastOtherKey = key;

  if (!show) {
    setSourceData(map, SRC_OTHER_FUTURE, EMPTY_FC);
    setSourceData(map, SRC_OTHER_PAST, EMPTY_FC);
    setSourceData(map, SRC_OTHER_MARKERS, EMPTY_FC);
    return;
  }

  const futureFeatures = [];
  const pastFeatures = [];
  const markerFeatures = [];

  for (const p of preparedOtherPaths) {
    if (!appState.otherEnabled[p.id] || p._dense.length === 0) continue;

    const ed = otherEffectiveDay(p, day, minute);
    const hasStarted = ed >= p._startDay;
    const isActive = hasStarted && ed <= p._endDay;
    const sw = p._switchDay;
    const hasSwitchColor = sw != null && Boolean(p._colorAfterHex);

    // Zukunft
    if (ed < p._endDay) {
      const clampedStart = Math.max(p._startDay, ed);
      const startTip = ed > p._startDay ? posAtDay(p._dense, clampedStart) : null;
      if (hasSwitchColor && clampedStart < sw && p._endDay > sw) {
        const swTip = posAtDay(p._dense, sw);
        const futA = buildSubCoords(p._dense, clampedStart, sw, startTip, swTip);
        const futB = buildSubCoords(p._dense, sw, p._endDay, swTip, null);
        if (futA.length >= 2) {
          futureFeatures.push({
            type: "Feature",
            properties: { id: p.id, color: p._colorHex },
            geometry: { type: "LineString", coordinates: futA },
          });
        }
        if (futB.length >= 2) {
          futureFeatures.push({
            type: "Feature",
            properties: { id: p.id, color: p._colorAfterHex },
            geometry: { type: "LineString", coordinates: futB },
          });
        }
      } else {
        const futCoords =
          ed <= p._startDay
            ? p._allCoords
            : buildSubCoords(p._dense, clampedStart, p._endDay, startTip, null);
        if (futCoords.length >= 2) {
          futureFeatures.push({
            type: "Feature",
            properties: {
              id: p.id,
              color: hasSwitchColor && clampedStart >= sw ? p._colorAfterHex : p._colorHex,
            },
            geometry: { type: "LineString", coordinates: futCoords },
          });
        }
      }
    }

    // Vergangenheit
    if (hasStarted) {
      const clampedEnd = Math.min(ed, p._endDay);
      const endTip = posAtDay(p._dense, clampedEnd);
      const coreOp = isActive ? 0.90 : 0.56;
      const rimOp = isActive ? 0.80 : 0.44;

      if (hasSwitchColor && p._startDay < sw && clampedEnd > sw) {
        const swTip = posAtDay(p._dense, sw);
        const pastA = buildSubCoords(p._dense, p._startDay, sw, null, swTip);
        const pastB = buildSubCoords(p._dense, sw, clampedEnd, swTip, endTip);
        if (pastA.length >= 2) {
          pastFeatures.push({
            type: "Feature",
            properties: { id: p.id, color: p._colorHex, opacity: coreOp, casingOpacity: rimOp },
            geometry: { type: "LineString", coordinates: pastA },
          });
        }
        if (pastB.length >= 2) {
          pastFeatures.push({
            type: "Feature",
            properties: { id: p.id, color: p._colorAfterHex, opacity: coreOp, casingOpacity: rimOp },
            geometry: { type: "LineString", coordinates: pastB },
          });
        }
      } else {
        const pastCoords =
          ed >= p._endDay
            ? p._allCoords
            : buildSubCoords(p._dense, p._startDay, clampedEnd, null, endTip);
        if (pastCoords.length >= 2) {
          pastFeatures.push({
            type: "Feature",
            properties: {
              id: p.id,
              color: hasSwitchColor && p._startDay >= sw ? p._colorAfterHex : p._colorHex,
              opacity: coreOp,
              casingOpacity: rimOp,
            },
            geometry: { type: "LineString", coordinates: pastCoords },
          });
        }
      }

      // Aktiver / finaler Marker
      if (endTip) {
        markerFeatures.push({
          type: "Feature",
          properties: {
            id: p.id,
            color: getOtherMarkerColorHex(p, day),
            active: isActive,
          },
          geometry: { type: "Point", coordinates: endTip.ll },
        });
      }
    }
  }

  setSourceData(map, SRC_OTHER_FUTURE, { type: "FeatureCollection", features: futureFeatures });
  setSourceData(map, SRC_OTHER_PAST, { type: "FeatureCollection", features: pastFeatures });
  setSourceData(map, SRC_OTHER_MARKERS, { type: "FeatureCollection", features: markerFeatures });
}

function syncAll(force = false) {
  if (!boundMap) return;
  if (appState.world) {
    prepareWorld(appState.world);
  }
  if (!boundMap.getSource(SRC_ROUTES_PAST)) return;

  if (force) {
    setSourceData(boundMap, SRC_ROUTES_STATIONS, stationsFC);
    applyStylePalette(boundMap, appState.style);
    applyLayerVisibility(boundMap);
  }

  const day = Number(appState.day) || 0;
  const minute = Number(appState.minute) || 0;
  syncOtherPathSources(boundMap, day, minute, force);
  syncFellowshipSources(boundMap, day, minute, force);
  syncFallenSource(boundMap, day, force);
}

function scheduleSync() {
  if (syncRafId !== null) return;
  syncRafId = requestAnimationFrame(() => {
    syncRafId = null;
    syncAll(false);
  });
}

/* -------------------------------------------------------------------------- */
/*                          Follow-Along-Kamera                               */
/* -------------------------------------------------------------------------- */

function withProgrammaticMove(fn) {
  isProgrammaticMove = true;
  try {
    fn();
  } finally {
    isProgrammaticMove = false;
  }
}

function stopFollowLoop() {
  if (followRafId !== null) {
    cancelAnimationFrame(followRafId);
    followRafId = null;
  }
}

function easeToFollowTarget() {
  if (!boundMap || !appState.followActive) return;
  const target = resolveFollowTarget(Number(appState.day) || 0, Number(appState.minute) || 0);
  if (!target?.lngLat) return;

  const container = boundMap.getContainer?.();
  const viewW = container?.clientWidth || 1126;
  const curZ = boundMap.getZoom();
  const thresholdZ = karteZoomToMapZoom(1.65, viewW);
  const autoZ = karteZoomToMapZoom(2.0, viewW);
  const nextZ = curZ < thresholdZ ? autoZ : curZ;

  stopFollowLoop();
  isEaseActive = true;
  easeEndTs = performance.now() + 700;

  withProgrammaticMove(() => {
    boundMap.easeTo({
      center: target.lngLat,
      zoom: nextZ,
      duration: 650,
      easing: (u) => 1 - Math.pow(1 - u, 3),
    });
  });

  ensureFollowLoop();
}

function followTick(ts) {
  followRafId = null;
  if (!boundMap || !appState.followActive) {
    isEaseActive = false;
    return;
  }

  const dt = Math.min(0.08, Math.max(0.001, (ts - followLastTs) / 1000));
  followLastTs = ts;

  if (isEaseActive) {
    if (ts < easeEndTs) {
      followRafId = requestAnimationFrame(followTick);
      return;
    }
    isEaseActive = false;
  }

  // Laufende Zoom-Easings (+/−) oder Pinch-to-Zoom niemals durch jumpTo abbrechen
  if (typeof boundMap.isZooming === "function" && boundMap.isZooming()) {
    followRafId = requestAnimationFrame(followTick);
    return;
  }

  const target = resolveFollowTarget(Number(appState.day) || 0, Number(appState.minute) || 0);
  if (!target?.lngLat) {
    if (appState.playing) followRafId = requestAnimationFrame(followTick);
    return;
  }

  const cur = boundMap.getCenter();
  const dLng = target.lngLat[0] - cur.lng;
  const dLat = target.lngLat[1] - cur.lat;
  const dist = Math.hypot(dLng, dLat);

  if (dist > 4e-5) {
    const k = dist < 1.2e-4 ? 1.0 : 1 - Math.exp(-dt * 6.0);
    const nextLng = cur.lng + dLng * k;
    const nextLat = cur.lat + dLat * k;
    withProgrammaticMove(() => {
      boundMap.jumpTo({ center: [nextLng, nextLat] });
    });
    followRafId = requestAnimationFrame(followTick);
    return;
  }

  if (appState.playing) {
    followRafId = requestAnimationFrame(followTick);
  }
}

function ensureFollowLoop() {
  if (!appState.followActive || !boundMap) return;
  if (followRafId !== null) return;
  followLastTs = performance.now();
  followRafId = requestAnimationFrame(followTick);
}

/* -------------------------------------------------------------------------- */
/*                     Map-Events & Lebenszyklus                              */
/* -------------------------------------------------------------------------- */

function isTouchOrigin(orig) {
  if (orig) {
    if (typeof orig.type === "string" && orig.type.startsWith("touch")) return true;
    if (orig.pointerType === "touch") return true;
    if (typeof TouchEvent !== "undefined" && orig instanceof TouchEvent) return true;
  }
  return performance.now() - lastTouchTs < 650;
}

function handleUserPan(e) {
  if (isProgrammaticMove || !e?.originalEvent) return;
  if (!appState.followActive) return;

  const reason = isTouchOrigin(e.originalEvent) ? "touch" : "pan";
  stopFollowLoop();
  isEaseActive = false;
  appState.followActive = false;
  bus.emit(EV.FOLLOW_CHANGE, {
    active: false,
    target: appState.followTarget,
    reason,
  });
}

function isCoarsePointer() {
  try {
    return Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
  } catch {
    return false;
  }
}

function handleSealClick(e) {
  if (!boundMap || !appState.layers.fellowship) return;
  if (!e?.point || typeof boundMap.queryRenderedFeatures !== "function") return;

  const existingSealLayers = SEAL_HIT_LAYERS.filter((id) => Boolean(boundMap.getLayer(id)));
  if (existingSealLayers.length === 0) return;

  const pad = isCoarsePointer() ? 14 : 6;
  const bbox = [
    [e.point.x - pad, e.point.y - pad],
    [e.point.x + pad, e.point.y + pad],
  ];

  let hits = [];
  try {
    hits = boundMap.queryRenderedFeatures(bbox, { layers: existingSealLayers }) || [];
  } catch {
    return;
  }
  if (hits.length === 0) return;

  const feat =
    hits.find((h) => h?.layer?.id === LYR_ROUTES_SEALS && h?.properties?.trackName) ||
    hits.find((h) => h?.properties?.trackName);
  const trackName = feat?.properties?.trackName;
  if (!trackName) return;

  if (typeof e.preventDefault === "function") e.preventDefault();
  if (e.originalEvent && typeof e.originalEvent.stopPropagation === "function") {
    e.originalEvent.stopPropagation();
  }

  appState.followActive = true;
  appState.followTarget = trackName;
  bus.emit(EV.FOLLOW_CHANGE, {
    active: true,
    target: trackName,
    reason: "seal",
  });
}

function onStyleLoad() {
  if (!boundMap) return;
  ensureLayers(boundMap);
  syncAll(true);
}

function onMapReady({ map } = {}) {
  const targetMap = map || appState.map;
  if (!targetMap || boundMap === targetMap) return;
  boundMap = targetMap;

  if (appState.world) {
    prepareWorld(appState.world);
  }

  // Bei jedem Stilwechsel (papier / farbe / nacht) alle Layer flackerfrei neu aufbauen
  boundMap.on("style.load", onStyleLoad);

  // Touch-Erkennung + sofortiges Lösen von Follow-Along bei manuellem Pan/Touch-Pan
  boundMap.on("touchstart", () => {
    lastTouchTs = performance.now();
  });
  boundMap.on("dragstart", handleUserPan);

  // Einzelner Touch-sicherer Klick-Handler (queryRenderedFeatures mit adaptiver BBox)
  boundMap.on("click", handleSealClick);

  // Sofort initialisieren, falls Style schon geladen ist
  ensureLayers(boundMap);
  syncAll(true);

  if (appState.followActive) {
    easeToFollowTarget();
  }
}

/* -------------------------------------------------------------------------- */
/*                               Public Init                                  */
/* -------------------------------------------------------------------------- */

export function initRoutesFollow() {
  if (initialized) return;
  initialized = true;

  prevFollowActive = Boolean(appState.followActive);
  prevFollowTarget = appState.followTarget || "auto";

  // Sofort aktuellen Zustand auslesen (nicht auf initiales EV.WORLD_READY warten)
  if (appState.world) {
    prepareWorld(appState.world);
  }

  bus.on(EV.WORLD_READY, ({ world } = {}) => {
    prepareWorld(world || appState.world);
    syncAll(true);
    if (appState.followActive) easeToFollowTarget();
  });

  bus.on(EV.MAP_READY, onMapReady);

  bus.on(EV.TIME_CHANGE, () => {
    scheduleSync();
    if (appState.followActive) {
      ensureFollowLoop();
    }
  });

  bus.on(EV.LAYER_CHANGE, () => {
    if (boundMap) {
      applyLayerVisibility(boundMap);
    }
    syncAll(false);
  });

  bus.on(EV.OTHER_PATH_CHANGE, () => {
    syncAll(false);
  });

  bus.on(EV.STYLE_CHANGE, () => {
    // Keine synchrone Mutation während setStyle(..., { diff: false });
    // onStyleLoad baut alle Sources & Layer samt neuem Stil-Palette sauber neu auf.
    lastFellowshipKey = "";
    lastOtherKey = "";
    lastFallenKey = "";
  });

  bus.on(EV.FOLLOW_CHANGE, ({ active, target, reason } = {}) => {
    const nextActive = Boolean(active);
    const nextTarget = target || appState.followTarget || "auto";
    const activated = nextActive && !prevFollowActive;
    const targetChanged = nextActive && nextTarget !== prevFollowTarget;
    prevFollowActive = nextActive;
    prevFollowTarget = nextTarget;

    syncAll(false);

    if (!nextActive) {
      stopFollowLoop();
      isEaseActive = false;
      return;
    }

    if (reason !== "pan" && reason !== "touch" && (activated || targetChanged)) {
      easeToFollowTarget();
    } else {
      ensureFollowLoop();
    }
  });

  bus.on(EV.CAMERA_CMD, (cmd = {}) => {
    const { action, x, y, lngLat } = cmd;
    const shouldUnfollow =
      action === "reset" ||
      action === "flyTo" ||
      (action === "zoomTo" && (x != null || y != null || Array.isArray(lngLat)));
    if (shouldUnfollow && appState.followActive) {
      stopFollowLoop();
      isEaseActive = false;
      appState.followActive = false;
      bus.emit(EV.FOLLOW_CHANGE, {
        active: false,
        target: appState.followTarget,
        reason: "camera_cmd",
      });
    }
  });

  // Sofort verbinden, falls EV.MAP_READY bereits vor dem Modul-Init gefeuert wurde
  if (appState.map) {
    onMapReady({ map: appState.map });
  }
}
