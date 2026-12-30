/**
 * Runde 2: neue Szenen dort, wo es zwischen den Orten leer war. Rhûn und Harad beschreibt Tolkien kaum, das meiste
 * hier ist deshalb frei und auf der Karte so gekennzeichnet.
 */

import { TONE as T, chaikin, lerp } from "../../hires_art.js";
import { line, oval, shape, soil } from "../../hires_kit.js";
import { hearth, jars, plume } from "./bau.js";
import { wehe } from "./nah_neu.js";
import { HALB, HAUCH, SCHEIN, fels, halme, kies, r, reif, tuch } from "./nah_teile.js";
import { banner } from "./szenen.js";
import { camel, dust, oliphaunt, placed, prints, southron, steppeHorse, tube } from "./wesen.js";

const wurf = (p, x0, x1, y, h) => p.add(0, T.SHADOW, [[x0, y], [x1, y + 0.1], [x1 + h * 0.55, y - h * 0.24], [x0 + h * 0.6, y - h * 0.26]]);
const strich = (p, l, t, pts, w = 0.2, e = 0.06) => line(p, l, t, chaikin(pts, 2, false), w, e);

// ---------------------------------------------------------------------------------------------- Mûmakil
/** Last auf dem Rücken eines Mûmaks: Decke mit Zacken, Gurte, verschnürte Ballen. Maße wie in oliphaunt. */
function last(p, x, y, k, s, tone, reiter) {
  const at = placed(x, y, k, s); p.group();
  shape(p, 0, tone, at([[-9, -16.6], [-4.4, -18.6], [0.6, -17.8], [3, -18.2], [3.4, -11.4], [1.8, -9.8], [0.2, -11.2], [-1.6, -9.6], [-3.4, -11], [-5.2, -9.6], [-7, -11], [-8.8, -10]]), 0.18 * k + 0.04);
  line(p, 2, T.GOLD_D, at([[-8.8, -12.6], [-3, -12.2], [3.3, -12.8]]), 0.5 * k); for (const u of [-6.4, 0.8]) line(p, 3, T.BARK_D, at([[u, -17.6], [u + 0.2, -7.4]]), 0.5 * k);
  p.group(); for (const [a, b, w, h, t] of [[-7.6, -16.8, 4.4, 3.6, T.THATCH_D], [-3, -17.8, 4.6, 4, T.EARTH], [-5.4, -20.4, 4.6, 3, T.BARK_L]]) { shape(p, a === -5.4 ? 4 : 0, t, at(chaikin([[a, b], [a - 0.3, b - h * 0.8], [a + 0.6, b - h], [a + w - 0.4, b - h * 0.95], [a + w, b - 0.3]], 1)), 0.16 * k + 0.04); for (const f of [0.3, 0.7]) line(p, a === -5.4 ? 6 : 2, T.BARK_D, at([[a + w * f, b], [a + w * f, b - h]]), 0.3 * k); }
  if (reiter) southron(p, ...at([[8.4, -21.4]])[0], k * 0.44, s, { pose: "sit", robe: T.ROOF_RD, scarf: T.WHITE_D });
}
/** Zug der Mûmakil durch die Dünen: der alte Bulle voran, Führer zu Fuß, eine Spur wie eine Straße. */
export function duneTrain(p) {
  p.group(); wehe(p, 0, 2.6, 34, 4.6, T.SAND_D, SCHEIN); prints(p, [[-37, 4.6], [-20, 3.8], [0, 4.4], [16, 3.2]], 3.2, 1, T.BARK);
  oliphaunt(p, -20.6, -1.8, 0.5, 1, { step: true }); last(p, -20.6, -1.8, 0.5, 1, T.ROOF_BD, false); dust(p, -29, -2.6, 5, 1.8, T.SAND_D);
  oliphaunt(p, -4, 0.4, 0.66, 1, { step: true }); last(p, -4, 0.4, 0.66, 1, T.EARTH, true); dust(p, -13.4, -0.2, 4.4, 1.6, T.SAND_D);
  oliphaunt(p, 17, 3.2, 0.86, 1, { trunk: "up", step: true }); last(p, 17, 3.2, 0.86, 1, T.ROOF_RD, true); dust(p, 5.4, 2.4, 5, 1.8, T.SAND_D);
  for (const [x, y, s, t, c, o] of [[33.6, 5, 1, T.TOWER_M, T.ROOF_R, { spear: true }], [30.4, 5.6, 1, T.EARTH, T.WHITE_D, {}], [5.6, 5.4, 1, T.ROOF_BD, T.SAND, { spear: true }], [-10.6, 3.4, 1, T.STONE, T.ROOF_RD, {}], [-26.4, 1, 1, T.BARK, T.WHITE_D, { spear: true }]]) southron(p, x, y, 0.42, s, { robe: t, scarf: c, ...o });
  p.group(); wehe(p, -14, 5.4, 11, 1.2, T.SAND, SCHEIN); wehe(p, 14, 6.4, 13, 1.2, T.SAND, SCHEIN); for (const [x, y, l] of [[-30, 6.6, 11], [-4, 7.4, 13], [18, 7.6, 11]]) strich(p, 1, T.HATCH, [[x, y], [x + l * 0.4, y - 0.4], [x + l, y - 0.1]], 0.2, 0.05);
}
/** Mûmakil im Tal von Fern-Harad: Kuh und Kalb am Schlamm, ein Bulle reibt sich am Stamm. */
export function valleyHerd(p) {
  soil(p, 0, 1.6, 25, 4, T.EARTH);
  p.group(); p.add(0, T.SHADOW, oval(19.6, 0.2, 5, 1, 12)); shape(p, 1, T.BARK, tube([[18, 0.4, 2.8], [18.4, -5, 1.9], [17.4, -11, 1.5], [18.2, -16, 1.1]], 2), 0.2); strich(p, 3, T.BARK_L, [[17.4, -0.4], [17.7, -6], [16.9, -11]], 0.36, 0.1); p.add(3, T.BARK_L, chaikin([[17.4, -5.4], [18.6, -5.2], [18.5, -8.6], [17.2, -8.8]], 1)); // blanke Stelle, von Generationen gescheuert
  for (const [x, y, w] of [[13.4, -16.6, 6.6], [22.6, -17.4, 6.4], [17.6, -20, 7.6]]) { shape(p, 4, T.LEAF_D, chaikin([[x - w, y + 0.6], [x - w * 0.5, y - 1.6], [x + w * 0.2, y - 2], [x + w, y + 0.2], [x + w * 0.5, y + 0.9], [x - w * 0.3, y + 0.7]], 2), 0.17); p.add(6, T.LEAF_M, chaikin([[x - w * 0.8, y - 0.1], [x - w * 0.4, y - 1.3], [x + w * 0.3, y - 1.6], [x + w * 0.4, y - 0.8]], 1)); }
  oliphaunt(p, 6.4, -0.8, 0.64, 1);
  p.flat(() => {
  p.group(); shape(p, 0, T.EARTH, chaikin([[-24.6, 3.6], [-19, 1.6], [-9, 1.8], [-2.6, 3.4], [-6, 5.6], [-18, 5.8]], 2), 0.14); p.add(2, T.WATER, chaikin([[-22, 3.7], [-17.6, 2.5], [-10, 2.6], [-5, 3.6], [-8, 4.7], [-17, 4.9]], 2)); for (const c of [[[-19, 3.4], [-15, 3.2], [-11.4, 3.5]], [[-15, 4.3], [-10, 4.1]]]) line(p, 3, T.WATER_L, c, 0.24, 0.08);
  });
  oliphaunt(p, -18.6, 1.2, 0.68, 1, { trunk: "down" }); oliphaunt(p, 0.6, 4.6, 0.32, -1, { calf: true });
  p.group(); for (const [x, y] of [[-22, -11.4], [-19.6, -11.7], [3.4, -12.6], [-3.4, 6], [10, 4.4]]) { p.add(0, T.WHITE, chaikin([[x - 0.8, y], [x - 0.2, y - 0.8], [x + 0.3, y - 0.8], [x + 0.6, y - 1.6], [x + 0.9, y - 1.5], [x + 0.6, y - 0.4], [x + 0.1, y + 0.1]], 1)); line(p, 1, T.GOLD_D, [[x + 0.9, y - 1.5], [x + 1.4, y - 1.4]], 0.14, 0.04); line(p, 0, T.TOWER_M, [[x, y], [x + 0.05, y + 0.7]], 0.1); } // Reiher
  prints(p, [[-1, 6.4], [6, 6], [14, 2.4], [22, 2.6]], 2.6, 0.8, T.BARK); halme(p, -24, 4.2, 9, 2.2, T.LEAF_D, 1.6); halme(p, -3, 5.4, 7, 1.7, T.LEAF_D, 1.4); halme(p, 13, 1.6, 12, 2, T.LEAF_D, 2.4);
}

// ---------------------------------------------------------------------------------------------- Mordor und Harondor
/** Abbruchkante auf Gorgoroth: Die Ebene bricht ein, unten liegt Schutt, tief im Riss glimmt es. */
export function brokenEdge(p) {
  const kante = [[-19, 0.4], [-17.6, -1.2], [-13, -1.6], [-11.8, -3.4], [-6.6, -3], [-5.6, -4.4], [-3.8, -4], [0.8, -4.8], [2, -3], [7.6, -3.7], [8.8, -2.2], [12.4, -2.6], [15.8, -0.8], [19.4, 0.8]];
  const fuss = kante.map(([x, y], i) => [x + (i % 2 ? 0.5 : -0.3), y + Math.sin((i / 13) * Math.PI) * [4, 3.6, 5.4, 6.6, 5, 7.2, 6.4, 6.9, 4.6, 5.6, 3.8, 4.8, 3, 2][i] + 0.2]);
  p.flat(() => {
  p.group(); wehe(p, -1, -2.6, 18, 2.8, T.MORD_M, HAUCH); // die Wand selbst verdeckt das helle Band der Karte
  p.add(2, T.TOWER_D, chaikin([[-17, 0.6], [-6, -1], [8, -1], [17, 1.2], [10, 5.6], [-1, 6.6], [-11, 5]], 2), SCHEIN); // Schatten in der Tiefe
  });
  p.panel(0, 0.6, () => {
  p.group(); shape(p, 0, T.TOWER_D, [...kante, ...fuss.slice().reverse()], 0.13); // Wand
  for (let i = 0; i < 13; i++) { const [a, b, c, d] = [kante[i], kante[i + 1], fuss[i + 1], fuss[i]]; p.add(2, [T.TOWER_M, T.MORD_M, T.TOWER_M, T.ASH, T.MORD_M][i % 5], [a, b, [lerp(b[0], c[0], 0.8), lerp(b[1], c[1], 0.8)], [lerp(a[0], d[0], 0.6) + 0.5, lerp(a[1], d[1], 0.62)]]); line(p, 3, T.INK, [[b[0], b[1]], [lerp(b[0], c[0], 0.9), lerp(b[1], c[1], 0.9)]], 0.17, 0.05); }
  for (let i = 0; i < 13; i++) line(p, 4, i % 4 === 2 ? T.STONE : T.ROCK_D, [kante[i], kante[i + 1]], 0.2, 0.06); // Licht nur auf der Kante, nicht als Band
  }, { front: true }); // von hinten sieht man nur die Kante der Ebene
  p.group(); for (let i = 0; i < 24; i++) { const u = p.rng(), j = 1 + Math.floor(u * 11), [x, y] = fuss[j], s = r(p, 0.5, 1.7); fels(p, x + r(p, -2.6, 2.6), y + r(p, -0.4, 2.2), s * r(p, 0.8, 1.7), s * r(p, 0.5, 1), i % 3 ? T.MORD_M : T.ASH, T.TOWER_M, T.ROCK_D, 0.1); }
  p.flat(() => {
  strich(p, 2, T.LAVA, [[-3.6, 3.7], [-1, 4.4], [1.6, 3.9], [4.4, 4.7]], 0.46, 0.1); strich(p, 3, T.LAVA_H, [[-2.6, 3.95], [-0.8, 4.35], [1.4, 3.95]], 0.18, 0.05); p.add(1, T.GLOW, oval(0.6, 4.1, 5.4, 1.4, 14), HAUCH);
  });
  p.flat(() => {
  p.group(); for (const c of [[[-9, -4.4], [-7.6, -6.2], [-8.4, -7.4], [-6.6, -8.6]], [[6, -4.6], [7.4, -5.8], [6.9, -7]], [[12, -3.4], [14, -4.8], [15.8, -4.6]]]) strich(p, 1, T.INK, c, 0.34, 0.06); // Risse laufen in die Ebene
  });
  plume(p, 1.4, 3.4, 0.8); kies(p, 0, 6.6, 17, 1.6, 20, [T.ROCK_D, T.ASH, T.TOWER_M]);
}
/** Grenzhaus in Harondor: Gondors Mauerwerk, ausgebrannt, über dem Tor beide Zeichen, keines ganz. */
export function borderHouse(p) {
  soil(p, 0, 0.8, 14, 3.2, T.EARTH); p.group(); wurf(p, -9.6, 9.6, 0.8, 8);
  shape(p, 0, T.STONE_L, [[-9.6, 1], [-9.6, -5.4], [-8.4, -5.8], [-8.2, -7], [-6.4, -7.2], [-6.2, -6.4], [-3.8, -8.8], [-1.6, -6.6], [0.4, -6.2], [0.6, -4.8], [2.6, -4.6], [2.8, 1]], 0.18); // Giebelwand
  p.add(2, T.STONE, [[-1.2, 0.9], [-1.2, -6.5], [0.3, -6.1], [0.5, -4.7], [2.5, -4.5], [2.7, 0.9]]); shape(p, 1, T.STONE, [[2.8, 1], [2.8, -4.2], [5, -3.6], [5.4, -2.4], [7.4, -2.6], [7.8, -1.2], [9.4, -1], [9.8, 1]], 0.17); p.add(3, T.ASH, [[7, 0.9], [7, -2.5], [7.4, -2.5], [7.7, -1.1], [9.3, -0.9], [9.6, 0.9]]);
  for (let i = 0; i < 34; i++) { const y = 0.3 - Math.floor(i / 7) * 1.25, x = -9 + (i % 7) * 1.7 + (Math.floor(i / 7) % 2) * 0.8; if (p.rng() < 0.4) continue; line(p, 3, T.HATCH, [[x, y], [x + 1.4, y]], 0.12, 0.07); line(p, 3, T.HATCH, [[x + 1.4, y], [x + 1.4, y - 0.9]], 0.1, 0.06); }
  shape(p, 4, T.TOWER_D, chaikin([[-5.6, 1], [-5.6, -2.4], [-4.7, -3.9], [-3.8, -4.2], [-2.9, -3.9], [-2, -2.4], [-2, 1]], 1), 0.15); for (const [x, y] of [[-7.8, -3.4], [0.4, -2.6]]) { shape(p, 4, T.TOWER_D, chaikin([[x - 0.7, y + 1], [x - 0.7, y - 0.6], [x, y - 1.3], [x + 0.7, y - 0.6], [x + 0.7, y + 1]], 1), 0.11); p.add(5, T.INK, chaikin([[x - 0.6, y - 0.8], [x - 0.9, y - 2.4], [x + 0.1, y - 3.2], [x + 0.6, y - 1.6], [x + 0.7, y - 0.8]], 2), HAUCH); } // Ruß über den Fenstern
  p.group(); shape(p, 0, T.TOWER_M, chaikin([[-4.6, -5], [-4.6, -6.7], [-3.8, -7], [-3, -6.7], [-3, -5], [-3.8, -4.4]], 1), 0.1); line(p, 2, T.STONE_L, [[-3.8, -4.7], [-3.8, -6.4]], 0.14); for (const s of [-1, 1]) line(p, 2, T.STONE_L, [[-3.8, -5.4], [-3.8 + s * 0.5, -6]], 0.12); strich(p, 3, T.ROOF_R, [[-5, -4.4], [-4.2, -5], [-4.4, -5.8], [-3.4, -6], [-3, -6.8], [-2.4, -6.9]], 0.34, 0.2); // Baum, darüber die Schlange
  for (const [a, b] of [[[-9, -5.6], [3.6, 0.8]], [[-0.4, -6], [6.2, 0.6]], [[3, -4.2], [8.2, 1.4]]]) { line(p, 4, T.INK, [a, b], 0.6, 0.5); line(p, 5, T.TOWER_M, [a, b], 0.4, 0.32); } // verkohlte Sparren
  p.group(); southron(p, -11.4, 2.2, 0.46, 1, { spear: true, robe: T.ROOF_RD, scarf: T.TOWER_M }); steppeHorse(p, 11.8, 2.6, 0.44, -1, { pose: "graze", coat: T.BARK_L, rug: T.ROOF_RD }); for (const [x, y, s] of [[-7, 2, 1.4], [3.4, 2.2, 1.9], [6, 2.8, 1.2], [-1, 2.8, 1]]) fels(p, x, y, s * 1.3, s * 0.8, T.STONE_L, T.STONE, T.WHITE_D, 0.12);
  halme(p, -4, 1.4, 9, 1.6, T.LEAF_D, 1.6); halme(p, 8.6, 1.6, 8, 1.7, T.THATCH_D, 1.6); halme(p, -9.8, 1.6, 7, 1.5); kies(p, 0, 2.6, 10, 0.7, 12);
}
/** Straßenrand vor der Isenmünde: Zwei Schilde und Helme liegen im Graben, die Spur des Trupps ging weiter. */
export function roadsideShields(p) {
  p.flat(() => {
  p.group(); wehe(p, 0, 0.4, 10.6, 3.2, T.MORD_M); for (let i = 0; i < 26; i++) { const x = -10 + i * 0.8; p.add(1, T.TOWER_D, oval(x + r(p, -0.2, 0.2), -1.6 + r(p, -0.7, 0.6) - x * 0.06, 0.44, 0.17, 7), HALB); } // festgestampft von eisernen Schuhen
  p.group(); p.add(0, T.TOWER_D, chaikin([[-9, 1.4], [-4, 0.5], [4, 0.6], [9.4, 1.6], [4, 3], [-5, 3]], 2), HALB); // Graben
  for (const [x, y, a, t] of [[-3.4, 1.7, -0.4, T.TOWER_M], [1.8, 2.1, 0.3, T.ROCK_D]]) { p.add(1, T.INK, oval(x + 0.4, y + 0.5, 2.4, 0.9, 16), HALB); const e = oval(0, 0, 2.2, 1.15, 20).map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]); shape(p, 2, T.ASH, e, 0.14); p.add(4, t, e.map(([u, v]) => [lerp(x, u, 0.84), lerp(y, v, 0.84)])); p.add(5, T.ROOF_RD, chaikin([[x - 1, y + 0.04], [x, y - 0.5], [x + 1, y + 0.04], [x, y + 0.5]], 2)); p.add(6, T.INK, oval(x, y, 0.16, 0.42, 9)); line(p, 5, T.STONE, [[x - 1.7, y - 0.4], [x - 0.9, y - 0.7]], 0.12, 0.04); } // das Auge auf schwarzem Blech
  });
  for (const [x, y, s] of [[-0.8, 0.9, 1], [5, 1.8, -1]]) { p.group(); p.add(0, T.SHADOW, oval(x + 0.3, y + 0.1, 1.3, 0.3, 10)); shape(p, 1, T.ASH, chaikin([[x - 1 * s, y], [x - 1.1 * s, y - 1], [x - 0.2 * s, y - 1.8], [x + 0.9 * s, y - 1.2], [x + 1 * s, y - 0.1]], 1), 0.13); p.add(3, T.STONE, chaikin([[x - 0.8 * s, y - 0.9], [x - 0.2 * s, y - 1.6], [x + 0.2 * s, y - 1.5], [x - 0.3 * s, y - 0.8]], 1)); line(p, 3, T.TOWER_D, [[x + 0.1 * s, y - 1.7], [x + 0.1 * s, y - 0.1]], 0.2); shape(p, 1, T.STONE, [[x - 0.6 * s, y - 1.5], [x - 1.3 * s, y - 2.4], [x - 0.1 * s, y - 1.8]], 0.09); }
  p.flat(() => {
  p.group(); line(p, 0, T.INK, [[6.6, 2.6], [10, 0.4]], 0.4); line(p, 1, T.BARK, [[6.6, 2.6], [10, 0.4]], 0.24); strich(p, 1, T.BARK_L, [[-7.4, 2.2], [-6.4, 1.6], [-5.8, 2.4], [-6.8, 2.8], [-7.8, 2.3]], 0.2, 0.12);
  });
  prints(p, [[3.4, 3.2], [0.6, 4], [-3.6, 4.3], [-8, 4]], 0.9, 0.24, T.TOWER_D); kies(p, 0, 2.4, 9, 1, 15, [T.ROCK_D, T.ASH, T.TOWER_M]);
}
/** Marke eines Orks: gelochtes Blech an einem Riemen, über einen Stein geworfen, darum die Peitsche. */
export function orcTagStone(p) {
  soil(p, 0, 0.4, 6.4, 1.8, T.MORD_D); p.card(-0.4, 0.9, () => {
  fels(p, -0.4, 0.9, 7, 3.4, T.ROCK_D, T.TOWER_M, T.ASH, 0.15);
  p.group(); strich(p, 0, T.INK, [[-3, -1.2], [-1.4, -2.7], [0.4, -2.4], [1, -1.6]], 0.42, 0.36); strich(p, 1, T.BARK_L, [[-3, -1.2], [-1.4, -2.7], [0.4, -2.4], [1, -1.6]], 0.24, 0.2);
  shape(p, 2, T.STONE, [[0.1, -1.7], [2, -1.9], [2.5, -1.4], [2.4, 0.4], [0.2, 0.6], [-0.2, 0]], 0.15); p.add(4, T.STONE_L, [[0.1, -1.6], [1.9, -1.8], [2.2, -1.5], [0.2, -1.2]]); p.add(4, T.INK, oval(0.9, -1.45, 0.16, 0.14, 7)); for (let i = 0; i < 5; i++) line(p, 5, T.INK, [[0.4 + i * 0.36, -0.7], [0.42 + i * 0.36, 0.1]], 0.15, 0.1); line(p, 5, T.INK, [[0.2, -0.1], [2.1, -0.5]], 0.13, 0.08); p.add(5, T.ROOF_RD, chaikin([[1.8, 0.3], [2.4, -0.2], [2.3, 0.4]], 1));
  }, { slim: 0.7, fix: true });
  p.flat(() => {
  p.group(); const peitsche = [[-6, 2.2], [-4.4, 1.7], [-2, 2], [1, 2.4], [3.6, 1.6], [4.6, 0.6], [3.4, 0.4], [3.2, 1.4], [5.2, 2.2], [6.8, 1.6]]; strich(p, 0, T.INK, peitsche, 0.6, 0.14); strich(p, 1, T.EARTH, peitsche, 0.38, 0.06); line(p, 2, T.INK, [[-6.6, 2.4], [-4.4, 1.7]], 0.84, 0.7); line(p, 3, T.BARK, [[-6.6, 2.4], [-4.4, 1.7]], 0.6, 0.46); for (let i = 0; i < 4; i++) line(p, 4, T.THATCH_D, [[-6.3 + i * 0.5, 2.05 - i * 0.16], [-6.1 + i * 0.5, 2.55 - i * 0.16]], 0.13);
  });
  kies(p, 0, 1.8, 6, 0.8, 10, [T.ROCK_D, T.ASH, T.TOWER_M]);
}

// ---------------------------------------------------------------------------------------------- Harad
/** Schwarze Stele zweier Herren aus Umbar, umgestürzt bis auf den Stumpf. Schrift nur als Strichwerk. */
export function twoLords(p) {
  soil(p, 0, 0.8, 11, 3, T.SAND_D); p.group(); wurf(p, -5, 1.4, 0.6, 9); for (let i = 0; i < 2; i++) shape(p, i * 2, T.TOWER_M, [[-6 + i * 0.7, 1.4 - i * 0.7], [-5.8 + i * 0.7, 0.6 - i * 0.7], [2 - i * 0.7, 0.6 - i * 0.7], [2.4 - i * 0.7, 1.4 - i * 0.7]], 0.14);
  shape(p, 4, T.TOWER_M, [[-4.4, 0], [-4.2, -9.4], [-3.2, -10.6], [-1.6, -9.2], [-0.8, -7.8], [0.2, -7.2], [0.5, 0]], 0.18); p.add(6, T.TOWER_D, [[-1.4, -0.1], [-1.4, -9], [-0.8, -7.6], [0.1, -7.1], [0.4, -0.1]]); line(p, 6, T.STONE, [[-4.2, -0.3], [-4.05, -9.3], [-3.2, -10.4]], 0.18, 0.08);
  for (const x of [-3.5, -2.2]) { shape(p, 7, T.ASH, chaikin([[x - 0.5, -2.2], [x - 0.55, -5], [x - 0.3, -6.2], [x + 0.3, -6.2], [x + 0.55, -5], [x + 0.5, -2.2]], 1), 0.09); p.add(9, T.STONE, oval(x, -6.7, 0.36, 0.46, 9)); line(p, 9, T.STONE, [[x - 0.4, -7.1], [x, -7.7], [x + 0.4, -7.1]], 0.13); line(p, 9, T.STONE, [[x, -5.6], [x, -2.6]], 0.1, 0.05); } // zwei Gestalten mit hohen Helmen
  for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) line(p, 8, T.STONE, [[-3.9 + i * 0.46, -0.9 - k * 0.6], [-3.8 + i * 0.46, -1.3 - k * 0.6]], 0.1, 0.05);
  p.group(); p.add(0, T.SHADOW, chaikin([[2, 2.2], [9.6, 1.6], [10.2, 0.6], [4, 0.6]], 1)); shape(p, 1, T.TOWER_M, [[2.4, 2], [2.8, 0], [4.6, -0.8], [8.6, -1], [9.6, 0.2], [9.2, 1.6], [5, 2.4]], 0.17); p.add(3, T.ASH, [[2.9, 0], [4.6, -0.7], [8.5, -0.9], [8, -0.2], [4.6, 0.3]]); reif(p, 4, T.STONE, 6.6, 1, 0.8, 0.6, 0.15); line(p, 4, T.STONE, [[5.8, 1], [7.4, 1]], 0.12); // abgebrochene Spitze
  p.group(); wehe(p, -6, 1.8, 4.4, 1, T.SAND); wehe(p, 6.6, 2.6, 5, 0.9, T.SAND); strich(p, 1, T.EARTH, [[-9, 3.2], [-7, 2.6], [-5.6, 3.3], [-3.6, 2.7], [-2, 3.3], [0.4, 2.9]], 0.24, 0.08); // Schlangenspur
  southron(p, 11, 3, 0.46, -1, { robe: T.STONE, scarf: T.ROOF_RD, spear: true }); halme(p, 1.8, 1.4, 6, 1.2); kies(p, 0, 2.4, 9, 0.8, 13, [T.TOWER_M, T.SAND_D, T.STONE]);
}
/** Dornakazie mit den Nestern der Webervögel, darunter ruht jemand im Schatten. */
export function weaverTree(p) {
  soil(p, 0, 0.8, 13, 3, T.EARTH); p.group(); p.add(0, T.SHADOW, chaikin([[-9, 1.2], [0, -0.4], [14, -0.6], [17, 0.8], [8, 2.4], [-4, 2.4]], 2));
  for (const [c, l] of [[[[0, 0.8, 2.6], [0.3, -3.6, 1.7], [-0.8, -7, 1.4], [-4.6, -10.6, 0.8], [-9, -12.6, 0.3]], 1], [[[0.2, -4, 1.3], [2.8, -7.6, 1], [6.4, -10.6, 0.7], [11, -12.4, 0.25]], 0], [[[-0.6, -6.6, 1], [0.6, -10, 0.7], [1.2, -13.4, 0.3]], 0]]) shape(p, l, T.BARK, tube(c, 2), 0.17);
  strich(p, 3, T.BARK_L, [[-0.7, 0.4], [-0.4, -3.6], [-1.3, -6.9]], 0.34, 0.1);
  p.group(); for (const [x, y, w, t] of [[0.6, -14.6, 9, T.LEAF_D], [-8, -13, 6.6, T.LEAF_D], [9, -13, 6.8, T.LEAF_D]]) { shape(p, 0, t, chaikin([[x - w, y + 0.8], [x - w * 0.7, y - 0.8], [x - w * 0.2, y - 1.9], [x + w * 0.4, y - 1.7], [x + w, y + 0.3], [x + w * 0.5, y + 1.1], [x, y + 0.7], [x - w * 0.5, y + 1.2]], 2), 0.17); p.add(2, T.LEAF_M, chaikin([[x - w * 0.8, y], [x - w * 0.2, y - 1.6], [x + w * 0.4, y - 1.4], [x + w * 0.5, y - 0.6], [x - w * 0.2, y - 0.4]], 1)); for (let i = 0; i < 16; i++) p.add(3, i % 3 ? T.LEAF_Y : T.LEAF_D, oval(x + r(p, -w * 0.8, w * 0.8), y + r(p, -0.6, 0.6), 0.5, 0.2, 7)); }
  p.group(); for (const [x, y, k] of [[-9.6, -11.2, 1], [-7.4, -10.6, 1.15], [-5, -10.8, 0.9], [-2.6, -11.8, 1], [3, -12, 1], [5.4, -10.8, 1.2], [7.8, -11, 0.95], [10.4, -11.2, 1.1], [1, -12.6, 0.85]]) { line(p, 0, T.THATCH_D, [[x, y - 1.6], [x, y]], 0.14); shape(p, 1, T.THATCH, chaikin([[x - 0.2, y - 0.3], [x - 0.9 * k, y + 0.8 * k], [x - 0.7 * k, y + 1.9 * k], [x + 0.1, y + 2.1 * k], [x + 0.8 * k, y + 1.4 * k], [x + 0.6 * k, y + 0.3]], 2), 0.12); p.add(3, T.BARK_D, oval(x + 0.1, y + 1.7 * k, 0.34 * k, 0.24 * k, 8)); for (let i = 0; i < 3; i++) line(p, 3, T.THATCH_D, [[x - 0.6 * k, y + 0.6 + i * 0.4], [x + 0.5 * k, y + 0.4 + i * 0.4]], 0.09, 0.04); }
  for (const [x, y, s] of [[-3.8, -8.4, 1], [4, -8.4, -1], [12.6, -9.4, -1], [-11.8, -8.6, 1]]) { p.add(4, T.GOLD, chaikin([[x - 0.8 * s, y], [x, y - 0.4], [x + 0.7 * s, y - 0.1], [x, y + 0.3]], 1)); line(p, 5, T.TOWER_D, [[x - 0.1, y - 0.2], [x - 0.6 * s, y - 1.1]], 0.3, 0.06); } // Vögel im Flug
  southron(p, 3.6, 1.8, 0.5, -1, { pose: "sit", robe: T.ROOF_BD, scarf: T.SAND }); p.group(); line(p, 0, T.BARK_L, [[1.6, 1.4], [2, -5]], 0.17); p.add(1, T.STONE_L, [[1.8, -4.8], [2, -6], [2.2, -4.8]]); jars(p, 5.8, 2.2, 1); for (let i = 0; i < 7; i++) line(p, 0, T.THATCH, [[r(p, -8, 8), 2.4], [r(p, -8, 8) * 0.2 + i - 3, 2.7]], 0.05, 0.02); halme(p, -5, 1.4, 12, 1.9, T.THATCH_D, 2.4); halme(p, 9, 1.4, 10, 1.8, T.LEAF_D, 2.2);
}
/** Gerippe eines Mûmaks im Gras: Schädel mit Stoßzähnen, der Brustkorb höher als ein Haus. */
export function greatBones(p) {
  soil(p, 0, 1, 15, 3.4, T.EARTH); p.group(); p.add(0, T.SHADOW, chaikin([[-12, 1.8], [2, -0.2], [15, -0.4], [16, 1.6], [4, 2.8], [-8, 3]], 2), HALB);
  const rippe = (x, h, w, l, t) => { const c = chaikin([[x, -h * 0.94], [x + w * 0.9, -h * 0.8], [x + w * 1.1, -h * 0.35], [x + w * 0.5, 0.6]], 2, false); line(p, l, T.INK, c, 0.84, 0.34); line(p, l + 1, t, c, 0.6, 0.2); };
  p.group(); for (let i = 0; i < 6; i++) rippe(-6.4 + i * 1.9, 7.6 - Math.abs(i - 2) * 0.7, 2, 0, T.STONE); // ferne Rippen
  p.group(); const grat = [[-10.4, -3.4], [-7.6, -6.2], [-3, -7.6], [1.6, -7], [5, -5.4], [7.4, -3.4]]; for (const [i, [x, y]] of chaikin(grat, 1, false).entries()) { shape(p, i, T.WHITE_D, chaikin([[x - 0.9, y + 0.5], [x - 0.6, y - 0.5], [x - 0.1, y - 1.5], [x + 0.4, y - 0.5], [x + 0.9, y + 0.5], [x, y + 0.8]], 1), 0.12); }
  p.group(); for (let i = 0; i < 6; i++) if (i !== 3) rippe(-7.4 + i * 1.9, 7.4 - Math.abs(i - 2) * 0.7, -1.9, 0, T.WHITE_D); line(p, 2, T.INK, [[-3.6, 2.4], [1.6, 2]], 0.7, 0.4); line(p, 3, T.WHITE_D, [[-3.6, 2.4], [1.6, 2]], 0.46, 0.24); // eine Rippe liegt
  // Schädel nach rechts, Stoßzähne in weitem Bogen
  p.group(); shape(p, 0, T.STONE, tube([[11, -1.6, 1], [14.4, -0.4, 0.9], [17, -2, 0.6], [17.8, -5, 0.1]], 2), 0.14); shape(p, 1, T.WHITE_D, chaikin([[7, 1.4], [6.6, -2.2], [8, -5], [10.4, -5.6], [12.4, -4], [13, -1.2], [12, 0.6], [11.4, 2.2], [9.4, 2.2], [8.8, 0.8]], 2), 0.18); p.add(3, T.STONE, chaikin([[7, 1.2], [6.8, -1.8], [8.6, -1], [9.4, 0.8], [9.2, 2], [8.6, 0.9]], 1)); p.add(3, T.TOWER_M, chaikin([[11.6, -4], [12.5, -3.4], [12.6, -2.3], [11.8, -2.9]], 1)); p.add(3, T.TOWER_D, [[9.4, -0.9], [10.2, -1.5], [10.9, -0.9], [10.2, -0.3]]); for (const c of [[[8, -4.4], [8.8, -3], [8.4, -1.8]], [[9.8, -5.2], [10.2, -3.8]], [[11, -0.4], [11.6, 0.6]]]) line(p, 3, T.HATCH, c, 0.18, 0.05); shape(p, 4, T.WHITE, tube([[11, 0.8, 1.4], [14.6, 2.2, 1.2], [18, 0.8, 0.8], [19.4, -2.4, 0.1]], 2), 0.15);
  p.group(); for (const [x, y] of [[-3.2, -9], [9.6, -5.9]]) { p.add(0, T.INK, chaikin([[x - 1, y + 0.2], [x - 0.3, y - 0.9], [x + 0.4, y - 1.3], [x + 0.9, y - 0.9], [x + 0.4, y - 0.2], [x, y + 0.4]], 1)); line(p, 1, T.THATCH_D, [[x + 0.8, y - 1], [x + 1.2, y - 0.8]], 0.17, 0.05); } // Geier
  halme(p, -6, 2, 14, 2.4, T.LEAF_D, 3); halme(p, 2, 2.4, 12, 2.2, T.THATCH_D, 2.6); halme(p, 8, 2.6, 9, 1.9, T.LEAF_D, 1.6); halme(p, -11, 1.6, 7, 1.6, T.THATCH_D); kies(p, 0, 2.6, 12, 0.7, 9, [T.WHITE_D, T.STONE, T.EARTH]);
}
/** Leopard auf einem Felsen über dem Grasland, die Beute hat er noch nicht verloren gegeben. */
export function leopardRock(p) {
  soil(p, 0, 0.8, 11, 2.8, T.EARTH); p.group(); wurf(p, -7, 7, 0.8, 5); fels(p, 1.6, 0.9, 13, 5.6, T.ROCK_M, T.ROCK_D, T.STONE_L, 0.18); fels(p, -6, 1.3, 5.4, 3, T.ROCK_M, T.ROCK_D, T.STONE_L, 0.15); fels(p, 7.6, 1.6, 4.2, 2, T.ROCK_M, T.ROCK_D, T.STONE_L, 0.14);
  // Liegt flach auf der Kuppe, Kopf erhoben, Blick nach links, ein Vorderbein hängt herab
  const q = (pts) => pts.map(([u, v, ...c]) => [u * 0.86 + 1, v * 0.86 - 4.3, ...c.map((n) => n * 0.86)]), F = T.THATCH_D, H = T.THATCH;
  p.group(); shape(p, 0, F, q(tube([[5, -0.9, 0.6], [6.4, 0.2, 0.5], [6.6, 2.2, 0.46], [7.4, 3.2, 0.44], [8.2, 3, 0.36]], 2)), 0.11); shape(p, 0, F, q(tube([[-2.6, -0.8, 1], [-4.4, 0, 0.66], [-5.8, 0.1, 0.7]], 2)), 0.11);
  shape(p, 1, F, q(chaikin([[-3.4, -0.2], [-3.6, -1.6], [-2.4, -2.5], [-1, -2], [1.4, -1.7], [3.4, -2.3], [5, -1.8], [5.5, -0.6], [4.6, 0.2], [0.6, 0.1], [-2, 0.2]], 2)), 0.14); p.add(3, H, q(chaikin([[-3, -1.6], [-2.3, -2.3], [-1, -1.8], [1.4, -1.5], [3.4, -2.1], [4.6, -1.6], [2, -1.1], [-1.6, -1.2]], 2)));
  shape(p, 4, F, q(chaikin([[2.6, 0.2], [2.9, -1], [4, -1.5], [5, -0.9], [4.8, 0], [3.4, 0.3], [1.8, 0.35], [1.6, 0]], 1)), 0.11); shape(p, 5, F, q(tube([[-2.2, -0.9, 1], [-3, 0.4, 0.68], [-3.1, 1.7, 0.6], [-3.5, 2.2, 0.6]], 2)), 0.11);
  shape(p, 6, F, q(chaikin([[-2.2, -1.4], [-2.5, -2.9], [-3.2, -3.5], [-4, -3.4], [-4.6, -2.9], [-5.3, -2.6], [-5.4, -2.1], [-4.7, -1.8], [-3.8, -1.5], [-3.2, -0.7]], 1)), 0.12); shape(p, 7, T.BARK, q([[-2.7, -3.1], [-2.7, -3.75], [-3.3, -3.4]]), 0.08); p.add(8, T.WHITE_D, q(chaikin([[-5.2, -2.1], [-4.5, -2.2], [-3.8, -1.7], [-4.6, -1.7]], 1))); line(p, 9, T.INK, q([[-4.5, -2.75], [-4, -2.85]]), 0.14, 0.06); p.add(9, T.INK, q(oval(-5.35, -2.45, 0.14, 0.12, 6)));
  for (let i = 0; i < 44; i++) { const u = r(p, -2.8, 4.8), oben = u < 1 ? -1.6 : -1.9, v = r(p, oben, -0.2); p.add(5, T.BARK_D, q(oval(u, v, r(p, 0.1, 0.17), r(p, 0.08, 0.13), 6))); } for (const [u, v] of [[-3, -2.6], [-3.4, -2.2], [-2.8, -1.9], [-3, 0.3], [-3.1, 1], [-4.2, -0.1], [6.2, 0.2], [6.5, 1.3], [6.8, 2.6]]) p.add(9, T.BARK_D, q(oval(u, v, 0.13, 0.11, 6)));
  halme(p, -8, 1.8, 13, 2.6, T.THATCH_D, 2.4); halme(p, 1, 1.9, 16, 2.2, T.LEAF_D, 3.4); halme(p, 9.4, 2, 10, 2.4, T.THATCH_D, 2); prints(p, [[-11, 3.2], [-6, 2.8], [-2, 3.2]], 1.2, 0.24, T.BARK_D);
}

// ---------------------------------------------------------------------------------------------- Rhûn
/** Verbranntes Lager der Ostlinge: verkohlte Jochbögen, halbe Wagen, in der Mitte eine Speerspitze Gondors. */
export function burntCamp(p) {
  soil(p, 0, 0.8, 17, 4.4, T.EARTH); p.group(); wehe(p, 0, 0.4, 13, 3, T.ASH, HAUCH);
  const bogen = (x, y, w, h, n, l = 0) => { for (let i = 0; i < n; i++) { const u = x + i * 1.5, k = 1 - ((i * 7) % 3) * 0.24, c = chaikin([[u - w, y + 0.2], [u - w * 0.94, y - h * 0.7 * k], [u - w * 0.2, y - h * k], ...(i % 2 ? [] : [[u + w * 0.7, y - h * 0.8 * k], [u + w * 1.1, y + 0.2]])], 2, false); line(p, l, T.INK, c, 0.6, 0.4); line(p, l + 1, T.TOWER_M, c, 0.38, 0.22); strich(p, l + 2, T.STONE, [[u - w * 0.98, y - 0.6], [u - w * 0.9, y - h * 0.5 * k]], 0.13, 0.04); } };
  p.group(); bogen(-10.4, -1.6, 3, 5.4, 4); p.group(); bogen(8, -2, 2.8, 5, 4);
  p.group(); wurf(p, -6, -0.6, 2.2, 3); shape(p, 0, T.TOWER_M, [[-7, 1.9], [-7.4, -0.6], [-5.6, -0.8], [-5.2, 0.1], [-3.4, -0.2], [-3, -1], [-1.4, -0.9], [-1.6, 1.9]], 0.16); for (let i = 0; i < 4; i++) line(p, 2, T.INK, [[-6.6 + i * 1.3, -0.4], [-6.5 + i * 1.3, 1.8]], 0.14); reif(p, 3, T.INK, -7.4, 1.6, 1.6, 1.7, 0.5); reif(p, 4, T.ROCK_D, -7.4, 1.6, 1.6, 1.7, 0.26); for (let i = 0; i < 4; i++) line(p, 4, T.ROCK_D, [[-7.4, 1.6], [-7.4 + Math.cos(i * 1.4 + 0.4) * 1.5, 1.6 + Math.sin(i * 1.4 + 0.4) * 1.6]], 0.2); // Wagenkasten, angebrannt
  // Speer im Boden, daran ein Rest Wimpel in Silber und Schwarz
  p.group(); p.add(0, T.SHADOW, [[2.4, 2.4], [6.6, 1.2], [6.8, 1.4], [2.6, 2.7]]); line(p, 1, T.INK, [[2.4, 2.4], [3.4, -6.6]], 0.44, 0.38); line(p, 2, T.BARK_L, [[2.4, 2.4], [3.4, -6.6]], 0.26, 0.2); shape(p, 3, T.STONE_L, [[3.1, -6.4], [3, -7.4], [3.6, -9.2], [3.9, -7.3], [3.7, -6.4]], 0.12); shape(p, 3, T.TOWER_M, [[3.4, -6], [5.8, -5.4], [5, -4.8], [6.4, -4], [3.1, -3.8]], 0.12); line(p, 5, T.STONE_L, [[3.8, -4.4], [4.1, -5.4]], 0.16); line(p, 5, T.STONE_L, [[4, -4.9], [4.6, -5.3]], 0.12);
  p.group(); for (const [x, y] of [[-1.6, 3.2], [5.4, 3], [0.6, 4]]) { p.add(0, T.WHITE_D, oval(x, y, 0.5, 0.42, 10)); p.add(1, T.INK, oval(x + 0.14, y, 0.13, 0.12, 6)); } line(p, 0, T.WHITE_D, [[-0.8, 3.5], [0, 3.3]], 0.2); shape(p, 0, T.ROOF_RD, oval(8.6, 2.6, 1.3, 0.6, 14), 0.13); p.add(2, T.GOLD_D, oval(8.6, 2.55, 0.36, 0.2, 8));
  halme(p, -11, 0.4, 14, 2.4, T.THATCH_D, 2.8); halme(p, 10, 0, 14, 2.4, T.THATCH_D, 2.8); halme(p, 0, 1.6, 12, 1.8, T.LEAF_D, 3.4); kies(p, 0, 3, 13, 1, 14, [T.TOWER_M, T.ROCK_D, T.STONE]);
}
/** Steinerne Ahnfrau der Steppe mit Schale, auf ihrem Kopf ein Adler. */
export function stoneMother(p) {
  soil(p, 0, 0.8, 8, 2.4, T.EARTH); p.group(); wurf(p, -2.2, 2.2, 0.8, 9);
  shape(p, 1, T.STONE, chaikin([[-2.4, 0.9], [-2.7, -4], [-2.4, -6.6], [-1.3, -7.6], [-1.5, -9], [-0.9, -10.6], [0.3, -10.9], [1.4, -10.2], [1.6, -8.8], [1.3, -7.6], [2.5, -6.4], [2.7, -3.8], [2.4, 0.9]], 1), 0.18); p.add(3, T.ASH, chaikin([[1, 0.8], [1.2, -5], [0.9, -7.6], [0.9, -10.4], [1.5, -9.4], [1.3, -7.6], [2.4, -6.3], [2.6, -3.8], [2.3, 0.8]], 1)); p.add(3, T.STONE_L, chaikin([[-2.4, -2], [-2.5, -5.6], [-1.7, -7], [-1.2, -6.4], [-1.9, -4.6], [-1.9, -1.6]], 1));
  strich(p, 4, T.HATCH, [[-1.4, -8.4], [-1, -9.9], [0.2, -10.4], [1.2, -9.8], [1.5, -8.5]], 0.24, 0.16); for (const u of [-0.5, 0.5]) line(p, 4, T.INK, [[u - 0.26, -9.1], [u + 0.26, -9.1]], 0.17, 0.09); line(p, 4, T.HATCH, [[0, -9.2], [-0.1, -8.4], [0.2, -8.3]], 0.15, 0.08); line(p, 4, T.INK, [[-0.35, -7.95], [0.4, -7.95]], 0.13, 0.06); for (const x of [-0.8, 0, 0.8]) p.add(4, T.ASH, oval(x, -6.7 + Math.abs(x) * -0.3, 0.26, 0.26, 8)); // Zopf, Gesicht, Kette
  for (const s of [-1, 1]) strich(p, 4, T.HATCH, [[s * 2.2, -5.8], [s * 2, -4], [s * 0.9, -3.2]], 0.26, 0.17); shape(p, 5, T.STONE_L, chaikin([[-0.9, -3.8], [0.9, -3.8], [0.6, -2.7], [-0.6, -2.7]], 1), 0.12); p.add(7, T.ASH, oval(0, -3.8, 0.7, 0.18, 10)); line(p, 4, T.HATCH, [[-2.3, -1.6], [2.3, -1.6]], 0.17, 0.1); for (const [x, y] of [[-1.6, -0.4], [1.6, -5], [-0.6, -5.4]]) p.add(5, T.MOSS, chaikin([[x - 0.6, y], [x, y - 0.4], [x + 0.6, y], [x, y + 0.3]], 1), HALB);
  // Adler mit angelegten Schwingen
  p.group(); shape(p, 0, T.BARK_D, [[-0.9, -11.2], [-2.5, -8.8], [-1.5, -8.9], [-1.2, -8.4], [-0.1, -10.6]], 0.11); shape(p, 1, T.BARK, chaikin([[-1.1, -10.8], [-1.3, -12.6], [-0.7, -14], [0.2, -14.7], [0.9, -14.4], [1.2, -13.6], [1.3, -12.2], [0.9, -10.8], [0, -10.5]], 1), 0.13);
  shape(p, 3, T.BARK_D, chaikin([[-0.6, -13.7], [0.3, -12.9], [0.1, -11.4], [-1.5, -9.6], [-1.5, -12]], 1), 0.1); for (const u of [0, 0.36, 0.7]) line(p, 5, T.BARK_L, [[-0.4 - u * 0.5, -13 + u * 0.7], [-1 - u * 0.3, -10.8 + u * 0.5]], 0.11, 0.04); p.add(4, T.THATCH_D, chaikin([[-0.2, -14.2], [0.5, -14.6], [0.9, -14.2], [0.5, -13.6]], 1)); shape(p, 5, T.GOLD_D, [[0.9, -14.3], [1.7, -13.9], [1.6, -13.4], [0.9, -13.8]], 0.07); p.add(6, T.INK, oval(0.62, -14.1, 0.12, 0.1, 6)); for (const x of [-0.2, 0.7]) line(p, 5, T.GOLD_D, [[x, -10.9], [x + 0.1, -10.3]], 0.26, 0.16);
  p.group(); for (const [x, t] of [[-3.4, T.EARTH], [3, T.BARK]]) { shape(p, 0, t, chaikin([[x - 0.8, 1.3], [x + 0.8, 1.3], [x + 0.5, 2], [x - 0.5, 2]], 1), 0.1); p.add(2, T.WHITE_D, oval(x, 1.33, 0.6, 0.16, 9)); } fels(p, -5.8, 1.6, 1.6, 1, T.STONE, T.ASH, T.STONE_L); halme(p, -2.8, 1.2, 9, 1.8, T.THATCH_D, 1.8); halme(p, 3, 1.1, 10, 1.8, T.THATCH_D, 2); kies(p, 0, 2, 6, 0.6, 7);
}
/** Saiga: kleine Antilope mit aufgeblähter Nase. s: Blickrichtung, bock: mit Hörnern, k: Größe */
function saiga(p, x, y, k, s, bock, pose) {
  const at = placed(x, y, k, s), w = 0.06 + k * 0.1, lauf = pose === "lauf"; p.group(); p.add(0, T.SHADOW, oval(x + 0.6 * k, y, 3.6 * k, 0.5 * k, 10));
  for (const [a, b, l] of [[2.2, lauf ? 4.6 : 2.5, 0], [-2, lauf ? -4.4 : -1.7, 0], [1.6, lauf ? 2.9 : 1.4, 1], [-2.6, lauf ? -3 : -2.8, 1]]) shape(p, l, l ? T.SAND_D : T.BARK, at(tube([[a, -3, 1], [lerp(a, b, 0.5), -1.5, 0.5], [b, lauf ? -0.4 : 0, 0.36]], 1)), w * 0.7);
  const kopf = pose === "gras" ? [[2.6, -4.5], [3.9, -3], [4.6, -1.8], [5.6, -0.7], [5.2, -0.1], [4.4, -0.5], [3.6, -1.6], [2.8, -2.7]] : [[2.9, -5.2], [3.7, -6.6], [4.7, -6.8], [5.7, -6], [6.2, -4.9], [5.6, -4.6], [4.6, -5.2], [3.8, -4.2], [3, -3]];
  shape(p, 2, T.SAND_D, at(chaikin([[-3.4, -3.4], [-3.3, -4.6], [-1.6, -5.1], [1, -4.8], ...kopf, [1.6, -2.5], [-1.6, -2.4], [-2.8, -2.7]], 1)), w); p.add(4, T.WHITE_D, at(chaikin([[-2.8, -3], [0, -3], [2.2, -3.2], [1.6, -2.6], [-1.6, -2.5]], 1)));
  const [hx, hy] = pose === "gras" ? [4.2, -2.4] : [4.2, -6.6]; if (bock) for (const d of [0, 0.5]) line(p, 5, T.THATCH, at(chaikin([[hx + d, hy], [hx - 0.5 + d, hy - 1.4], [hx - 0.1 + d, hy - 2.7]], 1, false)), 0.34 * k, 0.12 * k); p.add(5, T.INK, at(oval(hx + (pose === "gras" ? 0.5 : 0.6), hy + (pose === "gras" ? 1 : 0.7), 0.16, 0.16, 6)));
}
/** Herde der Saiga auf dem Zug nach Süden, eine lange Kette mit Staub dahinter. */
export function saigaHerd(p) {
  p.flat(() => {
  p.group(); wehe(p, 0, 0.4, 26, 5, T.THATCH_D, HAUCH); for (const [y, t] of [[-3.6, 0], [0.4, 1], [4, 2]]) strich(p, 1, T.EARTH, [[-26, y + 1], [-8, y], [8, y + 0.7], [26, y - 0.4]], 0.4, 0.14);
  });  // ausgetretene Pfade
  dust(p, -21, -3.4, 6, 2, T.THATCH_D); dust(p, -16, 0, 5, 1.6, T.THATCH_D);
  for (const [x, y, k, s, b, o] of [[-23, -5.4, 0.46, 1, false, "lauf"], [-18.6, -6.4, 0.46, 1, true, "lauf"], [-15.6, -5, 0.48, 1, false, "lauf"], [-2, -6.8, 0.44, 1, false, "gras"], [1.4, -5.6, 0.47, 1, false, "steh"], [14, -7, 0.45, 1, true, "steh"], [21, -4.6, 0.5, 1, false, "lauf"], [-11.6, -1.2, 0.6, 1, true, "lauf"], [-6.4, -2.2, 0.58, 1, false, "lauf"], [9.2, -2.4, 0.6, 1, false, "gras"], [13.4, -0.6, 0.62, 1, false, "steh"], [-21.6, 1.4, 0.64, 1, false, "lauf"], [-1.6, 3.4, 0.74, 1, true, "lauf"], [3.4, 5, 0.48, 1, false, "lauf"], [-14, 5.4, 0.78, 1, false, "gras"], [18.6, 5, 0.78, 1, true, "steh"]]) saiga(p, x, y, k, s, b, o);
  halme(p, -20, 3.4, 10, 1.9, T.THATCH_D, 3); halme(p, 11, 6, 12, 1.8, T.THATCH_D, 3.4); halme(p, 22, 2, 9, 1.9, T.THATCH_D, 2.6);
}
/** Ziehbrunnen der Steppe: Ein Pferd geht am Seil fort und holt den Schlauch herauf, am Trog drängen die anderen. */
export function steppeWell(p) {
  soil(p, 0, 0.8, 16, 3.8, T.EARTH); p.group(); for (let i = 0; i < 30; i++) p.add(0, T.BARK, oval(r(p, -13, 3), r(p, 0.6, 4), 0.3, 0.14, 7), HALB);
  p.group(); wurf(p, 1, 5, 0.8, 5); for (const x of [1.4, 5.2]) { line(p, 0, T.INK, [[x, 0.6], [x + (x < 3 ? 0.7 : -0.7), -7]], 0.62, 0.5); line(p, 1, T.BARK_L, [[x, 0.6], [x + (x < 3 ? 0.7 : -0.7), -7]], 0.4, 0.3); } line(p, 2, T.INK, [[1.4, -6.6], [5.2, -6.7]], 0.56); line(p, 3, T.BARK, [[1.4, -6.6], [5.2, -6.7]], 0.36); shape(p, 4, T.BARK_L, oval(3.3, -6, 0.7, 0.7, 12), 0.12); p.add(6, T.INK, oval(3.3, -6, 0.2, 0.2, 6));
  shape(p, 5, T.STONE, chaikin([[1, 1.6], [0.8, 0], [2, -0.6], [4.6, -0.6], [5.8, 0], [5.6, 1.6], [3.3, 2]], 1), 0.16); p.add(7, T.TOWER_D, oval(3.3, -0.1, 1.9, 0.5, 14)); for (const x of [1.9, 3.3, 4.6]) line(p, 8, T.HATCH, [[x, 0.6], [x, 1.7]], 0.13); line(p, 8, T.HATCH, [[1, 0.9], [5.6, 0.9]], 0.12);
  line(p, 9, T.THATCH_D, [[3.1, -5.6], [3.1, -2]], 0.2); shape(p, 9, T.BARK, chaikin([[2.4, -2.1], [3.8, -2.1], [4, -0.9], [3.1, -0.3], [2.2, -0.9]], 1), 0.13); p.add(11, T.WATER_L, oval(3.1, -2.05, 0.55, 0.14, 9)); line(p, 8, T.THATCH_D, [[3.6, -6.5], [10.4, -3.4]], 0.18); // Schlauch aus Leder, Zugseil
  steppeHorse(p, 13, 1.2, 0.56, 1, { coat: T.EARTH, rug: T.ROOF_RD }); southron(p, 9.4, 2, 0.46, 1, { pose: "reach", robe: T.ROOF_BD, scarf: T.BARK });
  steppeHorse(p, -9.2, -0.8, 0.52, 1, { pose: "graze", coat: T.STONE }); steppeHorse(p, -12.4, 1.2, 0.56, 1, { pose: "graze", coat: T.BARK_L });
  p.group(); shape(p, 0, T.BARK, [[-7.4, 2.4], [-7.8, 1], [-0.4, 0.8], [-0.2, 2.2]], 0.15); p.add(2, T.BARK_D, [[-7.5, 1.3], [-6.9, 0.9], [-0.8, 0.75], [-0.6, 1.1]]); p.add(3, T.WATER, [[-7, 1.25], [-6.7, 1], [-1.2, 0.88], [-0.9, 1.08]]); line(p, 4, T.FOAM, [[-5.6, 1.1], [-3.4, 1.02]], 0.12, 0.04); steppeHorse(p, -2.2, 4.4, 0.5, -1, { pose: "graze", coat: T.TOWER_M, dark: T.TOWER_D });
  halme(p, 7, 2.6, 7, 1.4); halme(p, -14, 3, 9, 1.6, T.THATCH_D, 2); kies(p, 2, 2.6, 5, 0.6, 7);
}
/** Lager einer Salzkarawane: Kamele knien im Kreis, die Platten sind gestapelt, einer hält Wache. */
export function saltCaravan(p) {
  soil(p, 0, 0.8, 17, 4.4, T.SAND_D); camel(p, -11, -1.8, 0.5, 1, { pose: "kneel", pack: T.ROOF_BD }); camel(p, -2.4, -3.2, 0.48, -1, { pose: "kneel" }); camel(p, 7.4, -2.8, 0.5, -1, { pose: "kneel", coat: T.THATCH_D });
  const platten = (x, y, n) => { p.group(); p.add(0, T.SHADOW, oval(x + 1, y + 0.2, 2.8, 0.5, 12)); for (let i = 0; i < n; i++) { const d = r(p, -0.2, 0.2), v = y - i * 0.62; shape(p, i * 3 + 1, T.WHITE_D, [[x - 1.9 + d, v], [x - 1.9 + d, v - 0.5], [x + 1.7 + d, v - 0.6], [x + 1.7 + d, v - 0.05]], 0.1); p.add(i * 3 + 3, T.WHITE, [[x - 1.9 + d, v - 0.5], [x - 1.3 + d, v - 0.85], [x + 2.2 + d, v - 0.95], [x + 1.7 + d, v - 0.6]]); } line(p, 30, T.THATCH_D, [[x - 0.6, y], [x - 0.6, y - n * 0.62 + 0.1]], 0.17); line(p, 30, T.THATCH_D, [[x + 0.7, y], [x + 0.7, y - n * 0.62 + 0.1]], 0.17); };
  platten(-6.4, 1.4, 4); platten(3.4, 0.2, 3); hearth(p, -1, 2.4, 0.9); p.group(); p.add(0, T.GLOW, oval(-1, 2.3, 4.6, 1.6, 16), HAUCH); plume(p, -0.8, 1, 0.7);
  southron(p, -3.8, 3.2, 0.48, 1, { pose: "sit", robe: T.ROOF_RD, scarf: T.WHITE_D }); southron(p, 1.8, 3.2, 0.48, -1, { pose: "sit", robe: T.ROOF_BD, scarf: T.STONE }); southron(p, -0.4, 4.6, 0.48, 1, { pose: "sit", robe: T.EARTH, scarf: T.ROOF_R }); southron(p, 13.4, 1.8, 0.5, 1, { spear: true, robe: T.TOWER_M, scarf: T.WHITE_D });
  p.group(); tuch(p, chaikin([[7.4, 3.6], [8, 2.4], [11.2, 2.4], [11.4, 3.6]], 1), T.BARK_L, T.BARK); p.add(3, T.SAND, chaikin([[8, 2.7], [9, 2.2], [10.4, 2.4], [10.6, 3], [8.6, 3.1]], 1)); prints(p, [[-17, 4], [-12, 2.6], [-8, 3.6]], 1.4, 0.36, T.BARK); kies(p, 0, 3.8, 13, 0.8, 9, [T.SAND_D, T.STONE, T.EARTH]);
}
/** Feldzeichen des Auges in der Steppe: Ein Bote hat es aufgestellt, Bauern stehen davor. */
export function eyeSummons(p) {
  soil(p, 0, 0.8, 12, 3, T.EARTH); p.group(); wurf(p, -0.6, 0.6, 0.9, 12); line(p, 1, T.INK, [[0, 1], [0.2, -12.4]], 0.62, 0.5); line(p, 2, T.BARK_D, [[0, 1], [0.2, -12.4]], 0.4, 0.3); line(p, 1, T.INK, [[-3.2, -11.4], [3.6, -11.6]], 0.5); line(p, 2, T.BARK, [[-3.2, -11.4], [3.6, -11.6]], 0.3);
  shape(p, 3, T.TOWER_D, [[-2.8, -11.3], [3.2, -11.5], [3, -6.6], [2.2, -5.4], [1.5, -6.4], [0.6, -4.8], [-0.4, -6.2], [-1.4, -5.2], [-2.6, -6.4]], 0.17); p.add(5, T.TOWER_M, [[-2.7, -11.2], [-1.4, -11.2], [-1.6, -6], [-2.5, -6.5]]); p.add(6, T.ROOF_R, chaikin([[-2, -8.6], [0.2, -10.2], [2.4, -8.7], [0.2, -7.2]], 2)); p.add(7, T.LAVA_H, chaikin([[-1.1, -8.6], [0.2, -9.5], [1.5, -8.65], [0.2, -7.8]], 2)); p.add(8, T.INK, chaikin([[0.2, -9.7], [0.5, -8.6], [0.2, -7.6], [-0.1, -8.6]], 1)); for (const x of [-3, 3.4]) { line(p, 3, T.THATCH_D, [[x, -11.4], [x, -10]], 0.12); p.add(4, T.WHITE_D, chaikin([[x - 0.5, -9.2], [x - 0.5, -10], [x, -10.4], [x + 0.5, -10], [x + 0.4, -9.2], [x, -8.8]], 1)); p.add(5, T.INK, oval(x - 0.18, -9.7, 0.13, 0.13, 6)); p.add(5, T.INK, oval(x + 0.2, -9.7, 0.13, 0.13, 6)); }
  for (const [x, y, s] of [[-1.4, 1.2, 1.3], [1.2, 1.3, 1.5], [0, 1.8, 1.1]]) fels(p, x, y, s * 1.2, s * 0.8);
  steppeHorse(p, 9, 1.4, 0.58, -1, { coat: T.TOWER_M, dark: T.TOWER_D, rug: T.ROOF_RD }); southron(p, 4.6, 2, 0.54, -1, { robe: T.TOWER_M, scarf: T.TOWER_M, pose: "reach", spear: true });
  for (const [x, y, t, c] of [[-5.4, 1.6, T.BARK_L, T.STONE], [-7.6, 2.4, T.ROOF_BD, T.WHITE_D], [-9.6, 1.4, T.EARTH, T.BARK], [-8.4, 0.2, T.STONE, T.ROOF_RD]]) southron(p, x, y, 0.5, 1, { robe: t, scarf: c }); southron(p, -5, 3.4, 0.32, 1, { robe: T.THATCH_D, scarf: T.EARTH }); // ein Kind steht vorn
  halme(p, 2.4, 2.2, 7, 1.3); halme(p, -11, 2.4, 9, 1.7, T.THATCH_D, 2); kies(p, 0, 2.8, 9, 0.7, 7);
}
