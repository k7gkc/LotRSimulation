/**
 * Drachen des Nordens: ein schlafender Feuerdrache in der Dürren Heide, ein Kaltdrache vor einem erbrochenen
 * Zwergentor und das Gerippe des Lindwurms Scatha. Eingebunden in details.js.
 */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, line, oval, rubble, shape, soil, tufts } from "../../hires_kit.js";

const SOOT = fx({ soft: true, a: 0.6 }), BREATH = fx({ soft: true, a: 0.75 }), THIN = fx({ a: 0.55 });

/** Glatter Lauf durch [[x, y, Breite]], Catmull-Rom mit k Zwischenschritten. */
function run(pts, k = 6) {
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))], out = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) {
    const t = j / k, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push(b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
  }
  return [...out, pts[pts.length - 1]].map(([x, y, w]) => [x, y, Math.max(0.05, w)]);
}
const normal = (c, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
/** Körper entlang eines Laufs: k Breite, dx, dy Versatz in Anteilen der Breite. */
function hull(c, k = 1, dx = 0, dy = 0) {
  const left = [], right = [];
  c.forEach(([x, y, w], i) => { const [nx, ny] = normal(c, i), r = (w * k) / 2; left.push([x + dx * w + nx * r, y + dy * w + ny * r]); right.push([x + dx * w - nx * r, y + dy * w - ny * r]); });
  return left.concat(right.reverse());
}

/** Schuppiger Leib: dunkler Bauch, Rücken im Licht, Schuppenreihen und Zacken auf der Oberseite. */
function body(p, l, pts, tones, { spikes = 0.32, every = 3, side = 1, ink = 0.3 } = {}) {
  const c = run(pts), top = (i) => { const n = normal(c, i), s = Math.abs(n[1]) > 0.25 ? -Math.sign(n[1]) : side * Math.sign(n[0] || 1); return [n[0] * s, n[1] * s]; };
  if (spikes) for (let i = 2; i < c.length - 2; i += every) {
    const [x, y, w] = c[i], [nx, ny] = top(i), [bx, by] = c[i + 1], h = 0.35 + w * spikes, tx = bx - x, ty = by - y, l1 = Math.hypot(tx, ty) || 1;
    shape(p, l, tones.horn, [[x + nx * w * 0.42 - (tx / l1) * h * 0.4, y + ny * w * 0.42 - (ty / l1) * h * 0.4], [x + nx * (w * 0.46 + h) + (tx / l1) * h * 0.7, y + ny * (w * 0.46 + h) + (ty / l1) * h * 0.7], [x + nx * w * 0.42 + (tx / l1) * h * 0.55, y + ny * w * 0.42 + (ty / l1) * h * 0.55]], 0.14);
  }
  shape(p, l + 2, tones.deep, hull(c), ink);
  p.add(l + 4, tones.hide, hull(c, 0.78, -0.05, -0.09));
  p.add(l + 5, tones.lit, hull(c, 0.24, -0.12, -0.26));
  for (let i = 2; i < c.length - 2; i++) { // Schuppen, quer zum Leib und je Reihe versetzt
    const [x, y, w] = c[i], [nx, ny] = top(i), t = [-ny, nx];
    if (w < 1.1) continue;
    const rows = w > 4 ? [0.22, -0.02, -0.26] : [0.14, -0.14];
    for (const [r, q] of rows.entries()) {
      const s = w * (0.09 + p.rng() * 0.03), a = x + nx * w * (q + (i % 2) * 0.1), b = y + ny * w * (q + (i % 2) * 0.1);
      line(p, l + 6, r ? tones.dark : T.HATCH, [[a - nx * s, b - ny * s], [a + t[0] * s * 0.9, b + t[1] * s * 0.9], [a + nx * s, b + ny * s]], 0.1, 0.08);
    }
  }
}

/** Pranke mit drei Krallen, Zehen nach s. */
function claw(p, l, x, y, k, s, tones) {
  for (const d of [-0.7, 0.1, 0.9]) {
    shape(p, l, tones.hide, chaikin([[x + d * k * 0.6, y - 1.1 * k], [x + s * (0.9 + d * 0.5) * k, y - 0.7 * k], [x + s * (1.7 + d * 0.4) * k, y - 0.1 * k], [x + s * (0.9 + d * 0.4) * k, y + 0.15 * k], [x + d * k * 0.4, y]], 1), 0.16);
    p.add(l + 2, T.INK, [[x + s * (1.5 + d * 0.4) * k, y - 0.35 * k], [x + s * (2.4 + d * 0.4) * k, y + 0.2 * k], [x + s * (1.4 + d * 0.4) * k, y + 0.12 * k]]);
  }
}

/** Schädel im Profil, Schnauze nach s, open: Maul offen, eye: Farbton des Auges, null: geschlossen. */
function head(p, x, y, k, s, tilt, tones, { open = 0, eye = T.LAVA } = {}) {
  const c = Math.cos(tilt), n = Math.sin(tilt), at = (pts) => pts.map(([a, b]) => [x + s * (a * c - b * n) * k, y + (a * n + b * c) * k]);
  p.group();
  for (const [a, b, d] of [[-0.6, -1.5, 0.8], [-1.1, -0.9, 0.65], [-1.2, -0.1, 0.45]]) shape(p, 0, tones.horn, at(hull(run([[a, b, 0.6 * d], [a - 1.8 * d, b - 1 * d, 0.42 * d], [a - 3.6 * d, b - 0.9 * d, 0.06]], 3))), 0.14); // Hörner, nach hinten geschwungen
  const jaw = open * 1.5;
  shape(p, 2, tones.deep, at(chaikin([[-0.6, 0.5], [0.9, 0.75 + jaw * 0.3], [3.2, 0.7 + jaw * 0.8], [4.6, 0.45 + jaw], [4.7, 0.75 + jaw], [3, 1.2 + jaw * 0.8], [0.6, 1.4 + jaw * 0.3], [-0.9, 1.2]], 1)), 0.18); // Unterkiefer
  if (open) { p.add(4, T.ROOF_RD, at([[0.6, 0.3], [4.4, 0.35], [4.3, 0.55 + jaw], [0.8, 0.8 + jaw * 0.3]])); }
  shape(p, 4, tones.hide, at(chaikin([[-1.7, 0.7], [-1.8, -0.8], [-1, -1.8], [0.2, -1.8], [1, -1.2], [2.6, -0.9], [3.9, -1], [4.9, -0.5], [5.1, 0.25], [4.4, 0.5], [2.4, 0.4], [0.7, 0.7], [-0.5, 1.1]], 1)), 0.2);
  p.add(6, tones.lit, at(chaikin([[-1.2, -1.2], [-0.2, -1.6], [0.8, -1], [2.6, -0.7], [3.9, -0.8], [2.6, -0.45], [0.7, -0.6], [-0.6, -0.8]], 1)));
  p.add(6, tones.deep, at([[-1.5, 0.4], [0.2, 0.1], [2.4, 0.1], [4.6, 0.1], [4.4, 0.45], [2.4, 0.35], [0.7, 0.65], [-0.5, 1]]));
  for (let i = open ? 0 : 3; i < 6; i++) p.add(7, T.WHITE, at([[1.3 + i * 0.6, 0.32], [1.45 + i * 0.6, 0.35 + (open ? (i % 2 ? 0.45 : 0.8) : 0.4)], [1.6 + i * 0.6, 0.32]])); // Zähne
  line(p, 7, T.INK, at([[-0.4, -0.9], [0.5, -0.8], [1.2, -0.45]]), 0.26, 0.08); // Brauenwulst
  if (eye === null) line(p, 8, T.INK, at([[-0.1, -0.5], [0.4, -0.3], [0.95, -0.38]]), 0.2, 0.08);
  else { p.add(8, eye, at([[0, -0.5], [0.5, -0.7], [0.95, -0.42], [0.45, -0.36]])); p.add(9, T.INK, at([[0.42, -0.68], [0.55, -0.68], [0.52, -0.36], [0.43, -0.36]])); }
  p.add(8, T.INK, at(oval(4.35, -0.5, 0.2, 0.13, 7)));
  for (const [a, b] of [[-1.2, 0.9], [-0.4, 1.35], [0.6, 1.45]]) p.add(3, tones.horn, at([[a, b - 0.3], [a - 0.5, b + 0.7], [a + 0.35, b]])); // Bartzacken
  return at([[4.7, -0.5]])[0];
}

/** Verkohlter Stamm. */
function snag(p, x, y, h, s) {
  p.group(); p.add(0, T.SHADOW, oval(x + 1.4, y + 0.2, 1.9, 0.35, 9));
  line(p, 1, T.INK, [[x, y], [x - s * 0.3, y - h * 0.5], [x + s * 0.2, y - h]], 0.95, 0.12); line(p, 2, T.BARK_D, [[x - 0.12, y - 0.2], [x - s * 0.36, y - h * 0.5], [x + s * 0.1, y - h * 0.9]], 0.42, 0.06);
  for (const [f, l, d] of [[0.42, 2.3, 1], [0.6, 1.8, -1], [0.78, 1.1, 1]]) line(p, 1, T.INK, [[x - s * 0.2, y - h * f], [x + d * l * 0.6, y - h * f - l * 0.4], [x + d * l, y - h * f - l * 1.1]], 0.32, 0.06);
}
function plume(p, x, y, n, dx, k = 1) { p.group(); for (let i = 0; i < n; i++) p.add(0, T.SMOKE, chaikin(oval(x + dx * i * (1 + i * 0.12), y - i * 2.1 * k, (0.7 + i * 0.5) * k, (0.6 + i * 0.36) * k, 9).map(([a, b]) => [a + (p.rng() - 0.5) * 0.7 * k, b]), 1), BREATH); }
/** Rippenkorb eines Beutetiers. */
function carrion(p, x, y, k) {
  p.group(); p.add(0, T.SHADOW, oval(x, y + 0.2, 3 * k, 0.5 * k, 9)); line(p, 1, T.WHITE_D, [[x - 2.6 * k, y - 0.4 * k], [x, y - 0.9 * k], [x + 2.4 * k, y - 0.3 * k]], 0.3 * k, 0.2 * k);
  for (let i = 0; i < 5; i++) line(p, 2, i % 2 ? T.WHITE_D : T.STONE_L, chaikin([[x + (i - 2) * 0.8 * k, y - 0.7 * k], [x + (i - 2.4) * 0.85 * k, y - 2 * k], [x + (i - 1.8) * 0.8 * k, y - 2.3 * k]], 1, false), 0.24 * k, 0.07);
}

// ---------------------------------------------------------------------------------------------- Feuerdrache
export function heathDragon(p) {
  const fire = { deep: T.BARK_D, hide: T.ROOF_RD, lit: T.EARTH, dark: T.BARK_D, horn: T.ROCK_D };
  soil(p, 0, 0.8, 27, 6.4, T.EARTH); soil(p, 1, 1, 22, 4.6, T.ASH); soil(p, -14, 2.4, 9, 2.2, T.MORD_M);
  for (const [x, y, l] of [[-17, 3.6, 5], [-9, 5, 6], [8, 4.8, 7], [16, 3, 5]]) line(p, 1, T.MORD_D, [[x - l / 2, y], [x, y - 0.4], [x + l / 2, y + 0.3]], 0.22, 0.05, THIN); // rissiger Boden
  for (const [x, y, h, s] of [[-18, -2.6, 10, 1], [-12.4, -4.4, 7.4, -1], [17, -3.4, 11, -1], [21.4, -0.6, 6.6, 1]]) snag(p, x, y, h, s);
  p.group(); p.add(0, T.SHADOW, oval(1.6, 1, 18, 3, 20));
  // Ferne Schwinge, halb gefaltet hinter dem Rücken
  p.group();
  const far = [[1, -9], [5, -16.4], [8.4, -18.4], [11.6, -15.6], [15.6, -14.6], [14.6, -11.4], [15.8, -7.4], [9, -6.6]];
  shape(p, 0, T.MORD_M, far, 0.24); for (const q of [[11.6, -15.6], [15.6, -14.6], [15.8, -7.4]]) line(p, 2, T.MORD_D, [[8.4, -18.4], q], 0.4, 0.1);
  // Leib: vom Nacken über den Rücken, der Schwanz schließt den Ring vor der Brust
  p.group();
  body(p, 0, [[-8.6, -3.4, 2.7], [-6.8, -6, 3.4], [-2.8, -7.8, 5], [2.6, -8.4, 7.6], [8, -7, 7.8], [12.2, -3.8, 5.4], [11.4, -0.9, 3.6]], fire, { spikes: 0.2, side: 1 });
  p.group(); shape(p, 0, fire.hide, oval(8.4, -4.2, 3.5, 3.3, 18), 0.26); p.add(2, fire.lit, chaikin([[5.6, -5], [7, -7], [9.4, -7], [8, -6], [6.6, -4.6]], 1)); line(p, 2, fire.dark, [[11, -5.6], [11.6, -3.6], [10.4, -1.6]], 0.36, 0.08); // Schenkel
  shape(p, 3, fire.hide, chaikin([[6, -3], [4.4, -1.4], [3, -0.6], [3.4, 0.4], [7.6, 0.4], [9, -1.4]], 1), 0.2); claw(p, 5, 3.8, 0.7, 1.1, -1, fire);
  p.group(); shape(p, 0, fire.hide, chaikin([[-3.4, -6], [-5.2, -3.4], [-7, -1.4], [-6, -0.4], [-3.4, -1.4], [-1, -4.4]], 1), 0.22); claw(p, 2, -6.4, -0.1, 1, -1, fire); // Vorderbein
  // Nahe Schwinge, wie ein Zelt über die Flanke gelegt
  p.group();
  const wrist = [-1.8, -14.6], tips = [[6.4, -10.6], [10.4, -7], [11.6, -3.8], [5.6, -3.2], [0.2, -4.2]];
  shape(p, 0, T.BARK, [[-3.6, -8], [-3.4, -11.6], wrist, [2.6, -12.2], ...tips.flatMap((q, i) => (i ? [[lerp(tips[i - 1][0], q[0], 0.5) - 0.7, lerp(tips[i - 1][1], q[1], 0.5) - 0.8], q] : [q]))], 0.26);
  p.add(2, T.BARK_D, [wrist, tips[1], [10.6, -5.6], tips[2], [8, -4.6]]); p.add(2, T.EARTH, [wrist, [1.6, -12.4], tips[0], [2.4, -9.6]], THIN);
  for (const q of tips) line(p, 3, fire.deep, [wrist, [lerp(wrist[0], q[0], 0.5) + 0.5, lerp(wrist[1], q[1], 0.5) - 0.7], q], 0.55, 0.12);
  shape(p, 4, fire.hide, hull(run([[-3.8, -7.4, 1.8], [-4, -11, 1.3], [...wrist, 0.9]], 4)), 0.2); shape(p, 5, fire.horn, [[-2.3, -14.4], [-2.6, -16.6], [-1.4, -14.9]], 0.12);
  for (const [x, y] of [[4.4, -7], [7.6, -5.2]]) p.add(3, T.ASH, oval(x, y, 0.5, 0.8, 7)); // Löcher alter Pfeile
  // Schwanz und Kopf
  p.group();
  body(p, 0, [[11.6, -1, 3.4], [8.6, 1.6, 2.9], [3, 3, 2.4], [-3.4, 3.2, 1.9], [-10, 4, 1.4], [-15.4, 3.4, 0.8], [-18.4, 1.4, 0.15]], fire, { spikes: 0.3, side: 1, ink: 0.24 });
  const [nx, ny] = head(p, -9.6, -1.5, 1.28, -1, 0.16, fire, { eye: null });
  carrion(p, -20.4, 5, 1); carrion(p, 14.6, 5.2, 1.15);
  p.group(); line(p, 0, T.BARK, [[18, 4.4], [22.6, 2.4]], 0.24); p.add(1, T.STONE_L, [[22.4, 2.2], [24, 1.8], [22.8, 2.8]]); shape(p, 1, T.STONE, oval(19.6, 5, 1.1, 0.6, 12), 0.14); p.add(3, T.GOLD_D, oval(19.6, 4.95, 0.35, 0.2, 8)); // was von Jägern blieb
  rubble(p, -15, 5.6, 5, 5, MAT.dark); plume(p, nx - 0.6, ny - 0.6, 6, -0.7);
}

// ---------------------------------------------------------------------------------------------- Kaltdrache
export function coldDrake(p) {
  const cold = { deep: T.ROCK_D, hide: T.STONE, lit: T.SNOW_S, dark: T.TOWER_M, horn: T.TOWER_M };
  soil(p, 0, 1.2, 27, 6, T.SNOW); soil(p, 8, 2, 16, 3.4, T.SNOW_S);
  // Felswand mit dem erbrochenen Tor
  p.group();
  const wall = [[-27, 1], [-25.4, -2], [-23, -6], [-20.6, -7.4], [-19, -12.4], [-15.4, -14.6], [-12.6, -19.4], [-8.6, -17.8], [-5, -21.6], [0, -18.6], [3.2, -15.6], [7, -14.2], [9.4, -10.4], [13.6, -8.6], [16, -4.6], [19.6, -2.8], [22, 1], [10, 0.4], [0, 1], [-14, 0.4]];
  shape(p, 0, T.ROCK_M, wall, 0.3); p.add(2, T.ROCK_D, [[-5, -21.6], [0, -18.6], [3.2, -15.6], [7, -14.2], [9.4, -10.4], [13.6, -8.6], [16, -4.6], [19.6, -2.8], [22, 1], [10, 0.4], [1, 0.8], [2.6, -8], [-1.6, -13]]);
  p.add(3, T.ROCK_L, [[-19, -12.4], [-15.4, -14.6], [-12.6, -19.4], [-11.4, -13.6], [-15, -9.4], [-20, -4], [-20.6, -7.4]]);
  for (const s of [[[-12.6, -19.4], [-8.6, -17.8], [-5, -21.6], [-1.6, -19.6], [-4.6, -18.6], [-7, -15.6], [-10.4, -16.6], [-13.8, -16]], [[3.2, -15.6], [7, -14.2], [7.6, -12.4], [4.6, -13.6]], [[-20.6, -7.4], [-19, -12.4], [-17.4, -13.3], [-18, -9.4]], [[9.4, -10.4], [13.6, -8.6], [14.4, -7.4], [10.6, -8.2]]]) p.add(4, T.SNOW, s);
  for (const c of [[[-16, -12], [-15, -7], [-16.4, -3]], [[4, -12], [5.4, -7], [4.6, -3]], [[9, -7], [10.4, -3.6], [9.8, -1]]]) line(p, 4, T.INK, c, 0.26, 0.06);
  p.group(); // Torrahmen: drei gestufte Kanten, wie Zwerge sie hauen
  for (const [i, [w, h, tone]] of [[5.6, 13, T.STONE], [4.6, 11.8, T.STONE_L], [3.8, 10.8, T.INK]].entries()) shape(p, i * 2, tone, [[-10 - w, 0.4], [-10 - w, -h * 0.7], [-10 - w * 0.55, -h], [-10 + w * 0.55, -h], [-10 + w, -h * 0.7], [-10 + w, 0.4]], 0.18);
  for (let i = 0; i < 5; i++) line(p, 6, T.HATCH, [[-15 + 0.1 * i, -1.4 - i * 1.7], [-14.4, -1.8 - i * 1.7]], 0.16); for (const x of [-12.4, -10, -7.6]) p.add(6, T.GOLD_D, [[x - 0.35, -11.9], [x, -12.5], [x + 0.35, -11.9], [x, -11.3]]);
  p.add(7, T.TOWER_M, [[-13.6, 0.2], [-12.2, -4], [-10, -2], [-8, -3.2], [-6.4, 0.2]]); // Schutt im Dunkel
  p.group(); shape(p, 0, T.BARK, [[-17.6, 1.4], [-20.8, -7.4], [-17.4, -9.2], [-14.6, 0.6]], 0.2); for (const f of [0.2, 0.55, 0.85]) line(p, 2, T.STONE, [[lerp(-17.6, -20.8, f), lerp(1.4, -7.4, f)], [lerp(-14.6, -17.4, f), lerp(0.6, -9.2, f)]], 0.5); line(p, 3, T.INK, [[-19.4, -7.6], [-17.6, -3.6], [-17, 0.4]], 0.3, 0.08); // gesprengter Flügel
  p.group(); p.add(0, T.SHADOW, oval(5, 1.8, 19, 2.4, 20));
  // Ferne Beine, Leib, nahe Beine
  const leg = (x, y, k, tone) => { shape(p, 0, tone, hull(run([[x, y, 3.4 * k], [x - 1.5 * k, y + 2.6 * k, 2.4 * k], [x + 1 * k, y + 4.4 * k, 1.7 * k], [x + 0.8 * k, y + 5.8 * k, 1.5 * k]], 4)), 0.22); claw(p, 2, x + 0.8 * k, y + 6.2 * k, 0.9 * k, 1, cold); };
  p.group(); leg(-3.4, -2.4, 0.62, cold.deep); leg(9, -3, 0.62, cold.deep);
  p.group();
  body(p, 0, [[-25, 1.4, 0.15], [-22.6, 3.6, 0.9], [-17.6, 4.4, 1.8], [-12, 2.6, 3], [-7, -0.2, 4.5], [-1, -2.6, 6.4], [5, -3.2, 6.6], [10, -4.4, 5], [13.6, -7, 3.9], [16.8, -8, 3.3], [19, -7, 2.9]], cold, { spikes: 0.26 });
  p.group(); leg(-4.4, -0.6, 0.8, cold.hide); p.group(); leg(7.4, -1.2, 0.8, cold.hide);
  const [nx, ny] = head(p, 19, -6.6, 1.35, 1, 0.42, cold, { open: 1, eye: T.WATER_L });
  p.group(); for (let i = 0; i < 6; i++) p.add(0, i % 2 ? T.SNOW_S : T.MIST, oval(nx - 0.6 + i * 0.5, ny + 1.8 + i * 0.75, 0.9 + i * 0.5, 0.5 + i * 0.16, 10), BREATH); // Eishauch
  for (const [x, y, r] of [[-3, 5, 2.4], [14, 4.8, 3], [21, 3.6, 1.8]]) { p.group(); shape(p, 0, T.ROCK_M, chaikin([[x - r, y], [x - r * 0.6, y - r * 0.7], [x + r * 0.3, y - r * 0.8], [x + r, y]], 1), 0.16); p.add(2, T.SNOW, chaikin([[x - r * 0.8, y - r * 0.3], [x - r * 0.5, y - r * 0.7], [x + r * 0.3, y - r * 0.8], [x + r * 0.7, y - r * 0.35], [x, y - r * 0.4]], 1)); }
  p.group(); shape(p, 0, T.STONE, [[3.4, 5.4], [3.2, 3.6], [4.6, 3], [5.6, 3.8], [5.6, 5.4]], 0.14); p.add(2, T.INK, [[3.8, 4.4], [5.4, 4.3], [5.4, 4.7], [3.8, 4.8]]); line(p, 0, T.BARK, [[6.4, 5.8], [10, 4.4]], 0.24); shape(p, 1, T.STONE_L, [[9.4, 3.4], [11.4, 3.6], [11, 5.4], [9.8, 5]], 0.12); // Zwergenhelm und Axt
}

// ---------------------------------------------------------------------------------------------- Scathas Gebein
export function scathaBones(p) {
  soil(p, 0, 0.8, 27, 5.4, T.MOSS); soil(p, 2, 1, 21, 3.2, T.EARTH);
  const spine = run([[-15, -5.6, 1.7], [-10.4, -7.6, 1.9], [-4, -9, 2.2], [3, -8.6, 2.2], [9, -6.2, 1.9], [13.6, -2.8, 1.5], [17.8, -0.4, 1.1], [22.4, 0.8, 0.6], [25.4, 0.6, 0.2]], 5);
  const rib = (i, d, tone, l) => { // Rippenpaar: d = -1 hinten, 1 vorn
    const [x, y, w] = spine[i], reach = Math.sin(Math.PI * Math.min(1, (i + 2) / 27)) * 4.4, x1 = x + d * 0.5;
    if (y + reach < -2.4) line(p, l, T.INK, chaikin([[x, y], [x1 + d * reach * 0.62 - 0.5, y + 2.4], [x1 + d * reach * 0.5, lerp(y, 1.6, 0.72)], [x1 + d * 0.3, 1.2 + d * 0.9]], 2, false), w * 0.44, 0.34);
    line(p, l + 1, tone, chaikin([[x, y], [x1 + d * reach * 0.62 - 0.5, y + 2.4], [x1 + d * reach * 0.5, lerp(y, 1.6, 0.72)], [x1 + d * 0.3, 1.2 + d * 0.9]], 2, false), w * 0.3, 0.16);
  };
  p.group(); p.add(0, T.SHADOW, oval(1, 1, 19, 2.2, 18), SOOT);
  p.group(); for (let i = 5; i < 27; i += 2) rib(i, -1, T.STONE, 0);
  tufts(p, 0, 0.4, 13, 1.4, T.HILL_D);
  // Zwei Reiter der Éothéod-Nachfahren geben das Maß
  p.group();
  for (let i = 1; i < spine.length - 1; i++) { // Wirbel mit Dornfortsatz
    const [x, y, w] = spine[i], [nx, ny] = normal(spine, i), s = ny < 0 ? 1 : -1;
    if (i % 2) shape(p, 0, T.STONE_L, [[x + nx * s * w * 0.3 - 0.3, y + ny * s * w * 0.3], [x + nx * s * w * 1.5 + 0.4, y + ny * s * w * 1.5], [x + nx * s * w * 0.3 + 0.45, y + ny * s * w * 0.3]], 0.12);
    shape(p, 1, i % 3 ? T.WHITE_D : T.STONE_L, oval(x, y, w * 0.42, w * 0.4, 9), 0.14); p.add(3, T.STONE, oval(x + w * 0.1, y + w * 0.12, w * 0.24, w * 0.18, 7));
  }
  p.group(); for (let i = 4; i < 28; i += 2) rib(i, 1, i % 4 ? T.WHITE_D : T.WHITE, 0);
  // Schädel, auf die Seite gesunken
  p.group();
  const at = (pts) => pts.map(([a, b]) => [-16.6 - a * 1.35, -1.4 + b * 1.35]);
  for (const c of [[[-0.6, -2.4, 0.9], [-3, -4.6, 0.7], [-5.2, -4.8, 0.1]], [[-1.2, -1.6, 0.7], [-3.4, -2.4, 0.5], [-5, -1.8, 0.1]]]) shape(p, 0, T.STONE, at(hull(run(c, 4))), 0.16);
  shape(p, 2, T.STONE_L, at(chaikin([[-1, 1], [1.6, 1.5], [4.8, 1.6], [6.6, 1.2], [6.4, 2], [4, 2.5], [0.8, 2.4], [-1.2, 1.8]], 1)), 0.18);
  shape(p, 4, T.WHITE, at(chaikin([[-1.8, 0.8], [-2, -1], [-1, -2.5], [0.6, -2.7], [2, -1.8], [4, -1.2], [5.8, -1.1], [6.8, -0.2], [6.6, 0.9], [4.2, 1], [1.8, 0.9], [0.4, 1.4]], 1)), 0.22);
  p.add(6, T.WHITE_D, at(chaikin([[-1.7, 0.6], [0.4, 0.4], [2.2, 0.2], [4.4, 0.4], [6.6, 0.5], [6.5, 0.9], [4.2, 1], [1.8, 0.9], [0.4, 1.4]], 1)));
  p.add(7, T.INK, at(chaikin([[0, -1.2], [1, -1.5], [1.7, -0.8], [1.1, -0.1], [0.2, -0.3]], 1))); p.add(7, T.INK, at(oval(5.7, -0.4, 0.45, 0.28, 8))); p.add(7, T.STONE, at(chaikin([[-1.2, -0.6], [-0.6, -1], [-0.5, 0.2], [-1.1, 0.2]], 1)));
  for (let i = 0; i < 9; i++) { p.add(8, T.STONE_L, at([[1.8 + i * 0.52, 0.85], [2 + i * 0.52, 1.5 + (i % 3 ? 0 : 0.5)], [2.2 + i * 0.52, 0.85]])); }
  line(p, 8, T.HATCH, at([[2.2, -1.5], [3, -0.6], [2.6, 0.3]]), 0.2, 0.05); p.add(8, T.MOSS, at(chaikin([[-1.6, -1.6], [-0.6, -2.5], [0.8, -2.5], [0.2, -2], [-0.8, -1.4]], 1)));
  // Frams Lanze steckt noch zwischen den Rippen, ein Tuchrest am Schaft
  p.group(); line(p, 0, T.INK, [[-1.6, -0.4], [5.2, -17.4]], 0.6, 0.46); line(p, 1, T.BARK, [[-1.6, -0.4], [5.2, -17.4]], 0.36, 0.28); p.add(2, T.LEAF_D, chaikin([[4.6, -16], [7, -15.4], [8.8, -16.2], [8, -14.6], [9, -13.4], [6.4, -13.6], [4, -14]], 1));
  for (const [x, y] of [[3.4, -9.9], [-9.2, -9.6]]) { p.group(); p.add(0, T.INK, chaikin([[x - 1.1, y - 0.2], [x - 0.3, y - 1], [x + 0.5, y - 1.5], [x + 1.1, y - 1.1], [x + 0.5, y - 0.6], [x + 0.2, y], [x - 0.6, y + 0.1]], 1)); } // Raben
  tufts(p, 0, 2.2, 22, 1.8, T.HILL_D); tufts(p, -4, 3.4, 18, 1, T.MOSS); rubble(p, 17, 3.4, 4, 4, MAT.grey);
}
