/**
 * Maße des Höhenmodells und die Stoff-Raster der Gebirge (relief_grid.js). Der Hintergrund-Prozess (relief_worker.js)
 * rechnet damit, relief_layer.js zeichnet damit.
 */

import { DATA_H, DATA_W } from "./proj.js";
import { TONE } from "./hires_art.js";
import { landAt } from "./gebirge/index.js";
import { paletteRow, rowNear } from "./regions.js";

export const TILE = 256, PAD = 4, SIDE = TILE + 2 * PAD, COLS = DATA_W / TILE, ROWS = DATA_H / TILE; // Kacheln des Höhenmodells
export const BLOCK = 64;     // so viele Daten-Pixel breit ist ein Stück des Gitters
export const CELL = 16, GW = DATA_W / CELL, GH = DATA_H / CELL; // Raster der Stoffe
export const LAYERS = 7;
export const LOW = 0.7; // was flacher ist, verdeckt kein Wasser

const seen = new Map();
const rgbOf = (css) => { if (!seen.has(css)) seen.set(css, css[0] === "#" ? [1, 3, 5].map((i) => parseInt(css.slice(i, i + 2), 16)) : css.match(/[\d.]+/g).slice(0, 3).map(Number)); return seen.get(css); };

let ground = null; // Stoffe und Farbzeile je Feld, für alle Stile gleich
/** Raster der Stoffe eines Stils, eine Lage je Stoff. Zwischen den Feldern blendet die Grafikkarte. */
export function landGrid(style, knolls) {
  const data = new Uint8Array(GW * GH * 4 * LAYERS), palettes = new Map();
  const colors = (row) => { if (!palettes.has(row)) palettes.set(row, paletteRow(style, row)); return palettes.get(row); };
  ground ??= Array.from({ length: GW * GH }, (_, k) => { const x = ((k % GW) + 0.5) * CELL, y = (Math.floor(k / GW) + 0.5) * CELL; return [landAt(x, y), rowNear(x, y)]; });
  for (let j = 0, o = 0; j < GH; j++) for (let i = 0; i < GW; i++, o += 4) {
    const [l, row] = ground[j * GW + i], pal = colors(row);
    const mix = ([a, b, t]) => { const p = rgbOf(pal[TONE[a]]), q = rgbOf(pal[TONE[b]]); return p.map((v, k) => v + (q[k] - v) * t); };
    const rows = [[l.rock, l.snow], [l.shade, l.rough / 2], [l.grass, l.meadow], [l.wood, l.forest], [l.scree, l.strata]];
    data.set([...mix(l.vein), l.veins * 255].map((c) => Math.max(0, Math.min(255, Math.round(c)))), 6 * GW * GH * 4 + o);
    rows.forEach(([tones, v], n) => data.set([...mix(tones), v * 255].map((c) => Math.max(0, Math.min(255, Math.round(c)))), n * GW * GH * 4 + o));
    data.set([knolls ? knolls[j * GW + i] / 255 : 0, l.ember, l.facet, l.grain / 2].map((c) => Math.max(0, Math.min(255, Math.round(c * 255)))), 5 * GW * GH * 4 + o);
  }
  for (const n of [0, 1, 2, 3, 4, 6]) soften(data, n * GW * GH * 4);
  return data;
}

/** Farben laufen über Gebirgsgrenzen weich ineinander. landAt() mischt nur Zahlen, die Farben springen dort. */
function soften(data, from) {
  const src = new Float32Array(GW * GH * 3), tmp = new Float32Array(src.length), K = [1, 4, 6, 4, 1];
  for (let i = 0; i < GW * GH; i++) for (let c = 0; c < 3; c++) src[i * 3 + c] = data[from + i * 4 + c];
  for (let j = 0, o = 0; j < GH; j++) for (let i = 0; i < GW; i++) for (let c = 0; c < 3; c++, o++) { let v = 0; for (let k = -2; k <= 2; k++) v += K[k + 2] * src[(j * GW + Math.max(0, Math.min(GW - 1, i + k))) * 3 + c]; tmp[o] = v / 16; }
  for (let j = 0, o = 0; j < GH; j++) for (let i = 0; i < GW; i++, o++) for (let c = 0; c < 3; c++) { let v = 0; for (let k = -2; k <= 2; k++) v += K[k + 2] * tmp[(Math.max(0, Math.min(GH - 1, j + k)) * GW + i) * 3 + c]; data[from + o * 4 + c] = Math.round(v / 16); }
}
