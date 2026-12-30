/** Dagorlad und das Núrnen-Meer: altes Schlachtfeld, zerbrochenes Kriegsgerät und die Salzschaber am bitteren Wasser. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, line, oval, rect, rubble, shape, soil } from "../../hires_kit.js";
import { between, scene } from "./bau.js";
import { thrall, tube } from "./wesen.js";

const FAINT = fx({ a: 0.55 }), SOFT = fx({ soft: true, a: 0.6 });

/** Speer im Boden, l: Neigung. broken: Schaft ohne Spitze. */
function spear(p, x, y, h, l, broken) {
  p.add(0, T.SHADOW, [[x, y], [x + h * 0.4, y - 0.3], [x + h * 0.4, y - 0.1], [x, y + 0.25]], FAINT);
  line(p, 1, T.BARK_D, [[x, y], [x + l * h, y - h]], 0.3, 0.22);
  if (broken) { line(p, 1, T.BARK, [[x + l * h, y - h], [x + l * h + 1.5, y - h + 1]], 0.24, 0.1); return; }
  shape(p, 2, T.ROCK_M, [[x + l * h - 0.4, y - h], [x + l * h * 1.1, y - h - 1.9], [x + l * h + 0.4, y - h]], 0.12); line(p, 4, T.BARK_L, [[x + l * h - 0.2, y - h - 0.2], [x + l * h * 1.04, y - h - 1]], 0.16, 0.04); // Rost
}
/** Schild, halb im Boden. */
function shield(p, x, y, r, tone, round = true) {
  p.add(0, T.SHADOW, oval(x + 0.4, y + 0.1, r * 1.2, r * 0.26, 10));
  const ring = round ? oval(x, y - r * 0.5, r, r * 0.86, 14) : [[x - r * 0.8, y - r * 1.2], [x, y - r * 1.4], [x + r * 0.8, y - r * 1.1], [x + r * 0.6, y - 0.1], [x - r * 0.6, y]];
  shape(p, 1, T.ROCK_D, ring, 0.18); p.add(3, tone, ring.map(([a, b]) => [lerp(x, a, 0.8), lerp(y - r * 0.55, b, 0.8)])); p.add(4, T.STONE, oval(x, y - r * 0.6, r * 0.24, r * 0.2, 8));
  line(p, 4, T.INK, [[x + r * 0.2, y - r * 1.2], [x + r * 0.4, y - r * 0.7], [x + r * 0.1, y - r * 0.2]], 0.16, 0.05); p.add(5, T.EARTH, chaikin([[x - r * 1.1, y + 0.2], [x - r * 0.5, y - r * 0.12], [x + r * 0.4, y - r * 0.06], [x + r * 1.1, y + 0.2]], 1));
}
/** Zerschlissenes Banner an schiefer Stange. */
function rag(p, x, y, h, l, tone, s) {
  p.add(0, T.SHADOW, oval(x + 1, y + 0.1, 1.6, 0.3, 9)); line(p, 1, T.INK, [[x, y], [x + l * h, y - h]], 0.42, 0.28); line(p, 2, T.BARK, [[x, y], [x + l * h, y - h]], 0.2, 0.12);
  const a = x + l * h, b = y - h; shape(p, 3, tone, [[a, b + 0.3], [a + s * 3, b + 1], [a + s * 5.6, b + 0.7], [a + s * 4.6, b + 1.8], [a + s * 5.2, b + 2.8], [a + s * 3.4, b + 2.7], [a + s * 3, b + 4.1], [a + s * 2, b + 3.1], [a + s * 1.2, b + 4.6], [a - l * 4.2, b + 4.2]], 0.16);
  line(p, 5, T.HATCH, [[a + s * 1, b + 0.8], [a + s * 1.3, b + 2.2], [a + s * 1, b + 3.6]], 0.2, 0.05); p.add(5, T.INK, [[a + s * 2.4, b + 1.4], [a + s * 3, b + 1.5], [a + s * 2.7, b + 2.2]]);
}
function skull(p, x, y, k, s) {
  shape(p, 1, T.WHITE_D, chaikin([[x - s * k, y], [x - s * k, y - k * 1.2], [x, y - k * 1.8], [x + s * k, y - k * 1.2], [x + s * k * 0.9, y - k * 0.5], [x + s * k * 0.4, y]], 1), 0.1); p.add(3, T.INK, oval(x + s * k * 0.42, y - k * 0.95, k * 0.24, k * 0.24, 7));
}

/** Das Feld: Grabhügel des Bündnisses, Speere, Banner, ein Pferdegerippe in Rüstung. */
export function battlePlain(p) {
  soil(p, 0, 0.6, 24, 6, T.EARTH); soil(p, -7, 1.6, 12, 2.6, T.ROCK_D); soil(p, 11, 2.4, 9, 2, T.MORD_M);
  p.group(); for (const [x, y, w] of [[-15, 3.4, 6], [-2, 4.6, 8], [13, 4, 6], [4, 1.6, 5]]) line(p, 0, T.BARK_D, [[x - w / 2, y], [x - w / 6, y - 0.5], [x + w / 6, y + 0.3], [x + w / 2, y - 0.2]], 0.24, 0.05, FAINT);
  // Flacher Hügel mit Steinplatten
  p.card(0, 0.6, () => {
  p.group(); const hill = chaikin([[-14, -0.4], [-9, -4], [-2, -6], [5, -5.4], [11, -3], [15, -0.2], [7, 1], [-6, 1]], 2);
  shape(p, 0, T.EARTH, hill, 0.22); p.add(2, T.ROCK_D, chaikin([[2, -5.6], [5, -5.4], [11, -3], [15, -0.2], [7, 1], [4, -2]], 1)); p.add(2, T.SAND_D, chaikin([[-9, -3.6], [-2, -5.7], [0, -4.6], [-5, -2.8], [-10, -1.4]], 1));
  for (let i = 0; i < 9; i++) { const x = between(p, -9, 9), y = between(p, -3.6, 0); line(p, 3, T.HATCH, [[x, y], [x + 0.4, y - 0.9]], 0.16, 0.05); }
  p.group(); for (const [x, y, h, l] of [[-3.4, -4.6, 5.4, -0.08], [0.6, -5, 7.2, 0.04], [4.2, -4.4, 4.6, 0.14]]) { const r = [[x - 1.1, y + 0.6], [x - 0.9 + l * h, y - h], [x + 0.2 + l * h, y - h - 0.7], [x + 0.9 + l * h, y - h + 0.4], [x + 1.1, y + 0.6]]; shape(p, 0, T.STONE, r, 0.2); p.add(2, T.ROCK_D, [[x + 0.3 + l * h, y - h - 0.5], r[3], r[4], [x + 0.4, y + 0.6]]); line(p, 3, T.HATCH, [[x - 0.5 + l * h * 0.7, y - h * 0.7], [x + 0.2 + l * h * 0.6, y - h * 0.55]], 0.16); }
  }, { slim: 0.7, fix: true });
  const things = [];
  for (const [x, y, h, l, b] of [[-19, -1, 8, 0.12], [-16.4, 0.6, 6.4, -0.2, 1], [-12.6, 1.8, 9, 0.2], [-10.4, -1.8, 7, -0.08], [9, -1, 8.4, 0.18], [11.6, 1, 6, -0.14, 1], [15.6, -0.6, 9, 0.1], [19.4, 1.4, 6.6, -0.24], [21.6, 0.2, 5, 0.3, 1], [-21.8, 2, 5.6, -0.1]]) things.push([y, () => { p.group(); spear(p, x, y, h, l, b); }]);
  things.push([-1.6, () => { p.group(); rag(p, -7, -1.6, 12, -0.1, T.ROOF_BD, 1); }], [0.4, () => { p.group(); rag(p, 13.4, 0.4, 11, 0.14, T.ROOF_RD, 1); }]);
  for (const [x, y, r, t, o] of [[-17.8, 2.4, 1.9, T.ROOF_BD, 1], [-5, 2.8, 1.7, T.LEAF_D, 0], [6.6, 2.4, 2, T.ROOF_RD, 1], [17.6, 3, 1.7, T.TOWER_M, 0]]) things.push([y, () => { p.group(); shield(p, x, y, r, t, Boolean(o)); }]);
  things.push([4.4, () => { // Pferd, das Gerippe liegt noch im Zaumzeug
    p.group(); p.add(0, T.SHADOW, oval(0.6, 4.8, 6, 0.8, 14)); line(p, 1, T.WHITE_D, [[-4.6, 4.2], [-1.4, 3.2], [2, 3.2], [4.4, 2.2], [6, 2.6]], 0.5, 0.34);
    for (let i = 0; i < 6; i++) line(p, 2, i % 2 ? T.WHITE : T.WHITE_D, chaikin([[-2.6 + i * 0.85, 3.2], [-2.2 + i * 0.85, 4], [-2.5 + i * 0.85, 4.9]], 1, false), 0.26, 0.1);
    shape(p, 3, T.WHITE, chaikin([[5.6, 2], [6.8, 1.8], [9.2, 3.2], [9, 4], [7.4, 3.8], [6, 3.2]], 1), 0.14); p.add(5, T.INK, oval(6.9, 2.6, 0.26, 0.2, 7)); line(p, 5, T.BARK_D, [[7.6, 2.4], [7.4, 3.7]], 0.24); for (const l of [[[-4.4, 4.2], [-6.4, 4.8], [-8.2, 4.4]], [[2.6, 3.4], [3.2, 5], [5, 5.4]]]) line(p, 1, T.WHITE_D, l, 0.34, 0.2);
  }]);
  scene(things);
  p.group(); for (const [x, y, s] of [[-13.6, 4.2, 1], [-1.6, 5.6, -1], [12, 4.8, 1]]) skull(p, x, y, 0.75, s);
  p.group(); for (const [x, y] of [[0.8, -13], [-8.2, -14]]) p.add(0, T.INK, chaikin([[x - 1, y], [x - 0.3, y - 0.9], [x + 0.5, y - 1.3], [x + 1, y - 0.9], [x + 0.4, y - 0.4], [x, y + 0.1]], 1)); // Krähen
}

/** Gestürzter Turm der Ostlinge: Balkenkasten mit Häuten, Scheibenrad, Kette. */
export function siegeWreck(p) {
  soil(p, 0, 0.8, 16, 4.6, T.EARTH); soil(p, 3, 1.4, 11, 2.4, T.ROCK_D);
  const at = (u, v, d = 0) => [-11 + u * 20 + v * 2.6 + d * 2.4, 0.6 - u * 7.4 - v * 6.6 - d * 2.2]; // liegt schräg auf der Kante
  p.flat(() => {
  p.group(); p.add(0, T.SHADOW, [[-11, 1.4], [13, 1.8], [15, 0], [8, -4]], FAINT);
  });
  p.card(0, 1, () => {
  shape(p, 1, T.BARK_D, [at(0, 1), at(1, 1), at(1, 1, 1), at(0, 1, 1)], 0.24); shape(p, 1, T.INK, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], 0.24);
  for (let i = 0; i < 13; i++) { if (i === 5 || i === 6 || i === 10) continue; const u = i / 13; p.add(3, i % 3 ? T.BARK : T.BARK_L, [at(u + 0.006, between(p, 0, 0.16)), at(u + 0.066, 0.02), at(u + 0.066, between(p, 0.84, 1)), at(u + 0.006, 0.97)]); }
  for (const v of [0.04, 0.5, 0.96]) line(p, 4, T.BARK_D, [at(-0.03, v), at(0.5, v + 0.01), at(1.05, v)], 0.6, 0.5); for (const u of [0.02, 0.34, 0.68, 0.98]) line(p, 5, T.BARK_D, [at(u, -0.06), at(u, 1.08)], 0.6, 0.5);
  line(p, 5, T.BARK, [at(0.02, 0.04), at(0.34, 0.96)], 0.36); line(p, 5, T.BARK, [at(0.68, 0.96), at(0.98, 0.04)], 0.36); for (const u of [0.02, 0.34, 0.68, 0.98]) for (const v of [0.04, 0.96]) p.add(6, T.TOWER_M, oval(...at(u, v), 0.3, 0.3, 7));
  shape(p, 7, T.ROOF_RD, [at(0.36, 1.04), at(0.62, 1.02), at(0.64, 0.6), at(0.58, 0.36), at(0.54, 0.58), at(0.47, 0.22), at(0.44, 0.52), at(0.38, 0.4)], 0.18); p.add(9, T.GOLD_D, oval(...at(0.5, 0.76), 0.8, 0.7, 12)); p.add(10, T.ROOF_RD, oval(...at(0.5, 0.76), 0.44, 0.38, 10));
  // Fallbrücke hängt an einer Kette heraus
  p.group(); const [x, y] = at(1.03, 0.1); shape(p, 0, T.BARK, [[x, y], [x + 1.6, y - 5.4], [x + 5, y + 0.8], [x + 3.6, y + 5]], 0.2); for (const f of [0.3, 0.65]) line(p, 2, T.INK, [[lerp(x, x + 3.6, f), lerp(y, y + 5, f)], [lerp(x + 1.6, x + 5, f), lerp(y - 5.4, y + 0.8, f)]], 0.2); for (let i = 0; i < 4; i++) p.add(3, T.TOWER_M, oval(x + 1.4 + i * 0.9, y - 5.8 + i * 1.5, 0.3, 0.42, 7));
  }, { slim: 0.7 });
  // Scheibenräder
  for (const [a, b, r, k] of [[-11.6, 0.8, 2.9, 0.92], [-3.6, 3.8, 2.7, 0.34]]) { p.group(); p.add(0, T.SHADOW, oval(a + 0.6, b + r * k * 0.9, r, 0.5, 12)); shape(p, 1, T.BARK, oval(a, b, r, r * k, 20), 0.26); for (const u of [-0.45, 0.05, 0.5]) line(p, 3, T.INK, [[a + u * r, b - r * k * Math.sqrt(1 - u * u) * 0.94], [a + u * r, b + r * k * Math.sqrt(1 - u * u) * 0.94]], 0.15); p.add(4, T.TOWER_M, oval(a, b, r * 0.24, r * 0.24 * k, 10)); }
  p.group(); spear(p, 6.4, 3.4, 7, 0.24); p.group(); spear(p, 13.4, 2.6, 5, -0.2, 1); p.group(); shield(p, 9.6, 4, 1.7, T.GOLD_D); rubble(p, -8, 4, 4, 4, MAT.dark);
}

/** Fundstück der Ebene: Speer, Schild, Schwert, Helm, Stumpf oder Gebein. */
export function relic(p) {
  const k = Math.floor(p.rng() * 6), s = p.rng() < 0.5 ? -1 : 1;
  p.group(); p.add(0, T.EARTH, chaikin(blob(0, 0.2, 3.2, 0.9, 9, p.rng, 0.25), 1), SOFT); p.group();
  if (k === 0) { spear(p, 0, 0, between(p, 4, 5), s * between(p, 0.06, 0.24)); if (p.rng() < 0.5) spear(p, 1.6, 0.4, 3, -0.2, true); }
  else if (k === 1) shield(p, 0, 0.4, between(p, 1.4, 1.8), [T.ROOF_BD, T.ROOF_RD, T.LEAF_D, T.TOWER_M][Math.floor(p.rng() * 4)], p.rng() < 0.5);
  else if (k === 2) { line(p, 1, T.ROCK_M, [[0, 0.2], [s * 0.7, -3]], 0.46, 0.4); line(p, 2, T.BARK_D, [[s * 0.7, -3], [s * 1, -4.2]], 0.3); line(p, 2, T.STONE, [[s * 0.7 - 0.9, -3.2], [s * 0.7 + 0.9, -2.8]], 0.3); p.add(3, T.GOLD_D, oval(s * 1.05, -4.4, 0.26, 0.26, 7)); }
  else if (k === 3) { shape(p, 1, T.STONE, chaikin([[-1.3, 0.4], [-1.4, -0.9], [-0.7, -1.9], [0.5, -1.9], [1.3, -0.9], [1.3, 0.4]], 1), 0.16); p.add(3, T.ROCK_D, [[0.4, -1.8], [1.2, -0.9], [1.2, 0.4], [0.5, 0.4]]); p.add(3, T.INK, [[-0.6, -0.7], [0.6, -0.7], [0.4, 0.3], [-0.3, 0.3]]); }
  else if (k === 4) { shape(p, 1, T.BARK_D, tube([[0, 0.3, 1.7], [s * 0.2, -1.4, 1.1], [s * 0.1, -2.6, 0.9]]), 0.16); for (const [a, b] of [[1.6, -3.6], [-1.3, -4], [0.3, -5.2]]) line(p, 1, T.BARK_D, [[s * 0.1, -2.2], [a * 0.5, b * 0.8], [a, b]], 0.4, 0.06); }
  else { skull(p, -1, 0.3, 0.7, s); for (let i = 0; i < 4; i++) line(p, 1, T.WHITE_D, chaikin([[0.6 + i * 0.6, 0.4], [0.8 + i * 0.6, -0.6], [0.4 + i * 0.6, -1]], 1, false), 0.2, 0.07); }
}

/** Salzfeld am Ufer: helle Krusten, Haufen, Knechte mit Schabern, ein Kahn, der nie mehr ausläuft. */
export function saltRakers(p) {
  soil(p, 0, 1.4, 20, 5, T.EARTH); soil(p, -2, 0.6, 16, 3, T.WHITE_D); soil(p, 6, 2.6, 9, 1.8, T.STONE_L);
  p.flat(() => {
  p.group(); for (const [x, y, w, d] of [[-13, 0, 4.4, 1.3], [-6, -1.4, 4, 1.1], [0.6, 0.4, 4.8, 1.4], [9, -0.8, 4.2, 1.2]]) { const r = chaikin(blob(x, y, w, d, 9, p.rng, 0.14), 1); p.add(0, T.STONE, r.map(([a, b]) => [a, b + 0.35])); p.add(1, T.WHITE_D, r); p.add(2, T.WATER, r.map(([a, b]) => [lerp(x, a, 0.7), lerp(y, b, 0.6)]), FAINT); }
  });  // Becken, in denen das Wasser verdunstet
  const heap = (x, y, w) => { p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.1, w * 1.1, 0.4, 12)); shape(p, 1, T.WHITE, chaikin([[x - w, y], [x - w * 0.4, y - w * 0.7], [x, y - w * 1.05], [x + w * 0.45, y - w * 0.62], [x + w, y]], 1), 0.16); p.add(3, T.STONE_L, [[x + w * 0.05, y - w], [x + w * 0.45, y - w * 0.62], [x + w * 0.95, y - 0.05], [x + w * 0.2, y - 0.05]]); };
  const rake = (x, y, s) => { thrall(p, x, y, 0.3, s); p.group(); line(p, 0, T.BARK, [[x + s * 0.4, y - 1.9], [x + s * 2.8, y - 0.1]], 0.16); line(p, 0, T.BARK_D, [[x + s * 2.5, y + 0.2], [x + s * 3.1, y - 0.4]], 0.3); };
  scene([
    [-2.6, () => { // Kahn auf der Seite
      p.card(-13.4, -2.4, () => {
  p.group(); p.add(0, T.SHADOW, oval(-13.4, -2.2, 5.4, 0.7, 14)); shape(p, 1, T.BARK, chaikin([[-19, -4.6], [-16.4, -2.6], [-11, -2.2], [-8, -4.2], [-10, -5.6], [-15, -5.8]], 1), 0.22); p.add(3, T.BARK_D, chaikin([[-17.8, -4.6], [-15, -3.9], [-11, -3.9], [-9, -4.4], [-10.6, -5.3], [-15, -5.4]], 1));
      for (const x of [-15.6, -13.6, -11.6]) line(p, 4, T.BARK_L, [[x, -5.4], [x + 0.2, -4]], 0.2); line(p, 4, T.BARK_D, [[-13.4, -4.6], [-10.4, -8.4]], 0.36, 0.2); p.add(4, T.INK, [[-15, -3.4], [-14, -3.2], [-14.4, -2.6]]);
  }, { slim: 0.7 });
    }],
    [-1.2, () => heap(4.2, -1.4, 2)], [-0.8, () => rake(-3, -0.8, -1)], [0.6, () => rake(6.4, 0.6, 1)], [1.4, () => heap(-8.6, 1.6, 2.4)], [2, () => heap(12.4, 2, 2.1)], [2.2, () => heap(15.6, 2.6, 1.5)],
    [2.8, () => { // Knecht mit Sack
      thrall(p, 1.6, 3, 0.3, 1); p.group(); shape(p, 0, T.THATCH, chaikin([[0.2, 0.6], [0.4, -0.5], [1.4, -0.6], [1.7, 0.5], [1, 1]], 1), 0.13);
    }],
    [3.4, () => { p.group(); for (const [x, y] of [[-3.8, 4], [-2.4, 4.2], [-3.1, 3]]) { shape(p, 0, T.THATCH_D, chaikin([[x - 0.8, y], [x - 0.6, y - 1.2], [x, y - 1.6], [x + 0.6, y - 1.2], [x + 0.8, y]], 1), 0.14); p.add(2, T.BARK, rect(x - 0.24, y - 1.5, x + 0.24, y - 1.25)); } }],
  ]);
  p.group(); line(p, 0, T.BARK_D, [[17, -0.4], [17.6, -4], [17.2, -7]], 0.6, 0.12); for (const [a, b, c] of [[-3, 2, 1], [-4.4, -1.8, 1], [-5.6, 1.4, 0.6]]) line(p, 0, T.BARK_D, [[17.4, a], [17.4 + b * 0.6, a - c], [17.4 + b, a - c * 2]], 0.24, 0.05);
}
