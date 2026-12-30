/**
 * Die Höhlen des Goblinkönigs (solid_goblintown.js): drei Spalten im Kessel hoch am Hohen Pass. Die große hinten in der Wand, je
 * eine kleinere in den Flanken, dazwischen ein windschiefer Steg auf hohen Stützen, Leitern und Bohlen. Von innen kommt Feuerschein.
 * Alles folgt dem Gelände, nichts steht über dem Gipfel. Maße in Daten-Pixeln um AT.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { landOf } from "./solid_hang.js";
import { crag, dense, facing, flankOf, plate, reveal, turned } from "./solid_crag.js";

const AT = [3805, 988.5];
/** Gelände in Zehnteln, Schritt 1, ab (3794, 976). */
const LAND = [
  "223 210 199 191 184 178 170 163 153 141 133 128 117 100 85 72 60 48 41 39 40 42 48 59",
  "226 210 195 184 180 181 180 176 172 164 156 146 131 115 101 87 73 62 61 61 61 63 66 81",
  "232 218 201 184 177 175 176 179 182 181 175 163 147 132 117 100 86 82 85 84 83 85 87 99",
  "235 226 211 196 186 176 172 178 188 196 193 180 164 148 130 115 109 110 110 106 106 108 110 118",
  "229 229 218 206 195 185 180 188 201 209 208 197 180 163 149 140 138 139 134 126 124 126 128 135",
  "223 224 216 204 194 192 201 213 223 227 224 214 199 188 179 171 164 158 146 134 133 138 143 150",
  "224 220 207 194 185 191 209 225 238 243 240 233 227 221 211 197 184 171 156 145 147 153 155 155",
  "227 215 198 182 173 182 198 214 226 231 229 226 228 228 222 208 195 180 168 162 160 158 148 139",
  "224 208 190 173 161 166 180 188 195 197 196 197 203 206 202 194 185 172 162 162 162 150 132 120",
  "222 208 191 173 160 158 162 164 170 174 174 179 186 188 184 176 167 155 150 160 166 154 133 116",
  "227 214 202 188 176 167 161 159 160 160 157 157 162 171 174 167 158 149 153 170 177 166 145 129",
  "232 224 217 208 197 184 171 158 148 142 135 130 135 148 156 156 152 154 163 179 187 178 158 142",
  "239 238 235 226 215 200 183 162 142 132 126 115 118 133 140 148 157 168 179 190 197 192 178 161",
  "250 254 251 240 224 208 191 171 147 132 125 109 110 125 137 154 171 188 201 210 211 206 198 185",
  "251 255 252 240 223 203 183 165 143 125 115 104 104 121 140 159 179 200 218 225 223 217 212 205",
  "233 233 230 220 205 186 165 147 135 123 115 109 109 120 133 150 172 193 205 210 209 209 211 214",
  "218 207 198 189 176 160 141 129 123 119 116 115 117 123 129 141 159 174 183 189 193 196 201 205",
  "206 191 175 162 146 131 120 113 107 102 102 106 112 121 130 136 143 156 170 182 187 188 187 182",
  "190 178 162 144 127 114 105 98 90 84 86 94 104 115 125 126 128 140 154 166 171 168 162 155",
  "170 159 148 134 121 109 99 91 80 74 77 86 98 110 114 113 117 125 133 142 146 142 135 131",
  "151 137 128 122 114 104 92 82 73 66 68 77 89 98 98 93 94 100 106 111 116 117 115 115",
  "135 120 107 100 99 92 78 69 62 55 57 66 72 78 79 73 69 71 79 82 86 94 100 106",
  "113 101 93 87 81 73 65 59 53 47 46 48 50 54 58 58 54 51 55 63 72 83 92 103",
  "95 89 88 83 68 59 54 50 45 39 35 31 31 35 39 43 43 40 44 53 68 83 93 104",
  "94 90 82 70 59 53 45 40 37 31 28 22 20 22 25 31 34 33 38 47 59 74 86 99",
  "93 85 71 59 52 43 34 32 29 25 24 18 15 16 18 23 25 25 30 35 43 54 69 83",
  "82 69 55 47 39 32 27 26 23 20 21 15 13 15 15 19 18 20 25 29 37 41 49 63",
];
const land = landOf(LAND, 3794, 976), ground = (x, y) => land(x + AT[0], y + AT[1]);

/** Die Spalten: Ort am Fuß, Blickrichtung, Höhe der Schwelle, Umriss der Öffnung [x, z über der Schwelle], wie weit der Fels ausläuft. low staucht die Öffnung, wo der Hang flach ist. */
const CAVES = [
  { at: [0.1, -0.7], face: Math.PI / 2, sill: 12.3, rim: [[-1.7, -0.1], [-1.85, 0.7], [-1.4, 1.5], [-1.0, 1.7], [-0.55, 2.6], [-0.1, 3.05], [0.3, 2.4], [0.85, 2.2], [1.3, 1.45], [1.75, 0.9], [1.6, -0.1]], side: 2.0, up: 1.7 },
  { at: [-2.9, 3.4], face: 1.02, sill: 13.2, rim: [[-1.0, -0.1], [-1.12, 0.6], [-0.84, 1.3], [-0.6, 1.95], [-0.14, 2.7], [0.26, 2.2], [0.72, 1.5], [1.05, 0.75], [0.96, -0.1]], side: 1.1, up: 0.5, low: 0.86 },
  { at: [2.95, 3.2], face: 2.16, sill: 13.3, rim: [[-0.95, -0.1], [-1.04, 0.8], [-0.7, 1.5], [-0.3, 2.0], [0.12, 2.6], [0.5, 1.8], [0.86, 1.25], [1.08, 0.6], [0.98, -0.1]], side: 1.1, up: 0.5, low: 0.86 },
];
/** Setzt einen Bau, der um den Fuß der Spalte in Richtung Süden gebaut ist, an seinen Platz. */
function set(b, cave, make) {
  const part = new Solid(); make(part); turned(part, cave.face);
  for (let o = 0; o < part.data.length; o += 12) { part.data[o] += cave.at[0]; part.data[o + 1] += cave.at[1]; }
  for (const v of part.data) b.data.push(v);
}
const lift = ({ rim, sill, low = 1 }) => rim.map(([x, z]) => [x, z * low + sill]);

export function buildGoblinRock(plain = false) {
  const b = new Solid(), noise = noiseOf(dice(2941));
  for (const cave of CAVES) set(b, cave, (part) => {
    const into = facing(cave.face), here = (x, y) => { const [u, v] = into(x, y); return ground(u + cave.at[0], v + cave.at[1]); };
    const flank = flankOf(here, { x0: -5, x1: 5, z0: cave.sill - 3, z1: cave.sill + 7, south: 1.2, north: -8 });
    crag(part, { rim: dense(lift(cave), plain ? 0.8 : 0.2), front: (x, z) => 0.1 - Math.max(0, z - cave.sill - 1.6) * 0.3, flank, noise, side: cave.side, up: cave.up, down: 1.1, rings: plain ? 5 : 11, rough: 1.8, stuffOf: () => STUFF.STONE });
  });
  return b;
}

/** Krummer Balken mit rauem Querschnitt. */
const pole = (b, p, q, w = 0.09) => b.beam(p, q, w, w, STUFF.ROCK);
/** Bohlensteg: durchhängend, die Bretter liegen kreuz und quer. */
function planks(b, a, e, wide, sag, rng, plain) {
  const l = Math.hypot(e[0] - a[0], e[1] - a[1]), n = plain ? 3 : Math.round(l / 0.2), dx = (e[0] - a[0]) / l, dy = (e[1] - a[1]) / l, at = (t) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, a[2] + (e[2] - a[2]) * t - Math.sin(Math.PI * t) * sag];
  for (let i = 0; i < n; i++) {
    if (!plain && rng() < 0.07) continue; // hier fehlt ein Brett
    const [x, y, z] = at((i + 0.5) / n), w = (wide / 2) * (plain ? 1 : 0.85 + rng() * 0.45), turn = Math.atan2(dy, dx) + (plain ? 0 : (rng() - 0.5) * 0.22);
    b.box([x, y, z], turn, w * 2, (l / n) * 0.9, 0.06, { stuff: STUFF.ROCK, edge: EDGE.NONE });
  }
  for (const s of [-1, 1]) for (let i = 0; i < (plain ? 1 : 4); i++) { const m = plain ? 1 : 4, p = at(i / m), q = at((i + 1) / m), o = [-dy * s * wide * 0.36, dx * s * wide * 0.36]; pole(b, [p[0] + o[0], p[1] + o[1], p[2] - 0.08], [q[0] + o[0], q[1] + o[1], q[2] - 0.08], 0.07); }
  return at;
}

export function buildGoblinTown(plain = false) {
  const b = new Solid(), rng = dice(1147);
  for (const cave of CAVES) set(b, cave, (part) => { // schwarzer Schlund, tief unten Glut
    const rim = lift(cave), small = (k, up) => rim.map(([x, z]) => [x * k, cave.sill + (z - cave.sill) * k * up]);
    reveal(part, rim, 0.02, small(0.86, 1), -0.35, STUFF.ROOF);
    plate(part, small(0.88, 1), -0.33, STUFF.DARK);
    if (!plain) reveal(part, small(0.7, 0.72), -0.31, small(0.46, 0.46), -0.305, STUFF.ROOF);
    plate(part, cave.low ? small(0.42, 0.4) : small(0.48, 0.46), -0.3, STUFF.FIRE); // in den Seitenspalten glimmt es schwächer
  });
  // Steg zwischen den Flanken, auf hohen Stützen über dem Kessel
  const W = [-2.7, 3.75, 13.08], E = [2.75, 3.6, 13.22], at = planks(b, W, E, 0.62, 0.35, rng, plain);
  for (const t of plain ? [0.3, 0.7] : [0.2, 0.42, 0.62, 0.83]) {
    const [x, y, z] = at(t), foot = (s, o) => { const u = x + o, v = y + s; return [u, v, ground(u, v) - 0.2]; };
    for (const s of [-1, 1]) post(b, foot(s * 0.42, (rng() - 0.5) * 0.5), [x + (rng() - 0.5) * 0.1, y + s * 0.2, z + (plain ? 0 : 0.25 + rng() * 0.3)]);
    if (!plain) pole(b, [x, y - 0.36, z - 1.5], [x + 0.05, y + 0.36, z - 0.7], 0.06);
  }
  if (plain) return b;
  // Leiter vom Boden des Kessels zum Steg, Bohlen vor der großen Spalte
  const L = [1.2, 4.75], g = ground(...L), [tx, ty, tz] = at(0.7);
  for (const s of [-0.13, 0.13]) post(b, [L[0] + s, L[1], g - 0.1], [tx + s, ty + 0.3, tz + 0.3], 0.05);
  for (let i = 1; i < 11; i++) { const t = i / 11, y = L[1] + (ty + 0.3 - L[1]) * t, z = g + (tz + 0.2 - g) * t, x = L[0] + (tx - L[0]) * t; pole(b, [x - 0.17, y, z], [x + 0.17, y, z], 0.045); }
  planks(b, [-1.7, -0.1, 12.32], [1.8, -0.05, 12.32], 0.7, 0, rng); planks(b, [-0.4, 0.3, 12.3], [-0.75, 3.3, 12.8], 0.5, 0.1, rng);
  for (const [x, y, h, a] of [[-2.05, 0.2, 1.5, 0.25], [2.1, 0.2, 1.2, -0.25], [-1.8, 0.6, 0.9, -0.3], [1.75, 0.6, 0.8, 0.3]]) { const z = ground(x, y) - 0.3; post(b, [x, y, z], [x + a, y + 0.1, z + 0.3 + h], 0.08); } // zugespitzte Pfähle
  for (let i = 0; i < 22; i++) { const x = -3.4 + rng() * 6.8, y = 1.2 + rng() * 4.4; boulder(b, [x, y, ground(x, y)], 0.1 + rng() * 0.2, rng, STUFF.WALL); }
  return b;
}

/** Stütze von Punkt zu Punkt, auch senkrecht. */
function post(b, p, q, w = 0.085) {
  const sq = ([x, y, z], k) => [[-k, -k], [k, -k], [k, k], [-k, k]].map(([u, v]) => [x + u, y + v, z]);
  b.loft([sq(p, w / 2 + 0.01), sq(q, w / 2)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
}
