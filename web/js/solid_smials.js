/**
 * Die Dörfer und Höfe des Auenlands als Körper (solid_smials.js), aus den Bauteilen von Hobbingen: grüne Hügel mit runden Türen,
 * niedrige Steinhäuser unter Stroh, Gärten, Obstbäume. Jeder Ort hat einen eigenen Grundriss und etwas, das nur dort steht.
 * Maße in Daten-Pixeln um site.at, das Land liegt auf Höhe 0, y zeigt nach Süden. Winkel: 0 Osten, PI / 2 Süden.
 * WALL ist Putz, STONE Feldstein, ROCK Holz und Erde, ROOF Stroh und Heu, GREEN Gras und Laub.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, mound, opening, rubble } from "./solid_parts.js";
import { hedgerow, hobbitHole, orchardTree, shireHouse, stoneWall } from "./solid_auenland.js";
import { shed, woodpile } from "./solid_bree.js";
import { well } from "./solid_breeland.js";

const S = Math.PI / 2, W = Math.PI, N = -Math.PI / 2, O = 0;

/**
 * Der grüne Buckel über einer Höhle: vorn glatt abgeschnitten, damit Tür und Fenster frei bleiben, dahinter eine runde Kuppe, die in den
 * Boden oder in den Hang läuft. at kommt von frameAt, v zeigt nach vorn.
 */
function smial(b, at, wide, high, deep, plain) {
  const n = plain ? 7 : 12, rows = (plain ? [0, 0.4, 1] : [0, 0.14, 0.34, 0.56, 0.78, 1]).map((t) => { const s = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.25) / 0.77) ** 2)); return { v: -0.16 - deep * t, w: wide * (0.545 + 0.1 * Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5)) * (0.25 + 0.75 * s), h: high * (0.9 + 0.24 * Math.sin(Math.min(1, t * 3) * Math.PI * 0.5)) * s, t }; });
  const spot = (r, i) => { const a = Math.PI * (i / n), u = Math.cos(a) * r.w, z = Math.sin(a) * r.h - 0.08, p = at(u, r.v, z), q = at(u + Math.cos(a) / r.w, r.v - Math.max(-0.2, (r.t - 0.3) * 1.6) / deep, z), g = [q[0] - p[0], q[1] - p[1], Math.sin(a) / Math.max(0.2, r.h) + 0.25], l = Math.hypot(...g); return { p, n: g.map((c) => c / l) }; };
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) {
    const q = [spot(rows[k], i), spot(rows[k], i + 1), spot(rows[k + 1], i + 1), spot(rows[k + 1], i)], first = b.data.length;
    b.quad(...q.map((c) => c.p), STUFF.GREEN, EDGE.NONE);
    if (b.data.length > first) [0, 1, 2, 0, 2, 3].forEach((c, o) => { for (let m = 0; m < 3; m++) b.data[first + o * STRIDE + 3 + m] = q[c].n[m]; });
  }
}

/** Ecken abschneiden, damit Wege Bögen machen. */
const bend = (line) => { let l = line; for (let k = 0; k < 2; k++) l = [l[0], ...l.slice(1).flatMap(([x, y], i) => { const [a, c] = l[i]; return [[a + (x - a) * 0.25, c + (y - c) * 0.25], [a + (x - a) * 0.75, c + (y - c) * 0.75]]; }), l.at(-1)]; return l; };

/** Getretener Weg, läuft an den Enden schmal aus. */
export function lane(b, points, wide = 0.2) {
  const line = bend(points);
  const side = line.map(([x, y], i) => {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = (i === 0 || i === line.length - 1 ? 0.2 : 0.5) * wide;
    return [[x + ((q[1] - p[1]) / l) * w, y - ((q[0] - p[0]) / l) * w, 0.018], [x - ((q[1] - p[1]) / l) * w, y + ((q[0] - p[0]) / l) * w, 0.018]];
  });
  for (let i = 0; i + 1 < side.length; i++) b.quad(side[i][0], side[i][1], side[i + 1][1], side[i + 1][0], STUFF.ROCK, EDGE.NONE);
}

/** Garten: dunkle Erde mit Beetreihen, ringsum eine Hecke. */
function garden(b, [x, y], a, wide, deep, plain) {
  rows(b, [x, y], a, wide, deep, plain);
  const at = frameAt([x, y, 0], a), w = wide / 2 + 0.05, d = deep / 2 + 0.05;
  hedgerow(land, [at(-w, -d), at(w, -d), at(w, d), at(-w, d), at(-w, -d)], { high: 0.12, thick: 0.08, plain });
}

/** Heuhaufen: runder Schober mit Spitze. */
export function rick(b, [x, y], r, plain) {
  const n = plain ? 6 : 9, at = (k, z) => ring(n, r * k, z, { cx: x, cy: y });
  b.loft([at(0.9, -0.05), at(1.05, r * 0.7), at(0.85, r * 1.2), at(0.1, r * 1.9)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
}

/** Scheune: langes Haus aus Holz mit großem Tor. open: seitlich offen auf Pfosten, zum Trocknen von Pfeifenkraut. */
export function barn(b, [x, y], a, wide, deep, { open = false, plain = false } = {}) {
  if (!open) { house(b, [x, y, 0], a, wide, deep, 0.42, { wall: STUFF.ROCK, roof: 0.44, chimney: false, windows: 0, door: false, plain }); if (!plain) opening(b, frameAt([x, y, 0.06], a), 0, deep / 2, 0, 0.34, 0.34); return; }
  const at = frameAt([x, y, 0], a), n = Math.max(2, Math.round(wide / 0.5));
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) b.beam(at((i / n - 0.5) * wide, (s * deep) / 2, -0.1), at((i / n - 0.5) * wide, (s * deep) / 2, 0.4), 0.05, 0.05, STUFF.ROCK);
  for (const s of [-1, 1]) b.quad(at(-wide / 2 - 0.08, s * (deep / 2 + 0.1), 0.36), at(wide / 2 + 0.08, s * (deep / 2 + 0.1), 0.36), at(wide / 2 + 0.08, 0, 0.74), at(-wide / 2 - 0.08, 0, 0.74), STUFF.ROOF, plain ? EDGE.NONE : EDGE.ALL);
  if (!plain) for (let k = 0; k < 2; k++) for (let i = 0; i < n * 3; i++) { const u = ((i + 0.5) / (n * 3) - 0.5) * wide * 0.94, v = (k - 0.5) * deep * 0.5; b.quad(at(u - 0.05, v, 0.12), at(u + 0.05, v, 0.12), at(u + 0.05, v, 0.38), at(u - 0.05, v, 0.38), i % 3 ? STUFF.GREEN : STUFF.ROOF, EDGE.NONE); }
}

/** Äcker, Beete und Hecken kommen in einen eigenen Körper: Er läuft am Boden nicht ins Gras aus wie die Hügel, sonst verschwänden die niedrigen Reihen. */
let land = new Solid();

/** Acker mit niedrigen Reihen. */
function rows(_, [x, y], a, wide, deep, plain, stuff = STUFF.GREEN) {
  const b = land, at = frameAt([x, y, 0], a), n = Math.max(3, Math.round(deep / (plain ? 0.44 : 0.27)));
  b.quad(at(-wide / 2, -deep / 2, 0.012), at(wide / 2, -deep / 2, 0.012), at(wide / 2, deep / 2, 0.012), at(-wide / 2, deep / 2, 0.012), STUFF.ROCK, EDGE.NONE);
  for (let i = 0; i < n; i++) b.box(at(0, ((i + 0.5) / n - 0.5) * deep, -0.02), a, wide * 0.95, (deep / n) * 0.62, 0.13, { stuff, edge: EDGE.NONE });
}

/**
 * Baut ein Dorf aus einem Plan. hills: [x, y, rx, ry, Höhe]. holes: [x, y, Winkel, Breite, Fenster], sie sitzen auf der Höhe des Hügels.
 * houses: [x, y, Winkel, Breite]. gardens: [x, y, Winkel, Breite, Tiefe]. trees: [x, y, Höhe]. lanes: Linien. extra(b, plain, rng).
 */
function village({ seed, hills = [], holes = [], houses = [], gardens = [], trees = [], lanes = [], walls = [], hedges = [], wells = [], extra }, plain) {
  const b = new Solid(), rng = dice(seed);
  land = new Solid();
  const tops = hills.map(([x, y, rx, ry, h]) => mound(b, [x, y, 0], rx, ry, h, { plain })), high = (x, y) => Math.max(0, ...tops.map((q) => q(x, y)));
  for (const l of lanes) lane(b, l);
  for (const [x, y, a, w, n] of holes) {
    const z = high(x, y); // die Schwelle liegt auf dem Hang, davor fällt er ab
    const lift = z > 0.1 ? 0.06 : 0, tall = Math.min(1.0, w * 0.54);
    smial(b, frameAt([x, y, z + lift], a), w * 1.08, tall, w * 0.85, plain);
    hobbitHole(b, [x, y, z + lift], a, { hasMound: false, wide: w * 1.08, high: tall, doorSize: Math.min(0.44, 0.3 + w * 0.05), windows: n, garden: z < 0.12, hedge: rng() < 0.5, gate: rng() < 0.4, plain, rng });
  }
  for (const [x, y, a, w] of houses) shireHouse(b, [x, y, high(x, y)], a, w * 1.12, w * 0.68, 0.28 + w * 0.09, { plain });
  for (const g of gardens) garden(b, g, g[2], g[3], g[4], plain);
  for (const l of walls) stoneWall(b, l, { plain });
  for (const l of hedges) hedgerow(land, l, { high: 0.24, thick: 0.16 });
  for (const [x, y] of wells) well(b, [x, y, 0], 0.4, { plain });
  for (const [x, y, h] of trees) orchardTree(b, [x, y, high(x, y) - 0.04], h * 1.5, rng, { plain });
  extra?.(b, plain, rng, high);
  return b;
}

const PLANS = {
  /** Michelbinge: der Hauptort auf den Weißen Höhen. Das Stadtloch, darüber eine zweite Reihe, das Mathomhaus am Markt mit dem Baum der freien Messe. */
  MichelDelving: { seed: 1402, hills: [[-2.0, -2.7, 4.6, 2.2, 1.9], [-5.0, -1.6, 2.0, 1.5, 1.0]],
    holes: [[-4.9, -0.6, S, 1.4, 2], [-3.1, -0.8, S, 1.4, 2], [-1.0, -0.65, S, 2.6, 4], [1.0, -1.25, S, 1.2, 2], [-3.6, -1.9, S, 1.2, 2], [-2.0, -1.95, S, 1.2, 2], [-0.4, -1.95, S, 1.2, 1], [2.3, -2.9, O + 0.3, 1.2, 1]],
    houses: [[-4.2, 1.7, O, 1.9], [2.0, 1.3, W, 0.86], [2.2, 2.7, W, 0.8], [-1.9, 3.7, N, 0.86], [-0.2, 3.9, N, 0.8], [4.1, 0.6, S, 0.8], [3.9, 3.2, W, 0.72], [-4.6, 3.8, O, 0.76]],
    gardens: [[4.2, 1.7, 0.1, 1.0, 0.7], [-3.0, 4.7, 0.1, 1.1, 0.6]], lanes: [[[0.2, 0.1], [-0.4, 1.0], [-0.6, 2.2], [-1.0, 3.1]], [[-5.2, 0.6], [-2.8, 0.7], [-0.4, 0.6], [1.4, 0.4]]], wells: [[0.7, 2.4]],
    trees: [[-0.8, 1.7, 0.95], [1.1, 3.6, 0.6], [4.9, 2.6, 0.6], [-5.6, 2.6, 0.62], [3.2, -1.9, 0.6], [-6.0, 0.4, 0.55]] },
  /** Tuckbühl: die Groß-Smials der Tuks, ein ganzer Hügel voller Türen auf allen Seiten. */
  Tuckborough: { seed: 1408, hills: [[0.3, -2.4, 4.7, 2.7, 2.3], [-3.6, -1.2, 2.2, 1.5, 0.9]],
    holes: [[-3.6, -0.2, S, 1.4, 2], [-1.5, -0.45, S, 1.5, 2], [0.7, -0.25, S, 2.8, 4], [3.0, -0.75, S + 0.2 - 0.4, 1.4, 2], [-0.9, -1.5, S, 1.2, 2], [0.7, -1.45, S, 1.2, 2], [2.2, -1.65, S, 1.1, 1], [0.0, -2.2, S, 1.0, 1], [1.4, -2.25, S, 1.0, 1], [4.4, -2.3, O, 1.4, 2], [-3.4, -3.2, W, 1.3, 2], [0.6, -4.6, N, 1.4, 2]],
    houses: [[-2.6, 2.3, 0.4, 0.86], [-1.0, 3.8, N + 0.2, 0.8], [4.6, 1.5, W, 0.82], [1.6, 4.3, N, 0.74], [-4.6, 2.0, O, 0.72]],
    gardens: [[-3.7, 3.4, 0.2, 1.2, 0.8], [5.0, 2.8, 0.1, 0.9, 0.8]], wells: [[-0.6, 1.5]], trees: [[-5.4, 0.7, 0.66], [4.3, -0.1, 0.6], [0.2, 5.0, 0.6], [-2.0, 4.6, 0.55], [5.4, -3.6, 0.7], [2.9, 1.2, 0.5]] },
  /** Bockenburg: das Brandyschloss im Bockberg am Ostufer, drei große Türen nach Westen und Süden, viele Fenster übereinander. */
  Bucklebury: { seed: 1409, hills: [[1.4, -1.9, 4.3, 3.0, 2.5]],
    holes: [[-1.5, 0.05, S + 0.35, 1.7, 3], [1.1, 0.75, S, 2.7, 4], [3.7, 0.1, S - 0.35, 1.7, 3], [-0.3, -0.75, S, 1.2, 2], [1.2, -0.7, S, 1.2, 2], [2.7, -0.8, S, 1.2, 2], [0.4, -1.55, S, 1.0, 1], [1.9, -1.55, S, 1.0, 1], [-2.0, -2.0, W, 1.5, 2], [4.9, -2.2, O, 1.4, 2]],
    houses: [[-1.8, 2.9, S, 0.86], [0.4, 3.5, N, 0.82], [2.4, 3.0, N, 0.86], [4.5, 2.3, W, 0.8], [-1.6, 4.7, N, 0.76]],
    gardens: [[3.9, 3.9, 0.1, 1.2, 0.8], [0.6, 4.6, 0, 1.0, 0.7]], lanes: [[[-2.6, 2.1], [-0.6, 2.0], [1.6, 2.1], [3.6, 1.8]], [[1.1, 1.3], [1.2, 2.1], [1.4, 3.2]]], trees: [[-2.3, 1.4, 0.6], [5.6, 0.9, 0.66], [-2.7, 3.7, 0.55], [5.4, 3.3, 0.6], [2.2, 4.4, 0.55], [-2.3, -3.8, 0.7]] },
  /** Wasserau: eine Straße mit Häusern beiderseits, Höhlen in der Böschung dahinter. */
  Bywater: { seed: 1419, hills: [[-2.6, -2.1, 3.4, 1.7, 1.2]],
    holes: [[-4.3, -0.95, S, 1.3, 2], [-2.6, -0.8, S, 1.6, 2], [-0.8, -1.2, S, 1.3, 2]],
    houses: [[1.4, -1.5, S, 0.86], [2.9, -1.0, S, 0.9], [4.4, -0.3, S, 0.8], [1.0, 1.7, N, 0.9], [2.6, 2.0, N, 0.82], [4.1, 2.5, N, 0.8], [-1.0, 1.9, N, 0.84], [-2.8, 2.2, N, 0.78]],
    gardens: [[1.0, 2.8, 0, 1.0, 0.7], [-1.9, 3.3, 0.1, 1.1, 0.7], [3.2, 3.4, 0.2, 1.0, 0.7]], lanes: [[[-4.8, 0.7], [-2.4, 0.5], [0, 0.4], [2.4, 0.5], [5.0, 1.1]]], trees: [[5.4, 0.1, 0.6], [0.2, -2.6, 0.62], [-4.2, 3.1, 0.6], [-0.2, 3.6, 0.55], [5.2, 3.6, 0.6], [2.2, -2.5, 0.55]] },
  /** Wegscheid: Häuser um eine Kreuzung mit Wegweiser. */
  Waymeet: { seed: 1411, hills: [[-2.7, -2.5, 2.7, 1.6, 1.1]], holes: [[-3.5, -1.35, S, 1.4, 2], [-1.7, -1.4, S, 1.3, 2]],
    houses: [[1.4, -1.5, S + 0.5, 0.9], [3.2, -0.9, S, 0.8], [1.5, 1.7, N - 0.4, 0.92], [-1.6, 1.7, N + 0.4, 0.86], [3.4, 1.8, N, 0.76], [-3.5, 1.5, N, 0.8]],
    gardens: [[1.9, 3.0, 0.1, 1.2, 0.7], [-2.7, 2.9, 0, 1.0, 0.7]], lanes: [[[-4.9, 0.4], [-2.4, 0.1], [0, 0], [2.4, 0.2], [4.8, 0.5]], [[0.3, -2.0], [0.1, -1.0], [0, 0], [-0.2, 1.8], [0.1, 3.8]]], trees: [[4.6, -1.9, 0.62], [-4.7, 2.7, 0.6], [0.9, -3.1, 0.6], [4.4, 3.1, 0.55]],
    extra: (b) => { b.beam([0.55, -0.45, -0.1], [0.55, -0.45, 0.62], 0.05, 0.05, STUFF.ROCK); for (const [a, z] of [[0.1, 0.56], [1.7, 0.46], [3.2, 0.52]]) b.beam([0.55, -0.45, z], [0.55 + Math.cos(a) * 0.3, -0.45 + Math.sin(a) * 0.3, z], 0.03, 0.08, STUFF.ROCK); } },
  /** Budgefurt: das Budge-Loch der Bolgers, sonst Höfe zwischen Hecken. */
  Budgeford: { seed: 1412, hills: [[-2.0, -2.2, 3.5, 1.8, 1.3]], holes: [[-3.8, -1.05, S, 1.3, 2], [-2.0, -0.8, S, 2.1, 4], [-0.2, -1.2, S, 1.2, 1]],
    houses: [[2.4, -1.5, S + 0.4, 0.9], [3.7, 0.5, W, 0.82], [1.5, 2.0, N, 0.9], [-2.3, 2.3, N, 0.84]], gardens: [[2.9, 2.2, 0, 1.2, 0.9], [-3.8, 2.3, 0, 1.0, 0.8]], lanes: [[[-4.2, 0.6], [-1.8, 0.5], [0.8, 0.6], [3.0, 0.9]]], wells: [[0.5, -0.2]],
    hedges: [[[-5.2, 3.6], [-2.2, 3.7], [0.6, 3.5]], [[4.8, -2.3], [5.0, 0.2], [4.8, 2.6]]], trees: [[1.0, -2.9, 0.6], [4.1, 3.3, 0.6], [-0.4, 3.0, 0.55], [-5.2, 0.7, 0.6], [0.3, 3.0, 0.5]] },
  /** Dachsbauten: am Hang übereinander gegraben, unten der alte Steinbruch. */
  Brockenborings: { seed: 1413, hills: [[1.0, -2.2, 4.2, 2.3, 1.9]], holes: [[-1.7, -0.95, S + 0.2, 1.3, 2], [0.1, -0.35, S, 1.5, 2], [2.0, -0.3, S, 1.5, 2], [3.8, -0.9, S - 0.3, 1.3, 2], [0.4, -1.4, S, 1.1, 1], [1.8, -1.4, S, 1.1, 2], [1.0, -2.1, S, 1.0, 1]],
    houses: [[-1.4, 2.0, N, 0.82], [0.6, 2.5, N, 0.78]], gardens: [[-2.6, 2.8, 0, 1.0, 0.8], [0.7, 3.6, 0.1, 1.0, 0.7]], lanes: [[[-3.4, 0.6], [-1.0, 0.8], [1.4, 0.9], [4.2, 0.8]]], trees: [[-3.4, 1.4, 0.6], [2.2, 2.0, 0.5], [-1.0, 3.6, 0.6], [5.3, -2.0, 0.66]],
    extra: (b, plain, rng) => { rubble(b, [3.7, 2.2, 0], 0.9, plain ? 6 : 16, rng, { size: 0.24 }); for (const [x, y, s] of [[3.4, 1.7, 0.5], [4.1, 1.9, 0.42], [4.4, 2.6, 0.36]]) b.box([x, y, -0.1], rng() * 3, s, s * 0.7, s * 0.8, { stuff: STUFF.STONE, edge: EDGE.SIDES }); } },
  /** Nadelhohl: zu beiden Seiten des Bachs, der aus dem Binsenholz kommt, ein Steg dazwischen. */
  Needlehole: { seed: 1414, hills: [[-2.5, -0.5, 2.7, 1.6, 1.2]], holes: [[-3.7, 0.4, S, 1.3, 2], [-2.0, 0.75, S, 1.5, 2], [-0.35, -0.1, 0.5, 1.1, 1]], houses: [[-1.1, 3.0, N, 0.84], [-3.3, 3.2, N, 0.78], [3.7, -1.6, W, 0.82], [4.5, 0.2, W, 0.74]], gardens: [[0.4, 3.3, 0, 1.0, 0.8], [4.4, -2.8, 0.1, 1.0, 0.7]],
    lanes: [[[-4.6, 1.9], [-2.4, 2.0], [0, 1.9], [1.4, 1.5]]], trees: [[-4.9, 1.0, 0.62], [2.9, -3.0, 0.62], [1.4, 3.9, 0.55], [-2.2, 4.3, 0.6], [5.4, -1.2, 0.6]] },
  /** Niemandsflasche: ein Weiler abseits der Wege unter alten Bäumen. */
  Nobottle: { seed: 1415, hills: [[-0.6, -1.8, 3.4, 1.9, 1.4]], holes: [[-2.3, -0.7, S + 0.2, 1.4, 2], [-0.4, -0.4, S, 1.6, 2], [1.5, -0.9, S - 0.2, 1.3, 2]], houses: [[2.6, 1.6, W, 0.84], [-2.4, 2.0, N + 0.3, 0.78]], gardens: [[0.2, 2.3, 0.1, 1.3, 0.8], [-3.7, 1.8, 0.3, 0.9, 0.7]],
    lanes: [[[-3.6, 0.7], [-1.2, 1.0], [1.4, 0.9], [3.6, 0.5]]], trees: [[3.4, -1.8, 0.85], [-4.0, -1.8, 0.8], [3.7, 2.7, 0.6], [-1.0, 3.4, 0.62], [1.7, 3.2, 0.6], [-3.6, 3.2, 0.55]] },
  /** Haferbarton: der große Haferhof mit Scheunen, Schobern und Feldern. */
  Oatbarton: { seed: 1416, hills: [[3.7, 0.6, 1.9, 1.3, 1.0]], holes: [[3.7, 1.4, S, 1.5, 2]], houses: [[-1.6, -1.0, S, 0.9], [0.5, 2.9, N, 0.84], [-4.3, 1.0, O, 0.78]], lanes: [[[-0.6, 0.8], [1.4, 1.6], [3.4, 2.2]], [[-0.6, 0.8], [-1.6, 0], [-2.6, -0.6]]], trees: [[-0.4, -2.0, 0.6], [5.3, 1.6, 0.6], [1.7, 3.6, 0.55], [-5.2, 0.2, 0.6]],
    extra: (b, plain) => { barn(b, [-3.0, -2.0], S, 1.7, 0.8, { plain }); barn(b, [-4.6, -1.2], O, 1.3, 0.7, { plain }); for (const [x, y, r] of [[-3.4, -0.7, 0.24], [-2.8, -0.5, 0.2], [-3.9, -0.4, 0.21], [2.4, 3.2, 0.22], [2.9, 3.5, 0.19]]) rick(b, [x, y], r, plain); rows(b, [-1.2, -3.6], 0.1, 2.6, 1.3, plain, STUFF.ROOF); rows(b, [4.0, 3.6], 0.2, 1.8, 1.2, plain, STUFF.ROOF); } },
  /** Grünfeld: weites Gras, wo die Orks geschlagen wurden, ein Gedenkstein auf dem Anger. */
  Greenfields: { seed: 1147, hills: [[2.6, -1.7, 2.8, 1.6, 1.2]], holes: [[1.7, -0.75, S, 1.4, 2], [3.4, -0.7, S, 1.5, 2]], houses: [[-1.8, -1.4, S, 0.84], [-3.3, -0.8, S + 0.3 - 0.6, 0.78], [2.6, 2.2, N, 0.86], [0.9, 2.8, N, 0.76]], gardens: [[4.0, 2.6, 0, 1.1, 0.8], [-3.0, -2.2, 0.1, 1.1, 0.7]], lanes: [[[0.2, 0.2], [1.8, 0.4], [4.0, 0.5]]], trees: [[-0.4, -2.5, 0.62], [5.2, -0.4, 0.66], [1.8, 3.7, 0.55], [-4.4, 0.4, 0.6]],
    extra: (b, plain, rng) => { b.loft([ring(5, 0.17, -0.1, { cx: 0.6, cy: 1.3, rot: 0.4 }), ring(5, 0.14, 0.4, { cx: 0.6, cy: 1.3, rot: 0.4 }), ring(5, 0.06, 0.6, { cx: 0.6, cy: 1.32, rot: 0.4 })], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES }); if (!plain) stoneWall(b, Array.from({ length: 13 }, (_, i) => [0.6 + Math.cos((i / 12) * TAU) * 0.55, 1.3 + Math.sin((i / 12) * TAU) * 0.45]), { high: 0.08 }); } },
  /** Langgrund: Pfeifenkraut im Süden, offene Trockenscheunen neben langen Beeten. */
  Longbottom: { seed: 1070, hills: [[1.8, -2.0, 3.2, 1.7, 1.3]], holes: [[0.4, -0.85, S, 1.4, 2], [2.1, -0.65, S, 1.6, 2], [3.7, -1.1, S - 0.2, 1.2, 1]], houses: [[-1.2, 0.9, N, 0.84], [4.4, 1.0, W, 0.8]], lanes: [[[-1.2, -0.3], [0.6, 0.3], [2.6, 0.5], [3.8, 0.7]]], trees: [[5.2, -0.6, 0.6], [-0.6, -2.4, 0.62], [5.2, 2.6, 0.6], [-4.8, 0.6, 0.6]],
    extra: (b, plain) => { barn(b, [-3.2, 0.5], S, 1.7, 0.7, { open: true, plain }); barn(b, [-3.3, 3.8], S, 1.7, 0.7, { open: true, plain }); rows(b, [-3.1, 2.2], 0, 2.6, 1.6, plain); rows(b, [0.6, 2.7], 0, 2.6, 1.8, plain); rows(b, [3.4, 3.0], 0, 1.8, 1.6, plain); } },
  /** Pincup: zwei Kuppen in den Grünen Hügeln. */
  Pincup: { seed: 1417, hills: [[-2.8, -1.7, 2.6, 1.6, 1.3], [1.9, -2.3, 2.5, 1.5, 1.2]], holes: [[-3.6, -0.6, S, 1.3, 2], [-2.0, -0.7, S, 1.3, 2], [1.3, -1.25, S, 1.4, 2], [2.9, -1.35, S, 1.2, 1]], houses: [[0.4, 1.7, N, 0.86], [-2.2, 2.0, N, 0.78]], gardens: [[1.7, 1.9, 0, 1.0, 0.8], [-3.6, 2.2, 0, 1.0, 0.8]], lanes: [[[-4.4, 0.5], [-2.0, 0.6], [0.4, 0.4], [3.0, 0]]], wells: [[-0.6, -0.4]], trees: [[4.6, -1.4, 0.7], [-5.2, -0.6, 0.66], [-0.6, 3.0, 0.6], [2.9, 1.0, 0.5]] },
  /** Zum Grünen Drachen: langes Gasthaus mit zwei Flügeln, Schild an der Straße. */
  GreenDragon: { seed: 1418, houses: [[1.9, 0.9, W, 0.7]], lanes: [[[-0.1, 0.4], [0, 1.0], [-0.2, 1.7]]], trees: [[-1.8, -0.9, 0.6], [2.1, -0.8, 0.62]], gardens: [[-1.7, 1.1, 0, 0.8, 0.7]],
    extra: (b, plain) => { house(b, [0, 0, 0], S, 2.3, 0.72, 0.44, { roof: 0.42, windows: 4, plain }); for (const s of [-1, 1]) house(b, [s * 0.92, 0.42, 0], S, 0.56, 0.66, 0.36, { gable: true, roof: 0.34, windows: 1, door: false, chimney: s > 0, plain }); b.beam([0.55, 1.5, -0.1], [0.55, 1.5, 0.72], 0.05, 0.05, STUFF.ROCK); b.beam([0.55, 1.5, 0.68], [0.85, 1.5, 0.68], 0.03, 0.03, STUFF.ROCK); b.box([0.74, 1.5, 0.44], 0, 0.2, 0.03, 0.2, { stuff: STUFF.GREEN, edge: EDGE.ALL }); } },
  /** Bauer Maggots Hof im Bruch: niedriges Ziegelhaus, Scheune, Hoftor in hoher Mauer, Rüben- und Pilzfelder. */
  Maggot: { seed: 1420, houses: [], lanes: [[[-3.6, 1.6], [-1.6, 1.3], [0, 1.1]]], walls: [[[-1.9, 1.0], [-1.9, -1.4], [2.2, -1.5], [2.3, 1.5], [0.4, 1.6]]], trees: [[-2.6, -0.9, 0.7], [2.9, -0.9, 0.66], [-2.7, 0.4, 0.55]],
    extra: (b, plain, rng) => { house(b, [0.1, -0.7, 0], S, 1.7, 0.7, 0.36, { roof: 0.4, windows: 4, plain }); barn(b, [1.6, 0.4], W, 1.3, 0.66, { plain }); shed(b, [-1.4, 0.2, 0], 0, { plain }); woodpile(b, [-0.9, -0.2, 0], 0.2, { plain }); rick(b, [0.7, 1.0], 0.2, plain); rows(b, [-0.7, 3.0], 0, 2.4, 1.6, plain); rows(b, [2.2, 3.0], 0.05, 2.0, 1.5, plain); rows(b, [-3.4, 3.0], -0.05, 1.8, 1.5, plain);
      if (!plain) for (let i = 0; i < 16; i++) { const x = 3.1 + rng() * 1.2, y = -0.1 + rng() * 1.5; b.beam([x, y, 0], [x, y, 0.07], 0.03, 0.03, STUFF.WALL); b.loft([ring(5, 0.06, 0.06, { cx: x, cy: y }), ring(5, 0.02, 0.11, { cx: x, cy: y })], { stuff: STUFF.ROCK, edge: EDGE.NONE }); } } },
  /** Krickloch: Frodos kleines Haus im Bockland, langgestreckt und niedrig, mit Grasdach, rundum Rasen und dichte Hecke. */
  Crickhollow: { seed: 1421, lanes: [[[0, 0.5], [0.1, 1.3], [0, 2.4]]], hedges: [[[-0.25, 2.2], [-2.4, 2.1], [-2.6, 0], [-2.3, -1.9], [0, -2.1], [2.3, -1.9], [2.6, 0], [2.4, 2.1], [0.25, 2.2]]], trees: [[-3.0, 1.4, 0.7], [-3.1, -0.4, 0.75], [-2.6, -2.3, 0.7], [-0.9, -2.7, 0.75], [1.1, -2.7, 0.7], [2.8, -2.1, 0.75], [3.2, -0.2, 0.7], [3.0, 1.6, 0.66]],
    extra: (b, plain) => { house(b, [0, 0, 0], S, 2.1, 0.74, 0.3, { roof: 0.3, tiles: STUFF.GREEN, windows: 4, over: 0.09, plain }); } },
};

const make = (name) => (plain = false) => village(PLANS[name], plain);
/** Nur die Felder, Beete und Hecken eines Orts. */
const fields = (name) => (plain = false) => { village(PLANS[name], plain); return land; };
export const buildMichelDelving = make("MichelDelving"), buildTuckborough = make("Tuckborough"), buildBucklebury = make("Bucklebury"), buildBywater = make("Bywater"), buildWaymeet = make("Waymeet"), buildBudgeford = make("Budgeford"),
  buildBrockenborings = make("Brockenborings"), buildNeedlehole = make("Needlehole"), buildNobottle = make("Nobottle"), buildOatbarton = make("Oatbarton"), buildGreenfields = make("Greenfields"), buildLongbottom = make("Longbottom"), buildPincup = make("Pincup"),
  buildGreenDragon = make("GreenDragon"), buildMaggot = make("Maggot"), buildCrickhollow = make("Crickhollow");
export const buildMichelDelvingFields = fields("MichelDelving"), buildTuckboroughFields = fields("Tuckborough"), buildBuckleburyFields = fields("Bucklebury"), buildBywaterFields = fields("Bywater"), buildWaymeetFields = fields("Waymeet"),
  buildBudgefordFields = fields("Budgeford"), buildBrockenboringsFields = fields("Brockenborings"), buildNeedleholeFields = fields("Needlehole"), buildNobottleFields = fields("Nobottle"), buildOatbartonFields = fields("Oatbarton"),
  buildGreenfieldsFields = fields("Greenfields"), buildLongbottomFields = fields("Longbottom"), buildPincupFields = fields("Pincup"), buildGreenDragonFields = fields("GreenDragon"), buildMaggotFields = fields("Maggot"),
  buildCrickhollowFields = fields("Crickhollow");
