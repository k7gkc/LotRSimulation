/** Gestalten, Bäume und Boote für die Schritte ab 3. Eigene Formen des Pakets, ohne Gesichter. Licht von links. */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";

/** Glied mit wechselnder Breite: [x, y, Breite]. */
export function limb(pts) {
  const a = [], b = [];
  pts.forEach(([x, y, w], i) => {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (-(q[1] - p[1]) / l) * w * 0.5, ny = ((q[0] - p[0]) / l) * w * 0.5;
    a.push([x + nx, y + ny]);
    b.push([x - nx, y - ny]);
  });
  return a.concat(b.reverse());
}

/** Gelenk zwischen a und b bei zwei Gliedern der Länge l, side wählt die Beugerichtung. */
function bend(a, b, l, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [(a[0] + b[0]) / 2 - (dy / d) * h * side, (a[1] + b[1]) / 2 + (dx / d) * h * side];
}

/**
 * Gestalt aus einer Haltung. (x, y) ist der Boden unter ihr, h die Körperhöhe, s = 1 blickt nach rechts.
 * Alle Punkte in Anteilen der Körperhöhe, y nach oben: hip, neck, head, feet [fern, nah], hands [fern, nah].
 * o: coat, dark, robe (Saumhöhe eines langen Gewands), hood (Ton), hair (Ton), lit (-1 | 1: Feuerschein von dieser Seite), cloak (Ton)
 */
export function figure(p, x, y, h, s, o = {}) {
  const at = ([a, b]) => [x + a * s * h, y - b * h], all = (pts) => pts.map(at);
  const hip = o.hip ?? [0, 0.5], neck = o.neck ?? [0.02, 0.84], head = o.head ?? [neck[0] + 0.02, neck[1] + 0.075];
  const feet = o.feet ?? [[0.08, 0.01], [-0.07, 0]], hands = o.hands ?? [[0.12, 0.47], [-0.08, 0.45]];
  const coat = o.coat ?? T.MOSS, dark = o.dark ?? T.BARK_D, ink = Math.min(0.16, 0.05 + h * 0.025);
  const leg = (f, tone) => {
    const k = bend(hip, f, 0.262, 1), foot = [f[0] + 0.075, f[1] + 0.005];
    shape(p, 0, tone, limb(all([hip, k, f]).map((q, i) => [...q, [0.12, 0.085, 0.055][i] * h])), ink * 0.7);
    shape(p, 0, tone, limb(all([[f[0] - 0.02, f[1] + 0.015], foot]).map((q, i) => [...q, [0.06, 0.035][i] * h])), ink * 0.6);
  };
  const arm = (hand, tone, l) => {
    const from = [neck[0] - 0.01, neck[1] - 0.055], e = [1, -1].map((q) => bend(from, hand, 0.19, q)).sort((u, v) => u[1] + u[0] * 0.6 - v[1] - v[0] * 0.6)[0]; // Ellbogen hängt nach unten hinten
    shape(p, l, tone, limb(all([from, e, hand]).map((q, i) => [...q, [0.085, 0.07, 0.045][i] * h])), ink * 0.7);
  };
  p.group();
  if (!o.afloat) p.add(0, T.SHADOW, oval(x + 0.1 * h, y, 0.3 * h, 0.06 * h, 10));
  arm(hands[0], dark, 0);
  p.group();
  leg(feet[0], dark);
  leg(feet[1], o.robe === undefined ? dark : coat);
  p.group();
  if (o.cloak !== undefined) {
    const c = o.fall ?? [hip[0] - 0.2, Math.max(0.06, hip[1] - 0.4)];
    shape(p, 0, o.cloak, chaikin(all([[neck[0] + 0.05, neck[1] + 0.01], [neck[0] - 0.1, neck[1] - 0.02], [hip[0] - 0.15, hip[1] + 0.04], c, [c[0] + 0.14, c[1] - 0.03], [hip[0] + 0.05, hip[1] - 0.03]]), 1), ink);
  }
  const lean = [neck[0] - hip[0], neck[1] - hip[1]], l = Math.hypot(...lean) || 1, nx = lean[1] / l, ny = -lean[0] / l; // quer zum Rumpf
  const side = (c, w) => [c[0] + nx * w, c[1] + ny * w], hem = o.robe;
  const skirt = hem === undefined
    ? [side(hip, 0.1), [hip[0] + 0.12, hip[1] - 0.13], [hip[0] - 0.12, hip[1] - 0.14], side(hip, -0.1)]
    : [side(hip, 0.09), [hip[0] + 0.13, (hip[1] + hem) / 2], [hip[0] + 0.17, hem], [hip[0], hem - 0.02], [hip[0] - 0.19, hem + 0.01], [hip[0] - 0.13, (hip[1] + hem) / 2], side(hip, -0.09)];
  const waist = [lerp(hip[0], neck[0], 0.3), lerp(hip[1], neck[1], 0.3)], chest = [lerp(hip[0], neck[0], 0.78), lerp(hip[1], neck[1], 0.78)];
  shape(p, 1, coat, chaikin(all([side(neck, 0.035), side(chest, 0.105), side(waist, 0.075), ...skirt, side(waist, -0.075), side(chest, -0.105), side(neck, -0.04)]), 1), ink);
  // Schattenseite, am Feuer die Seite, die dem Feuer abgewandt ist
  const away = (o.lit ? -o.lit : 1) * s, edge = hem ?? hip[1] - 0.13;
  p.add(3, T.SHADOW, all([side(neck, 0), side(chest, 0.1 * away), side(waist, 0.07 * away), [hip[0] + 0.12 * away, edge + 0.02], [hip[0] + 0.02 * away, edge], waist]));
  if (o.lit) p.add(3, T.GOLD, all([side(neck, -0.035 * away), side(chest, -0.1 * away), side(waist, -0.072 * away), [hip[0] - 0.115 * away, edge + 0.03], [hip[0] - 0.07 * away, edge + 0.03], side(waist, -0.035 * away), side(chest, -0.055 * away)]));
  if (o.belt !== false) line(p, 4, dark, all([side(waist, -0.075), side(waist, 0.075)]), 0.03 * h);
  p.group();
  const [hx, hy] = head, turn = (o.nod ?? 0), hd = (pts) => all(pts.map(([a, b]) => [hx + a * Math.cos(turn) + b * Math.sin(turn), hy + b * Math.cos(turn) - a * Math.sin(turn)]));
  if (o.hood !== undefined) {
    shape(p, 0, o.hood, chaikin(hd([[-0.075, -0.1], [-0.082, 0.02], [-0.045, 0.078], [0.02, 0.085], [0.062, 0.045], [0.06, -0.03], [0.045, -0.1]]), 1), ink * 0.8);
    if (!o.back) p.add(2, T.INK, chaikin(hd([[0.015, 0.04], [0.054, 0.03], [0.05, -0.035], [0.012, -0.05]]), 1));
  } else {
    if (!o.back) shape(p, 0, T.SAND_D, chaikin(hd([[-0.03, 0.05], [0.035, 0.05], [0.05, 0.0], [0.03, -0.058], [-0.015, -0.075], [-0.03, -0.03]]), 1), ink * 0.6);
    shape(p, 2, o.hair ?? T.BARK_D, chaikin(hd(o.back
      ? [[-0.055, 0.04], [0, 0.075], [0.055, 0.04], [0.06, -0.08], [0.05, -0.19], [-0.05, -0.2], [-0.06, -0.08]]
      : [[0.045, 0.045], [0.01, 0.075], [-0.045, 0.06], [-0.066, 0], [-0.08, -0.11], [-0.075, -0.19], [-0.03, -0.17], [-0.018, -0.06], [-0.008, 0.02]]), 1), ink * 0.6);
  }
  if (o.lit) p.add(4, T.GOLD, hd(s * o.lit > 0 ? [[0.03, 0.055], [0.052, 0.01], [0.036, -0.045], [0.022, -0.02]] : [[-0.05, 0.05], [-0.068, 0], [-0.075, -0.08], [-0.05, -0.05]]));
  p.group();
  arm(hands[1], o.sleeve ?? coat, 0);
  return at;
}

// ---------------------------------------------------------------------------------------------- Bäume
/** Unruhiger Laubrand: Büschel springen vor und zurück. */
function leafy(p, x, y, rx, ry, n) {
  const turn = p.rng() * 6;
  return Array.from({ length: n }, (_, i) => {
    const a = turn + ((i + (p.rng() - 0.5) * 0.5) / n) * Math.PI * 2, k = (i % 2 ? 0.86 : 1) + p.rng() * 0.14;
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
  });
}

/**
 * Krone aus vielen Büscheln, die zu einem Umriss verschmelzen. clumps: [x, y, rx, ry]. tones: { d, m, l }.
 * warm: [x, y] eines Feuers, dessen Schein die Büschel von unten trifft.
 */
function crown(p, clumps, tones, warm) {
  p.group();
  for (const [x, y, rx, ry] of clumps) shape(p, 0, tones.d, leafy(p, x, y, rx, ry, 15), 0.2);
  for (const [x, y, rx, ry] of clumps) {
    p.add(2, tones.m, leafy(p, x - rx * 0.16, y - ry * 0.24, rx * 0.74, ry * 0.62, 13));
    for (let i = 0; i < 3; i++) { // kleine Blattbüschel im Licht
      const q = [x + (i - 1.35 + p.rng() * 0.4) * rx * 0.42, y - ry * (0.34 + p.rng() * 0.4)];
      if (tones.l !== undefined) p.add(3, tones.l, leafy(p, ...q, rx * (0.17 + p.rng() * 0.12), ry * 0.17, 7));
    }
    line(p, 3, T.HATCH, [[x - rx * 0.5, y + ry * 0.62], [x - rx * 0.05, y + ry * 0.78], [x + rx * 0.5, y + ry * 0.55]], 0.05, 0.13);
    if (!warm) continue;
    const dx = warm[0] - x, dy = warm[1] - y, d = Math.hypot(dx, dy), near = Math.max(0, 1.25 - d / 9);
    for (let i = 0; i < 5; i++) {
      const a = Math.atan2(dy, dx) + (i - 2) * 0.42;
      if (p.rng() < near) p.add(4, i % 2 ? T.LEAF_Y : T.GOLD_D, leafy(p, x + Math.cos(a) * rx * 0.68, y + Math.sin(a) * ry * 0.68, rx * (0.13 + p.rng() * 0.1), ry * 0.14, 7));
    }
  }
}

/**
 * Mallorn: glatter grauer Stamm mit Wurzelanlauf, Äste steigen steil auf, die Krone liegt in Stufen.
 * h: Höhe, w: Kronenbreite, lean: Neigung oben
 */
export function mallorn(p, x, y, h, w, lean = 0) {
  const X = (f, o = 0) => x + lean * f + o, Y = (f) => y - h * f, tw = h * 0.058, gold = { d: T.BARK_L, m: T.MALL_M, l: T.MALL_L };
  const puffs = (list) => list.map(([a, b, r]) => [X(b, a * w), Y(b), r * w, r * h * 0.4]);
  p.group();
  p.add(0, T.SHADOW, oval(x + w * 0.2, y + 0.1, w * 0.38, h * 0.032, 14));
  crown(p, puffs([[0.03, 0.89, 0.2], [-0.2, 0.82, 0.2], [0.25, 0.81, 0.19], [-0.34, 0.69, 0.17], [0.37, 0.68, 0.16], [0.02, 0.74, 0.24]]), gold);
  p.group();
  const fork = 0.34;
  for (const [a, b, k, bow] of [[-0.36, 0.6, 0.45, 0.1], [0.38, 0.58, 0.42, -0.12], [-0.13, 0.68, 0.66, -0.06], [0.16, 0.69, 0.6, 0.06]]) {
    const pts = chaikin([[X(fork - 0.08), Y(fork - 0.08)], [X(fork + 0.08, (a * 0.42 + bow) * w * 0.8), Y(fork + 0.1)], [X(b, a * w), Y(b)]], 2, false);
    shape(p, 0, a <= 0 ? T.MALL_BARK : T.STONE, limb(pts.map((q, i) => [...q, lerp(tw * k * 1.35, tw * k * 0.35, i / (pts.length - 1))])), 0.16);
  }
  shape(p, 0, T.MALL_BARK, [[x - tw * 2.1, y + 0.25], [x - tw * 1.05, Y(0.045)], [X(0.18, -tw * 0.62), Y(0.18)], [X(fork, -tw * 0.62), Y(fork)], [X(fork + 0.03, 0), Y(fork + 0.05)], [X(fork, tw * 0.62), Y(fork)], [X(0.18, tw * 0.62), Y(0.18)], [x + tw * 1.05, Y(0.045)], [x + tw * 2.2, y + 0.3], [x + tw * 0.8, y - 0.02], [x + tw * 0.1, y + 0.4], [x - tw * 0.8, y]], 0.2);
  p.add(2, T.STONE, [[X(fork, tw * 0.12), Y(fork)], [X(fork, tw * 0.62), Y(fork)], [X(0.18, tw * 0.62), Y(0.18)], [x + tw * 1.05, Y(0.045)], [x + tw * 2.2, y + 0.3], [x + tw * 0.8, y - 0.02], [x + tw * 0.3, Y(0.06)], [X(0.18, tw * 0.14), Y(0.18)]]);
  for (const [a, f, g] of [[-0.3, 0.08, 0.2], [0.02, 0.17, 0.32], [-0.22, 0.24, 0.34]]) line(p, 3, T.HATCH, [[X(f, a * tw), Y(f)], [X(g, a * tw * 0.8), Y(g)]], 0.09, 0.04);
  crown(p, puffs([[0.05, 0.75, 0.17], [-0.14, 0.68, 0.18], [0.2, 0.67, 0.17], [-0.33, 0.6, 0.15], [0.37, 0.58, 0.13], [-0.45, 0.56, 0.08]]), gold);
}

/** Alter Baum am Feuer. fire: Seite, von der das Licht kommt (1 = rechts). */
export function fireTree(p, x, y, h, w, fire, lean) {
  const X = (f, o = 0) => x + lean * f * f + o, Y = (f) => y - h * f, tw = h * 0.085, tones = { d: T.MIRK_D, m: T.LEAF_D };
  const puffs = (list) => list.map(([a, b, r]) => [X(b, a * fire * w), Y(b), r * w, r * h * 0.42]), sun = [x + fire * 6, y - 1.5];
  crown(p, puffs([[0, 0.92, 0.18], [-0.2, 0.84, 0.18], [0.2, 0.83, 0.18], [-0.38, 0.7, 0.16], [0.38, 0.72, 0.15], [0, 0.76, 0.21]]), tones, sun);
  p.group();
  for (const [a, b, k] of [[fire * 0.5, 0.63, 0.42], [-fire * 0.36, 0.66, 0.4], [fire * 0.12, 0.8, 0.5]]) {
    shape(p, 0, T.BARK_D, limb([[X(0.42), Y(0.4), tw * k * 1.5], [X(0.52, a * w * 0.45), Y(0.54), tw * k], [X(b, a * w), Y(b), tw * k * 0.35]]), 0.16);
    if (a * fire > 0) line(p, 2, T.GOLD_D, [[X(0.45, fire * tw * 0.3), Y(0.42)], [X(0.52, a * w * 0.45), Y(0.53)], [X(b, a * w * 0.9), Y(b - 0.015)]], 0.16, 0.06);
  }
  const L = (o) => fire * o;
  shape(p, 0, T.BARK_D, [[x - L(tw * 1.9), y + 0.25], [x - L(tw * 0.8), Y(0.07)], [X(0.25, -L(tw * 0.55)), Y(0.25)], [X(0.45, -L(tw * 0.5)), Y(0.45)], [X(0.5, 0), Y(0.52)], [X(0.45, L(tw * 0.5)), Y(0.45)], [X(0.25, L(tw * 0.55)), Y(0.25)], [x + L(tw * 0.85), Y(0.06)], [x + L(tw * 2.1), y + 0.35], [x + L(tw * 0.7), y], [x, y + 0.4], [x - L(tw * 0.8), y]], 0.24);
  p.add(4, T.BARK_L, [[X(0.48, L(tw * 0.1)), Y(0.48)], [X(0.45, L(tw * 0.5)), Y(0.45)], [X(0.25, L(tw * 0.55)), Y(0.25)], [x + L(tw * 0.85), Y(0.06)], [x + L(tw * 2.1), y + 0.35], [x + L(tw * 0.5), y - 0.1], [X(0.25, L(tw * 0.05)), Y(0.25)]]);
  p.add(5, T.LAVA_H, [[X(0.42, L(tw * 0.3)), Y(0.42)], [X(0.42, L(tw * 0.46)), Y(0.42)], [X(0.25, L(tw * 0.55)), Y(0.25)], [x + L(tw * 0.85), Y(0.06)], [x + L(tw * 1.7), y + 0.18], [x + L(tw * 0.62), Y(0.06)], [X(0.25, L(tw * 0.36)), Y(0.25)]]);
  for (const [a, f, g] of [[-0.25, 0.08, 0.3], [0.02, 0.18, 0.44]]) line(p, 6, T.INK, [[X(f, L(a * tw)), Y(f)], [X(g, L(a * tw * 0.7)), Y(g)]], 0.12, 0.04);
  crown(p, puffs([[0.08, 0.7, 0.14], [0.31, 0.65, 0.14], [-0.24, 0.65, 0.14], [0.5, 0.62, 0.11], [-0.43, 0.6, 0.1], [0.19, 0.78, 0.12]]), tones, sun);
}

// ---------------------------------------------------------------------------------------------- Boot
/**
 * Elbenboot, schräg von oben: langer Rumpf, niedrige Bordwand, Bug höher und schlanker als das Heck.
 * a: Richtung des Bugs in der Ebene (Bogenmaß), L: Länge. crew(at) zeichnet, was im Boot sitzt: at(t, seite, höhe).
 */
export function elfBoat(p, x, y, a, L, o = {}) {
  const B = L * 0.105, Z = L * 0.07, dx = Math.cos(a), dy = Math.sin(a);
  const beam = (t) => B * (1 - Math.abs(t) ** 2.3), sheer = (t) => Z + L * (t > 0 ? 0.125 : 0.085) * Math.abs(t) ** 3.2;
  const at = (t, side, z) => { const u = (t * L) / 2, v = side * beam(t); return [x + dx * u - dy * v, y + (dy * u + dx * v) * 0.5 - z]; };
  const near = dx >= 0 ? 1 : -1, ts = Array.from({ length: 21 }, (_, i) => i / 10 - 1), rail = (side) => ts.map((t) => at(t, side, sheer(t)));
  const foot = ts.map((t) => at(t * 0.86, near * 0.72, 0)), hull = o.hull ?? T.STONE_L, shade = o.shade ?? T.STONE;
  p.group();
  p.add(0, T.SHADOW, ts.map((t) => at(t * 0.92, -near * 0.5, 0)).concat(ts.map((t) => { const q = at(t * 0.92, near * 1.25, 0); return [q[0] + 0.25, q[1] + 0.35]; }).reverse()));
  p.group();
  shape(p, 0, T.ROCK_D, rail(-near).concat(rail(near).reverse()), 0.2);
  p.add(2, shade, rail(-near).concat(ts.map((t) => at(t * 0.94, -near * 0.8, sheer(t) * 0.45)).reverse())); // Innenseite der fernen Bordwand
  for (const t of [-0.5, -0.05, 0.42]) line(p, 3, T.BARK_L, [at(t, -near * 0.9, Z * 0.72), at(t, near * 0.9, Z * 0.72)], 0.24, 0.24); // Ducht
  o.crew?.(at);
  p.group();
  shape(p, 0, hull, rail(near).concat(foot.slice().reverse()), 0.2);
  p.add(2, shade, rail(near).map((q, i) => [lerp(foot[i][0], q[0], 0.42), lerp(foot[i][1], q[1], 0.42)]).concat(foot.slice().reverse()));
  line(p, 3, T.HATCH, ts.slice(2, -2).map((t) => at(t, near * 0.96, sheer(t) * 0.62)), 0.08, 0.05);
  line(p, 4, T.WHITE, rail(near), 0.17, 0.17);
  for (const [t, k] of [[1, 1], [-1, 0.7]]) { // Steven, als Blatt ausgezogen
    const [ex, ey] = at(t, 0, sheer(t)), [ix, iy] = at(t * 0.86, 0, sheer(t * 0.86));
    const ux = ex - ix, uy = ey - iy;
    shape(p, 4, T.WHITE, chaikin([[ix, iy + 0.12], [ex + ux * 0.1, ey + uy * 0.1 + 0.1], [ex + ux * 0.35 * k, ey + uy * 0.9 * k - 0.35 * k], [ex - ux * 0.15, ey + uy * 0.35 * k - 0.12]], 1), 0.13);
  }
  return at;
}
