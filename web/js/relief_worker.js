/**
 * Hintergrund-Prozess des Geländes (relief_worker.js): lädt gebirge.bin, packt die Höhen für die Grafikkarte und rechnet
 * die Stoff-Raster aller drei Stile. Auf dem Hauptthread stand die Karte dafür zwei bis drei Sekunden still.
 * Nachrichten: raw (Höhen und Moor in halber Auflösung, für hires_worker.js), relief (Höhen und erstes Raster), land (die übrigen Raster), error.
 */

import { DATA_H, DATA_W } from "./proj.js";
import { DOOM_GROW } from "./far_marks.js";
import { DOOM_AXIS } from "./hires_doom.js";
import { loadRegions } from "./regions.js";
import { BLOCK, COLS, GH, GW, landGrid, LOW, PAD, ROWS, SIDE, TILE } from "./relief_grid.js";
import { groundOf, swellOf } from "./swell.js";

/** Tausendstel als Gleitkommazahl mit 16 Bit, so wie die Grafikkarte sie speichert. */
const HALF = new Uint16Array(65536);
for (let i = 1; i < 65536; i++) {
  const v = i / 1000, e = Math.max(-14, Math.floor(Math.log2(v)));
  HALF[i] = e === -14 && v < 2 ** -14 ? Math.round(v * 2 ** 24) : ((e + 15) << 10) + Math.round((v / 2 ** e - 1) * 1024);
}
const halves = (a) => { const out = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) out[i] = HALF[a[i]]; return out; };

/** Kacheln des Höhenmodells, entpackt in buf selbst, dazu die Stücke des Gitters mit Bergen, von Nord nach Süd: Hinteres zuerst. */
function reliefData(buf) {
  const nr = new Int16Array(buf, 0, COLS * ROWS), count = nr.reduce((n, v) => n + (v >= 0), 0);
  const raw = new Uint16Array(buf, COLS * ROWS * 2, count * SIDE * SIDE), height = raw, blocks = [], tall = []; // tall: Stücke, die über Wasser ragen können
  for (let o = 0; o < raw.length; o += SIDE) for (let i = 0, v = 0; i < SIDE; i++) { v = (v + raw[o + i]) & 0xffff; height[o + i] = v; }
  const per = TILE / BLOCK, [ax, ay] = DOOM_AXIS, foot = 28 * DOOM_GROW ** 1.1 + BLOCK / 2; // so weit reicht der Schicksalsberg in der Ferne
  for (let j = 0; j < ROWS * per; j++) for (let i = 0; i < COLS * per; i++) {
    const t = nr[Math.floor(j / per) * COLS + Math.floor(i / per)];
    if (t < 0) continue;
    const x0 = PAD + (i % per) * BLOCK, y0 = PAD + (j % per) * BLOCK;
    let any = Math.abs((i + 0.5) * BLOCK - ax) < foot && Math.abs((j + 0.5) * BLOCK - ay) < foot;
    for (let y = y0; !any && y <= y0 + BLOCK; y += 2) for (let x = x0; !any && x <= x0 + BLOCK; x += 2) any = height[t * SIDE * SIDE + y * SIDE + x] > 50;
    if (!any) continue;
    blocks.push([i * BLOCK, j * BLOCK, t]);
    let high = false;
    for (let y = y0; !high && y <= y0 + BLOCK; y += 2) for (let x = x0; !high && x <= x0 + BLOCK; x += 2) high = height[t * SIDE * SIDE + y * SIDE + x] > LOW * 1000;
    if (high) tall.push(blocks.length - 1);
  }
  const seen = (COLS * ROWS + count * SIDE * SIDE) * 2, knolls = buf.byteLength >= seen + GW * GH + (DATA_W / 2) * (DATA_H / 2) ? new Uint8Array(buf.slice(seen, seen + GW * GH)) : null; // runde Hügel der Ebene
  const t = nr[Math.floor(ay / TILE) * COLS + Math.floor(ax / TILE)];
  const volcano = t >= 0 && height[t * SIDE * SIDE + (PAD + (ay % TILE)) * SIDE + PAD + (ax % TILE)] > 15000; // steht der Schicksalsberg schon im Gelände?
  return { height, count, blocks, tall, volcano, knolls, swells: swellOf(buf, seen + GW * GH) };
}

/** Kleinere Stufen selbst gerechnet: Der Rand halbiert sich mit, und kein Browser braucht dafür eine Erweiterung. */
function halve(src, side, count) {
  const s = side / 2, out = new Uint16Array(s * s * count);
  for (let t = 0, o = 0; t < count; t++) for (let y = 0; y < s; y++) for (let x = 0; x < s; x++, o++) {
    const p = t * side * side + y * 2 * side + x * 2;
    out[o] = (src[p] + src[p + 1] + src[p + side] + src[p + side + 1] + 2) >> 2;
  }
  return out;
}

self.onmessage = async ({ data: { style, styles, coarse } }) => {
  let passed = false;
  try {
    const regions = loadRegions(), res = await fetch("/data/gebirge.bin");
    if (!res.ok) throw new Error(`HTTP ${res.status}. Abhilfe: tools/web_export/export_gebirge.py`);
    let buf = await res.arrayBuffer();
    const ground = groundOf(buf);
    postMessage({ type: "raw", ground }, [ground.lift, ground.rise, ground.wet].filter(Boolean).map((a) => a.buffer));
    const d = reliefData(buf); // entpackt an Ort und Stelle
    buf = null;
    passed = true;
    const levels = []; // auf dem Handy ohne die feinste Stufe, sie wiegt drei Viertel
    for (let level = 0, a = d.height, side = SIDE; level < 4; level++, side /= 2) { if (level || !coarse) levels.push(halves(a)); if (level < 3) a = halve(a, side, d.count); }
    d.height = null;
    if (d.swells) Object.assign(d.swells, { rise: halves(d.swells.rise), high: halves(d.swells.form) });
    await regions;
    const first = landGrid(style, d.knolls), { knolls } = d, { rise, high, form, wet, slope } = d.swells ?? {};
    const move = [...levels, first, ...(d.swells ? [rise, high, form, wet, slope] : [])].map((a) => a.buffer);
    postMessage({ type: "relief", ...d, knolls: null, levels, first: coarse ? 1 : 0, style, land: first }, move);
    for (const s of styles) if (s !== style) { const land = landGrid(s, knolls); postMessage({ type: "land", style: s, land }, [land.buffer]); }
  } catch (err) {
    if (!passed) postMessage({ type: "raw", ground: null });
    postMessage({ type: "error", message: err.message });
  }
};
