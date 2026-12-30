/**
 * Funde in Mordor und im Osten als Körper (solid_funde_ost.js): Schmieden, Halden, Lager und Ruinen, dazu Dáins Volk in den Eisenbergen
 * und einige namenlose Lager und Gruben in Gorgoroth. Jeder Bau steht für eine Entdeckung der Karte und zeigt, wovon ihr Text erzählt.
 * Maße in Daten-Pixeln um site.at aus orte/funde_ost.js, y zeigt nach Süden, z ist die Höhe über der Ebene.
 * Winkel: 0 Osten, PI / 2 Süden. Stoffe: siehe orte/funde_ost.js, meist ist ROCK Schlacke oder Erde, ROOF Holz und Eisen, WALL Häute oder Tuch,
 * GREEN der Boden am Fuß, der in die Karte ausläuft.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, archBridge, dice, frameAt, house, jetty, mound, opening, palisade, rubble, steps } from "./solid_parts.js";
import { boulder, noiseOf, rounded } from "./solid_slope.js";
import { ashlar, column } from "./solid_ruinen.js";
import { bastion, fang, fell, landOf } from "./solid_hang.js";
import { spear, wetQuad } from "./solid_fords.js";
import { horse } from "./solid_aldburg.js";
import { lane } from "./solid_smials.js";

const { STONE, ROCK, FIRE, DARK, ROOF: WOOD, WALL: CLOTH, GREEN: SOIL, WINDOW } = STUFF, NONE = { edge: EDGE.NONE };
const S = Math.PI / 2, N = -S, W = Math.PI, O = 0;

// Geländehöhen in Zehnteln unter den Orten, die nicht auf ebenem Boden stehen. Aus den feinen Kacheln von gebirge.bin, Karte v3.53.0
const HALDEN = landOf([
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "1 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2",
  "2 1 1 0 0 0 0 0 0 0 0 0 1 2 3 5",
  "2 2 2 0 0 0 0 0 0 0 0 0 2 4 7 10",
  "2 1 1 0 0 0 0 0 0 0 0 1 3 6 10 14",
  "1 0 0 0 0 0 0 0 0 0 0 1 3 6 9 12",
  "0 0 0 0 0 0 0 0 0 0 0 1 1 2 3 4",
  "6 5 0 0 0 0 0 0 0 0 0 1 1 1 1 2",
  "18 17 7 1 0 0 0 0 0 1 1 1 2 2 2 3",
  "23 21 10 4 5 3 0 0 1 1 2 2 3 3 4 5",
  "20 14 3 3 9 13 12 8 5 4 5 10 11 9 8 9",
  "13 6 0 0 5 17 24 23 18 15 17 21 20 16 14 12",
  "6 0 0 1 3 9 21 29 34 35 35 37 35 29 22 16",
], 4180, 1689);
const KEGEL = landOf([
  "23 24 24 25 25 25 25 26 25 25 25 24 24 25 25 26 27",
  "21 22 23 23 23 23 24 24 25 28 31 28 25 25 25 26 28",
  "20 20 21 21 21 21 21 21 21 25 28 27 25 26 28 29 32",
  "18 19 19 19 19 19 19 19 19 19 20 21 23 26 29 33 36",
  "16 17 17 17 17 17 17 17 17 17 18 20 22 25 29 34 39",
  "14 14 15 15 15 15 15 15 15 16 17 18 21 24 29 35 41",
  "8 10 12 13 13 13 13 13 14 14 15 17 19 23 29 36 42",
  "3 6 9 11 11 11 12 12 12 13 14 17 23 28 35 40 45",
  "1 3 7 10 11 11 11 12 12 15 21 31 41 47 52 55 56",
  "0 1 5 9 10 11 11 12 12 16 29 45 58 65 68 70 71",
  "0 0 3 6 7 9 11 13 14 14 21 35 49 56 59 61 66",
  "0 0 1 2 4 6 9 13 14 13 13 16 23 30 34 38 47",
  "0 0 0 0 1 3 5 8 12 14 12 9 10 13 18 25 36",
  "0 0 0 0 0 1 1 3 9 13 11 8 11 18 22 24 30",
  "0 0 0 0 0 0 0 1 5 9 8 11 24 37 40 37 35",
  "0 0 0 0 0 0 0 0 2 4 4 11 23 35 37 33 30",
  "0 0 0 0 0 0 0 0 0 1 2 5 8 12 14 13 14",
  "0 0 0 0 0 0 0 0 0 0 1 2 3 3 5 7 9",
], 4322, 1758);
const TERRASSEN = landOf([
  "1 2 2 3 4 6 7 8 7 6 5 4 4 4 5 5",
  "1 1 2 2 3 4 5 5 5 5 4 4 4 4 5 6",
  "1 1 2 2 2 3 3 4 4 4 4 4 4 4 5 6",
  "1 1 1 2 2 2 3 3 3 3 3 3 4 4 5 6",
  "2 1 1 2 2 2 2 3 3 3 3 3 3 4 4 6",
  "3 2 2 2 2 2 2 2 3 3 3 3 3 3 4 6",
  "5 4 3 2 2 2 2 2 2 3 3 3 3 3 4 5",
  "7 6 4 3 2 2 2 2 2 2 2 2 3 3 4 5",
  "9 7 6 4 3 2 2 2 2 2 2 2 3 3 4 5",
  "11 9 7 5 3 2 2 2 2 2 2 3 4 5 6 7",
  "13 10 8 5 3 2 2 2 2 2 3 4 6 8 9 11",
  "14 11 8 5 3 2 2 2 3 4 5 7 9 11 12 14",
  "14 11 7 4 2 1 2 2 4 5 7 9 11 14 16 18",
  "13 10 7 4 2 1 2 3 5 7 9 12 14 16 19 21",
  "13 9 6 3 2 1 3 4 6 8 11 13 16 19 21 23",
  "12 9 5 3 1 1 3 4 7 9 12 14 17 20 22 24",
], 4155, 1452);
const TOR = landOf([
  "33 35 35 41 53 62 59 57 67 79 87 96 103 97 84 71 70 73 74 77 82 94",
  "26 25 28 35 45 50 42 42 52 63 76 90 94 83 70 58 56 57 55 61 74 89",
  "17 17 20 26 36 36 32 41 52 62 78 89 84 70 58 49 46 44 45 57 70 79",
  "13 12 14 17 22 28 38 55 68 79 91 94 83 68 58 54 48 42 44 52 58 66",
  "11 13 16 20 26 32 46 65 83 96 104 103 90 77 69 61 50 41 40 42 47 59",
  "18 19 25 36 46 49 56 74 94 107 109 104 93 83 75 63 49 37 33 36 46 62",
  "23 26 32 41 54 67 75 85 94 101 104 99 90 79 71 65 55 44 36 38 51 69",
  "25 37 44 49 62 73 77 79 80 87 95 91 83 73 64 58 56 53 46 47 59 75",
  "39 55 66 68 67 63 57 58 64 75 84 82 77 71 65 59 60 63 58 60 74 84",
  "60 74 81 72 55 41 41 44 51 62 69 71 69 64 63 65 70 76 72 72 84 96",
  "83 84 76 63 50 41 39 36 38 47 53 56 56 52 53 61 72 81 84 87 96 110",
  "98 89 79 68 60 54 42 29 28 34 38 40 40 38 41 51 61 72 84 96 108 118",
  "97 92 87 73 56 44 35 21 13 15 16 17 18 17 26 38 45 58 73 85 98 107",
  "83 80 74 60 40 23 16 9 3 3 3 3 3 3 11 18 27 48 58 65 79 84",
  "59 58 53 48 31 12 3 3 3 3 3 3 3 4 4 4 16 36 40 48 61 60",
  "40 43 37 34 25 9 4 3 2 3 3 3 3 4 5 5 14 21 23 34 39 42",
  "26 37 35 31 25 11 7 5 4 4 3 4 4 4 6 8 11 10 12 17 21 31",
  "22 36 43 40 33 21 14 9 6 6 4 4 4 4 5 6 7 7 9 15 21 32",
  "27 43 50 46 39 29 20 13 9 7 6 7 8 9 11 13 16 19 24 32 38 42",
  "35 46 52 48 41 31 21 17 14 12 13 15 17 18 21 25 29 33 36 38 39 40",
  "53 54 54 48 41 32 28 24 21 21 21 22 23 25 26 25 25 26 26 27 29 32",
  "63 63 55 48 42 38 35 32 30 28 26 24 23 23 22 20 17 17 19 24 29 34",
  "62 63 57 51 47 43 40 38 35 32 28 25 23 21 19 19 19 20 23 27 32 37",
], 4620, 892);
const GRUBE = landOf([
  "57 61 62 58 53 51 48 42 34 26 18 11 11 15 16 8 3",
  "56 57 56 53 50 50 48 43 35 27 19 16 21 30 29 12 3",
  "59 57 53 49 47 46 45 41 34 27 21 23 33 44 38 15 3",
  "62 58 53 48 45 42 40 35 30 24 23 26 32 37 34 16 3",
  "64 59 53 47 42 38 34 29 23 18 16 15 14 19 27 16 3",
  "64 58 51 44 38 33 28 22 16 10 6 4 3 10 21 13 3",
  "61 54 46 39 32 26 20 14 8 5 3 2 3 5 9 7 3",
  "56 49 41 33 26 18 12 7 3 2 1 2 2 2 3 3 4",
  "47 42 36 28 20 12 6 2 1 1 1 1 1 2 2 3 3",
  "38 34 30 23 14 7 2 0 0 0 0 1 1 2 2 3 3",
  "28 25 21 15 9 4 1 0 0 0 0 0 1 2 2 3 4",
  "19 15 12 8 5 2 0 0 0 0 0 0 1 1 2 3 3",
  "11 8 5 3 2 1 0 0 0 0 0 0 1 1 2 2 3",
  "5 3 1 1 0 0 0 0 0 0 0 0 0 1 1 2 3",
  "2 1 0 0 0 0 0 0 0 0 0 0 0 1 1 2 2",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 2",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1",
], 4689, 924);
const WACHT = landOf([
  "10 9 12 17 20 18 15 18 26 32 38 33 18 10",
  "7 11 12 10 7 5 4 8 12 15 24 25 11 2",
  "13 16 9 4 4 4 5 5 5 7 10 10 5 2",
  "19 12 4 4 5 6 7 8 9 7 4 3 2 2",
  "22 12 5 5 7 9 11 13 14 13 10 5 4 3",
  "33 24 16 15 16 16 17 19 19 21 20 12 7 5",
  "42 31 25 24 23 22 24 25 27 30 30 24 14 8",
  "34 24 17 15 17 24 31 33 33 39 43 37 24 14",
  "26 20 9 5 11 20 32 38 42 48 55 50 36 23",
  "18 18 13 7 8 13 21 31 42 52 58 56 47 38",
  "5 6 7 6 5 8 15 24 37 51 58 59 56 52",
  "0 0 0 1 3 8 18 30 42 50 54 57 57 53",
  "1 0 0 0 1 7 17 28 35 37 42 48 50 49",
  "2 1 1 0 0 2 7 15 22 23 26 31 34 38",
], 4887, 890);
const HALLE = landOf([
  "17 23 28 30 31 33 40 48 52 51 47 44 41 40 38 33 26",
  "9 12 13 13 16 22 32 39 42 41 33 29 28 27 27 26 22",
  "8 7 5 3 5 12 22 27 29 33 27 16 10 9 15 18 16",
  "16 14 12 7 3 4 9 11 16 24 23 15 5 1 4 5 5",
  "26 23 20 12 3 1 1 2 5 10 16 19 9 1 0 0 1",
  "16 12 10 5 1 0 0 0 0 1 5 10 5 1 0 0 0",
  "3 1 0 0 0 0 0 0 0 0 0 1 8 15 15 12 5",
  "1 0 0 1 1 1 0 0 0 0 0 0 7 21 27 25 21",
  "1 9 18 11 3 2 1 1 1 0 0 0 0 7 12 13 16",
  "1 9 18 10 1 2 2 1 1 0 0 0 0 0 0 0 0",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "4 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "7 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "10 6 3 1 0 0 0 0 0 0 0 0 0 0 0 0 1",
  "10 9 6 4 3 2 2 1 1 0 0 0 0 0 1 2 4",
  "10 10 8 6 5 4 3 3 2 1 1 0 0 1 2 4 6",
], 5866, 1240);

/** Baufunktion(plain) aus einem Plan: b ist der Körper, rng der Würfel. */
const make = (seed, plan) => (plain = false) => { const b = new Solid(); plan(b, plain, dice(seed)); return b; };
/** Gelände um die Mitte (cx, cy) des Orts, in Maßen des Körpers. */
const under = (land, cx, cy) => (x, y) => land(x + cx, y + cy);
/** Hebt alles ab der Stelle first auf das Gelände g, Ecke für Ecke. */
function drape(b, first, g) { for (let o = first; o < b.data.length; o += STRIDE) b.data[o + 2] += g(b.data[o], b.data[o + 1]); }
/** Baut mit draw und hebt das Ganze um z. */
function lifted(b, z, draw) { const first = b.data.length; draw(); for (let o = first; o < b.data.length; o += STRIDE) b.data[o + 2] += z; }

// ------------------------------------------------------------------------------------------------ Bauteile
/** Aufgeschütteter Haufen aus Asche, Schlacke oder Kohle: unrunder Kegel mit hohlen Flanken und Rinnen. */
function heap(b, [x, y, z = 0], rx, ry, high, rng, { stuff = SOIL, turn = 0, crest = 0.1, plain = false } = {}) {
  const first = b.data.length, n = plain ? 9 : 20, m = plain ? 3 : 6, p = rng() * 6, q = rng() * 6, c = Math.cos(turn), s = Math.sin(turn);
  const at = (t) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, rib = 1 + (0.1 * Math.sin(a * 2 + p) + 0.07 * Math.sin(a * 5 + q) + 0.05 * Math.sin(a * 9 + p)) * Math.min(1, 1.6 * (1 - t) + 0.2), r = ((1 - t) ** 1.18 * (1 - crest) + crest) * rib, u = Math.cos(a) * rx * r, v = Math.sin(a) * ry * r;
    return [x + u * c - v * s, y + u * s + v * c, z - 0.06 + (high + 0.06) * t * (1 + 0.06 * Math.sin(a * 3 + q) * t)];
  });
  const rows = Array.from({ length: m + 1 }, (_, k) => at((k / m) ** 0.92));
  b.loft(rows, { stuff, ...NONE }).cap(rows.at(-1), stuff); return rounded(b, first, 0.1);
}
/** Brocken, die von einem Haufen gerollt sind, nach außen kleiner und seltener. */
function scree(b, [x, y], r0, r1, n, rng, { stuff = ROCK, size = 0.13, z = () => 0 } = {}) { for (let i = 0; i < n; i++) { const a = rng() * TAU, t = rng() ** 1.6, r = r0 + (r1 - r0) * t, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; boulder(b, [px, py, z(px, py) - 0.03], size * (1.1 - 0.6 * t) * (0.5 + rng() * 0.8), rng, stuff); } }
/** Kasten aus Brettern oder Stein in einem Rahmen at: Mitte (u, v), Unterkante z. */
const crate = (b, at, a, u, v, z, wide, deep, high, stuff = WOOD, edge = EDGE.NONE) => b.box(at(u, v, z), a, wide, deep, high, { stuff, edge });
/** Rad oder Scheibe, steht senkrecht in der Ebene des Winkels a, Mitte z. */
function wheel(b, [x, y, z], a, r, { thick = 0.06, plain = false, lie = 0 } = {}) {
  const n = plain ? 5 : 8, c = Math.cos(a), s = Math.sin(a), at = (q, side) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, u = Math.cos(t) * q, h = Math.sin(t) * q, o = side * thick / 2 + lie * h; return [x + c * u - s * o, y + s * u + c * o, z + h * Math.sqrt(1 - lie * lie)]; });
  b.loft([at(r, -1), at(r, 1)], { stuff: WOOD, ...NONE });
  for (const side of [-1, 1]) { const e = at(r, side), i = at(r * 0.68, side), h = at(r * 0.24, side * 1.3); for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.quad(e[k], e[j], i[j], i[k], WOOD, EDGE.NONE); if (!plain) b.quad(i[k], i[j], h[j], h[k], k % 2 ? DARK : WOOD, EDGE.NONE); } if (plain) b.cap(i, DARK); }
}
/** Weg wie lane, aber aus Erde, die in den Boden der Karte ausläuft. */
function path(b, points, wide) { const first = b.data.length; lane(b, points, wide); for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 2] += 0.05; b.data[o + 10] = SOIL; } }
/** Fels hinter einer Stirnwand: steigt zu einem Buckel an und fällt dahinter zum Hang ab, statt dass ein Dach frei liegt. rim(u): Höhe über der Wand im Abstand u von ihrer Mitte. */
function backing(b, at, land, [x0, front], half, rim, rng, plain) {
  const noise = noiseOf(rng), cx = at[0] + x0, y1 = at[1] + front - 0.3;
  fell(b, { at, box: [cx - half - 2.6, y1 - 4.6, cx + half + 2.6, y1], step: plain ? 0.5 : 0.22, ground: land, stuffOf: (x, y) => (noise(x * 1.6 + 7, y * 0.7) > 0.42 ? STONE : ROCK), height: (x, y, g) => {
    const u = Math.abs(x - cx), v = y1 - y, h = rim(u) + Math.min(v, 1.3) * 0.5 - Math.max(0, v - 1.3) * 1.3 - Math.max(0, u - half) * 2.2 + 0.45 * noise(x * 1.1, y * 1.1) * Math.min(1, v) + 0.2 * noise(x * 3, y * 3) * Math.min(1, v); return h > g - 0.5 ? h : -1;
  } });
}
/** Ofen aus Bruchstein: breiter Fuß, enger Schlot, eiserne Bänder, vorn das glühende Mundloch in einer Vorlage. */
function furnace(b, [x, y, z = 0], r, high, a, { n = 4, bands = WOOD, glow = 0.44, plain = false } = {}) {
  const rot = a + Math.PI / n, k = 1 / Math.cos(Math.PI / n), at = (q, h) => ring(n, r * q * k, z + h, { cx: x, cy: y, rot }), ink = { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }, wide = (t) => (t < 0.3 ? 1.16 - t * 0.5 : 1.01 - (t - 0.3) * 0.68);
  b.loft([at(1.2, -0.3), at(wide(0.3), high * 0.3), at(wide(0.62), high * 0.62), at(wide(0.93), high * 0.93), at(wide(0.93) + 0.1, high * 0.95), at(wide(0.93) + 0.1, high), at(glow, high), at(glow, high - 0.22)], ink).cap(at(glow, high - 0.2), FIRE);
  if (!plain) for (const t of [0.36, 0.52, 0.7, 0.84]) b.loft([at(wide(t) + 0.015, high * t), at(wide(t) + 0.05, high * t + 0.02), at(wide(t) + 0.05, high * t + 0.09), at(wide(t) + 0.01, high * t + 0.11)], { stuff: bands, ...NONE });
  const f = frameAt([x, y, z], a), v = r * 1.42; b.box(f(0, r * 1.1, -0.2), a, r * 1.15, r * 0.66, 0.2 + r * 0.95, { ...ink, roof: r * 0.34, tiles: STONE });
  opening(b, f, 0, v, 0.0, r * 0.74, r * 0.82, { shape: "bogen" }); opening(b, f, 0, v + 0.015, 0.02, r * 0.48, r * 0.5, { shape: "bogen", stuff: FIRE });
}
/** Bohlenweg auf Böcken von p nach q [x, y, z], etwa zum Beschicken der Öfen. ground: Höhe des Bodens. */
function trestle(b, p, q, { wide = 0.42, ground = () => 0, rail = true, plain = false } = {}) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), n = Math.max(1, Math.round(l / 1.05)), nx = -dy / l, ny = dx / l, at = (t, s, h) => [p[0] + dx * t + nx * s, p[1] + dy * t + ny * s, p[2] + (q[2] - p[2]) * t + h];
  b.loft([0, 1].map((t) => [at(t, -wide / 2, -0.08), at(t, wide / 2, -0.08), at(t, wide / 2, 0), at(t, -wide / 2, 0)]), { stuff: WOOD, edge: EDGE.SIDES });
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const t = Math.min(0.97, Math.max(0.03, i / n)), top = at(t, s * wide * 0.42, -0.06), foot = at(t, s * wide * 0.62, 0), g = ground(foot[0], foot[1]); if (top[2] - g < 0.12) continue; b.beam([foot[0], foot[1], g - 0.15], top, 0.07, 0.07, WOOD); if (!plain && s > 0 && top[2] - g > 0.7) { const o = at(t, -wide * 0.6, 0); b.beam([o[0], o[1], g + 0.1], [top[0], top[1], top[2] - 0.12], 0.045, 0.045, WOOD); } }
  if (rail && !plain) for (const s of [-1, 1]) b.beam(at(0, s * wide * 0.48, 0.2), at(1, s * wide * 0.48, 0.2), 0.035, 0.035, WOOD);
}
/** Hütte der Orks: schiefer Bretterkasten unter Häuten. */
function hovel(b, [x, y, z = 0], a, wide, deep, high, rng, { lit = false, plain = false } = {}) {
  const f = frameAt([x, y, z], a), w = wide / 2, d = deep / 2, k = () => (rng() - 0.5) * 0.09; b.box(f(0, 0, -0.1), a, wide, deep, high + 0.1, { stuff: WOOD, edge: plain ? EDGE.NONE : EDGE.SIDES });
  b.quad(f(-w - 0.1, d + 0.13, high - 0.05 + k()), f(w + 0.1, d + 0.13, high - 0.05 + k()), f(w + 0.07, -d - 0.08, high + 0.36 + k()), f(-w - 0.07, -d - 0.08, high + 0.4 + k()), CLOTH, plain ? EDGE.NONE : EDGE.ALL).quad(f(-w, -d, high), f(w, -d, high), f(w, -d, high + 0.36), f(-w, -d, high + 0.36), WOOD, EDGE.NONE);
  for (const s of [-1, 1]) b.quad(f(s * w, d, high - 0.02), f(s * w, -d, high - 0.02), f(s * w, -d, high + 0.36), f(s * w, d * 0.98, high), WOOD, EDGE.NONE);
  if (plain) return; opening(b, f, wide * 0.12, d, 0, 0.26, high * 0.82); if (lit) opening(b, f, -wide * 0.28, d, high * 0.4, 0.15, 0.13, { stuff: FIRE });
}
/** Zelt aus Häuten: Spitzzelt mit ungleichen Bahnen und offenem Eingang, oben kreuzen sich die Stangen. */
function tent(b, [x, y, z = 0], r, high, a, rng, { n = 8, stuff = CLOTH, drum = 0, plain = false } = {}) {
  const m = plain ? 6 : n, rot = a + Math.PI / m, at = (q, h, j = 0) => ring(m, r * q, z + h, { cx: x, cy: y, rot }).map(([p, s, t]) => { const k = 1 + (rng() - 0.5) * j; return [x + (p - x) * k, y + (s - y) * k, t]; });
  const rows = drum ? [at(1, -0.06), at(1, drum), at(1.1, drum - 0.04), at(0.5, drum + (high - drum) * 0.5), at(0.03, high)] : [at(1, -0.06, plain ? 0 : 0.1), at(0.52, high * 0.45, 0.04), at(0.06, high)];
  b.loft(rows, { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES }); if (plain) return;
  const f = frameAt([x, y, z], a), q = Math.cos(Math.PI / m) * r, back = drum ? q + 0.015 : q * 0.79 + 0.02, up = drum ? drum * 0.85 : high * 0.42; b.quad(f(-r * 0.24, q + 0.02, 0), f(r * 0.24, q + 0.02, 0), f(r * 0.09, back - (drum ? 0 : q * 0.18), up), f(-r * 0.09, back - (drum ? 0 : q * 0.18), up), DARK, EDGE.NONE);
  if (!drum) for (let i = 0; i < 3; i++) { const t = rng() * TAU; b.beam([x, y, z + high * 0.92], [x + Math.cos(t) * 0.11, y + Math.sin(t) * 0.11, z + high + 0.16], 0.03, 0.03, WOOD); }
}
/** Feuerstelle: Steine im Kreis, dazwischen Glut. */
function embers(b, [x, y, z = 0], r, rng, { stuff = STONE, plain = false } = {}) { b.cap(ring(6, r * 0.75, z + 0.04, { cx: x, cy: y }), FIRE); if (!plain) for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; b.box([x + Math.cos(a) * r, y + Math.sin(a) * r, z - 0.04], a, r * 0.6, r * 0.45, 0.08 + rng() * 0.07, { stuff, ...NONE }); } }
/** Feldzeichen: Stange mit Querholz und zerrissenem Tuch. */
function standard(b, [x, y, z = 0], high, a, { stuff = CLOTH, wide = 0.36, plain = false } = {}) {
  const f = frameAt([x, y, z], a); b.beam(f(0, 0, -0.15), f(0.04, 0, high), 0.05, 0.05, WOOD); if (plain) return; b.beam(f(-wide / 2, 0.02, high * 0.88), f(wide / 2, 0.02, high * 0.9), 0.035, 0.035, WOOD);
  b.quad(f(-wide * 0.42, 0.05, high * 0.42), f(-wide * 0.02, 0.05, high * 0.52), f(0, 0.05, high * 0.89), f(-wide * 0.46, 0.05, high * 0.88), stuff, EDGE.NONE).quad(f(-wide * 0.02, 0.05, high * 0.47), f(wide * 0.4, 0.05, high * 0.55), f(wide * 0.46, 0.05, high * 0.9), f(0, 0.05, high * 0.89), stuff, EDGE.NONE);
}
/** Grube: aufgeworfener Rand, innen fällt sie ins Dunkle. Darüber ein Haspelbock mit Seil und Kübel. */
function pit(b, [x, y], r, rng, { hoist = 0, plain = false } = {}) {
  const first = b.data.length, n = plain ? 9 : 18, p = rng() * 6, at = (q, z, j = 0.06) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + j * Math.sin(a * 3 + p) + j * 0.7 * Math.sin(a * 7 + p); return [x + Math.cos(a) * r * q * k, y + Math.sin(a) * r * q * k, z * (1 + 0.3 * Math.sin(a * 2 + p))]; });
  b.loft([at(1.5, -0.05), at(1.24, 0.2), at(1.08, 0.36)], { stuff: SOIL, ...NONE }); b.loft([at(1.08, 0.36), at(0.92, 0.2), at(0.78, 0.05)], { stuff: ROCK, ...NONE }); rounded(b, first, 0.1); b.cap(at(0.78, 0.05), DARK);
  if (plain) return; const f = frameAt([x, y, 0], hoist), h = 1.25;
  for (const s of [-1, 1]) { b.beam(f(s * r * 1.1, -0.28, 0.1), f(s * r * 0.95, 0, h), 0.07, 0.07, WOOD).beam(f(s * r * 1.1, 0.28, 0.1), f(s * r * 0.95, 0, h), 0.07, 0.07, WOOD); } b.beam(f(-r * 1.15, 0, h), f(r * 1.15, 0.001, h), 0.1, 0.1, WOOD).beam(f(0.1, 0, 0.5), f(0.1, 0.002, h), 0.025, 0.025, WOOD); crate(b, f, hoist, 0.1, 0, 0.34, 0.22, 0.22, 0.2);
}
/** Karren: Kasten auf zwei oder vier Rädern, die Deichsel liegt am Boden. Vorn ist a. load: Ladung. */
function cart(b, [x, y, z = 0], a, long, { axles = 1, load = null, plain = false } = {}) {
  const f = frameAt([x, y, z], a), wide = long * 0.52, r = long * 0.2; b.box(f(0, 0, r * 1.05), a, wide, long, long * 0.24, { stuff: WOOD, edge: plain ? EDGE.NONE : EDGE.ALL }); if (load !== null) b.box(f(0, 0, r * 1.05 + long * 0.22), a, wide * 0.8, long * 0.8, 0.02, { stuff: load, roof: long * 0.16, tiles: load, ...NONE });
  for (const v of axles === 1 ? [0] : [-0.32, 0.32]) for (const s of [-1, 1]) wheel(b, f(s * wide * 0.6, v * long, r), a, r, { plain }); if (!plain) b.beam(f(0, long * 0.5, r * 1.2), f(0, long * 1.02, 0.03), 0.045, 0.045, WOOD);
}

// ------------------------------------------------------------------------------------------------ Mordor
/** Schmieden von Gorgoroth: drei Hochöfen vor ihrer Schlackenhalde, Gussrinne, Esse an Esse, daneben die Gruben. */
export const buildForges = make(3018, (b, plain, rng) => {
  for (const [x, y, rx, ry, h, t] of [[-3.3, -3.5, 2.2, 1.5, 1.35, 0.3], [-0.3, -4.0, 2.4, 1.5, 1.75, -0.1], [2.9, -3.5, 2.0, 1.5, 1.2, -0.4]]) heap(b, [x, y], rx, ry, h, rng, { turn: t, plain });
  furnace(b, [-2.5, -1.2], 0.82, 3.3, S, { plain }); furnace(b, [0.0, -1.5], 0.98, 4.1, S, { plain }); furnace(b, [2.4, -1.1], 0.76, 2.9, S, { plain });
  trestle(b, [-0.6, -3.5, 1.6], [-0.2, -2.05, 2.15], { ground: (x, y) => (y < -2.8 ? 1.2 : 0), plain }); trestle(b, [-2.4, -1.95, 1.9], [-0.55, -2.3, 2.1], { plain }); trestle(b, [0.5, -2.25, 2.1], [2.3, -1.8, 1.7], { plain });
  // Gussrinne: vom mittleren Ofen zu den Formen im Sand
  for (const [p, q, w] of [[[0, -0.05], [0.05, 0.75], 0.09], [[-0.75, 0.8], [0.9, 0.74], 0.07]]) { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = (-dy / l) * w, ny = (dx / l) * w; b.quad([p[0] - nx, p[1] - ny, 0.035], [p[0] + nx, p[1] + ny, 0.035], [q[0] + nx, q[1] + ny, 0.03], [q[0] - nx, q[1] - ny, 0.03], FIRE, EDGE.NONE); }
  if (!plain) for (let i = 0; i < 6; i++) { const x = -0.7 + i * 0.3; b.box([x, 1.02, -0.03], S, 0.17, 0.4, 0.07, { stuff: STONE, ...NONE }); if (i % 3 === 1) b.box([x, 1.02, 0.04], S, 0.07, 0.28, 0.02, { stuff: FIRE, ...NONE }); }
  // Schmiedehalle: vorn offen, unter Blech und Brettern, vier Essen, eine jede mit eigenem Schlot
  const hall = (p, a, bays, live) => {
    const f = frameAt([...p, 0], a), w = bays * 0.46, d = 0.62;
    b.box(f(0, -d, -0.1), a, w * 2, 0.16, 0.95, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }); for (const s of [-1, 1]) b.box(f(s * w, -0.1, -0.1), a, 0.16, d * 2 - 0.2, 0.85, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
    b.quad(f(-w - 0.12, d + 0.14, 0.66), f(w + 0.12, d + 0.14, 0.66), f(w + 0.12, -0.15, 1.26), f(-w - 0.12, -0.15, 1.26), WOOD, EDGE.ALL).quad(f(w + 0.12, -d - 0.16, 0.78), f(-w - 0.12, -d - 0.16, 0.78), f(-w - 0.12, -0.15, 1.26), f(w + 0.12, -0.15, 1.26), WOOD, EDGE.ALL); b.quad(f(-w, d * 0.2, 0.02), f(w, d * 0.2, 0.02), f(w, -d + 0.1, 0.9), f(-w, -d + 0.1, 0.9), DARK, EDGE.NONE);
    for (let i = 0; i < bays; i++) {
      const u = (i - (bays - 1) / 2) * 0.92; b.box(f(u, -d - 0.02, 0.6), a, 0.28, 0.28, 1.05 + 0.22 * ((i * 5) % 3), { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }); if (plain) continue;
      b.box(f(u, 0.1, -0.05), a, 0.44, 0.34, 0.36, { stuff: STONE, ...NONE }); if (live.includes(i)) b.box(f(u, 0.12, 0.31), a, 0.26, 0.2, 0.04, { stuff: FIRE, ...NONE }); b.box(f(u + 0.3, d - 0.1, 0), a, 0.09, 0.12, 0.2, { stuff: WOOD, ...NONE }).box(f(u + 0.3, d - 0.1, 0.2), a, 0.2, 0.1, 0.07, { stuff: DARK, ...NONE });
    }
    if (!plain) for (let i = 0; i <= bays; i++) b.beam(f((i - bays / 2) * 0.92, d + 0.02, -0.1), f((i - bays / 2) * 0.92, d + 0.02, 0.66), 0.08, 0.08, WOOD);
  };
  hall([-3.5, 1.7], S - 0.35, 4, [0, 2]); hall([3.6, 1.5], S + 0.4, 3, [1]);
  pit(b, [4.75, -1.6], 0.66, rng, { hoist: 0.5, plain }); pit(b, [-5.0, -1.2], 0.6, rng, { hoist: -0.4, plain });
  heap(b, [0.9, 2.6], 0.75, 0.6, 0.5, rng, { stuff: DARK, plain }); heap(b, [-1.1, 3.0], 0.62, 0.55, 0.38, rng, { stuff: ROCK, plain }); // Kohle und Erz
  cart(b, [0.1, 3.5], 0.5, 0.62, { load: DARK, plain }); cart(b, [-4.6, 0.2], 1.9, 0.6, { load: ROCK, plain });
  for (const [x, y, a, lit] of [[2.6, 3.7, N + 0.6, 0], [-2.7, 3.9, N - 0.4, 1], [4.9, 3.0, W, 1]]) hovel(b, [x, y], a, 0.95, 0.66, 0.42, rng, { lit, plain });
  if (plain) return;
  { const f = frameAt([1.55, 0.55, 0], 0.4); b.beam(f(0, 0, -0.1), f(0, 0.02, 1.7), 0.1, 0.1, WOOD).beam(f(0, -0.5, 1.5), f(0, 0.95, 1.85), 0.08, 0.08, WOOD).beam(f(0, 0, 1.0), f(0, 0.55, 1.68), 0.05, 0.05, WOOD).beam(f(0, 0.9, 0.55), f(0, 0.901, 1.8), 0.025, 0.025, DARK); crate(b, f, 0.4, 0, 0.9, 0.35, 0.26, 0.2, 0.22, DARK); } // Kran
  for (const [x, y, a] of [[-1.7, 1.2, 0.2], [-1.75, 2.0, 0.2], [2.0, 2.2, -0.3]]) { const f = frameAt([x, y, 0], a); for (const s of [-1, 1]) b.beam(f(s * 0.3, 0, -0.1), f(s * 0.3, 0, 0.5), 0.04, 0.04, WOOD); b.beam(f(-0.34, 0, 0.42), f(0.34, 0.001, 0.42), 0.04, 0.04, WOOD); for (let i = 0; i < 6; i++) b.beam(f(-0.26 + i * 0.1, 0.12, 0), f(-0.25 + i * 0.1, 0.02, 0.66), 0.025, 0.025, STONE); } // Klingen am Gestell
  lane(b, [[0.2, 6.3], [0.4, 4.6], [0.2, 2.9], [0.1, 1.4]], 0.5); lane(b, [[-4.7, 0.6], [-3.9, 3.0], [-1.6, 3.6], [0.2, 4.4]], 0.34); lane(b, [[4.6, -0.6], [4.6, 1.2], [3.4, 2.9], [0.6, 4.4]], 0.34);
  scree(b, [0, 0], 4.6, 6.3, 46, rng); standard(b, [1.4, 4.7], 1.6, S, {});
});

/** Halden vor dem Schwarzen Tor: Schlacke und bleiche Asche, ein Kippgerüst, ein paar tote Pfähle. */
const HA = [4187.6, 1697], ha = under(HALDEN, ...HA);
export const buildSlag = make(1704, (b, plain, rng) => {
  for (const [x, y, rx, ry, h, t, k] of [[-2.5, 0.7, 1.75, 1.45, 1.35, 0.2, SOIL], [0.2, -0.3, 1.9, 1.5, 1.75, -0.3, ROCK], [2.7, 0.3, 1.6, 1.4, 1.2, 0.5, SOIL], [-0.7, 2.4, 1.6, 1.2, 1.05, 0.1, SOIL], [1.8, 2.3, 1.3, 1.05, 0.8, -0.2, ROCK]]) { const first = b.data.length; heap(b, [x, y], rx, ry, h, rng, { turn: t, stuff: k, plain }); drape(b, first, (p, q) => Math.min(ha(p, q), 1.6)); }
  trestle(b, [3.4, 1.1, 1.5], [0.7, -0.1, 2.05], { ground: (x, y) => ha(x, y), plain }); if (!plain) lifted(b, 1.72, () => cart(b, [2.0, 0.48], W + 0.42, 0.5, { load: ROCK }));
  if (plain) return; scree(b, [0, 0.8], 2.2, 4.6, 48, rng, { z: ha }); for (const [x, y, h, l] of [[-3.9, -0.6, 0.8, 0.2], [-1.4, -1.7, 0.6, -0.15], [3.9, -0.8, 0.7, 0.12]]) b.beam([x, y, ha(x, y) - 0.1], [x + l, y + 0.05, ha(x, y) + h], 0.06, 0.06, WOOD);
});

/** Kornhafen am Núrnen-Meer: zwei Speicher auf Pfosten, Kai und Steg, Kähne mit Korn. Nördlich liegt Land, südlich Wasser. */
export const buildGrainQuay = make(1999, (b, plain, rng) => {
  const store = (p, a, w, d, h) => { const f = frameAt([...p, 0], a); for (let i = 0; i < (plain ? 2 : 4); i++) for (const v of [-1, 1]) b.beam(f(((i / (plain ? 1 : 3)) - 0.5) * w * 0.88, v * d * 0.4, -0.1), f(((i / (plain ? 1 : 3)) - 0.5) * w * 0.88, v * d * 0.4, 0.42), 0.1, 0.1, WOOD); house(b, [...p, 0.4], a, w, d, h, { base: 0.03, sink: 0, roof: h * 0.95, over: 0.14, chimney: false, windows: 2, tiles: CLOTH, plain }); if (!plain) steps(b, f(0, d / 2 + 0.55, 0), f(0, d / 2 + 0.05, 0.42), 0.34, { n: 4, stuff: WOOD }); };
  store([-0.4, -2.6], S, 2.4, 1.2, 0.72); store([2.9, -2.3], S + 0.15, 1.7, 1.05, 0.6); hovel(b, [-3.3, -1.6], S - 0.5, 1.0, 0.7, 0.42, rng, { lit: true, plain }); hovel(b, [5.0, -3.0], S + 0.4, 0.95, 0.65, 0.42, rng, { plain });
  b.box([0.6, -0.35, -0.6], S, 3.4, 0.9, 0.72, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }); jetty(b, [0.6, 0.0, 0.14], [1.2, 4.4, 0.14], { wide: 0.7, stuff: WOOD, low: -0.9, plain });
  const barge = (p, a, long, load) => { const f = frameAt([...p, -0.47], a - S), r = (k, z, e = 0) => [[-long / 2 * k, -0.42 * k], [0, -0.48 * k], [long / 2 * k, -0.42 * k], [long / 2 * k + e, 0], [long / 2 * k, 0.42 * k], [0, 0.48 * k], [-long / 2 * k, 0.42 * k], [-long / 2 * k - e, 0]].map(([u, v]) => f(u, v, z)); b.loft([r(0.84, -0.1), r(1, 0.34, 0.2), r(0.9, 0.34, 0.16), r(0.84, 0.16, 0.1)], { stuff: WOOD, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(r(0.84, 0.16, 0.1), WOOD); if (load) heap(b, f(0, 0, 0.14), long * 0.32, 0.34, 0.3, rng, { stuff: CLOTH, turn: a, plain }); if (!plain) b.beam(f(-long * 0.3, 0.3, 0.3), f(long * 0.25, 0.36, 0.36), 0.03, 0.03, WOOD); };
  barge([0.05, 2.6], S + 0.12, 2.1, true); barge([2.1, 3.1], S + 0.16, 1.9, false); barge([-2.0, 2.4], 2.75, 1.7, true);
  cart(b, [1.4, -1.35], 0.2, 0.7, { load: CLOTH, plain }); if (plain) return;
  for (const [x, y] of [[-0.6, -0.5], [-0.35, -0.42], [-0.5, -0.25], [1.7, -0.45], [1.9, -0.3], [0.9, 1.1], [0.95, 3.4], [1.15, 3.6]]) b.box([x, y, 0.12], rng() * 3, 0.2, 0.15, 0.15, { stuff: CLOTH, ...NONE }); // Säcke
  { const f = frameAt([2.0, -0.2, 0.1], 0.9); b.beam(f(0, 0, 0), f(0, 0.01, 1.3), 0.08, 0.08, WOOD).beam(f(0, -0.2, 1.1), f(0, 0.95, 1.5), 0.06, 0.06, WOOD).beam(f(0, 0.9, 0.5), f(0, 0.901, 1.46), 0.02, 0.02, DARK); }
  lane(b, [[1.0, -0.7], [1.2, -3.4], [0.6, -5.6]], 0.4); lane(b, [[-2.8, -1.1], [-1.0, -1.2], [0.8, -1.1], [3.2, -1.3]], 0.3); for (let i = 0; i < 9; i++) boulder(b, [-3.5 + rng() * 1.6 + i * 0.1, 1.0 - i * 0.1 + rng() * 0.3, -0.12], 0.1 + rng() * 0.1, rng, STONE);
});

/** Pfahlbauten am Meer von Rhûn: fünf Häuser über dem flachen Ufer, durch Stege verbunden, Netze und Räuchergestelle. */
export const buildPileVillage = make(1481, (b, plain, rng) => {
  const hut = (p, a, w, d) => { const f = frameAt([...p, 0], a); for (const u of plain ? [-1, 1] : [-1, 0, 1]) for (const v of [-1, 1]) b.beam(f(u * w * 0.46, v * d * 0.46, -0.95), f(u * w * 0.44, v * d * 0.44, 0.44), 0.075, 0.075, WOOD); b.box(f(0, 0.12, 0.4), a, w * 1.16, d * 1.4, 0.06, { stuff: WOOD, edge: EDGE.SIDES }); house(b, f(0, -0.02, 0.46), a, w, d, 0.42, { wall: ROCK, tiles: CLOTH, base: 0.01, sink: 0, roof: 0.62, over: 0.13, chimney: false, windows: 2, plain }); };
  for (const [x, y, a, w, d] of [[-2.2, -0.6, S, 1.15, 0.8], [0.2, -1.8, S - 0.3, 1.2, 0.82], [-0.7, -3.4, S, 1.05, 0.78], [2.1, -3.3, W - 0.2, 1.1, 0.8], [-3.6, 1.3, 0.3, 1.0, 0.74]]) hut([x, y], a, w, d);
  const walk = (p, q) => jetty(b, [...p, 0.42], [...q, 0.42], { wide: 0.32, stuff: WOOD, low: -1.25, plain }); jetty(b, [1.0, 1.4, 0.08], [0.3, -0.9, 0.42], { wide: 0.36, stuff: WOOD, low: -1.0, plain }); walk([0.3, -1.0], [-1.9, 0.1]); walk([-1.9, 0.1], [-3.1, 1.1]); walk([0.9, -1.6], [-0.4, -2.75]); walk([0.7, -1.4], [1.6, -2.9]);
  if (plain) return;
  for (const [x, y, a] of [[-1.5, -2.0, 0.5], [0.9, -4.6, 2.2], [-3.4, -0.6, 1.4]]) { const f = frameAt([x, y, -0.47], a), r = (k, z) => ring(8, 1, 0).map(([u, v]) => f(u * 0.15 * k, v * 0.46 * (0.8 + 0.2 * k), z + 0.05 * v * v)); b.loft([r(0.5, -0.04), r(1, 0.14), r(0.8, 0.13), r(0.5, 0.03)], { stuff: WOOD, ...NONE }).cap(r(0.5, 0.03), DARK); } // Einbäume
  for (const [x, y, a] of [[2.6, 1.2, 0.4], [3.5, 0.6, 0.5]]) { const f = frameAt([x, y, 0], a); for (const u of [-0.45, 0.45]) b.beam(f(u, 0, -0.1), f(u, 0, 0.66), 0.045, 0.045, WOOD); for (const z of [0.36, 0.62]) b.beam(f(-0.5, 0, z), f(0.5, 0.001, z), 0.03, 0.03, WOOD); for (let i = 0; i < 6; i++) b.beam(f(-0.38 + i * 0.15, 0, 0.42), f(-0.38 + i * 0.15, 0.001, 0.62), 0.05, 0.03, CLOTH); } // Fisch am Gestell
  { const f = frameAt([-1.0, 2.6, 0], -0.5); for (const u of [-0.6, 0, 0.6]) b.beam(f(u, 0, -0.1), f(u, 0, 0.6), 0.04, 0.04, WOOD); for (const u of [-0.6, 0]) b.quad(f(u, 0.02, 0.12), f(u + 0.6, 0.02, 0.12), f(u + 0.6, 0.02, 0.58), f(u, 0.02, 0.58), CLOTH, EDGE.ALL); }
  embers(b, [2.6, 1.8], 0.2, rng); lane(b, [[1.0, 1.3], [1.8, 2.2], [3.8, 3.2]], 0.26);
});

/** Gestürzter Belagerungsturm: das Gerippe liegt auf der Seite, geborsten, die Räder in der Luft. */
export const buildSiegeWreck = make(1612, (b, plain, rng) => {
  const a = 0.35, c = Math.cos(a), s = Math.sin(a), tip = 0.2, at = (l, w, h) => { const z = h * Math.cos(tip) + w * Math.sin(tip) + 0.02 - (l > 0 ? l * 0.05 : 0), v = w * Math.cos(tip) - h * Math.sin(tip); return [c * l - s * v, s * l + c * v, z]; }; // l längs, w quer, h hoch: der Turm liegt
  const B = 1.3, L = [-2.1, -1.2, -0.3, 0.6, 1.5], k = (l) => 1 - (l + 2.1) * 0.06;
  for (const [w, h] of [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]]) { const end = h && w < 0 ? 0.7 : h ? 2.0 : 1.6; b.beam(at(-2.1, w * B, h * B), at(end, w * B * k(end), h * B * k(end)), 0.12, 0.12, WOOD); }
  for (const l of plain ? [-2.1, -0.3, 1.5] : L) { const q = B * k(l), high = l < 1; for (const [p, r] of [[[-0.5, 0], [0.5, 0]], ...(high ? [[[-0.5, 1], [0.5, 1]]] : []), [[-0.5, 0], [-0.5, high ? 1 : 0.6]], [[0.5, 0], [0.5, 1]]]) b.beam(at(l, p[0] * q, p[1] * q), at(l + 0.01, r[0] * q, r[1] * q), 0.09, 0.09, WOOD); }
  // Bretterwand mit Löchern: oben auf der liegenden Seite und auf der Südseite
  const n = plain ? 5 : 15; for (let i = 0; i < n; i++) { const l0 = -2.05 + (i / n) * 3.4, l1 = l0 + (3.4 / n) * 0.9, q = B * k(l0); if (plain || rng() > 0.3) b.quad(at(l0, 0.52 * q, 0.02), at(l1, 0.52 * q, 0.02), at(l1, 0.52 * q, q * (0.55 + rng() * 0.5)), at(l0, 0.52 * q, q * (0.55 + rng() * 0.5)), CLOTH, EDGE.SIDES); if (l0 < 0.5 && (plain || rng() > 0.42)) b.quad(at(l0, -0.5 * q, 1.03 * q), at(l1, -0.5 * q, 1.03 * q), at(l1, (rng() - 0.1) * 0.55 * q, 1.04 * q), at(l0, (rng() - 0.1) * 0.55 * q, 1.04 * q), CLOTH, EDGE.SIDES); }
  for (const w of [-0.5, 0.5]) for (const h of w < 0 ? [1] : [0.12, 1]) { const p = at(-2.45, w * B * 0.9, h * B); wheel(b, [p[0], p[1], Math.max(0.36, p[2])], a + S, 0.42, { thick: 0.13, plain }); } b.beam(at(-2.45, -0.6 * B, B), at(-2.44, 0.6 * B, B), 0.1, 0.1, WOOD); wheel(b, [-2.9, 1.0, 0.1], 0.4, 0.42, { thick: 0.12, lie: 0.96, plain });
  if (plain) return; const f = frameAt([2.5, 1.35, 0.05], a + 0.5); b.beam(f(-0.8, 0, 0), f(0.6, 0.1, 0.1), 0.08, 0.08, WOOD).beam(f(-0.6, 0.4, 0), f(0.9, 0.3, 0.05), 0.08, 0.08, WOOD); for (let i = 0; i < 5; i++) b.beam(f(-0.5 + i * 0.27, -0.1, 0.06), f(-0.48 + i * 0.27, 0.5, 0.04), 0.14, 0.03, CLOTH); // abgerissene Fallbrücke
  for (let i = 0; i < 26; i++) { const t = rng() * TAU, d = 1.3 + rng() * 1.9, x = Math.cos(t) * d * 1.15, y = Math.sin(t) * d * 0.8, q = rng() * TAU, l = 0.2 + rng() * 0.45; b.beam([x, y, 0], [x + Math.cos(q) * l, y + Math.sin(q) * l, 0.02 + rng() * 0.08], 0.05, 0.04, rng() > 0.4 ? WOOD : CLOTH); }
  for (const [x, y, h] of [[1.0, 1.8, 0.7], [-1.3, 1.5, 0.55]]) spear(b, [x, y, 0], h, rng() * 6, 0.25, { wood: WOOD });
});

/** Haus auf Rädern: Kasten, vier Räder, darüber Bügel mit Plane. Vorn ist a. */
function wagon(b, [x, y], a, rng, plain) {
  const f = frameAt([x, y, 0], a), L = 1.45, w = 0.42, n = plain ? 3 : 5, z0 = 0.52, arc = (v, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (i / n); return f(Math.cos(t) * w * 1.06 * k, v, z0 + Math.sin(t) * 0.54 * k); });
  b.box(f(0, 0, 0.24), a, w * 2, L, 0.28, { stuff: WOOD, edge: plain ? EDGE.NONE : EDGE.ALL }); const rows = (plain ? [-0.5, 0.5] : [-0.5, -0.17, 0.17, 0.5]).map((v, i) => arc(v * L * 1.02, 1 - 0.03 * (i % 2)));
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) b.quad(rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1], CLOTH, plain ? EDGE.NONE : EDGE.SIDES); for (const e of [rows[0], rows.at(-1)]) for (let i = 1; i < n; i++) b.quad(e[0], e[i], e[i + 1], lerp3(e[0], e[i + 1], 0.01), i > n / 2 - 1 && i < n / 2 + 1 && !plain ? DARK : CLOTH, EDGE.NONE);
  for (const v of [-0.34, 0.34]) for (const s of [-1, 1]) wheel(b, f(s * w * 1.12, v * L, 0.23), a, 0.23, { plain: true, thick: 0.05 }); if (!plain) b.beam(f(0, L * 0.5, 0.26), f(0.1, L * 0.92, 0.04), 0.045, 0.045, WOOD);
}
/** Streitwagen: offener Korb auf zwei großen Rädern, die Deichsel am Boden. */
function chariot(b, [x, y], a, plain) {
  const f = frameAt([x, y, 0], a), w = 0.24, up = 0.3; b.box(f(0, 0, 0.24), a, w * 2, 0.4, 0.05, { stuff: WOOD, ...NONE }); b.quad(f(-w, 0.2, 0.28), f(w, 0.2, 0.28), f(w * 0.9, 0.22, 0.28 + up), f(-w * 0.9, 0.22, 0.28 + up), CLOTH, EDGE.ALL); for (const s of [-1, 1]) { b.quad(f(s * w, -0.18, 0.28), f(s * w, 0.2, 0.28), f(s * w, 0.22, 0.28 + up), f(s * w, -0.12, 0.42), CLOTH, EDGE.ALL); wheel(b, f(s * w * 1.35, -0.03, 0.25), a, 0.25, { plain, thick: 0.04 }); } b.beam(f(0, 0.2, 0.24), f(0, 1.0, 0.03), 0.04, 0.04, WOOD);
}
/** Wagenburg der Ostlinge: Wagen im Kreis, ein Tor nach Südosten, Herd und Zelte innen, die Streitwagen außen. */
export const buildWagonFort = make(1856, (b, plain, rng) => {
  const n = 10; for (let i = 0; i < n; i++) { if (i === 1) continue; const a = (i / n) * TAU + 0.2, r = 2.75 + 0.08 * Math.sin(i * 5); wagon(b, [Math.cos(a) * r, Math.sin(a) * r * 0.96], a + S + (rng() - 0.5) * 0.12, rng, plain); }
  for (const [x, y, a] of [[4.0, 1.4, 0.3], [4.1, 3.0, 0.5], [2.5, 3.9, 0.7], [-3.9, 2.0, 2.4], ...(plain ? [] : [[-4.2, -0.6, 3.2], [-2.6, 3.7, 1.9]])]) chariot(b, [x, y], a, plain);
  tent(b, [-0.75, -0.7], 0.72, 1.05, 0.7, rng, { drum: 0.42, n: 9, plain }); tent(b, [0.85, -0.95], 0.6, 0.92, 1.9, rng, { drum: 0.38, n: 9, plain }); embers(b, [0.2, 0.55], 0.26, rng, { plain }); standard(b, [0.0, -1.6], 2.0, S, { stuff: ROCK, wide: 0.5, plain });
  if (plain) return; { const f = frameAt([0.2, 0.55, 0], 0.5); for (const [u, v] of [[-0.3, 0.1], [0.28, 0.12], [0, -0.3]]) b.beam(f(u, v, 0), f(0, 0, 0.72), 0.03, 0.03, WOOD); b.loft([ring(6, 0.07, 0.24, { cx: 0.2, cy: 0.55 }), ring(6, 0.13, 0.32, { cx: 0.2, cy: 0.55 }), ring(6, 0.11, 0.42, { cx: 0.2, cy: 0.55 })], { stuff: DARK, ...NONE }); }
  for (const [x, y] of [[-1.3, 0.9], [-1.1, 1.05], [1.3, 0.6], [1.45, 0.4]]) b.box([x, y, -0.02], rng() * 3, 0.26, 0.2, 0.2, { stuff: rng() > 0.5 ? WOOD : CLOTH, ...NONE }); for (let i = 0; i < 5; i++) spear(b, [3.3 + i * 0.13, 2.2 + i * 0.05, 0], 0.9, 0.4, 0.08, { wood: WOOD }); path(b, [[0.5, 0.9], [1.9, 2.1], [4.6, 4.4]], 0.4);
});

/** Lager der Variags von Khand: runde Zelte um das Zelt ihres Herrn, Feldzeichen, Speere in Garben. */
export const buildVariags = make(2332, (b, plain, rng) => {
  tent(b, [0, -0.6], 1.15, 1.75, S, rng, { drum: 0.7, n: 12, plain }); tent(b, [1.45, -1.0], 0.66, 1.05, S - 0.2, rng, { drum: 0.46, n: 9, plain });
  for (const [x, y, r, a] of [[-2.7, -1.7, 0.72, 0.8], [-3.4, 0.4, 0.68, 0.1], [-2.5, 2.2, 0.74, -0.6], [0.0, -3.0, 0.7, S], [2.4, -2.9, 0.68, 2.2], [3.6, -0.6, 0.72, W], [2.9, 1.7, 0.7, W + 0.5], [0.7, 3.2, 0.68, N]]) tent(b, [x, y], r, 1.0 + rng() * 0.15, a, rng, { drum: 0.4, n: 9, stuff: rng() > 0.45 ? CLOTH : ROCK, plain });
  embers(b, [0, 1.3], 0.28, rng, { plain }); embers(b, [-1.7, 0.3], 0.18, rng, { plain }); for (const s of [-1, 1]) standard(b, [s * 0.85, 0.75], 2.1, S, { stuff: ROCK, wide: 0.44, plain });
  if (plain) return; for (const [x, y] of [[1.5, 0.9], [-1.0, 2.2], [2.4, 0.3]]) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.beam([x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, 0], [x + Math.cos(a + 2.6) * 0.06, y + Math.sin(a + 2.6) * 0.06, 0.95], 0.025, 0.025, WOOD); }
  cart(b, [-0.9, 4.2], 0.4, 0.75, { load: CLOTH }); cart(b, [4.3, 1.0], 2.0, 0.75, { load: WOOD }); for (let i = 0; i < 9; i++) { const a = rng() * TAU; b.box([Math.cos(a) * 1.9, 0.6 + Math.sin(a) * 1.7, -0.03], rng() * 3, 0.24, 0.18, 0.18, { stuff: rng() > 0.5 ? WOOD : CLOTH, ...NONE }); }
});

/** Stehender Zwerg aus Stein: breite Schultern, langer Bart, die Axt vor sich. */
function dwarf(b, p, a, h, plain) {
  const f = frameAt(p, a), k = h / 3, e = { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.SIDES }, r = (w, d, z, o = 0) => [[-w, -d + o], [w, -d + o], [w, d + o], [-w, d + o]].map(([u, v]) => f(u * k, v * k, z * k));
  b.box(f(0, 0, -0.4), a, 1.5 * k, 1.25 * k, 0.4 + 0.3 * k, e); b.loft([r(0.5, 0.36, 0.3), r(0.52, 0.38, 1.1), r(0.66, 0.4, 1.95), r(0.5, 0.32, 2.2)], e).cap(r(0.5, 0.32, 2.2), STONE); b.loft([r(0.27, 0.27, 2.1), r(0.31, 0.3, 2.42), r(0.34, 0.33, 2.5), r(0.24, 0.24, 2.85), r(0.05, 0.05, 3.05)], e);
  if (plain) return; b.loft([r(0.1, 0.05, 1.0, 0.42), r(0.24, 0.07, 1.6, 0.42), r(0.28, 0.08, 2.35, 0.32)], { stuff: CLOTH, ...NONE }); for (const s of [-1, 1]) b.beam(f(s * 0.62 * k, 0.05 * k, 1.75 * k), f(s * 0.16 * k, 0.5 * k, 1.2 * k), 0.24 * k, 0.24 * k, STONE); b.beam(f(0, 0.56 * k, 0.3 * k), f(0, 0.561 * k, 1.4 * k), 0.1 * k, 0.1 * k, STONE); for (const s of [-1, 1]) b.quad(f(s * 0.04 * k, 0.6 * k, 0.42 * k), f(s * 0.4 * k, 0.6 * k, 0.3 * k), f(s * 0.44 * k, 0.6 * k, 0.86 * k), f(s * 0.04 * k, 0.6 * k, 0.72 * k), CLOTH, EDGE.ALL);
}
/** Stirnwand der Zwerge, in den Berg gesetzt: gestufter Umriss, Pfeiler, Tor mit gebrochenem Sturz. at: Mitte vorn am Boden, v zeigt nach vorn. */
function dwarfFront(b, p, a, { wide, high, deep, gate, tall, open = 0, plain = false }) {
  const f = frameAt(p, a), e = plain ? EDGE.NONE : EDGE.ALL, block = (u0, u1, v0, v1, z0, z1, stuff = STONE, edge = e) => b.box(f((u0 + u1) / 2, (v0 + v1) / 2, z0), a, u1 - u0, v1 - v0, z1 - z0, { stuff, edge }), w = wide / 2, g = gate / 2;
  for (const s of [-1, 1]) { const [x0, x1] = s < 0 ? [-w, -g] : [g, w]; block(x0, x1, -deep, 0, -0.6, high * 0.8); block(s < 0 ? -w - 0.35 : w - 0.55, s < 0 ? -w + 0.55 : w + 0.35, -deep, 0.35, -0.6, high * 0.92); if (!plain) for (const z of [0.3, 0.62]) block(s < 0 ? -w - 0.42 : w - 0.62, s < 0 ? -w + 0.62 : w + 0.42, -deep * 0.5, 0.42, high * z, high * z + 0.14, CLOTH, EDGE.NONE); block(s < 0 ? -g - 0.45 : g, s < 0 ? -g : g + 0.45, -0.1, 0.24, -0.4, tall * 0.98); }
  block(-g, g, -deep, 0, tall, high * 0.8); block(-w * 0.78, w * 0.78, -deep, 0.06, high * 0.8, high * 0.92); block(-w * 0.52, w * 0.52, -deep, 0.12, high * 0.92, high); block(-g - 0.6, g + 0.6, -0.1, 0.34, tall, tall + 0.3);
  const arch = (k, v, z, stuff) => { const q = g * k, pts = [[-q, 0], [q, 0], [q, tall * 0.72 * z], [q * 0.55, tall * z], [-q * 0.55, tall * z], [-q, tall * 0.72 * z]].map(([u, h]) => f(u, v, h)); for (let i = 1; i + 1 < pts.length; i++) b.quad(pts[0], pts[i], pts[i + 1], lerp3(pts[0], pts[i + 1], 0.01), stuff, EDGE.NONE); };
  arch(1.02, 0.02, 1, open ? DARK : STONE); if (!open) arch(0.86, 0.04, 0.93, WOOD); else for (const s of [-1, 1]) b.box(f(s * g * 1.0, g * 0.42, -0.02), a + s * 1.15, g * 0.9, 0.12, tall * 0.8, { stuff: WOOD, edge: e }); // Torflügel
  if (plain) return f; if (!open) { b.quad(f(-0.03, 0.055, 0), f(0.03, 0.055, 0), f(0.03, 0.055, tall * 0.9), f(-0.03, 0.055, tall * 0.9), DARK, EDGE.NONE); for (const s of [-1, 1]) for (const z of [0.2, 0.5]) { const c = [s * g * 0.42, tall * z], r = g * 0.28; b.quad(f(c[0], 0.06, c[1] - r), f(c[0] + r * 0.8, 0.06, c[1]), f(c[0], 0.06, c[1] + r), f(c[0] - r * 0.8, 0.06, c[1]), CLOTH, EDGE.ALL); } }
  for (const [u, v] of [[0, 0.13], ...(wide > 5 ? [[-w * 0.36, 0.07], [w * 0.36, 0.07]] : [])]) { const z = high * (u ? 0.86 : 0.96) - 0.02, r = high * 0.05; b.quad(f(u, v, z - r), f(u + r, v, z), f(u, v, z + r), f(u - r, v, z), CLOTH, EDGE.ALL); } // Rauten
  for (const s of [-1, 1]) for (const z of wide > 5 ? [0.36, 0.56] : [0.45]) opening(b, f, s * (g + (w - g) * 0.62 - 0.1), 0.01, high * z, 0.2, high * 0.1, { stuff: WINDOW });
  return f;
}
const HL = [5874, 1249.5], hl = under(HALLE, ...HL);
/** Zwergenhalle in den Orocarni: das Tor steht offen für Händler, zwei steinerne Wächter, davor Kisten und ein Karren. */
export const buildEastHall = make(1247, (b, plain, rng) => {
  const y = -5.0, f = dwarfFront(b, [0, y, 0], S, { wide: 4.0, high: 3.7, deep: 1.0, gate: 1.25, tall: 1.95, open: 1, plain }); opening(b, f, 0.12, 0.03, 0.02, 0.4, 0.34, { shape: "bogen", stuff: FIRE });
  backing(b, HL, HALLE, [0, y - 0.5], 2.1, (u) => (u < 1.0 ? 3.55 : 3.1), rng, plain);
  for (const s of [-1, 1]) dwarf(b, [s * 1.85, y + 1.0, 0], S, 1.9, plain); b.box([0, y + 1.0, -0.3], S, 2.5, 1.8, 0.4, { stuff: CLOTH, edge: plain ? EDGE.NONE : EDGE.ALL }); steps(b, [0, y + 2.5, -0.02], [0, y + 1.85, 0.1], 2.0, { n: 3, stuff: CLOTH, plain });
  if (plain) return; cart(b, [1.7, -1.7], 2.6, 0.75, { load: WOOD }); for (const [x, q] of [[-1.5, -2.4], [-1.75, -2.2], [-1.5, -2.05], [1.0, -2.3]]) b.box([x, q, -0.03], rng() * 3, 0.27, 0.22, 0.22, { stuff: WOOD, ...NONE }); scree(b, [0, -4.2], 2.6, 3.8, 20, rng, { z: (p, q) => hl(p, q), stuff: ROCK }); path(b, [[0, -1.6], [0.2, -0.2], [1.2, 2.4]], 0.42);
});

/** Reihe der Grabreiter: leere Rüstungen auf Pferdehäuten, von Pfählen getragen, über einem langen flachen Grab. */
export const buildGraveRiders = make(1752, (b, plain, rng) => {
  const g = mound(b, [0, 0.1, 0], 4.4, 1.5, 0.42, { plain }); const n = 6;
  for (let i = 0; i < n; i++) {
    const x = -3.05 + i * 1.22, y = 0.16 * Math.sin(i * 2.3), z = g(x, y), a = W - 0.55 + (rng() - 0.5) * 0.18, k = 2.6; if (i === 4) { b.beam([x, y, z - 0.1], [x + 0.15, y, z + 0.8], 0.08, 0.08, WOOD).beam([x + 0.3, y + 0.35, z], [x - 0.4, y + 0.6, z + 0.05], 0.07, 0.07, WOOD); if (!plain) { b.box([x - 0.05, y + 0.55, z], 0.6, 0.3, 0.25, 0.16, { stuff: STONE, ...NONE }); boulder(b, [x + 0.35, y + 0.7, z], 0.11, rng, STONE); } continue; } // einer ist umgefallen
    lifted(b, z + 0.42, () => horse(b, [x, y], a, k, CLOTH)); const f = frameAt([x, y, z], a);
    for (const v of [-0.26, 0.24]) b.beam(f(0, v, -0.1), f(0, v, 1.0), 0.07, 0.07, WOOD); const r = (w, d, h) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => f(u, v - 0.02, 1.16 + h)); b.loft([r(0.13, 0.1, 0), r(0.2, 0.13, 0.34), r(0.24, 0.13, 0.44), r(0.08, 0.07, 0.52)], { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
    b.loft([ring(5, 0.1, 1.68 + z, { cx: f(0, 0)[0], cy: f(0, 0)[1] }), ring(5, 0.11, 1.8 + z, { cx: f(0, 0)[0], cy: f(0, 0)[1] }), ring(5, 0.015, 2.0 + z, { cx: f(0, 0)[0], cy: f(0, 0)[1] })], { stuff: STONE, ...NONE }); if (plain) continue;
    b.beam(f(0, 0, 0.9), f(0, 0.001, 1.75), 0.05, 0.05, WOOD).beam(f(0.27, 0.0, 0.9), f(0.33, -0.1, 2.35), 0.035, 0.035, WOOD); const t = f(0.33, -0.1, 2.3), u = f(0.33, -0.72, 2.2); b.quad([t[0], t[1], t[2] - 0.26], [u[0], u[1], u[2] - 0.08], u, t, ROCK, EDGE.NONE); wheel(b, f(-0.3, 0.02, 1.32), a, 0.17, { plain: true, thick: 0.03 });
  }
  if (!plain) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + rng() * 0.2; boulder(b, [Math.cos(a) * 4.0, 0.1 + Math.sin(a) * 1.36, 0], 0.09 + rng() * 0.08, rng, STONE); }
});

/** Die Hand am Meer von Rhûn: vom steinernen König blieb der Unterarm mit der erhobenen Hand. Fischer trocknen ihre Netze daran. */
export const buildBorderHand = make(1431, (b, plain, rng) => {
  const a = 1.05, f = frameAt([0, 0, 0], a), e = { stuff: STONE, ...NONE }, n = plain ? 6 : 10, oval = (w, d, z, u = 0, v = 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU; return f(u + Math.cos(t) * w, v + Math.sin(t) * d, z); }); // Handfläche nach Osten, etwas nach Süden
  b.box([0, 0, -0.3], S, 2.3, 2.1, 0.65, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }).box([-0.05, 0, 0.35], S, 1.8, 1.65, 0.28, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  const hand = b.data.length; b.loft([oval(0.68, 0.66, 0.6), oval(0.6, 0.56, 0.95), oval(0.62, 0.58, 1.0), oval(0.62, 0.58, 1.12), oval(0.46, 0.4, 1.18), oval(0.4, 0.33, 1.7), oval(0.56, 0.31, 2.0), oval(0.72, 0.3, 2.45), oval(0.7, 0.25, 2.85)], e).cap(oval(0.7, 0.25, 2.85), STONE);
  const finger = (u, lean, long, w, z = 2.78, tip = 0) => { const at = (k, h) => { const c = f(u + lean * h, 0.03 + tip * h * h, z + h * long); return ring(plain ? 4 : 6, w * k, c[2], { cx: c[0], cy: c[1] }); }; b.loft([at(1, 0), at(0.94, 0.42), at(1, 0.47), at(0.86, 0.76), at(0.9, 0.8), at(0.5, 1)], { stuff: STONE, ...NONE }).cap(at(0.5, 1), STONE); };
  finger(-0.56, -0.3, 0.8, 0.15); finger(-0.19, -0.1, 1.05, 0.165); finger(0.18, 0.09, 1.12, 0.17); finger(0.54, 0.2, 0.32, 0.16); { const at = (k, u, v, z) => { const c = f(u, v, z); return ring(plain ? 4 : 6, 0.19 * k, c[2], { cx: c[0], cy: c[1] }); }; b.loft([at(1, 0.5, 0.02, 1.95), at(1, 0.9, 0.12, 2.35), at(0.85, 1.02, 0.17, 2.75), at(0.45, 1.02, 0.18, 3.02)], { stuff: STONE, ...NONE }).cap(at(0.45, 1.02, 0.18, 3.02), STONE); } // der Zeigefinger ist abgebrochen
  for (let o = hand; o < b.data.length; o += STRIDE) { b.data[o] *= 1.22; b.data[o + 1] *= 1.22; b.data[o + 2] = 0.6 + (b.data[o + 2] - 0.6) * 1.22; }
  if (plain) return; const net = (p, q, low) => { const m = 5; for (let i = 0; i < m; i++) { const t = (k) => lerp3(p, q, k / m).map((v, j) => (j === 2 ? v - 0.9 * Math.sin((k / m) * Math.PI) * 0.35 : v)), [c, d] = [t(i), t(i + 1)]; b.quad([c[0], c[1], Math.max(low, c[2] - 0.75)], [d[0], d[1], Math.max(low, d[2] - 0.75)], d, c, CLOTH, EDGE.ALL); } };
  for (const [x, y] of [[1.9, 1.7], [2.3, 0.1]]) b.beam([x, y, -0.1], [x, y, 1.15], 0.06, 0.06, WOOD); net(f(0.7, 0.3, 1.5), [1.9, 1.7, 1.1], 0.25); net([1.9, 1.7, 1.1], [2.3, 0.1, 1.1], 0.15);
  boulder(b, [-1.7, 0.9, 0], 0.42, rng, STONE); boulder(b, [-1.3, 1.6, 0], 0.26, rng, STONE); b.box([1.0, -1.7, -0.1], 0.5, 0.75, 0.45, 0.4, { stuff: STONE, edge: EDGE.ALL }); rubble(b, [0, 0.2, 0], 2.4, 22, rng, { size: 0.15 }); // Trümmer des Königs
});

/** Aschekegel: ein Nebenschlund aus loser Asche, im Krater glimmt es, ein alter Strom ist nach Südwesten ausgebrochen. */
const KG = [4328, 1763.6], kg = under(KEGEL, ...KG);
export const buildCinderCone = make(1770, (b, plain, rng) => {
  const first = b.data.length, n = plain ? 16 : 40, R = 3.0, HIGH = 2.5, out = 2.45, noise = noiseOf(rng), low = (a) => Math.exp(-((Math.atan2(Math.sin(a - out), Math.cos(a - out)) / 0.42) ** 2)); // hier ist der Rand ausgebrochen
  const at = (r, h, rough = 0.12) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + rough * (noise(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + 9) + 0.6 * noise(Math.cos(a) * 6 + 20, Math.sin(a) * 6 + h * 2)); return [Math.cos(a) * r * k, Math.sin(a) * r * k, h * (1 - 0.4 * low(a) * Math.min(1, h / HIGH)) - 0.05]; });
  const rows = (plain ? [[1, 0], [0.62, 0.34], [0.27, 1]] : [[1.06, -0.03], [0.86, 0.1], [0.68, 0.27], [0.53, 0.48], [0.39, 0.74], [0.29, 0.97], [0.25, 1]]).map(([r, h]) => at(R * r, HIGH * h)); b.loft(rows, { stuff: SOIL, ...NONE });
  b.loft([rows.at(-1), at(R * 0.2, HIGH * 0.93), at(R * 0.13, HIGH * 0.7)], { stuff: ROCK, ...NONE }); rounded(b, first, 0.1); b.cap(at(R * 0.13, HIGH * 0.7), DARK); b.cap(at(R * 0.065, HIGH * 0.72), FIRE);
  const flow = [[0.24, HIGH * 0.6], [0.45, HIGH * 0.4], [0.7, 0.4], [0.98, 0.08], [1.24, -0.12]], side = flow.map(([r, h], i) => { const a = out + 0.1 * Math.sin(i * 2), w = 0.14 + i * 0.07, c = [Math.cos(a) * R * r, Math.sin(a) * R * r]; return [-1, 0, 1].map((s) => [c[0] - Math.sin(a) * w * s, c[1] + Math.cos(a) * w * s, h + (s ? -0.06 : 0.14)]); }); const f0 = b.data.length; for (let i = 0; i + 1 < side.length; i++) for (const s of [0, 1]) b.quad(side[i][s], side[i][s + 1], side[i + 1][s + 1], side[i + 1][s], ROCK, EDGE.NONE); rounded(b, f0, 0.1);
  if (!plain) { heap(b, [2.9, 1.0], 0.95, 0.8, 0.6, rng, {}); scree(b, [0, 0], 2.4, 3.9, 44, rng, { size: 0.15 }); } drape(b, first, kg);
});

/** Verwehte Terrassen: niedrige Erdstufen mit zerbrochenen Trockenmauern, verdorrte Strünke. */
const TR = [4162.4, 1459.4], tr = under(TERRASSEN, ...TR);
export const buildTerraces = make(1465, (b, plain, rng) => {
  const noise = noiseOf(rng), m = plain ? 7 : 22;
  [[2.4, 3.4, 0.34], [1.15, 3.9, 0.4], [-0.1, 3.7, 0.38], [-1.35, 3.0, 0.32]].forEach(([y0, half, high], k) => {
    const pt = (i) => { const u = i / m, x = (u * 2 - 1) * half + 0.3 * k - 0.3, fade = Math.min(1, 5 * Math.min(u, 1 - u)), h = high * fade * (noise(x * 0.9 + k * 7, 3) > 0.38 ? 0.35 : 1); return { x, y: y0 - 0.05 * x * x + 0.12 * noise(x + k * 9, 1), h, w: Math.min(1, 0.08 + fade * (0.75 + 0.35 * noise(x * 1.3 + k * 3, 8))) }; }, first = b.data.length;
    for (let i = 0; i < m; i++) { const p = pt(i), q = pt(i + 1); for (const [d0, z0, d1, z1] of [[0, 1, 0.55, 0.85], [0.55, 0.85, 1.25, -0.08]]) b.quad([p.x, p.y - d0 * p.w, p.h * z0], [q.x, q.y - d0 * q.w, q.h * z0], [q.x, q.y - d1 * q.w, q.h * z1 - (z1 < 0 ? 0.03 : 0)], [p.x, p.y - d1 * p.w, p.h * z1 - (z1 < 0 ? 0.03 : 0)], SOIL, EDGE.NONE); }
    rounded(b, first, 0.2);
    for (let i = 0; i < m; i++) { const p = pt(i), q = pt(i + 1), h = Math.min(p.h, q.h) + 0.03; if (h < 0.12 || (!plain && rng() < 0.16)) continue; const a = Math.atan2(q.y - p.y, q.x - p.x), l = Math.hypot(q.x - p.x, q.y - p.y); for (let c = 0; c < (plain ? 1 : 2); c++) { const t = plain ? 0.5 : 0.3 + 0.4 * ((c + i) % 2) * 0.5; b.box([p.x + (q.x - p.x) * (0.5 + (c ? 0.08 : -0.06)), p.y + (q.y - p.y) * t + 0.04, c ? h * 0.5 : -0.12], a + S, l * (0.9 + rng() * 0.12), 0.2 - c * 0.04, plain ? h + 0.12 : c ? h * (0.4 + rng() * 0.3) : h * 0.5 + 0.12, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }); } }
    drape(b, first, tr);
  });
  if (plain) return; const stump = (x, y, h) => { const z = tr(x, y), top = [x + (rng() - 0.5) * 0.25, y + (rng() - 0.5) * 0.15, z + h], at = (p, r) => ring(5, r, p[2], { cx: p[0], cy: p[1] }); b.loft([at([x, y, z - 0.1], h * 0.13), at(lerp3([x, y, z], top, 0.6), h * 0.08), at(top, h * 0.035)], { stuff: WOOD, ...NONE }); for (let i = 0; i < 3; i++) { const t = rng() * TAU, p = lerp3([x, y, z], top, 0.45 + i * 0.17); b.beam(p, [p[0] + Math.cos(t) * h * 0.35, p[1] + Math.sin(t) * h * 0.35, p[2] + h * 0.28], h * 0.05, h * 0.05, WOOD); } };
  for (const [x, y, h] of [[-2.4, 1.5, 0.9], [-0.6, 1.75, 0.7], [1.7, 1.3, 1.0], [-1.5, 0.2, 0.8], [0.9, 0.3, 0.6], [2.6, 0.0, 0.85], [-0.7, -1.0, 0.75], [1.3, -1.1, 0.95], [-2.9, -1.4, 0.7], [0.2, -2.5, 0.8]]) stump(x, y, h);
  scree(b, [0, 0.6], 1.4, 4.3, 40, rng, { stuff: STONE, z: tr, size: 0.11 }); { const x = 3.4, y = 1.9, z = tr(x, y); b.box([x, y, z - 0.1], 0.3, 0.42, 0.42, 0.4, { stuff: STONE, edge: EDGE.ALL }).box([x, y, z + 0.3], 0.3, 0.28, 0.28, 0.02, { stuff: DARK, ...NONE }); } // alter Brunnen
});

// ------------------------------------------------------------------------------------------------ Eisenberge
const GT = [4630.6, 904.6], gt = under(TOR, ...GT);
/** Dáins Tor: hohe Stirnwand im Talschluss, zwei Könige aus Stein, Stufen, ein Vorhof mit Feuerschalen und Wehrmauern. */
export const buildDainsGate = make(2941, (b, plain, rng) => {
  const y = 0.1, z = 0.35; dwarfFront(b, [0, y, z], S, { wide: 6.2, high: 5.8, deep: 1.2, gate: 1.9, tall: 3.1, plain }); backing(b, GT, TOR, [0, y - 0.6], 3.3, (u) => (u < 1.6 ? 5.95 : 5.0), rng, plain);
  for (const s of [-1, 1]) { dwarf(b, [s * 2.0, y + 0.95, z], S, 2.8, plain); bastion(b, [s * 4.05, y + 0.3, z + 0.2], 0.68, 3.6, { n: 8, taper: 0.9, sink: 1.2, belts: [0.45], deck: CLOTH, rng, plain }); }
  b.box([0, y + 0.9, z - 0.9], S, 5.2, 1.7, 1.0, { stuff: CLOTH, edge: plain ? EDGE.NONE : EDGE.ALL }); steps(b, [0, y + 2.45, z - 0.05], [0, y + 1.72, z + 0.1], 2.6, { n: 4, stuff: CLOTH, plain });
  // Vorhof: niedrige Quadermauern zu beiden Seiten, sie folgen dem Hang
  for (const s of [-1, 1]) { const q = [[s * 4.1, 1.0], [s * 4.0, 2.6], [s * 3.0, 3.8]].map(([x, v]) => [x, v, Math.max(0.1, gt(x, v) - 0.1), Math.max(0.1, gt(x, v)) + 0.62]); ashlar(b, s < 0 ? q.reverse() : q, { thick: 0.36, row: 0.2, block: 0.46, jag: 0, batter: 0.04, both: true, sink: 0.5, lid: CLOTH, rng, plain }); }
  for (const [x, v] of [[-1.6, 2.4], [1.6, 2.4], [-2.6, 3.9], [2.6, 3.9]]) { const h = gt(x, v); column(b, [x, v, h], 0.17, 0.62, { plain }); b.loft([ring(6, 0.12, h + 0.6, { cx: x, cy: v }), ring(6, 0.27, h + 0.8, { cx: x, cy: v }), ring(6, 0.2, h + 0.79, { cx: x, cy: v })], { stuff: WOOD, ...NONE }).cap(ring(6, 0.2, h + 0.79, { cx: x, cy: v }), FIRE); }
  if (plain) return; lifted(b, z, () => { cart(b, [3.0, 2.7], 2.4, 0.7, { load: ROCK }); }); lifted(b, 0.34, () => path(b, [[0, 3.6], [0.3, 4.4], [1.6, 5.0], [3.6, 5.2]], 0.62)); scree(b, [0, 0.8], 4.2, 5.8, 30, rng, { stuff: ROCK, z: (p, q) => gt(p, q) });
});

const GR = [4697, 931.6], gr = under(GRUBE, ...GR);
/** Die Rote Grube: Sohle um Sohle ist der Hang abgetragen, unten steht rotes Wasser. Eine Rampe, Leitern, ein Göpel. */
export const buildRedPit = make(918, (b, plain, rng) => {
  const noise = noiseOf(rng), C = [0.6, 1.1], step = 0.74, rise = 0.68, soft = (t) => t * t * (3 - 2 * t);
  const level = (x, y) => { // Höhe der Sohlen: nach Norden steigen sie an, nach Süden ist die Grube offen
    const dx = x - C[0], dy = y - C[1], r = Math.hypot(dx * 0.92, dy) + 0.16 * noise(x * 1.3, y * 1.3), a = Math.atan2(-dy, dx * 0.92), lip = Math.max(0, gr(C[0] + Math.cos(a) * 4.7, C[1] - Math.sin(a) * 4.5)) + 0.25, open = soft(Math.max(0, Math.min(1, (Math.sin(a) + 0.25) / 0.75))), t = (r - 1.25) / step, k = Math.floor(t), e = Math.min(1, (t - k) / 0.24);
    return r < 1.25 ? { h: 0.1, r } : { h: 0.1 + Math.min(5, k + soft(e)) * Math.min(rise * open, lip / 5) * (1 + 0.06 * noise(x * 0.8 + 5, y * 0.8)), r, k };
  };
  fell(b, { at: GR, box: [GR[0] - 4.9, GR[1] - 4.7, GR[0] + 5.3, GR[1] + 2.6], step: plain ? 0.46 : 0.17, ground: GRUBE, height: (x, y, g) => { const q = level(x - GR[0], y - GR[1]), edge = 4.5 + 0.5 * noise(x * 0.9, y * 0.9), out = q.r - edge, h = out > 0 ? q.h - out * 2.2 : q.h; return h > g + 0.04 && (h > 0.25 || q.r < 1.7 + 0.5 * noise(x * 1.1 + 4, y * 1.1)) ? h : -1; }, stuffOf: (x, y, z, steep) => (steep > 0.5 ? (noise(x * 1.7, z * 5) > 0.1 ? STONE : ROCK) : noise(x * 1.2 + 30, y * 1.2) > -0.35 ? SOIL : ROCK) });
  const n = plain ? 9 : 18, rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = 0.92 + 0.12 * Math.sin(a * 3 + 1); return [C[0] + Math.cos(a) * r * 1.1, C[1] + Math.sin(a) * r, 0.17]; }); b.cap(rim, CLOTH); // rotes Wasser
  const on = (x, y) => Math.max(level(x, y).h, gr(x, y)); if (plain) return;
  for (const [a, r] of [[2.0, 1.75], [1.2, 2.5], [1.75, 3.25], [0.75, 3.2]]) { const p = [C[0] + Math.cos(a) * r, C[1] - Math.sin(a) * r], q = [C[0] + Math.cos(a) * (r + 0.42), C[1] - Math.sin(a) * (r + 0.42)], z0 = on(...p), z1 = on(...q) + 0.12, nx = Math.sin(a) * 0.09, ny = Math.cos(a) * 0.09; for (const s of [-1, 1]) b.beam([p[0] + nx * s, p[1] + ny * s, z0], [q[0] + nx * s, q[1] + ny * s, z1], 0.03, 0.03, WOOD); for (let i = 1; i < 5; i++) { const m = lerp3([...p, z0], [...q, z1], i / 5); b.beam([m[0] - nx, m[1] - ny, m[2]], [m[0] + nx, m[1] + ny, m[2]], 0.03, 0.03, WOOD); } } // Leitern
  { const x = -1.3, y = 1.8, f = frameAt([x, y, on(x, y)], -0.5); for (const [u, v] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) b.beam(f(u, v, -0.15), f(u * 0.4, v * 0.4, 1.5), 0.07, 0.07, WOOD); b.beam(f(-0.2, -0.3, 1.45), f(-0.2, 1.3, 1.62), 0.07, 0.07, WOOD).beam(f(-0.2, 1.22, 0.25), f(-0.2, 1.221, 1.6), 0.022, 0.022, DARK); crate(b, f, -0.5, -0.2, 1.22, 0.1, 0.26, 0.26, 0.2); wheel(b, f(0, 0, 1.15), -0.5, 0.3, {}); }
  for (const [x, y, a] of [[2.9, 1.6, 0.4], [-2.6, 1.7, 2.6]]) lifted(b, on(x, y), () => cart(b, [x, y], a, 0.55, { load: ROCK })); { const x = 3.7, y = 0.4; hovel(b, [x, y, on(x, y)], 2.6, 0.85, 0.6, 0.4, rng, { lit: true }); }
  scree(b, [0.4, 1.2], 1.2, 3.6, 40, rng, { z: on, stuff: ROCK, size: 0.1 });
});

/** Schmelzöfen: drei saubere Öfen der Zwerge in einer Reihe, dahinter die Beschickung, seitlich Hütte, Kohle und Barren. */
export const buildSmelters = make(935, (b, plain, rng) => {
  for (const [x, h] of [[-1.7, 2.3], [0, 2.7], [1.7, 2.3]]) furnace(b, [x, -0.8], 0.62, h, S, { n: 8, bands: CLOTH, glow: 0.4, plain });
  b.box([0, -1.85, -0.3], S, 5.0, 0.62, 1.35, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }); for (const x of [-1.7, 0, 1.7]) b.box([x, -1.45, 0.75], S, 0.36, 0.55, 0.3, { stuff: CLOTH, ...NONE }); // Rampe mit Stegen zu den Öfen
  for (let k = 0; k < (plain ? 2 : 6); k++) { const m = plain ? 2 : 6; b.box([2.5 + ((k + 0.5) / m) * 1.3, -1.85, -0.3], O, 0.6, 1.3 / m, 0.3 + 1.05 * (1 - (k + 0.6) / m), { stuff: STONE, ...NONE }); }
  house(b, [-3.0, 0.7, 0], O, 1.4, 0.95, 0.52, { wall: STONE, tiles: WOOD, roof: 0.42, chimney: true, windows: 2, plain }); if (plain) return;
  heap(b, [2.7, 0.6], 0.7, 0.55, 0.42, rng, { stuff: DARK }); heap(b, [-0.9, -2.9], 0.8, 0.5, 0.36, rng, { stuff: ROCK }); cart(b, [1.3, 1.15], 0.3, 0.6, { load: DARK });
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k; i++) b.box([-1.5 + i * 0.16 + k * 0.08, 0.95, k * 0.09], 0, 0.42, 0.12, 0.085, { stuff: ROCK, ...NONE }); path(b, [[-2.2, 0.8], [0, 0.75], [2.4, 1.3], [3.7, 1.0]], 0.3); scree(b, [0, -0.6], 2.6, 3.7, 14, rng, { stuff: STONE, size: 0.09 });
});

/** Brücke der Zwergenstraße: zwei gedrungene Bögen über den jungen Carnen, an den Enden kantige Wegsteine. */
export const buildDwarfBridge = make(907, (b, plain, rng) => {
  archBridge(b, [-2.1, 0.12], [2.0, -0.12], { wide: 0.95, arches: 2, rise: 0.34, high: 0.14, water: -0.5, rail: 0.17, pier: 0.3, stuff: STONE, road: CLOTH, plain });
  for (const [x, y] of [[-2.1, 0.75], [-2.15, -0.5], [2.05, 0.5], [2.0, -0.75]]) { const k = 0.2; b.box([x, y, -0.2], S, k * 2, k * 2, 0.85, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }).loft([[[-k, -k], [k, -k], [k, k], [-k, k]].map(([u, v]) => [x + u * 1.25, y + v * 1.25, 0.65]), [[-k, -k], [k, -k], [k, k], [-k, k]].map(([u, v]) => [x + u * 0.3, y + v * 0.3, 0.9])], { stuff: CLOTH, ...NONE }); }
  if (plain) return; path(b, [[-4.4, 0.45], [-3.2, 0.2], [-2.0, 0.12]], 0.62); path(b, [[1.9, -0.12], [3.2, -0.2], [4.4, -0.55]], 0.62); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, y = (rng() - 0.5) * 3.2; boulder(b, [s * (1.0 + rng() * 0.5), y, -0.18], 0.1 + rng() * 0.12, rng, STONE); }
});

const OW = [4893, 896], ow = under(WACHT, ...OW);
/** Ostwacht: ein kantiger Turm auf der Kuppe, oben der geschichtete Feuerkorb, daneben die Stube der Wache. */
export const buildEastWatch = make(896, (b, plain, rng) => {
  const z = ow(0, 0); bastion(b, [0, 0, z], 0.82, 3.7, { n: 8, taper: 0.8, sink: 1.5, lip: 1.22, belts: [0.36, 0.68], deck: CLOTH, rng, plain }); const f = frameAt([0, 0, z], S); opening(b, f, 0, 0.78, 0.12, 0.34, 0.66, { shape: "bogen" });
  if (!plain) for (const [a, h] of [[O, 1.7], [S, 2.1], [W, 1.5], [O, 2.75], [N, 2.4]]) opening(b, frameAt([0, 0, z], a), 0, 0.82 * Math.cos(Math.PI / 8) * (1 - 0.054 * h) + 0.05, h, 0.13, 0.32, { stuff: h === 2.1 ? WINDOW : DARK });
  const top = z + 3.75; b.loft([ring(6, 0.2, top), ring(6, 0.36, top + 0.42), ring(6, 0.3, top + 0.42)], { stuff: WOOD, edge: plain ? EDGE.NONE : EDGE.SIDES }).cap(ring(6, 0.3, top + 0.4), DARK); if (!plain) for (let i = 0; i < 7; i++) { const a = i * 0.9; b.beam([Math.cos(a) * 0.26, Math.sin(a) * 0.26, top + 0.3], [-Math.cos(a) * 0.1, -Math.sin(a) * 0.1, top + 0.82], 0.06, 0.06, WOOD); }
  const h = [-1.7, 0.5]; house(b, [...h, ow(...h)], S, 1.15, 0.8, 0.44, { wall: STONE, tiles: WOOD, roof: 0.36, sink: 0.9, windows: 1, plain }); if (plain) return;
  for (let i = 0; i < 6; i++) { const t = i / 6, x = -0.9 + 0.8 * t, y = 1.7 - 0.95 * t; b.box([x, y, ow(x, y) - 0.4], 2.27, 0.5, 0.24, 0.46, { stuff: STONE, ...NONE }); } scree(b, [0, 0], 1.0, 2.7, 26, rng, { z: ow, stuff: STONE, size: 0.13 });
});

// ------------------------------------------------------------------------------------------------ Namenloses in Gorgoroth
/** Orklager: Zelte und Hütten hinter einem halben Pfahlzaun, ein Feuer, ein Feldzeichen. */
const camp = (seed, turn) => make(seed, (b, plain, rng) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = (x, y) => [x * c - y * s, x * s + y * c], line = (k0, k1) => Array.from({ length: 7 }, (_, i) => { const a = turn + k0 + ((k1 - k0) * i) / 6, r = 2.75 + 0.18 * Math.sin(i * 2 + seed); return [Math.cos(a) * r, Math.sin(a) * r]; });
  palisade(b, line(-2.5, -0.5), { high: 0.72, stuff: WOOD, rng, plain }); palisade(b, line(0.3, 1.25), { high: 0.66, stuff: WOOD, rng, plain }); if (!plain) for (const k of [-2.7, 0.1, 1.45, 2.3]) fang(b, [Math.cos(turn + k) * 2.8, Math.sin(turn + k) * 2.8, 0], turn + k, 0.8, 0.07, 0.25);
  for (const [x, y, r, a] of [[-1.5, -0.9, 0.62, 0.7], [0.1, -1.6, 0.58, 1.5], [-1.7, 0.7, 0.55, -0.1]]) tent(b, at(x, y), r, 0.95 + rng() * 0.2, a + turn, rng, { plain }); hovel(b, at(1.6, -0.8), turn + 2.4, 1.05, 0.7, 0.44, rng, { lit: true, plain }); hovel(b, at(0.6, 1.8), turn - 1.7, 0.9, 0.62, 0.4, rng, { plain });
  embers(b, at(0.1, 0.1), 0.24, rng, { plain }); standard(b, at(1.0, 0.5), 1.6, turn + 1.2, { stuff: CLOTH, plain }); if (plain) return; cart(b, at(-0.7, 2.0), turn + 0.4, 0.6, { load: WOOD }); scree(b, [0, 0], 2.0, 3.6, 26, rng, { size: 0.09 });
});
export const buildOrcCamp1 = camp(3441, 0.4), buildOrcCamp2 = camp(3019, 2.5);
/** Grube: zwei Löcher, Abraum daneben, ein Bohlenweg zur Halde. */
const mine = (seed, turn) => make(seed, (b, plain, rng) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = (x, y, ...z) => [x * c - y * s, x * s + y * c, ...z]; pit(b, at(-0.9, 0.6), 0.85, rng, { hoist: turn + 0.3, plain }); pit(b, at(1.5, 1.3), 0.58, rng, { hoist: turn - 0.8, plain });
  heap(b, at(-0.6, -2.0), 1.5, 1.1, 1.05, rng, { turn, plain }); heap(b, at(1.6, -1.4), 1.2, 0.95, 0.75, rng, { turn: turn + 0.6, stuff: ROCK, plain }); trestle(b, at(0.2, 0.0, 0.3), at(-0.4, -1.7, 1.05), { plain }); hovel(b, at(-2.7, -0.3), turn + 0.2, 0.95, 0.66, 0.42, rng, { lit: true, plain });
  if (plain) return; cart(b, at(0.4, 2.3), turn + 1.0, 0.6, { load: ROCK }); embers(b, at(-1.9, 1.9), 0.18, rng); scree(b, [0, 0], 1.8, 3.6, 34, rng);
});
export const buildOrcPit1 = mine(1601, 0.2), buildOrcPit2 = mine(1602, 2.2);
