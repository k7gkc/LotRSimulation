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
  const young = new Map();
  const add = (map, t) => { const k = key(t.x, t.y); if (!map.has(k)) map.set(k, []); map.get(k).push(t); };
  const trees = objects.filter((o) => FOREST.test(o.sprite));
  for (const t of trees) add(cells, t);
  const around = (map, x, y, visit) => { // hört auf, sobald visit true liefert
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const cell = map.get(key(x + i * REACH, y + j * REACH));
      if (cell) for (const t of cell) if (visit(t)) return true;
    }
    return false;
  };
  const distance = (t, x, y) => Math.hypot(t.x - x, (t.y - y) * 1.25); // hintereinander darf es enger sein als nebeneinander
  const tight = (t, d) => d < Math.max(5, t.w * 0.5);
  const spots = new Set();
  for (const t of trees) {
    const gx = Math.floor(t.x / STEP), gy = Math.floor(t.y / STEP), n = Math.ceil(REACH * 0.7 / STEP);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) spots.add((gx + i) * 4096 + gy + j);
  }
  // Erst alles aussortieren, was schon am alten Bestand scheitert, dann die wenigen übrigen Plätze der Reihe nach füllen
  const open = [];
  for (const k of spots) {
    const h = hashXY(k, 7, 0x2c1b), rng = mulberry32(h), x = (Math.floor(k / 4096) + rng()) * STEP, y = ((k % 4096) + rng()) * STEP;
    let near = null, best = Infinity, count = 0;
    const blocked = around(cells, x, y, (t) => {
      const d = distance(t, x, y);
      if (d < REACH) count++;
      if (d < best) { best = d; near = t; }
      return tight(t, d);
    });
    if (!blocked && count >= NEIGHBOURS && free(x, y, near.w * 0.25)) open.push({ h, k, x, y, near, size: 0.72 + rng() * 0.34 });
  }
  open.sort((a, b) => a.h - b.h || a.k - b.k);
  const grown = [];
  for (const { x, y, near, size } of open) {
    if (around(young, x, y, (t) => tight(t, distance(t, x, y)))) continue;
    const tree = { x, y, sprite: near.sprite, scale: near.scale * size, w: near.w * size, h: near.h * size, tier: 3, stage: grown.length % 2 ? SECOND : FIRST };
    add(young, tree);
    grown.push(tree);
  }
  return grown;
}
