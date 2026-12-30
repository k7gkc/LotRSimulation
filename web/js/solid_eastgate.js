/**
 * Das Osttor von Moria (solid_eastgate.js): das Große Tor über dem Schattenbachtal, in die Felswand am Ende der Mulde gehauen.
 * Hoher Bogen in vier Absätzen zwischen schweren Pfeilern, die Torflügel zerschlagen, davor ein Vorplatz und eine breite,
 * ausgetretene Treppe. Die alte Straße läuft in losen Platten zum Spiegelsee hinab. Seit langem wohnt hier kein Zwerg mehr.
 *
 * Maße in Daten-Pixeln um AT, z ist die Höhe über der Ebene. STONE behauener Stein, ROOF alter dunkler Stein, WALL Platten.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, opening, frameAt, rubble } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { landOf } from "./solid_hang.js";
import { crag, dense, flankOf, plate, reveal } from "./solid_crag.js";

const NEW = STUFF.STONE, OLD = STUFF.ROOF, PAVE = STUFF.WALL;
export const AT = [3697.6, 1297.5];
/** Gelände in Zehnteln, Schritt 1, ab (3685, 1284). */
const LAND = [
  "142 132 137 152 163 168 164 154 144 135 127 124 122 121 116 107 99 95 94 88 77 61 46 36 30 28 28",
  "130 117 120 138 157 172 178 175 170 162 155 151 150 147 140 132 126 126 126 121 109 90 69 51 38 27 20",
  "117 105 107 125 145 165 178 185 189 188 183 180 178 174 167 160 158 160 159 154 144 127 102 73 45 23 12",
  "120 110 110 121 137 156 173 185 195 203 207 209 209 206 200 191 190 195 194 187 177 161 131 90 50 25 12",
  "139 131 131 137 145 160 174 184 193 204 219 232 239 241 234 220 211 213 210 201 187 171 141 101 61 31 12",
  "160 154 157 163 170 180 186 189 196 206 219 236 250 254 247 234 221 214 209 197 178 158 133 100 64 33 14",
  "171 172 177 182 187 190 189 187 189 194 204 218 229 232 226 218 210 203 197 186 166 141 116 88 58 32 16",
  "160 166 170 174 177 177 173 172 175 178 183 190 195 196 192 186 182 178 173 164 150 132 111 86 61 36 18",
  "136 139 142 146 150 154 158 163 167 167 163 165 174 176 166 158 156 154 149 140 129 120 113 98 74 47 22",
  "111 113 116 124 132 139 147 153 153 148 141 144 155 156 146 138 133 129 124 118 106 96 95 92 79 57 33",
  "93 100 110 122 131 137 143 146 142 135 128 123 125 131 134 129 120 111 103 98 90 77 67 69 76 72 50",
  "97 110 126 137 138 141 146 144 138 130 119 106 102 108 114 113 106 98 95 95 92 84 73 69 76 77 61",
  "115 128 141 148 148 148 147 141 130 119 106 93 86 86 89 92 91 92 102 109 109 109 104 98 94 84 72",
  "131 143 152 155 154 152 144 131 116 104 94 83 77 77 80 84 88 91 100 106 106 111 110 103 97 85 69",
  "142 149 155 155 151 147 135 119 106 96 86 77 75 77 78 80 81 83 87 87 86 90 88 77 67 59 45",
  "150 151 148 142 135 130 122 108 96 88 82 77 75 74 71 70 73 77 78 79 81 80 71 55 42 32 21",
  "147 142 132 121 110 106 106 98 86 79 76 72 66 62 61 65 70 70 72 79 82 79 66 46 30 19 11",
  "132 120 109 98 90 90 95 92 80 71 65 60 59 61 63 67 68 66 73 81 81 76 62 42 25 14 9",
  "121 107 93 80 77 81 84 83 74 65 58 55 59 62 59 64 68 71 80 85 82 75 60 40 23 12 8",
  "116 101 88 78 71 67 68 73 69 62 58 57 59 55 50 57 68 75 85 88 83 74 57 38 21 11 8",
  "110 96 85 76 64 57 63 70 68 61 59 58 56 48 45 54 66 77 87 91 87 76 58 37 20 11 9",
  "99 88 79 70 63 62 66 69 66 61 59 55 48 44 46 57 70 80 85 85 80 71 58 40 23 13 10",
  "93 85 77 71 71 73 69 61 55 52 51 48 44 43 46 54 63 67 70 66 60 55 49 41 32 22 19",
  "87 85 80 75 76 78 70 59 51 48 47 42 39 37 36 40 43 42 42 41 38 35 31 34 37 32 30",
  "71 73 71 69 70 75 71 63 57 52 44 36 31 29 27 27 26 24 22 21 20 19 18 20 23 22 20",
  "60 55 55 52 52 60 64 62 55 47 34 25 23 21 19 18 17 16 16 16 15 13 11 9 8 7 5",
  "61 55 54 48 39 43 53 53 44 33 25 20 15 12 12 11 11 12 12 12 11 9 6 5 4 4 3",
  "75 74 69 57 42 41 46 42 32 24 24 21 13 8 9 9 8 10 10 9 10 8 4 4 5 4 3",
  "97 94 84 70 58 51 45 36 29 29 30 22 13 7 10 9 10 14 14 12 12 10 6 8 10 7 4",
];
const land = landOf(LAND, 3685, 1284), ground = (x, y) => land(x + AT[0], y + AT[1]);
const flank = flankOf(ground, { x0: -8, x1: 8, z0: 6, z1: 22, south: 0.4, north: -12 });

const SILL = 8.5, WIDE = 2.25, TOP = SILL + 4.5; // Schwelle, halbe Breite und Oberkante des behauenen Rahmens
/** Umriss des Rahmens: oben gestuft wie ein Zwergenstein. */
const FRAME = [[-WIDE, SILL - 0.6], [-WIDE, TOP - 0.95], [-WIDE + 0.5, TOP - 0.95], [-WIDE + 0.5, TOP - 0.45], [-WIDE + 1.05, TOP - 0.45], [-WIDE + 1.05, TOP], [WIDE - 1.05, TOP], [WIDE - 1.05, TOP - 0.45], [WIDE - 0.5, TOP - 0.45], [WIDE - 0.5, TOP - 0.95], [WIDE, TOP - 0.95], [WIDE, SILL - 0.6]];
/** Hoher Bogen: halbe Breite w, Höhe h, oben leicht gebrochen. */
const arch = (w, h, n = 10) => [[-w, SILL], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * w, SILL + h - w * 1.12 + Math.sin(a) ** 0.92 * w * 1.12]; }), [w, SILL]];
/** Ein Quader vor der Wand, von x0 bis x1, y0 (hinten) bis y1, z0 bis z1. */
const block = (b, x0, x1, y0, y1, z0, z1, stuff = NEW, edge = EDGE.ALL) => b.box([(x0 + x1) / 2, (y0 + y1) / 2, z0], Math.PI / 2, x1 - x0, y1 - y0, z1 - z0, { stuff, edge });
const FACE = -0.22; // die behauene Fläche liegt etwas hinter dem rohen Fels

/** Fels der Wand, eigener Körper mit weichem Licht. */
export function buildEastGateRock(plain = false) {
  const b = new Solid(), rng = dice(1980), noise = noiseOf(rng);
  crag(b, { rim: dense(FRAME, plain ? 0.9 : 0.22), front: (x, z) => 0.05 - Math.max(0, z - TOP + 1) * 0.25, flank, noise, side: 2.7, up: 1.9, down: 1.2, rough: 2.1, stuffOf: () => STUFF.STONE, rings: plain ? 6 : 15, calm: true });
  return b;
}

function gate(b, plain) {
  const edge = plain ? EDGE.NONE : EDGE.ALL, n = plain ? 6 : 12, orders = plain ? [[1.42, 3.5], [1.06, 2.9]] : [[1.42, 3.5], [1.3, 3.3], [1.18, 3.1], [1.06, 2.9]], deep = plain ? 0.54 : 0.18;
  // Stirnfläche zwischen gestuftem Rahmen und erstem Bogen, streifenweise von unten nach oben
  const out = arch(...orders[0], n), roof = (x) => { const a = Math.abs(x); return a > WIDE - 0.5 ? TOP - 0.95 : a > WIDE - 1.05 ? TOP - 0.45 : TOP; };
  for (const s of [-1, 1]) { const x = s * WIDE, i = s * 1.42; b.quad([x, FACE, SILL - 0.6], [i, FACE, SILL - 0.6], [i, FACE, TOP - 0.95], [x, FACE, TOP - 0.95], NEW, EDGE.NONE).quad([s * (WIDE - 0.5), FACE, TOP - 0.95], [i, FACE, TOP - 0.95], [i, FACE, TOP - 0.45], [s * (WIDE - 0.5), FACE, TOP - 0.45], NEW, EDGE.NONE); }
  for (let i = 1; i + 2 < out.length; i++) { const [p, q] = [out[i], out[i + 1]], m = (p[0] + q[0]) / 2; b.quad([p[0], FACE, p[1]], [q[0], FACE, q[1]], [q[0], FACE, roof(m)], [p[0], FACE, roof(m)], NEW, EDGE.NONE); }
  reveal(b, FRAME, 0.12, FRAME, FACE, NEW, { open: true, edge: plain ? EDGE.NONE : EDGE.ENDS });
  orders.forEach(([w, h], k) => {
    const rim = arch(w, h, n), y = FACE - k * deep, next = orders[k + 1] && arch(...orders[k + 1], n), stuff = k % 2 ? OLD : NEW;
    reveal(b, rim, y, rim, y - deep, next ? stuff : OLD, { open: true, edge: plain ? EDGE.NONE : EDGE.SIDES });
    if (next) reveal(b, rim, y - deep, next, y - deep, stuff, { open: true, edge: plain ? EDGE.NONE : EDGE.ENDS });
  });
  const back = FACE - orders.length * deep;
  plate(b, arch(...orders.at(-1), n), back - 0.02, STUFF.DARK);
  for (const s of [-1, 1]) { // schwere achteckige Pfeiler mit Fuß und Kämpfer
    const x = s * 1.8, oct = (r, z) => ring(plain ? 6 : 8, r, z, { cx: x, cy: 0.02, rot: Math.PI / 8 });
    block(b, x - 0.4, x + 0.4, -0.3, 0.46, SILL - 0.6, SILL + 0.38, OLD, edge);
    b.loft([oct(0.31, SILL + 0.38), oct(0.27, SILL + 2.6)], { stuff: NEW, edge: plain ? EDGE.NONE : EDGE.SIDES });
    block(b, x - 0.36, x + 0.36, -0.3, 0.38, SILL + 2.6, SILL + 2.84, NEW, edge); block(b, x - 0.43, x + 0.43, -0.3, 0.44, SILL + 2.84, SILL + 3.05, OLD, edge);
  }
  if (plain) return;
  // Band über dem Bogen: Winkel und Rauten, vom Wetter abgeschliffen
  block(b, -1.18, 1.18, -0.3, -0.1, TOP - 0.78, TOP - 0.24, NEW, edge);
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.44, y = -0.09, z = TOP - 0.51; b.quad([x, y, z - 0.18], [x + 0.17, y, z], [x, y, z + 0.18], [x - 0.17, y, z], OLD, EDGE.NONE).quad([x, y + 0.01, z - 0.08], [x + 0.08, y + 0.01, z], [x, y + 0.01, z + 0.08], [x - 0.08, y + 0.01, z], NEW, EDGE.NONE); }
  // Vom linken Flügel hängt noch ein Rest in den Angeln
  const leaf = [[-1.04, SILL], [-1.04, SILL + 1.95], [-0.86, SILL + 1.6], [-0.8, SILL + 1.15], [-0.62, SILL + 0.9], [-0.66, SILL]];
  plate(b, leaf, (x) => back + 0.14 + (x + 1.04) * 0.5, PAVE);
}

/** Platten: Jede liegt eine Spur anders im Licht. */
function slab(b, pts, rng, stuff = PAVE) {
  const first = b.data.length, a = rng() * 6.283, tilt = 0.03 + rng() * 0.06;
  b.quad(...pts, stuff, EDGE.NONE);
  for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = Math.cos(a) * tilt; b.data[o + 4] = Math.sin(a) * tilt; b.data[o + 5] = 1; }
}

const COURT = 2.0, FOOT = [0.35, 5.3, 6.0]; // Vorderkante des Vorplatzes, Fuß der Treppe
/** Vorplatz und Treppe. */
function stairs(b, rng, plain) {
  const edge = plain ? EDGE.NONE : EDGE.ENDS, half = 2.35;
  for (let i = 0; i < (plain ? 2 : 7); i++) for (let k = 0; k < (plain ? 1 : 4); k++) {
    const n = plain ? 2 : 7, m = plain ? 1 : 4, y0 = -1.1, l = (COURT - y0) / m, w = (half * 2) / n, x = -half + i * w, y = y0 + k * l;
    slab(b, [[x, y, SILL], [x + w, y, SILL], [x + w, y + l, SILL], [x, y + l, SILL]], rng);
  }
  const wall = [[-half, -0.4], [-half, COURT - 0.5], [-half + 0.5, COURT], [half - 0.5, COURT], [half, COURT - 0.5], [half, -0.4]];
  for (let i = 0; i + 1 < wall.length; i++) { const [p, q] = [wall[i], wall[i + 1]]; b.quad([p[0] * 1.03, p[1] + 0.05, SILL - 2.6], [q[0] * 1.03, q[1] + 0.05, SILL - 2.6], [q[0], q[1], SILL], [p[0], p[1], SILL], i % 2 ? OLD : NEW, edge); }
  const n = plain ? 4 : 11, wide = (t) => 1.7 + t * 0.35, mid = (t) => FOOT[0] * t * t, z = (k) => SILL - ((SILL - FOOT[2]) * k) / n, yy = (k) => COURT - 0.02 + ((FOOT[1] - COURT) * k) / n;
  for (let k = 0; k < n; k++) { // in der Mitte ausgetreten
    const t = (k + 1) / n, [c, w, h, y0, y1] = [mid(t), wide(t), z(k + 1), yy(k), yy(k + 1)], dip = plain ? 0 : 0.05, xs = plain ? [-1, 1] : [-1, -0.45, 0.4, 1], hh = (i) => (i && i < xs.length - 1 ? h - dip * (0.6 + rng() * 0.8) : h), H = xs.map((_, i) => hh(i));
    for (let i = 0; i + 1 < xs.length; i++) { const [a, d] = [c + xs[i] * w, c + xs[i + 1] * w]; slab(b, [[a, y0, H[i]], [d, y0, H[i + 1]], [d, y1, H[i + 1]], [a, y1, H[i]]], rng, i === 1 && !plain ? PAVE : NEW); b.quad([a, y1, h - 0.6], [d, y1, h - 0.6], [d, y1, H[i + 1]], [a, y1, H[i]], OLD, edge); }
    for (const s of [-1, 1]) b.quad([c + s * w, y0, h - 1.4], [c + s * w, y1, h - 1.4], [c + s * w, y1, h], [c + s * w, y0, h], NEW, EDGE.NONE);
  }
  if (plain) return;
  for (const s of [-1, 1]) for (const [t, high] of [[0.02, 0.62], [0.98, s > 0 ? 0.3 : 0.55]]) { const x = mid(t) + s * (wide(t) + 0.2), y = COURT + (FOOT[1] - COURT) * t, zz = SILL - (SILL - FOOT[2]) * t; b.box([x, y, zz - 1.3], Math.PI / 2, 0.36, 0.36, 1.3 + high, { stuff: OLD, edge: EDGE.ALL }); } // Pfosten, einer gebrochen
}

/** Die Straße nach Süden: [x, y] auf dem Weg der Karte. */
const ROAD = [[0.35, 5.2], [0.3, 6.2], [0.05, 7.4], [0.0, 8.7], [0.12, 10], [0.8, 11.1], [2, 11.5], [3.4, 11.5]];
function road(b, rng) {
  const n = 46;
  for (let k = 0; k < n; k++) {
    const t = (k / n) * (ROAD.length - 1), i = Math.floor(t), f = t - i, [p, q] = [ROAD[i], ROAD[i + 1]], x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f, a = Math.atan2(q[1] - p[1], q[0] - p[0]), gone = 0.06 + (k / n) ** 1.4 * 0.75;
    for (const s of [-1, 0, 1]) { if (rng() < gone) continue; const u = s * 0.4 + (rng() - 0.5) * 0.08, px = x - Math.sin(a) * u, py = y + Math.cos(a) * u, w = 0.36 + rng() * 0.05, l = 0.24; const c = a + (rng() - 0.5) * 0.14, at = (m, o) => { const gx = px + Math.cos(c) * m * l / 2 - Math.sin(c) * o * w / 2, gy = py + Math.sin(c) * m * l / 2 + Math.cos(c) * o * w / 2; return [gx, gy, ground(gx, gy) + 0.06]; }; slab(b, [at(-1, -1), at(-1, 1), at(1, 1), at(1, -1)], rng, rng() < 0.3 ? NEW : PAVE); }
  }
}

export function buildEastGate(plain = false) {
  const b = new Solid(), rng = dice(2994);
  gate(b, plain); stairs(b, rng, plain);
  if (plain) return b;
  road(b, rng);
  // Der rechte Flügel liegt zerbrochen vor dem Tor
  for (const [x, y, a, w, d] of [[0.75, 0.75, 0.5, 0.95, 1.15], [1.35, 1.45, 1.1, 0.6, 0.5]]) b.box([x, y, SILL], a, w, d, 0.1, { stuff: OLD, edge: EDGE.ALL });
  rubble(b, [0.9, 0.9, SILL], 0.9, 12, rng, { size: 0.16, stuff: OLD }); rubble(b, [-1.5, 1.2, SILL], 0.6, 7, rng, { size: 0.15 });
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (2.5 + rng() * 1.3), y = 0.5 + rng() * 4.4; boulder(b, [x, y, ground(x, y)], 0.12 + rng() * 0.24, rng, OLD); }
  for (const [x, z] of [[-1.3, 16.6], [1.5, 17.0], [0.2, 18.4]]) { const y = flank(x, z) + 0.18; block(b, x - 0.24, x + 0.24, y - 0.7, y, z - 0.1, z + 0.72, OLD, EDGE.NONE); opening(b, frameAt([x, y, z], Math.PI / 2), 0, 0, 0.04, 0.24, 0.54); } // Lichtschächte hoch in der Wand
  return b;
}
