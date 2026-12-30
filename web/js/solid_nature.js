/**
 * Gemeinsame Teile der Naturorte (solid_nature.js): gewachsener Fels, alte Bäume, Büsche und Hecken. Maße in Daten-Pixeln um den Ort.
 */

import { EDGE, STUFF, ring } from "./solid_kit.js";
import { TAU } from "./solid_parts.js";
import { Slope } from "./solid_slope.js";
import { along } from "./solid_fords.js";

/** Winkelabstand von a nach c, -PI bis PI. */
export const turnTo = (a, c) => Math.atan2(Math.sin(c - a), Math.cos(c - a));
/** Wert an der Stelle t aus Stützstellen [[t, wert], ...]. */
export const curve = (list, t) => { let i = 1; while (i < list.length - 1 && list[i][0] < t) i++; const [a, b] = [list[i - 1], list[i]], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))); return a[1] + (b[1] - a[1]) * f; };

/**
 * Einzeln stehender Fels. edge(a): Halbmesser am Fuß. steep: Querschnitt [[Höhe 0 bis 1, Anteil des Halbmessers]], von unten nach oben, oder steep(a, t).
 * high(a): Höhe in dieser Richtung. rough: so weit springen Rippen vor, bump: so stark wirft sich die Oberfläche auf und ab. Gibt at(a, z) zurück: Halbmesser der Wand auf der Höhe z.
 */
export function crag(b, [cx, cy], { edge, steep, high, noise, rough = 0.2, bump = 0, sink = 0.4, n = 40, m = 9, stuffOf = () => STUFF.STONE }) {
  const rib = (a, z) => noise(Math.cos(a) * 2.2 + 20, Math.sin(a) * 2.2 + 20 + z * 0.8) * 0.7 + (0.5 - Math.abs(noise(Math.cos(a) * 4.6 + 50, Math.sin(a) * 4.6 + 9 + z * 0.7))) * 0.8 + noise(Math.cos(a) * 9 + 3, Math.sin(a) * 9 + z * 2.2) * 0.35;
  const wall = (a, t) => { const h = high(a), k = typeof steep === "function" ? steep(a, t) : curve(steep, t); return edge(a) * k + rib(a, t * h) * rough * Math.min(1, k * 1.6); };
  const rows = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, h = high(a), out = [[cx + Math.cos(a) * wall(a, 0) * 1.03, cy + Math.sin(a) * wall(a, 0) * 1.03, -sink]];
    for (let j = 0; j <= m; j++) { const t = j / m, r = wall(a, t); const x = Math.cos(a) * r, y = Math.sin(a) * r, lift = bump ? bump * Math.sin(Math.min(1, t) * Math.PI) * (noise(x * 1.5 + 90, y * 1.5) + 0.6 * noise(x * 3.3, y * 3.3 + 60)) : 0; out.push([cx + x, cy + y, t * h + lift]); }
    for (const q of [0.66, 0.33, 0.02]) { const r = wall(a, 1) * q, mid = high(0) * 0.25 + high(1.57) * 0.25 + high(3.14) * 0.25 + high(4.71) * 0.25; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, h * q + mid * (1 - q) + noise(Math.cos(a) * r * 1.4 + 70, Math.sin(a) * r * 1.4) * 0.12 * (q > 0.1 ? 1 : 0)]); }
    return out;
  });
  new Slope(rows, true).draw(b, stuffOf);
  return (a, z) => wall(a, Math.max(0, Math.min(1, z / high(a))));
}

/** Ballen aus Laub oder Fels: Kugel mit unruhigem Rand. */
export function ball(b, [x, y, z], r, rng, { flat = 0.8, stuff = STUFF.STONE, n = 7, m = 4 } = {}) {
  const rot = rng() * TAU, rows = Array.from({ length: m + 1 }, (_, k) => { const e = -0.95 + (k / m) * 2.42, c = Math.max(0.05, Math.cos(e)); return ring(n, 1, z + Math.sin(e) * r * flat, { rot: rot + k * 0.35 }).map(([p, q, h]) => { const w = r * c * (0.84 + rng() * 0.32); return [x + p * w, y + q * w, h + (rng() - 0.5) * r * 0.12]; }); });
  b.loft(rows, { stuff, edge: EDGE.NONE });
}

/** Alte Eiche: kurzer, dicker Stamm, ausladende Äste, die Krone breiter als hoch. leaf und wood: Stoffe. */
export function oak(b, [x, y, z = 0], high, rng, { leaf = STUFF.STONE, wood = STUFF.DARK, plain = false } = {}) {
  const n = plain ? 4 : 7, bole = (r, h, f = 0) => ring(n, r * high, z + h * high, { cx: x, cy: y, flute: f }), turn = rng() * TAU;
  b.loft([bole(0.1, -0.08, 0.3), bole(0.06, 0.08), bole(0.05, 0.4)], { stuff: wood, edge: EDGE.NONE });
  ball(b, [x, y, z + high * 0.74], high * 0.3, rng, { stuff: leaf, n: plain ? 6 : 7, m: plain ? 3 : 4 });
  const arms = plain ? 3 : 6;
  for (let k = 0; k < arms; k++) {
    const a = turn + (k / arms) * TAU + rng() * 0.4, far = high * (0.3 + rng() * 0.1), up = high * (0.5 + rng() * 0.12), tip = [x + Math.cos(a) * far, y + Math.sin(a) * far, z + up];
    if (!plain) b.beam([x, y, z + high * 0.32], [tip[0], tip[1], tip[2] - high * 0.06], high * 0.035, high * 0.035, wood);
    ball(b, tip, high * (0.17 + rng() * 0.06), rng, { stuff: leaf, n: 6, m: 3 });
  }
}

/** Dichter, dunkler Baum, der fast bis zum Boden reicht: Lorbeer, Stechpalme, Zeder (tall über 1: schlanker). */
export function evergreen(b, [x, y, z = 0], high, rng, { leaf = STUFF.STONE, tall = 1, plain = false } = {}) {
  const r = (high * 0.3) / tall, n = plain ? 5 : 7, lay = (k, h) => ring(n, 1, z + h * high, { rot: rng() * 6 }).map(([p, q, w]) => { const j = r * k * (0.82 + rng() * 0.36); return [x + p * j, y + q * j, w]; });
  b.loft(plain ? [lay(0.6, -0.04), lay(1, 0.3), lay(0.06, 1)] : [lay(0.55, -0.04), lay(0.95, 0.16), lay(1.02, 0.36), lay(0.78, 0.6), lay(0.46, 0.82), lay(0.05, 1)], { stuff: leaf, edge: EDGE.NONE });
}

/** Hecke längs einer Linie: unruhiger Wall aus Dornbusch. gap(s): true, wo sie offen ist (s von 0 bis 1). */
export function thornHedge(b, line, high, wide, rng, { n = 60, gap = () => false, stuff = STUFF.STONE } = {}) {
  const cut = (t) => { const [x, y, dx, dy] = along(line, t), w = wide * (0.7 + rng() * 0.6), h = high * (0.65 + rng() * 0.7); return [[-0.5, -0.05], [-0.56, 0.45], [-0.3, 0.9], [0.25, 1], [0.55, 0.5], [0.5, -0.05]].map(([u, v]) => [x - dy * u * w, y + dx * u * w, v * h]); };
  for (let i = 0, a = cut(0); i < n; i++) {
    const e = cut((i + 1) / n), open = gap((i + 0.5) / n);
    if (!open) { for (let k = 0; k + 1 < a.length; k++) b.quad(a[k], e[k], e[k + 1], a[k + 1], stuff, EDGE.NONE); for (const [c, s] of [[a, i], [e, i + 1]]) if (gap((s - 0.5) / n) || gap((s + 0.5) / n)) b.quad(c[0], c[5], c[4], c[1], stuff, EDGE.NONE).quad(c[1], c[4], c[3], c[2], stuff, EDGE.NONE); }
    a = e;
  }
}
