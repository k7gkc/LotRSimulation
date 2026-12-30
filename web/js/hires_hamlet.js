/**
 * Baukasten für Dörfer: Grundrisse, schlichtes Haus, Beiwerk. Genutzt von hires_small.js und hires_peoples.js.
 * Lokale Koordinaten wie in hires_kit.js.
 */

import { TONE as T, chaikin, lerp } from "./hires_art.js";
import { horse as figure } from "./hires_figures.js";
import { TAU, either, rect, oval, shape, line, archRing, domeRing, smoke, tufts, clip, nature, path } from "./hires_kit.js";
import { gableHouse, stakes } from "./hires_solids.js";

export const pick = (p, list) => list[Math.floor(p.rng() * list.length) % list.length];
export const span = (p, a, b) => a + p.rng() * (b - a);

/** Schlichtes Haus: Traufseite oder (gable) Giebelseite. */
export function cot(p, x, y, w, h, m, roof, o = {}) {
  either(p, () => cotArt(p, x, y, w, h, m, roof, o), () => gableHouse(p, x, y, w, h, m, roof, { hip: o.gable ? 0 : 0.2, ...o, rh: o.rh ?? h * 1.05, door: undefined }));
}
function cotArt(p, x, y, w, h, m, roof, o = {}) {
  p.group();
  const e = w / 2, t = y - h, rh = o.rh ?? h * 1.05;
  p.add(0, T.SHADOW, [[x - e, y], [x + e, y], [x + e + 1.3, y + 0.5], [x - e + 0.8, y + 0.6]]);
  if (o.chimney) shape(p, 1, T.ROCK_M, rect(x + e * 0.4, t - rh - 0.7, x + e * 0.4 + 0.8, t - rh * 0.4), 0.2);
  const y1 = t - rh;
  if (o.gable) {
    shape(p, 3, m.l, [[x - e, y], [x - e, t], [x, y1], [x + e, t], [x + e, y]], 0.26);
    p.add(5, m.d, [[x + e * 0.3, y], [x + e * 0.3, y1 + rh * 0.3], [x + e, t], [x + e, y]]);
  } else {
    shape(p, 3, m.l, rect(x - e, t, x + e, y), 0.26);
    p.add(5, m.d, rect(x + e * 0.4, t, x + e, y));
    p.add(5, m.d, rect(x - e, t, x + e, t + h * 0.2));
  }
  if (o.beams) for (const f of [-0.95, 0.95, -0.3, 0.32]) p.add(6, T.BARK_D, rect(x + e * f - 0.09, t + 0.1, x + e * f + 0.09, y));
  const dx = o.gable ? 0 : e * (o.door ?? 0.12), dw = Math.min(1.2, w * 0.24);
  p.add(6, T.INK, archRing(x + dx, y, dw + 0.3, h * 0.72)); p.add(7, T.BARK_D, archRing(x + dx, y, dw, h * 0.62));
  for (const f of o.gable ? [-0.62, 0.62] : [-0.6, 0.72]) {
    const s = Math.min(0.42, h * 0.16), wx = x + e * f, wy = t + h * 0.5;
    p.add(6, T.INK, rect(wx - s - 0.12, wy - s - 0.12, wx + s + 0.12, wy + s + 0.12)); p.add(7, T.WINDOW, rect(wx - s, wy - s, wx + s, wy + s));
  }
  if (o.gable) {
    for (const s of [-1, 1]) shape(p, 8, s < 0 ? roof.l : roof.d, [[x, y1 - 0.45], [x + s * (e + 0.6), t + 0.35], [x + s * (e + 0.3), t + 0.85], [x, y1 + 0.4]], 0.2);
  } else {
    const r = [[x - e - 0.5, t + 0.3], [x - e * 0.78, y1], [x + e * 0.78, y1], [x + e + 0.5, t + 0.3]];
    shape(p, 8, roof.l, r, 0.26);
    p.add(10, roof.d, [[x + e * 0.3, y1], r[2], r[3], [x + e * 0.45, t + 0.3]]);
    for (const f of [0.36, 0.7]) { const xx = lerp(e * 0.78, e + 0.5, f), yy = lerp(y1, t + 0.3, f); p.add(11, T.HATCH, rect(x - xx, yy, x + xx, yy + 0.09)); }
    for (let i = 0; i < w * 0.8; i++) { const f = p.rng() * 0.75, tx = x + (p.rng() - 0.5) * w * 0.95, yy = lerp(y1, t, f); p.add(11, T.HATCH, rect(tx, yy, tx + 0.08, yy + rh * 0.2)); }
  }
  if (o.chimney === "smoke") smoke(p, x + e * 0.4 + 0.4, y1 - 0.8, 0.75);
}

/** n Plätze ohne Überlappung, von hinten nach vorn sortiert. */
export function plots(p, n, rx, ry, dx = 6, dy = 3) {
  const out = [];
  for (let tries = 0; tries < 90 && out.length < n; tries++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng());
    const x = Math.cos(a) * rx * d, y = Math.sin(a) * ry * d;
    if (out.every((q) => Math.abs(q[0] - x) > dx || Math.abs(q[1] - y) > dy)) out.push([x, y]);
  }
  return out.sort((a, b) => a[1] - b[1]);
}

function well(p, x, y) {
  p.card(x, y, () => wellArt(p, x, y));
}
function wellArt(p, x, y) {
  p.group();
  shape(p, 0, T.STONE, [[x - 1, y], [x - 1, y - 1], [x + 1, y - 1], [x + 1, y]], 0.18); p.add(2, T.INK, oval(x, y - 1, 1, 0.32, 10)); p.add(3, T.WATER, oval(x, y - 0.95, 0.75, 0.2, 10));
  for (const s of [-0.85, 0.85]) p.add(4, T.BARK_D, rect(x + s - 0.1, y - 2.8, x + s + 0.1, y - 1));
  shape(p, 4, T.THATCH_D, [[x - 1.4, y - 2.6], [x, y - 3.7], [x + 1.4, y - 2.6]], 0.16);
}
function haystack(p, x, y, s = 1) {
  p.card(x, y, () => haystackArt(p, x, y, s));
}
function haystackArt(p, x, y, s = 1) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.5 * s, y, 1.7 * s, 0.4 * s, 10));
  const r = domeRing(x, y, 1.35 * s, 2.1 * s, 9); shape(p, 1, T.THATCH, r, 0.18); p.add(3, T.THATCH_D, clip(r, x + 0.5 * s, y - 3, x + 0.3 * s, y));
  for (const f of [-0.5, 0, 0.45]) line(p, 4, T.HATCH, [[x + f * s, y - 0.2], [x + f * 0.5 * s, y - 1.5 * s]], 0.09);
}
function woodpile(p, x, y) {
  p.card(x, y, () => woodpileArt(p, x, y));
}
function woodpileArt(p, x, y) {
  p.group(); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { shape(p, 0, T.BARK_L, oval(x + (i + r / 2) * 0.72, y - 0.35 - r * 0.6, 0.34, 0.32, 8), 0.12); p.add(2, T.BARK, oval(x + (i + r / 2) * 0.72, y - 0.35 - r * 0.6, 0.12, 0.11, 6)); }
}
function garden(p, x, y) {
  p.flat(() => gardenArt(p, x, y));
}
function gardenArt(p, x, y) {
  p.group(); for (let r = 0; r < 3; r++) { p.add(0, T.EARTH, rect(x - 1.7 + r * 0.2, y + r * 0.75, x + 1.7 + r * 0.2, y + 0.45 + r * 0.75)); for (let i = 0; i < 6; i++) p.add(1, i % 3 === r ? T.ROOF_R : T.LEAF_M, oval(x - 1.4 + i * 0.56 + r * 0.2, y + 0.1 + r * 0.75, 0.22, 0.24, 6)); }
}
export function windmill(p, x, y) {
  p.card(x, y, () => windmillArt(p, x, y));
}
function windmillArt(p, x, y) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.8, y, 2.8, 0.6, 12));
  const b = [[x - 1.9, y], [x - 1.2, y - 6], [x + 1.2, y - 6], [x + 1.9, y]]; shape(p, 1, T.WHITE, b, 0.26); p.add(3, T.WHITE_D, clip(b, x + 0.5, y - 6, x + 0.5, y));
  p.add(4, T.INK, archRing(x, y, 1.3, 1.9)); p.add(5, T.BARK, archRing(x, y, 1, 1.7)); p.add(4, T.INK, oval(x, y - 3.4, 0.45, 0.5, 9));
  shape(p, 4, T.THATCH_D, [[x - 1.7, y - 5.8], [x, y - 8.2], [x + 1.7, y - 5.8]], 0.22);
  const a0 = p.rng() * 1.5, cx = x, cy = y - 6.2;
  for (let i = 0; i < 4; i++) {
    const a = a0 + (i * TAU) / 4, c = Math.cos(a), s = Math.sin(a);
    shape(p, 7, T.WHITE, [[cx + c * 1 - s * 0.1, cy + s * 1 + c * 0.1], [cx + c * 4.6 - s * 0.1, cy + s * 4.6 + c * 0.1], [cx + c * 4.6 - s * 1.2, cy + s * 4.6 + c * 1.2], [cx + c * 1 - s * 1, cy + s * 1 + c * 1]], 0.13);
    line(p, 9, T.BARK_D, [[cx, cy], [cx + c * 4.9, cy + s * 4.9]], 0.24);
  }
  p.add(10, T.BARK_D, oval(cx, cy, 0.42, 0.42, 9));
}
const EXTRAS = { well: (p, x, y) => well(p, x, y), hay: (p, x, y) => haystack(p, x, y, span(p, 0.8, 1.1)), wood: (p, x, y) => woodpile(p, x - 1, y), garden: (p, x, y) => garden(p, x, y - 0.6) };

/** Grundrisse: Straße, Anger, Haufendorf, Zeile, Streuhöfe. Jeder liefert Hausplätze und Wege. */
const LAYOUTS = {
  street(p, n, k) {
    const t = span(p, -0.32, 0.32), bow = span(p, -3, 3), L = 5 + n * 1.5;
    const at = (f) => [f * L, f * L * t + bow * (1 - f * f) - bow * 0.5];
    const spots = [];
    for (let i = 0; i < n; i++) { const [x, y] = at(-0.88 + (1.76 * (i + 0.5)) / n + span(p, -0.05, 0.05)); spots.push([x, y + (i % 2 ? 3.6 : -1.7) * k + span(p, -0.5, 0.5)]); }
    return { spots, paths: [[at(-1.15), at(-0.4), at(0.4), at(1.15)]] };
  },
  green(p, n, k) {
    const rx = 5.5 + n * 0.7, ry = (2.6 + n * 0.32) * k, a0 = p.rng() * TAU, out = p.rng() * TAU;
    const spots = Array.from({ length: n }, (_, i) => { const a = a0 + ((i + span(p, -0.2, 0.2)) / n) * TAU * 0.92; return [Math.cos(a) * rx, Math.sin(a) * ry + 1]; });
    return { spots, center: [0, 1.4], paths: [[[Math.cos(out) * rx * 0.3, 1.4], [Math.cos(out) * rx, Math.sin(out) * ry + 1], [Math.cos(out + 0.3) * rx * 1.7, Math.sin(out + 0.3) * ry * 1.8 + 1]]] };
  },
  heap(p, n, k) {
    const s = p.rng() < 0.5 ? -1 : 1;
    return { spots: plots(p, n, 4.5 + n * 0.95, (2.2 + n * 0.45) * k, 5.2, 2.6 * k), paths: [[[s * 3, 2], [s * 9, span(p, 1, 5)], [s * 15, span(p, -3, 7)]]] };
  },
  row(p, count, k) {
    const n = Math.min(count, 4), s = p.rng() < 0.5 ? -1 : 1, L = 4 + n * 2.6, arc = span(p, 2.5, 7) * s;
    const at = (f, d) => [f * L, arc * (1 - f * f) * 0.8 + d];
    const spots = Array.from({ length: n }, (_, i) => at(n === 1 ? 0 : -0.9 + (1.8 * i) / (n - 1), span(p, -1.3, 1.3) * k));
    return { spots, paths: [[at(-1.1, 1.6), at(-0.4, 1.9), at(0.4, 1.9), at(1.1, 1.6)]] };
  },
  farms(p, n, k) {
    const spots = plots(p, Math.min(n, 4), 13, 6 * k, 9, 3.4 * k);
    return { spots, paths: spots.slice(1).map((q, i) => [spots[i], [(q[0] + spots[i][0]) / 2 + span(p, -2, 2), (q[1] + spots[i][1]) / 2 + span(p, -1, 1.5)], q]) };
  },
};
const LAYOUT_NAMES = ["street", "green", "heap", "heap", "row", "farms"];
export const LEAFY = Array.from({ length: 10 }, (_, i) => `tree_leaf_${i}`);

/** Allgemeines Dorf: Grundriss wählen, dann Häuser und Beiwerk nach Tiefe gemischt zeichnen. */
export function hamlet(p, o) {
  const n = o.n ?? pick(p, [2, 3, 3, 4, 4, 5, 6, 7, 9]), plan = LAYOUTS[pick(p, o.plans ?? LAYOUT_NAMES)](p, n, o.k ?? 1);
  const rx = Math.max(...plan.spots.map((q) => Math.abs(q[0]))) + 5;
  if (o.tuft !== null) tufts(p, 0, 0.6, rx * 0.9, 5.4, o.tuft);
  for (const q of plan.paths) if (q.length > 2) path(p, q, span(p, 0.9, 1.4), 0.8);
  const things = plan.spots.map(([x, y], i) => [y, () => o.house(p, x, y, i)]);
  if (o.main && p.rng() < (o.mainP ?? 0.6)) { const i = Math.floor(p.rng() * things.length), [x, y] = plan.spots[i]; things[i] = [y, () => o.main(p, x, y)]; }
  const clear = (x, y, dx, dy) => plan.spots.every((q) => Math.abs(q[0] - x) > dx || y - q[1] > dy || q[1] - y > dy * 0.8);
  const scatter = (count, dx, dy, w, draw) => {
    for (let t = 0; t < 14 && count > 0; t++) { const x = span(p, -w, w), y = span(p, -5, 7); if (clear(x, y, dx, dy)) { things.push([y, () => draw(x, y)]); count--; } }
  };
  if (plan.center) { const [x, y] = plan.center; things.push([y, () => (p.rng() < 0.5 ? well(p, x, y) : nature(p, pick(p, o.tree ?? LEAFY), x, y, 4.6, 6))]); }
  scatter(Math.floor(p.rng() * 3), 3.8, 2.2, rx * 0.8, (x, y) => EXTRAS[pick(p, o.extras ?? ["wood"])](p, x, y));
  scatter(o.trees ?? Math.floor(p.rng() * 5), 3.6, 3, rx + 2, (x, y) => { const h = span(p, 4.6, 7.4); (o.plant ?? ((a, b) => nature(p, pick(p, o.tree ?? LEAFY), a, b, h * 0.74, h)))(x, y, h); });
  if (o.beast) scatter(o.beast.n, 3.4, 1.8, rx + 1, o.beast.draw);
  things.sort((a, b) => a[0] - b[0]).forEach((t) => t[1]());
  return { rx };
}

/** Pfahlreihe entlang eines Linienzugs, dicht als Palisade oder weit als Koppelzaun mit Latten. */
export function palisade(p, pts, h, gap = 0.75) {
  either(p, () => palisadeArt(p, pts, h, gap), () => {
    const c = chaikin(pts, 1, false);
    for (let i = 1; i < c.length; i++) stakes(p, c[i - 1], c[i], h, gap);
  });
}
function palisadeArt(p, pts, h, gap = 0.75) {
  p.group(); const c = chaikin(pts, 1, false);
  if (gap > 1) for (const f of [0.4, 0.8]) line(p, 0, T.BARK_L, c.map(([x, y]) => [x, y - h * f]), 0.18);
  let left = 0;
  for (let i = 1; i < c.length; i++) {
    const [a, b] = [c[i - 1], c[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left < len; left += gap) { const x = lerp(a[0], b[0], left / len), y = lerp(a[1], b[1], left / len), k = h * span(p, 0.85, 1.12); shape(p, 1, T.BARK_L, [[x - 0.16, y], [x - 0.15, y - k], [x, y - k - 0.25], [x + 0.15, y - k], [x + 0.16, y]], 0.09); }
    left -= len;
  }
}
export const COATS = [T.BARK, T.BARK, T.BARK_L, T.BARK_D, T.WHITE, T.ROCK_L, T.THATCH_D];
/** Weidepferd: steht oder grast, blickt zufällig nach links oder rechts. */
export function horse(p, x, y, coat) {
  figure(p, x, y, span(p, 0.29, 0.33), p.rng() < 0.5 ? -1 : 1, coat, { graze: p.rng() < 0.5, mane: coat === T.THATCH_D ? T.WHITE_D : T.BARK_D });
}
