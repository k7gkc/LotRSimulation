/**
 * Farben je Gegend: Jede Landschaft aus regions.json und areas/<bereich>/regions.json färbt Fels, Laub und Gras der Zeichnungen in ihrem
 * eigenen Ton ein, dazu vier leichte Abstufungen, damit Nachbarn nicht gleich aussehen. Übersichts-Bilder
 * (hires_stamps.js) und Nahansicht (hires_layer.js) nutzen dieselben Farbzeilen.
 */

import { hashXY, PALETTES, sepia, TONE } from "./hires_art.js";
import { AREAS } from "./areas/list.js";

export const SHADES = 4;
const WANDER = 62; // Grenzen zwischen Gegenden verlaufen, so weit streuen die Objekte (Daten-Pixel)
/** Anteil der Regionsfarbe je Stil. */
const STRENGTH = { papier: 0.4, farbe: 0.6, nacht: 0.36 };
const PART = { rock: 1, leaf: 0.85, pine: 0.6, grass: 1, sand: 0.45, snow: 0.14, mord: 0.25 };
const SHADE = [[0.93, -5], [1, 0], [1.06, 4], [0.98, 9]]; // Helligkeit, Wärme

const KIND = {};
const put = (kind, source, names) => { for (const n of names) KIND[TONE[n]] = [kind, source]; };
put("rock", "rock", ["ROCK_D", "ROCK_M", "ROCK_L"]);
put("snow", "rock", ["SNOW_S"]);
put("leaf", "leaf", ["LEAF_D", "LEAF_M", "LEAF_L", "LEAF_Y", "JUNG_M", "JUNG_L"]);
put("pine", "leaf", ["PINE_D", "PINE_M", "PINE_L", "MIRK_D", "MIRK_M"]);
put("grass", "grass", ["HILL_D", "HILL_M", "HILL_L", "GRASS", "GRASS_L", "MOSS"]);
put("sand", "grass", ["SAND", "SAND_D"]);
put("mord", "rock", ["MORD_D", "MORD_M", "ASH"]);

let regions = [];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11;

/** Lädt die Grundfarbe und die Gegenden aller Bereiche. */
export async function loadRegions() {
  const files = ["./regions.json", ...AREAS.map((a) => `./areas/${a.id}/regions.json`)];
  const parts = await Promise.all(files.map(async (f) => {
    const res = await fetch(new URL(f, import.meta.url));
    if (!res.ok) throw new Error(`HTTP ${res.status} für ${f}`);
    return (await res.json()).regions;
  }));
  setRegions(parts.flat());
}

export function setRegions(list) {
  regions = list.map((r) => ({ ...r, rock: rgb(r.rock), leaf: rgb(r.leaf), grass: rgb(r.grass) }));
}

export const rowCount = () => regions.length * SHADES;

/** Farbzeile eines Objekts: Gegend und Abstufung, fest an den Ort gebunden. */
export function rowAt(x, y) {
  const h = hashXY(x, y, 0x3f1d);
  const wide = WANDER * ((h >>> 24) / 255); // meist wenig, selten weit
  const px = x + ((h & 255) / 127.5 - 1) * wide, py = y + (((h >>> 8) & 255) / 127.5 - 1) * wide;
  let best = 0, near = 1.3;
  regions.forEach(({ shapes }, i) => {
    for (const [cx, cy, rx, ry] of shapes) {
      const d = Math.hypot((px - cx) / rx, (py - cy) / ry);
      if (d < near) { near = d; best = i; }
    }
  });
  return best * SHADES + ((h >>> 16) % SHADES);
}

/** Farbtafel { Ton: CSS } einer Zeile. */
export function paletteRow(style, row) {
  const base = PALETTES[style] || PALETTES.papier;
  const region = regions[Math.floor(row / SHADES)];
  if (!region) return base;
  const [light, warm] = SHADE[row % SHADES];
  const out = { ...base };
  for (const [tone, [kind, source]] of Object.entries(KIND)) {
    const c = rgb(base[tone]), to = region[source];
    const k = (lum(c) / lum(to)), s = (STRENGTH[style] ?? 0.5) * PART[kind];
    const tinted = c.map((v, i) => Math.max(0, Math.min(255, Math.round(
      (v + (Math.min(255, to[i] * k) - v) * s) * light + warm * (1 - i) * (kind === "snow" ? 0 : 1)))));
    // Auf Papier unterscheiden sich die Gegenden im Tonwert, nicht in der Farbe
    out[tone] = `#${(style === "papier" ? sepia(tinted.map((v) => Math.min(255, v * (0.86 + 0.28 * lum(to) / 255)))) : tinted)
      .map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }
  return out;
}
