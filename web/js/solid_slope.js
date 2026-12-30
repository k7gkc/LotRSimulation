/**
 * Fels und Hang als Netz (solid_slope.js): Steilwände, Talhänge, Wege und Findlinge. Entstanden für Bruchtal, genutzt von allen
 * Orten, die in einer Schlucht oder an einer Wand stehen. Maße in Daten-Pixeln um den Ort.
 */

import { EDGE, STRIDE, STUFF, lerp3, ring } from "./solid_kit.js";

const TAU = Math.PI * 2;

/** Findling auf jeder Höhe. */
export function boulder(b, [cx, cy, z], r, rng, stuff = STUFF.ROCK) {
  const bump = Array.from({ length: 6 }, () => 0.75 + rng() * 0.5), rot = rng() * 6, at = (k, h) => ring(6, r * k, z + h, { rot }).map(([x, y, q], i) => [cx + x * bump[i], cy + y * bump[i], q + (h > 0 ? (bump[i] - 1) * r * 0.5 : 0)]);
  b.loft([at(1, -0.1), at(0.8, r * 0.7)], { stuff, edge: EDGE.NONE }).cap(at(0.8, r * 0.7), stuff);
}

/** Weiche Kurve durch die Werte list an der Stelle t (0 bis list.length - 1). */
export function smooth(list, t, closed = false) {
  const n = list.length, i = Math.min(Math.floor(t), closed ? n - 1 : n - 2), f = t - i, at = (k) => list[closed ? (k + n) % n : Math.max(0, Math.min(n - 1, k))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((v, k) => v + 0.5 * f * (c[k] - a[k] + f * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + f * (3 * (v - c[k]) + d[k] - a[k]))));
}

/** Weiches Rauschen von -1 bis 1 auf einem Gitter. */
export function noiseOf(rng) {
  const N = 64, grid = Array.from({ length: N * N }, () => rng() * 2 - 1), ease = (t) => t * t * (3 - 2 * t), g = (i, j) => grid[(((i % N) + N) % N) * N + (((j % N) + N) % N)];
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
}

/** Ein Hang als Netz: Reihen quer zum Tal, jede vom Fuß bis zum Rücken. at(u, v) liefert den Punkt darauf, u und v von 0 bis 1. */
export class Slope {
  constructor(rows, closed = false) { this.rows = rows; this.closed = closed; }
  at(u, v) {
    const { rows, closed } = this, n = closed ? rows.length : rows.length - 1, s = closed ? (((u % 1) + 1) % 1) * n : Math.max(0, Math.min(1, u)) * n, i = Math.min(Math.floor(s), n - 1), m = rows[0].length - 1, q = Math.max(0, Math.min(1, v)) * m, j = Math.min(Math.floor(q), m - 1);
    const a = rows[i], b = rows[(i + 1) % rows.length];
    return lerp3(lerp3(a[j], b[j], s - i), lerp3(a[j + 1], b[j + 1], s - i), q - j);
  }
  /** Waagrechte Richtung hangab. */
  down(u, v) { const a = this.at(u, v - 0.06), b = this.at(u, v + 0.06), d = [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; }
  /**
   * Als Fels zeichnen. Jede Fläche bekommt die gemittelte Richtung ihrer Nachbarn, auf wenige Stufen gerundet: Benachbarte
   * Flächen teilen sich Licht und Pinselstrich und wirken wie eine Felsplatte statt wie ein Mosaik. mild: Wiesen liegen heller im Licht.
   */
  draw(b, stuffOf = () => STUFF.ROCK, mild = 0) {
    const { rows, closed } = this, n = rows.length, m = rows[0].length, row = (i) => rows[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let normal = rows.map((r, i) => r.map((_, j) => { const p = row(i - 1)[j], q = row(i + 1)[j], o = r[Math.max(0, j - 1)], t = r[Math.min(m - 1, j + 1)], [ax, ay, az] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], [cx, cy, cz] = [t[0] - o[0], t[1] - o[1], t[2] - o[2]], v = [ay * cz - az * cy, az * cx - ax * cz, ax * cy - ay * cx], l = (Math.hypot(...v) || 1) * (v[2] < 0 ? -1 : 1); return v.map((k) => k / l); }));
    const near = (i) => (closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i)));
    for (let pass = 0; pass < SOFT; pass++) normal = normal.map((r, i) => r.map((v, j) => v.map((c, q) => c * 2 + normal[near(i - 1)][j][q] + normal[near(i + 1)][j][q] + r[Math.max(0, j - 1)][q] + r[Math.min(m - 1, j + 1)][q])).map((v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); })); // Nachbarn angleichen: große Platten statt Kacheln
    for (let i = 0; i < n - (closed ? 0 : 1); i++) for (let j = 0; j + 1 < m; j++) {
      const k = (i + 1) % n, start = b.data.length, v = [0, 1, 2].map((c) => normal[i][j][c] + normal[k][j][c] + normal[k][j + 1][c] + normal[i][j + 1][c]), l = Math.hypot(...v) || 1, stuff = stuffOf(j, i, v[2] / l), up = v[2] + (stuff === STUFF.GREEN ? mild * l : 0), q = Math.hypot(v[0], v[1], up) || 1, plate = facet([v[0] / q, v[1] / q, up / q]);
      b.quad(rows[i][j], rows[k][j], rows[k][j + 1], rows[i][j + 1], stuff, EDGE.NONE);
      for (let o = start; o < b.data.length; o += STRIDE) for (let c = 0; c < 3; c++) b.data[o + 3 + c] = plate[c];
    }
    return this;
  }
}
const SOFT = 3; // so oft werden die Richtungen der Felsflächen angeglichen
/** Richtung einer Felsplatte: 14 Himmelsrichtungen, sieben Neigungen. */
function facet([x, y, z]) {
  const a = (Math.round((Math.atan2(y, x) / TAU) * 14) / 14) * TAU, t = Math.round((Math.acos(Math.min(1, z)) / (Math.PI / 2)) * 7) / 7 * (Math.PI / 2);
  return [Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t)];
}
/** Zwischen die Punkte einer Reihe weiche Zwischenpunkte legen. */
export const finer = (row, k) => { const out = []; for (let i = 0; i <= (row.length - 1) * k; i++) out.push(smooth(row, i / k)); return out; };

/** Waagrechtes Band entlang der Punkte. skirt: so tief reicht die Mauer darunter. */
export function ribbon(b, pts, wide, { stuff = STUFF.ROCK, skirt = 0 } = {}) {
  const side = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], d = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(...d) || 1; return [(-d[1] / l) * wide / 2, (d[0] / l) * wide / 2]; });
  const at = (i, s, z = 0) => [pts[i][0] + side[i][0] * s, pts[i][1] + side[i][1] * s, pts[i][2] - z];
  for (let i = 0; i + 1 < pts.length; i++) {
    b.quad(at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1), stuff, EDGE.NONE);
    if (skirt) for (const s of [-1, 1]) b.quad(at(i, s, skirt), at(i + 1, s, skirt), at(i + 1, s), at(i, s), stuff, EDGE.NONE);
  }
}

/** Querschnitt vom Fuß zur Kante [Weg, Höhe]: zwei Steilstufen, dazwischen ein bewachsener Absatz. */
const CLIFF = [[0, -0.05], [0.10, 0.20], [0.20, 0.42], [0.34, 0.52], [0.50, 0.58], [0.60, 0.76], [0.74, 0.92], [1, 1]];
/**
 * Talwand aus Stützstellen: Fuß am Wasser, Kante, Rücken (alle auf der Karte), Höhe der Kante, Höhe am Rücken. Rippen und
 * Rinnen laufen unregelmäßig den Fels hinab, wild sagt wie stark. gullies: x am Fuß, dort hat ein Fall sein Bett ausgewaschen.
 * origin: Lage des Körpers. base: Höhe des Geländes am Fuß. low ist die Höhe des Rückens über Null.
 */
export function cliffWall(origin, points, n, rng, fine, gullies = []) {
  const here = ([x, y]) => [x - origin[0], y - origin[1]], noise = noiseOf(rng), flat = points.map(({ foot, edge, back, h, low = -0.2, wild = 1, base = 0 }) => [...here(foot), ...here(edge), ...here(back), h, low, wild, base]), far = [];
  let way = 0;
  for (let i = 0; i <= n; i++) { const p = smooth(flat, (i / n) * (flat.length - 1)); if (i) way += Math.hypot(p[0] - far.at(-1).p[0], p[1] - far.at(-1).p[1]); far.push({ p, way }); }
  return new Slope(far.map(({ p: [fx, fy, ex, ey, bx, by, h, low, wild, base], way: s }) => {
    const bed = Math.max(0, ...gullies.map((x) => Math.exp(-(((fx + origin[0] - x) / 0.62) ** 2)))), deep = Math.hypot(ex - fx, ey - fy) || 1, rib = (z) => bed * 0.55 + (1 - bed) * (noise(s * 0.62 + z * 0.3, z * 0.6) * 0.8 + (0.5 - Math.abs(noise(s * 1.25 + 9, z * 0.7 + 5))) * 0.75 + noise(s * 2.9 + 3, z + 9) * 0.16) * wild, high = h * (1 + noise(s * 0.33, 40) * 0.2 * wild + noise(s * 1.1, 50) * 0.07 * wild);
    const front = CLIFF.map(([t, z], j) => { const q = t + (rib(j * 0.45) * [0.35, 0.8, 1, 1.1, 1, 1, 0.8, 0.6][j]) / deep; return [fx + (ex - fx) * q, fy + (ey - fy) * q, base + z * high + (j > 2 && j < 5 ? noise(s * 0.7, 30) * 0.08 * high * wild * (1 - bed) : 0)]; });
    const [tx, ty] = front.at(-1), top = [0.25, 0.5, 0.75].map((t, j) => [tx + (bx - tx) * t, ty + (by - ty) * t, base + high + (low - base - high) * t ** 1.4 + noise(s * 0.6, 20 + j * 0.8) * 0.1 * high * wild]);
    return finer([...front, ...top, [bx, by, low]], fine);
  }));
}

/** Rundet Flächen ab: Ecken am selben Ort teilen ihre Richtung, solange die Flächen flacher als crease aneinanderstoßen. Ab der Stelle first. */
export function rounded(b, first, crease = 0.45) {
  const spots = new Map(), d = b.data, key = (o) => `${Math.round(d[o] * 1000)},${Math.round(d[o + 1] * 1000)},${Math.round(d[o + 2] * 1000)}`;
  for (let o = first; o < d.length; o += STRIDE) { const k = key(o); if (!spots.has(k)) spots.set(k, []); spots.get(k).push([o, d[o + 3], d[o + 4], d[o + 5]]); }
  for (const list of spots.values()) for (const [o, x, y, z] of list) {
    let sum = [0, 0, 0];
    for (const [, a, e, c] of list) if (a * x + e * y + c * z > crease) sum = [sum[0] + a, sum[1] + e, sum[2] + c];
    const l = Math.hypot(...sum) || 1;
    for (let i = 0; i < 3; i++) d[o + 3 + i] = sum[i] / l;
  }
  return b;
}
