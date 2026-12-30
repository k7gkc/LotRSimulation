/**
 * Welches Gebirge wo steht: Umrisse auf der Karte und die Form aus hires_mountains.js.
 * Die Farben kommen aus regions.json. Gemeinsame Datei aller Bereiche.
 *
 * style: form (siehe FORMS), slim Breite, tall Höhe, tones "rock" (Standard), "grim", "mordor" oder "ash".
 */

import { HEROES, RANGES, landAt } from "./gebirge/index.js";

export { RANGES };

const EMYN_MUIL = RANGES.find((r) => r.name === "Emyn Muil");
const KUPPEN = { name: "Kuppen der Emyn Muil", style: { form: "tor", slim: 0.92, tall: 0.84 } }; // zwischen den Klippen, gesetzt in gelaende.json
const SHADOW = RANGES.find((r) => r.name === "Schattengebirge");
/** Was in keinem Umriss liegt, richtet sich nach der Himmelsrichtung. */
const FAR = [
  { name: "Berge des Südens", style: { form: "wall", slim: 1.16, tall: 0.92 }, at: (x, y) => y > 2500 },
  { name: "Nördliche Öde", style: { form: "horn", tall: 1.04 }, at: (x, y) => y < 640 },
  { name: "Berge des Ostens", style: { form: "wall", slim: 1.16, tall: 0.96 }, at: (x) => x > 5000 },
  { name: "Einzelne Berge", style: { form: "old", slim: 1.14, tall: 0.8 }, at: () => true },
];

/** Berge mit eigenem Namen haben eine eigene Gestalt. */
export { HEROES };

/** Wie weit eine Stelle in Umrissen liegt: [[Abstand, Eintrag], ...], 0 = Mitte, 1 = Rand. Nächster zuerst. */
export function nearest(list, x, y, limit) {
  const out = [];
  for (const r of list) {
    let near = limit;
    for (const [cx, cy, rx, ry] of r.shapes) near = Math.min(near, Math.hypot((x - cx) / rx, (y - cy) / ry));
    if (near < limit) out.push([near, r]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

const corner = (ix, iy, salt) => { const s = Math.sin(ix * 127.1 + iy * 311.7 + salt * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
function wave(x, y, salt) { // weiches Rauschen von -1 bis 1
  const ix = Math.floor(x), iy = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - ix), v = s(y - iy);
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(mix(corner(ix, iy, salt), corner(ix + 1, iy, salt), u), mix(corner(ix, iy + 1, salt), corner(ix + 1, iy + 1, salt), u), v);
}
/** Grenzen verlaufen in Zungen statt gerade. Form und Farbe (regions.js) nutzen dieselbe Verschiebung. */
export const wander = (x, y) => [x + wave(x / 58, y / 58, 1) * 46 + corner(x, y, 3) * 13, y + wave(x / 58, y / 58, 2) * 46 + corner(x, y, 4) * 13];

const mixes = new Map();
/** Zwischenstufe zweier Gebirge: Form des ersten, Maße in der Mitte. */
function between(a, b) {
  const name = `${a.name} / ${b.name}`;
  if (!mixes.has(name)) {
    const mid = (k) => ((a.style[k] ?? 1) + (b.style[k] ?? 1)) / 2;
    mixes.set(name, { name, style: { ...a.style, slim: mid("slim"), tall: mid("tall") } });
  }
  return mixes.get(name);
}

/** Gebirge an einer Stelle. Berge mit Mordor-Bild gehören außerhalb des Aschengebirges immer zum Schattengebirge. */
export function rangeAt(x, y, sprite = "") {
  const found = nearest(RANGES, ...wander(x, y), 1.12), best = found[0]?.[1];
  if (sprite.startsWith("mtn_mordor") && best?.name !== "Aschengebirge") return SHADOW;
  if (best === EMYN_MUIL && sprite.startsWith("mtn_sharp")) return KUPPEN;
  if (!best) return FAR.find((r) => r.at(x, y));
  return found[1] && found[1][0] - found[0][0] < 0.28 ? between(best, found[1][1]) : best;
}

/** Fels des Hangs an einer Stelle als Tonnamen, damit gezeichnete Felsen dort dieselbe Farbe haben. Außerhalb der Gebirge nichts. */
export function stoneAt(x, y) {
  if (!nearest(RANGES, x, y, 1.15).length) return null;
  const { rock: [a, b, t], shade: [c, d, u] } = landAt(x, y), l = t < 0.5 ? a : b, dark = u < 0.5 ? c : d;
  const hi = t < 0.5 ? b : a;
  return { l, hi: hi === "SNOW_S" ? l : hi, d: dark === l ? (u < 0.5 ? d : c) : dark };
}

/** Gebirge, in oder an dem ein Ort liegt, ohne Verschiebung. Sonst nichts. */
export const rangeNear = (x, y) => nearest(RANGES, x, y, 1.45)[0]?.[1];
