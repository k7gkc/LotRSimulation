/**
 * Dichter Wald in der Nähe: Der Export setzt Bäume so weit auseinander, dass die Übersicht ruhig bleibt.
 * Beim Hineinzoomen kommen hier in zwei Schritten Nachbarn dazu, aber nur wo schon Wald steht.
 * Einzelne Bäume in der Steppe bleiben einzeln. Läuft in hires_worker.js.
 */

import { hashXY, mulberry32 } from "./hires_art.js";

const REACH = 30;      // Umkreis, in dem Bäume als Nachbarn zählen (Daten-Pixel)
const NEIGHBOURS = 4;  // ab so vielen ist es Wald
const STEP = 5;      // Raster der möglichen Plätze
const FIRST = 2, SECOND = 3; // Stufen aus STAGE_ZOOM: ab 4,5x und ab 6,5x
const FOREST = /^tree_/;

/** trees = alle Objekte, free(x, y, r) = dort ist Platz. Gibt neue Bäume mit `stage` zurück. */
export function growForest(objects, free) {
  const cells = new Map();
  const key = (x, y) => Math.floor(x / REACH) * 4096 + Math.floor(y / REACH);
  const add = (t) => { const k = key(t.x, t.y); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(t); };
  const trees = objects.filter((o) => FOREST.test(o.sprite));
  trees.forEach(add);
  const around = (x, y) => {
    const out = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) out.push(...(cells.get(key(x + i * REACH, y + j * REACH)) ?? []));
    return out;
  };
  const spots = new Set();
  for (const t of trees) {
    const gx = Math.floor(t.x / STEP), gy = Math.floor(t.y / STEP), n = Math.ceil(REACH * 0.7 / STEP);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) spots.add((gx + i) * 4096 + gy + j);
  }
  const order = [...spots].map((k) => [hashXY(k, 7, 0x2c1b), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const grown = [];
  for (const [h, k] of order) {
    const rng = mulberry32(h), x = (Math.floor(k / 4096) + rng()) * STEP, y = ((k % 4096) + rng()) * STEP;
    let near = null, best = Infinity, count = 0, tight = false;
    for (const t of around(x, y)) {
      const d = Math.hypot(t.x - x, (t.y - y) * 1.25); // hintereinander darf es enger sein als nebeneinander
      if (d < Math.max(5, t.w * 0.5)) { tight = true; break; }
      if (t.stage) continue;
      if (d < REACH) count++;
      if (d < best) { best = d; near = t; }
    }
    if (tight || count < NEIGHBOURS || !free(x, y, near.w * 0.25)) continue;
    const size = 0.72 + rng() * 0.34;
    const tree = { x, y, sprite: near.sprite, scale: near.scale * size, w: near.w * size, h: near.h * size, tier: 3, stage: grown.length % 2 ? SECOND : FIRST };
    add(tree);
    grown.push(tree);
  }
  return grown;
}
