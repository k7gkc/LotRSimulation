/**
 * Das Westtor von Moria als Körper (solid_westgate.js): eine geglättete Stelle in der Felswand, darin die Umrisse der Türen
 * Durins, zu beiden Seiten eine alte Stechpalme, davor der schmale Uferstreifen. Die Linien sind bei Tag kaum zu sehen, nachts
 * schimmern sie. Nach dem Angriff aus dem Wasser sind die Türen zerschlagen, Blöcke und die entwurzelten Bäume versperren den
 * Eingang (buildWestGateBroken). Eigener Körper im wahren Maßstab: Felswand (buildGateCliff) und dunkler See (buildGateLake).
 * Maße in Daten-Pixeln um den Ort aus orte/wahrzeichen.js.
 *
 * Stoffe am Tor: ROOF glatter Fels, STONE Linien aus Ithildin, ROCK Rinde, GREEN Stechpalme. Am See: STONE, GREEN und ROOF Wasser vom Rand zur Tiefe,
 * ROCK Schlick und totes Holz, WALL Geröll.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, dice, frameAt } from "./solid_parts.js";
import { boulder, cliffWall, noiseOf, rounded, smooth } from "./solid_slope.js";
import { landOf } from "./solid_hang.js";
import { SITES } from "./solid_sites.js";

const FACE = Math.PI / 2 + 0.12; // schaut nach Süden auf den See, eine Spur nach Westen
const DOOR = { x: 0.1, y: -1.5, z: 4.75 }, WIDE = 2.7, HIGH = 3.7; // Türen: Mitte am Fuß, Breite, Höhe des Bogens
const S = 1.3; // so viel größer als der Fels ringsum ist das Tor gebaut, sonst ginge es unter dem Berg verloren
const SMOOTH = STUFF.ROOF, SILVER = STUFF.STONE, BARK = STUFF.ROCK;

const arc = (w, h, n) => [[-w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2]; }), [w / 2, 0]];
/** Linie auf der Wand, ein schmales Band vor der Fläche. */
function trace(b, at, v, pts, wide, stuff = SILVER) {
  for (let i = 1; i < pts.length; i++) {
    const [[x0, z0], [x1, z1]] = [pts[i - 1], pts[i]], l = Math.hypot(x1 - x0, z1 - z0) || 1, ox = (-(z1 - z0) / l) * wide / 2, oz = ((x1 - x0) / l) * wide / 2;
    b.quad(at(x0 - ox, v, z0 - oz), at(x1 - ox, v, z1 - oz), at(x1 + ox, v, z1 + oz), at(x0 + ox, v, z0 + oz), stuff, EDGE.NONE);
  }
}

/** Geglättete Wand: ein flacher Schild mit gebrochenem Rand, der nach hinten im Fels verschwindet. hole: Türöffnung als Loch. */
function slab(b, at, plain, hole) {
  const rim = [[-2.9, -0.7], [-2.75, 1.2], [-2.95, 2.5], [-2.5, 3.9], [-1.7, 4.9], [-0.5, 5.25], [0.7, 5.05], [1.8, 4.75], [2.6, 3.7], [2.85, 2.3], [2.7, 1.0], [2.95, -0.7]], from = b.data.length;
  const inner = hole ? arc(WIDE, HIGH, 9).map(([u, z]) => [u, z]) : null;
  if (!inner) for (let i = 1; i + 1 < rim.length; i++) { const [p, q, r] = [rim[0], rim[i], rim[i + 1]].map(([u, z]) => at(u, 0, z)); b.quad(p, q, r, lerp3(p, r, 0.01), SMOOTH, EDGE.NONE); }
  else for (let i = 0; i + 1 < rim.length; i++) b.quad(at(inner[i][0], 0, inner[i][1]), at(inner[i + 1][0], 0, inner[i + 1][1]), at(rim[i + 1][0], 0, rim[i + 1][1]), at(rim[i][0], 0, rim[i][1]), SMOOTH, EDGE.NONE);
  if (plain) rounded(b, from);
  for (let i = 0; i + 1 < rim.length; i++) { const [p, q] = [rim[i], rim[i + 1]], k = 1.22; b.quad(at(p[0], 0, p[1]), at(q[0], 0, q[1]), at(q[0] * k, -1.8, q[1] * 1.1), at(p[0] * k, -1.8, p[1] * 1.1), SMOOTH, EDGE.NONE); }
}

/** Säulen, Doppelbogen, Hammer und Amboss, sieben Sterne, Krone, der Stern Feanors und die beiden Bäume. */
function signs(b, at, plain) {
  const v = 0.03, fine = 0.045;
  if (plain) { // heller Bogen mit dunklem Spalt, das bleibt auch klein lesbar
    const door = arc(WIDE * 1.1, HIGH * 1.1, 8);
    for (let i = 1; i + 1 < door.length; i++) { const [p, q, r] = [door[0], door[i], door[i + 1]].map(([u, z]) => at(u, v, z)); b.quad(p, q, r, lerp3(p, r, 0.01), SILVER, EDGE.NONE); }
    trace(b, at, v * 2, arc(WIDE * 0.72, HIGH * 0.86, 8), 0.2, STUFF.DARK); trace(b, at, v * 2, [[0, 0], [0, HIGH * 0.8]], 0.2, STUFF.DARK);
    return;
  }
  trace(b, at, v, arc(WIDE, HIGH, 16), 0.075);
  trace(b, at, v, arc(WIDE - 0.42, HIGH - 0.21, 14), fine);
  trace(b, at, v, [[0, 0], [0, 1.0]], fine * 0.8, STUFF.DARK); trace(b, at, v, [[0, 1.1], [0, 1.55]], fine * 0.8, STUFF.DARK); // Spalt zwischen den Flügeln
  for (const s of [-1, 1]) { // Baum mit eingerollten Ästen
    const x = s * 0.68; trace(b, at, v, [[x, 0.08], [x + s * 0.03, 0.9], [x, 2.05]], 0.07);
    for (const [z, r, h] of [[0.75, 0.3, 0.32], [1.15, 0.36, 0.36], [1.55, 0.32, 0.34], [1.92, 0.22, 0.3]]) for (const q of [-1, 1]) trace(b, at, v, [[x, z], [x + q * r * 0.6, z + h * 0.3], [x + q * r, z + h * 0.75], [x + q * r * 0.75, z + h], [x + q * r * 0.5, z + h * 0.8]], fine * 0.85);
  }
  const star = (x, z, r, n, w) => { for (let k = 0; k < n; k++) { const a = Math.PI / 2 + (k / n) * TAU; trace(b, at, v, [[x, z], [x + Math.cos(a) * r, z + Math.sin(a) * r]], w); } };
  star(0, 1.75, 0.3, 8, 0.05);
  trace(b, at, v, [[-0.22, 2.42], [0.22, 2.42]], 0.09); trace(b, at, v, [[0, 2.42], [0, 2.7]], 0.08); trace(b, at, v, [[-0.17, 2.74], [0.17, 2.74]], 0.12); // Amboss und Hammer
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.2 + 0.6 * (k / 6)); star(Math.cos(a) * 0.62, 2.55 + Math.sin(a) * 0.5, 0.075, 4, 0.04); }
}

/** Stechpalme: dichter, dunkler Kegel aus Laubballen über kurzem Stamm, Wurzeln über den Stein. fallen: Richtung, in der sie liegt. */
function holly(b, at, [u, v], high, rng, plain, fallen) {
  const lay = fallen === undefined ? (x, y, z) => at(u + x, v + y, z) : (x, y, z) => at(u + Math.cos(fallen) * z - Math.sin(fallen) * x, v + Math.sin(fallen) * z + Math.cos(fallen) * x, Math.max(0, y * 0.75 + 0.42)); // umgestürzt: Höhe wird Länge
  const tube = (r, z, n = 6) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return lay(Math.cos(a) * r, Math.sin(a) * r, z); });
  b.loft([tube(high * 0.075, -0.4), tube(high * 0.05, high * 0.12), tube(high * 0.035, high * 0.55)], { stuff: BARK, edge: EDGE.NONE });
  const from = b.data.length, n = plain ? 6 : 8, puff = (x, y, z, r) => { const cut = (k, h) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, j = 0.82 + rng() * 0.36; return lay(x + Math.cos(a) * r * k * j, y + Math.sin(a) * r * k * j, z + h * r); }); b.loft([cut(0.3, -0.75), cut(0.95, -0.35), cut(1, 0.15), cut(0.62, 0.68), cut(0.08, 0.95)], { stuff: STUFF.GREEN, edge: EDGE.NONE }); };
  const tiers = plain ? [[0.42, 0.3], [0.72, 0.2]] : [[0.3, 0.2, 5, 0.17], [0.52, 0.18, 4, 0.13], [0.72, 0.15, 3, 0.08], [0.88, 0.11, 1, 0]];
  for (const [z, r, count = 1, out = 0] of tiers) for (let k = 0; k < count; k++) { const a = (k / count) * TAU + z * 9; puff(Math.cos(a) * out * high, Math.sin(a) * out * high, z * high + (rng() - 0.5) * 0.1 * high, r * high * (0.9 + rng() * 0.2)); }
  rounded(b, from, 0.2);
  if (plain) return;
  for (let k = 0; k < 6; k++) { // Wurzeln, am liegenden Baum stehen sie als Teller in der Luft
    const a = (k / 6) * TAU + rng() * 0.6, l = high * (0.14 + rng() * 0.1), p = (q, h, w) => [-1, 1].map((s) => (fallen === undefined ? lay(Math.cos(a + s * w) * q, Math.sin(a + s * w) * q, h) : lay(Math.cos(a + s * w) * q, Math.sin(a + s * w) * q, h - 0.45)));
    const [r0, r1] = p(high * 0.05, 0.16, 0.6), [s0, s1] = p(l, -0.02, 0.12); b.quad(s0, s1, r1, r0, BARK, EDGE.NONE);
  }
}

const from = (z) => { const at = frameAt([DOOR.x, DOOR.y, z], FACE); return (u, v, h) => at(u * S, v * S, h * S); };
/** In der Ferne: Fels, Bogen und zwei Bäume, der Fels reicht bis zum Boden, damit nichts über dem Berg schwebt. */
function farGate(b, open) {
  const at = from(2.4), rng = dice(33), mass = (k, z) => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; return at(Math.cos(a) * 3.6 * k * (0.9 + rng() * 0.2), -1.9 + Math.sin(a) * 1.85 * k, z); });
  b.loft([mass(0.95, -1.9), mass(0.88, 1.5), mass(0.76, 3.7), mass(0.42, 5.1)], { stuff: SMOOTH, edge: EDGE.NONE }).cap(mass(0.38, 5.15), SMOOTH);
  slab(b, at, true, open);
  if (open) hollow(b, at); else signs(b, at, true);
  if (open) { boulder(b, at(-0.4, 0.2, 0), 0.8 * S, rng, SMOOTH); boulder(b, at(0.7, 0.3, 0), 0.65 * S, rng, SMOOTH); } else for (const s of [-1, 1]) holly(b, at, [s * 2.55, 0.5], 3.3, rng, true);
}
/** Dunkle Öffnung hinter dem Bogen. */
function hollow(b, at) {
  const mouth = arc(WIDE, HIGH, 9), back = mouth.map(([u, z]) => at(u * 0.94, -0.06, z * 0.97));
  for (let i = 0; i + 1 < mouth.length; i++) b.quad(at(mouth[i][0], 0, mouth[i][1]), at(mouth[i + 1][0], 0, mouth[i + 1][1]), back[i + 1], back[i], STUFF.DARK, EDGE.NONE);
  for (let i = 1; i + 1 < back.length; i++) b.quad(back[0], back[i], back[i + 1], lerp3(back[0], back[i + 1], 0.01), STUFF.DARK, EDGE.NONE);
}

/** Das Tor, wie die Gefährten es fanden: geschlossen, die Stechpalmen aufrecht. */
export function buildWestGate(plain = false) {
  const b = new Solid(), rng = dice(1697);
  if (plain) { farGate(b, false); return b; }
  const at = from(DOOR.z);
  slab(b, at, false, false);
  signs(b, at, false);
  b.quad(at(-1.9, 1.1, 0.02), at(1.9, 1.1, 0.02), at(1.6, 0.02, 0.05), at(-1.6, 0.02, 0.05), SMOOTH, EDGE.NONE); // ausgetretene Schwelle
  for (const s of [-1, 1]) holly(b, at, [s * 2.75, 0.75], 3.5 + s * 0.15, rng, false);
  return b;
}

/** Danach: Türen zerschlagen, der Eingang von Blöcken und den ausgerissenen Bäumen versperrt. */
export function buildWestGateBroken(plain = false) {
  const b = new Solid(), rng = dice(113);
  if (plain) { farGate(b, true); return b; }
  const at = from(DOOR.z);
  slab(b, at, false, true);
  hollow(b, at);
  trace(b, at, 0.03, arc(WIDE + 0.12, HIGH + 0.06, 16).slice(0, 13), 0.06); // ein Rest des Bogens
  // Haufen im Eingang: unten große Blöcke, oben kleinere
  for (const [u, v, z, r] of [[-0.85, 0.2, -0.1, 0.6], [0.3, 0.35, -0.1, 0.68], [1.0, 0.15, -0.1, 0.5], [-0.3, 0.05, 0.45, 0.45], [0.6, 0, 0.5, 0.4], [-0.95, -0.05, 0.45, 0.32], [0.15, -0.1, 0.85, 0.34], [-0.55, -0.15, 0.85, 0.25]]) boulder(b, at(u, v, z), r * S, rng, SMOOTH);
  for (let k = 0; k < 16; k++) boulder(b, at((rng() - 0.5) * 5, 0.8 + rng() * 1.3, -0.12), (0.12 + rng() * 0.24) * S, rng, SMOOTH);
  // Bruchstück eines Türflügels lehnt am Haufen
  const leaf = [[-0.5, 0], [0.45, 0], [0.5, 1.2], [0.1, 1.75], [-0.42, 1.4]], tilt = (u, z, d) => at(-1.55 + u * 0.92 + z * 0.12, 1.15 - z * 0.42 + d, z * 0.88);
  for (const d of [0, -0.16]) for (let i = 1; i + 1 < leaf.length; i++) { const [p, q, r] = [leaf[0], leaf[i], leaf[i + 1]].map(([u, z]) => tilt(u, z, d)); b.quad(p, q, r, lerp3(p, r, 0.01), SMOOTH, EDGE.NONE); }
  leaf.forEach((p, i) => { const q = leaf[(i + 1) % leaf.length]; b.quad(tilt(...p, 0), tilt(...q, 0), tilt(...q, -0.16), tilt(...p, -0.16), SMOOTH, EDGE.NONE); });
  trace(b, (u, v, z) => tilt(u, z, 0.03), 0, [[0, 0.1], [0.02, 1.2]], 0.06); trace(b, (u, v, z) => tilt(u, z, 0.03), 0, [[0.02, 0.6], [0.28, 0.75], [0.3, 1]], 0.045);
  holly(b, at, [-3.1, 1.2], 3.3, rng, false, 0.18); holly(b, at, [3.2, 1.35], 3.5, rng, false, Math.PI - 0.1);
  return b;
}

/** Felswand von Westen nach Osten. base: Gelände am Fuß, low: Gelände am Rücken. */
const CLIFF = [
  { foot: [3616.0, 1307.4], edge: [3616.3, 1306.7], back: [3617.4, 1302.8], h: 0.4, base: 2.2, low: 9.4 },
  { foot: [3617.6, 1308.4], edge: [3617.9, 1307.0], back: [3618.8, 1301.0], h: 1.9, base: 3.9, low: 12.4, wild: 1.8 },
  { foot: [3620.6, 1308.3], edge: [3620.8, 1307.0], back: [3621.2, 1300.0], h: 4.6, base: 5.2, low: 14.5, wild: 1.6 },
  { foot: [3623.4, 1308.0], edge: [3623.5, 1307.1], back: [3623.8, 1299.6], h: 7.0, base: 5.0, low: 14.6, wild: 0.6 },
  { foot: [3626.2, 1307.7], edge: [3626.3, 1307.0], back: [3626.4, 1299.4], h: 7.4, base: 4.8, low: 17.2, wild: 0.35 },
  { foot: [3629.0, 1307.3], edge: [3629.1, 1306.6], back: [3629.2, 1299.4], h: 7.6, base: 5.0, low: 18.8, wild: 0.6 },
  { foot: [3631.8, 1307.4], edge: [3632.0, 1306.0], back: [3632.4, 1299.8], h: 7.0, base: 5.8, low: 17.8, wild: 1.4 },
  { foot: [3635.0, 1308.4], edge: [3635.0, 1306.8], back: [3635.0, 1301.4], h: 5.8, base: 7.6, low: 17.4 },
  { foot: [3638.0, 1308.8], edge: [3638.0, 1307.6], back: [3637.8, 1303.6], h: 3.6, base: 7.0, low: 18.8 },
  { foot: [3640.6, 1308.6], edge: [3640.6, 1307.8], back: [3640.4, 1305.4], h: 0.6, base: 6.8, low: 14.4 },
];
const LEVEL = 2.95; // Spiegel des Sees
/** Gelände am See in Zehnteln, Schritt 1, ab (3618, 1308). */
const BED = [
  "46 53 46 31 24 27 34 42 50 58 69 73 69 68 77 95 113 126 129 124 119 121 124 118 100 78 52 28",
  "53 57 48 36 35 40 44 47 51 60 72 78 78 80 83 92 102 111 111 103 98 98 102 97 77 55 37 18",
  "58 61 53 47 48 48 44 43 48 61 74 79 83 88 87 84 84 85 83 80 79 75 74 70 55 40 25 10",
  "61 64 56 50 47 41 31 28 36 49 63 74 80 80 77 70 64 58 56 60 59 55 53 48 39 28 14 7",
  "61 62 55 49 42 33 22 20 28 39 54 66 66 60 59 52 41 34 33 40 41 41 41 36 28 17 8 11",
  "62 61 57 52 42 30 20 19 27 36 47 52 46 41 43 39 27 21 20 25 29 32 31 27 20 11 10 17",
  "67 64 54 46 40 34 24 22 28 35 40 39 33 32 33 30 23 17 16 19 22 24 24 22 18 13 16 24",
  "71 64 53 42 43 42 31 26 30 34 35 31 28 28 29 26 20 16 14 15 17 18 19 21 18 15 22 31",
  "74 67 59 50 48 47 36 31 31 32 30 26 24 25 26 23 20 19 16 15 16 15 15 23 20 19 30 40",
  "79 73 65 57 52 49 42 35 31 27 25 24 22 22 24 22 21 22 18 16 16 12 13 24 23 26 39 48",
  "74 72 69 63 58 55 47 38 30 23 22 24 21 19 23 21 21 24 20 18 19 13 9 21 26 33 47 56",
  "59 58 62 62 61 58 49 38 28 18 19 24 21 18 22 21 21 27 24 23 25 18 12 24 33 41 53 62",
  "46 43 47 50 54 58 51 39 27 15 17 26 25 21 26 25 25 35 34 33 34 25 21 34 47 52 50 54",
  "35 30 32 37 48 58 55 42 30 17 18 30 33 30 33 30 32 44 45 43 44 34 30 44 59 63 54 50",
  "31 26 26 34 48 58 54 40 27 17 20 35 41 39 41 37 38 54 58 56 54 44 43 57 69 74 71 66",
  "32 28 27 33 47 55 48 34 25 19 22 37 48 50 50 44 46 62 69 70 65 56 57 68 77 81 84 84",
  "36 35 35 39 49 52 43 34 31 25 25 38 51 60 61 54 52 63 75 81 77 67 65 66 70 75 80 90",
  "49 49 51 54 56 51 43 41 40 30 30 43 55 66 72 66 61 66 76 80 74 63 55 49 51 61 76 93",
  "59 62 66 66 64 58 51 50 47 35 36 50 62 72 80 79 75 78 77 68 58 49 37 35 47 64 83 102",
];
const bed = landOf(BED, 3618, 1308);
/** Rand, den der See höchstens erreicht. Wo das Gelände höher liegt, ist dort schon Land, sonst hält ihn ein Wall aus Schutt. */
const LAKE = [[3622.4, 1312.9], [3623.8, 1311.5], [3626.0, 1310.7], [3628.6, 1311.8], [3632.0, 1312.2], [3635.6, 1311.7], [3638.8, 1312.2], [3640.8, 1313.6], [3641.0, 1315.2], [3639.7, 1316.2], [3640.0, 1317.9], [3638.2, 1319.1], [3636.4, 1318.5], [3634.6, 1319.5], [3632.6, 1318.9], [3631.0, 1320.3], [3629.6, 1322.2], [3627.8, 1322.6], [3626.4, 1321.2], [3626.9, 1319.2], [3624.6, 1317.6], [3622.6, 1315.4]];
/** Uferlinie mit Buchten und Zungen: dichte Punkte um den See, dazu die Richtung nach außen. */
function shoreline(step) {
  const noise = noiseOf(dice(1131)), n = Math.round(56 / step), pts = Array.from({ length: n }, (_, i) => smooth(LAKE, (i / n) * LAKE.length, true));
  const out = pts.map((_, i) => { const p = pts[(i + n - 1) % n], q = pts[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; });
  return pts.map(([x, y], i) => { const k = noise(x * 0.9, y * 0.9) * 0.55 + noise(x * 2.3 + 20, y * 2.3) * 0.22; return { x: x + out[i][0] * k, y: y + out[i][1] * k, nx: out[i][0], ny: out[i][1] }; });
}
const inside = (line, x, y) => { let odd = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const p = line[i], q = line[j]; if (p.y > y !== q.y > y && x < ((q.x - p.x) * (y - p.y)) / (q.y - p.y) + p.x) odd = !odd; } return odd; };
const nearest = (line, x, y) => { let best = 1e9, at = line[0]; for (const p of line) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < best) { best = d; at = p; } } return [Math.sqrt(best), at]; };
/** Punkte, an denen das Gelände den Spiegel durchstößt. */
function waterline() {
  const out = [], D = 0.25;
  for (let y = 1309; y < 1324; y += D) for (let x = 3620; x < 3643; x += D) { const h = bed(x, y) - LEVEL; for (const [u, v] of [[D, 0], [0, D]]) { const g = bed(x + u, y + v) - LEVEL; if (h > 0 !== g > 0) { const t = h / (h - g); out.push({ x: x + u * t, y: y + v * t }); } } }
  return out;
}
/** Vieleck aus Punkten { x, y, d }, abgeschnitten bei d = at. side 1: behält das Tiefere. */
function clipped(poly, at, side) {
  const out = [];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = (p.d - at) * side, c = (q.d - at) * side; if (a >= 0) out.push(p); if (a >= 0 !== c >= 0) { const t = a / (a - c); out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, d: at }); } });
  return out;
}
/** Drei Wassertöne vom Rand zur Tiefe. In jedem dreht sich die Richtung der Fläche von hell nach dunkel, das ergibt einen weichen Verlauf. */
const DEPTHS = [STUFF.STONE, STUFF.GREEN, STUFF.ROOF], REACH = 2.5;
const tilt = (t) => { const a = 0.285 + 0.081 * Math.max(0, Math.min(1, t)); return [Math.sin(a), 0, Math.cos(a)]; };

/** Der aufgestaute See: dunkel und still, am Rand scheint der Grund durch. Ringsum Geröll, Schlick und tote Bäume. */
export function buildGateLake(plain = false) {
  const b = new Solid(), rng = dice(1980), O = SITES["West Gate"].at, line = shoreline(plain ? 1.4 : 0.3), size = plain ? 1.2 : 0.42;
  const wall = [], natural = waterline(), shores = line.concat(natural), edge = (x, y) => (bed(x, y) > LEVEL ? 0 : nearest(shores, x, y)[0]);
  const x0 = 3621, y0 = 1309.6, nx = Math.ceil(21 / size), ny = Math.ceil(14 / size), grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => {
    const x = x0 + i * size, y = y0 + j * size, wet = inside(line, x, y); if (wet) return { x, y, wet, d: edge(x, y) };
    const [, p] = nearest(line, x, y); return { x: p.x, y: p.y, wet, d: 0 };
  }));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]; if (!q.some((p) => p.wet) || q.every((p) => bed(p.x, p.y) > LEVEL + 0.8)) continue;
    for (const tri of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) for (let k = 0; k < 3; k++) { // jede Tiefe bekommt ihren Ton, geschnitten an der Tiefenlinie
      const part = REACH / 3, poly = clipped(clipped(tri, k ? k * part : -1, 1), k < 2 ? (k + 1) * part : 99, -1);
      for (let c = 1; c + 1 < poly.length; c++) {
        const t = [poly[0], poly[c], poly[c + 1]], v = t.map((p) => [p.x - O[0], p.y - O[1], LEVEL]), first = b.data.length;
        b.quad(v[0], v[1], v[2], lerp3(v[0], v[2], 0.001), DEPTHS[k], EDGE.NONE);
        if (b.data.length > first) [0, 1, 2, 0, 2, 0].forEach((m, o) => tilt(t[m].d / part - k).forEach((w, a) => { b.data[first + o * STRIDE + 3 + a] = w; }));
      }
    }
  }
  // Wall aus Schutt und Schlick, nur wo das Gelände tiefer liegt als der Spiegel
  const N = line.length, rows = line.map((p, i) => { const h = 0.16 + 0.3 * Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.37 + 1)), far = (d) => [p.x + p.nx * d, p.y + p.ny * d], [ax, ay] = far(-0.12), [cx, cy] = far(0.35), [dx, dy] = far(0.9), [ex, ey] = far(1.6 + 0.5 * Math.sin(i * 0.6)); return [[ax, ay, LEVEL - 0.1], [cx, cy, LEVEL + h], [dx, dy, Math.max(bed(dx, dy), LEVEL * 0.6 + bed(dx, dy) * 0.4) + h * 0.5], [ex, ey, bed(ex, ey) - 0.25]]; });
  for (let i = 0; i < N; i++) { const p = rows[i], q = rows[(i + 1) % N]; if (bed(line[i].x + line[i].nx * 0.5, line[i].y + line[i].ny * 0.5) > LEVEL + 0.5) continue; for (let k = 0; k < 3; k++) wall.push([p[k], q[k], q[k + 1], p[k + 1], k]); }
  const first = b.data.length;
  for (const [p, q, r, s, k] of wall) b.quad(...[p, q, r, s].map(([x, y, z]) => [x - O[0], y - O[1], z]), k ? STUFF.WALL : STUFF.ROCK, EDGE.NONE);
  rounded(b, first, 0.2);
  if (plain) return b;
  const spot = (i, d) => { const p = line[((Math.round(i) % N) + N) % N], x = p.x + p.nx * d, y = p.y + p.ny * d; return [x - O[0], y - O[1], Math.max(LEVEL, bed(x, y))]; };
  for (let i = 0; i < 120; i++) { // Geröll liegt in Haufen, dazwischen bleibt das Ufer frei
    const k = rng() * N, heap = Math.sin(k * 0.21) + Math.sin(k * 0.083 + 2); if (heap < rng() - 0.35) continue;
    const [x, y, z] = spot(k, (rng() - 0.42) * 1.3), r = 0.09 + rng() ** 2.2 * 0.42; if (z > LEVEL + 1.6) continue;
    boulder(b, [x, y, z - r * 0.35], r, rng, STUFF.WALL);
  }
  for (let i = 0; i < 70; i++) { // am gewachsenen Ufer im Norden kleinere Steine, halb im Wasser
    const p = natural[Math.floor(rng() * natural.length)], r = 0.08 + rng() ** 2 * 0.24; if (!inside(line, p.x, p.y) || Math.sin(p.x * 1.7) < rng() - 0.6) continue;
    boulder(b, [p.x - O[0] + (rng() - 0.5) * 0.5, p.y - O[1] + (rng() - 0.3) * 0.4, LEVEL - r * 0.25], r, rng, STUFF.WALL);
  }
  for (const [x, y, high, lean, turn] of TREES) snag(b, [x - O[0], y - O[1], Math.max(bed(x, y), LEVEL - 0.4) - 0.1], high, lean, turn, rng);
  for (const [x, y, l, turn] of LOGS) { const p = [x - O[0], y - O[1], LEVEL - 0.02], c = Math.cos(turn), s = Math.sin(turn); limb(b, p, [p[0] + c * l, p[1] + s * l, LEVEL + 0.2], 0.15, 0.08); limb(b, [p[0] + c * l * 0.55, p[1] + s * l * 0.55, LEVEL + 0.08], [p[0] + c * l * 0.7 - s * 0.3, p[1] + s * l * 0.7 + c * 0.3, LEVEL + 0.5], 0.06, 0.02); }
  return b;
}
/** Tote Bäume [x, y, Höhe, Neigung, Richtung]: die meisten stehen noch im Wasser. */
const TREES = [[3632.2, 1318.0, 2.0, 0.25, 1.9], [3634.0, 1318.4, 1.5, 0.4, 0.6], [3629.3, 1320.4, 2.1, 0.2, 2.6], [3638.4, 1317.4, 1.8, 0.35, 0.2], [3639.4, 1314.4, 1.5, 0.5, 5.6], [3636.6, 1317.6, 1.2, 0.7, 2.4], [3624.2, 1313.6, 1.5, 0.3, 3.4], [3630.4, 1315.4, 1.4, 0.45, 4.0]];
const LOGS = [[3633.0, 1317.2, 1.3, 0.5], [3637.6, 1316.6, 1.1, 2.7], [3630.2, 1318.9, 1.2, 5.6], [3639.0, 1315.6, 0.9, 1.2]];
/** Ast oder Stamm zwischen zwei Punkten, wird dünner. */
function limb(b, p, q, r0, r1) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1, u = Math.abs(d[2]) > l * 0.8 ? [1, 0, 0] : [0, 0, 1], v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]].map((c, _, a) => c / Math.hypot(...a)), w = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]].map((c) => c / l);
  const at = (o, r) => Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; return [0, 1, 2].map((k) => o[k] + v[k] * c + w[k] * s); });
  b.loft([at(p, r0), at(q, r1)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
}
/** Kahler Stamm mit abgebrochenen Ästen. */
function snag(b, [x, y, z], high, lean, turn, rng) {
  const at = (t) => [x + Math.cos(turn) * lean * t * t * high, y + Math.sin(turn) * lean * t * t * high, z + high * t];
  limb(b, at(0), at(0.5), high * 0.1, high * 0.07); limb(b, at(0.5), at(1), high * 0.07, high * 0.02);
  for (let k = 0; k < 5; k++) { const t = 0.38 + k * 0.12, p = at(t), a = k * 2.3 + rng(), l = high * (0.34 - k * 0.04) * (0.7 + rng() * 0.5); limb(b, p, [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, p[2] + l * (0.35 + rng() * 0.4)], high * 0.042, 0.014); }
}

function pine(b, [x, y, z], high, rng) { for (const [low, top, r] of [[0.1, 0.62, 0.26], [0.42, 1, 0.18]]) b.loft([ring(6, r * high, z + low * high, { cx: x, cy: y, rot: rng() }), ring(6, 0.02, z + top * high, { cx: x, cy: y })], { stuff: STUFF.GREEN, edge: EDGE.NONE }); }

/** Felswand über dem Tor. */
export function buildGateCliff(plain = false) {
  const b = new Solid(), rng = dice(4319), O = SITES["West Gate"].at, per = plain ? 1 : 2;
  const wall = cliffWall(O, CLIFF, plain ? 26 : 74, rng, per).draw(b);
  if (plain) return b;
  for (let i = 0; i < 26; i++) { const u = 0.08 + rng() * 0.84, p = wall.at(u, 0.02); if (Math.abs(p[0] - DOOR.x) > 3.9) boulder(b, [p[0] + (rng() - 0.5) * 0.6, p[1] + rng() * 1.2, p[2] - 0.15], 0.16 + rng() * 0.3, rng); } // Geröll am Fuß
  for (let i = 0; i < 60; i++) { const u = 0.08 + rng() * 0.84, v = 0.42 + rng() * 0.45, p = wall.at(u, v); if (Math.abs(p[0] - DOOR.x) > 4.2 || v > 0.62) pine(b, p, 0.8 + rng() * 0.6, rng); } // Kiefern auf den Absätzen
  return b;
}
