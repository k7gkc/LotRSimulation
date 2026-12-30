/** Rohan, Isengart und Fangorn aus der Nähe: Holz, Leder, Wind im Gras. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { cliff, line, nature, oval, rect, shape, smoke } from "../../hires_kit.js";
import { blossoms, folk, mound, steed, sub } from "./figures.js";
import { arrow, barrel, bedroll, boulder, coil, crate, dryWall, ferns, fire, grass, helm, herb, jug, pack, r, rail, rod, sack, saddle, shadow, shield, spears, stoneBlock, sword, tent, worn } from "./nah_bausteine.js";

const WET = fx({ a: 0.75, feather: 0.25 });

/** Zwei gestrandete Fässer mit Pfeifenkraut, eines aufgeschlagen, davor zwei Pfeifen auf einem Stein. */
function pipeweed(p) {
  worn(p, 0, 0.3, 4.6, 1.2, T.EARTH);
  p.group(); for (const [x, y, rx] of [[-2.8, 0.9, 1.3], [3.1, 0.4, 0.9]]) { p.add(0, T.WATER, blob(x, y, rx, 0.24, 11, p.rng, 0.2), WET); line(p, 1, T.WATER_L, [[x - rx * 0.5, y - 0.03], [x + rx * 0.3, y - 0.06]], 0.07, 0.02); }
  shadow(p, -1.2, 0, 1.3); barrel(p, -1.4, 0, 1.15, { brand: true });
  shadow(p, 1.8, 0.3, 1.8); barrel(p, 0.9, 0.35, 1.05, { lying: true, open: true });
  p.group(); // das Kraut quillt aus dem offenen Fass
  shape(p, 0, T.BARK, chaikin([[0.95, 0.1], [0.4, 0.05], [-0.4, 0.55], [-0.7, 1], [0.3, 1.15], [1.1, 0.85]], 1), 0.07);
  for (let i = 0; i < 26; i++) { const x = r(p, -0.5, 1), y = r(p, 0.35, 1.05); line(p, 2, [T.THATCH_D, T.GOLD_D, T.BARK_D][i % 3], [[x, y], [x + r(p, -0.3, 0.3), y + r(p, -0.14, 0.1)]], 0.07, 0.03); }
  boulder(p, -3.1, 0.5, 1.7, 0.7);
  p.group(); for (const [x, y, s] of [[-3.45, -0.22, 1], [-2.7, -0.12, -1]]) { line(p, 0, T.WHITE_D, chaikin([[x + s * 0.18, y], [x + s * 0.6, y - 0.06], [x + s * 0.95, y - 0.28]], 1, false), 0.09, 0.06); shape(p, 1, T.WHITE_D, [[x - 0.13, y - 0.24], [x + 0.15, y - 0.24], [x + 0.12, y + 0.06], [x - 0.08, y + 0.06]], 0.05); p.add(3, T.BARK_D, oval(x, y - 0.24, 0.12, 0.05, 8)); }
  grass(p, 0, 1.1, 4.2, 0.5, 16, 0.6, [T.THATCH_D, T.MOSS, T.HILL_D]);
}

/** Satteldecke, Sattel und Zaumzeug über dem Balken, darunter Striegel und Eimer. */
function saddlery(p) {
  shadow(p, 0, 0, 3.6, 0.4);
  p.group(); for (const x of [-3, 3]) { for (const s of [-1, 1]) rod(p, 0, T.BARK, [[x + s * 0.7, 0.05], [x - s * 0.1, -2.9]], 0.24, 0.2); }
  p.group(); rod(p, 0, T.BARK_L, [[-3.7, -2.55], [3.7, -2.6]], 0.34, 0.32);
  for (const s of [-1, 1]) { p.group(); shape(p, 0, T.BARK_L, chaikin([[s * 3.6, -2.4], [s * 3.95, -2.9], [s * 4.35, -3.3], [s * 4.75, -3.05], [s * 4.5, -2.75], [s * 4.1, -2.35]], 1), 0.08); line(p, 2, T.BARK_D, [[s * 3.75, -2.8], [s * 4.2, -3.32]], 0.12, 0.05); } // Rossköpfe an den Balkenenden
  saddle(p, -1.2, -1.95, 1, 1);
  p.group(); // Zaumzeug mit Zügeln und silbernen Beschlägen
  for (const pts of [[[1.3, -2.55], [1.1, -1.8], [1.35, -1], [1.9, -1.1], [2.05, -1.9], [1.8, -2.55]], [[1.12, -1.75], [1.6, -1.6], [2.05, -1.85]], [[1.35, -1], [0.95, -0.4], [1.5, 0], [2.3, -0.5], [1.9, -1.1]]]) line(p, 0, T.BARK_D, chaikin(pts, 1, false), 0.11);
  for (const [x, y] of [[1.12, -1.75], [2.05, -1.85], [1.6, -1.58]]) p.add(1, T.WHITE, oval(x, y, 0.12, 0.12, 8));
  const q = sub(p, 0.3, 0.1, 0.8).group(); shape(q, 0, T.BARK_L, [[-0.6, -1], [0.6, -1], [0.48, 0], [-0.48, 0]], 0.1); line(q, 2, T.TOWER_M, [[-0.56, -0.65], [0.56, -0.65]], 0.1); shape(q, 2, T.WATER, oval(0, -1, 0.58, 0.16, 12), 0.07);
  grass(p, 0, 0.3, 4.2, 0.3, 26, 0.7, [T.THATCH_D, T.MOSS, T.HILL_D]);
}

/** Schaufelrad aus einem der Schächte, vom Wasser umgeworfen, dahinter die geborstene Schachtabdeckung und Schlacke. */
function wheel(p) {
  worn(p, 0, 0.3, 6.4, 1.5, T.ASH, 6); worn(p, 2.4, 0.4, 3, 0.9, T.EARTH, 4);
  p.group(); for (const [x, y, w, h] of [[-5, 0.2, 2.6, 1.1], [-3.6, 0.7, 1.7, 0.8], [5.2, 0.6, 2, 0.9]]) { shape(p, 0, T.TOWER_M, [[x - w / 2, y], [x - w * 0.3, y - h * 0.8], [x, y - h], [x + w * 0.35, y - h * 0.55], [x + w / 2, y]], 0.1); p.add(2, T.ROCK_D, [[x - w * 0.4, y - h * 0.3], [x - w * 0.3, y - h * 0.8], [x, y - h], [x - w * 0.05, y - h * 0.5]]); }
  p.group(); shape(p, 0, T.INK, oval(3.1, -0.1, 2.2, 0.62, 18), 0.12); // Schacht mit eisernem Rand
  for (let i = 0; i < 9; i++) { if (i === 5 || i === 6) continue; const a = (i / 9) * 6.283, b = a + 0.55; shape(p, 1, i % 2 ? T.ROCK_D : T.ROCK_D, [[3.1 + Math.cos(a) * 2.6, -0.1 + Math.sin(a) * 0.8], [3.1 + Math.cos(b) * 2.6, -0.1 + Math.sin(b) * 0.8], [3.1 + Math.cos(b) * 2.1, -0.1 + Math.sin(b) * 0.58], [3.1 + Math.cos(a) * 2.1, -0.1 + Math.sin(a) * 0.58]], 0.07); }
  rod(p, 4, T.BARK, [[1.3, 0.35], [4.7, -1.6]], 0.34, 0.28); rod(p, 4, T.BARK, [[2.6, 0.5], [2.2, -2.2]], 0.3, 0.18);
  shadow(p, -0.9, 0.9, 3.3, 0.5);
  p.group(); // Rad, schräg im Schlamm
  const C = [-1.1, -2], R = (a, f) => [C[0] + Math.cos(a) * 3 * f, C[1] + Math.sin(a) * 2.75 * f + Math.cos(a) * 0.5 * f];
  for (let i = 0; i < 14; i++) { if (i === 3 || i === 9) continue; const a = (i / 14) * 6.283; shape(p, 0, i % 2 ? T.BARK : T.BARK_L, [R(a - 0.09, 0.9), R(a - 0.1, 1.17), R(a + 0.1, 1.17), R(a + 0.09, 0.9)], 0.08); }
  const rim = (f) => Array.from({ length: 29 }, (_, i) => R(-0.7 + (i / 28) * 5.75, f));
  line(p, 2, T.INK, rim(0.96), 0.5); line(p, 3, T.ROCK_D, rim(0.96), 0.34); line(p, 4, T.LAVA, rim(0.99).slice(5, 12), 0.1, 0.03); // Rost
  for (let i = 0; i < 6; i++) { if (i === 5) continue; const a = (i / 6) * 6.283 + 0.35; rod(p, 5, i % 2 ? T.BARK_L : T.BARK, [R(a, 0.1), R(a, i === 2 ? 0.6 : 0.95)], 0.28, 0.24); }
  shape(p, 7, T.ROCK_D, oval(...C, 0.55, 0.52, 12), 0.1); p.add(9, T.INK, oval(...C, 0.2, 0.2, 8));
  p.group(); shape(p, 0, T.BARK_D, chaikin([[-4.4, 1.2], [-3.4, 0.5], [-1.6, 0.35], [0.4, 0.55], [1.5, 1.15], [-0.8, 1.45]], 1), 0.08); line(p, 2, T.EARTH, [[-3.4, 0.75], [-1.6, 0.6], [0.2, 0.8]], 0.12, 0.04);
  grass(p, 0, 1.4, 5.5, 0.3, 12, 0.6, [T.THATCH_D, T.MOSS]);
}

/** Fährte eines Ents quer durchs Gras: sechs lange Tritte mit Wurzelzehen, daneben ein mitgerissenes Bäumchen. */
function entTracks(p) {
  worn(p, 0, 0.2, 8, 1.7, T.EARTH, 7);
  const foot = chaikin([[-1.9, 0.1], [-1.5, -0.55], [-0.4, -0.72], [0.8, -0.6], [1.7, -1.05], [2, -0.85], [1.35, -0.42], [2.55, -0.45], [2.65, -0.2], [1.45, -0.1], [2.5, 0.3], [2.35, 0.55], [1.2, 0.3], [1.55, 0.85], [1.25, 0.95], [0.5, 0.45], [-0.6, 0.6], [-1.6, 0.5]], 2);
  [[-8, 1.5, 0.95], [-5.6, -0.9, 0.85], [-2.2, 1.1, 1], [0.8, -1.1, 0.9], [4.2, 0.7, 1.05], [7.4, -1.4, 0.92]].forEach(([x, y, k], n) => {
    const q = sub(p, x, y, k, 1).group();
    q.add(0, T.SAND_D, foot.map(([a, b]) => [a * 1.22, b * 1.4 - 0.05]), fx({ a: 0.9, soft: true })); // aufgeworfener Rand
    shape(q, 1, T.BARK_D, foot, 0.08); q.add(3, T.BARK, foot.map(([a, b]) => [a * 0.9 + 0.08, b * 0.8 + 0.1])); // unten rechts liegt die beleuchtete Wand der Grube
    if (n % 2 === 0) { q.add(4, T.WATER, chaikin([[-1.3, 0.2], [-0.8, -0.22], [0.5, -0.24], [1.1, 0], [0.4, 0.28], [-0.5, 0.34]], 2), WET); line(q, 5, T.WATER_L, [[-0.8, 0], [0.3, -0.06]], 0.09, 0.02); }
    for (const [a, b] of [[-2, -0.6], [2.2, 1], [0.1, -1], [2.8, -0.75], [-1, 0.9]]) shape(q, 6, T.SAND_D, blob(a, b, 0.32, 0.19, 7, p.rng, 0.3), 0.05);
  });
  p.group(); rod(p, 0, T.BARK, [[-0.8, 2.5], [2.9, 2.1]], 0.24, 0.1); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(p, 0, T.BARK_D, [[-0.8, 2.5], [-1.5 - i * 0.08, 2.5 + s * i * 0.14]], 0.09, 0.03); // ausgerissen, mit Wurzelballen
  for (let i = 0; i < 9; i++) p.add(2, i % 3 ? T.LEAF_D : T.LEAF_M, blob(r(p, 1.8, 3.7), 2.1 + r(p, -0.45, 0.3), 0.45, 0.26, 8, p.rng, 0.3));
  grass(p, 0, 0.4, 9, 2, 46, 0.75, [T.MOSS, T.HILL_D, T.LEAF_D]);
}

/** Quelle zwischen den Wurzeln eines uralten Stammes, das Wasser läuft über Moosstufen ab. */
function mossSpring(p) {
  ferns(p, -5, -0.4, 1.05, 5); ferns(p, 5.1, -0.2, 0.95, 5);
  shadow(p, 0.6, 0.2, 4.8, 0.8);
  p.group(); // Stumpf eines Riesen, hohl, mit Wurzeln
  const body = chaikin([[-4.6, 0.5], [-3.2, -0.3], [-2.4, -1.8], [-2.5, -4.2], [-2.1, -5.4], [-1.5, -4.7], [-0.9, -6], [-0.1, -4.9], [0.6, -5.7], [1.3, -4.5], [2, -5], [2.3, -3.6], [2.4, -1.6], [3.4, -0.2], [4.8, 0.4], [2.6, 0.6], [1.3, -0.2], [0, -0.35], [-1.2, -0.2], [-2.4, 0.7]], 1);
  shape(p, 0, T.BARK, body, 0.13); p.add(2, T.BARK_D, chaikin([[0.6, -5.7], [1.3, -4.5], [2, -5], [2.3, -3.6], [2.4, -1.6], [3.4, -0.2], [4.8, 0.4], [2.6, 0.6], [1.5, -0.3], [1.2, -2.6]], 1));
  for (const pts of [[[-2, -4.8], [-1.9, -2.6], [-3.3, 0.1]], [[-1, -5.4], [-1.2, -3], [-1.5, -1.6]], [[0.2, -4.9], [0.5, -3.2], [1.4, -1.6], [2.9, 0.2]], [[1.6, -4.5], [1.7, -2.6], [2.4, -0.9]]]) line(p, 3, T.INK, chaikin(pts, 1, false), 0.13, 0.04);
  p.add(4, T.INK, chaikin([[-1.25, -0.3], [-1.1, -1.9], [-0.2, -2.8], [0.8, -2], [1.1, -0.3]], 2));
  for (const m of [[[-2.45, -4.3], [-2.1, -5.4], [-1.5, -4.7], [-1.7, -3.9], [-2.2, -3.2]], [[-0.95, -5.9], [-0.1, -4.9], [-0.5, -4.4], [-1.2, -4.9]], [[-4.5, 0.45], [-3.2, -0.3], [-2.5, -1.3], [-2.3, -0.4], [-3, 0.3]]]) p.add(5, T.MOSS, chaikin(m, 1)); for (const a of [-2.2, -0.7]) line(p, 6, T.GRASS_L, [[a, -5], [a + 0.3, -4.3]], 0.12, 0.04);
  p.group(); // Wasser über drei Stufen
  p.add(0, T.WATER_L, chaikin([[-0.6, -0.9], [0.4, -0.95], [0.9, 0.2], [1.6, 0.9], [2.8, 1.5], [0.8, 1.7], [-0.5, 0.9], [-0.9, 0.1]], 2), WET); p.add(1, T.WATER, chaikin([[-0.4, -0.5], [0.2, -0.5], [0.6, 0.4], [1.7, 1.3], [0.7, 1.45], [-0.2, 0.7]], 2), WET);
  for (const [a, b, c] of [[-0.5, 0.5, 0.1], [-0.2, 1, 0.85]]) line(p, 2, T.FOAM, [[a, c], [b, c + 0.05]], 0.14);
  for (const [x, y, w, h] of [[-1.7, 0.7, 1.7, 0.8], [2, 0.6, 1.5, 0.75], [-0.9, 1.6, 1.3, 0.6], [3.4, 1.3, 1.1, 0.5]]) boulder(p, x, y, w, h, undefined, 1);
  p.group(); for (const [x, y] of [[-3.8, -1.1], [-3.6, -0.8], [2.9, -1.2], [3.1, -0.9]]) { line(p, 0, T.WHITE_D, [[x, y + 0.45], [x + 0.03, y]], 0.12); shape(p, 1, T.THATCH_D, chaikin([[x - 0.35, y + 0.05], [x, y - 0.25], [x + 0.35, y + 0.05]], 1), 0.05); } // Pilze
  grass(p, 0, 1.6, 5.4, 0.4, 24, 0.7, [T.MOSS, T.LEAF_D, T.LEAF_M]);
}

/** Baumbarts Hügel: breite Felswand mitten im Wald, eine Treppe wie von der Natur gehauen, oben im Licht ein alter Stumpf. */
function treeShelf(p) {
  nature(p, "tree_leaf_2", -7, -2.6, 5.4, 7.2); nature(p, "tree_leaf_1", 6.8, -2.4, 5, 6.6);
  cliff(p, [[-8.4, 0.2], [-7.4, -2.2], [-5.6, -3.6], [-3.8, -5.6], [-1.6, -6.6], [1.8, -6.7], [4.2, -5.6], [5.4, -3.4], [7.4, -2], [8.6, 0.3]], 1.2);
  p.group(); shape(p, 0, T.HILL_D, chaikin([[-4.2, -5.5], [-2, -6.85], [1.8, -6.95], [4.2, -5.7], [2, -5.6], [-1.6, -5.5]], 1), 0.08); p.add(2, T.MOSS, chaikin([[-3.4, -5.7], [-1.8, -6.7], [1.4, -6.8], [0.4, -6], [-1.8, -5.8]], 1)); // der Absatz im Licht
  grass(p, 0, -6, 3.6, 0.4, 30, 0.6, [T.MOSS, T.LEAF_D, T.GRASS]);
  p.group(); for (let i = 0; i < 12; i++) { const f = i / 11, x = -4.6 + f * 3.8 + Math.sin(f * 7) * 0.35, y = 0.2 - f * 5.7, w = lerp(2, 1.1, f); p.add(i * 3, T.ROCK_D, [[x - w / 2 - 0.1, y + 0.1], [x - w / 2, y - 0.36], [x + w / 2 + 0.2, y - 0.4], [x + w / 2 + 0.24, y + 0.1]]); shape(p, i * 3 + 1, i % 3 ? T.ROCK_L : T.STONE, chaikin([[x - w / 2, y - 0.14], [x - w / 2 + 0.16, y - 0.46], [x + w / 2, y - 0.5], [x + w / 2 + 0.1, y - 0.16]], 1), 0.05); } // ausgetretene Stufen im Fels
  p.group(); for (const [x, y, a] of [[-6.2, -2, 1.1], [3.4, -3.4, 1.2], [5.6, -1.6, 1.2], [1.6, -1.4, 0.9]]) p.add(0, T.MOSS, blob(x, y, a, 0.4, 11, p.rng, 0.35), WET);
  const q = sub(p, 1.7, -6.1, 0.7).group(); shape(q, 0, T.BARK, chaikin([[-1.2, 0.2], [-0.7, -0.6], [-0.8, -2.1], [-0.3, -3], [0, -2.3], [0.6, -2.7], [0.7, -0.6], [1.3, 0.2]], 1), 0.13); line(q, 2, T.BARK_D, [[0.2, -2], [0.3, -0.2]], 0.16); line(q, 0, T.BARK, [[0.5, -2.2], [1.5, -3.3], [1.9, -3.2]], 0.26, 0.06); line(q, 0, T.BARK, [[-0.6, -2], [-1.4, -2.8]], 0.2, 0.05);
  ferns(p, -7.4, 0.5, 0.8, 5); ferns(p, 6.6, 0.6, 0.9, 5); ferns(p, 0.4, 0.5, 0.65, 4); boulder(p, 3.6, 0.7, 1.7, 0.9, undefined, 1); grass(p, 0, 0.8, 8, 0.3, 34, 0.7, [T.MOSS, T.LEAF_D]);
}

/** Lager der Reiter am Waldrand: kleine Feuer, angepflockte Pferde, ein Posten. */
function camp(p) {
  worn(p, 0, 0.2, 7.6, 2, T.EARTH, 6);
  for (const [x, y, s, c, o] of [[-6.8, -1.5, 1, T.BARK, {}], [-4.2, -1.9, 1, T.STONE_L, { graze: true }], [6.4, -1.3, -1, T.THATCH_D, {}]]) steed(p, x, y, 0.92, s, c, o);
  p.group(); line(p, 0, T.THATCH, [[-7.6, -2.6], [-5.6, -2.45], [-2.6, -2.7]], 0.1);
  spears(p, 2.6, -0.8, 0.85, 5);
  for (const [x, y, s, t] of [[-2.4, -0.2, 1, T.LEAF_D], [4.4, 0.6, -1, T.BARK]]) { shadow(p, x, y, 1.4); shield(p, x + s * 0.2, y, 0.62, t, { mark: "ross" }); }
  fire(p, -0.2, 0.5, 0.75); fire(p, 6.6, 1.1, 0.6, true);
  folk(p, -1.9, 0.9, 0.95, T.LEAF_D, { sit: true, helm: T.STONE_L }); folk(p, 1.6, 0.8, 0.95, T.BARK, { sit: true, hair: T.THATCH });
  folk(p, 7.9, 0.1, 1.05, T.LEAF_D, { spear: 5, helm: T.STONE_L, shield: T.ROOF_RD });
  for (const [x, y, t] of [[-4.4, 1.2, T.STONE], [-3.1, 1.6, T.LEAF_D], [2.4, 1.8, T.BARK_L]]) bedroll(p, x, y, 0.8, t);
  saddle(p, -6.2, 0.6, 0.62); grass(p, 0, 1.6, 7.6, 0.6, 24, 0.7, [T.THATCH_D, T.MOSS]);
}

/** Fünf erschlagene Orks im gelben Gras der Ebene, übereinander, wie der Streit sie fand. */
function quarrel(p) {
  worn(p, 0, 0.2, 7, 1.7, T.SAND, 8); worn(p, 0, 0.2, 5.4, 1.1, T.EARTH, 6); // heller zertretener Grund, damit die Körper auch nachts stehen
  p.group(); for (const [x, y] of [[-3, 0.6], [1.2, 0.2], [4.2, 0.9]]) p.add(0, T.BARK_D, blob(x, y, 0.9, 0.24, 11, p.rng, 0.35), WET);
  for (const [x, y, s, c, k] of [[-0.4, -1.4, -1, T.BARK, 0.9], [-4.6, -0.6, 1, T.ROCK_M, 1], [4, -0.7, -1, T.ROCK_D, 1], [-1.6, 0.8, -1, T.ROOF_RD, 1], [2.6, 1.2, 1, T.ROCK_M, 1]]) {
    shadow(p, x + 0.2, y + 0.1, 2.1 * k, 0.4); const q = sub(p, x, y, k, s).group();
    rod(q, 0, T.ASH, [[1, -0.2], [1.8, -0.5], [2.5, 0]], 0.3, 0.2, 0.1); rod(q, 0, T.ASH, [[1, 0], [2, 0.3], [2.6, 0.2]], 0.3, 0.2, 0.1); // Beine
    shape(q, 2, c, chaikin([[-1.2, 0.1], [-1.1, -0.65], [-0.2, -0.85], [0.8, -0.6], [1.2, -0.2], [1, 0.2]], 1), 0.1); for (const a of [-0.8, -0.35, 0.1, 0.5]) line(q, 4, T.INK, [[a, -0.65], [a + 0.12, 0.02]], 0.06, 0.03); line(q, 4, T.BARK_L, [[0.3, -0.72], [0.55, 0.12]], 0.16);
    rod(q, 4, T.MOSS, [[-0.8, -0.3], [-1.3, 0.5], [-2, 0.62]], 0.24, 0.15, 0.09); // Arm
    shape(q, 5, T.MOSS, chaikin([[-1.9, -0.05], [-1.95, -0.5], [-1.5, -0.7], [-1.15, -0.4], [-1.2, 0.05]], 1), 0.09); shape(q, 7, T.TOWER_M, chaikin([[-1.98, -0.36], [-1.7, -0.86], [-1.2, -0.72], [-1.1, -0.34], [-1.5, -0.46]], 1), 0.07); line(q, 7, T.MOSS, [[-1.5, -0.2], [-1.35, 0.14]], 0.14, 0.03);
  }
  p.group(); for (const [x, y, t] of [[-3.4, 1.7, T.BARK], [5.7, 0.6, T.TOWER_M]]) { shape(p, 0, t, oval(x, y, 0.95, 0.46, 18), 0.1); p.add(2, T.ROCK_L, oval(x, y, 0.25, 0.14, 9)); line(p, 2, T.INK, [[x - 0.6, y - 0.3], [x + 0.1, y], [x - 0.1, y + 0.4]], 0.09, 0.04); } // Schilde, keiner trägt das Zeichen der großen Orks
  sword(p, -5.9, 1.2, -0.25, 2.2, { hilt: T.ROCK_D, broken: true }); sword(p, 0.4, 2, 0.15, 2.4, { hilt: T.ROCK_D }); sword(p, 6, -1, 2.7, 2.2, { hilt: T.ROCK_D });
  grass(p, 0, 1, 6.6, 1, 36, 0.8, [T.THATCH_D, T.MOSS, T.HILL_D]);
}

/** Offene Schmiede: Strohdach auf Pfosten, Esse, Amboss, ein Pferd wird beschlagen. */
function forge(p) {
  worn(p, 0.6, 0.3, 6, 1.2, T.EARTH, 6); shadow(p, -1.6, 0.1, 3.6, 0.5);
  p.group(); for (const x of [-4, -1.6, 0.9]) rod(p, 0, T.BARK, [[x, -0.9], [x, -3.7]], 0.28);
  p.add(2, T.INK, rect(-3.8, -3.7, 0.8, -0.85), fx({ a: 0.55 }));
  shape(p, 3, T.STONE, [[-3.7, -0.4], [-3.6, -1.9], [-2, -1.9], [-1.9, -0.4]], 0.1); for (const b of [-0.9, -1.4]) line(p, 5, T.HATCH, [[-3.6, b], [-2, b]], 0.07); shape(p, 5, T.INK, chaikin([[-3.2, -1.15], [-3.1, -1.75], [-2.5, -1.75], [-2.4, -1.15]], 1), 0.05); p.add(7, T.LAVA, oval(-2.8, -1.3, 0.34, 0.2, 9)); p.add(8, T.LAVA_H, oval(-2.8, -1.27, 0.18, 0.1, 8)); shape(p, 5, T.STONE_L, [[-3.2, -1.9], [-3, -4.9], [-2.4, -4.9], [-2.3, -1.9]], 0.09);
  p.group(); shape(p, 0, T.THATCH, [[-4.7, -3.3], [-3.5, -5.2], [0.6, -5.2], [1.7, -3.2]], 0.12); p.add(2, T.THATCH_D, [[-0.6, -5.2], [0.6, -5.2], [1.7, -3.2], [-0.2, -3.25]]); for (let i = 0; i < 13; i++) { const f = i / 12; line(p, 3, T.HATCH, [[-3.4 + f * 3.9, -5.1], [-4.55 + f * 6.1, -3.3]], 0.07); } line(p, 4, T.BARK, [[-3.6, -5.2], [0.7, -5.2]], 0.24); for (const s of [-1, 1]) line(p, 4, T.BARK, s < 0 ? [[-3.3, -4.8], [-3.9, -5.8]] : [[0.4, -4.8], [1, -5.8]], 0.2, 0.08); shape(p, 5, T.STONE_L, rect(-3, -6, -2.45, -5), 0.08);
  smoke(p, -2.7, -6, 0.55);
  p.group(); for (const x of [-4.4, 1.35]) rod(p, 0, T.BARK_L, [[x, 0.3], [x, -3.35]], 0.28);
  shape(p, 2, T.BARK, [[-1.2, 0.6], [-1.1, -0.2], [-0.3, -0.2], [-0.2, 0.6]], 0.09); shape(p, 4, T.ROCK_D, [[-1.75, -0.72], [0.1, -0.75], [0.1, -0.5], [-0.35, -0.42], [-0.35, -0.18], [-1.1, -0.18], [-1.15, -0.45]], 0.08);
  folk(p, -2.1, 0.7, 1.05, T.BARK_L, { hair: T.THATCH_D }); steed(p, 4.6, 0.4, 1, 1, T.BARK, {}); folk(p, 2.4, 0.8, 0.95, T.LEAF_D, { sit: true, hair: T.THATCH });
  p.group(); for (const [x, y] of [[1.35, -2.5], [1.35, -1.9]]) line(p, 0, T.TOWER_M, chaikin([[x - 0.2, y + 0.2], [x - 0.24, y - 0.15], [x, y - 0.3], [x + 0.24, y - 0.15], [x + 0.2, y + 0.2]], 1, false), 0.11); // Hufeisen am Pfosten
  barrel(p, -5, 0.5, 0.75, { open: true }); grass(p, 0, 1, 6, 0.4, 20, 0.7, [T.THATCH_D, T.MOSS]);
}

/** Zeltreihen des Aufgebots im Tal vor Dunharg, dazwischen Pferdeleinen und Banner. */
function muster(p) {
  worn(p, 0, 0, 8.6, 2.6, T.EARTH, 7);
  for (const [x, y, k, t] of [[-6.6, -2.6, 0.62, T.SAND], [-3.4, -2.8, 0.62, T.THATCH], [-0.2, -2.7, 0.62, T.SAND], [3, -2.8, 0.62, T.SAND_D], [6.2, -2.6, 0.62, T.SAND]]) tent(p, x, y, k, t, T.LEAF_D);
  for (const [x, y, s, c, o] of [[-8, -0.4, 1, T.BARK, { graze: true }], [-5.8, -0.5, 1, T.STONE_L, {}], [-3.8, -0.3, 1, T.THATCH_D, { graze: true }]]) steed(p, x, y, 0.72, s, c, o);
  p.group(); line(p, 0, T.THATCH, [[-9, -1.7], [-6, -1.5], [-2.6, -1.7]], 0.09);
  spears(p, 0.4, 0.1, 0.72, 5); rod(p.group(), 0, T.BARK_D, [[2.1, 0.3], [2.1, -6]], 0.17, 0.13); shape(p, 2, T.LEAF_D, chaikin([[2.2, -5.9], [3.7, -5.7], [5.3, -6], [4.9, -5], [5.2, -4.1], [3.6, -4.3], [2.2, -4.2]], 1), 0.09); line(p, 4, T.WHITE, chaikin([[2.9, -4.7], [3.3, -5.2], [3.9, -5.1], [4.4, -5.5]], 1, false), 0.26, 0.1); // Banner, ein springendes Pferd in drei Strichen
  for (const [x, y, k, t] of [[-4.4, 1.9, 0.78, T.SAND], [0.2, 2.2, 0.78, T.SAND_D], [6.4, 1.9, 0.78, T.THATCH]]) tent(p, x, y, k, t, T.ROOF_RD);
  fire(p, 3.4, 1.4, 0.6); for (const [x, y, t, o] of [[2.2, 1.9, T.LEAF_D, { sit: true, hair: T.THATCH }], [4.4, 1.7, T.BARK, { sit: true, helm: T.STONE_L }], [-1.9, 1.3, T.LEAF_M, { spear: 5, helm: T.STONE_L }], [-7.4, 1.6, T.BARK, { spear: 5, helm: T.STONE_L, shield: T.LEAF_D }]]) folk(p, x, y, 0.88, t, o);
}

/** Stute mit neugeborenem Fohlen, das zum ersten Mal steht. */
function foal(p) {
  worn(p, 0, 0, 3.6, 0.6, T.HILL_D); shadow(p, -1, 0, 2.8); steed(p, -1.2, 0, 1.12, 1, T.STONE_L, { mane: T.WHITE_D });
  shadow(p, 2.9, 0.6, 1.3); const q = sub(p, 3, 0.6, 0.52, -1).group();
  for (const [a, b, c, d] of [[-1.1, -2.6, -1.4, -1.2], [-0.8, -2.6, -0.5, -1.3], [0.9, -2.7, 1.2, -1.4], [1.1, -2.7, 0.7, -1.3]]) { line(q, 0, T.INK, [[a, b], [c, d], [c + (c - a) * 0.9, 0.05]], 0.44, 0.32); line(q, 1, T.STONE, [[a, b], [c, d], [c + (c - a) * 0.9, 0]], 0.3, 0.18); } // staksige Beine, weit gestellt
  shape(q, 2, T.STONE, chaikin([[-1.4, -2.3], [-1.3, -3.1], [-0.3, -3.2], [0.8, -3.3], [1.5, -4.3], [1.9, -4.9], [2.3, -4.8], [3, -4.1], [2.9, -3.8], [2.2, -4], [1.7, -3], [1.2, -2.2], [0, -2.1]], 1), 0.13); line(q, 4, T.TOWER_M, chaikin([[0.9, -3.4], [1.4, -4.2], [1.8, -4.9]], 1, false), 0.22, 0.12); line(q, 4, T.TOWER_M, [[-1.35, -2.9], [-1.7, -2.3], [-1.6, -1.8]], 0.2, 0.05); shape(q, 4, T.STONE, [[1.75, -4.8], [1.7, -5.3], [2, -4.95]], 0.08);
  grass(p, 0, 0.7, 5, 0.6, 40, 0.95, [T.THATCH_D, T.MOSS, T.HILL_D]); blossoms(p, 0.6, 1.1, 3.8, 0.4, 12, T.WHITE);
}

/** Nach dem ersten Kampf an den Furten: grüner Schild mit den Rossköpfen, ein Schild mit weißer Hand, Speere, ein lediges Pferd ist längst fort. */
function fords(p) {
  worn(p, 0, 0.2, 4.4, 1, T.EARTH);
  p.group(); for (const [a, b] of [[[-3.6, 0.6], [-1.9, -2.4]], [[2.8, 0.4], [3.4, -2.7]]]) { rod(p, 0, T.BARK, [a, b], 0.16, 0.13); } p.add(2, T.STONE_L, [[3.25, -2.65], [3.5, -3.4], [3.56, -2.6]]); p.add(2, T.STONE_L, [[-2, -2.3], [-1.55, -2.95], [-1.75, -2.25]]);
  shape(p, 3, T.LEAF_D, chaikin([[-2, -2.2], [-1.2, -2], [-0.5, -2.3], [-0.9, -1.6], [-0.7, -1.2], [-1.6, -1.4], [-2.4, -1.5]], 1), 0.07); // zerrissener Wimpel
  shadow(p, -0.6, 0.3, 1.6); shield(p, -0.7, 0.35, 1.05, T.LEAF_D, { mark: "ross", flat: 0.85, broken: true });
  shield(p, 1.7, 1, 1, T.TOWER_D, { flat: 0.55, rim: T.ROCK_D, boss: T.TOWER_D });
  p.group(); p.add(0, T.WHITE, chaikin([[1.35, 0.7], [1.3, 0.42], [1.55, 0.4], [1.85, 0.36], [2.02, 0.44], [1.98, 0.72], [1.65, 0.82]], 1)); for (const [a, b] of [[1.4, 1.34], [1.58, 1.56], [1.76, 1.8], [1.93, 2.04]]) line(p, 0, T.WHITE, [[a, 0.48], [b, 0.08]], 0.13, 0.1); line(p, 0, T.WHITE, [[1.36, 0.68], [1.02, 0.42]], 0.13, 0.09); // die weiße Hand
  helm(p, -2.7, 1, 0.75, -1); sword(p, 3.2, 1.2, 0.15, 1.9, { broken: true });
  p.group(); arrow(p, 0, [0.7, -1.5], [0.3, 0.2], T.TOWER_D); arrow(p, 0, [-3.4, -0.6], [-3, 0.6], T.TOWER_D); grass(p, 0, 1, 4.6, 0.5, 26, 0.8, [T.THATCH_D, T.MOSS, T.HILL_D]);
}

/** Ein einzelnes Grab im Schatten der Burg: Hügel, Schild und Helm eines Hauptmanns. */
function hama(p) {
  mound(p, 0, 0.3, 3.1, 1.5); shadow(p, 0.4, -0.5, 0.9);
  p.group(); rod(p, 0, T.BARK, [[-0.95, -0.7], [-1.05, -4.6]], 0.17, 0.13); p.add(2, T.STONE_L, [[-1.2, -4.5], [-1.07, -5.3], [-0.9, -4.5]]); shape(p, 1, T.LEAF_D, chaikin([[-0.95, -4.3], [0.2, -4], [0.9, -4.25], [0.5, -3.6], [0.7, -3.1], [-0.2, -3.2], [-0.95, -3]], 1), 0.07);
  shield(p, 0.4, -0.75, 0.75, T.LEAF_D, { mark: "ross" }); helm(p, -1.9, 0.5, 0.62, -1); sword(p, 1.2, 0.35, 0.05, 2);
  boulder(p, 2.7, 0.7, 0.8, 0.4); boulder(p, -2.9, 0.7, 0.7, 0.35); grass(p, 0, 0.8, 3.5, 0.3, 22, 0.7, [T.MOSS, T.HILL_D, T.LEAF_D]);
}

/** Mulde am Fuß von Dol Baran: Einer schläft fest, der Hobbit kniet über dem Bündel mit der dunklen Kugel. */
function dolBaran(p) {
  boulder(p, 4.6, -1, 3, 2, undefined, 1); boulder(p, -5, -0.8, 2, 1.2, undefined, 1); ferns(p, -3.4, -1.1, 1.05, 6); ferns(p, 2.8, -1.4, 0.9, 5);
  worn(p, 0, 0.5, 4.6, 1, T.THATCH_D, 6);
  shadow(p, -2.6, 0.7, 2.6, 0.5); const q = sub(p, -2.8, 0.7, 1.15).group(); // Gandalf unter dem weißen Mantel
  shape(q, 0, T.WHITE_D, chaikin([[-1.5, 0.05], [-1.35, -0.75], [-0.4, -1.05], [1, -0.75], [2.1, -0.4], [2.2, 0.08]], 1), 0.1); for (const c of [[[-0.9, -0.75], [0, -0.35], [1.2, -0.15]], [[-0.2, -0.95], [0.6, -0.55], [1.7, -0.35]]]) line(q, 2, T.STONE, chaikin(c, 1, false), 0.1, 0.03);
  shape(q, 3, T.SAND, oval(-1.65, -0.42, 0.34, 0.3, 11), 0.07); q.add(5, T.WHITE, chaikin([[-1.95, -0.5], [-1.75, -0.8], [-1.3, -0.65], [-1.4, -0.5], [-1.7, -0.6]], 1)); q.add(5, T.WHITE, chaikin([[-1.75, -0.25], [-1.4, -0.3], [-1.1, 0.05], [-1.6, 0.1]], 1));
  p.group(); p.add(0, T.GLOW, oval(2.1, 0.1, 2.5, 1.7, 18), fx({ a: 0.4, soft: true }));
  folk(p, 0.9, 1.2, 0.8, T.LEAF_D, { sit: true, hair: T.BARK, lean: -2 });
  p.group(); shape(p, 0, T.STONE_L, chaikin([[1.5, 1.2], [1.8, 0.4], [2.6, 0.15], [3.5, 0.45], [3.9, 1.2], [2.7, 1.45]], 1), 0.09); for (const c of [[[2, 0.6], [2.3, 1.2]], [[3.3, 0.6], [3.2, 1.2]]]) line(p, 2, T.STONE, c, 0.1, 0.03);
  shape(p, 3, T.INK, oval(2.65, 0.32, 0.66, 0.63, 18), 0.1); p.add(5, T.LAVA, oval(2.72, 0.42, 0.3, 0.22, 11), fx({ a: 0.9, soft: true })); p.add(6, T.LAVA_H, oval(2.74, 0.44, 0.12, 0.08, 8)); p.add(6, T.WHITE, oval(2.42, 0.06, 0.13, 0.09, 7)); // die Kugel mit rotem Kern
  grass(p, 0, 1.7, 5.2, 0.3, 30, 0.75, [T.MOSS, T.THATCH_D, T.HILL_D]);
}

export const DETAILS = [
  {
    id: "gondor-nah-pfeifenkraut", x: 3573, y: 1566, stage: 6, scale: 0.62, up: 2.4, down: 1.6, half: 4.6, clear: "all", days: [164, 178],
    name_de: "Fässer aus dem Südviertel", name_en: "Barrels from the Southfarthing",
    text_de: "Zwei Fässer, von der Flut angeschwemmt und mit einem Brandzeichen aus dem Auenland. Wie kommt bestes Pfeifenkraut in Sarumans Vorräte? Wer nachdenkt, macht sich Sorgen um die Heimat.",
    text_en: "Two barrels washed up by the flood, branded in the Shire. How did the finest pipe-weed get into Saruman's stores? Anyone who thinks it over starts to worry about home.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 9", draw: pipeweed,
  },
  {
    id: "gondor-nah-sattelzeug", x: 3732, y: 1687, stage: 6, scale: 0.58, up: 3.8, down: 0.8, half: 5, clear: true,
    name_de: "Sattel und Zaumzeug", name_en: "Saddle and Bridle",
    text_de: "Leichtes, gut gefettetes Leder, die Decke grün mit goldener Kante. In der Mark lernt man, das Pferd zu versorgen, ehe man an sich selbst denkt.",
    text_en: "Light, well-oiled leather and a green cloth edged with gold. In the Mark you learn to see to your horse before you think of yourself.",
    canon: "frei", source: "Frei ergänzt (belegt: das Reitervolk und seine Pferde in Buch III, Kapitel 2; erfunden: dieser Sattelplatz)", draw: saddlery,
  },
  {
    id: "gondor-nah-raeder", x: 3519, y: 1586, stage: 5, scale: 0.5, up: 5.2, down: 1.8, half: 7, place: "Fords of Isen", days: [163, 400],
    name_de: "Räder in der Schlacke", name_en: "Wheels in the Slag",
    text_de: "Ein eisernes Schaufelrad, umgeworfen neben einem aufgebrochenen Schacht. Tag und Nacht trieb Saruman hier Hämmer und Blasebälge an. Räder und Feuer verstand er, wachsende Dinge nicht mehr.",
    text_en: "An iron wheel, thrown over beside a broken shaft. Saruman drove hammers and bellows here by day and night. Wheels and fire he understood; growing things no longer.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4 und 9", draw: wheel,
  },
  {
    id: "gondor-nah-entspur", x: 3597, y: 1590, stage: 5, scale: 0.5, up: 2.8, down: 3.4, half: 10.6, flat: true, days: [162, 172],
    name_de: "Schritte wie von Bäumen", name_en: "Footprints like Trees",
    text_de: "Tiefe Tritte mit langen Zehen, jeder länger als ein Mann. In der Tiefe steht schon Wasser. Hier gingen die Ents, und sie hatten es zum ersten Mal seit Menschengedenken eilig.",
    text_en: "Deep prints with long toes, each longer than a man. Water already stands in them. Ents passed this way, and for the first time in living memory they were in a hurry.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4 und 9", draw: entTracks,
  },
  {
    id: "gondor-nah-moosquelle", x: 3690, y: 1530, stage: 5, scale: 0.55, up: 6.6, down: 2.2, half: 8.4, clear: true,
    name_de: "Die Quelle unter der Wurzel", name_en: "The Spring under the Root",
    text_de: "Aus einem hohlen Stumpf rinnt Wasser, kalt und klar. Zwei Hobbits tranken am Fangorn und fühlten sich gleich frischer. Baumbarts Trunk wirkt noch stärker, bis in die Haarspitzen.",
    text_en: "Water runs from a hollow stump, cold and clear. Two hobbits drank by the Entwash and at once felt fresher. Treebeard's own draught does more, down to the tips of the hair.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4", draw: mossSpring,
  },
  {
    id: "gondor-nah-hochbord", x: 3668, y: 1561, stage: 4, scale: 0.58, up: 9.8, down: 1.6, half: 11.4, clear: "all", off_mountain: true,
    name_de: "Die Felsstufe im Wald", name_en: "The Shelf in the Forest",
    text_de: "Eine grobe Treppe führt auf einen Absatz im Fels, oben steht ein knorriger Stumpf. Zwei Hobbits kletterten hinauf, um die Sonne zu sehen. Der Stumpf hatte Augen.",
    text_en: "A rough stair climbs to a shelf in the rock, where a gnarled stump stands. Two hobbits went up to find the sun. The stump had eyes.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4", draw: treeShelf,
  },
  {
    id: "gondor-nah-feldlager", x: 3708, y: 1620, stage: 4, scale: 0.52, up: 6, down: 2.6, half: 9.2, clear: true, days: [156, 159],
    name_de: "Éomers Reiter lagern", name_en: "Éomer's Riders Encamped",
    text_de: "Ohne Befehl des Königs ist die Schar aus dem Osten der Mark aufgebrochen. Sie rastet kurz und mit gesattelten Pferden: Irgendwo voraus laufen die Orks mit ihrer Beute.",
    text_en: "The company from the east of the Mark rode out without the king's leave. They rest briefly, horses close at hand: somewhere ahead the Orcs are running with their prize.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2 und 3", draw: camp,
  },
  {
    id: "gondor-nah-schmiede", x: 3753, y: 1712, stage: 5, scale: 0.5, up: 9, down: 1.8, half: 8, place: "Aldburg", clear: true,
    name_de: "Der Hufschmied von Aldburg", name_en: "The Farrier of Aldburg",
    text_de: "Die Esse glüht, ein Brauner hält geduldig den Huf hin. Vor dem Aufbruch nach Süden wird jedes Eisen geprüft. Verliert ein Pferd eines, verliert der Reiter das Heer.",
    text_en: "The forge glows while a bay patiently lends a hoof. Every shoe is tested before the ride south. If a horse casts one, its rider loses the host.",
    canon: "frei", source: "Frei ergänzt (belegt: Aldburg als alter Sitz Eorls in den Nachrichten aus Mittelerde; erfunden: die Schmiede)", draw: forge,
  },
  {
    id: "gondor-nah-aufgebot", x: 3731, y: 1723, stage: 4, scale: 0.5, up: 7, down: 2.8, half: 9.6, clear: "all", days: [168, 171],
    name_de: "Das Aufgebot der Mark", name_en: "The Muster of the Mark",
    text_de: "Zelt neben Zelt und Pferde in langen Reihen: Die Mark sammelt sich, noch ehe der König aus den Bergen kommt. Sechstausend Speere werden es am Ende sein, weniger als erhofft.",
    text_en: "Tent beside tent and horses in long lines: the Mark is gathering before the king comes down from the hills. In the end there will be six thousand spears, fewer than hoped.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 3", draw: muster,
  },
  {
    id: "gondor-nah-fohlen", x: 3787, y: 1694, stage: 5, scale: 0.5, up: 5.8, down: 1.6, half: 5.2,
    name_de: "Die ersten Schritte", name_en: "First Steps",
    text_de: "Ein Fohlen, keine Stunde alt, sucht seine vier Beine zusammen. In den östlichen Weiden der Mark wächst nach, was die Raubzüge aus Mordor gestohlen haben. Rappen nahmen sie am liebsten.",
    text_en: "A foal not yet an hour old gathers its four legs. The eastern pastures of the Mark replace what the raiders of Mordor have stolen. Black horses they liked best.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2 (Pferderaub der Orks)", draw: foal,
  },
  {
    id: "gondor-nah-furten", x: 3560, y: 1624, stage: 6, scale: 0.6, up: 3.6, down: 1.6, half: 4.7, place: "Helm's Deep", days: [155, 176],
    name_de: "Pferd und weiße Hand", name_en: "Horse and White Hand",
    text_de: "Zwei Schilde liegen im Gras, der eine grün mit weißem Pferd, der andere schwarz mit weißer Hand. An den Furten fiel Théodred, der Sohn des Königs.",
    text_en: "Two shields lie in the grass, one green with a white horse, one black with a white hand. At the Fords fell Théodred, the king's son.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Schlachten an den Furten des Isen", draw: fords,
  },
  {
    id: "gondor-nah-hama", x: 3615, y: 1668, stage: 6, scale: 0.6, up: 5.4, down: 1.2, half: 3.6, days: [165, 400],
    name_de: "Hámas Grab", name_en: "Háma's Grave",
    text_de: "Er hütete die Tür des Königs und fiel vor dem Tor der Hornburg. Man legte ihn allein in ein Grab, und Théoden warf die erste Erde darauf.",
    text_en: "He kept the king's door and fell before the gate of the Hornburg. They laid him in a grave alone, and Théoden cast the first earth upon it.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 8", draw: hama,
  },
  {
    id: "gondor-nah-dol-baran", x: 3531, y: 1621, stage: 6, scale: 0.6, up: 3.6, down: 2.2, half: 6.8, place: "Grimslade", days: [164, 167],
    name_de: "Die Kugel im Mantel", name_en: "The Globe in the Cloak",
    text_de: "Unter dem letzten Hügel des Nebelgebirges schläft das Lager. Einer liegt wach und denkt an die schwere, dunkle Kugel. Nur ein Blick, was sollte daran schaden?",
    text_en: "Below the last hill of the Misty Mountains the camp is asleep. One lies awake, thinking of the dark and heavy globe. Only one look: what harm could it do?",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 11", draw: dolBaran,
  },
];
