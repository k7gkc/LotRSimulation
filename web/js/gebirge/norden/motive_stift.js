/**
 * Eigene Handschrift für den Norden (motive_stift.js): Fels ohne Sockel, Schnee, Rauch, kleine Gestalten.
 * Alles wächst aus dem Hang: Flächen laufen nach unten aus, Tusche liegt nur an Kanten im Schatten. 1 Einheit = 0,5 Daten-Pixel.
 */

import { TONE as T, blob, chaikin, fx, lerp, ribbon } from "../../hires_art.js";

export { T, blob, chaikin, lerp };
/** Fels je Gegend: Licht, Mitte, Schatten. */
export const ANGMAR = { l: T.ASH, m: T.MORD_M, d: T.MORD_D }, GRAU = { l: T.STONE_L, m: T.STONE, d: T.ROCK_D }, BRAND = { l: T.STONE, m: T.ASH, d: T.MORD_M };

const cache = new Map();
const wash = (o) => { const k = JSON.stringify(o); if (!cache.has(k)) cache.set(k, fx(o)); return cache.get(k); };
export const SOFT = wash({ soft: true, a: 0.75 }), HAZE = wash({ soft: true, a: 0.4 }), THIN = wash({ a: 0.55 }), VEIL = wash({ a: 0.35, feather: 0.8 }), EDGE = wash({ feather: 0.9, a: 0.9 });

export const any = (p, a, b) => a + p.rng() * (b - a);
export const strich = (p, l, tone, pts, w0, w1 = w0, f = null) => p.add(l, tone, ribbon(pts, w0, w1), f);
/** Weicher Fleck ohne Rand: Schatten, Ruß, Schnee, Schutt. */
export const fleck = (p, l, tone, x, y, rx, ry, f = SOFT) => p.add(l, tone, chaikin(blob(x, y, rx, ry, 13, p.rng, 0.22), 1), f);
/** Gebrochene Kante zwischen Punkten. */
export function bruch(p, pts, amp = 0.4) {
  return pts.flatMap((a, i) => {
    const b = pts[i + 1];
    if (!b) return [a];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.2));
    return Array.from({ length: n }, (_, k) => (k ? [lerp(a[0], b[0], k / n) + any(p, -amp, amp), lerp(a[1], b[1], k / n) + any(p, -amp, amp)] : a));
  });
}

/** Fels des Hangs an dieser Stelle, damit nichts wie aufgesetzt wirkt. m gilt nur außerhalb der Gebirge. */
export const gestein = (p, m) => (p.stone ? { l: p.stone.hi, m: p.stone.l, d: p.stone.d } : m);

/** Höhlen, Tore und Fälle sitzen in einer Wand, die nach Süden schaut: Von hinten und von der Seite ist nichts davon zu sehen. hoch: so weit liegt die Öffnung über dem Fuß der Wand, der weich ins Gras ausläuft. */
export const nurVorn = (f, hoch = 0) => (p) => p.panel(0, -hoch, () => { p.add = (l, tone, ring, w) => Object.getPrototypeOf(p).add.call(p, l, tone, ring?.map(([x, y, ...q]) => [x, y - hoch, ...q]), w); try { f(p); } finally { delete p.add; } }, { front: true });

/**
 * Angeschnittener Hang um ein Tor oder eine Höhle, top = Oberkante [[x, y], ...] von links nach rechts, Fuß bei y = 0.
 * Kein eigener Berg: keine Umrisslinie, die Fläche liegt als Schatten im Hang, nur Klüfte und Bruchkanten sind gezeichnet.
 */
export function wand(p, top, split, m, foot = 0) {
  p.group();
  const g = gestein(p, m), line = bruch(p, top, 0.6), x0 = line[0][0], x1 = line[line.length - 1][0];
  p.add(0, g.d, [...line, [x1, foot], [lerp(x0, x1, 0.5), foot + 0.6], [x0, foot]], MULDE);
  for (let i = 1; i < line.length - 1; i++) {
    const [x, y] = line[i], h = foot - y;
    if (h < 2 || p.rng() < 0.35) continue;
    const a = y + h * any(p, 0.05, 0.3), len = h * any(p, 0.25, 0.5), w = any(p, 0.4, 0.9), k = any(p, -0.6, 0.6);
    p.add(1, x < split ? g.l : g.m, [[x - w, a + 0.3], [x + w * 0.2, a], [x + w * 0.4 + k, a + len], [x - w * 0.5 + k, a + len * 0.8]], THIN); // helle Rippe
    strich(p, 2, g.d, [[x + w * 0.3, a], [x + w * 0.6 + k * 0.5, a + len * 0.5], [x + w * 0.4 + k, a + len * 1.2]], 0.5, 0.06, THIN); // Kluft daneben
  }
  p.group();
  return line;
}
const MULDE = wash({ soft: true, a: 0.5 });

/** Kantige Steine, hinten zuerst, ohne Umrisslinie im Licht. */
export function brocken(p, x, y, rx, ry, n, stein, size = 0.7) {
  const g = gestein(p, stein), m = { ...g, l: g.m };
  const list = Array.from({ length: n }, () => [x + (p.rng() + p.rng() - 1) * rx, y + (p.rng() + p.rng() - 1) * ry, size * (0.35 + p.rng() ** 2 * 1.1)]).sort((a, b) => a[1] - b[1]);
  list.forEach(([a, b, s], i) => {
    const j = () => any(p, -0.16, 0.16) * s, l = i * 2;
    const ring = [[a - s + j(), b], [a - 0.7 * s + j(), b - 0.7 * s + j()], [a + 0.1 * s, b - s + j()], [a + 0.8 * s + j(), b - 0.5 * s], [a + s + j(), b + 0.05 * s], [a + 0.2 * s, b + 0.25 * s]];
    p.add(l, T.SHADOW, blob(a + 0.6 * s, b + 0.18 * s, 1.1 * s, 0.32 * s, 8, p.rng, 0.1));
    p.add(l + 1, i % 3 ? m.l : m.m, ring);
    p.add(l + 1, m.d, [ring[2], ring[3], ring[4], ring[5], [a + 0.1 * s, b - 0.4 * s]], THIN);
  });
  p.group();
}

/** Höhlenmund: dunkler Spalt mit weichem Hof, Kante oben beleuchtet. */
export function mund(p, x, y, w, h, stein, tief = T.TOWER_D) {
  const m = gestein(p, stein);
  const ring = bruch(p, [[x - w, y], [x - w * 0.86, y - h * 0.62], [x - w * 0.3, y - h], [x + w * 0.4, y - h * 0.9], [x + w * 0.92, y - h * 0.45], [x + w, y]], 0.12);
  fleck(p, 0, m.d, x + w * 0.2, y - h * 0.45, w * 1.5, h * 0.95);
  p.add(1, tief, ring);
  strich(p, 2, m.l, ring.slice(1, Math.ceil(ring.length * 0.6)).map(([a, b]) => [a - 0.1, b - 0.18]), 0.3, 0.1);
  p.group();
}

export function rauch(p, x, y, size = 1, tone = T.SMOKE) {
  p.group();
  for (let i = 0; i < 6; i++) p.add(i, tone, blob(x + i * i * 0.16 * size, y - i * 1.35 * size, (0.4 + i * 0.3) * size, (0.5 + i * 0.22) * size, 11, p.rng, 0.13), VEIL);
  p.group();
}
export function glut(p, x, y, s = 1) {
  fleck(p, 0, T.GLOW, x, y - 0.3 * s, 2.4 * s, 1.5 * s, HAZE);
  p.add(1, T.LAVA, [[x - 0.6 * s, y], [x - 0.35 * s, y - 0.8 * s], [x, y - 0.4 * s], [x + 0.15 * s, y - 1.3 * s], [x + 0.55 * s, y]]);
  p.add(2, T.LAVA_H, [[x - 0.25 * s, y], [x + 0.05 * s, y - 0.7 * s], [x + 0.28 * s, y]]);
}

/** Schnee in einer Rinne oder auf einem Absatz, mit kühler Schattenseite. */
export function schnee(p, l, pts, w0, w1) {
  const run = chaikin(pts, 2, false), n = run.length - 1, w = Math.max(w0, w1) * 0.55, up = [], low = [];
  run.forEach(([x, y], i) => { // an beiden Enden spitz, oben ausgefranst
    const k = Math.sin((i / n) * Math.PI) * w;
    up.push([x, y - k * any(p, 0.4, 1)]); low.push([x, y + k * any(p, 0.7, 1.2)]);
  });
  p.add(l, T.SNOW_S, [...up, ...low.reverse()], SOFT);
}

/** Ork, vornübergebeugt, etwa 3,8 Einheiten hoch. k: Blickrichtung 1 oder -1. */
export function ork(p, x, y, k = 1, o = {}) {
  const s = o.s ?? 1, at = (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * s]);
  p.add(0, T.SHADOW, blob(x + 0.8, y + 0.1, 1.5 * s, 0.35 * s, 9, p.rng, 0.08));
  if (o.spear) strich(p, 1, T.BARK_D, at([[1.1, 0.1], [0.75, -4.9]]), 0.16);
  if (o.spear) p.add(1, T.STONE, at([[0.55, -4.8], [0.72, -5.7], [0.98, -4.8]]));
  p.add(2, T.TOWER_D, at([[-0.8, 0], [-0.75, -1.3], [-0.95, -2.4], [-0.35, -3.2], [0.25, -3.1], [0.6, -2.3], [0.35, -1.4], [0.75, 0], [0.4, 0], [0, -1.1], [-0.4, 0]]));
  p.add(3, T.BARK_D, at([[-0.9, -1.4], [-0.98, -2.4], [-0.3, -3.1], [0, -2], [-0.2, -1.1]]));
  p.add(3, T.TOWER_M, at([[0.1, -2.9], [0.2, -3.7], [0.7, -3.9], [1.1, -3.4], [1, -2.9], [0.5, -2.7]]));
}
export function banner(p, x, y, h, tone, k = 1) {
  strich(p, 1, T.BARK_D, [[x, y], [x + 0.15, y - h]], 0.24, 0.16);
  const t = y - h + 0.3;
  p.add(2, tone, [[x + 0.1, t], [x + 1.6 * k, t + 0.3], [x + 1.5 * k, t + 1.6], [x + 1.9 * k, t + 2.7], [x + 1.2 * k, t + 2.2], [x + 0.9 * k, t + 3.3], [x + 0.5 * k, t + 2.4], [x + 0.1, t + 2.8]]);
  p.add(3, T.INK, [[x + 0.1, t], [x + 0.6 * k, t + 0.1], [x + 0.4 * k, t + 2.4], [x + 0.1, t + 2.8]], THIN);
}
