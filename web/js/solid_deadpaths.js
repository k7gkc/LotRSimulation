/**
 * Die Pfade der Toten (solid_deadpaths.js): das Dunkle Tor im Fuß des Dwimorbergs. Ein breiter Bogen aus rohen, helleren
 * Blöcken auf zwei Pfosten, darüber ein Sturz mit verwitterten Zeichen, dahinter nichts als Schwarz. Davor der Dimholt, enge schwarze Tannen, und mitten im Weg ein einzelner Stein. Der Weg von Dunharg
 * nach Süden läuft westlich vorbei und bleibt frei. Maße in Daten-Pixeln um AT.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { landOf } from "./solid_hang.js";
import { crag, dense, facing, flankOf, plate, reveal, turned } from "./solid_crag.js";

const AT = [3677.5, 1760.1], FACE = Math.PI * 0.72; // Die Wand schaut nach Südwesten zum Weg
/** Gelände in Zehnteln, Schritt 1, ab (3664, 1748). */
const LAND = [
  "56 53 52 54 40 20 7 3 3 7 17 31 45 53 52 44 45 50 52 56 62 67 69 64 61 60 58",
  "62 60 61 59 41 21 7 3 3 7 17 31 46 55 54 47 49 54 57 61 62 58 53 46 45 54 66",
  "68 65 66 60 39 20 7 3 3 7 18 33 47 53 52 51 52 56 61 66 68 61 52 46 44 54 71",
  "72 65 64 57 39 21 8 3 3 7 18 33 46 46 45 52 55 58 63 69 78 80 73 68 63 63 75",
  "69 59 52 45 35 21 8 3 3 8 19 31 40 44 45 51 59 62 66 73 89 101 98 93 86 78 78",
  "59 50 40 31 25 19 9 3 3 9 16 21 30 42 50 55 61 64 68 78 100 120 124 119 108 95 89",
  "48 38 30 19 11 10 6 3 3 6 12 17 24 36 49 58 63 66 70 83 110 134 144 139 125 113 110",
  "37 23 14 8 3 3 3 3 3 3 7 12 18 29 41 53 62 68 72 87 117 144 156 151 141 135 135",
  "25 9 3 3 3 3 3 3 3 3 3 3 8 19 31 45 62 70 74 92 123 147 153 149 144 142 148",
  "10 3 3 3 3 3 3 3 3 3 3 3 3 8 22 40 60 73 79 97 125 141 140 134 130 134 149",
  "3 3 3 3 3 3 3 3 3 3 3 3 3 3 13 34 57 78 87 100 118 125 124 122 123 131 148",
  "3 3 3 3 3 3 3 3 3 3 3 3 3 3 8 24 49 73 86 95 100 102 103 107 115 124 137",
  "3 3 3 3 3 3 3 3 3 3 3 3 3 3 8 19 35 57 72 81 81 79 80 86 96 107 119",
  "4 3 3 3 3 3 3 3 3 3 3 3 3 4 9 18 26 39 55 70 71 62 60 69 79 89 101",
  "7 4 3 3 3 3 3 3 3 3 3 3 4 7 12 18 25 34 47 65 73 63 62 71 79 87 95",
  "10 7 5 4 3 3 3 3 3 3 4 6 7 11 16 22 28 37 47 61 76 78 79 85 86 87 89",
  "13 9 8 7 5 5 4 3 3 4 7 9 11 15 20 27 32 39 49 60 76 85 85 83 78 73 72",
  "15 12 11 10 8 9 6 3 3 6 11 12 14 18 24 33 40 45 53 64 75 78 74 70 64 61 62",
  "18 15 14 13 12 13 8 3 3 7 14 15 15 21 27 36 44 51 56 60 65 65 60 58 58 57 60",
  "21 18 17 16 16 16 10 3 3 8 16 18 16 22 30 37 45 50 51 47 51 56 55 54 56 57 60",
  "23 21 20 20 19 15 7 3 3 10 20 22 21 25 30 38 44 46 41 36 38 48 54 54 55 56 60",
  "25 24 23 23 21 11 3 3 3 11 23 27 26 28 33 39 41 40 35 32 31 42 53 54 54 56 60",
  "23 25 22 22 22 11 3 3 5 12 25 31 29 29 31 36 36 32 31 31 31 36 47 53 54 55 59",
  "14 18 18 22 19 7 3 3 8 18 29 33 30 25 22 26 31 28 28 30 31 31 41 52 54 56 61",
];
const land = landOf(LAND, 3664, 1748), into = facing(FACE), ground = (x, y) => land(x + AT[0], y + AT[1]);
const SIDE = -0.95, OUT = 0.6; // so weit nach Westen und nach vorn gerückt, sonst steht der Hang im Eingang
const slope = (x, y) => { const [u, v] = into(x + SIDE, y + OUT); return ground(u, v); }; // Höhe im gedrehten Bau
const flank = flankOf(slope, { x0: -6, x1: 6, z0: -0.5, z1: 11, south: 0.4, north: -9 });
/** Dreht das Tor in die Wand. */
const placed = (b) => { for (let o = 0; o < b.data.length; o += STRIDE) { b.data[o] += SIDE; b.data[o + 1] += OUT; } return turned(b, FACE); };

const SILL = 0.7, WIDE = 1.22, SPRING = 1.35, RISE = 1.15; // Schwelle, halbe Breite der Öffnung, Höhe der Pfosten, Stich des Bogens
/** Weiter, etwas schiefer Bogen: Punkte vom linken zum rechten Kämpfer, out nach außen versetzt. */
const vault = (out, n) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * (WIDE + out), SILL + SPRING + Math.sin(a) ** 0.85 * (RISE + out) * (1 + 0.04 * Math.sin(i * 3 + 1))]; });
const mouthOf = (n, k = 1) => [[-WIDE, SILL - 0.1], ...vault(0, n), [WIDE, SILL - 0.1]].map(([x, z]) => [x * k, SILL + (z - SILL) * k]);
const RIM = [[-1.75, SILL - 0.7], [-1.95, SILL + 1.3], [-1.85, SILL + 2.7], [-1.35, SILL + 3.45], [-0.3, SILL + 3.62], [0.7, SILL + 3.5], [1.5, SILL + 3.3], [1.9, SILL + 2.5], [1.92, SILL + 1.3], [1.8, SILL - 0.7]];

export function buildDeadRock(plain = false) {
  const b = new Solid(), noise = noiseOf(dice(2951));
  crag(b, { rim: dense(RIM, plain ? 0.8 : 0.22), front: (x, z) => 0.05 - Math.max(0, z - 4.2) * 1.0, flank, noise, side: 2.9, up: 1.0, down: 0.9, rings: plain ? 6 : 15, rough: 2.3, stuffOf: () => STUFF.STONE });
  return placed(b);
}

/** Alles in der Fläche von first an liegt im Schwarzen: gleiche Richtung, kein Glanz, keine Federstriche. */
const black = (b, first) => { for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0.25; b.data[o + 4] = 0; b.data[o + 5] = 0.97; } };
/** Roher Block zwischen vier Ecken [x, z] der Stirn, von y0 (hinten) bis y1 (vorn), vorn etwas kleiner: gebrochene Kanten. */
function hewn(b, face, y0, y1, plain, stuff = STUFF.STONE) {
  const [mx, mz] = [0, 1].map((c) => face.reduce((m, p) => m + p[c] / face.length, 0)), ringAt = (k, y) => face.map(([x, z]) => [mx + (x - mx) * k, y, mz + (z - mz) * k]);
  b.loft([ringAt(1, y0), ringAt(1, y1 - 0.09), ringAt(0.9, y1)], { stuff, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(ringAt(0.9, y1), stuff);
}

export function buildDeadDoor(plain = false) {
  const b = new Solid(), rng = dice(3018), n = plain ? 5 : 7, mouth = mouthOf(n), DEEP = -0.95;
  // Schlund: gleich hinter dem Rahmen dunkler Fels, danach nichts mehr
  reveal(b, mouth, 0.1, mouthOf(n, 0.97), -0.22, STUFF.ROOF);
  const first = b.data.length;
  reveal(b, mouthOf(n, 0.97), -0.22, mouthOf(n, 0.86), DEEP, STUFF.WALL); plate(b, mouthOf(n, 0.87), DEEP + 0.01, STUFF.WALL);
  b.quad([-WIDE, 0.12, SILL - 0.02], [WIDE, 0.12, SILL - 0.02], [WIDE * 0.86, DEEP, SILL], [-WIDE * 0.86, DEEP, SILL], STUFF.WALL, EDGE.NONE);
  black(b, first);
  // Rahmen: zwei Pfosten aus je einem Stein, darüber breite Keilsteine, jeder etwas anders gesetzt
  const off = (k) => (plain ? 0 : (rng() - 0.5) * k);
  for (const s of [-1, 1]) { // links ein einziger Stein, rechts zwei, der obere verschoben
    const x = (k) => s * (WIDE + k), z = s < 0 ? SILL + SPRING : SILL + 0.72;
    hewn(b, [[x(0), SILL - 0.6], [x(0.72), SILL - 0.6], [x(0.52), z - 0.06], [x(-0.02), z]], -0.3, 0.46, plain);
    if (s > 0) hewn(b, [[x(-0.05), z + 0.02], [x(0.6), z - 0.04], [x(0.44), SILL + SPRING + 0.05], [x(0), SILL + SPRING]], -0.3, 0.34, plain);
  }
  const low = vault(0, n), high = vault(0.52, n);
  for (let i = 0; i < n; i++) { const t = off(0.26), key = i === (n - 1) / 2 ? 0.12 : 0; hewn(b, [low[i], low[i + 1], [high[i + 1][0], high[i + 1][1] + t + key], [high[i][0], high[i][1] + t + key]], -0.3, 0.34 + key + off(0.2), plain); }
  // Sturz über dem Bogen: eine schwere Platte, rechts abgebrochen, darauf halb verwitterte Zeichen
  const Z = SILL + SPRING + RISE + 0.62;
  hewn(b, [[-1.86, Z + 0.1], [-0.6, Z - 0.02], [1.2, Z - 0.1], [1.5, Z + 0.12], [1.08, Z + 0.34], [0.7, Z + 0.6], [-0.7, Z + 0.68], [-1.7, Z + 0.6]], -0.5, 0.46, plain);
  if (!plain) {
    for (const [x, k, l] of [[-1.3, 0.13, 0.4], [-0.95, 0.1, -0.5], [-0.6, 0.14, 0.2], [-0.2, 0.12, 0], [0.18, 0.15, -0.4], [0.55, 0.1, 0.5], [0.88, 0.12, 0.1]]) b.quad([x - 0.035, 0.475, Z + 0.27 - k], [x + 0.03, 0.475, Z + 0.27 - k], [x + 0.03 + k * l, 0.475, Z + 0.27 + k], [x - 0.03 + k * l, 0.475, Z + 0.27 + k], STUFF.ROOF, EDGE.NONE);
    for (let i = 0; i < 3; i++) for (const [x0, x1] of [[-1.35, -0.42], [-0.38, 0.5], [0.54, 1.3]]) { // ausgetretene Stufen aus einzelnen Platten, manche abgesackt oder fort
      if (i === 2 && x0 > 0) continue;
      const y = 0.14 + i * 0.4 + rng() * 0.05, l = y + 0.38 + rng() * 0.08, h = () => SILL - 0.02 - i * 0.18 - rng() * 0.07, q = [[x0 - i * 0.05, y, h()], [x1, y, h()], [x1, l, h()], [x0 - i * 0.05, l, h()]];
      b.quad(...q, STUFF.STONE, EDGE.NONE).quad([q[3][0], l, -0.3], [q[2][0], l, -0.3], q[2], q[3], STUFF.ROOF, EDGE.NONE);
    }
  }
  placed(b);
  // Der einzelne Stein mitten im Weg, dazu ein paar umgesunkene der alten Reihe
  const menhir = (x, y, h, w, lean, turn) => { const z = ground(x, y), at = (k, t) => ring(5, w * k, z + h * t, { cx: x + lean * t, cy: y + lean * 0.4 * t, rot: turn }); b.loft([at(1.05, -0.3), at(1, 0.35), at(0.78, 0.82), at(0.3, 1)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES }).cap(at(0.3, 1), STUFF.STONE); };
  menhir(-3.0, 1.5, 1.35, 0.26, 0.1, 0.4);
  if (plain) return b;
  for (const [x, y, h, l] of [[-4.2, 2.5, 0.42, 0.14], [-4.4, 0.7, 0.34, -0.12], [-1.7, 1.75, 0.38, -0.16], [-2.2, 0.0, 0.3, 0.12]]) menhir(x, y, h, 0.13, l, x);
  for (let i = 0; i < 9; i++) { const a = rng() * 6.28, d = 1.4 + rng() * 1.3, x = Math.cos(a) * d, y = Math.sin(a) * d; if (x + y * -0.6 < 0.6 && x < 0.3) continue; boulder(b, [x, y, ground(x, y)], 0.12 + rng() * 0.16, rng, STUFF.ROOF); }
  return b;
}

/** Kaum sichtbarer kalter Schimmer im Eingang, nur bei Nacht. */
export function buildDeadGleam() {
  const b = new Solid(), low = [[-0.8, SILL], [-0.66, SILL + 0.5], [-0.16, SILL + 0.85], [0.4, SILL + 0.58], [0.78, SILL]];
  plate(b, low, -0.9, STUFF.STONE);
  return placed(b);
}

/** Tanne: schmal und schwarz, die Zweige hängen in drei bis vier Stufen. */
export function fir(b, [x, y, z], high, rng, plain, leaf = STUFF.STONE) {
  const n = plain ? 5 : 7, tiers = plain ? 2 : 4, lean = (rng() - 0.5) * 0.06 * high;
  b.loft([ring(4, high * 0.035, z - 0.1, { cx: x, cy: y }), ring(4, high * 0.03, z + high * 0.3, { cx: x, cy: y })], { stuff: STUFF.DARK, edge: EDGE.NONE });
  for (let k = 0; k < tiers; k++) {
    const t = k / tiers, r = high * 0.25 * (1 - t * 0.78), low = z + high * (0.14 + t * 0.72), top = Math.min(z + high, low + high * (0.42 - t * 0.1)), rot = rng() * 6, cx = x + lean * t, cy = y;
    const skirt = ring(n, r, low, { cx, cy, rot }).map(([a, c, h], i) => { const j = 0.78 + rng() * 0.4; return [cx + (a - cx) * j, cy + (c - cy) * j, h - (i % 2 ? 0.05 : 0) * high]; });
    b.loft([skirt, ring(n, r * 0.06, top, { cx, cy, rot })], { stuff: leaf, edge: EDGE.NONE });
  }
}
const ROAD = (y) => -5.5 + 0.35 * Math.sin(y * 0.3); // so weit westlich läuft der Weg der Karte
export function buildDimholt(plain = false) {
  const b = new Solid(), rng = dice(1370), set = [];
  for (let i = 0; i < 900 && set.length < 46; i++) {
    const x = -10.4 + rng() * 13.5, y = -3.6 + rng() * 10.6, z = ground(x, y), lane = Math.abs(y - (1.6 + (x + 3) * -0.42)); // Schneise vom Weg zum Tor
    if (Math.abs(x - ROAD(y)) < 0.95 || (x > -5.6 && x < 1.2 && lane < 1.15) || z > 2.6 || (x > -1.6 && y < 1.5) || rng() > 1.25 - Math.hypot(x + 3, y - 2) / 9 || set.some(([u, v]) => Math.hypot(u - x, v - y) < 0.72)) continue;
    set.push([x, y, z]);
  }
  set.forEach((p, i) => { const h = 1.05 + rng() * 0.75; if (!plain || i % 2 === 0) fir(b, p, h, rng, plain); });
  return b;
}
