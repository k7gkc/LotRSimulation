/**
 * Gemeinsame Teile der Küsten- und Flussorte Gondors (solid_gondorsea.js): Fels, der aus dem Land wächst und ins Wasser fällt,
 * Kaimauern bis unter den Wasserspiegel, Molen, Türme mit Gesims, das Schwanenschiff. Genutzt von Dol Amroth, Pelargir und
 * Cair Andros. Maße in Daten-Pixeln um den Ort. Land liegt auf 0, der Wasserspiegel auf WATER.
 */

import { EDGE, STRIDE, STUFF, lerp3, ring } from "./solid_kit.js";
import { TAU, frameAt, lengthOf, opening, walkLine } from "./solid_parts.js";
import { smooth } from "./solid_slope.js";

export const WATER = -0.5, DEEP = -0.95;
export const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;
export const inside = (poly, x, y) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, ay] = poly[i], [bx, by] = poly[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit; } return hit; };
export const toLine = (line, x, y) => Math.min(...line.slice(1).map(([bx, by], i) => { const [ax, ay] = line[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax - dx * t, y - ay - dy * t); }));

/**
 * Fels oder Hügel um die Mitte c. foot: Punkte [x, y, See] rundum, See 1: Klippe bis unter Wasser, 0: weicher Hang zum Land.
 * top(x, y): Höhe oben. land: so breit läuft der Hang aus, cliff: so breit ist die Klippe. Gibt { level(x, y), draw(b, stuffOf) } zurück.
 */
export function headland(c, foot, top, { land = 2.8, cliff = 1.3, noise, wild = 0.6, plain = false } = {}) {
  const N = 360, list = foot.map(([x, y, w]) => [x - c[0], y - c[1], w]), table = new Array(N).fill(null), M = 2400;
  for (let i = 0; i < M; i++) { const [x, y, w] = smooth(list, (i / M) * list.length, true); table[((Math.round((Math.atan2(y, x) / TAU) * N) % N) + N) % N] = [Math.hypot(x, y), Math.max(0, Math.min(1, w))]; }
  for (let i = 0; i < N; i++) table[i] ??= table[(i + N - 1) % N] ?? table[(i + 1) % N];
  const look = (a) => { const f = ((((a / TAU) % 1) + 1) % 1) * N, i = Math.floor(f) % N, p = table[i], q = table[(i + 1) % N], t = f - Math.floor(f); return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; };
  const CLIFF = [[0, 0], [0.1, 0.3], [0.3, 0.5], [0.45, 0.56], [0.7, 0.82], [1, 1]], climb = (t) => { const i = Math.max(1, CLIFF.findIndex(([d]) => d >= t)), [a, p] = CLIFF[i - 1], [e, q] = CLIFF[i]; return t >= 1 ? 1 : mix(p, q, (t - a) / (e - a)); };
  const rise = (d, w, x, y) => { const h = top(x, y); return mix(-0.06 + (h + 0.06) * ease(d / land), DEEP + (h - DEEP) * climb(Math.max(0, d) / cliff), w); };
  const level = (x, y) => { const [r, w] = look(Math.atan2(y - c[1], x - c[0])); return rise(r - Math.hypot(x - c[0], y - c[1]), w, x, y); };
  const n = plain ? 40 : 128, steps = plain ? [0, 0.15, 0.5, 1.02] : [0, 0.12, 0.32, 0.52, 0.76, 1.02], deep = plain ? 4 : 5, edge = steps.length - 1;
  // Rippen und Rinnen laufen die Klippe hinab, am oberen Rand ragen sie verschieden weit vor
  const rib = (s, t) => (0.42 - Math.abs(noise(s * 1.35 + noise(s * 0.5, t) * 0.6, t * 0.5 + 5)) * 1.25) + noise(s * 2.9 + 9, t * 0.8) * 0.3, SHOW = [0.5, 0.9, 1, 1, 0.85, 0.6];
  const way = [0]; // Länge des Ufers bis zu jedem Winkel: Reihen stehen überall gleich dicht, auch an einem spitzen Bug
  for (let i = 1; i <= N; i++) { const [p] = look(((i - 1) / N) * TAU), [q] = look((i / N) * TAU), t = TAU / N; way.push(way[i - 1] + Math.hypot(p - q * Math.cos(t), q * Math.sin(t))); }
  const angleAt = (s) => { const i = Math.max(1, way.findIndex((v) => v >= s)); return ((i - 1 + (s - way[i - 1]) / (way[i] - way[i - 1])) / N) * TAU; };
  const rows = Array.from({ length: n }, (_, i) => {
    const s = (i / n) * way[N], a = angleAt(s), [r, w] = look(a), near = steps.map((t) => t * mix(land, cliff, w)), last = near.at(-1), all = [...near, ...Array.from({ length: deep }, (_, k) => mix(last, r - 0.02, (k + 1) / deep))];
    return { w, at: all.map((d, j) => {
      const out = j <= edge ? w * wild * rib(s, j * 0.3) * SHOW[j] : 0, q = r - d + out, x = c[0] + Math.cos(a) * q, y = c[1] + Math.sin(a) * q;
      return [x, y, rise(d, w, c[0] + Math.cos(a) * (r - d), c[1] + Math.sin(a) * (r - d)) + (j && j < edge ? w * noise(s * 0.9 + 30, j * 0.7) * 0.25 : 0)];
    }) };
  });
  const p = (i, j) => rows[(i + n) % n].at[j], cross = (u, v) => { const o = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = (Math.hypot(...o) || 1) * (o[2] < 0 ? -1 : 1); return o.map((k) => k / l); }, minus = (u, v) => u.map((k, i) => k - v[i]);
  const normal = (i, j) => { const m = rows[0].at.length - 1, w = rows[(i + n) % n].w; if (j === m) return [0, 0, 1]; const v = cross(minus(p(i + 1, j), p(i - 1, j)), minus(p(i, Math.min(m, j + 1)), p(i, Math.max(0, j - 1)))); if (w > 0.4 && j <= edge) { const a = Math.atan2(p(i, j)[1] - c[1], p(i, j)[0] - c[0]), side = (-v[0] * Math.sin(a) + v[1] * Math.cos(a)) * 0.7; const o = [v[0] - Math.sin(a) * side, v[1] + Math.cos(a) * side, v[2]], l = Math.hypot(...o) || 1; return o.map((k) => k / l); } // Rippen kräftiger im Licht
    if (w > 0.4) return v;
    const g = cross(minus(p(i + 3, j), p(i - 3, j)), minus(p(i, Math.min(m, j + 1)), p(i, Math.max(0, j - 1)))), l = Math.hypot(g[0] * 0.55, g[1] * 0.55, g[2]); return [(g[0] * 0.55) / l, (g[1] * 0.55) / l, g[2] / l]; }; // Wiesen liegen ruhiger im Licht
  /** stuffOf(x, y, z, Klippe ja oder nein) */
  const draw = (b, stuffOf) => {
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < rows[0].at.length; j++) {
      const spots = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], q = spots.map(([u, v]) => p(u, v)), first = b.data.length, m = lerp3(q[0], q[2], 0.5), rocky = j < edge && (rows[i].w + rows[(i + 1) % n].w) / 2 > 0.45 + noise(i * 0.7, j * 0.9 + 60) * 0.25;
      b.quad(...q, stuffOf(m[0], m[1], m[2], rocky), EDGE.NONE);
      if (b.data.length > first) [0, 1, 2, 0, 2, 3].forEach((k, o) => { const v = normal(...spots[k]); for (let e = 0; e < 3; e++) b.data[first + o * STRIDE + 3 + e] = v[e]; });
    }
    return b;
  };
  return { level, draw };
}

/** Kaimauer bis unter Wasser. side: 1 legt das Land links der Laufrichtung, -1 rechts. */
export function seaQuay(b, line, { side = 1, wide = 1.2, high = 0.26, step = 0.6, wall = STUFF.STONE, pave = STUFF.WALL, plain = false } = {}) {
  const total = lengthOf(line), n = Math.max(1, Math.round(total / step));
  const at = (i, d, z) => { const s = (i / n) * total, [x, y] = walkLine(line, s), [ax, ay] = walkLine(line, Math.max(0, s - 0.3)), [bx, by] = walkLine(line, Math.min(total, s + 0.3)), l = Math.hypot(bx - ax, by - ay) || 1; return [x + ((by - ay) / l) * side * d, y - ((bx - ax) / l) * side * d, z]; };
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    b.quad(at(i, -0.07, DEEP), at(j, -0.07, DEEP), at(j, 0, high - 0.06), at(i, 0, high - 0.06), wall, plain ? EDGE.NONE : EDGE.ENDS);
    b.quad(at(i, -0.05, high - 0.06), at(j, -0.05, high - 0.06), at(j, -0.05, high), at(i, -0.05, high), wall, EDGE.NONE); // Deckstein steht vor
    b.quad(at(i, -0.05, high), at(j, -0.05, high), at(j, wide, high), at(i, wide, high), pave, EDGE.NONE);
    b.quad(at(i, wide, -0.05), at(j, wide, -0.05), at(j, wide, high), at(i, wide, high), wall, EDGE.NONE);
  }
  for (const i of [0, n]) b.quad(at(i, -0.07, DEEP), at(i, 0.35, DEEP), at(i, 0.35, high), at(i, -0.05, high), wall, EDGE.NONE).quad(at(i, 0.35, -0.1), at(i, wide, -0.1), at(i, wide, high), at(i, 0.35, high), wall, EDGE.NONE);
  return b;
}

/** Mole frei im Wasser. parapet: Brüstung auf dieser Seite (1 rechts, -1 links der Laufrichtung). */
export function pier(b, line, { wide = 0.7, high = 0.34, parapet = 0, plain = false } = {}) {
  const w = wide / 2, sides = line.map((_, i) => { const [ax, ay] = line[Math.max(0, i - 1)], [bx, by] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l, (bx - ax) / l]; });
  const at = (i, k, z) => [line[i][0] + sides[i][0] * k, line[i][1] + sides[i][1] * k, z];
  b.loft(line.map((_, i) => [at(i, -w * 1.25, DEEP), at(i, w * 1.25, DEEP), at(i, w, high), at(i, -w, high)]), { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  for (const i of [0, line.length - 1]) b.quad(at(i, -w * 1.25, DEEP), at(i, w * 1.25, DEEP), at(i, w, high), at(i, -w, high), STUFF.STONE, EDGE.NONE);
  if (parapet) b.loft(line.map((_, i) => [at(i, parapet * w * 0.72, high - 0.02), at(i, parapet * w, high - 0.02), at(i, parapet * w, high + 0.22), at(i, parapet * w * 0.72, high + 0.22)]), { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  return b;
}

/**
 * Turm Gondors: schlank, mit Sockel, Gesims und Zinnenkranz. sides: 4 für eckige Türme. cap: "zinnen", "laterne" (offene Lampenstube) oder "helm".
 * lights: Fenster [Winkel, Höhe].
 */
export function gondorTower(b, [x, y, z], r, high, { sides = 12, turn = 0, cap = "zinnen", helm = r * 1.8, sink = 0.4, lights = [], band = true, plain = false } = {}) {
  const n = plain ? Math.min(sides, 8) : sides, at = (q, h) => ring(n, q, z + h, { cx: x, cy: y, rot: turn + Math.PI / n }), E = plain ? EDGE.NONE : EDGE.ENDS, S = STUFF.STONE, lip = r * 1.12;
  b.loft([at(r * 1.14, -sink), at(r * 1.1, r * 0.5), at(r, r * 0.62), at(r * 0.9, high - r * 0.45), at(lip, high)], { stuff: S, edge: sides < 8 ? (plain ? EDGE.NONE : EDGE.ALL) : EDGE.NONE });
  if (band && !plain) b.loft([at(r * 0.97, high * 0.55), at(r * 1.03, high * 0.55 + 0.03), at(r * 1.03, high * 0.55 + 0.09), at(r * 0.95, high * 0.55 + 0.12)], { stuff: S, edge: EDGE.NONE });
  b.loft([at(lip, high), at(lip, high + 0.12)], { stuff: S, edge: E }).cap(at(lip, high + 0.12), STUFF.WALL);
  const flat = Math.cos(Math.PI / n);
  if (!plain) for (const [a, h] of lights) { const t = h / high, q = mix(r, r * 0.9, t) * flat; opening(b, frameAt([x, y, z], a), 0, q + 0.02, h, Math.min(0.15, r * 0.4), Math.min(0.32, r * 0.9), { shape: "bogen", stuff: STUFF.WINDOW }); }
  if (cap === "zinnen") { if (!plain) for (let i = 0, m = sides < 8 ? 8 : 6; i < m; i++) { const a = turn + (i / m) * TAU, q = sides < 8 ? lip * 0.9 / Math.max(Math.abs(Math.cos(a - turn)), Math.abs(Math.sin(a - turn))) * 0.707 : lip * 0.88; b.box([x + Math.cos(a) * q, y + Math.sin(a) * q, z + high + 0.1], sides < 8 ? turn : a, r * 0.4, r * 0.24, 0.15, { stuff: S, edge: EDGE.NONE }); } return b; }
  let base = high + 0.12;
  if (cap === "laterne") { // Pfeiler um eine Lampe, darüber der Helm
    const m = plain ? 4 : 6, open = r * 1.0;
    for (let i = 0; i < m; i++) { const a = turn + (i / m) * TAU; b.box([x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, z + base], a, r * 0.24, r * 0.2, open, { stuff: S, edge: EDGE.NONE }); }
    b.loft([at(r * 0.36, base), at(r * 0.4, base + open * 0.55), at(r * 0.1, base + open * 0.9)], { stuff: STUFF.WINDOW, edge: EDGE.NONE });
    base += open; b.loft([at(r * 0.98, base), at(r * 1.04, base + 0.1)], { stuff: S, edge: EDGE.NONE });
    base += 0.1;
  }
  b.loft([at(r * 1.14, base - 0.02), at(r * 0.62, base + helm * 0.42), at(0.012, base + helm)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  return b;
}

/** Tor zwischen zwei Türmen, schaut nach a. */
export function gateHouse(b, [x, y, z], a, { wide = 0.62, high = 1.0, r = 0.36, tall = 1.5, deep = 0.7, plain = false } = {}) {
  const at = frameAt([x, y, z], a);
  b.box(at(0, 0, -0.4), a, wide + r, deep, high + 0.4, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  for (const s of [-1, 1]) opening(b, s > 0 ? at : frameAt([x, y, z], a + Math.PI), 0, deep / 2, 0, wide * 0.78, high * 0.74, { shape: "bogen" });
  if (!plain) for (const u of [-0.3, 0, 0.3]) b.box(at(u * (wide + r) * 0.8, deep * 0.42, high), a, 0.15, 0.1, 0.14, { stuff: STUFF.STONE, edge: EDGE.NONE });
  for (const s of [-1, 1]) gondorTower(b, at(s * (wide / 2 + r * 0.8), 0.06), r, tall, { band: false, plain });
  return b;
}

/** Banner an einer Stange, weht nach a. */
export function banner(b, [x, y, z], high, a, stuff = STUFF.ROOF, long = 0.62) {
  const c = Math.cos(a), s = Math.sin(a), q = (u, h) => [x + c * u - s * Math.sin(u * 5) * 0.05, y + s * u + c * Math.sin(u * 5) * 0.05, z + h];
  b.loft([ring(4, 0.028, z, { cx: x, cy: y }), ring(4, 0.016, z + high, { cx: x, cy: y })], { stuff: STUFF.DARK, edge: EDGE.NONE });
  for (let i = 0; i < 3; i++) { const u = (i / 3) * long, v = ((i + 1) / 3) * long; b.quad(q(u, high * 0.62 - u * 0.1), q(v, high * 0.62 - v * 0.1), q(v, high * 0.96 - v * 0.14), q(u, high * 0.96 - u * 0.14), stuff, EDGE.NONE); }
  return b;
}

/**
 * Schwanenschiff von Dol Amroth: weißer Rumpf, hoher Schwanenhals am Bug, gespreizte Flügel an den Bordwänden. put(u nach vorn, v quer, z über Wasser).
 * STONE ist der Rumpf, WALL das Segel, ROCK Holz.
 */
export function swanShip(b, put, long, { sail = true, plain = false } = {}) {
  const L = long / 2, N = plain ? 8 : 14, half = (u) => long * 0.15 * Math.max(0.03, 1 - Math.abs(u) ** 2.2) ** 0.8, rail = (u) => long * (0.12 + 0.05 * u * u), keel = -long * 0.09, us = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N);
  const P = [[0.05, 0], [0.62, 0.24], [0.94, 0.6], [1, 1]], skin = (u, k, [w, t]) => put(u * L, k * half(u) * w, keel * (1 - Math.abs(u) ** 3) * (1 - t) + rail(u) * t);
  for (let i = 0; i < N; i++) {
    for (const k of [-1, 1]) {
      for (let j = 0; j < 3; j++) b.quad(skin(us[i], k, P[j]), skin(us[i + 1], k, P[j]), skin(us[i + 1], k, P[j + 1]), skin(us[i], k, P[j + 1]), STUFF.STONE, EDGE.NONE);
      b.quad(skin(us[i], k, [0.8, 0.7]), skin(us[i + 1], k, [0.8, 0.7]), skin(us[i + 1], k, [1, 1]), skin(us[i], k, [1, 1]), STUFF.STONE, EDGE.NONE);
    }
    b.quad(skin(us[i], -1, [0.82, 0.7]), skin(us[i + 1], -1, [0.82, 0.7]), skin(us[i + 1], 1, [0.82, 0.7]), skin(us[i], 1, [0.82, 0.7]), STUFF.ROCK, EDGE.NONE);
  }
  const post = (list, stuff = STUFF.STONE) => b.loft(list.map(([u, z, t]) => ring(plain ? 4 : 6, 1, 0).map(([p, q]) => put(u * L + p * t * long, q * t * 0.8 * long, z * long))), { stuff, edge: EDGE.NONE });
  post([[0.8, 0.02, 0.05], [0.98, 0.14, 0.052], [1.13, 0.27, 0.042], [1.2, 0.4, 0.033], [1.15, 0.52, 0.028], [1.02, 0.585, 0.029], [0.92, 0.575, 0.036], [0.83, 0.545, 0.03]]); // Hals und Kopf, zurückgebogen
  post([[0.84, 0.55, 0.022], [0.76, 0.515, 0.016], [0.68, 0.49, 0.004]], STUFF.ROCK);
  post([[-0.8, 0.02, 0.045], [-1.0, 0.15, 0.045], [-1.12, 0.25, 0.03], [-1.2, 0.33, 0.006]]);
  for (const k of [-1, 1]) for (let i = 0; i < (plain ? 2 : 4); i++) { const u = 0.42 - i * 0.16, h = 0.19 - i * 0.012; b.quad(put(u * L, k * half(u) * 1.04, 0.05 * long), put((u - 0.3) * L, k * half(u - 0.3) * 1.04, 0.07 * long), put((u - 0.62) * L, k * (half(u - 0.4) + 0.045 * long), h * long), put((u - 0.28) * L, k * (half(u) + 0.03 * long), h * long), STUFF.STONE, EDGE.NONE); } // Flügel
  const mast = long * 0.95, m = 0.02 * L, pole = (r, z) => ring(4, r, 0).map(([p, q]) => put(m + p, q, z)), yard = mast * 0.88, w = long * 0.27;
  b.loft([pole(long * 0.013, 0.02), pole(long * 0.007, mast)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  const lay = sail ? -0.45 : 0, turn = (p, q) => [m + p * Math.cos(lay) - q * Math.sin(lay), p * Math.sin(lay) + q * Math.cos(lay)], spar = (k, z) => put(...turn(0, k * w * 1.08), z);
  b.beam(spar(-1, yard), spar(1, yard), long * 0.014, long * 0.014, STUFF.ROCK);
  if (!sail) return b.beam(spar(-0.9, yard - long * 0.035), spar(0.9, yard - long * 0.035), long * 0.034, long * 0.034, STUFF.WALL);
  const S = plain ? 3 : 6, V = plain ? 2 : 5, foot = long * 0.25, cloth = (i, j) => { const t = i / S, k = (j / V) * 2 - 1, bag = Math.sin(Math.PI * (0.12 + 0.8 * t)) * (1 - 0.55 * k * k); return put(...turn(0.03 + long * 0.1 * bag, k * w * (0.84 + 0.16 * t)), foot + (yard - foot) * t); };
  for (let i = 0; i < S; i++) for (let j = 0; j < V; j++) b.quad(cloth(i, j), cloth(i, j + 1), cloth(i + 1, j + 1), cloth(i + 1, j), STUFF.WALL, EDGE.NONE);
  return b;
}
/** Setzt ein Schiff aufs Wasser: Ort, Fahrtrichtung. */
export const afloat = ([x, y], a) => { const c = Math.cos(a), s = Math.sin(a); return (u, v, z) => [x + c * u - s * v, y + s * u + c * v, WATER + z]; };
