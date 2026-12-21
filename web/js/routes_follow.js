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

/**
 * Exaktes Charakter-Token-Sprite-Mapping (64×64 @2x in allen 3 MapLibre-Atlanten).
 */
const TRACK_TOKEN_SPRITE = Object.freeze({
  "The Fellowship": "token_fellowship",
  "Frodo & Sam": "token_frodo_sam",
  "Aragorn, Legolas & Gimli": "token_hunters",
  Pippin: "token_pippin",
  Merry: "token_merry",
  "Gandalf the White": "token_gandalf",
});

const OTHER_TOKEN_SPRITE = Object.freeze({
  black_riders: "token_black_riders",
  witch_king: "token_witch_king",
  gollum: "token_gollum",
  uruk_hai: "token_uruk_hai",
  morgul_host: "token_morgul_host",
  corsair_fleet: "token_corsair_black",
  faramir: "token_faramir",
  theoden_eowyn: "token_rohan_riders",
  eomer: "token_rohan_eomer",
});

function getTrackSprite(trackName) {
  return TRACK_TOKEN_SPRITE[trackName] || "token_fellowship";
}

function getFallenSprite(fallenEntry) {
  const sym = String(fallenEntry?.symbol || "").toLowerCase();
  const nm = String(fallenEntry?.name || "").toLowerCase();
  if (sym === "horn" || nm.includes("boromir")) return "token_fallen_boromir";
  if (sym === "staff" || sym === "hat" || nm.includes("gandalf")) return "token_fallen_gandalf";
  return "token_fallen_boromir";
}

function getOtherSprite(entry, effDay) {
  if (entry.id === "corsair_fleet" && entry._switchDay != null && effDay >= entry._switchDay) {
    return "token_corsair_gondor";
  }
  return OTHER_TOKEN_SPRITE[entry.id] || "token_black_riders";
}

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
const LYR_OTHER_MARKERS_HALO = "other-markers-halo";
const LYR_OTHER_MARKERS = "other-markers";
const LYR_ROUTES_FALLEN_HALO = "routes-fallen-halo";
const LYR_ROUTES_FALLEN = "routes-fallen";
const LYR_ROUTES_SEALS_HALO = "routes-seals-halo";
const LYR_ROUTES_SEALS = "routes-seals";

const FELLOWSHIP_LAYER_IDS = [
  LYR_ROUTES_FUTURE,
  LYR_ROUTES_PAST_GLOW,
  LYR_ROUTES_PAST_CASING,
  LYR_ROUTES_PAST_CORE,
  LYR_ROUTES_STATIONS,
  LYR_ROUTES_FALLEN_HALO,
  LYR_ROUTES_FALLEN,
  LYR_ROUTES_SEALS_HALO,
  LYR_ROUTES_SEALS,
];

const OTHER_LAYER_IDS = [
  LYR_OTHER_FUTURE,
  LYR_OTHER_PAST_CASING,
  LYR_OTHER_PAST_CORE,
  LYR_OTHER_MARKERS_HALO,
  LYR_OTHER_MARKERS,
];

const SEAL_HIT_LAYERS = [
  LYR_ROUTES_SEALS,
  LYR_OTHER_MARKERS,
  LYR_ROUTES_SEALS_HALO,
  LYR_OTHER_MARKERS_HALO,
];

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
      pastCasing: "rgba(18, 12, 10, 0.88)",
      pastGlow: "rgba(226, 190, 112, 0.56)",
      pastGlowOpacity: 0.36,
      otherCasing: "rgba(10, 8, 12, 0.72)",
      futureOpacity: 0.50,
      futureInactiveOpacity: 0.34,
      otherFutureOpacity: 0.42,
      stationFill: "#ece0bf",
      stationStroke: "#1b141a",
      sealStroke: "#d8b468",
      sealFollowStroke: "#ffe59c",
      sealHalo: "rgba(218, 180, 102, 0.28)",
      sealFollowHalo: "rgba(244, 198, 96, 0.58)",
      sealInnerRing: "rgba(255, 246, 214, 0.78)",
      sealCenterDot: "#fff9e8",
      otherMarkerStroke: "#161116",
      fallenFill: "#1a151d",
      fallenStroke: "#e6c36c",
      fallenHalo: "rgba(226, 188, 94, 0.36)",
      fallenDot: "#f7e3ad",
    };
  }
  if (styleName === "farbe") {
    return {
      pastCasing: "rgba(32, 22, 14, 0.82)",
      pastGlow: "rgba(246, 238, 216, 0.72)",
      pastGlowOpacity: 0.32,
      otherCasing: "rgba(34, 24, 16, 0.54)",
      futureOpacity: 0.46,
      futureInactiveOpacity: 0.30,
      otherFutureOpacity: 0.38,
      stationFill: "#f7f0dc",
      stationStroke: "#2e2015",
      sealStroke: "#2d1f13",
      sealFollowStroke: "#f6d98a",
      sealHalo: "rgba(42, 28, 16, 0.28)",
      sealFollowHalo: "rgba(222, 176, 80, 0.52)",
      sealInnerRing: "rgba(255, 249, 232, 0.78)",
      sealCenterDot: "#fff9ea",
      otherMarkerStroke: "#261a11",
      fallenFill: "#251c16",
      fallenStroke: "#e0bc6a",
      fallenHalo: "rgba(214, 174, 84, 0.32)",
      fallenDot: "#f5e2ae",
    };
  }
  // papier (default)
  return {
    pastCasing: "rgba(42, 29, 18, 0.80)",
    pastGlow: "rgba(248, 241, 222, 0.78)",
    pastGlowOpacity: 0.38,
    otherCasing: "rgba(46, 32, 20, 0.50)",
    futureOpacity: 0.44,
    futureInactiveOpacity: 0.29,
    otherFutureOpacity: 0.36,
    stationFill: "#f5edd8",
    stationStroke: "#36271a",
    sealStroke: "#302114",
    sealFollowStroke: "#f3d284",
    sealHalo: "rgba(48, 34, 20, 0.25)",
    sealFollowHalo: "rgba(214, 168, 76, 0.50)",
    sealInnerRing: "rgba(255, 249, 232, 0.76)",
    sealCenterDot: "#fff9ea",
    otherMarkerStroke: "#2d1f14",
    fallenFill: "#2b211a",
    fallenStroke: "#d8b262",
    fallenHalo: "rgba(206, 166, 82, 0.30)",
    fallenDot: "#f4dfaa",
  };
}

/* -------------------------------------------------------------------------- */
/*            Centripetal Catmull-Rom (alpha=0.5) & Bereinigung               */
/* -------------------------------------------------------------------------- */

const DEDUP_DIST_PX = 1.2;
const LONG_SEG_THRESHOLD_PX = 140.0;
const ORGANIC_MAX_OFFSET_PX = 14.0;
const SEAL_CLUSTER_DIST_PX = 6.0;
const SEAL_FAN_RADIUS_PX = 10.5;

/**
 * Deterministischer Pseudozufallswert in [-1, 1] für sanfte, reproduzierbare
 * kartografische Zwischenpunkte auf sehr langen Einzel-Segmenten.
 */
function deterministicCurveSign(segIdx, ax, ay, bx, by) {
  const s = Math.sin((segIdx + 1) * 12.9898 + ax * 0.0173 + ay * 0.0317 + bx * 0.0231 + by * 0.0119) * 43758.5453;
  const frac = s - Math.floor(s); // [0, 1)
  const dir = frac < 0.5 ? -1 : 1;
  const amp = 0.62 + 0.38 * Math.abs(frac * 2 - 1);
  return dir * amp;
}

/**
 * Bereinigt aufeinanderfolgende nahezu identische Punkte (< 1.2 Daten-px),
 * bewahrt aber exakte Verweildauern [dStart, dEnd] für ruhige Aufenthalte.
 */
function collapseStayKeyframes(kfs) {
  const nodes = [];
  for (let i = 0; i < kfs.length; i++) {
    const [d, x, y] = kfs[i];
    if (!Number.isFinite(d) || !Number.isFinite(x) || !Number.isFinite(y)) continue;
    const prev = nodes[nodes.length - 1];
    if (prev && Math.hypot(x - prev.x, y - prev.y) < DEDUP_DIST_PX) {
      prev.dEnd = Math.max(prev.dEnd, d);
    } else {
      nodes.push({ x, y, dStart: d, dEnd: d, isSynthetic: false });
    }
  }
  return nodes;
}

/**
 * Fügt auf sehr langen, spärlichen Segmenten (> 140 Daten-px) einen sanften,
 * deterministischen Zwischenpunkt ein (±2.5 % der Segmentlänge, max. 14 px),
 * ohne originale Wegpunkte zu verschieben.
 */
function insertOrganicMidpoints(nodes) {
  if (nodes.length < 2) return nodes;
  const out = [nodes[0]];
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len > LONG_SEG_THRESHOLD_PX) {
      const nx = -dy / len;
      const ny = dx / len;
      const rawOffset = Math.min(ORGANIC_MAX_OFFSET_PX, len * 0.025);
      const offset = rawOffset * deterministicCurveSign(i, a.x, a.y, b.x, b.y);
      const dMid = (a.dEnd + b.dStart) * 0.5;
      out.push({
        x: (a.x + b.x) * 0.5 + nx * offset,
        y: (a.y + b.y) * 0.5 + ny * offset,
        dStart: dMid,
        dEnd: dMid,
        isSynthetic: true,
      });
    }
    out.push(b);
  }
  return out;
}

function knotInterval(a, b) {
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  // Centripetal alpha = 0.5 -> sqrt(dist) verhindert Spitzen & Überschwinger-Schleifen
  return Math.max(1e-4, Math.sqrt(Math.max(0, dist)));
}

function lerpPtAt(a, b, ta, tb, t) {
  const denom = tb - ta;
  if (denom < 1e-6) return a;
  const wa = (tb - t) / denom;
  const wb = (t - ta) / denom;
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb];
}

/**
 * Barry-Goldman-Algorithmus für Centripetal Catmull-Rom (alpha = 0.5).
 * Mathematisch garantiert schleifen- und spitzenfrei.
 */
function centripetalCrEval(p0, p1, p2, p3, u) {
  const t0 = 0.0;
  const t1 = t0 + knotInterval(p0, p1);
  const t2 = t1 + knotInterval(p1, p2);
  const t3 = t2 + knotInterval(p2, p3);
  const t = t1 + u * (t2 - t1);

  const a1 = lerpPtAt(p0, p1, t0, t1, t);
  const a2 = lerpPtAt(p1, p2, t1, t2, t);
  const a3 = lerpPtAt(p2, p3, t2, t3, t);

  const b1 = lerpPtAt(a1, a2, t0, t2, t);
  const b2 = lerpPtAt(a2, a3, t1, t3, t);

  return lerpPtAt(b1, b2, t1, t2, t);
}

/**
 * Erzeugt hochaufgelöste, schleifenfreie Centripetal-Catmull-Rom-Stützpunkte
 * im 1x-Datenraum (x, y) und cached direkt [lng, lat] über dataToLngLat().
 * Rückgabe: Array<{ d: number, x: number, y: number, ll: [number, number] }>
 */
function samplePolyline(kfs, maxSteps = 12) {
  if (!Array.isArray(kfs) || kfs.length === 0) return [];
  const collapsed = collapseStayKeyframes(kfs);
  if (collapsed.length === 0) return [];
  if (collapsed.length === 1) {
    const n0 = collapsed[0];
    const ll = dataToLngLat(n0.x, n0.y);
    if (n0.dEnd > n0.dStart) {
      return [
        { d: n0.dStart, x: n0.x, y: n0.y, ll },
        { d: n0.dEnd, x: n0.x, y: n0.y, ll },
      ];
    }
    return [{ d: n0.dStart, x: n0.x, y: n0.y, ll }];
  }

  const nodes = insertOrganicMidpoints(collapsed);
  const out = [];
  const n = nodes.length;

  for (let i = 0; i < n - 1; i++) {
    const nodeA = nodes[i];
    const nodeB = nodes[i + 1];

    // Exakter Aufenthalt ohne Bewegung (keine Loop-Schleife!)
    const llA = dataToLngLat(nodeA.x, nodeA.y);
    if (nodeA.dEnd > nodeA.dStart) {
      if (out.length === 0 || out[out.length - 1].d < nodeA.dStart) {
        out.push({ d: nodeA.dStart, x: nodeA.x, y: nodeA.y, ll: llA });
      }
      out.push({ d: nodeA.dEnd, x: nodeA.x, y: nodeA.y, ll: llA });
    }

    const p1 = [nodeA.x, nodeA.y];
    const p2 = [nodeB.x, nodeB.y];
    // Reflektierte Endpunkte halten Start/Ende organisch ohne Abknicken
    const p0 =
      i > 0
        ? [nodes[i - 1].x, nodes[i - 1].y]
        : [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
    const p3 =
      i + 2 < n
        ? [nodes[i + 2].x, nodes[i + 2].y]
        : [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];

    const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const segSteps =
      segLen < 12 ? 4 : Math.min(Math.max(maxSteps, 14), Math.max(8, Math.round(segLen / 9)));

    const d0 = nodeA.dEnd;
    const d1 = nodeB.dStart;
    for (let s = 0; s < segSteps; s++) {
      if (s === 0 && out.length > 0 && Math.abs(out[out.length - 1].d - d0) < 1e-6) continue;
      const u = s / segSteps;
      const d = d0 + (d1 - d0) * u;
      const [x, y] = centripetalCrEval(p0, p1, p2, p3, u);
      out.push({ d, x, y, ll: s === 0 ? llA : dataToLngLat(x, y) });
    }
  }

  const last = nodes[n - 1];
  const lastLL = dataToLngLat(last.x, last.y);
  out.push({ d: last.dStart, x: last.x, y: last.y, ll: lastLL });
  if (last.dEnd > last.dStart) {
    out.push({ d: last.dEnd, x: last.x, y: last.y, ll: lastLL });
  }
  return out;
}

function dedupeCoordList(dense) {
  const coords = [];
  for (let i = 0; i < dense.length; i++) {
    const ll = dense[i].ll;
    if (coords.length === 0 || !sameCoord(coords[coords.length - 1], ll)) {
      coords.push(ll);
    }
  }
  return coords;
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
      _allCoords: dedupeCoordList(dense),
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
    const dense = samplePolyline(kfs, 12);
    const preAnchors = (p.keyframes || [])
      .filter((k) => k.film_minute != null)
      .map((k) => [Number(k.film_minute), Number(k.day)])
      .sort((a, b) => a[0] - b[0]);
    return {
      ...p,
      _dense: dense,
      _allCoords: dedupeCoordList(dense),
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

  // 1. Weitere Wege – Zukunft (hauchzarte, fein punktierte Kartografie-Spur)
  addLayerIfMissing(map, {
    id: LYR_OTHER_FUTURE,
    type: "line",
    source: SRC_OTHER_FUTURE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": pal.otherFutureOpacity,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 0.75, 5.2, 1.0, 7.5, 1.3, 10.5, 1.55],
      "line-dasharray": [2.0, 2.8],
    },
  });

  // 2. Weitere Wege – Vergangenheit (filigraner Rand + zarter Farbfaden)
  addLayerIfMissing(map, {
    id: LYR_OTHER_PAST_CASING,
    type: "line",
    source: SRC_OTHER_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": pal.otherCasing,
      "line-opacity": ["get", "casingOpacity"],
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.75, 5.2, 2.2, 7.5, 2.7, 10.5, 3.15],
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
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 0.95, 5.2, 1.25, 7.5, 1.55, 10.5, 1.8],
      "line-dasharray": [4.5, 2.0],
    },
  });

  // 3. Gefährten – Zukunft (hauchzarte, fein punktierte Kartografie-Spur)
  addLayerIfMissing(map, {
    id: LYR_ROUTES_FUTURE,
    type: "line",
    source: SRC_ROUTES_FUTURE,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": ["get", "opacity"],
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 0.95, 5.2, 1.25, 7.5, 1.6, 10.5, 1.9],
      "line-dasharray": [2.0, 2.8],
    },
  });

  // 4. Gefährten – Vergangenheit: weicher Pergament-/Nacht-Halo hebt die Route vom Gebirge ab
  addLayerIfMissing(map, {
    id: LYR_ROUTES_PAST_GLOW,
    type: "line",
    source: SRC_ROUTES_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": pal.pastGlow,
      "line-opacity": pal.pastGlowOpacity,
      "line-blur": 2.2,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 4.2, 5.2, 5.6, 7.5, 7.4, 10.5, 9.0],
    },
  });

  // 5. Gefährten – Vergangenheit: filigraner Tintenrand
  addLayerIfMissing(map, {
    id: LYR_ROUTES_PAST_CASING,
    type: "line",
    source: SRC_ROUTES_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": pal.pastCasing,
      "line-opacity": 0.90,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 2.4, 5.2, 3.1, 7.5, 3.9, 10.5, 4.5],
    },
  });

  // 6. Gefährten – Vergangenheit: leuchtender Edelstein-Farbfaden
  addLayerIfMissing(map, {
    id: LYR_ROUTES_PAST_CORE,
    type: "line",
    source: SRC_ROUTES_PAST,
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": ["get", "color"],
      "line-opacity": 0.96,
      "line-width": ["interpolate", ["linear"], ["zoom"], 3.5, 1.35, 5.2, 1.85, 7.5, 2.3, 10.5, 2.7],
    },
  });

  // 7. Dezente Stations-Punkte entlang der Reisewege
  addLayerIfMissing(map, {
    id: LYR_ROUTES_STATIONS,
    type: "circle",
    source: SRC_ROUTES_STATIONS,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 1.2, 5.2, 1.75, 7.5, 2.4, 10.5, 3.0],
      "circle-color": pal.stationFill,
      "circle-stroke-color": pal.stationStroke,
      "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 3.5, 0.7, 7.5, 1.1],
      "circle-opacity": 0.88,
      "circle-stroke-opacity": 0.82,
    },
  });

  // 8. Charakter-Tokens der Weiteren Wege (mit optionalem goldenem Follow-Halo)
  addLayerIfMissing(map, {
    id: LYR_OTHER_MARKERS_HALO,
    type: "circle",
    source: SRC_OTHER_MARKERS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 15.0, ["case", ["get", "active"], 9.5, 7.5]],
        5.2, ["case", ["get", "isFollow"], 17.5, ["case", ["get", "active"], 11.2, 8.8]],
        8.5, ["case", ["get", "isFollow"], 22.0, ["case", ["get", "active"], 15.0, 11.8]],
        10.5, ["case", ["get", "isFollow"], 25.0, ["case", ["get", "active"], 17.0, 13.4]],
      ],
      "circle-color": ["case", ["get", "isFollow"], pal.sealFollowHalo, pal.sealHalo],
      "circle-blur": ["case", ["get", "isFollow"], 0.55, 0.42],
    },
  });

  addLayerIfMissing(map, {
    id: LYR_OTHER_MARKERS,
    type: "symbol",
    source: SRC_OTHER_MARKERS,
    layout: {
      "icon-image": ["get", "sprite"],
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-anchor": "center",
      "icon-size": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 0.72, ["case", ["get", "active"], 0.56, 0.44]],
        5.2, ["case", ["get", "isFollow"], 0.84, ["case", ["get", "active"], 0.62, 0.50]],
        8.5, ["case", ["get", "isFollow"], 1.06, ["case", ["get", "active"], 0.85, 0.66]],
        10.5, ["case", ["get", "isFollow"], 1.18, ["case", ["get", "active"], 0.94, 0.72]],
      ],
    },
    paint: {
      "icon-opacity": ["case", ["get", "isFollow"], 1.0, ["case", ["get", "active"], 0.98, 0.74]],
    },
  });

  // 9. Gefallenen-Gedenksymbole (Boromir, Gandalf der Graue an der Brücke von Khazad-dûm)
  addLayerIfMissing(map, {
    id: LYR_ROUTES_FALLEN_HALO,
    type: "circle",
    source: SRC_ROUTES_FALLEN,
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 10.5, 5.2, 13.0, 8.5, 17.5, 10.5, 19.5],
      "circle-color": pal.fallenHalo,
      "circle-blur": 0.48,
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_FALLEN,
    type: "symbol",
    source: SRC_ROUTES_FALLEN,
    layout: {
      "icon-image": ["get", "sprite"],
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-anchor": "center",
      "icon-size": ["interpolate", ["linear"], ["zoom"], 3.5, 0.58, 5.2, 0.68, 8.5, 0.92, 10.5, 1.04],
    },
    paint: {
      "icon-opacity": 0.96,
    },
  });

  // 10. Charaktertypische Gefährten-Siegel (weicher Gold-Halo + handgezeichnetes 64×64 @2x Token)
  addLayerIfMissing(map, {
    id: LYR_ROUTES_SEALS_HALO,
    type: "circle",
    source: SRC_ROUTES_SEALS,
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 16.5, 11.4],
        5.2, ["case", ["get", "isFollow"], 21.0, 14.5],
        8.5, ["case", ["get", "isFollow"], 27.0, 19.5],
        10.5, ["case", ["get", "isFollow"], 30.0, 22.0],
      ],
      "circle-color": ["case", ["get", "isFollow"], pal.sealFollowHalo, pal.sealHalo],
      "circle-blur": ["case", ["get", "isFollow"], 0.55, 0.42],
    },
  });

  addLayerIfMissing(map, {
    id: LYR_ROUTES_SEALS,
    type: "symbol",
    source: SRC_ROUTES_SEALS,
    layout: {
      "icon-image": ["get", "sprite"],
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-anchor": "center",
      "icon-size": [
        "interpolate",
        ["linear"],
        ["zoom"],
        3.5, ["case", ["get", "isFollow"], 0.84, 0.64],
        5.2, ["case", ["get", "isFollow"], 1.02, 0.78],
        8.5, ["case", ["get", "isFollow"], 1.28, 1.05],
        10.5, ["case", ["get", "isFollow"], 1.40, 1.15],
      ],
    },
    paint: {
      "icon-opacity": 1.0,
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
  setPaint(LYR_OTHER_MARKERS_HALO, "circle-color", ["case", ["get", "isFollow"], pal.sealFollowHalo, pal.sealHalo]);
  setPaint(LYR_ROUTES_FALLEN_HALO, "circle-color", pal.fallenHalo);
  setPaint(LYR_ROUTES_SEALS_HALO, "circle-color", ["case", ["get", "isFollow"], pal.sealFollowHalo, pal.sealHalo]);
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
  const rawSeals = [];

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

    // Gruppen-Siegel für zur Zeit `day` aktive Gruppen sammeln (für Kollisions-Auffächerung)
    if (isActive) {
      const tip = posAtDay(tr._dense, day);
      if (tip) {
        const isFollow = Boolean(appState.followActive && activeFollowTrack === tr.name);
        rawSeals.push({
          trackName: tr.name,
          sprite: getTrackSprite(tr.name),
          color: tr._colorHex,
          isFollow,
          x: tip.x,
          y: tip.y,
          ll: tip.ll,
        });
      }
    }
  }

  // Kollisions-Auffächerung: stehen mehrere aktive Gruppen auf derselben Position,
  // fächere ihre Siegel sanft im Kreis auf, damit jedes Token einzeln sichtbar & klickbar bleibt.
  const sealVisited = new Array(rawSeals.length).fill(false);
  const sealFeatures = [];
  for (let i = 0; i < rawSeals.length; i++) {
    if (sealVisited[i]) continue;
    const cluster = [rawSeals[i]];
    sealVisited[i] = true;
    for (let j = i + 1; j < rawSeals.length; j++) {
      if (sealVisited[j]) continue;
      if (Math.hypot(rawSeals[j].x - rawSeals[i].x, rawSeals[j].y - rawSeals[i].y) < SEAL_CLUSTER_DIST_PX) {
        cluster.push(rawSeals[j]);
        sealVisited[j] = true;
      }
    }
    if (cluster.length === 1) {
      const s = cluster[0];
      sealFeatures.push({
        type: "Feature",
        properties: { trackName: s.trackName, sprite: s.sprite, color: s.color, isFollow: s.isFollow },
        geometry: { type: "Point", coordinates: s.ll },
      });
    } else {
      let cx = 0;
      let cy = 0;
      for (const s of cluster) {
        cx += s.x;
        cy += s.y;
      }
      cx /= cluster.length;
      cy /= cluster.length;
      const r = cluster.length >= 4 ? SEAL_FAN_RADIUS_PX + 1.5 : SEAL_FAN_RADIUS_PX;
      for (let k = 0; k < cluster.length; k++) {
        const s = cluster[k];
        const ang = (Math.PI * 2 * k) / cluster.length - Math.PI * 0.5;
        const fx = cx + Math.cos(ang) * r;
        const fy = cy + Math.sin(ang) * r;
        sealFeatures.push({
          type: "Feature",
          properties: { trackName: s.trackName, sprite: s.sprite, color: s.color, isFollow: s.isFollow },
          geometry: { type: "Point", coordinates: dataToLngLat(fx, fy) },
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
        sprite: getFallenSprite(f),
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
  const followOtherId =
    appState.followActive && typeof appState.followTarget === "string" && appState.followTarget.startsWith("other:")
      ? appState.followTarget.slice(6)
      : "";
  // Prolog-Minute nur relevant, solange day <= 0
  const minPart = day <= 0.0 ? minute.toFixed(3) : "0";
  const key = `${show ? 1 : 0}|${day.toFixed(3)}|${minPart}|${enabledFlags}|${followOtherId}`;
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

      // Aktiver / finaler Charakter-Token
      if (endTip) {
        markerFeatures.push({
          type: "Feature",
          properties: {
            id: p.id,
            sprite: getOtherSprite(p, ed),
            color: getOtherMarkerColorHex(p, day),
            active: isActive,
            isFollow: Boolean(followOtherId && followOtherId === p.id),
          },
          geometry: { type: "Point", coordinates: endTip.ll },
        });
      }
    }
  }

  // Aktives Follow-Token nach oben sortieren
  markerFeatures.sort((a, b) => Number(a.properties.isFollow) - Number(b.properties.isFollow));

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
  if (!boundMap) return;
  if (!appState.layers.fellowship && !appState.layers.other_paths) return;
  if (!e?.point || typeof boundMap.queryRenderedFeatures !== "function") return;

  const candidateLayers = SEAL_HIT_LAYERS.filter((id) => {
    if (!boundMap.getLayer(id)) return false;
    if (id === LYR_OTHER_MARKERS || id === LYR_OTHER_MARKERS_HALO) return Boolean(appState.layers.other_paths);
    return Boolean(appState.layers.fellowship);
  });
  if (candidateLayers.length === 0) return;

  const pad = isCoarsePointer() ? 14 : 6;
  const bbox = [
    [e.point.x - pad, e.point.y - pad],
    [e.point.x + pad, e.point.y + pad],
  ];

  let hits = [];
  try {
    hits = boundMap.queryRenderedFeatures(bbox, { layers: candidateLayers }) || [];
  } catch {
    return;
  }
  if (hits.length === 0) return;

  const feat =
    hits.find((h) => h?.layer?.id === LYR_ROUTES_SEALS && h?.properties?.trackName) ||
    hits.find((h) => h?.layer?.id === LYR_OTHER_MARKERS && h?.properties?.id) ||
    hits.find((h) => h?.layer?.id === LYR_ROUTES_SEALS_HALO && h?.properties?.trackName) ||
    hits.find((h) => h?.layer?.id === LYR_OTHER_MARKERS_HALO && h?.properties?.id);

  let target = null;
  if (feat?.properties?.trackName) {
    target = feat.properties.trackName;
  } else if (feat?.properties?.id) {
    target = `other:${feat.properties.id}`;
  }
  if (!target) return;

  if (typeof e.preventDefault === "function") e.preventDefault();
  if (e.originalEvent && typeof e.originalEvent.stopPropagation === "function") {
    e.originalEvent.stopPropagation();
  }

  appState.followActive = true;
  appState.followTarget = target;
  bus.emit(EV.FOLLOW_CHANGE, {
    active: true,
    target,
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
