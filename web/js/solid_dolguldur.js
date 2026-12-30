/**
 * Dol Guldur als Körper (solid_dolguldur.js): Amon Lanc, der kahle Berg im Süden des Düsterwalds, und die Festung darauf. Der Fels
 * steigt in drei Stufen nach Nordosten an, im Süden mit Bänken und Schutt, im Norden fast senkrecht. Auf jeder Stufe steht eine
 * eigene Mauer, ganz oben drängen sich die Türme um den Bergfried. Manches ist verfallen, manches grob mit hellerem Stein geflickt.
 * Ein Weg mit Stufen windet sich von Südwesten herauf und führt auf einer Brücke über die Spalte zum Tor. Maße in Daten-Pixeln.
 * ROOF ist hier totes Holz, WALL das neuere Mauerwerk, GREEN der Waldboden am Fuß.
 *
 * crag, keepTower, roundTower, deadTree und grate sind für die anderen dunklen Festungen gedacht und hängen nicht am Ort.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { MODELS } from "./field_models.js";
import { TAU, archBridge, dice, frameAt, house, lengthOf, opening, rubble, steps, walkLine, wallRun } from "./solid_parts.js";

const { STONE, ROCK, DARK, ROOF: WOOD, WALL: PATCH, GREEN: SOIL, WINDOW } = STUFF;
const clamp = (t) => Math.max(0, Math.min(1, t)), soft = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };

/** Felsstufe um (x, y): bis flat eben auf Höhe top, dann über die Breite fall hinab. Oben steil, unten Schutt. turn verschiebt die Rinnen. */
export const crag = ({ x, y, flat, top, fall, turn = 0, rough = 1 }) => {
  const edge = (a) => flat * (1 + 0.07 * Math.sin(2 * a + turn) + 0.05 * Math.sin(5 * a + turn * 2.3));
  const rib = (a) => rough * (0.55 * Math.abs(Math.sin(a * 5.5 + turn)) + 0.3 * Math.abs(Math.sin(a * 11 + turn * 3 + 1)) - 0.35);
  const near = flat * 0.88, reach = flat * 1.12 + fall * (1.16 + 0.17 * rough); // davor sicher eben, dahinter sicher unten
  const height = (px, py) => {
    const dx = px - x, dy = py - y, far = Math.sqrt(dx * dx + dy * dy);
    if (far >= reach) return 0;
    if (far <= near) return top;
    const a = Math.atan2(dy, dx), d = far - edge(a);
    if (d <= 0) return top;
    const t = d / (fall * (1 + 0.3 * rib(a) + 0.16 * Math.sin(3 * a + turn * 1.7)));
    return t >= 1 ? 0 : top * (1 - t) ** 1.75;
  };
  return { x, y, top, flat, edge, height };
};

const GATE = 2.55; // Blick des Tors, Südwesten
const LOW = crag({ x: -0.4, y: 0.9, flat: 2.9, top: 1.5, fall: 2.0, turn: 0.4 }), MID = crag({ x: 0.45, y: -0.1, flat: 2.15, top: 2.55, fall: 1.7, turn: 2.1 }), HIGH = crag({ x: 0.95, y: -1.05, flat: 1.3, top: 3.55, fall: 2.3, turn: 4.0 });
const SHOULDER = crag({ x: 3.5, y: -0.9, flat: 0.7, top: 1.75, fall: 2.3, turn: 1.2 }), TOOTH = crag({ x: -2.7, y: -2.0, flat: 0.35, top: 1.9, fall: 2.2, turn: 5.1, rough: 1.4 });
const out = (d, u = 0) => [LOW.x + Math.cos(GATE) * d - Math.sin(GATE) * u, LOW.y + Math.sin(GATE) * d + Math.cos(GATE) * u]; // vom Tor weg, quer dazu
const SPUR = crag({ x: out(4.85)[0], y: out(4.85)[1], flat: 0.55, top: 1.45, fall: 1.7, turn: 3.0 });
const LEDGE = crag({ x: 0.2, y: -3.75, flat: 0.85, top: 1.4, fall: 1.4, turn: 2.7, rough: 1.3 }), HORN = crag({ x: 2.75, y: -3.1, flat: 0.3, top: 2.35, fall: 1.7, turn: 0.7, rough: 1.5 }); // Nordseite: Absatz mit Vorwerk, daneben ein Felszahn
const CRAGS = [LOW, MID, HIGH, SHOULDER, TOOTH, SPUR, LEDGE, HORN];
/** Der Aufstieg vom Waldrand bis zur Brücke, mit einer Kehre am Südhang. */
const WAY = [[-6.6, 6.3, -0.04], [-5.4, 6.55, 0.0], [-3.9, 6.6, 0.1], [-2.2, 6.6, 0.24], [-0.4, 6.45, 0.4], [0.75, 6.0, 0.54], [1.05, 5.45, 0.64], [0.55, 5.05, 0.74], [-0.7, 5.0, 0.88], [-2.1, 5.15, 1.04], [-3.4, 5.1, 1.22], [-4.2, 4.6, 1.36], [...out(4.6), 1.45]];

function nearWay(x, y) {
  let best = [9, 0];
  if (y < 2.4) return best; // der Weg liegt ganz im Süden
  for (let i = 1; i < WAY.length; i++) {
    const [a, b] = [WAY[i - 1], WAY[i]], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
    if (d < best[0]) best = [d, a[2] + (b[2] - a[2]) * t];
  }
  return best;
}
/** Höhe des Bergs an (x, y): die höchste Stufe, dazu Bänke im Fels, die Spalte unter der Brücke und das Bett des Wegs. */
function land(x, y) {
  let top = 0, level = false;
  for (const c of CRAGS) { const h = c.height(x, y); if (h > top) { top = h; level = h === c.top && c.flat > 0.5; } }
  let z = top;
  if (!level) { // Bänke: unregelmäßige Absätze, die an manchen Stellen auslaufen
    const lay = 0.62, q = z / lay + 0.3 * Math.sin(x * 1.3 + y * 0.7) + 0.22 * Math.sin(y * 2.1 - x), f = q - Math.floor(q), some = 0.5 + 0.5 * Math.sin(x * 0.9 - y * 1.7 + 1);
    z += (soft(f * 2 - 0.6) - f) * lay * (0.6 + 0.45 * some) * clamp(z * 2) * clamp((3.4 - z) * 3);
    z += 0.05 * Math.sin(x * 5.1 + y * 3.3) * clamp(z * 2);
  }
  const dx = x - LOW.x, dy = y - LOW.y, d = dx * Math.cos(GATE) + dy * Math.sin(GATE), u = -dx * Math.sin(GATE) + dy * Math.cos(GATE);
  const slot = soft((0.72 - Math.abs(d - 3.72 - 0.12 * Math.sin(u * 2))) / 0.34) * soft((2.6 - Math.abs(u)) / 1.2);
  z += (Math.min(z, 0.12) - z) * slot;
  const [far, high] = nearWay(x, y), bed = soft((0.85 - far) / 0.5);
  return z + (high - 0.07 - z) * bed * (1 - slot);
}

const CORNER = [0, 1, 2, 0, 2, 3], SHARP = 0.15; // Anteil der harten Flächen am Licht
/** Netz aus Ringen von Punkten, dessen Licht über die Flächen läuft, damit Rippen statt Schuppen entstehen. use(Viereck) wählt aus. */
function skin(b, rings, stuff, use) {
  const N = rings[0].length, sum = new Float64Array(rings.length * N * 3), q = [];
  const spots = (k, i) => { const j = (i + 1) % N; return [k * N + i, k * N + j, (k + 1) * N + j, (k + 1) * N + i]; };
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, p = rings[k][i], u = rings[k + 1][j], v = rings[k][j], w = rings[k + 1][i], ax = u[0] - p[0], ay = u[1] - p[1], az = u[2] - p[2], cx = w[0] - v[0], cy = w[1] - v[1], cz = w[2] - v[2];
    let nx = ay * cz - az * cy, ny = az * cx - ax * cz, nz = ax * cy - ay * cx;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    for (const o of spots(k, i)) { sum[o * 3] += nx; sum[o * 3 + 1] += ny; sum[o * 3 + 2] += nz; }
  }
  for (let o = 0; o < sum.length; o += 3) { const d = Math.sqrt(sum[o] ** 2 + sum[o + 1] ** 2 + sum[o + 2] ** 2) || 1; sum[o] /= d; sum[o + 1] /= d; sum[o + 2] /= d; }
  const out = b.data; // gleich als Zahlen statt über quad(), das Netz ist fast die Hälfte des Modells
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, at = spots(k, i);
    q[0] = rings[k][i]; q[1] = rings[k][j]; q[2] = rings[k + 1][j]; q[3] = rings[k + 1][i];
    if (!use(q)) continue;
    const ax = q[2][0] - q[0][0], ay = q[2][1] - q[0][1], az = q[2][2] - q[0][2], cx = q[3][0] - q[1][0], cy = q[3][1] - q[1][1], cz = q[3][2] - q[1][2];
    const nx = ay * cz - az * cy, ny = az * cx - ax * cz, nz = ax * cy - ay * cx, l = Math.sqrt(nx * nx + ny * ny + nz * nz), hard = (nz < 0 ? -SHARP : SHARP) / l, mild = 1 - SHARP;
    if (l < 1e-6) continue;
    for (let v = 0; v < 6; v++) { const c = CORNER[v], p = q[c], o = at[c] * 3; out.push(p[0], p[1], p[2], nx * hard + sum[o] * mild, ny * hard + sum[o + 1] * mild, nz * hard + sum[o + 2] * mild, c === 1 || c === 2 ? 1 : 0, c > 1 ? 1 : 0, 0.3, 0.3, stuff, EDGE.NONE); }
  }
}

const HUB = [-0.3, 0.8], SHADED = [0.507, 0, 0.862]; // Mitte des Netzes, Richtung im Streiflicht
/** Abstand des Felsfußes von der Mitte je Winkel, über die Nachbarn geglättet. */
const FOOT = (() => {
  const n = 96, raw = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; let q = 7; while (q > 3 && land(HUB[0] + Math.cos(a) * q, HUB[1] + Math.sin(a) * q) < 0.12) q -= 0.08; return q; });
  return raw.map((q, i) => (q * 2 + raw[(i + 1) % n] + raw[(i + n - 1) % n]) / 4);
})();
const footAt = (a) => { const n = FOOT.length, t = ((((a / TAU) % 1) + 1) % 1) * n, i = Math.floor(t) % n; return FOOT[i] + (FOOT[(i + 1) % n] - FOOT[i]) * (t - Math.floor(t)); };
/** Waldboden am Fuß: Er greift in Zungen über das Geröll und läuft auf zwei Daten-Pixel ins Land aus. */
function skirt(x, y) {
  const dx = x - HUB[0], dy = y - HUB[1], d = Math.sqrt(dx * dx + dy * dy) - footAt(Math.atan2(dy, dx)), wave = Math.sin(x * 2.3 + y) * 0.5 + Math.sin(y * 3.1 - x * 1.7) * 0.4 + Math.sin(x * 5.3 - y * 4.1) * 0.25;
  const z = d < 0.1 ? Math.max(0.4, land(x, y) + 0.06) + 0.16 * wave + Math.min(0, d + 0.15) * 0.55 : (0.42 + 0.1 * wave) * (1 - soft((d - 0.1) / 1.9)) - 0.02 * soft(d / 2);
  const [far, high] = nearWay(x, y);
  return far < 0.9 ? Math.min(z, high - 0.04 + Math.max(0, far - 0.3) * 0.9) : z;
}

/** Der Fels als Netz um die Mitte. */
function hill(b, plain) {
  const N = plain ? 60 : 106, cx = -0.3, cy = 0.8, radii = plain ? [1.3, 2.3, 3.0, 3.6, 4.2, 4.8, 5.5, 6.3, 7.2] : [0.7, 1.3, 1.7, 2.0, 2.25, 2.5, 2.75, 3.0, 3.2, 3.4, 3.6, 3.8, 4.0, 4.2, 4.45, 4.7, 5.0, 5.3, 5.65, 6.0, 6.4, 6.8, 7.3];
  const at = (r, i) => { const a = (i / N) * TAU, q = r * (1 + 0.05 * Math.sin(a * 3 + 1) * (r / 7)), x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q; return [x, y, r > 7 ? 0 : Math.max(0, land(x, y))]; };
  const rings = radii.map((r) => Array.from({ length: N }, (_, i) => at(r, i))), most = (q) => Math.max(q[0][2], q[1][2], q[2][2], q[3][2]), least = (q) => Math.min(q[0][2], q[1][2], q[2][2], q[3][2]);
  b.cap(rings[0], ROCK);
  // Der Fels endet genau auf der Höhe LOW_EDGE, darunter liegt nur Waldboden: Tiefere Punkte rücken an diese Linie heran
  const LOW_EDGE = 0.1, stone = rings.map((l) => l.slice()), cross = (p, q) => lerp3(p, q, (p[2] - LOW_EDGE) / (p[2] - q[2]));
  for (let i = 0; i < N; i++) for (let k = 1; k < rings.length; k++) {
    if (rings[k][i][2] >= LOW_EDGE) continue;
    let e = k;
    while (e < rings.length && rings[e][i][2] < LOW_EDGE) e++; // k bis e - 1 liegen zu tief
    const inner = cross(rings[k - 1][i], rings[k][i]), outer = e < rings.length ? cross(rings[e][i], rings[e - 1][i]) : inner, half = e < rings.length ? k + Math.ceil((e - k) / 2) : e;
    for (let m = k; m < e; m++) stone[m][i] = m < half ? inner : outer;
    k = e;
  }
  skin(b, stone, ROCK, (q) => most(q) > LOW_EDGE + 0.001);
  for (let o = 0; o < b.data.length; o += STRIDE) { // am Fuß liegt der Fels im Schatten des Waldes, dort wird er dunkler
    const k = 0.62 * soft((0.95 - b.data[o + 2]) / 0.8), n = [0, 1, 2].map((i) => b.data[o + 3 + i] * (1 - k) + SHADED[i] * k), l = Math.hypot(...n) || 1;
    for (let i = 0; i < 3; i++) b.data[o + 3 + i] = n[i] / l;
  }
  const M = plain ? 40 : 84, apron = (plain ? [-0.6, 0, 0.8, 2.0] : [-0.95, -0.5, -0.2, 0.1, 0.5, 1.0, 1.5, 2.1]).map((d) => Array.from({ length: M }, (_, i) => { const a = (i / M) * TAU, q = footAt(a) + d, x = HUB[0] + Math.cos(a) * q, y = HUB[1] + Math.sin(a) * q; return [x, y, skirt(x, y)]; }));
  skin(b, apron, SOIL, () => true);
}

/** Gebrochener Mauerkranz: hoch steht er nur stellenweise. broken 0 bis 1. */
function crown(b, at, r, n, z, high, broken, rng, stuff, plain) {
  const lean = rng() * TAU, tops = Array.from({ length: n }, (_, i) => z + high * (1 - broken * (0.5 + 0.5 * Math.cos((i / n) * TAU - lean)) - (plain ? 0 : (i % 2) * 0.32 + rng() * 0.12 * (1 + broken))));
  const rim = at(r, z).map(([x, y], i) => [x, y, tops[i]]), inner = at(r * 0.76, z).map(([x, y], i) => [x, y, tops[i]]), floor = at(r * 0.76, z - high * broken - 0.25);
  b.loft([at(r, z - high * broken - 0.3), rim, inner, floor], { stuff, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(floor, DARK);
}

/** Vieleckiger Turm mit ausgestelltem Fuß, Absatz und vorkragendem Kranz. deep: so tief steckt er im Fels. patch: ab dieser Höhe neu gemauert. */
export function roundTower(b, [x, y, z], r, high, { n = 9, broken = 0.3, turn = 0, deep = 0.6, patch = 1, slits = 2, rng = dice(5), plain = false } = {}) {
  const m = plain ? 6 : n, at = (q, h) => ring(m, q, h, { cx: x, cy: y, rot: turn }), cut = high * patch, edge = plain ? EDGE.NONE : EDGE.ENDS, lip = r * 1.08, top = z + high;
  b.loft([at(r * 1.35, z - deep), at(r * 1.08, z + high * 0.16), at(r * 0.96, z + high * 0.18), at(r * 0.88, z + Math.min(cut, high * 0.86))], { stuff: STONE, edge });
  if (cut < high * 0.86) b.loft([at(r * 0.93, z + cut), at(r * 0.88, z + high * 0.86)], { stuff: PATCH, edge });
  const kind = patch < 1 ? PATCH : STONE;
  b.loft([at(r * 0.88, z + high * 0.86), at(lip, z + high * 0.86 + r * 0.3)], { stuff: kind, edge: EDGE.NONE });
  crown(b, at, lip, m, top, r * 0.75, broken, rng, kind, plain);
  if (!plain) for (let k = 0; k < slits; k++) slit(b, [x, y], r * 0.92 * Math.cos(Math.PI / m), z + high * (0.36 + 0.4 * (k / Math.max(1, slits))), turn + ((Math.floor(rng() * m) + 0.5) / m) * TAU, r * 0.17, high * 0.1, k === 0 && rng() < 0.45);
  return b;
}
function slit(b, [x, y], away, z, a, wide, high, lit) { opening(b, frameAt([x, y, z], a), 0, away + 0.005, 0, wide, high, { stuff: lit ? WINDOW : DARK }); }

/** Kantiger Turm mit Strebepfeilern an den Ecken und in der Mitte jeder Seite, nach oben in Absätzen schmaler. tall: Höhe je Ecke der Krone. */
export function keepTower(b, [x, y, z], a, wide, deep, high, { tall = [0, 0.1, 0.35, 0.05], ribs = true, under = 0.8, rng = dice(3), plain = false, lit = [] } = {}) {
  const at = frameAt([x, y, z], a), W = wide / 2, D = deep / 2, edge = plain ? EDGE.NONE : EDGE.ALL;
  const cut = (k, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at(u * W * k, v * D * k, h));
  const body = [cut(1.3, -under), cut(1.08, high * 0.14), cut(1.0, high * 0.15), cut(0.95, high * 0.52), cut(0.86, high * 0.54), cut(0.8, high * 0.88), cut(0.93, high * 0.92)];
  b.loft(body, { stuff: STONE, edge });
  // Krone: an jeder Ecke anders hoch, eine Seite ist ausgebrochen
  const seg = plain ? 2 : 5, side = (k, h) => { const c = cut(k, h); return c.flatMap((p, i) => Array.from({ length: seg }, (_, j) => lerp3(p, c[(i + 1) % 4], j / seg))); };
  const foot = side(0.93, high * 0.92), rim = foot.map(([px, py, pz], i) => { const t = (i % seg) / seg, s = Math.floor(i / seg), drop = tall[s] + (tall[(s + 1) % 4] - tall[s]) * t, tooth = plain ? 0 : (i % 2) * 0.05 + rng() * 0.03; return [px, py, pz + high * Math.max(0.01, 0.13 - drop * 0.35 - tooth)]; });
  const inner = side(0.7, 0).map(([px, py], i) => [px, py, rim[i][2]]), floor = side(0.7, high * 0.9);
  b.loft([foot, rim, inner, floor], { stuff: STONE, edge: EDGE.NONE }).cap(floor, DARK);
  if (ribs) for (let s = 0; s < 4; s++) { // Strebepfeiler
    const face = a + (s * Math.PI) / 2, half = s % 2 ? W : D, across = s % 2 ? D : W, f = frameAt([x, y, z], face);
    for (const u of plain ? [0] : [-0.92, 0, 0.92]) {
      const h = high * (u ? 0.62 : 0.44) * (0.9 + 0.2 * rng()), w = wide * 0.085, run = wide * (u ? 0.2 : 0.26), slab = (o, hh) => [f(u * across - w, half * 0.6, hh), f(u * across + w, half * 0.6, hh), f(u * across + w, o, hh), f(u * across - w, o, hh)];
      b.loft([slab(half * 1.3 + run, -under), slab(half * 1.04 + run * 0.8, h * 0.5), slab(half * 1.0 + run * 0.45, h * 0.56), slab(half * 0.97 + run * 0.35, h * 0.86), slab(half * 0.9, h)], { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
    }
    if (!plain) for (const [k, u] of [[0.6, -0.3], [0.7, 0.28], [0.78, -0.05], [0.3, 0.4]]) { const glow = lit.some(([p, q]) => p === s && q === k); slit(b, f(u * across, 0, 0), half * (k > 0.53 ? 0.86 - (k - 0.54) * 0.18 : 0.985), z + high * k, face, wide * 0.075, high * 0.07, glow); }
  }
  return b;
}

/** Toter Baum: Stamm und einige kahle Äste, leicht geneigt. */
export function deadTree(b, [x, y, z = 0], high, rng, plain = false) {
  const lean = rng() * TAU, bend = high * (0.05 + rng() * 0.14), at = (t) => [x + Math.cos(lean) * bend * t * t, y + Math.sin(lean) * bend * t * t, z + high * t], cut = (t, r) => { const [p, q, h] = at(t); return ring(4, r, h, { cx: p, cy: q, rot: lean }); };
  b.loft([cut(-0.12, high * 0.075), cut(0.5, high * 0.036), cut(1, high * 0.006)], { stuff: WOOD, edge: EDGE.NONE });
  for (let k = 0; k < (plain ? 2 : 4); k++) {
    const t = 0.36 + 0.13 * k + rng() * 0.05, a = lean + 1 + k * 2.4 + rng() * 0.6, l = high * (0.42 - 0.055 * k) * (0.7 + rng() * 0.5), [p, q, h] = at(t), w = high * 0.018, tip = [p + Math.cos(a) * l, q + Math.sin(a) * l, h + l * (0.45 + rng() * 0.4)];
    const tri = ([u, v, c], r) => [[u - Math.sin(a) * r, v + Math.cos(a) * r, c - r], [u + Math.sin(a) * r, v - Math.cos(a) * r, c - r], [u, v, c + r]];
    b.loft([tri([p, q, h], w), tri(tip, w * 0.2)], { stuff: WOOD, edge: EDGE.NONE });
  }
  return b;
}

/** Schacht mit Steinkranz und Eisengitter, darunter nur Dunkelheit. */
export function grate(b, [x, y, z], r, turn, plain = false) {
  const n = plain ? 6 : 10, at = (q, h) => ring(n, r * q, z + h, { cx: x, cy: y, rot: turn });
  b.loft([at(1.3, -0.1), at(1.24, 0.1), at(0.98, 0.1), at(0.96, 0.03)], { stuff: STONE, edge: EDGE.NONE }).cap(at(0.97, 0.035), DARK);
  if (!plain) { const f = frameAt([x, y, z], turn); for (const u of [-0.5, 0, 0.5]) { const l = r * Math.sqrt(1 - u * u); b.beam(f(u * r, -l, 0.08), f(u * r, l, 0.08), 0.03, 0.03, PATCH); } b.beam(f(-r, 0, 0.1), f(r, 0.001, 0.1), 0.03, 0.03, PATCH); }
  return b;
}

/** Vergitterte Pforte im Fels: Bogen mit Laibung und Stäben. at: Punkt vor dem Fels, a: Blick. */
function cell(b, [x, y, z], a, wide, high) {
  const f = frameAt([x, y, z], a);
  b.box([...f(0, -0.3).slice(0, 2), z - 0.25], a, wide * 1.6, 0.6, high * 1.25 + 0.25, { stuff: STONE, edge: EDGE.SIDES });
  opening(b, f, 0, 0.005, 0, wide, high, { shape: "bogen" });
  for (const u of [-0.25, 0, 0.25]) b.beam(f(u * wide, 0.03, high * 0.4), f(u * wide + 0.001, 0.031, high * 0.4), 0.02, 0.02, PATCH).box([...f(u * wide, 0.03).slice(0, 2), z], a, 0.022, 0.02, high * 0.85, { stuff: PATCH, edge: EDGE.NONE });
}

/** Mauer am Rand einer Felsstufe von Winkel a0 bis a1. Die Krone ist ungleich hoch, wo sie fehlt, liegt Geröll. */
function rampart(b, c, a0, a1, { inset = 0.16, high = 0.6, holes = [], rng, plain, stuff = STONE, thick = 0.24 }) {
  const n = Math.max(3, Math.round((Math.abs(a1 - a0) * c.edge(a0)) / (plain ? 1.1 : 0.62))), pts = Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n, r = c.edge(a) - inset, hurt = 0.5 + 0.5 * Math.sin(a * 6.1 + c.top * 5); return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.top - high * 0.38 * hurt * hurt - (plain ? 0 : rng() * 0.05)]; });
  const total = lengthOf(pts), gaps = holes.map(([t, w]) => [t * total - w / 2, t * total + w / 2]);
  wallRun(b, pts, { high, thick, sink: 0.55, gaps, stuff, plain });
  if (!plain) for (const [s, e] of gaps) { const [x, y] = walkLine(pts, (s + e) / 2); rubble(b, [x, y, c.top], 0.4, 9, rng, { size: 0.17 }); }
}

/** Gestufter Weg auf niedriger Mauer, an der Talseite hier und da eine Brüstung. */
function ascent(b, rng, plain) {
  const total = lengthOf(WAY), n = plain ? 20 : 40, w = 0.17;
  const spot = (s) => { const [x, y, dx, dy] = walkLine(WAY, s); return { x, y, dx, dy, z: nearWay(x, y)[1] }; };
  for (let k = 0; k < n; k++) {
    const p = spot((k / n) * total), q = spot(((k + 0.98) / n) * total), z = Math.max(p.z, q.z) + 0.03, j = (0.55 + 0.45 * soft(k / n / 0.12)) * (1 + (plain ? 0 : (rng() - 0.5) * 0.3)), at = (o, side, h) => [o.x - o.dy * side * w * j, o.y + o.dx * side * w * j, h];
    const deep = Math.max(-0.01, z - 0.4), low = [at(p, -1, deep), at(p, 1, deep), at(q, 1, deep), at(q, -1, deep)], top = low.map(([x, y]) => [x, y, z]);
    b.quad(...top, PATCH, EDGE.NONE);
    b.quad(low[0], low[1], top[1], top[0], PATCH, EDGE.NONE).quad(low[1], low[2], top[2], top[1], STONE, EDGE.NONE).quad(low[3], low[0], top[0], top[3], STONE, EDGE.NONE);
    if (!plain && k > 8 && rng() < 0.42) { const [x, y] = at(p, k < 22 ? 1.1 : -1.1, 0); b.box([x, y, z - 0.12], Math.atan2(p.dy, p.dx), 0.08, 0.16 + rng() * 0.1, 0.2 + rng() * 0.09, { stuff: STONE, edge: EDGE.NONE }); } // Randsteine zur Talseite
  }
}

/** Tor im Südwesten: zwei ungleiche Türme, dazwischen das Torhaus, Ketten zur Brücke. */
function gateway(b, rng, plain) {
  const z = LOW.top, [gx, gy] = out(2.75), f = frameAt([gx, gy, z], GATE);
  roundTower(b, f(-0.62, 0.0, 0), 0.4, 2.0, { broken: 0.25, turn: 0.3, deep: 1.1, slits: 3, rng, plain });
  roundTower(b, f(0.62, 0.02, 0), 0.36, 1.45, { broken: 0.75, turn: 0.1, deep: 1.1, slits: 1, rng, plain });
  b.box([gx, gy, z - 0.7], GATE, 0.9, 0.55, 1.72, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  for (const s of [1, -1]) opening(b, frameAt([gx, gy, z], s > 0 ? GATE : GATE + Math.PI), 0, 0.28, 0.03, 0.46, 0.68, { shape: "bogen" });
  archBridge(b, [...out(4.62), 1.42], [...out(2.98), 1.47], { wide: 0.52, arches: 1, rise: 0.06, high: 0.06, water: 0.15, pier: 0.2, rail: 0.12, stuff: STONE, road: PATCH, plain });
  if (plain) return;
  for (const u of [-0.24, 0.24]) b.beam(f(u, 0.3, 0.8), f(u, 0.95, 0.2), 0.03, 0.03, DARK);
  for (const u of [-0.12, 0, 0.12]) b.box(f(u, 0.3, 0.42), GATE, 0.025, 0.02, 0.28, { stuff: PATCH, edge: EDGE.NONE }); // halb hochgezogenes Fallgitter
}

/** Holzgerüst an einer ausgebesserten Wand: Stangen, zwei Böden, eine Strebe. */
function scaffold(b, [x, y, z], a, wide, high) {
  const f = frameAt([x, y, z], a), W = wide / 2;
  for (const u of [-W, 0, W]) for (const v of [0, 0.24]) b.box([...f(u, v).slice(0, 2), z - 0.4], a, 0.035, 0.035, high + 0.4 + (u ? 0.12 : 0), { stuff: WOOD, edge: EDGE.NONE });
  for (const h of [0.45, 0.92]) b.box([...f(0, 0.12).slice(0, 2), z + high * h], a, wide + 0.12, 0.3, 0.03, { stuff: WOOD, edge: EDGE.NONE });
  b.beam(f(-W, 0.25, 0), f(W, 0.251, high * 0.9), 0.03, 0.03, WOOD);
}

/** Dornen am Mauerfuß: flache, dunkle Bögen, ineinander verschlungen. */
function briar(b, [x, y, z], r, rng) {
  for (let k = 0; k < 4; k++) { const a = rng() * TAU, l = r * (0.7 + rng() * 0.6), p = [x + (rng() - 0.5) * r, y + (rng() - 0.5) * r, z - 0.03], q = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, z - 0.03], m = lerp3(p, q, 0.5); m[2] += l * 0.45; b.beam(p, m, 0.03, 0.03, WOOD).beam(m, q, 0.025, 0.025, WOOD); }
}

/** plain: ruhige Fassung für weiter weg, ohne Fenster, Gitter, Gerüst und Dornen. */
export function buildDolGuldur(plain = false) {
  const b = new Solid(), rng = dice(2850);
  hill(b, plain);
  ascent(b, rng, plain);
  // Unterste Stufe: Ringmauer vom Tor nach Süden und Osten, im Nordwesten nur ein Stück
  rampart(b, LOW, GATE - 0.33, -0.12, { high: 0.72, holes: [[0.57, 0.8]], rng, plain });
  rampart(b, LOW, GATE + 0.33, GATE + 1.25, { high: 0.66, rng, plain });
  gateway(b, rng, plain);
  const on = (c, a, inset = 0.2) => { const r = c.edge(a) - inset; return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.top]; };
  roundTower(b, on(LOW, 1.72), 0.4, 1.5, { broken: 0.35, turn: 0.2, rng, plain });
  roundTower(b, on(LOW, 0.72), 0.46, 1.25, { broken: 0.95, turn: 0.5, slits: 1, rng, plain });
  roundTower(b, on(LOW, -0.05), 0.38, 1.8, { broken: 0.2, patch: 0.5, turn: 0.1, deep: 1.0, rng, plain });
  // Mittlere Stufe
  rampart(b, MID, 2.75, 0.15, { high: 0.68, holes: [[0.36, 0.55]], rng, plain });
  rampart(b, MID, 2.9, 3.9, { high: 0.6, rng, plain });
  roundTower(b, on(MID, 2.85), 0.5, 2.7, { broken: 0.5, turn: 0.4, deep: 1.2, slits: 4, rng, plain });
  roundTower(b, on(MID, 1.0), 0.45, 1.9, { broken: 0.25, patch: 0.45, turn: 0.2, deep: 1.1, slits: 2, rng, plain });
  keepTower(b, [2.15, 0.35, MID.top], 0.35, 0.8, 0.7, 2.6, { tall: [0.3, 0.05, 0, 0.2], under: 1.2, rng, plain, lit: [[1, 0.6]] });
  // Oben: Bergfried und angelehnte Türme, im Norden einer, der aus der Wand wächst
  keepTower(b, [1.0, -1.05, HIGH.top], 0.22, 1.3, 1.2, 5.0, { tall: [0.02, 0, 0.36, 0.2], rng, plain, lit: [[1, 0.6], [0, 0.7], [3, 0.6]] });
  roundTower(b, [0.02, -0.7, HIGH.top], 0.42, 3.0, { broken: 0.7, turn: 0.3, deep: 1.4, slits: 4, rng, plain });
  roundTower(b, [1.75, -0.2, HIGH.top], 0.36, 2.2, { broken: 0.2, turn: 0.2, deep: 1.4, slits: 3, rng, plain });
  roundTower(b, [1.1, -2.35, 2.3], 0.44, 3.4, { broken: 0.4, turn: 0.1, deep: 1.6, slits: 4, rng, plain });
  roundTower(b, [SHOULDER.x, SHOULDER.y, SHOULDER.top], 0.48, 1.7, { broken: 0.85, turn: 0.6, deep: 0.9, slits: 1, rng, plain }); // verfallener Vorposten im Osten
  // Nordseite: Mauer über der Wand, Pfeiler hinab zum Absatz, dort ein Vorwerk mit halb verfallenem Turm
  rampart(b, HIGH, -2.75, -0.4, { high: 0.5, inset: 0.1, rng, plain });
  rampart(b, LEDGE, -3.2, -0.15, { high: 0.5, inset: 0.12, holes: [[0.62, 0.4]], rng, plain });
  roundTower(b, on(LEDGE, -2.45, 0.15), 0.42, 1.55, { broken: 0.65, turn: 0.4, deep: 1.0, slits: 2, rng, plain });
  roundTower(b, [HORN.x, HORN.y, HORN.top], 0.3, 1.0, { broken: 0.4, turn: 0.2, deep: 0.8, slits: 1, rng, plain });
  for (const [a, wide] of [[-2.3, 0.34], [-1.05, 0.4], [-0.5, 0.32]]) {
    const f = frameAt([HIGH.x, HIGH.y, 0], a), q = HIGH.edge(a), slab = (o, z, w) => [f(-w, q - 0.5, z), f(w, q - 0.5, z), f(w, q + o, z), f(-w, q + o, z)];
    b.loft([slab(1.35, 0.5, wide * 0.6), slab(0.86, 1.75, wide * 0.52), slab(0.74, 1.8, wide * 0.44), slab(0.4, 2.85, wide * 0.42), slab(0.28, 2.9, wide * 0.36), slab(0.02, HIGH.top + 0.3, wide * 0.34)], { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  }
  // Hallen auf den Stufen
  house(b, [-0.55, 0.65, MID.top], Math.PI / 2 + 0.25, 1.35, 0.7, 0.62, { roof: 0.42, wall: STONE, chimney: false, windows: plain ? 0 : 3, plain });
  house(b, [-1.75, 1.9, LOW.top], GATE - 1.2, 0.95, 0.55, 0.4, { roof: 0.34, wall: PATCH, chimney: false, plain });
  steps(b, [0.55, 2.95, LOW.top], [0.62, 1.95, MID.top], 0.42, { n: 9, stuff: PATCH, plain });
  steps(b, [0.35, 0.95, MID.top], [0.62, 0.05, HIGH.top], 0.36, { n: 9, stuff: PATCH, plain });
  grate(b, [-0.55, 2.85, LOW.top], 0.3, 0.4, plain);
  grate(b, [1.55, 2.35, LOW.top], 0.24, 1.1, plain);
  // Gürtel aus toten Bäumen und Stümpfen
  const many = plain ? 0 : 12; // in der Ferne wüchsen sie mit der Burg
  for (let k = 0, set = 0; set < many && k < 400; k++) {
    const a = rng() * TAU, r = 5.4 + rng() * 2.9, x = -0.3 + Math.cos(a) * r, y = 0.8 + Math.sin(a) * r, z = Math.max(0, skirt(x, y), r > 7 ? 0 : land(x, y));
    if (z > 0.6 || nearWay(x, y)[0] < 0.55) continue;
    set++;
    if (rng() < 0.25) { const q = 0.05 + rng() * 0.04, h = 0.08 + rng() * 0.12, c = { cx: x, cy: y }; b.loft([ring(5, q * 1.4, z - 0.05, c), ring(5, q, z + h, c)], { stuff: WOOD, edge: EDGE.NONE }).cap(ring(5, q, z + h, c), WOOD); } else deadTree(b, [x, y, z], 0.55 + rng() * 0.5, rng);
  }
  if (plain) return b;
  for (const [a, w] of [[1.42, 0.3], [1.12, 0.26]]) { const r = LOW.edge(a) + 0.42, x = LOW.x + Math.cos(a) * r, y = LOW.y + Math.sin(a) * r; cell(b, [x, y, 0.82], a, w, 0.36); }
  cell(b, [0.62, -3.42, LEDGE.top], -Math.PI / 2, 0.36, 0.5); // Ausfallpforte am Absatz
  scaffold(b, [on(LOW, -0.05, -0.28)[0], on(LOW, -0.05)[1], LOW.top], 0, 0.8, 1.5);
  for (const [x, y, r, n] of [[2.9, 3.6, 0.9, 9], [4.6, 0.8, 0.9, 9], [-3.6, -0.6, 0.8, 7], [0.6, -4.4, 1.0, 10], [-4.6, -2.4, 0.7, 5]]) for (let k = 0; k < n; k++) { const a = rng() * TAU, d = r * rng() ** 0.7, p = x + Math.cos(a) * d, q = y + Math.sin(a) * d, z = land(p, q); rubble(b, [p, q, z], 0.02, 1, rng, { size: 0.2, stuff: ROCK }); }
  for (const a of [2.0, 1.25, 0.95, 0.35, 3.5]) { const r = LOW.edge(a) + 0.12; const x = LOW.x + Math.cos(a) * r, y = LOW.y + Math.sin(a) * r; briar(b, [x, y, land(x, y)], 0.45, rng); }
  return b;
}

/** Waldrand rings um den Berg: innen tote Stämme, Stümpfe und Blöcke, nach außen immer mehr lebende, dunkle Bäume. Bleibt in jeder Zoomstufe im wahren Maßstab. */
export function buildGuldurWood(plain = false) {
  const b = new Solid(), rng = dice(1100), most = plain ? 84 : 222, groves = Array.from({ length: 26 }, () => { const a = rng() * TAU, r = 12 + rng() * 6; return [Math.cos(a) * r, Math.sin(a) * r, 1.8 + rng() * 1.6]; });
  const free = (x, y) => nearWay(x, y)[0] > 0.8 && Math.hypot(x + 9.5, y - 6.2) > 2.4 && !(y > 11 + 2 * Math.sin(x * 0.9 + 1) && x > -16 && x < 10) && Math.hypot(x, y) < 18.6; // Weg und Entdeckungen im Süden bleiben offen
  for (let k = 0, set = 0; set < most && k < 4000; k++) {
    const a = rng() * TAU, r = 8.6 + rng() * 10, alive = soft((r - 9) / 5), g = groves[Math.floor(rng() * groves.length)], near = rng() < 0.78 * alive + 0.1;
    const x = near ? g[0] + (rng() + rng() - 1) * g[2] : Math.cos(a) * r, y = near ? g[1] + (rng() + rng() - 1) * g[2] : Math.sin(a) * r, d = Math.hypot(x, y);
    if (!free(x, y) || d < 8.4) continue;
    set++;
    if (rng() < soft((d - 8.8) / 4.5) * 0.94) wildTree(b, [x, y], 0.8 + 0.3 * soft((d - 10) / 6) + rng() * 0.4, rng, plain);
    else if (rng() < 0.88) deadTree(b, [x, y, 0], 0.6 + rng() * 0.6, rng, plain);
    else outcrop(b, [x, y], 0.14 + rng() * 0.24, rng, plain);
  }
  if (plain) return b;
  for (let k = 0; k < 50; k++) { // Übergang vom Fels zum Wald: Blöcke dicht am Fuß, dazwischen junge und tote Bäume
    const a = rng() * TAU, d = 0.05 + rng() ** 1.5 * 2.3, q = footAt(a) + d, x = HUB[0] + Math.cos(a) * q, y = HUB[1] + Math.sin(a) * q, z = Math.max(0, skirt(x, y));
    if (nearWay(x, y)[0] < 0.85) continue;
    if (k < 28) outcrop(b, [x, y, z], 0.1 + rng() ** 2 * 0.3, rng, d > 1.2);
    else if (d > 0.35 && rng() < 0.62) wildTree(b, [x, y, z], 0.5 + rng() * 0.38, rng, true);
    else deadTree(b, [x, y, z], 0.45 + rng() * 0.4, rng);
  }
  return b;
}
/** Fels, der aus dem Waldboden schaut: flach, mit schrägem Rücken. */
function outcrop(b, [x, y, z = 0], r, rng, plain) {
  const n = plain ? 5 : 8, rot = rng() * TAU, long = 1.3 + rng() * 0.6, tilt = rng() * 0.5, at = (q, h) => ring(n, r * q, 0).map(([u, v], i) => { const j = 1 + 0.16 * Math.sin(i * 2.7 + rot * 5), a = u * long * j, c = v * j; return [x + a * Math.cos(rot) - c * Math.sin(rot), y + a * Math.sin(rot) + c * Math.cos(rot), z + h * r * (1 + (tilt * u) / r)]; });
  b.loft([at(1, -0.1), at(0.82, 0.24), at(0.5, 0.42)], { stuff: ROCK, edge: EDGE.NONE }).cap(at(0.5, 0.42), ROCK);
}
/** Laub ist hier STONE, weil nur dieser Stoff je Kartenstil einen eigenen Ton haben kann. Dieselben Bäume wie im Wald ringsum (field_models.js), damit der Rand nicht auffällt. */
function wildTree(b, [x, y, z = 0], high, rng, plain) {
  const pine = rng() < 0.3, stock = MODELS[pine ? "pine" : "mirk"].make(true).data, stamp = (px, py, pz, k, crownOnly) => {
    const a = rng() * TAU, c = Math.cos(a), s = Math.sin(a), wood = STUFF.DARK;
    for (let o = 0; o < stock.length; o += STRIDE) {
      const v = stock.slice(o, o + STRIDE), trunk = v[10] === wood;
      if (trunk && crownOnly) continue;
      b.data.push(px + (c * v[0] - s * v[1]) * k, py + (s * v[0] + c * v[1]) * k, Math.max(0, pz + v[2] * k), c * v[3] - s * v[4], s * v[3] + c * v[4], v[5], v[6], v[7], v[8] * k, v[9] * k, trunk ? WOOD : STONE, EDGE.NONE);
    }
  };
  stamp(x, y, z, high, false);
  if (pine || plain) return;
  const a = rng() * TAU; // zweiter Ballen, damit die Krone nicht rund ist
  stamp(x + Math.cos(a) * high * 0.3, y + Math.sin(a) * high * 0.3, z + high * 0.12, high * 0.62, true);
}
