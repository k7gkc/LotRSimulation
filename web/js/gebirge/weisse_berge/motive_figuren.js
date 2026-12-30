/** Figuren, Tiere und Kleinteile für das Weiße Gebirge. h ist die Höhe in Einheiten der Zeichnung, dir 1 blickt nach rechts. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, shape } from "../../hires_kit.js";

const SOFT = fx({ soft: true, a: 0.5 });
const DIM = fx({ a: 0.55 });

/** Fels der Gegend, damit Motive die Farbe des Hangs haben. */
export const rockOf = (p) => p.stone ?? { l: T.ROCK_L, d: T.ROCK_D, hi: T.STONE_L };

/** Felsstufe im Hang: gebrochene Oberkante im Licht, darunter die Wand, deren Fuß sich im Gelände verliert. Kein eigener Berg.
 * Nur von Süden: Gedreht würde daraus ein runder Felsklotz, dort zeigt das Gelände den Hang. */
export function ledge(p, x0, x1, y, h, lean = 0) {
  p.south(() => ledgeArt(p, x0, x1, y, h, lean));
}
function ledgeArt(p, x0, x1, y, h, lean) {
  p.group();
  const m = rockOf(p), n = Math.max(4, Math.round((x1 - x0) / 1.7)), top = [], low = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, b = Math.sin(t * Math.PI) ** 0.6, x = lerp(x0, x1, t) + (i % n ? (p.rng() - 0.5) * 0.9 : 0), yy = y + lean * (t - 0.5) - h * b * (0.72 + p.rng() * 0.28);
    top.push([x, yy]); low.push([x + (p.rng() - 0.5) * 0.7, y + lean * (t - 0.5) + b * h * (0.05 + p.rng() * 0.2)]);
  }
  const foot = fx({ foot: { y: y + h * 0.2, len: h * 0.8 }, a: 0.8, feather: 0.2 });
  p.add(0, m.d, top.concat(low.slice().reverse()), foot);
  for (let i = 0; i < n; i++) { // Platten im Licht, dazwischen Klüfte
    const [ax, ay] = top[i], [bx, by] = top[i + 1], k = 0.35 + p.rng() * 0.45;
    if (p.rng() < 0.6) p.add(1, i % 5 ? m.l : m.hi, [[ax + 0.1, ay], [lerp(ax, bx, 0.8), lerp(ay, by, 0.8)], [lerp(ax, bx, 0.7), ay + h * k], [ax + 0.2, ay + h * k * 0.8]], foot);
  }
  line(p, 2, T.HATCH, top.slice(1, -1), 0.2, 0.12, DIM);
}

/** Bach, der über Stufen den Hang herabkommt: pts vom Ursprung bis zum Ziel, an jedem Knick weißes Wasser. */
export function cascade(p, pts, w0, w1) {
  const low = pts.reduce((a, q) => (q[1] > a[1] ? q : a)); p.card(low[0], low[1], () => cascadeArt(p, pts, w0, w1));
}
function cascadeArt(p, pts, w0, w1) {
  p.group();
  const c = chaikin(pts, 1, false);
  line(p, 0, T.ROOF_BD, c.map(([x, y]) => [x + 0.18, y + 0.1]), w0 + 0.35, w1 + 0.45, DIM);
  line(p, 1, T.WATER, c, w0, w1); line(p, 2, T.WATER_L, c.map(([x, y]) => [x - w1 * 0.12, y]), w0 * 0.55, w1 * 0.5);
  pts.slice(1, -1).forEach(([x, y], i) => { const w = lerp(w0, w1, (i + 1) / pts.length); for (let k = 0; k < 4; k++) p.add(3, T.FOAM, blob(x + (p.rng() - 0.5) * w * 1.7, y + (p.rng() - 0.3) * 0.6, 0.22 + p.rng() * w * 0.24, 0.16 + p.rng() * 0.16, 8, p.rng, 0.15)); });
}

/** Schlagschatten nach rechts unten. */
export const shade = (p, x, y, w, d = w * 0.16) => p.add(0, T.SHADOW, blob(x + w * 0.35, y + d * 0.2, w, d, 12, p.rng, 0.06), SOFT);

/** Mensch, etwa 7,5 Köpfe hoch, im Umhang. o: cloak, pants, hair, dir, arm: "axe" | "staff" | "bow" | "rein" | null */
export function man(p, x, y, h, o = {}) {
  p.group();
  const d = o.dir ?? 1, q = (a, b) => [x + a * h * d, y - b * h], ring = (pts) => pts.map(([a, b]) => q(a, b));
  shade(p, x, y, h * 0.24);
  for (const [hip, knee, toe] of [[-0.05, -0.09, -0.11], [0.05, 0.08, 0.06]]) {
    shape(p, 1, o.pants ?? T.BARK_D, ring([[hip - 0.05, 0.5], [knee - 0.04, 0.26], [toe - 0.03, 0.02], [toe + 0.08, 0], [toe + 0.04, 0.05], [knee + 0.04, 0.26], [hip + 0.06, 0.5]]), 0.08);
  }
  const cloak = ring([[-0.05, 0.86], [-0.13, 0.78], [-0.17, 0.55], [-0.2, 0.3], [-0.08, 0.26], [0.04, 0.29], [0.12, 0.36], [0.14, 0.6], [0.12, 0.79], [0.05, 0.86]]);
  shape(p, 3, o.cloak ?? T.BARK, cloak, 0.12);
  p.add(5, T.HATCH, ring(d > 0 ? [[0.03, 0.84], [0.12, 0.79], [0.14, 0.6], [0.12, 0.36], [0.05, 0.3], [0.06, 0.6]] : [[-0.05, 0.84], [-0.13, 0.78], [-0.17, 0.55], [-0.2, 0.3], [-0.1, 0.27], [-0.08, 0.6]]), DIM);
  shape(p, 6, o.hair ?? T.BARK_D, ring([[-0.055, 0.88], [-0.07, 0.95], [-0.03, 1], [0.03, 1], [0.065, 0.95], [0.06, 0.9], [0.02, 0.86]]), 0.08);
  p.add(8, T.SAND, ring([[0.025, 0.955], [0.066, 0.94], [0.06, 0.895], [0.03, 0.88]]));
  const hand = q(0.2, 0.56);
  if (o.arm) line(p, 6, o.cloak ?? T.BARK, [q(0.07, 0.76), q(0.13, 0.63), hand], h * 0.075, h * 0.045);
  if (o.arm === "staff") line(p, 7, T.BARK_L, [q(0.2, 0), q(0.21, 1.12)], h * 0.03, h * 0.025);
  if (o.arm === "axe") {
    line(p, 7, T.BARK_L, [q(0.14, 0.34), q(0.27, 0.93)], h * 0.03, h * 0.03);
    shape(p, 8, T.STONE_L, ring([[0.24, 0.94], [0.37, 1], [0.39, 0.83], [0.25, 0.84]]), 0.07);
  }
  if (o.arm === "bow") line(p, 7, T.BARK_L, [q(0.14, 0.98), q(0.25, 0.8), q(0.27, 0.56), q(0.22, 0.32), q(0.11, 0.16)], h * 0.028, h * 0.02);
}

/** Vier Beine mit Gelenk: [Ansatz x, Ansatz y, Knie x, Fuß x]. */
function legs(p, l, tone, q, list, w) {
  for (const [x0, y0, xk, xf] of list) line(p, l, tone, [q(x0, y0), q(xk, y0 * 0.45), q(xf, 0.06), q(xf + 0.03, 0)], w, w * 0.55);
}

/** Pferd, h bis zum Widerrist. o: tone, mane, dir, saddle, graze */
export function horse(p, x, y, h, o = {}) {
  p.group();
  const d = o.dir ?? 1, q = (a, b) => [x + a * h * d, y - b * h], ring = (pts) => chaikin(pts, 1).map(([a, b]) => q(a, b)), c = o.tone ?? T.BARK;
  shade(p, x, y, h * 0.75, h * 0.1);
  legs(p, 1, T.BARK_D, q, [[-0.5, 0.6, -0.57, -0.5], [0.36, 0.6, 0.38, 0.33]], h * 0.12);
  legs(p, 2, c, q, [[-0.58, 0.68, -0.7, -0.64], [0.46, 0.66, 0.52, 0.5]], h * 0.14);
  const neck = o.graze ? [[0.46, 1], [0.72, 0.86], [0.96, 0.5], [1.06, 0.22], [1, 0.08], [0.88, 0.1], [0.82, 0.36], [0.62, 0.62]]
    : [[0.4, 1.02], [0.6, 1.24], [0.78, 1.5], [0.88, 1.54], [0.96, 1.42], [1.14, 1.2], [1.1, 1.09], [0.98, 1.12], [0.84, 1.24], [0.74, 1.02], [0.63, 0.76]];
  shape(p, 3, c, ring([[-0.72, 0.8], [-0.62, 0.98], [-0.36, 1.03], [0, 0.94], ...neck, [0.42, 0.56], [0, 0.5], [-0.36, 0.55], [-0.64, 0.6]]), 0.13);
  p.add(5, T.HATCH, ring([[-0.7, 0.72], [-0.3, 0.7], [0.3, 0.68], [0.6, 0.74], [0.42, 0.56], [0, 0.5], [-0.36, 0.55], [-0.62, 0.6]]), DIM);
  const mane = o.graze ? [q(0.42, 1.02), q(0.74, 0.86), q(0.97, 0.5)] : [q(0.36, 1), q(0.56, 1.2), q(0.76, 1.5)];
  line(p, 6, o.mane ?? T.BARK_D, mane, h * 0.13, h * 0.06);
  line(p, 6, o.mane ?? T.BARK_D, [q(-0.7, 0.92), q(-0.85, 0.72), q(-0.83, 0.32)], h * 0.1, h * 0.05);
  if (o.saddle) { shape(p, 7, o.saddle, [q(-0.16, 1.03), q(0.2, 1.02), q(0.18, 0.66), q(-0.12, 0.66)], 0.09); line(p, 9, T.BARK_D, [q(0.02, 1), q(0.02, 0.5)], h * 0.03, h * 0.03); }
}

/** Steinbock: gedrungen, kurze Beine, beim Bock lange zurückgebogene Hörner. */
export function ibex(p, x, y, h, o = {}) {
  p.group();
  const d = o.dir ?? 1, q = (a, b) => [x + a * h * d, y - b * h], ring = (pts) => chaikin(pts, 1).map(([a, b]) => q(a, b)), c = o.tone ?? T.BARK_L;
  shade(p, x, y, h * 0.7, h * 0.1);
  legs(p, 1, T.BARK_D, q, [[-0.44, 0.5, -0.5, -0.42], [0.34, 0.5, 0.36, 0.32]], h * 0.13);
  legs(p, 2, T.BARK, q, [[-0.54, 0.54, -0.64, -0.58], [0.46, 0.54, 0.52, 0.5]], h * 0.15);
  shape(p, 3, c, ring([[-0.74, 0.76], [-0.6, 0.98], [-0.2, 1], [0.3, 1.04], [0.56, 1.26], [0.66, 1.4], [0.8, 1.38], [1, 1.16], [0.96, 1.07], [0.8, 1.08], [0.72, 0.92], [0.62, 0.66], [0.3, 0.45], [-0.3, 0.45], [-0.64, 0.54]]), 0.13);
  p.add(5, T.WHITE_D, ring([[-0.5, 0.56], [0.3, 0.54], [0.5, 0.6], [0.3, 0.45], [-0.3, 0.45]]), DIM);
  const horn = o.buck ? [q(0.66, 1.36), q(0.6, 1.72), q(0.36, 1.98), q(0.06, 1.98), q(-0.14, 1.8)] : [q(0.66, 1.36), q(0.6, 1.56), q(0.48, 1.68)];
  line(p, 5, T.INK, horn, h * 0.15, h * 0.06); line(p, 6, T.THATCH_D, horn, h * 0.1, h * 0.03);
  if (o.buck) line(p, 6, T.BARK_D, [q(0.86, 1.08), q(0.84, 0.92)], h * 0.09, h * 0.02);
}

/** Keiler mit steilem Kamm und Hauern. */
export function boar(p, x, y, h, o = {}) {
  p.group();
  const d = o.dir ?? 1, q = (a, b) => [x + a * h * d, y - b * h], ring = (pts) => chaikin(pts, 1).map(([a, b]) => q(a, b));
  shade(p, x, y, h * 0.8, h * 0.11);
  legs(p, 1, T.BARK_D, q, [[-0.5, 0.42, -0.56, -0.5], [0.3, 0.4, 0.32, 0.28], [-0.62, 0.44, -0.7, -0.66], [0.42, 0.4, 0.5, 0.52]], h * 0.15);
  shape(p, 3, T.BARK_D, ring([[-0.84, 0.6], [-0.7, 0.86], [-0.2, 1], [0.24, 1.1], [0.5, 0.94], [0.72, 0.7], [1.1, 0.42], [1.14, 0.3], [1.02, 0.25], [0.74, 0.3], [0.5, 0.32], [0.1, 0.26], [-0.4, 0.28], [-0.74, 0.36]]), 0.14);
  p.add(5, T.BARK, ring([[-0.6, 0.8], [-0.1, 0.94], [0.24, 0.98], [0.3, 0.76], [-0.2, 0.7]]), DIM);
  for (let i = 0; i < 9; i++) { const a = lerp(-0.6, 0.42, i / 8), b = 0.9 + 0.17 * Math.sin((i / 8) * 2.6); line(p, 6, T.INK, [q(a, b), q(a - 0.07, b + 0.13)], h * 0.05, h * 0.01); }
  line(p, 7, T.WHITE, [q(0.92, 0.32), q(1, 0.42), q(0.96, 0.53)], h * 0.08, h * 0.02);
  shape(p, 6, T.BARK_D, [q(0.46, 0.92), q(0.42, 1.14), q(0.6, 0.86)], 0.08);
}

/** Bergfichte: schmal, unregelmäßig, unten ausgelichtet. dead: abgestorben */
export function fir(p, x, y, h, o = {}) {
  p.group();
  const lit = o.lit ?? T.PINE_M, dark = o.dark ?? T.PINE_D;
  shade(p, x, y, h * 0.2, h * 0.05);
  line(p, 1, T.BARK_D, [[x, y], [x + h * 0.01, y - h * 0.96]], h * 0.055, h * 0.015);
  if (o.dead) {
    for (let i = 0; i < 9; i++) { const f = 0.25 + i * 0.075, s = i % 2 ? 1 : -1, l = h * (0.24 - f * 0.17) * (0.7 + p.rng() * 0.6); line(p, 1, T.BARK, [[x, y - h * f], [x + s * l * 0.6, y - h * f - l * 0.05], [x + s * l, y - h * f + l * 0.3]], h * 0.025, h * 0.008); }
    return;
  }
  const n = 6, left = [], right = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, w = h * (0.02 + f * 0.19) * (0.85 + p.rng() * 0.3), yy = y - h * (1 - f * 0.86);
    left.push([x - w, yy + h * 0.035], [x - w * 0.5, yy + h * 0.01]); right.push([x + w * (0.85 + p.rng() * 0.3), yy + h * 0.04], [x + w * 0.45, yy + h * 0.015]);
  }
  shape(p, 2, lit, [[x, y - h], ...left, ...right.reverse()], 0.16);
  p.add(4, dark, [[x, y - h], ...right.slice().reverse(), [x - h * 0.03, y - h * 0.14], [x + h * 0.02, y - h * 0.5]]);
  if (o.snow) for (let i = 1; i < n; i++) { const [a, b] = left[i * 2]; p.add(5, T.SNOW, blob(a + h * 0.035, b - h * 0.02, h * 0.045, h * 0.012, 7, p.rng, 0.2)); }
}

/** Aufgerichteter Stein, verwittert und leicht geneigt. */
export function menhir(p, x, y, w, h, o = {}) {
  p.group();
  const s = (o.lean ?? (p.rng() - 0.5) * 0.24) * h, j = () => (p.rng() - 0.5) * w * 0.18;
  shade(p, x, y, w * 0.8, w * 0.2);
  const top = [[x - w * 0.36 + s + j(), y - h * 0.9], [x - w * 0.08 + s, y - h], [x + w * 0.3 + s + j(), y - h * 0.86]];
  shape(p, 1, o.l ?? T.STONE_L, [[x - w * 0.5, y], [x - w * 0.48 + s * 0.4 + j(), y - h * 0.45], ...top, [x + w * 0.46 + s * 0.4 + j(), y - h * 0.4], [x + w * 0.52, y]], 0.16);
  p.add(3, o.d ?? T.STONE, [top[1], top[2], [x + w * 0.46 + s * 0.4, y - h * 0.4], [x + w * 0.52, y], [x + w * 0.12, y], [x + w * 0.02 + s * 0.4, y - h * 0.5]]);
  p.add(4, T.MOSS, blob(x - w * 0.2, y - h * 0.12, w * 0.24, h * 0.09, 8, p.rng, 0.25), DIM);
}
