/**
 * Gemeinsame Bauteile für Orte (solid_parts.js), aufbauend auf solid_kit.js. Wer einen Ort baut, nimmt zuerst diese Teile, damit
 * die Karte überall gleich aussieht, und ergänzt nur, was den Ort besonders macht. Maße in Daten-Pixeln, z ist die Höhe über dem
 * Fuß. plain lässt weg, was von Weitem flimmert. Ein Muster aller Teile steht in solid_muster.js, zu sehen auf /koerper.html.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STRIDE, STUFF, lerp3, ring } from "./solid_kit.js";
import { walkLine } from "./solid_harbour.js";

export { quay, rock, ship, shrub, walkLine } from "./solid_harbour.js";
export const TAU = Math.PI * 2;
/** Immer dieselbe Folge von Zufallszahlen, damit der Ort bei jedem Laden gleich aussieht. */
export const dice = (seed) => mulberry32(seed);
export const lengthOf = (line) => line.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - line[i][0], y - line[i][1]), 0);
/** Rahmen eines Bauteils: Mitte und Blickrichtung a seiner Vorderseite. put(u quer nach rechts, v nach vorn, z). */
export const frameAt = ([x, y, z = 0], a) => { const c = Math.cos(a), s = Math.sin(a); return (u, v, h = 0) => [x + c * v - s * u, y + s * v + c * u, z + h]; };

/** Glättet Rundes: Jede Ecke ab first bekommt ihre Richtung aus slope(x, y) = [Neigung nach Osten, nach Süden]. only: nur dieser Stoff. */
export function soften(b, first, slope, only = STUFF.GREEN) {
  for (let o = first; o < b.data.length; o += STRIDE) {
    if (b.data[o + 10] !== only) continue;
    const [sx, sy] = slope(b.data[o], b.data[o + 1]), l = Math.hypot(sx, sy, 1);
    b.data[o + 3] = sx / l; b.data[o + 4] = sy / l; b.data[o + 5] = 1 / l;
  }
  return b;
}

/** Weicher Hügel, etwa für Hobbithöhlen oder Gräber: Halbmesser rx und ry, Höhe h, gedreht um turn. Gibt seine Höhe an (x, y) zurück. */
export function mound(b, [cx, cy, z = 0], rx, ry, h, { turn = 0, stuff = STUFF.GREEN, plain = false } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), first = b.data.length, n = plain ? 12 : 20, steps = plain ? 3 : 5, bell = (r) => h * (1 - r * r) ** 1.5;
  const at = (r) => ring(n, r, 0).map(([u, v]) => [cx + u * rx * c - v * ry * s, cy + u * rx * s + v * ry * c, r >= 1 ? z - 0.05 : z + bell(r)]);
  const rings = Array.from({ length: steps + 1 }, (_, i) => at(1 - (i / steps) * 0.88));
  b.loft(rings, { stuff, edge: EDGE.NONE }).cap(rings.at(-1), stuff);
  const inside = (x, y) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry; return [u, v, Math.min(1, Math.hypot(u, v))]; };
  soften(b, first, (x, y) => { const [u, v, r] = inside(x, y), k = 3 * h * Math.sqrt(1 - r * r); return [k * ((u * c) / rx - (v * s) / ry), k * ((u * s) / rx + (v * c) / ry)]; }, stuff);
  return (x, y) => { const r = inside(x, y)[2]; return r >= 1 ? z : z + bell(r); };
}

/** Fläche auf einer Wand: Tür, Fenster oder Tor. at kommt von frameAt, die Wand liegt bei v. shape: "eckig", "bogen", "rund". */
export function opening(b, at, u, v, z, wide, high, { shape = "eckig", stuff = STUFF.DARK } = {}) {
  const w = wide / 2, put = (x, h) => at(u + x, v + 0.012, z + h);
  if (shape === "eckig") return b.quad(put(-w, 0), put(w, 0), put(w, high), put(-w, high), stuff, EDGE.NONE);
  const n = 10, round = shape === "rund", pts = round ? Array.from({ length: n }, (_, i) => put(Math.cos((i / n) * TAU) * w, high / 2 + Math.sin((i / n) * TAU) * high / 2))
    : [put(-w, 0), put(w, 0), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI; return put(Math.cos(a) * w, Math.max(0, high - w) + Math.sin(a) * Math.min(w, high)); })];
  for (let i = 1; i + 1 < pts.length; i++) b.quad(pts[0], pts[i], pts[i + 1], lerp3(pts[0], pts[i + 1], 0.01), stuff, EDGE.NONE);
  return b;
}

/**
 * Haus mit Satteldach. Die Vorderseite schaut nach a, der First läuft quer dazu (gable: Giebel nach vorn). wide: Breite der Vorderseite,
 * deep: Tiefe, high: Wand, roof: Höhe des Dachs, base: Sockel, der auch in den Hang reicht. chimney, door und windows lassen sich abstellen.
 */
export function house(b, [x, y, z = 0], a, wide, deep, high, { roof = high * 0.9, base = 0.06, sink = 0.15, over = 0.05, wall = STUFF.WALL, tiles = STUFF.ROOF, gable = false, chimney = true, door = true, windows = 2, plain = false } = {}) {
  const at = frameAt([x, y, z + base], a), turned = gable ? ([u, v, h]) => at(v, u, h) : ([u, v, h]) => at(u, v, h), [half, run] = gable ? [deep / 2, wide / 2] : [wide / 2, deep / 2];
  b.box([x, y, z - sink], a, wide * 1.04, deep * 1.04, base + sink, { stuff: STUFF.STONE, edge: EDGE.NONE });
  b.box([x, y, z + base], a, wide, deep, high, { stuff: wall, roof, tiles, along: !gable, edge: plain ? EDGE.NONE : EDGE.SIDES });
  const drop = (over / run) * roof; // das Dach steht ringsum über
  for (const s of [-1, 1]) b.quad(...[[-half - over, s * (run + over), high - drop + 0.015], [half + over, s * (run + over), high - drop + 0.015], [half + over, 0, high + roof + 0.015], [-half - over, 0, high + roof + 0.015]].map(turned), tiles, plain ? EDGE.NONE : EDGE.ALL);
  if (plain) return b;
  if (door) opening(b, at, 0, deep / 2, 0, Math.min(0.14, wide * 0.24), high * 0.72);
  for (let i = 0; i < windows; i++) { const u = (i % 2 ? 1 : -1) * wide * (0.28 + 0.12 * (i >> 1)); opening(b, at, u, deep / 2, high * 0.38, Math.min(0.1, wide * 0.14), high * 0.32, { stuff: STUFF.WINDOW }); }
  if (chimney) { const [px, py, pz] = turned([half * 0.6, run * 0.25, high + roof * 0.5]); b.box([px, py, pz], a, 0.09, 0.09, roof * 0.75, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  return b;
}

/** Runder Turm. top: "zinnen", "dach" (Höhe roof), "bruch" (abgebrochen) oder "flach". */
export function tower(b, [x, y, z = 0], r, high, { top = "zinnen", roof = r * 2, n = 12, taper = 0.9, stuff = STUFF.STONE, tiles = STUFF.ROOF, rng = dice(7), plain = false } = {}) {
  const at = (q, h) => ring(n, q, z + h, { cx: x, cy: y });
  if (top === "bruch") {
    const rim = at(r * taper, high).map(([a, c, h], i) => [a, c, h - (0.5 + 0.5 * Math.sin((i / n) * TAU + rng() * 0.8)) * high * 0.35]), inner = rim.map(([a, c, h]) => [x + (a - x) * 0.72, y + (c - y) * 0.72, h]);
    return b.loft([at(r, -0.15), rim, inner, at(r * 0.6, high * 0.3)], { stuff, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(at(r * 0.6, high * 0.3), STUFF.DARK);
  }
  const lip = r * taper * 1.14, crown = high + r * 0.35;
  b.loft([at(r, -0.15), at(r * taper, high), at(lip, high + r * 0.12), at(lip, crown)], { stuff, edge: plain ? EDGE.NONE : EDGE.ENDS });
  if (top === "dach") return b.loft([at(lip * 1.08, crown), at(lip * 0.5, crown + roof * 0.55), at(0.01, crown + roof)], { stuff: tiles, edge: plain ? EDGE.NONE : EDGE.ENDS });
  b.cap(at(lip, crown), stuff);
  if (top === "zinnen" && !plain) for (let i = 0; i < n; i += 2) { const a = ((i + 0.5) / n) * TAU; b.box([x + Math.cos(a) * lip * 0.88, y + Math.sin(a) * lip * 0.88, z + crown], a, lip * 0.42, lip * 0.22, r * 0.3, { stuff, edge: EDGE.NONE }); }
  return b;
}

/** Mauer längs einer Linie [x, y, z?] mit Zinnen. gaps: [von, bis] in Strecke, dort bleibt sie offen. Der Fuß reicht sink tief in den Hang. */
export function wallRun(b, line, { high = 0.6, thick = 0.22, sink = 0.3, gaps = [], merlons = true, stuff = STUFF.STONE, plain = false } = {}) {
  const spot = (s) => { const [x, y, dx, dy] = walkLine(line, s); let i = 1, t = s; while (i < line.length - 1 && t > Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])) { t -= Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); i++; } const l = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) || 1, z0 = line[i - 1][2] ?? 0; return { x, y, dx, dy, z: z0 + ((line[i][2] ?? 0) - z0) * Math.min(1, t / l) }; };
  const total = lengthOf(line), cuts = [0, total, ...gaps.flat()], marks = line.map((_, i) => lengthOf(line.slice(0, i + 1))), stops = [...new Set([...cuts, ...marks])].filter((s) => s >= 0 && s <= total).sort((p, q) => p - q);
  const at = (s, side, h) => { const p = spot(s); return [p.x - p.dy * side, p.y + p.dx * side, p.z + h]; };
  for (let i = 1; i < stops.length; i++) {
    const [s0, s1] = [stops[i - 1], stops[i]], mid = (s0 + s1) / 2;
    if (s1 - s0 < 1e-3 || gaps.some(([a, e]) => mid > a && mid < e)) continue;
    const e0 = s0 + 1e-4, e1 = s1 - 1e-4, w = thick / 2, cut = (s) => [at(s, -w * 1.15, -sink), at(s, w * 1.15, -sink), at(s, w, high), at(s, -w, high)];
    b.loft([cut(e0), cut(e1)], { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES });
    for (const s of [e0, e1]) b.quad(...cut(s), stuff, EDGE.NONE);
    if (!merlons || plain) continue;
    const n = Math.max(1, Math.round((s1 - s0) / 0.34)), p = spot(mid);
    for (let k = 0; k < n; k++) { const [x, y, z] = at(s0 + ((k + 0.5) / n) * (s1 - s0), w * 0.7, high); b.box([x, y, z], Math.atan2(p.dx, -p.dy), 0.16, thick * 0.35, 0.13, { stuff, edge: EDGE.NONE }); }
  }
  return b;
}

/** Palisade aus Pfählen längs einer Linie [x, y, z?]. gaps wie bei wallRun. */
export function palisade(b, line, { high = 0.45, gaps = [], stuff = STUFF.WALL, rng = dice(11), plain = false } = {}) {
  if (plain) return wallRun(b, line, { high, thick: 0.08, gaps, merlons: false, stuff, plain });
  wallRun(b, line, { high: high * 0.8, thick: 0.07, gaps, merlons: false, stuff });
  const total = lengthOf(line), n = Math.round(total / 0.2);
  for (let k = 0; k <= n; k++) {
    const s = (k / n) * total;
    if (gaps.some(([a, e]) => s > a && s < e)) continue;
    const [x, y] = walkLine(line, s), i = line.findIndex((_, j) => lengthOf(line.slice(0, j + 1)) >= s - 1e-6), j = Math.max(1, i), from = lengthOf(line.slice(0, j)), l = lengthOf(line.slice(j - 1, j + 1)) || 1, z0 = line[j - 1][2] ?? 0, z = z0 + ((line[j][2] ?? 0) - z0) * ((s - from) / l), h = high * (0.9 + rng() * 0.2);
    b.loft([ring(5, 0.055, z - 0.1, { cx: x, cy: y }), ring(5, 0.05, z + h * 0.85, { cx: x, cy: y }), ring(5, 0.006, z + h, { cx: x, cy: y })], { stuff, edge: EDGE.NONE });
  }
  return b;
}

/**
 * Bogenbrücke von a nach e [x, y, z?]. arches: Zahl der Bögen, rise: so weit steigt die Fahrbahn zur Mitte, high: Höhe der Fahrbahn an den Enden,
 * water: Höhe des Wassers, dort stehen die Pfeiler. rail: Brüstung.
 */
export function archBridge(b, a, e, { wide = 0.7, arches = 3, rise = 0.25, high = 0.25, water = -0.1, rail = 0.13, pier = 0.22, slab = 0.1, stuff = STUFF.STONE, road = STUFF.WALL, plain = false } = {}) {
  const dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), [ux, uy] = [dx / l, dy / l], w = wide / 2, za = a[2] ?? 0, ze = e[2] ?? 0;
  const deck = (s) => za + (ze - za) * (s / l) + high + rise * Math.sin((s / l) * Math.PI), at = (s, side, z) => [a[0] + ux * s - uy * side, a[1] + uy * s + ux * side, z];
  const span = (l - pier * (arches + 1)) / arches, seg = plain ? 4 : 8, cols = [[0, water - 0.1]];
  for (let k = 0; k < arches; k++) { // Unterkante: Pfeiler, dann Bogen
    const s0 = pier + k * (span + pier);
    cols.push([s0, water - 0.1]);
    for (let i = 0; i <= seg; i++) { const t = i / seg, s = s0 + span * t, crown = deck(s) - slab - water; cols.push([s, water + Math.max(0, crown) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))]); }
    cols.push([s0 + span, water - 0.1]);
  }
  cols.push([l, water - 0.1]);
  for (let i = 1; i < cols.length; i++) {
    const [s0, z0] = cols[i - 1], [s1, z1] = cols[i];
    if (s1 - s0 < 1e-6) continue;
    for (const side of [-w, w]) b.quad(at(s0, side, z0), at(s1, side, z1), at(s1, side, deck(s1)), at(s0, side, deck(s0)), stuff, EDGE.NONE);
    b.quad(at(s0, -w, z0), at(s0, w, z0), at(s1, w, z1), at(s1, -w, z1), STUFF.DARK, EDGE.NONE);
    b.quad(at(s0, -w, deck(s0)), at(s0, w, deck(s0)), at(s1, w, deck(s1)), at(s1, -w, deck(s1)), road, EDGE.NONE);
    if (rail) for (const side of [-w, w]) { const q = side * 0.88; b.quad(at(s0, side, deck(s0)), at(s1, side, deck(s1)), at(s1, side, deck(s1) + rail), at(s0, side, deck(s0) + rail), stuff, plain ? EDGE.NONE : EDGE.ENDS).quad(at(s0, q, deck(s0)), at(s1, q, deck(s1)), at(s1, q, deck(s1) + rail), at(s0, q, deck(s0) + rail), stuff, EDGE.NONE).quad(at(s0, side, deck(s0) + rail), at(s1, side, deck(s1) + rail), at(s1, q, deck(s1) + rail), at(s0, q, deck(s0) + rail), stuff, EDGE.NONE); }
  }
  if (!plain) for (let k = 0; k <= arches; k++) { const s = pier / 2 + k * (span + pier); for (const side of [-1, 1]) b.loft([[at(s - pier / 2, side * w, water - 0.1), at(s, side * (w + pier * 0.8), water - 0.1), at(s + pier / 2, side * w, water - 0.1)], [at(s - pier / 2, side * w, deck(s) * 0.55), at(s, side * (w + pier * 0.15), deck(s) * 0.55), at(s + pier / 2, side * w, deck(s) * 0.55)]], { stuff, edge: EDGE.NONE }); } // Eisbrecher
  return b;
}

/** Steg oder Knüppeldamm aus Bohlen auf Pfählen, von a nach e [x, y, z]. */
export function jetty(b, a, e, { wide = 0.4, stuff = STUFF.ROCK, low = -0.2, plain = false } = {}) {
  const dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), n = Math.max(2, Math.round(l / 0.6)), za = a[2] ?? 0.2, ze = e[2] ?? za;
  b.loft([-1, 1].map((k) => { const [x, y, z] = k < 0 ? [a[0], a[1], za] : [e[0], e[1], ze], ox = (-dy / l) * wide / 2, oy = (dx / l) * wide / 2; return [[x - ox, y - oy, z - 0.05], [x + ox, y + oy, z - 0.05], [x + ox, y + oy, z], [x - ox, y - oy, z]]; }), { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES });
  if (!plain) for (let k = 0; k <= n; k++) for (const s of [-1, 1]) { const t = k / n, x = a[0] + dx * t + (-dy / l) * s * wide * 0.5, y = a[1] + dy * t + (dx / l) * s * wide * 0.5, z = za + (ze - za) * t; b.loft([ring(4, 0.035, low, { cx: x, cy: y }), ring(4, 0.035, z + 0.07, { cx: x, cy: y })], { stuff, edge: EDGE.NONE }); }
  return b;
}

/** Treppe von a (unten) nach e (oben), beide [x, y, z]. */
export function steps(b, a, e, wide, { n = 7, stuff = STUFF.STONE, plain = false } = {}) {
  const turn = Math.atan2(e[1] - a[1], e[0] - a[0]), l = Math.hypot(e[0] - a[0], e[1] - a[1]), m = plain ? 3 : n;
  for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, low = Math.min(a[2], e[2]) - 0.1; b.box([a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, low], turn, wide, l / m, a[2] + ((e[2] - a[2]) * (k + 1)) / m - low, { stuff, edge: plain ? EDGE.NONE : EDGE.ENDS }); }
  return b;
}

/** Trümmer: n Steine um [x, y, z] im Umkreis r, in der Mitte dichter. */
export function rubble(b, [x, y, z = 0], r, n, rng, { size = 0.1, stuff = STUFF.STONE } = {}) {
  for (let k = 0; k < n; k++) { const a = rng() * TAU, d = r * rng() ** 0.7, s = size * (0.5 + rng()); b.box([x + Math.cos(a) * d, y + Math.sin(a) * d, z - s * 0.25], rng() * TAU, s * (0.8 + rng()), s, s * (0.5 + rng() * 0.5), { stuff, edge: EDGE.NONE }); }
  return b;
}

/** Laubbaum mit runder Krone in der Größe der Bäume ringsum (0.5 bis 1 hoch). */
export function tree(b, [x, y, z = 0], high, rng, { stuff = STUFF.GREEN, plain = false } = {}) {
  const trunk = (r, h) => ring(5, r, z + h, { cx: x, cy: y });
  b.loft([trunk(high * 0.05, -0.1), trunk(high * 0.035, high * 0.5)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const puff = (px, py, pz, r) => { const rot = rng() * TAU, at = (k, h) => ring(plain ? 6 : 8, r * k, pz + h * r, { cx: px, cy: py, rot }).map(([p, q, w]) => { const j = 0.9 + rng() * 0.2; return [px + (p - px) * j, py + (q - py) * j, w]; }); b.loft([at(0.35, -0.7), at(0.92, -0.3), at(1, 0.15), at(0.68, 0.62), at(0.08, 0.86)], { stuff, edge: EDGE.NONE }); };
  puff(x, y, z + high * 0.66, high * 0.32);
  if (!plain) for (const k of [0, 1, 2]) { const a = k * 2.1 + rng(); puff(x + Math.cos(a) * high * 0.2, y + Math.sin(a) * high * 0.2, z + high * (0.5 + rng() * 0.12), high * 0.2); }
  return b;
}
