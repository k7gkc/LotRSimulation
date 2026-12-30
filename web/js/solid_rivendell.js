/**
 * Bruchtal als Körper (solid_rivendell.js): das Letzte Heimelige Haus auf seiner Felsterrasse zwischen den beiden Armen des
 * Bruinen und, als zweiter Körper mit eigenen Farben, das Tal darum: Felswände mit Wasserfällen, der Pfad in Kehren, die
 * schmale Brücke ohne Geländer, Kiefern oben, Buchen und Eichen unten. Maße in Daten-Pixeln, die Felsfüße folgen dem Fluss.
 *
 * Stoffe im Haus: ROCK Fels, STONE Putz und heller Stein, ROOF Schindeln, GREEN Rasen, WALL Laub.
 * Stoffe im Tal: ROCK Fels, Pfad und Brücke, STONE Kiefern, ROOF Wasser, GREEN bewachsener Hang, WALL Laub.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { Slope, boulder, cliffWall, finer, noiseOf, ribbon, smooth } from "./solid_slope.js";
import { SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { at: AT, valley: VALLEY } = SITES.Rivendell;
const from = ([ox, oy]) => ([x, y]) => [x - ox, y - oy];
const WATER = STUFF.ROOF, LEAVES = STUFF.WALL, NEEDLES = STUFF.STONE, TRACK = STUFF.ROCK;

/** Busch wie in solid_harbour.js, hier auf jeder Höhe. */
function shrub(b, [cx, cy, z], r, rng) {
  const at = (k, h) => ring(7, r * k * (0.9 + rng() * 0.2), z + h * r, { cx, cy, rot: rng() });
  b.loft([at(0.7, -0.2), at(1, 0.6), at(0.65, 1.2), at(0.05, 1.45)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
}

/** Band auf einem Hang: line sind Stellen [u, v]. Außen trägt eine niedrige Mauer den Pfad, innen ist er in den Fels geschnitten. */
function terracePath(b, slope, line, wide, { stuff = TRACK, lift = 0.09, plain = false } = {}) {
  const pts = [];
  for (let i = 1; i < line.length; i++) { const n = plain ? 6 : 16; for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push([line[i - 1][0] + ((line[i][0] - line[i - 1][0]) * k) / n, line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * k) / n]); }
  const mid = pts.map(([u, v]) => { const p = slope.at(u, v), d = slope.down(u, v); return [p[0] + d[0] * wide * 0.4, p[1] + d[1] * wide * 0.4, p[2] + lift]; });
  ribbon(b, mid, wide, { stuff, skirt: 0.55 });
  return mid;
}

/**
 * Fall über einen Hang: ein zusammenhängender Schleier, der dem Fels an der Stelle u folgt, oben als schmaler Bach über die Kante geht,
 * sich nach unten auffächert und in Gischt endet. Daneben ein, zwei dünne Adern. from, to: v von oben nach unten.
 */
function cascade(b, slope, u, [v0, v1], wide, rng, plain) {
  const n = plain ? 10 : 26, raw = Array.from({ length: n + 1 }, (_, i) => { const v = v0 + ((v1 - v0) * i) / n; return { p: slope.at(u, v), d: slope.down(u, Math.max(0.08, Math.min(0.5, v))) }; });
  for (let i = 1; i <= n; i++) if (raw[i].p[2] > raw[i - 1].p[2] - 0.01) raw[i].p[2] = raw[i - 1].p[2] - 0.01; // Wasser läuft nie bergauf
  const reach = plain ? 1 : 2, pts = raw.map((q, i) => { // geglättet: Der Schleier hängt vor den Kanten, statt jede mitzumachen
    let m = [0, 0, 0], e = [0, 0], k = 0;
    for (let j = Math.max(0, i - reach); j <= Math.min(n, i + reach); j++, k++) { m = m.map((v, c) => v + raw[j].p[c]); e = e.map((v, c) => v + raw[j].d[c]); }
    const l = Math.hypot(...e) || 1, d = [e[0] / l, e[1] / l], out = 0.17 + 0.14 * Math.sin((i / n) * Math.PI);
    return { p: [m[0] / k + d[0] * out, m[1] / k + d[1] * out, (i === 0 || i === n ? q.p[2] : m[2] / k) + 0.06], d };
  });
  const phase = rng() * 6, put = (i, side, w, off, lift) => { const { p, d } = pts[i], r = side * w + off; return [p[0] - d[1] * r + d[0] * lift, p[1] + d[0] * r + d[1] * lift, p[2] + lift * 0.4]; };
  const veil = (w, off, lift, a, z) => { for (let i = a; i < z; i++) {
    const at = (k) => { const t = (k - a) / (z - a), ragged = 1 + 0.16 * Math.sin(k * 1.7 + phase) + 0.1 * Math.sin(k * 3.1 + off * 9); return [w(t) * ragged, off + Math.sin(t * 5 + phase) * wide * 0.16]; }, [w0, o0] = at(i), [w1, o1] = at(i + 1), first = b.data.length;
    b.quad(put(i, -1, w0, o0, lift), put(i, 1, w0, o0, lift), put(i + 1, 1, w1, o1, lift), put(i + 1, -1, w1, o1, lift), STUFF.FALL, EDGE.NONE);
    if (b.data.length > first) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(([x, y], c) => { b.data[first + c * STRIDE + 6] = off * 2 + x * (0.5 + wide); b.data[first + c * STRIDE + 7] = (i + y) / n; });
  } };
  veil((t) => wide * (0.34 + 0.5 * t ** 0.8 + 0.5 * t ** 5), 0, 0, 0, n);
  if (!plain) { veil((t) => wide * 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)) + 0.02, wide * 1.15, -0.03, Math.round(n * 0.3), n); veil((t) => wide * 0.12 * Math.sin(Math.PI * Math.min(1, t + 0.1)) + 0.02, -wide * 0.95, -0.03, Math.round(n * 0.12), Math.round(n * 0.72)); }
  const foot = pts[n].p; // Gischt und nasse Blöcke am Fuß
  const spray = Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * TAU, r = wide * (k % 2 ? 1.5 : 0.95) * (0.8 + rng() * 0.4); return [foot[0] + pts[n].d[0] * wide * 0.4 + Math.cos(a) * r, foot[1] + pts[n].d[1] * wide * 0.4 + Math.sin(a) * r * 0.8, Math.max(0.06, foot[2])]; });
  b.cap(spray, WATER);
  if (!plain) for (let k = 0; k < 7; k++) { const a = rng() * TAU; boulder(b, [foot[0] + Math.cos(a) * wide * 2.0, foot[1] + Math.sin(a) * wide * 1.7, Math.max(0, foot[2] - 0.1)], 0.12 + rng() * 0.14, rng); }
}

/** Laubbaum: Stamm und eine unregelmäßige Krone aus Ballen. */
function broadleaf(b, [x, y, z], high, rng, plain, stuff = LEAVES) {
  const lean = (rng() - 0.5) * 0.12 * high, trunk = (r, h) => ring(5, r, z + h, { cx: x + (lean * h) / high, cy: y });
  b.loft([trunk(high * 0.05, -0.15), trunk(high * 0.03, high * 0.5)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const puff = (cx, cy, cz, r) => { const rot = rng() * 6, at = (k, h) => ring(plain ? 6 : 7, 1, cz + h * r, { rot }).map(([a, c, q]) => { const w = r * k * (0.88 + rng() * 0.24); return [cx + a * w, cy + c * w, q]; }); b.loft([at(0.35, -0.72), at(0.92, -0.3), at(1, 0.15), at(0.68, 0.62), at(0.08, 0.86)], { stuff, edge: EDGE.NONE }); };
  const r = high * 0.32;
  puff(x + lean, y, z + high * 0.68, r);
  if (plain) return;
  const a = rng() * TAU;
  for (const k of [0, 1, 2]) puff(x + lean + Math.cos(a + k * 2.1) * r * 0.72, y + Math.sin(a + k * 2.1) * r * 0.72, z + high * (0.5 + rng() * 0.12), r * (0.6 + rng() * 0.15));
}

/** Kiefer: hoher Stamm, darüber drei oder vier Schirme aus Zweigen. */
function pine(b, [x, y, z], high, rng, plain) {
  const trunk = (r, h) => ring(4, r, z + h, { cx: x, cy: y });
  b.loft([trunk(high * 0.035, -0.2), trunk(high * 0.015, high * 0.9)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const n = plain ? 2 : 4;
  for (let k = 0; k < n; k++) {
    const t = k / n, low = high * (0.24 + 0.68 * t), r = high * 0.2 * (1 - t * 0.72) * (0.9 + rng() * 0.2), rot = rng() * 6, tall = high * (plain ? 0.44 : 0.29);
    const skirt = ring(7, 1, z + low, { rot }).map(([a, c, q]) => { const w = r * (0.8 + rng() * 0.4); return [x + a * w, y + c * w, q - rng() * high * 0.03]; });
    b.loft([skirt, ring(7, r * 0.42, z + low + tall * 0.5, { cx: x, cy: y, rot }), ring(7, 0.012, z + Math.min(high, low + tall), { cx: x, cy: y, rot })], { stuff: NEEDLES, edge: EDGE.NONE });
  }
}

// ---------------------------------------------------------------------------------------------- Haus

/** Rahmen eines Baukörpers: Mitte, Richtung der Länge. put(u längs, v quer, z). */
const frameOf = ([cx, cy, cz], turn) => { const c = Math.cos(turn), s = Math.sin(turn); return (u, v, z = 0) => [cx + c * u - s * v, cy + s * u + c * v, cz + z]; };

/** Schlanker Spitzbogen als Fläche: Tür, Fenster oder Nische. at(u, h) liegt auf der Wand. */
function lancet(b, at, u, z, wide, high, stuff) {
  const w = wide / 2, s = high * 0.62;
  b.quad(at(u - w, z), at(u + w, z), at(u + w, z + s), at(u - w, z + s), stuff, EDGE.NONE).quad(at(u - w, z + s), at(u + w, z + s), at(u + w * 0.55, z + s + (high - s) * 0.62), at(u - w * 0.55, z + s + (high - s) * 0.62), stuff, EDGE.NONE);
  b.quad(at(u - w * 0.55, z + s + (high - s) * 0.62), at(u + w * 0.55, z + s + (high - s) * 0.62), at(u + 0.002, z + high), at(u - 0.002, z + high), stuff, EDGE.NONE);
}

/** Geschwungenes Walmdach: unten flach und weit überstehend, oben steil. Die Ecken der Traufe und der First laufen leicht nach oben aus. */
function sweptRoof(b, at, long, wide, z, rise, { over = 0.24, hip = 0.55, plain = false } = {}) {
  const L = long / 2, W = wide / 2, level = (l, w, h, up) => [[-l, -w, up], [-l * 0.5, -w, 0], [l * 0.5, -w, 0], [l, -w, up], [l, 0, 0], [l, w, up], [l * 0.5, w, 0], [-l * 0.5, w, 0], [-l, w, up], [-l, 0, 0]].map(([u, v, e]) => at(u, v, z + h + e));
  const eave = level(L + over, W + over, -0.05, 0.06), rings = [eave, level(L + over * 0.2, W * 0.76, rise * 0.24, 0.02), level(L - W * hip * 0.55, W * 0.38, rise * 0.62, 0), level(L - W * hip, 0.012, rise, 0.05)];
  b.loft(rings, { stuff: STUFF.ROOF, edge: EDGE.NONE });
  b.loft([level(L - 0.02, W - 0.02, -0.02, 0), eave], { stuff: STUFF.DARK, edge: EDGE.NONE }); // Schatten unter der Traufe
  if (plain) return;
  const r = L - W * hip;
  b.beam(at(-r, 0, z + rise + 0.02), at(r, 0, z + rise + 0.02), 0.05, 0.05, STUFF.STONE); // heller First
  for (const s of [-1, 1]) b.beam(at(s * r, 0, z + rise + 0.03), at(s * (r + 0.13), 0, z + rise + 0.16), 0.04, 0.04, STUFF.STONE);
}

/** Flügel des Hauses: Sockel, Wände mit Spitzbogenfenstern, geschwungenes Dach. bays: Fenster je Längsseite. */
function wing(b, mid, turn, long, wide, high, rise, { bays = 5, ends = 2, plain, hip } = {}) {
  const at = frameOf(mid, turn), L = long / 2, W = wide / 2, box = (l, w, z) => [at(-l, -w, z), at(l, -w, z), at(l, w, z), at(-l, w, z)];
  b.loft([box(L + 0.07, W + 0.07, -0.5), box(L + 0.07, W + 0.07, 0.1)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).loft([box(L, W, 0.1), box(L, W, high)], { stuff: STUFF.STONE, edge: EDGE.SIDES });
  for (const s of [-1, 1]) {
    const face = (u, z) => at(u, s * (W + 0.012), z), end = (u, z) => at(s * (L + 0.012), u, z);
    for (let i = 0; i < bays; i++) { const u = ((i + 0.5) / bays - 0.5) * long; lancet(b, face, u, 0.24, Math.min(0.24, (long / bays) * 0.42), high * 0.62, STUFF.WINDOW); if (i && !plain) b.quad(face(u - long / bays / 2 - 0.03, 0.1), face(u - long / bays / 2 + 0.03, 0.1), face(u - long / bays / 2 + 0.03, high - 0.05), face(u - long / bays / 2 - 0.03, high - 0.05), STUFF.STONE, EDGE.SIDES); }
    for (let i = 0; i < ends; i++) lancet(b, end, ((i + 0.5) / ends - 0.5) * wide * 0.9, 0.24, Math.min(0.22, (wide / ends) * 0.42), high * 0.62, STUFF.WINDOW);
  }
  sweptRoof(b, at, long, wide, high, rise, { plain, hip });
  return at;
}

/** Säulengang von a nach e mit Spitzbögen. floor: Höhe des Bodens, high: Kämpfer. */
function colonnade(b, a, e, n, floor, high, { plain, wide = 0.055 } = {}) {
  const at = (t, z) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, floor + z];
  for (let i = 0; i <= n; i++) {
    const [cx, cy] = at(i / n, 0), pole = (r, z) => ring(plain ? 4 : 6, r, floor + z, { cx, cy });
    b.loft([pole(wide * 1.5, -0.05), pole(wide, 0.06), pole(wide * 0.8, high * 0.86), pole(wide * 1.6, high)], { stuff: STUFF.STONE, edge: EDGE.NONE });
    if (i === n || plain) continue;
    const arc = [[0, 0], [0.18, 0.14], [0.5, 0.24], [0.82, 0.14], [1, 0]].map(([t, z]) => at((i + t) / n, high + z - 0.03));
    for (let k = 1; k < arc.length; k++) b.beam(arc[k - 1], arc[k], 0.06, 0.05, STUFF.STONE);
  }
  b.beam(at(0, high + 0.2), at(1, high + 0.2), 0.1, 0.07, STUFF.STONE);
}

/** Runder Turm mit offener Laube unter dem Dach. open: Höhe der Laube, 0 für keine. */
function turret(b, [x, y, z], r, high, rise, { open = 0, plain, n = 10 } = {}) {
  const at = (q, h) => ring(n, q, z + h, { cx: x, cy: y }), T = high + open;
  b.loft([at(r * 1.12, -0.5), at(r * 1.0, 0.12), at(r, 0.16), at(r * 0.94, high), at(r * 1.2, high + 0.1), at(r * 1.2, high + 0.16)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(at(r * 1.2, high + 0.16), STUFF.STONE);
  const on = (a, h) => (u, q) => [x + Math.cos(a) * r * 1.01 - Math.sin(a) * u, y + Math.sin(a) * r * 1.01 + Math.cos(a) * u, z + h + q];
  for (let k = 0; k < 4; k++) for (const h of high > 2 ? [0.5, high * 0.45, high * 0.72] : [high * 0.4]) lancet(b, on((k / 4) * TAU + h * 0.4, h), 0, 0, r * 0.36, 0.42, STUFF.WINDOW);
  if (open) {
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, p = (q, h) => ring(5, q, z + high + h, { cx: x + Math.cos(a) * r * 0.92, cy: y + Math.sin(a) * r * 0.92 }); b.loft([p(0.06, 0.12), p(0.045, open)], { stuff: STUFF.STONE, edge: EDGE.NONE }); }
    b.loft([at(r * 0.42, high + open * 0.42), at(r * 0.34, high + open * 0.62), at(r * 0.12, high + open * 0.9)], { stuff: STUFF.DARK, edge: EDGE.NONE }); // die Glocke
  }
  b.loft([at(r * 1.42, T - 0.04), at(r * 0.92, T + rise * 0.2), at(r * 0.46, T + rise * 0.52), at(r * 0.16, T + rise * 0.82), at(0.012, T + rise)], { stuff: STUFF.ROOF, edge: EDGE.NONE }).loft([at(r * 0.9, T - 0.02), at(r * 1.42, T - 0.04)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  if (!plain) b.loft([ring(4, 0.025, z + T + rise - 0.05, { cx: x, cy: y }), ring(4, 0.006, z + T + rise + 0.3, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE });
}

/** Umriss der Felsterrasse auf der Karte: [x, y, Höhe des Rands, Breite des Hangs, wie wild der Fels ist]. Im Osten läuft sie flach in die Talwiese aus. */
const ISLE = [[3650.3, 1062.4, 2.4, 1.3, 0.6], [3649.9, 1059.8, 3.1, 1.3], [3650.9, 1057.4, 3.6, 1.3], [3653.0, 1055.1, 3.7, 1.4], [3655.6, 1053.4, 3.5, 1.4], [3658.6, 1052.5, 3.1, 1.6], [3661.4, 1053.3, 2.8, 2.4], [3663.0, 1055.6, 2.4, 3.6], [3663.3, 1058.4, 2.2, 4.6], [3662.6, 1061.3, 2.2, 3.8], [3660.6, 1063.8, 2.35, 2.2], [3657.6, 1065.2, 2.45, 1.4], [3654.4, 1065.2, 2.35, 1.6, 0.5], [3651.4, 1064.4, 2.3, 2.0, 0.2]];
export const BRIDGE = { x: 3650.6, y0: 1069.7, y1: 1066.6 }; // Brücke über den südlichen Arm
const UP = 3.0, LOW = 2.3; // Boden des Hauses, Boden der Gärten

/** Der Fels unter dem Haus: Fuß, Absatz, Kante, dann Rasen bis an die Mauer der oberen Terrasse. origin: Nullpunkt des Körpers. */
function isle(origin) {
  const N = 132, noise = noiseOf(mulberry32(872)), here = from(origin), [mx, my] = here(AT), shape = ISLE.map(([x, y, h, run, wild = 1]) => [x, y, h, run, wild]);
  return new Slope(Array.from({ length: N }, (_, i) => {
    const [x, y, h, wide, wild] = smooth(shape, (i / N) * ISLE.length, true), run = wide * (1 + noise(i * 0.31, 3) * 0.16), [px, py] = here([x, y]), l = Math.hypot(px - mx, py - my), [ux, uy] = [(px - mx) / l, (py - my) / l], a = (i / N) * TAU, steep = Math.max(0, Math.min(1, (3.4 - run) / 2));
    const bump = (z) => (noise(Math.cos(a) * 4 + 20, Math.sin(a) * 4 + 20 + z * 0.5) * 0.7 + (0.5 - Math.abs(noise(Math.cos(a) * 9 + 40, Math.sin(a) * 9 + 40 + z * 0.6))) * 0.7) * (0.25 + 0.75 * steep) * wild;
    const out = (d, z, k) => { const q = l + d + bump(z) * k; return [mx + ux * q, my + uy * q, z]; };
    const soft = (t) => h * t * t * (3 - 2 * t), at = (t, cliff) => soft(t) + (cliff * h - soft(t)) * steep; // im Osten ein weicher Hang, sonst Fels
    return finer([out(run, -0.2, 0.8), out(run * 0.72, at(0.28, 0.36), 1), out(run * 0.46, at(0.54, 0.54), 1), out(run * 0.24, at(0.76, 0.8), 0.9), out(0, h, 0.7), out(-0.5, h + 0.02, 0.3), out(-1.3, h * 0.35 + LOW * 0.65, 0)], 2);
  }), true);
}
/** Stelle u auf dem Fels, die dem Kartenpunkt am nächsten liegt. */
const nearU = ({ rows }, [px, py]) => rows.reduce((m, r, i) => { const d = Math.hypot(r[2][0] - px, r[2][1] - py); return d < m[0] ? [d, i / rows.length] : m; }, [Infinity, 0])[1];

export function buildRivendell(plain = false) {
  const b = new Solid(), rng = mulberry32(2509), tuft = noiseOf(mulberry32(37)), cliff = isle(AT).draw(b, (j, i, flat) => (j > 7 || flat + tuft(i * 0.16, j * 0.4) * 0.16 > 0.74 ? STUFF.GREEN : STUFF.ROCK), 1.4), { rows } = cliff, N = rows.length;
  const inner = rows.map((r) => r.at(-1)); // Gartenboden
  for (let i = 0; i < N; i++) { const p = inner[i], q = inner[(i + 1) % N], k = 0.55; b.quad(p, q, [q[0] * k, q[1] * k, LOW], [p[0] * k, p[1] * k, LOW], STUFF.GREEN, EDGE.NONE); }

  // Obere Terrasse mit Stützmauer und Brüstung, zwei Treppen in die Gärten
  const deck = [[-3.9, -1.6], [-3.3, -3.6], [-1.2, -4.5], [1.4, -4.7], [3.2, -4.1], [3.6, -2.6], [3.1, -1.0], [3.1, 1.0], [3.9, 1.7], [3.9, 3.2], [2.2, 3.8], [-1.0, 3.7], [-3.0, 2.9], [-3.9, 1.0]], lift = (k, z) => deck.map(([x, y]) => [x * k, y * k, z]);
  b.loft([lift(1.03, LOW - 0.6), lift(1, UP)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).cap(lift(1, UP), STUFF.GREEN);
  if (!plain) b.loft([lift(1, UP), lift(1, UP + 0.13), lift(0.98, UP + 0.13), lift(0.98, UP)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  const stairs = ([x, y], [dx, dy], wide) => { const n = plain ? 3 : 6; for (let i = 0; i < n; i++) b.box([x + dx * (0.1 + i * 0.16), y + dy * (0.1 + i * 0.16), LOW - 0.2], Math.atan2(dy, dx), wide, 0.17, 0.2 + (UP - LOW) * (1 - (i + 0.5) / n) + 0.04, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }); };
  stairs([3.08, 0], [1, 0], 1.0); stairs([-1.6, 3.6], [0, 1], 0.8);

  // Das Haus: große Halle von Norden nach Süden, Halle des Feuers nach Westen, zwei Flügel um den Hof im Osten
  wing(b, [-0.2, -0.5, UP], Math.PI / 2, 5.0, 1.5, 1.2, 0.95, { bays: 7, plain });
  wing(b, [-2.05, -0.3, UP], 0.06, 2.9, 1.35, 0.95, 0.8, { bays: 4, plain });
  wing(b, [1.3, 2.35, UP], -0.05, 3.4, 1.25, 0.9, 0.72, { bays: 5, plain });
  wing(b, [1.45, -3.3, UP], 0.12, 2.7, 1.2, 0.85, 0.7, { bays: 4, plain });
  wing(b, [-1.9, 2.0, UP], 0.5, 1.9, 1.1, 0.75, 0.62, { bays: 3, plain });
  turret(b, [-1.05, -2.35, UP], 0.4, 2.35, 0.95, { open: 0.55, plain }); // Glockenturm
  turret(b, [-0.55, 2.65, UP], 0.42, 1.45, 0.75, { plain });
  // Veranda nach Osten: Säulengang vor der Halle, das Pultdach lehnt an der Wand
  const porch = 1.32;
  colonnade(b, [porch, -2.5], [porch, 1.6], 8, UP, 0.62, { plain });
  for (const [z, stuff] of [[0, STUFF.DARK], [0.04, STUFF.ROOF]]) b.quad([porch + 0.2, -2.62, UP + 0.84 + z], [porch + 0.2, 1.72, UP + 0.84 + z], [0.5, 1.72, UP + 1.16 + z], [0.5, -2.62, UP + 1.16 + z], stuff, EDGE.NONE);
  // Laubengang im Süden über dem Fluss
  colonnade(b, [-0.2, 3.55], [3.5, 3.05], 7, UP, 0.5, { plain, wide: 0.045 });
  b.quad([-0.2, 3.7, UP + 0.72], [3.55, 3.2, UP + 0.72], [3.1, 2.85, UP + 0.95], [-0.3, 3.05, UP + 0.95], STUFF.ROOF, EDGE.NONE);

  // Ratsrund auf der Ostterrasse: Säulenkranz ohne Dach, Sitze, in der Mitte der Stein
  const [rx, ry] = COUNCIL, round = (r, z) => ring(20, r, z, { cx: rx, cy: ry });
  b.loft([round(1.2, LOW - 0.6), round(1.16, LOW + 0.1)], { stuff: STUFF.STONE, edge: EDGE.ENDS }).cap(round(1.16, LOW + 0.1), STUFF.STONE);
  for (let k = 0; k < 9; k++) {
    const a = 0.0 + ((k - 4) / 9) * TAU * 0.86, [x, y] = [rx + Math.cos(a) * 1.0, ry + Math.sin(a) * 1.0], p = (r, z) => ring(5, r, LOW + 0.1 + z, { cx: x, cy: y });
    b.loft([p(0.07, 0), p(0.045, 0.08), p(0.035, 0.62), p(0.07, 0.7)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(p(0.07, 0.7), STUFF.STONE);
    if (k) { const o = ((k - 5) / 9) * TAU * 0.86; b.beam([rx + Math.cos(o) * 1.0, ry + Math.sin(o) * 1.0, LOW + 0.8], [x, y, LOW + 0.8], 0.08, 0.06, STUFF.STONE); }
    if (!plain) b.box([rx + Math.cos(a) * 0.68, ry + Math.sin(a) * 0.68, LOW + 0.1], a, 0.17, 0.12, 0.13, { stuff: STUFF.STONE, edge: EDGE.NONE });
  }
  b.box([rx, ry, LOW + 0.1], 0.4, 0.26, 0.26, 0.2, { stuff: STUFF.STONE });

  // Laternen, wo der Bach aus dem Garten über die Südkante fällt
  for (const [dx, dy] of LANTERNS) {
    const p = (r, z) => ring(5, r, LOW + z, { cx: dx, cy: dy });
    b.loft([p(0.05, -0.2), p(0.025, 0.62)], { stuff: STUFF.STONE, edge: EDGE.NONE }).loft([p(0.03, 0.62), p(0.08, 0.7), p(0.07, 0.84)], { stuff: STUFF.WINDOW, edge: EDGE.NONE }).loft([p(0.11, 0.84), p(0.01, 0.98)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  }

  // Bäume: Laub um das Haus, hinter ihm zum Fluss hin dichter
  const grove = [[-4.9, -0.4, 1.7], [-4.7, 1.6, 1.5], [-4.3, -2.6, 1.9], [-3.4, -4.5, 1.8], [-1.9, -5.3, 1.6], [0.2, -5.7, 1.5], [2.4, -5.8, 1.6], [4.3, -4.9, 1.5], [5.6, -3.2, 1.3], [-4.0, 3.2, 1.3], [5.7, 3.1, 1.4], [4.6, 4.3, 1.2], [2.3, 4.75, 1.0]];
  for (const [x, y, h] of grove) { const r = Math.hypot(x, y); broadleaf(b, [x, y, r > 5 ? LOW + 0.1 : LOW], h * (0.9 + rng() * 0.2), rng, plain); }
  if (!plain) for (const [x, y] of [[3.6, -2.0], [4.4, -2.7], [4.9, 2.2], [3.9, 4.0], [0.6, 4.4], [1.4, 4.5], [-0.6, 4.3], [-3.0, 3.7], [-3.7, 2.4], [5.6, -1.0], [-5.0, 0.6], [3.4, -4.9], [-0.9, -5.0]]) shrub(b, [x, y, LOW], 0.13 + rng() * 0.09, rng);
  return b;
}
const COUNCIL = [4.6, 0.55], LANTERNS = [[-3.2, 4.6], [-1.75, 4.95]];

// ---------------------------------------------------------------------------------------------- Tal

/** Nord- und Westseite: vom Ausgang des Tals am Wasser entlang bis zur Schlucht im Osten. Der Rücken liegt im Gelände. */
const NORTH = [
  { foot: [3633.8, 1064.6], edge: [3633.2, 1063.6], back: [3631.4, 1061.8], h: 0.1 },
  { foot: [3638.4, 1063.8], edge: [3636.4, 1061.2], back: [3633.0, 1057.8], h: 1.7 },
  { foot: [3642.8, 1061.4], edge: [3639.8, 1058.0], back: [3634.8, 1052.8], h: 3.5 },
  { foot: [3645.7, 1057.2], edge: [3642.6, 1053.4], back: [3638.2, 1046.4], h: 4.8, low: 0.6 },
  { foot: [3649.0, 1053.5], edge: [3646.4, 1049.4], back: [3644.2, 1042.0], h: 5.8, low: 3.0 },
  { foot: [3653.3, 1050.6], edge: [3651.4, 1046.4], back: [3650.4, 1039.6], h: 6.3, low: 1.6 },
  { foot: [3657.7, 1048.6], edge: [3656.8, 1044.4], back: [3656.6, 1038.4], h: 6.5, low: 6.0 },
  { foot: [3662.4, 1047.7], edge: [3662.0, 1043.9], back: [3662.0, 1038.8], h: 5.4, low: 7.0 },
  { foot: [3666.8, 1047.6], edge: [3666.6, 1045.0], back: [3666.6, 1040.6], h: 2.8, low: 4.4 },
  { foot: [3671.0, 1047.3], edge: [3671.0, 1046.0], back: [3671.0, 1044.0], h: 0.8, low: 2.0 },
];
const FALLS = [[3650.2, 0.66], [3659.4, 0.52]]; // Wasserfälle der Nordwand: x am Fuß, Breite
/** Südseite: ein Felsrücken, der von Osten aus den Bergen kommt und nach Westen ausläuft. Hier liegt der Rand, über den man kommt. */
const SOUTH = [
  { foot: [3634.6, 1070.8], edge: [3634.8, 1071.4], back: [3635.2, 1072.6], h: 0.1 },
  { foot: [3638.8, 1068.6], edge: [3639.0, 1071.6], back: [3639.2, 1074.6], h: 1.2 },
  { foot: [3643.2, 1068.6], edge: [3643.0, 1072.8], back: [3642.8, 1077.4], h: 2.2, wild: 0.4 },
  { foot: [3647.2, 1069.4], edge: [3647.2, 1073.8], back: [3647.0, 1078.8], h: 2.7, wild: 0.25 },
  { foot: [3651.4, 1069.6], edge: [3651.6, 1074.2], back: [3652.0, 1079.8], h: 3.1, wild: 0.25 },
  { foot: [3655.6, 1069.6], edge: [3656.0, 1074.2], back: [3656.8, 1079.6], h: 3.6, low: 0.8, wild: 0.7 },
  { foot: [3659.8, 1069.5], edge: [3660.6, 1073.6], back: [3662.0, 1078.2], h: 3.5, low: 1.6 },
  { foot: [3664.0, 1069.8], edge: [3665.0, 1073.2], back: [3666.6, 1076.4], h: 2.6, low: 2.2 },
  { foot: [3668.4, 1071.4], edge: [3669.0, 1073.2], back: [3670.2, 1075.4], h: 1.6, low: 3.4 },
  { foot: [3672.4, 1072.2], edge: [3672.8, 1073.0], back: [3673.4, 1074.4], h: 0.4, low: 2.4 },
];

/** Stelle u einer Talwand, deren Fuß bei x auf der Karte liegt. */
const uAt = (slope, x) => { let best = 0, d = Infinity; for (let i = 0; i <= 300; i++) { const q = Math.abs(slope.at(i / 300, 0.05)[0] - x + VALLEY.at[0]); if (q < d) { d = q; best = i / 300; } } return best; };

export function buildValley(plain = false) {
  const b = new Solid(), rng = mulberry32(1937), here = from(VALLEY.at);
  const patch = noiseOf(mulberry32(411)), per = plain ? 1 : 2, green = (j, i, flat) => (j < per || j >= 10 * per ? false : j >= 7 * per ? flat > 0.5 : flat + patch(i * 0.08 * per, (j / per) * 0.6) * 0.14 > 0.76) ? STUFF.GREEN : STUFF.ROCK; // oben und auf Absätzen wächst es
  const north = cliffWall(VALLEY.at, NORTH, plain ? 70 : 170, rng, plain ? 1 : 2, FALLS.map(([x]) => x)).draw(b, green), south = cliffWall(VALLEY.at, SOUTH, plain ? 60 : 150, rng, plain ? 1 : 2).draw(b, green);
  // Wasserfälle: zwei von der Nordwand, dazu der Bach aus dem Garten über die Südkante der Terrasse
  for (const [x, w] of FALLS) cascade(b, north, uAt(north, x), [0.69, 0.02], w, rng, plain);
  const garden = isle(VALLEY.at);
  cascade(b, garden, nearU(garden, here([3653.8, 1066.4])), [0.72, 0.03], 0.4, rng, plain);
  // Von der Brücke in zwei Kehren hinauf in den Garten, im Osten ein Weg durch die Wiese ins obere Tal
  const u0 = nearU(garden, here([BRIDGE.x, 1066.0])), u1 = nearU(garden, here([3652.9, 1066.4])), side = Math.sign(u1 - u0), east = nearU(garden, here([3666.6, 1060.6]));
  terracePath(b, garden, [[u0, 0.04], [u1, 0.22], [u1 + side * 0.003, 0.28], [u0 - side * 0.03, 0.46], [u0 - side * 0.03, 0.53], [u0 + (u1 - u0) * 0.3, 0.95]], 0.32, { plain });
  terracePath(b, garden, [[east + 0.012, 0], [east - 0.012, 0.35], [east, 0.7], [east, 0.95]], 0.3, { plain });
  const [px, py] = here([3654.1, 1068.1]); // Stromschnelle, wo der Bach mündet
  for (const [x, y, q] of [[-0.9, -0.05, 0.34], [-0.1, 0.12, 0.4], [0.75, -0.1, 0.36], [1.4, 0.1, 0.25]]) b.cap(ring(8, 1, 0.05).map(([u, v, z]) => [px + x + u * q, py + y + v * q * 0.36, z]), WATER);
  for (const [x, y, q] of [[-1.3, -0.3, 0.2], [-0.5, 0.35, 0.16], [0.3, -0.35, 0.22], [0.9, 0.25, 0.18], [1.5, -0.2, 0.2], [0.1, 0.05, 0.12]]) boulder(b, [px + x, py + y, 0], q, rng);
  // Der Weg von der Furt: am Westende des Rückens den Hang hinauf bis an den Rand
  { const up = [[3634.6, 1077.1, 0.06], [3637.0, 1077.0, 0.5], [3639.4, 1077.3, 1.15], [3641.6, 1077.6, 1.8], [3643.3, 1077.3, 2.28]].map(([x, y, z]) => [...here([x, y]), z + 0.12]), n = plain ? 8 : 24; ribbon(b, Array.from({ length: n + 1 }, (_, i) => smooth(up, (i / n) * (up.length - 1))), 0.46, { skirt: 0.5 }); }
  // Der Pfad: über den Rand im Süden, in vier Kehren zur Brücke hinab
  const uOf = (x) => uAt(south, x);
  const a = uOf(3643.4), m = uOf(3646.4), c = uOf(3650.6), e = uOf(3654.2);
  terracePath(b, south, [[a, 0.995], [a, 0.86], [a + (m - a) * 0.3, 0.74], [m, 0.66], [e, 0.53], [e + 0.012, 0.48], [m, 0.31], [m - 0.012, 0.25], [c, 0.07]], 0.4, { plain });
  // Brücke: ein schmaler Bogen ohne Geländer, ein Pferd breit
  const [bx, y0] = here([BRIDGE.x, BRIDGE.y0]), y1 = here([0, BRIDGE.y1])[1], n = plain ? 6 : 12, W = 0.24, top = (t) => 0.45 + 0.42 * Math.sin(t * Math.PI), low = (t) => Math.max(-0.1, top(t) - 0.12 - 0.62 * Math.abs(t * 2 - 1) ** 2.6), at = (t, s, z) => [bx + s * W, y0 + (y1 - y0) * t, z];
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [i / n, (i + 1) / n];
    for (const s of [-1, 1]) b.quad(at(t0, s, low(t0)), at(t1, s, low(t1)), at(t1, s, top(t1)), at(t0, s, top(t0)), TRACK, EDGE.ENDS);
    b.quad(at(t0, -1, top(t0)), at(t1, -1, top(t1)), at(t1, 1, top(t1)), at(t0, 1, top(t0)), TRACK, EDGE.NONE).quad(at(t0, -1, low(t0)), at(t1, -1, low(t1)), at(t1, 1, low(t1)), at(t0, 1, low(t0)), STUFF.DARK, EDGE.NONE);
  }
  for (const [t, s] of [[0, 1], [1, -1]]) b.box([bx, y0 + (y1 - y0) * t + s * 0.22, -0.2], Math.PI / 2, 0.62, 0.55, 0.64, { stuff: TRACK, edge: EDGE.ALL }); // Widerlager

  // Kiefern auf den Rändern, Buchen und Eichen am Hang und unten am Wasser
  const onPath = (p) => Math.hypot(p[0] - here([3643.4, 0])[0], p[1] - here([0, 1075.4])[1]) < 1.6;
  const plant = (slope, count, [v0, v1], make, [h0, h1], skip = () => false) => { for (let k = 0; k < count; k++) { const u = 0.03 + rng() * 0.94, v = v0 + rng() * (v1 - v0), p = slope.at(u, v), h = h0 + rng() * (h1 - h0); if (skip(u, v, p) || p[2] < 0.05) continue; make(b, p, h, rng, plain); } };
  const falls = (u) => FALLS.some(([x]) => Math.abs(north.at(u, 0.05)[0] + VALLEY.at[0] - x) < 0.8), k = plain ? 0.6 : 1;
  plant(north, 120 * k, [0.62, 0.97], pine, [1.1, 1.9], falls);
  plant(north, 26 * k, [0.24, 0.4], broadleaf, [0.8, 1.2], falls);
  plant(south, 96 * k, [0.62, 0.97], pine, [1.0, 1.7], (u, v, p) => onPath(p) || Math.abs(u - a) < 0.05);
  plant(south, 22 * k, [0.08, 0.42], broadleaf, [0.8, 1.3], (u) => u > a - 0.03 && u < e + 0.03);
  for (const [x, y, h] of [[3646.2, 1062.6, 1.5], [3647.4, 1064.6, 1.4], [3647.6, 1061.0, 1.3], [3665.8, 1064.2, 1.5], [3667.4, 1062.6, 1.3], [3666.2, 1053.4, 1.4], [3668.2, 1055.0, 1.5], [3659.8, 1066.4, 1.2], [3662.6, 1065.8, 1.3], [3641.4, 1067.4, 1.2]]) broadleaf(b, [...here([x, y]), 0], h, rng, plain);
  if (!plain) for (let i = 0; i < 46; i++) { const s = i % 2 ? north : south, p = s.at(0.04 + rng() * 0.92, 0.015 + rng() * 0.05); boulder(b, [p[0], p[1], 0], 0.12 + rng() * 0.22, rng); } // Blöcke am Ufer
  return b;
}
