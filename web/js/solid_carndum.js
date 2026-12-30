/**
 * Carn Dûm (solid_carndum.js): der verlassene Sitz des Hexenkönigs am Nordende des Nebelgebirges. buildCarnDum ist das Mauerwerk,
 * buildCarnRock der Fels mit Schnee und Eis. Die Burg sperrt den Sattel zwischen zwei Schneegipfeln: oben fünf schmale Türme, die wie
 * Felsnadeln aus dem Grat stehen, davor ein tiefer Hof mit dem Tor nach Süden, die Mauern steigen beiderseits in den Berg.
 * Seit tausend Jahren leer: Kronen gebrochen, Dächer fort, Schnee auf jedem Absatz, Eis läuft die Mauern hinab. Kein Licht.
 * Alle Punkte stehen als Orte der Karte im Code.
 *
 * Stoffe: An der Burg ist STONE Mauerwerk, WALL seine helleren Kanten, GREEN Schnee, ROOF Eis. Im Fels ist STONE der Fels, weil nur dieser Stoff
 * je Kartenstil einen eigenen Ton haben kann, GREEN Schnee, ROOF Eis, WALL dunkle Rinnen.
 */

import { EDGE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { dice, frameAt, opening, rubble } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { along, fell, landOf, outside, soft } from "./solid_hang.js";

const { STONE, DARK, ROOF: ICE, WALL: PALE, GREEN: SNOW } = STUFF, ROCK = STUFF.STONE, SHADE = STUFF.WALL;
const TAU = Math.PI * 2, AT = [3492.0, 666.0], HIGH = 13.6, LOW = 10.2, SOUTH = Math.PI / 2; // Mitte beider Körper wie in orte/ruinen.js, Höhe von Oberburg und Hof

const ground = landOf([
  "5 5 12 19 20 20 16 12 9 7 11 21 35 48 55 48 38 32 30 29 28 29 34 49 64 75 77 65 47 39 45 59 64 56 46 38 38 42 50",
  "7 14 24 26 23 22 20 20 19 18 25 39 51 56 56 50 41 35 32 30 30 33 42 60 76 84 88 79 63 49 45 52 63 63 55 53 53 57 67",
  "15 26 29 27 26 25 23 23 25 33 44 56 61 57 54 52 48 41 35 32 32 39 53 72 85 93 100 95 80 67 53 54 68 72 69 70 69 71 79",
  "26 31 30 29 27 26 27 27 32 45 57 62 60 56 54 53 52 48 41 36 37 49 68 85 95 103 112 108 92 77 62 64 78 85 85 86 84 83 89",
  "34 32 30 29 29 27 27 31 42 54 61 61 55 55 56 54 53 52 48 42 46 62 82 96 105 113 122 117 99 83 71 73 88 99 101 101 98 96 101",
  "41 35 31 30 30 30 32 39 52 63 66 60 54 55 56 56 54 54 52 50 56 73 92 105 115 123 131 124 106 93 84 85 98 112 117 116 112 111 116",
  "48 40 32 30 31 34 42 54 66 75 73 64 58 56 56 56 56 57 55 57 69 84 100 111 116 119 127 126 115 104 98 101 111 124 132 132 128 127 130",
  "56 45 36 33 36 43 57 72 81 87 86 77 65 59 58 58 60 63 61 65 82 94 106 117 115 105 108 121 124 118 115 119 128 137 146 148 144 142 144",
  "64 55 46 45 49 59 72 83 90 94 95 89 78 68 66 68 71 75 71 77 93 103 114 124 119 102 103 121 136 137 132 137 145 152 160 162 158 156 159",
  "74 69 60 58 63 72 79 84 87 89 89 87 83 79 77 81 83 84 85 91 104 113 122 130 122 109 109 123 143 151 149 153 161 168 175 176 170 166 168",
  "78 72 60 57 64 72 77 78 80 81 80 77 77 79 81 89 94 94 97 103 116 123 131 137 130 123 121 125 142 160 167 169 178 183 187 187 174 163 160",
  "72 69 59 56 64 71 73 74 77 79 75 73 79 84 89 98 105 106 106 113 125 132 140 150 149 143 141 140 150 169 185 185 182 179 182 184 167 148 140",
  "63 69 67 64 69 74 70 67 72 75 71 73 87 93 97 105 112 115 113 119 132 140 148 161 167 166 162 161 167 181 196 197 186 177 179 180 163 142 127",
  "62 70 74 73 76 77 71 61 60 64 66 73 87 94 98 107 117 120 119 124 137 147 156 168 178 184 185 184 189 197 208 207 195 184 177 173 162 144 126",
  "73 80 85 87 90 85 72 62 61 61 66 79 90 96 101 110 121 125 123 129 142 152 162 174 183 192 201 207 212 218 227 223 204 188 174 162 153 141 132",
  "91 98 103 104 105 96 75 70 78 74 72 82 95 101 104 113 123 127 126 132 145 156 167 178 186 194 208 222 230 237 244 238 222 204 185 167 155 146 143",
  "113 119 121 118 112 98 83 84 92 90 81 80 90 101 109 117 126 129 128 134 147 159 171 182 189 197 210 219 225 234 241 243 234 216 198 185 174 164 160",
  "131 135 132 126 115 100 96 101 107 105 96 89 89 99 111 120 127 131 132 138 151 163 170 176 183 191 198 200 204 213 222 233 238 229 216 205 196 187 180",
  "143 146 141 133 122 115 116 122 126 122 112 103 97 100 110 114 118 125 133 142 152 159 157 158 166 174 180 180 183 192 203 220 238 244 236 227 218 209 203",
  "153 155 150 143 136 132 136 144 147 140 128 117 109 106 104 101 103 113 127 136 142 144 137 138 146 158 162 159 161 171 187 211 235 250 250 243 237 231 227",
  "162 166 161 155 151 150 154 163 167 158 144 131 122 112 100 89 91 103 115 120 124 125 118 119 131 143 142 135 139 154 177 202 227 244 245 238 236 237 235",
  "172 178 173 165 164 167 172 179 183 175 160 146 132 116 98 81 79 90 100 103 106 108 100 102 119 128 120 113 120 141 166 191 213 226 225 217 216 221 222",
  "180 189 183 172 171 178 184 189 193 187 171 152 133 114 95 78 69 74 84 86 90 96 87 89 106 108 98 98 118 145 169 188 198 205 204 196 195 200 202",
  "185 192 187 175 171 179 187 190 187 179 165 149 133 115 95 79 66 62 69 71 77 86 77 78 90 85 84 103 132 157 172 179 180 183 183 176 173 178 181",
  "178 181 181 172 169 177 186 183 169 157 147 137 125 111 98 83 67 56 57 60 64 71 65 68 74 72 88 113 134 147 153 155 157 159 160 153 150 154 160",
  "159 159 167 167 166 174 183 176 156 138 125 115 103 94 87 77 64 53 52 55 55 57 56 57 60 67 88 107 116 121 126 129 130 133 135 130 125 131 142",
  "136 137 149 158 163 169 177 170 148 125 106 91 79 70 64 60 54 49 52 54 52 52 52 52 58 65 79 90 93 97 100 101 101 103 108 104 100 111 127",
  "113 114 131 149 155 155 162 164 151 128 106 89 76 64 54 50 46 47 52 53 51 49 50 56 65 69 73 76 76 78 79 77 74 78 85 79 79 98 112",
  "92 94 117 136 138 134 138 148 153 143 123 107 92 77 64 55 49 48 49 51 51 47 49 57 64 67 68 70 70 69 68 64 58 61 67 61 65 85 92",
  "76 77 101 117 116 111 114 126 144 150 138 122 105 89 76 66 58 50 46 47 49 46 48 57 61 61 63 68 68 64 62 57 51 50 53 50 55 68 70",
  "60 60 80 91 87 82 91 109 125 139 141 125 107 90 74 62 54 46 43 46 46 46 51 57 59 58 60 65 63 60 57 52 47 45 46 45 49 54 59",
  "49 42 56 64 59 58 72 91 107 126 135 124 106 89 75 65 56 47 46 48 44 45 52 55 57 54 55 58 59 57 53 48 44 44 44 44 45 48 57",
  "44 31 35 40 47 56 70 87 105 124 136 130 114 100 88 78 66 52 45 44 42 42 45 49 53 50 52 57 59 56 50 45 44 44 44 44 44 46 54",
  "45 38 33 38 55 71 83 97 114 132 143 138 123 109 92 75 61 53 50 48 46 47 46 46 46 46 51 59 59 53 47 44 44 44 43 43 43 44 50",
  "67 66 57 52 62 79 95 108 124 142 150 142 126 107 88 74 67 67 69 66 64 64 59 51 48 50 55 60 60 54 48 45 44 43 43 42 43 45 49",
  "102 100 87 71 68 82 103 122 138 155 159 145 126 108 93 90 90 90 92 88 86 83 72 66 65 65 68 72 71 65 57 51 46 43 42 42 42 44 49",
  "112 109 100 93 88 95 114 135 155 169 169 154 134 118 110 110 111 111 113 109 106 100 89 85 84 83 87 91 91 84 73 61 52 45 42 42 41 42 47",
  "87 85 84 87 95 109 127 146 162 169 164 152 137 125 117 116 117 119 126 128 125 118 109 105 103 103 107 113 114 106 92 77 62 48 42 41 41 41 46",
  "52 52 52 61 78 99 118 134 149 150 140 132 124 114 104 100 104 112 126 136 138 134 127 125 124 125 129 133 134 128 113 91 67 48 41 40 40 36 39",
], 3474, 648);

const UPPER = [[3487.6, 661.0], [3487.2, 664.4], [3489.4, 665.9], [3494.0, 665.9], [3496.4, 664.2], [3496.0, 660.8], [3492.0, 659.6]];
const LOWER = [[3486.6, 665.6], [3487.0, 668.9], [3489.6, 670.6], [3493.4, 670.6], [3496.2, 668.9], [3496.6, 665.4]];
/** Weg vom Hochtal im Süden zum Tor. */
const DRIVE = [[3502.4, 679.6, 5.6], [3499.6, 678.2, 5.7], [3496.4, 676.9, 6.2], [3493.4, 675.4, 7.3], [3491.6, 673.4, 8.8], [3491.5, 671.2, LOW]];
const STEEP = [[0, 1], [0.16, 0.72], [0.36, 0.62], [0.5, 0.3], [0.72, 0.15], [1, 0]];
const fall = (t) => { let i = 1; while (STEEP[i][0] < t) i++; const [a, p] = STEEP[i - 1], [c, q] = STEEP[i]; return p + (q - p) * soft((t - a) / (c - a)); };

function crag(noise) {
  return (x, y, g) => {
    const rough = noise(x * 1.0, y * 1.0) * 0.6 + noise(x * 2.6 + 9, y * 2.6) * 0.4, a = Math.atan2(y - 664, x - 3492), rib = Math.abs(Math.sin(a * 4.5 + 2)) * 0.7 + Math.abs(Math.sin(a * 10 + 1)) * 0.3;
    let h = -1;
    for (const [poly, top, wide] of [[UPPER, HIGH, 2.0], [LOWER, LOW, 1.9]]) {
      const d = outside(poly, x, y), t = (d - 0.7) / (wide + rib + 0.7 * rough);
      h = Math.max(h, t <= 0 ? top : t < 1 ? g + (top - g) * fall(t) + rough * 0.45 * soft(t * 4) - 0.2 * t : -1);
    }
    const [q, w] = along(DRIVE, x, y);
    if (outside(LOWER, x, y) > 0.15 && q < 1.5) h = q < 1.05 ? Math.max(h, g) + (w - Math.max(h, g)) * soft((1.05 - q) / 0.75) : Math.max(h, w - (q - 0.75) * 1.3);
    return h > g - 0.6 ? h : -1;
  };
}

export function buildCarnRock(plain = false) {
  const b = new Solid(), rng = dice(1409), noise = noiseOf(rng), height = crag(noise), here = ([x, y, z = 0]) => [x - AT[0], y - AT[1], z];
  fell(b, { at: AT, box: [3482.6, 655.6, 3502.8, 681], step: plain ? 0.6 : 0.24, ground, height, stuffOf: (x, y, z, steep) => {
    const patch = noise(x * 0.8 + 3, y * 0.8) * 0.75, inside = outside(LOWER, x, y) < 0.2 || outside(UPPER, x, y) < 0.2, a = Math.atan2(y - 664, x - 3492);
    if (!inside && along(DRIVE, x, y)[0] < 1.5) return ROCK;
    if (steep < (inside ? 0.5 : 0.13 + 0.3 * patch)) return SNOW; // verweht liegt er im Hof, am Hang nur in Mulden
    return steep > 0.2 && noise(a * 6 + 11 + noise(x * 0.9, y * 0.9) * 0.7, Math.hypot(x - 3492, y - 664) * 0.6) > 0.3 ? SHADE : ROCK;
  } });
  if (plain) return b;
  for (let i = 0; i < 50; i++) {
    const a = rng() * TAU, r = 6 + rng() * 4, x = 3492 + Math.cos(a) * r, y = 668 + Math.sin(a) * r, g = ground(x, y), h = Math.max(height(x, y, g), g);
    if (h < 10 && along(DRIVE, x, y)[0] > 0.8) boulder(b, here([x, y, h - 0.06]), 0.1 + rng() ** 2 * 0.36, rng, rng() < 0.25 ? SNOW : ROCK);
  }
  return b;
}

// ---------------------------------------------------------------------------------------------- Burg
/**
 * Turm wie eine Felsnadel: sechs Kanten, nach oben schmal, leicht verdreht. Die Krone ist schräg gebrochen, eine Ecke steht als Splitter.
 * Auf Absätzen und Bruchkante liegt Schnee.
 */
function needle(b, [x, y, z], r, high, { lean = [0, 0], rot = 0, split = 0.3, slits = 3, rng, plain }) {
  const n = 6, spin = 0.25, at = (k, t) => ring(n, r * k, z + high * t, { cx: x + lean[0] * t, cy: y + lean[1] * t, rot: rot + spin * t }), edge = plain ? EDGE.NONE : EDGE.SIDES, tip = Math.floor(rng() * n);
  const rim = Array.from({ length: n }, (_, i) => { const d = Math.min((i - tip + n) % n, (tip - i + n) % n); return high * (d === 0 ? split * 0.75 : d === 1 ? 0.02 : -0.1 - 0.05 * d) * (0.8 + rng() * 0.4); });
  const crown = (k) => at(k, 0.93).map(([p, q, h], i) => [p, q, h + rim[i]]), ledge = (t, k) => { b.loft([at(k, t), at(k * 1.13, t + 0.012)], { stuff: STONE, edge: EDGE.NONE }).loft([at(k * 1.13, t + 0.012), at(k * 1.13, t + 0.03)], { stuff: PALE, edge }).loft([at(k * 1.13, t + 0.03), at(k * 0.9, t + 0.05)], { stuff: SNOW, edge: EDGE.NONE }); };
  b.loft([at(1.3, -0.12), at(1.08, 0.1), at(0.9, 0.45), at(0.78, 0.72), crown(0.72)], { stuff: STONE, edge });
  b.loft([crown(0.72), crown(0.5)], { stuff: SNOW, edge: EDGE.NONE }).loft([crown(0.5), at(0.45, 0.7)], { stuff: STONE, edge: EDGE.NONE }).cap(at(0.45, 0.7), DARK);
  if (plain) return;
  ledge(0.45, 0.9); if (high > 5) ledge(0.72, 0.78);
  for (let i = 0; i < n; i += 2) { const a = rot + (i / n) * TAU, c = [x + Math.cos(a) * r * 1.0, y + Math.sin(a) * r * 1.0]; b.loft([[1.42, -0.12], [1.12, 0.18], [0.9, 0.4]].map(([k, t]) => { const p = [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k], w = 0.16 * r + 0.05, s = [-Math.sin(a) * w, Math.cos(a) * w]; return [[p[0] - s[0], p[1] - s[1], z + high * t], [p[0] + s[0], p[1] + s[1], z + high * t], [(c[0] + x) / 2 + s[0], (c[1] + y) / 2 + s[1], z + high * t], [(c[0] + x) / 2 - s[0], (c[1] + y) / 2 - s[1], z + high * t]]; }), { stuff: STONE, edge: EDGE.SIDES }); } // Strebepfeiler
  for (let i = 0; i < slits; i++) for (const s of [0, 2, 4]) {
    const t = 0.24 + i * 0.2 + s * 0.02, a = rot + spin * t + ((s + 0.5 + (i % 2)) / n) * TAU, k = (t < 0.45 ? 1.08 - (t - 0.1) * 0.51 : 0.9 - (t - 0.45) * 0.44) * r * Math.cos(Math.PI / n);
    opening(b, frameAt([x + lean[0] * t, y + lean[1] * t, z + high * t], a), 0, k + 0.03, 0, 0.17, 0.62, { shape: "bogen" });
  }
}

/** Mauer mit gebrochener Krone, darauf Schnee. line: [x, y, Fuß, Krone]. */
function ruin(b, line, { thick = 0.6, rng, plain, jag = 0.35 }) {
  const pts = [];
  line.forEach((q, i) => { if (!i) return pts.push(q); const p = line[i - 1], n = plain ? 1 : Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5)); for (let k = 1; k <= n; k++) { const v = lerp3(p, q, k / n); if (k < n) v[3] -= rng() ** 2 * jag * 1.6; pts.push(v); } });
  const side = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }), w = thick / 2;
  const at = (i, s, z) => [pts[i][0] + side[i][0] * s, pts[i][1] + side[i][1] * s, z], cut = (i) => { const [, , f, t] = pts[i]; return [at(i, -w, f), at(i, w * 1.5, f), at(i, w * 1.08, f + (t - f) * 0.5), at(i, w, t), at(i, -w, t)]; };
  b.loft(pts.map((_, i) => cut(i)), { stuff: STONE, edge: EDGE.NONE });
  for (const i of [0, pts.length - 1]) { const c = cut(i); for (let k = 1; k + 1 < c.length; k++) b.quad(c[0], c[k], c[k + 1], lerp3(c[0], c[k + 1], 0.01), STONE, EDGE.NONE); }
  for (let i = 0; i + 1 < pts.length; i++) b.quad(at(i, w + 0.03, pts[i][3] + 0.02), at(i + 1, w + 0.03, pts[i + 1][3] + 0.02), at(i + 1, -w - 0.03, pts[i + 1][3] + 0.05), at(i, -w - 0.03, pts[i][3] + 0.05), SNOW, EDGE.NONE);
}

/** Gefrorener Lauf an einer Wand: oben breit, unten in Zapfen. f(u, v, z) steht auf der Wand. */
function icefall(b, f, wide, z1, drop, rng, plain) {
  const n = plain ? 2 : 5;
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * wide, w = (wide / n) * 0.62, l = drop * (0.45 + rng() * 0.55); b.loft([[1, 0, 0.1], [0.85, 0.45, 0.13], [0.1, 1, 0.04]].map(([k, t, o]) => [f(u - w * k, 0, z1 - l * t), f(u, o * 1.6, z1 - l * t), f(u + w * k, 0, z1 - l * t)]), { stuff: ICE, edge: EDGE.NONE }); }
}

export function buildCarnDum(plain = false) {
  const b = new Solid(), rng = dice(1975), here = (x, y, z) => [x - AT[0], y - AT[1], z], o = { rng, plain }, arm = (list) => list.map(([x, y, f, t]) => [x - AT[0], y - AT[1], f, t]);
  // Oberburg: fünf Nadeln um die Halle des Hexenkönigs
  needle(b, here(3491.9, 662.0, HIGH), 1.42, 8.2, { ...o, rot: 0.3, lean: [0.15, -0.1], split: 0.24, slits: 3 });
  needle(b, here(3489.3, 662.6, HIGH), 1.05, 5.9, { ...o, rot: 0.8, lean: [-0.25, 0.1], split: 0.2 });
  needle(b, here(3494.5, 662.4, HIGH), 1.1, 6.7, { ...o, rot: 0.1, lean: [0.3, 0], split: 0.26 });
  needle(b, here(3487.9, 664.9, HIGH - 0.8), 0.82, 4.1, { ...o, rot: 0.4, lean: [-0.15, 0.2], split: 0.3, slits: 2 });
  needle(b, here(3496.0, 664.8, HIGH - 0.6), 0.86, 3.0, { ...o, rot: 0.6, lean: [0.1, 0.1], split: 0.12, slits: 1 });
  // Halle: Das Dach ist fort, die Wände stehen verschieden hoch, nur die Stirn mit dem Tor ragt noch auf
  const hall = frameAt(here(3491.9, 664.5, HIGH), SOUTH), side = (list) => list.map(([u, v, t]) => { const [x, y] = hall(u, v); return [x, y, HIGH - 0.8, HIGH + t]; });
  ruin(b, side([[1.9, 0.95, 1.5], [1.35, 0.95, 2.3], [0.75, 0.95, 3.4], [0.2, 0.95, 3.0], [-0.5, 0.95, 2.4], [-1.1, 0.95, 1.3], [-1.9, 0.95, 0.9]]), { ...o, thick: 0.42, jag: 0.12 });
  ruin(b, side([[-1.9, 0.95, 0.9], [-1.9, 0, 1.9], [-1.9, -0.9, 2.4]]), { ...o, thick: 0.38, jag: 0.4 });
  ruin(b, side([[1.9, -0.9, 2.2], [1.9, 0, 0.7], [1.9, 0.95, 1.5]]), { ...o, thick: 0.38, jag: 0.4 });
  opening(b, hall, 0.1, 1.28, -0.05, 0.85, 1.6, { shape: "bogen" });
  if (!plain) { for (const [u, h] of [[1.2, 0.95], [-1.05, 0.55]]) opening(b, hall, u, 1.26, 0.4, 0.3, h, { shape: "bogen" }); for (const u of [-1.0, 0, 1.0]) b.loft([[0.2, -0.1], [0.17, u ? 0.9 + u * 0.5 : 0.35]].map(([r, z]) => ring(6, r, HIGH + z, { cx: hall(u, 0.1)[0], cy: hall(u, 0.1)[1] })), { stuff: PALE, edge: EDGE.NONE }).cap(ring(6, 0.17, HIGH + (u ? 0.9 + u * 0.5 : 0.35), { cx: hall(u, 0.1)[0], cy: hall(u, 0.1)[1] }), SNOW); } // Säulenstümpfe
  // Mauern: unten um den Hof, an beiden Enden in den Berg hinauf. Außen liegt rechts der Laufrichtung
  ruin(b, arm([[3483.0, 668.0, 11.2, 15.0], [3484.6, 667.6, 9.6, 13.4], [3486.4, 667.4, 8.9, 12.4], [3487.2, 669.1, 8.6, 12.2], [3488.7, 670.3, 8.6, 12.1], [3490.2, 670.8, 8.6, 12.3]]), { ...o, thick: 0.75 });
  ruin(b, arm([[3492.8, 670.8, 8.6, 12.3], [3494.6, 670.4, 8.6, 12.0], [3495.6, 669.7, 8.6, 11.3], [3496.4, 668.8, 8.6, 11.9], [3498.0, 667.7, 9.0, 13.6], [3500.0, 667.0, 11.8, 16.2]]), { ...o, thick: 0.75 });
  ruin(b, arm([[3487.0, 665.6, 9.6, HIGH + 0.75], [3489.4, 666.35, 9.6, HIGH + 0.6], [3491.0, 666.4, 9.6, HIGH + 0.35]]), { ...o, thick: 0.6, jag: 0.3 });
  ruin(b, arm([[3492.6, 666.4, 9.6, HIGH + 0.3], [3494.6, 666.3, 9.6, HIGH + 0.7], [3497.2, 664.9, 9.8, HIGH + 1.1]]), { ...o, thick: 0.6, jag: 0.3 });
  ruin(b, arm([[3497.2, 662.6, 12.4, HIGH + 1.7], [3495.6, 660.3, 11.6, HIGH + 0.8], [3492.0, 659.3, 10.4, HIGH + 0.7], [3488.2, 660.4, 9.8, HIGH + 0.6], [3486.7, 662.6, 9.8, HIGH + 0.5], [3486.9, 665.0, 9.8, HIGH + 0.7]]), { ...o, thick: 0.6 });
  // Torbau: zwei geneigte Pfeiler, dazwischen der Schlund, das Gitter ist herabgebrochen
  const g = frameAt(here(3491.5, 670.9, LOW), SOUTH);
  for (const [s, h, sp] of [[1, 3.7, 0.3], [-1, 3.0, 0.22]]) { const [x, y] = g(s * 1.35, 0); needle(b, [x, y, LOW - 0.3], 0.86, h, { ...o, rot: 0.5 * s, lean: [s * 0.12, 0], split: sp, slits: 1 }); }
  b.box(g(0, 0, 1.65), SOUTH, 2.0, 1.0, 0.75, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  b.quad(g(-1.05, 0.55, 2.42), g(1.05, 0.55, 2.42), g(1.05, -0.55, 2.46), g(-1.05, -0.55, 2.46), SNOW, EDGE.NONE);
  for (const v of [0.4, -0.4]) b.quad(g(-0.8, v, -0.2), g(0.8, v, -0.2), g(0.8, v, 1.7), g(-0.8, v, 1.7), DARK, EDGE.NONE);
  // Treppe vom Hof zur Oberburg, halb verweht
  for (let i = 0; i < (plain ? 3 : 9); i++) { const n = plain ? 3 : 9, t = (i + 0.5) / n; b.box(here(3491.8, 669.0 - 2.7 * t, LOW - 0.3), SOUTH, 1.25, 2.7 / n, 0.3 + (HIGH - LOW) * ((i + 1) / n), { stuff: i % 3 === 1 ? SNOW : PALE, edge: plain ? EDGE.NONE : EDGE.ENDS }); }
  for (const [u, v, w, z, d, a] of [[3489.0, 666.72, 1.3, HIGH + 0.2, 2.6, SOUTH], [3494.3, 666.7, 1.0, HIGH + 0.3, 2.2, SOUTH], [3488.4, 670.55, 0.9, 11.9, 1.9, SOUTH + 0.6], [3494.8, 670.75, 0.8, 11.7, 1.7, SOUTH - 0.35], [3491.7, 658.95, 1.6, HIGH + 0.4, 2.8, -SOUTH], [3486.35, 663.4, 1.0, HIGH + 0.3, 2.2, Math.PI]]) icefall(b, frameAt(here(u, v, 0), a), w, z, d, rng, plain);
  if (plain) return b;
  icefall(b, g, 1.5, 1.68, 0.75, rng, false); // Zapfen im Torbogen
  { const f = frameAt(g(0.2, 1.3, -0.12), 0.4); for (const u of [-0.45, -0.15, 0.15, 0.45]) b.beam(f(u, -0.6, 0.05), f(u + 0.1, 0.6, 0.24), 0.07, 0.07, DARK); b.beam(f(-0.6, -0.2, 0.14), f(0.6, -0.1, 0.18), 0.07, 0.07, DARK); }
  for (const [x, y, z, r, n] of [[3489.0, 668.4, LOW, 1.0, 20], [3494.4, 668.2, LOW, 1.0, 20], [3495.7, 670.9, LOW - 1.4, 0.8, 16], [3494.6, 664.7, HIGH, 0.6, 9]]) { rubble(b, here(x, y, z), r, n, rng, { size: 0.3 }); rubble(b, here(x, y, z), r, n >> 2, rng, { size: 0.26, stuff: SNOW }); }
  return b;
}
