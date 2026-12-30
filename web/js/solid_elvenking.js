/**
 * Thranduils Hallen als Körper (solid_elvenking.js): ein bewaldeter Hügel am Nordufer des Waldflusses, unter dem das Reich des
 * Elbenkönigs liegt. Zum Wasser hin bricht er als Felsstirn ab. Darin das Steintor zwischen Säulen, die wie Stämme aus dem Fels
 * wachsen, davor die schmale Brücke des Elbenpfads, darüber Austritte und schmale Fenster, flussabwärts das Wassertor des
 * Kellers mit Fallgatter und Steg für die Fässer. Von Norden sieht man nur Hügel und Wald.
 * Maße in Daten-Pixeln, der Felsfuß folgt dem Fluss. Das Land liegt auf 0, der Spiegel des Waldflusses 0,3 tiefer.
 *
 * Zwei Körper mit eigenen Farben: buildElvenHill ist der Hügel (ROCK Fels, GREEN Waldboden, WALL dunkles, STONE helleres Laub,
 * ROOF Tannen), buildElvenking sind die Hallen darin (ROCK Fels, STONE behauener Stein, ROOF Holz).
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, archBridge, dice, frameAt, jetty, steps } from "./solid_parts.js";
import { Slope, boulder, finer, noiseOf, ribbon, smooth } from "./solid_slope.js";
import { ORTE } from "./orte/index.js";

const WOOD = STUFF.ROOF, DEEP_LEAF = STUFF.WALL, PALE_LEAF = STUFF.STONE, FIR = STUFF.ROOF, WATER_Z = -0.32;
const at = () => ORTE["Elvenking's Halls"].site.at;
const here = ([x, y, z = 0]) => { const [ox, oy] = at(); return [x - ox, y - oy, z]; };

/** Tor in der Felsstirn: Mitte der Schwelle auf der Karte und Blickrichtung, genau zur Brücke. */
const GATE = { at: [4249.75, 922.75], face: Math.PI / 2 + 0.14, wide: 1.0, high: 1.45 };
const BRIDGE = [[4249.12, 926.75], [4249.5, 924.05]]; // vom Elbenpfad über den Fluss vor das Tor
const CELLAR = { at: [4258.25, 927.82], face: 1.77, wide: 0.86, high: 1.0 }; // Wassertor, die Wand steht am Ufer

/**
 * Umriss des Hügels auf der Karte, vom Tor nach Osten herum: [x, y, Höhe des Rands, Breite des Hangs, Steile, wie wild].
 * Im Süden Fels bis ans Wasser, sonst läuft der Hang lang in den Waldboden aus.
 */
const FOOT = [
  [4249.8, 922.6, 2.15, 0.75, 1, 0.25], [4251.9, 923.6, 2.3, 0.9, 1, 1], [4254.0, 925.1, 2.05, 1.0, 1, 1], [4256.2, 926.5, 1.75, 0.9, 1, 0.9], [4258.3, 927.45, 1.5, 0.75, 1, 0.3], [4260.2, 927.4, 1.25, 1.1, 0.8, 0.9],
  [4261.4, 925.8, 1.0, 1.8, 0.35, 0.8], [4261.6, 923.1, 1.1, 2.8, 0.05, 0.7], [4260.6, 920.0, 1.3, 3.2, 0, 0.7], [4258.4, 917.2, 1.5, 3.4, 0, 0.7], [4255.8, 914.6, 1.6, 3.5, 0, 0.7], [4251.8, 914.0, 1.6, 3.4, 0, 0.7],
  [4248.2, 915.0, 1.5, 3.2, 0, 0.7], [4245.8, 916.8, 1.3, 2.4, 0.1, 0.8], [4244.9, 919.2, 1.3, 1.6, 0.5, 0.9], [4245.5, 921.2, 1.7, 1.1, 0.95, 1], [4247.7, 922.0, 2.0, 0.85, 1, 0.8],
];
/** First des Hügels: Linie auf der Karte mit Höhe. Der Gipfel steht über dem Tor zurückgesetzt, nach Osten fällt der Rücken ab. */
const CREST = [[4248.6, 918.9, 2.45], [4250.8, 918.7, 2.95], [4253.2, 919.2, 2.75], [4255.6, 920.6, 2.45], [4257.6, 922.2, 2.0]];

const hills = new Map(); // beide Körper brauchen dasselbe Netz
const hill = (plain) => { if (!hills.has(plain)) hills.set(plain, makeHill(plain)); return hills.get(plain); };
/** Der Hügel als Netz: Reihen vom Fuß zum First. */
function makeHill(plain) {
  const N = plain ? 40 : 92, noise = noiseOf(dice(419)), crest = CREST.map(here), line = Array.from({ length: 41 }, (_, k) => smooth(crest, k / 10));
  return new Slope(Array.from({ length: N }, (_, i) => {
    const [x, y, rim, run, steep, wild] = smooth(FOOT, (i / N) * FOOT.length, true), [fx, fy] = here([x, y]), a = (i / N) * TAU;
    const [cx, cy, cz] = line.reduce((m, p) => (Math.hypot(p[0] - fx, p[1] - fy) < Math.hypot(m[0] - fx, m[1] - fy) ? p : m)), l = Math.hypot(cx - fx, cy - fy), ux = (cx - fx) / l, uy = (cy - fy) / l, n = (f, z) => noise(Math.cos(a) * f + 20, Math.sin(a) * f + 20 + z);
    const rib = (z) => ((0.5 - Math.abs(n(15, z))) * 1.15 + n(6, z * 0.6 + 9) * 0.8) * wild * steep, h = rim * (1 + (n(9, 60) * 0.2 + n(18, 70) * 0.12) * wild * steep), lump = (d) => (n(3.2, d * 0.5) * 0.24 + n(7, d + 30) * 0.12) * wild;
    const put = (d, z, k = 0) => { const q = d + rib(z * 1.4) * 0.42 * k; return [fx + ux * q, fy + uy * q, z]; };
    const soft = (t) => t * t * (3 - 2 * t), z = (t, cliff) => h * (soft(t) + (cliff - soft(t)) * steep);
    const low = -0.06 - 0.3 * steep; // am Wasser reicht der Fels unter die Uferkante
    const face = [put(-0.04 * run, low, 0.6), put(run * 0.12, z(0.16, 0.30), 0.9), put(run * 0.26, z(0.32, 0.56), 1), put(run * 0.55, z(0.58, 0.66), 0.8), put(run * 0.62, z(0.76, 0.97), 0.9), put(run, h * 1.03, 0.5)];
    const back = [0.22, 0.48, 0.76].map((t) => put(run + (l - run) * t, h + (cz - h) * Math.sin(t * Math.PI / 2) + lump(t * 4)));
    return finer([...face, ...back, [cx, cy, cz], [cx + ux * 0.3, cy + uy * 0.3, cz - 0.12]], plain ? 1 : 2);
  }), true);
}
/** Stelle u auf dem Netz über dem Kartenpunkt. */
const nearU = ({ rows }, p) => { const [px, py] = here(p); return rows.reduce((m, r, i) => { const d = Math.hypot(r[2][0] - px, r[2][1] - py); return d < m[0] ? [d, i / rows.length] : m; }, [Infinity, 0])[1]; };

/** Waldboden: Die Flächen teilen sich an jeder Ecke ihre Richtung, sonst sähe man das Netz. */
function meadow(b) {
  const d = b.data, spots = new Map(), key = (o) => `${Math.round(d[o] * 500)},${Math.round(d[o + 1] * 500)},${Math.round(d[o + 2] * 500)}`, each = (f) => { for (let o = 0; o < d.length; o += STRIDE) if (d[o + 10] === STUFF.GREEN) f(o, key(o)); };
  each((o, k) => { const s = spots.get(k) ?? [0, 0, 0]; spots.set(k, s.map((v, i) => v + d[o + 3 + i])); });
  each((o, k) => { const s = spots.get(k), l = Math.hypot(...s) || 1; s.forEach((v, i) => { d[o + 3 + i] = v / l; }); });
}

/** Alte Buche: kurzer, starker Stamm mit Wurzelanläufen, wenige Äste, breite Krone in Lagen. */
function beech(b, [x, y, z], high, rng, plain, leaf) {
  const lean = (rng() - 0.5) * 0.14 * high, turn = rng() * TAU, bole = (r, h) => ring(plain ? 4 : 6, r, z + h, { cx: x + (lean * h) / high, cy: y, flute: h < 0.02 && !plain ? 0.35 : 0 });
  b.loft([bole(high * 0.085, -0.12), bole(high * 0.045, high * 0.12), bole(high * 0.036, high * 0.5)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const puff = (cx, cy, cz, r, flat = 0.78) => { const rot = rng() * 6, n = plain ? 6 : 7, lay = (k, h) => ring(n, 1, cz + h * r * flat, { rot }).map(([a, c, q]) => { const w = r * k * (0.86 + rng() * 0.28); return [cx + a * w, cy + c * w, q]; }); b.loft([lay(0.45, -0.6), lay(1, -0.1), lay(0.74, 0.55), lay(0.1, 0.88)], { stuff: leaf, edge: EDGE.NONE }); };
  puff(x + lean, y, z + high * 0.74, high * 0.33);
  if (plain) return;
  for (let k = 0; k < 3; k++) { const a = turn + k * 2.09 + rng() * 0.5; puff(x + lean + Math.cos(a) * high * 0.27, y + Math.sin(a) * high * 0.27, z + high * (0.5 + rng() * 0.14), high * (0.2 + rng() * 0.06)); }
}
/** Kleiner Baum am Hang: ein Ballen auf einem Stamm. fir: Tanne statt Laub. */
function sapling(b, [x, y, z], high, rng, fir, leaf) {
  const lay = (n, r, h) => ring(n, r, z + h * high, { cx: x, cy: y, rot: rng() * 6 });
  if (fir) { b.loft([lay(5, high * 0.23, 0.12), lay(5, high * 0.13, 0.5), lay(5, 0.01, 1)], { stuff: FIR, edge: EDGE.NONE }); return; }
  b.loft([lay(4, high * 0.05, -0.12), lay(4, high * 0.04, 0.45)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  b.loft([lay(6, high * 0.17, 0.32), lay(6, high * 0.33, 0.55), lay(6, high * 0.24, 0.82), lay(6, high * 0.04, 1)], { stuff: leaf, edge: EDGE.NONE });
}

/** Umriss eines Spitzbogens, von links unten nach rechts unten. */
const pointed = (w, h, n) => { const s = h - w * 0.95, arc = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [-w / 2 * (1 - t ** 1.7), s + (h - s) * Math.sin(t * Math.PI / 2)]; }); return [[-w / 2, 0], ...arc, ...arc.slice(0, -1).reverse().map(([u, z]) => [-u, z]), [w / 2, 0]]; };
/** Fläche aus einem Umriss auf der Wand bei v. */
const plate = (b, put, shape, v, stuff) => { for (let i = 1; i + 1 < shape.length; i++) { const [p, q, r] = [shape[0], shape[i], shape[i + 1]].map(([u, z]) => put(u, v, z)); b.quad(p, q, r, lerp3(p, r, 0.01), stuff, EDGE.NONE); } };

/** Ein Tor im Fels: roher Felsvorsprung, Bogen, tiefe Laibung. rock: Umriss des Vorsprungs [u, z] von links nach rechts, gleich viele Punkte wie arch. */
function portal(b, put, arch, rock, deep, back) {
  for (let i = 0; i + 1 < arch.length; i++) {
    const [p, q, r, s] = [arch[i], arch[i + 1], rock[i + 1], rock[i]];
    b.quad(put(p[0], 0, p[1]), put(q[0], 0, q[1]), put(r[0], 0, r[1]), put(s[0], 0, s[1]), STUFF.ROCK, EDGE.NONE);
    b.quad(put(s[0], 0, s[1]), put(r[0], 0, r[1]), put(r[0] * 1.12, -back, r[1] * 1.02), put(s[0] * 1.12, -back, s[1] * 1.02), STUFF.ROCK, EDGE.NONE);
    b.quad(put(p[0], 0, p[1]), put(q[0], 0, q[1]), put(q[0], -deep, q[1]), put(p[0], -deep, p[1]), STUFF.STONE, EDGE.NONE);
  }
}
/** Säule wie ein gewachsener Stamm: Wurzeln am Fuß, leicht gedreht, oben teilt sie sich in zwei Äste, die den Bogen tragen. */
function trunk(b, put, u, v, high, r, side, plain) {
  const n = plain ? 6 : 8, cut = (k, h, turn = 0, du = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + turn, q = r * k * (i % 2 && !plain ? 0.78 : 1); return put(u + du + Math.cos(a) * q, v + Math.sin(a) * q, h); });
  b.loft([cut(1.9, -0.05), cut(1.15, high * 0.1, 0.15), cut(0.9, high * 0.45, 0.45, -side * 0.02), cut(1.0, high * 0.8, 0.75), cut(1.25, high, 0.9)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(cut(1.25, high, 0.9), STUFF.STONE);
  const bough = (pts, w) => { for (let i = 0; i + 1 < pts.length; i++) { const c = (k, q) => { const [x, z] = pts[k]; return [[-q, -q], [q, -q], [q, q], [-q, q]].map(([p, o]) => put(x + (Math.abs(pts[1][0] - pts[0][0]) > 0.5 ? 0 : p), v + o, z + p * 0.8)); }; b.loft([c(i, w * (1 - i * 0.22)), c(i + 1, w * (0.78 - i * 0.2))], { stuff: STUFF.STONE, edge: EDGE.NONE }); } };
  return bough;
}

/** Das Große Tor: zwei steinerne Flügel im Spitzbogen, je zwei Stämme zu beiden Seiten, Vorplatz bis zur Brücke. */
function greatGate(b, plain) {
  const put = frameAt(here(GATE.at), GATE.face), { wide: w, high: h } = GATE, arch = pointed(w, h, plain ? 4 : 6), n = arch.length;
  const rim = [[-1.5, -0.05], [-1.42, 0.7], [-1.5, 1.35], [-1.2, 1.9], [-0.7, 2.15], [-0.15, 2.32], [0.45, 2.22], [0.95, 2.05], [1.35, 1.6], [1.38, 0.8], [1.52, -0.05]];
  portal(b, put, arch, Array.from({ length: n }, (_, i) => smooth(rim, (i / (n - 1)) * (rim.length - 1) * 0.9999)), 0.16, 1.5);
  plate(b, put, arch, -0.15, STUFF.STONE);
  const slit = plain ? 0.07 : 0.035;
  b.quad(put(-slit, -0.135, 0), put(slit, -0.135, 0), put(slit, -0.135, h * 0.9), put(-slit, -0.135, h * 0.9), STUFF.WINDOW, EDGE.NONE); // Spalt zwischen den Flügeln, abends fällt Licht hindurch
  if (!plain) for (const s of [-1, 1]) { // auf jedem Flügel ein eingetiefter Stamm mit Ästen
    const line = (x0, z0, x1, z1, q) => { const l = Math.hypot(x1 - x0, z1 - z0), ox = (-(z1 - z0) / l) * q, oz = ((x1 - x0) / l) * q; b.quad(put(x0 - ox, -0.138, z0 - oz), put(x0 + ox, -0.138, z0 + oz), put(x1 + ox, -0.138, z1 + oz), put(x1 - ox, -0.138, z1 - oz), STUFF.DARK, EDGE.NONE); };
    line(s * 0.25, 0.1, s * 0.25, 0.95, 0.014); for (const z of [0.4, 0.6, 0.78]) for (const q of [-1, 1]) line(s * 0.25, z, s * 0.25 + q * 0.13, z + 0.17, 0.01);
  }
  for (const s of [-1, 1]) {
    const bough = trunk(b, put, s * (w / 2 + 0.17), 0.1, h * 0.72, 0.13, s, plain);
    bough([[s * (w / 2 + 0.17), h * 0.7], [s * (w / 2 + 0.02), h * 0.95], [s * 0.18, h * 1.13], [-s * 0.03, h * 1.2]], 0.075);
    if (plain) continue;
    const outer = trunk(b, put, s * (w / 2 + 0.56), 0.02, h * 0.86, 0.1, s, plain);
    outer([[s * (w / 2 + 0.56), h * 0.84], [s * (w / 2 + 0.4), h * 1.08], [s * (w / 2 + 0.1), h * 1.25]], 0.055);
    outer([[s * (w / 2 + 0.56), h * 0.84], [s * (w / 2 + 0.72), h * 1.04], [s * (w / 2 + 0.78), h * 1.2]], 0.045);
  }
  // Schwelle und Vorplatz: ausgetretene Platten, zum Rand hin unregelmäßig
  const yard = [[-0.95, -0.25], [-1.0, 0.45], [-0.62, 1.0], [-0.4, 1.42], [0.42, 1.42], [0.7, 0.95], [1.05, 0.5], [0.98, -0.25]].map(([u, v]) => put(u, v, 0.055));
  b.loft([yard.map(([x, y]) => [x, y, -0.1]), yard], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(yard, STUFF.STONE);
}

/** Das Wassertor: niedriger Bogen dicht über dem Bach aus dem Keller, davor das Fallgatter, daneben der Steg mit den Fässern. */
function cellarGate(b, rng, plain) {
  const put = frameAt(here([...CELLAR.at, WATER_Z - 0.12]), CELLAR.face), { wide: w, high: h } = CELLAR, arch = pointed(w, h, plain ? 3 : 5), n = arch.length;
  const rim = [[-1.0, -0.05], [-1.02, 0.65], [-0.8, 1.2], [-0.3, 1.5], [0.25, 1.55], [0.75, 1.3], [1.05, 0.8], [1.0, -0.05]];
  portal(b, put, arch, Array.from({ length: n }, (_, i) => smooth(rim, (i / (n - 1)) * (rim.length - 1) * 0.9999)), 0.4, 1.3);
  plate(b, put, arch, -0.38, STUFF.DARK);
  for (let i = 0; i + 1 < n; i++) { const o = ([u, z]) => [u * 1.24, z * 1.09]; const [p, q, r, s] = [arch[i], arch[i + 1], o(arch[i + 1]), o(arch[i])]; b.quad(put(p[0], 0.03, p[1]), put(q[0], 0.03, q[1]), put(r[0], 0.03, r[1]), put(s[0], 0.03, s[1]), STUFF.STONE, EDGE.NONE); } // Bogensteine
  const bar = (u0, z0, u1, z1, q) => { const c = (u, z, k) => (u0 === u1 ? [put(u - q, -0.1 - q, z), put(u + q, -0.1 - q, z), put(u + q, -0.1 + q, z), put(u - q, -0.1 + q, z)] : [put(u, -0.1 - q, z - q), put(u, -0.1 + q, z - q), put(u, -0.1 + q, z + q), put(u, -0.1 - q, z + q)]); b.loft([c(u0, z0), c(u1, z1)], { stuff: WOOD, edge: EDGE.NONE }); };
  const rise = 0.42; // halb aufgezogen, darunter ist Platz für ein Fass
  for (const u of plain ? [-0.2, 0.2] : [-0.32, -0.16, 0, 0.16, 0.32]) bar(u, rise, u, h * (1 - Math.abs(u) * 0.75), plain ? 0.035 : 0.02);
  if (!plain) for (const z of [0.52, 0.7]) bar(-w / 2, z, w / 2, z, 0.018);
  const [a, e] = [[4258.95, 928.02], [4260.4, 928.33]].map((p) => here([...p, 0.1]));
  jetty(b, a, e, { wide: 0.34, stuff: WOOD, low: -0.55, plain });
  const cask = ([x, y], z, lying) => { const r = 0.085, l = 0.2, rot = 0.22, cut = (k, q) => (lying ? ring(7, r * k, 0).map(([p, o]) => [x + Math.cos(rot) * q - Math.sin(rot) * p, y + Math.sin(rot) * q + Math.cos(rot) * p, z + r + o]) : ring(7, r * k, z + q + l / 2, { cx: x, cy: y })); b.loft([cut(0.8, -l / 2), cut(1.05, 0), cut(0.8, l / 2)], { stuff: WOOD, edge: EDGE.ENDS }).cap(cut(0.8, l / 2), WOOD).cap(cut(0.8, -l / 2), WOOD); };
  const on = (t, side) => { const [x, y] = lerp3(a, e, t); return [x - 0.21 * side, y + 0.98 * side]; };
  for (const [t, s, lying] of plain ? [[0.3, 0, 0], [0.7, 0, 0]] : [[0.18, -0.06, 0], [0.3, 0.05, 0], [0.33, -0.09, 0], [0.55, -0.04, 1], [0.86, 0.02, 0]]) cask(on(t, s), 0.1, lying);
  if (!plain) { cask(here([4258.45, 928.12]), WATER_Z - 0.06, 1); cask(here([4259.9, 928.85]), WATER_Z - 0.06, 1); } // zwei schwimmen schon
}

const share = (slope) => { const [g, c] = [GATE.at, CELLAR.at].map((p) => nearU(slope, p)), span = (c - g + 1) % 1; return { g, c, eastOf: (t) => g + span * t }; };

/** Hügel, Fels und Wald. */
export function buildElvenHill(plain = false) {
  const b = new Solid(), rng = dice(923), slope = hill(plain), patch = noiseOf(dice(77)), N = slope.rows.length, fine = plain ? 1 : 2, { g, c, eastOf } = share(slope);
  slope.draw(b, (j, i, flat) => { const steep = smooth(FOOT, (i / N) * FOOT.length, true)[4]; return j >= 5 * fine || steep < 0.45 || flat + patch(i * 0.2, j * 0.5) * 0.2 > 0.8 ? STUFF.GREEN : STUFF.ROCK; }, 0.5);
  meadow(b);
  for (let k = 0; k < (plain ? 5 : 18); k++) { const u = eastOf(0.14 + rng() * 0.72), p = slope.at(u, 0.05), d = slope.down(u, 0.15), out = 0.05 + rng() * 0.2; boulder(b, [p[0] + d[0] * out, p[1] + d[1] * out, 0], 0.1 + rng() * 0.17, rng); } // Blöcke am Fuß der Felsstirn

  // Wald: große alte Buchen auf der Kuppe, darunter kleinere und Tannen. Gestreut nach der Lage auf der Karte, damit es überall gleich dicht steht
  const spots = [], crest = CREST.map(here), cells = new Map(), cell = (x, y) => Math.floor(x * 2) * 1000 + Math.floor(y * 2);
  slope.rows.forEach((row, i) => row.forEach((p, j) => { if (!j) return; const k = cell(p[0], p[1]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push([p, i / N, j / (row.length - 1)]); }));
  const nearest = (x, y) => { let best = null, d = 0.25; for (const i of [-0.5, 0, 0.5]) for (const j of [-0.5, 0, 0.5]) for (const q of cells.get(cell(x + i, y + j)) ?? []) { const l = (q[0][0] - x) ** 2 + (q[0][1] - y) ** 2; if (l < d) { d = l; best = q; } } return best; };
  const free = (p, r) => spots.every(([x, y, q]) => Math.hypot(p[0] - x, p[1] - y) > (q + r) * 0.8), front = (u) => { const t = ((u - g + 0.13 + 1) % 1); return t < ((c - g + 0.17 + 1) % 1); };
  const plant = (n, where, [h0, h1], gap, make) => { for (let k = 0, tries = 0; k < n && tries < n * 60; tries++) {
    const x = (rng() * 2 - 1) * 9, y = (rng() * 2 - 1) * 8, near = nearest(x, y);
    if (!near) continue;
    const [p, u, v] = near, high = h0 + rng() * (h1 - h0);
    if (!where(u, v, p) || !free(p, high * gap)) continue;
    spots.push([p[0], p[1], high * gap]); make(p, high, k); k++;
  } };
  const far = (p) => Math.min(...crest.map(([x, y]) => Math.hypot(p[0] - x, p[1] - y)));
  const leafOf = (k) => (k % 3 === 1 ? PALE_LEAF : DEEP_LEAF);
  plant(plain ? 18 : 24, (u, v, p) => v > 0.62 && far(p) < 3.2, [1.25, 1.7], 0.36, (p, h, k) => beech(b, p, h, rng, plain, leafOf(k)));
  plant(plain ? 22 : 90, (u, v) => (front(u) ? v > 0.54 : v > 0.04), [0.65, 1.15], 0.3, (p, h, k) => sapling(b, p, h, rng, k % 4 === 0, leafOf(k)));
  // Der Wald steht auch um den Fuß im Norden und Westen, der Uferweg im Osten bleibt frei
  for (let k = 0, tries = 0; k < (plain ? 10 : 34) && tries < 3000; tries++) {
    const a = TAU * (0.44 + rng() * 0.38), q = 5.5 + rng() * 4, p = [Math.cos(a) * q, Math.sin(a) * q, 0], high = 0.8 + rng() * 0.5, [ox, oy] = at(), bank = 918.4 + (p[0] + ox - 4233.4) * 0.41;
    if (p[1] + oy > bank - 1.3 || !free(p, high * 0.34) || nearest(p[0], p[1])) continue;
    spots.push([p[0], p[1], high * 0.34]); sapling(b, p, high, rng, k % 3 === 0, leafOf(k)); k++;
  }
  // Gebüsch und Efeu brechen die Kante der Felsstirn
  if (!plain) for (let k = 0; k < 26; k++) { const u = eastOf(-0.42 + rng() * 1.36), p = slope.at(u, 0.44 + rng() * 0.1), r = 0.1 + rng() * 0.13, lay = (w, h) => ring(5, r * w, p[2] + h * r, { cx: p[0], cy: p[1], rot: rng() * 6 }); b.loft([lay(0.9, -0.6), lay(1.15, 0.3), lay(0.1, 1)], { stuff: leafOf(k), edge: EDGE.NONE }); }
  return b;
}

/** Tor, Brücke, Austritte im Fels und das Wassertor. */
export function buildElvenking(plain = false) {
  const b = new Solid(), slope = hill(plain), { g, eastOf } = share(slope);
  greatGate(b, plain);
  cellarGate(b, dice(12), plain);
  { const [p, q] = BRIDGE.map(here), a = Math.atan2(p[1] - q[1], p[0] - q[0]); b.box([p[0], p[1], -0.2], a, 0.7, 0.34, 0.285, { stuff: STUFF.STONE, edge: EDGE.NONE }); } // Schwelle am Ende des Elbenpfads
  archBridge(b, here(BRIDGE[0]), here(BRIDGE[1]), { wide: 0.56, arches: 1, rise: 0.2, high: 0.08, water: -0.5, rail: 0.1, pier: 0.2, road: STUFF.STONE, plain });

  // Austritte im Fels: schmale Terrassen mit Brüstung, Treppen und Fenster dahinter
  const ledge = (u0, u1, v, wide) => { const n = plain ? 4 : 9, pts = Array.from({ length: n + 1 }, (_, i) => { const u = u0 + ((u1 - u0) * i) / n, p = slope.at(u, v), d = slope.down(u, v); return [p[0] + d[0] * wide * 0.35, p[1] + d[1] * wide * 0.35, 0, d]; }), z = Math.max(...pts.map((_, i) => slope.at(u0 + ((u1 - u0) * i) / n, v)[2])); const line = pts.map(([x, y]) => [x, y, z]); ribbon(b, line, wide, { stuff: STUFF.STONE, skirt: 0.34 }); if (!plain) ribbon(b, pts.map(([x, y, , d]) => [x + d[0] * wide * 0.46, y + d[1] * wide * 0.46, z + 0.12]), 0.05, { stuff: STUFF.STONE, skirt: 0.12 }); return line; };
  const light = (u, v, wide, high, z) => { const p = slope.at(u, v), d = slope.down(u, v), put = frameAt([p[0] + d[0] * 0.07, p[1] + d[1] * 0.07, z ?? p[2]], Math.atan2(d[1], d[0])), s = pointed(wide, high, 3); // Fenster im Gewände
    if (!plain) { const o = pointed(wide * 1.9, high * 1.22, 3); b.loft([o.map(([x, q]) => put(x, -0.4, q - 0.03)), o.map(([x, q]) => put(x, 0, q - 0.03))], { stuff: STUFF.STONE, edge: EDGE.NONE }); plate(b, put, o.map(([x, q]) => [x, q - 0.03]), 0, STUFF.STONE); }
    plate(b, put, s, 0.012, STUFF.WINDOW); };
  const east = ledge(eastOf(0.2), eastOf(0.42), 0.3, 0.36), west = ledge(g - 0.115, g - 0.05, 0.3, 0.34);
  for (const t of plain ? [0.31] : [0.25, 0.31, 0.37]) light(eastOf(t), 0.33, 0.13, 0.32, east[0][2]);
  for (const u of plain ? [-0.08] : [-0.1, -0.07]) light(g + u, 0.33, 0.13, 0.32, west[0][2]);
  if (!plain) {
    for (const [t, v] of [[0.55, 0.22], [0.62, 0.3], [0.7, 0.2]]) light(eastOf(t), v, 0.09, 0.28);
    const top = east[0], put = frameAt(here(GATE.at), GATE.face), foot = put(-1.25, 0.55, 0.02); // Treppe vom Vorplatz hinauf
    steps(b, foot, [top[0], top[1], top[2]], 0.3, { n: 11 });
  }

  return b;
}
