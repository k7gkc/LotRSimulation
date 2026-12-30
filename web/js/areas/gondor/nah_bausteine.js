/**
 * Bausteine für den Blick aus der Nähe: Hausrat, Waffen, Lager, Pflanzen.
 * Maß wie bei folk(): ein Mensch ist 4 Einheiten hoch. Jeder Baustein steht mit der Grundlinie auf (x, y), k ändert die Größe, s = -1 spiegelt.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { sub } from "./figures.js";

export const r = (p, a, b) => a + (b - a) * p.rng();
const at = (p, x, y, k, s = 1) => sub(p, x, y, k, s).group();
const DIM = fx({ a: 0.5, soft: true });

/** Schlagschatten am Boden, nach rechts versetzt. */
export const shadow = (p, x, y, rx, ry = rx * 0.18) => { p.group(); p.add(0, T.SHADOW, oval(x + rx * 0.14, y + ry * 0.2, rx, ry, 14)); };
/** Verfärbter Boden ohne Rand, aus mehreren Flecken statt einer Scheibe. */
export function worn(p, x, y, rx, ry, tone, n = 5) {
  p.group();
  for (let i = 0; i < n; i++) p.add(0, tone, blob(x + (i / (n - 1 || 1) - 0.5) * rx * 1.3, y + r(p, -0.4, 0.4) * ry, rx * r(p, 0.32, 0.55), ry * r(p, 0.45, 0.8), 11, p.rng, 0.3), DIM);
}
/** Halme, einzeln und verschieden hoch. */
export function grass(p, x, y, rx, ry, n, h = 0.8, tones = [T.LEAF_D, T.HILL_D, T.GRASS]) {
  p.group();
  for (let i = 0; i < n; i++) { const gx = x + r(p, -rx, rx), gy = y + r(p, -ry, ry); line(p, 0, tones[i % tones.length], [[gx, gy], [gx + r(p, -0.12, 0.2), gy - h * 0.5], [gx + r(p, -0.4, 0.5), gy - h * r(p, 0.7, 1.2)]], 0.12, 0.03); }
}
/** Stange mit Tuscherand, l = Ebene in der laufenden Gruppe. */
export function rod(p, l, tone, pts, w0, w1 = w0, ink = 0.12) { line(p, l, T.INK, pts, w0 + ink, w1 + ink); line(p, l + 1, tone, pts, w0, w1); }
export function stoneBlock(p, x, y, w, h, tones = [T.STONE_L, T.STONE, T.WHITE_D], tilt = 0) {
  p.group();
  const q = (a, b) => [x + a - b * tilt * 0.3, y + b + a * tilt];
  shape(p, 0, tones[0], [q(-w / 2, 0), q(-w / 2, -h), q(w / 2, -h), q(w / 2, 0)], 0.1);
  p.add(2, tones[1], [q(w * 0.22, -h), q(w / 2, -h), q(w / 2, 0), q(w * 0.16, 0)]);
  p.add(2, tones[2], [q(-w / 2, -h), q(w * 0.22, -h), q(w * 0.18, -h * 0.8), q(-w / 2, -h * 0.82)]);
}
export function boulder(p, x, y, w, h, tones = [T.ROCK_M, T.STONE_L, T.ROCK_D], moss = 0) {
  p.group();
  const e = w / 2, j = () => r(p, -0.07, 0.07) * w, top = [[x - e, y - h * 0.25], [x - e * 0.62 + j(), y - h * 0.8], [x + j(), y - h], [x + e * 0.6 + j(), y - h * 0.74], [x + e, y - h * 0.2]];
  shape(p, 0, tones[0], [...top, [x + e * 0.8, y + h * 0.05], [x - e * 0.86, y + h * 0.05]], 0.1);
  p.add(2, tones[1], [top[0], top[1], top[2], [x + e * 0.2, y - h * 0.62], [x - e * 0.4, y - h * 0.5]]);
  p.add(2, tones[2], [top[3], top[4], [x + e * 0.8, y + h * 0.05], [x + e * 0.1, y + h * 0.05], [x + e * 0.34, y - h * 0.5]]);
  if (moss) p.add(3, T.MOSS, chaikin([top[0], top[1], top[2], [x, y - h * 0.8], [x - e * 0.5, y - h * 0.6]], 1));
}

// ---------------------------------------------------------------------------------------------- Hausrat
export function barrel(p, x, y, k = 1, o = {}) {
  const q = at(p, x, y, k, o.s ?? 1), tone = o.tone ?? T.BARK_L;
  if (o.lying) { // Boden zum Betrachter
    shape(q, 0, tone, chaikin([[-0.2, -1.35], [1.1, -1.5], [2.1, -1.25], [2.2, -0.65], [2, -0.1], [1, 0.12], [-0.2, 0]], 1), 0.1);
    q.add(2, T.BARK, chaikin([[-0.1, -0.35], [1, -0.4], [2.15, -0.5], [2, -0.1], [1, 0.12], [-0.2, 0]], 1));
    for (const a of [0.55, 1.65]) line(q, 3, T.TOWER_M, [[a, -1.42], [a + 0.14, -0.7], [a, 0.04]], 0.14);
    shape(q, 4, o.open ? T.INK : T.THATCH_D, oval(-0.2, -0.68, 0.48, 0.68, 14), 0.12);
    if (!o.open) for (const b of [-0.18, 0.12]) line(q, 6, T.BARK_D, [[-0.2 + b, -1.25], [-0.2 + b, -0.12]], 0.05);
  } else {
    shape(q, 0, tone, chaikin([[-0.62, 0], [-0.78, -0.75], [-0.62, -1.6], [0.62, -1.6], [0.78, -0.75], [0.62, 0]], 1), 0.1);
    q.add(2, T.BARK, chaikin([[0.2, -1.6], [0.62, -1.6], [0.78, -0.75], [0.62, 0], [0.24, 0], [0.36, -0.8]], 1));
    for (const a of [-0.3, 0]) line(q, 3, T.BARK_D, [[a, -1.55], [a * 1.15, -0.8], [a, -0.05]], 0.05);
    for (const b of [-1.25, -0.35]) line(q, 4, T.TOWER_M, [[-0.7, b], [0, b + 0.1], [0.7, b]], 0.13);
    shape(q, 5, o.open ? T.INK : T.THATCH_D, oval(0, -1.6, 0.62, 0.2, 14), 0.08);
  }
  if (o.brand) for (const [a, b] of [[[-0.28, -0.95], [-0.05, -0.62]], [[0.18, -0.98], [-0.2, -0.66]], [[-0.26, -0.58], [0.12, -0.56]]]) line(q, 7, T.BARK_D, o.lying ? [[a[0] * 0.9 - 0.18, a[1] + 0.1], [b[0] * 0.9 - 0.18, b[1] + 0.1]] : [a, b], 0.07); // Brandzeichen, nur Strichwerk
}
export function crate(p, x, y, k = 1, s = 1) {
  const q = at(p, x, y, k, s);
  shape(q, 0, T.BARK_L, rect(-0.95, -1.25, 0.95, 0), 0.1); q.add(2, T.BARK, rect(0.45, -1.25, 0.95, 0));
  for (const b of [-0.85, -0.42]) line(q, 3, T.BARK_D, [[-0.95, b], [0.95, b]], 0.06);
  for (const a of [-0.8, 0.8]) line(q, 3, T.BARK_D, [[a, -1.25], [a, 0]], 0.14);
}
export function sack(p, x, y, k = 1, s = 1, tone = T.SAND) {
  const q = at(p, x, y, k, s);
  shape(q, 0, tone, chaikin([[-0.8, 0], [-0.85, -0.7], [-0.3, -1.2], [-0.35, -1.5], [0.2, -1.55], [0.15, -1.2], [0.7, -0.75], [0.75, 0]], 1), 0.1);
  q.add(2, T.SAND_D, chaikin([[0.15, -1.2], [0.7, -0.75], [0.75, 0], [0.2, 0], [0.4, -0.6]], 1)); line(q, 3, T.BARK_D, [[-0.33, -1.22], [0.18, -1.2]], 0.1);
}
export function jug(p, x, y, k = 1, s = 1, tone = T.ROOF_R) {
  const q = at(p, x, y, k, s);
  line(q, 0, T.INK, chaikin([[0.35, -1.25], [0.85, -1.05], [0.55, -0.5]], 2, false), 0.16);
  shape(q, 1, tone, chaikin([[-0.35, 0], [-0.62, -0.6], [-0.25, -1.1], [-0.32, -1.45], [0.32, -1.45], [0.25, -1.1], [0.62, -0.6], [0.35, 0]], 1), 0.09);
  q.add(3, T.SHADOW, chaikin([[0.1, -1.4], [0.32, -1.45], [0.25, -1.1], [0.62, -0.6], [0.35, 0], [0.1, 0], [0.25, -0.6]], 1)); line(q, 4, T.HATCH, [[-0.5, -0.8], [0.5, -0.8]], 0.06);
}
export function basket(p, x, y, k = 1, fill = null) {
  const q = at(p, x, y, k);
  if (fill !== null) for (let i = 0; i < 6; i++) q.add(0, i % 2 ? fill : T.LEAF_L, oval(-0.55 + i * 0.22, -0.95 - (i % 2) * 0.1, 0.2, 0.17, 7));
  shape(q, 1, T.THATCH_D, chaikin([[-0.85, -0.9], [0.85, -0.9], [0.62, 0], [-0.62, 0]], 1), 0.1);
  for (const b of [-0.65, -0.4, -0.16]) line(q, 3, T.BARK_D, [[-0.75, b], [0, b + 0.06], [0.75, b]], 0.06);
  for (const a of [-0.45, -0.1, 0.25, 0.55]) line(q, 3, T.HATCH, [[a, -0.85], [a * 0.85, -0.05]], 0.05);
}
export function coil(p, x, y, k = 1, tone = T.THATCH) {
  const q = at(p, x, y, k);
  for (let i = 0; i < 3; i++) { const e = oval(0, -0.14 - i * 0.17, 0.9 - i * 0.08, 0.34 - i * 0.02, 18); line(q, i * 2, T.INK, [...e, e[0]], 0.27); line(q, i * 2 + 1, tone, [...e, e[0]], 0.16); }
}
export function pot(p, x, y, k = 1) {
  const q = at(p, x, y, k);
  shape(q, 0, T.TOWER_M, chaikin([[-0.75, -1], [-0.8, -0.45], [-0.4, 0], [0.4, 0], [0.8, -0.45], [0.75, -1]], 1), 0.1);
  shape(q, 2, T.BARK_D, oval(0, -1, 0.76, 0.22, 14), 0.08); line(q, 4, T.ASH, [[-0.6, -0.7], [-0.55, -0.35]], 0.1, 0.04);
  line(q, 4, T.INK, chaikin([[-0.74, -1], [-0.4, -1.8], [0.4, -1.8], [0.74, -1]], 2, false), 0.07);
}
/** Feuer aus Scheiten mit Steinkranz. lit = false: nur Asche. */
export function fire(p, x, y, k = 1, lit = true) {
  const q = at(p, x, y, k);
  q.add(0, T.ASH, blob(0, 0, 1.2, 0.42, 11, p.rng, 0.2), DIM);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; shape(q, Math.sin(a) > 0 ? 7 : 1, i % 2 ? T.STONE : T.ROCK_M, oval(Math.cos(a) * 1.15, Math.sin(a) * 0.42 - 0.06, 0.26, 0.2, 7), 0.07); }
  for (const s of [-1, 1]) rod(q, 3, lit ? T.BARK : T.TOWER_M, [[s * 0.75, 0.12], [-s * 0.4, -0.35]], 0.2, 0.15, 0.08);
  if (!lit) return;
  q.add(5, T.LAVA, chaikin([[-0.45, 0], [-0.5, -0.6], [-0.2, -0.9], [-0.05, -1.5], [0.25, -0.95], [0.5, -0.7], [0.42, 0]], 1)); q.add(6, T.LAVA_H, chaikin([[-0.22, 0], [-0.2, -0.45], [0.02, -0.95], [0.22, -0.4], [0.2, 0]], 1));
  q.group(); q.add(0, T.GLOW, oval(0, -0.3, 2, 0.95, 16), DIM);
}
/** Zusammengerollte Decke mit Riemen. */
export function bedroll(p, x, y, k = 1, tone = T.STONE, s = 1) {
  const q = at(p, x, y, k, s);
  shape(q, 0, tone, chaikin([[-1, -0.6], [0.9, -0.66], [1.05, -0.3], [0.9, 0], [-1, 0.02]], 1), 0.09); q.add(2, T.SHADOW, [[-1, -0.2], [1, -0.24], [0.9, 0], [-1, 0.02]]);
  shape(q, 3, tone, oval(-1, -0.29, 0.24, 0.31, 12), 0.08); line(q, 5, T.INK, chaikin([[-1, -0.45], [-0.88, -0.28], [-1, -0.14], [-1.1, -0.28], [-1, -0.36]], 1, false), 0.05);
  for (const a of [-0.45, 0.45]) line(q, 5, T.BARK_D, [[a, -0.64], [a + 0.08, -0.3], [a, 0]], 0.1);
}
export function pack(p, x, y, k = 1, s = 1, tone = T.BARK) {
  const q = at(p, x, y, k, s);
  shape(q, 0, tone, chaikin([[-0.7, 0], [-0.8, -0.8], [-0.55, -1.35], [0.45, -1.35], [0.7, -0.8], [0.65, 0]], 1), 0.1);
  shape(q, 2, T.BARK_L, chaikin([[-0.72, -0.75], [-0.6, -1.35], [0.5, -1.38], [0.62, -0.8], [0, -0.55]], 1), 0.07); for (const a of [-0.3, 0.3]) line(q, 4, T.BARK_D, [[a, -0.8], [a, -0.35]], 0.09);
}

// ---------------------------------------------------------------------------------------------- Waffen und Sattelzeug
/** Schwert, Griff bei (x, y), Klinge in Richtung a (Bogenmaß). broken lässt die Spitze fehlen. */
export function sword(p, x, y, a, len = 3, o = {}) {
  p.group();
  const c = Math.cos(a), d = Math.sin(a), w = (pts) => pts.map(([u, v]) => [x + u * c - v * d, y + u * d + v * c]);
  shape(p, 0, T.STONE_L, w(o.broken ? [[0.7, -0.13], [len * 0.62, -0.11], [len * 0.58, 0], [len * 0.68, 0.11], [0.7, 0.13]] : [[0.7, -0.13], [len * 0.86, -0.1], [len, 0], [len * 0.86, 0.1], [0.7, 0.13]]), 0.07);
  line(p, 2, T.ROCK_D, w([[0.75, 0.04], [len * (o.broken ? 0.55 : 0.85), 0.02]]), 0.06, 0.03);
  line(p, 3, o.hilt ?? T.GOLD_D, w([[0.68, -0.42], [0.68, 0.42]]), 0.16); rod(p, 3, T.BARK_D, w([[0.02, 0], [0.62, 0]]), 0.15, 0.15, 0.05); p.add(5, o.hilt ?? T.GOLD, oval(...w([[-0.06, 0]])[0], 0.14, 0.14, 8));
}
/** Rundschild, liegend oder angelehnt (flat = Stauchung). mark: "ross" (weißes Pferd) oder null. */
export function shield(p, x, y, k, tone, o = {}) {
  const q = at(p, x, y, k, o.s ?? 1), f = o.flat ?? 0.9;
  shape(q, 0, tone, oval(0, -f, 1, f, 20), 0.1); const rim = oval(0, -f, 0.88, f * 0.88, 20); line(q, 2, o.rim ?? T.GOLD_D, [...rim, rim[0]], 0.1);
  if (o.mark === "ross") { // weißes Pferd im Lauf
    q.add(3, T.WHITE, chaikin([[-0.5, -f * 0.95], [-0.35, -f * 1.25], [0.15, -f * 1.2], [0.36, -f * 1.62], [0.66, -f * 1.45], [0.44, -f * 1.32], [0.3, -f * 0.92], [-0.1, -f * 0.88]], 1));
    for (const [a, b, c, d] of [[-0.42, 1, -0.68, 0.55], [-0.3, 0.95, -0.36, 0.42], [0.22, 0.95, 0.42, 0.62], [0.28, 1, 0.62, 0.78], [-0.45, 1.15, -0.76, 1.2]]) line(q, 3, T.WHITE, [[a, -f * b], [c, -f * d]], 0.13, 0.05);
  }
  if (o.mark !== "ross") shape(q, 4, o.boss ?? T.STONE_L, oval(0, -f, 0.2, 0.2 * f, 10), 0.06);
  if (o.broken) { q.add(6, T.INK, [[0.05, -f * 1.99], [0.2, -f * 1.4], [0, -f], [0.3, -f * 0.5], [0.12, -f * 0.96], [0.36, -f * 1.4]]); q.add(6, T.INK, [[0.05, -f * 2.02], [0.4, -f * 1.94], [0.2, -f * 1.6]]); }
}
/** Helm der Mark mit Rosshaarschweif oder (gondor) hoher Helm mit Seitenflügeln. */
export function helm(p, x, y, k = 1, s = 1, gondor = false) {
  const q = at(p, x, y, k, s);
  if (!gondor) for (const d of [0, 0.12, -0.1]) line(q, 0, d ? T.THATCH_D : T.THATCH, chaikin([[-0.05, -1.5], [-0.8, -1.7 - d], [-1.3, -1 + d], [-1.5, -0.2 + d]], 2, false), 0.26, 0.04);
  shape(q, 1, gondor ? T.STONE_L : T.STONE, chaikin(gondor ? [[-0.6, 0], [-0.62, -0.8], [-0.3, -1.6], [0.1, -1.95], [0.5, -1.4], [0.62, -0.7], [0.62, -0.05], [0.3, -0.1], [0.28, -0.6], [-0.1, -0.6]] : [[-0.65, 0.02], [-0.66, -0.75], [-0.35, -1.35], [0.1, -1.5], [0.5, -1.15], [0.62, -0.6], [0.6, 0], [0.28, 0], [0.26, -0.55], [-0.1, -0.55]], 1), 0.1);
  q.add(3, T.ROCK_D, chaikin([[-0.6, 0], [-0.62, -0.7], [-0.35, -1.2], [-0.25, -0.6], [-0.3, 0]], 1));
  if (gondor) { shape(q, 4, T.WHITE, [[-0.2, -0.75], [-0.9, -1.2], [-1.25, -2], [-0.7, -1.6], [-0.65, -2.05], [-0.25, -1.45], [0, -1.05]], 0.07); line(q, 6, T.STONE, [[-0.3, -0.95], [-0.95, -1.7]], 0.05); }
  else { line(q, 4, T.GOLD, [[-0.64, -0.7], [0, -0.78], [0.62, -0.62]], 0.13); line(q, 4, T.GOLD, chaikin([[-0.35, -1.32], [0.1, -1.5], [0.5, -1.12]], 1, false), 0.1); line(q, 5, T.GOLD_D, [[0.44, -0.62], [0.48, -0.2]], 0.12, 0.06); }
}
export function saddle(p, x, y, k = 1, s = 1) {
  const q = at(p, x, y, k, s);
  shape(q, 0, T.LEAF_D, chaikin([[-1.35, -0.55], [1.35, -0.6], [1.5, 0.75], [0.6, 0.55], [0, 0.95], [-0.7, 0.55], [-1.5, 0.8]], 1), 0.09); line(q, 2, T.GOLD_D, chaikin([[-1.35, 0.6], [-0.7, 0.36], [0, 0.74], [0.6, 0.36], [1.35, 0.55]], 1, false), 0.09); // Satteldecke
  shape(q, 3, T.BARK, chaikin([[-1.25, -0.95], [-0.7, -0.75], [0.3, -0.72], [0.8, -1.25], [1.05, -1.2], [0.95, -0.6], [0.6, 0.35], [-0.3, 0.4], [-0.8, -0.3], [-1.3, -0.5]], 1), 0.1);
  q.add(5, T.BARK_L, chaikin([[-1.1, -0.8], [-0.6, -0.68], [0.3, -0.64], [0.7, -1], [0.5, -0.45], [-0.5, -0.4]], 1));
  line(q, 6, T.BARK_D, [[0, 0.1], [0.05, 1.3]], 0.12); const e = oval(0.05, 1.55, 0.27, 0.3, 12); line(q, 6, T.STONE, [...e, e[0]], 0.1); // Steigbügel
}
/** Pfeil von a nach b, die Fiederung bei a. */
export function arrow(p, l, a, b, tone = T.WHITE_D) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, u = [dx / d, dy / d], n = [-u[1], u[0]], w = (s, t) => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t];
  line(p, l, T.BARK_D, [a, b], 0.1, 0.08); for (const t of [0.16, -0.16]) p.add(l + 1, tone, [w(0, 0), w(-0.1, t), w(0.45, t), w(0.6, 0)]);
}
export function bow(p, x, y, k = 1, s = 1) {
  const q = at(p, x, y, k, s); line(q, 0, T.INK, [[0, 0], [0, -3.4]], 0.05);
  rod(q, 1, T.BARK_L, chaikin([[0, 0], [-0.55, -0.75], [-0.62, -1.7], [-0.55, -2.65], [0, -3.4]], 2, false), 0.14, 0.14, 0.09);
}
export function quiver(p, x, y, k = 1, s = 1, feather = T.LEAF_M) {
  const q = at(p, x, y, k, s); for (const a of [-0.2, 0, 0.18]) arrow(q, 0, [a * 1.5 + 0.35, -2.7 + Math.abs(a)], [a, -1], feather);
  shape(q, 3, T.BARK, [[-0.36, 0], [-0.3, -1.7], [0.42, -1.62], [0.26, 0.05]], 0.09); line(q, 5, T.BARK_L, [[-0.32, -1.4], [0.38, -1.34]], 0.12);
}

// ---------------------------------------------------------------------------------------------- Lager und Bau
/** Rundes Spitzzelt der Mark mit offenem Eingang. */
export function tent(p, x, y, k = 1, tone = T.SAND, trim = T.LEAF_D, s = 1) {
  shadow(p, x + 0.4 * k, y, 2.9 * k, 0.5 * k); const q = at(p, x, y, k, s);
  shape(q, 0, tone, [[-2.4, -0.1], [-2.1, -1.8], [-0.15, -4.4], [0.15, -4.4], [2.1, -1.8], [2.4, -0.1], [1.2, 0.2], [-1.2, 0.2]], 0.11);
  q.add(2, T.SHADOW, [[0.5, -3.9], [2.1, -1.8], [2.4, -0.1], [1.2, 0.2], [0.9, -1.8]]);
  for (const a of [-1.3, 1.35]) line(q, 3, T.HATCH, [[0, -4.3], [a, -1.8], [a * 1.1, 0.1]], 0.06); line(q, 3, trim, [[-2.1, -1.78], [-1, -1.58], [0, -1.52], [1, -1.58], [2.1, -1.78]], 0.18);
  q.add(4, T.INK, [[-0.6, 0.18], [-0.1, -1.5], [0.55, 0.18]]); shape(q, 5, tone, [[-0.6, 0.18], [-0.1, -1.5], [-0.75, -0.7], [-1, 0.15]], 0.07); // zurückgeschlagene Plane
  line(q, 7, T.BARK_D, [[0, -4.3], [0, -4.9]], 0.12);
}
/** Speere, zu einer Pyramide gestellt. */
export function spears(p, x, y, k = 1, n = 4) {
  const q = at(p, x, y, k); for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5; line(q, 0, T.BARK_D, [[f * 2.4, Math.abs(f) * -0.3], [-f * 0.5, -5.1 - (i % 2) * 0.3]], 0.12); q.add(1, T.STONE_L, [[-f * 0.5 - 0.13, -5.05 - (i % 2) * 0.3], [-f * 0.56, -5.75 - (i % 2) * 0.3], [-f * 0.5 + 0.13, -5.05 - (i % 2) * 0.3]]); }
  line(q, 2, T.THATCH, [[-0.35, -4.2], [0.35, -4.3]], 0.18);
}
/** Pfahlwerk mit Querholz. */
export function rail(p, pts, h = 1.6) {
  p.group();
  for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (i) for (const f of [0.5, 0.9]) rod(p, 0, T.BARK_L, [[pts[i - 1][0], pts[i - 1][1] - h * f], [x, y - h * f + r(p, -0.08, 0.08)]], 0.14, 0.13, 0.08); }
  for (const [x, y] of pts) shape(p, 2, T.BARK, [[x - 0.13, y + 0.08], [x - 0.12 + r(p, -0.1, 0.1), y - h - 0.2], [x + 0.13, y - h - 0.12], [x + 0.14, y + 0.08]], 0.07);
}
/** Trockenmauer entlang eines Linienzugs, Stein für Stein. */
export function dryWall(p, pts, h = 1.2, gap = null) {
  p.group();
  const seg = []; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let j = 0; j < n; j++) seg.push([lerp(a[0], b[0], (j + 0.5) / n), lerp(a[1], b[1], (j + 0.5) / n)]); }
  const rows = Math.max(1, Math.round(h / 0.42));
  seg.forEach(([x, y], i) => { if (gap && i >= gap[0] && i <= gap[1]) return; for (let row = 0; row < rows; row++) { if (row === rows - 1 && p.rng() < 0.25) continue; const w = r(p, 0.34, 0.5), dx = (row % 2) * 0.3; shape(p, row * 2, [T.STONE_L, T.STONE, T.ROCK_M][Math.floor(p.rng() * 3)], [[x + dx - w, y - row * 0.4], [x + dx - w * 0.9, y - row * 0.4 - 0.36], [x + dx + w * 0.85, y - row * 0.4 - 0.4], [x + dx + w, y - row * 0.4]], 0.06); } });
}

// ---------------------------------------------------------------------------------------------- Pflanzen
/** Farnwedel, a = Neigung. */
export function fern(p, x, y, k = 1, a = 0, tone = T.LEAF_M) {
  const q = at(p, x, y, k), mid = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [Math.sin(a) * t * 2.4 + a * t * t * 0.8, -Math.cos(a) * t * 2.2 + Math.abs(a) * t * t * 0.7]; });
  line(q, 0, T.LEAF_D, mid, 0.1, 0.03);
  for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { const [mx, my] = mid[i], [nx, ny] = mid[i - 1], dx = mx - nx, dy = my - ny, l = (1 - i / 8.5) * 0.85, d = Math.hypot(dx, dy) || 1; line(q, 1, s > 0 ? T.LEAF_D : tone, [[mx, my], [mx + (dx / d) * l * 0.5 - (dy / d) * l * s, my + (dy / d) * l * 0.5 + (dx / d) * l * s]], 0.2 * (1 - i / 11), 0.03); }
}
export const ferns = (p, x, y, k = 1, n = 5) => { for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) - 0.5 : 0; fern(p, x + f * 0.5 * k, y, k * r(p, 0.8, 1.1), f * 2.1 + r(p, -0.15, 0.15), i % 2 ? T.LEAF_M : T.MOSS); } };
/** Blühendes Kraut: Stiele, Blätter, kleine fünfblättrige Blüten. */
export function herb(p, x, y, k = 1, bloom = T.WHITE, o = {}) {
  const q = at(p, x, y, k), n = o.n ?? 5, h = o.h ?? 1.6;
  for (let i = 0; i < n; i++) {
    const f = n > 1 ? i / (n - 1) - 0.5 : 0, tx = f * (o.w ?? 1.8) + r(p, -0.15, 0.15), ty = -h * r(p, 0.75, 1.05);
    line(q, 0, T.LEAF_D, [[f * 0.4, 0], [tx * 0.6, ty * 0.5], [tx, ty]], 0.09, 0.05);
    for (const t of [0.3, 0.55, 0.75]) for (const s of [-1, 1]) line(q, 1, s > 0 ? T.LEAF_M : T.LEAF_D, [[tx * t, ty * t], [tx * t + s * 0.42, ty * t - (o.long ? 0.3 : 0.12)]], o.long ? 0.13 : 0.2, 0.03);
    if (bloom !== null) { for (let j = 0; j < 5; j++) { const a = (j / 5) * 6.283 + f; q.add(2, bloom, oval(tx + Math.cos(a) * 0.15, ty + Math.sin(a) * 0.13, 0.11, 0.1, 6)); } q.add(3, T.GOLD, oval(tx, ty, 0.07, 0.07, 6)); }
  }
}
/** Rosenstrauch: bogige Ranken mit Dornen, offene Blüten. */
export function rose(p, x, y, k = 1, bloom = T.WHITE) {
  const q = at(p, x, y, k), arcs = [[-1.9, -1.1], [-1.1, -2], [0.1, -2.4], [1.2, -1.9], [2, -0.9]];
  for (const [a, b] of arcs) { const c = chaikin([[a * 0.1, 0], [a * 0.45, b * 0.95], [a * 0.85, b], [a * 1.15, b * 0.7]], 2, false); line(q, 0, T.BARK, c, 0.15, 0.05); for (let i = 2; i < c.length; i += 1) for (const s of [-1, 1]) q.add(1, s > 0 ? T.LEAF_M : T.LEAF_D, oval(c[i][0] + s * r(p, 0.1, 0.32), c[i][1] + r(p, -0.2, 0.2), 0.2, 0.13, 7)); }
  for (const [a, b] of [[-1.7, -1.05], [-0.95, -1.95], [-0.4, -1.25], [0.15, -2.35], [0.6, -1.4], [1.15, -1.85], [1.9, -0.95]]) { const cx = a + r(p, -0.1, 0.1); q.add(2, T.INK, oval(cx, b, 0.35, 0.31, 9)); for (let j = 0; j < 5; j++) { const t = (j / 5) * 6.283 + a; q.add(3, bloom, oval(cx + Math.cos(t) * 0.16, b + Math.sin(t) * 0.14, 0.16, 0.14, 6)); } q.add(5, T.GOLD, oval(cx, b, 0.1, 0.09, 7)); }
}
