/**
 * Öffnungen im Berg (solid_crag.js): Fels rund um ein Tor, eine Höhle oder einen Spalt, der ohne Naht in die Wand des Geländes
 * läuft. Genutzt vom Osttor Morias, den Pfaden der Toten und den Höhlen des Goblinkönigs. Alle Wände schauen nach Süden.
 * Maße in Daten-Pixeln um den Ort, z ist die Höhe über der Ebene.
 */

import { EDGE, STRIDE, STUFF, lerp3 } from "./solid_kit.js";
import { clamp, soft } from "./solid_hang.js";

/** Die Bergflanke als Tabelle: Wie weit südlich liegt das Gelände bei x in der Höhe z? ground(x, y) um den Ort, gesucht von south nach north. */
export function flankOf(ground, { x0, x1, z0, z1, south, north }) {
  const DX = 0.4, DZ = 0.5, nx = Math.ceil((x1 - x0) / DX), nz = Math.ceil((z1 - z0) / DZ), T = [];
  for (let i = 0; i <= nx; i++) {
    const x = x0 + i * DX, col = []; let y = south, h = ground(x, y);
    for (let k = 0; k <= nz; k++) { const z = z0 + k * DZ; while (h < z && y > north) { y -= 0.12; h = ground(x, y); } col.push(y); }
    T.push(col);
  }
  return (x, z) => {
    const u = Math.max(0, Math.min(nx - 0.001, (x - x0) / DX)), v = Math.max(0, Math.min(nz - 0.001, (z - z0) / DZ)), i = Math.floor(u), k = Math.floor(v), s = u - i, t = v - k;
    return (T[i][k] * (1 - s) + T[i + 1][k] * s) * (1 - t) + (T[i][k + 1] * (1 - s) + T[i + 1][k + 1] * s) * t;
  };
}

/**
 * Fels um eine Öffnung. rim: geschlossener Umriss [x, z]. front(x, z): so weit südlich steht die Wand am Umriss. Von dort läuft
 * der Fels zur Seite (side), nach oben (up) und nach unten (down) in die Flanke zurück und taucht unter das Gelände.
 * rough: Stärke der Rippen, calm: am Umriss glatt, für behauene Rahmen.
 */
export function crag(b, { rim, front, flank, noise, side = 2, up = 2.5, down = 1, rings = 12, rough = 1, calm = false, stuffOf = () => STUFF.ROCK }) {
  const n = rim.length, [cx, cz] = rim.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n], [0, 0]);
  const rib = (x, z, y) => { // Rippen und Rinnen laufen die Wand hinab, gabeln sich und lassen ruhige Stellen frei
    const run = z * 0.6 - y * 0.7, u = x + noise(x * 0.7 + 3, run * 0.7) * 0.5 + noise(x * 1.9, run * 1.6 + 60) * 0.12, quiet = 0.35 + 0.65 * clamp(0.6 + noise(x * 0.9 + 11, run * 0.9 + 40) * 1.3);
    return ((Math.abs(noise(u * 1.7 + 7, run * 0.55)) - 0.3) * 0.75 + (Math.abs(noise(u * 3.9 + 20, run * 0.9 + 9)) - 0.3) * 0.34) * quiet * rough;
  };
  const grid = Array.from({ length: rings + 1 }, (_, k) => rim.map(([rx, rz]) => {
    const t = (k / rings) ** 1.25, dx = rx - cx, dz = rz - cz, l = Math.hypot(dx, dz) || 1, far = 1 / Math.hypot(dx / l / side, dz / l / (dz > 0 ? up : down)), wild = far * (0.85 + noise(rx * 1.3 + 50, rz * 1.3) * 0.35);
    const x = rx + (dx / l) * wild * t + noise(rx * 2 + k, rz * 2 + 70) * 0.12 * soft(t * 4), z = rz + (dz / l) * wild * t + noise(rx * 2 + 30, rz * 2 + k) * 0.14 * soft(t * 4);
    const hill = flank(x, z) - 0.35, w = 1 - soft(t), y = hill + Math.max(0, front(x, z) - hill) * w;
    return { p: [x, y + rib(x, z, y) * (calm ? soft(t * 5) : 0.4 + 0.6 * soft(t * 4)) * (0.3 + 0.7 * Math.min(1, w * 3)), z], w };
  }));
  const N = grid.map((r, k) => r.map((_, i) => { // Licht aus den Nachbarn, damit der Fels nicht in Splitter zerfällt
    const a = grid[Math.max(0, k - 1)][i].p, c = grid[Math.min(rings, k + 1)][i].p, d = r[(i + n - 1) % n].p, e = r[(i + 1) % n].p, u = c.map((v, q) => v - a[q]), v = e.map((q, o) => q - d[o]);
    let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...m) || 1, s = m[1] < 0 ? -1 / l : 1 / l; m = m.map((q) => q * s); return m;
  }));
  for (let k = 0; k < rings; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, q = [grid[k][i], grid[k][j], grid[k + 1][j], grid[k + 1][i]], m = [N[k][i], N[k][j], N[k + 1][j], N[k + 1][i]], mid = [0, 1, 2].map((c) => q.reduce((s, v) => s + v.p[c] / 4, 0)), first = b.data.length;
    b.quad(...q.map((v) => v.p), stuffOf(...mid, m[0][2]), EDGE.NONE);
    if (b.data.length > first) [0, 1, 2, 0, 2, 3].forEach((c, o) => { for (let a = 0; a < 3; a++) b.data[first + o * STRIDE + 3 + a] = m[c][a]; });
  }
  return grid;
}

/** Füllt einen Umriss [x, z] in der Tiefe y. */
export function plate(b, rim, y, stuff) {
  const n = rim.length, mid = rim.reduce((m, p) => [m[0] + p[0] / n, m[1] + p[1] / n], [0, 0]), at = ([x, z]) => [x, typeof y === "function" ? y(x, z) : y, z];
  rim.forEach((p, i) => { const q = rim[(i + 1) % n]; b.quad(at(mid), at(p), at(q), lerp3(at(mid), at(q), 0.01), stuff, EDGE.NONE); });
}
/** Laibung: Band zwischen zwei Umrissen gleicher Eckenzahl in verschiedener Tiefe. open: offener Linienzug statt Ring. */
export function reveal(b, rim, y0, inner, y1, stuff, { edge = EDGE.NONE, open = false } = {}) {
  const at = ([x, z], y) => [x, typeof y === "function" ? y(x, z) : y, z];
  for (let i = 0; i < rim.length - (open ? 1 : 0); i++) { const j = (i + 1) % rim.length; b.quad(at(rim[i], y0), at(rim[j], y0), at(inner[j], y1), at(inner[i], y1), stuff, edge); }
}
/** Mehr Punkte auf einen geschlossenen Umriss, höchstens step auseinander. */
export function dense(rim, step) {
  return rim.flatMap((p, i) => { const q = rim[(i + 1) % rim.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); return Array.from({ length: n }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); });
}

/**
 * Wand, die nicht nach Süden schaut: Gebaut wird, als läge sie nach Süden, dann dreht turned alles. face: Blickrichtung im Bogenmaß
 * von Osten über Süden. into(x, y) rechnet aus dem gedrehten Bau in Orte um at, zum Beispiel für die Höhe des Geländes.
 */
export const facing = (face) => { const a = face - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return (x, y) => [c * x - s * y, s * x + c * y]; };
export function turned(b, face) {
  const into = facing(face);
  for (let o = 0; o < b.data.length; o += STRIDE) for (const k of [0, 3]) [b.data[o + k], b.data[o + k + 1]] = into(b.data[o + k], b.data[o + k + 1]);
  return b;
}
