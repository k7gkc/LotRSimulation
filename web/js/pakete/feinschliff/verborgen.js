/** Verborgene Tür (neue Fassung) und Schritt 5: Netzbündel, Gartenwall, weiße Steine. Licht von links. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, offset, oval, shape, tufts } from "../../hires_kit.js";
import { limb } from "./gestalten.js";

// ---------------------------------------------------------------------------------------------- Verborgene Tür
/**
 * Westflanke des Erebor: ein gebrochener Grat, der rechts hinter dem Vorberg verschwindet.
 * Gesteinstöne, Falten und auslaufender Fuß wie bei buildErebor in hires_art.js.
 */
export function secretDoor(p) {
  const foot = fx({ foot: { y: 1.3, len: 3.4 } }), far = fx({ foot: { y: -1.6, len: 4 } });
  const rock = (l, tone, ring, f, ink = 0) => { if (ink) p.add(l, T.INK, offset(ring, ink), f); p.add(l + 1, tone, ring, f); };
  // hinterer Grat, steigt zum Sattel am Vorberg an
  p.group();
  rock(0, T.ROCK_L, [[-6.8, -1.2], [-5.0, -5.6], [-3.4, -7.2], [-2.5, -9.6], [-0.9, -11.3], [0.3, -10.6], [1.5, -11.9], [2.9, -12.5], [4.1, -11.0], [5.6, -10.7], [7.0, -9.1], [8.9, -8.3], [10.2, -6.2], [10.6, -1.2]], far, 0.25);
  p.add(2, T.ROCK_M, [[-0.9, -11.3], [0.3, -10.6], [0.9, -8.6], [0.2, -6.4], [1.0, -4.2], [-0.8, -5.2], [-0.4, -8.4]], far);
  p.add(2, T.ROCK_M, [[2.9, -12.5], [4.1, -11.0], [5.6, -10.7], [7.0, -9.1], [8.9, -8.3], [10.2, -6.2], [10.6, -1.2], [4.2, -1.2], [4.6, -4.8], [3.5, -7.4], [3.9, -9.6]], far);
  for (const l of [[[2.2, -10.9], [2.0, -8.8], [2.4, -7.4]], [[5.7, -9.6], [6.1, -7.2], [5.9, -5.6]], [[7.6, -7.9], [8.0, -5.8]]]) line(p, 3, T.HATCH, l, 0.3, 0.14, far);

  // vordere Rippen: links eine niedrige, in der Mitte die Wand mit der Tür, rechts eine im Schatten
  p.group();
  const face = [[-10.8, 1.2], [-9.7, -0.9], [-8.7, -1.5], [-8.0, -3.5], [-6.9, -4.2], [-6.2, -6.3], [-5.1, -7.0], [-4.3, -8.5], [-3.1, -8.1], [-1.9, -9.0], [-0.4, -8.2], [0.6, -8.7], [1.9, -7.4], [2.5, -5.6], [3.7, -4.7], [4.6, -2.4], [6.2, -1.2], [7.0, 1.2]];
  rock(0, T.ROCK_L, face, foot, 0.2);
  p.add(2, T.ROCK_M, [[-6.2, -6.3], [-5.1, -7.0], [-4.9, -5.0], [-5.5, -3.4], [-4.7, -1.4], [-5.2, 1.2], [-7.4, 1.2], [-6.6, -1.6], [-7.0, -3.4]], foot);
  p.add(2, T.ROCK_M, [[0.6, -8.7], [1.9, -7.4], [2.5, -5.6], [3.7, -4.7], [4.6, -2.4], [6.2, -1.2], [7.0, 1.2], [1.8, 1.2], [2.3, -1.6], [1.3, -3.6], [1.7, -5.6], [0.9, -7.0]], foot);
  p.add(3, T.ROCK_D, [[1.3, -7.7], [1.9, -7.4], [2.5, -5.6], [2.2, -3.4], [3.0, -1.2], [2.3, -1.6], [1.7, -3.6], [2.0, -5.6]], foot);
  for (const l of [[[-8.4, -2.6], [-8.9, -0.8]], [[-4.0, -7.8], [-3.8, -5.6], [-4.2, -3.9]], [[-3.6, -2.2], [-3.2, -0.6]], [[-0.6, -2.3], [-0.2, -0.3]], [[3.4, -3.8], [4.0, -1.6]]]) line(p, 4, T.HATCH, l, 0.26, 0.1, foot);
  // glatte Platte, leicht zurückgesetzt: nur Haarfugen verraten die Tür
  p.group();
  p.add(0, T.HATCH, [[-3.3, -3.0], [-3.2, -6.7], [-2.95, -7.0], [-2.9, -3.0]]);
  line(p, 1, T.HATCH, [[-2.25, -3.05], [-2.25, -5.95], [-0.75, -6.0], [-0.7, -3.05]], 0.1, 0.07);
  p.add(2, T.INK, oval(-1.0, -4.5, 0.07, 0.1, 6));
  // schmaler Sims, zum Vorberg hin ausgebrochen
  p.group();
  shape(p, 0, T.ROCK_L, [[-5.6, -2.55], [-4.4, -3.05], [-1.2, -3.0], [1.0, -3.15], [2.1, -2.75], [1.1, -2.6], [-0.4, -2.35], [-2.8, -2.5], [-4.2, -2.2]], 0.13);
  p.add(2, T.ROCK_D, [[-4.2, -2.2], [-2.8, -2.5], [-0.4, -2.35], [1.1, -2.6], [2.1, -2.75], [1.0, -2.1], [-0.6, -1.8], [-2.6, -2.05], [-4.0, -1.75]]);

  // Trümmer am Fuß, die linke Seite bleibt für die Drossel frei
  p.group();
  for (const [x, y, r] of [[-1.9, 0.9, 0.7], [-0.6, 0.35, 0.95], [0.9, 0.95, 0.75], [1.9, 0.3, 1.15], [3.4, 0.9, 0.85], [4.5, 0.4, 0.6], [-2.9, 0.5, 0.45], [2.7, 1.35, 0.4]]) {
    const n = 6, a0 = p.rng(), ring = Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2, q = 0.78 + p.rng() * 0.34; return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q * 0.68]; });
    shape(p, 0, T.ROCK_M, ring, 0.15);
    p.add(2, T.ROCK_L, ring.map(([a, b]) => [lerp(x - r * 0.2, a, 0.6), lerp(y - r * 0.2, b, 0.55)]));
  }
}

// ---------------------------------------------------------------------------------------------- Eingesponnene Beute
/** Toter Baum mit krummen Ästen. s: Seite, zu der die Äste greifen */
function deadTree(p, x, y, h, s, boughs) {
  p.group();
  p.add(0, T.SHADOW, oval(x + 1.3, y + 0.1, 2.5, 0.5, 12));
  const trunk = [[x, y, 1.5], [x - 0.15 * s, y - h * 0.3, 0.95], [x + 0.3 * s, y - h * 0.62, 0.75], [x - 0.2 * s, y - h, 0.18]];
  const arms = boughs.map((b) => b.map(([a, c, w]) => [x + a * s, y - c, w]));
  for (const q of [trunk, ...arms]) shape(p, 0, T.BARK, limb(q), 0.2);
  for (const [a, b] of [[-1.5, 0.2], [1.6, 0.3]]) shape(p, 0, T.BARK, [[x - 0.5, y - 1.0], [x + 0.5, y - 1.0], [x + a, y + b], [x + a * 0.5, y + b]], 0.2);
  p.add(2, T.BARK_D, limb(trunk.map(([a, b, w]) => [a + w * 0.24, b, w * 0.5])));
  line(p, 3, T.BARK_L, trunk.slice(0, 3).map(([a, b, w]) => [a - w * 0.34, b - 0.2]), 0.2, 0.1);
}

/** Eine Gestalt im Netz: Kopf, Schultern, geschnürte Arme und Füße zeichnen sich unter den Fäden ab. */
export function silkBundle(p) {
  deadTree(p, -7.0, 0, 13.2, 1, [[[0.2, 8.2, 0.8], [2.4, 10.0, 0.55], [5.4, 10.4, 0.34], [8.2, 11.5, 0.1]], [[0, 5.0, 0.5], [-1.6, 6.6, 0.3], [-1.8, 8.4, 0.1]], [[2.6, 10.0, 0.4], [3.4, 11.9, 0.1]]]);
  deadTree(p, 6.8, 0.4, 11.6, -1, [[[0.2, 7.4, 0.75], [2.4, 9.5, 0.5], [5.2, 9.8, 0.28], [6.8, 9.1, 0.1]], [[0.1, 4.6, 0.45], [-1.5, 6.0, 0.25], [-1.4, 7.8, 0.1]]]);
  // Fäden, straff und durchhängend; hinter der Gestalt
  p.group();
  const sag = (a, b, d) => { const o = []; for (let i = 0; i <= 8; i++) { const t = i / 8; o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(Math.PI * t) * d]); } return o; };
  const thread = (a, b, d, w = 0.13, tone = T.WHITE_D) => line(p, 0, tone, sag(a, b, d), w);
  const rays = [[-6.9, -9.2], [-3.6, -10.3], [0.4, -10.8], [3.6, -9.9], [6.4, -8.0], [6.7, -3.4], [-6.9, -3.6]], hub = [0.0, -6.2];
  for (const r of rays) thread(r, hub, 0.25);
  for (const k of [0.42, 0.62, 0.82]) for (let i = 0; i < rays.length - 1; i++) if (i !== 5) thread([lerp(hub[0], rays[i][0], k), lerp(hub[1], rays[i][1], k)], [lerp(hub[0], rays[i + 1][0], k), lerp(hub[1], rays[i + 1][1], k)], 0.45, 0.1);
  thread([-6.8, -1.6], [-0.6, -2.4], 0.7); thread([6.6, -1.4], [0.5, -2.2], 0.6);

  // kleineres Bündel weiter hinten am linken Ast
  p.group();
  line(p, 0, T.WHITE, [[-3.7, -10.2], [-3.75, -7.6]], 0.16);
  shape(p, 0, T.WHITE_D, chaikin([[-3.75, -7.8], [-3.1, -7.0], [-3.0, -5.6], [-3.5, -4.2], [-3.9, -4.0], [-4.4, -5.4], [-4.4, -6.9]], 1), 0.15);
  p.add(2, T.STONE, chaikin([[-3.6, -7.5], [-3.1, -7.0], [-3.0, -5.6], [-3.5, -4.2], [-3.7, -4.3], [-3.5, -5.8]], 1));
  for (const y of [-6.7, -5.9, -5.1]) line(p, 3, T.HATCH, [[-4.35, y], [-3.7, y + 0.35], [-3.05, y + 0.05]], 0.1);

  // die Gestalt: hängt schlaff und schief in den Fäden, Knie eingeknickt, ein Arm ist frei geblieben
  p.group();
  const K = 0.74, C = Math.cos(0.13), S = Math.sin(0.13), at = (pts) => pts.map(([a, b]) => [0.1 + (a * C - b * S) * K, -9.3 + (a * S + b * C) * K]);
  for (const [a, b] of [[[1.4, -10.4], [0.35, -8.3]], [[-1.0, -10.7], [-0.7, -8.0]], [[3.0, -10.1], [1.4, -7.8]]]) line(p, 0, T.WHITE, [a, b], 0.16);
  // freier Arm mit Ärmel und Hand
  shape(p, 0, T.ROOF_RD, at(limb([[-1.2, 2.2, 0.9], [-2.1, 3.7, 0.75], [-2.0, 5.2, 0.55]])), 0.14);
  shape(p, 0, T.SAND_D, at([[-2.25, 5.2], [-1.75, 5.2], [-1.75, 6.0], [-2.0, 6.35], [-2.3, 5.9]]), 0.12);
  const body = chaikin([[-0.6, 1.5], [-1.5, 1.9], [-1.75, 3.0], [-1.55, 4.3], [-1.2, 5.2], [-1.5, 6.3], [-1.3, 7.2], [-0.4, 8.6], [-0.1, 9.3], [0.8, 9.1], [0.7, 8.2], [0.35, 7.0], [1.0, 5.9], [1.2, 5.0], [1.6, 3.8], [1.75, 2.7], [1.3, 1.8], [0.5, 1.5]], 1);
  shape(p, 1, T.WHITE, at(body), 0.18);
  p.add(3, T.WHITE_D, at(chaikin([[0.5, 1.6], [1.3, 1.8], [1.75, 2.7], [1.6, 3.8], [1.2, 5.0], [1.0, 5.9], [0.35, 7.0], [0.7, 8.2], [0.8, 9.1], [0.3, 9.2], [0.1, 8.2], [-0.4, 7.0], [0.2, 5.6], [0.3, 4.2], [0.8, 2.9]], 1)));
  line(p, 4, T.STONE, at([[1.3, 2.7], [1.1, 4.1], [-0.4, 4.6]]), 0.2, 0.1); // Arm unter der Seide
  line(p, 4, T.STONE, at([[-0.3, 5.6], [-0.7, 6.8], [0.1, 8.4]]), 0.16, 0.08); // Falte zwischen den Beinen
  // Kopf auf die Brust gesunken, Kapuze und Bart
  shape(p, 4, T.BARK, at(chaikin([[-0.7, 1.7], [-1.1, 0.8], [-0.8, -0.1], [0.0, -0.5], [0.8, 0.0], [1.0, 1.0], [0.7, 1.9]], 1)), 0.16);
  p.add(6, T.SAND_D, at(chaikin([[-1.0, 1.2], [-0.95, 0.6], [-0.3, 0.5], [0.0, 1.1], [-0.3, 1.6]], 1)));
  p.add(7, T.BARK_D, at([[-1.0, 1.2], [-0.5, 1.15], [0.05, 1.2], [0.0, 2.0], [-0.55, 2.9], [-0.95, 2.1]]));
  shape(p, 4, T.BARK_D, at([[-0.3, 8.9], [0.85, 8.8], [0.75, 9.8], [-0.35, 10.3], [-0.55, 9.9], [-0.05, 9.6]]), 0.13); // Stiefel
  for (const [a, b, c, d] of [[-1.7, 3.0, 1.7, 2.5], [-1.6, 3.8, 1.6, 3.6], [-1.3, 5.0, 1.25, 4.6], [-1.45, 6.2, 0.9, 5.8], [-1.25, 7.2, 0.5, 6.7], [-0.6, 8.2, 0.7, 7.8]]) {
    const w = chaikin([[a, b], [a * 0.5 + c * 0.1, b + 0.5], [c * 0.6, d + 0.42], [c, d]], 2, false);
    line(p, 8, T.STONE, at(w), 0.17); line(p, 9, T.WHITE, at(w.map(([x, y]) => [x, y - 0.12])), 0.1);
  }
  // lose Enden, Gras am Boden
  line(p, 9, T.WHITE, [[-0.2, -3.2], [0.3, -2.0], [0.0, -0.9]], 0.13, 0.05);
  tufts(p, 0, 0.8, 7.5, 0.9, T.LEAF_D);
}

// ---------------------------------------------------------------------------------------------- Gartenwall
/** Trockenmauer von a nach b, Höhe je Stelle aus hs. Steine in Lagen, oben ausgebrochen. */
export function dryWall(p, a, b, hs) {
  const h = (t) => { const q = t * (hs.length - 1), i = Math.min(hs.length - 2, q | 0); return lerp(hs[i], hs[i + 1], q - i); };
  const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 0.55);
  const top = [], low = [];
  for (let i = 0; i <= n; i++) { const [x, y] = at(i / n); low.push([x, y + 0.1]); top.push([x, y - h(i / n)]); }
  p.group();
  p.add(0, T.SHADOW, [...low, ...low.slice().reverse().map(([x, y]) => [x + 1.1, y + 0.7])]);
  shape(p, 0, T.ROCK_D, [...low, ...top.reverse()], 0.18);
  const row = 0.62;
  for (let r = 0; r < 6; r++) for (let d = r % 2 ? -0.4 : 0; d < len;) {
    const w = 0.75 + p.rng() * 0.75, t0 = Math.max(0, d / len), t1 = Math.min(1, (d + w - 0.12) / len); d += w;
    if (t1 - t0 < 0.02 || h((t0 + t1) / 2) < (r + 0.55) * row) continue;
    const [x0, y0] = at(t0), [x1, y1] = at(t1), j = () => (p.rng() - 0.5) * 0.16, u = r * row, v = u + row - 0.1;
    const ring = [[x0, y0 - u + j()], [x0 + 0.06, y0 - v + j()], [x1 - 0.08, y1 - v + j()], [x1, y1 - u + j()]];
    p.add(2, p.rng() < 0.3 ? T.CAIRN : T.STONE, ring);
    if (p.rng() < 0.75 && Math.abs(b[0] - a[0]) > 2) p.add(3, T.STONE_L, [[x0 + 0.06, y0 - v + 0.22], [x0 + 0.08, y0 - v], [x1 - 0.1, y1 - v], [x1 - 0.2, y1 - v + 0.2]]);
  }
}

/** Reste einer Gartenmauer: zwei Läufe um ein verwildertes Beet, darin ein toter Obstbaum. */
export function gardenWall(p) {
  p.group();
  // Beete: alte Furchen, kaum noch zu sehen
  for (let i = 0; i < 4; i++) line(p, 0, T.HATCH, [[-4.6 + i * 1.9, -1.9], [-5.0 + i * 2.2, -0.4], [-5.2 + i * 2.6, 1.0]], 0.22, 0.12);
  // hinterer Lauf mit Bresche
  dryWall(p, [-6.2, -2.6], [0.6, -3.1], [2.1, 2.3, 1.7, 2.0, 1.3, 0.5]);
  dryWall(p, [2.6, -3.2], [7.4, -2.4], [0.6, 1.4, 1.9, 1.6, 2.0]);
  // toter Obstbaum, am Spalier krumm gewachsen
  p.group();
  p.add(0, T.SHADOW, oval(1.4, -1.0, 2.6, 0.45, 12));
  const wood = [[[0.3, -1.0, 1.0], [0.0, -2.4, 0.75], [0.6, -3.8, 0.65], [0.3, -5.0, 0.4]], [[0.5, -3.7, 0.5], [2.0, -4.6, 0.4], [3.4, -4.5, 0.26], [4.4, -5.4, 0.1]], [[0.1, -2.9, 0.45], [-1.5, -4.0, 0.36], [-2.9, -4.1, 0.24], [-3.8, -5.2, 0.1]], [[0.3, -4.9, 0.36], [-0.8, -6.2, 0.22], [-0.9, -7.3, 0.08]], [[0.35, -4.9, 0.34], [1.5, -6.1, 0.2], [1.6, -7.2, 0.08]], [[2.2, -4.6, 0.24], [2.6, -5.8, 0.08]], [[-1.7, -4.0, 0.22], [-1.9, -5.2, 0.08]]];
  for (const q of wood) shape(p, 0, T.BARK, limb(q), 0.18);
  line(p, 2, T.BARK_L, [[0.0, -1.2], [-0.25, -2.4], [0.35, -3.8], [0.15, -4.8]], 0.18, 0.08);
  line(p, 2, T.BARK_D, [[0.6, -1.1], [0.3, -2.4], [0.85, -3.7]], 0.22, 0.12);
  // linker Seitenlauf, zum Betrachter hin und im Vordergrund auslaufend
  dryWall(p, [-6.4, -2.4], [-7.9, 1.2], [2.1, 1.7, 1.5, 0.9]);
  dryWall(p, [-7.8, 1.5], [-2.6, 2.1], [1.0, 1.5, 1.2, 0.5]);
  dryWall(p, [1.8, 2.2], [6.6, 1.7], [0.4, 0.9, 1.3, 1.0, 0.5]);
  // Torstein, umgesunkener zweiter daneben
  p.group();
  shape(p, 0, T.STONE, [[-2.7, 2.3], [-2.75, -0.2], [-2.2, -0.6], [-1.6, -0.3], [-1.6, 2.35]], 0.18);
  p.add(2, T.STONE_L, [[-2.6, 2.1], [-2.65, -0.15], [-2.2, -0.45], [-2.15, 2.1]]);
  shape(p, 0, T.STONE, [[-0.6, 2.6], [-0.5, 2.0], [1.6, 1.5], [1.9, 1.9], [1.7, 2.4]], 0.18);
  p.add(2, T.STONE_L, [[-0.4, 2.15], [1.5, 1.65], [1.6, 1.85], [-0.4, 2.4]]);
  // Moos auf den Kronen, Ranken, dürres Gras
  p.group();
  for (const [x, y, r] of [[-5.2, -4.75, 0.9], [-2.6, -4.7, 0.75], [5.0, -4.6, 0.8], [-7.0, -0.8, 0.6], [-5.6, 0.2, 0.75], [4.6, 0.75, 0.8]]) p.add(0, T.MOSS, blob(x, y + 0.2, r, r * 0.34, 8, p.rng, 0.3));
  for (const q of [[[-6.0, -4.6], [-5.4, -3.6], [-5.7, -2.8]], [[6.6, -4.2], [6.2, -3.4], [6.6, -2.7]], [[-4.6, 0.3], [-4.2, 1.1], [-4.5, 1.8]], [[3.7, 1.0], [3.3, 1.6], [3.6, 2.2]]]) {
    line(p, 1, T.LEAF_D, q, 0.24, 0.1);
    for (const [x, y] of q) p.add(2, T.MOSS, blob(x + 0.2, y + 0.1, 0.32, 0.22, 6, p.rng, 0.3));
  }
  for (const [x, y, w, h] of [[-3.4, -2.2, 2.6, 1.0], [4.4, -2.0, 3.0, 1.1], [-5.6, 2.3, 2.4, 0.9], [3.6, 2.5, 3.2, 1.0], [0.9, -0.6, 1.4, 0.8]]) tufts(p, x, y, w, h, T.THATCH_D);
  tufts(p, 0.4, 0.8, 4.4, 0.8, T.LEAF_Y);
}

// ---------------------------------------------------------------------------------------------- Weiße Steine am Anleger
/** Anleger der Galadhrim: eine breite weiße Treppe führt zum Wasser (rechts), am Fuß Festmacher, oben zwei schlanke Leuchten. */
export function whiteStones(p) {
  p.group();
  p.add(0, T.SHADOW, [[-6.4, 1.2], [5.4, 2.3], [7.4, 1.9], [6, 0.4], [-2, -2]]);
  // Leuchten hinter der Treppe: gebogener Mast, Blattlaterne
  for (const [x, y, s] of [[-5.6, -3.0, 1], [1.2, -1.2, 1]]) {
    p.group();
    const mast = chaikin([[x, y], [x + 0.1, y - 2.6], [x + 0.5 * s, y - 4.3], [x + 1.5 * s, y - 4.5]], 2, false);
    line(p, 0, T.INK, mast, 0.42, 0.24); line(p, 1, T.WHITE_D, mast, 0.26, 0.12);
    p.add(2, T.GLOW, oval(x + 1.5 * s, y - 3.7, 0.95, 1.05, 14));
    shape(p, 3, T.WINDOW, chaikin([[x + 1.5 * s, y - 4.5], [x + 1.85 * s, y - 3.8], [x + 1.5 * s, y - 3.1], [x + 1.15 * s, y - 3.8]], 1), 0.1);
  }
  // Steg aus hellen Platten, am rechten Ende drei Stufen ins Wasser
  const at = (u, v) => [-7 + u * 12.4 + v * 1.7, -2.9 + u * 2.5 + v * 2.5], quad = (a, b, c, d) => [at(a, c), at(b, c), at(b, d), at(a, d)], drop = (ring, h) => ring.map(([x, y]) => [x, y + h]);
  p.group();
  const face = [at(0, 1), at(0.8, 1)]; shape(p, 0, T.WHITE_D, [...face, ...drop(face, 0.8).reverse()], 0.15);
  for (let i = 0; i < 9; i++) line(p, 2, T.HATCH, [at(0.05 + i * 0.09, 1), drop([at(0.05 + i * 0.09, 1)], 0.75)[0]], 0.08);
  shape(p, 2, T.WHITE, quad(0, 0.8, 0, 1), 0.15);
  for (const v of [0.34, 0.68]) line(p, 4, T.HATCH, [at(0.01, v), at(0.79, v)], 0.09);
  for (let r = 0; r < 3; r++) for (let u = 0.07 + (r % 2) * 0.06; u < 0.78; u += 0.13) line(p, 4, T.HATCH, [at(u, r * 0.34), at(u, Math.min(1, r * 0.34 + 0.34))], 0.08);
  for (let i = 0; i < 5; i++) { const u = 0.13 * Math.floor(p.rng() * 5) + 0.07, r = Math.floor(p.rng() * 3); p.add(3, i % 2 ? T.WHITE_D : T.STONE_L, quad(u, u + 0.12, r * 0.34, Math.min(1, r * 0.34 + 0.33))); }
  p.add(4, T.STONE_L, quad(0, 0.8, 0.93, 1)); // Randstein
  for (let i = 0; i < 3; i++) {
    p.group(); const u = 0.8 + i * 0.075, h = 0.34 * (i + 1), q = drop(quad(u, u + 0.085, 0.06, 0.94), h);
    shape(p, 0, i === 2 ? T.STONE_L : T.WHITE_D, q, 0.12); line(p, 2, T.STONE, [q[0], q[3]], 0.16);
  }
  p.group(); for (const [u, v] of [[0.1, 1], [0.42, 1.02], [0.66, 0.99]]) { const [x, y] = at(u, v); p.add(0, T.MOSS, blob(x, y + 0.5, 0.75, 0.24, 7, p.rng, 0.3)); }
  // Festmacher am Wasser, das graue Tau liegt aufgeschossen daneben
  for (const [x, y] of [[5.9, 0.2], [6.7, 2.2]]) {
    p.group();
    shape(p, 0, T.STONE_L, [[x - 0.34, y], [x - 0.28, y - 1.7], [x, y - 2.1], [x + 0.28, y - 1.7], [x + 0.34, y]], 0.13);
    p.add(2, T.STONE, [[x + 0.06, y], [x + 0.06, y - 1.95], [x + 0.28, y - 1.7], [x + 0.34, y]]);
    for (const q of [1.1, 1.32]) line(p, 3, T.THATCH_D, [[x - 0.34, y - q], [x + 0.34, y - q + 0.08]], 0.16);
  }
  p.group();
  line(p, 0, T.THATCH_D, chaikin([[6.2, -0.9], [6.7, 0.1], [6.7, 0.9]], 2, false), 0.15);
  for (const r of [0.75, 0.48]) line(p, 1, T.THATCH_D, oval(3.7, 2.0, r, r * 0.42, 14), 0.15);
  // Gras in den Fugen, gefallenes Mallornlaub
  tufts(p, -4.4, 0.9, 3.4, 0.6, T.GRASS); tufts(p, 0.4, 2.4, 4.4, 0.5, T.LEAF_M);
  p.group();
  for (const [x, y] of [[-5.4, -1.8], [-3.2, -1.2], [-0.6, -0.6], [1.6, 0.6], [3.6, 0.7], [-4.7, 1.3], [-1.9, 1.9], [2.2, 2.3]]) p.add(0, p.rng() < 0.5 ? T.MALL_L : T.GOLD, [[x - 0.32, y], [x, y - 0.17], [x + 0.36, y + 0.03], [x + 0.02, y + 0.17]]);
}
