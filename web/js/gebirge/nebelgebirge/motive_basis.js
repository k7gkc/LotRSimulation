/**
 * Bausteine der Motive im Nebelgebirge: Felsstufen in der Farbe des Hangs, fallendes Wasser, Schnee und eigene Figuren.
 * Alles in Daten-Pixeln (scale 1): Ein Mensch ist etwa 2,3 hoch. Licht von links oben.
 */

import { TONE as T, blob, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { line, offset, shape } from "../../hires_kit.js";

export const any = (p, a, b) => a + p.rng() * (b - a);
export const HAZE = fx({ soft: true, a: 0.5 }), THIN = fx({ a: 0.55 }), VEIL = fx({ a: 0.75, feather: 0.25 }), SOFT = fx({ a: 0.8, feather: 0.5 }), GLOWING = fx({ soft: true, a: 0.7 });

export const GREY = [T.ROCK_M, T.ROCK_L, T.ROCK_D], PALE = [T.STONE_L, T.WHITE, T.STONE];

/** Fels in der Farbe des Hangs, auf dem das Motiv steht. Im Schaukasten ohne Hang grau. */
export const rockOf = (p) => (p.stone ? [p.stone.l, p.stone.hi, p.stone.d] : GREY);

/**
 * Felsstufe im Hang: eine Abbruchkante mit Wand darunter, kein eigener Berg. Sie beginnt und endet flach, der Fuß löst sich
 * im Hang auf. x0 bis x1 breit, top ist die Kante, base der Fuß. o.a: Deckkraft der Fläche, klein, wo der Hang bewachsen ist.
 */
export function wall(p, x0, x1, top, base, o = {}) {
  const [L, H, D] = o.tones ?? rockOf(p), W = x1 - x0, h = base - top, n = Math.max(4, Math.round(W / 1.5)), edge = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = Math.abs(2 * t - 1) ** 2.6;
    edge.push([x0 + W * t + (i && i < n ? any(p, -0.35, 0.35) : 0), top + h * 0.85 * s + (i % 2 ? any(p, 0, 0.16) : any(p, -0.1, 0.02)) * h * (1 - s)]);
  }
  const foot = { y: base + h * 0.12, len: h * 0.7 }, mid = (x0 + x1) / 2;
  // Umriss ohne gerade Seiten: oben die Kante, nach unten schmaler und wellig, wie ein Felsband im Hang
  const low = Array.from({ length: 7 }, (_, i) => { const t = 1 - i / 6; return [mid + (t - 0.5) * W * 0.62, base - h * (0.05 + 0.3 * Math.abs(2 * t - 1) ** 2) + any(p, -0.12, 0.1) * h]; });
  const body = chaikin([...edge.filter((_, i) => Math.abs(2 * (i / n) - 1) < 0.85), ...low], 2);
  p.group();
  p.add(0, D, body, fx({ soft: true, a: o.a ?? 0.5, foot }));
  p.add(1, L, body, fx({ soft: true, a: o.a ?? 0.5, foot }));
  for (let i = 1; i < n; i++) { // Wandfelder: Schatten rechts jeder Kante, verschieden tief
    const [ax, ay] = edge[i], [bx, by] = edge[i + 1], d = base - ay, k = any(p, 0.45, 0.95), s = any(p, -0.12, 0.12) * W * 0.1;
    if (p.rng() < 0.7) p.add(2, D, [[ax, ay], [bx, by], [lerp(ax, bx, 0.7) + s, ay + d * k * 0.6], [lerp(ax, bx, 0.35) + s * 1.4, ay + d * k]], fx({ a: 0.7, feather: 0.3, foot }));
    line(p, 3, T.INK, [[ax, ay], [ax + s * 0.6, ay + d * 0.4], [ax + s, ay + d * any(p, 0.55, 0.85)]], 0.1, 0.02, THIN);
    if (p.rng() < 0.5) { const y = ay + d * any(p, 0.25, 0.6); line(p, 4, H, [[ax - 0.5, y], [ax + any(p, 0.3, 0.9), y - 0.08]], 0.13, 0.03, THIN); } // Bänder
  }
  const m = edge.slice(1, -1);
  line(p, 5, H, m.map(([x, y]) => [x, y - 0.03]), 0.2, 0.06, THIN);
  if (o.snow) line(p, 6, T.SNOW, m.map(([x, y]) => [x, y - 0.12]), 0.34, 0.1);
  p.group();
  return edge;
}

/** Gumpe am Fuß eines Falls: kleines Becken mit Gischt, aus dem der Bach der Karte weiterläuft. */
export function pool(p, x, y, r) {
  p.flat(() => poolArt(p, x, y, r));
}
function poolArt(p, x, y, r) {
  p.group();
  p.add(0, rockOf(p)[2], blob(x, y, r * 1.35, r * 0.62, 14, p.rng, 0.14), SOFT);
  p.add(1, T.WATER, blob(x, y, r, r * 0.42, 14, p.rng, 0.08)); p.add(2, T.WATER_L, blob(x - r * 0.1, y - r * 0.05, r * 0.7, r * 0.24, 12, p.rng, 0.1), VEIL);
  p.south(() => p.add(3, T.FOAM, blob(x, y - r * 0.18, r * 0.5, r * 0.17, 11, p.rng, 0.2), SOFT)); // Gischt nur dort, wo auch der Fall zu sehen ist
}

/** Wasser, das von Stufe zu Stufe fällt. pts: Lauf von oben nach unten, w0 und w1 die Breite. */
export function fall(p, pts, w0, w1) {
  p.card(pts.at(-1)[0], pts.at(-1)[1], () => fallArt(p, pts, w0, w1));
}
function fallArt(p, pts, w0, w1) {
  p.group();
  const way = chaikin(pts, 1, false);
  p.add(0, T.INK, ribbon(way, w0 * 1.35, w1 * 1.3), THIN);
  p.add(1, T.WATER_L, ribbon(way, w0, w1), VEIL);
  for (let i = 0; i < 4; i++) line(p, 2, i % 2 ? T.FOAM : T.SNOW, way.map(([x, y]) => [x + (i / 3 - 0.5) * lerp(w0, w1, 0.5) * 0.6 + any(p, -0.04, 0.04), y]), 0.1, 0.05);
  const [x, y] = pts[pts.length - 1];
  for (let i = 0; i < 5; i++) p.add(3, T.FOAM, blob(x + any(p, -0.8, 0.8) * w1, y + any(p, -0.15, 0.2), any(p, 0.15, 0.35) * w1 + 0.1, 0.13, 8, p.rng, 0.15), SOFT);
}

/** Bild an einer Felswand, die nach Süden schaut: Fall, Stiege, Höhlentor. Wer von der Seite oder von hinten kommt, sieht nur den Berg. */
export const face = (p, y, f) => p.panel(0, y, f, { front: true });

/** Lose Blöcke, eckig, mit dunkler rechter Seite. */
export function blocks(p, x, y, rx, ry, n, tones = null, size = 0.5) {
  tones ??= rockOf(p);
  p.group();
  Array.from({ length: n }, () => [x + (p.rng() + p.rng() - 1) * rx, y + (p.rng() - 0.5) * 2 * ry, size * (0.35 + p.rng() ** 2)]).sort((a, b) => a[1] - b[1]).forEach(([a, b, s], i) => {
    const j = () => any(p, -0.16, 0.16) * s, q = [[a - s, b], [a - s * 0.7 + j(), b - s * 0.75 + j()], [a + j(), b - s * 1.05 + j()], [a + s * 0.75, b - s * 0.6 + j()], [a + s, b]];
    p.add(i * 2, T.INK, offset(q, 0.05), THIN); p.add(i * 2, tones[0], q); p.add(i * 2 + 1, tones[2], [q[2], q[3], q[4], [a + s * 0.15, b]]);
  });
  p.group();
}

const put = (x, y, k, s) => (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]);

/** Gestalt, 10 Einheiten hoch mal k. o: cloak, pose "gehen" | "stehen" | "hocken", spear, staff, pack, hair (Ton) */
export function folk(p, x, y, k, s, o = {}) {
  p.card(x, y, () => folkArt(p, x, y, k, s, o));
}
function folkArt(p, x, y, k, s, o) {
  const at = put(x, y, k, s), low = o.pose === "hocken" ? 3 : 0, go = o.pose === "gehen" ? 1.1 : 0.35, coat = o.cloak ?? T.BARK;
  p.group();
  p.add(0, T.SHADOW, blob(x + 1.6 * k, y + 0.05, 2.6 * k, 0.5 * k, 9, p.rng, 0.05));
  if (!low) for (const d of [-1, 1]) line(p, 0, T.BARK_D, at([[d * 0.3, -4.4], [d * go * 0.8, -2.2], [d * go + 0.1, 0]]), 1 * k, 0.6 * k);
  if (o.spear) line(p, 0, T.BARK_D, at([[2.1, 0], [1.7, -13]]), 0.32 * k, 0.2 * k);
  if (o.staff) line(p, 0, T.BARK_D, at([[2.7, 0], [1.7, -8.4]]), 0.38 * k, 0.3 * k);
  shape(p, 1, coat, at([[-0.7, -8.3 + low], [0.6, -8.4 + low], [1.25, -7.3 + low], [1.2, -5 + low], [1.5, -2.4 + low * 0.8], [0.2, -1.9 + low * 0.7], [-1.6, -2.2 + low * 0.8], [-1.3, -5.2 + low], [-1.35, -7.4 + low]]), 0.35 * k);
  p.add(3, T.SHADOW, at([[0.3, -8.3 + low], [1.25, -7.3 + low], [1.2, -5 + low], [1.5, -2.4 + low * 0.8], [0.3, -2 + low * 0.7]]));
  if (o.pack) shape(p, 3, o.pack, at([[-1.1, -8 + low], [-2.7, -7.6 + low], [-2.8, -5.2 + low], [-1.2, -4.8 + low]]), 0.3 * k);
  line(p, 4, coat, at([[0.5, -7.6 + low], [1.5, -6 + low], [o.spear || o.staff ? 1.9 : 1.3, -4.8 + low]]), 0.75 * k, 0.5 * k);
  shape(p, 5, o.hair ?? coat, at([[-0.7, -8.2 + low], [-0.8, -9.3 + low], [-0.1, -10 + low], [0.65, -9.6 + low], [0.75, -8.7 + low], [0.2, -8.1 + low]]), 0.3 * k);
}

/** Packpony, Widerrist 8 Einheiten mal k. load: Ton der Ladung */
export function pony(p, x, y, k, s, coat = T.BARK, load = null) {
  p.card(x, y, () => ponyArt(p, x, y, k, s, coat, load));
}
function ponyArt(p, x, y, k, s, coat, load) {
  const at = put(x, y, k, s);
  p.group();
  p.add(0, T.SHADOW, blob(x + 1.5 * k, y + 0.05, 6 * k, 0.7 * k, 10, p.rng, 0.05));
  for (const [a, b, c] of [[-3.6, -4, -3.1], [-2.7, -1.8, -2.4], [2.6, 3.4, 2.8], [3.3, 2.4, 2.7]]) line(p, 0, T.BARK_D, at([[a, -4.6], [b, -2.2], [c, 0]]), 1.15 * k, 0.5 * k);
  line(p, 0, T.BARK_D, at([[-4.4, -7.4], [-5.6, -5.6], [-5.4, -2.8]]), 0.9 * k, 0.4 * k);
  shape(p, 1, coat, at(chaikin([[-4.6, -7.2], [-3, -8.2], [0, -7.6], [2.8, -8.2], [4.6, -10.4], [6, -11.4], [6.6, -10.6], [8, -8.4], [7.5, -7.6], [6.2, -8.6], [5, -6.6], [3.8, -4.4], [0, -3.8], [-3.4, -4.2], [-4.8, -5.4]], 1)), 0.4 * k);
  p.add(3, T.SHADOW, at([[-4.4, -5.6], [0, -5.2], [3.9, -5.4], [3.6, -4.4], [0, -3.8], [-3.4, -4.2]]));
  line(p, 3, T.BARK_D, at([[5.8, -11.3], [4.2, -10.2], [2.8, -8.2]]), 0.9 * k, 0.5 * k);
  if (load !== null) { shape(p, 4, load, at([[-2.8, -8], [-2.4, -10.2], [1.6, -10.4], [2, -8], [1.7, -5.4], [-2.4, -5.2]]), 0.35 * k); line(p, 6, T.BARK_D, at([[-0.4, -10.3], [-0.3, -5.3]]), 0.3 * k); }
}

/** Steinbock, Widerrist 7 Einheiten mal k, die Hörner im Bogen nach hinten. */
export function ibex(p, x, y, k, s, o = {}) {
  p.card(x, y, () => ibexArt(p, x, y, k, s, o));
}
function ibexArt(p, x, y, k, s, o) {
  const at = put(x, y, k, s), graze = o.graze ? 1 : 0, head = graze ? [[3.2, -7], [4.8, -5.6], [6.2, -3], [6.9, -1.6], [6, -1.4], [5, -3], [3.4, -4.6]] : [[2.6, -7.2], [4, -9.6], [4.9, -10.8], [6, -10.5], [7, -9.4], [6.6, -8.9], [5.4, -9], [4.6, -7], [3.6, -4.8]];
  p.group();
  p.add(0, T.SHADOW, blob(x + 1.2 * k, y + 0.03, 4.6 * k, 0.5 * k, 9, p.rng, 0.05));
  for (const [a, b] of [[-3.2, -3.5], [-2.4, -2], [2.3, 2.7], [3, 3.5]]) line(p, 0, T.BARK_D, at([[a, -4], [(a + b) / 2 - 0.2, -2], [b, 0]]), 1 * k, 0.45 * k);
  shape(p, 1, o.coat ?? T.BARK_L, at(chaikin([[-4, -6.4], [-2, -7.2], [1, -6.8], ...head, [2, -3.4], [-2.6, -3.5], [-4.2, -4.8]], 1)), 0.35 * k);
  p.add(3, T.SHADOW, at([[-4, -4.9], [0, -4.6], [3.4, -4.7], [2, -3.4], [-2.6, -3.5]]));
  for (const d of [0, 0.6]) line(p, 4, T.BARK_D, at(graze ? [[4.7 - d, -5.4], [4.6 - d, -7.4], [2.8 - d, -8.2], [1.4 - d, -7.4]] : [[5 - d, -10.7], [4.2 - d, -13], [2 - d, -13.6], [0.4 - d, -12.2]]), 0.75 * k, 0.2 * k);
}

/** Großer Vogel mit Schwingen im Gleitflug, w ist die Spannweite. */
export function wings(p, x, y, w, s, tone = T.BARK_D) {
  const at = put(x, y, w / 20, s);
  p.group();
  p.add(0, tone, at([[-10, -1.6], [-9.4, -2.7], [-6, -3.4], [-2.6, -2], [-0.6, -1.2], [1, -1.5], [3, -2.9], [6.6, -4.4], [9.6, -3.8], [10.2, -2.6], [8.8, -2.7], [8.9, -1.8], [7.4, -2], [5, -1], [2.2, 0.4], [1.2, 1.2], [0.4, 3.2], [-0.9, 3.4], [-1, 1.1], [-3.4, 0], [-6, -1.2], [-7.6, -0.8], [-8, -1.6]]));
  p.add(1, T.BARK_L, at([[1, -1.5], [1.9, -2.2], [2.5, -1.7], [1.8, -0.7], [0.6, 0], [-0.4, -0.7]]));
}

/** Kleines Feuer ohne Kontur, mit Schein auf dem Boden. */
export function ember(p, x, y, k = 1) {
  p.group();
  p.add(0, T.GLOW, blob(x, y, 1.9 * k, 0.9 * k, 14, p.rng, 0.05), GLOWING);
  for (const d of [-0.4, 0.35]) line(p, 1, T.BARK_D, [[x - 0.5 * k, y + d * 0.2], [x + 0.5 * k, y - d * 0.3]], 0.16 * k);
  p.add(2, T.LAVA, chaikin([[x - 0.28 * k, y], [x - 0.24 * k, y - 0.5 * k], [x + 0.05 * k, y - 1.1 * k], [x + 0.15 * k, y - 0.5 * k], [x + 0.32 * k, y - 0.05 * k]], 1));
  p.add(3, T.LAVA_H, chaikin([[x - 0.14 * k, y], [x - 0.08 * k, y - 0.35 * k], [x + 0.06 * k, y - 0.62 * k], [x + 0.17 * k, y]], 1));
}

/** Verkrüppelte Wetterfichte, vom Westwind nach rechts gedrückt. */
export function windpine(p, x, y, h, lean = 0.3) {
  p.group();
  const at = (t) => [x + lean * h * t * t, y - h * t];
  line(p, 0, T.BARK_D, [at(0), at(0.5), at(1)], h * 0.09, h * 0.02);
  for (let i = 0; i < 6; i++) { const t = 0.24 + i * 0.13, [a, b] = at(t), r = h * (0.3 - i * 0.035) * any(p, 0.75, 1.2); p.add(1 + (i % 2), i % 2 ? T.PINE_M : T.PINE_D, [[a - r * 0.45, b + h * 0.03], [a, b - h * 0.12], [a + r * 1.15, b + h * 0.05], [a + r * 0.3, b + h * 0.02]]); }
}
