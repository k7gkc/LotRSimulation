/**
 * Eigener Zeichenkasten für den Blick aus der Nähe (nah_kit.js): Menschen, Tiere und Gerät im Bereich
 * Nebelgebirge und Rhovanion.
 *
 * Maß: Ein Mensch ist 10 Einheiten hoch, bei scale 0.22 also gut 2 Daten-Pixel. y = 0 ist der Boden, s = 1 blickt
 * nach rechts, -1 nach links. Licht von links oben, die rechte Seite liegt im Schatten, egal wohin jemand blickt.
 * Gesichter gibt es nicht: Haltung und Umriss tragen.
 */

import { TONE as T, blob, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { TAU, line, oval, shape } from "../../hires_kit.js";

export const W = 0.15; // Kontur für Figuren
const SOFT = fx({ soft: true, a: 0.75 }), FAINT = fx({ soft: true, a: 0.45 }), GLEAM = fx({ soft: true, a: 0.9 });
export const THIN = fx({ a: 0.55 }), VEIL = fx({ a: 0.3 });

/** Versetzt, dreht und spiegelt Punkte einer Zeichnung. */
export const place = (x, y, k = 1, s = 1, r = 0) => {
  const c = Math.cos(r), n = Math.sin(r);
  return (pts) => pts.map(([a, b]) => [x + (a * c - b * n) * k * s, y + (a * n + b * c) * k]);
};
/** Glied mit wechselnder Breite: [[x, y, Breite]]. */
export function limb(pts) {
  const l = [], r = [];
  pts.forEach(([x, y, w], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    l.push([x - ((b[1] - a[1]) / d) * w * 0.5, y + ((b[0] - a[0]) / d) * w * 0.5]);
    r.push([x + ((b[1] - a[1]) / d) * w * 0.5, y - ((b[0] - a[0]) / d) * w * 0.5]);
  });
  return l.concat(r.reverse());
}
/** Knie oder Ellenbogen zwischen a und b, jedes Teilstück l lang, sign bestimmt die Beugerichtung. */
function joint(a, b, l, sign) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * sign;
  return [(a[0] + b[0]) / 2 - (dy / d) * h, (a[1] + b[1]) / 2 + (dx / d) * h];
}

// ---------------------------------------------------------------------------------------------- Boden
/** Schatten am Boden, nach rechts unten versetzt, ohne Rand. */
export function shade(p, x, y, rx, ry) { p.group(); p.add(0, T.SHADOW, oval(x + rx * 0.16, y + ry * 0.2, rx, ry, 18), SOFT); }
/** Verfärbter Boden ohne Rand: Erde, Asche, Ruß, Spreu. */
export function ground(p, x, y, rx, ry, tone = T.EARTH, faint = false) { p.group(); p.add(0, tone, chaikin(blob(x, y, rx, ry, 14, p.rng, 0.2), 1), faint ? FAINT : SOFT); }
/** Lichtschein um ein Feuer oder eine Lampe. */
export function gleam(p, x, y, rx, ry) { p.group(); p.add(0, T.GLOW, oval(x, y, rx, ry, 18), GLEAM); }
/** Feines Gras: einzelne gebogene Halme in Büscheln. h ist die Halmhöhe. */
export function blades(p, x, y, rx, ry, n, h = 0.9, tone = T.LEAF_D) {
  p.group();
  for (let i = 0; i < n; i++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng()), gx = x + Math.cos(a) * rx * d, gy = y + Math.sin(a) * ry * d;
    for (const k of [-0.5, 0.05, 0.55]) { const hh = h * (0.6 + p.rng() * 0.5); line(p, 0, k > 0.3 ? T.HILL_D : tone, [[gx + k * h * 0.2, gy], [gx + k * h * 0.35, gy - hh * 0.6], [gx + k * h * 0.8, gy - hh]], h * 0.12, h * 0.03); }
  }
}
/** Kantiger Stein mit Licht- und Schattenseite, r Breite. */
export function stone(p, x, y, r, h = 0.8, tone = T.STONE, dark = T.ROCK_D, lit = T.STONE_L) {
  const j = () => (p.rng() - 0.5) * 0.16 * r, q = (a, b) => [x + a * r + j(), y + b * r * h + j() * 0.6];
  const [a, b, c, d, e, f] = [q(-1, 0.05), q(-0.78, -0.62), q(-0.15, -1), q(0.55, -0.78), q(0.95, -0.1), q(0.62, 0.16)], g = q(-0.6, 0.2), m = q(0.12, -0.36);
  p.group();
  shape(p, 0, tone, [a, b, c, d, e, f, g], Math.min(0.15, r * 0.14));
  p.add(2, lit, [b, c, m, [lerp(a[0], m[0], 0.4), lerp(a[1], m[1], 0.4)]]);
  p.add(2, dark, [d, e, f, [m[0], f[1]], m]);
}
/** Steinhaufen: n Steine im Umkreis rx. */
export function stones(p, x, y, rx, n, r = 0.7, tone, dark, lit) {
  const s = Array.from({ length: n }, () => [x + (p.rng() + p.rng() - 1) * rx, y + (p.rng() - 0.5) * rx * 0.34, r * (0.5 + p.rng() * 0.75)]).sort((a, b) => a[1] - b[1]);
  for (const [a, b, c] of s) stone(p, a, b, c, 0.75 + p.rng() * 0.2, tone, dark, lit);
}

// ---------------------------------------------------------------------------------------------- Mensch
/** Haltungen: Hüfte, Nacken, Kopf, Füße und Hände. v ist die nahe Seite, h die ferne. */
export const POSE = {
  stand: { hip: [0, -4.9], neck: [0.1, -8.15], head: [0.3, -9.2], fv: [0.55, 0], fh: [-0.6, 0], hv: [0.7, -4.5], hh: [-0.7, -4.6] },
  walk: { hip: [0, -4.85], neck: [0.45, -8.1], head: [0.75, -9.1], fv: [1.5, 0], fh: [-1.6, -0.1], hv: [1.3, -5], hh: [-0.9, -5] },
  run: { hip: [0, -4.7], neck: [1.1, -7.7], head: [1.6, -8.7], fv: [2.1, -0.3], fh: [-2.6, -1.3], hv: [2.3, -6.4], hh: [-1.1, -6] },
  bow: { hip: [-0.5, -4.7], neck: [1.9, -6.9], head: [2.75, -7.3], fv: [0.6, 0], fh: [-0.7, 0], hv: [2.7, -3.4], hh: [2.2, -3.6] },
  kneel: { hip: [-0.3, -2.9], neck: [0.55, -5.9], head: [0.95, -6.85], fv: [0.9, 0], fh: [-2.1, -0.1], hv: [1.9, -3.6], hh: [1.7, -3.9] },
  sit: { hip: [-0.4, -1.3], neck: [0.05, -4.5], head: [0.4, -5.5], fv: [2.5, 0], fh: [2, 0], hv: [1.7, -2.7], hh: [1.5, -2.9] },
  seat: { hip: [-0.3, -2.7], neck: [0.05, -5.9], head: [0.4, -6.9], fv: [1.9, 0], fh: [1.4, 0], hv: [1.6, -3.7], hh: [1.4, -3.9] },
  lift: { hip: [0, -4.8], neck: [-0.1, -8], head: [0.1, -9.1], fv: [0.9, 0], fh: [-0.9, 0], hv: [1.1, -10.6], hh: [0.3, -10.9] },
  shoot: { hip: [-0.1, -4.8], neck: [-0.15, -8.1], head: [0.2, -9.1], fv: [1.3, 0], fh: [-1.2, 0], hv: [-0.3, -7.7], hh: [3, -8.1] },
  fallen: { hip: [0, -0.7], neck: [3.3, -0.7], head: [4.4, -0.65], fv: [-4.6, -0.2], fh: [-4.2, -0.5], hv: [2, 0], hh: [3.6, -0.1] },
};
/**
 * o: pose (Name oder Punkte), coat, legs (Beinkleid), hair | hood | helm (Ton), cloak (Ton), hem (Saumhöhe, 3 Wams, 0.5 Gewand, null ohne),
 * beard (Ton), skin, stout (Breite), belt. Gibt die Hände und den Kopf in Kartenlage zurück.
 */
export function human(p, x, y, k, s, o = {}) {
  const q = { ...(typeof o.pose === "object" ? { ...POSE.stand, ...o.pose } : POSE[o.pose ?? "stand"]), ...o.at }, at = place(x, y, k, s), w = (o.ink ?? W) * k;
  const wide = o.stout ?? 1, coat = o.coat ?? T.BARK_L, legs = o.legs ?? T.BARK_D, skin = o.skin ?? T.SAND_D, hem = o.hem === undefined ? 2.9 : o.hem;
  const lying = o.pose === "fallen", low = ["sit", "seat", "kneel"].includes(o.pose) || lying;
  const ax = q.neck[0] - q.hip[0], ay = q.neck[1] - q.hip[1], al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al, nx = -uy, ny = ux; // Achse und Breite des Rumpfs
  const body = (f, side) => [q.hip[0] + ax * f + nx * side * wide, q.hip[1] + ay * f + ny * side * wide];
  const leg = (foot, l) => { const hip = [q.hip[0] + (foot === q.fv ? 0.15 : -0.1), q.hip[1]], knee = joint(hip, [foot[0], foot[1] - 0.35], 2.5, foot === q.fh && o.pose === "kneel" ? 1 : -1); shape(p, l, legs, at(limb([[...hip, 1.2], [...knee, 0.85], [foot[0], foot[1] - 0.3, 0.55]])), w * 0.7); shape(p, l, T.BARK_D, at(chaikin([[foot[0] - 0.35, foot[1] - 0.75], [foot[0] + 0.25, foot[1] - 0.7], [foot[0] + 0.85, foot[1] - 0.12], [foot[0] + 0.8, foot[1] + 0.05], [foot[0] - 0.4, foot[1] + 0.05]], 1)), w * 0.6); };
  const arm = (hand, l, side) => { const sh = body(0.9, side * 0.55), el = joint(sh, hand, 1.85, 1); shape(p, l, coat, at(limb([[...sh, 1], [...el, 0.75], [...hand, 0.5]])), w * 0.8); p.add(l + 2, skin, at(oval(hand[0], hand[1], 0.3, 0.3, 7))); };
  if (!lying && !o.afloat) shade(p, x, y, (low ? 2.6 : 1.9) * k, 0.45 * k);
  p.group();
  arm(q.hh, 0, -s * s); if (!o.afloat) leg(q.fh, 0);
  if (o.cloak !== undefined) { // Umhang fällt hinter dem Rücken
    const end = lying ? 0 : low ? -0.2 : -(o.cloakHem ?? 1.2), back = Math.min(q.hip[0], q.fh[0]) - 0.8;
    shape(p, 3, o.cloak, at(chaikin([body(1, -0.7), body(0.75, -1.15), [lerp(q.hip[0], back, 0.7) - 0.5, q.hip[1]], [back - 0.4, end], [lerp(back, q.hip[0], 0.6), end + 0.25], [q.hip[0] + 0.4, end - 0.1], body(0.4, 0.4), body(1, 0.5)], 1)), w);
    line(p, 5, T.HATCH, at([body(0.8, -0.8), [lerp(q.hip[0], back, 0.55), q.hip[1] * 0.8], [back + 0.35, end - 0.1]]), 0.16 * k, 0.06 * k);
  }
  p.group(); if (!o.afloat) leg(q.fv, 0);
  p.group();
  const torso = [body(1.02, -0.42), body(0.92, -1), body(0.55, -0.82), body(0, -0.78)], front = [body(0, 0.78), body(0.5, 0.82), body(0.9, 0.92), body(1.02, 0.38)];
  const skirt = hem === null || low ? [body(-0.12, -0.6), body(-0.12, 0.6)] : (() => { const f0 = Math.min(q.fv[0], q.fh[0]), f1 = Math.max(q.fv[0], q.fh[0]), t = 1 - hem / 4.9; return [[lerp(q.hip[0] - 0.8, f0 - 0.75, t) * 1, -hem], [lerp(q.hip[0], (f0 + f1) / 2, t), -hem + 0.18], [lerp(q.hip[0] + 0.8, f1 + 0.6, t), -hem]]; })();
  const full = [...torso, ...skirt, ...front];
  shape(p, 0, coat, at(chaikin(full, 1)), w);
  const dark = s > 0 ? [body(1, 0.35), body(0.5, 0.15), body(0, 0.1), ...(skirt.length > 2 ? [skirt[1], skirt[2]] : [skirt[1]]), ...front] : [body(1, -0.35), body(0.5, -0.1), body(0, -0.1), ...(skirt.length > 2 ? [skirt[1], skirt[0]] : [skirt[0]]), ...torso.slice().reverse()];
  p.add(2, T.SHADOW, at(dark));
  if (hem !== null && !low) for (const d of [-0.4, 0.25]) line(p, 3, T.HATCH, at([body(0.05, d), [lerp(q.hip[0], (q.fv[0] + q.fh[0]) / 2, 0.8) + d * 1.6, -hem - 0.1]]), 0.14 * k, 0.05 * k);
  if (o.belt !== null) p.add(3, o.belt ?? T.BARK_D, at([body(0.1, -0.85), body(0.1, 0.85), body(-0.02, 0.85), body(-0.02, -0.85)]));
  // Kopf: Haar, Haube oder Helm über einem Gesicht ohne Züge
  p.group();
  const hd = place(q.head[0], q.head[1], 1, 1, Math.atan2(ax, -ay) * 0.8), H = (pts) => at(hd(pts));
  if (o.hood !== undefined) { shape(p, 0, o.hood, H(chaikin([[-0.9, 1.35], [-1, 0], [-0.75, -0.95], [0.1, -1.25], [0.75, -0.75], [0.8, 0.2], [0.5, 0.95], [0.3, 1.5]], 1)), w); p.add(2, T.BARK_D, H(chaikin([[0.2, -0.7], [0.72, -0.6], [0.72, 0.2], [0.35, 0.55]], 1))); }
  else {
    shape(p, 0, skin, H(chaikin([[-0.45, 0.9], [-0.68, 0.1], [-0.5, -0.8], [0.35, -0.9], [0.62, -0.3], [0.74, 0.05], [0.55, 0.6], [0.2, 0.95]], 1)), w * 0.8);
    if (o.beard !== undefined) shape(p, 2, o.beard, H(chaikin([[-0.1, 0.1], [0.65, 0.15], [0.85, 0.7], [0.6, 1.7], [0.15, 1.5], [-0.2, 0.7]], 1)), w * 0.6);
    if (o.helm !== undefined) { shape(p, 4, o.helm, H(chaikin([[-0.85, 0.4], [-0.85, -0.5], [-0.1, -1.3], [0.7, -0.65], [0.72, -0.1], [0.05, -0.15], [-0.2, 0.45]], 1)), w * 0.8); p.add(6, T.STONE_L, H([[-0.55, -0.55], [-0.1, -1.1], [0, -1.05], [-0.35, -0.5]])); }
    else shape(p, 4, o.hair ?? T.BARK, H(chaikin([[-0.75, o.long ? 1.7 : 0.85], [-0.95, 0], [-0.65, -0.95], [0.15, -1.15], [0.65, -0.7], [0.55, -0.45], [0, -0.35], [-0.1, 0.35], [-0.3, o.long ? 1.6 : 0.8]], 1)), w * 0.6);
  }
  p.group();
  if (o.cloak !== undefined) shape(p, 0, o.cloak, at(chaikin([body(1.06, -0.7), body(0.98, 0.1), body(1.02, 0.65), body(0.82, 0.95), body(0.72, 0.1), body(0.78, -1.05)], 1)), w * 0.8);
  arm(q.hv, 2, 0.1);
  return { hv: at([q.hv])[0], hh: at([q.hh])[0], head: at([q.head])[0], neck: at([q.neck])[0] };
}
/** Stab, Speer oder Schaft durch eine Hand. up/down: Länge über und unter der Hand. tip: "speer" | "stab" */
export function shaft(p, [x, y], up, down, tip = "stab", tilt = 0, k = 0.3) {
  const a = [x + tilt * up, y - up], b = [x - tilt * down, y + down];
  p.group(); line(p, 0, T.INK, [b, a], k * 1.6); line(p, 1, T.BARK_L, [b, a], k);
  if (tip === "speer") shape(p, 2, T.STONE_L, place(a[0], a[1], k * 2.6, 1, Math.atan(tilt))([[-0.3, 0.1], [-0.36, -0.7], [0, -1.7], [0.36, -0.7], [0.3, 0.1]]), 0.08);
}
export function bowAt(p, [x, y], s, h, drawn = null) {
  p.group(); line(p, 0, T.INK, chaikin([[x - s * 0.5, y - h], [x + s * 0.5, y - h * 0.55], [x + s * 0.3, y], [x + s * 0.5, y + h * 0.55], [x - s * 0.5, y + h]], 2, false), 0.42); line(p, 1, T.BARK_L, chaikin([[x - s * 0.5, y - h], [x + s * 0.5, y - h * 0.55], [x + s * 0.3, y], [x + s * 0.5, y + h * 0.55], [x - s * 0.5, y + h]], 2, false), 0.24);
  line(p, 1, T.WHITE_D, [[x - s * 0.5, y - h], drawn ?? [x - s * 0.5, y], [x - s * 0.5, y + h]], 0.09);
  if (drawn) { line(p, 2, T.BARK_L, [drawn, [x + s * 1.2, y]], 0.16); p.add(3, T.STONE, [[x + s * 1, y - 0.25], [x + s * 1.9, y], [x + s * 1, y + 0.25]]); }
}

// ---------------------------------------------------------------------------------------------- Tiere
const BEAST = { // Umriss von der Schulter über Hals, Kopf, Bauch und Kruppe, Beine [vorn nah, vorn fern, hinten nah, hinten fern]
  horse: {
    body: [[2.4, -10.1], [4.1, -11.9], [5.9, -13.8], [6.1, -14.9], [6.7, -13.8], [7.5, -12.9], [8.9, -10.7], [9.1, -9.9], [8.5, -9.4], [7.7, -9.8], [6.9, -10.9], [6.2, -10.7], [5.4, -8.9], [4.9, -7.3], [4, -5.9], [2.6, -5.3], [0, -5], [-2.4, -5.7], [-4, -5.6], [-5.3, -7.5], [-5.1, -9.3], [-3.9, -10.3], [-2, -10], [0.4, -9.5]],
    graze: [[2.4, -10.1], [4.4, -9.6], [6.4, -7], [7.7, -4.4], [8.4, -3.9], [8.2, -3.2], [8.3, -1.4], [8, -0.3], [7.2, -0.2], [6.9, -0.9], [6.7, -2.6], [5.9, -3.9], [5, -5.4], [4, -5.7], [2.6, -5.3], [0, -5], [-2.4, -5.7], [-4, -5.6], [-5.3, -7.5], [-5.1, -9.3], [-3.9, -10.3], [-2, -10], [0.4, -9.5]],
    legs: [[[3.3, -6.6, 2], [3.3, -3.5, 0.9], [3.1, -1, 0.55], [3.4, -0.05, 0.95]], [[4.1, -6.4, 1.6], [4.6, -3.5, 0.8], [4.5, -1, 0.5], [4.8, -0.05, 0.85]], [[-3.8, -7.2, 3.1], [-3.4, -4.9, 1.5], [-4.6, -3.4, 0.9], [-4.3, -0.9, 0.55], [-4, -0.05, 0.95]], [[-2.9, -6.8, 2.4], [-2.4, -4.8, 1.3], [-3.3, -3.3, 0.8], [-2.8, -0.9, 0.5], [-2.5, -0.05, 0.85]]],
    tail: [[-4.8, -9.7], [-6, -8.6], [-6.4, -6], [-6.1, -3.2], [-5.3, -4.2], [-5.2, -7]], mane: [[6, -14.3], [5, -13.6], [3.4, -11.9], [2.2, -10.2], [3, -9.6], [4.3, -10.9], [5.9, -13]], maneLow: [[7.9, -4.3], [6.6, -7], [4.6, -9.8], [2.3, -10.3], [3.2, -8.9], [4.8, -8.2], [6.2, -6.2]],
  },
  ox: {
    body: [[2.6, -10.8], [4.2, -10.7], [5.6, -10.2], [6.4, -10.4], [7.2, -9.7], [8.2, -7.8], [8.5, -6.9], [7.9, -6.3], [7, -6.7], [6.1, -7.6], [5.2, -6.4], [4.6, -4.8], [3, -4.6], [0, -4.4], [-2.6, -4.9], [-4.4, -5.6], [-5.6, -7.6], [-5.4, -9.8], [-4.2, -10.1], [-1, -9.8], [1.2, -10.1]],
    legs: [[[3.4, -5.6, 2], [3.3, -2.9, 1], [3.2, -0.9, 0.7], [3.4, 0, 1.05]], [[4.3, -5.4, 1.6], [4.6, -2.8, 0.9], [4.5, -0.9, 0.62], [4.7, 0, 0.95]], [[-4, -6.6, 3], [-3.7, -4.2, 1.5], [-4.6, -2.9, 0.95], [-4.3, -0.8, 0.68], [-4.1, 0, 1.05]], [[-3, -6, 2.2], [-2.6, -4, 1.3], [-3.3, -2.8, 0.85], [-2.9, -0.8, 0.6], [-2.7, 0, 0.95]]],
    tail: [[-5.4, -9.5], [-5.95, -8.4], [-6, -5.2], [-6.2, -3.6], [-5.7, -3.5], [-5.6, -5.4], [-5.5, -8.2]], horns: [[[6.3, -10.1], [6.6, -11.6], [7.7, -12.1]], [[5.9, -10.2], [5.5, -11.6], [6.1, -12.4]]],
  },
  deer: {
    body: [[2.2, -9.2], [3.6, -10.4], [4.9, -12.6], [5.4, -13.7], [4.5, -14.4], [5.6, -14.6], [6.3, -14.1], [7.2, -13.3], [8.4, -12.3], [8.5, -11.8], [7.8, -11.6], [6.6, -11.9], [6, -11.5], [5.4, -9.4], [4.7, -7.2], [3.6, -5.9], [1.8, -5.5], [-0.8, -5.9], [-2.6, -6.2], [-4, -6.3], [-4.7, -7.8], [-4.4, -9], [-3.2, -9.5], [-1, -9.1]],
    graze: [[2.2, -9.2], [4, -8.4], [5.8, -5.8], [6.9, -3.6], [6.6, -2.9], [7.3, -2.7], [7.7, -2], [7.7, -0.6], [7.2, -0.2], [6.7, -0.6], [6.1, -2], [5.2, -3.6], [4.3, -5.2], [3.4, -5.8], [1.8, -5.5], [-0.8, -5.9], [-2.6, -6.2], [-4, -6.3], [-4.7, -7.8], [-4.4, -9], [-3.2, -9.5], [-1, -9.1]],
    legs: [[[2.9, -6.6, 1.5], [2.9, -3.6, 0.58], [2.7, -0.8, 0.34], [3, 0, 0.55]], [[3.6, -6.4, 1.2], [4.7, -4, 0.52], [4.3, -1.7, 0.3], [4.1, -0.9, 0.45]], [[-3.4, -7.2, 2.4], [-3, -5, 1], [-4.1, -3.6, 0.58], [-3.8, -0.8, 0.34], [-3.5, 0, 0.55]], [[-2.6, -6.8, 1.9], [-2, -4.9, 0.9], [-3, -3.5, 0.52], [-2.4, -0.8, 0.3], [-2.1, 0, 0.5]]],
    tail: [[-4.2, -9.1], [-5, -8.6], [-5, -7.4], [-4.5, -7.7]],
  },
  wolf: {
    body: [[2.2, -7.5], [3.6, -8.4], [4.8, -9.3], [4.9, -10.2], [5.5, -9.6], [6, -10], [6.3, -9.1], [7.2, -8.4], [8.6, -7.9], [8.7, -7.3], [7.3, -7], [6.3, -7], [5.3, -6.2], [4.6, -4.8], [3.4, -4], [1.2, -4.1], [-1.4, -4.9], [-3.2, -4.8], [-4.3, -6], [-3.9, -7.2], [-2, -7.6], [0.4, -7.2]],
    legs: [[[2.9, -5, 1.6], [2.8, -2.6, 0.75], [2.6, -0.7, 0.5], [3.1, 0, 0.85]], [[3.7, -4.8, 1.3], [4.6, -2.8, 0.65], [4.7, -0.8, 0.45], [5.2, 0, 0.8]], [[-3.1, -5.6, 2.1], [-2.6, -3.7, 1], [-3.8, -2.5, 0.6], [-3.6, -0.5, 0.45], [-3, 0, 0.85]], [[-2.4, -5.3, 1.6], [-1.6, -3.6, 0.9], [-2.5, -2.4, 0.55], [-2, -0.5, 0.42], [-1.4, 0, 0.8]]],
    tail: [[-3.9, -6.8], [-5.4, -6.2], [-6.8, -4.4], [-7.2, -2.8], [-5.9, -3.4], [-4.7, -4.8]],
  },
  bear: {
    body: [[2.4, -9.6], [4, -9.2], [5.4, -8.6], [5.6, -9.4], [6.3, -9.3], [6.5, -8.4], [7.6, -7.4], [9, -6.4], [9, -5.6], [7.9, -5.2], [6.6, -5.3], [5.4, -4.6], [4.4, -3.4], [2.4, -3.2], [-1, -2.9], [-3.4, -3.2], [-5.4, -4.6], [-6, -7], [-5, -8.8], [-2.6, -9.2], [0, -8.7]],
    legs: [[[3.1, -4.8, 2.7], [3, -2.2, 1.8], [2.9, -0.7, 1.5], [3.5, -0.1, 1.5]], [[4.3, -4.6, 2.2], [4.9, -2.2, 1.6], [5, -0.7, 1.35], [5.6, -0.1, 1.35]], [[-4, -5.2, 3.4], [-3.8, -2.8, 2.1], [-4.3, -0.8, 1.5], [-3.7, -0.1, 1.5]], [[-2.6, -4.6, 2.6], [-2.2, -2.6, 1.8], [-2.6, -0.8, 1.35], [-2, -0.1, 1.35]]],
    tail: [[-5.6, -8], [-6.4, -7.4], [-5.9, -6.8]],
  },
};
/** kind: horse | ox | deer | wolf | bear. o: dark (ferne Beine, Mähne), graze, antlers, tack (Ton der Decke), pack */
export function beast(p, kind, x, y, k, s, coat, o = {}) {
  const b = BEAST[kind], at = place(x, y, k, s), w = (o.ink ?? 0.16) * k, dark = o.dark ?? T.BARK_D;
  if (!o.afloat) shade(p, x, y, 6 * k, 0.9 * k);
  p.group();
  for (const i of [1, 3]) shape(p, 0, dark, at(limb(b.legs[i])), w * 0.7);
  shape(p, 2, o.tail ?? (kind === "horse" ? dark : coat), at(chaikin(b.tail, 1)), w * 0.7);
  if (b.horns) line(p, 2, T.WHITE_D, at(b.horns[1]), 0.5 * k, 0.12 * k);
  if (o.antlers) antlers(p, at, k, 0.7, T.BARK_D);
  p.group();
  for (const i of [0, 2]) shape(p, 0, coat, at(limb(b.legs[i])), w);
  const ring = o.graze && b.graze ? b.graze : b.body;
  shape(p, 0, coat, at(chaikin(ring, 1)), w);
  for (const i of [0, 2]) p.add(1, coat, at(limb(b.legs[i].slice(0, 2)))); // Ansatz ohne Naht
  // Rundung: der Bauch liegt im Schatten, der Rücken im Licht
  const low = Math.max(...ring.filter(([a]) => a > -3 && a < 3).map((q) => q[1]));
  p.add(2, T.SHADOW, at(chaikin([[-4.4, low - 1.5], [-2, low - 0.9], [1, low - 1.2], [3.9, low - 2], [4.4, low - 1], [2.6, low - 0.1], [0, low], [-3, low - 0.2]], 1)));
  line(p, 2, T.HATCH, at([[2.2, low - 3.6], [2.9, low - 2.2], [2.6, low - 0.8]]), 0.2 * k, 0.06 * k); // Schulter
  if (kind === "horse") shape(p, 3, dark, at(chaikin(o.graze ? b.maneLow : b.mane, 1)), w * 0.5);
  if (kind === "bear" || kind === "wolf") for (let i = 0; i < 9; i++) { const a = -4.4 + i * 1.05, c = low - 5 + p.rng() * 3; line(p, 3, T.HATCH, at([[a, c], [a - 0.6, c + 0.7]]), 0.2 * k, 0.05 * k); } // Fell
  if (b.horns) line(p, 4, T.WHITE_D, at(b.horns[0]), 0.55 * k, 0.12 * k);
  if (o.antlers) antlers(p, at, k, 0, T.BARK_L);
  if (o.tack !== undefined) { shape(p, 4, o.tack, at([[-1.6, -9.7], [1.6, -9.8], [1.9, -6.6], [-1.5, -6.3]]), w * 0.6); line(p, 6, T.INK, at([[2.2, -9.9], [5.2, -11.2], [8.2, -10.2]]), 0.14 * k); }
  if (o.pack !== undefined) for (const [a, c, u, v] of [[-1.6, -8.4, 1.7, 1.9], [1, -8.6, 1.6, 1.8], [-0.3, -10.6, 2, 1]]) shape(p, 6, o.pack, at(chaikin(blob(a, c, u, v, 9, p.rng, 0.1), 1)), w * 0.7);
}
function antlers(p, at, k, d, tone) {
  const l = (pts, a, b) => line(p, 3, tone, at(pts.map(([u, v]) => [u + d, v])), a * k, b * k);
  l(chaikin([[5.3, -14.2], [4.2, -15.8], [3.9, -17.6], [4.9, -19.6]], 1, false), 0.42, 0.14);
  for (const t of [[[4.9, -14.9], [6.1, -15.6], [6.6, -16.8]], [[4.1, -16.4], [5.3, -17.1], [5.8, -18.3]], [[4, -18], [3, -18.8], [2.9, -20]]]) l(t, 0.3, 0.09);
}
/** Sitzender Vogel, etwa 6·k lang. o: breast (Ton), peck (Kopf gesenkt) */
export function bird(p, x, y, k, s, coat, o = {}) {
  const at = place(x, y, k, s, o.peck ? 0.5 : 0);
  p.group(); for (const a of [-0.2, 0.5]) line(p, 0, T.INK, place(x, y, k, s)([[a, -1.2], [a + 0.1, 0], [a + 0.6, 0.02]]), 0.16 * k);
  shape(p, 1, coat, at(chaikin([[3.6, -4.1], [2.7, -4.5], [2, -4.9], [1.1, -4.5], [0.3, -3.6], [-1.4, -2.8], [-4.2, -1.3], [-4.1, -0.9], [-2, -1.1], [0.1, -0.9], [1.4, -1.5], [2.2, -2.8], [2.4, -3.7]], 1)), 0.12 * k);
  p.add(3, o.beak ?? T.STONE, at([[3, -4.45], [4.3, -4.05], [3.1, -3.85]]));
  if (o.breast !== undefined) p.add(3, o.breast, at(chaikin([[2.2, -3.6], [2, -2.6], [1.2, -1.6], [0.2, -1.2], [0.9, -2.6], [1.5, -3.4]], 1)));
  p.add(3, T.SHADOW, at(chaikin([[0.8, -3.4], [-0.2, -2], [-1.8, -1.5], [-3.6, -1.2], [-1.4, -2.5]], 1)));
  line(p, 4, T.HATCH, at([[0.4, -2.8], [-1.6, -1.7], [-3.4, -1.3]]), 0.14 * k, 0.05 * k);
}
/** Fliegender Vogel in der Ferne: zwei gebogene Schwingen. */
export function wing(p, x, y, k, tilt = 0, tone = T.INK) { p.group(); p.add(0, tone, place(x, y, k, 1, tilt)([...chaikin([[-3, -0.6], [-1.6, -1.2], [-0.3, -0.2], [0, 0.1], [0.3, -0.2], [1.6, -1.3], [3.1, -0.8]], 1, false), ...chaikin([[1.6, -0.7], [0.4, 0.4], [0, 0.7], [-0.4, 0.4], [-1.6, -0.6]], 1, false)])); }

// ---------------------------------------------------------------------------------------------- Gerät
/** Fass, stehend oder (lie) liegend, h hoch. */
export function cask(p, x, y, h, o = {}) {
  const at = o.lie ? place(x, y - h * 0.36, h, 1, Math.PI / 2 + (o.tilt ?? 0)) : place(x, y - h * 0.5, h, 1, o.tilt ?? 0);
  p.group();
  shape(p, 0, o.tone ?? T.BARK_L, at(chaikin([[-0.3, 0.5], [-0.38, 0.1], [-0.38, -0.1], [-0.3, -0.5], [0.3, -0.5], [0.38, -0.1], [0.38, 0.1], [0.3, 0.5]], 1)), 0.05 * h);
  p.add(2, T.SHADOW, o.lie ? at([[0.05, -0.5], [0.3, -0.5], [0.38, 0], [0.3, 0.5], [0.05, 0.5]].map(([a, b]) => [a, b])) : at([[0.08, -0.5], [0.3, -0.5], [0.38, 0], [0.3, 0.5], [0.08, 0.5]]));
  for (const a of [-0.16, 0, 0.16]) line(p, 2, T.HATCH, at([[a, -0.48], [a * 1.25, 0], [a, 0.48]]), 0.02 * h);
  for (const b of [-0.36, -0.16, 0.18, 0.37]) line(p, 3, T.TOWER_M, at([[-0.36, b], [0.36, b]]), 0.05 * h);
  if (o.lie || o.open) { const e = o.lie ? at([[0, -0.5]])[0] : [x, y - h]; shape(p, 4, o.open ? T.BARK_D : T.BARK, o.lie ? oval(e[0], e[1], h * 0.1, h * 0.29, 12) : oval(e[0], e[1], h * 0.29, h * 0.09, 12), 0.04 * h); }
  else shape(p, 4, T.BARK, oval(x, y - h, h * 0.29, h * 0.09, 12), 0.03 * h);
}
/** Kiste mit Brettern, schräg von vorn gesehen. */
export function crate(p, x, y, w, h, tone = T.BARK_L, open = false) {
  p.group(); const d = w * 0.22;
  shape(p, 0, tone, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], 0.1); p.add(2, T.SHADOW, [[x + w / 2 - d * 0.6, y], [x + w / 2 - d * 0.6, y - h], [x + w / 2, y - h], [x + w / 2, y]]);
  shape(p, 2, open ? T.BARK_D : T.BARK, [[x - w / 2, y - h], [x - w / 2 + d, y - h - d], [x + w / 2 + d * 0.5, y - h - d], [x + w / 2, y - h]], 0.1);
  for (const f of [0.33, 0.66]) line(p, 3, T.HATCH, [[x - w / 2, y - h * f], [x + w / 2, y - h * f]], 0.08); for (const e of [-1, 1]) for (const f of [0.16, 0.5, 0.84]) p.add(4, T.INK, oval(x + e * w * 0.42, y - h * f, 0.05, 0.05, 5));
}
/** Geflochtener Korb. */
export function basket(p, x, y, w, h, fill) {
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[x - w * 0.36, y], [x - w * 0.5, y - h], [x + w * 0.5, y - h], [x + w * 0.36, y]], 1), 0.08); p.add(2, T.SHADOW, [[x + w * 0.1, y], [x + w * 0.15, y - h], [x + w * 0.48, y - h], [x + w * 0.35, y]]);
  for (let r = 1; r < 4; r++) for (let i = 0; i < 6; i++) if ((i + r) % 2) line(p, 3, T.THATCH, [[x - w * 0.42 + i * w * 0.15, y - (h * r) / 4], [x - w * 0.3 + i * w * 0.15, y - (h * r) / 4]], h * 0.12);
  shape(p, 4, fill ?? T.BARK_D, oval(x, y - h, w * 0.48, w * 0.14, 12), 0.08);
}
/** Lagerfeuer: Scheite, Glut, schmale Flammen, Schein. r ist die Breite der Scheite. */
export function fire(p, x, y, r, o = {}) {
  if (o.glow !== false) gleam(p, x, y - r * 0.5, r * 3.4, r * 1.9);
  stones(p, x, y + r * 0.1, r * 1.15, 6, r * 0.24, T.ROCK_M, T.ROCK_D, T.STONE);
  p.group(); for (const [a, b] of [[-1, 0.7], [0.9, -0.8], [-0.4, 1]]) { line(p, 0, T.INK, [[x + a * r * 0.8, y + 0.05 * r], [x + b * r * 0.5, y - r * 0.32]], r * 0.27); line(p, 1, T.BARK_D, [[x + a * r * 0.78, y + 0.04 * r], [x + b * r * 0.48, y - r * 0.31]], r * 0.18); }
  if (o.out) return;
  p.add(2, T.LAVA, oval(x, y - r * 0.08, r * 0.5, r * 0.13, 10));
  const tongue = (dx, h, w, tone, l) => p.add(l, tone, chaikin([[x + dx - w, y - r * 0.1], [x + dx - w * 1.05, y - h * 0.4], [x + dx - w * 0.2, y - h * 0.7], [x + dx + w * 0.25, y - h], [x + dx + w * 0.35, y - h * 0.62], [x + dx + w * 1.05, y - h * 0.35], [x + dx + w * 0.9, y - r * 0.1]], 2), THIN2);
  tongue(-r * 0.26, r * 1.1, r * 0.25, T.LAVA, 3); tongue(r * 0.28, r * 1.25, r * 0.24, T.LAVA, 3); tongue(0, r * 1.8, r * 0.34, T.LAVA, 4); tongue(-r * 0.06, r * 1.1, r * 0.22, T.LAVA_H, 5); tongue(r * 0.2, r * 0.75, r * 0.14, T.LAVA_H, 5);
}
const THIN2 = fx({ a: 0.92 });
const HAZE = fx({ soft: true, a: 0.7 });
/** Dünner Rauch, der nach rechts abzieht. */
export function reek(p, x, y, h, w = 0.8) { p.group(); for (let i = 0; i < 6; i++) p.add(i, T.SMOKE, oval(x + (i * i * w) / 9 + Math.sin(i * 1.7) * w * 0.3, y - (h * (i + 0.5)) / 6, w * (0.5 + i * 0.2), h * 0.13, 10), HAZE); }
/** Hängende Laterne mit Schein. */
export function lamp(p, x, y, r) { gleam(p, x, y, r * 4, r * 4); p.group(); shape(p, 0, T.WINDOW, chaikin([[x, y - r * 1.3], [x + r * 0.8, y - r * 0.2], [x + r * 0.5, y + r], [x - r * 0.5, y + r], [x - r * 0.8, y - r * 0.2]], 1), r * 0.24); line(p, 2, T.INK, [[x, y - r * 1.3], [x, y + r]], r * 0.16); }
/** Rundschild: Holz, Buckel, Riss. Leicht gekippt gezeichnet. */
export function targe(p, x, y, r, tone, tilt = 0.8, trim = T.STONE) {
  p.group(); shape(p, 0, trim, oval(x, y, r, r * tilt, 18), 0.1); p.add(2, tone, oval(x, y, r * 0.86, r * 0.86 * tilt, 18)); p.add(3, T.SHADOW, [...oval(x, y, r * 0.86, r * 0.86 * tilt, 18).slice(0, 7), ...oval(x + r * 0.05, y, r * 0.4, r * 0.4 * tilt, 18).slice(0, 7).reverse()]);
  for (const a of [-0.45, 0, 0.45]) line(p, 3, T.HATCH, [[x + a * r, y - r * 0.7 * tilt], [x + a * r, y + r * 0.7 * tilt]], r * 0.05); shape(p, 4, T.STONE_L, oval(x, y, r * 0.24, r * 0.24 * tilt, 10), 0.08);
}
/** Axt: Stiel von (x, y) in Richtung a, Länge l. */
export function axe(p, x, y, l, a, s = 1, tone = T.STONE_L) {
  const at = place(x, y, l, 1, a); p.group(); line(p, 0, T.INK, at([[0, 0], [0.02, -1]]), l * 0.085); line(p, 1, T.BARK_L, at([[0, 0], [0.02, -1]]), l * 0.05);
  shape(p, 2, tone, at(chaikin([[0, -0.97], [s * 0.2, -1.02], [s * 0.34, -1.14], [s * 0.37, -0.88], [s * 0.3, -0.66], [s * 0.16, -0.8], [0, -0.82]], 1)), l * 0.02); p.add(4, T.WHITE, at([[s * 0.32, -1.1], [s * 0.36, -0.9], [s * 0.3, -0.7], [s * 0.31, -0.9]]));
}
export function hammer(p, x, y, l, a, tone = T.STONE) { const at = place(x, y, l, 1, a); p.group(); line(p, 0, T.INK, at([[0, 0], [0, -0.95]]), l * 0.09); line(p, 1, T.BARK_L, at([[0, 0], [0, -0.95]]), l * 0.055); shape(p, 2, tone, at([[-0.24, -0.84], [-0.24, -1.06], [0.24, -1.06], [0.26, -0.98], [0.24, -0.84]]), l * 0.025); p.add(4, T.STONE_L, at([[-0.24, -0.98], [-0.24, -1.06], [0.24, -1.06], [0.25, -1]])); }
export function sword(p, x, y, l, a, o = {}) { const at = place(x, y, l, 1, a); p.group(); shape(p, 0, o.tone ?? T.STONE_L, at(o.broken ? [[-0.04, 0], [-0.04, -0.5], [0.01, -0.56], [0.045, -0.44], [0.04, 0]] : [[-0.04, 0], [-0.035, -0.86], [0, -1], [0.035, -0.86], [0.04, 0]]), l * 0.015); line(p, 2, T.STONE, at([[0, 0], [0, o.broken ? -0.4 : -0.8]]), l * 0.012); line(p, 2, o.hilt ?? T.GOLD_D, at([[-0.14, 0.01], [0.14, 0.01]]), l * 0.045); line(p, 2, T.BARK_D, at([[0, 0], [0, 0.17]]), l * 0.045); p.add(3, o.hilt ?? T.GOLD_D, at(oval(0, 0.19, 0.035, 0.035, 8))); }
/** Rad mit Speichen, leicht schräg. */
export function wheel(p, x, y, r, sq = 0.86, spokes = 8) {
  const ring = (a, n = 20) => oval(x, y, r * a * sq, r * a, n); p.group(); shape(p, 0, T.BARK, ring(1), 0.09 * r); p.add(2, T.BARK_L, ring(0.94)); p.add(3, T.BARK_D, ring(0.76));
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU + 0.2; line(p, 4, T.BARK_L, [[x, y], [x + Math.cos(a) * r * 0.8 * sq, y + Math.sin(a) * r * 0.8]], r * 0.11); } shape(p, 5, T.BARK, oval(x, y, r * 0.2 * sq, r * 0.2, 10), 0.05 * r);
}
/** Seil in weichem Bogen zwischen zwei Punkten, sag ist der Durchhang. */
export function rope(p, a, b, sag, w = 0.16, tone = T.THATCH_D) { p.group(); line(p, 0, tone, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * sag]; }), w); }
/** Kahn von der Seite, schräg von oben: Bordwand mit Planken, offene Innenseite. len lang, Bug nach s. */
export function hull(p, x, y, len, s, o = {}) {
  const at = place(x, y, len, s, o.r ?? 0), tone = o.tone ?? T.BARK_L, bow = o.bow ?? 0.16, deep = o.deep ?? 0.13;
  p.group(); if (o.wet !== false) { p.add(0, T.SHADOW, at(oval(0.02, 0.035, 0.47, 0.05, 16)), SOFT); }
  shape(p, 1, T.BARK_D, at(chaikin([[-0.5, -bow * 0.8], [-0.3, -deep * 0.98], [0.1, -deep * 1.02], [0.36, -deep * 1.15], [0.52, -bow * 1.25], [0.36, -deep * 0.5], [0, -deep * 0.35], [-0.36, -deep * 0.45]], 2)), len * 0.012);
  if (o.inside) o.inside(at);
  p.group();
  shape(p, 0, tone, at([[-0.5, -bow * 0.8], ...chaikin([[-0.4, -deep * 0.55], [-0.1, -deep * 0.36], [0.2, -deep * 0.42], [0.42, -deep * 0.8]], 1, false), [0.52, -bow * 1.25], ...chaikin([[0.47, -0.05], [0.36, 0.02], [0, 0.035], [-0.34, 0.02], [-0.46, -0.04]], 1, false)]), len * 0.012);
  for (const f of [0.35, 0.68]) line(p, 2, T.HATCH, at(chaikin([[-0.47, lerp(-bow * 0.6, -0.02, f)], [-0.2, lerp(-deep * 0.4, 0.03, f)], [0.2, lerp(-deep * 0.42, 0.03, f)], [0.48, lerp(-bow * 0.9, -0.03, f)]], 1, false)), len * 0.007);
  p.add(2, T.SHADOW, at([[0.12, -deep * 0.38], [0.42, -deep * 0.8], [0.52, -bow * 1.25], [0.47, -0.05], [0.36, 0.02], [0.1, 0.035]]));
  line(p, 3, o.rim ?? T.THATCH, at(chaikin([[-0.5, -bow * 0.8], [-0.4, -deep * 0.55], [-0.1, -deep * 0.36], [0.2, -deep * 0.42], [0.42, -deep * 0.8], [0.52, -bow * 1.25]], 1, false)), len * 0.013);
  if (o.wet !== false) for (const a of [-0.32, 0.05, 0.36]) line(p, 4, T.FOAM, at([[a - 0.1, 0.045], [a, 0.032], [a + 0.12, 0.05]]), len * 0.01, len * 0.003);
}
/** Schädel eines Tieres oder Orks im Profil, r breit. */
export function skull(p, x, y, r, s = 1, tone = T.WHITE_D) { const at = place(x, y, r, s); p.group(); shape(p, 0, tone, at(chaikin([[-0.5, -0.1], [-0.52, -0.55], [-0.1, -0.86], [0.32, -0.7], [0.44, -0.38], [0.5, -0.12], [0.36, 0], [0.02, -0.02], [-0.24, 0.02]], 1)), r * 0.05); p.add(2, T.BARK_D, at(chaikin([[0.1, -0.5], [0.33, -0.52], [0.34, -0.32], [0.14, -0.3]], 1))); p.add(2, T.BARK_D, at([[0.44, -0.3], [0.5, -0.14], [0.4, -0.16]])); line(p, 3, T.HATCH, at([[-0.3, -0.6], [-0.1, -0.4], [-0.16, -0.2]]), r * 0.04); }
/** Verkohlter oder toter Baumstumpf mit Splittern. */
export function snag(p, x, y, w, h, tone = T.BARK, dark = T.BARK_D, char = false) {
  p.group(); const top = [[-0.42, -1], [-0.2, -0.78], [-0.08, -1.12], [0.12, -0.84], [0.3, -1.02], [0.4, -0.7]].map(([a, b]) => [x + a * w + (p.rng() - 0.5) * w * 0.12, y + b * h]);
  shape(p, 0, tone, [[x - w * 0.95, y + 0.12 * w], [x - w * 0.52, y - h * 0.22], ...top, [x + w * 0.5, y - h * 0.2], [x + w * 0.98, y + 0.14 * w], [x + w * 0.3, y - 0.02 * w], [x - w * 0.25, y + 0.18 * w]], 0.1);
  p.add(2, dark, [[x + w * 0.08, y], [x + w * 0.1, y - h * 0.86], top[4], top[5], [x + w * 0.5, y - h * 0.2], [x + w * 0.98, y + 0.14 * w], [x + w * 0.3, y - 0.02 * w]]);
  for (let i = 0; i < 3; i++) line(p, 3, char ? T.TOWER_D : T.HATCH, [[x - w * (0.3 - i * 0.16), y - h * 0.8], [x - w * (0.38 - i * 0.16), y - h * 0.15]], w * 0.09, w * 0.03);
}
/** Großer Adler im Flug, Kopf nach s. k: Spannweite etwa 22 Einheiten mal k. */
export function eagle(p, x, y, k, s, tone = T.BARK, lit = T.BARK_L, dark = T.BARK_D) {
  const at = place(x, y, k, s);
  const schwinge = (dir, t, d) => { const root = dir < 0 ? -1.4 : 0.8, tips = [[9.6, -7.6], [10.8, -5.9], [11, -4.2], [10.4, -2.6], [9.2, -1.4], [7.4, -0.6], [5.4, 0.1], [3.2, 0.7]], e = [[root, -1.6], [root + dir * 2.4, -4.2], [root + dir * 5.6, -6.4]]; const w = [...e]; tips.forEach(([a, b], i) => { w.push([root + dir * a, b]); if (i < 7) w.push([root + dir * (a - 1.5), lerp(b, tips[i + 1][1], 0.45)]); }); w.push([root, 1]); p.group(); shape(p, 0, t, at(w), 0.13 * k); tips.forEach(([a, b]) => line(p, 2, d, at([[root + dir * a * 0.45, b * 0.45 - 1.6], [root + dir * a * 0.94, b * 0.97]]), 0.13 * k, 0.05 * k)); p.add(2, d, at(chaikin([[root, -0.8], [root + dir * 3, -2.6], [root + dir * 6.4, -4.2], [root + dir * 3.4, -1.2], [root, 0.6]], 1)), THIN); };
  schwinge(1, dark, T.INK); schwinge(-1, tone, dark);
  p.group(); shape(p, 0, tone, at([[-2.4, 0.4], [-5.4, 2.2], [-5.8, 3.1], [-5, 3.2], [-4.6, 3.9], [-3.8, 3.4], [-1.2, 1.6]]), 0.12 * k);
  shape(p, 1, tone, at(chaikin([[-3, 0.6], [-1.2, -1.8], [1.6, -2.1], [2.6, -2.9], [3.8, -2.8], [4.5, -2.1], [4.7, -1.4], [4.2, -1.6], [3.4, -1.3], [2.4, 0.2], [0.4, 1.6], [-1.6, 1.7]], 1)), 0.12 * k);
  p.add(3, lit, at(chaikin([[1.4, -1.9], [2.6, -2.8], [3.7, -2.6], [3.2, -1.7], [1.8, -0.8]], 1))); p.add(4, T.GOLD_D, at([[4, -2.4], [4.7, -2.1], [4.75, -1.4], [4.25, -1.7]])); p.add(3, T.SHADOW, at(chaikin([[-2, 0.8], [0.6, 0.2], [2.6, -0.6], [0.4, 1.6], [-1.6, 1.7]], 1)));
  for (const a of [-0.4, 0.8]) line(p, 3, T.GOLD_D, at([[a, 1.3], [a + 0.2, 2.6], [a + 0.7, 2.7]]), 0.24 * k, 0.09 * k);
}
/** Ork: gebückt, in Eisen und Leder. */
export const ork = (p, x, y, k, s, pose = "run", o = {}) => human(p, x, y, k * 0.92, s, { pose, stout: 1.2, skin: T.HILL_D, coat: T.TOWER_M, legs: T.BARK_D, helm: o.hood ? undefined : T.TOWER_D, hem: 2.6, ...o });
/** Elb: hoch, langes Haar, schlichter Umhang. */
export const elb = (p, x, y, k, s, o = {}) => human(p, x, y, k * 1.04, s, { stout: 0.9, hair: T.GOLD_D, long: true, coat: T.STONE, cloak: T.LEAF_D, ...o });
/** Zwerg: kurz, breit, Bart. */
export const zwerg = (p, x, y, k, s, o = {}) => human(p, x, y, k * 0.74, s, { stout: 1.42, beard: T.ROOF_RD, coat: T.ROOF_BD, hood: undefined, helm: T.STONE, ...o });
