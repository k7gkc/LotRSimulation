/**
 * Zwei Öffnungen im Fuß der Weißen Berge (solid_quellen.js): der Ausgang der Pfade der Toten über Erech und die Quelle des
 * Morthond. Beide sind rohe Spalten im Fels, kein gebautes Tor wie der Eingang am Dwimorberg. Der Fels ringsum läuft ohne Naht in
 * die Wand des Geländes, siehe solid_crag.js. Maße in Daten-Pixeln um den Ort, z über der Ebene.
 *
 * STONE Fels, ROOF Fels im Schatten, WALL Schwarz im Schlund.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { landOf } from "./solid_hang.js";
import { crag, dense, facing, flankOf, plate, reveal, turned } from "./solid_crag.js";

/** Gelände in Zehnteln, Schritt 1, ab der genannten Ecke. */
const EXIT_LAND = [
  "72 56 58 53 42 43 31 22 21 12 8 3 4 4 4 4 4 3 3 3 5 5 9 10 17 23 33 42 50",
  "77 61 47 43 39 34 27 27 21 14 13 9 12 8 8 8 7 3 3 6 12 14 16 19 23 26 30 44 53",
  "83 67 52 42 41 49 45 37 30 23 23 16 17 14 13 12 3 3 3 15 19 22 26 30 33 38 39 44 57",
  "77 62 47 54 51 60 59 52 44 40 35 26 23 22 21 14 3 3 3 21 27 29 35 39 45 52 54 54 59",
  "69 60 62 67 62 64 70 70 62 51 42 45 39 26 17 25 11 11 11 28 34 39 42 51 57 62 64 61 58",
  "82 76 78 83 75 77 83 77 66 60 60 59 49 40 30 37 22 31 29 36 42 48 52 61 69 74 68 60 46",
  "97 90 92 97 94 100 102 85 73 71 68 68 63 53 52 41 31 43 33 46 46 55 58 68 78 75 70 59 46",
  "106 98 99 102 103 113 103 89 79 62 56 63 66 68 61 59 44 53 36 56 64 62 72 77 84 73 60 62 50",
  "112 100 91 98 103 100 91 82 69 54 41 48 66 74 75 71 59 57 52 54 75 75 77 74 67 69 62 55 56",
  "104 93 86 88 88 88 85 79 68 56 56 54 60 75 84 82 76 73 70 70 81 82 73 62 58 61 64 59 51",
  "78 70 61 67 79 96 96 90 80 73 72 72 67 71 81 88 93 89 85 84 85 77 64 58 57 57 60 62 54",
  "51 44 38 50 62 83 104 103 98 91 89 90 81 82 86 94 99 97 88 89 83 66 59 57 57 57 60 58 58",
  "29 23 22 34 45 65 83 96 89 96 100 95 90 87 92 95 94 90 75 64 66 61 57 57 57 57 57 59 55",
  "14 9 10 20 29 45 59 66 61 67 75 78 78 76 78 81 71 63 54 41 55 54 57 57 57 57 57 60 57",
  "5 3 3 10 15 31 45 43 38 35 27 23 24 23 24 24 22 23 34 32 31 53 53 57 57 57 57 59 61",
  "2 1 1 6 8 17 31 22 14 8 4 4 4 4 4 4 4 5 12 24 31 53 53 53 57 57 57 63 72",
  "1 0 1 3 4 8 14 6 4 4 4 4 4 4 4 4 4 4 4 8 22 31 53 53 53 57 61 71 88",
  "1 0 0 1 3 3 4 4 4 4 4 4 4 4 4 4 4 4 4 4 20 31 53 53 54 59 73 88 101",
  "0 0 0 1 2 2 3 4 4 4 4 4 4 4 4 4 4 4 4 5 22 32 36 56 61 71 88 107 116",
  "0 0 0 0 1 2 3 3 4 4 4 4 4 4 4 4 4 4 4 6 24 32 39 59 66 79 100 119 112",
  "0 0 0 0 0 1 2 3 4 4 4 4 4 4 4 4 4 4 4 6 25 34 36 40 56 68 89 105 95",
  "0 0 0 0 0 1 1 2 3 4 4 4 4 4 4 4 4 4 4 7 26 35 38 40 42 54 76 89 101",
  "0 0 0 0 0 0 1 2 2 3 4 4 4 4 4 4 4 4 4 10 29 35 37 37 43 62 72 81 93",
  "0 0 0 0 0 0 1 1 2 2 3 4 4 4 4 4 4 4 4 17 33 33 32 32 49 48 54 69 84",
  "0 0 0 0 0 0 0 1 1 2 2 3 3 4 4 4 4 4 6 21 29 28 27 27 36 35 49 60 76",
  "0 0 0 0 0 0 0 0 0 1 2 2 3 3 3 3 4 4 8 20 21 22 23 24 25 28 40 54 67",
  "0 0 0 0 0 0 0 0 0 0 1 1 2 2 2 3 3 3 8 14 13 12 12 16 23 29 41 55 70",
  "0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 2 2 2 6 7 6 6 10 23 33 40 50 60 76",
  "0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 3 6 9 11 17 33 50 61 64 76 77",
];
const SPRING_LAND = [
  "122 99 80 73 66 59 73 89 91 87 96 87 67 47 67 70 35 15 9 8 8 7 7 8 12 19 28 38 45 50 50",
  "132 110 100 90 81 75 81 91 79 68 84 80 56 33 57 69 51 29 15 8 7 7 7 8 8 10 12 15 19 24 26",
  "140 127 115 104 96 91 92 87 67 51 63 69 47 25 49 54 58 41 18 8 7 7 7 7 8 9 12 14 17 21 28",
  "155 141 131 121 106 91 76 70 63 56 38 51 39 21 35 54 59 41 16 8 7 7 7 7 7 9 11 13 18 28 45",
  "156 143 127 114 99 86 69 50 42 35 32 29 36 32 36 54 62 43 18 7 6 6 6 6 7 8 10 14 32 48 63",
  "136 125 116 98 86 73 63 70 63 56 53 50 56 50 65 57 65 48 19 7 5 5 5 6 6 8 12 29 48 64 54",
  "154 145 125 112 103 95 88 95 88 82 78 75 81 75 87 82 68 47 17 6 5 5 5 6 10 18 32 46 52 42 34",
  "167 157 141 132 128 121 114 121 114 108 104 101 106 101 109 106 85 48 17 6 5 5 5 5 15 30 38 36 29 27 29",
  "146 151 158 155 154 148 140 146 140 134 130 127 132 127 135 129 97 51 20 7 5 5 5 6 17 29 28 20 19 25 30",
  "122 128 136 147 153 155 161 171 168 162 156 152 158 154 160 142 93 49 18 5 3 3 3 4 15 32 34 28 20 26 31",
  "97 104 113 122 127 128 136 148 162 177 167 162 170 165 162 133 86 44 15 4 3 3 3 3 9 22 27 26 30 29 32",
  "72 77 87 97 101 103 109 122 147 154 146 143 146 143 142 126 91 48 18 5 3 3 1 1 3 16 32 45 46 35 34",
  "49 52 60 71 76 77 82 108 126 131 129 121 122 118 118 109 89 61 29 10 2 1 1 1 2 10 23 43 50 37 33",
  "39 32 54 51 54 50 72 89 100 106 107 100 100 95 95 90 77 60 35 12 2 1 1 1 1 4 11 21 27 26 31",
  "44 26 36 54 52 38 53 65 75 81 83 77 78 72 71 66 57 43 27 12 3 1 1 1 1 1 3 5 12 18 25",
  "48 38 41 48 44 34 41 45 60 62 58 52 53 46 46 42 36 27 19 11 5 2 1 1 2 2 3 5 9 15 23",
  "30 18 32 43 35 19 21 36 43 44 42 27 28 23 25 19 15 10 8 5 2 2 1 1 2 3 4 5 7 13 22",
  "43 30 35 27 19 8 8 19 26 24 23 10 8 5 14 18 4 5 4 4 3 3 3 3 3 4 4 5 7 13 21",
  "41 35 31 12 8 2 2 6 8 7 4 1 2 2 3 4 4 4 5 4 4 4 4 4 3 4 4 5 7 13 21",
  "25 11 11 4 2 5 10 12 5 1 1 1 2 2 3 3 4 4 4 4 4 4 4 4 3 3 4 4 7 13 22",
  "24 9 5 12 19 22 27 30 20 9 1 1 1 2 2 3 3 3 4 4 4 4 4 4 3 3 4 4 7 14 23",
  "20 5 2 1 1 1 6 17 9 1 0 1 1 1 2 2 2 3 3 3 4 4 4 4 3 3 3 3 8 13 21",
  "12 6 2 1 1 1 1 1 0 1 0 0 1 1 1 2 2 2 3 3 3 3 3 3 3 3 3 3 9 13 15",
  "15 7 2 1 1 1 0 0 0 0 0 0 0 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 7 9 9",
  "18 10 2 1 1 0 0 0 0 0 0 0 0 0 1 1 1 1 1 2 2 2 2 2 2 2 1 1 2 2 2",
  "22 13 4 1 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0",
  "27 18 9 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 0 0 0 0",
  "33 23 14 7 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "39 29 20 12 4 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "46 35 26 17 8 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0",
  "54 42 31 21 13 6 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0",
];

/** Öffnung in einer Wand: at Ort, face Blickrichtung, land Gelände, sill Höhe der Schwelle, mouth Umriss [x, z] über der Schwelle, von links nach rechts. */
function gap({ at, face, land, sill, mouth, out = 0.5, seed, side = 2.6, up = 1.6, rough = 2 }) {
  const into = facing(face), slope = (x, y) => { const [u, v] = into(x, y + out); return land(u + at[0], v + at[1]); };
  const flank = flankOf(slope, { x0: -7, x1: 7, z0: sill - 1.2, z1: sill + 11, south: 1.2, north: -9 });
  const placed = (b) => { for (let o = 0; o < b.data.length; o += STRIDE) b.data[o + 1] += out; return turned(b, face); };
  const hole = mouth.map(([x, z]) => [x, z + sill]), wide = (k, d = 0) => { const n = hole.length, mx = hole.reduce((m, p) => m + p[0] / n, 0); return hole.map(([x, z]) => [mx + (x - mx) * k, sill + (z - sill) * (1 + (k - 1) * 0.7) + d]); };
  return {
    ground: (x, y) => slope(x, y), placed, hole, wide,
    /** Fels ringsum, sein innerer Rand ist die Öffnung selbst. */
    rock(plain) {
      const b = new Solid(), noise = noiseOf(dice(seed));
      crag(b, { rim: dense([...wide(1.02).map(([x, z], i, l) => [x, i === 0 || i === l.length - 1 ? z - 0.7 : z])], plain ? 0.7 : 0.2), front: (x, z) => 0.12 - Math.max(0, z - sill - 2) * 0.5, flank, noise, side, up, down: 0.7, rings: plain ? 7 : 16, rough, stuffOf: () => STUFF.STONE });
      return b;
    },
    /** Schlund: erst Fels im Schatten, dahinter nur noch Schwarz. */
    throat(b, deep) {
      reveal(b, hole, 0.3, wide(0.9), -0.3, STUFF.ROOF);
      const first = b.data.length;
      reveal(b, wide(0.9), -0.3, wide(0.74), deep, STUFF.WALL); plate(b, wide(0.76), deep + 0.01, STUFF.WALL);
      for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0; b.data[o + 4] = 0.25; b.data[o + 5] = 0.97; } // kein Glanz, keine Federstriche
    },
  };
}
const strew = (b, g, rng, n, spots) => { for (let i = 0; i < n; i++) { const [cx, cy, r] = spots[i % spots.length], a = rng() * 6.28, d = Math.sqrt(rng()) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7; boulder(b, [x, y, g.ground(x, y) + 0.02], 0.13 + rng() ** 2 * 0.3, rng, rng() < 0.6 ? STUFF.STONE : STUFF.ROOF); } };
const menhir = (b, g, [x, y, h, w, lean], a) => { const z = g.ground(x, y), at = (k, t) => ring(5, w * k, z + h * t, { cx: x + lean * t, cy: y + lean * 0.3 * t, rot: a }); b.loft([at(1.05, -0.4), at(1, 0.3), at(0.8, 0.8), at(0.28, 1)], { stuff: STUFF.STONE, edge: EDGE.NONE }); };

/** Ausgang der Pfade der Toten: hoher schiefer Spalt in der Südwand, davor der Weg hinab nach Erech. */
export const EXIT = [3668.2, 1776.4];
const exit = gap({ at: EXIT, face: Math.PI * 0.5, land: landOf(EXIT_LAND, 3654, 1762), sill: 0.45, seed: 2952, out: 1.5, side: 2.6, up: 1.8, rough: 1.3,
  mouth: [[-1.35, 0], [-1.45, 1.1], [-1.25, 2.1], [-0.75, 3.0], [-0.1, 3.8], [0.35, 3.4], [0.9, 2.5], [1.25, 1.4], [1.3, 0]] });
export const buildExitRock = (plain = false) => exit.placed(exit.rock(plain));
export function buildExit(plain = false) {
  const b = new Solid(), rng = dice(815);
  exit.throat(b, -0.62);
  for (const [i, m] of [[-2.0, 1.3, 1.7, 0.3, -0.12], [1.95, 1.5, 1.3, 0.28, 0.16]].entries()) menhir(b, exit, m, i * 2 + 0.4); // zwei Steine am Weg, sonst nichts von Menschenhand
  if (!plain) strew(b, exit, rng, 16, [[-1.9, 0.9, 0.9], [1.9, 1.0, 1.0], [-2.8, 1.6, 0.9], [2.9, 1.5, 0.8]]);
  return exit.placed(b);
}

/** Quelle des Morthond: breite niedrige Höhle, aus der das Wasser über eine Schwelle in den Bach fällt. */
export const SPRING = [3598.6, 1806.2];
const spring = gap({ at: SPRING, face: Math.PI * 0.42, land: landOf(SPRING_LAND, 3584, 1790), sill: 0.6, seed: 2953, out: 2.3, side: 2.8, up: 1.9, rough: 1.4,
  mouth: [[-2.1, 0], [-2.2, 1.2], [-1.75, 2.3], [-0.95, 3.0], [0.0, 3.3], [0.95, 2.9], [1.7, 2.1], [2.05, 1.1], [2.0, 0]] });
export const buildSpringRock = (plain = false) => spring.placed(spring.rock(plain));
export function buildSpringMouth(plain = false) {
  const b = new Solid(), rng = dice(816), lip = 1.55, n = plain ? 4 : 10;
  spring.throat(b, -0.95);
  const X = (i, k) => (i / n - 0.5) * 2 * k, at = (i, y, z, k) => [X(i, k) + 0.05 * Math.sin(i * 2.1), y + 0.06 * Math.sin(i * 1.7), z];
  for (let i = 0; i < n; i++) { // schwarzes Wasser im Berg, die Schwelle, der Fall
    b.quad(at(i, -0.1, lip, 0.95), at(i + 1, -0.1, lip, 0.95), at(i + 1, -0.9, lip, 0.95), at(i, -0.9, lip, 0.95), STUFF.WATER, EDGE.NONE);
    for (const [k, y0, z0, y1, z1, w0, w1] of [[0, -0.1, lip, 0.22, lip - 0.12, 0.95, 0.98], [1, 0.22, lip - 0.12, 0.42, 0.95, 0.98, 1.02], [2, 0.42, 0.95, 0.5, 0.3, 1.02, 1.08]]) {
      const first = b.data.length; b.quad(at(i, y1, z1, w1), at(i + 1, y1, z1, w1), at(i + 1, y0, z0, w0), at(i, y0, z0, w0), STUFF.FALL, EDGE.NONE);
      [[i, k + 1], [i + 1, k + 1], [i + 1, k], [i, k + 1], [i + 1, k], [i, k]].forEach(([u, v], o) => { b.data[first + o * STRIDE + 6] = (u / n) * 2.2; b.data[first + o * STRIDE + 7] = 0.12 + v * 0.29; });
    }
  }
  for (const s of [-1, 1]) boulder(b, [s * 1.2, 0.35, 0.8], 0.42, rng, STUFF.ROOF);
  if (!plain) strew(b, spring, rng, 24, [[-2.1, 1.1, 1.1], [2.1, 1.0, 1.0], [-1.5, 2.2, 0.8], [1.7, 2.3, 0.8], [-3.2, 1.4, 0.9]]);
  return spring.placed(b);
}
