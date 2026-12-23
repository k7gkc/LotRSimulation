/**
 * Menschen, Orks und Tiere des Bereichs Mordor, Rhûn und Harad, dazu die Spuren, die sie hinterlassen.
 *
 * Maß: y = 0 ist der Boden, s = 1 blickt nach rechts, -1 nach links, k skaliert. Bei k = 1 ist ein Mensch 10 hoch,
 * ein Rind 10 bis zum Buckel, ein Kamel 13 bis zum Höcker. Auf der Karte passt k = 0.22 bis 0.3.
 * Alle Glieder sind Schläuche mit wechselnder Dicke (tube), dadurch hängen, tragen und stemmen sie sichtbar.
 */

import { TONE as T, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { oval, shape } from "../../hires_kit.js";

export const placed = (x, y, k, s = 1) => (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
const nib = (k) => Math.min(0.2, 0.05 + k * 0.32);

/** Schlauch entlang [x, y, Dicke], weich gerundet. */
export function tube(pts, soft = 1) {
  let c = pts;
  for (let n = 0; n < soft; n++) {
    const out = [c[0]];
    for (let i = 0; i < c.length - 1; i++) for (const f of [0.25, 0.75]) out.push(c[i].map((v, j) => lerp(v, c[i + 1][j], f)));
    c = [...out, c[c.length - 1]];
  }
  const left = [], right = [];
  c.forEach(([x, y, w], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (-(b[1] - a[1]) / l) * w * 0.5, ny = ((b[0] - a[0]) / l) * w * 0.5;
    left.push([x + nx, y + ny]); right.push([x - nx, y - ny]);
  });
  return left.concat(right.reverse());
}

// ---------------------------------------------------------------------------------------------- Spuren, das Leitmotiv
const TRACK_FX = fx({ a: 0.5 }), DUST_FX = fx({ soft: true, a: 0.5 });
const along = (pts, step) => { // Punkte mit Richtung in gleichem Abstand
  const out = [];
  let rest = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay);
    for (; rest < l; rest += step) out.push([lerp(ax, bx, rest / l), lerp(ay, by, rest / l), (bx - ax) / l, (by - ay) / l]);
    rest -= l;
  }
  return out;
};
/** Doppelte Radrille: So sieht aus, was nach Mordor rollt. */
export function ruts(p, pts, gap, w, tone = T.BARK_D) {
  p.group();
  const c = chaikin(pts, 2, false), fade = (i) => Math.min(1, (0.6 + Math.min(i, c.length - 1 - i)) / 4); // läuft an beiden Enden aus
  for (const d of [-gap / 2, gap / 2]) for (let i = 0; i < c.length - 1; i++) {
    if (p.rng() < 0.12 + (1 - fade(i)) * 0.4) continue; // verweht
    p.add(0, tone, ribbon([[c[i][0], c[i][1] + d], [c[i + 1][0], c[i + 1][1] + d]], w * fade(i) * (0.7 + p.rng() * 0.5), w * fade(i + 1) * (0.7 + p.rng() * 0.5)), TRACK_FX);
  }
}
/** Einzelne Fährte aus Tritten, links und rechts versetzt. */
export function prints(p, pts, step, size, tone = T.BARK_D) {
  p.group();
  along(chaikin(pts, 2, false), step).forEach(([x, y, dx, dy], i) => {
    const o = (i % 2 ? 1 : -1) * size * 0.75;
    p.add(0, tone, oval(x - dy * o, y + dx * o * 0.6, size * (0.35 + Math.abs(dx) * 0.25), size * 0.32, 6), TRACK_FX);
  });
}
export function dust(p, x, y, rx, ry, tone = T.SMOKE) {
  p.group(); p.add(0, tone, chaikin(oval(x, y, rx, ry, 9).map(([a, b]) => [a + (p.rng() - 0.5) * rx * 0.3, b]), 1), DUST_FX);
}
const shade = (p, x, y, k, rx) => p.add(0, T.SHADOW, oval(x + rx * 0.22 * k, y + 0.1 * k, rx * k, rx * 0.14 * k, 12));

// ---------------------------------------------------------------------------------------------- Menschen und Orks
/** Knecht aus Nurn: kurzer Kittel, nackte Beine, unter der Last gebeugt. o.sack: trägt einen Kornsack */
export function thrall(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), tone = o.tone ?? T.SAND_D;
  p.group(); shade(p, x, y, k, 2.6);
  shape(p, 0, T.BARK, at(tube([[-0.6, -4.6, 1.3], [-0.9, -2.4, 0.9], [-2.2, -0.4, 0.6], [-1.6, 0, 0.6]])), w * 0.6);
  shape(p, 0, T.SAND_D, at(tube([[0.2, -4.6, 1.3], [1.4, -2.6, 1], [1.2, -0.3, 0.6], [2, 0, 0.6]])), w * 0.6);
  p.group();
  shape(p, 0, tone, at(chaikin([[-1.7, -3.6], [-1.5, -5.6], [0.1, -8], [1.5, -8.2], [2.1, -7.2], [1.3, -5.4], [1.2, -3.2], [-0.2, -3]], 1)), w);
  p.add(2, T.SHADOW, at([[-1.7, -3.6], [-1.5, -5.6], [-0.4, -7.2], [0, -5], [-0.2, -3]]));
  shape(p, 2, T.BARK, at(chaikin([[1.6, -8], [1.9, -9.3], [2.9, -9.6], [3.4, -8.8], [3, -7.8], [2.2, -7.5]], 1)), w * 0.7);
  if (o.sack) {
    shape(p, 4, T.THATCH, at(chaikin([[-3, -7.4], [-2.4, -9.8], [0.2, -10.9], [2.2, -10.2], [1.8, -8.6], [-0.6, -7.2]], 1)), w);
    p.add(6, T.THATCH_D, at([[-3, -7.4], [-1.6, -8], [1.8, -8.8], [-0.6, -7.2]]));
    shape(p, 6, tone, at(tube([[1.2, -7.2, 0.9], [2.6, -8.2, 0.7], [1.7, -9.5, 0.5]])), w * 0.6);
  } else shape(p, 4, tone, at(tube([[0.9, -7.2, 0.9], [1.4, -5.2, 0.7], [3, -4.6, 0.5]])), w * 0.6);
}

/** Ork: krumme Beine, lange Arme, Kopf zwischen den Schultern, zusammengesuchtes Eisen. o: spear, whip */
export function orc(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k);
  p.group(); shade(p, x, y, k, 2.8);
  if (o.spear) { shape(p, 0, T.BARK_D, at(tube([[2.5, 0.2, 0.32], [1.9, -12.6, 0.28]], 0)), w * 0.3); shape(p, 0, T.STONE, at([[1.4, -12.3], [1.8, -14.6], [2.4, -12.4], [2, -11.4]]), w * 0.4); }
  for (const l of [[[-0.7, -4, 1.7], [-1.9, -2.3, 1.1], [-1.4, -0.4, 0.7], [-0.8, 0, 0.7]], [[0.6, -4, 1.7], [2, -2.5, 1.1], [1.2, -0.4, 0.7], [2, 0, 0.7]]]) shape(p, 0, T.TOWER_M, at(tube(l)), w * 0.7);
  p.group();
  shape(p, 0, T.ROCK_D, at([[-2, -3.2], [-2.3, -6.4], [-1.2, -8.2], [1, -8.4], [2, -7], [1.6, -5], [1.8, -3], [0.9, -3.6], [0.2, -2.8], [-0.8, -3.5]]), w); // zerfetzter Kittel
  p.add(2, T.TOWER_D, at([[-2, -3.2], [-2.3, -6.4], [-1.2, -8.2], [-0.4, -6], [-0.8, -3.5]]));
  shape(p, 2, T.TOWER_M, at([[0.4, -8.4], [0.5, -9.4], [1.5, -10.4], [2.5, -9.6], [3.2, -8.6], [2.2, -7.6]]), w * 0.7); // Helm mit Nackenschirm
  p.add(4, T.ASH, at([[0.8, -9.3], [1.5, -10.2], [1.8, -9.8], [1.2, -8.8]]));
  shape(p, 4, T.TOWER_M, at(tube(o.whip ? [[0.8, -7.4, 1.1], [2.6, -8.4, 0.8], [3.6, -10.2, 0.6]] : [[0.4, -7.4, 1.1], [1.2, -5.2, 0.8], [2.3, -4, 0.6]])), w * 0.7);
  if (o.whip) shape(p, 5, T.BARK_D, at(tube([[3.6, -10.2, 0.4], [4.6, -13, 0.26], [7, -13.4, 0.2], [8.4, -11.4, 0.14], [10, -11.6, 0.06]], 2)), 0);
}

/** Mensch des Südens in langem Gewand mit Kopftuch. o: robe, scarf, pose ("stand" | "reach" | "sit"), spear */
export function southron(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), robe = o.robe ?? T.ROOF_R, scarf = o.scarf ?? T.SAND, sit = o.pose === "sit", up = sit ? 3.6 : 0;
  const q = (pts) => at(pts.map(([a, b]) => [a, b + up]));
  p.group(); shade(p, x, y, k, sit ? 3.4 : 2.4);
  if (o.spear) { shape(p, 0, T.BARK_D, at(tube([[2.3, 0.2, 0.32], [2, -14, 0.26]], 0)), w * 0.3); shape(p, 0, T.GOLD_D, at([[1.6, -13.8], [2, -16.2], [2.5, -13.8]]), w * 0.4); }
  shape(p, 0, robe, sit
    ? at(chaikin([[-2.4, 0], [-2, -2.6], [-1.1, -4.8], [0.6, -5], [1.4, -3.4], [3.6, -2.2], [4, 0]], 1))
    : at(chaikin([[-1.9, 0], [-1.7, -3.6], [-1.3, -7.4], [-0.7, -8.5], [0.7, -8.5], [1.3, -7.2], [1.3, -3.6], [1.7, 0], [0.3, 0.2]], 1)), w);
  p.add(2, T.SHADOW, sit ? at([[-2.4, 0], [-2, -2.6], [-1.1, -4.8], [-0.4, -2.4], [0.6, 0]]) : at([[0.4, 0], [0.5, -4], [0.7, -8.3], [1.3, -7.2], [1.3, -3.6], [1.7, 0]]));
  if (!sit) p.add(2, T.GOLD_D, at([[-1.5, -4.9], [1.3, -4.7], [1.3, -4.1], [-1.55, -4.3]])); // Schärpe
  shape(p, 3, scarf, q(chaikin([[-0.9, -8.2], [-1, -9.6], [-0.3, -10.4], [0.7, -10.2], [1, -9.4], [0.8, -8.3], [-0.1, -7.6], [-1.6, -6.6]], 1)), w * 0.7);
  p.add(5, T.BARK_D, q([[0.35, -9.7], [0.95, -9.5], [0.85, -8.6], [0.35, -8.6]])); // Gesicht im Schatten des Tuchs
  shape(p, 5, robe, q(tube(o.pose === "reach" ? [[0.2, -7.6, 1.2], [2, -6.8, 0.9], [3.6, -7.6, 0.6]] : [[0.1, -7.6, 1.2], [0.6, -5.6, 1], [1.9, -5, 0.6]])), w * 0.7);
}

// ---------------------------------------------------------------------------------------------- Tiere
/** Rind mit hohem Buckel. o: coat, dark, horns ("draft" | "araw" | false), pose ("stand" | "pull" | "graze" | "lie") */
export function ox(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), coat = o.coat ?? T.BARK, dark = o.dark ?? T.BARK_D, pose = o.pose ?? "stand", lie = pose === "lie";
  const low = lie ? 3.9 : 0, q = (pts) => at(pts.map(([a, b, ...c]) => [a, b + low, ...c]));
  p.group(); shade(p, x, y, k, 9);
  const legs = pose === "pull"
    ? [[[4.4, -5, 1.9], [6, -2.8, 1.1], [5.4, -0.4, 0.8], [6, 0, 1]], [[-5.6, -5.6, 2.4], [-5, -3, 1.2], [-6.6, -0.4, 0.8], [-6, 0, 1]], [[3.4, -5, 2.2], [3, -2.6, 1.2], [1.6, -0.4, 0.8], [2.2, 0, 1]], [[-6.4, -5.8, 3], [-7.4, -3.2, 1.3], [-9.4, -0.6, 0.8], [-8.8, 0, 1]]]
    : [[[4.6, -5, 1.9], [4.9, -2.6, 1.1], [4.8, -0.4, 0.8], [5.3, 0, 1]], [[-5, -5.6, 2.4], [-4.9, -3, 1.2], [-5.4, -0.4, 0.8], [-4.9, 0, 1]], [[3.3, -5, 2.2], [3.3, -2.6, 1.2], [3.1, -0.4, 0.8], [3.6, 0, 1]], [[-6.6, -5.8, 3], [-7, -3.1, 1.3], [-7.5, -0.4, 0.8], [-7, 0, 1]]];
  if (!lie) legs.slice(0, 2).forEach((l) => shape(p, 0, dark, at(tube(l)), w * 0.6));
  shape(p, 0, dark, q(tube([[-7.8, -9, 0.7], [-8.8, -7, 0.45], [-8.6, -3.8, 0.35], [-8.7, -2.6, 0.9], [-8.5, -1.6, 0.2]].slice(0, lie ? 3 : 5))), w * 0.5);
  p.group();
  if (!lie) legs.slice(2).forEach((l) => shape(p, 0, coat, at(tube(l)), w));
  else for (const l of [[[3.6, -1.6, 1.5], [6.2, -0.7, 1], [4.4, -0.3, 0.8]], [[-5, -1.8, 2.4], [-2.4, -0.7, 1.1], [-4.6, -0.3, 0.8]]]) shape(p, 0, coat, at(tube(l)), w);
  const drop = pose === "graze" ? 5.2 : pose === "pull" ? 1.9 : 0, h = (pts) => q(pts.map(([a, b]) => [a + drop * 0.12, b + drop])); // Kopf senkt sich
  const neck = pose === "graze" ? [[5.4, -9.4], [7.4, -7]] : [[5.4, -10.2], [7, -10.4 + drop]];
  shape(p, 0, coat, q(chaikin([[-8, -8.6], [-7, -10], [-5, -10.1], [-1.6, -9.3], [1, -10], [3.2, -11.2], ...neck, [8.4, -8.2 + drop], [7.2, -6.6 + drop * 0.8], [5.9, -5.2 + drop * 0.25], [4.4, -4.3], [1.4, -3.9], [-2.6, -4.2], [-5.6, -4.9], [-7.8, -6]], k > 0.28 ? 2 : 1)), w);
  p.add(2, T.SHADOW, q(chaikin([[-7.6, -6.6], [-3, -5.8], [1.6, -5.6], [5.2, -6.6], [5.9, -5.2 + drop * 0.25], [4.4, -4.3], [1.4, -3.9], [-2.6, -4.2], [-5.6, -4.9]], 1)));
  if (o.horns !== false) shape(p, 2, T.WHITE_D, h(tube(o.horns === "araw" ? [[7.5, -10.3, 1], [8.4, -12.4, 0.8], [10.6, -13.8, 0.55], [12.6, -13.2, 0.3], [13.4, -12, 0.08]] : [[7.6, -10.2, 0.8], [8.4, -11.6, 0.55], [9.6, -12.2, 0.12]], 2)), w * 0.6);
  p.group();
  shape(p, 0, coat, h(chaikin([[6.6, -10.4], [8, -10.8], [9.2, -9.6], [10.6, -6.4], [10.4, -5.4], [9.2, -5.1], [8.2, -6.4], [6.8, -7.8]], 1)), w * 0.8);
  p.add(2, dark, h([[9.9, -7.6], [10.6, -6.4], [10.4, -5.4], [9.2, -5.1], [9, -6]])); // Maul
  shape(p, 2, dark, h([[7, -9.8], [5.2, -9.2], [5.4, -8.4], [6.8, -8.8]]), w * 0.5); // Ohr
  if (o.horns !== false) shape(p, 3, T.WHITE, h(tube(o.horns === "araw" ? [[7.7, -10.2, 1.1], [7.4, -12.6, 0.9], [8.6, -14.9, 0.65], [10.8, -15.6, 0.35], [12, -15, 0.08]] : [[7.6, -10.2, 0.9], [7.5, -11.8, 0.6], [8.5, -13, 0.12]], 2)), w * 0.6);
}

/** Lastkamel. o: pack (Ton der Last), pose ("stand" | "drink" | "kneel") */
export function camel(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), pose = o.pose ?? "stand", kneel = pose === "kneel", low = kneel ? 5 : 0, coat = o.coat ?? T.SAND_D, dark = T.BARK;
  const q = (pts) => at(pts.map(([a, b, ...c]) => [a, b + low, ...c]));
  p.group(); shade(p, x, y, k, 7.5);
  const leg = (dx, back) => [[dx, -7, back ? 2.6 : 1.9], [dx + (back ? -0.5 : 0.2), -4, 1], [dx + (back ? 0.2 : 0), -0.6, 0.6], [dx + 0.7, 0, 1]];
  if (!kneel) for (const l of [leg(4, false), leg(-3.6, true)]) shape(p, 0, dark, at(tube(l)), w * 0.6);
  p.group();
  if (!kneel) for (const l of [leg(2.9, false), leg(-4.9, true)]) shape(p, 0, coat, at(tube(l)), w);
  else for (const l of [[[2.6, -1.8, 1.7], [5, -0.7, 1.1], [2.6, -0.4, 0.9]], [[-4, -2, 2.6], [-1.4, -0.7, 1.2], [-4.6, -0.4, 0.9]]]) shape(p, 0, coat, at(tube(l)), w);
  const neck = pose === "drink" ? [[3.8, -8.4, 2.6], [6.4, -6.8, 1.6], [8, -4.4, 1.2], [8.8, -2.8, 1.3], [10.6, -1.8, 0.7]] : [[3.4, -8.4, 2.6], [6, -7.4, 1.7], [7.4, -9.6, 1.3], [7.7, -12.4, 1.2], [8.6, -13.2, 1.5], [10.8, -12.4, 0.8]];
  shape(p, 0, coat, q(tube(neck, 2)), w);
  shape(p, 0, coat, q(chaikin([[-6, -7.4], [-5, -9.8], [-3, -10.4], [-1.4, -13.2], [0, -13.4], [1.4, -10.6], [3.8, -10], [5, -8], [3.6, -6], [0, -5.4], [-3.6, -6]], 2)), w);
  p.add(2, T.SHADOW, q(chaikin([[-5.8, -7.4], [-2, -7], [2, -7], [5, -8], [3.6, -6], [0, -5.4], [-3.6, -6]], 1)));
  shape(p, 2, coat, q(tube([[-5.8, -8.8, 0.5], [-6.9, -7, 0.35], [-6.7, -5, 0.6]])), w * 0.5);
  if (o.pack !== undefined) {
    shape(p, 3, o.pack, q([[-3.8, -10.6], [-1.6, -12], [1.6, -11.8], [2.6, -10.2], [2.2, -6.8], [-3.4, -6.8]]), w);
    p.add(5, T.GOLD_D, q([[-3.6, -7.8], [2.3, -7.8], [2.25, -7.2], [-3.45, -7.2]]));
    shape(p, 5, T.THATCH_D, q(chaikin([[-3, -11.4], [-1.6, -14], [1, -14], [2.2, -11.4]], 1)), w * 0.8);
  }
}
