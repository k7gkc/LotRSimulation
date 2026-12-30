/**
 * High-Res Overlay-Canvas (#fx-canvas) für Typografie, Mondschrift, Moria-Kammern
 * und alle 7 datengetriebenen Atmosphären-Effekte der Mittelerde-Karte.
 *
 * Exklusiver Dateibesitz: web/js/overlay_fx.js (Helium 2C).
 * Zeichnet KEINE Stadt-Icons (diese rendert MapLibre als GPU-Sprites aus symbols.geojson).
 * Synchronisiert synchron auf map.on("render") via map.project(dataToLngLat(x, y))
 * — null Drift beim Panning oder Pinch-to-Zoom, akkuschonender RAF-Loop auf dem iPad.
 */

import { PHONE } from "./device.js";
import { armyGround, drawArmies } from "./armies.js";
import { COMPANY_ZOOM } from "./company_layer.js";
import { drawFlame, drawSmoke } from "./flame.js";
import {
  dataToLngLat,
  lngLatToData,
  mapZoomToKarteZoom,
  cssPxPerDataUnit,
  DATA_W,
  DATA_H,
} from "./proj.js";
import { BARAD_DUR_CROWN_DY, BARAD_DUR_FOOT_DY, BARAD_DUR_POS, BARAD_DUR_SCALE } from "./hires_art.js";
import { DOOM_AXIS, DOOM_POOL, doomAt, doomMarks, doomSees } from "./hires_doom.js";
import { MORIA_MIN_K, moriaOpen } from "./map_styles.js";
import { bus, appState, EV } from "./bus.js";
import { dirOf, standing, turn } from "./view_dir.js";
import { growAt, growOf } from "./far_marks.js";
import { SITES } from "./solid_sites.js";

// 12 Haupt-Reisestationen in der Übersicht (< 1.35x)
const OVERVIEW_1X_CITIES = new Set([
  "Hobbingen", "Bree", "Bruchtal", "Caras Galadhon", "Moria-Westtor",
  "Isengart", "Edoras", "Helms Klamm", "Minas Tirith",
  "Minas Morgul", "Barad-dûr", "Schicksalsberg",
]);

// Städte auf dunklem Grund im Farbe-Stil (Mordor / Dol Guldur)
const ON_DARK_FARBE_CITIES = new Set([
  "Barad-dûr", "Schicksalsberg", "Minas Morgul", "Cirith Ungol",
  "Durthang", "Dol Guldur", "Schwarzes Tor", "Morannon", "Udûn",
]);

// Städte unter dem aktiven Schatten aus Mordor (Papier-Stil Tag 170..176)
const ON_DARK_SHADOW_CITIES = new Set([
  "Barad-dûr", "Schicksalsberg", "Minas Morgul", "Cirith Ungol",
  "Durthang", "Cair Andros", "Osgiliath", "Minas Tirith",
]);

const FONT_DISPLAY = '"UncialAntiqua", "Palatino Linotype", "Palatino", Georgia, serif';
const FONT_SERIF = '"Palatino Linotype", "Palatino", "Book Antiqua", Georgia, serif';

const MORIA_URL = "/data/moria_halls.geojson";
const MAX_DPR = PHONE ? 1.5 : 2.5;
const FALL_VANISH_DAY = 185.85;

// --- Modul-Zustand ---
let initialized = false;
let mapRef = null;
let canvas = null;
let ctx = null;
let resizeObserver = null;

let viewW = 0;
let viewH = 0;
let dpr = 1;

let worldRef = null;
let prepared = null;
let moriaLabels = [];
const LABEL_PITCH = 4; // Abstand der Stützpunkte auf den Flussläufen (PITCH in hires_labels.js)
/** Schrift und Schein der Flussnamen: Tinte auf hellem Grund, nachts umgekehrt. */
const RIVER_INK = { papier: [[58, 66, 70], [220, 212, 188]], farbe: [[20, 50, 76], [208, 224, 216]], nacht: [[194, 218, 232], [14, 20, 28]] };
let moriaFetched = false;
let moriaLoading = false;

// Offscreen-Sprites (einmalig gebacken, null Pixel-Loops pro Frame)
let sprites = {
  shadowMain: null,
  shadowWisp: null,
  stormMain: null,
  stormWisp: null,
  snowSwirl: null,
  eyeFiligree: null,
  smokeWisp: null,
  clearPapier: null,
  clearFarbe: null,
};

// Animations- & Zeitleisten-Tracking (sprungsicher & akkuschonend)
let rafId = null;
let animActive = false;
let lastAnimDrawMs = -1e9;
let lastRenderMs = -1e9;
let scheduledDrawRaf = null;
let lastMinute = null;
let lastDay = null;
let lastWall = null;

// Leuchtfeuer-Zustand
let beaconChainStart = null;
let beaconStates = [];

// Auge-von-Barad-dûr-Zustand
let eyeRtMoment = null;
let eyeRtStart = null;
let eyeRtDur = 3.0;
let eyeExtStart = null;
let eyeExtDone = false;
let eyeActiveState = null; // { kind: 'pulse', moment, env } | { kind: 'extinction', u } | null

// Schicksalsberg-Eruptions-Zustand
let eruptRtStart = null;
let eruptDone = false;
let eruptStrength = 0;

// Verhinderung doppelter Render-Hooks bei erneuter Map-Initialisierung
let boundMap = null;
let onMapRenderBound = null;
let onMapResizeBound = null;

// --- Hilfsfunktionen ---
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function rgba(rgb, a = 1) {
  if (!rgb || rgb.length < 3) return `rgba(40,30,20,${a})`;
  return `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${clamp(a, 0, 1).toFixed(3)})`;
}

function wallSec() {
  return (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
}

function getEffectiveStyle() {
  return appState.style || "papier";
}

function getEffectiveLang() {
  return appState.lang === "en" ? "en" : "de";
}

function getEffectiveDay() {
  return Number.isFinite(appState.day) ? appState.day : 0;
}

function getEffectiveMinute() {
  return Number.isFinite(appState.minute) ? appState.minute : 0;
}

function getLayerVisible(key) {
  return Boolean(appState.layers && appState.layers[key]);
}

function getCurrentKZoom() {
  if (mapRef && viewW > 0) {
    return mapZoomToKarteZoom(mapRef.getZoom(), viewW);
  }
  return Number.isFinite(appState.kZoom) ? appState.kZoom : 1.0;
}

function getPxPerData() {
  if (mapRef) {
    return cssPxPerDataUnit(mapRef.getZoom());
  }
  return (viewW || 1126) / 2210.0 * getCurrentKZoom();
}

/** Umgriff eines Kartenrechtecks auf dem Bildschirm, auch wenn die Karte gedreht ist. */
function boxOnScreen([x0, y0, x1, y1]) {
  const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((q) => projectData(...q)), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function projectData(x, y) {
  const p = mapRef.project(dataToLngLat(x, y));
  return [p.x, p.y];
}

/** Schräge Namen drehen sich mit der Karte und bleiben von links lesbar. */
function upright(angle) {
  if (!angle) return angle;
  const a = (((angle - mapRef.getBearing() + 90) % 180) + 180) % 180 - 90;
  return Math.abs(a) < 2 ? 0 : a;
}

/** Flusslauf in der gedrehten Ansicht. Gemerkt, solange sich die Richtung nicht ändert. */
const turnedRivers = new WeakMap();
function turnedRiver(river, dir) {
  if (dir[1] === 0 && dir[0] === 1) return river.pts;
  let t = turnedRivers.get(river);
  if (t?.dir[0] !== dir[0] || t.dir[1] !== dir[1]) turnedRivers.set(river, (t = { dir, pts: river.pts.map(([x, y]) => turn(dir, x, y)) }));
  return t.pts;
}

function projectLngLat(ll) {
  const p = mapRef.project(ll);
  return [p.x, p.y];
}

function pointInBox(x, y, box, pad = 0) {
  return x >= box[0] - pad && x <= box[2] + pad && y >= box[1] - pad && y <= box[3] + pad;
}

// --- Offscreen-Sprites einmalig erzeugen ---
function makeOffscreen(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function bakeCloudTexture(cols, w, h, seed, eastHeavy) {
  const c = makeOffscreen(w, h);
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(w, h);
  const d = img.data;
  const cCore = cols.core || [36, 28, 25];
  const cMid = cols.mid || [66, 56, 48];
  const cEdge = cols.edge || [102, 90, 78];
  const pi2 = Math.PI * 2;

  for (let y = 0; y < h; y++) {
    const ny = (y + 0.5) / h;
    const dy = (ny - 0.5) * 2.0;
    for (let x = 0; x < w; x++) {
      const nx = (x + 0.5) / w;
      const cxBias = eastHeavy ? 0.56 : 0.50;
      const dx = (nx - cxBias) / 0.52;
      const r2 = dx * dx + dy * dy * 1.16;
      if (r2 >= 1.38) continue;

      const a1 = nx * pi2 * 2.2 + seed;
      const a2 = ny * pi2 * 2.4 + seed * 0.7;
      const n1 = 0.5 + 0.5 * Math.sin(a1 + 0.8 * Math.cos(a2)) * Math.cos(a2 - 0.6 * Math.sin(a1));
      const n2 = 0.5 + 0.5 * Math.sin(nx * pi2 * 4.7 - ny * pi2 * 3.1 + seed * 1.9);
      const n3 = 0.5 + 0.5 * Math.cos(nx * pi2 * 7.3 + ny * pi2 * 5.9 + seed * 2.8);
      const noise = 0.56 * n1 + 0.30 * n2 + 0.14 * n3;

      const edgeDist = Math.sqrt(Math.max(0, r2)) - (noise - 0.45) * 0.34;
      const env = smoothstep(1.0 - edgeDist);
      if (env <= 0.01) continue;

      const weight = eastHeavy ? 0.72 + 0.28 * smoothstep(nx) : 0.86 + 0.14 * smoothstep(1 - Math.abs(nx - 0.5) * 2);
      const dens = clamp(env * weight * (0.80 + 0.28 * noise), 0, 1);

      let r, gr, b;
      if (dens > 0.55) {
        const u = (dens - 0.55) / 0.45;
        r = cMid[0] + (cCore[0] - cMid[0]) * u;
        gr = cMid[1] + (cCore[1] - cMid[1]) * u;
        b = cMid[2] + (cCore[2] - cMid[2]) * u;
      } else {
        const u = dens / 0.55;
        r = cEdge[0] + (cMid[0] - cEdge[0]) * u;
        gr = cEdge[1] + (cMid[1] - cEdge[1]) * u;
        b = cEdge[2] + (cMid[2] - cEdge[2]) * u;
      }
      const idx = (y * w + x) * 4;
      d[idx] = r | 0;
      d[idx + 1] = gr | 0;
      d[idx + 2] = b | 0;
      d[idx + 3] = Math.round(255 * Math.pow(dens, 0.92));
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function bakeSnowSwirl(rgb, size = 72) {
  const c = makeOffscreen(size, size);
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(size, size);
  const d = img.data;
  const half = size * 0.5;
  const r0 = rgb[0] | 0;
  const g0 = rgb[1] | 0;
  const b0 = rgb[2] | 0;

  for (let y = 0; y < size; y++) {
    const dy = (y + 0.5 - half) / half;
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / half;
      const r = Math.hypot(dx, dy);
      if (r >= 1.0) continue;
      const ang = Math.atan2(dy, dx);
      const spiral = 0.5 + 0.5 * Math.sin(ang * 2.0 + r * 5.8);
      const wisp = 0.5 + 0.5 * Math.cos(dx * 5.2 - dy * 3.8);
      const env = smoothstep(1.0 - r);
      const dens = env * (0.48 + 0.34 * spiral + 0.18 * wisp);
      const idx = (y * size + x) * 4;
      d[idx] = r0;
      d[idx + 1] = g0;
      d[idx + 2] = b0;
      d[idx + 3] = Math.min(255, Math.round(225 * Math.pow(dens, 1.05)));
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function bakeSmokeWisp(size = 64) {
  const c = makeOffscreen(size, size);
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(size, size);
  const d = img.data;
  const half = size * 0.5;
  const lobes = [
    [-0.18, 0.16, 0.62, 0.85],
    [0.14, 0.02, 0.68, 1.00],
    [-0.04, -0.18, 0.58, 0.80],
    [0.26, -0.26, 0.48, 0.62],
  ];
  for (let y = 0; y < size; y++) {
    const dy = (y + 0.5 - half) / half;
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / half;
      let dens = 0;
      for (const [lx, ly, lr, lw] of lobes) {
        const r = Math.hypot(dx - lx, dy - ly) / lr;
        if (r < 1) {
          const v = lw * Math.pow(smoothstep(1 - r), 1.25);
          if (v > dens) dens = v;
        }
      }
      if (dens <= 0.02) continue;
      const warm = smoothstep(Math.max(0, (dy + 0.35) / 1.15)) * 0.65;
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(58 + 56 * warm);
      d[idx + 1] = Math.round(50 + 18 * warm);
      d[idx + 2] = Math.round(50 - 6 * warm);
      d[idx + 3] = Math.min(255, Math.round(185 * dens));
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function bakeRadialClearing(rgb, size = 128) {
  const c = makeOffscreen(size, size);
  const g = c.getContext("2d");
  if (!g) return c;
  const r = size * 0.5;
  const grad = g.createRadialGradient(r, r, r * 0.05, r, r, r);
  grad.addColorStop(0, rgba(rgb, 0.96));
  grad.addColorStop(0.45, rgba(rgb, 0.68));
  grad.addColorStop(0.78, rgba(rgb, 0.25));
  grad.addColorStop(1, rgba(rgb, 0));
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function bakeEyeSprite(w = 128, h = 84) {
  const c = makeOffscreen(w, h);
  const g = c.getContext("2d");
  if (!g) return c;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const rx = w * 0.34;
  const ry = h * 0.24;

  function traceAlmond(arx, ary, n = 40) {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2;
      const ct = Math.cos(t);
      const st = Math.sin(t);
      const xm = ct * arx;
      const ym = Math.sign(st) * Math.pow(Math.abs(st), 1.18) * ary * (1 - 0.18 * ct * ct);
      if (i === 0) g.moveTo(cx + xm, cy + ym);
      else g.lineTo(cx + xm, cy + ym);
    }
    g.closePath();
  }

  traceAlmond(rx * 1.10, ry * 1.18);
  g.fillStyle = "rgba(150, 22, 12, 0.94)";
  g.fill();

  traceAlmond(rx * 0.92, ry * 0.94);
  g.fillStyle = "rgba(214, 62, 18, 0.97)";
  g.fill();

  traceAlmond(rx * 0.64, ry * 0.68);
  g.fillStyle = "rgba(250, 128, 46, 0.99)";
  g.fill();

  // Spitz zulaufende Katzenpupille mit Goldsaum
  const slitH = ry * 0.90;
  const slitWGlow = Math.max(3.6, rx * 0.12);
  const slitWCore = Math.max(2.0, rx * 0.064);
  for (const [sw, col, hMul] of [
    [slitWGlow, "rgba(255, 176, 104, 0.85)", 1.05],
    [slitWCore, "rgba(18, 6, 8, 1.0)", 0.96],
  ]) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(cx, cy - slitH * hMul);
    g.lineTo(cx + sw, cy - slitH * 0.24);
    g.lineTo(cx + sw, cy + slitH * 0.24);
    g.lineTo(cx, cy + slitH * hMul);
    g.lineTo(cx - sw, cy + slitH * 0.24);
    g.lineTo(cx - sw, cy - slitH * 0.24);
    g.closePath();
    g.fill();
  }
  return c;
}

function bakeAtmosphereSprites(atm) {
  const msCols = (atm.mordor_shadow && atm.mordor_shadow.colors) || {};
  sprites.shadowMain = bakeCloudTexture(msCols, 96, 60, 0.4, true);
  sprites.shadowWisp = bakeCloudTexture(msCols, 80, 50, 2.7, true);

  const hdCols = (atm.helms_deep_storm && atm.helms_deep_storm.colors) || {};
  sprites.stormMain = bakeCloudTexture(hdCols, 96, 64, 2.4, false);
  sprites.stormWisp = bakeCloudTexture(hdCols, 76, 52, 5.1, false);

  const stCols = (atm.caradhras_storm && atm.caradhras_storm.colors) || {};
  sprites.snowSwirl = bakeSnowSwirl(stCols.veil || [244, 248, 255], 72);

  sprites.eyeFiligree = bakeEyeSprite(128, 84);
  sprites.smokeWisp = bakeSmokeWisp(64);

  const clCfg = atm.mordor_clearing || {};
  sprites.clearPapier = bakeRadialClearing(clCfg.color_papier || [232, 222, 198], 128);
  sprites.clearFarbe = bakeRadialClearing(clCfg.color_farbe || [196, 188, 164], 128);
}

// --- Weltdaten vorbereiten (Lng/Lat vorab berechnen) ---
function prepareWorld(world) {
  if (!world || worldRef === world) return;
  worldRef = world;

  const atm = world.atmosphere || {};
  bakeAtmosphereSprites(atm);

  // Deterministische Regentropfen für Sarumans Sturmregen
  const hdCfg = atm.helms_deep_storm || {};
  const rainCount = Math.max(24, Number(hdCfg.rain_count) || 64);
  const rainDrops = Array.from({ length: rainCount }, (_, i) => {
    const ang = (i * 2.3999632) % (Math.PI * 2);
    const rad = Math.sqrt((i + 0.5) / rainCount) * 0.92;
    return {
      u: Math.cos(ang) * rad,
      v: Math.sin(ang) * rad,
      spd: 1.45 + 0.85 * ((i * 0.6180339) % 1),
      ln: 0.72 + 0.58 * ((i * 0.37123) % 1),
      ph: (i * 0.4139) % 1,
    };
  });

  // Deterministische Schneeflocken für Caradhras
  const csCfg = atm.caradhras_storm || {};
  const flakeCount = Math.max(24, Number(csCfg.flake_count) || 56);
  const snowFlakes = Array.from({ length: flakeCount }, (_, i) => ({
    u: ((i * 0.61803398875) % 1) * 2 - 1,
    v: (((i * 0.38196601125 + 0.17) * 7.3) % 1) * 2 - 1,
    spd: 0.28 + 0.42 * ((i * 0.293) % 1),
    sz: i % 3 !== 0 ? 1.3 : 2.1,
    streak: i % 4 === 0,
    ph: i * 0.73,
  }));

  // 22 Glut-Funken für den Ausbruch des Schicksalsbergs
  const eruptSparks = Array.from({ length: 22 }, (_, i) => ({
    ang: ((-132 + ((i * 73) % 85)) * Math.PI) / 180,
    spd: 0.48 + 0.62 * ((i * 0.6180339) % 1),
    ph: (i * 0.371) % 1,
  }));

  const craterSparks = [
    { ux: -0.25, spd: 0.42, ph: 0.05 },
    { ux: 0.10, spd: 0.54, ph: 0.27 },
    { ux: -0.08, spd: 0.48, ph: 0.51 },
    { ux: 0.28, spd: 0.39, ph: 0.72 },
    { ux: 0.02, spd: 0.60, ph: 0.88 },
  ];

  // Leuchtfeuer-Gipfel vorbereiten
  const bCfg = atm.beacons || {};
  const beaconPeaks = (bCfg.peaks || []).map((pk, idx) => ({
    idx,
    id: pk.id || `beacon_${idx}`,
    name: pk.name || { de: "", en: "" },
    x: Number(pk.pos_1x[0]),
    y: Number(pk.pos_1x[1]),
    lngLat: dataToLngLat(pk.pos_1x[0], pk.pos_1x[1]),
  }));
  beaconStates = beaconPeaks.map(() => 0);

  // Auge-von-Barad-dûr-Momente vorbereiten
  const eyeCfg = atm.eye_of_sauron || {};
  const bdRaw = eyeCfg.barad_dur_1x || [4380.0, 1802.0];
  const baradCrown = [Number(bdRaw[0]), Number(bdRaw[1]) - BARAD_DUR_CROWN_DY];
  // Die Ablenkung: Während der Schlacht starrt das Auge auf das Schwarze Tor und nicht auf Frodo
  const gate = { id: "morannon", start_day: 182, end_day: 184.4, pos_1x: [4200, 1684] };
  const eyeMoments = [...(eyeCfg.moments || []), gate].map((m) => {
    const px = Number(m.pos_1x[0]);
    const py = Number(m.pos_1x[1]);
    const d0 = Number(m.start_day != null ? m.start_day : m.day || 0);
    const d1 = Number(m.end_day != null ? m.end_day : m.day != null ? m.day : d0);
    return {
      id: m.id || "",
      name: m.name || { de: "", en: "" },
      startDay: d0,
      endDay: d1,
      x: px,
      y: py,
      lngLat: dataToLngLat(px, py),
      triggersExtinction: Boolean(m.triggers_extinction),
    };
  });

  // Schicksalsberg vorbereiten
  const erCfg = atm.mount_doom_eruption || {};
  const erPos = erCfg.pos_1x || [4309.0, 1781.5];
  const erPosF = erCfg.pos_1x_farbe || erPos;

  // Mondschrift vorbereiten
  const msRaw = world.mondschrift || {};
  const mondEntries = (msRaw.entries || []).map((e, idx) => ({
    ...e,
    idx,
    lngLat: dataToLngLat(Number(e.x), Number(e.y)),
    startDay: Number(e.start_day != null ? e.start_day : e.day || 0),
    endDay: Number(e.end_day != null ? e.end_day : e.day || 0),
  }));

  // Makro-/Landschafts-/Detail-Labels sortiert nach Hierarchie vorbereiten
  const rawLabels = world.labels || [];
  const tier1Labels = [];
  const tier2Labels = [];
  const tier4Labels = [];
  for (const [index, lb] of rawLabels.entries()) {
    const rec = {
      ...lb,
      index,
      x: Number(lb.x),
      y: Number(lb.y),
      lngLat: dataToLngLat(Number(lb.x), Number(lb.y)),
      minZoom: lb.min_zoom != null ? Number(lb.min_zoom) : 0,
      maxZoom: lb.max_zoom != null ? Number(lb.max_zoom) : 99,
      angle: lb.angle != null ? Number(lb.angle) : 0,
      curve: lb.curve != null ? Number(lb.curve) : 0,
      tracking: lb.tracking != null ? Number(lb.tracking) : 0,
      size: lb.size != null ? Number(lb.size) : 14,
    };
    if (lb.typ === "reich" || lb.typ === "meer") {
      tier1Labels.push(rec);
    } else if (lb.typ === "region" || lb.typ === "wald" || lb.typ === "gebirge") {
      tier2Labels.push(rec);
    } else {
      // subregion, fluss, tal, notiz
      tier4Labels.push(rec);
    }
  }
  // Größere Labels innerhalb derselben Stufe zuerst platzieren
  tier1Labels.sort((a, b) => b.size - a.size);
  tier2Labels.sort((a, b) => b.size - a.size);
  tier4Labels.sort((a, b) => {
    const rank = (t) => (t === "subregion" ? 0 : t === "fluss" ? 1 : t === "tal" ? 2 : 3);
    const dr = rank(a.typ) - rank(b.typ);
    return dr !== 0 ? dr : b.size - a.size;
  });

  // Städte vorbereiten (KEINE Icons — nur Typografie!)
  const rawCities = world.cities || [];
  const majorCities = [];
  const tier12Cities = [];
  const tier3Cities = [];
  for (const c of rawCities) {
    const nameDe = c.name_de || c.de || "";
    const nameEn = c.name_en || c.en || nameDe;
    const rec = {
      ...c,
      nameDe,
      nameEn,
      x: Number(c.x),
      y: Number(c.y),
      lngLat: dataToLngLat(Number(c.x), Number(c.y)),
      tier: Number(c.tier != null ? c.tier : 2),
      size: Number(c.size != null ? c.size : 1),
      labelPos: c.label_pos || "bottom",
      vanishAfterFall: Boolean(c.vanish_after_fall),
      isMajor: OVERVIEW_1X_CITIES.has(nameDe),
    };
    if (rec.isMajor) majorCities.push(rec);
    else if (rec.tier <= 2) tier12Cities.push(rec);
    else tier3Cities.push(rec);
  }
  // Wichtigere / höhere Tier-Städte zuerst
  tier12Cities.sort((a, b) => a.tier - b.tier || b.size - a.size);
  tier3Cities.sort((a, b) => b.size - a.size);

  prepared = {
    atm,
    bCfg,
    beaconPeaks,
    hdCfg,
    rainDrops,
    msCfg: atm.mordor_shadow || {},
    clCfg: atm.mordor_clearing || {},
    csCfg,
    csLngLat: dataToLngLat(
      Number((csCfg.pos_1x && csCfg.pos_1x[0]) || 3659),
      Number((csCfg.pos_1x && csCfg.pos_1x[1]) || 1258)
    ),
    snowFlakes,
    eyeCfg,
    baradCrown,
    baradCrownLngLat: dataToLngLat(baradCrown[0], baradCrown[1]),
    eyeMoments,
    erCfg,
    erLngLat: dataToLngLat(Number(erPos[0]), Number(erPos[1])),
    erLngLatFarbe: dataToLngLat(Number(erPosF[0]), Number(erPosF[1])),
    eruptSparks,
    craterSparks,
    mondMinZoom: Number(msRaw.min_zoom != null ? msRaw.min_zoom : 2.0),
    mondEntries,
    tier1Labels,
    tier2Labels,
    tier4Labels,
    majorCities,
    tier12Cities,
    tier3Cities,
    stilSchrift: (world.stil && world.stil.schrift_stufen) || {},
  };

  // Sofortiger initialer Zustandsabgleich (sprungsicher)
  lastMinute = null;
  updateAtmosphereState(getEffectiveMinute(), getEffectiveDay(), Boolean(appState.playing), true, wallSec());
}

// --- Moria-Kammernamen einmalig per fetch() laden ---
function computeFeatureCenterLngLat(geom) {
  if (!geom || !geom.coordinates) return null;
  if (geom.type === "Point") {
    return [geom.coordinates[0], geom.coordinates[1]];
  }
  if (geom.type === "LineString") {
    const pts = geom.coordinates;
    if (!pts.length) return null;
    const mid = pts[Math.floor(pts.length / 2)];
    return [mid[0], mid[1]];
  }
  let ring = null;
  if (geom.type === "Polygon" && geom.coordinates[0]) {
    ring = geom.coordinates[0];
  } else if (geom.type === "MultiPolygon" && geom.coordinates[0] && geom.coordinates[0][0]) {
    // Größten Außenring wählen
    let bestLen = 0;
    for (const poly of geom.coordinates) {
      if (poly[0] && poly[0].length > bestLen) {
        bestLen = poly[0].length;
        ring = poly[0];
      }
    }
  }
  if (!ring || !ring.length) return null;
  let sx = 0;
  let sy = 0;
  const n = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
    ? ring.length - 1
    : ring.length;
  for (let i = 0; i < n; i++) {
    sx += ring[i][0];
    sy += ring[i][1];
  }
  return [sx / Math.max(1, n), sy / Math.max(1, n)];
}

function estimatePolygonAreaSq(geom) {
  const ring = geom.type === "Polygon"
    ? geom.coordinates[0]
    : geom.type === "MultiPolygon" && geom.coordinates[0]
      ? geom.coordinates[0][0]
      : null;
  if (!ring || ring.length < 3) return 0;
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(area) * 0.5;
}

function ensureMoriaLoaded() {
  if (moriaFetched || moriaLoading) return;
  moriaLoading = true;
  fetch(MORIA_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((geo) => {
      const byKey = new Map();
      const features = (geo && geo.features) || [];
      for (const f of features) {
        const p = f.properties || {};
        const nameDe = (p.name_de || "").trim();
        const nameEn = (p.name_en || nameDe).trim();
        if (!nameDe && !nameEn) continue;
        // Tore sind schon als Orte beschriftet, Gänge heißen wie die Hallen, zu denen sie führen
        if (p.kind === "passage" || p.kind === "gate" || /_(west|east)_hall$/.test(p.title_key || "")) continue;
        const ll = computeFeatureCenterLngLat(f.geometry);
        if (!ll) continue;
        const prio = Number(p.prio) === 1 ? 1 : 2;
        const minZoomK = Number.isFinite(p.min_zoom_k)
          ? Number(p.min_zoom_k)
          : prio === 1 ? 3.0 : 4.2;
        const area = estimatePolygonAreaSq(f.geometry);
        const key = `${p.title_key || nameDe}`;
        const prev = byKey.get(key);
        if (!prev || area > prev.area || (area === prev.area && prio < prev.prio)) {
          byKey.set(key, {
            key,
            kind: p.kind || "hall",
            nameDe,
            nameEn,
            prio,
            minZoomK,
            lngLat: ll,
            area,
          });
        }
      }
      moriaLabels = [...byKey.values()].sort((a, b) => a.prio - b.prio || b.area - a.area);
      moriaFetched = true;
      moriaLoading = false;
      requestDraw();
    })
    .catch((err) => {
      moriaLoading = false;
      console.info("[OverlayFx] moria_halls.geojson nicht geladen:", err && err.message ? err.message : err);
    });
}

// --- Zustands-Updates für zeitabhängige Effekte (sprungsicher) ---
function updateAtmosphereState(minute, day, playing, forcedJump, now) {
  if (!prepared) return;

  let isJump = false;
  if (lastMinute === null || forcedJump) {
    isJump = true;
  } else {
    const dmin = minute - lastMinute;
    const dtWall = Math.max(0, now - (lastWall != null ? lastWall : now));
    isJump = Boolean(
      dmin < -0.02 ||
      (!playing && Math.abs(dmin) > 1e-4) ||
      dmin > Math.max(4.0, dtWall * 35.0 + 1.5)
    );
  }

  updateBeaconsState(minute, day, isJump, now);
  updateEyeState(day, playing, isJump, now);
  updateEruptionState(day, playing, isJump, now);

  lastMinute = minute;
  lastDay = day;
  lastWall = now;
}

/**
 * Spätestens nach so vielen Filmminuten brennt das letzte Feuer, auch im schnellen Lauf. Danach bricht Rohan auf (MUSTER in film_times.js).
 */
const CHAIN_MINUTES = 4.4;
/** Sekunden seit dem ersten Feuer. */
function chainElapsed(now) {
  const lit = Number(prepared.bCfg?.film_minute ?? 532), dur = Math.max(0.5, Number(prepared.bCfg?.chain_duration_s || 5.5));
  return Math.max(0, now - beaconChainStart, (((Number(appState.minute) || 0) - lit) / CHAIN_MINUTES) * dur);
}

/** Wie weit die Kette gerade gelaufen ist: 0 beim ersten Gipfel, 1 beim letzten, null ohne laufende Kette. */
export function beaconProgress(now = wallSec()) {
  if (beaconChainStart === null || !prepared) return null;
  return Math.min(1, Math.max(0, chainElapsed(now) / Math.max(0.5, Number(prepared.bCfg?.chain_duration_s || 5.5))));
}

function updateBeaconsState(minute, day, isJump, now) {
  const bCfg = prepared.bCfg;
  const n = prepared.beaconPeaks.length;
  if (!n) return;
  const igniteMin = Number(bCfg.film_minute != null ? bCfg.film_minute : 532.0);
  const endDay = Number(bCfg.end_day != null ? bCfg.end_day : 175.0);
  const chainDur = Math.max(0.5, Number(bCfg.chain_duration_s || 5.5));
  const flareDur = Math.max(0.15, Number(bCfg.flare_duration_s || 0.9));

  if (minute < igniteMin || day > endDay + 0.05) {
    beaconChainStart = null;
    for (let i = 0; i < n; i++) beaconStates[i] = 0;
    return;
  }

  if (isJump) {
    beaconChainStart = null;
    for (let i = 0; i < n; i++) beaconStates[i] = 1;
    return;
  }

  if (lastMinute !== null && lastMinute < igniteMin && minute >= igniteMin) {
    beaconChainStart = now;
  }

  if (beaconChainStart === null) {
    for (let i = 0; i < n; i++) beaconStates[i] = 1;
    return;
  }

  const elapsed = chainElapsed(now);
  const step = chainDur / Math.max(1, n - 1);
  let allSettled = true;
  for (let i = 0; i < n; i++) {
    const ti = i * step;
    if (elapsed < ti) {
      beaconStates[i] = 0;
      allSettled = false;
    } else {
      const age = elapsed - ti;
      if (age < flareDur) {
        const u = age / flareDur;
        beaconStates[i] = 1 + Math.sin(u * Math.PI) * 0.85;
        allSettled = false;
      } else {
        beaconStates[i] = 1;
      }
    }
  }
  if (allSettled && elapsed > chainDur + flareDur + 0.25) {
    beaconChainStart = null;
  }
}

/** Dauer der großen Feuer in echten Sekunden. Sie hängt nicht am Tempo des Films, sonst zuckt das Feuer im Zeitraffer. */
const SLOW = Object.freeze({ eye: 7, doomEye: 6, fall: 7, eruption: 16 });
/** Glut von dunkel nach heiß: Blutrot, Rot, Orangerot, Orange. Gelb kommt nicht vor. */
const EMBER = [[74, 10, 10], [136, 20, 12], [196, 42, 16], [232, 88, 28], [255, 142, 62]];
const emberAt = (t) => {
  const u = clamp(t, 0, 1) * (EMBER.length - 1), i = Math.min(EMBER.length - 2, Math.floor(u));
  return EMBER[i].map((v, k) => v + (EMBER[i + 1][k] - v) * (u - i));
};
/** Ruhiges Atmen zwischen -1 und 1 aus zwei langen Schwingungen (rund 8 und 13 Sekunden). */
const breathe = (now, ph = 0) => 0.62 * Math.sin(now * 0.78 + ph) + 0.38 * Math.sin(now * 0.47 + ph * 1.9);

function updateEyeState(day, playing, isJump, now) {
  const eCfg = prepared.eyeCfg;
  const moments = prepared.eyeMoments;
  if (!moments.length) {
    eyeActiveState = null;
    return;
  }

  const fallDay = Number(eCfg.fall_day != null ? eCfg.fall_day : 185.0);
  const pulseDur = SLOW.eye;
  const doomPulseDur = SLOW.doomEye;
  const extDur = SLOW.fall;
  const winPre = Number(eCfg.timeline_window_before != null ? eCfg.timeline_window_before : 0.16);
  const winPost = Number(eCfg.timeline_window_after != null ? eCfg.timeline_window_after : 0.28);
  const extOff0 = Number(eCfg.extinction_window_start_offset != null ? eCfg.extinction_window_start_offset : 0.85);
  const extOff1 = Number(eCfg.extinction_window_end_offset != null ? eCfg.extinction_window_end_offset : 1.35);

  if (day < fallDay - winPre) {
    eyeExtDone = false;
    eyeExtStart = null;
  }

  if (isJump || !playing) {
    if (isJump) {
      eyeRtMoment = null;
      eyeRtStart = null;
      eyeExtStart = null;
    }
    if (day > fallDay + extOff1) {
      eyeExtDone = true;
      eyeActiveState = null;
      return;
    }
    if (day >= fallDay + extOff0 && day <= fallDay + extOff1) {
      const u = clamp((day - (fallDay + extOff0)) / Math.max(0.05, extOff1 - extOff0), 0, 1);
      eyeActiveState = { kind: "extinction", u };
      return;
    }
    for (const m of moments) {
      const hi = m.triggersExtinction ? fallDay + extOff0 : m.endDay + winPost;
      if (day >= m.startDay - winPre && day <= hi) {
        eyeActiveState = { kind: "pulse", moment: m, env: 1.0 };
        return;
      }
    }
    eyeActiveState = null;
    return;
  }

  // Kontinuierliches Abspielen: Momente beim Überschreiten auslösen
  const prevDay = lastDay != null ? lastDay : day;
  if (!eyeExtDone) {
    for (const m of moments) {
      if (prevDay < m.startDay && day >= m.startDay) {
        eyeRtMoment = m;
        eyeRtStart = now;
        eyeRtDur = m.triggersExtinction ? doomPulseDur : pulseDur;
        break;
      }
    }
  }

  if (eyeRtMoment && eyeRtStart != null) {
    const age = Math.max(0, now - eyeRtStart);
    if (age <= eyeRtDur) {
      const u = age / eyeRtDur;
      const env = Math.min(1, u / 0.14) * Math.min(1, (1 - u) / 0.22);
      eyeActiveState = { kind: "pulse", moment: eyeRtMoment, env: Math.max(0.15, env) };
      return;
    }
    const wasDoom = eyeRtMoment.triggersExtinction;
    eyeRtMoment = null;
    eyeRtStart = null;
    if (wasDoom && !eyeExtDone) {
      eyeExtStart = now;
    }
  }

  if (eyeExtStart != null && !eyeExtDone) {
    const ageE = Math.max(0, now - eyeExtStart);
    if (ageE <= extDur) {
      eyeActiveState = { kind: "extinction", u: ageE / extDur };
      return;
    }
    eyeExtStart = null;
    eyeExtDone = true;
    eyeActiveState = null;
    return;
  }

  if (eyeExtDone || day > fallDay + extOff1) {
    eyeExtDone = true;
    eyeActiveState = null;
    return;
  }

  eyeActiveState = null;
}

function updateEruptionState(day, playing, isJump, now) {
  const cfg = prepared.erCfg;
  if (!cfg || cfg.day == null) {
    eruptStrength = 0;
    return;
  }
  const dEv = Number(cfg.day);
  const dur = SLOW.eruption;
  const w0 = dEv + Number(cfg.window_start_offset != null ? cfg.window_start_offset : -0.08);
  const w1 = dEv + Number(cfg.window_end_offset != null ? cfg.window_end_offset : 0.85);

  if (day < w0) {
    eruptDone = false;
    eruptRtStart = null;
    eruptStrength = 0;
    return;
  }

  if (isJump || !playing) {
    if (isJump) eruptRtStart = null;
    if (day >= w0 && day <= w1) {
      eruptStrength = 1.0;
    } else {
      eruptDone = true;
      eruptStrength = 0;
    }
    return;
  }

  const prevDay = lastDay != null ? lastDay : day;
  if (!eruptDone && prevDay < dEv && day >= dEv) {
    eruptRtStart = now;
  }

  if (eruptRtStart != null) {
    const age = Math.max(0, now - eruptRtStart);
    if (age <= dur) {
      const u = age / dur;
      const env = Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.30);
      eruptStrength = Math.max(0.15, env);
      return;
    }
    eruptRtStart = null;
    eruptDone = true;
  }
  eruptStrength = 0;
}

// --- Atmosphären-Zustandsabfragen ---
function helmsDeepStormState(day) {
  const cfg = prepared && prepared.hdCfg;
  if (!cfg || cfg.start_day == null) return [0, 0];
  const d0 = Number(cfg.start_day);
  const da = Number(cfg.arrive_day);
  const de = Number(cfg.end_day);
  const fs = Math.max(0.12, Number(cfg.fade_span_days || 0.4));
  if (day < d0 || day > de + fs) return [0, 0];
  if (day <= da) {
    const u = smoothstep((day - d0) / Math.max(0.1, da - d0));
    const a = 0.25 + 0.75 * smoothstep((day - d0) / Math.max(0.1, (da - d0) * 0.55));
    return [u, Math.min(1, a)];
  }
  if (day <= de) return [1, 1];
  return [1, Math.max(0, 1 - smoothstep((day - de) / fs))];
}

function mordorShadowState(day) {
  const cfg = prepared && prepared.msCfg;
  if (!cfg || cfg.start_day == null) return [0, 0];
  const d0 = Number(cfg.start_day);
  const dp = Number(cfg.peak_day);
  const de = Number(cfg.end_day);
  const rec = Math.max(0.25, Number(cfg.recede_span_days || 0.95));
  if (day < d0 || day >= de + rec) return [0, 0];
  if (day <= dp) {
    const u = (day - d0) / Math.max(0.1, dp - d0);
    return [0.22 + 0.78 * smoothstep(u), 0.48 + 0.52 * smoothstep(Math.min(1, u * 1.4))];
  }
  if (day <= de) return [1, 1];
  const r = (day - de) / rec;
  return [Math.max(0, 1 - smoothstep(r) * 0.88), Math.max(0, 1 - smoothstep(r))];
}

function caradhrasStormIntensity(day) {
  const cfg = prepared && prepared.csCfg;
  if (!cfg || cfg.start_day == null) return 0;
  const d0 = Number(cfg.start_day);
  const d1 = Number(cfg.end_day) + Number(cfg.end_exclusive_margin != null ? cfg.end_exclusive_margin : 1.0);
  if (day < d0 || day >= d1) return 0;
  const span = Math.max(0.2, d1 - d0);
  const rampIn = day < d0 + 0.18 ? smoothstep((day - d0) / Math.min(0.18, span * 0.2)) : 1;
  const rampOut = day > d1 - 0.22 ? smoothstep((d1 - day) / Math.min(0.22, span * 0.22)) : 1;
  return clamp(rampIn * rampOut, 0.35, 1);
}

function nowMs() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

/** Leuchtfeuer auf dem Schirm: Auf der gedrehten Karte steht es weiter über dem Fuß seines Berges. */
function beaconSpot(i) {
  const { lngLat } = prepared.beaconPeaks[i], foot = (mapRef.getBearing() || mapRef.getPitch()) && appState.hiresStats?.summits?.[i];
  if (!foot) return projectLngLat(lngLat);
  const unit = cssPxPerDataUnit(mapRef.getZoom()), [x, y] = lngLatToData(...lngLat), [fx, fy] = projectLngLat(dataToLngLat(...foot));
  return [fx + (x - foot[0]) * unit, fy + (y - foot[1]) * unit];
}

function isLngLatInView(ll, padPx = 90) {
  if (!mapRef || !ll || viewW <= 0 || viewH <= 0) return false;
  const [sx, sy] = projectLngLat(ll);
  return sx >= -padPx && sx <= viewW + padPx && sy >= -padPx && sy <= viewH + padPx;
}

function isDataBoxInView(box1x, padPx = 50) {
  if (!mapRef || !box1x || viewW <= 0 || viewH <= 0) return false;
  const [sx0, sy0, sx1, sy1] = boxOnScreen(box1x);
  const x0 = Math.min(sx0, sx1);
  const x1 = Math.max(sx0, sx1);
  const y0 = Math.min(sy0, sy1);
  const y1 = Math.max(sy0, sy1);
  return x1 >= -padPx && x0 <= viewW + padPx && y1 >= -padPx && y0 <= viewH + padPx;
}

function hasVisibleMondschrift(day, kZoom) {
  if (!prepared || kZoom < prepared.mondMinZoom - 0.05) return false;
  for (const e of prepared.mondEntries) {
    if (day >= e.startDay && day <= e.endDay && isLngLatInView(e.lngLat, 110)) return true;
  }
  return false;
}

const SIGNS = new Map(Object.entries(SITES).filter(([, s]) => s.signs).map(([name, s]) => [s.signs.entry, { name, foot0: s.at, ...s.signs }]));
/** Mondschrift auf einem Körper (solid_sites.js): Mitte und Größe auf dem Bildschirm, x-Achse der Wand. null: kein Körper oder die Wand schaut weg. */
function signOnBody(e, sizeOf) {
  const s = appState.relief && SIGNS.get(e.id);
  if (!s) return { at: projectLngLat(e.lngLat), sz: sizeOf(0), axis: [1, 0] };
  const zoom = mapRef.getZoom(), px = cssPxPerDataUnit(zoom), dir = dirOf(mapRef.getBearing()), grow = growAt(growOf(s.name, 2 * s.reach, s.top), zoom);
  if (turn(dir, Math.cos(s.face), Math.sin(s.face))[1] < 0.2) return null;
  const [x, y] = projectLngLat(dataToLngLat(s.foot0[0] + (s.at[0] - s.foot0[0]) * grow, s.foot0[1] + (s.at[1] - s.foot0[1]) * grow)), sz = sizeOf((s.tall * grow * px) / 0.62);
  return { at: [x, y - (grow > 1.05 ? s.farFoot : s.foot) * grow * px - sz * 0.34], sz, axis: turn(dir, Math.sin(s.face), -Math.cos(s.face)) };
}

/**
 * Liefert das minimale Animations-Intervall in ms:
 *   0  -> keine Animation nötig (RAF stoppt komplett, 0% Idle-Last)
 *   16 -> volle Framerate (~60 FPS) für Playback oder aktive Kurz-Animationen
 *   36 -> sanfte ~28 FPS Drosselung für ruhige Hintergrund-Atmosphäre bei Pause (akkuschonend!)
 */
function getAnimationIntervalMs(day, minute, kZoom) {
  if (appState.playing) return 16;
  if (!prepared || !getLayerVisible("atmosphere")) return 0;

  // Kurzzeitige Haupt-Effekte (volle Geschmeidigkeit)
  if (beaconChainStart !== null) return 16;
  if (eruptStrength > 0.01) {
    const erLl = getEffectiveStyle() === "papier" ? prepared.erLngLat : prepared.erLngLatFarbe;
    if (isLngLatInView(erLl, 140)) return 16;
  }
  if (eyeActiveState !== null) {
    if (isLngLatInView(prepared.baradCrownLngLat, 140)) return 16;
    if (eyeActiveState.moment && isLngLatInView(eyeActiveState.moment.lngLat, 120)) return 16;
    return 36;
  }

  // Ruhige / dauerhafte Hintergrund-Atmosphäre bei Pause -> nur wenn im Viewport sichtbar, sanft gedrosselt!
  const [hdReach, hdAlpha] = helmsDeepStormState(day);
  if (hdAlpha > 0.01) {
    const bs = prepared.hdCfg.bbox_1x_start || [3485, 1495, 3578, 1578];
    const bp = prepared.hdCfg.bbox_1x_peak || [3455, 1565, 3695, 1735];
    const box = [0, 1, 2, 3].map((i) => bs[i] + (bp[i] - bs[i]) * hdReach);
    if (isDataBoxInView(box, 60)) return 36;
  }

  const [msReach, msAlpha] = mordorShadowState(day);
  if (msAlpha > 0.01) {
    const bs = prepared.msCfg.bbox_1x_start || [4210, 1710, 4490, 1940];
    const bp = prepared.msCfg.bbox_1x_peak || [3480, 1520, 4690, 2210];
    const box = [0, 1, 2, 3].map((i) => bs[i] + (bp[i] - bs[i]) * msReach);
    if (isDataBoxInView(box, 60)) return 36;
  }

  if (caradhrasStormIntensity(day) > 0.01 && isLngLatInView(prepared.csLngLat, 140)) {
    return 36;
  }

  for (let i = 0; i < beaconStates.length; i++) {
    if (beaconStates[i] > 0.02 && isLngLatInView(prepared.beaconPeaks[i].lngLat, 80)) {
      return 36;
    }
  }

  // Permanenter Schicksalsberg-Rauch (day <= 185.85): NUR animieren, wenn im Viewport!
  const dErEnd = Number(prepared.erCfg.day != null ? prepared.erCfg.day : 185) +
    Number(prepared.erCfg.window_end_offset != null ? prepared.erCfg.window_end_offset : 0.85);
  if (day <= dErEnd) {
    const erLl = getEffectiveStyle() === "papier" ? prepared.erLngLat : prepared.erLngLatFarbe;
    if (isLngLatInView(erLl, 140)) return 36;
  }

  if (hasVisibleMondschrift(day, kZoom)) return 36;

  return 0;
}

function syncAnimLoop() {
  const intervalMs = mapRef
    ? getAnimationIntervalMs(getEffectiveDay(), getEffectiveMinute(), getCurrentKZoom())
    : 0;
  if (intervalMs > 0 && !animActive) {
    animActive = true;
    const tick = () => {
      if (!animActive) return;
      const curInterval = mapRef
        ? getAnimationIntervalMs(getEffectiveDay(), getEffectiveMinute(), getCurrentKZoom())
        : 0;
      if (curInterval <= 0) {
        animActive = false;
        rafId = null;
        return;
      }
      const ts = nowMs();
      if (ts - lastAnimDrawMs >= curInterval - 1 && ts - lastRenderMs >= curInterval - 2 && !(mapRef._frameRequest && ts - lastRenderMs < 60)) { // zeichnet gleich die Karte, zeichnet sie die Effekte mit
        lastAnimDrawMs = ts;
        drawFrame();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  } else if (intervalMs <= 0 && animActive) {
    animActive = false;
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
}

// --- Zeichnen: Atmosphären-Effekte (unter den Labels) ---
function drawTexturedCloud(sprite, box1x, alpha) {
  if (!sprite || alpha <= 0.005) return;
  const [sx0, sy0, sx1, sy1] = boxOnScreen(box1x);
  const x = Math.min(sx0, sx1);
  const y = Math.min(sy0, sy1);
  const w = Math.abs(sx1 - sx0);
  const h = Math.abs(sy1 - sy0);
  if (w < 2 || h < 2 || x + w < -40 || x > viewW + 40 || y + h < -40 || y > viewH + 40) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.drawImage(sprite, x, y, w, h);
  ctx.restore();
}

function drawRadialGlow(sx, sy, r, rgbInner, alphaInner, rgbMid, alphaMid, rgbOuter) {
  if (r < 1) return;
  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
  g.addColorStop(0, rgba(rgbInner, alphaInner));
  g.addColorStop(0.45, rgba(rgbMid, alphaMid));
  g.addColorStop(1, rgba(rgbOuter || rgbMid, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawAtmosphereLayer(day, minute, kZoom, style, now) {
  if (!getLayerVisible("atmosphere") || !prepared) return;
  const pxPerData = getPxPerData();

  // 1. Aufklaren über Mordor (warm-goldenes Aufhellen ab Tag 185.85)
  const clCfg = prepared.clCfg;
  if (clCfg && clCfg.start_day != null) {
    const d0 = Number(clCfg.start_day) + Number(clCfg.fade_start_offset != null ? clCfg.fade_start_offset : 0.85);
    if (day >= d0) {
      const span = Math.max(0.2, Number(clCfg.fade_span_days || 0.9));
      const fac = smoothstep((day - d0) / span);
      if (fac > 0.01) {
        const baseA = style === "farbe"
          ? Number(clCfg.max_alpha_farbe || 86) / 255
          : style === "nacht"
            ? 0.22
            : Number(clCfg.max_alpha_papier || 78) / 255;
        const box = clCfg.bbox_1x || [4130, 1650, 4880, 2150];
        const spr = style === "farbe" ? sprites.clearFarbe : sprites.clearPapier;
        ctx.save();
        if (style === "nacht") ctx.globalCompositeOperation = "screen";
        drawTexturedCloud(spr, box, baseA * fac);
        ctx.restore();
      }
    }
  }

  // 2. Sarumans dunkler Sturmregen (Isengart -> Helms Klamm)
  const [hdReach, hdAlpha] = helmsDeepStormState(day);
  if (hdAlpha > 0.01) {
    const cfg = prepared.hdCfg;
    const bs = cfg.bbox_1x_start || [3485, 1495, 3578, 1578];
    const bp = cfg.bbox_1x_peak || [3455, 1565, 3695, 1735];
    const box = [0, 1, 2, 3].map((i) => bs[i] + (bp[i] - bs[i]) * hdReach);
    const maxA = (style === "nacht"
      ? Number(cfg.max_alpha_nacht || 124)
      : style === "farbe"
        ? Number(cfg.max_alpha_farbe || 166)
        : Number(cfg.max_alpha_papier || 152)) / 255;
    const driftSpd = Number(cfg.drift_px_per_sec || 7.0);
    const dx = Math.sin(now * 0.34) * driftSpd * 1.15;
    const dy = Math.cos(now * 0.27) * driftSpd * 0.85;
    drawTexturedCloud(sprites.stormMain, [box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy], maxA * hdAlpha);

    const dx2 = Math.cos(now * 0.45 + 0.9) * driftSpd * 1.65;
    const dy2 = Math.sin(now * 0.38 + 0.4) * driftSpd * 1.10;
    drawTexturedCloud(
      sprites.stormWisp,
      [box[0] + 14 + dx2, box[1] + 10 + dy2, box[2] - 12 + dx2, box[3] - 10 + dy2],
      maxA * 0.56 * hdAlpha
    );

    // Schräger animierter Regen + dezentes Wetterleuchten
    const [sx0, sy0] = projectData(box[0], box[1]);
    const [sx1, sy1] = projectData(box[2], box[3]);
    const cx = (sx0 + sx1) * 0.5;
    const cy = (sy0 + sy1) * 0.5;
    const rx = Math.abs(sx1 - sx0) * 0.44;
    const ry = Math.abs(sy1 - sy0) * 0.44;
    if (cx + rx > -24 && cx - rx < viewW + 24 && cy + ry > -24 && cy - ry < viewH + 24 && rx > 6 && ry > 6) {
      const hc = cfg.colors || {};
      const cyc = (now * 0.23) % 1;
      if (hdReach > 0.72 && cyc < 0.032) {
        const pulse = Math.sin((cyc / 0.032) * Math.PI);
        const seed = Math.floor(now * 0.23);
        const fx = cx + Math.sin(seed * 3.7) * rx * 0.25;
        const fy = cy + Math.cos(seed * 2.9) * ry * 0.20;
        const rFl = Math.max(18, Math.min(rx, ry) * 0.95);
        const flCol = hc.flash || [196, 214, 240];
        drawRadialGlow(fx, fy, rFl, flCol, 0.42 * pulse * hdAlpha, flCol, 0.16 * pulse * hdAlpha);
      }

      const cRain = style === "nacht" ? (hc.rain_light || [188, 204, 224]) : (hc.rain_dark || [54, 66, 86]);
      const cHi = hc.rain_light || [188, 204, 224];
      const baseLen = clamp(5.5 + kZoom * 3.8, 5, 19);
      const rainBaseA = (style === "nacht" ? 0.62 : 0.56) * hdAlpha;
      const drops = prepared.rainDrops;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = kZoom >= 2.2 ? 1.25 : 1.05;
      for (let i = 0; i < drops.length; i++) {
        const rd = drops[i];
        const fall = (now * rd.spd + rd.ph) % 1;
        const pu = rd.u + (fall - 0.5) * 0.24;
        const pv = rd.v + (fall - 0.5) * 0.68;
        const r2 = pu * pu + pv * pv;
        if (r2 > 0.98) continue;
        const edge = 1 - r2;
        const x = cx + pu * rx;
        const y = cy + pv * ry;
        const ln = baseLen * rd.ln * (0.65 + 0.35 * edge);
        const a = rainBaseA * (0.45 + 0.55 * edge);
        ctx.strokeStyle = rgba(i % 4 === 0 && style !== "nacht" ? cHi : cRain, a);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 0.34 * ln, y + 0.94 * ln);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 3. Der Schatten aus Mordor (Tag 170..175, Abklingen 0.95 Tage)
  const [msReach, msAlpha] = mordorShadowState(day);
  if (msAlpha > 0.01) {
    const cfg = prepared.msCfg;
    const bs = cfg.bbox_1x_start || [4210, 1710, 4490, 1940];
    const bp = cfg.bbox_1x_peak || [3480, 1520, 4690, 2210];
    const box = [0, 1, 2, 3].map((i) => bs[i] + (bp[i] - bs[i]) * msReach);
    const maxA = (style === "farbe"
      ? Number(cfg.max_alpha_farbe || 162)
      : style === "nacht"
        ? 148
        : Number(cfg.max_alpha_papier || 148)) / 255;
    const driftSpd = Number(cfg.drift_px_per_sec || 8.5);
    const dx = Math.sin(now * 0.22) * driftSpd * 1.4;
    const dy = Math.cos(now * 0.17) * driftSpd * 0.65;
    drawTexturedCloud(sprites.shadowMain, [box[0] - dx, box[1] + dy, box[2] - dx, box[3] + dy], maxA * msAlpha);

    const dx2 = Math.cos(now * 0.31 + 1.2) * driftSpd * 2.1;
    const dy2 = Math.sin(now * 0.24 + 0.5) * driftSpd * 1.1;
    drawTexturedCloud(
      sprites.shadowWisp,
      [box[0] + 35 - dx2, box[1] + 22 + dy2, box[2] - 25 - dx2, box[3] - 28 + dy2],
      maxA * 0.48 * msAlpha
    );
  }

  // 4. Schneesturm am Caradhras (Tag 110..112)
  const csInten = caradhrasStormIntensity(day);
  if (csInten > 0.01) {
    const cfg = prepared.csCfg;
    const [sx, sy] = projectLngLat(prepared.csLngLat);
    const rData = Number(cfg.radius_1x || 64);
    const screenR = rData * pxPerData;
    const detailZoom = Number(cfg.detail_zoom || 1.5);
    const drawR = kZoom < detailZoom ? Math.max(15, screenR * 0.95) : Math.max(24, screenR * 1.15);

    if (sx > -drawR - 20 && sx < viewW + drawR + 20 && sy > -drawR - 20 && sy < viewH + drawR + 20) {
      const stCols = cfg.colors || {};
      const cFlake = stCols.flake || [255, 255, 255];
      const cStreak = stCols.streak || [216, 232, 248];
      const cSwirl = stCols.swirl || [236, 244, 255];

      if (kZoom < detailZoom) {
        const sz = Math.max(26, drawR * 2.0);
        ctx.save();
        ctx.globalAlpha = 0.65 * csInten;
        ctx.drawImage(sprites.snowSwirl, sx - sz * 0.5 + Math.cos(now * 1.1) * 1.8, sy - sz * 0.5 + Math.sin(now * 0.9) * 1.2, sz, sz);
        ctx.globalAlpha = 0.85 * csInten;
        ctx.strokeStyle = rgba(cSwirl, 0.92);
        ctx.lineWidth = 1.25;
        ctx.lineCap = "round";
        const arcR = Math.max(7, drawR * 0.58);
        const rot = (now * 1.25) % (Math.PI * 2);
        for (let k = 0; k < 2; k++) {
          const a0 = rot + k * Math.PI;
          ctx.beginPath();
          for (let s = 0; s <= 8; s++) {
            const u = s / 8;
            const ang = a0 + u * 2.1;
            const rr = arcR * (0.45 + 0.55 * u);
            const px = sx + Math.cos(ang) * rr;
            const py = sy + Math.sin(ang) * rr;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        ctx.restore();
      } else {
        const sz1 = clamp(drawR * 2.05, 48, 340);
        const d1x = Math.sin(now * 0.85) * drawR * 0.14;
        const d1y = Math.cos(now * 0.65) * drawR * 0.08;
        ctx.save();
        ctx.globalAlpha = 0.68 * csInten;
        ctx.drawImage(sprites.snowSwirl, sx - sz1 * 0.5 + d1x, sy - sz1 * 0.5 + d1y, sz1, sz1);

        const sz2 = clamp(drawR * 1.55, 38, 280);
        const d2x = Math.cos(now * 1.15 + 1.4) * drawR * 0.18;
        const d2y = Math.sin(now * 0.95 + 0.7) * drawR * 0.12;
        ctx.globalAlpha = 0.52 * csInten;
        ctx.drawImage(sprites.snowSwirl, sx - sz2 * 0.5 + d2x, sy - sz2 * 0.5 + d2y, sz2, sz2);

        const windX = -0.92;
        const windY = 0.39;
        const radLim = drawR * 0.92;
        ctx.globalAlpha = 1;
        ctx.lineCap = "round";
        for (const fl of prepared.snowFlakes) {
          const ts = now * fl.spd;
          const fu = ((((fl.u + windX * ts + 1) % 2) + 2) % 2) - 1;
          const fv = ((((fl.v + windY * ts + 0.1 * Math.sin(now * 2.6 + fl.ph) + 1) % 2) + 2) % 2) - 1;
          const d2 = fu * fu + fv * fv;
          if (d2 > 0.92) continue;
          const edge = 1 - d2;
          const fx = sx + fu * radLim;
          const fy = sy + fv * radLim;
          if (fl.streak) {
            const slen = clamp(drawR * 0.13, 4, 13);
            ctx.strokeStyle = rgba(cStreak, 0.78 * csInten * (0.4 + 0.6 * edge));
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.lineTo(fx - windX * slen, fy - windY * slen);
            ctx.stroke();
          } else {
            ctx.fillStyle = rgba(cFlake, 0.92 * csInten * (0.45 + 0.55 * edge));
            ctx.beginPath();
            ctx.arc(fx, fy, fl.sz * Math.min(1.6, 0.75 + kZoom * 0.2), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    }
  }

  // 5. Schicksalsberg: Kraterglut + aktiver Ausbruch (Tag 185)
  drawMountDoom(day, kZoom, style, pxPerData, now);

  // 6. Leuchtfeuer von Gondor (7 Gipfel, Kette ab Filmminute 532 bis Tag 175)
  drawBeacons(kZoom, style, now);

  // 7. Das Auge von Barad-dûr + gerichteter Blickstrahl + Erlöschen
  drawEyeOfSauron(kZoom, now);
}

function drawMountDoom(day, kZoom, style, pxPerData, now) {
  const cfg = prepared.erCfg;
  if (!cfg || cfg.day == null) return;
  const dEnd = Number(cfg.day) + Number(cfg.window_end_offset != null ? cfg.window_end_offset : 0.85);
  if (day > dEnd && eruptStrength <= 0.01) return;

  const vivid = style === "farbe" || style === "nacht";
  // Punkt am Berg: vom Fuß aus x nach Osten, y nach Süden, z hoch. Das Gelände rückt ihn auf dem Schirm nach oben
  const dir = dirOf(mapRef.getBearing()), big = grownNow("Schicksalsberg"), at = (p) => { const [x, y, z] = p.map((v) => v * big); return projectData(...standing(dir, [DOOM_AXIS[0] + x, DOOM_AXIS[1] + y], DOOM_AXIS[0] + x, DOOM_AXIS[1] + y - z)); };
  const [sx, sy] = at([0, 0, DOOM_POOL]);
  const u = Math.max(0.55, pxPerData * big); // eine Einheit der Zeichnung in Bildschirm-Punkten
  if (sx < -90 * u || sx > viewW + 90 * u || sy < -90 * u || sy > viewH + 110 * u) return;
  const s = eruptStrength, ink = vivid ? 1 : 0.6, breath = breathe(now);

  ctx.save();
  // Rauch: im Alltag eine dünne Fahne nach Osten, beim Ausbruch eine hohe Aschesäule, unten von der Glut beleuchtet
  const puffs = s > 0.01 ? 13 : 5, high = 15 + 34 * s;
  for (let i = 0; i < puffs; i++) {
    const t = (now * (0.045 + 0.02 * s) + i / puffs) % 1, fade = Math.pow(Math.sin(Math.PI * t), 0.8);
    const x = sx + u * (12 * t * t + breathe(now * 0.8, i * 1.7) * (0.8 + 3 * t)), y = sy - u * (1 + high * Math.pow(t, 0.85));
    const r = u * (4 + (9 + 9 * s) * t);
    if (s > 0.01) drawRadialGlow(x, y, r, [46, 36, 36], 0.6 * s * fade, [50, 40, 40], 0.34 * s * fade);
    ctx.globalAlpha = (vivid ? 0.5 : 0.36) * fade;
    ctx.drawImage(sprites.smokeWisp, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
    const lit = Math.max(0, 1 - t * 2.4) * (0.35 + 0.65 * s) * ink;
    if (lit > 0.02) drawRadialGlow(x, y + r * 0.3, r * 0.9, emberAt(0.55 - t), 0.5 * lit, emberAt(0.3), 0.22 * lit);
  }

  // Schein über dem Krater
  const glow = (0.66 + 0.12 * breath) * ink;
  drawRadialGlow(sx, sy, u * (17 + 1.5 * breath + 13 * s), emberAt(0.5), (0.5 + 0.25 * s) * glow, emberAt(0.25), (0.22 + 0.16 * s) * glow);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(1, 0.46);
  drawRadialGlow(0, 0, u * (6.4 + 2.4 * s), emberAt(0.95 + 0.05 * breath), 0.9 * ink, emberAt(0.55), 0.62 * ink);
  ctx.restore();

  // Lava: Hitze wandert langsam in den gezeichneten Rinnen talwärts
  if (kZoom >= 1.4) {
    doomMarks().lava.forEach(({ pts, w }, n) => {
      const line = pts.filter(([a, t]) => doomSees(dir, a, t)).map(([a, t]) => at(doomAt(a, t)));
      if (line.length < 2) return;
      ctx.beginPath();
      line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.lineWidth = u * w * 2.2;
      ctx.strokeStyle = rgba(emberAt(0.4), (0.2 + 0.05 * breathe(now, n) + 0.14 * s) * ink);
      ctx.stroke();
      ctx.lineCap = "butt";
      for (let i = 0; i < line.length - 1; i++) {
        for (let q = 0; q < 3; q++) {
          const at = (i + q / 3) / (line.length - 1), heat = 0.5 + 0.5 * Math.sin(at * 7 - now * 0.55 + n * 2.1);
          const p = (k) => [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k];
          ctx.beginPath();
          ctx.moveTo(...p(q / 3 - 0.03));
          ctx.lineTo(...p((q + 1) / 3 + 0.03));
          ctx.lineWidth = u * w * (0.5 - 0.3 * at) * (1 + 0.7 * s);
          ctx.strokeStyle = rgba(emberAt(0.45 + 0.55 * heat - 0.2 * at), vivid ? 1 : 0.75);
          ctx.stroke();
        }
      }
    });
  }

  // Ausbruch: Die Fontäne quillt in weichen Ballen, dunkelrot außen, orange im Kern
  if (s > 0.01) {
    for (const [count, wide, tall, tone, alpha] of [[9, 3.6, 21, 0.3, 0.5], [8, 2.2, 17, 0.62, 0.62], [6, 1.1, 11, 1, 0.75]]) {
      for (let i = 0; i < count; i++) {
        const t = (now * 0.16 + i / count) % 1, side = Math.sin(i * 2.4 + tone * 5);
        const x = sx + u * wide * side * (0.4 + 1.5 * t) + u * 0.8 * breathe(now * 1.5, i), y = sy - u * tall * (0.75 + 0.25 * Math.cos(i * 1.7)) * (1 - (1 - t) * (1 - t));
        const r = u * (3.4 - 1.5 * tone) * (1.25 - 0.55 * t);
        drawRadialGlow(x, y, r, emberAt(tone - 0.35 * t), alpha * s * Math.sin(Math.PI * Math.min(1, t + 0.25)), emberAt(tone * 0.7 - 0.3 * t), alpha * 0.6 * s * (1 - t));
      }
    }
  }

  // Glutbrocken steigen auf, fallen im Bogen und verglimmen
  if (kZoom >= 1.4) {
    for (const [i, sp] of (s > 0.01 ? prepared.eruptSparks : prepared.craterSparks).entries()) {
      const big = s > 0.01, t = (now * sp.spd * (big ? 0.24 : 0.2) + sp.ph) % 1, ang = big ? sp.ang : -1.75 + sp.ux;
      const far = u * (big ? 24 + (i % 5) * 3 : 7) * t;
      const x = sx + Math.cos(ang) * far, y = sy + Math.sin(ang) * far * 1.25 + u * (big ? 26 : 3) * t * t;
      ctx.fillStyle = rgba(emberAt(0.95 - 0.8 * t), Math.sin(Math.PI * Math.min(1, t + 0.12)) * (big ? s : 0.8));
      ctx.beginPath();
      ctx.arc(x, y, u * (0.5 - 0.22 * t) * (1 + (i % 3) * 0.22), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Flammenzunge als gezeichnete Fläche, Fuß bei (x, y), Spitze um `lean` versetzt. */
function flameTongue(x, y, w, h, lean) {
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.bezierCurveTo(x - w * 0.95, y - h * 0.36, x - w * 0.12, y - h * 0.5, x + lean, y - h);
  ctx.bezierCurveTo(x + w * 0.2, y - h * 0.62, x + w * 0.95, y - h * 0.34, x + w * 0.5, y);
  ctx.closePath();
}

/** Farben der Feuer: auf Papier Rötel und Ocker, sonst gedeckte Glut. */
const BEACON_INKS = {
  papier: { outer: "#b4643a", inner: "#e2b271", light: [186, 118, 62], smoke: "rgba(84, 62, 42, 0.34)" },
  farbe: { outer: "#cf6a2c", inner: "#f3c56a", light: [226, 138, 58], smoke: "rgba(70, 58, 48, 0.32)" },
  nacht: { outer: "#d9722e", inner: "#ffd27c", light: [236, 146, 66], smoke: "rgba(150, 150, 168, 0.26)" },
};

/** Leuchtfeuer: mit der Feder gezeichnete Feuer auf den Steinhaufen der Gipfel, in Kartengröße statt Bildschirmgröße. */
function drawBeacons(kZoom, style, now) {
  const peaks = prepared.beaconPeaks;
  if (!peaks.length) return;
  const ink = BEACON_INKS[style] || BEACON_INKS.papier;
  const u = Math.max(0.8, getPxPerData());

  // Die Botschaft springt als feine Punktspur von Gipfel zu Gipfel
  if (beaconChainStart !== null && peaks.length >= 2) {
    const step = Math.max(0.5, Number(prepared.bCfg.chain_duration_s || 5.5)) / (peaks.length - 1);
    const elapsed = chainElapsed(now);
    const seg = Math.floor(elapsed / step);
    if (seg < peaks.length - 1) {
      const [x0, y0] = beaconSpot(seg), [x1, y1] = beaconSpot(seg + 1);
      const head = (elapsed - seg * step) / step;
      ctx.fillStyle = ink.outer;
      for (let k = 0; k < 7; k++) {
        const t = head - k * 0.055;
        if (t < 0) break;
        ctx.globalAlpha = 0.8 * (1 - k / 7);
        ctx.beginPath();
        ctx.arc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 6 * u, 1.5 - k * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  for (let i = 0; i < peaks.length; i++) {
    const st = beaconStates[i] || 0;
    if (st <= 0.01) continue; // der Holzstoß gehört zur Bergzeichnung
    const [sx, py] = beaconSpot(i);
    if (sx < -60 || sx > viewW + 60 || py < -60 || py > viewH + 60) continue;
    const sy = py + 0.6 * u; // mitten im Holzstoß (buildBeaconPeak)
    const flare = Math.max(0, st - 1), ph = i * 1.93;
    const breath = 1 + 0.07 * Math.sin(now * 1.3 + ph) + 0.04 * Math.sin(now * 2.6 + ph * 1.7);
    const size = u * Math.min(1, st) * (1 + flare * 0.5) * 0.74; // passend zum Holzstoß

    // Feuerschein auf den Hängen: flach, ohne hellen Kern
    ctx.save();
    ctx.translate(sx, sy + 4 * u);
    ctx.scale(1, 0.8);
    drawRadialGlow(0, 0, (12 + flare * 8) * u * breath, ink.light, 0.26 + flare * 0.2, ink.light, 0.12 + flare * 0.1);
    ctx.restore();

    // Rauch und Flammen: eine große, davor zwei kleinere, die aus dem Holz schlagen
    drawSmoke(ctx, style, sx, sy - 4 * size, 5.5 * size, now, i, Math.min(1, st));
    const foot = sy + 2.5 * size; // der ganze Stoß brennt, nicht nur seine Spitze
    drawRadialGlow(sx, sy + 0.8 * size, 3.4 * size, [255, 130, 40], 0.55, [230, 80, 20], 0.28);
    const high = 12.4 * size * (0.94 + 0.06 * breath);
    drawFlame(ctx, style, sx, foot, 5.8 * size, high, now, i);
    for (const [dx, k, q] of [[-0.95, 0.62, 0.31], [1.05, 0.54, 0.67]]) drawFlame(ctx, style, sx + dx * size, foot + 0.3 * size, 3.8 * size, high * k, now * 1.15, i + q);
    // Funken, die mit dem Rauch aufsteigen
    if (u > 3) for (let k = 0; k < 7; k++) {
      const t = (now * 0.42 + k * 0.143 + i * 0.31) % 1, fx = sx + (Math.sin(k * 5.1 + t * 5) * (0.8 + t * 1.4) + t * t * 3) * size, fy = sy - (3 + t * 10) * size;
      ctx.globalAlpha = (1 - t) * 0.9; ctx.fillStyle = ink.inner;
      ctx.fillRect(fx, fy, Math.max(1, 0.16 * size), Math.max(1, 0.16 * size));
    }
    ctx.globalAlpha = 1;
  }
}

/** So viel größer steht dieser Ort bei der jetzigen Zoomstufe da (far_marks.js). */
const grownNow = (nameDe) => growAt(appState.hiresStats?.far?.find((m) => m.name === nameDe)?.grow, mapRef.getZoom());

function drawEyeOfSauron(kZoom, now) {
  if (!eyeActiveState) return;
  const eCols = prepared.eyeCfg.colors || {};
  const cOuter = eCols.glow_outer || [186, 28, 22];
  const cCore = eCols.glow_core || [255, 118, 36];
  const cAsh = eCols.ash || [74, 62, 58];

  const [bdX, bdY] = projectData(...standing(dirOf(mapRef.getBearing()), [BARAD_DUR_POS[0], BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY], prepared.baradCrown[0], BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY + (prepared.baradCrown[1] - BARAD_DUR_POS[1] - BARAD_DUR_FOOT_DY) * grownNow("Barad-dûr")));
  const scaleZ = clamp(0.75 + kZoom * 0.28, 0.75, 1.75);

  if (eyeActiveState.kind === "extinction") {
    const u = clamp(eyeActiveState.u, 0, 1);
    if (bdX < -100 || bdX > viewW + 100 || bdY < -100 || bdY > viewH + 100) return;
    const collapse = Math.max(0, 1 - u);
    if (collapse > 0.05) {
      drawRadialGlow(bdX, bdY, 20 * scaleZ * (0.25 + 0.85 * collapse), cCore, 0.85 * Math.pow(collapse, 1.3), cOuter, 0.45 * collapse);
    }
    const ashR = (7 + 28 * u) * scaleZ;
    const ashA = 0.70 * (1 - u);
    if (ashA > 0.03) {
      ctx.save();
      ctx.strokeStyle = rgba(cAsh, ashA);
      ctx.lineWidth = Math.max(1.4, 3.2 * (1 - u * 0.6));
      ctx.beginPath();
      ctx.arc(bdX, bdY, ashR, 0, Math.PI * 2);
      ctx.stroke();

      // Verwehende Asche-Partikel
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + u * 0.8;
        const rr = ashR * (0.65 + 0.55 * ((i * 0.37) % 1));
        ctx.fillStyle = rgba(cAsh, ashA * 0.85);
        ctx.beginPath();
        ctx.arc(bdX + Math.cos(ang) * rr, bdY + Math.sin(ang) * rr - u * 8 * scaleZ, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    return;
  }

  // kind === 'pulse'
  const { moment, env } = eyeActiveState, breath = breathe(now);
  const strength = clamp(env * (0.88 + 0.12 * breath), 0, 1);
  const [rbX, rbY] = projectLngLat(moment.lngLat);

  // 1. Blick zum Ringträger: ein weicher Schein, der nach außen verläuft, kein Scheinwerfer
  const dist = Math.hypot(rbX - bdX, rbY - bdY);
  if (dist > 14 && Number.isFinite(dist)) {
    const px = -(rbY - bdY) / dist, py = (rbX - bdX) / dist;
    ctx.save();
    for (const [wide, alpha] of [[1.6, 0.10], [1, 0.13], [0.5, 0.16], [0.2, 0.2]]) {
      const w0 = 2 * scaleZ * wide, w1 = clamp(14 * scaleZ, 9, 26) * wide;
      const grad = ctx.createLinearGradient(bdX, bdY, rbX, rbY);
      grad.addColorStop(0, rgba(emberAt(0.7), alpha * 1.5 * strength));
      grad.addColorStop(0.4, rgba(emberAt(0.4), alpha * strength));
      grad.addColorStop(1, rgba(emberAt(0.3), 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bdX + px * w0, bdY + py * w0);
      ctx.lineTo(rbX + px * w1, rbY + py * w1);
      ctx.lineTo(rbX - px * w1, rbY - py * w1);
      ctx.lineTo(bdX - px * w0, bdY - py * w0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Das Auge zwischen den Hörnern: Flammenkranz, der sich langsam windet
  if (bdX > -120 && bdX < viewW + 120 && bdY > -120 && bdY < viewH + 120) {
    // So breit wie das Auge am Turm, in der Übersicht etwas größer, damit der Blick auffällt
    const w = clamp(10.4 * BARAD_DUR_SCALE * cssPxPerDataUnit(mapRef.getZoom()) * grownNow("Barad-dûr"), 6, 30), h = w * 0.5;
    drawRadialGlow(bdX, bdY, (2.6 + 0.2 * breath) * w, emberAt(0.55), 0.62 * strength, emberAt(0.22), 0.34 * strength);
    ctx.save();
    ctx.globalAlpha = Math.min(1, env * 1.1);
    for (const [ring, tone, reach] of [[0, 0.22, 0.78], [1, 0.45, 0.5]]) {
      ctx.fillStyle = rgba(emberAt(tone), 0.75);
      for (let i = 0; i < 16; i++) {
        const a = ((i + ring * 0.5) / 16) * Math.PI * 2, tip = a + 0.2 * breathe(now * 1.2, i * 1.3), cx = Math.cos(a), cy = Math.sin(a);
        const len = 1 + reach * (0.6 + 0.3 * breathe(now * 1.4, i * 2.1)) * (cy < 0 ? 1.25 : 0.8);
        ctx.beginPath();
        ctx.moveTo(bdX + Math.cos(a - 0.24) * w * 0.9, bdY + Math.sin(a - 0.24) * h * 0.9);
        ctx.quadraticCurveTo(bdX + cx * w * 1.05, bdY + cy * h * 1.1, bdX + Math.cos(tip) * w * len, bdY + Math.sin(tip) * h * len * 1.25 - h * 0.12);
        ctx.quadraticCurveTo(bdX + Math.cos(a + 0.12) * w * 1.05, bdY + Math.sin(a + 0.12) * h * 1.05, bdX + Math.cos(a + 0.24) * w * 0.9, bdY + Math.sin(a + 0.24) * h * 0.9);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.drawImage(sprites.eyeFiligree, bdX - w * 1.5, bdY - h * 2, w * 3, h * 4);
    ctx.restore();
  }

  // 3. Schein um den Ringträger: ein dunkelroter Hof und ein Ring, der langsam nach außen vergeht
  if (rbX > -80 && rbX < viewW + 80 && rbY > -80 && rbY < viewH + 80) {
    drawRadialGlow(rbX, rbY, (24 + 1.5 * breath) * scaleZ, emberAt(0.42), 0.42 * strength, emberAt(0.25), 0.2 * strength);
    const wave = (now * 0.2) % 1, near = Math.max(0, Math.min(1, COMPANY_ZOOM[1] - mapRef.getZoom())), a = 0.55 * Math.sin(Math.PI * wave) * env * near; // bei den Figuren bleibt nur der Schein
    if (a > 0.03) {
      ctx.save();
      ctx.strokeStyle = rgba(emberAt(0.4), a);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(rbX, rbY, (14 + 14 * wave) * scaleZ, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// --- Zeichnen: Mondschrift ---
function drawMondschrift(day, kZoom, style, now) {
  if (!prepared || !getLayerVisible("atmosphere")) return;
  const minZ = prepared.mondMinZoom;
  if (kZoom < minZ) return;

  const zoomFade = smoothstep((kZoom - minZ) / 0.45);
  const styleBoost = style === "nacht" ? 1.0 : 0.78;
  const glowStrength = style === "nacht" ? 1.0 : 0.55;

  for (const e of prepared.mondEntries) {
    if (day < e.startDay || day > e.endDay) continue;
    const spot = signOnBody(e, (door) => (door ? Math.max(44, door) : clamp(Number(e.size_px || 88) * (0.62 + Math.min(kZoom, 4.5) * 0.14), 50, 128)));
    if (!spot) continue;
    const { at: [sx, sy], sz, axis } = spot;
    if (sx < -sz || sx > viewW + sz || sy < -sz || sy > viewH + sz) continue;

    // Sanftes Ein-/Ausblenden an den Rändern des Zeitfensters
    const span = Math.max(0.2, e.endDay - e.startDay);
    const edgeIn = smoothstep((day - e.startDay) / Math.min(0.25, span * 0.25));
    const edgeOut = smoothstep((e.endDay - day) / Math.min(0.25, span * 0.25));
    const timeFade = Math.max(0.35, Math.min(edgeIn, edgeOut));
    const shimmer = 0.78 + 0.22 * Math.sin(now * 2.1 + e.idx * 1.3);
    const alpha = clamp(zoomFade * timeFade * styleBoost * shimmer, 0, 1);
    if (alpha <= 0.03) continue;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.transform(axis[0], axis[1], 0, 1, 0, 0);

    // Zarter dunkelblauer Mondnacht-Halo (in papier/farbe für Kontrast, in nacht als sanfter Lichthof)
    const r = sz * 0.46;
    if (style === "nacht") {
      drawRadialGlow(0, 0, r * 1.35, [186, 220, 255], 0.34 * alpha, [112, 162, 230], 0.18 * alpha);
    } else {
      drawRadialGlow(0, 0, r * 1.15, [20, 36, 68], 0.56 * alpha, [22, 40, 74], 0.22 * alpha);
    }

    const lineCol = rgba([224, 238, 255], 0.96 * alpha);
    const brightCol = rgba([246, 252, 255], alpha);
    const shadowCol = rgba([18, 28, 46], (style === "nacht" ? 0.55 : 0.72) * alpha);
    const blueRing = rgba([146, 186, 238], (0.58 * alpha) * (0.7 + 0.3 * glowStrength));
    const lw = Math.max(1.1, sz / 56);

    ctx.strokeStyle = blueRing;
    ctx.lineWidth = Math.max(0.9, lw * 0.7);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (e.kind === "silver_mirror") {
      // Silberschale von Lothlórien + 4-zackiger Stern
      for (const [col, off, lwAdd] of [[shadowCol, lw * 0.85, 1.0], [lineCol, 0, 0]]) {
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = lw + lwAdd;

        // Schalen-Ellipse
        ctx.beginPath();
        ctx.ellipse(off, off, sz * 0.28, sz * 0.11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = Math.max(0.8, (lw + lwAdd) * 0.65);
        ctx.beginPath();
        ctx.ellipse(off, off, sz * 0.22, sz * 0.08, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Sockel
        ctx.lineWidth = lw + lwAdd;
        ctx.beginPath();
        ctx.moveTo(-sz * 0.09 + off, sz * 0.10 + off);
        ctx.lineTo(-sz * 0.17 + off, sz * 0.31 + off);
        ctx.lineTo(sz * 0.17 + off, sz * 0.31 + off);
        ctx.lineTo(sz * 0.09 + off, sz * 0.10 + off);
        ctx.stroke();

        // Vierzackiger Stern über dem Wasser
        const syStar = -sz * 0.25 + off;
        const sr = sz * 0.105;
        for (const [dx, dy] of [[0, -sr], [0, sr], [-sr * 0.85, 0], [sr * 0.85, 0]]) {
          ctx.beginPath();
          ctx.moveTo(off, syStar);
          ctx.lineTo(off + dx, syStar + dy);
          ctx.stroke();
        }
        ctx.lineWidth = Math.max(0.8, lw * 0.7);
        for (const deg of [45, 135, 225, 315]) {
          const a = (deg * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(off, syStar);
          ctx.lineTo(off + Math.cos(a) * sr * 0.45, syStar + Math.sin(a) * sr * 0.45);
          ctx.stroke();
        }

        // Ornament-Punkte um die Schale
        for (let deg = 0; deg < 360; deg += 45) {
          const a = (deg * Math.PI) / 180;
          ctx.beginPath();
          ctx.arc(off + Math.cos(a) * sz * 0.34, off + Math.sin(a) * sz * 0.34, Math.max(1, lw * 0.75), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = brightCol;
      ctx.beginPath();
      ctx.arc(0, -sz * 0.25, Math.max(1.4, lw * 1.1), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Moria-Westtor: Torbogen, zwei Bäume, 7-strahliger Stern & Ornamente
      const by = sz * 0.34;
      const archW = sz * 0.54;
      const archH = sz * 0.62;
      const arcR = archW * 0.5;
      const arcCy = by - archH * 0.46;

      for (const [col, off, lwAdd] of [[shadowCol, lw * 0.85, 1.0], [lineCol, 0, 0]]) {
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = lw + lwAdd;

        // Pfeiler + Bogen
        ctx.beginPath();
        ctx.moveTo(-arcR + off, by + off);
        ctx.lineTo(-arcR + off, arcCy + off);
        ctx.arc(off, arcCy + off, arcR, Math.PI, 0, false);
        ctx.lineTo(arcR + off, by + off);
        ctx.stroke();

        // Basislinie & Torflügel-Trennlinie
        ctx.beginPath();
        ctx.moveTo(-arcR - sz * 0.04 + off, by + off);
        ctx.lineTo(arcR + sz * 0.04 + off, by + off);
        ctx.stroke();

        ctx.lineWidth = Math.max(0.8, (lw + lwAdd) * 0.65);
        ctx.beginPath();
        ctx.arc(off, arcCy + off, arcR * 0.88, Math.PI, 0, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(off, by + off);
        ctx.lineTo(off, by - archH * 0.38 + off);
        ctx.stroke();

        // Zwei stilisierte silberne Bäume
        for (const side of [-1, 1]) {
          const tx = side * archW * 0.25 + off;
          const ty0 = by - sz * 0.04 + off;
          const ty1 = by - archH * 0.40 + off;
          ctx.beginPath();
          ctx.moveTo(tx, ty0);
          ctx.lineTo(tx, ty1);
          ctx.stroke();
          for (const [bf, bw] of [[0.35, 0.08], [0.62, 0.10], [0.86, 0.06]]) {
            const ay = ty0 + (ty1 - ty0) * bf;
            ctx.beginPath();
            ctx.moveTo(tx, ay);
            ctx.lineTo(tx - sz * bw, ay - sz * 0.05);
            ctx.moveTo(tx, ay);
            ctx.lineTo(tx + sz * bw, ay - sz * 0.05);
            ctx.stroke();
          }
        }

        // Siebenfach strahlender Stern
        const syStar = by - archH * 0.62 + off;
        const sr = sz * 0.08;
        ctx.lineWidth = Math.max(0.85, (lw + lwAdd) * 0.72);
        for (let k = 0; k < 7; k++) {
          const ang = -Math.PI * 0.5 + (2 * Math.PI * k) / 7;
          ctx.beginPath();
          ctx.moveTo(off, syStar);
          ctx.lineTo(off + Math.cos(ang) * sr, syStar + Math.sin(ang) * sr);
          ctx.stroke();
        }

        // 5 abstrakte Rauten-Ornamente entlang des Bogens
        const dr = Math.max(1.2, sz * 0.015);
        for (let k = 0; k < 5; k++) {
          const ang = ((28 + k * 31) * Math.PI) / 180;
          const ox = off + Math.cos(ang) * (arcR * 0.84);
          const oy = arcCy + off - Math.sin(ang) * (arcR * 0.84);
          ctx.beginPath();
          ctx.moveTo(ox, oy - dr);
          ctx.lineTo(ox + dr, oy);
          ctx.lineTo(ox, oy + dr);
          ctx.lineTo(ox - dr, oy);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.fillStyle = brightCol;
      ctx.beginPath();
      ctx.arc(0, by - archH * 0.62, Math.max(1.5, lw * 1.1), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// --- Kollisionsvermeidung (schnelle 2D-Bounding-Box-Liste mit Segmenten für Kurven/Winkel) ---
function boxesOverlap(a, b) {
  return !(a[2] <= b[0] || a[0] >= b[2] || a[3] <= b[1] || a[1] >= b[3]);
}

function canPlaceBoxes(candidateBoxes, placedBoxes) {
  for (const cb of candidateBoxes) {
    if (cb[2] < 4 || cb[0] > viewW - 4 || cb[3] < 4 || cb[1] > viewH - 4) continue;
    for (const pb of placedBoxes) {
      if (boxesOverlap(cb, pb)) return false;
    }
  }
  return true;
}

function isCompletelyInsideSafeViewport(cx, cy, halfW, halfH) {
  // Sanfter Schutzabstand für obere Leiste / untere Zeitleiste nur leicht — MapLibre sorgt für Panning
  return (
    cx + halfW >= 8 &&
    cx - halfW <= viewW - 8 &&
    cy + halfH >= 48 &&
    cy - halfH <= viewH - 8
  );
}

function measureTrackedWidth(text, tracking) {
  if (!tracking || text.length <= 1) return ctx.measureText(text).width;
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    w += ctx.measureText(text[i]).width;
    if (i < text.length - 1) w += tracking;
  }
  return w;
}

function buildRotatedHitBoxes(sx, sy, totalW, textH, angleRad, padX = 3, padY = 2) {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const absCos = Math.abs(cos);
  const absSin = Math.abs(sin);
  // Bei stark gedrehten Texten mehrere kompakte Boxen entlang der Textlinie statt einer riesigen AABB
  const nSeg = absSin > 0.18 && totalW > textH * 2.2 ? Math.min(6, Math.max(2, Math.round(totalW / (textH * 2.0)))) : 1;
  const boxes = [];
  const segW = totalW / nSeg;
  const hw = segW * 0.5;
  const hh = textH * 0.5;
  const extX = hw * absCos + hh * absSin + padX;
  const extY = hw * absSin + hh * absCos + padY;
  for (let i = 0; i < nSeg; i++) {
    const localX = -totalW * 0.5 + (i + 0.5) * segW;
    const bx = sx + localX * cos;
    const by = sy + localX * sin;
    boxes.push([bx - extX, by - extY, bx + extX, by + extY]);
  }
  return boxes;
}

function renderHaloFill(text, x, y, fg, halo, haloWidth, alpha) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.miterLimit = 2;
  // Äußerer weicher Halo
  ctx.lineWidth = haloWidth * 1.45;
  ctx.strokeStyle = rgba(halo, 0.36 * alpha);
  ctx.strokeText(text, x, y);
  // Engerer scharfer Kontrast-Halo
  ctx.lineWidth = haloWidth;
  ctx.strokeStyle = rgba(halo, 0.80 * alpha);
  ctx.strokeText(text, x, y);
  // Gestochen scharfe Glyphe
  ctx.fillStyle = rgba(fg, 0.96 * alpha);
  ctx.fillText(text, x, y);
}

function drawLabelText({
  text,
  sx,
  sy,
  fontStr,
  fontSize,
  fg,
  halo,
  angleDeg = 0,
  curve = 0,
  tracking = 0,
  align = "center",
  alpha = 1,
  haloWidth = 3.0,
  placed: taken,
  avoid = [], // Kästen, die nur für diesen Namen gesperrt sind
  allowEdgeClip = false,
  dry = false, // nur fragen, ob Platz ist
}) {
  if (!text || alpha <= 0.02) return false;
  ctx.font = fontStr;
  ctx.textBaseline = "middle";
  const totalW = measureTrackedWidth(text, tracking);
  const textH = fontSize * 1.12;

  // Zentrierte Position berechnen (für aligned City-Labels)
  let centerOffsetX = 0;
  if (align === "left") centerOffsetX = totalW * 0.5;
  else if (align === "right") centerOffsetX = -totalW * 0.5;

  const anchorCx = sx + centerOffsetX;
  const angleRad = (angleDeg * Math.PI) / 180;

  if (!allowEdgeClip && !isCompletelyInsideSafeViewport(anchorCx, sy, totalW * 0.5, textH * 0.5)) {
    return false;
  }

  // Kurventext: entlang quadratischer Parabel (Sagitta = curve)
  const useCurve = Math.abs(curve) >= 2 && text.length >= 3 && align === "center";
  if (useCurve) {
    const cosA = Math.cos(angleRad);
    const sinA = Math.sin(angleRad);
    const charWidths = [];
    for (let i = 0; i < text.length; i++) {
      charWidths.push(ctx.measureText(text[i]).width);
    }
    const curvePx = curve * clamp(fontSize / 16, 0.65, 1.8);
    const halfW = totalW * 0.5;
    const hitBoxes = [];
    const glyphs = [];
    let cursor = -halfW;
    for (let i = 0; i < text.length; i++) {
      const cw = charWidths[i];
      const lx = cursor + cw * 0.5;
      cursor += cw + tracking;
      const t = halfW > 1 ? lx / halfW : 0; // -1..1
      const ly = curvePx * (1 - t * t); // sanfter Bogen (wie labels.json)
      const dydx = halfW > 1 ? (-2 * curvePx * t) / halfW : 0;
      const localAng = Math.atan(dydx);
      const wx = sx + lx * cosA - ly * sinA;
      const wy = sy + lx * sinA + ly * cosA;
      glyphs.push({ ch: text[i], wx, wy, ang: angleRad + localAng, cw });
    }
    // Kompakte Hitboxes aus den Glyphen gruppieren
    const step = Math.max(1, Math.ceil(glyphs.length / 5));
    for (let i = 0; i < glyphs.length; i += step) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let j = i; j < Math.min(glyphs.length, i + step); j++) {
        const gl = glyphs[j];
        const hr = Math.max(gl.cw * 0.5, textH * 0.42);
        if (gl.wx - hr < minX) minX = gl.wx - hr;
        if (gl.wx + hr > maxX) maxX = gl.wx + hr;
        if (gl.wy - hr < minY) minY = gl.wy - hr;
        if (gl.wy + hr > maxY) maxY = gl.wy + hr;
      }
      hitBoxes.push([minX - 2, minY - 1, maxX + 2, maxY + 1]);
    }
    if (!canPlaceBoxes(hitBoxes, avoid.length ? taken.concat(avoid) : taken)) return false;
    if (dry) return true;

    ctx.textAlign = "center";
    for (const gl of glyphs) {
      ctx.save();
      ctx.translate(gl.wx, gl.wy);
      ctx.rotate(gl.ang);
      renderHaloFill(gl.ch, 0, 0, fg, halo, haloWidth, alpha);
      ctx.restore();
    }
    for (const b of hitBoxes) taken.push(b);
    return true;
  }

  // Gerader oder gedrehter Text (mit Tracking-Unterstützung)
  const hitBoxes = buildRotatedHitBoxes(anchorCx, sy, totalW, textH, angleRad, 3, 2);
  if (!canPlaceBoxes(hitBoxes, avoid.length ? taken.concat(avoid) : taken)) return false;
    if (dry) return true;

  ctx.save();
  ctx.translate(anchorCx, sy);
  if (Math.abs(angleRad) > 0.005) ctx.rotate(angleRad);
  ctx.textAlign = "center";
  if (tracking > 0.2 && text.length > 1) {
    let cursor = -totalW * 0.5;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const cw = ctx.measureText(ch).width;
      renderHaloFill(ch, cursor + cw * 0.5, 0, fg, halo, haloWidth, alpha);
      cursor += cw + tracking;
    }
  } else {
    renderHaloFill(text, 0, 0, fg, halo, haloWidth, alpha);
  }
  ctx.restore();

  for (const b of hitBoxes) taken.push(b);
  return true;
}

// --- Kontrast-Helfer für dunkle Regionen / aktiven Mordor-Schatten / Sturm ---
/** Liegt der Punkt im dunklen Kern des Schattens, der am Tag wirklich zu sehen ist? Er wächst von Mordor nach Westen. */
function underShadow(x, y, [reach, alpha]) {
  if (alpha < 0.45) return false;
  const bs = prepared.msCfg.bbox_1x_start || [4210, 1710, 4490, 1940], bp = prepared.msCfg.bbox_1x_peak || [3480, 1520, 4690, 2210];
  const [x0, y0, x1, y1] = bs.map((v, i) => v + (bp[i] - v) * reach);
  return Math.hypot((x - (x0 + (x1 - x0) * 0.65)) / (x1 - x0), (y - (y0 + y1) / 2) / (y1 - y0)) < 0.3; // der Kern liegt im Osten
}

function isPointInMordorOrShadow(x, y, style, shadow, stormBox, stormAlpha) {
  if (style === "nacht") return false; // Nacht-Stil nutzt ohnehin helle Schrift
  // Mordor / Gorgoroth / Nurn im Farbe-Stil
  if (style === "farbe" && x >= 4160 && x <= 4820 && y >= 1660 && y <= 2120) {
    return true;
  }
  // Aktiver Schatten aus Mordor im Papier-Stil
  if (style === "papier" && underShadow(x, y, shadow)) {
    return true;
  }
  // Aktiver Sturmregen über Helms Klamm / Isengart
  if (stormBox && stormAlpha >= 0.55 && pointInBox(x, y, stormBox, 10)) {
    return true;
  }
  return false;
}

function zoomBandAlpha(kZoom, minZ, maxZ, fadeIn = 0.22, fadeOut = 0.35) {
  if (kZoom < minZ || kZoom > maxZ) return 0;
  let a = 1;
  if (minZ > 0 && kZoom < minZ + fadeIn) {
    a = Math.min(a, smoothstep((kZoom - minZ) / Math.max(0.05, fadeIn)));
  }
  if (maxZ < 90 && kZoom > maxZ - fadeOut) {
    a = Math.min(a, smoothstep((maxZ - kZoom) / Math.max(0.05, fadeOut)));
  }
  return a;
}

// --- Typografie-Hauptpass (KEINE City-Icons!) ---
function drawTypographyLayer(day, kZoom, style, lang) {
  if (!getLayerVisible("labels") || !prepared) return;

  // Namen und Banner der Heere (armies.js) bleiben frei
  const placed = (appState.armyBoxes || []).map(({ lngLat, box }) => {
    const [x, y] = projectLngLat(lngLat);
    return [x + box[0], y + box[1], x + box[2], y + box[3]];
  });
  const sch = prepared.stilSchrift || {};
  const tiersCfg = sch.tiers || {};
  const stPal = (sch.styles && sch.styles[style]) || {};

  const fgBase = stPal.fg || [46, 32, 22];
  const haloBase = stPal.halo || [216, 202, 174];
  const fgDark = stPal.on_dark_fg || [244, 234, 206];
  const haloDark = stPal.on_dark_halo || [34, 26, 20];
  const fgMeer = stPal.meer_fg || [16, 40, 52];
  const haloMeer = stPal.meer_halo || [206, 222, 218];
  const fgFluss = stPal.fluss_fg || [34, 58, 70];
  const fgSub = stPal.sub_fg || [62, 44, 30];
  const fgTal = stPal.tal_fg || [68, 52, 38];
  const fgNotiz = stPal.notiz_fg || [78, 60, 44];
  const fgStadt = stPal.stadt_fg || [36, 24, 14];
  const haloStadt = stPal.stadt_halo || [220, 206, 178];

  const shadow = mordorShadowState(day);
  const [stormReach, stormAlpha] = helmsDeepStormState(day);
  let stormBox = null;
  if (stormAlpha > 0.3) {
    const bs = prepared.hdCfg.bbox_1x_start || [3485, 1495, 3578, 1578];
    const bp = prepared.hdCfg.bbox_1x_peak || [3455, 1565, 3695, 1735];
    stormBox = [0, 1, 2, 3].map((i) => bs[i] + (bp[i] - bs[i]) * stormReach);
  }

  // Wahrzeichen, die in der Ferne größer dastehen: Fremde Namen weichen ihnen aus
  const zoomNow = mapRef.getZoom(), marks = [];
  if (appState.layers?.symbols !== false) for (const m of appState.hiresStats?.far ?? []) {
    const g = growAt(m.grow, zoomNow), art = m.wide ? [-m.wide / 2, -m.high, m.wide / 2, 0] : appState.hiresStats.placeFrames?.[m.name];
    if (g < 1.05 || !art || (m.name === "Barad-dûr" && day >= FALL_VANISH_DAY)) continue;
    const [x, y] = projectLngLat(dataToLngLat(m.x, m.y)), px = cssPxPerDataUnit(zoomNow) * g, half = (art[2] - art[0]) * px * 0.42, tall = (art[3] - art[1]) * px * 0.85;
    const below = m.wide ? 0 : Math.max(0, art[3] - (appState.hiresStats.pivots?.[m.name]?.[1] ?? 0)) * px; // Vorplatz bis zum eigenen Namen
    if (x > -99 && x < viewW + 99 && y > -99 && y < viewH + 99) marks.push({ name: m.name, box: [x - half, y - tall, x + half, y + below] });
  }
  const others = (name) => marks.filter((m) => m.name !== name).map((m) => m.box);

  function renderCity(c, forceMinZoom) {
    if (c.vanishAfterFall && day >= FALL_VANISH_DAY) return;
    if (kZoom < forceMinZoom) return;
    let [sx, sy] = projectLngLat(c.lngLat);
    const grown = grownNow(c.key ?? c.nameDe), pivot = (mapRef.getBearing() || mapRef.getPitch() || grown > 1) && appState.hiresStats?.pivots?.[c.key ?? c.nameDe];
    if (pivot) { // die Zeichnung steht aufrecht auf ihrem Fuß, der Name bleibt an ihr
      const unit = cssPxPerDataUnit(mapRef.getZoom()), [px, py] = projectLngLat(dataToLngLat(c.x + pivot[0], c.y + pivot[1]));
      sx = px - pivot[0] * unit * grown; sy = py - pivot[1] * unit * grown;
    }
    if (sx < -120 || sx > viewW + 120 || sy < -60 || sy > viewH + 60) return;

    const txt = lang === "en" ? c.nameEn : c.nameDe;
    if (!txt) return;

    const fade = forceMinZoom > 0.8 ? smoothstep((kZoom - forceMinZoom) / 0.18) : 1;
    const onDark = (
      (style === "farbe" && ON_DARK_FARBE_CITIES.has(c.nameDe)) ||
      (style === "papier" && ON_DARK_SHADOW_CITIES.has(c.nameDe) && underShadow(c.x, c.y, shadow)) ||
      (stormBox && stormAlpha >= 0.55 && pointInBox(c.x, c.y, stormBox, 10))
    );
    const fg = onDark ? fgDark : fgStadt;
    const halo = onDark ? haloDark : haloStadt;

    const s3 = tiersCfg.stufe_3_stadt || {};
    const sz = c.isMajor || c.tier <= 1
      ? (kZoom < 1.35 ? 11.8 : Number(s3.major_px || 13))
      : c.tier === 2
        ? Number(s3.minor_px || 12)
        : Number(s3.village_px || 11);
    const weight = (c.isMajor || c.tier <= 1) && kZoom >= 1.25 ? "700" : "600";
    const fontStr = `${weight} ${sz}px ${FONT_SERIF}`;

    // Sauberer Versatz zum MapLibre-Sprite-Anker (damit Schrift nie durch das Sprite läuft)
    const iconPad = Math.round(clamp((c.tier <= 1 ? 6 : c.tier === 2 ? 4 : 3) * (0.78 + Math.min(kZoom, 4) * 0.18) * c.size, 4, 15));
    let dx = 0;
    let dy = 0;
    let align = "center";
    if (c.labelPos === "top") {
      dy = -(6 + iconPad);
      align = "center";
    } else if (c.labelPos === "left") {
      dx = -(5 + iconPad);
      align = "right";
    } else if (c.labelPos === "right") {
      dx = 5 + iconPad;
      align = "left";
    } else {
      dy = 6 + iconPad;
      align = "center";
    }
    // Dort steht eine große Zeichnung (hires_places.js): Name an der Seite, die hires_labels.js gewählt hat
    const art = appState.hiresStats?.placeFrames?.[c.key ?? c.nameDe]; // links, oben, rechts, unten, Mitte in Daten-Pixeln
    if (art) {
      const px = cssPxPerDataUnit(mapRef.getZoom()) * grown;
      const side = appState.hiresStats.labelSpots?.cities[c.key ?? c.nameDe] ?? (c.labelPos === "top" ? "top" : "bottom");
      if (side === "left" || side === "right") {
        align = side === "left" ? "right" : "left";
        dx = side === "left" ? art[0] * px - 3 : art[2] * px + 3;
        dy = (art[1] * 0.35 + art[3] * 0.65) * px;
      } else {
        align = "center";
        dx = art[4] * px;
        dy = side === "top" ? art[1] * px - sz * 0.75 : art[3] * px + sz * 0.8;
      }
    }
    // Stehen Reisende am Ort, rückt der Name über oder unter ihre Zeichen
    for (const spot of appState.sealSpots || []) {
      const [gx, gy] = projectLngLat(spot.lngLat);
      if (Math.abs(gx - sx) > spot.r || Math.abs(gy - sy - dy) > spot.r + sz * 0.7) continue;
      const up = dy < 0;
      dx = 0;
      align = "center";
      dy = gy - sy + (up ? -1 : 1) * (spot.r + sz * 0.8);
    }

    const label = {
      text: txt,
      sx: sx + dx,
      sy: sy + dy,
      fontStr,
      fontSize: sz,
      fg,
      halo,
      align,
      alpha: fade,
      haloWidth: style === "nacht" ? 3.2 : 2.8,
      placed,
      avoid: others(c.nameDe),
    };
    // Andere Seiten der Zeichnung
    const px = cssPxPerDataUnit(zoomNow) * grown, side = art ? (art[1] * 0.35 + art[3] * 0.65) * px : 0;
    const sides = marks.length && art ? [[art[4] * px, art[3] * px + sz * 0.8, "center"], [art[2] * px + 3, side, "left"], [art[0] * px - 3, side, "right"], [art[4] * px, art[1] * px - sz * 0.75, "center"]].map(([ax, ay, al]) => ({ ...label, sx: sx + ax, sy: sy + ay, align: al })) : [];
    // Deckt der Name ein Zeichen in der Nähe zu, weicht er aus: andere Seite, sonst über oder unter das Zeichen
    ctx.font = fontStr;
    const wide = ctx.measureText(txt).width, covers = (l) => {
      const x0 = l.align === "left" ? l.sx : l.align === "right" ? l.sx - wide : l.sx - wide / 2;
      return travellers.find(([gx, gy, r]) => gx + r * 0.7 > x0 && gx - r * 0.7 < x0 + wide && Math.abs(gy - l.sy) < r * 0.7 + sz * 0.5);
    };
    const travellers = (appState.sealSpots || []).map((s) => [...projectLngLat(s.lngLat), s.r]), hit = covers(label);
    if (hit) {
      const away = [1, -1].map((v) => ({ ...label, sy: hit[1] + v * (hit[2] + sz * 0.8) }));
      if (label.sy < hit[1]) away.reverse();
      for (const l of [...sides, ...away]) if (!covers(l) && drawLabelText(l)) return;
    }
    if (drawLabelText(label)) return;
    for (const l of sides) if (drawLabelText(l)) return; // kein Platz
  }

  /** Flussnamen folgen dem Lauf: im breiten Strom auf dem Wasser, sonst am Ufer entlang. */
  const drawnRivers = new Set();
  function renderRiverLabel(lb, river, text, sz, fontStr, fg, halo, alpha) {
    if (drawnRivers.has(lb.text)) return;
    drawnRivers.add(lb.text);
    ctx.font = fontStr;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    const px = cssPxPerDataUnit(mapRef.getZoom());
    const { spots } = river, track = sz * 0.1, dir2 = dirOf(mapRef.getBearing()), pts = turnedRiver(river, dir2);
    const widths = [...text].map((ch) => ctx.measureText(ch).width + track), total = widths.reduce((a, b) => a + b, 0);
    const soft = Math.max(1, Math.round((sz * 0.9) / px / LABEL_PITCH));
    const at = (t) => { // geglätteter Punkt auf dem Lauf
      let x = 0, y = 0;
      const i0 = Math.floor(t) - soft, i1 = Math.floor(t) + soft + 1, w = t - Math.floor(t);
      for (let i = i0; i <= i1; i++) {
        const q = pts[Math.max(0, Math.min(pts.length - 1, i))], v = i === i0 ? 1 - w : i === i1 ? w : 1;
        x += q[0] * v; y += q[1] * v;
      }
      const n = i1 - i0;
      return [x / n, y / n];
    };
    for (const s of spots) {
      if (px < s.minPx) continue;
      const [mx, my] = projectLngLat(dataToLngLat(...river.pts[s.at]));
      if (mx < -total || mx > viewW + total || my < -total || my > viewH + total) continue;
      const step = 1 / (px * LABEL_PITCH), back = at(s.at - total * 0.5 * step), ahead = at(s.at + total * 0.5 * step);
      const dir = ahead[0] < back[0] || (Math.abs(ahead[0] - back[0]) < 0.15 * Math.abs(ahead[1] - back[1]) && ahead[1] > back[1]) ? -1 : 1; // immer von links lesbar
      const onWater = s.wide * 2 * px > sz * 1.5, off = onWater ? 0 : s.wide * px + sz * 0.8;
      const [ox, oy] = pts[s.at];
      let cursor = -total / 2;
      const glyphs = [...text].map((ch, i) => {
        const t = s.at + (cursor + widths[i] / 2) * step * dir;
        cursor += widths[i];
        const [x, y] = at(t), [ax, ay] = at(t - soft * dir), [bx, by] = at(t + soft * dir);
        const ang = Math.atan2(by - ay, bx - ax), up = s.side * off; // side 1: oberhalb der Zeile
        return { ch, ang, x: mx + (x - ox) * px + Math.sin(ang) * up, y: my + (y - oy) * px - Math.cos(ang) * up };
      });
      const r = sz * 0.55, boxes = glyphs.map((q) => [q.x - r, q.y - r, q.x + r, q.y + r]);
      if (boxes.some((b) => b[0] < 4 || b[2] > viewW - 4 || b[1] < 4 || b[3] > viewH - 4) || !canPlaceBoxes(boxes, placed)) continue;
      for (const q of glyphs) {
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.ang);
        renderHaloFill(q.ch, 0, 0, fg, halo, 2.4, alpha);
        ctx.restore();
      }
      placed.push(...boxes);
    }
  }

  function renderMacroLabel(lb, isTier1) {
    const alpha = zoomBandAlpha(kZoom, lb.minZoom, lb.maxZoom, 0.22, 0.40);
    if (alpha <= 0.02) return;
    const river = lb.typ === "fluss" ? appState.hiresStats?.labelSpots?.rivers[lb.text] : null;
    const spot = appState.hiresStats?.labelSpots?.spots[lb.index];
    const [sx, sy] = projectLngLat(spot ? dataToLngLat(spot[0], spot[1]) : lb.lngLat);
    if (!river && (sx < -260 || sx > viewW + 260 || sy < -100 || sy > viewH + 100)) return;

    let txt = (lang === "en" ? lb.en || lb.text : lb.text || lb.de) || "";
    if (!txt) return;

    const typ = lb.typ;
    const t1Max = (tiersCfg.stufe_1_reich && tiersCfg.stufe_1_reich.max_px) || {};
    const t2Max = (tiersCfg.stufe_2_landschaft && tiersCfg.stufe_2_landschaft.max_px) || {};
    const t4Max = (tiersCfg.stufe_4_detail && tiersCfg.stufe_4_detail.max_px) || {};

    let sz = lb.size * (0.68 + Math.min(kZoom, 2.2) * 0.20);
    if (typ === "reich") {
      txt = txt.toUpperCase();
      sz = clamp(sz, 13, Number(t1Max.reich || 34));
    } else if (typ === "meer") {
      sz = clamp(sz, 13, Number(t1Max.meer || 32));
    } else if (typ === "region" || typ === "wald" || typ === "gebirge") {
      sz = clamp(sz, 11.5, Number(t2Max[typ] || 20));
    } else if (typ === "subregion") {
      sz = clamp(sz, 10.5, Number(t2Max.subregion || 15));
    } else if (typ === "fluss") {
      sz = clamp(sz, 10.0, Number(t4Max.fluss || 13));
    } else if (typ === "tal") {
      sz = clamp(sz, 9.8, Number(t4Max.tal || 12));
    } else {
      sz = clamp(sz, 9.2, Number(t4Max.notiz || 11));
    }

    // Liegt das ganze Kartenblatt im Bild, schrumpft die Schrift mit ihm
    sz *= clamp((DATA_W * cssPxPerDataUnit(mapRef.getZoom())) / 850, 0.58, 1);

    const onDark = style !== "nacht" && (
      Boolean(lb.on_dark) ||
      (typ !== "meer" && isPointInMordorOrShadow(lb.x, lb.y, style, shadow, stormBox, stormAlpha))
    );

    let fg = fgBase;
    let halo = haloBase;
    if (typ === "meer") {
      fg = fgMeer;
      halo = haloMeer;
    } else if (onDark) {
      fg = typ === "subregion"
        ? (stPal.on_dark_sub_fg || fgDark)
        : typ === "tal"
          ? (stPal.on_dark_tal_fg || fgDark)
          : typ === "notiz"
            ? (stPal.on_dark_notiz_fg || fgDark)
            : fgDark;
      halo = haloDark;
    } else if (typ === "fluss") {
      [fg, halo] = RIVER_INK[style] ?? [fgFluss, haloMeer];
    } else if (typ === "subregion") {
      fg = fgSub;
    } else if (typ === "tal") {
      fg = fgTal;
    } else if (typ === "notiz") {
      fg = fgNotiz;
    }

    const isItalic = typ === "wald" || typ === "gebirge" || typ === "meer" || typ === "fluss" || typ === "tal" || typ === "notiz";
    const weight = typ === "reich" ? "700" : typ === "meer" ? "600" : typ === "region" ? "600" : "500";
    const family = isTier1 && typ === "reich" ? FONT_DISPLAY : FONT_SERIF;
    const fontStr = `${isItalic ? "italic " : ""}${weight} ${sz.toFixed(1)}px ${family}`;

    // Tracking sanft mit Zoom & Typ abstimmen
    let track = lb.tracking > 0 ? lb.tracking * clamp(sz / Math.max(12, lb.size), 0.35, 0.95) : 0;
    if (typ === "reich" && track < 1.5) track = Math.round(sz * 0.14);

    // Leichte Transparenz bei Stufe 1 ab hohem Zoom, damit lokale Namen klar dominieren
    const tierDim = isTier1 && kZoom > 1.8 ? clamp(1 - (kZoom - 1.8) * 0.25, 0.55, 1) : 1;

    if (river) {
      renderRiverLabel(lb, river, txt, sz, fontStr, fg, halo, alpha);
      return;
    }
    const label = {
      text: txt,
      sx,
      sy,
      fontStr,
      fontSize: sz,
      fg,
      halo,
      angleDeg: upright(spot?.[2] ?? lb.angle),
      curve: lb.curve,
      tracking: track,
      align: "center",
      alpha: alpha * tierDim,
      haloWidth: isTier1 ? 3.8 : 2.9,
      placed,
      allowEdgeClip: isTier1,
    };
    const avoid = marks.map((m) => m.box); // rückt ein Stück, wenn ein Wahrzeichen darunter steht
    if (avoid.length && drawLabelText({ ...label, dry: true })) for (const [ax, ay] of [[0, 0], [0, 24], [0, -24], [34, 0], [-34, 0], [0, 46], [0, -46], [60, 20], [-60, 20], [60, -20], [-60, -20]]) if (drawLabelText({ ...label, avoid, sx: sx + ax, sy: sy + ay })) return;
    drawLabelText(label);
  }

  // --- Strikte Prioritätsreihenfolge (Null-Überlappungs-Kollisionsliste) ---
  // 1. Haupt-Reisestationen (12 Übersichtsorte)
  for (const c of prepared.majorCities) {
    renderCity(c, 0.0);
  }

  // 2. Reiche & Meere (Stufe 1)
  for (const lb of prepared.tier1Labels) {
    renderMacroLabel(lb, true);
  }

  // 3. Tier-1 & Tier-2 Städte (ab 1.35x)
  for (const c of prepared.tier12Cities) {
    const far = marks.some((m) => m.name === c.nameDe); // ein Wahrzeichen heißt von Anfang an so
    if (far || kZoom >= 1.35) renderCity(c, far ? 0 : 1.35);
  }

  // 4. Regionen, Gebirge, Wälder (Stufe 2)
  for (const lb of prepared.tier2Labels) {
    renderMacroLabel(lb, false);
  }

  // 5. Flüsse, Subregionen, Täler, Notizen (Stufe 4) + Tier-3 Städte (ab 2.45x)
  if (kZoom >= 2.45) {
    for (const c of prepared.tier3Cities) {
      renderCity(c, 2.45);
    }
  }
  for (const lb of prepared.tier4Labels) {
    renderMacroLabel(lb, false);
  }

  // 6. Moria-Kammernamen (ab MORIA_MIN_K wie die Hallen selbst, nur wenn moria-Layer aktiv)
  if (getLayerVisible("moria") && kZoom >= MORIA_MIN_K && moriaOpen(getEffectiveDay())) {
    ensureMoriaLoaded();
    if (moriaLabels.length) {
      const mFg = style === "nacht" ? [232, 214, 174] : style === "farbe" ? [246, 234, 200] : [240, 228, 200];
      const mHalo = style === "nacht" ? [16, 14, 18] : style === "farbe" ? [26, 20, 18] : [46, 32, 22];
      for (const ml of moriaLabels) {
                if (appState.hiresStats?.placeExtents?.[ml.nameDe]) continue; // Tore sind schon als Ort beschriftet
        const [sx, sy] = projectLngLat(ml.lngLat);
        if (sx < -90 || sx > viewW + 90 || sy < -30 || sy > viewH + 30) continue;
        const txt = lang === "en" ? ml.nameEn : ml.nameDe;
        if (!txt) continue;
        const fade = smoothstep((kZoom - MORIA_MIN_K) / 0.35);
        const sz = ml.prio === 1 ? 13 : 11.2;
        const weight = ml.prio === 1 ? "600" : "500";
        drawLabelText({
          text: txt,
          sx,
          sy,
          fontStr: `italic ${weight} ${sz.toFixed(1)}px ${FONT_SERIF}`,
          fontSize: sz,
          fg: mFg,
          halo: mHalo,
          alpha: fade * (ml.prio === 1 ? 0.94 : 0.86),
          haloWidth: 2.6,
          placed,
        });
      }
    }
  }
}

// --- Haupt-Render-Pass (synchron auf map.on('render')) ---
function drawFrame() {
  if (!canvas || !ctx || !mapRef) return;
  if (viewW <= 0 || viewH <= 0) {
    syncCanvasSize();
    if (viewW <= 0 || viewH <= 0) return;
  }

  // Sicherstellen, dass worldRef ggf. nachträglich erkannt wird
  if (appState.world && worldRef !== appState.world) {
    prepareWorld(appState.world);
  }

  const now = wallSec();
  const day = getEffectiveDay();
  const minute = getEffectiveMinute();
  const style = getEffectiveStyle();
  const lang = getEffectiveLang();
  const kZoom = getCurrentKZoom();

  if (prepared) {
    updateAtmosphereState(minute, day, Boolean(appState.playing), false, now);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, viewW, viewH);

  // 1. Atmosphäre & Mondschrift (unter den Labels)
  drawAtmosphereLayer(day, minute, kZoom, style, now);
  drawMondschrift(day, kZoom, style, now);
  // Heere und ihre Anführer bleiben auch unter Mordors Schatten erkennbar
  const gloom = mordorShadowState(day)[1];
  if (gloom > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = `rgba(0, 0, 0, ${0.65 * Math.min(1, gloom)})`;
    if (mapRef.getZoom() < COMPANY_ZOOM[1]) for (const { lngLat, r } of appState.sealSpots || []) {
      const [x, y] = projectLngLat(lngLat);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Um Figuren und Heere im Gelände hellt sich der Schatten weich auf, ohne Rand
    const lift = (x, y, rx, ry, a) => {
      ctx.save();
      ctx.translate(x, y); ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(0, 0, 0, ${a})`); g.addColorStop(0.55, `rgba(0, 0, 0, ${a * 0.8})`); g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };
    const grounds = armyGround(mapRef);
    if (mapRef.getZoom() >= COMPANY_ZOOM[0]) for (const { lngLat } of appState.sealSpots || []) { const [x, y] = projectLngLat(lngLat); if (!grounds.some(([gx, gy, rx, ry]) => Math.hypot((x - gx) / rx, (y - gy) / ry) < 0.6)) lift(x, y - 12, 90, 70, 0.5 * gloom); }
    for (const [x, y, rx, ry] of grounds) lift(x, y, rx, ry, 0.6 * gloom);
    ctx.restore();
  }
  drawArmies(mapRef, ctx, dpr, viewW, viewH);

  // 2. Messerscharfe Typografie (oberste Ebene, 0 Überlappungen, keine City-Icons!)
  // Die Schrift endet am gedruckten Rahmen, nicht auf dem Tisch
  ctx.save();
  ctx.beginPath();
  for (const [x, y] of [[0, 0], [DATA_W, 0], [DATA_W, DATA_H], [0, DATA_H]]) ctx.lineTo(...projectData(x, y));
  ctx.closePath();
  ctx.clip();
  drawTypographyLayer(day, kZoom, style, lang);
  ctx.restore();

  lastRenderMs = nowMs();
}

function requestDraw() {
  if (scheduledDrawRaf != null) {
    cancelAnimationFrame(scheduledDrawRaf);
    scheduledDrawRaf = null;
  }
  if (mapRef) {
    drawFrame();
    syncAnimLoop();
  }
}

/**
 * Coalesced Draw für hochfrequente Events (z. B. EV.CAMERA_MOVE):
 * Vermeidet 2–4× doppelte synchrone drawFrame()-Aufrufe pro Pan/Zoom-Frame,
 * da map.on("render") bereits synchron am Ende jedes MapLibre-Frames zeichnet.
 */
function scheduleDraw() {
  if (!mapRef || scheduledDrawRaf != null) return;
  const markMs = nowMs();
  // Falls map.on("render") im selben Frame (< 4 ms) bereits gezeichnet hat, nur Animations-Loop abgleichen
  if (markMs - lastRenderMs < 4) {
    syncAnimLoop();
    return;
  }
  scheduledDrawRaf = requestAnimationFrame(() => {
    scheduledDrawRaf = null;
    if (!mapRef) return;
    if (lastRenderMs < markMs - 4) {
      drawFrame();
    }
    syncAnimLoop();
  });
}

// --- High-Res Canvas-Größensynchronisierung (ResizeObserver) ---
function syncCanvasSize() {
  if (!canvas || !ctx) return;
  const parent = canvas.parentElement || canvas;
  const cw = Math.max(0, Math.round(canvas.clientWidth || parent.clientWidth || 0));
  const ch = Math.max(0, Math.round(canvas.clientHeight || parent.clientHeight || 0));
  const nextDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

  if (cw === viewW && ch === viewH && nextDpr === dpr && canvas.width > 0 && canvas.height > 0) {
    return;
  }
  viewW = cw;
  viewH = ch;
  dpr = nextDpr;
  canvas.width = Math.max(1, Math.round(viewW * dpr));
  canvas.height = Math.max(1, Math.round(viewH * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (mapRef) drawFrame();
}

// --- MapLibre anbinden ---
function onMapReady({ map } = {}) {
  const m = map || appState.map;
  if (!m) return;
  mapRef = m;

  if (boundMap && boundMap !== m) {
    try {
      if (onMapRenderBound) boundMap.off("render", onMapRenderBound);
      if (onMapResizeBound) boundMap.off("resize", onMapResizeBound);
    } catch (_) {
      // ignoriert
    }
  }
  if (boundMap !== m) {
    boundMap = m;
    onMapRenderBound = () => {
      const hadScheduled = scheduledDrawRaf != null;
      if (hadScheduled) {
        cancelAnimationFrame(scheduledDrawRaf);
        scheduledDrawRaf = null;
      }
      drawFrame();
      if (hadScheduled) syncAnimLoop();
    };
    onMapResizeBound = () => {
      syncCanvasSize();
      drawFrame();
    };
    m.on("render", onMapRenderBound);
    m.on("resize", onMapResizeBound);
  }

  if (appState.world && worldRef !== appState.world) {
    prepareWorld(appState.world);
  }

  syncCanvasSize();
  ensureMoriaLoaded();
  requestDraw();
}

// --- Öffentlicher Einstiegspunkt ---
export function initOverlayFx() {
  if (initialized) return;
  initialized = true;

  canvas = document.getElementById("fx-canvas");
  if (!canvas) {
    console.warn("[OverlayFx] #fx-canvas nicht gefunden.");
    initialized = false;
    return;
  }
  ctx = canvas.getContext("2d");
  if (!ctx) {
    console.warn("[OverlayFx] 2D-Kontext konnte nicht erstellt werden.");
    initialized = false;
    return;
  }

  // Sofort verfügbare Zustände auslesen (nicht auf initiales EV.WORLD_READY warten!)
  if (appState.world) {
    prepareWorld(appState.world);
  }

  // High-Res Canvas-Größe über ResizeObserver exakt synchron halten
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => syncCanvasSize());
    resizeObserver.observe(canvas);
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener("resize", syncCanvasSize);
  syncCanvasSize();

  // Moria-Hallen frühzeitig einmalig laden
  ensureMoriaLoaded();

  // Sobald UncialAntiqua geladen ist, automatisch neu zeichnen
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestDraw()).catch(() => {});
  }

  // Event-Bus-Verdrahtung
  bus.on(EV.WORLD_READY, ({ world } = {}) => {
    if (world || appState.world) {
      prepareWorld(world || appState.world);
      requestDraw();
    }
  });
  bus.on(EV.MAP_READY, onMapReady);
  bus.on(EV.CAMERA_MOVE, () => scheduleDraw());
  bus.on(EV.TIME_CHANGE, ({ source } = {}) => {
    if (prepared) {
      const forcedJump = source === "jump" || source === "scrub" || source === "event" || source === "init";
      updateAtmosphereState(getEffectiveMinute(), getEffectiveDay(), Boolean(appState.playing), forcedJump, wallSec());
    }
    if (appState.playing && animActive) return; // im laufenden Film zeichnet das nächste Bild, nicht jede Änderung der Uhr
    requestDraw();
  });
  bus.on(EV.PLAY_TOGGLE, () => requestDraw());
  bus.on(EV.STYLE_CHANGE, () => requestDraw());
  bus.on(EV.LANG_CHANGE, () => requestDraw());
  bus.on(EV.LAYER_CHANGE, () => requestDraw());

  // Falls die Karte bereits existiert, sofort synchronisieren
  if (appState.map) {
    onMapReady({ map: appState.map });
  }
}
