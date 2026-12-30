/**
 * Tumladen (solid_tumladen.js): ein stilles Tal westlich von Minas Tirith. Drei Höfe mit Scheunen, dazwischen Äcker hinter
 * Feldmauern, Obstbäume. Kein Dorf und keine Burg. Maße in Daten-Pixeln um den Ort.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice, frameAt, house } from "./solid_parts.js";
import { spill } from "./solid_fords.js";
import { well } from "./solid_breeland.js";
import { oak } from "./solid_nature.js";

/** Höfe: Ort, Richtung der Vorderseite. */
const FARMS = [[-2.6, -1.5, 1.2], [2.3, -0.9, 2.1], [-0.5, 2.3, 1.5]];
/** Äcker: Mitte, Drehung, Breite, Tiefe, Richtung der Furchen. */
const FIELDS = [[-0.2, -2.5, 0.12, 2.1, 1.5], [0.15, 0.25, -0.1, 1.7, 1.3], [-3.0, 1.0, 0.3, 1.6, 1.5], [2.9, 1.7, -0.25, 1.9, 1.4]];
const corners = ([x, y, a, w, d], k = 1) => { const at = frameAt([x, y, 0], a + Math.PI / 2); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at((u * w * k) / 2, (v * d * k) / 2)); };

export function buildTumladen(plain = false) {
  const b = new Solid(), rng = dice(4009);
  for (const [x, y, a] of FARMS) {
    const at = frameAt([x, y], a), put = (u, v) => at(u, v).slice(0, 2);
    house(b, put(0, 0), a, 1.05, 0.6, 0.36, { roof: 0.36, plain });
    house(b, put(0.95, 0.5), a + Math.PI / 2, 0.95, 0.5, 0.28, { roof: 0.34, wall: STUFF.ROCK, chimney: false, windows: 0, plain });
    if (plain) continue;
    house(b, put(-0.85, 0.35), a - Math.PI / 2, 0.45, 0.36, 0.2, { roof: 0.2, chimney: false, windows: 0 });
    well(b, [...put(0.1, 0.85), 0], a);
  }
  if (plain) return b;
  for (const f of FIELDS) { const c = corners(f, 1.06); for (let s = 0; s < 4; s++) { const p = c[s], q = c[(s + 1) % 4], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.2); for (let i = 0; i < n; i++) { if (s === 2 && Math.abs(i - n / 2) < 1.2) continue; const t = (i + 0.5) / n; b.box([p[0] + (q[0] - p[0]) * t + (rng() - 0.5) * 0.02, p[1] + (q[1] - p[1]) * t + (rng() - 0.5) * 0.02, -0.06], Math.atan2(q[1] - p[1], q[0] - p[0]), 0.09, 0.21, 0.13 + rng() * 0.05, { stuff: STUFF.STONE, edge: EDGE.NONE }); } } }
  return b;
}

/** Äcker mit Furchen und Hofplätze, GREEN ist Erde und Stoppel. */
export function buildTumladenFields(plain = false) {
  const b = new Solid();
  for (const f of FIELDS) {
    const c = corners(f), n = plain ? 1 : Math.round(f[4] / 0.17), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let i = 0; i < n; i++) { const [p, q, m, s, r] = [mix(c[0], c[3], i / n), mix(c[1], c[2], i / n), mix(c[1], c[2], (i + 0.5) / n), mix(c[0], c[3], (i + 0.5) / n), mix(c[0], c[3], (i + 1) / n)], e = mix(c[1], c[2], (i + 1) / n), up = 0.085, low = 0.055;
      if (plain) b.quad([...p, up], [...q, up], [...e, up], [...r, up], STUFF.GREEN, EDGE.NONE); else b.quad([...p, low], [...q, low], [...m, up], [...s, up], STUFF.GREEN, EDGE.NONE).quad([...s, up], [...m, up], [...e, low], [...r, low], STUFF.GREEN, EDGE.NONE); }
  }
  for (const [x, y, a] of FARMS) { const p = frameAt([x, y], a)(0.1, 0.6); spill(b, p, (t) => 0.75 + 0.1 * Math.sin(t * 3 + x), { high: 0.045, n: plain ? 10 : 20 }); }
  return b;
}

export function buildTumladenTrees(plain = false) {
  const b = new Solid(), rng = dice(1941);
  for (const [x, y, h] of [[-3.7, -2.2, 0.95], [-1.5, -0.9, 0.8], [3.6, -1.6, 1.0], [1.35, -1.7, 0.8], [-1.7, 2.9, 0.95], [0.9, 2.9, 0.85], [4.3, 0.3, 0.8], [-4.4, -0.2, 0.9]]) oak(b, [x, y], h, rng, { plain });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) oak(b, [0.85 + i * 0.5 + (rng() - 0.5) * 0.1, 3.5 + j * 0.45 + (rng() - 0.5) * 0.1], 0.5 + rng() * 0.12, rng, { plain: true }); // Obstgarten
  return b;
}
