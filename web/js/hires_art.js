/**
 * Prozedurale Vektor-Kunst (hires_art.js): Berge, Wälder, Hügel, Büsche, Felsen & Helden-Wahrzeichen
 * (Schicksalsberg, Barad-dûr, Leuchtfeuer-Gipfel) als echte, weltgekoppelte Polygone.
 *
 * Warum Vektor statt Sprite?  Rastersprites werden im Nahzoom unscharf und wiederholen sich.
 * Hier wird JEDES Objekt aus seiner Koordinate deterministisch (Seed) neu "gezeichnet":
 *   - unendlich scharf (Polygone skalieren mit der Karte, Linienstärken sind weltgekoppelt)
 *   - jedes Objekt ist individuell (Gipfelzahl, Grat, Schneegrenze, Krone, Äste ...)
 *   - Positionen/Größen identisch zu den Raster-Sprites (symbols*.geojson), die darunter ausblenden
 *
 * Dieses Modul zeichnet nur. Welche Objekte wann gezeichnet werden, entscheidet hires_worker.js
 * (läuft im Hintergrund), eingebunden wird das Ergebnis über hires_layer.js.
 */

import { dataToLngLat } from "./proj.js";
import { rangeAt } from "./ranges.js";

// ---------------------------------------------------------------------------------------------- Töne
export const TONE = Object.freeze({
  INK: 0, ROCK_D: 1, ROCK_M: 2, ROCK_L: 3, SNOW: 4, SNOW_S: 5, BARK: 6, BARK_D: 7,
  LEAF_D: 8, LEAF_M: 9, LEAF_L: 10, LEAF_Y: 11, PINE_D: 12, PINE_M: 13, PINE_L: 14,
  MIRK_D: 15, MIRK_M: 16, MALL_M: 17, MALL_L: 18, JUNG_M: 19, JUNG_L: 20,
  MORD_D: 21, MORD_M: 22, LAVA: 23, LAVA_H: 24, SHADOW: 25, HILL_M: 26, HILL_L: 27, HILL_D: 28,
  ASH: 29, CAIRN: 30, MOSS: 31, STONE: 32, STONE_L: 33, GRASS: 34, GRASS_L: 35,
  TOWER_D: 36, TOWER_M: 37, WINDOW: 38, GLOW: 39, HATCH: 40, BARK_L: 41, MALL_BARK: 42,
  // Bauwerke (hires_places.js)
  WHITE: 43, WHITE_D: 44, ROOF_R: 45, ROOF_RD: 46, ROOF_B: 47, ROOF_BD: 48, GOLD: 49, GOLD_D: 50,
  THATCH: 51, THATCH_D: 52, WATER: 53, WATER_L: 54, FOAM: 55, GHOST: 56, GHOST_D: 57, MIST: 58,
  SAND: 59, SAND_D: 60, DOOR: 61, EARTH: 62, SMOKE: 63,
});

/** Reine Farben je Stil. Gezeichnet wird mit PALETTES, dort sind sie auf das Papier abgestimmt. */
const PIGMENTS = {
  papier: {
    0: "rgba(84,60,38,0.86)", 1: "#8c7960", 2: "#b8a483", 3: "#d9cdab", 4: "#f6f1e4", 5: "#cdc4ae",
    6: "#7b5b3b", 7: "#51392a", 8: "#6e7a52", 9: "#8c9a63", 10: "#b4ba86", 11: "#a49e62",
    12: "#4f5e44", 13: "#68784f", 14: "#8b9969", 15: "#3b4134", 16: "#535b44", 17: "#cfa94f", 18: "#ecd48a",
    19: "#7f9a52", 20: "#a9bd6c", 21: "#3b3131", 22: "#5e4f49", 23: "#a8482a", 24: "#d99a56",
    25: "rgba(48,36,24,0.26)", 26: "#b3a773", 27: "#d0c693", 28: "#8e865a", 29: "#6b6059", 30: "#5b4b3d",
    31: "#7f8d4b", 32: "#a9a191", 33: "#d0c9b5", 34: "#8f9b5c", 35: "#b5bd7d", 36: "#2f2727", 37: "#4b4140",
    38: "#e3b765", 39: "rgba(206,150,84,0.40)", 40: "rgba(84,60,38,0.40)", 41: "#a58257", 42: "#c9c1ae",
    43: "#f3ecda", 44: "#cbbfa3", 45: "#a85a3e", 46: "#7d3f2b", 47: "#5d7f92", 48: "#3f5d70", 49: "#d9ae45", 50: "#a87b2b",
    51: "#ceab60", 52: "#9a7a40", 53: "#7fa5a8", 54: "#aecbc8", 55: "#edf3ea", 56: "#9fd3ae", 57: "#5b9478", 58: "rgba(176,178,146,0.30)",
    59: "#dcbd88", 60: "#ab8857", 61: "#48763f", 62: "#b09468", 63: "rgba(120,108,92,0.30)",
  },
  farbe: {
    0: "rgba(66,50,34,0.84)", 1: "#766b66", 2: "#a39785", 3: "#d2c9b4", 4: "#fbfdff", 5: "#c3d0e2",
    6: "#7d5636", 7: "#4c3320", 8: "#2f6b34", 9: "#4b9440", 10: "#86c25a", 11: "#6ea544",
    12: "#1f4a32", 13: "#2d6a42", 14: "#4d8d59", 15: "#1b3a2f", 16: "#2b5040", 17: "#e0b23a", 18: "#fbe27c",
    19: "#58a03a", 20: "#98cf55", 21: "#2a2326", 22: "#4a3c3d", 23: "#f2601a", 24: "#ffd25a",
    25: "rgba(24,30,16,0.30)", 26: "#8aae5f", 27: "#b4d27c", 28: "#5f8844", 29: "#625852", 30: "#574638",
    31: "#6c9a3c", 32: "#9a9486", 33: "#cdc8b8", 34: "#6fa84a", 35: "#9fd062", 36: "#262022", 37: "#473b3c",
    38: "#ffd65c", 39: "rgba(255,170,60,0.5)", 40: "rgba(66,50,34,0.40)", 41: "#b48c5c", 42: "#d6d3c8",
    43: "#fbf7ec", 44: "#c9c3b6", 45: "#b9502f", 46: "#84341f", 47: "#3f7fae", 48: "#285a82", 49: "#f0be3c", 50: "#b57f1e",
    51: "#dcb255", 52: "#a27a33", 53: "#4f94bd", 54: "#8fc6df", 55: "#f4fbff", 56: "#8be8ac", 57: "#3f9a6e", 58: "rgba(120,235,165,0.28)",
    59: "#e6c081", 60: "#b38648", 61: "#3a8a38", 62: "#ad8a58", 63: "rgba(110,104,100,0.32)",
  },
  nacht: {
    0: "rgba(12,15,24,0.88)", 1: "#4a4a60", 2: "#6c6c86", 3: "#9494aa", 4: "#dde6f2", 5: "#9aa8c0",
    6: "#5a4636", 7: "#33271f", 8: "#27472f", 9: "#356a3d", 10: "#5b8d59", 11: "#4c7a3c",
    12: "#17352b", 13: "#21493a", 14: "#38665a", 15: "#121f20", 16: "#1d3631", 17: "#b8913a", 18: "#e6cf80",
    19: "#3f7a38", 20: "#6aa14c", 21: "#18141c", 22: "#352c34", 23: "#ff6a22", 24: "#ffd070",
    25: "rgba(2,4,10,0.40)", 26: "#4d6a46", 27: "#6b8c5c", 28: "#34502f", 29: "#4a4650", 30: "#46382e",
    31: "#4a7234", 32: "#6e6e7e", 33: "#9a9aaa", 34: "#44703a", 35: "#6f9a52", 36: "#14111a", 37: "#2f2830",
    38: "#ffcf66", 39: "rgba(255,160,60,0.45)", 40: "rgba(4,6,12,0.55)", 41: "#7a5e44", 42: "#a9a8b6",
    43: "#c9ccdc", 44: "#83869f", 45: "#7c4036", 46: "#542a26", 47: "#40607f", 48: "#293f59", 49: "#cfa23e", 50: "#8a6726",
    51: "#93773f", 52: "#65502b", 53: "#29475f", 54: "#4a7391", 55: "#b9cfe0", 56: "#7fe0a6", 57: "#357a5b", 58: "rgba(110,230,160,0.24)",
    59: "#a08a66", 60: "#6d5b42", 61: "#356a3a", 62: "#5a4a3c", 63: "rgba(150,150,175,0.20)",
  },
};

/**
 * Gemeinsamer Lasurton: Alle Farben rücken ein Stück zum Papier und verlieren Sättigung. So gehören
 * Berge, Häuser und Gelände zu einem Bild. Glut, Feuer, Fenster und Linien behalten ihre Farbe.
 */
const WASH = {
  farbe: { grey: 0.12, mix: 0.10, to: [190, 184, 142] },
  nacht: { grey: 0.24, mix: 0.18, to: [46, 56, 74] },
};
const PURE = new Set([TONE.INK, TONE.HATCH, TONE.SHADOW, TONE.LAVA, TONE.LAVA_H, TONE.GLOW, TONE.WINDOW, TONE.MIST, TONE.SMOKE]);

function washed(css, { grey, mix, to }) {
  const rgb = [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16));
  const lum = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
  return `#${rgb.map((v, i) => Math.round(lerp(lerp(v, lum, grey), to[i], mix)).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Der Papierstil ist eine Federzeichnung: Jede Farbe wird nach ihrer Helligkeit zu einem Braunton zwischen
 * Tusche und Pergament, nur ein Hauch des Farbtons bleibt. Dieselbe Skala steht im Export (_sepia).
 */
const SEPIA = [[0, [44, 29, 18]], [0.3, [104, 78, 52]], [0.6, [174, 148, 110]], [0.8, [222, 203, 166]], [1, [247, 238, 216]]];
export function sepia([r, g, b], keep = 0.13) {
  const l = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  const i = Math.max(1, SEPIA.findIndex(([at]) => at >= l));
  const [a, from] = SEPIA[i - 1], [z, to] = SEPIA[i];
  return [r, g, b].map((v, k) => Math.max(0, Math.min(255, Math.round(lerp(from[k], to[k], (l - a) / (z - a)) + (v - l * 255) * keep))));
}
const sepiaCss = (css) => (css[0] === "#" ? `#${sepia([1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16))).map((v) => v.toString(16).padStart(2, "0")).join("")}` : css);

export const PALETTES = Object.fromEntries(Object.entries(PIGMENTS).map(([style, pal]) => [
  style,
  Object.fromEntries(Object.entries(pal).map(([t, css]) => [t, PURE.has(Number(t)) || css[0] !== "#" ? css : style === "papier" ? sepiaCss(css) : washed(css, WASH[style])])),
]));

/** MapLibre-Ausdruck: Ton-Code -> Farbe, je Stil. */
export function buildToneColorExpression(styleName) {
  const pal = PALETTES[styleName] || PALETTES.papier;
  const expr = ["match", ["get", "t"]];
  for (const k of Object.keys(pal)) expr.push(Number(k), pal[k]);
  expr.push(pal[2]);
  return expr;
}

// ---------------------------------------------------------------------------------------------- Zufall
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashXY(x, y, salt = 0) {
  let h = 2166136261 ^ salt;
  const a = Math.round(x * 10) | 0;
  const b = Math.round(y * 10) | 0;
  h = Math.imul(h ^ (a & 0xffff), 16777619);
  h = Math.imul(h ^ ((a >>> 16) & 0xffff), 16777619);
  h = Math.imul(h ^ (b & 0xffff), 16777619);
  h = Math.imul(h ^ ((b >>> 16) & 0xffff), 16777619);
  return h >>> 0;
}

// ---------------------------------------------------------------------------------------------- Geometrie
const TAU = Math.PI * 2;

export function lerp(a, b, t) { return a + (b - a) * t; }

export function blob(cx, cy, rx, ry, n, rng, jit = 0.14, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    const r = 1 + (rng() - 0.5) * 2 * jit;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  return pts;
}

function centroid(pts) {
  let sx = 0, sy = 0;
  for (const p of pts) { sx += p[0]; sy += p[1]; }
  return [sx / pts.length, sy / pts.length];
}

const NIB = 0.6; // Federbreite: Anteil der in den Zeichnungen angegebenen Konturstärke

/** Umriss um eine Federbreite nach außen. */
function grow(pts, width) {
  const d = width * NIB;
  const [cx, cy] = centroid(pts);
  return pts.map(([x, y]) => {
    const dx = x - cx, dy = y - cy;
    const l = Math.hypot(dx, dy) || 1;
    return [x + (dx / l) * d, y + (dy / l) * d];
  });
}

export function chaikin(pts, iters = 1, closed = true) {
  let cur = pts;
  for (let it = 0; it < iters; it++) {
    const out = [];
    const n = cur.length;
    const last = closed ? n : n - 1;
    if (!closed) out.push(cur[0]);
    for (let i = 0; i < last; i++) {
      const a = cur[i], b = cur[(i + 1) % n];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    if (!closed) out.push(cur[n - 1]);
    cur = out;
  }
  return cur;
}

/** Dünner Strich als Viereck (konische Breite w0 -> w1). */
export function stroke(x0, y0, x1, y1, w0, w1 = w0) {
  const dx = x1 - x0, dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l;
  return [
    [x0 + nx * w0 * 0.5, y0 + ny * w0 * 0.5],
    [x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5],
    [x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5],
    [x0 - nx * w0 * 0.5, y0 - ny * w0 * 0.5],
  ];
}

/** Polylinie (Mittellinie) -> Band mit variabler Breite. */
export function ribbon(path, wStart, wEnd) {
  const left = [], right = [];
  const n = path.length;
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    const w = lerp(wStart, wEnd, n === 1 ? 0 : i / (n - 1)) * 0.5;
    left.push([path[i][0] + nx * w, path[i][1] + ny * w]);
    right.push([path[i][0] - nx * w, path[i][1] - ny * w]);
  }
  return left.concat(right.reverse());
}

/** x-Koordinate einer (monoton fallenden/steigenden) Polylinie bei gegebenem y (lineare Interpolation). */
function xAtY(poly, y) {
  let best = poly[0][0];
  for (let i = 0; i < poly.length - 1; i++) {
    const a = poly[i], b = poly[i + 1];
    if ((a[1] <= y && b[1] >= y) || (a[1] >= y && b[1] <= y)) {
      const dy = b[1] - a[1];
      const t = Math.abs(dy) < 1e-9 ? 0 : (y - a[1]) / dy;
      return lerp(a[0], b[0], t);
    }
    best = b[0];
  }
  return best;
}

// ---------------------------------------------------------------------------------------------- Auftrag
/**
 * Wie eine Fläche aufs Papier kommt (vierter Wert von add):
 *   a: Deckkraft, soft: läuft vom Kern zum Rand aus, feather: weicher Saum dieser Breite,
 *   foot: { y, len } löst die Fläche nach unten auf, ganz verschwunden ab y, voll da ab y - len.
 */
let fxCount = 0;
export const fx = (o) => ({ ...o, id: ++fxCount });

/** Verschiebt und skaliert einen Auftrag mit der Zeichnung, zu der er gehört. */
export function placeFx(f, y, scale) {
  if (!f) return f;
  return { ...f, feather: f.feather && f.feather * scale, foot: f.foot && { y: y + f.foot.y * scale, len: f.foot.len * scale } };
}

/** Schlüssel, unter dem Flächen gleicher Ebene, Farbe und Art gesammelt werden. */
export const itemKey = (sub, tone, f) => (f ? f.id : 0) * 1e7 + sub * 64 + tone;

/** Stift, dessen Striche alle unten auslaufen: So wachsen Berge und Hügel aus dem Gelände. */
const footed = (acc, y, len) => {
  const f = fx({ foot: { y, len } });
  return { add: (sub, tone, ring) => acc.add(sub, tone, ring, f) };
};

// ---------------------------------------------------------------------------------------------- Akkumulator
class Acc {
  constructor(sortBase, toneMap = null) {
    this.base = sortBase * 1024; // Platz für die Ebenen eines Objekts, wie in hires_small.js
    this.toneMap = toneMap;
    this.items = new Map();
  }
  add(sub, rawTone, ring, f = null) {
    if (!ring || ring.length < 3) return;
    const tone = this.toneMap?.[rawTone] ?? rawTone;
    const key = itemKey(sub, tone, f);
    let it = this.items.get(key);
    if (!it) { it = { sub, tone, fx: f, polys: [] }; this.items.set(key, it); }
    it.polys.push(ring);
  }
  flush(out) {
    for (const it of this.items.values()) {
      if (out.raw) { out.raw(this.base + it.sub, it.tone, it.polys, it.fx); continue; }
      const polys = it.polys.map((ring) => {
        const r = ring.map(([x, y]) => dataToLngLat(x, y).map((v) => Math.round(v * 1e5) / 1e5));
        r.push(r[0]);
        return [r];
      });
      out.push({
        type: "Feature",
        properties: { t: it.tone, sk: this.base + it.sub },
        geometry: polys.length === 1
          ? { type: "Polygon", coordinates: polys[0] }
          : { type: "MultiPolygon", coordinates: polys },
      });
    }
  }
}

// ---------------------------------------------------------------------------------------------- Berge
const MTN_KINDS = {
  snow: { rough: 0.10, exp: 0.95, snow: true, tones: "rock", round: false, meadow: true },
  sharp: { rough: 0.16, exp: 1.0, snow: true, tones: "rock", round: false, meadow: false },
  crag: { rough: 0.22, exp: 1.05, snow: false, tones: "rock", round: false, meadow: false, ledges: true },
  round: { rough: 0.06, exp: 0.62, snow: false, tones: "rock", round: true, meadow: true },
  mordor: { rough: 0.24, exp: 1.0, snow: false, tones: "mordor", round: false, meadow: false, ledges: true, lava: true },
  // Berge mit schlechtem Ruf: dunkler Fels, aber ohne Glut (Gundabad, Dwimorberg)
  grim: { rough: 0.2, exp: 1.0, snow: true, tones: "grim", round: false, meadow: false, ledges: true },
};

function mountainKindFromSprite(sprite) {
  if (sprite.startsWith("mtn_snow") || sprite === "mtn_caradhras" || sprite === "mtn_erebor") return "snow";
  if (sprite.startsWith("mtn_sharp")) return "sharp";
  if (sprite.startsWith("mtn_crag") || sprite === "detail_alpine_crag") return "crag";
  if (sprite.startsWith("mtn_round")) return "round";
  if (sprite === "mtn_gundabad") return "grim";
  if (sprite.startsWith("mtn_mordor")) return "mordor";
  return "sharp";
}

export function buildPeak(sink, subBase, o, rng) {
  const K = { ...MTN_KINDS[o.kind], ...o.style };
  const { px, baseY } = o;
  const hw = o.hw * (K.slim ?? 1), H = (baseY - o.topY) * (K.tall ?? 1), topY = baseY - H;
  const acc = footed(sink, baseY + hw * 0.16, hw * 0.16 + H * 0.2);
  const rough = K.rough * (o.rough || 1);
  const mord = K.tones === "mordor";
  const [tLight, tDark, tFacet] = {
    rock: [TONE.ROCK_M, TONE.ROCK_D, TONE.ROCK_L],
    grim: [TONE.ROCK_D, TONE.MORD_M, TONE.ROCK_M],
    mordor: [TONE.MORD_M, TONE.MORD_D, TONE.MORD_M],
    ash: [TONE.ASH, TONE.MORD_M, TONE.STONE],
  }[K.tones];

  // Flanken
  const nL = 3 + ((rng() * 3) | 0), nR = 3 + ((rng() * 3) | 0);
  const hwR = hw * (0.88 + rng() * 0.26);
  let L = [[px - hw, baseY]];
  for (let i = 1; i <= nL; i++) {
    const t = i / (nL + 1);
    let x = lerp(px - hw, px, Math.pow(t, 0.92));
    let y = lerp(baseY, topY, Math.pow(t, K.exp));
    x += (rng() - 0.5) * hw * rough;
    if (K.ledges && i % 2 === 0) y += H * 0.05 * (rng() - 0.2);
    L.push([x, y]);
  }
  const peak = [px + (rng() - 0.5) * hw * 0.12 + hw * (K.lean ?? 0), topY];
  L.push(peak);
  let R = [];
  for (let i = nR; i >= 1; i--) {
    const t = i / (nR + 1);
    let x = lerp(px + hwR, px, Math.pow(t, 0.92));
    let y = lerp(baseY, topY, Math.pow(t, K.exp));
    x += (rng() - 0.5) * hw * rough;
    if (K.ledges && i % 2 === 1) y += H * 0.05 * (rng() - 0.2);
    R.push([x, y]);
  }
  const footR = [px + hwR, baseY];
  if (K.round) {
    if (K.dome) L.splice(-1, 1, [peak[0] - hw * K.dome, topY + H * 0.07], [peak[0] - hw * K.dome * 0.2, topY], [peak[0] + hw * K.dome * 0.8, topY + H * 0.05]);
    const line = chaikin(L.concat(R, [footR]), 2, false).slice(0, -1);
    let top = 0;
    line.forEach((p, i) => { if (p[1] < line[top][1]) top = i; });
    peak[0] = line[top][0]; peak[1] = line[top][1];
    L = line.slice(0, top).concat([peak]);
    R = line.slice(top + 1);
  }
  // Fuß: Bergrippen laufen verschieden weit ins Tal aus, dazwischen greifen Kerben hinein. Keine gerade Kante.
  const bottom = [], ribs = [];
  const nRib = 3 + ((rng() * 3) | 0);
  for (let i = nRib * 2 - 1; i >= 1; i--) {
    const f = (i + (rng() - 0.5) * 0.6) / (nRib * 2);
    const rib = i % 2 === 1;
    const p = [lerp(px - hw, px + hwR, f), baseY + hw * (rib ? 0.10 + rng() * 0.13 : -0.05 + rng() * 0.07)];
    bottom.push(p);
    if (rib) ribs.push(p);
  }
  const ring = L.concat(R, [footR], bottom);

  // Kontur nur an den Flanken, zum Fuß hin auslaufend: unten stünde sie als Strich vor dem Berg dahinter
  const inkW = Math.max(0.28, hw * 0.045);
  const flank = L.concat(R, [footR]);
  const nF = flank.length - 1;
  const outer = grow(ring, inkW).slice(0, nF + 1).map((p, i) => {
    const k = Math.min(1, Math.min(i, nF - i) / Math.max(1, nF * 0.18));
    return [lerp(flank[i][0], p[0], k), lerp(flank[i][1], p[1], k)];
  });
  acc.add(subBase, TONE.INK, outer.concat(bottom));
  acc.add(subBase + 1, tLight, ring);

  // Terminator (Licht von links oben)
  const term = [peak.slice()];
  const m = 4 + ((rng() * 3) | 0);
  const tEndX = px - hw * 0.12 + (rng() - 0.5) * hw * 0.3;
  for (let j = 1; j <= m; j++) {
    const t = j / m;
    const zig = (j % 2 ? 1 : -1) * hw * (K.round ? 0.02 : 0.07) * (j === m ? 0 : 1);
    term.push([lerp(peak[0], tEndX, t) + zig, lerp(peak[1], baseY, t)]);
  }
  const rightRev = [footR].concat(R.slice().reverse());
  const shadowPoly = term.concat(bottom.filter((p) => p[0] > tEndX).reverse(), rightRev);
  // Lichtfacette links
  const lf = [peak.slice()];
  for (let i = L.length - 2; i >= Math.max(1, Math.floor(L.length * 0.35)); i--) lf.push(L[i].slice());
  lf.push([px - hw * 0.30, lerp(topY, baseY, 0.68)]);
  lf.push([px - hw * 0.12, lerp(topY, baseY, 0.38)]);
  acc.add(subBase + 2, tFacet, lf);

  // Wiesengürtel (alpine Matten) unten
  if (K.meadow) {
    const yb = baseY - H * (0.08 + rng() * 0.06);
    const xl = xAtY(L, yb), xr = xAtY([peak].concat(R, [footR]), yb);
    const band = [[xl, yb]];
    const segs = 8;
    for (let s = 1; s < segs; s++) band.push([lerp(xl, xr, (s + (rng() - 0.5) * 0.5) / segs), yb + H * (s % 2 ? -0.03 - rng() * 0.07 : 0.05)]);
    band.push([xr, yb], footR, ...bottom, L[0]);
    for (let i = 1; i < L.length && L[i][1] > yb; i++) band.push(L[i]);
    acc.add(subBase + 2, TONE.HILL_M, band);
  }

  acc.add(subBase + 3, tDark, shadowPoly);

  // Runsen zwischen den Rippen: auf der Lichtseite dunkel, auf der Schattenseite hell abgesetzt
  for (const [rx, ry] of ribs) {
    const up = 0.22 + rng() * 0.22;
    const head = [lerp(rx, peak[0], up * 0.75), baseY - H * up];
    const lit = rx < tEndX;
    const side = hw * (0.07 + rng() * 0.07) * (lit ? 1 : -1);
    acc.add(subBase + 3, lit ? tDark : tLight, [head, [rx + side, baseY - hw * 0.01], [rx, ry], [lerp(rx, head[0], 0.5) - side * 0.12, lerp(ry, head[1], 0.5)]]);
  }

  // Schneekappe
  if (K.snow) {
    const yS = topY + H * ((K.snowLine ?? 0.30) + rng() * 0.14);
    const xl = xAtY(L, yS), xr = xAtY([peak].concat(R), yS);
    const teeth = [];
    const nT = 4 + ((rng() * 3) | 0);
    for (let s = nT; s >= 0; s--) {
      const f = s / nT;
      const dy = s === 0 || s === nT ? 0 : (s % 2 ? 1 : -0.4) * H * (0.05 + rng() * 0.05);
      teeth.push([lerp(xl, xr, f), yS + dy]);
    }
    const leftAbove = L.filter((p) => p[1] < yS && p !== peak);
    const rightAbove = R.filter((p) => p[1] < yS);
    const ringS = [peak.slice()].concat(rightAbove.slice().reverse().length ? rightAbove : [], [[xr, yS]], teeth.slice().reverse().slice(1, -1), [[xl, yS]], leftAbove.slice().reverse());
    acc.add(subBase + 4, TONE.SNOW, ringS);
    // Schatten-Schnee rechts der Terminatorlinie
    const xt = xAtY(term, yS);
    const sRing = [peak.slice()].concat(rightAbove, [[xr, yS]]);
    const back = teeth.slice().reverse().slice(1, -1).filter((p) => p[0] > xt);
    sRing.push(...back, [xt, yS]);
    const termAbove = term.filter((p) => p[1] < yS).reverse();
    sRing.push(...termAbove);
    acc.add(subBase + 5, TONE.SNOW_S, sRing);
  }

  // Gesteinsschichten: leicht geneigte Bänder von Flanke zu Flanke, in der Mitte unterbrochen
  for (let i = 0; i < (K.bands ?? 0); i++) {
    const yb = topY + H * (0.3 + (0.52 * (i + 0.5)) / K.bands + (rng() - 0.5) * 0.05), tilt = H * 0.05;
    const xl = xAtY(L, yb), xr = xAtY([peak].concat(R, [footR]), yb), gap = 0.3 + rng() * 0.4;
    for (const [a, b] of [[0.05, gap - 0.06], [gap + 0.06, 0.95]]) {
      const at = (f, d = 0) => [lerp(xl, xr, f), yb + tilt * (f - 0.5) + d];
      acc.add(subBase + 6, TONE.HATCH, ribbon([at(a), at((a + b) / 2, H * 0.012), at(b)], hw * 0.03, hw * 0.05));
    }
  }

  // Lava-Risse für Mordor-Gebirge
  if (K.lava && rng() < 0.55) {
    let cx = px + (rng() - 0.5) * hw * 0.3, cy = topY + H * 0.25;
    const path = [[cx, cy]];
    for (let i = 0; i < 4; i++) { cx += (rng() - 0.5) * hw * 0.3; cy += H * 0.16; path.push([cx, cy]); }
    acc.add(subBase + 6, TONE.LAVA, ribbon(path, hw * 0.05, hw * 0.015));
  }

  // Schraffur im Schatten
  const nH = 3 + ((rng() * 5) | 0);
  for (let s = 0; s < nH; s++) {
    const y0 = topY + H * (0.22 + rng() * 0.6);
    const xt = xAtY(term, y0), xr = xAtY([peak].concat(R, [footR]), y0);
    if (xr - xt < hw * 0.12) continue;
    const xs = lerp(xt, xr, 0.12 + rng() * 0.7);
    const len = H * (0.09 + rng() * 0.12);
    acc.add(subBase + 6, TONE.HATCH, stroke(xs, y0, xs - len * 0.28, y0 + len, Math.max(0.2, hw * 0.022), Math.max(0.1, hw * 0.006)));
  }
  // Grat-Linie (Lichtkante)
  const ridge = L.slice(Math.max(1, L.length - 4));
  for (let i = 0; i < ridge.length - 1; i++) {
    acc.add(subBase + 7, TONE.ROCK_L, stroke(ridge[i][0], ridge[i][1], ridge[i + 1][0], ridge[i + 1][1], Math.max(0.2, hw * 0.02)));
  }
}

export const MTN_FOOT = 0.44; // Abstand Mitte bis Fuß, Anteil der Höhe
function buildMountain(acc, obj, rng) {
  const kind = obj.big && obj.sprite.startsWith("mtn_crag") ? "grim" : mountainKindFromSprite(obj.sprite); // Dwimorberg
  const { x: cx, y: cy, w, h } = obj;
  const style = obj.big ? undefined : rangeAt(cx, cy)?.style;
  const baseY = cy + h * MTN_FOOT;
  const H = h * 0.9;
  const nPk = obj.big ? 3 : 1 + (rng() < 0.55 ? 1 : 0) + (rng() < 0.22 ? 1 : 0);
  const main = { kind, style, px: cx + (rng() - 0.5) * w * 0.14, topY: baseY - H * (0.92 + rng() * 0.08), baseY, hw: w * (0.34 + rng() * 0.08), rough: 1 };
  const side = [];
  for (let i = 1; i < nPk; i++) {
    const dir = i % 2 ? -1 : 1;
    side.push({
      kind, style, px: main.px + dir * w * (0.22 + rng() * 0.14), topY: baseY - H * (0.46 + rng() * 0.26),
      baseY: baseY - h * 0.03, hw: main.hw * (0.6 + rng() * 0.2), rough: 1.1,
    });
  }
  let sub = 0;
  for (const s of side) { buildPeak(acc, sub, s, rng); sub += 8; }
  buildPeak(acc, sub, main, rng);
}

// ---------------------------------------------------------------------------------------------- Hügel
function buildHill(sink, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.38;
  const acc = footed(sink, baseY + h * 0.05, h * 0.3);
  // Jeder Hügel hat ein eigenes Profil: Scheitel links oder rechts, flach oder steil, mit einem oder zwei Rücken
  const pts = [[cx - w * 0.5, baseY]];
  const n = 9, top = h * (0.36 + rng() * 0.44), peak = 0.3 + rng() * 0.4, twin = rng() < 0.4 ? 0.35 + rng() * 0.4 : 0, sharp = 0.75 + rng() * 0.7;
  const second = peak < 0.5 ? peak + 0.32 : peak - 0.32;
  const rise = (t, m) => Math.pow(Math.sin(Math.PI * (t < m ? (t / m) * 0.5 : 0.5 + ((t - m) / (1 - m)) * 0.5)), sharp);
  for (let k = 1; k < n; k++) {
    const t = k / n, u = Math.max(0, 1 - Math.abs(t - second) / 0.26);
    pts.push([cx - w * 0.5 + w * t, baseY - top * Math.max(rise(t, peak) * (twin ? 0.82 : 1), rise(t, peak) * 0.7 + twin * u * 0.6) * (0.94 + rng() * 0.12)]);
  }
  pts.push([cx + w * 0.5, baseY]);
  pts.push([cx + w * 0.25, baseY + h * 0.07], [cx - w * 0.25, baseY + h * 0.06]);
  const ring = chaikin(pts, 2, true);
  // Kontur nur auf dem Rücken, zum Fuß hin auslaufend (wie bei den Bergen)
  const outer = grow(ring, Math.max(0.2, w * 0.018)).map((p, i) => {
    const k = Math.max(0, Math.min(1, (baseY - ring[i][1]) / (top * 0.35)));
    return [lerp(ring[i][0], p[0], k), lerp(ring[i][1], p[1], k)];
  });
  acc.add(1, TONE.INK, outer);
  acc.add(2, TONE.HILL_M, ring);
  // Licht und Schatten folgen dem Profil: rechts vom Scheitel dunkel, links davon hell
  const ridge = pts.slice(0, n + 1), px = cx - w * 0.5 + w * peak, along = (from, to, k) => ridge.filter(([x]) => x >= from && x <= to).map(([x, y]) => [x, baseY - (baseY - y) * k]);
  const dark = along(px + w * 0.02, cx + w * 0.5, 0.97);
  if (dark.length > 2) acc.add(3, TONE.HILL_D, chaikin([...dark, [cx + w * 0.25, baseY + h * 0.07], [px + w * 0.06, baseY + h * 0.03], [px + w * 0.1, baseY - top * 0.4]], 2, true));
  const lit = along(cx - w * 0.42, px, 0.93);
  if (lit.length > 1) acc.add(4, TONE.HILL_L, chaikin([...lit, ...lit.slice().reverse().map(([x, y]) => [x + w * 0.03, baseY - (baseY - y) * 0.52])], 2, true));
  const nT = 2 + ((rng() * 3) | 0);
  for (let i = 0; i < nT; i++) {
    const gx = cx + (rng() - 0.5) * w * 0.6, gy = baseY - top * (0.15 + rng() * 0.45);
    acc.add(5, TONE.HATCH, stroke(gx, gy, gx + w * 0.02, gy - h * 0.1, Math.max(0.2, w * 0.02), 0.1));
    acc.add(5, TONE.HATCH, stroke(gx + w * 0.03, gy, gx + w * 0.02, gy - h * 0.08, Math.max(0.2, w * 0.02), 0.1));
  }
}

// ---------------------------------------------------------------------------------------------- Bäume
function trunkPoly(cx, baseY, tw, th, rng) {
  const lean = (rng() - 0.5) * tw * 0.6;
  return [[cx - tw * 0.62, baseY], [cx - tw * 0.36 + lean, baseY - th], [cx + tw * 0.36 + lean, baseY - th], [cx + tw * 0.62, baseY]];
}

function leafCrown(acc, cx, cy, rx, ry, nBlobs, rng, tones, subBase) {
  const blobs = [];
  for (let i = 0; i < nBlobs; i++) {
    const a = rng() * TAU, d = rng() * 0.55;
    const r = lerp(0.52, 0.8, rng());
    blobs.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d * 0.9, rx: rx * r * 0.62, ry: ry * r * 0.7 });
  }
  blobs.sort((a, b) => a.y - b.y);
  const ink = Math.max(0.25, rx * 0.075);
  const rings = blobs.map((b) => blob(b.x, b.y, b.rx, b.ry, 9, rng, 0.13, rng() * TAU));
  for (const r of rings) acc.add(subBase, TONE.INK, grow(r, ink));
  for (const r of rings) acc.add(subBase + 1, tones[0], r);
  blobs.forEach((b, i) => {
    // Schatten-Sichel unten rechts, Licht-Sichel oben links
    const sh = [], li = [];
    for (let k = 0; k <= 5; k++) {
      const a = lerp(-0.2, 2.3, k / 5);
      sh.push([b.x + Math.cos(a) * b.rx * 0.97, b.y + Math.sin(a) * b.ry * 0.97]);
    }
    for (let k = 5; k >= 0; k--) {
      const a = lerp(-0.2, 2.3, k / 5);
      sh.push([b.x + Math.cos(a) * b.rx * 0.55 - b.rx * 0.2, b.y + Math.sin(a) * b.ry * 0.55 - b.ry * 0.22]);
    }
    for (let k = 0; k <= 4; k++) {
      const a = lerp(3.3, 4.7, k / 4);
      li.push([b.x + Math.cos(a) * b.rx * 0.9, b.y + Math.sin(a) * b.ry * 0.9]);
    }
    for (let k = 4; k >= 0; k--) {
      const a = lerp(3.3, 4.7, k / 4);
      li.push([b.x + Math.cos(a) * b.rx * 0.6 + b.rx * 0.15, b.y + Math.sin(a) * b.ry * 0.6 + b.ry * 0.2]);
    }
    acc.add(subBase + 2, tones[1], sh);
    acc.add(subBase + 3, tones[2], li);
  });
  return blobs;
}

/** Wuchsformen der Laubbäume: Kronenbreite und -höhe, Stamm, Ballen, wie oft sie vorkommen. */
const LEAF_HABITS = [
  { part: 0.30, rx: 0.50, ry: 0.36, trunk: 0.32, balls: 5 }, // rundkronig
  { part: 0.18, rx: 0.64, ry: 0.30, trunk: 0.24, balls: 7, thick: 1.35 }, // breite Eiche
  { part: 0.14, rx: 0.17, ry: 0.44, trunk: 0.12, balls: 5, column: true }, // Pappel
  { part: 0.14, rx: 0.36, ry: 0.42, trunk: 0.34, balls: 5, thick: 0.62, bark: TONE.WHITE_D }, // Birke
  { part: 0.12, rx: 0.52, ry: 0.32, trunk: 0.40, balls: 5, lean: 0.24 }, // vom Wind gebeugt
  { part: 0.12, rx: 0.40, ry: 0.28, trunk: 0.18, balls: 4, stems: 2 }, // mehrstämmig und niedrig
];

export const SOUTH_Y = 2300;

function buildLeafTree(acc, obj, rng, variant) {
  const { x: cx, y: cy, w, h } = obj;
  let k = rng(), habit = LEAF_HABITS[0];
  for (const q of LEAF_HABITS) { habit = q; if ((k -= q.part) < 0) break; }
  if (habit.bark && cy > SOUTH_Y) habit = LEAF_HABITS[1]; // im warmen Süden wachsen keine Birken
  const baseY = cy + h * 0.46;
  const th = h * habit.trunk * lerp(0.8, 1.2, rng()), tw = w * 0.15 * (habit.thick ?? 1);
  const lean = (rng() - 0.5) * w * 0.14 + (rng() < 0.5 ? -1 : 1) * w * (habit.lean ?? 0);
  const rx = w * habit.rx * lerp(0.86, 1.14, rng()), ry = h * habit.ry * lerp(0.88, 1.12, rng());
  const crownX = cx + lean, crownCy = baseY - th - ry * 0.62;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.1, baseY, Math.max(rx * 0.85, w * 0.26), h * 0.065, 9, rng, 0.08));
  const bark = habit.bark ?? TONE.BARK;
  for (let i = 0; i < (habit.stems ?? 1); i++) {
    const side = habit.stems ? (i ? 1 : -1) * w * 0.09 : 0;
    const path = [[cx + side * 0.4, baseY], [cx + side + lean * 0.3, baseY - th * 0.55], [crownX + side * 2, baseY - th - h * 0.1]];
    const tr = ribbon(path, tw * 1.25, tw * 0.62);
    acc.add(1, TONE.INK, ribbon(path, tw * 1.25 + w * 0.045, tw * 0.62 + w * 0.045));
    acc.add(2, bark, tr);
    if (habit.bark) for (let j = 0; j < 3; j++) { const f = 0.2 + j * 0.25; acc.add(2, TONE.INK, stroke(cx + lean * 0.3 * f - tw * 0.35, baseY - th * f, cx + lean * 0.3 * f + tw * 0.15, baseY - th * f, 0.14)); }
    else acc.add(2, TONE.BARK_D, ribbon(path.map(([x, y]) => [x + tw * 0.28, y]), tw * 0.5, tw * 0.25));
  }
  const tones = variant === "y" ? [TONE.LEAF_Y, TONE.LEAF_D, TONE.LEAF_L] : rng() < 0.18 ? [TONE.MOSS, TONE.LEAF_D, TONE.LEAF_M] : [TONE.LEAF_M, TONE.LEAF_D, TONE.LEAF_L];
  if (habit.column) {
    const f = (t) => rx * Math.sin(Math.pow(t, 0.72) * Math.PI) + 0.1, top = baseY - th - ry * 1.75, bot = baseY - th * 0.7, left = [], right = [];
    for (let i = 0; i <= 7; i++) { const t = i / 7, y = lerp(top, bot, t); left.push([crownX - f(t) * lerp(0.86, 1.1, rng()), y]); right.push([crownX + f(t) * lerp(0.86, 1.1, rng()), y]); }
    const jag = (pts, dir) => pts.flatMap(([x, y], i) => (i && i < 7 ? [[x, y], [x - dir * rx * 0.22, y + ry * 0.07]] : [[x, y]])); // Laub steht in Büscheln ab
    const ring = chaikin(jag(left, -1).concat(jag(right, 1).reverse()), 1);
    acc.add(3, TONE.INK, grow(ring, Math.max(0.22, w * 0.03))); acc.add(4, tones[0], ring);
    acc.add(5, tones[1], chaikin(right.concat(right.slice().reverse().map(([x, y]) => [lerp(crownX, x, 0.3 + rng() * 0.3), y])), 1));
    for (let i = 0; i < 6; i++) { const y = lerp(top, bot, 0.2 + i * 0.12), x = crownX - rx * lerp(-0.1, 0.6, rng()); acc.add(6, tones[i % 2 ? 2 : 1], stroke(x, y, x + rx * 0.16, y - ry * 0.16, w * 0.045, w * 0.015)); }
    return;
  }
  leafCrown(acc, crownX, crownCy, rx, ry, habit.balls - 1 + ((rng() * 3) | 0), rng, tones, 3);
  for (let i = 0; i < 3; i++) {
    const lx = crownX + (rng() - 0.5) * rx * 1.2, ly = crownCy + (rng() - 0.3) * h * 0.2;
    acc.add(10, TONE.LEAF_D, stroke(lx, ly, lx + w * 0.05, ly + h * 0.04, Math.max(0.15, w * 0.025), 0.1));
  }
}

function pineTiers(acc, obj, rng, snow) {
  const { x: x0, y: cy, w, h } = obj;
  const baseY = cy + h * 0.46;
  // Jede Tanne hat eigene Breite, Etagenzahl und Neigung, manche sind auf einer Seite licht
  const slim = lerp(0.62, 1.12, rng()), tiers = 3 + ((rng() * 2.4) | 0) + (h > 26 ? 1 : 0), lean = (rng() - 0.5) * w * 0.16, bare = rng() < 0.3 ? (rng() < 0.5 ? -1 : 1) : 0;
  const th = h * 0.14;
  acc.add(0, TONE.SHADOW, blob(x0 + w * 0.1, baseY, w * 0.36, h * 0.06, 9, rng, 0.08));
  const tr = trunkPoly(x0, baseY, w * 0.12, th, rng);
  acc.add(1, TONE.INK, grow(tr, Math.max(0.2, w * 0.035)));
  acc.add(2, TONE.BARK_D, tr);
  const crownH = h * 0.88;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers, cx = x0 + lean * t0;
    const yb = baseY - th * 0.6 - crownH * (t0 * 0.74);
    const yt = yb - crownH * (0.24 + 0.5 / tiers);
    const hwT = w * 0.5 * slim * lerp(1.0, 0.46, t0) * (0.86 + rng() * 0.28);
    const sag = hwT * 0.12;
    const hl = hwT * (bare < 0 && i % 2 ? 0.7 : 1), hr = hwT * (bare > 0 && i % 2 ? 0.7 : 1);
    const pts = [[cx - hl, yb + (rng() - 0.5) * sag], [cx - hwT * 0.35, yb - sag * 0.4], [cx, yt + (rng() - 0.5) * 0.6]];
    pts.push([cx + hwT * 0.4, yb - sag * 0.4], [cx + hr, yb + (rng() - 0.5) * sag]);
    pts.push([cx + hwT * 0.5, yb + sag], [cx + hwT * 0.1, yb + sag * 0.3], [cx - hwT * 0.35, yb + sag * 1.1]);
    const sub = 3 + i * 4;
    acc.add(sub, TONE.INK, grow(pts, Math.max(0.2, w * 0.045)));
    acc.add(sub + 1, TONE.PINE_M, pts);
    acc.add(sub + 2, TONE.PINE_D, [pts[2], pts[3], pts[4], pts[5], pts[6], [cx + hwT * 0.0, yb + sag * 0.2]]);
    acc.add(sub + 2, TONE.PINE_L, [pts[2], [cx - hwT * 0.55, lerp(yt, yb, 0.62)], [cx - hwT * 0.8, yb - sag * 0.2], [cx - hwT * 0.3, yb - sag * 0.4]]);
    if (snow) {
      const ys = lerp(yt, yb, 0.52);
      const xl = lerp(cx, cx - hwT, 0.52), xr = lerp(cx, cx + hwT, 0.52);
      acc.add(sub + 3, TONE.SNOW, [pts[2], [xr, ys], [lerp(xr, xl, 0.25), ys + h * 0.03], [lerp(xr, xl, 0.5), ys - h * 0.01], [lerp(xr, xl, 0.75), ys + h * 0.03], [xl, ys]]);
    }
  }
}

function buildMirkwood(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.46;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.1, baseY, w * 0.4, h * 0.07, 9, rng, 0.08));
  const path = [];
  const bend = (rng() - 0.5) * w * 0.35;
  for (let i = 0; i <= 4; i++) path.push([cx + Math.sin(i * 1.4) * bend * 0.4 + (i / 4) * bend * 0.3, baseY - (i / 4) * h * 0.55]);
  const tr = ribbon(path, w * 0.2, w * 0.1);
  acc.add(1, TONE.INK, grow(tr, Math.max(0.2, w * 0.04)));
  acc.add(2, TONE.BARK_D, tr);
  // Wurzeln
  acc.add(2, TONE.BARK_D, [[cx - w * 0.24, baseY + 0.4], [cx - w * 0.06, baseY - h * 0.12], [cx + w * 0.02, baseY]]);
  acc.add(2, TONE.BARK_D, [[cx + w * 0.26, baseY + 0.4], [cx + w * 0.07, baseY - h * 0.1], [cx - w * 0.02, baseY]]);
  const top = path[path.length - 1];
  const crown = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const spike = i % 2 === 0 ? 1.0 : 0.72;
    const r = spike * (0.9 + rng() * 0.25);
    crown.push([top[0] + Math.cos(a) * w * 0.46 * r, top[1] - h * 0.08 + Math.sin(a) * h * 0.30 * r]);
  }
  const cr = chaikin(crown, 1, true);
  acc.add(3, TONE.INK, grow(cr, Math.max(0.22, w * 0.05)));
  acc.add(4, TONE.MIRK_D, cr);
  acc.add(5, TONE.MIRK_M, blob(top[0] - w * 0.12, top[1] - h * 0.14, w * 0.22, h * 0.12, 8, rng, 0.2));
  for (let i = 0; i < 4; i++) {
    const sx = top[0] + (rng() - 0.5) * w * 0.7, sy = top[1] + h * (0.02 + rng() * 0.12);
    acc.add(6, TONE.MIRK_D, [[sx - w * 0.05, sy], [sx + w * 0.05, sy], [sx + (rng() - 0.5) * w * 0.05, sy + h * (0.12 + rng() * 0.1)]]);
  }
}

function buildAncient(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.47;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.12, baseY, w * 0.52, h * 0.08, 11, rng, 0.08));
  const tw = w * 0.30, th = h * 0.42;
  const trunk = [[cx - tw * 0.95, baseY + 0.3], [cx - tw * 0.38, baseY - th * 0.35], [cx - tw * 0.3, baseY - th], [cx + tw * 0.34, baseY - th],
    [cx + tw * 0.42, baseY - th * 0.35], [cx + tw * 1.0, baseY + 0.3], [cx + tw * 0.3, baseY - h * 0.03], [cx, baseY + h * 0.02], [cx - tw * 0.3, baseY - h * 0.03]];
  acc.add(1, TONE.INK, grow(trunk, Math.max(0.28, w * 0.04)));
  acc.add(2, TONE.BARK, trunk);
  acc.add(3, TONE.BARK_D, [[cx + tw * 0.05, baseY - th], [cx + tw * 0.34, baseY - th], [cx + tw * 0.42, baseY - th * 0.35], [cx + tw * 1.0, baseY + 0.3], [cx + tw * 0.2, baseY]]);
  acc.add(4, TONE.INK, blob(cx - tw * 0.1, baseY - th * 0.55, tw * 0.22, th * 0.16, 8, rng, 0.1));
  acc.add(4, TONE.WINDOW, [[cx - tw * 0.2, baseY - th * 0.58], [cx - tw * 0.12, baseY - th * 0.6], [cx - tw * 0.12, baseY - th * 0.57]]);
  const tones = [TONE.LEAF_D, TONE.PINE_D, TONE.LEAF_M];
  const blobs = leafCrown(acc, cx, baseY - th - h * 0.2, w * 0.56, h * 0.36, 6 + ((rng() * 3) | 0), rng, tones, 5);
  for (const b of blobs.slice(0, 3)) {
    acc.add(10, TONE.MOSS, blob(b.x - b.rx * 0.1, b.y - b.ry * 0.3, b.rx * 0.5, b.ry * 0.28, 7, rng, 0.2));
  }
}

function buildMallorn(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.47;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.1, baseY, w * 0.4, h * 0.07, 9, rng, 0.08));
  const th = h * 0.46, tw = w * 0.14;
  const tr = [[cx - tw * 0.8, baseY], [cx - tw * 0.3, baseY - th], [cx + tw * 0.3, baseY - th], [cx + tw * 0.8, baseY]];
  acc.add(1, TONE.INK, grow(tr, Math.max(0.2, w * 0.035)));
  acc.add(2, TONE.MALL_BARK, tr);
  acc.add(3, TONE.STONE, [tr[2], tr[3], [tr[3][0] - tw * 0.5, tr[3][1]], [tr[2][0] - tw * 0.1, tr[2][1]]]);
  const blobs = leafCrown(acc, cx, baseY - th - h * 0.14, w * 0.5, h * 0.30, 5 + ((rng() * 2) | 0), rng, [TONE.MALL_M, TONE.BARK_L, TONE.MALL_L], 4);
  for (let i = 0; i < 5; i++) {
    const b = blobs[(rng() * blobs.length) | 0];
    const sx = b.x + (rng() - 0.5) * b.rx, sy = b.y + (rng() - 0.5) * b.ry;
    const s = Math.max(0.3, w * 0.03);
    acc.add(10, TONE.MALL_L, [[sx, sy - s], [sx + s * 0.4, sy], [sx, sy + s], [sx - s * 0.4, sy]]);
  }
}

function buildJungle(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.46;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.1, baseY, w * 0.42, h * 0.07, 9, rng, 0.08));
  if (rng() < 0.38) {
    // Palme
    const lean = (rng() - 0.5) * w * 0.4;
    const path = [[cx, baseY], [cx + lean * 0.3, baseY - h * 0.25], [cx + lean * 0.7, baseY - h * 0.5], [cx + lean, baseY - h * 0.7]];
    const tr = ribbon(path, w * 0.12, w * 0.07);
    acc.add(1, TONE.INK, grow(tr, Math.max(0.2, w * 0.03)));
    acc.add(2, TONE.BARK, tr);
    const tx = cx + lean, ty = baseY - h * 0.7;
    const nF = 6 + ((rng() * 3) | 0);
    for (let i = 0; i < nF; i++) {
      const a = -Math.PI + (i / (nF - 1)) * Math.PI + (rng() - 0.5) * 0.2;
      const len = w * (0.42 + rng() * 0.16);
      const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + len * 0.28;
      const mx = tx + Math.cos(a) * len * 0.55, my = ty + Math.sin(a) * len * 0.5 - h * 0.05;
      const leaf = [[tx, ty], [mx - Math.sin(a) * w * 0.07, my - h * 0.01], [ex, ey], [mx + Math.sin(a) * w * 0.07, my + h * 0.04]];
      acc.add(3, TONE.INK, grow(leaf, Math.max(0.18, w * 0.03)));
      acc.add(4, i % 2 ? TONE.JUNG_M : TONE.JUNG_L, leaf);
    }
    acc.add(5, TONE.BARK_D, blob(tx, ty + h * 0.02, w * 0.05, h * 0.035, 6, rng, 0.1));
  } else {
    // Schirmakazie
    const lean = (rng() - 0.5) * w * 0.2;
    const tr = ribbon([[cx, baseY], [cx + lean * 0.4, baseY - h * 0.3], [cx + lean, baseY - h * 0.5]], w * 0.13, w * 0.08);
    acc.add(1, TONE.INK, grow(tr, Math.max(0.2, w * 0.03)));
    acc.add(2, TONE.BARK, tr);
    acc.add(2, TONE.BARK, ribbon([[cx + lean * 0.7, baseY - h * 0.4], [cx + lean - w * 0.18, baseY - h * 0.58]], w * 0.06, w * 0.035));
    // Schirme sitzen auf eigenen Ästen: mal ein breiter, mal mehrere versetzte
    const n = 1 + ((rng() * 3.4) | 0), wide = n === 1 ? 0.6 : 0.44, side = rng() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const rx = w * wide * lerp(0.62, 1.12, rng()), ox = n === 1 ? 0 : side * (i % 2 ? 1 : -1) * w * lerp(0.08, 0.3, rng()), yy = baseY - h * (0.52 + i * lerp(0.09, 0.15, rng()));
      if (i) acc.add(2, TONE.BARK, ribbon([[cx + lean * 0.8, baseY - h * 0.42], [cx + lean + ox, yy + h * 0.04]], w * 0.055, w * 0.03));
      const c = blob(cx + lean + ox, yy, rx, h * lerp(0.075, 0.15, rng()), 11, rng, 0.16);
      acc.add(3 + i * 2, TONE.INK, grow(c, Math.max(0.2, w * 0.035)));
      acc.add(4 + i * 2, rng() < 0.25 ? TONE.MOSS : TONE.JUNG_M, c);
      acc.add(4 + i * 2, TONE.JUNG_L, blob(cx + lean + ox - rx * 0.3, yy - h * 0.035, rx * 0.45, h * 0.035, 7, rng, 0.2));
    }
  }
}

function buildDeadTree(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.46;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.1, baseY, w * 0.35, h * 0.05, 8, rng, 0.08));
  const lean = (rng() - 0.5) * w * 0.3;
  const trunk = ribbon([[cx, baseY], [cx + lean * 0.5, baseY - h * 0.35], [cx + lean, baseY - h * 0.7]], w * 0.14, w * 0.04);
  acc.add(1, TONE.INK, grow(trunk, Math.max(0.2, w * 0.03)));
  acc.add(2, TONE.BARK_D, trunk);
  const nB = 4 + ((rng() * 3) | 0);
  for (let i = 0; i < nB; i++) {
    const t = 0.3 + (i / nB) * 0.65;
    const bx = cx + lean * t, by = baseY - h * 0.7 * t;
    const dir = i % 2 ? 1 : -1;
    const ex = bx + dir * w * (0.25 + rng() * 0.25), ey = by - h * (0.08 + rng() * 0.14);
    acc.add(3, TONE.INK, grow(stroke(bx, by, ex, ey, w * 0.06, w * 0.015), 0.18));
    acc.add(4, TONE.BARK_D, stroke(bx, by, ex, ey, w * 0.05, w * 0.012));
    if (rng() < 0.6) acc.add(4, TONE.BARK_D, stroke(ex, ey, ex + dir * w * 0.1, ey - h * 0.07, w * 0.025, 0.1));
  }
}

function buildBush(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.4;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.1, baseY, w * 0.45, h * 0.12, 8, rng, 0.08));
  leafCrown(acc, cx, baseY - h * 0.25, w * 0.5, h * 0.34, 3, rng, [rng() < 0.5 ? TONE.GRASS : TONE.LEAF_M, TONE.LEAF_D, TONE.GRASS_L], 1);
}

const GRASS_FX = fx({ a: 0.65 });
function buildGrass(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.4;
  const n = 4 + ((rng() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const bx = cx + (i - (n - 1) / 2) * w * 0.14;
    const tx = bx + (rng() - 0.5) * w * 0.4, ty = baseY - h * (0.5 + rng() * 0.4);
    const wd = Math.max(0.28, w * 0.06);
    acc.add(1, i % 2 ? TONE.GRASS : TONE.LEAF_M, [[bx - wd, baseY], [bx + wd, baseY], [tx, ty]], GRASS_FX);
  }
}

function buildRock(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.38;
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.12, baseY, w * 0.5, h * 0.1, 8, rng, 0.08));
  const n = 1 + ((rng() * 2) | 0);
  for (let i = 0; i < n; i++) {
    const rx = w * (0.28 + rng() * 0.2), ry = h * (0.3 + rng() * 0.2);
    const ox = (i - (n - 1) / 2) * w * 0.35, oy = -(rng() * h * 0.1);
    const r = blob(cx + ox, baseY - ry * 0.6 + oy, rx, ry, 6, rng, 0.2, rng());
    acc.add(1 + i * 3, TONE.INK, grow(r, Math.max(0.2, w * 0.05)));
    acc.add(2 + i * 3, TONE.ROCK_M, r);
    acc.add(3 + i * 3, TONE.ROCK_D, [r[0], r[1], r[2], r[3], r[4]].map(([x, y]) => [x + rx * 0.1, y + ry * 0.12]).slice(0, 4));
    acc.add(3 + i * 3, TONE.ROCK_L, [[cx + ox - rx * 0.5, baseY - ry * 0.9 + oy], [cx + ox, baseY - ry * 1.4 + oy], [cx + ox + rx * 0.1, baseY - ry * 0.8 + oy]]);
  }
}

function buildLog(acc, obj, rng) {
  const { x: cx, y: cy, w, h } = obj;
  const baseY = cy + h * 0.2;
  const r = h * 0.2;
  const body = [[cx - w * 0.45, baseY - r], [cx + w * 0.4, baseY - r * 0.8], [cx + w * 0.4, baseY + r * 0.8], [cx - w * 0.45, baseY + r]];
  acc.add(0, TONE.SHADOW, blob(cx + w * 0.05, baseY + r, w * 0.5, h * 0.07, 8, rng, 0.06));
  acc.add(1, TONE.INK, grow(body, Math.max(0.2, w * 0.03)));
  acc.add(2, TONE.BARK, body);
  acc.add(3, TONE.BARK_D, [body[3], body[2], [cx + w * 0.4, baseY + r * 0.1], [cx - w * 0.45, baseY + r * 0.2]]);
  const end = blob(cx - w * 0.45, baseY, r * 0.55, r, 9, rng, 0.04);
  acc.add(4, TONE.BARK_L, end);
  acc.add(5, TONE.BARK, blob(cx - w * 0.45, baseY, r * 0.28, r * 0.5, 8, rng, 0.04));
  acc.add(6, TONE.MOSS, blob(cx + w * 0.05, baseY - r * 0.8, w * 0.2, r * 0.3, 7, rng, 0.2));
}

// ---------------------------------------------------------------------------------------------- Helden
export const MOUNT_DOOM_CRATER = Object.freeze([4309.0, 1781.5]);
export const BARAD_DUR_POS = Object.freeze([4380.0, 1802.0]);
/** Der Turm bleibt deutlich unter dem Schicksalsberg: rund 43 gegen 65 Daten-Pixel. */
const BARAD_DUR_SCALE = 0.6;
const BARAD_DUR_FOOT_DY = 10; // Fuß knapp unter dem Ortspunkt, dahinter der Ausläufer der Ered Lithui
const MOUNT_DOOM_SCALE = 1.15;
/** Abstand Kronen-Auge von Barad-dûr zum Zentrum (Daten-Pixel, weltgekoppelt). */
export const BARAD_DUR_CROWN_DY = 64.5 * BARAD_DUR_SCALE - BARAD_DUR_FOOT_DY;

/** Zeichnet um den Festpunkt (cx, cy) vergrößert oder verkleinert weiter. */
const scaled = (acc, cx, cy, k) => ({
  add: (l, tone, ring, f) => acc.add(l, tone, ring.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]), f),
});

function buildVolcano(sink, rng) {
  const [cx, cy] = MOUNT_DOOM_CRATER;
  const baseY = cy + 52;
  const acc = scaled(footed(sink, cy + 58 * MOUNT_DOOM_SCALE, 18), cx, cy, MOUNT_DOOM_SCALE); // der Krater bleibt am Ort
  const hwBase = 46;
  const rimL = [cx - 9.5, cy + 1.2], rimR = [cx + 9.5, cy + 1.2];
  const left = [[cx - hwBase, baseY], [cx - 36, baseY - 7], [cx - 31, baseY - 16], [cx - 25, baseY - 30], [cx - 19, baseY - 40], [cx - 15, cy + 12], rimL];
  const right = [rimR, [cx + 14, cy + 11], [cx + 19, baseY - 38], [cx + 26, baseY - 28], [cx + 32, baseY - 15], [cx + 38, baseY - 6], [cx + hwBase, baseY]];
  const bottom = [[cx + 34, baseY + 5], [cx + 25, baseY + 1.5], [cx + 14, baseY + 6], [cx + 4, baseY + 2], [cx - 8, baseY + 6.5], [cx - 20, baseY + 1.5], [cx - 31, baseY + 5]];
  const sil = left.concat([[cx - 5, cy - 1.2], [cx + 5, cy - 1.2]], right, bottom);
  acc.add(1, TONE.INK, grow(sil, 1.5));
  acc.add(2, TONE.MORD_M, sil);
  // dunkle Schattenseite
  acc.add(3, TONE.MORD_D, [[cx + 2, cy - 1], [cx + 5, cy - 1.2], ...right, ...bottom.slice(0, 4), [cx - 2, baseY - 14], [cx + 1, cy + 14]]);
  // Aschegrate
  const ridges = [[-1, 0.30], [-1, 0.62], [1, 0.26], [1, 0.58], [0, 0.1]];
  ridges.forEach(([d, f], i) => {
    const ex = cx + d * (hwBase * (0.55 + f * 0.5)) + (rng() - 0.5) * 6;
    const ey = baseY - 4 + (rng() - 0.5) * 3;
    acc.add(4, TONE.ASH, [[cx + d * 8, cy + 5], [ex - 4, ey], [ex + 4, ey + 1.5], [cx + d * 11 + 3, cy + 6]]);
    acc.add(5, TONE.HATCH, stroke(cx + d * 8, cy + 8, ex, ey - 6, 1.1, 0.4));
  });
  // Lavaströme
  const flows = [[-0.7, 20], [0.15, 26], [0.9, 18]];
  flows.forEach(([dx, len], i) => {
    const path = [[cx + dx * 6, cy + 3]];
    let px = cx + dx * 6, py = cy + 3;
    for (let k = 0; k < 4; k++) { px += dx * 3.2 + (rng() - 0.5) * 3; py += len / 4; path.push([px, py]); }
    acc.add(6, TONE.LAVA, ribbon(path, 3.0, 1.1));
    acc.add(7, TONE.LAVA_H, ribbon(path.slice(0, 4), 1.1, 0.4));
  });
  // Krater
  acc.add(8, TONE.INK, blob(cx, cy, 10.8, 4.4, 20, rng, 0.0));
  acc.add(9, TONE.ASH, blob(cx, cy, 9.6, 3.7, 20, rng, 0.04));
  acc.add(10, TONE.LAVA, blob(cx, cy + 0.2, 7.0, 2.6, 20, rng, 0.0));
  acc.add(11, TONE.LAVA_H, blob(cx, cy + 0.4, 3.6, 1.3, 14, rng, 0.0));
}

function buildBaradDur(sink, rng) {
  const [cx, cy] = BARAD_DUR_POS;
  const by = cy + BARAD_DUR_FOOT_DY;
  const acc = scaled(footed(sink, by + 5 * BARAD_DUR_SCALE, 4), cx, by, BARAD_DUR_SCALE);
  const T = (dx, dy) => [cx + dx, by + dy];
  acc.add(0, TONE.SHADOW, blob(cx + 3, by + 1, 28, 4.5, 12, rng, 0.05));
  const found = [T(-27, 2), T(-20, -6), T(-12, -9), T(12, -9), T(20, -6), T(27, 2), T(14, 5), T(-14, 5)];
  acc.add(1, TONE.INK, grow(found, 1.0));
  acc.add(2, TONE.TOWER_M, found);
  acc.add(3, TONE.TOWER_D, [T(0, -9), T(12, -9), T(20, -6), T(27, 2), T(14, 5), T(0, 5)]);
  // Seitliche Bastionen
  for (const s of [-1, 1]) {
    const b = [T(s * 24, 0), T(s * 17, -24), T(s * 12, -9), T(s * 9, -26), T(s * 5, -12)];
    acc.add(4, TONE.INK, grow([T(s * 24, 1), T(s * 17, -25), T(s * 9, -27), T(s * 5, -10)], 0.9));
    acc.add(5, s < 0 ? TONE.TOWER_M : TONE.TOWER_D, [T(s * 24, 0), T(s * 17, -24), T(s * 9, -26), T(s * 5, -10), T(s * 14, -4)]);
  }
  // Hauptturm
  const shaft = [T(-13, -8), T(-9, -34), T(-7, -48), T(7, -48), T(9, -34), T(13, -8)];
  acc.add(6, TONE.INK, grow(shaft, 1.0));
  acc.add(7, TONE.TOWER_M, shaft);
  acc.add(8, TONE.TOWER_D, [T(0, -48), T(7, -48), T(9, -34), T(13, -8), T(0, -8)]);
  // Obergeschosse mit Ringen
  const upper = [T(-7, -48), T(-5.5, -58), T(5.5, -58), T(7, -48)];
  acc.add(9, TONE.INK, grow(upper, 0.9));
  acc.add(10, TONE.TOWER_M, upper);
  acc.add(10, TONE.TOWER_D, [T(0, -58), T(5.5, -58), T(7, -48), T(0, -48)]);
  // Gabelkrone (zwei Hörner um das Auge)
  for (const s of [-1, 1]) {
    const horn = [T(s * 5.5, -57), T(s * 9.5, -70), T(s * 7.0, -71), T(s * 2.4, -61)];
    acc.add(11, TONE.INK, grow(horn, 0.8));
    acc.add(12, s < 0 ? TONE.TOWER_M : TONE.TOWER_D, horn);
  }
  acc.add(12, TONE.INK, blob(cx, by - 64.5, 4.2, 4.8, 14, rng, 0.0));
  acc.add(13, TONE.LAVA, blob(cx, by - 64.5, 3.2, 3.8, 14, rng, 0.0));
  acc.add(14, TONE.LAVA_H, blob(cx, by - 64.5, 1.1, 2.6, 10, rng, 0.0));
  // Fenster
  for (const [wx, wy] of [[-4, -40], [3, -30], [-6, -20], [5, -17], [0, -52]]) {
    acc.add(13, TONE.WINDOW, [T(wx - 0.9, wy), T(wx + 0.9, wy), T(wx + 0.9, wy + 3.2), T(wx - 0.9, wy + 3.2)]);
  }
  acc.add(13, TONE.INK, [T(-3, -8), T(-3, -17), T(0, -20), T(3, -17), T(3, -8)]);
}

function buildBeaconPeak(acc, px, py, rng) {
  const hw = 15, H = 26;
  const peak = { kind: "sharp", px, topY: py + 1.5, baseY: py + H, hw, rough: 0.9 };
  buildPeak(acc, 0, peak, rng);
  acc.add(20, TONE.INK, grow([[px - 3.2, py + 2.4], [px - 1.6, py - 1.2], [px + 1.6, py - 1.2], [px + 3.2, py + 2.4]], 0.5));
  acc.add(21, TONE.CAIRN, [[px - 3.2, py + 2.4], [px - 1.6, py - 1.2], [px + 1.6, py - 1.2], [px + 3.2, py + 2.4]]);
  acc.add(21, TONE.ROCK_D, [[px + 0.2, py - 1.2], [px + 1.6, py - 1.2], [px + 3.2, py + 2.4], [px + 0.2, py + 2.4]]);
}

/** Statische Barad-dûr-Features (eigene Ebene sym-barad-dur, Sichtbarkeit wird zeitabhängig umgeschaltet). */
export function buildBaradDurFeatures() {
  const out = [];
  const acc = new Acc(31801);
  buildBaradDur(acc, mulberry32(7));
  acc.flush(out);
  for (const f of out) f.properties.name_de = "Barad-dûr";
  return { type: "FeatureCollection", features: out };
}

export const beaconPeaks = (world) => (world?.atmosphere?.beacons?.peaks || []).map((p) => p.pos_1x);

/** Der Schicksalsberg, Barad-dûr oder ein Leuchtfeuer-Gipfel bei (x, y). */
export function buildHero({ volcano, tower, x, y }, out) {
  const acc = new Acc(volcano ? 21842 : tower ? 21812 : Math.round(y) + 20026);
  if (volcano) buildVolcano(acc, mulberry32(4309));
  else if (tower) buildBaradDur(acc, mulberry32(7));
  else buildBeaconPeak(acc, x, y, mulberry32(hashXY(x, y, 77)));
  acc.flush(out);
}

/** Schicksalsberg und Leuchtfeuer-Gipfel: immer als Vektor, damit Glut und Feuer auf jeder Stufe sitzen. */
export function buildHeroFeatures(world) {
  const out = [];
  buildHero({ volcano: true }, out);
  const volcanoCount = out.length;
  for (const [x, y] of beaconPeaks(world)) buildHero({ x, y }, out);
  out.forEach((f, i) => { f.properties.hero = i < volcanoCount ? "volcano" : "beacon"; });
  return { type: "FeatureCollection", features: out };
}

// ---------------------------------------------------------------------------------------------- Objekt-Dispatch
/** Sprites, die es als Vektor gibt. Muss zu buildObject() passen. */
export const VECTOR_SPRITE_PREFIXES = Object.freeze([
  "mtn_", "hill", "desert_mesa", "tree_", "dead_tree", "bush", "grass", "rock",
  "detail_alpine_crag", "detail_tall_pine", "detail_gnarled_oak", "detail_mallorn_flet",
  "detail_fallen_log",
]);

export function isVectorSprite(sprite) {
  return sprite !== "mtn_volcano" && VECTOR_SPRITE_PREFIXES.some((p) => sprite.startsWith(p));
}

/** In Mordor wächst nichts Grünes: Hügel, Büsche und Gras bekommen Asche- und Felstöne. */
const WASTELAND_TONES = Object.freeze({
  [TONE.HILL_M]: TONE.MORD_M, [TONE.HILL_L]: TONE.ASH, [TONE.HILL_D]: TONE.MORD_D,
  [TONE.LEAF_D]: TONE.MORD_D, [TONE.LEAF_M]: TONE.MORD_M, [TONE.LEAF_L]: TONE.ASH, [TONE.LEAF_Y]: TONE.MORD_M,
  [TONE.GRASS]: TONE.MORD_M, [TONE.GRASS_L]: TONE.ASH, [TONE.MOSS]: TONE.ASH,
  [TONE.ROCK_D]: TONE.MORD_D, [TONE.ROCK_M]: TONE.MORD_M, [TONE.ROCK_L]: TONE.ASH,
});

/** Zwischen Dünen sind Hügel aus Sand und das Gras ist dürr. */
const ARID_TONES = Object.freeze({
  [TONE.HILL_M]: TONE.SAND, [TONE.HILL_L]: TONE.THATCH, [TONE.HILL_D]: TONE.SAND_D,
  [TONE.LEAF_D]: TONE.THATCH_D, [TONE.LEAF_M]: TONE.MOSS, [TONE.GRASS]: TONE.THATCH_D, [TONE.GRASS_L]: TONE.THATCH,
});

export function buildObject(o, out) {
  const acc = new Acc(o.sort, o.wasteland ? WASTELAND_TONES : o.arid ? ARID_TONES : null);
  drawObject(acc, o, mulberry32(hashXY(o.x, o.y, 0x5bd1e995)));
  acc.flush(out);
}

/** Der Einsame Berg: ein Gipfel mit Ausläufern, im Süden das Tor zwischen zwei Rippen, daraus der Eilend. */
function buildErebor(acc, o, rng) {
  const { x, w, h } = o;
  const f = o.y + h * MTN_FOOT;
  const u = w / 58;
  const peak = (sub, dx, dy, hw, H, kind = "snow") => buildPeak(acc, sub, { kind, px: x + dx * u, topY: f + (dy - H) * u, baseY: f + dy * u, hw: hw * u, rough: 0.9 }, rng);
  peak(0, -14, -3, 11, 17, "sharp");
  peak(8, 14, -3, 11, 16, "sharp");
  peak(16, 0, -1, 17, 35);
  peak(24, -9.5, 1.5, 6.5, 13, "crag");
  peak(32, 10, 1.5, 6.5, 12, "crag");
  const g = (pts) => pts.map(([a, b]) => [x + a * u, f + b * u]);
  acc.add(40, TONE.WATER, ribbon(g([[0, -0.2], [0.8, 2.5], [3, 5], [5, 8]]), 1.5 * u, 1.1 * u));
  acc.add(41, TONE.INK, g([[-3.4, 0.3], [-3.4, -5], [0, -7.6], [3.4, -5], [3.4, 0.3]]));
  acc.add(42, TONE.STONE_L, g([[-3, 0], [-3, -4.8], [0, -7.1], [3, -4.8], [3, 0]]));
  acc.add(43, TONE.INK, g([[-1.7, 0], [-1.7, -3.7], [0, -5.2], [1.7, -3.7], [1.7, 0]]));
  acc.add(44, TONE.GLOW, g([[-1, 0], [-1, -2.9], [0, -4], [1, -2.9], [1, 0]]));
}

/** Zeichnet ein Objekt in einen beliebigen Akkumulator (auch von hires_places.js genutzt). */
export function drawObject(acc, o, rng) {
  const sp = o.sprite;
  if (sp === "mtn_erebor") buildErebor(acc, o, rng);
  else if (sp.startsWith("mtn_") || sp === "detail_alpine_crag") buildMountain(acc, o, rng);
  else if (sp.startsWith("hill") || sp === "desert_mesa") buildHill(acc, o, rng);
  else if (sp.startsWith("tree_leaf")) buildLeafTree(acc, o, rng, rng() < 0.35 ? "y" : "m");
  else if (sp.startsWith("tree_pine_snow")) pineTiers(acc, o, rng, true);
  else if (sp.startsWith("tree_pine") || sp === "detail_tall_pine") pineTiers(acc, o, rng, false);
  else if (sp.startsWith("tree_mirkwood")) buildMirkwood(acc, o, rng);
  else if (sp.startsWith("tree_ancient") || sp === "detail_gnarled_oak") buildAncient(acc, o, rng);
  else if (sp.startsWith("tree_mallorn") || sp === "detail_mallorn_flet") buildMallorn(acc, o, rng);
  else if (sp.startsWith("tree_jungle")) buildJungle(acc, o, rng);
  else if (sp.startsWith("dead_tree")) buildDeadTree(acc, o, rng);
  else if (sp.startsWith("bush")) buildBush(acc, o, rng);
  else if (sp.startsWith("grass")) buildGrass(acc, o, rng);
  else if (sp.startsWith("rock")) buildRock(acc, o, rng);
  else if (sp === "detail_fallen_log") buildLog(acc, o, rng);
}
