/**
 * Verwüsteter Boden in Gorgoroth: Steinbruch, Krater, Aschekegel, Schlackenhalde, Schwefelfeld und eingestürzter
 * Stollen (pit), dazu Lavaspalte, Rissfeld, erstarrter Strom und Bruchkante (crack). Die Sorte folgt aus der
 * Koordinate. Eingebunden in hires_small.js, lokale Koordinaten wie dort.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "./hires_art.js";
import { MAT, TAU, line, offset, oval, rubble, shape, smoke } from "./hires_kit.js";
import { thrall } from "./areas/mordor/wesen.js";

const between = (p, a, b) => a + p.rng() * (b - a);
const SPOIL = fx({ a: 0.5, feather: 1.8 }), GLOW = fx({ soft: true, a: 0.7 }), SOFT = fx({ soft: true, a: 0.6 });
const squash = (ring, k, dx, dy) => ring.map(([x, y]) => [x * k + dx, y * k + dy]);

/** Band um einen Lauf, in der Mitte am breitesten, mit unruhigen Rändern. */
function band(pts, w, jag = 0) {
  const side = (s) => pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1;
    const d = w * (0.12 + 0.88 * Math.sin((i / (pts.length - 1)) * Math.PI)) * (1 + (jag ? jag * Math.sin(i * 2.3 + s * 1.7) : 0)) * s;
    return [x - ((by - ay) / l) * d, y + ((bx - ax) / l) * d * 0.8];
  });
  return side(1).concat(side(-1).reverse());
}
/** Unruhiger Lauf der Länge L in Richtung a, flach gesehen. */
function wander(p, L, a, n, turn = 0.55) {
  const pts = []; let x = -Math.cos(a) * L * 0.5, y = -Math.sin(a) * L * 0.3, b = a;
  for (let i = 0; i <= n; i++) { pts.push([x, y]); b = lerp(b, a, 0.35) + between(p, -turn, turn); const s = (L / n) * between(p, 0.6, 1.4); x += Math.cos(b) * s; y += Math.sin(b) * s * 0.6; }
  return pts;
}
function crane(p, x, y, s, h) {
  p.group();
  for (const d of [-1.1, 1.1]) line(p, 0, T.BARK_D, [[x + d, y], [x, y - h]], 0.34, 0.26);
  line(p, 1, T.INK, [[x - s * 1.8, y - h + 0.9], [x + s * h * 0.8, y - h - 1.1]], 0.38, 0.24);
  line(p, 1, T.HATCH, [[x + s * h * 0.78, y - h - 1], [x + s * h * 0.78, y - h * 0.3]], 0.12);
  shape(p, 2, T.BARK, [[x + s * h * 0.78 - 0.6, y - h * 0.3], [x + s * h * 0.78 + 0.6, y - h * 0.3], [x + s * h * 0.78 + 0.4, y - h * 0.3 + 0.9], [x + s * h * 0.78 - 0.4, y - h * 0.3 + 0.9]], 0.12);
}

// ---------------------------------------------------------------------------------------------- Gruben
/** Steinbruch: kantige Stufen, hinten eine helle Abbauwand, eine Rampe führt hinunter. */
function quarry(p) {
  const w = between(p, 8, 13), d = w * between(p, 0.42, 0.55), s = p.rng() < 0.5 ? -1 : 1;
  const r = blob(0, 0, w, d, 8, p.rng, 0.13, p.rng());
  p.flat(() => { p.group(); p.add(0, T.ASH, offset(chaikin(r, 1), 2), SPOIL);
  const n = 3; for (let i = 0; i < n; i++) { // jede Stufe: Wand im Schatten, Sohle heller
    const k = 1 - i * 0.24, dy = i * 0.85, ring = squash(r, k, s * i * 0.5, dy);
    shape(p, i * 3, T.MORD_M, ring, 0.2); p.add(i * 3 + 1, i % 2 ? T.TOWER_D : T.MORD_D, squash(r, k * 0.93, s * i * 0.5, dy + 0.7));
  }
  for (let i = 0; i < 12; i++) { const a = Math.PI + (i + 0.5) / 12 * Math.PI, x = Math.cos(a) * w * 0.9, y = Math.sin(a) * d * 0.88; line(p, 9, T.HATCH, [[x, y], [x * 0.97, y + between(p, 0.7, 1.3)]], 0.16, 0.06); } // Hiebspuren
  p.add(10, T.ASH, [[s * w * 0.95, d * 0.1], [s * w * 0.8, d * 0.42], [s * w * 0.2, d * 0.62], [-s * w * 0.12, d * 0.4], [s * w * 0.22, d * 0.42]]); }); // Rampe
  for (let i = 0; i < 3; i++) { p.group(); const x = between(p, -0.35, 0.3) * w, y = 0.8 + i * 0.7; shape(p, 0, T.ROCK_D, [[x - 0.7, y], [x - 0.6, y - 0.8], [x + 0.5, y - 0.9], [x + 0.7, y]], 0.12); }
  thrall(p, s * w * 0.55, d * 0.52, 0.2, -s); thrall(p, s * w * 0.32, d * 0.6, 0.2, -s);
  crane(p, -s * w * 0.72, -d * 0.35, s, between(p, 6, 8));
}
/** Alter Krater: der Rand ist auf einer Seite eingebrochen, Schutt läuft hinaus. */
function crater(p) {
  const w = between(p, 5, 11), d = w * between(p, 0.34, 0.48), a = between(p, 0.3, 2.8), hot = p.rng() < 0.3;
  const r = blob(0, 0, w, d, 13, p.rng, 0.2, p.rng()).map(([x, y]) => { const q = Math.cos(Math.atan2(y / d, x / w) - a); return q > 0.8 ? [x * (1 + (q - 0.8) * 2.6), y * (1 + (q - 0.8) * 2.6)] : [x, y]; });
  const ring = chaikin(r, 1);
  p.flat(() => { p.group(); p.add(0, T.ASH, offset(ring, 1.7), SPOIL);
  shape(p, 1, T.MORD_M, ring, 0.14); p.add(3, T.MORD_D, squash(ring, 0.78, 0, 0.7)); p.add(4, T.TOWER_D, squash(ring, 0.5, -w * 0.05, 1));
  const back = ring.filter(([, y]) => y < -d * 0.25).sort((m, n) => m[0] - n[0]); if (back.length > 2) line(p, 5, T.ROCK_M, back, 0.42, 0.1); // Licht auf der hinteren Kante
  for (let i = 0; i < 9; i++) { const b = Math.PI + between(p, 0.15, 2.95); line(p, 5, T.HATCH, [[Math.cos(b) * w * 0.88, Math.sin(b) * d * 0.84], [Math.cos(b) * w * 0.62, Math.sin(b) * d * 0.5 + 0.5]], 0.2, 0.06); }
  if (hot) { const c = wander(p, w * 0.7, between(p, -0.4, 0.4), 5); p.add(6, T.GLOW, band(c, 1.1), GLOW); p.add(7, T.LAVA, squash(band(c, 0.34, 0.3), 1, 0, 1)); } });
  if (hot) smoke(p, 0, -0.6, 0.8);
  rubble(p, Math.cos(a) * w * 1.25, Math.sin(a) * d * 1.3 + 0.6, w * 0.4, 3 + Math.floor(p.rng() * 4), MAT.dark);
}
/** Aschekegel: niedriger Hang mit Rinnen und kleinem Schlund, raucht. */
function ashCone(p) {
  const w = between(p, 5.5, 9), h = w * between(p, 0.5, 0.72), m = w * 0.24, lean = between(p, -0.8, 0.8);
  p.flat(() => { p.group(); p.add(0, T.ASH, chaikin(blob(0, 0.6, w * 1.35, w * 0.36, 12, p.rng, 0.16), 1), SOFT); });
  p.card(0, 0.8, () => {
  const l = [[-w, 0.8], [-w * 0.62, -h * 0.28], [-w * 0.36, -h * 0.72], [lean - m, -h]], q = [[lean + m, -h * 0.94], [w * 0.4, -h * 0.6], [w * 0.7, -h * 0.2], [w, 0.8]];
  shape(p, 1, T.MORD_M, chaikin([...l, [lean, -h * 0.9], ...q, [0, 1.6]], 1), 0.24);
  p.add(3, T.MORD_D, chaikin([[lean + m * 0.2, -h * 0.9], ...q, [w * 0.2, 1.3], [w * 0.16, -h * 0.4]], 1)); p.add(3, T.ASH, chaikin([[-w * 0.6, -h * 0.2], [-w * 0.36, -h * 0.68], [lean - m, -h * 0.97], [-w * 0.24, -h * 0.5], [-w * 0.42, 0.2]], 1));
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.4; line(p, 4, T.HATCH, [[lean + u * m, -h * 0.84], [lean + u * w * 0.5, -h * 0.4], [u * w * between(p, 0.75, 0.95), between(p, -0.2, 0.9)]], 0.2, 0.05); }
  p.add(5, T.INK, oval(lean, -h * 0.95, m * 0.86, m * 0.3, 11)); if (p.rng() < 0.45) p.add(6, T.LAVA, oval(lean, -h * 0.92, m * 0.44, m * 0.12, 9));
  }, { fix: true });
  smoke(p, lean, -h - 0.8, between(p, 0.7, 1.1));
}
/** Schlackenhalden aus den Essen, noch warm. */
function slag(p) {
  const n = 2 + Math.floor(p.rng() * 3), heaps = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * between(p, 5, 7), between(p, -2.4, 2.4), between(p, 3.4, 5.6)]).sort((a, b) => a[1] - b[1]);
  p.flat(() => { p.group(); p.add(0, T.MORD_D, chaikin(blob(0, 0.8, n * 4, 3.6, 13, p.rng, 0.2), 1), SOFT); });
  for (const [x, y, w] of heaps) {
    p.group(); const h = w * between(p, 0.5, 0.75), c = between(p, -0.3, 0.2) * w, r = [[x - w, y + 0.4], [x - w * 0.6, y - h * 0.5], [x + c - w * 0.16, y - h], [x + c + w * 0.2, y - h * 0.92], [x + w * 0.62, y - h * 0.36], [x + w, y + 0.5], [x, y + 1]];
    shape(p, 0, T.TOWER_M, r, 0.2); p.add(2, T.MORD_D, [[x + c + w * 0.05, y - h], [x + c + w * 0.2, y - h * 0.92], [x + w * 0.62, y - h * 0.36], [x + w, y + 0.5], [x + w * 0.1, y + 0.9], [x + w * 0.14, y - h * 0.4]]);
    for (let i = 0; i < 6; i++) { const u = between(p, -0.7, 0.5), v = between(p, 0.05, 0.5); p.add(3, i % 3 ? T.ROCK_D : T.LAVA, blob(x + u * w * (1 - v), y - h * v, i % 3 ? 0.5 : 0.24, i % 3 ? 0.28 : 0.13, 6, p.rng, 0.3)); }
  }
  const [x, y] = heaps[0]; smoke(p, x, y - 3, 0.6);
}
/** Schwefelfeld: gelbe Krusten um kleine Schlote. */
function vents(p) {
  p.flat(() => { p.group(); p.add(0, T.ASH, chaikin(blob(0, 0, 9, 3.8, 14, p.rng, 0.22), 1), SOFT); });
  const list = Array.from({ length: 5 + Math.floor(p.rng() * 4) }, () => [between(p, -7.5, 7.5), between(p, -2.6, 2.6), between(p, 0.6, 1.5)]).sort((a, b) => a[1] - b[1]);
  p.flat(() => { for (const [x, y, r] of list) p.add(1, T.GOLD_D, chaikin(blob(x, y, r * 2.1, r * 0.95, 9, p.rng, 0.26), 1), SOFT); });
  for (const [i, [x, y, r]] of list.entries()) { p.group(); shape(p, 0, T.ROCK_D, chaikin([[x - r * 1.1, y + 0.2], [x - r * 0.4, y - r * 0.8], [x + r * 0.4, y - r * 0.75], [x + r * 1.1, y + 0.2]], 1), 0.13); p.add(2, T.INK, oval(x, y - r * 0.68, r * 0.36, r * 0.15, 8)); if (i % 3 === 0) smoke(p, x, y - r - 0.4, r * 0.5); }
}
/** Eingestürzter Stollen: Loch zwischen Balken, ausgekippter Abraum, Gebein. */
function shaft(p) {
  const s = p.rng() < 0.5 ? -1 : 1, w = between(p, 4.4, 6);
  p.flat(() => { p.group(); p.add(0, T.ASH, chaikin(blob(s * 3, 1.6, w * 1.8, 3, 13, p.rng, 0.2), 1), SPOIL); });
  p.card(0, 1, () => {
  shape(p, 1, T.ROCK_D, [[-w, 1], [-w * 0.8, -2.4], [-w * 0.3, -4.2], [w * 0.4, -3.8], [w * 0.8, -1.8], [w, 1]], 0.22); p.add(3, T.MORD_D, [[w * 0.1, -4], [w * 0.4, -3.8], [w * 0.8, -1.8], [w, 1], [w * 0.36, 1], [w * 0.3, -2]]);
  p.add(4, T.INK, [[-w * 0.4, 1], [-w * 0.36, -1.5], [w * 0.3, -1.9], [w * 0.34, 1]]);
  for (const l of [[[-w * 0.44, 1.2], [-w * 0.38, -1.8]], [[w * 0.38, 1.2], [w * 0.28, -2.1]], [[-w * 0.6, -1.4], [w * 0.52, -2.3]], [[-w * 0.3, 0.9], [w * 0.1, -1.4]]]) line(p, 5, T.BARK, l, 0.5, 0.42);
  }, { fix: true });
  p.flat(() => { p.group(); line(p, 0, T.BARK_D, [[s * 0.5, 1.4], [s * 5, 2.6], [s * 9, 2.4]], 0.2); line(p, 0, T.BARK_D, [[s * 0.2, 2.1], [s * 4.8, 3.4], [s * 9, 3.2]], 0.2); });
  p.group();
  const x = s * 6, y = 2.4; shape(p, 1, T.BARK, [[x - 1.3, y - 1.5], [x + 1.3, y - 1.5], [x + 1, y], [x - 1, y]], 0.15); p.add(3, T.TOWER_M, blob(x, y - 1.6, 1.1, 0.5, 8, p.rng, 0.2)); // Lore
  rubble(p, -s * w * 0.9, 2, 2.6, 5, MAT.dark); if (p.rng() < 0.6) thrall(p, s * 8, 2.8, 0.2, -s);
}
export function mordorPit(p) {
  const k = p.rng();
  (k < 0.24 ? crater : k < 0.42 ? quarry : k < 0.58 ? ashCone : k < 0.74 ? slag : k < 0.88 ? vents : shaft)(p);
}

// ---------------------------------------------------------------------------------------------- Risse
/** Lavaspalte: verkrustete Ufer, die Glut tritt nur stellenweise hervor. */
function lavaRift(p) {
  const pts = chaikin(wander(p, between(p, 14, 24), p.rng() * TAU, 7), 1, false), w = between(p, 0.7, 1.1), at = Math.floor(between(p, 2, 6)), hot = pts.slice(at, at + 6);
  p.group(); p.add(0, T.GLOW, band(hot, w * 2.6), GLOW); p.add(1, T.ASH, band(pts, w * 1.9, 0.25)); p.add(2, T.INK, band(pts, w * 1.15, 0.2)); p.add(3, T.LAVA, band(hot, w * 0.5, 0.3)); p.add(4, T.LAVA_H, band(hot.slice(1, -1), w * 0.17));
  for (let i = 2; i < pts.length - 2; i += 3) { const [x, y] = pts[i], s = i % 2 ? 1 : -1; line(p, 2, T.INK, [[x, y], [x + between(p, -1.4, 1.4), y + s * 1.3], [x + between(p, -2.4, 2.4), y + s * 2.5]], 0.36, 0.05); }
}
/** Ausgedörrte Kruste: Risse teilen den Boden in Schollen. */
function crust(p) {
  const w = between(p, 7, 11), d = w * 0.42, hub = Array.from({ length: 7 }, () => [between(p, -0.7, 0.7) * w, between(p, -0.7, 0.7) * d]);
  p.group(); p.add(0, T.ASH, chaikin(blob(0, 0, w * 1.1, d * 1.15, 13, p.rng, 0.2), 1), SOFT);
  const seen = new Set();
  hub.forEach(([x, y], i) => {
    const near = hub.map((q, j) => [Math.hypot(q[0] - x, (q[1] - y) * 2.2), j]).filter(([, j]) => j !== i).sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [, j] of near) { const key = Math.min(i, j) * 9 + Math.max(i, j); if (seen.has(key)) continue; seen.add(key); const [u, v] = hub[j]; line(p, 1, T.INK, [[x, y], [lerp(x, u, 0.5) + between(p, -0.7, 0.7), lerp(y, v, 0.5) + between(p, -0.4, 0.4)], [u, v]], 0.34, 0.2); }
    const l = Math.hypot(x / w, y / d) || 1; line(p, 1, T.INK, [[x, y], [x + (x / l) * 0.3, y + (y / l) * 0.3 + between(p, -0.4, 0.4)], [(x / l) * between(p, 0.9, 1.1), (y / l) * between(p, 0.9, 1.1)]], 0.3, 0.05);
  });
}
/** Erstarrter Strom: zerlappte dunkle Decke, vorn wulstige Falten, in den Fugen noch Glut. */
function flow(p) {
  const s = p.rng() < 0.5 ? -1 : 1, L = between(p, 7, 11);
  const lobes = [[-0.7, -1.4, 0.62, 1.3], [0.15, 0.2, 0.7, 2.1], [0.62, 1.7, 0.46, 1.5], [0.5, -1.3, 0.42, 1.1]].map(([u, y, w, h]) => chaikin(blob(s * u * L, y, w * L * between(p, 0.8, 1.15), h * between(p, 0.8, 1.2), 10, p.rng, 0.24, p.rng()), 1));
  p.group(); for (const r of lobes) p.add(0, T.SHADOW, r.map(([x, y]) => [x + 0.4, y + 0.6]));
  for (const r of lobes) p.add(1, T.INK, offset(r, 0.2));
  for (const r of lobes) p.add(2, T.TOWER_M, r);
  for (const r of lobes) { const [cx, cy] = r.reduce((m, q) => [m[0] + q[0] / r.length, m[1] + q[1] / r.length], [0, 0]); p.add(3, T.MORD_M, r.map(([x, y]) => [lerp(cx, x, 0.76), lerp(cy, y, 0.7) - 0.25])); }
  for (let i = 0; i < 9; i++) { const u = between(p, -0.9, 0.95), y = u * 1.4 + between(p, -0.9, 0.9), w = between(p, 0.8, 2); line(p, 4, T.TOWER_D, chaikin([[s * u * L - w, y + 0.3], [s * u * L, y - 0.25], [s * u * L + w, y + 0.35]], 1, false), 0.26, 0.05); }
  const c = wander(p, L * 1.1, between(p, -0.3, 0.3), 6, 0.8); p.add(5, T.INK, band(c, 0.42, 0.3)); p.add(6, T.LAVA, band(c.slice(1, 5), 0.2, 0.3));
}
/** Bruchkante: der Boden ist abgesackt, die Wand zeigt Schichten. */
function scarp(p) {
  const L = between(p, 9, 14), n = 8, top = Array.from({ length: n + 1 }, (_, i) => [lerp(-L, L, i / n), Math.sin(i * 1.4 + p.rng()) * 0.7 + between(p, -0.4, 0.4)]);
  const drop = top.map(([x, y], i) => [x + 0.3, y + Math.sin((i / n) * Math.PI) * between(p, 2, 3)]);
  p.group(); p.add(0, T.SHADOW, drop.map(([x, y]) => [x + 0.8, y + 0.9]).concat(top.slice().reverse())); shape(p, 1, T.ROCK_D, [...top, ...drop.slice().reverse()], 0.18);
  line(p, 3, T.ROCK_M, top, 0.4, 0.12); line(p, 3, T.HATCH, top.map(([x, y], i) => [x, lerp(y, drop[i][1], 0.55)]), 0.16, 0.06);
  for (let i = 1; i < n; i++) line(p, 4, T.INK, [top[i], [drop[i][0] - 0.2, lerp(top[i][1], drop[i][1], 0.9)]], 0.2, 0.06);
  rubble(p, between(p, -0.4, 0.4) * L, 3.4, 4, 5, MAT.dark);
}
export function mordorCrack(p) {
  const k = p.rng();
  p.flat(() => (k < 0.36 ? lavaRift : k < 0.62 ? crust : k < 0.82 ? flow : scarp)(p));
}
