/** Schritt 6: Spuren bei Gundabad und die Alte Furt mit den Resten ihrer Brücke. Licht von links. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape, tufts } from "../../hires_kit.js";
import { limb } from "./gestalten.js";
import { dryWall } from "./verborgen.js";

// ---------------------------------------------------------------------------------------------- Spuren bei Gundabad
/** Abdruck einer Wolfspfote. a: Laufrichtung, s: Größe, unten im Abdruck liegt Schatten. */
function paw(p, x, y, a, s, f) {
  const c = Math.cos(a), d = Math.sin(a), at = (u, v) => [x + (u * c - v * d) * s, y + (u * d + v * c) * s * 0.72];
  const dot = (u, v, r, q) => oval(0, 0, r, q, 8).map(([m, n]) => at(u + m, v + n));
  p.add(0, T.ASH, dot(-0.16, 0, 0.36, 0.42), f);
  for (const [u, v] of [[0.28, -0.42], [0.5, -0.16], [0.5, 0.16], [0.28, 0.42]]) p.add(0, T.ASH, dot(u, v, 0.2, 0.14), f);
}

/** Schneefeld am Hangfuß: Fährte eines Rudels, Stiefelspuren, zertretener Schnee und ein zerbrochener Speer. */
export function packTracks(p) {
  const rim = fx({ a: 0.4, feather: 0.9 }), edge = fx({ feather: 0.35 }), dent = fx({ a: 0.7, feather: 0.3 }), pit = fx({ a: 0.78 });
  // ausgefranster Rand: Zungen hangabwärts, Lücken, in denen das Gras steht
  const rough = (ring, j) => chaikin(ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return [[x, y], [lerp(x, a, 0.5) + (p.rng() - 0.5) * j, lerp(y, b, 0.5) + (p.rng() - 0.5) * j * 0.6]]; }), 1);
  const field = rough([[-12.4, -8.6], [-10.2, -8.0], [-8.2, -8.4], [-6.2, -7.2], [-3.4, -7.4], [-1.6, -6.0], [1.2, -6.2], [3.0, -5.0], [5.6, -5.2], [6.4, -4.1], [9.2, -3.9], [8.4, -2.9], [10.4, -1.9], [8.0, -1.3], [8.8, -0.2], [6.2, 0.1], [7.6, 1.4], [4.6, 1.1], [4.0, 2.2], [1.8, 1.5], [0.6, 2.9], [-1.6, 1.9], [-3.4, 3.1], [-4.8, 1.9], [-7.2, 2.4], [-7.0, 0.9], [-9.6, 0.4], [-8.4, -1.0], [-10.8, -2.0], [-9.8, -3.8], [-12.0, -5.0]], 0.9);
  p.group();
  p.add(0, T.EARTH, field.map(([x, y]) => [x * 1.04, y * 1.06 + 0.2]), rim); // nasser Boden am tauenden Rand
  p.add(1, T.SNOW_S, field.map(([x, y]) => [x + 0.08, y + 0.24]), edge);
  // zur Wiese hin wird die Decke dünn: dort bleibt der blaue Ton, das helle Weiß liegt am Hang
  const thick = field.map(([x, y]) => [x < -4 ? x : -4 + (x + 4) * 0.8, y > 0 ? y * 0.72 : lerp(y, -2.4, 0.12)]);
  p.add(2, T.SNOW, thick, edge);
  for (const [x, y, a, b] of [[10.8, 0.4, 1.3, 0.24], [-8.6, 3.2, 1.5, 0.28]]) p.add(1, T.SNOW_S, blob(x, y, a, b, 11, p.rng, 0.3), edge);
  // Wehen: lange weiche Schatten quer zum Hang
  for (const w of [[[-9.4, -4.6], [-6.4, -5.4], [-3.0, -4.6], [0.6, -5.0], [-2.8, -4.1], [-6.2, -4.7]], [[-0.6, 1.9], [2.2, 0.8], [5.6, 1.0], [8.0, -0.6], [5.8, 1.5], [2.6, 1.4]], [[2.2, -4.4], [5.2, -4.5], [8.2, -3.2], [5.0, -3.9]], [[-8.6, 0.4], [-6.4, -0.3], [-4.2, 0.6], [-6.4, 0.3]]]) p.add(3, T.SNOW_S, chaikin(w, 2), dent);

  // Felsbrocken mit Schneehaube am Hang
  for (const [x, y, s] of [[-7.6, -5.0, 1.25], [-5.6, -5.5, 0.75], [6.9, -2.9, 0.85]]) {
    p.group();
    p.add(0, T.SNOW_S, oval(x + s * 0.7, y + 0.1, s * 1.5, s * 0.36, 12));
    shape(p, 1, T.ROCK_D, [[x - s, y], [x - s * 0.8, y - s * 0.9], [x - s * 0.1, y - s * 1.35], [x + s * 0.7, y - s * 0.95], [x + s * 1.05, y - 0.05], [x + s * 0.2, y + s * 0.2]], 0.16);
    p.add(3, T.ROCK_M, [[x - s, y], [x - s * 0.8, y - s * 0.9], [x - s * 0.1, y - s * 1.35], [x + s * 0.05, y - s * 0.5], [x - s * 0.2, y + s * 0.08]]);
    p.add(4, T.SNOW, chaikin([[x - s * 0.95, y - s * 0.78], [x - s * 0.5, y - s * 1.45], [x - s * 0.05, y - s * 1.62], [x + s * 0.5, y - s * 1.3], [x + s * 0.8, y - s * 0.95], [x + s * 0.3, y - s * 0.85], [x - s * 0.1, y - s * 1.0], [x - s * 0.5, y - s * 0.62]], 1));
  }

  // Fährten: das Rudel kommt vom Hang und zieht nach rechts unten, mit der Entfernung kleiner
  p.group();
  const trail = (pts, n, w, s0, s1) => {
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1)) * (pts.length - 1), k = Math.min(pts.length - 2, t | 0), [a, b] = [pts[k], pts[k + 1]], q = t - k, dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const e = (i % 2 ? 1 : -1) * w * lerp(0.6, 1, i / n);
      paw(p, lerp(a[0], b[0], q) - Math.sin(dir) * e, lerp(a[1], b[1], q) + Math.cos(dir) * e * 0.7, dir + (p.rng() - 0.5) * 0.25, lerp(s0, s1, i / n) * (0.9 + p.rng() * 0.16), pit);
    }
  };
  trail([[-5.0, -4.2], [-2.6, -3.2], [0.8, -2.6], [4.6, -1.0], [8.4, -0.9]], 9, 0.42, 0.78, 1.25);
  trail([[-8.2, -2.4], [-5.2, -1.6], [-2.4, 0.4], [0.2, 1.9]], 7, 0.44, 0.9, 1.3);
  trail([[-1.6, -5.4], [1.6, -4.4], [3.4, -2.9]], 5, 0.34, 0.6, 0.85);
  // Stiefel, schwer und mit schleifender Ferse, enden an der Kampfstelle
  for (let i = 0; i < 6; i++) { const x = lerp(7.0, 2.4, i / 5), y = lerp(-4.0, -0.4, i / 5) + (i % 2 ? 0.3 : -0.3); p.add(0, T.ASH, limb([[x + 0.42, y - 0.3, 0.2], [x, y, 0.34], [x - 0.3, y + 0.22, 0.28]].map(([a, b, w]) => [a, b, w * 0.8])), pit); }
  // zertretener Schnee
  p.add(0, T.SNOW_S, chaikin(blob(0.9, -0.5, 2.5, 0.95, 13, p.rng, 0.26), 1));
  for (let i = 0; i < 11; i++) { const x = 0.9 + (p.rng() - 0.5) * 3.8, y = -0.5 + (p.rng() - 0.5) * 1.2; p.add(1, i % 3 ? T.ROCK_M : T.EARTH, blob(x, y, 0.28 + p.rng() * 0.25, 0.13, 6, p.rng, 0.3)); }

  // Speer: der Schaft steckt schräg im Schnee, das Ende mit der Klinge liegt abgebrochen davor
  p.group();
  line(p, 0, T.SNOW_S, [[1.4, -0.7], [4.6, -0.1]], 0.36, 0.16);
  shape(p, 1, T.BARK, limb([[1.3, -0.6, 0.34], [0.35, -2.5, 0.32], [-0.35, -3.9, 0.3]]), 0.14);
  line(p, 3, T.BARK_L, [[1.14, -0.8], [0.22, -2.5], [-0.44, -3.8]], 0.11);
  for (const [x, y] of [[-0.75, -4.5], [-0.42, -4.75], [-0.1, -4.25]]) shape(p, 3, T.BARK_L, [[-0.5, -3.8], [x, y], [-0.2, -3.9]], 0.07); // Splitter
  p.add(4, T.SNOW, chaikin([[0.6, -0.5], [1.1, -0.98], [1.7, -0.85], [2.2, -0.4], [1.3, -0.24]], 1));
  p.group();
  p.add(0, T.SNOW_S, limb([[-5.2, 1.0, 0.4], [-2.2, 1.35, 0.42], [-0.3, 1.6, 0.6]]));
  shape(p, 1, T.BARK, limb([[-5.2, 0.7, 0.28], [-2.4, 1.05, 0.3]]), 0.13);
  line(p, 3, T.BARK_L, [[-5.1, 0.62], [-2.4, 0.96]], 0.1);
  for (const [x, y] of [[-5.8, 0.5], [-5.7, 0.82]]) shape(p, 2, T.BARK_L, [[-5.15, 0.58], [x, y], [-5.15, 0.84]], 0.07);
  shape(p, 3, T.BARK_D, [[-2.8, 0.8], [-2.1, 0.88], [-2.15, 1.28], [-2.8, 1.2]], 0.09); // Wicklung
  shape(p, 3, T.ROCK_D, [[-2.1, 0.92], [-1.3, 0.66], [0.4, 1.42], [-1.4, 1.5], [-2.15, 1.24]], 0.13);
  p.add(5, T.STONE_L, [[-2.05, 0.98], [-1.3, 0.74], [0.25, 1.38], [-1.3, 1.1]]);
  // Halme, die durch den Schnee stechen
  tufts(p, 6.6, 1.3, 2.6, 0.7, T.THATCH_D); tufts(p, -6.6, 1.0, 2.2, 0.8, T.THATCH_D);
}

// ---------------------------------------------------------------------------------------------- Alte Furt
/** Mitte des Anduin auf Höhe y, aus den Kartendaten gemessen. */
const mid = (y) => -0.1 - y * 0.34;

/** Zwei oder mehr Keilsteine eines Bogens um (x, y), von Winkel a0 bis a1 in Grad. */
function voussoirs(p, x, y, r, d, a0, a1, n) {
  for (let i = 0; i < n; i++) {
    const q = [0.04, 0.96].map((f) => (lerp(a0, a1, (i + f) / n) * Math.PI) / 180), at = (a, k) => [x + Math.cos(a) * k, y - Math.sin(a) * k];
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, [at(q[0], r), at(q[1], r), at(q[1], r + d), at(q[0], r + d)], 0.12);
  }
}

/** Flache Stelle im Anduin am Waldweg. Stromauf stehen Widerlager und Pfeilerstumpf der verschwundenen Brücke. */
export function brokenBridgeFord(p) {
  const wet = fx({ a: 0.62 }), worn = fx({ a: 0.72 }), under = fx({ a: 0.55 });
  p.flat(() => { // alles bis zu den Radspuren liegt am Boden
  // ausgefahrene Ufer, der Weg wird zum Wasser hin breit
  p.group();
  p.add(0, T.SAND_D, chaikin([[-7.6, -0.5], [-4.4, -1.1], [-2.0, -1.9], [-0.6, -1.7], [-1.4, 2.3], [-3.0, 2.0], [-4.8, 0.9], [-7.4, 0.4]], 2), worn);
  p.add(0, T.SAND_D, chaikin([[7.8, 0.4], [4.6, -0.7], [2.8, -1.7], [1.2, -1.6], [0.6, 2.0], [2.2, 2.1], [4.4, 1.2], [7.8, 1.2]], 2), worn);
  // flaches Wasser über Kies
  p.group();
  const L = [], R = [];
  for (const [y, w] of [[-3.0, 1.5], [-1.9, 2.0], [-0.8, 2.7], [0.4, 2.9], [1.5, 2.4], [2.6, 1.6]]) { L.push([mid(y) - w, y]); R.push([mid(y) + w, y]); }
  p.add(0, T.WATER_L, chaikin([...L, ...R.reverse()], 2), wet);
  for (let i = 0; i < 26; i++) { const y = -1.5 + p.rng() * 3.4, x = mid(y) + (p.rng() - 0.5) * 5.4; p.add(1, i % 3 ? T.SAND_D : T.ROCK_M, blob(x, y, 0.16 + p.rng() * 0.24, 0.12, 6, p.rng, 0.2), under); }
  // Trittsteine: unregelmäßig, abgetreten, manche nur halb über Wasser
  const slabs = [[-3.5, 0.1, 0.8, 0.34], [-2.2, -0.12, 0.62, 0.3], [-1.35, 0.42, 0.78, 0.32], [0.1, 0.02, 0.7, 0.3], [0.85, 0.62, 0.55, 0.24], [1.75, 0.2, 0.86, 0.36], [3.3, 0.5, 0.66, 0.28]];
  for (const [x, y, a, b] of slabs) {
    const ring = blob(x, y, a, b, 8, p.rng, 0.16);
    shape(p, 2, T.STONE, ring, 0.12);
    p.add(4, T.STONE_L, ring.map(([m, n]) => [lerp(x - 0.08, m, 0.72), lerp(y - 0.08, n, 0.62)]));
    if (Math.abs(x) < 3) line(p, 4, T.FOAM, [[x + a * 0.9, y + b * 0.5], [x, y + b + 0.12], [x - a - 0.35, y + b + 0.35]], 0.16, 0.05);
  }
  // Strömung über der Schwelle
  for (const [x, y, l] of [[0.9, -1.35, 0.8], [-0.4, 1.35, 1.1], [0.3, 1.9, 0.7], [-1.7, 1.2, 0.6], [1.5, 1.2, 0.8], [1.3, -2.1, 0.6]]) line(p, 4, T.FOAM, [[x + l, y - 0.15], [x, y + 0.06], [x - l, y + 0.02]], 0.05, 0.15);
  // Radspuren am Ufer
  for (const l of [[[-7.4, -0.3], [-5.4, -0.4], [-3.8, -0.8]], [[-7.2, 0.2], [-5.2, 0.35], [-3.6, 0.9]], [[7.6, 0.6], [5.4, 0.1], [3.8, -0.4]], [[7.4, 1.0], [5.2, 0.8], [3.4, 1.3]]]) line(p, 1, T.HATCH, l, 0.18, 0.1);
  });

  // Brücke: Westliches Widerlager mit dem Ansatz des ersten Bogens
  dryWall(p, [-7.4, -2.0], [-2.3, -2.3], [0.5, 1.3, 2.0, 2.7, 2.9, 2.8]);
  p.group();
  shape(p, 0, T.STONE, [[-2.6, -5.1], [-2.6, -3.2], [-2.2, -3.7], [-1.6, -4.35], [-1.0, -4.75], [-1.2, -5.2], [-1.7, -5.1], [-2.0, -5.45]], 0.14);
  p.group();
  voussoirs(p, 0.3, -2.3, 2.3, 0.62, 178, 118, 4);
  p.add(3, T.ROCK_D, [[-2.25, -2.3], [-2.0, -2.35], [-1.85, -3.1], [-1.5, -3.8], [-1.7, -3.85], [-2.1, -3.2]]);
  p.group(); // Moos und Gras auf der alten Fahrbahn
  for (const [x, y, a, t] of [[-5.8, -3.75, 0.9, -0.75], [-4.2, -4.7, 1.0, -0.4], [-2.5, -5.2, 0.7, 0]]) p.add(0, T.MOSS, [[x - a, y - a * t], [x, y - 0.18], [x + a, y + a * t], [x + a * 0.7, y + a * t * 0.7 + 0.5], [x + a * 0.35, y + 0.22], [x + a * 0.1, y + 0.62], [x - a * 0.3, y + 0.25], [x - a * 0.6, y - a * t * 0.6 + 0.55]]);
  p.add(0, T.MOSS, [[-3.4, -4.7], [-3.1, -4.75], [-3.0, -3.5], [-3.25, -2.9]]);
  tufts(p, -4.4, -4.5, 2.2, 0.5, T.MOSS);

  // Pfeilerstumpf im Wasser, schief gespült
  p.group();
  p.add(0, T.SHADOW, oval(1.9, -2.3, 1.5, 0.4, 12));
  shape(p, 1, T.STONE, [[0.2, -2.35], [0.42, -4.2], [0.8, -4.45], [1.15, -4.15], [1.55, -4.3], [1.85, -2.35], [1.0, -2.05]], 0.16);
  p.add(3, T.ROCK_D, [[1.05, -4.2], [1.55, -4.3], [1.85, -2.35], [1.0, -2.05], [1.1, -3.1]]);
  p.add(4, T.STONE_L, [[0.42, -4.2], [0.8, -4.45], [0.86, -3.4], [0.36, -3.3]]);
  for (const y of [-2.95, -3.6]) line(p, 5, T.HATCH, [[0.3, y], [1.0, y + 0.14], [1.7, y - 0.02]], 0.12);
  line(p, 6, T.FOAM, [[2.3, -2.5], [1.6, -2.1], [0.6, -1.98], [-0.4, -1.75]], 0.24, 0.07);
  line(p, 6, T.FOAM, [[0.1, -2.5], [0.3, -2.15], [0.0, -1.7]], 0.14, 0.05);

  // östliches Widerlager, zum Fluss hin eingestürzt
  dryWall(p, [3.9, -2.1], [7.9, -1.7], [0.9, 1.9, 2.2, 1.5, 0.7, 0.3]);
  p.group();
  for (const [x, y, a, b, t] of [[3.4, -1.75, 0.62, 0.42, 0.3], [2.7, -1.35, 0.5, 0.34, -0.4], [4.3, -1.35, 0.42, 0.28, 0.1], [-1.2, -1.55, 0.46, 0.3, 0.2], [2.95, -2.35, 0.42, 0.3, 0.6]]) { // Quader aus dem Bogen
    const c = Math.cos(t), d = Math.sin(t), at = (u, v) => [x + u * c - v * d, y + (u * d + v * c) * 0.8];
    shape(p, 0, T.STONE, [at(-a, b), at(-a, -b), at(a, -b), at(a, b)], 0.13);
    p.add(2, T.STONE_L, [at(-a, -b), at(a, -b), at(a * 0.7, -b * 0.35), at(-a * 0.8, -b * 0.3)]);
  }
  p.group();
  p.add(0, T.MOSS, [[4.4, -3.75], [5.2, -4.1], [6.0, -3.9], [6.4, -3.4], [5.9, -3.45], [5.6, -3.0], [5.2, -3.6], [4.8, -3.2]]);
  tufts(p, 6.6, -2.2, 2.0, 0.7, T.MOSS); tufts(p, -6.6, -1.6, 2.0, 0.4, T.MOSS);

  // Pfähle zeigen, wo der Grund trägt
  for (const [x, y, h, t] of [[-3.9, 1.5, 2.5, -0.22], [3.7, 2.0, 2.8, 0.28]]) {
    p.group();
    p.add(0, T.SHADOW, [[x - 0.1, y], [x + 0.2, y - 0.1], [x + 1.7, y + 0.35], [x + 1.4, y + 0.45]]);
    shape(p, 0, T.BARK, limb([[x, y, 0.36], [x + t, y - h, 0.28]]), 0.13);
    line(p, 2, T.BARK_L, [[x - 0.08, y - 0.1], [x + t - 0.06, y - h + 0.1]], 0.1);
  }
}
