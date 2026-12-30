/**
 * Kleinteile für den Nahblick in Eriador: Gras am Fuß, Steine, Menschen, Pferd, Hausrat.
 * (x, y) ist immer der Fußpunkt, Licht von links oben, Schatten nach rechts unten. s = 1 nach rechts, -1 nach links.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { clip, line, oval, rect, shape } from "../../hires_kit.js";

export const SOFT = fx({ soft: true, a: 0.42 }), PALE = fx({ a: 0.5 }), THIN = fx({ a: 0.72 }), HAZE = fx({ soft: true, a: 0.8 });
export const r = (p, a, b) => a + p.rng() * (b - a);
export const any = (p, list) => list[Math.floor(p.rng() * list.length) % list.length];
export const side = (p) => (p.rng() < 0.5 ? -1 : 1);
/** Rechnet Punkte einer Figur auf ihren Platz um. */
export const at = (x, y, k = 1, s = 1) => (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]);

/** Weicher Schatten, nach rechts unten versetzt. */
export function shade(p, x, y, rx, ry = rx * 0.2) { p.group(); p.add(0, T.SHADOW, oval(x + rx * 0.22, y + ry * 0.35, rx, ry, 14), HAZE); }
/** Weicher Fleck am Boden: Erde, Asche, Sand, helles Gras. */
export function ground(p, x, y, rx, ry, tone, f = SOFT) { p.group(); p.add(0, tone, chaikin(blob(x, y, rx, ry, 13, p.rng, 0.22), 1), f); }
/** Halme von x0 bis x1, verdecken den Fuß der Dinge dahinter. */
export function blades(p, x0, x1, y, n, h, tones = [T.LEAF_D, T.GRASS, T.LEAF_M], dy = 0.2) {
  p.group();
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + p.rng()) / n), yy = y + r(p, -dy, dy), hh = h * r(p, 0.5, 1.1), d = r(p, -0.3, 0.4) * hh;
    line(p, 0, any(p, tones), [[x, yy], [x + d * 0.35, yy - hh * 0.6], [x + d, yy - hh]], hh * 0.13, 0.02, THIN);
  }
}
/** Feldstein mit Licht- und Schattenseite, auf Wunsch mit Moos. */
export function stone(p, x, y, w, h, o = {}) {
  const e = w / 2, k = r(p, -0.2, 0.15) * w, j = () => r(p, -0.05, 0.05) * w;
  const ring = [[x - e, y - h * 0.2], [x - e * 0.86 + j(), y - h * 0.66], [x - e * 0.4 + j(), y - h * 0.95], [x + k, y - h], [x + e * 0.62 + j(), y - h * 0.74], [x + e, y - h * 0.24], [x + e * 0.8, y + h * 0.05], [x - e * 0.82, y + h * 0.05]];
  p.group(); p.add(0, T.SHADOW, oval(x + e * 0.35, y + 0.02, e * 1.1, h * 0.17, 10), THIN);
  shape(p, 1, o.m ?? T.STONE, ring, Math.min(0.14, 0.05 + w * 0.03));
  p.add(3, o.l ?? T.STONE_L, [ring[1], ring[2], ring[3], [x + k * 0.6, y - h * 0.62], [x - e * 0.5, y - h * 0.5]]);
  p.add(3, o.d ?? T.ROCK_D, [ring[3], ring[4], ring[5], ring[6], [x + e * 0.1, y + h * 0.05], [x + k * 0.6 + e * 0.12, y - h * 0.6]], THIN);
  if (o.moss) p.add(4, T.MOSS, chaikin([ring[1], ring[2], ring[3], [x + k * 0.5, y - h * 0.8], [x - e * 0.45, y - h * 0.68]], 1), THIN);
}

/**
 * Gestalt in Mantel oder Kittel, h ist die Körperhöhe. Haltung: "stand", "bend" (gebückt), "sit", "kneel".
 * o: legs (Ton der Hosen), hood, hat, apron, hair
 */
export function person(p, x, y, h, s, coat, o = {}) {
  const k = h / 7.5, m = at(x, y, k, s), ink = Math.min(0.12, 0.03 + h * 0.022), pose = o.pose ?? "stand"; // ein Kopf ist eine Einheit hoch
  p.group(); p.add(0, T.SHADOW, oval(x + 0.5 * k, y, 1.7 * k, 0.3 * k, 10), THIN);
  const legs = o.legs ?? T.BARK_D, skin = o.hood ? T.BARK_D : T.SAND_D;
  const P = {
    stand: { legs: [[[-0.35, -3.6], [-0.45, -1.8], [-0.55, 0]], [[0.3, -3.6], [0.5, -1.8], [0.45, 0]]], body: [[-0.95, -5.7], [-0.4, -6.2], [0.4, -6.2], [0.85, -5.6], [0.8, -4], [0.95, -2.4], [-0.95, -2.3], [-0.85, -4]], head: [0.12, -6.85], arm: [[0.55, -5.6], [0.95, -4.5], [1.35, -3.9]] },
    bend: { legs: [[[-0.7, -3.4], [-0.8, -1.7], [-0.7, 0]], [[-0.1, -3.4], [0.3, -1.8], [0.2, 0]]], body: [[-1.3, -3.6], [-0.9, -4.6], [0.6, -5.3], [1.6, -5.1], [1.7, -4.4], [0.5, -3.6], [0.1, -2.6], [-1, -2.5]], head: [2.2, -5.05], arm: [[1.4, -4.7], [1.7, -3.6], [2.1, -2.6]] },
    sit: { legs: [[[-0.4, -1.9], [1.3, -2], [1.5, 0]], [[-0.2, -1.6], [1.7, -1.6], [1.95, 0]]], body: [[-1, -4.2], [-0.5, -4.7], [0.3, -4.6], [0.7, -4], [0.6, -2.6], [0.8, -1.3], [-0.9, -1.2], [-1, -2.6]], head: [0.1, -5.3], arm: [[0.4, -4], [0.9, -3], [1.6, -2.7]] },
    kneel: { legs: [[[-0.3, -2], [0.9, -1.8], [0.9, 0]], [[-0.3, -1.6], [-0.4, -0.2], [-1.6, -0.1]]], body: [[-0.8, -4.1], [-0.2, -4.7], [0.6, -4.6], [0.95, -4], [0.6, -2.6], [0.6, -1.3], [-0.9, -1.1], [-0.8, -2.6]], head: [0.6, -5.25], arm: [[0.7, -4], [1.3, -3], [1.9, -2.2]] },
  }[pose];
  for (const l of P.legs) { line(p, 0, T.INK, m(l), 0.74 * k, 0.5 * k); line(p, 1, legs, m(l), 0.6 * k, 0.38 * k); }
  shape(p, 2, coat, m(chaikin(P.body, 1)), ink);
  p.add(4, T.SHADOW, m(clip(chaikin(P.body, 1), P.body[2][0] - 0.1, -9, P.body[2][0] - 0.35, 0)));
  if (o.apron) p.add(4, T.WHITE_D, m([[0.1, -4.6], [0.7, -4.5], [0.85, -2.5], [0.1, -2.5]]), THIN);
  line(p, 5, T.INK, m(P.arm), 0.52 * k, 0.34 * k); line(p, 6, coat, m(P.arm), 0.4 * k, 0.26 * k);
  const [hx, hy] = P.head;
  shape(p, 5, o.hood ? coat : (o.hair ?? T.BARK), m(chaikin(o.hood ? [[hx - 0.62, hy + 0.6], [hx - 0.56, hy - 0.3], [hx, hy - 0.72], [hx + 0.42, hy - 0.4], [hx + 0.45, hy + 0.5]] : [[hx - 0.46, hy + 0.35], [hx - 0.46, hy - 0.3], [hx, hy - 0.55], [hx + 0.42, hy - 0.25], [hx + 0.4, hy + 0.4]], 1)), ink * 0.8);
  p.add(7, skin, m([[hx + 0.12, hy - 0.22], [hx + 0.4, hy - 0.12], [hx + 0.36, hy + 0.4], [hx + 0.05, hy + 0.42]]));
  if (o.hat) { p.add(8, T.INK, m(oval(hx + 0.05, hy - 0.32, 0.98, 0.17, 12))); p.add(9, T.THATCH_D, m(oval(hx + 0.05, hy - 0.34, 0.88, 0.12, 12))); shape(p, 9, T.THATCH_D, m([[hx - 0.42, hy - 0.36], [hx - 0.32, hy - 0.82], [hx + 0.34, hy - 0.82], [hx + 0.46, hy - 0.36]]), ink * 0.6); }
  return m;
}

/** Pferd, h ist die Widerristhöhe. o: graze (Kopf unten), blanket */
export function horse(p, x, y, h, s, coat, o = {}) {
  const k = h / 10, m = at(x, y, k, s), ink = Math.min(0.12, 0.03 + h * 0.018), mane = o.mane ?? T.BARK_D;
  p.group(); p.add(0, T.SHADOW, oval(x + 0.8 * k, y, 6.4 * k, 0.7 * k, 12), THIN);
  for (const l of [[[-4.2, -5.6], [-4.9, -3.2], [-4.4, 0]], [[3, -5.4], [3.3, -2.8], [3, 0]]]) line(p, 0, T.BARK_D, m(l), 1.2 * k, 0.5 * k);
  line(p, 0, mane, m([[-5.3, -8.8], [-6.5, -7], [-6.3, -3.6]]), 1.1 * k, 0.25 * k);
  const neck = o.graze
    ? [[3.6, -9.8], [5.8, -7.4], [7, -4.2], [7.9, -2.4], [8.8, -0.7], [8, -0.2], [6.9, -1.5], [5.8, -3.6], [4.4, -5.4]]
    : [[3.4, -10], [5, -12], [6.3, -14.2], [6.7, -15.2], [7.1, -14.2], [8.4, -12.6], [9.6, -10.8], [9.1, -10], [7.8, -10.6], [6.7, -11], [5.6, -8.2], [4.8, -6]];
  const body = chaikin([[-5.2, -9.2], [-3.4, -9.9], [-0.8, -9.2], [1.6, -9.8], ...neck, [3, -5], [0.4, -4.6], [-2.6, -5.2], [-4.6, -5.6], [-5.6, -7.4]], 1);
  shape(p, 1, coat, m(body), ink);
  p.add(3, T.SHADOW, m(chaikin([[-5, -7], [-2.4, -6.2], [1.4, -6], [3.6, -6.6], [3.2, -5], [0.4, -4.6], [-2.6, -5.2], [-4.6, -5.6]], 1)));
  for (const l of [[[-4.4, -6.2], [-5.4, -3.3], [-5, 0]], [[3.4, -5.8], [4, -2.9], [3.9, 0]]]) { line(p, 2, T.INK, m(l), 1.7 * k, 0.72 * k); line(p, 3, coat, m(l), 1.4 * k, 0.5 * k); }
  line(p, 4, mane, m(o.graze ? [[3.2, -9.9], [5.4, -8], [6.8, -4.8]] : [[3.2, -10], [4.8, -12.2], [6.2, -14.4]]), 1.1 * k, 0.4 * k);
  if (o.blanket !== undefined) shape(p, 4, o.blanket, m([[-2, -9.6], [1.6, -9.8], [1.9, -6.2], [-1.8, -6]]), ink * 0.7);
}

/** Vogel am Boden oder auf einem Ast, h ist die Höhe. */
export function perched(p, x, y, h, s, tone, belly = null) {
  const k = h / 4, m = at(x, y, k, s); p.group();
  for (const a of [-0.1, 0.5]) line(p, 0, T.BARK_D, m([[a, -1], [a + 0.1, 0]]), 0.2 * k, 0.12 * k);
  shape(p, 1, tone, m(chaikin([[-3.2, -0.6], [-1.6, -1.6], [0, -2.6], [0.7, -3.6], [1.3, -4], [1.9, -3.7], [2.7, -3.3], [1.9, -3.1], [1.5, -2], [0.6, -0.9], [-0.8, -0.8]], 1)), Math.min(0.1, 0.03 + h * 0.03));
  if (belly !== null) p.add(3, belly, m(chaikin([[1.5, -3], [1.3, -1.8], [0.5, -1], [-0.4, -1], [0.7, -2.2]], 1)));
  p.add(3, T.SHADOW, m([[-2.8, -0.7], [-1.4, -1.6], [0.2, -2.1], [-0.4, -1.1]]));
}
/** Vogel im Flug, w ist die Spannweite. */
export function flying(p, x, y, w, s, tone, tip = T.TOWER_D, up = 0.35) {
  const k = w / 10, m = at(x, y, k, s); p.group();
  shape(p, 0, tone, m(chaikin([[-5, -up * 5.4], [-2.6, -up * 7], [-0.4, -0.7], [1, -0.7], [2.6, -up * 5.8], [5, -up * 4], [2.8, -up * 3.4], [1.1, 0.4], [-1.6, 0.9], [-1.1, 0.2], [-2.8, -up * 4]], 1)), Math.min(0.09, 0.02 + w * 0.012));
  p.add(2, tip, m([[-5, -up * 5.4], [-3.9, -up * 6.4], [-3.7, -up * 5]])); p.add(2, tip, m([[5, -up * 4], [4, -up * 5.2], [3.8, -up * 3.9]]));
}

// ---------------------------------------------------------------------------------------------- Hausrat
export function barrel(p, x, y, w, h, o = {}) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.35, y, w * 0.7, w * 0.16, 10), THIN);
  const e = w / 2; shape(p, 1, o.tone ?? T.BARK_L, chaikin([[x - e * 0.8, y], [x - e, y - h * 0.5], [x - e * 0.8, y - h], [x + e * 0.8, y - h], [x + e, y - h * 0.5], [x + e * 0.8, y]], 1), 0.1);
  p.add(3, T.BARK, [[x + e * 0.25, y], [x + e * 0.3, y - h], [x + e * 0.76, y - h], [x + e * 0.94, y - h * 0.5], [x + e * 0.76, y]], THIN);
  for (const f of [0.18, 0.8]) p.add(4, T.TOWER_M, rect(x - e * 0.92, y - h * f - 0.06, x + e * 0.92, y - h * f + 0.06));
  p.add(4, o.open ? T.BARK_D : T.THATCH_D, oval(x, y - h, e * 0.72, e * 0.2, 12));
}
export function crate(p, x, y, w, h, tone = T.BARK_L) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.35, y, w * 0.66, w * 0.14, 10), THIN);
  const e = w / 2; shape(p, 1, tone, rect(x - e, y - h, x + e, y), 0.09); p.add(3, T.BARK, rect(x + e * 0.3, y - h, x + e, y), PALE);
  for (const f of [0.33, 0.66]) p.add(4, T.HATCH, rect(x - e, y - h * f - 0.03, x + e, y - h * f + 0.03)); for (const a of [-0.8, 0.8]) p.add(4, T.HATCH, rect(x + a * e - 0.04, y - h, x + a * e + 0.04, y));
}
/** Korb mit Inhalt, fill = Töne. */
export function wicker(p, x, y, w, h, fill = null) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.3, y, w * 0.62, w * 0.14, 10), THIN); const e = w / 2;
  if (fill) for (let i = 0; i < 6; i++) shape(p, 0, any(p, fill), oval(x - e * 0.7 + (i % 3) * e * 0.7 + r(p, -0.05, 0.05), y - h - (i > 2 ? 0.14 * w : 0.02), w * 0.16, w * 0.14, 9), 0.05);
  shape(p, 3, T.THATCH_D, [[x - e, y - h], [x + e, y - h], [x + e * 0.78, y], [x - e * 0.78, y]], 0.08);
  for (const f of [0.25, 0.5, 0.75]) line(p, 5, T.HATCH, [[x - e * 0.9, y - h * f], [x, y - h * f + 0.05], [x + e * 0.9, y - h * f]], 0.05);
}
/** Werkzeug mit langem Stiel, an etwas gelehnt: "spade", "rake", "fork", "hoe", "broom", "axe". */
export function tool(p, x, y, h, lean, kind) {
  p.group(); const q = (f, d = 0) => [x + lean * f + d, y - h * f], w = h * 0.03;
  line(p, 0, T.INK, [q(0.05), q(1)], w + 0.06, w + 0.05); line(p, 1, T.BARK_L, [q(0.05), q(1)], w, w);
  const u = h * 0.09;
  if (kind === "spade") shape(p, 1, T.STONE, chaikin([q(0.24, -u), q(0.24, u), q(0.06, u * 0.9), q(-0.02), q(0.06, -u * 0.9)], 1), 0.05);
  else if (kind === "axe") shape(p, 1, T.STONE, [q(0.97, -0.02), q(1.02, u * 1.9), q(0.82, u * 2), q(0.88, -0.02)], 0.05);
  else if (kind === "hoe") shape(p, 1, T.STONE, [q(0.98), q(1.02, u * 1.6), q(0.9, u * 1.9), q(0.93)], 0.05);
  else if (kind === "broom") for (const d of [-1, -0.5, 0, 0.5, 1]) line(p, 1, T.THATCH_D, [q(0.26, d * u * 0.3), q(0, d * u * 1.3)], 0.12, 0.05);
  else { line(p, 1, T.BARK_L, [q(0.98, -u * 1.7), q(1.0, u * 1.7)], w * 1.1); for (const d of [-1.6, -0.8, 0, 0.8, 1.6]) line(p, 1, kind === "fork" ? T.STONE : T.BARK_L, [q(0.98, d * u), q(kind === "fork" ? 1.16 : 1.07, d * u)], 0.05, 0.03); }
}
/** Taurolle, von schräg oben. */
export function coil(p, x, y, w, tone = T.THATCH) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.2, y + w * 0.05, w * 0.62, w * 0.24, 12), THIN);
  for (let i = 0; i < 3; i++) { p.add(1 + i * 2, T.INK, oval(x, y - i * w * 0.09, w * 0.52, w * 0.21, 18)); p.add(2 + i * 2, tone, oval(x, y - i * w * 0.09 - 0.02, w * 0.47, w * 0.18, 18)); }
  p.add(8, T.BARK_D, oval(x, y - w * 0.2, w * 0.24, w * 0.08, 14)); line(p, 8, tone, [[x + w * 0.42, y], [x + w * 0.8, y + w * 0.16], [x + w * 1.1, y + w * 0.06]], w * 0.09, w * 0.07);
}
/** Brett auf zwei Böcken oder Klötzen. */
export function board(p, x0, x1, y, h, tone = T.BARK_L) {
  p.group(); p.add(0, T.SHADOW, oval((x0 + x1) / 2 + 0.2, y, (x1 - x0) * 0.55, 0.22, 12), THIN);
  for (const x of [x0 + (x1 - x0) * 0.12, x1 - (x1 - x0) * 0.12]) shape(p, 0, T.BARK, rect(x - 0.13, y - h, x + 0.13, y), 0.07);
  shape(p, 2, tone, [[x0, y - h - 0.2], [x1, y - h - 0.2], [x1, y - h + 0.03], [x0, y - h + 0.03]], 0.08); p.add(4, T.BARK, rect(x0, y - h - 0.05, x1, y - h + 0.03), THIN);
}
/** Glut unter Asche oder kleines Feuer. */
export function fire(p, x, y, k, flame = true) {
  p.group(); p.add(0, T.GLOW, oval(x, y - 0.3 * k, 1.5 * k, 0.9 * k, 14), HAZE);
  for (const s of [-1, 1]) { line(p, 1, T.INK, [[x - s * 0.9 * k, y + 0.1 * k], [x + s * 0.5 * k, y - 0.25 * k]], 0.36 * k, 0.28 * k); line(p, 2, T.BARK_D, [[x - s * 0.9 * k, y + 0.1 * k], [x + s * 0.5 * k, y - 0.25 * k]], 0.26 * k, 0.2 * k); }
  p.add(3, T.LAVA, oval(x, y - 0.05 * k, 0.5 * k, 0.16 * k, 9));
  if (flame) { p.add(3, T.LAVA, at(x, y, k)(chaikin([[-0.42, 0], [-0.4, -0.6], [-0.12, -0.9], [-0.05, -1.6], [0.3, -0.9], [0.42, -0.4], [0.38, 0]], 1))); p.add(4, T.LAVA_H, at(x, y, k)(chaikin([[-0.2, 0], [-0.16, -0.5], [0.04, -0.95], [0.2, -0.4], [0.18, 0]], 1))); }
}
/** Hauch von Rauch oder kaltem Dunst. */
export function wisp(p, x, y, h, tone = T.SMOKE) { p.group(); for (let i = 0; i < 4; i++) p.add(i, tone, chaikin(blob(x + Math.sin(i * 1.3) * h * 0.08 + i * h * 0.07, y - (i + 0.5) * h * 0.24, h * (0.06 + i * 0.035), h * 0.13, 9, p.rng, 0.15), 1), HAZE); }
