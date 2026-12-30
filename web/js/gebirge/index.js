/**
 * Führt die sieben Gebirge zusammen: Umrisse, Formen, Gelände und Stoffe. Nur Daten, damit jede Datei der Karte sie
 * laden kann. Die Motive (motive.js) kommen über areas/index.js dazu.
 */

import * as blaue_berge from "./blaue_berge/gebirge.js";
import * as weisse_berge from "./weisse_berge/gebirge.js";
import * as nebelgebirge from "./nebelgebirge/gebirge.js";
import * as norden from "./norden/gebirge.js";
import * as mordor from "./mordor/gebirge.js";
import * as eisenberge from "./eisenberge/gebirge.js";
import * as rand from "./rand/gebirge.js";

export const GEBIRGE = { blaue_berge, weisse_berge, nebelgebirge, norden, mordor, eisenberge, rand };
const all = Object.values(GEBIRGE);
export const RANGES = Object.freeze(all.flatMap((g) => g.RANGES));
export const HEROES = Object.freeze(Object.assign({}, ...all.map((g) => g.HEROES)));
export const FORMS = Object.assign({}, ...all.map((g) => g.FORMS));
export const TERRAIN = all.flatMap((g) => g.TERRAIN);
export const ZONES = all.flatMap((g) => g.ZONES);
export const PEAKS = all.flatMap((g) => g.PEAKS);

/** Stoff eines Gebirges, wenn `land` nichts sagt. Farben: [Ton, Ton, Mischung]. */
const LAND = {
  rock: ["ROCK_M", "ROCK_L", 0.5], shade: ["ROCK_D", "ROCK_M", 0.35], grass: ["HILL_M", "HILL_L", 0.3], wood: ["PINE_M", "PINE_D", 0.4], scree: ["ROCK_M", "HILL_M", 0.35],
  snow: 0.7, meadow: 0.22, forest: 0.4, rough: 1, strata: 0.2, relief: 1, ember: 0, facet: 0.6, grain: 1, vein: ["ROCK_D", "ROCK_M", 0.2], veins: 0,
};
const REACH = 1.7;
const keys = Object.keys(LAND);

const blend = (list) => { // [[Gewicht, land], ...]
  const sum = list.reduce((s, [w]) => s + w, 0), top = list.reduce((a, b) => (b[0] > a[0] ? b : a))[1], out = {};
  for (const k of keys) out[k] = typeof LAND[k] === "number" ? list.reduce((s, [w, l]) => s + w * (l[k] ?? LAND[k]), 0) / sum : top[k] ?? LAND[k];
  return out;
};

const w = (d) => { const t = Math.max(0, Math.min(1, (1.25 - d) / 0.5)); return t * t * (3 - 2 * t); };

/** Stoffe an einer Stelle, zwischen Nachbarn gemischt. */
export function landAt(x, y) {
  const near = [];
  for (const r of RANGES) {
    const d = Math.min(...r.shapes.map(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry)));
    if (d < REACH) near.push([(1 - d / REACH) ** 2 + 1e-6, r.land ?? {}]);
  }
  let out = near.length ? blend(near) : { ...LAND, meadow: 0.55, forest: 0.1, rough: 0.5, snow: 1 }; // Hügel der Ebene sind grün
  for (const z of ZONES) { // Teilstücke mit eigenem Gesicht, spätere liegen über früheren
    const d = Math.min(...z.shapes.map(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry)));
    if (d < 1.25) out = blend([[Math.max(0.0001, 1 - w(d)), out], [w(d), { ...out, ...z.land }]]);
  }
  return out;
}
