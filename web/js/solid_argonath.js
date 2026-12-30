/**
 * Die Argonath als Körper (solid_argonath.js): Isildur und Anárion, gut zehn Daten-Pixel hoch, auf Sockeln, die im Wasser des
 * Anduin gründen. Beide schauen nach Norden, den Booten entgegen: die linke Hand mit der Fläche nach außen erhoben, in der
 * rechten die Axt, auf dem Haupt Helm und Krone, vom Wetter zerfressen. Die Schlucht
 * mit ihren Steilwänden gehört zum Gelände (gebirge/rand/gebirge.js). Maße in Daten-Pixeln um den Ort aus orte/wahrzeichen.js.
 *
 * Stoffe: ROOF Stein der Könige (glatt, ohne Quaderlagen), STONE Sockel, ROCK Fels.
 */

import { EDGE, STUFF, Solid, lerp3 } from "./solid_kit.js";
import { TAU, dice, frameAt } from "./solid_parts.js";
import { boulder, noiseOf, rounded } from "./solid_slope.js";

const FIGURE = STUFF.ROOF, NORTH = -Math.PI / 2, K = 0.74; // K: eine Einheit der Figur in Daten-Pixeln, sie ist 10 Einheiten hoch
const PLINTH = 2.7; // Höhe der Sockel
/** Mitte der Sockel: links Isildur am Westufer, rechts Anárion am Ostufer. */
const KINGS = [{ x: -3.55, y: 0.1, seed: 5, crown: [1, 0.55, 0.9, 0.35, 1, 0.8, 0.25, 0.9] }, { x: 3.95, y: 0.3, seed: 8, crown: [0.8, 1, 0.3, 0.95, 0.6, 1, 0.9, 0.2] }];

/** Schlauch längs der Punkte [u, v, z, Breite, Tiefe], etwa ein Arm. */
function limb(b, put, pts, n, stuff = FIGURE) {
  const rings = pts.map(([u, v, z, w, d = w], i) => {
    const a = pts[Math.max(0, i - 1)], e = pts[Math.min(pts.length - 1, i + 1)], t = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], l = Math.hypot(...t) || 1, [tx, ty, tz] = t.map((q) => q / l);
    const flat = Math.hypot(tz, ty) || 1, s = [0, tz / flat, -ty / flat], r = [ty * s[2] - tz * s[1], tz * s[0] - tx * s[2], tx * s[1] - ty * s[0]]; // zwei Richtungen quer zum Arm
    return Array.from({ length: n }, (_, k) => { const q = (k / n) * TAU, c = Math.cos(q) * w, f = Math.sin(q) * d; return put(u + r[0] * c + s[0] * f, v + r[1] * c + s[1] * f, z + r[2] * c + s[2] * f); });
  });
  b.loft(rings, { stuff, edge: EDGE.NONE }).cap(rings[0], stuff).cap(rings.at(-1), stuff);
}

/** Ein König. u quer (seine rechte Seite), v nach vorn, z hoch, alles in Einheiten der Figur. */
function king(b, { x, y, seed, crown }, plain) {
  const rng = dice(seed), worn = noiseOf(dice(seed + 40)), at = frameAt([x, y, PLINTH], NORTH), put = (u, v, z) => at(u * K, v * K, z * K), n = plain ? 12 : 28;
  const from = b.data.length;
  /** Schnitt durch das Gewand: Höhe, halbe Breite, halbe Tiefe, Versatz nach vorn, Tiefe der Falten. */
  const cut = ([z, w, d, f = 0, fold = 0]) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a), q = 1 + (plain ? 0 : fold * Math.cos(i * Math.PI * 0.5 + 0.6) + 0.035 * worn(i * 0.45, z * 0.7)); // jede vierte Ecke liegt in einer Falte
    return put(Math.sign(c) * Math.abs(c) ** 0.8 * w * q, f + Math.sign(s) * Math.abs(s) ** 0.8 * d * q, z);
  });
  const robe = plain
    ? [[0, 1.75, 1.4], [3, 1.4, 1.05], [5.4, 1.15, 0.85], [6.9, 1.5, 0.85], [7.6, 1.0, 0.6], [8, 0.42, 0.42]]
    : [[0, 1.72, 1.42, 0, 0.09], [0.35, 1.62, 1.3, 0, 0.1], [2, 1.46, 1.12, 0, 0.09], [3.8, 1.32, 0.98, 0, 0.07], [5.1, 1.16, 0.86, 0, 0.045], [5.22, 1.22, 0.92], [5.55, 1.2, 0.9], [5.67, 1.13, 0.84, 0.02, 0.02], [6.5, 1.36, 0.92, 0.05, 0.02], [7.05, 1.5, 0.86, 0.02, 0.02], [7.45, 1.36, 0.72], [7.7, 0.95, 0.56], [7.86, 0.5, 0.45, 0.04], [8.2, 0.42, 0.42, 0.08]];
  b.loft(robe.map(cut), { stuff: FIGURE, edge: EDGE.NONE });
  // Mantel: fällt von den Schultern über den Rücken bis auf den Sockel, unten weiter als das Gewand
  const M = plain ? 6 : 16, hang = plain ? [[0, 2.15, 1.85], [3.8, 1.75, 1.35], [7.1, 1.66, 1.02], [7.75, 0.95, 0.66]] : [[0, 2.16, 1.9, 0.09], [0.9, 2.02, 1.72, 0.09], [2.6, 1.86, 1.5, 0.08], [4.6, 1.72, 1.28, 0.06], [6.2, 1.68, 1.12, 0.035], [7.1, 1.66, 1.0, 0.01], [7.5, 1.45, 0.86, 0], [7.82, 0.92, 0.66, 0]];
  const coat = hang.map(([z, w, d, fold = 0]) => Array.from({ length: M + 1 }, (_, i) => { const a = Math.PI * (0.94 + (i / M) * 1.12), q = 1 + (plain ? 0 : fold * Math.cos(i * Math.PI * 0.5) + 0.03 * worn(i * 0.5 + 20, z * 0.6)); return put(Math.cos(a) * w * q, Math.sin(a) * d * q + 0.12, z); }));
  for (let k = 0; k + 1 < coat.length; k++) for (let i = 0; i < M; i++) b.quad(coat[k][i], coat[k][i + 1], coat[k + 1][i + 1], coat[k + 1][i], FIGURE, EDGE.NONE);
  // Linker Arm: angewinkelt erhoben, die Hand flach gegen Norden. Der weite Ärmel hängt vom Unterarm
  const side = plain ? 5 : 9;
  limb(b, put, [[-1.05, 0, 7.2, 0.5], [-1.85, 0.25, 6.75, 0.46], [-2.35, 0.6, 6.7, 0.42], [-2.45, 0.95, 7.45, 0.34], [-2.42, 1.15, 8.15, 0.24]], side);
  limb(b, put, [[-2.42, 1.15, 8.1, 0.24, 0.15], [-2.42, 1.2, 8.45, 0.36, 0.13], [-2.42, 1.22, 8.85, 0.36, 0.11], [-2.42, 1.2, 9.3, 0.27, 0.08]], side);
  if (!plain) {
    limb(b, put, [[-2.1, 1.18, 8.4, 0.11], [-1.94, 1.22, 8.62, 0.1], [-1.88, 1.24, 8.85, 0.06]], 5); // Daumen
    const [e, w] = [[-2.42, 0.72, 6.75], [-2.45, 1.02, 7.65]];
    for (const s of [-0.26, 0.26]) b.quad(put(e[0] + s, e[1] - 0.2, 5.2), put(w[0] + s, w[1] + 0.1, 6.0), put(w[0] + s * 0.9, w[1] + 0.12, w[2]), put(e[0] + s * 0.9, e[1] - 0.25, e[2]), FIGURE, EDGE.NONE);
    b.quad(put(e[0] - 0.26, e[1] - 0.2, 5.2), put(e[0] + 0.26, e[1] - 0.2, 5.2), put(w[0] + 0.26, w[1] + 0.1, 6.0), put(w[0] - 0.26, w[1] + 0.1, 6.0), FIGURE, EDGE.NONE);
    b.quad(put(e[0] - 0.26, e[1] - 0.2, 5.2), put(e[0] + 0.26, e[1] - 0.2, 5.2), put(e[0] + 0.24, e[1] - 0.25, e[2]), put(e[0] - 0.24, e[1] - 0.25, e[2]), FIGURE, EDGE.NONE);
    b.quad(put(w[0] - 0.26, w[1] + 0.1, 6.0), put(w[0] + 0.26, w[1] + 0.1, 6.0), put(w[0] + 0.24, w[1] + 0.12, w[2]), put(w[0] - 0.24, w[1] + 0.12, w[2]), FIGURE, EDGE.NONE);
  }
  // Rechter Arm: hält die Axt, deren Stiel auf dem Sockel steht
  limb(b, put, [[1.05, 0, 7.2, 0.5], [1.8, 0.2, 6.5, 0.46], [2.08, 0.5, 5.5, 0.42], [2.18, 1.1, 5.25, 0.32], [2.22, 1.4, 5.3, 0.26]], side);
  const HA = [2.26, 1.5];
  limb(b, put, [[...HA, 0, 0.13], [...HA, 7.5, 0.12], [...HA, 7.85, 0.05]], plain ? 4 : 6);
  const blade = [[0.08, 6.75], [0.62, 6.35], [0.92, 6.7], [1.0, 7.15], [0.86, 7.6], [0.55, 7.75], [0.08, 7.35], [-0.42, 7.22], [-0.42, 6.9]], face = (s) => blade.map(([u, z]) => put(HA[0] + u, HA[1] + s * (u > 0.7 ? 0.03 : 0.11), z)); // Schneide nach außen, hinten der Schlagkopf
  for (const f of [face(-1), face(1)]) for (let i = 1; i + 1 < f.length; i++) b.quad(f[0], f[i], f[i + 1], lerp3(f[0], f[i + 1], 0.01), FIGURE, EDGE.NONE);
  { const [l, r] = [face(-1), face(1)]; l.forEach((_, i) => { const j = (i + 1) % l.length; b.quad(l[i], l[j], r[j], r[i], FIGURE, EDGE.NONE); }); }
  // Haupt mit Bart, Brauen und Nase
  const skull = (z, w, d, f) => Array.from({ length: plain ? 8 : 14 }, (_, i, a = (i / (plain ? 8 : 14)) * TAU) => put(Math.cos(a) * w, f + Math.sin(a) * d, z)), P = 0.14;
  b.loft([skull(7.9, 0.4, 0.42, P), skull(8.25, 0.5, 0.56, P), skull(8.7, 0.56, 0.62, P), skull(9.1, 0.57, 0.63, P)], { stuff: FIGURE, edge: EDGE.NONE });
  if (!plain) {
    const beard = (z, w, d, f) => Array.from({ length: 10 }, (_, i, a = (i / 10) * TAU) => put(Math.cos(a) * w * (1 + 0.1 * Math.cos(i * Math.PI)), f + Math.sin(a) * d, z));
    b.loft([beard(6.15, 0.05, 0.05, 1.0), beard(6.6, 0.3, 0.16, 0.92), beard(7.4, 0.5, 0.24, 0.78), beard(8.1, 0.5, 0.26, 0.6), beard(8.42, 0.34, 0.16, 0.62)], { stuff: FIGURE, edge: EDGE.NONE });
    b.quad(put(-0.11, 0.74, 8.44), put(0.11, 0.74, 8.44), put(0.05, 0.78, 8.86), put(-0.05, 0.78, 8.86), FIGURE, EDGE.NONE);
    for (const s of [-1, 1]) { b.quad(put(s * 0.11, 0.74, 8.44), put(0, 0.94, 8.46), put(0, 0.8, 8.86), put(s * 0.05, 0.78, 8.86), FIGURE, EDGE.NONE); b.quad(put(s * 0.1, 0.785, 8.66), put(s * 0.36, 0.67, 8.68), put(s * 0.36, 0.69, 8.82), put(s * 0.1, 0.8, 8.84), STUFF.DARK, EDGE.NONE); }
  }
  // Helm und Krone, die Zacken zum Teil abgebrochen
  const H = plain ? 8 : 16, helm = (z, r) => Array.from({ length: H }, (_, i, a = (i / H) * TAU) => put(Math.cos(a) * r, P + Math.sin(a) * r * 1.08, z));
  b.loft([helm(8.86, 0.62), helm(9.0, 0.72), helm(9.22, 0.7), helm(9.24, 0.6), helm(9.6, 0.5), helm(9.85, 0.26)], { stuff: FIGURE, edge: EDGE.NONE }).cap(helm(9.85, 0.26), FIGURE);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, h = 0.25 + 0.6 * crown[i], p = (o, r, z) => put(Math.cos(a + o) * r, P + Math.sin(a + o) * r * 1.08, z), tip = h > 0.7 ? 0.02 : 0.2; const low = [p(-0.3, 0.72, 9.1), p(0.3, 0.72, 9.1), p(0.3, 0.6, 9.1), p(-0.3, 0.6, 9.1)], top = [p(-tip, 0.78, 9.15 + h), p(tip, 0.78, 9.15 + h * 0.86), p(tip, 0.7, 9.15 + h * 0.86), p(-tip, 0.7, 9.15 + h)]; b.loft([low, top], { stuff: FIGURE, edge: EDGE.NONE }).cap(top, FIGURE); }
  rounded(b, from, 0.55);
  // Sockel: zwei Stufen aus großen Quadern, unten vom Wasser ausgewaschen
  const tier = (w, d, z) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => { const [px, py] = frameAt([x, y], NORTH)(u, v); return [px, py, z]; });
  b.loft([tier(1.86, 1.75, -0.8), tier(1.76, 1.65, 1.9), tier(1.82, 1.71, 1.95), tier(1.82, 1.71, 2.15), tier(1.78, 1.6, 2.2), tier(1.76, 1.58, PLINTH)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(tier(1.76, 1.58, PLINTH), STUFF.STONE);
  if (plain) return;
  for (let i = 0; i < 9; i++) { const a = rng() * TAU, [px, py] = frameAt([x, y], NORTH)(Math.cos(a) * 2.05, Math.sin(a) * 1.95); boulder(b, [px, py, 0], 0.16 + rng() * 0.22, rng); } // Blöcke im Wasser um den Fuß
}

/** Die beiden Könige. In der Übersicht stehen sie vergrößert da. */
export function buildArgonath(plain = false) {
  const b = new Solid();
  for (const k of KINGS) king(b, k, plain);
  return b;
}
