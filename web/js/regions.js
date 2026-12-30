/**
 * Farben je Gegend: Jede Landschaft aus regions.json und areas/<bereich>/regions.json färbt Fels, Laub und Gras der Zeichnungen in ihrem
 * eigenen Ton ein, dazu vier leichte Abstufungen, damit Nachbarn nicht gleich aussehen. Übersichts-Bilder
 * (hires_stamps.js) und Nahansicht (hires_layer.js) nutzen dieselben Farbzeilen.
 */

import { graded, hashXY, PALETTES, sepia, TONE } from "./hires_art.js";
import { AREAS } from "./areas/list.js";
import { nearest, wander } from "./ranges.js";

const REACH = 1.3; // so weit über den Umriss hinaus reicht eine Gegend, danach gilt die Grundfarbe
const BLEND = 0.24; // so nah beieinander mischen sich zwei Gegenden
const MAX_ROWS = 252; // die Zeile steht in einem Byte
/** Anteil der Regionsfarbe je Stil. */
const STRENGTH = { papier: 0.4, farbe: 0.6, nacht: 0.36 };
const PART = { rock: 1, leaf: 0.85, pine: 0.6, grass: 1, sand: 0.45, snow: 0.14, mord: 0.25, wall: 0.3, roof: 0.24 };
const SHADE = [[0.93, -5], [1, 0], [1.03, 2], [0.98, 6]]; // Helligkeit, Wärme

const KIND = {};
const put = (kind, source, names) => { for (const n of names) KIND[TONE[n]] = [kind, source]; };
put("rock", "rock", ["ROCK_D", "ROCK_M", "ROCK_L"]);
put("snow", "rock", ["SNOW_S"]);
put("leaf", "leaf", ["LEAF_D", "LEAF_M", "LEAF_L", "LEAF_Y", "JUNG_M", "JUNG_L"]);
put("pine", "leaf", ["PINE_D", "PINE_M", "PINE_L", "MIRK_D", "MIRK_M"]);
put("grass", "grass", ["HILL_D", "HILL_M", "HILL_L", "GRASS", "GRASS_L", "MOSS"]);
put("sand", "grass", ["SAND", "SAND_D"]);
put("mord", "rock", ["MORD_D", "MORD_M", "ASH"]);
// Bauwerke nehmen einen Hauch der Gegend an, sonst leuchten sie überall gleich grell
put("wall", "grass", ["WHITE", "WHITE_D", "STONE", "STONE_L", "BARK_L", "BARK", "THATCH", "THATCH_D", "EARTH"]);
put("roof", "grass", ["ROOF_R", "ROOF_RD", "ROOF_B", "ROOF_BD"]);

let regions = [];
let placed = []; // Gegenden mit Umriss, ohne Mischungen
let rows = []; // [Gegend, Abstufung], hinten die Mischungen benachbarter Gegenden
let mixed = new Map();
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
  const own = list.map((r) => ({ ...r, rock: rgb(r.rock), leaf: rgb(r.leaf), grass: rgb(r.grass) }));
  regions = own.slice();
  placed = own;
  rows = own.flatMap((_, i) => SHADE.map((_s, k) => [i, k]));
  mixed = new Map();
  const mix = (a, b) => {
    if (rows.length + 2 > MAX_ROWS) return;
    const half = (k) => own[a][k].map((v, i) => (v + own[b][k][i]) / 2);
    mixed.set(`${a} ${b}`, rows.length);
    rows.push([regions.length, 0], [regions.length, 2]);
    regions.push({ name: `${own[a].name} / ${own[b].name}`, rock: half("rock"), leaf: half("leaf"), grass: half("grass") });
  };
  const touch = (r, q) => r.shapes.some(([ax, ay, arx, ary]) => q.shapes.some(([bx, by, brx, bry]) => Math.hypot((ax - bx) / (arx + brx), (ay - by) / (ary + bry)) < 1.1));
  for (let a = 0; a < own.length; a++) for (let b = a + 1; b < own.length; b++) if (touch(own[a], own[b])) mix(a, b);
}

export const rowCount = () => rows.length;
/** Gegend einer Farbzeile, ohne Abstufung. */
export const regionOf = (row) => rows[row]?.[0] ?? 0;

/** Wächst hier kein Gras? "dark" heißt Asche und Schlacke, "dry" Sand, sonst null. */
export function isBarren(row) {
  const g = regions[regionOf(row)]?.grass;
  if (!g) return null;
  if (lum(g) < 100 && g[1] <= g[0] + 4) return "dark";
  return g[0] - g[1] > 19 ? "dry" : null;
}

/** Farbzeile eines Objekts: Gegend und Abstufung, fest an den Ort gebunden. */
export function rowAt(x, y) {
  const h = hashXY(x, y, 0x3f1d);
  const [first, second] = nearest(placed, ...wander(x, y), REACH);
  const a = first ? regions.indexOf(first[1]) : 0;
  if (second && second[0] - first[0] < BLEND) {
    const b = regions.indexOf(second[1]), m = mixed.get(a < b ? `${a} ${b}` : `${b} ${a}`);
    if (m !== undefined) return m + ((h >>> 16) & 1);
  }
  return a * SHADE.length + ((h >>> 16) % SHADE.length);
}

/** Name der Gegend, mit denselben unregelmäßigen Grenzen wie die Farben, oder null. */
export const nameAt = (x, y) => nearest(placed, ...wander(x, y), REACH)[0]?.[1].name ?? null;

/** Farbzeile ohne Abstufung und ohne Zungen, für weiche Übergänge im Gelände der Gebirge. */
export function rowNear(x, y) {
  const first = nearest(placed, x, y, REACH)[0];
  return (first ? regions.indexOf(first[1]) : 0) * SHADE.length + 1;
}

/** Farbtafel { Ton: CSS } einer Zeile. */
const pads = new Map(); // fertige Tafeln: Sie werden in jedem Bild für jeden Körper gebraucht. Nur lesen, nicht ändern
export function paletteRow(style, row) {
  const key = `${style} ${row} ${regions.length}`;
  if (!pads.has(key)) pads.set(key, mixRow(style, row));
  return pads.get(key);
}
function mixRow(style, row) {
  const base = PALETTES[style] || PALETTES.papier;
  const region = regions[regionOf(row)];
  const strong = (pal) => Object.fromEntries(Object.entries(pal).map(([t, css]) => [t, graded(css, style)]));
  if (!region) return strong(base);
  const [light, warm] = SHADE[rows[row][1]];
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
  return strong(out);
}
