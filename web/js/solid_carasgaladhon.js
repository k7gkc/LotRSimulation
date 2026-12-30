/**
 * Caras Galadhon als Körper (solid_carasgaladhon.js): ein breiter grüner Hügel hinter Graben und grünem Wall. Im Süden führt eine
 * weiße Brücke über den Graben zum Tor, von dort windet sich ein heller Weg hinauf. Auf dem Hügel stehen die höchsten Mallornbäume
 * des Landes, in den Kronen Plattformen, Wendeltreppen, wenige Hängestege und kleine Hallen mit hellen Dächern. Der größte Baum
 * trägt die Halle von Celeborn und Galadriel, an seinem Fuß liegt der Rasen mit dem Brunnen. Dessen Bach läuft in die Mulde am
 * Südhang, dort steht der Spiegel.
 * Maße in Daten-Pixeln um den Ort, y nach Süden, das Land ringsum liegt auf 0.
 *
 * Vier Körper mit eigenen Farben: buildGaladhonHill (GREEN Gras, ROCK schattiges Gras und Hecken, STONE weißer Stein, WALL Weg,
 * ROOF Dächer am Tor), buildCarasGaladhon sind die Bäume (GREEN und ROCK Laub, ROOF Rinde, WALL Holz und Wände, STONE Hallen und Dächer),
 * buildGaladhonGrove junge Bäume vor dem Wall, buildGaladhonLamps die silbernen Lampen.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, archBridge, dice } from "./solid_parts.js";
import { noiseOf, rounded, smooth } from "./solid_slope.js";

const GRASS = STUFF.GREEN, SHADE = STUFF.ROCK, PATH = STUFF.WALL, BARK = STUFF.ROOF, WOOD = STUFF.WALL, PALE_ROOF = STUFF.STONE;
const GATE_Y = 5.55, FOUNTAIN = [0.75, 0.95], MIRROR = [2.35, 3.05];

/** Querschnitt vom Land zur Kuppe [Halbmesser, Höhe]: Böschung, Graben, Wall, Wallweg, Hügel. */
const PROFILE = [[6.9, -0.04], [6.62, 0.24], [6.42, 0.3], [6.16, 0.06], [5.92, 0.04], [5.62, 0.72], [5.42, 1.04], [5.16, 1.06], [4.86, 0.66], [4.5, 0.62], [3.9, 0.8], [3.2, 1.08], [2.4, 1.36], [1.6, 1.54], [0.8, 1.6], [0, 1.6]];
const WALL_TOP = 7, noise = noiseOf(dice(1409));
/** Der Umriss ist kein Zirkelschlag: So weit rückt der Rand in Richtung a hinaus. */
const swell = (a) => 1 + (noise(Math.cos(a) * 1.3 + 9, Math.sin(a) * 1.3 + 9) * 0.05 + noise(Math.cos(a) * 3 + 30, Math.sin(a) * 3 + 30) * 0.018) * (1 - Math.exp(-(((a - Math.PI / 2) / 0.3) ** 2)));
const ease = (t) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
/** Höhe des Bodens an der Stelle (x, y). */
export function groundAt(x, y) {
  const a = Math.atan2(y, x), r = Math.hypot(x, y) / swell(a), i = Math.max(1, PROFILE.findIndex(([q]) => q <= r)), [[r0, z0], [r1, z1]] = [PROFILE[i - 1], PROFILE[i]];
  if (r >= PROFILE[0][0]) return PROFILE[0][1];
  let z = z0 + (z1 - z0) * ((r0 - r) / (r0 - r1));
  if (y > 0 && r > 4.6 && r < 5.85) z = Math.min(z, 0.4 + 5 * Math.max(0, Math.abs(x) - 0.52)); // Lücke für das Tor
  const roll = noise(x * 0.5 + 40, y * 0.5 + 40) * 0.12 * ease((4.4 - r) / 1.5), dell = 0.42 * Math.exp(-(((x - MIRROR[0]) / 0.75) ** 2) - ((y - MIRROR[1]) / 0.62) ** 2);
  return z + roll - dell;
}
const onGround = ([x, y], up = 0) => [x, y, groundAt(x, y) + up];
/** Richtung des Bodens. */
function normalAt(x, y) { const e = 0.09, n = [groundAt(x - e, y) - groundAt(x + e, y), groundAt(x, y - e) - groundAt(x, y + e), 2 * e], l = Math.hypot(...n); return n.map((v) => v / l); }
/**
 * Alles ab first nimmt die Neigung des Bodens an. Sie zählt nur von West nach Ost, die Sonne steht im Westen: Das Licht bleibt
 * dasselbe, und Pinselstrich und Schraffur laufen ruhig über die Wiese statt an jeder Fläche in eine andere Richtung.
 */
function lay(b, first) {
  const d = b.data, known = new Map(); // jede Ecke gehört zu bis zu sechs Dreiecken
  for (let o = first; o < d.length; o += STRIDE) {
    const key = Math.round(d[o] * 1000) * 100000 + Math.round(d[o + 1] * 1000);
    if (!known.has(key)) known.set(key, normalAt(d[o], d[o + 1]));
    const [nx, ny, nz] = known.get(key);
    d[o + 3] = nx - 0.25 * ny; d[o + 4] = 0; d[o + 5] = nz;
  }
}

/** Hügel, Wall und Graben als Netz aus Ringen. */
function earth(b, plain) {
  const n = plain ? 40 : 96, split = plain ? 1 : 2, radii = PROFILE.flatMap(([r], i) => (i ? Array.from({ length: split }, (_, k) => [PROFILE[i - 1][0] + ((r - PROFILE[i - 1][0]) * (k + 1)) / split, i]) : [[r, 0]])), first = b.data.length;
  const at = (i, r) => { const a = (i / n) * TAU + TAU / 4, q = Math.max(0.01, r) * swell(((a + Math.PI) % TAU) - Math.PI), x = Math.cos(a) * q, y = Math.sin(a) * q; return [x, y, groundAt(x, y)]; };
  for (let j = 1; j < radii.length; j++) {
    const [[r0], [r1, part]] = [radii[j - 1], radii[j]], stuff = part > 2 && part < 6 ? SHADE : GRASS;
    for (let i = 0; i < n; i++) b.quad(at(i, r0), at(i + 1, r0), at(i + 1, r1), at(i, r1), stuff, EDGE.NONE);
  }
  lay(b, first);
}

/** Heller Weg auf dem Boden, folgt dem Hang. */
function track(b, pts, wide, plain, stuff = PATH) {
  const n = (pts.length - 1) * (plain ? 2 : 5), line = Array.from({ length: n + 1 }, (_, i) => smooth(pts, (i / n) * (pts.length - 1))), first = b.data.length;
  const cut = line.map(([x, y], i) => { const p = line[Math.max(0, i - 1)], q = line[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = (wide / 2) * (0.92 + noise(i * 0.7, 80) * 0.16), ox = (-(q[1] - p[1]) / l) * w, oy = ((q[0] - p[0]) / l) * w; return [-1, 0, 1].map((s) => onGround([x + ox * s, y + oy * s], 0.035)); });
  for (let i = 0; i < n; i++) for (const s of [0, 1]) b.quad(cut[i][s], cut[i + 1][s], cut[i + 1][s + 1], cut[i][s + 1], stuff, EDGE.NONE);
  if (stuff !== STUFF.WATER) lay(b, first);
  else for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 6] = 0.35; b.data[o + 7] = 0; }
}
/** Runder Wasserspiegel. */
function pool(b, [x, y, z], r, n) { const first = b.data.length; b.cap(ring(n, r, z, { cx: x, cy: y }), STUFF.WATER); for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 6] = 0.5; b.data[o + 7] = 0; } }

/** Umriss eines Spitzbogens von links unten nach rechts unten. */
const pointed = (w, h, n) => { const s = h * 0.5, arc = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [(-w / 2) * (1 - t ** 1.8), s + (h - s) * Math.sin((t * Math.PI) / 2)]; }); return [[-w / 2, 0], ...arc, ...arc.slice(0, -1).reverse().map(([u, z]) => [-u, z]), [w / 2, 0]]; };

/** Südtor: zwei schlanke Türme, dazwischen ein Spitzbogen mit offenen Flügeln, davor die weiße Brücke. */
function southGate(b, plain) {
  const base = 0.38, arch = pointed(0.86, 1.25, plain ? 3 : 6), n = arch.length, rim = arch.map(([u, z], i) => [Math.max(-0.6, Math.min(0.6, u * 1.5)), i === 0 || i === n - 1 ? 0 : z * 1.12 + 0.12]), put = (u, v, z) => [u, GATE_Y + v, base + z];
  for (let i = 0; i + 1 < n; i++) {
    const [p, q, r, s] = [arch[i], arch[i + 1], rim[i + 1], rim[i]];
    for (const v of [-0.14, 0.14]) b.quad(put(p[0], v, p[1]), put(q[0], v, q[1]), put(r[0], v, r[1]), put(s[0], v, s[1]), STUFF.STONE, EDGE.NONE);
    b.quad(put(p[0], -0.14, p[1]), put(p[0], 0.14, p[1]), put(q[0], 0.14, q[1]), put(q[0], -0.14, q[1]), STUFF.STONE, EDGE.NONE);
    b.quad(put(s[0], -0.14, s[1]), put(s[0], 0.14, s[1]), put(r[0], 0.14, r[1]), put(r[0], -0.14, r[1]), STUFF.STONE, EDGE.NONE);
  }
  for (const s of [-1, 1]) {
    const x = s * 0.74, at = (r, z) => ring(plain ? 6 : 8, r, base + z, { cx: x, cy: GATE_Y, rot: Math.PI / 8 });
    b.loft([at(0.27, -0.5), at(0.22, 0.1), at(0.19, 1.45), at(0.25, 1.55), at(0.25, 1.62)], { stuff: STUFF.STONE, edge: EDGE.NONE });
    b.loft([at(0.29, 1.6), at(0.15, 1.88), at(0.012, 2.35)], { stuff: STUFF.ROOF, edge: plain ? EDGE.NONE : EDGE.SIDES });
    if (plain) continue;
    b.quad(put(s * 0.42, -0.1, 0), put(s * 0.3, -0.5, 0), put(s * 0.3, -0.5, 0.86), put(s * 0.42, -0.1, 0.7), STUFF.STONE, EDGE.ALL); // Torflügel, nach innen aufgeschlagen
    b.quad([x - 0.035, GATE_Y + 0.205, base + 0.85], [x + 0.035, GATE_Y + 0.205, base + 0.85], [x + 0.035, GATE_Y + 0.205, base + 1.12], [x - 0.035, GATE_Y + 0.205, base + 1.12], STUFF.WINDOW, EDGE.NONE);
  }
  archBridge(b, [0, 7.35, 0], [0, GATE_Y + 0.1, 0.3], { wide: 0.78, arches: 1, rise: 0.16, high: 0.09, water: 0, rail: 0.12, pier: 0.3, road: STUFF.STONE, plain });
  const apron = [[-0.4, 7.3], [-0.55, 8.0], [-0.42, 8.55], [0.36, 8.6], [0.5, 7.95], [0.4, 7.3]].map(([x, y]) => [x, y, 0.05]); // Pflaster, auf dem der Stieg ankommt
  b.loft([apron.map(([x, y]) => [x * 1.05, y, -0.05]), apron], { stuff: PATH, edge: EDGE.NONE }).cap(apron, PATH);
}

/** Brunnen auf dem Rasen: gefasstes Becken, in der Mitte eine Schale. */
function fountain(b, plain) {
  const [x, y] = FOUNTAIN, z = groundAt(x, y), n = plain ? 8 : 12, at = (r, h) => ring(n, r, z + h, { cx: x, cy: y });
  b.loft([at(0.56, -0.2), at(0.52, 0.16), at(0.42, 0.16), at(0.4, 0.05)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  pool(b, [x, y, z + 0.1], 0.42, n);
  if (plain) return;
  b.loft([at(0.07, 0), at(0.045, 0.34), at(0.2, 0.44), at(0.17, 0.44)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  pool(b, [x, y, z + 0.435], 0.17, n);
}
/** Der Spiegel: flache Schale auf einem Sockel wie ein Baumstumpf, ringsum die Hecke. */
function mirror(b, rng) {
  const [x, y] = MIRROR, z = groundAt(x, y), at = (r, h, flute = 0) => ring(10, r, z + h, { cx: x, cy: y, flute });
  b.loft([at(0.17, -0.1, 0.3), at(0.08, 0.1, 0.2), at(0.08, 0.2), at(0.25, 0.32), at(0.21, 0.32)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  pool(b, [x, y, z + 0.315], 0.21, 10);
  for (let k = 0; k < 11; k++) { const a = -2.5 + (k / 10) * 3.5; shrub(b, onGround([x + Math.cos(a) * 0.98, y + Math.sin(a) * 0.82]), 0.2 + rng() * 0.05, rng); }
}
const shrub = (b, [x, y, z], r, rng) => leafBall(b, [x, y, z + r * 0.45], r, { n: 6, m: 3, stuff: SHADE, rng, low: -0.5 });

/** Laubballen mit eigener Richtung an jeder Ecke, wie die Kronen in field_models.js. */
function leafBall(b, [cx, cy, cz], r, { n = 8, m = 5, wild = 0.26, flat = 0.66, stuff = STUFF.GREEN, rng, low = -0.75 }) {
  const rows = Array.from({ length: m + 1 }, (_, j) => { const t = Math.asin(low) + ((Math.PI / 2 - Math.asin(low)) * j) / m, belt = 1 + (rng() - 0.5) * wild; return Array.from({ length: n }, (_, i) => { const a = ((i + (j % 2) / 2) / n) * TAU, q = r * (j === m ? 1 : belt + (rng() - 0.5) * wild), d = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), Math.sin(t)]; return [cx + d[0] * q, cy + d[1] * q, cz + d[2] * q * flat, ...d]; }); });
  const put = (v) => b.data.push(...v, 0.5, 0.5, r, r, stuff, EDGE.NONE);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, [p, q, s, t] = [rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]]; [p, q, t].forEach(put); if (j < m - 1) [q, s, t].forEach(put); }
}

/**
 * Die Bäume der Stadt: Lage, Höhe, Drehung und Plattformen [Höhe als Anteil, Halbmesser, Halle]. Der erste trägt die Halle von
 * Celeborn und Galadriel. Nach Süden bleibt der Hang offen.
 */
const TREES = [
  { at: [-0.45, -0.7], high: 6.5, turn: 0.5, decks: [[0.21, 0.62, 0], [0.4, 1.16, 2], [0.63, 0.5, 0]] },
  { at: [2.75, -1.15], high: 4.7, turn: 1.4, decks: [[0.26, 0.5, 0], [0.45, 0.76, 1]] },
  { at: [-2.95, 0.75], high: 4.5, turn: 2.3, decks: [[0.4, 0.74, 1]] },
  { at: [-2.75, -3.05], high: 4.3, turn: 0.1, decks: [[0.42, 0.7, 1]] },
  { at: [1.2, -3.8], high: 3.8, turn: 3.0, decks: [[0.42, 0.6, 0]] },
  { at: [4.0, 1.0], high: 3.9, turn: 0.9, decks: [[0.39, 0.64, 1]] },
  { at: [-2.55, 3.25], high: 3.5, turn: 1.9, decks: [[0.38, 0.58, 1]] },
  { at: [-4.35, -1.1], high: 3.4, turn: 2.6, decks: [] },
  { at: [3.65, -2.65], high: 3.6, turn: 0.4, decks: [[0.4, 0.5, 0]] },
  { at: [3.95, 2.75], high: 3.0, turn: 1.1, decks: [] },
  { at: [-3.95, 2.35], high: 3.1, turn: 0.7, decks: [] },
];
/** Hängestege: von Baum zu Baum, jeweils zwischen diesen Plattformen. */
const SPANS = [[0, 1, 1, 1], [0, 0, 2, 0], [0, 1, 3, 0]];
const girth = (high, z) => high * (0.021 + 0.026 * Math.exp(-z / (high * 0.09)) + 0.014 * (1 - z / high)); // Halbmesser des Stamms in der Höhe z
const deckOf = (tree, k) => { const [t, r] = tree.decks[k], [x, y, z] = onGround(tree.at); return { x, y, z: z + t * tree.high, r }; };

/** Mallorn: glatter silbergrauer Stamm mit Wurzelanlauf, steile Äste, das Laub in lockeren Ballen, dazwischen sieht man hindurch. */
function mallorn(b, { at, high, turn, young }, rng, plain, chief) {
  const [x, y, z] = onGround(at), n = plain ? 6 : 10, cut = (t) => ring(n, girth(high, t * high), z + t * high, { cx: x, cy: y, rot: turn, flute: t < 0.03 && !plain ? 0.28 : 0 }), first = b.data.length;
  b.loft([-0.03, 0.02, 0.07, 0.2, 0.45, 0.7, 0.9].map(cut), { stuff: BARK, edge: EDGE.NONE });
  const count = plain ? (chief ? 5 : 4) : chief ? 9 : young ? 5 : high < 3.3 ? 4 : 6, boughs = [];
  for (let k = 0; k < count; k++) {
    if (young) { const a = turn + k * 1.26; boughs.push([[x + Math.cos(a) * high * 0.16, y + Math.sin(a) * high * 0.16, z + high * (0.64 + (k % 2) * 0.1)], high * (0.125 + rng() * 0.03), a]); continue; }
    const a = turn + (k / count) * TAU + (rng() - 0.5) * 0.3, out = high * (k % 2 ? 0.13 : 0.23) * (chief ? 1.04 : 1), top = high * (k % 2 ? 0.9 : 0.785) + (rng() - 0.5) * high * 0.05, r = high * (plain ? 0.12 : 0.088) * (chief ? 1.2 : 1) * (0.88 + rng() * 0.3);
    boughs.push([[x + Math.cos(a) * out, y + Math.sin(a) * out, z + top], r, a]);
  }
  if (!plain) for (const [p, r] of boughs) { const from = [x, y, p[2] - high * 0.24]; b.beam(from, [p[0], p[1], p[2] - r * 0.4], high * 0.013, high * 0.013, BARK); }
  rounded(b, first, 0.3);
  boughs.push([[x, y, z + high * (young ? 0.84 : 0.95)], high * (young ? 0.17 : chief ? 0.125 : 0.1), 0]);
  boughs.forEach(([p, r, a], k) => {
    const stuff = k % 3 === 1 ? STUFF.ROCK : STUFF.GREEN;
    leafBall(b, p, r, { n: plain ? 6 : 7, m: plain ? 3 : 4, rng, stuff });
    if (!plain && !young) for (const s of [-1, 1]) leafBall(b, [p[0] + Math.cos(a + s * 1.2) * r * 0.75, p[1] + Math.sin(a + s * 1.2) * r * 0.75, p[2] + (rng() - 0.65) * r * 0.7], r * (0.5 + rng() * 0.16), { n: 5, m: 3, rng, stuff });
  });
}

/** Plattform um den Stamm, mit Geländer und Streben. hall: 0 offen, 1 kleine Halle, 2 die Halle des Herrn und der Herrin. */
function talan(b, tree, k, plain) {
  const { x, y, z, r } = deckOf(tree, k), hall = tree.decks[k][2], n = plain ? 8 : hall === 2 ? 16 : 12, at = (q, h) => ring(n, q, z + h, { cx: x, cy: y, rot: tree.turn }), bole = girth(tree.high, tree.decks[k][0] * tree.high);
  b.loft([at(r * 0.86, -0.09), at(r, -0.04), at(r, 0)], { stuff: WOOD, edge: EDGE.NONE }).cap(at(r, 0), WOOD).cap(at(r * 0.86, -0.09), BARK);
  if (!plain) {
    b.loft([at(r * 0.97, 0.09), at(r * 0.97, 0.125)], { stuff: WOOD, edge: EDGE.NONE });
    for (let i = 0; i < n; i++) { const a = tree.turn + (i / n) * TAU, p = [x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97]; b.loft([ring(3, 0.014, z, { cx: p[0], cy: p[1] }), ring(3, 0.014, z + 0.12, { cx: p[0], cy: p[1] })], { stuff: WOOD, edge: EDGE.NONE }); }
    for (let i = 0; i < 5; i++) { const a = tree.turn + (i / 5) * TAU; b.beam([x + Math.cos(a) * bole, y + Math.sin(a) * bole, z - r * 0.62], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, z - 0.11], 0.04, 0.04, BARK); }
  }
  if (!hall) return;
  const big = hall === 2, w = r * (big ? 0.58 : 0.5), high = big ? 0.42 : 0.27, m = plain ? 6 : big ? 12 : 8, wall = (q, h) => ring(m, q, z + h, { cx: x, cy: y, rot: tree.turn + 0.2 });
  b.loft([wall(w, 0), wall(w, high)], { stuff: PALE_ROOF, edge: EDGE.NONE, each: ({ i, at: on }) => {
    if (plain ? i % 3 : !big && i % 2) return;
    const [lo, hi] = big ? [0.16, 0.86] : [0.2, 0.82], [p, q] = [0.3, 0.7];
    b.quad(on(p, lo, 0.012), on(q, lo, 0.012), on(q, hi, 0.012), on(p, hi, 0.012), STUFF.WINDOW, EDGE.NONE);
  } });
  const tiles = b.data.length, eave = w * 1.22, peak = big ? 0.5 : 0.28; // das Dach schwingt sich zum Stamm hinauf
  b.loft([wall(w, high - 0.02), wall(eave, high - 0.05), wall(eave * 0.62, high + peak * 0.34), wall(Math.max(bole * 1.5, eave * 0.26), high + peak * 0.76), wall(bole * 0.9, high + peak * 1.15)], { stuff: PALE_ROOF, edge: EDGE.NONE });
  rounded(b, tiles, 0.2);
}

/** Wendeltreppe am Stamm vom Rasen bis zur Plattform k. */
function winding(b, tree, k, plain) {
  const [x, y, z] = onGround(tree.at), from = k ? tree.decks[k - 1][0] * tree.high : 0.05, to = tree.decks[k][0] * tree.high - 0.02, turns = Math.max(1, Math.round((to - from) / 0.85)), n = turns * (plain ? 6 : 12), wide = 0.05 + tree.high * 0.026;
  const at = (i, out, down = 0) => { const h = from + ((to - from) * i) / n, a = tree.turn + 2 + (i / n) * turns * TAU, r = girth(tree.high, h) + out; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + h - down]; };
  for (let i = 0; i < n; i++) b.quad(at(i, -0.02), at(i, wide), at(i + 1, wide), at(i + 1, -0.02), WOOD, EDGE.NONE).quad(at(i, wide, 0.05), at(i + 1, wide, 0.05), at(i + 1, wide, -0.035), at(i, wide, -0.035), WOOD, EDGE.NONE);
}

/** Hängesteg zwischen zwei Plattformen. */
function span(b, [t0, d0, t1, d1], plain) {
  const p = deckOf(TREES[t0], d0), q = deckOf(TREES[t1], d1), dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy), [ux, uy] = [dx / l, dy / l], a = [p.x + ux * p.r * 0.96, p.y + uy * p.r * 0.96, p.z], e = [q.x - ux * q.r * 0.96, q.y - uy * q.r * 0.96, q.z], n = plain ? 4 : 10;
  const at = (i, s, up = 0) => { const t = i / n, [x, y, z] = lerp3(a, e, t); return [x - uy * s, y + ux * s, z + up - 0.2 * Math.sin(t * Math.PI)]; };
  for (let i = 0; i < n; i++) { b.quad(at(i, -0.1), at(i, 0.1), at(i + 1, 0.1), at(i + 1, -0.1), WOOD, EDGE.NONE); if (!plain) for (const s of [-0.1, 0.1]) b.quad(at(i, s, 0.1), at(i + 1, s, 0.1), at(i + 1, s, 0.13), at(i, s, 0.13), WOOD, EDGE.NONE).quad(at(i, s, -0.035), at(i + 1, s, -0.035), at(i + 1, s, 0), at(i, s, 0), WOOD, EDGE.NONE); }
}

const WAY = [[0, 5.75], [0, 5.0], [-0.55, 4.3], [-1.15, 3.45], [-1.0, 2.5], [-0.35, 1.8], [-0.2, 1.1], [-0.4, 0.2]]; // vom Tor zum großen Baum
const SIDE = [[-0.45, 4.42], [0.45, 4.35], [1.2, 3.85], [1.55, 3.45]]; // zum Spiegel
const BROOK = [[1.15, 1.2], [1.65, 1.7], [1.85, 2.2], [2.25, 2.55], [2.4, 2.85]];

/** Hügel, Graben, Wall, Tor, Wege, Brunnen und Spiegel. */
export function buildGaladhonHill(plain = false) {
  const b = new Solid(), rng = dice(311);
  earth(b, plain);
  track(b, WAY, 0.42, plain);
  if (!plain) track(b, SIDE, 0.26, plain);
  track(b, BROOK, plain ? 0.2 : 0.17, plain, STUFF.WATER);
  southGate(b, plain);
  fountain(b, plain);
  if (!plain) {
    mirror(b, rng);
    for (let k = 0; k < 46; k++) { // Büsche am Wall und auf dem Hang
      const a = rng() * TAU, r = k % 3 ? 4.7 + rng() * 0.25 : 1.6 + rng() * 2.6, p = [Math.cos(a) * r, Math.sin(a) * r];
      if ([...WAY, ...SIDE, ...BROOK, FOUNTAIN, MIRROR].some(([x, y]) => Math.hypot(p[0] - x, p[1] - y) < 0.8)) continue;
      shrub(b, onGround(p), 0.13 + rng() * 0.12, rng);
    }
  }
  return b;
}

/** Die Baumstadt. */
export function buildCarasGaladhon(plain = false) {
  const b = new Solid(), rng = dice(3019);
  TREES.forEach((tree, i) => {
    mallorn(b, tree, rng, plain, i === 0);
    tree.decks.forEach((_, k) => { if (plain && i && !tree.decks[k][2]) return; talan(b, tree, k, plain); if (!plain || !i) winding(b, tree, k, plain); });
  });
  for (const s of plain ? SPANS.slice(0, 1) : SPANS) span(b, s, plain);
  return b;
}

/** Junge Mallornbäume vor dem Wall: Sie verbinden die Stadt mit dem Wald. Wege, Bäche und das Tor bleiben frei. */
const GROVE = [[-8.6, -3.6, 2.8], [-9.3, -2.4, 2.3], [-7.6, -5.4, 2.5], [-5.4, -7.6, 2.9], [-4.3, -8.7, 2.4], [2.7, -8.8, 2.7], [3.9, -8.0, 2.3], [6.9, -6.3, 2.8], [8.7, -2.9, 2.4], [9.0, -0.6, 2.7], [6.2, 6.3, 2.6], [5.1, 7.4, 2.2], [-8.7, 2.0, 2.6], [-8.0, 3.3, 2.2]];
export function buildGaladhonGrove(plain = false) {
  const b = new Solid(), rng = dice(77);
  GROVE.forEach(([x, y, high], i) => mallorn(b, { at: [x, y], high, turn: i * 1.7, young: true }, rng, plain, false));
  return b;
}

/** Silberne Lampen an Weg, Tor und Plattformen. */
export function buildGaladhonLamps(plain = false) {
  const b = new Solid(), lamp = ([x, y, z], r) => b.loft([ring(5, 0.01, z - r, { cx: x, cy: y }), ring(5, r, z, { cx: x, cy: y }), ring(5, 0.01, z + r * 1.3, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE });
  const size = plain ? 0.1 : 0.075;
  for (let i = 0; i <= (plain ? 5 : 11); i++) { const t = 0.9 + (i / (plain ? 5 : 11)) * 5.6, [x, y] = smooth(WAY, t), [p, q] = smooth(WAY, t + 0.1), l = Math.hypot(p - x, q - y) || 1, s = i % 2 ? 0.33 : -0.33, at = onGround([x - ((q - y) / l) * s, y + ((p - x) / l) * s]); lamp([at[0], at[1], at[2] + 0.3], size); if (!plain) b.loft([ring(3, 0.014, at[2] - 0.05, { cx: at[0], cy: at[1] }), ring(3, 0.012, at[2] + 0.27, { cx: at[0], cy: at[1] })], { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  for (const tree of TREES) tree.decks.forEach((_, k) => { const { x, y, z, r } = deckOf(tree, k), n = plain ? 3 : r > 1 ? 9 : 5; for (let i = 0; i < n; i++) { const a = tree.turn + ((i + 0.5) / n) * TAU; lamp([x + Math.cos(a) * r, y + Math.sin(a) * r, z - 0.14], size); } });
  if (!plain) TREES.forEach((tree, i) => { const [x, y, z] = onGround(tree.at); for (let k = 0; k < (i ? 3 : 6); k++) { const a = tree.turn + k * 2.4, r = tree.high * (0.1 + 0.02 * k); lamp([x + Math.cos(a) * r, y + Math.sin(a) * r, z + tree.high * (0.6 + 0.04 * k)], size); } }); // unter den Kronen
  return b;
}
