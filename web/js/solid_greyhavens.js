/**
 * Die Grauen Anfurten als Körper (solid_greyhavens.js): Mithlond zu beiden Seiten der Mündung des Lhûn. Kais, Terrassen und
 * Molen folgen der Uferlinie der Karte, die Mauern reichen bis unter den Wasserspiegel. Am Westufer steigt die Stadt in drei
 * Terrassen zu Círdans Halle an, am Ostufer endet die Straße. Es ist still geworden: Einige Häuser stehen leer, eines ist
 * eingefallen, Efeu und alte Bäume wachsen dazwischen.
 *
 * Fünf Körper um denselben Punkt: buildGreyHavens (Stein), buildHavenGround (Rasen und Hang), buildHavenTrees (Bäume, Efeu),
 * buildHavenShips (Schiffe, Helling), buildHavenLight (die Lampen). Maße in Daten-Pixeln. Land liegt auf 0, der Wasserspiegel auf WATER.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, lengthOf, opening, rubble, steps, walkLine } from "./solid_parts.js";
import { boulder, noiseOf, smooth } from "./solid_slope.js";

export const HAVEN = [2743.5, 1038];
const WATER = -0.5, DEEP = -0.95, QUAY = 0.24, FACE = -0.38; // Wasserspiegel, Fuß der Mauern, Höhe des Kais, so weit steht seine Stirn vor der Uferlinie
const HOUSE = STUFF.STONE, PAVE = STUFF.WALL, WOOD = STUFF.ROCK, TILE = STUFF.ROOF, GRASS = STUFF.GREEN;

const ease = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
/** 1 zwischen a und b, weich auslaufend über soft. */
const span = (s, a, b, soft) => ease((s - a) / soft + 0.5) * ease((b - s) / soft + 0.5);

const lerp4 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
/** Ufer als Lineal: s läuft von Norden nach Süden die Uferlinie entlang, d geht landeinwärts. land: 1 liegt das Land rechts vom Weg nach Süden (Westen), -1 links. */
function bankOf(points, land) {
  const pts = points.map(([x, y]) => [x - HAVEN[0], y - HAVEN[1]]), line = Array.from({ length: (pts.length - 1) * 6 + 1 }, (_, i) => smooth(pts, i / 6)), total = lengthOf(line);
  const spot = (s) => walkLine(line, Math.max(0, Math.min(total - 1e-4, s)));
  const normal = (s) => { const [ax, ay] = spot(s - 1.1), [bx, by] = spot(s + 1.1), l = Math.hypot(bx - ax, by - ay); return [(-(by - ay) / l) * land, ((bx - ax) / l) * land]; };
  // Jeder Punkt der Stadt fragt hier an, deshalb liegen Ort und Richtung alle 0,1 Pixel bereit
  const STEP = 0.1, table = Array.from({ length: Math.ceil(total / STEP) + 2 }, (_, i) => [...spot(i * STEP).slice(0, 2), ...normal(i * STEP)]);
  const look = (s) => { const f = Math.max(0, Math.min(table.length - 1.001, s / STEP)), i = Math.floor(f); return lerp4(table[i], table[i + 1], f - i); };
  return {
    at: (s, d, z = 0) => { const [x, y, nx, ny] = look(s); return [x + nx * d, y + ny * d, z]; },
    out: (s) => { const [, , nx, ny] = look(s); return Math.atan2(-ny, -nx); }, // Blick aufs Wasser
  };
}
const WEST = bankOf([[2744.4, 1019.5], [2743.6, 1023.5], [2742.6, 1025.5], [2740.8, 1028.5], [2739.8, 1030.5], [2738.1, 1035.5], [2736.9, 1037.5], [2735.5, 1039.0], [2732.9, 1041.5], [2729.4, 1044.5], [2725.5, 1047.0], [2721.5, 1049.0]], 1);
const EAST = bankOf([[2751.2, 1022.5], [2752.6, 1027.5], [2753.0, 1030.5], [2752.6, 1034.5], [2751.5, 1037.5], [2748.5, 1040.7], [2746.0, 1043.5], [2740.5, 1049.1], [2736.5, 1054.7], [2733.5, 1057.7]], -1);

/** Terrassen eines Ufers. walls: Stützmauern [Abstand vom Ufer, Anstieg] an der Stelle s, back: dort beginnt der Hang, der bei back + run im Boden ausläuft. */
const TOWN = {
  west: { bank: WEST, from: 12.3, to: 26.9, back: 6.9, run: 3.2,
    walls: [(s) => [1.0 + 0.85 * span(s, 18.6, 21.6, 1.6), 0.5 * span(s, 13.6, 26.0, 1.6)], (s) => [3.1 + 0.16 * Math.sin(s * 0.8), 0.56 * span(s, 14.6, 24.2, 1.8)], (s) => [4.95 + 0.14 * Math.sin(s * 0.7 + 2), 0.56 * span(s, 15.8, 22.2, 1.6)]] },
  east: { bank: EAST, from: 13.4, to: 27.0, back: 3.4, run: 2.5,
    walls: [(s) => [1.0 + 0.08 * Math.sin(s), 0.46 * span(s, 14.2, 18.1, 1.4)]] },
};
/** Höhe des Bodens an (s, d). */
function floorAt(town, s, d) {
  let z = QUAY;
  for (const w of town.walls) { const [edge, up] = w(s); if (d > edge) z += up; }
  return d <= town.back ? z : z * (1 - ease((d - town.back) / town.run));
}

/** Netz aus Punkten mit weichem Licht. inside: Punkt, von dem alle Flächen weg zeigen. stuffOf(i, j) wählt den Stoff, null lässt eine Lücke. */
function mesh(b, grid, stuffOf, inside) {
  const n = grid.length, m = grid[0].length, g = (i, j) => grid[Math.max(0, Math.min(n - 1, i))][Math.max(0, Math.min(m - 1, j))];
  const normal = grid.map((row, i) => row.map((p, j) => {
    const [a, c, e, f] = [g(i - 1, j), g(i + 1, j), g(i, j - 1), g(i, j + 1)], u = c.map((v, k) => v - a[k]), w = f.map((v, k) => v - e[k]);
    const q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...q) || 1, turn = q.reduce((t, v, k) => t + v * (p[k] - inside[k]), 0) < 0 ? -1 : 1;
    return q.map((v) => (v / l) * turn);
  }));
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < m; j++) {
    const stuff = stuffOf(i, j), first = b.data.length, q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    if (stuff === null) continue;
    b.quad(...q.map(([x, y]) => grid[x][y]), stuff, EDGE.NONE);
    if (b.data.length > first) [0, 1, 2, 0, 2, 3].forEach((k, o) => { for (let a = 0; a < 3; a++) b.data[first + o * STRIDE + 3 + a] = normal[q[k][0]][q[k][1]][a]; });
  }
}

/** Steinplatte, jede liegt eine Spur anders im Licht. */
function slab(b, pts, rng, rough = 1) {
  const first = b.data.length, a = rng() * 6.283, tilt = (0.02 + rng() * 0.07) * rough;
  b.quad(...pts, PAVE, EDGE.NONE);
  for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0.13 + Math.cos(a) * tilt; b.data[o + 4] = Math.sin(a) * tilt; b.data[o + 5] = 1; }
}

/** Kai, Stützmauern und Wege eines Ufers. arches: Stellen der Bootsgewölbe in der Kaimauer, vaults: Gewölbe in der ersten Stützmauer. */
function quays(b, town, { arches = [], vaults = [] }, plain) {
  const { bank, from, to, walls } = town, rng = dice(17), n = Math.round((to - from) / (plain ? 2.1 : 0.62)), edge = plain ? EDGE.NONE : EDGE.ENDS, q = bank.at;
  for (let i = 0; i < n; i++) {
    const s0 = from + ((to - from) * i) / n, s1 = from + ((to - from) * (i + 1)) / n, m = (s0 + s1) / 2, parts = plain ? 1 : 2, inner = [walls[0](s0)[0], walls[0](s1)[0]], over = (d, k) => FACE + 0.16 + (inner[k] - FACE - 0.16) * d;
    b.quad(q(s0, FACE - 0.1, DEEP), q(s1, FACE - 0.1, DEEP), q(s1, FACE, QUAY - 0.09), q(s0, FACE, QUAY - 0.09), PAVE, EDGE.NONE);
    b.quad(q(s0, FACE - 0.05, QUAY - 0.09), q(s1, FACE - 0.05, QUAY - 0.09), q(s1, FACE - 0.05, QUAY), q(s0, FACE - 0.05, QUAY), HOUSE, edge); // heller Deckstein
    b.quad(q(s0, FACE - 0.05, QUAY), q(s1, FACE - 0.05, QUAY), q(s1, FACE + 0.16, QUAY), q(s0, FACE + 0.16, QUAY), HOUSE, EDGE.NONE);
    for (let k = 0; k < parts; k++) slab(b, [q(s0, over(k / parts, 0), QUAY), q(s1, over(k / parts, 1), QUAY), q(s1, over((k + 1) / parts, 1), QUAY), q(s0, over((k + 1) / parts, 0), QUAY)], rng);
    for (const w of walls) { // Stützmauer mit hellem Abschluss, dahinter ein gepflasterter Gang
      const [e0] = w(s0), [e1] = w(s1), up = w(m)[1], [lo0, lo1, hi0, hi1] = [floorAt(town, s0, e0 - 0.01), floorAt(town, s1, e1 - 0.01), floorAt(town, s0, e0 + 0.01), floorAt(town, s1, e1 + 0.01)];
      if (up < 0.03) continue;
      b.quad(q(s0, e0, lo0 - 0.05), q(s1, e1, lo1 - 0.05), q(s1, e1 + 0.05, hi1), q(s0, e0 + 0.05, hi0), PAVE, EDGE.NONE);
      if (up < 0.14) continue;
      b.quad(q(s0, e0 - 0.03, hi0 + 0.06), q(s1, e1 - 0.03, hi1 + 0.06), q(s1, e1 + 0.09, hi1 + 0.06), q(s0, e0 + 0.09, hi0 + 0.06), HOUSE, EDGE.NONE).quad(q(s0, e0 - 0.03, hi0 - 0.03), q(s1, e1 - 0.03, hi1 - 0.03), q(s1, e1 - 0.03, hi1 + 0.06), q(s0, e0 - 0.03, hi0 + 0.06), HOUSE, edge);
      slab(b, [q(s0, e0 + 0.05, hi0 + 0.012), q(s1, e1 + 0.05, hi1 + 0.012), q(s1, e1 + 0.42, hi1 + 0.012), q(s0, e0 + 0.42, hi0 + 0.012)], rng);
    }
  }
  for (const s of [from, to]) b.quad(q(s, FACE - 0.1, DEEP), q(s, 0, WATER), q(s, 0, QUAY), q(s, FACE, QUAY), PAVE, EDGE.NONE).quad(q(s, 0, -0.03), q(s, 1.0, -0.03), q(s, 1.0, QUAY), q(s, 0, QUAY), PAVE, EDGE.NONE); // auf dem Land endet die Mauer am Boden
  if (plain) return;
  for (const s of arches) opening(b, frameAt(q(s, FACE - 0.1), bank.out(s)), 0, 0.012, -0.75, 0.52, 0.82, { shape: "bogen" });
  for (const s of vaults) { const [e] = walls[0](s), z = floorAt(town, s, e - 0.01); opening(b, frameAt(q(s, e - 0.01, z), bank.out(s)), 0, 0.01, 0, 0.32, 0.36, { shape: "bogen" }); }
}

/** Rasen der Terrassen und der Hang dahinter, er läuft im Boden aus. Das Licht ist gedämpft, damit das Grün den Ton der Wiese ringsum trifft. */
export function buildHavenGround(plain = false) {
  const b = new Solid(), noise = noiseOf(dice(5)), LEAN = 0.39, CALM = 0.05;
  const put = (grid) => {
    const first = b.data.length; mesh(b, grid, () => GRASS, [0, 0, -60]);
    for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = LEAN + b.data[o + 3] * CALM; b.data[o + 4] *= CALM; b.data[o + 5] = 1; }
  };
  for (const town of Object.values(TOWN)) {
    const { bank, from, to, walls, back, run } = town, n = plain ? 6 : 20, along = (s0, s1, k) => Array.from({ length: k + 1 }, (_, i) => s0 + ((s1 - s0) * i) / k), fade = (s) => span(s, from - 1.2, to + 1.2, 2.4);
    walls.forEach((w, k) => { const next = walls[k + 1]; put(along(from, to, n).map((s) => { const e = w(s)[0] + 0.05, f = next ? next(s)[0] + 0.03 : back; return [0, 0.5, 1].map((t) => bank.at(s, e + (f - e) * t, floorAt(town, s, w(s)[0] + 0.01))); })); });
    const top = (s) => floorAt(town, Math.max(from, Math.min(to, s)), back) * fade(s), rows = plain ? 3 : 6;
    put(along(from - 2.4, to + 2.4, plain ? 8 : 26).map((s) => Array.from({ length: rows + 1 }, (_, j) => { const t = j / rows; return bank.at(s, back - 0.06 + run * t * (1 + noise(s * 0.4, 3) * 0.3), top(s) * (1 - ease(t)) + noise(s * 0.9, t * 3) * 0.2 * Math.sin(t * Math.PI) * fade(s) - 0.05 * t); })));
    for (const [s0, s1] of [[from - 2.4, from], [to, to + 2.4]]) put(along(s0, s1, 4).map((s) => [0, 0.25, 0.5, 0.75, 1].map((t) => bank.at(s, 0.45 + (back - 0.45) * t, top(s)))));
  }
  return b;
}

/** Halle: Sockel, Mauern mit hohen Bögen, Gesims und flaches Walmdach. loggia: Säulengang davor, dark: leer, kein Licht. */
function hall(b, p, a, w, d, h, { roof = 0.27, n = 3, loggia = false, dark = false, plain = false } = {}) {
  const at = frameAt(p, a), edge = plain ? EDGE.NONE : EDGE.SIDES, rect = (u, v, z) => [at(-u, -v, z), at(u, -v, z), at(u, v, z), at(-u, v, z)], [W, D] = [w / 2, d / 2];
  b.box(at(0, loggia ? 0.16 : 0, -0.3), a, w + 0.14, d + 0.14 + (loggia ? 0.34 : 0), 0.36, { stuff: PAVE, edge: EDGE.NONE });
  b.box(at(0, 0, 0.06), a, w, d, h, { stuff: HOUSE, edge });
  const top = h + 0.06, lip = 0.09, ridge = Math.max(0.02, W - D * 0.85);
  b.loft([rect(W + 0.02, D + 0.02, top - 0.05), rect(W + lip, D + lip, top), rect(W + lip, D + lip, top + 0.035)], { stuff: HOUSE, edge: EDGE.NONE });
  b.loft([rect(W + lip, D + lip, top + 0.035), rect(ridge, 0.012, top + 0.035 + roof)], { stuff: TILE, edge: plain ? EDGE.NONE : EDGE.ALL });
  if (plain) return;
  const bay = w / n, tall = h * 0.72;
  for (let i = 0; i < n; i++) opening(b, at, (i - (n - 1) / 2) * bay, D, 0.06, Math.min(0.26, bay * 0.56), tall, { shape: "bogen", stuff: !dark && i % 2 === 0 ? STUFF.WINDOW : STUFF.DARK });
  for (const [turn, reach, side, k] of [[Math.PI / 2, W, d, Math.max(1, Math.round(d / 0.5))], [-Math.PI / 2, W, d, Math.max(1, Math.round(d / 0.5))], [Math.PI, D, w, Math.max(1, n - 1)]]) {
    const wall = frameAt(p, a + turn);
    for (let i = 0; i < k; i++) opening(b, wall, (i - (k - 1) / 2) * (side / k), reach, 0.06 + h * 0.26, 0.13, h * 0.5, { shape: "bogen", stuff: !dark && i === 0 ? STUFF.WINDOW : STUFF.DARK });
  }
  if (!loggia) return;
  const v = D + 0.26, low = h * 0.66;
  for (let i = 0; i <= n; i++) { const [x, y, z] = at((i - n / 2) * bay * 0.96, v, 0.06); b.loft([ring(6, 0.045, z, { cx: x, cy: y }), ring(6, 0.034, z + low, { cx: x, cy: y }), ring(6, 0.06, z + low + 0.05, { cx: x, cy: y })], { stuff: HOUSE, edge: EDGE.NONE }); }
  b.box(at(0, v, 0.06 + low + 0.04), a, w + 0.06, 0.12, 0.07, { stuff: HOUSE, edge: EDGE.ALL });
  b.quad(at(-W - 0.05, v + 0.1, low + 0.17), at(W + 0.05, v + 0.1, low + 0.17), at(W + 0.05, D, low + 0.3), at(-W - 0.05, D, low + 0.3), TILE, EDGE.ALL);
}

/** Eingefallenes Haus: Mauern ungleich hoch, kein Dach. */
function shell(b, p, a, w, d, h, rng) {
  const at = frameAt(p, a), t = 0.09, [W, D] = [w / 2, d / 2], c = [[-W, -D], [W, -D], [W, D], [-W, D]], tops = [1, 0.55, 0.32, 0.8];
  b.box(at(0, 0, -0.3), a, w + 0.1, d + 0.1, 0.36, { stuff: PAVE, edge: EDGE.NONE });
  c.forEach(([u0, v0], i) => {
    const [u1, v1] = c[(i + 1) % 4], n = 4, z = (k) => 0.06 + h * (tops[i] + (tops[(i + 1) % 4] - tops[i]) * (k / n)) * (0.86 + 0.28 * ((i * 5 + k * 3) % 4) / 3), into = (u, v) => [u - Math.sign(u) * t, v - Math.sign(v) * t];
    for (let k = 0; k < n; k++) {
      const p0 = [u0 + ((u1 - u0) * k) / n, v0 + ((v1 - v0) * k) / n], p1 = [u0 + ((u1 - u0) * (k + 1)) / n, v0 + ((v1 - v0) * (k + 1)) / n], [q0, q1] = i % 2 ? [[into(...p0)[0], p0[1]], [into(...p1)[0], p1[1]]] : [[p0[0], into(...p0)[1]], [p1[0], into(...p1)[1]]];
      b.quad(at(...p0, 0), at(...p1, 0), at(...p1, z(k + 1)), at(...p0, z(k)), HOUSE, EDGE.NONE).quad(at(...q0, 0), at(...q1, 0), at(...q1, z(k + 1)), at(...q0, z(k)), PAVE, EDGE.NONE).quad(at(...p0, z(k)), at(...p1, z(k + 1)), at(...q1, z(k + 1)), at(...q0, z(k)), HOUSE, EDGE.NONE);
    }
  });
  opening(b, at, -w * 0.2, D, 0.06, 0.2, h * 0.36, { shape: "bogen" }); opening(b, frameAt(p, a + Math.PI), 0, D, 0.2, 0.16, h * 0.4, { shape: "bogen" });
  rubble(b, at(w * 0.1, 0, 0.08), w * 0.34, 9, rng, { size: 0.1, stuff: PAVE });
}

/** Schlanker Turm mit Umgang, offener Laube und spitzem Dach. high bis zur Traufe. lamp: Leuchtturm, das Licht steht in buildHavenLight. */
function spire(b, p, a, r, high, { lamp = false, dark = false, broad = false, plain = false } = {}) {
  const n = plain ? 6 : 10, [x, y, z] = p, at = (q, h) => ring(n, q, z + h, { cx: x, cy: y }), edge = plain ? EDGE.NONE : EDGE.ENDS, room = lamp ? 0.78 : 0.36, neck = high - room;
  b.loft([at(r * 1.5, -0.35), at(r * 1.5, 0.12)], { stuff: PAVE, edge: EDGE.NONE }).cap(at(r * 1.5, 0.12), PAVE);
  b.loft([at(r * 1.12, 0.1), at(r * 0.86, neck * 0.45), at(r * 0.74, neck - 0.14)], { stuff: HOUSE, edge: EDGE.NONE });
  b.loft([at(r * 0.74, neck - 0.14), at(r * 1.34, neck), at(r * 1.34, neck + 0.06)], { stuff: HOUSE, edge }).cap(at(r * 1.34, neck + 0.06), PAVE);
  if (lamp && !plain) for (let i = 0; i < 6; i++) { const q = (i / 6) * 6.283 + 0.3; b.box([x + Math.cos(q) * r * 0.9, y + Math.sin(q) * r * 0.9, z + neck + 0.06], q, 0.045, 0.045, room - 0.06, { stuff: HOUSE, edge: EDGE.NONE }); }
  else if (!lamp) b.loft([at(r * 0.7, neck + 0.06), at(r * 0.66, high)], { stuff: HOUSE, edge: EDGE.NONE });
  const eave = r * (lamp ? 1.02 : broad ? 1.24 : 1.02), roof = r * (lamp || broad ? 2.2 : 3.1);
  b.loft([at(eave, high - 0.02), at(eave, high + 0.03), at(eave * 0.62, high + roof * 0.3), at(eave * 0.26, high + roof * 0.62), at(0.008, high + roof)], { stuff: TILE, edge: EDGE.NONE });
  if (plain) return;
  if (!lamp) for (let i = 0; i < 4; i++) opening(b, frameAt(p, a + i * Math.PI / 2), 0, r * 0.7, neck + 0.08, r * 0.62, room - 0.12, { shape: "bogen", stuff: dark || i % 2 ? STUFF.DARK : STUFF.WINDOW });
  opening(b, frameAt(p, a), 0, r * 1.12, 0.12, r * 0.9, 0.34, { shape: "bogen" });
  for (const [t, turn] of [[0.36, 0], [0.62, 0], [0.5, Math.PI], [0.3, Math.PI / 2], [0.66, -Math.PI / 2]]) opening(b, frameAt(p, a + turn), 0, r * (1.12 - 0.38 * t) + 0.012, neck * t, 0.075, 0.24, { shape: "bogen" });
}

/** Mole vom Kai hinaus, am Kopf rund. */
function mole(b, bank, s, long, wide, plain) {
  const a = bank.out(s), at = frameAt(bank.at(s, FACE + 0.2), a), n = Math.max(2, Math.round(long / 0.6)), w = wide / 2, rng = dice(31);
  for (let i = 0; i < n; i++) {
    const [v0, v1] = [(long * i) / n, (long * (i + 1)) / n];
    for (const k of [-1, 1]) b.quad(at(k * (w + 0.1), v0, DEEP), at(k * (w + 0.1), v1, DEEP), at(k * w, v1, QUAY), at(k * w, v0, QUAY), PAVE, EDGE.NONE);
    slab(b, [at(-w, v0, QUAY + 0.004), at(w, v0, QUAY + 0.004), at(w, v1, QUAY + 0.004), at(-w, v1, QUAY + 0.004)], rng);
  }
  const [x, y] = at(0, long), r = wide * 0.86, head = (q, z) => ring(plain ? 8 : 14, q, z, { cx: x, cy: y });
  b.loft([head(r + 0.12, DEEP), head(r, QUAY + 0.02)], { stuff: PAVE, edge: EDGE.NONE }).loft([head(r + 0.05, QUAY + 0.02), head(r + 0.05, QUAY + 0.1)], { stuff: HOUSE, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(head(r + 0.05, QUAY + 0.1), PAVE);
  return { tip: [x, y, QUAY + 0.1], a };
}

/** Treppe am Kai entlang hinab ins Wasser. */
const waterStairs = (b, bank, s0, s1, plain) => steps(b, bank.at(s0, FACE - 0.3, DEEP + 0.12), bank.at(s1, FACE - 0.3, QUAY), 0.5, { n: 9, stuff: HOUSE, plain });
/** Treppe von einer Terrasse auf die nächste, quer zum Ufer. */
function climb(b, town, k, s, wide, plain) {
  const [e] = town.walls[k](s), lo = floorAt(town, s, e - 0.01), hi = floorAt(town, s, e + 0.01), run = Math.min(0.85, (hi - lo) * 1.35);
  steps(b, town.bank.at(s, e - run, lo), town.bank.at(s, e + 0.08, hi + 0.01), wide, { n: 6, stuff: HOUSE, plain });
  if (!plain) for (const q of [-1, 1]) b.box(town.bank.at(s + q * (wide / 2 + 0.07), e - run * 0.5, lo - 0.05), town.bank.out(s), 0.12, run + 0.1, (hi - lo) * 0.62, { stuff: PAVE, edge: EDGE.NONE });
}

const LIGHTS = [{ bank: WEST, s: 25.9, long: 2.6, wide: 0.9, r: 0.32, high: 2.35 }, { bank: EAST, s: 26.0, long: 1.5, wide: 0.66, r: 0.24, high: 1.9 }];
/** Freistehender Bogen am Aufgang vom Kai zur Stadt. */
function archway(b, p, a, wide, high) {
  const at = frameAt(p, a), w = wide / 2, spring = high - w, n = 10, pts = [[-w, 0], [-w, spring * 0.5], ...Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * (1 - i / n); return [Math.cos(q) * w, spring + Math.sin(q) * w * 1.12]; }), [w, spring * 0.5], [w, 0]];
  const cut = pts.map(([u, z], i) => { const out = i < 2 || i > pts.length - 3 ? [Math.sign(u), 0] : [u / w, (z - spring) / w], t = 0.13; return [[u, z, -0.09], [u + out[0] * t, z + out[1] * t, -0.09], [u + out[0] * t, z + out[1] * t, 0.09], [u, z, 0.09]].map(([x, h, v]) => at(x, v, h)); });
  b.loft(cut, { stuff: HOUSE, edge: EDGE.NONE });
  for (const k of [-1, 1]) b.box(at(k * (w + 0.065), 0, -0.05), a, 0.26, 0.3, 0.17, { stuff: PAVE, edge: EDGE.NONE });
  const [x, y, z] = at(0, 0, spring + w * 1.12 + 0.12); b.loft([ring(6, 0.07, z, { cx: x, cy: y }), ring(6, 0.09, z + 0.07, { cx: x, cy: y }), ring(6, 0.01, z + 0.34, { cx: x, cy: y })], { stuff: TILE, edge: EDGE.NONE });
}
/** Die Straße kommt von Osten durch zwei Pfosten auf den Kai. Punkte auf der Karte, halbe Breite. */
const ROAD = [[2748.6, 1042.35, 0.66], [2749.5, 1042.42, 0.55], [2750.4, 1042.47, 0.61], [2751.3, 1042.51, 0.53], [2752.2, 1042.55, 0.58], [2753.1, 1042.59, 0.5], [2754.0, 1042.62, 0.56], [2754.9, 1042.66, 0.42]];
/** Boden am Ostufer unter einem Punkt des Körpers. */
function eastFloor(x, y) {
  let best = [9, 0, 0];
  for (let s = 18; s < 26; s += 0.1) { const [ax, ay] = EAST.at(s, 0), [bx, by] = EAST.at(s, 1), d = (x - ax) * (bx - ax) + (y - ay) * (by - ay), off = Math.hypot(ax + (bx - ax) * d - x, ay + (by - ay) * d - y); if (off < best[0]) best = [off, s, d]; }
  return floorAt(TOWN.east, best[1], best[2]);
}

const SLIP = { s: 10.9, slope: 0.26 }, slipAt = frameAt(EAST.at(SLIP.s, 1.3), EAST.out(SLIP.s)), slipLevel = (v) => 0.12 - SLIP.slope * v; // Círdans Helling nördlich des Ostkais
/** Gepflasterte Rampe zwischen zwei Wangen, sie taucht ins Wasser. */
function slipway(b, plain) {
  const at = slipAt, level = slipLevel, rng = dice(3);
  for (let i = 0; i < (plain ? 2 : 6); i++) { const k = plain ? 2.55 : 0.85, v0 = -1.5 + i * k, v1 = v0 + k; for (const [u0, u1] of plain ? [[-0.55, 0.55]] : [[-0.55, 0], [0, 0.55]]) slab(b, [at(u0, v0, level(v0)), at(u1, v0, level(v0)), at(u1, v1, level(v1)), at(u0, v1, level(v1))], rng); }
  for (const k of [-1, 1]) b.loft([-1.5, 3.1].map((v) => [at(k * 0.55, v, -1), at(k * 0.71, v, -1), at(k * 0.69, v, level(v) + 0.1), at(k * 0.55, v, level(v) + 0.1)]), { stuff: PAVE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  b.quad(at(-0.71, -1.5, -0.1), at(0.71, -1.5, -0.1), at(0.69, -1.5, level(-1.5) + 0.1), at(-0.69, -1.5, level(-1.5) + 0.1), PAVE, EDGE.NONE);
}

export function buildGreyHavens(plain = false) {
  const b = new Solid(), rng = dice(1200), { west, east } = TOWN;
  quays(b, west, { arches: [13.4, 14.4, 15.4, 22.9, 23.9, 24.9], vaults: [14.6, 15.4, 16.2, 22.8, 23.6, 24.4] }, plain);
  quays(b, east, { arches: [15.4, 16.4, 17.4, 23.6, 24.6], vaults: [15.3, 17.4] }, plain);
  const put = (town, s, d) => town.bank.at(s, d, floorAt(town, s, d)), face = (town, s, turn = 0) => town.bank.out(s) + turn;
  const on = (town, s, d, w, deep, h, o = {}) => hall(b, put(town, s, d), face(town, s, o.turn), w, deep, h, { ...o, plain });
  // Westufer, unterste Terrasse: Häuser am Kai, in der Mitte bleibt der Platz am großen Schiff frei
  on(west, 14.9, 2.12, 1.5, 0.95, 0.58, { n: 3 });
  on(west, 16.75, 2.15, 1.3, 0.9, 0.5, { n: 3, dark: true, turn: 0.08 });
  on(west, 22.9, 2.2, 1.7, 0.95, 0.6, { n: 4 });
  if (plain) on(west, 24.9, 2.1, 1.25, 0.85, 0.42); else shell(b, put(west, 24.95, 2.12), face(west, 24.95, -0.12), 1.25, 0.9, 0.62, rng);
  // Zweite Terrasse
  on(west, 15.9, 4.08, 1.45, 0.92, 0.58, { n: 3, turn: -0.06 });
  on(west, 22.0, 4.02, 1.8, 0.95, 0.6, { n: 4, loggia: true });
  on(west, 17.75, 4.08, 1.2, 0.85, 0.48, { n: 2, dark: true });
  // Círdans Halle auf der obersten, zwei Geschosse, der hohe Turm steht am Nordende
  const [hx, hy, hz] = put(west, 19.2, 6.0), ha = face(west, 19.2);
  hall(b, [hx, hy, hz], ha, 2.7, 1.2, 0.66, { n: 6, loggia: true, roof: 0.14, plain });
  hall(b, [hx, hy, hz + 0.72], ha, 1.8, 0.86, 0.42, { n: 4, roof: 0.3, plain });
  spire(b, put(west, 13.15, 2.1), face(west, 13.15), 0.35, 1.8, { broad: true, plain });
  spire(b, put(west, 24.1, 4.3), face(west, 24.1), 0.23, 2.1, { dark: true, plain });
  climb(b, west, 0, 20.1, 0.9, plain); climb(b, west, 1, 19.8, 0.7, plain); climb(b, west, 2, 19.5, 0.6, plain);
  if (!plain) archway(b, put(west, 20.1, 1.05), face(west, 20.1), 0.95, 1.3);
  // Ostufer: Häuser zu beiden Seiten der Straße
  on(east, 15.0, 2.15, 1.6, 0.95, 0.6, { n: 4 });
  on(east, 17.0, 2.2, 1.3, 0.88, 0.5, { n: 3, dark: true, turn: 0.1 });
  on(east, 24.5, 1.95, 1.85, 0.95, 0.6, { n: 4, loggia: true });
  spire(b, put(east, 22.55, 2.0), face(east, 22.55), 0.31, 1.95, { broad: true, plain });
  climb(b, east, 0, 16.0, 0.5, plain);
  const road = ROAD.map(([x, y, w]) => [x - HAVEN[0], y - HAVEN[1], w, eastFloor(x - HAVEN[0], y - HAVEN[1]) + (plain ? 0.12 : 0.02)]), rows = road.slice(1).map((c, i) => [road[i], c]);
  for (const [p, q] of rows) for (const [j, k] of plain ? [[-1, 1]] : [[-1, 0], [0, 1]]) slab(b, [[p[0], p[1] + j * p[2], p[3]], [q[0], q[1] + j * q[2], q[3]], [q[0], q[1] + k * q[2], q[3]], [p[0], p[1] + k * p[2], p[3]]], rng, 0.35);
  if (!plain) for (const k of [-1, 1]) { const [x, y] = [2753.2 - HAVEN[0], 1042.6 - HAVEN[1] + k * 0.85]; b.box([x, y, -0.1], 0, 0.28, 0.28, 1.0, { stuff: HOUSE, edge: EDGE.SIDES }).box([x, y, 0.9], 0, 0.38, 0.38, 0.08, { stuff: HOUSE, edge: EDGE.ALL }).loft([ring(6, 0.15, 0.98, { cx: x, cy: y }), ring(6, 0.02, 1.3, { cx: x, cy: y })], { stuff: TILE, edge: EDGE.NONE }); }
  slipway(b, plain);
  for (const l of LIGHTS) { const { tip, a } = mole(b, l.bank, l.s, l.long, l.wide, plain); spire(b, tip, a + Math.PI, l.r, l.high, { lamp: true, plain }); }
  waterStairs(b, WEST, 18.0, 16.7, plain); waterStairs(b, WEST, 22.9, 21.7, plain); waterStairs(b, EAST, 20.0, 18.8, plain);
  if (plain) return b;
  for (const [bank, list] of [[WEST, [17.9, 19.4, 20.9]], [EAST, [21.2, 22.8]]]) for (const s of list) { const [x, y] = bank.at(s, FACE + 0.3); b.loft([ring(6, 0.055, QUAY, { cx: x, cy: y }), ring(6, 0.045, QUAY + 0.12, { cx: x, cy: y }), ring(6, 0.07, QUAY + 0.16, { cx: x, cy: y })], { stuff: HOUSE, edge: EDGE.NONE }).cap(ring(6, 0.07, QUAY + 0.16, { cx: x, cy: y }), HOUSE); }
  for (const [bank, s] of [[WEST, 12.1], [WEST, 27.2], [EAST, 13.2], [EAST, 27.3]]) for (let i = 0; i < 3; i++) boulder(b, bank.at(s + (rng() - 0.5) * 0.9, FACE - 0.15 + rng() * 0.3, WATER + 0.05), 0.13 + rng() * 0.14, rng, PAVE); // Steine, wo der Kai aufhört
  return b;
}

/** Alter Laubbaum mit breiter Krone, weich beleuchtet. */
function crown(b, [x, y, z], high, rng, plain) {
  const n = plain ? 5 : 6, puff = (px, py, pz, r) => { const rot = rng() * 6.283, bump = Array.from({ length: n }, () => 0.88 + rng() * 0.24); mesh(b, [[0.3, -0.75], [0.95, -0.25], [0.86, 0.4], [0.05, 0.85]].map(([k, h]) => { const q = ring(n, r * k, pz + h * r, { cx: px, cy: py, rot }).map(([a, c, w], i) => [px + (a - px) * bump[i], py + (c - py) * bump[i], w]); return [...q, q[0]]; }), () => GRASS, [px, py, pz]); };
  b.loft([ring(4, high * 0.055, z - 0.1, { cx: x, cy: y }), ring(4, high * 0.035, z + high * 0.5, { cx: x, cy: y })], { stuff: STUFF.DARK, edge: EDGE.NONE });
  puff(x, y, z + high * 0.66, high * 0.36);
  if (!plain) for (const k of [0, 1]) { const a = k * 2.9 + rng() * 2; puff(x + Math.cos(a) * high * 0.24, y + Math.sin(a) * high * 0.24, z + high * (0.5 + rng() * 0.12), high * 0.24); }
}
/** Alte Bäume zwischen den Häusern, Efeu an den leeren. */
export function buildHavenTrees(plain = false) {
  const b = new Solid(), rng = dice(77), { west, east } = TOWN;
  const grow = (town, list) => { for (const [s, d, h] of list) crown(b, town.bank.at(s, d, floorAt(town, s, d) - 0.03), h, rng, plain); };
  grow(west, [[13.2, 3.7, 1.05], [15.85, 2.75, 0.8], [21.6, 2.6, 0.85], [26.1, 2.3, 1.1], [14.7, 5.3, 1.2], [16.9, 4.5, 0.85], [23.4, 3.6, 0.9], [16.6, 6.2, 1.15], [21.6, 6.2, 1.2], [14.2, 7.0, 1.05], [19.4, 7.9, 1.05], [24.6, 5.7, 1.15], [12.3, 5.4, 0.9], [26.3, 4.7, 1.0]]);
  grow(east, [[13.7, 2.6, 1.05], [16.0, 3.1, 0.9], [23.1, 3.0, 0.85], [26.0, 2.3, 1.1], [24.6, 3.5, 1.05], [27.2, 1.8, 0.9], [16.3, 4.9, 1.1]]);
  if (plain) return b;
  const ivy = (town, s, d, turn, u, v, wide, high) => { // Ranken an einer Wand, unten breit, oben ausgefranst
    const at = frameAt(town.bank.at(s, d, floorAt(town, s, d)), town.bank.out(s) + turn), n = 6;
    for (let i = 0; i < n; i++) { const x = u + (i / (n - 1) - 0.5) * wide, h = high * (0.5 + rng() * 0.5), w = (wide / n) * 0.8; b.quad(at(x - w, v, 0), at(x + w, v, 0), at(x + w * 0.5, v, h), at(x - w * 0.5, v, h * 0.92), GRASS, EDGE.NONE); }
  };
  const HALF = Math.PI / 2;
  ivy(west, 16.75, 2.15, 0.08, -0.42, 0.475, 0.4, 0.56); ivy(west, 16.75, 2.15, 0.08 + HALF, 0, 0.675, 0.6, 0.5); ivy(west, 16.75, 2.15, 0.08 - HALF, 0.1, 0.675, 0.5, 0.54); ivy(west, 24.95, 2.12, -0.12, 0.4, 0.475, 0.4, 0.3); ivy(west, 24.95, 2.12, -0.12 + Math.PI, 0.1, 0.475, 0.7, 0.6);
  ivy(west, 17.75, 4.08, 0, 0.42, 0.45, 0.3, 0.5); ivy(east, 17.0, 2.2, 0.1, 0.44, 0.465, 0.34, 0.56); ivy(east, 17.0, 2.2, 0.1 + Math.PI, 0, 0.465, 0.8, 0.5); ivy(west, 24.1, 4.3, 0.5, 0, 0.255, 0.22, 1.1);
  for (const [town, k, s, w] of [[west, 0, 17.4, 0.8], [west, 0, 25.4, 0.9], [west, 1, 16.6, 0.9], [west, 1, 23.0, 0.7], [west, 2, 17.6, 0.8], [east, 0, 17.9, 0.6]]) { const [e, up] = town.walls[k](s), z = floorAt(town, s, e - 0.01), at = frameAt(town.bank.at(s, e - 0.05, z), town.bank.out(s)); for (let i = 0; i < 6; i++) { const x = (i / 5 - 0.5) * w; b.quad(at(x - 0.08, 0, up * (0.1 + rng() * 0.6)), at(x + 0.08, 0, up * (0.1 + rng() * 0.6)), at(x + 0.09, 0, up + 0.07), at(x - 0.09, 0, up + 0.07), GRASS, EDGE.NONE); } }
  return b;
}

/**
 * Elbenschiff mit Schwanenbug. put(u nach vorn, v zur Seite, Höhe über dem Wasser). long: Länge, sail: gesetzt oder am Baum gerafft,
 * bare: noch im Bau, über den ersten Planken stehen nur die Spanten.
 */
function elfShip(b, put, long, { sail = false, bare = false, plain = false } = {}) {
  const L = long / 2, wide = long * 0.135, N = plain ? 8 : 12, half = (u) => wide * Math.max(0.03, 1 - Math.abs(u) ** 2.3) ** 0.8, rail = (u) => long * (0.115 + 0.05 * u * u + 0.10 * Math.max(0, u) ** 4), keel = (u) => -long * 0.085 * (1 - Math.abs(u) ** 3) ;
  const P = bare ? [[0.05, 0], [0.6, 0.22], [0.9, 0.55]] : [[0.05, 0], [0.6, 0.22], [0.9, 0.55], [1, 0.8], [1.02, 1]], skin = (u, k, [w, t]) => put(u * L, k * half(u) * w, keel(u) + (rail(u) - keel(u)) * t), us = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N), mid = put(0, 0, long * 0.06);
  for (const k of [-1, 1]) {
    mesh(b, us.map((u) => P.map((q) => skin(u, k, q))), (i, j) => (!bare && j === 3 ? TILE : HOUSE), mid); // blaugrauer Streifen unter der Reling
    if (!bare) for (let i = 0; i < N; i++) b.quad(skin(us[i], k, [1.02, 1]), skin(us[i + 1], k, [1.02, 1]), skin(us[i + 1], k, [0.8, 1]), skin(us[i], k, [0.8, 1]), HOUSE, EDGE.NONE).quad(skin(us[i], k, [0.8, 1]), skin(us[i + 1], k, [0.8, 1]), skin(us[i + 1], k, [0.8, 0.66]), skin(us[i], k, [0.8, 0.66]), WOOD, EDGE.NONE);
  }
  if (!bare) for (let i = 0; i < N; i++) b.quad(skin(us[i], -1, [0.82, 0.68]), skin(us[i + 1], -1, [0.82, 0.68]), skin(us[i + 1], 1, [0.82, 0.68]), skin(us[i], 1, [0.82, 0.68]), WOOD, EDGE.NONE);
  const post = (list) => { // Bug und Heck: geschwungenes Holz, wird nach oben schmal
    const rings = list.map(([u, z, t]) => [[-t, 0], [0, -t * 0.7], [t, 0], [0, t * 0.7]].map(([p, q]) => put(u * L + p * long, q * long, z * long)));
    b.loft(rings, { stuff: HOUSE, edge: EDGE.NONE });
  };
  const neck = [[0.84, 0.0, 0.024], [1.0, 0.15, 0.03], [1.1, 0.28, 0.027], [1.14, 0.39, 0.022], [1.1, 0.48, 0.019], [1.01, 0.505, 0.021], [0.94, 0.47, 0.025]];
  post(bare ? neck.slice(0, 5) : neck);
  if (!bare) { const [q, tip] = [[0.93, 0.475], [0.82, 0.41]]; b.beam(put(q[0] * L, 0, q[1] * long), put(tip[0] * L, 0, tip[1] * long), long * 0.014, long * 0.014, WOOD); }
  post([[-0.86, 0.0, 0.02], [-1.0, 0.13, 0.021], [-1.07, 0.22, 0.017], [-1.05, 0.29, 0.012], [-0.99, 0.305, 0.008]]);
  if (bare) {
    for (let i = 0; i < 11; i++) { const u = -0.8 + i * 0.16; for (const k of [-1, 1]) { const r = [[0.82, 0.4], [0.97, 0.7], [1.0, 1.02]].map((q) => skin(u, k, q)); b.beam(r[0], r[1], 0.05, 0.05, WOOD).beam(r[1], r[2], 0.05, 0.05, WOOD); } }
    return;
  }
  const mast = long * 0.92, m = 0.06 * L, pole = (r, z) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => put(m + p, q, z)); // Mast und Rah
  b.loft([pole(long * 0.012, 0.02), pole(long * 0.006, mast)], { stuff: WOOD, edge: EDGE.NONE });
  const yard = mast * 0.88, half2 = wide * 1.75, foot = long * 0.24;
  const lay = sail ? -0.5 : 0; // die Rah steht schräg zum Schiff, so sieht man das Segel aus jeder Richtung
  b.beam(put(m + half2 * 1.08 * Math.sin(lay), -half2 * 1.08 * Math.cos(lay), yard), put(m - half2 * 1.08 * Math.sin(lay), half2 * 1.08 * Math.cos(lay), yard), long * 0.012, long * 0.012, WOOD);
  if (!sail) { b.loft([-1, -0.5, 0, 0.5, 1].map((k) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([p, q]) => put(m + 0.03 + p * long * 0.016, k * half2, yard - long * 0.022 + q * long * (0.018 + 0.006 * (1 - k * k))))), { stuff: PAVE, edge: EDGE.NONE }); return; }
  const [tc, ts] = [Math.cos(lay), Math.sin(lay)], S = plain ? 3 : 7, V = plain ? 2 : 6, cloth = (i, j) => { const t = i / S, k = (j / V) * 2 - 1, bag = Math.sin(Math.PI * (0.12 + 0.8 * t)) * (1 - 0.55 * k * k); const p = 0.045 + long * 0.1 * bag, q = k * half2 * (0.84 + 0.16 * t); return put(m + p * tc - q * ts, p * ts + q * tc, foot + (1 - bag) * 0.02 + (yard - foot) * t + 0.03 * k * k * (1 - t)); };
  mesh(b, Array.from({ length: S + 1 }, (_, i) => Array.from({ length: V + 1 }, (_, j) => cloth(i, j))), () => PAVE, put(-6 * long, 0, long * 0.5));
  if (!plain) for (const [u, v] of [[0.9, 0], [-0.88, 0], [-0.3, 0.9], [-0.3, -0.9]]) b.beam(put(u * L, v * wide, rail(u)), put(m, 0, mast * 0.96), 0.012, 0.012, WOOD); // Taue
}

export function buildHavenShips(plain = false) {
  const b = new Solid(), rng = dice(9);
  const afloat = (bank, s, off, turn, long, o) => { const a = bank.out(s) + turn, [x, y] = bank.at(s, off), c = Math.cos(a), k = Math.sin(a); elfShip(b, (u, v, z) => [x + c * u - k * v, y + k * u + c * v, WATER + z], long, { ...o, plain }); };
  afloat(WEST, 20.0, -1.0, Math.PI / 2, 2.4, { sail: true });
  if (!plain) { afloat(EAST, 22.3, -0.85, -Math.PI / 2 - 0.03, 1.55, {}); afloat(WEST, 24.1, -0.8, Math.PI / 2 + 0.05, 1.15, {}); }
  if (plain) return b;
  const at = slipAt, level = slipLevel; // auf der Helling ein Rumpf im Bau
  for (let v = -1.2; v < 1.4; v += 0.42) b.beam(at(-0.46, v, level(v)), at(0.46, v, level(v)), 0.1, 0.1, WOOD);
  elfShip(b, (u, v, z) => at(v, 0.1 - u, level(0.1 - u) + 0.26 + z), 2.0, { bare: true });
  for (const v of [-0.7, 0, 0.7]) for (const k of [-1, 1]) b.beam(at(k * 0.52, v, level(v) + 0.02), at(k * 0.27, v, level(v) + 0.36), 0.045, 0.045, WOOD); // Stützen
  for (let i = 0; i < 5; i++) b.beam(at(-1.0 - (i % 3) * 0.13, -0.9, 0.02 + (i > 2 ? 0.1 : 0)), at(-1.0 - (i % 3) * 0.13, 0.1 - rng() * 0.2, 0.02 + (i > 2 ? 0.1 : 0)), 0.1, 0.1, WOOD); // Bauholz
  return b;
}

/** Die Lampen der beiden Türme an der Einfahrt, ein eigener Körper: nachts leuchtet er silbern. */
export function buildHavenLight(plain = false) {
  const b = new Solid();
  for (const l of LIGHTS) {
    const [x, y] = frameAt(l.bank.at(l.s, FACE + 0.2), l.bank.out(l.s))(0, l.long), z = QUAY + 0.1 + l.high - 0.68, at = (k, h) => ring(plain ? 6 : 8, l.r * k, z + h, { cx: x, cy: y });
    b.loft([at(0.5, 0), at(0.74, 0.08), at(0.74, 0.5), at(0.4, 0.62)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(at(0.4, 0.62), STUFF.STONE);
  }
  return b;
}
