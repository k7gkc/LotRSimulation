/**
 * Wasser im Gelände (hires_flow.js): Die Karte kennt Bäche nur als Linien am Boden. Hier bekommen sie ihre Höhe aus
 * gebirge.bin und rücken mit dem Gelände nach oben. Wo das Bett eine Stufe hat, steht ein Wasserfall (field_water.js).
 *
 * Alles rechnet mit (x, y, Höhe) und legt die Ansicht erst in `onSheet` fest. Für eine andere Blickrichtung muss nur
 * diese Funktion anders rechnen, die Bäche selbst bleiben gleich.
 */

import { dataToLngLat, lngLatToData } from "./proj.js";

/** Ein Punkt rückt um seine Höhe dorthin, wo auf dem Bildschirm oben ist. dir: view_dir.js, ohne Angabe von Süden. */
export const onSheet = (x, y, h, dir = SOUTH) => [x + h * dir[1], y - h * dir[0]];
const SOUTH = [1, 0];

const STEP = 1.2; // Abstand der Stützpunkte

/** Dicht gesetzte Punkte [x, y, Höhe] eines Laufs, ohne das Zittern des groben Höhenrasters. */
function profile(line, lift) {
  const out = [];
  let [ax, ay] = lngLatToData(...line[0]);
  out.push([ax, ay, lift(ax, ay)]);
  for (let i = 1; i < line.length; i++) {
    const [bx, by] = lngLatToData(...line[i]), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP));
    for (let k = 1; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n; out.push([x, y, lift(x, y)]); }
    ax = bx; ay = by;
  }
  return out.map((p, i) => [p[0], p[1], i && i < out.length - 1 ? (out[i - 1][2] + 2 * p[2] + out[i + 1][2]) / 4 : p[2]]);
}

/** Bäche im Gebirge auf ihre Höhe gebracht. Die Wasserfälle an den Stufen sind Körper, siehe field_water.js. */
export const flowing = (features, lift, dir = SOUTH) => features.map((f) => (f.properties.kind !== "stream" ? f : { ...f, geometry: { ...f.geometry, coordinates: f.geometry.coordinates.map((line) => (
  line.some((c) => lift(...lngLatToData(...c)) > 0.1) ? profile(line, lift).map((p) => dataToLngLat(...onSheet(...p, dir))) : line)) } }));

/** Rinnsale steigen von der Quelle den Hang hinauf, nie steiler als das Wasser noch laufen kann. */
export function raiseSprings(springs, lift) {
  for (const s of springs) {
    const base = lift(s.x, s.y);
    s.ground = s.y;
    for (const r of s.rills) {
      const [x0, y0] = [s.x, s.y];
      r.raw = r.pts.map(([x, y]) => [x, y, Math.max(base, Math.min(lift(x, y), base + Math.hypot(x - x0, y - y0) * 0.7))]);
      r.pts = r.raw.map((p) => onSheet(...p));
    }
    [s.x, s.y] = onSheet(s.x, s.y, base);
  }
}

/** Dieselben Quellen, für eine andere Blickrichtung angehoben. */
export const turnSprings = (springs, dir) => springs.map((s) => ({ ...s, rills: s.rills.map((r) => ({ ...r, pts: r.raw ? r.raw.map(([x, y, h]) => onSheet(x, y, h, dir)) : r.pts })) }));
