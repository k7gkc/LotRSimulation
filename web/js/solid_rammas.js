/**
 * Rammas Echor als Körper (solid_rammas.js): die Mauer um die Felder des Pelennor, vom Fuß des Mindolluin bis zum Harlond und von
 * dort zurück an den Berg. Im Osten die Dammfesten mit dem Tor an der Straße nach Osgiliath, im Süden ein Tor für die
 * Küstenstraße. Sie ist alt, die Männer Gondors flicken sie noch: Einige Stücke sind eingefallen.
 * Verlauf in solid_sites.js, damit die Felder davor enden. Maße in Daten-Pixeln.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { SITES } from "./solid_sites.js";

const { at: AT, walls: WALLS, gates: GATES } = SITES.Rammas;
const HIGH = 0.62, THICK = 0.3, STEP = 0.75;

/** Punkte im gleichen Abstand auf einer weich gerundeten Linie. */
function even(pts, step) {
  const fine = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, a, b, q] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    for (let k = 0; k < 12; k++) { const t = k / 12; fine.push([0, 1].map((d) => 0.5 * (2 * a[d] + (b[d] - p[d]) * t + (2 * p[d] - 5 * a[d] + 4 * b[d] - q[d]) * t * t + (3 * a[d] - p[d] - 3 * b[d] + q[d]) * t ** 3))); }
  }
  fine.push(pts.at(-1));
  const out = [fine[0]];
  let left = step;
  for (let i = 1; i < fine.length; i++) {
    let [a, b] = [fine[i - 1], fine[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (l >= left) { a = [a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l]; out.push(a); l = Math.hypot(b[0] - a[0], b[1] - a[1]); left = step; }
    left -= l;
  }
  return out;
}

function tower(b, [x, y], r, high, plain) {
  const n = plain ? 6 : 8, at = (q, z) => ring(n, q, z, { cx: x, cy: y });
  b.loft([at(r * 1.12, -0.05), at(r, 0.18), at(r * 0.94, high)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).loft([at(r * 1.1, high), at(r * 1.1, high + 0.14)], { stuff: STUFF.STONE, edge: EDGE.ALL });
  b.cap(at(r * 1.1, high + 0.1), STUFF.WALL);
  if (plain) return;
  ring(n, r * 1.05, high + 0.14, { cx: x, cy: y, rot: 0.2 }).forEach(([a, c, z], i) => b.box([a, c, z], 0.2 + (i / n) * Math.PI * 2, 0.13, 0.08, 0.1, { stuff: STUFF.STONE }));
}

export function buildRammas(plain = false) {
  const b = new Solid(), rng = mulberry32(1954), here = ([x, y]) => [x - AT[0], y - AT[1]];
  for (const wall of WALLS) {
    const pts = even(wall.map(here), plain ? STEP * 2 : STEP), n = pts.length, normal = (i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
    const open = (i) => GATES.some((g) => { const [x, y] = here(g.at); return Math.hypot(pts[i][0] - x, pts[i][1] - y) < 0.55; });
    const fallen = new Map();
    for (let i = 6; i < n - 6; i += Math.round((plain ? 0.5 : 1) * (12 + rng() * 9))) if (!open(i)) fallen.set(i, 0.35 + rng() * 0.2);
    const tall = (i) => HIGH * (fallen.get(i) ?? 1), at = (i, side, z) => { const [nx, ny] = normal(i); return [pts[i][0] + nx * side, pts[i][1] + ny * side, z]; };
    for (let i = 0; i + 1 < n; i++) {
      if (open(i) && open(i + 1)) continue;
      const [h, g] = [tall(i), tall(i + 1)], t = THICK / 2, whole = h === HIGH && g === HIGH;
      b.quad(at(i, -t * 1.25, 0), at(i + 1, -t * 1.25, 0), at(i + 1, -t, g), at(i, -t, h), STUFF.STONE, EDGE.ENDS).quad(at(i + 1, t * 1.25, 0), at(i, t * 1.25, 0), at(i, t, h), at(i + 1, t, g), STUFF.STONE, EDGE.ENDS);
      b.quad(at(i, -t, h), at(i + 1, -t, g), at(i + 1, t, g), at(i, t, h), STUFF.WALL, EDGE.NONE);
      if (!whole) { for (let k = 0; k < 4 && !plain; k++) { const p = at(i, (rng() < 0.5 ? -1 : 1) * (0.25 + rng() * 0.3), 0); b.box([p[0] + (rng() - 0.5) * 0.6, p[1] + (rng() - 0.5) * 0.6, 0], rng() * 6, 0.14, 0.11, 0.07 + rng() * 0.05, { stuff: STUFF.ROCK }); } continue; }
      if (plain) continue;
      const [a, c] = [pts[i], pts[i + 1]], turn = Math.atan2(c[1] - a[1], c[0] - a[0]);
      for (const f of [0.17, 0.5, 0.83]) { const p = at(i, 0, HIGH), q = at(i + 1, 0, HIGH), [nx, ny] = normal(i); b.box([p[0] + (q[0] - p[0]) * f + nx * WALLS.out * (t - 0.05), p[1] + (q[1] - p[1]) * f + ny * WALLS.out * (t - 0.05), HIGH], turn, 0.08, 0.14, 0.11, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
    }
    for (let i = 0; i < n; i += plain ? 4 : 8) if (!open(i) && !fallen.has(i) && !GATES.some((g) => { const [x, y] = here(g.at); return Math.hypot(pts[i][0] - x, pts[i][1] - y) < 1.6; })) tower(b, pts[i], 0.3, HIGH + 0.24, plain);
  }
  for (const { at: g, angle, big } of GATES) { // Torhaus: zwei Türme, dazwischen der Bogen
    const [x, y] = here(g), [c, s] = [Math.cos(angle), Math.sin(angle)], k = big ? 1.25 : 1, put = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    for (const v of [-0.62, 0.62]) tower(b, put(0, v * k), 0.36 * k, 1.05 * k, plain);
    const [mx, my] = put(0, 0);
    b.box([mx, my, 0.5 * k], angle, 0.8 * k, 0.42, 0.42 * k, { stuff: STUFF.STONE, edge: EDGE.ALL });
    if (plain) continue;
    for (const u of [-0.215, 0.215]) for (const v of [-0.24, 0, 0.24]) { const [px, py] = put(u, v * k); b.box([px, py, 0.92 * k], angle, 0.1, 0.08, 0.1, { stuff: STUFF.STONE }); }
    if (big) for (const [u, v] of [[-1.3, -1.35], [-1.3, 1.35]]) { tower(b, put(u, v), 0.42, 0.95, plain); b.beam([...put(u, v), 0], [...put(0, Math.sign(v) * 0.8), 0], 0.22, 0.5, STUFF.STONE); } // die Dammfesten
  }
  return b;
}
