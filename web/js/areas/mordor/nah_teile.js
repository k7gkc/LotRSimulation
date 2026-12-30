/**
 * Kleinteile für den Blick aus der Nähe: Steine, Gefäße, Stoffe, Werkzeug, bloße Füße, Halme.
 * Maß der Stufe 6: 1 Einheit sind bei scale 0.4 rund 5 Bildpunkte bei 24x. Feiner als 0.12 wird nichts gezeichnet.
 */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { tube } from "./wesen.js";

export const HALB = fx({ a: 0.5 }), HAUCH = fx({ soft: true, a: 0.45 }), SCHEIN = fx({ soft: true, a: 0.6 }), LASUR = fx({ a: 0.32 });
export const r = (p, a, b) => a + p.rng() * (b - a);
export const pick = (p, list) => list[Math.floor(p.rng() * list.length)];

/** Kantiger Stein: Licht links oben, Schatten rechts. */
export function fels(p, x, y, w, h, t = T.STONE, d = T.ASH, l = T.STONE_L, ink = 0.14) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.2, y + 0.05, w * 0.62, w * 0.14, 10));
  const j = () => r(p, -0.06, 0.06), a = [[-0.5, 0.02], [-0.46 + j(), -0.5], [-0.2 + j(), -0.92], [0.14 + j(), -1], [0.42 + j(), -0.62], [0.52, 0.02]].map(([u, v]) => [x + u * w, y + v * h]);
  const m = [x + 0.08 * w, y - 0.6 * h];
  shape(p, 1, t, a, ink); p.add(3, d, [m, a[3], a[4], a[5], [x + 0.12 * w, y + 0.02 * h]]); p.add(3, l, [a[1], a[2], a[3], m, [x - 0.24 * w, y - 0.48 * h]]);
}
/** Ein paar Brocken und Kiesel, damit ein Fuß im Gelände ausläuft. */
export function kies(p, x, y, rx, ry, n, tones = [T.STONE, T.ROCK_D, T.STONE_L]) {
  p.group(); for (let i = 0; i < n; i++) { const a = p.rng() * 6.28, k = 0.55 + p.rng() * 0.5, s = r(p, 0.14, 0.34); p.add(0, pick(p, tones), oval(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, s, s * 0.62, 6)); }
}
/** Trockene Halme in Büscheln. */
export function halme(p, x, y, n, h, tone = T.THATCH_D, breit = 0.8) {
  p.group(); for (let i = 0; i < n; i++) { const u = x + r(p, -breit, breit), l = h * r(p, 0.6, 1.1), d = r(p, -0.35, 0.45) * l; line(p, 0, tone, [[u, y], [u + d * 0.35, y - l * 0.6], [u + d, y - l]], 0.15, 0.04); }
}
/** Bloßer Fuß: Ballen, Ferse, Zehen. a: Richtung, s: Größe */
export function fuss(p, x, y, a, s, tone = T.TOWER_D, f = HALB, toes = 5) {
  const c = Math.cos(a), n = Math.sin(a), at = (pts) => pts.map(([u, v]) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s * 0.7]);
  p.add(0, tone, at(chaikin([[-1, -0.3], [-0.9, 0.3], [0, 0.24], [0.8, 0.46], [1, 0], [0.8, -0.46], [0, -0.3]], 1)), f);
  for (let i = 0; i < toes; i++) p.add(0, tone, at(oval(1.25 - Math.abs(i - 1) * 0.07, -0.4 + i * (0.8 / (toes - 1)), 0.17, 0.12, 6)), f);
}
/** Krug oder Kessel auf dem Boden. */
export function krug(p, x, y, w, h, t = T.EARTH, d = T.BARK, o = {}) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.25, y, w * 0.7, w * 0.17, 9));
  shape(p, 1, t, chaikin([[x - w * 0.3, y], [x - w * 0.5, y - h * 0.5], [x - w * 0.24, y - h * 0.82], [x - w * 0.3, y - h], [x + w * 0.3, y - h], [x + w * 0.24, y - h * 0.82], [x + w * 0.5, y - h * 0.5], [x + w * 0.3, y]], 1), 0.12);
  p.add(3, d, chaikin([[x + w * 0.08, y], [x + w * 0.2, y - h * 0.5], [x + w * 0.1, y - h * 0.8], [x + w * 0.24, y - h * 0.82], [x + w * 0.5, y - h * 0.5], [x + w * 0.3, y]], 1)); p.add(4, T.INK, oval(x, y - h * 0.97, w * 0.24, w * 0.07, 9));
  if (o.band !== undefined) line(p, 4, o.band, [[x - w * 0.44, y - h * 0.56], [x, y - h * 0.5], [x + w * 0.44, y - h * 0.56]], h * 0.09);
}
/** Offener Bottich aus Dauben, gefüllt. */
export function bottich(p, x, y, w, h, fill, t = T.BARK_L, d = T.BARK) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.2, y + 0.05, w * 0.62, w * 0.17, 12));
  shape(p, 1, t, [[x - w * 0.5, y - h], [x + w * 0.5, y - h], [x + w * 0.44, y - 0.05], [x + w * 0.2, y + w * 0.1], [x - w * 0.2, y + w * 0.1], [x - w * 0.44, y - 0.05]], 0.14); p.add(3, d, [[x + w * 0.16, y - h], [x + w * 0.5, y - h], [x + w * 0.44, y - 0.05], [x + w * 0.2, y + w * 0.1]]);
  for (const f of [0.28, 0.72]) line(p, 4, T.ROCK_D, [[x - w * 0.46, y - h * f], [x, y - h * f + w * 0.1], [x + w * 0.46, y - h * f]], h * 0.09);
  for (const u of [-0.28, -0.06]) line(p, 4, T.HATCH, [[x + u * w, y - h * 0.9], [x + u * w * 0.9, y]], 0.09);
  shape(p, 5, d, oval(x, y - h, w * 0.5, w * 0.16, 16), 0.12); p.add(7, fill, oval(x, y - h + w * 0.02, w * 0.42, w * 0.115, 14)); p.add(8, T.WHITE, oval(x - w * 0.14, y - h, w * 0.14, w * 0.025, 8), LASUR);
}
/** Liegendes Fass, Boden zum Betrachter. mark: Zeichen auf dem Boden, als Striche [[x, y], …] in -1 … 1 */
export function fass(p, x, y, w, h, mark, tone = T.GOLD_D) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.15, y + 0.1, w * 0.62, h * 0.14, 12));
  shape(p, 1, T.BARK_L, chaikin([[x - w * 0.42, y - h * 0.96], [x, y - h * 1.06], [x + w * 0.5, y - h * 0.94], [x + w * 0.54, y - h * 0.5], [x + w * 0.5, y - 0.02], [x, y + 0.08], [x - w * 0.42, y]], 1), 0.15);
  p.add(3, T.BARK, [[x - w * 0.4, y - h * 0.34], [x + w * 0.52, y - h * 0.32], [x + w * 0.5, y - 0.02], [x, y + 0.04], [x - w * 0.42, y]]);
  for (const u of [-0.1, 0.3]) line(p, 4, T.ROCK_D, chaikin([[x + u * w, y - h * 1.02], [x + (u + 0.05) * w, y - h * 0.5], [x + u * w, y + 0.02]], 1, false), w * 0.055);
  shape(p, 5, T.BARK_L, oval(x - w * 0.38, y - h * 0.49, h * 0.3, h * 0.48, 16), 0.14); p.add(7, T.THATCH_D, oval(x - w * 0.38, y - h * 0.49, h * 0.23, h * 0.39, 14));
  for (const s of mark ?? []) line(p, 8, tone, s.map(([u, v]) => [x - w * 0.38 + u * h * 0.17, y - h * 0.49 + v * h * 0.28]), h * 0.06);
}
/** Offener Reif aus zwei Bögen. Ein geschlossener Strich würde die Mitte füllen. */
export function reif(p, l, tone, x, y, rx, ry, w, f) {
  for (const s of [0, Math.PI]) line(p, l, tone, Array.from({ length: 11 }, (_, i) => [x + Math.cos(s + (i / 10) * 3.18) * rx, y + Math.sin(s + (i / 10) * 3.18) * ry]), w, w, f);
}
/** Speichenrad. sq: Stauchung in der Breite, broken: ein Stück fehlt */
export function rad(p, x, y, R, sq = 1, o = {}) {
  const at = (a, k) => [x + Math.cos(a) * R * k * sq, y + Math.sin(a) * R * k], a0 = o.broken ? 0.5 : 0, a1 = o.broken ? 5.4 : 6.2832, n = 20, arc = (k) => Array.from({ length: n + 1 }, (_, i) => at(lerp(a0, a1, i / n), k));
  p.group(); for (let i = 0; i < (o.spokes ?? 8); i++) { const a = (i / (o.spokes ?? 8)) * 6.2832 + 0.2; if (o.broken && (a > 5.6 || a < 0.4)) continue; line(p, 1, o.dark ?? T.BARK, [at(a, 0.1), at(a, 0.9)], R * 0.1, R * 0.08); }
  if (o.broken) { line(p, 0, T.INK, arc(0.92), R * 0.27); line(p, 2, o.tone ?? T.BARK_L, arc(0.92), R * 0.17); line(p, 3, o.rim ?? T.ASH, arc(1), R * 0.06); }
  else { reif(p, 0, T.INK, x, y, R * 0.92 * sq, R * 0.92, R * 0.27); reif(p, 2, o.tone ?? T.BARK_L, x, y, R * 0.92 * sq, R * 0.92, R * 0.17); reif(p, 3, o.rim ?? T.ASH, x, y, R * sq, R, R * 0.06); }
  shape(p, 4, o.dark ?? T.BARK, oval(x, y, R * 0.17 * Math.max(sq, 0.6), R * 0.17, 10), R * 0.05);
}
/** Gefallenes oder ausgebreitetes Tuch mit Falten. */
export function tuch(p, pts, tone, dark, folds = [], ink = 0.13) {
  p.group(); p.add(0, T.SHADOW, pts.map(([x, y]) => [x + 0.35, y + 0.25])); shape(p, 1, tone, chaikin(pts, 1), ink);
  for (const f of folds) line(p, 3, dark, chaikin(f, 1, false), 0.3, 0.06);
}
/** Axt, Hammer, Meißel, Messer: Stiel von a nach b, am Ende der Kopf. */
export function werkzeug(p, a, b, kind, w = 0.2) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], n = [-u[1], u[0]], at = (s, t) => [b[0] + u[0] * s + n[0] * t, b[1] + u[1] * s + n[1] * t];
  p.group(); line(p, 0, T.INK, [a, b], w * 1.7); line(p, 1, T.BARK_L, [a, b], w);
  const head = { hammer: [at(-0.35, -0.75), at(0.35, -0.75), at(0.35, 0.75), at(-0.35, 0.75)], axt: [at(-0.3, -0.15), at(0.25, -0.15), at(0.8, 1.2), at(-0.7, 1.3)], messer: [at(-0.1, -0.2), at(2.1, -0.12), at(2.6, 0.1), at(-0.1, 0.26)], meissel: [at(-0.1, -0.18), at(1.3, -0.24), at(1.3, 0.24), at(-0.1, 0.18)] }[kind];
  shape(p, 2, T.STONE, head, 0.11); line(p, 4, T.STONE_L, [head[2], head[3]], 0.13, 0.08);
}
/** Dorniger Strauch aus gebogenen Ranken. */
export function dornen(p, x, y, w, h, tone = T.BARK_D) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.1, y, w * 0.55, w * 0.1, 10));
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 2, e = [x + a * w * 0.5 + r(p, -0.2, 0.2), y - h * r(p, 0.35, 0.7) * (1.1 - Math.abs(a) * 0.5)], m = [x + a * w * 0.28, y - h * r(p, 0.8, 1.05) * (1 - Math.abs(a) * 0.35)];
    const c = chaikin([[x + a * w * 0.1, y], m, e], 2, false); shape(p, i % 2, i % 3 ? tone : T.BARK, tube(c.map(([u, v], j) => [u, v, lerp(0.3, 0.08, j / (c.length - 1))]), 0), 0.05);
    for (let j = 2; j < c.length - 1; j += 2) line(p, 3, T.BARK_L, [c[j], [c[j][0] + (j % 4 ? 0.34 : -0.34), c[j][1] - 0.3]], 0.13, 0.03);
  }
}
