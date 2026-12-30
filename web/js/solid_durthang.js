/**
 * Durthang (solid_durthang.js): die alte Burg Gondors über der Isenmünde (buildDurthang) und der Felssporn, auf dem sie steht (buildDurthangRock).
 * Der Sporn löst sich im Norden aus der Wand des Schattengebirges und bricht zum Talkessel hin ab, ein Fahrweg steigt von Osten herauf.
 * Gondor baute gerade und hoch. Die Orks haben geflickt: Brettergänge um die Krone, Pfähle in der Bresche, Hütten an der Mauer.
 * Alle Punkte stehen als Orte der Karte im Code.
 *
 * Stoffe: An der Burg ist STONE Mauerwerk, WALL verwitterte Flächen und Gänge, ROOF Holz und Eisen der Orks, GREEN Häute und Tuch.
 * Im Fels ist STONE der Fels, weil nur dieser Stoff je Kartenstil einen eigenen Ton haben kann, ROOF der Fahrweg, WALL dunkle Rinnen, GREEN Erde am Fuß.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice, frameAt, house, opening, palisade, rubble, steps } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { along, bastion, curtain, fang, fell, landOf, outside, soft } from "./solid_hang.js";

const { STONE, DARK, FIRE, ROOF: WOOD, WALL: WORN, GREEN: HIDE } = STUFF, ROCK = STUFF.STONE, ROAD = STUFF.ROOF, SHADE = STUFF.WALL, SOIL = STUFF.GREEN;
const AT = [4195.2, 1749.4], YARD = 5.8, SOUTH = Math.PI / 2; // Mitte beider Körper wie in orte/festungen.js, Höhe des Hofs

const ground = landOf([
  "142 136 127 126 125 128 136 147 166 190 214 227 217 194 170 147 128 110 90 74 71 69 60 56 56 56 56 51 53 66 78 79 74 71 76 81 81 73 56",
  "155 158 151 150 152 157 165 172 186 207 229 234 220 199 176 155 135 118 103 90 91 91 74 71 74 70 71 64 58 64 70 71 64 61 71 76 77 71 49",
  "171 181 176 177 181 188 197 204 215 227 235 232 221 208 197 184 168 151 135 119 114 105 89 92 97 95 94 83 69 60 51 48 44 43 53 63 73 68 46",
  "187 202 204 206 212 221 229 233 235 234 227 217 207 200 201 199 190 181 168 152 138 120 112 120 126 126 119 104 88 70 54 40 31 30 38 55 72 68 49",
  "203 222 230 233 239 243 244 240 231 222 211 201 190 183 186 188 185 185 186 182 168 150 146 155 158 152 142 126 110 91 68 44 32 32 36 48 64 72 63",
  "213 233 247 249 249 246 240 231 219 208 197 184 172 165 165 166 161 162 172 182 179 169 169 176 173 160 150 140 123 97 69 50 49 48 45 52 60 71 74",
  "212 234 249 252 247 241 233 221 208 194 182 169 155 145 143 140 135 134 143 154 157 155 157 164 165 157 148 144 128 99 74 67 70 65 63 73 73 75 82",
  "213 235 248 248 243 234 224 210 195 179 165 151 136 125 119 112 105 104 111 119 123 121 123 131 144 150 148 150 138 113 96 91 89 81 81 91 92 89 93",
  "219 239 247 244 239 229 215 199 181 163 147 130 114 103 94 82 73 71 75 80 83 81 85 98 116 130 144 156 152 134 114 104 101 97 98 106 108 107 107",
  "221 237 245 241 233 224 210 190 169 148 129 111 93 79 70 49 29 29 30 32 32 32 48 70 83 102 127 146 153 138 113 97 95 100 105 113 119 123 119",
  "214 226 236 237 226 215 203 185 159 135 113 93 75 49 32 18 3 3 3 3 3 3 17 30 46 75 98 117 129 120 96 80 78 87 96 106 118 128 127",
  "202 211 222 226 218 203 187 173 150 122 96 74 48 18 3 3 3 3 3 3 3 3 3 3 16 44 68 88 103 96 75 60 60 71 84 98 112 126 133",
  "188 196 205 213 208 192 170 150 133 109 79 48 17 3 3 3 3 3 3 3 3 3 3 3 3 15 39 64 77 68 51 46 57 70 84 99 114 127 137",
  "170 178 190 203 200 182 158 131 108 87 56 20 3 3 3 3 3 3 3 3 3 3 3 3 3 3 16 40 51 42 37 50 68 82 95 110 124 132 137",
  "149 161 177 196 197 177 151 122 90 57 28 8 3 3 3 3 3 3 3 3 3 3 3 3 3 3 6 17 26 28 42 65 82 94 108 122 132 134 137",
  "130 144 163 184 188 169 142 114 77 38 18 8 3 3 3 3 3 3 3 3 3 3 3 3 3 3 6 13 20 34 56 78 96 108 118 125 131 134 138",
  "112 128 148 162 166 155 127 94 58 32 20 10 4 3 3 3 3 3 3 3 3 3 3 3 3 4 7 15 26 39 60 81 95 107 112 117 128 136 141",
  "95 115 130 132 135 136 106 67 45 31 21 13 7 4 3 3 3 3 3 3 3 3 3 3 4 7 10 13 22 36 52 66 75 85 97 116 133 138 143",
  "86 101 105 98 96 99 80 55 43 33 24 16 11 7 6 4 3 3 3 3 3 3 4 5 6 10 15 18 20 26 34 41 53 69 92 121 139 142 145",
  "73 75 73 69 63 65 64 52 42 35 28 20 14 10 9 7 5 5 5 5 6 5 7 8 7 10 17 25 28 24 29 40 52 72 98 128 145 146 147",
  "49 48 47 48 48 54 60 52 44 38 31 23 17 13 11 10 8 8 8 8 9 8 9 11 11 11 17 28 37 39 40 48 63 81 107 138 153 149 150",
  "35 35 36 37 40 46 53 54 49 41 33 25 19 15 14 12 9 10 9 10 12 9 11 15 17 18 17 26 40 48 50 54 66 82 103 133 153 151 154",
  "31 32 34 35 35 37 46 55 53 45 36 28 21 17 16 15 11 11 11 12 16 12 13 18 21 25 26 25 35 50 59 66 73 84 96 113 138 151 158",
  "31 32 33 35 35 35 41 54 57 49 39 31 24 21 19 17 12 13 13 14 19 16 13 18 25 29 35 35 32 43 60 69 76 84 93 101 116 140 160",
  "31 32 33 35 35 35 40 54 61 53 44 35 29 25 23 21 14 14 14 15 22 21 19 18 22 31 39 45 43 40 49 63 73 80 87 96 103 120 150",
  "30 31 31 32 35 36 43 59 67 58 49 40 34 29 27 24 16 16 16 17 24 25 27 20 18 31 41 48 54 51 45 51 62 70 79 90 100 111 132",
  "30 31 31 32 35 38 48 65 71 62 53 44 38 32 26 21 18 22 21 17 22 27 31 23 21 35 43 50 57 62 58 57 64 73 84 94 103 114 127",
  "34 35 36 36 39 43 55 71 73 64 55 46 41 36 29 19 21 29 28 19 19 29 33 26 21 29 34 39 46 56 66 72 78 87 97 107 115 123 133",
  "37 38 39 38 47 56 63 73 75 66 56 48 44 41 33 21 23 33 32 22 22 33 36 29 21 27 34 39 44 49 57 69 82 95 107 117 126 133 138",
  "44 44 46 45 60 73 75 78 79 69 59 51 44 39 32 22 25 35 34 22 24 35 39 32 30 38 48 59 63 60 58 65 78 96 113 125 133 139 142",
  "54 53 56 55 73 88 92 90 84 74 63 54 46 40 37 32 27 34 36 29 25 31 40 37 37 48 55 67 78 77 77 77 77 90 108 124 135 139 142",
], 4176, 1734);

/** Rand des Hofs. Die Mauer läuft ihm nach, außen liegt rechts. */
const WARD = [[4191.2, 1747.2], [4191.5, 1750.0], [4193.1, 1752.0], [4194.9, 1752.5], [4196.6, 1752.5], [4198.7, 1751.1], [4199.3, 1748.5], [4198.3, 1745.8], [4195.6, 1744.7], [4192.6, 1745.3]];
/** Grat, der den Sporn mit der Nordwand verbindet. */
const RIDGE = [[4198.9, 1741.0, 9.4], [4197.8, 1742.8, 6.4], [4196.8, 1744.2, 5.0], [4196.2, 1745.4, 4.5]];
/** Fahrweg aus dem Kessel zum Tor. */
const DRIVE = [[4205.0, 1750.6, 2.9], [4203.9, 1752.6, 2.0], [4202.0, 1754.4, 1.75], [4199.7, 1755.3, 2.5], [4197.3, 1755.2, 3.9], [4195.5, 1754.3, 5.1], [4194.9, 1753.0, YARD]];

/** Abbruch vom Hof zum Fuß: oben Wand, dann ein Absatz, noch eine Wand, unten Schutt. */
const STEEP = [[0, 1], [0.14, 0.66], [0.34, 0.58], [0.46, 0.26], [0.7, 0.13], [1, 0]];
const fall = (t, rib) => { let i = 1; while (STEEP[i][0] < t) i++; const [a, p] = STEEP[i - 1], [c, q] = STEEP[i]; return YARD * (p + (q - p) * soft((t - a) / (c - a)) + (i > 1 && i < 5 ? 0.1 * (0.5 - rib) : 0)); };

/** Dunkle Rinnen im Fels: schmal, sie laufen vom Hof hinab. */
const gully = (noise, x, y, steep) => { const a = Math.atan2(y - AT[1], x - AT[0]), d = outside(WARD, x, y); return steep > 0.12 && d < 3 && noise(a * 7 + 20 + noise(d * 1.1, a * 2) * 0.5, d * 0.45) > 0.16 + 0.12 * Math.abs(d - 1.6); };

function spur(noise) {
  return (x, y, g) => {
    const rough = noise(x * 1.0, y * 1.0) * 0.6 + noise(x * 2.6 + 9, y * 2.6) * 0.4, d = outside(WARD, x, y), a = Math.atan2(y - AT[1], x - AT[0]);
    const rib = Math.abs(Math.sin(a * 4.5 + 1)) * 0.75 + Math.abs(Math.sin(a * 9.5 + 2)) * 0.35, t = (d - 0.75) / (1.75 + rib + 0.7 * rough);
    let h = t <= 0 ? YARD - 0.03 : t >= 1 ? -1 : fall(t, rib) + rough * 0.45 * soft(t * 4);
    const [r, z] = along(RIDGE, x, y);
    if (d > 0.3) h = Math.max(h, z - r * (1.5 + 0.8 * rough) - 0.2 * r * r + rough * 0.9);
    const [q, w] = along(DRIVE, x, y);
    if (d > 0.1) h = q < 1.15 ? h + (w - h) * soft((1.15 - q) / 0.6) : Math.max(h, w - (q - 0.9) * (1.7 + 0.5 * rough));
    return h > g - 0.6 ? h : -1;
  };
}

export function buildDurthangRock(plain = false) {
  const b = new Solid(), rng = dice(1640), noise = noiseOf(rng), height = spur(noise), here = ([x, y, z = 0]) => [x - AT[0], y - AT[1], z];
  fell(b, { at: AT, box: [4185.6, 1739.8, 4206.4, 1759.0], step: plain ? 0.55 : 0.21, ground, height, stuffOf: (x, y, z, steep) => {
    if (outside(WARD, x, y) < 0.1 || along(DRIVE, x, y)[0] < 0.55) return ROAD;
    return z < ground(x, y) + 0.45 + 0.35 * noise(x * 1.4, y * 1.4) && steep < 0.42 ? SOIL : gully(noise, x, y, steep) ? SHADE : ROCK;
  } });
  if (plain) return b;
  for (let i = 0; i < 60; i++) {
    const a = rng() * 6.3, r = 6 + rng() * 2.6, x = AT[0] + Math.cos(a) * r, y = AT[1] + Math.sin(a) * r, g = ground(x, y), h = Math.max(height(x, y, g), g);
    if (h < 1.9 && along(DRIVE, x, y)[0] > 0.9) boulder(b, here([x, y, h - 0.05]), 0.08 + rng() ** 2 * 0.36, rng, ROCK);
  }
  return b;
}

// ---------------------------------------------------------------------------------------------- Burg
/** Bretter dicht an dicht, ungleich hoch, von p nach q (Orte im Körper). */
function boards(b, p, q, z, high, rng, { wide = 0.17, stuff = WOOD, gone = 0.08 } = {}) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), n = Math.max(1, Math.round(l / wide)), a = Math.atan2(dx, -dy);
  for (let i = 0; i < n; i++) if (rng() > gone) { const t = (i + 0.5) / n, k = high * (0.8 + rng() * 0.45); b.box([p[0] + dx * t, p[1] + dy * t, z - rng() * 0.12], a, (l / n) * 0.93, 0.06, k, { stuff, edge: EDGE.NONE }); }
}

/** Bergfried, hoch genug, dass seine Krone auch von Norden über den Grat ragt: gerader Turm mit Eckpfeilern, hohen Blendbögen und Gesims. Die Krone ist im Nordosten ausgebrochen, darum ein Brettergang. */
function keep(b, plain, rng) {
  const c = [4194.4 - AT[0], 1747.5 - AT[1], YARD], turn = SOUTH - 0.22, f = frameAt(c, turn), H = 7.0, up = H - 5, w = 1.4, edge = plain ? EDGE.NONE : EDGE.SIDES;
  const cut = (k, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => f(u * w * k, v * w * k, z));
  const rim = [-1.5, -0.1, 0, -0.55].map((d) => H + d); // Ecken der Krone
  const top = (k, d = 0) => cut(k, 0).map(([x, y], i) => [x, y, YARD + rim[i] + d]);
  b.loft([cut(1.12, -0.6), cut(1.05, 0.5), cut(1, 0.55), top(0.96)], { stuff: STONE, edge }).loft([top(0.96), top(0.72), top(0.72, -0.5)], { stuff: STONE, edge }).cap(top(0.72, -0.45), DARK);
  const face = (s) => frameAt(c, turn + s * SOUTH);
  if (plain) { opening(b, face(0), 0, w * 1.05, 0.1, 0.55, 0.9, { shape: "bogen" }); return; }
  for (let s = 0; s < 4; s++) {
    const g = face(s), v = w * 0.985;
    b.box(g(0, w * 0.98, 2.55 + up), turn + s * SOUTH, w * 2.02, 0.14, 0.13, { stuff: WORN, edge: EDGE.ENDS }).box(g(0, w * 0.99, 1.0 + up * 0.5), turn + s * SOUTH, w * 2.04, 0.12, 0.11, { stuff: WORN, edge: EDGE.ENDS }); // Gesimse
    for (const u of [-0.98, 0.98]) b.box(g(u * w, w * 0.95, -0.2), turn + s * SOUTH, 0.34, 0.34, 3.6 + up + (u < 0 ? rim[(s + 3) % 4] - H : 0) * 0.5, { stuff: STONE, edge: EDGE.SIDES }); // Eckpfeiler
    for (const [u, lit] of [[-0.62, 0], [0, 1], [0.62, 0]]) { opening(b, g, u, v + 0.02, 2.72 + up, 0.36, 1.15, { shape: "bogen", stuff: WORN }); opening(b, g, u, v + 0.035, 2.75 + up, 0.22, 1.0, { shape: "bogen", stuff: lit && s !== 2 ? FIRE : DARK }); }
    for (const [u, z, lit] of [[-0.55, 1.45, 0], [0.5, 2.0, s === 0], [-0.3, 2.35 + up * 0.5, 0]]) opening(b, g, u, w * 1.03, z, 0.16, 0.42, { stuff: lit ? FIRE : DARK });
  }
  opening(b, face(0), 0, w * 1.07, 0, 0.6, 0.95, { shape: "bogen" });
  steps(b, face(0)(0, w * 1.05 + 0.75, -0.02), face(0)(0, w * 1.05, 0.2), 0.8, { n: 4, stuff: WORN });
  // Brettergang der Orks: auf Streben um Süd-, Ost- und Westseite, darüber ein Dach aus Häuten
  for (const [s, from, to] of [[0, -1.75, 1.75], [1, -1.75, 0.5], [3, -1.1, 1.75]]) {
    const g = face(s), v = w + 0.42, z = 4.0 + up;
    b.quad(g(from, w * 0.9, z), g(to, w * 0.9, z), g(to, v, z), g(from, v, z), WOOD, EDGE.ENDS);
    for (let u = from + 0.15; u < to; u += 0.62) b.beam(g(u, w * 0.98, z - 0.7), g(u, v - 0.04, z - 0.1), 0.08, 0.08, WOOD);
    boards(b, g(from, v, z), g(to, v, z), YARD + z, 0.62, rng);
    for (let u = from; u < to - 0.3; u += 0.7) { const k = 0.12 * rng(), e = Math.min(to, u + 0.72); b.quad(g(u, v + 0.16, z + 0.86 - k), g(e, v + 0.16, z + 0.82 + k), g(e, w * 0.74, z + 1.28 + k * 0.5), g(u, w * 0.74, z + 1.3 - k), rng() < 0.4 ? HIDE : WOOD, EDGE.ALL); }
  }
  const pole = f(0.2, -0.1, H - 0.6), tip = [pole[0] + 0.08, pole[1], pole[2] + 2.0];
  b.beam(pole, tip, 0.07, 0.07, WOOD);
  const rag = (u, h) => [tip[0] + u, tip[1] + 0.12 * Math.sin(u * 4), tip[2] + h];
  b.quad(rag(0, -0.75), rag(0.7, -0.62), rag(0.75, 0.0), rag(0, 0.05), HIDE, EDGE.NONE).quad(rag(0.7, -0.62), rag(1.25, -0.5), rag(1.05, -0.12), rag(0.75, 0.0), HIDE, EDGE.NONE); // Feldzeichen
}

export function buildDurthang(plain = false) {
  const b = new Solid(), rng = dice(2901), here = ([x, y], z = YARD) => [x - AT[0], y - AT[1], z], o = { rng, plain, deck: WORN };
  keep(b, plain, rng);
  // Ringmauer: im Osten eingebrochen, die Lücke mit Pfählen geschlossen
  const T = YARD + 1.3, wall = { thick: 0.52, batter: 0.14, gone: 0.22, walk: WORN, rng, plain }, arm = (list) => list.map(([x, y, top = T]) => [x - AT[0], y - AT[1], YARD - 0.9, top]);
  curtain(b, arm([[4198.45, 1746.1], WARD[8], WARD[9], WARD[0], WARD[1], WARD[2], [4193.95, 1752.35]]), wall);
  curtain(b, arm([[4195.85, 1752.5], WARD[4], [4198.0, 1751.7], WARD[5], [4198.95, 1750.35, T - 0.15], [4199.08, 1749.9, T - 0.75], [4199.18, 1749.4, T - 1.05]]), wall);
  curtain(b, arm([[4199.0, 1747.6, T - 0.95], [4198.75, 1747.0, T - 0.5], [4198.45, 1746.1]]), wall);
  if (plain) palisade(b, [here([4199.2, 1749.6]), here([4199.05, 1747.4])], { high: 1.1, stuff: WOOD, plain });
  else { boards(b, here([4199.35, 1749.9]), here([4199.15, 1747.2]), YARD - 0.2, 1.25, rng, { wide: 0.2, gone: 0 }); b.beam(here([4199.2, 1749.9], YARD + 0.6), here([4199.0, 1747.2], YARD + 0.7), 0.08, 0.1, WOOD); rubble(b, here([4200.1, 1748.7], YARD - 1.3), 0.8, 16, rng, { size: 0.26 }); }
  // Ecktürme: einer heil, einer mit Bretterdach, einer nur noch ein Stumpf
  const round = { ...o, n: plain ? 7 : 11, rot: 0.2, taper: 0.93, sink: 1.6, lip: 1.13, belts: [0.6] };
  bastion(b, here(WARD[5]), 1.0, 2.5, round);
  bastion(b, here(WARD[1]), 0.95, 3.4, { ...round, broken: 0.5 });
  bastion(b, here(WARD[7]), 0.9, 5.3, { ...round, belts: [0.36, 0.72] }); // steht vor dem Grat und überragt ihn
  bastion(b, here(WARD[9]), 0.8, 1.9, { ...round, broken: 0.3 });
  { const [x, y] = here(WARD[5]), z = YARD + 2.55, at = (r, h) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + h]; }); b.loft([at(1.22, 0.42), at(0.62, 0.92), at(0.03, 1.5)], { stuff: WOOD, edge: plain ? EDGE.NONE : EDGE.ALL }); }
  // Tor nach Süden: zwei Pfeilertürme, Bogen, darüber ein Wehrgang aus Holz
  const g = frameAt(here([4194.9, 1752.45]), SOUTH);
  for (const s of [-1, 1]) bastion(b, g(s * 0.92, 0), 0.62, 1.95, { ...o, n: 4, rot: Math.PI / 4, taper: 0.95, sink: 1.2, belts: [0.55] });
  b.box(g(0, 0, 1.05), SOUTH, 1.0, 0.7, 0.5, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  for (const v of [0.22, -0.22]) b.quad(g(-0.5, v, -0.1), g(0.5, v, -0.1), g(0.5, v, 1.08), g(-0.5, v, 1.08), DARK, EDGE.NONE);
  if (plain) return b;
  for (const u of [-0.3, -0.1, 0.1, 0.3]) b.box(g(u, 0.28, 0.28), SOUTH, 0.06, 0.06, 0.82, { stuff: WOOD, edge: EDGE.NONE });
  boards(b, g(-0.95, 0.52), g(0.95, 0.52), YARD + 1.6, 0.5, rng);
  for (const u of [-1.55, 1.5]) fang(b, g(u, 0.55, -0.1), SOUTH, 1.3, 0.09, 0.2);
  for (const s of [-1, 1]) { b.beam(g(s * 0.62, 0.7, -0.2), g(s * 0.62, 0.71, 0.75), 0.07, 0.07, WOOD); fang(b, g(s * 0.62, 0.7, 0.76), 0, 0.34, 0.1, 0.03, { stuff: FIRE }); }
  // Im Hof: Halle Gondors mit halbem Dach, Hütten der Orks, Schmiede
  house(b, here([4192.5, 1749.2]), -0.12, 2.0, 1.0, 0.75, { roof: 0.55, wall: STONE, tiles: WOOD, chimney: false, windows: 2 });
  for (const [x, y, a, w, d] of [[4197.5, 1750.6, SOUTH * 2 - 0.5, 1.3, 0.8], [4197.9, 1747.3, SOUTH * 2, 1.1, 0.85], [4196.6, 1745.9, SOUTH, 1.3, 0.75]]) {
    const f = frameAt(here([x, y]), a);
    b.box(f(0, 0, -0.05), a, w, d, 0.52, { stuff: WOOD, edge: EDGE.SIDES });
    b.quad(f(-w / 2 - 0.1, d / 2 + 0.14, 0.5), f(w / 2 + 0.1, d / 2 + 0.14, 0.56), f(w / 2 + 0.05, -d / 2 - 0.05, 0.92), f(-w / 2 - 0.05, -d / 2 - 0.05, 0.98), HIDE, EDGE.ALL);
    opening(b, f, 0.1, d / 2, 0, 0.26, 0.42); opening(b, f, -w * 0.3, d / 2, 0.18, 0.16, 0.18, { stuff: FIRE });
  }
  fang(b, here([4196.4, 1750.1]), 0, 0.5, 0.2, 0.05, { stuff: FIRE }); rubble(b, here([4196.4, 1750.1]), 0.34, 9, rng, { size: 0.12 }); // Feuer im Hof
  rubble(b, here([4193.6, 1745.9]), 0.6, 12, rng, { size: 0.2 }); rubble(b, here([4190.6, 1750.9], YARD - 1.8), 0.7, 14, rng, { size: 0.24 });
  return b;
}
