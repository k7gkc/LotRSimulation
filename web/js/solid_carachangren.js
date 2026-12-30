/**
 * Carach Angren, die Isenmünde (solid_carachangren.js): Wall, Tor und Warten (buildCarachAngren) und die Erdwerke mit Graben und Felsschultern
 * (buildCarachGround). Hier rücken die Gebirge auf siebzehn Daten-Pixel zusammen, die Sperre schließt den Kessel Udûn gegen Gorgoroth.
 * Der Wall läuft von Westen nach Osten und verschwindet an beiden Enden im Berg. Davor im Süden liegt der Graben mit einer einzigen Brücke.
 * Alle Punkte stehen als Orte der Karte im Code.
 *
 * Stoffe: Am Wall ist STONE Mauerwerk, WALL die abgetretenen Gänge, ROOF Eisen und altes Holz. In den Erdwerken ist STONE der Fels, weil nur
 * dieser Stoff je Kartenstil einen eigenen Ton haben kann, ROOF die Fahrbahn, ROCK dieselbe Erde im Graben, GREEN aufgeworfene Erde.
 */

import { EDGE, STRIDE, STUFF, Solid } from "./solid_kit.js";
import { dice, frameAt, opening, rubble, steps } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { along, bastion, curtain, fang, fell, landOf, soft } from "./solid_hang.js";

const { STONE, DARK, FIRE, ROOF: IRON, WALL: DECK, GREEN: SOIL } = STUFF, ROCK = STUFF.STONE, ROAD = STUFF.ROOF, PIT = STUFF.ROCK;
const AT = [4237.4, 1748.6], AXIS = 1748, GATE = 4237.8, SILL = 0.55; // Mitte beider Körper wie in orte/festungen.js, Lage des Walls, Tor, Höhe der Schwelle
const SOUTH = Math.PI / 2;

const ground = landOf([
  "5 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 8 12 12 10 13 16 18 23 30 40 53 65 77 90 104",
  "9 4 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2 5 5 5 8 11 14 16 23 38 55 70 80 89 98 105",
  "19 13 6 2 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 7 11 16 21 26 35 52 69 81 84 87 93 96",
  "37 30 20 7 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 3 7 12 17 24 32 43 60 73 75 72 72 77 84",
  "57 44 26 12 7 3 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1 4 8 11 16 23 28 37 49 57 56 55 59 65 76",
  "65 43 27 23 23 15 5 2 0 1 1 1 1 1 0 0 0 0 0 0 2 4 5 8 15 20 19 20 27 38 40 40 49 60 73",
  "61 44 41 45 43 31 16 8 6 7 5 2 2 1 1 0 0 0 0 1 2 3 3 7 12 13 16 24 32 43 46 42 50 65 78",
  "65 60 64 65 59 46 32 21 16 11 5 3 3 2 2 2 1 0 0 1 2 3 3 5 9 11 23 45 61 69 70 63 62 72 85",
  "81 81 83 82 73 59 45 31 18 7 2 2 3 2 2 2 2 1 0 1 2 3 3 3 7 17 32 58 83 97 96 86 78 82 94",
  "101 99 99 93 80 65 47 28 13 4 2 2 2 2 2 3 2 1 1 1 2 3 3 2 6 17 33 59 89 109 110 100 97 101 110",
  "119 113 108 98 81 63 41 23 11 4 2 2 2 2 2 3 2 2 2 2 3 3 2 3 7 16 29 50 76 97 98 93 100 115 129",
  "127 112 101 91 77 59 38 22 11 6 3 2 2 2 2 2 3 3 2 2 2 2 2 5 10 16 22 34 54 71 71 70 87 110 130",
  "122 102 86 75 65 51 36 21 13 11 6 4 3 2 2 2 3 2 2 2 2 3 4 7 12 15 18 24 33 41 41 49 71 93 115",
  "116 96 77 61 47 36 27 21 21 18 9 6 5 3 4 3 3 2 2 2 2 4 6 8 11 13 16 19 21 23 22 31 54 77 100",
  "115 95 75 58 44 29 24 29 30 23 13 10 8 6 6 4 4 3 2 2 3 4 6 7 9 11 14 16 18 17 18 25 39 60 81",
  "114 92 71 55 41 33 36 39 35 28 17 13 10 8 9 7 7 5 2 2 3 3 4 5 7 9 11 13 15 13 19 33 43 53 68",
  "105 83 64 51 42 43 48 46 39 30 21 18 13 11 13 11 10 6 2 2 2 2 2 3 5 6 8 9 9 13 25 45 62 69 73",
  "97 77 64 63 59 56 57 50 42 33 25 19 13 15 17 15 14 7 2 1 1 1 1 2 3 4 5 7 13 25 42 59 74 82 83",
  "93 79 77 78 73 67 62 54 45 35 25 20 17 19 20 16 11 5 1 1 0 0 0 1 2 2 4 13 30 44 56 66 70 71 74",
  "95 90 90 86 80 74 66 56 45 35 24 23 24 23 21 12 5 2 1 0 0 0 0 0 1 1 4 18 36 47 49 49 48 46 50",
  "104 100 94 88 83 76 68 58 48 39 29 27 28 27 22 10 4 2 1 0 0 0 0 0 0 1 6 16 21 21 21 19 18 17 25",
  "111 104 98 91 84 75 65 56 48 41 34 32 32 31 23 10 4 2 0 0 0 0 0 0 0 1 4 7 5 2 2 2 2 2 8",
  "118 110 103 96 88 79 69 59 50 43 38 37 36 34 24 10 4 2 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 2 2",
], 4220, 1738);
/** Die Straße durch das Tor, wie sie auf der Karte liegt. */
const WAY = [[4234.3, 1741.2, 0], [4236.0, 1743.1, 0.06], [4237.2, 1745.0, 0.4], [4237.8, 1746.6, SILL], [4237.9, 1749.6, SILL], [4238.0, 1752.6, SILL], [4238.1, 1755.2, 0.22], [4239.3, 1757.7, 0]];

// ---------------------------------------------------------------------------------------------- Erdwerke
/** Schnitt durch Damm, Graben und Vorwall: [Abstand vom Wall nach Süden, Höhe]. */
const CUT = [[-5.2, -0.1], [-3.4, 0.3], [-1.2, 0.8], [1.0, 0.9], [2.0, 0.34], [3.5, 0.32], [4.3, 1.02], [4.9, 1.05], [6.4, 0.5], [8.6, 0.05], [9.4, -0.1]];
const profile = (v) => { if (v <= CUT[0][0] || v >= CUT.at(-1)[0]) return -1; let i = 1; while (CUT[i][0] < v) i++; const [a, p] = CUT[i - 1], [c, q] = CUT[i]; return p + (q - p) * soft((v - a) / (c - a)); };
/** Felsschultern, aus denen die Warten wachsen: Mitte, Halbmesser, Höhe. */
const SPURS = [{ x: 4226.2, y: 1747.5, r: 3.7, top: 3.5, seed: 2 }, { x: 4247.6, y: 1747.7, r: 3.7, top: 3.6, seed: 5 }];

function works(noise) {
  return (x, y, g) => {
    const v = y - AXIS, rough = noise(x * 1.2, y * 1.2) * 0.6 + noise(x * 2.9 + 5, y * 2.9) * 0.4;
    const p = profile(v), hang = Math.max(0, g - 0.25), k = soft((3.1 - g) / 1.7);
    let h = p < 0 ? -1 : hang + 0.33 + (p - 0.33) * k - 0.8 * (1 - k) + rough * 0.08; // Damm und Graben steigen mit dem Hang an, bis der Fels sie schluckt
    for (const { x: cx, y: cy, r, top, seed } of SPURS) {
      const dx = x - cx, dy = (y - cy) * 1.15, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), rib = Math.abs(Math.sin(a * 2.5 + seed)) * 0.3 + Math.abs(Math.sin(a * 5.5 + seed * 2)) * 0.14, t = (d - 1.35) / ((r - 1.35) * (1.15 - rib + 0.2 * rough));
      h = Math.max(h, t <= 0 ? top : t < 1 ? top * (1 - t) ** 1.3 + rough * 0.3 * soft(t * 4) - 0.15 * t : -1);
    }
    const [d, z] = along(WAY, x, y);
    if (d < 1.7 && !(v > 1.0 && v < 4.5)) h += (z - h) * soft((1.7 - d) / 0.9); // Straße, Vorwall und Damm geben ihr Platz
    return h > g - 0.5 ? h : -1;
  };
}

const SHADED = [0.507, 0, 0.862]; // Richtung, in der eine Fläche nur noch Streiflicht bekommt
export function buildCarachGround(plain = false) {
  const b = new Solid(), rng = dice(1420), noise = noiseOf(rng), height = works(noise), here = ([x, y, z = 0]) => [x - AT[0], y - AT[1], z];
  const spur = (x, y) => Math.min(...SPURS.map((s) => Math.hypot(x - s.x, y - s.y) / s.r));
  fell(b, { at: AT, box: [4223, 1742.6, 4252, 1757.6], step: plain ? 0.55 : 0.25, ground, height, stuffOf: (x, y, z, steep) => {
    const v = y - AXIS, [d] = along(WAY, x, y);
    if (d < 0.62 && !(v > 0.9 && v < 4.4)) return ROAD;
    if (spur(x, y) < 1.05 && (z > 1.1 || steep > 0.25)) return ROCK;
    return v > 0.5 && v < 4.8 && x > 4225.6 && x < 4248.6 ? PIT : SOIL;
  } });
  // Tiefe des Grabens: Die Erde dreht sich Punkt für Punkt vom Licht weg, so wird sie zur Sohle hin dunkel und hat nirgends eine Kante
  for (let o = 0; o < b.data.length; o += STRIDE) {
    if (b.data[o + 10] !== PIT) continue;
    const x = b.data[o] + AT[0], y = b.data[o + 1] + AT[1], v = y - AXIS + noise(x * 0.9, y * 0.9) * 0.22 + noise(x * 2.3 + 4, y * 2.3) * 0.12, ends = Math.min(x - 4226.4, 4247.8 - x) + noise(x * 0.7, y + 9) * 0.8;
    const k = 0.95 * soft((v - 0.95) / 1.25) * soft((4.45 - v) / 1.35) * soft(ends / 5), n = [0, 1, 2].map((i) => b.data[o + 3 + i] * (1 - k) + SHADED[i] * k), l = Math.hypot(...n) || 1;
    for (let i = 0; i < 3; i++) b.data[o + 3 + i] = n[i] / l;
  }
  if (plain) return b;
  for (let i = 0; i < 60; i++) { // Geröll am Fuß der Schultern, Brocken im Vorwall
    const s = SPURS[i % 2], a = rng() * 6.3, r = s.r * (0.75 + rng() * 0.5), x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r, h = Math.max(height(x, y, ground(x, y)), ground(x, y));
    if (h < 2.4 && along(WAY, x, y)[0] > 1) boulder(b, here([x, y, h - 0.04]), 0.08 + rng() * 0.18, rng, ROCK);
  }
  return b;
}

// ---------------------------------------------------------------------------------------------- Wall, Tor und Warten
const crest = (x) => 2.65 + 0.9 * (Math.abs(x - GATE) / 10) ** 2;

export function buildCarachAngren(plain = false) {
  const b = new Solid(), rng = dice(666), here = (x, y, z = 0) => [x - AT[0], y - AT[1], z], g = frameAt(here(GATE, AXIS), SOUTH); // g(u nach Westen, v nach Süden, z)
  const o = { rng, plain, deck: DECK };
  // Wall: zwei Arme, zu den Bergen hin höher, am Ende steigen sie in den Fels
  const arm = (list) => list.map(([x, dy = 0, lift = 0]) => here(x, AXIS + dy, 0.2).concat(crest(x) + lift));
  const wall = { thick: 1.05, batter: 0.3, walk: DECK, rng, plain };
  curtain(b, arm([[4223.6, -0.9, 1.5], [4225.2, -0.4, 0.8], [4226.6], [4229.4, 0.12], [4232.6, 0.1], [4236.3]]), wall);
  curtain(b, arm([[4239.3], [4242.6, 0.12], [4245.2, 0.1], [4247.4], [4248.8, -0.3, 0.9], [4250.4, -0.8, 1.6]]), wall);
  if (!plain) for (const x of [4228.9, 4230.4, 4233.6, 4234.9, 4240.9, 4243.4, 4244.7]) b.loft([[1.15, 0.2], [0.98, 1.1], [0.6, crest(x) - 0.25]].map(([v, z]) => [[-0.2, v], [0.2, v], [0.2, 0.3], [-0.2, 0.3]].map(([u, w]) => here(x + u, AXIS + w, z))), { stuff: STONE, edge: EDGE.SIDES }); // Strebepfeiler
  // Zwei Türme brechen den Wall, zwei Warten stehen auf den Felsschultern
  for (const x of [4232.1, 4242.1]) bastion(b, here(x, AXIS + 0.2, 0.7), 0.92, 2.95, { ...o, n: 4, rot: Math.PI / 4, taper: 0.93, belts: [0.62] });
  for (const [x, y, high, turn] of [[4226.3, 1747.5, 3.1, 0.2], [4247.5, 1747.7, 3.45, 0.5]]) {
    bastion(b, here(x, y, 3.3), 1.12, high, { ...o, n: 8, rot: turn, taper: 0.8, sink: 1.2, lip: 1.2, belts: [0.42] });
    const f = frameAt(here(x, y, 3.3), SOUTH);
    for (let i = 0; i < 4; i++) { const a = turn + (i + 0.5) * (Math.PI / 2), r = 0.88; fang(b, [f(0, 0)[0] + Math.cos(a) * r, f(0, 0)[1] + Math.sin(a) * r, 3.3 + high + 0.1], a, 1.15, 0.17, 0.12, { stuff: IRON, plain }); } // Eisenkrone
    for (const a of plain ? [SOUTH] : [SOUTH, SOUTH + 2.1, SOUTH - 2.1]) opening(b, frameAt(here(x, y, 3.3), a), 0, 0.97, high * 0.62, 0.2, 0.5, { stuff: FIRE });
    if (!plain) opening(b, frameAt(here(x, y, 3.3), SOUTH), 0.1, 1.06, high * 0.16, 0.16, 0.4);
  }
  // Tor: zwei gedrungene Rundtürme, dazwischen das Torhaus über der Durchfahrt
  for (const s of [-1, 1]) {
    bastion(b, g(s * 1.5, 0.25, 0.5), 0.98, 3.5, { ...o, n: 10, rot: 0, taper: 0.9, lip: 1.16, belts: [0.5] });
    if (!plain) { opening(b, frameAt(g(s * 1.5, 0.25), SOUTH), 0, 0.96, 2.85, 0.16, 0.42, { stuff: FIRE }); opening(b, frameAt(g(s * 1.5, 0.25), SOUTH + s * -1.0), 0, 0.97, 1.4, 0.14, 0.4); }
  }
  b.box(g(0, 0, 2.05), SOUTH, 1.6, 1.5, 1.25, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  b.box(g(0, 0, 3.28), SOUTH, 1.3, 1.62, 0.12, { stuff: DECK, edge: EDGE.NONE });
  for (const v of [0.62, -0.62]) b.quad(g(-0.75, v, SILL - 0.2), g(0.75, v, SILL - 0.2), g(0.75, v, 2.1), g(-0.75, v, 2.1), DARK, EDGE.NONE);
  if (plain) { b.box(g(0, 2.9, SILL - 0.1), SOUTH, 1.25, 4.0, 0.14, { stuff: DECK, edge: EDGE.NONE }); return b; }
  for (const u of [-0.45, 0, 0.45]) b.box(g(u, 0.82, 3.3), SOUTH, 0.28, 0.16, 0.24, { stuff: STONE, edge: EDGE.NONE });
  for (let i = 0; i < 5; i++) { const u = -0.56 + i * 0.28; b.loft([[0.05, 2.1], [0.05, 1.55], [0.008, 1.3]].map(([r, z]) => [g(u - r, 0.7 - r, z), g(u + r, 0.7 - r, z), g(u + r, 0.7 + r, z), g(u - r, 0.7 + r, z)]), { stuff: IRON, edge: EDGE.NONE }); } // Zähne des Fallgitters
  b.beam(g(-0.7, 0.7, 1.78), g(0.7, 0.7, 1.78), 0.07, 0.08, IRON);
  for (const s of [-1, 1]) b.quad(g(s * 0.75, -0.7, SILL), g(s * 1.25, -1.35, SILL), g(s * 1.25, -1.35, 1.95), g(s * 0.75, -0.7, 1.95), IRON, EDGE.ALL); // Torflügel stehen nach innen offen
  // Die eine Brücke: Bohlen auf zwei Balken, Ketten zu den Tortürmen
  for (const u of [-0.5, 0.5]) b.beam(g(u, 0.8, SILL - 0.24), g(u, 4.9, SILL - 0.24), 0.16, 0.18, IRON);
  for (let i = 0; i < 17; i++) b.box(g((rng() - 0.5) * 0.06, 0.95 + i * 0.235, SILL - 0.06), SOUTH, 1.3, 0.2, 0.07, { stuff: IRON, edge: EDGE.NONE });
  for (const s of [-1, 1]) {
    b.beam(g(s * 0.62, 4.5, SILL + 0.1), g(s * 1.0, 1.15, 2.5), 0.06, 0.06, IRON);
    b.box(g(s * 0.92, 4.95, 0.7), SOUTH, 0.34, 0.34, 1.0, { stuff: STONE, edge: EDGE.ALL }); // Pfosten mit Feuerschalen
    b.loft([[0.1, 1.68], [0.2, 1.84]].map(([r, z]) => [g(s * 0.92 - r, 4.95 - r, z), g(s * 0.92 + r, 4.95 - r, z), g(s * 0.92 + r, 4.95 + r, z), g(s * 0.92 - r, 4.95 + r, z)]), { stuff: IRON, edge: EDGE.NONE });
    fang(b, g(s * 0.92, 4.95, 1.84), 0, 0.42, 0.15, 0.04, { stuff: FIRE });
  }
  // Zähne: auf der Krone nach Süden geneigt, im Vorwall eine Reihe Pfähle
  for (const x of [4228.0, 4229.6, 4234.2, 4240.4, 4244.1, 4245.7]) fang(b, here(x, AXIS + 0.4, crest(x)), SOUTH, 1.5 + rng() * 0.35, 0.27, 0.42);
  for (let x = 4230.6; x < 4248; x += 0.62) if (Math.abs(x - GATE) > 1.6 && rng() > 0.12) fang(b, here(x + rng() * 0.2, AXIS + 4.35 + rng() * 0.2, 0.85 + Math.max(0, ground(x, AXIS + 4.4) - 0.25)), SOUTH, 0.8 + rng() * 0.3, 0.1, 0.36);
  // Hinter dem Wall: Treppen zum Wehrgang, Schuppen der Wachen, Schlackehaufen
  steps(b, here(4231.0, AXIS - 0.85, 0.7), here(4229.0, AXIS - 0.85, crest(4229)), 0.5, { n: 9, stuff: DECK }); steps(b, here(4243.6, AXIS - 0.85, 0.7), here(4245.6, AXIS - 0.85, crest(4245.6)), 0.5, { n: 9, stuff: DECK });
  for (const [x, w, d] of [[4234.4, 2.0, 0.95], [4241.0, 1.7, 0.9]]) { // Schuppen mit Pultdach an der Mauer
    const f = frameAt(here(x, AXIS - 1.05, 0.5), -SOUTH);
    b.box(f(0, 0, 0), -SOUTH, w, d, 0.75, { stuff: IRON, edge: EDGE.SIDES });
    b.quad(f(-w / 2 - 0.1, d / 2 + 0.12, 0.72), f(w / 2 + 0.1, d / 2 + 0.12, 0.72), f(w / 2 + 0.1, -d / 2, 1.2), f(-w / 2 - 0.1, -d / 2, 1.2), DECK, EDGE.ALL);
    opening(b, f, -w * 0.2, d / 2, 0.05, 0.3, 0.5); opening(b, f, w * 0.24, d / 2, 0.25, 0.22, 0.24, { stuff: STUFF.WINDOW });
  }
  rubble(b, here(4232.8, AXIS - 1.9, 0.6), 0.6, 12, rng, { size: 0.16 }); rubble(b, here(4243.0, AXIS - 2.1, 0.55), 0.7, 14, rng, { size: 0.16 });
  return b;
}
