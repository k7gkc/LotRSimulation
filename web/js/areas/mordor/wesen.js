/**
 * Menschen, Orks und Tiere des Bereichs Mordor, Rhûn und Harad, dazu die Spuren, die sie hinterlassen.
 *
 * Maß: y = 0 ist der Boden, s = 1 blickt nach rechts, -1 nach links, k skaliert. Bei k = 1 ist ein Mensch 10 hoch,
 * ein Rind 10 bis zum Buckel, ein Kamel 13 bis zum Höcker. Auf der Karte passt k = 0.22 bis 0.3.
 * Alle Glieder sind Schläuche mit wechselnder Dicke (tube), dadurch hängen, tragen und stemmen sie sichtbar.
 */

import { TONE as T, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { line, oval, passOn, shape } from "../../hires_kit.js";

const TORCH_FX = fx({ soft: true, a: 0.45 });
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

/** Zeichnung verschoben, gedreht und skaliert auf denselben Stift. */
export function turned(p, x, y, a, k, fn) {
  const c = Math.cos(a) * k, s = Math.sin(a) * k;
  fn(passOn({ add: (l, t, r, f) => p.add(l, t, r.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), f), group: () => p.group(), rng: () => p.rng() }));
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
export function ruts(p, pts, gap, w, tone) { p.flat(() => rutsArt(p, pts, gap, w, tone)); }
function rutsArt(p, pts, gap, w, tone = T.BARK_D) {
  p.group();
  const c = chaikin(pts, 2, false), fade = (i) => Math.min(1, (0.6 + Math.min(i, c.length - 1 - i)) / 4); // läuft an beiden Enden aus
  for (const d of [-gap / 2, gap / 2]) for (let i = 0; i < c.length - 1; i++) {
    if (p.rng() < 0.12 + (1 - fade(i)) * 0.4) continue; // verweht
    p.add(0, tone, ribbon([[c[i][0], c[i][1] + d], [c[i + 1][0], c[i + 1][1] + d]], w * fade(i) * (0.7 + p.rng() * 0.5), w * fade(i + 1) * (0.7 + p.rng() * 0.5)), TRACK_FX);
  }
}
/** Einzelne Fährte aus Tritten, links und rechts versetzt. */
export function prints(p, pts, step, size, tone) { p.flat(() => printsArt(p, pts, step, size, tone)); }
function printsArt(p, pts, step, size, tone = T.BARK_D) {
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
  shape(p, 0, o.coat ?? T.ROCK_D, at([[-2, -3.2], [-2.3, -6.4], [-1.2, -8.2], [1, -8.4], [2, -7], [1.6, -5], [1.8, -3], [0.9, -3.6], [0.2, -2.8], [-0.8, -3.5]]), w); // zerfetzter Kittel
  p.add(2, T.TOWER_D, at([[-2, -3.2], [-2.3, -6.4], [-1.2, -8.2], [-0.4, -6], [-0.8, -3.5]]));
  shape(p, 2, T.TOWER_M, at([[0.4, -8.4], [0.5, -9.4], [1.5, -10.4], [2.5, -9.6], [3.2, -8.6], [2.2, -7.6]]), w * 0.7); // Helm mit Nackenschirm
  p.add(4, o.edge ?? T.ASH, at([[0.8, -9.3], [1.5, -10.2], [1.8, -9.8], [1.2, -8.8]]));
  shape(p, 4, T.TOWER_M, at(tube(o.whip ? [[0.8, -7.4, 1.1], [2.6, -8.4, 0.8], [3.6, -10.2, 0.6]] : [[0.4, -7.4, 1.1], [1.2, -5.2, 0.8], [2.3, -4, 0.6]])), w * 0.7);
  if (o.whip) shape(p, 5, T.BARK_D, at(tube([[3.6, -10.2, 0.4], [4.6, -13, 0.26], [7, -13.4, 0.2], [8.4, -11.4, 0.14], [10, -11.6, 0.06]], 2)), 0);
  if (o.edge !== undefined) { line(p, 5, o.edge, at([[-2.2, -6.2], [-1.2, -8.1], [0.6, -8.3]]), w * 1.3); line(p, 5, o.edge, at([[0.5, -9.4], [1.5, -10.4], [2.6, -9.6]]), w * 1.2); }
  if (o.torch) { shape(p, 6, T.BARK, at(tube([[2.2, -4, 0.4], [3.6, -11.4, 0.5]], 0)), w * 0.3); p.add(6, T.GLOW, at(oval(3.7, -12.6, 4.6, 4.2, 12)), TORCH_FX); p.add(7, T.LAVA, at(chaikin([[2.8, -11.2], [2.9, -13], [3.8, -15.4], [4.6, -12.8], [4.4, -11.2]], 1))); p.add(8, T.LAVA_H, at([[3.3, -11.4], [3.7, -13.6], [4.1, -11.4]])); }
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

/** Zotteln: hängende Spitzen entlang einer Linie. */
function locks(p, l, tone, at, pts, len, step) {
  along(pts, step).forEach(([x, y], i) => { const h = len * (0.6 + p.rng() * 0.7), b = [0.35, -0.25, 0.1][i % 3]; p.add(l, tone, at(ribbon([[x, y - 0.4], [x + b, y + h * 0.5], [x + b * 0.4, y + h]], 0.62, 0.08))); });
}

/** Wildrind aus Araws Herde: hoher Schulterbuckel, Mähne, tief getragener Kopf. o: pose ("stand" | "graze" | "run" | "lie"), cow */
export function aurochs(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k) * 1.9, pose = o.pose ?? "stand", run = pose === "run", lie = pose === "lie", low = lie ? 3.3 : 0;
  const hump = o.cow ? 1.3 : 0, d = { stand: 0, graze: 3.6, run: 1.6, lie: -0.6 }[pose], q = (pts) => at(pts.map(([a, b, ...c]) => [a, b + low, ...c]));
  const coat = T.WHITE_D, light = T.WHITE, dark = T.STONE, deep = T.ROCK_D;
  p.group(); shade(p, x, y, k, 9.5); shade(p, x, y, k, 8); p.add(0, T.SHADOW, oval(x + 5 * s * k, y - 0.3 * k, 10 * k, 1.7 * k, 12));
  const near = run ? [[[4.4, -5, 2.6], [7.4, -3.4, 1.4], [8, -1.6, 0.9], [9.2, -1.2, 1]], [[-6, -6, 3.6], [-8.2, -3.6, 1.6], [-11, -1.6, 0.9], [-11.8, -0.6, 1]]] : [[[3.8, -5, 2.7], [3.7, -2.4, 1.5], [3.4, -0.5, 1], [4, 0, 1.3]], [[-6.2, -6, 3.8], [-6.9, -3, 1.6], [-7.4, -0.5, 1], [-6.8, 0, 1.3]]];
  const far = run ? [[[5, -5, 2.4], [5.6, -2.8, 1.3], [3.6, -1, 0.9], [4.2, -0.2, 1]], [[-5, -6, 3], [-4.6, -3.2, 1.5], [-6.4, -0.8, 0.9], [-5.8, 0, 1]]] : [[[5.6, -5, 2.2], [6, -2.4, 1.3], [5.8, -0.6, 0.9], [6.4, -0.2, 1.2]], [[-4.6, -6, 3], [-4.3, -3, 1.5], [-4.6, -0.6, 0.9], [-4, -0.2, 1.2]]];
  if (!lie) far.forEach((l) => shape(p, 0, deep, at(tube(l)), w * 0.7));
  shape(p, 0, dark, q(tube(run ? [[-8.6, -8.4, 0.8], [-11, -9.6, 0.5], [-13.2, -8.6, 0.9], [-14.4, -7.4, 0.2]] : [[-8.6, -8.6, 0.8], [-9.9, -6.6, 0.45], [-9.7, -3.4, 0.9], [-9.8, -2, 0.2]])), w * 0.6);
  p.group();
  if (!lie) near.forEach((l) => shape(p, 0, coat, at(tube(l)), w));
  else for (const l of [[[4, -1.7, 2], [7, -0.6, 1.2], [4.8, -0.3, 1]], [[-5.6, -2, 3], [-2.6, -0.6, 1.4], [-5.2, -0.3, 1]]]) shape(p, 0, coat, at(tube(l)), w);
  const poll = [8.6, -10.2 + d];
  shape(p, 0, coat, q(chaikin([[-9.2, -7.2], [-8.6, -9.2], [-6.4, -9.9], [-2.6, -9.3], [0.4, -10.8 + hump * 0.4], [2.6, -13 + hump], [4.8, -12.9 + hump], [6.8, -11.6 + d * 0.4], [poll[0], poll[1] - 0.6], [9.4, -7.8 + d], [7.8, -5 + d * 0.35], [6.2, -3.4], [3.4, -3.1], [-1, -4], [-5, -4.6], [-8.6, -5.2]], k > 0.35 ? 2 : 1)), w);
  p.add(2, dark, q(chaikin([[-9, -6.6], [-4, -6], [1, -5.6], [5, -7], [8.6, -7.6 + d], [7.8, -5 + d * 0.35], [6.2, -3.4], [3.4, -3.1], [-1, -4], [-5, -4.6], [-8.6, -5.2]], 1)));
  p.add(2, light, q(chaikin([[-8, -8.8], [-6, -9.6], [-2.6, -9], [0.8, -10.4 + hump * 0.4], [2.8, -12.6 + hump], [4.4, -12.4 + hump], [2.6, -10.4], [-0.6, -8.6], [-5, -8.2]], 1)));
  for (const c of [[[1, -10], [1.9, -7.8], [1.6, -5.4]], [[-5, -8.4], [-4.4, -6.6], [-5, -5]], [[-7.6, -8.6], [-7.2, -6.6]]]) p.add(3, deep, q(ribbon(c, 0.26, 0.05))); // Muskeln unter dem Fell
  locks(p, 3, deep, q, [[3, -3.6], [6.2, -3.8], [8.2, -5.4 + d * 0.4]], 1.7, 0.75); // Brustmähne
  locks(p, 3, dark, q, [[2.4, -11.8 + hump], [3.8, -10.6 + hump * 0.6], [5.4, -9]], 1.5, 0.8); locks(p, 3, deep, q, [[4.6, -11.4 + hump], [6.2, -9.6 + d * 0.3], [7, -7.4 + d * 0.4]], 1.5, 0.85);
  // Gehörn: weit ausladend, dunkle Spitzen
  const [hx, hy] = poll, horn = (far, l) => { const c = (far ? [[0.7, -0.4, 0.95], [1.4, -2.4, 0.9], [3.2, -3.9, 0.62], [4.9, -5, 0.3], [5, -6.4, 0.08]] : [[-0.5, 0, 1.15], [-0.9, -2, 1.05], [0.9, -3.4, 0.8], [3.4, -3.2, 0.5], [5.6, -4.4, 0.26], [5.8, -5.6, 0.08]]).map(([a, b, e]) => [hx + a, hy + b, e]); shape(p, l, T.STONE_L, q(tube(c, k > 0.35 ? 2 : 1)), w * 0.7); p.add(l + 2, T.BARK_D, q(tube(c.slice(-2), 1))); };
  p.group(); horn(true, 0);
  p.group();
  shape(p, 0, coat, q(chaikin([[hx - 1.6, hy - 0.6], [hx + 0.6, hy - 1.1], [hx + 1.9, hy + 0.6], [hx + 2.9, hy + 3.7], [hx + 2.7, hy + 5], [hx + 1.4, hy + 5.1], [hx + 0.2, hy + 3.2], [hx - 1.4, hy + 1.8]], 1)), w * 0.9);
  p.add(2, deep, q([[hx + 2.4, hy + 3.2], [hx + 2.9, hy + 3.9], [hx + 2.6, hy + 5], [hx + 1.4, hy + 5], [hx + 1.3, hy + 4.1]]));
  p.add(2, dark, q([[hx + 1, hy + 0.8], [hx + 1.9, hy + 0.8], [hx + 2.4, hy + 3], [hx + 1.4, hy + 3.4]]));
  locks(p, 3, dark, q, [[hx - 0.8, hy - 0.6], [hx + 1.2, hy - 0.3]], 1.4, 0.55); // Stirnlocke
  shape(p, 3, dark, q([[hx - 0.7, hy + 0.5], [hx - 2, hy + 1.1], [hx - 2.2, hy + 1.9], [hx - 0.7, hy + 1.5]]), w * 0.5);
  if (lie) p.group();
  horn(false, 4);
}

/** Steppenpferd aus Rhûn: gedrungen, schwerer Kopf, Stehmähne. o: coat, dark, pose ("stand" | "graze"), rug */
export function steppeHorse(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), coat = o.coat ?? T.BARK_L, dark = o.dark ?? T.BARK_D, graze = o.pose === "graze";
  p.group(); shade(p, x, y, k, 6);
  for (const l of [[[3.4, -5, 1.8], [3.8, -2.6, 0.9], [3.6, -0.5, 0.6], [4.1, 0, 0.9]], [[-3.6, -5.4, 2.4], [-3.5, -2.8, 1], [-4, -0.5, 0.6], [-3.5, 0, 0.9]]]) shape(p, 0, dark, at(tube(l)), w * 0.6);
  shape(p, 0, dark, at(tube([[-5.6, -8, 0.8], [-6.8, -6.4, 1.1], [-6.9, -3.4, 0.9], [-6.6, -1.8, 0.2]])), w * 0.6);
  p.group();
  for (const l of [[[2.4, -5.2, 2], [2.4, -2.6, 1], [2.1, -0.5, 0.65], [2.7, 0, 0.95]], [[-4.8, -5.8, 2.8], [-5.2, -2.9, 1.1], [-5.6, -0.5, 0.65], [-5.1, 0, 0.95]]]) shape(p, 0, coat, at(tube(l)), w);
  const neck = graze ? [[4.4, -8.4], [7, -6.4], [8.2, -3.8], [8.6, -2.6], [9, -0.8], [8, -0.4], [7, -2.2], [6.2, -3.8], [5, -5]] : [[4, -9.6], [5.6, -12.2], [6.6, -13.6], [7.4, -13], [9.6, -10.4], [9.4, -9.5], [8.4, -9.5], [6.8, -10.4], [5.8, -8.2], [4.8, -5.4]];
  shape(p, 0, coat, at(chaikin([[-6.2, -7], [-5.4, -8.6], [-3.4, -9], [-0.8, -8.3], [2.2, -9], ...neck, [2.6, -4.3], [-1.4, -4.3], [-4.8, -5]], 1)), w);
  p.add(2, T.SHADOW, at([[-5.8, -6], [0, -5.8], [4.6, -6.6], [4.6, -5.2], [2.6, -4.3], [-1.4, -4.3], [-4.8, -5]]));
  shape(p, 2, dark, at(graze ? [[3.2, -9.1], [6.6, -7.4], [8, -4.4], [7, -4.8], [5.6, -7], [3.4, -8.4]] : [[2.6, -9.2], [5, -12.6], [6.4, -14], [6.5, -13], [5.2, -10.4], [3.6, -8.4]]), w * 0.5);
  if (o.rug !== undefined) { shape(p, 3, o.rug, at([[-2.2, -8.8], [1.6, -8.9], [1.9, -5.6], [-2.4, -5.6]]), w * 0.7); p.add(5, T.GOLD_D, at([[-2.3, -6.6], [1.8, -6.6], [1.85, -6.1], [-2.35, -6.1]])); }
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

// ---------------------------------------------------------------------------------------------- Figuren der Entdeckungen
/** Mensch des Westens in Kettenhemd und Helm, 10 hoch. o: coat (Waffenrock), shield (Ton), spear, sword */
export function soldier(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), coat = o.coat ?? T.TOWER_M;
  p.group(); shade(p, x, y, k, 2.4);
  if (o.spear) { shape(p, 0, T.BARK, at(tube([[2.4, 0.2, 0.32], [2.1, -14.4, 0.26]], 0)), w * 0.3); shape(p, 0, T.STONE_L, at([[1.7, -14], [2.1, -16.6], [2.6, -14]]), w * 0.4); }
  for (const l of [[[-0.6, -4, 1.5], [-1.1, -2.2, 1], [-1.2, 0, 0.9]], [[0.7, -4, 1.5], [1.2, -2.2, 1], [1.3, 0, 0.9]]]) shape(p, 0, T.ROCK_D, at(tube(l)), w * 0.6);
  p.group();
  shape(p, 0, coat, at([[-1.7, -2.6], [-1.6, -6.4], [-1.3, -8.1], [1.2, -8.1], [1.6, -6.2], [1.7, -2.6], [0.2, -2.9]]), w); p.add(2, T.SHADOW, at([[0.5, -2.8], [0.5, -8], [1.2, -8.1], [1.6, -6.2], [1.7, -2.6]]));
  shape(p, 3, T.STONE, at([[-0.8, -7.9], [-0.95, -9.4], [-0.3, -10.4], [0.1, -11.3], [0.5, -10.3], [1, -9.4], [0.8, -7.9]]), w * 0.7); p.add(5, T.BARK_L, at([[0.25, -9.3], [0.9, -9.2], [0.75, -8.3], [0.25, -8.3]]));
  if (o.sword) shape(p, 4, T.STONE_L, at([[2, -5.4], [2.4, -5.6], [4.6, -10.6], [4.2, -10.5]]), w * 0.4);
  if (o.shield !== undefined) { shape(p, 5, o.shield, at([[-2.6, -7.4], [-0.4, -7.6], [-0.4, -4.8], [-1.5, -3], [-2.6, -4.8]]), w * 0.8); p.add(7, T.WHITE_D, at([[-1.7, -6.8], [-1.3, -6.8], [-1.35, -4.4], [-1.65, -4.4]])); }
}

/** Hobbit im grauen Mantel, 6 hoch. o: pose ("stand" | "drink" | "sit" | "lie"), cloak, hair, helm (Orkhelm und Schild als Tarnung) */
export function halfling(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), pose = o.pose ?? "stand", cloak = o.cloak ?? T.STONE, hair = o.hair ?? T.BARK_D;
  p.group(); shade(p, x, y, k, pose === "lie" ? 4 : 2);
  if (pose === "lie") {
    shape(p, 0, cloak, at(chaikin([[-4, 0], [-3.6, -1.2], [-1, -2.1], [1.6, -2], [2.8, -1], [2.6, 0]], 1)), w); p.add(2, T.SHADOW, at([[-4, 0], [-1, -0.8], [2.7, -0.7], [2.6, 0]]));
    shape(p, 2, T.BARK_L, at(oval(3.4, -1, 0.95, 0.85, 10)), w * 0.7); p.add(4, hair, at([[2.5, -1.1], [2.8, -2], [3.8, -2.1], [4.4, -1.3], [3.6, -1.4], [3.1, -0.7]])); return;
  }
  const down = pose === "drink", sit = pose === "sit";
  if (!down && !sit) for (const u of [-0.6, 0.7]) shape(p, 0, T.BARK_L, at(tube([[u, -1.8, 0.8], [u + 0.1, -0.4, 0.6], [u + 0.6, 0, 0.7]])), w * 0.5);
  p.group();
  shape(p, 0, cloak, at(chaikin(down ? [[-2.8, 0], [-2.7, -1.8], [-1.2, -3], [0.8, -2.8], [1.7, -1.8], [1.2, -0.9], [-0.4, 0]] : sit ? [[-1.9, 0], [-1.7, -2], [-0.8, -3.4], [0.6, -3.4], [1.2, -2], [2.6, -1.4], [2.8, 0]] : [[-1.5, -0.8], [-1.4, -3], [-0.8, -4.5], [0.7, -4.5], [1.3, -3], [1.4, -0.9], [0.1, -0.6]], 1)), w);
  p.add(2, T.SHADOW, at(down ? [[-2.8, 0], [-2.2, -1], [0.6, -1.8], [1.2, -0.9], [-0.4, 0]] : [[0.3, -0.8], [0.3, -4.2], [0.7, -4.4], [1.2, -3], [1.3, -0.9]]));
  const [hx, hy] = down ? [2.1, -2.2] : sit ? [0.3, -4.2] : [0.2, -5.2];
  shape(p, 3, T.BARK_L, at(oval(hx, hy, 0.95, 0.95, 11)), w * 0.7);
  if (o.helm) shape(p, 5, T.TOWER_M, at([[hx - 1.1, hy + 0.5], [hx - 1.1, hy - 0.6], [hx, hy - 1.5], [hx + 1.1, hy - 0.6], [hx + 1, hy], [hx + 0.1, hy - 0.1], [hx - 0.3, hy + 0.7]]), w * 0.6);
  else p.add(5, hair, at(chaikin([[hx - 1.05, hy + 0.5], [hx - 1.1, hy - 0.5], [hx - 0.3, hy - 1.2], [hx + 0.7, hy - 1], [hx + 0.9, hy - 0.4], [hx - 0.1, hy - 0.3], [hx - 0.4, hy + 0.5]], 1)));
  shape(p, 5, cloak, at(tube(down ? [[0.6, -2.2, 0.8], [1.8, -1, 0.6], [2.8, -0.5, 0.45]] : [[0, -3.8, 0.8], [0.7, -2.6, 0.7], [1.5, -2.4, 0.5]])), w * 0.6);
  if (o.helm) { shape(p, 7, T.TOWER_M, at(oval(-1, -2.8, 1.3, 1.5, 12)), w * 0.7); p.add(9, T.ROOF_RD, at(oval(-1, -2.8, 0.5, 0.6, 8))); }
}

/** Zwerg der Ostberge, 6,5 hoch: breit, Kapuze, geflochtener Bart. o: hood, beard, axe */
export function dwarf(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k), hood = o.hood ?? T.ROOF_RD;
  p.group(); shade(p, x, y, k, 2.6);
  for (const u of [-1, 1]) shape(p, 0, T.BARK_D, at(tube([[u, -1.6, 1.4], [u, -0.4, 1.2], [u + 0.7, -0.1, 0.9]])), w * 0.6);
  shape(p, 1, T.EARTH, at(chaikin([[-2.2, -0.9], [-2.3, -3.4], [-1.5, -5], [1.4, -5], [2.2, -3.4], [2.1, -0.9]], 1)), w); p.add(3, T.SHADOW, at([[0.6, -0.9], [0.8, -4.9], [1.4, -5], [2.2, -3.4], [2.1, -0.9]])); p.add(3, T.BARK_D, at([[-2.2, -2.6], [2.2, -2.6], [2.2, -2], [-2.2, -2]]));
  shape(p, 4, hood, at([[-1.7, -4.3], [-1.4, -6.2], [-0.5, -7.3], [0.9, -6.6], [1.4, -5.2], [1.3, -4.4]]), w * 0.8); p.add(6, T.BARK_L, at([[0.2, -6], [1.2, -5.8], [1.3, -5], [0.3, -4.9]]));
  shape(p, 6, o.beard ?? T.TOWER_M, at(chaikin([[-0.2, -5], [1.5, -5], [1.6, -3.4], [0.9, -1.6], [0.4, -3]], 1)), w * 0.6);
  if (o.axe) { shape(p, 7, T.BARK, at(tube([[2.6, 0, 0.36], [2.4, -7.4, 0.32]], 0)), w * 0.4); shape(p, 8, T.STONE_L, at([[2.3, -7.2], [3.9, -8], [4.3, -6.4], [3.8, -5], [2.4, -5.8]]), w * 0.6); }
}

/** Mûmak ohne Geschirr, 21 hoch. o: trunk ("down" | "up"), calf (ohne Stoßzähne), step */
export function oliphaunt(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = nib(k) * 1.2, hide = T.STONE, deep = T.ROCK_D, st = o.step ? 1.6 : 0;
  p.group(); shade(p, x, y, k, 13);
  for (const l of [[[8, -9, 4], [8.6 + st, -5, 2.8], [8.4 + st * 1.6, -1.4, 2.5], [8.6 + st * 1.7, 0, 3]], [[-4, -9, 4.4], [-3.4 - st, -5, 3], [-3.8 - st * 1.5, -1.4, 2.6], [-3.6 - st * 1.5, 0, 3]]]) shape(p, 0, deep, at(tube(l)), w * 0.8);
  if (!o.calf) shape(p, 0, T.BARK_L, at(tube([[14.4, -13.6, 1.2], [17.4, -11, 1], [20.8, -10.4, 0.7], [23.6, -12.4, 0.4], [24.4, -15, 0.08]], 2)), w * 0.6);
  shape(p, 0, deep, at(tube([[-11, -14, 1], [-12.8, -11, 0.6], [-12.6, -7.4, 0.5], [-12.8, -5.6, 1.1], [-12.6, -4.2, 0.1]])), w * 0.6);
  p.group();
  for (const l of [[[-7, -9.4, 6], [-7.6 + st, -5, 3.7], [-7.4 + st * 1.4, -1.6, 3], [-7.4 + st * 1.4, 0, 3.6]], [[4.6, -9.4, 5], [5 - st, -5, 3.4], [4.8 - st * 1.5, -1.6, 2.9], [4.8 - st * 1.5, 0, 3.5]]]) { shape(p, 0, hide, at(tube(l)), w); for (const f of [2, 3]) p.add(3, T.HATCH, at(ribbon([[l[f][0] - 1.4, l[f][1] - 1.6], [l[f][0] + 0.2, l[f][1] - 1.2], [l[f][0] + 1.3, l[f][1] - 1.7]], 0.22, 0.06))); for (const u of [-1.1, -0.1, 0.9]) p.add(3, T.SAND_D, at([[l[3][0] + u - 0.35, 0.1], [l[3][0] + u, -0.7], [l[3][0] + u + 0.35, 0.1]])); }
  shape(p, 0, hide, at(chaikin([[-11.4, -9], [-11.8, -13], [-9.4, -16.8], [-4.4, -18.4], [0.6, -17.6], [4.6, -18.6], [8.6, -20], [10.6, -16.4], [9.8, -11.6], [7.2, -8], [1, -6.8], [-6, -7]], 2)), w);
  p.add(2, deep, at(chaikin([[-11.2, -10], [-6, -9.6], [0, -9.4], [6, -10.6], [9.8, -13], [9.6, -11.4], [7.2, -8], [1, -6.8], [-6, -7], [-10.6, -8.4]], 1))); p.add(2, T.STONE_L, at(chaikin([[-10.4, -15], [-8.6, -16.8], [-4.4, -18], [0.6, -17.2], [4.6, -18.2], [3, -16.4], [-3, -16.2], [-7.6, -15]], 1)));
  for (const c of [[[-3.6, -16], [-3, -13], [-3.8, -10]], [[-0.4, -15.6], [0.4, -12.8], [-0.2, -10.4]], [[-7.4, -14.6], [-6.8, -12.4], [-7.6, -10]], [[2.4, -15.4], [2.8, -12.6]]]) p.add(3, T.HATCH, at(ribbon(c, 0.34, 0.06)));
  p.group(); // Rüssel, Kopf, Zahn, Ohr
  const trunk = o.trunk === "up" ? [[13.2, -17, 3.4], [16.4, -15.6, 2.3], [18.6, -18, 1.7], [18.4, -22, 1.2], [16.4, -24.4, 0.8]] : [[13.2, -17, 3.4], [15.4, -12.6, 2.4], [15.8, -7.6, 1.7], [14.8, -3.6, 1.2], [15.8, -1.4, 0.8]];
  shape(p, 0, hide, at(tube(trunk, 2)), w); for (let i = 0; i < 6; i++) { const a = trunk[1 + Math.floor(i / 2)], b = trunk[2 + Math.floor(i / 2)], f = (i % 2) * 0.5 + 0.2, u = lerp(a[0], b[0], f), v = lerp(a[1], b[1], f), r = lerp(a[2], b[2], f) * 0.42; p.add(2, T.HATCH, at(ribbon([[u - r, v - 0.1], [u + r, v + 0.2]], 0.2, 0.12))); }
  shape(p, 1, hide, at(chaikin([[7, -18.6], [8.6, -21.6], [11.4, -22.8], [13.8, -21.4], [15, -18], [14.6, -14.8], [12.8, -12.8], [9.8, -12.6], [7.4, -15]], 2)), w); p.add(3, T.STONE_L, at(chaikin([[8.8, -21], [11.4, -22.4], [13.4, -21], [12, -19.8], [9.6, -19.6]], 1)));
  p.add(3, deep, at(chaikin([[9.4, -13.2], [12.6, -13.4], [14.4, -15.4], [14.4, -14.4], [12.8, -12.8], [9.8, -12.6]], 1))); p.add(4, T.INK, at([[12.4, -17.6], [13.1, -18], [13.6, -17.5], [13, -17.3]])); p.add(4, T.HATCH, at(ribbon([[12, -18.6], [13, -18.9], [13.9, -18.2]], 0.24, 0.08)));
  if (!o.calf) { shape(p, 4, T.WHITE, at(tube([[12.8, -13.8, 1.5], [15, -10.4, 1.35], [18.6, -8.8, 1], [22, -10.4, 0.6], [23.4, -13.4, 0.08]], 2)), w * 0.8); p.add(6, T.WHITE_D, at(tube([[13, -13, 0.6], [15.2, -9.9, 0.6], [18.6, -8.5, 0.4], [21.4, -9.7, 0.1]], 1))); }
  shape(p, 7, hide, at(chaikin([[8, -19.6], [5, -20.4], [2.6, -17.4], [2.8, -13.6], [4.6, -10.4], [6.2, -11.4], [8.2, -14.4]], 1)), w); p.add(9, deep, at(chaikin([[6.6, -18.6], [4.6, -18.8], [3.6, -16.6], [3.8, -13.8], [4.8, -11.8], [6.8, -14.6]], 1))); for (const c of [[[6.6, -17.8], [4.6, -16.4]], [[6.8, -16], [4.6, -13.8]]]) p.add(10, T.HATCH, at(ribbon(c, 0.26, 0.06)));
}
