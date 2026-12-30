/**
 * Rauros als Körper (solid_rauros.js): Am Südufer des Nen Hithoel stürzt der Anduin in eine Schlucht. Sie ist in das Land
 * eingetieft und läuft nach Süden flach aus. Tol Brandir davor gehört zum Gelände. Die Umrisse stehen in
 * water_sites.js, dort öffnet dieselbe Linie das Land. Maße in Daten-Pixeln um RAUROS.at, Tiefen sind negativ.
 *
 * Stoffe: WATER Wasser [Abstand vom Ufer, Gischt], FALL Sturz [längs der Kante, Weg nach unten], ROCK Fels, STONE Stufen.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice } from "./solid_parts.js";
import { Slope, boulder, cliffWall, noiseOf, smooth } from "./solid_slope.js";
import { DEEP, RAUROS } from "./water_sites.js";

const { at: [X, Y], lip, east, west, fall } = RAUROS, LEVEL = -DEEP;
const ease = (t) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
/** Höhe des Wassers in der Schlucht: am Fuß des Sturzes ganz unten, am Südende so hoch wie der Fluss. */
const level = (y) => LEVEL - fall * (1 - ease((y - 1665) / 29));

/** Viereck mit eigenen Werten je Ecke (Lage auf der Fläche), für Wasser. */
function patch(b, pts, vals, stuff) {
  const from = b.data.length;
  b.quad(...pts, stuff, EDGE.NONE);
  [0, 1, 2, 0, 2, 3].forEach((k, i) => { [b.data[from + i * 12 + 6], b.data[from + i * 12 + 7]] = vals[k]; });
}

/** Zerklüfteter Block im Sturz. */
function crag(b, [x, y, z], r, rng) {
  const rough = noiseOf(rng), n = 18, rows = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return Array.from({ length: 8 }, (_, k) => { const t = k / 7, q = r * Math.sqrt(1 - t * t * 0.995) * (1 + 0.55 * rough(c * 1.7 + 20, s * 1.7 + t + 20)); return [x + c * q, y + s * q * 0.8, z - 0.2 + r * 1.35 * t * (1 + 0.35 * rough(c * 1.4 + 40, s * 1.4 + 40) * (1 - t))]; }); });
  new Slope(rows, true).draw(b);
}

export function buildRauros(plain = false) {
  const b = new Solid(), rng = dice(911), rough = noiseOf(dice(37)), n = plain ? 14 : 46;
  const line = (list, t) => smooth(list, t * (list.length - 1));
  // Felswände wie in Bruchtal: Fuß im Wasser, Kante am Rand des Landes
  const walls = [west, east].map((side, s) => {
    const out = s ? 1 : -1, points = side.map(([x, y]) => { const base = level(y) - 0.35; return { foot: [x - out * (0.45 - base * 0.20), y], edge: [x + out * 0.15, y], back: [x + out * 2.6, y], h: -base, low: 0.02, base, wild: Math.min(1, -base / 5) }; });
    const wall = cliffWall([X, Y], s ? points : points.reverse(), n, rng, plain ? 1 : 3);
    wall.draw(b);
    return wall;
  });
  // Wasser der Schlucht, von Wand zu Wand
  const across = plain ? 4 : 10, spot = (i, k) => { const [p, q] = [line(west, i / n), line(east, i / n)], t = k / across; return [p[0] - X + (q[0] - p[0]) * t, p[1] - Y + (q[1] - p[1]) * t, level(p[1] + (q[1] - p[1]) * t)]; };
  const foam = (p) => Math.max(0, 1 - Math.max(0, p[1] + Y - 1659) / 8) ** 1.2;
  for (let i = 0; i < n; i++) for (let k = 0; k < across; k++) {
    const pts = [spot(i, k), spot(i, k + 1), spot(i + 1, k + 1), spot(i + 1, k)];
    patch(b, pts, pts.map((p, j) => { const c = (j === 1 || j === 2 ? k + 1 : k) / across; return [Math.max(0.05, Math.min(c, 1 - c) * 18 - 2), foam(p)]; }), STUFF.WATER);
  }
  // Der Sturz: kippt über die Kante, fällt und weitet sich
  const m = plain ? 12 : 44, drop = plain ? 4 : 12, bottom = level(1660), along = [];
  let way = 0, last = null;
  for (let i = 0; i <= m; i++) { const p = line(lip, i / m); if (last) way += Math.hypot(p[0] - last[0], p[1] - last[1]); along.push([p, way]); last = p; }
  const veil = (i, k) => { const [[x, y], w] = along[i], t = k / drop, jag = rough(w * 0.9, 60) * 0.35, out = 0.35 + (1.5 + jag) * Math.sqrt(t); return [(x - X) * (1 - 0.06 * t), y - Y - 1.35 + out, LEVEL + 0.04 - (LEVEL - bottom) * t ** 1.5]; };
  for (let i = 0; i < m; i++) for (let k = 0; k < drop; k++) patch(b, [veil(i, k + 1), veil(i + 1, k + 1), veil(i + 1, k), veil(i, k)], [[along[i][1], (k + 1) / drop], [along[i + 1][1], (k + 1) / drop], [along[i + 1][1], k / drop], [along[i][1], k / drop]], STUFF.FALL);
  // Felsen im Sturz und am Fuß
  for (const [t, r] of [[0.22, 0.9], [0.45, 1.3], [0.58, 0.9], [0.80, 1.1]]) { const p = line(lip, t); crag(b, [p[0] - X, p[1] - Y + 2.3 + rng(), bottom], r, rng); }
  for (let i = 0; i < (plain ? 5 : 16); i++) { const u = rng(), s = i % 2, p = walls[s].at(s ? 0.1 + u * 0.5 : 0.9 - u * 0.5, 0.04); boulder(b, [p[0] + (s ? -1 : 1) * rng() * 0.9, p[1], p[2] + 0.25], 0.25 + rng() * 0.45, rng); }
  if (plain) return b;
  // Die alte Treppe steigt an der Westwand vom Fluss zum See
  for (let i = 0; i <= 34; i++) { const t = i / 34, p = walls[0].at(0.40 + t * 0.48, 0.07 + t * 0.66); b.box([p[0] + 0.2, p[1], p[2] - 0.6], 0, 0.8, 0.85, 0.75, { stuff: STUFF.STONE, edge: EDGE.ALL }); }
  return b;
}
