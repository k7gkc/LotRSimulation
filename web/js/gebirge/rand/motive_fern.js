/** Rhûn, Orocarni, Süden, Westrand und Norden: Motive der fernen Gebirge. Lage und Texte stehen in motive.js. */
import { TONE as T, blob, lerp } from "../../hires_art.js";
import { column, line, oval, rect, shape, tower, waterfall } from "../../hires_kit.js";
import { BLACK, ganz, RED, SANDY, SOFT, THIN, VEIL, WARM, curve, feuer, gleam, ground, halme, limb, mensch, place, polster, rauch, shade, smooth, stamm, stein, steine, tier, vogel, hang, schutt, versetzt, wand } from "./motive_kit.js";

/** Felsbilder der frühen Menschen: Boote mit Rudern, Hirsche, Hände in Ocker. */
export const felsboote = ganz(felsbooteArt);
function felsbooteArt(p) {
  p.group(); p.add(0, hang(p, WARM).hi, smooth([[-13, -2.6], [-12.4, -10], [-8.6, -14.4], [0, -14.2], [7.4, -15], [10.6, -9], [10.8, -2.8], [0, -2]], 2), THIN); // glatte Fläche
  const boot = (x, y, k, n) => {
    p.group(); p.add(0, T.ROOF_RD, place(x, y, k)([[-5, -1.4], [-3.8, 0], [3.6, 0], [5.4, -1.9], [4.4, -1], [3.4, -0.7], [-3.4, -0.7], [-4.2, -0.9]]));
    for (let i = 0; i < n; i++) { const a = lerp(-3, 2.8, i / (n - 1)); line(p, 0, T.ROOF_RD, place(x, y, k)([[a, -0.6], [a + 0.1, -2.2]]), 0.36 * k, 0.26 * k); p.add(0, T.ROOF_RD, place(x, y, k)(oval(a + 0.12, -2.6, 0.32, 0.36, 8))); line(p, 0, T.ROOF_RD, place(x, y, k)([[a + 0.1, -1.6], [a - 0.9, 0.9]]), 0.2 * k, 0.14 * k); }
  };
  boot(-5.4, -4.4, 1, 6); boot(4.2, -7, 0.86, 5); boot(-3.6, -9.6, 0.7, 4);
  p.group();
  for (const [x, y, k] of [[4.4, -11.4, 0.9], [8.2, -3.6, 0.7]]) { const at = place(x, y, k); for (const l of [[[-1.6, -1.6], [1.6, -1.8]], [[-1.5, -1.5], [-1.7, 0.4]], [[-1, -1.5], [-0.9, 0.4]], [[1, -1.6], [0.9, 0.4]], [[1.5, -1.6], [1.8, 0.4]], [[1.5, -1.8], [2.3, -3.2], [3, -3]], [[2.3, -3.2], [1.8, -4.6], [2.5, -5.4]], [[2.3, -3.2], [3, -4.5], [3.9, -5]]]) line(p, 0, T.ROOF_RD, at(l), 0.5 * k, 0.28 * k); } // Hirsche
  for (const [x, y, s] of [[-10.6, -7.6, 1], [-9.6, -11.4, -1]]) { const at = place(x, y, 0.5, s); p.add(1, T.ROOF_R, at(oval(0, 0, 1.2, 1.3, 10))); for (const a of [-2.5, -2, -1.55, -1.1, -0.2]) line(p, 1, T.ROOF_R, at([[Math.cos(a), Math.sin(a)], [Math.cos(a) * 3, Math.sin(a) * 3]]), 0.3, 0.2); } // Hände
  schutt(p, 1, 1.2, 15, 9, WARM, 1.1); halme(p, -8, 2, 7, 0.8, 8, 1.4, T.HILL_D); halme(p, 10, 2.2, 5, 0.7, 6, 1.4, T.HILL_D);
}

/** Gerippe eines Kaltdrachen, halb im Firn. */
export const kaltdrache = ganz(kaltdracheArt);
function kaltdracheArt(p) {
  ground(p, 0, 0.6, 27, 5, T.SNOW); ground(p, 4, 2, 22, 2.6, T.SNOW_S, true);
  const bone = T.STONE_L, dark = T.STONE, spine = curve([[-25, 0.6], [-20, -2.4], [-14, -4.6], [-7, -7.6], [0, -8.6], [6, -7.4], [10.5, -6.6], [14, -8.4], [17, -9.4]], 2);
  p.group(); // Rippen der fernen Seite
  for (let i = 0; i < 9; i++) { const t = 0.3 + i * 0.047, [x, y] = spine[Math.floor(t * (spine.length - 1))], h = Math.sin(((i + 1) / 10) * Math.PI) * 7 + 1.5; line(p, 0, dark, curve([[x + 1, y], [x + 3.2, y + h * 0.25], [x + 3, y + h * 0.8]], 2), 0.62, 0.24); }
  p.group(); // Flügelarm mit Fingern, letzte Hautfetzen
  p.add(0, T.STONE, smooth([[2, -8], [6, -21], [13, -18.4], [10.4, -14.6], [8.6, -12.2], [5, -9.4]], 1), VEIL);
  for (const l of [[[1.6, -8, 1.3], [3.4, -15, 0.9], [6.2, -21.4, 1]], [[6.2, -21.4, 0.8], [12.6, -20, 0.55], [18.6, -15.4, 0.2]], [[6.2, -21.4, 0.7], [10.8, -17.4, 0.5], [14, -11.6, 0.2]], [[6.2, -21.4, 0.7], [7.8, -16, 0.45], [8.4, -10, 0.18]]]) shape(p, 1, bone, limb(l), 0.16);
  p.group();
  for (let i = 0; i < spine.length - 1; i += 1) { const [x, y] = spine[i], t = i / spine.length, r = 0.5 + Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.75; shape(p, 0, bone, blob(x, y, r * 0.9, r * 0.8, 7, p.rng, 0.12), 0.14); shape(p, 0, bone, [[x - 0.35 * r, y - r * 0.5], [x + 0.1, y - r * 2.1], [x + 0.45 * r, y - r * 0.5]], 0.12); }
  p.group();
  for (let i = 0; i < 9; i++) { const t = 0.28 + i * 0.047, [x, y] = spine[Math.floor(t * (spine.length - 1))], h = Math.sin(((i + 1) / 10) * Math.PI) * 8 + 2, r = curve([[x, y], [x - 2.6, y + h * 0.3], [x - 2, y + h * 0.75], [x + 0.2, y + h]], 2); line(p, 0, T.INK, r, 1.05, 0.5); line(p, 1, bone, r, 0.76, 0.28); } // Rippen vorn
  p.group(); // Schädel mit offenem Rachen
  shape(p, 0, dark, smooth([[16.4, -7.4], [19, -5.2], [24.4, -2.2], [23.6, -1.2], [18, -3], [15.6, -5.6]], 1), 0.18);
  shape(p, 2, bone, smooth([[15.4, -10.6], [17.6, -12.2], [20, -11.6], [23, -9.2], [26.6, -7.2], [26.4, -5.8], [22, -6], [19, -6.4], [16.4, -7.2]], 1), 0.2);
  for (const l of [[[17, -11.8, 0.9], [13.6, -13.6, 0.6], [11.2, -13.2, 0.15]], [[18, -12, 0.8], [15.4, -15, 0.5], [13, -15.8, 0.12]]]) shape(p, 2, dark, limb(l), 0.14);
  p.add(4, T.INK, smooth([[18.6, -10], [20, -10.4], [20.8, -9.2], [19.4, -8.6]], 1)); p.add(4, T.INK, oval(24.8, -7.5, 0.4, 0.25, 7));
  for (let i = 0; i < 6; i++) { p.add(4, bone, [[20.4 + i, -6.3], [21 + i, -6.2], [20.8 + i, -5]]); p.add(4, bone, [[19 + i * 0.85, -4.4 + i * 0.44], [19.5 + i * 0.85, -4.2 + i * 0.44], [19.2 + i * 0.85, -5.4 + i * 0.44]]); }
  p.group(); // Schneewehe vor dem Leib
  shape(p, 0, T.SNOW, smooth([[-26, 3], [-19, 0.6], [-12, 0.2], [-6, 1], [0, -0.2], [7, 0.8], [13, -0.4], [20, 0.4], [26, 3]], 2), 0); p.add(2, T.SNOW_S, smooth([[-18, 3], [-6, 1.7], [4, 1.4], [14, 1.2], [25, 3]], 1), THIN);
  for (let i = 0; i < 7; i++) line(p, 3, T.SNOW_S, [[-20 + i * 6, 1.8 + p.rng()], [-17 + i * 6, 1.4 + p.rng()]], 0.24, 0.06);
}

/** Wasser fällt aus den roten Höhen in einen stillen Weiher, in dem sich Sterne spiegeln. */
export const cuivienen = ganz(cuivienenArt);
function cuivienenArt(p) {
  p.south(() => waterfall(p, 0.2, -11, -1.2, 1.9)); // die Wand liegt nur im Blick nach Norden dahinter, sonst stünde er wie ein Springbrunnen da
  p.group(); shape(p, 0, T.WATER, smooth([[-16, 0.4], [-9, -1.8], [0, -2], [9, -1.7], [16, 0.2], [13, 3], [2, 4.2], [-11, 3.4]], 2), 0.22); p.add(2, T.ROOF_BD, smooth([[-12, 0.8], [-3, -0.4], [8, -0.2], [13, 1], [7, 2.8], [-6, 2.8]], 2), THIN);
  for (let i = 0; i < 13; i++) { const x = -11.6 + p.rng() * 23, y = 0.2 + p.rng() * 2.4, r = i % 4 ? 0.16 : 0.32; p.add(3, T.WHITE, [[x - r * 2, y], [x, y - r * 0.5], [x + r * 2, y], [x, y + r * 0.5]]); p.add(3, T.WHITE, [[x, y - r * 1.6], [x + r * 0.5, y], [x, y + r * 1.6], [x - r * 0.5, y]]); } // Sterne im Wasser
  p.group(); for (let i = 0; i < 18; i++) { const l = i % 2, x = l ? 13 + p.rng() * 4 : -16.6 + p.rng() * 5, y = 1.4 + p.rng() * 1.8, h = 3 + p.rng() * 2.4; line(p, 0, T.LEAF_D, [[x, y], [x + 0.2, y - h * 0.6], [x + 0.9, y - h]], 0.24, 0.08); if (i % 3 === 0) shape(p, 1, T.BARK, limb([[x + 0.2, y - h * 0.9, 0.5], [x + 0.3, y - h * 0.62, 0.5]]), 0.06); }
  for (const [x, y, k] of [[-16, -2.4, 1], [15.6, -2.8, 0.9]]) { stamm(p, [[x, y + 1, 1.2 * k], [x + 0.6, y - 2.4 * k, 0.8 * k], [x - 0.3, y - 5 * k, 0.4 * k]]); polster(p, [[x - 1.6 * k, y - 4.2 * k, 3 * k, 1.8 * k], [x + 1.4 * k, y - 5.8 * k, 2.8 * k, 1.8 * k]]); }
}

/** Erste Morgensonne über dem Osten: Menschen stehen am Hang und blicken ins Licht. */
export function hildorien(p) {
  gleam(p, 3, -4, 19, 6); // das erste Licht liegt auf dem Hang
  p.group(); for (const x of [-11.8, -8.4, -3.4, 1.8]) { const y = -4.6 + Math.abs(x + 3) * 0.24; p.add(0, T.SHADOW, limb([[x, y + 0.1, 0.9], [x - 3.6, y + 1.5, 0.3]]), SOFT); } // lange Schatten
  mensch(p, -3.4, -4.6, 0.78, 1, { pose: { hv: [2.6, -9.8], hh: [-0.8, -4.6] }, coat: T.BARK_L, legs: T.SAND_D, skin: T.BARK_L, hair: T.MORD_D });
  mensch(p, -8.4, -3.6, 0.76, 1, { coat: T.THATCH_D, legs: T.SAND_D, skin: T.BARK_L, hair: T.BARK_D, robe: true }); mensch(p, -11.8, -2.4, 0.5, 1, { coat: T.BARK_L, legs: T.SAND_D, skin: T.BARK_L, hair: T.MORD_D });
  mensch(p, 1.8, -5.4, 0.74, 1, { pose: "sit", coat: T.BARK, legs: T.SAND_D, skin: T.BARK_L, hair: T.MORD_D });
  halme(p, -10, -1.6, 7, 1.4, 14, 1.6, T.LEAF_M); halme(p, 4, 1, 12, 0.8, 12, 1.5, T.HILL_D); steine(p, 4, 1.6, 12, 6, 0.9, RED);
  p.group(); vogel(p, -10, -19, 2.6, 1, T.BARK, T.BARK_D); vogel(p, -15, -16.4, 1.9, 1, T.BARK, T.BARK_D);
}

/** Verborgener Unterschlupf der Avari: geflochtenes Dach in den Kiefern, Sterne auf dem Tuch. */
export const avari = ganz(avariArt);
function avariArt(p) {
  shade(p, 0, 0.8, 15, 2.2); steine(p, 9, -1.4, 5, 4, 1.8, RED);
  stamm(p, [[-9, 0.8, 2.4], [-8.4, -6, 1.8], [-9.6, -13, 1.3], [-8.2, -20, 0.7]], [[[-8.8, -10, 1], [-13, -13, 0.6], [-14.6, -15.6, 0.3]], [[-9.2, -13, 1], [-4.4, -15.6, 0.6], [-1.6, -17.6, 0.3]]], T.ROOF_RD, T.BARK_D);
  stamm(p, [[9.6, 0.6, 2.2], [9.2, -6, 1.6], [10.2, -12.6, 1.1], [9.4, -18, 0.6]], [[[9.6, -10, 0.9], [5.4, -13, 0.5], [3.4, -14.6, 0.3]], [[10, -12, 0.8], [13.6, -14.4, 0.4]]], T.ROOF_RD, T.BARK_D);
  p.group(); shape(p, 0, T.MORD_D, [[-8, 0.6], [-7.6, -5.4], [0, -9.6], [8.6, -5.6], [8.8, 0.6]], 0.2); // Dunkel im Innern
  mensch(p, 1.4, 0.4, 0.74, -1, { pose: "sit", coat: T.LEAF_D, dark: T.MIRK_M, cloak: T.MIRK_D, hair: T.MORD_D, legs: T.BARK_D, skin: T.SAND }); gleam(p, -2.8, -0.6, 3.4, 2); p.group(); shape(p, 0, T.STONE_L, smooth([[-3.6, 0.6], [-3.4, -1], [-2.4, -1], [-2.2, 0.6]], 1), 0.12); p.add(2, T.LAVA_H, [[-3.2, -1], [-2.9, -2.3], [-2.6, -1]]); // Lampe
  p.group(); const dach = (s) => [[s * 0.2, -11], [s * 10.6, -5.4], [s * 11, -3.6], [s * 5.4, -5.6], [s * 0.2, -8]];
  shape(p, 0, T.LEAF_D, dach(-1), 0.2); shape(p, 0, T.MIRK_M, dach(1), 0.2);
  for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, s = i % 2 ? 1 : -1, x = s * t * 10.4, y = lerp(-10.8, -5.2, t); shape(p, 2, i % 3 ? T.PINE_M : T.PINE_L, limb([[x, y, 0.8], [x + s * 1.3, y + 2.2, 0.2]]), 0.08); } // Zweige als Deckung
  p.group(); shape(p, 0, T.ROOF_BD, [[4.2, -6.6], [8.4, -4.8], [8.2, 0], [6.8, -0.4], [5.6, 0.1], [4.3, -0.3]], 0.18); for (const [x, y, r] of [[5.4, -4.8, 0.5], [7.1, -3.6, 0.42], [5.6, -2.4, 0.4], [7.2, -1.5, 0.34]]) p.add(2, T.WHITE, [[x, y - r * 1.6], [x + r * 0.3, y - r * 0.3], [x + r * 1.3, y], [x + r * 0.3, y + r * 0.3], [x, y + r * 1.6], [x - r * 0.3, y + r * 0.3], [x - r * 1.3, y], [x - r * 0.3, y - r * 0.3]]); // Sternentuch
  polster(p, [[-13.6, -15.6, 3.6, 2.4], [-2.6, -17.8, 3.8, 2.4], [-8.6, -21, 5, 3], [4, -15.2, 3, 2], [13.4, -15, 3, 2], [9.2, -19, 4.4, 2.8]]); halme(p, -4, 1.6, 10, 0.7, 12, 1.5, T.PINE_M);
}

/** Wegzeichen der Steinfüße: Steinpfeiler mit gemeißeltem Fuß, Runenband, daneben ein Steinmann. */
export function steinfuss(p) {
  shade(p, 0.6, 0.8, 9, 1.8); p.group();
  shape(p, 0, T.STONE, [[-6.4, 0.8], [-6, -1.8], [6, -1.8], [6.6, 0.8]], 0.2); p.add(2, T.ROCK_D, [[1.6, 0.8], [1.6, -1.8], [6, -1.8], [6.6, 0.8]], THIN);
  shape(p, 2, T.STONE, [[-4.8, -1.8], [-4.2, -17], [-2.4, -20], [2, -20.8], [4, -17.6], [4.8, -1.8]], 0.26); p.add(4, T.ROCK_D, [[1.8, -1.8], [1.5, -20.6], [2, -20.8], [4, -17.6], [4.8, -1.8]], THIN); p.add(4, T.STONE_L, [[-4.4, -4], [-3.8, -16.6], [-2.2, -19], [-1.4, -18.4], [-2.8, -12], [-3.4, -4]], THIN);
  p.group(); // Fußabdruck, tief in den Stein geschlagen
  p.add(0, T.INK, smooth([[-1.7, -7.6], [-2.1, -9.6], [-1.5, -11.8], [-2, -14], [-0.5, -15.2], [1.4, -14.6], [1.8, -12.6], [1, -10.6], [1, -8], [-0.2, -6.8]], 2)); p.add(1, T.ROCK_D, smooth([[-1.2, -7.8], [-1.6, -9.6], [-1, -11.8], [-1.4, -13.8], [-0.2, -14.6], [1.6, -14], [1.6, -12.6], [0.9, -10.6], [0.9, -8]], 2));
  for (const [x, y, r] of [[-1.9, -15.6, 0.6], [-0.9, -16.4, 0.52], [0.1, -16.6, 0.48], [1, -16.2, 0.44], [1.8, -15.4, 0.4]]) p.add(0, T.INK, oval(x, y, r, r * 1.1, 9));
  for (const y of [-5.6, -3]) line(p, 0, T.INK, [[-4.3, y], [4.4, y]], 0.2); for (let i = 0; i < 8; i++) { const x = -3.7 + i * 1.02; line(p, 0, T.INK, [[x, -3.4], [x, -5.2]], 0.24); line(p, 0, T.INK, i % 3 ? [[x, -5.2], [x + 0.6, -4.6]] : [[x, -4.2], [x + 0.6, -5]], 0.22); if (i % 2) line(p, 0, T.INK, [[x, -4.4], [x + 0.6, -3.8]], 0.2); } // Runenband
  let y = 0.9; for (const [r, h, x] of [[3, 0.6, 11.4], [2.5, 0.6, 11.7], [2, 0.62, 11.2], [1.5, 0.7, 11.6], [0.95, 0.9, 11.4]]) { stein(p, x, y, r, h, RED); y -= r * h * 1.02; } // Steinmann
  p.group(); line(p, 0, T.BARK, [[-10.6, 1], [-10, -9]], 0.4, 0.3); for (const [k, t] of [[0, T.ROOF_R], [1, T.GOLD], [2, T.ROOF_B]]) shape(p, 1, t, smooth([[-10.1, -8.6 + k * 1.5], [-13, -8.8 + k * 1.6], [-15.4, -7.4 + k * 1.7], [-12.8, -7.7 + k * 1.6], [-10.1, -7.6 + k * 1.5]], 1), 0.1); // Bänder am Stab
  steine(p, -1, 1.6, 13, 8, 0.9, RED); halme(p, 1, 2, 12, 0.7, 9, 1.3, T.HILL_D);
}

/** Schmiede der Eisenfäuste: Esse in der roten Wand, Schmied am Amboss, Schlackehalde. */
export const schmiede = ganz(schmiedeArt);
function schmiedeArt(p) {
  p.group(); const fels = hang(p, RED); shape(p, 0, fels.l, [[-11, 0.8], [-11, -11], [-8, -14.6], [6, -14.6], [9, -11], [9, 0.8]], 0.24); p.add(2, T.MORD_D, [[-9, 0.8], [-9, -10], [-6.8, -12.6], [4.8, -12.6], [7, -10], [7, 0.8]]); // Tor
  for (let i = 0; i < 6; i++) line(p, 3, T.INK, [[-10.9, -1.4 - i * 1.7], [-9.1, -1.4 - i * 1.7]], 0.2); for (let i = 0; i < 6; i++) line(p, 3, T.INK, [[7.1, -1.4 - i * 1.7], [8.9, -1.4 - i * 1.7]], 0.2);
  p.add(1, fels.d, [[7, 0.8], [7, -10], [4.8, -12.6], [6, -14.6], [9, -11], [9, 0.8]]); shape(p, 3, fels.hi, [[-2.6, -12.8], [-2.4, -16.2], [0.4, -16.2], [0.6, -12.8]], 0.18); for (let i = 0; i < 4; i++) shape(p, 5, T.TOWER_M, [[-2 + i * 0.52, -15.2], [-1.54 + i * 0.52, -15.2], [-1.54 + i * 0.52, -14.2], [-2 + i * 0.52, -14.2]], 0.08); shape(p, 5, T.TOWER_M, [[-2, -14.2], [0.1, -14.2], [-0.2, -13.2], [-1.7, -13.2]], 0.08); // Faust als Schlussstein
  gleam(p, 3.4, -4, 8, 5.4); p.group(); shape(p, 0, T.TOWER_M, [[0.6, 0.4], [0.9, -5.4], [2, -9], [5, -9], [6.2, -5.4], [6.4, 0.4]], 0.18); p.add(2, T.LAVA, smooth([[1.6, -0.6], [1.8, -4], [3.5, -5.4], [5.2, -4], [5.5, -0.6]], 1)); p.add(3, T.LAVA_H, smooth([[2.4, -0.6], [2.7, -2.8], [3.6, -4], [4.5, -2.6], [4.7, -0.6]], 1)); // Esse
  p.group(); shape(p, 0, T.TOWER_M, [[-3.6, 0.8], [-3.2, -1.2], [-4.6, -2.4], [-4.4, -3.2], [-0.4, -3.2], [-0.8, -2], [-1.8, -1.2], [-1.4, 0.8]], 0.16); line(p, 2, T.LAVA_H, [[-3.6, -3.4], [-1, -3.4]], 0.5, 0.3); for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.36, r = 1.4 + p.rng() * 1.6; line(p, 2, T.WINDOW, [[-2.2 + Math.cos(a) * 0.7, -3.6 + Math.sin(a) * 0.7], [-2.2 + Math.cos(a) * r, -3.6 + Math.sin(a) * r]], 0.18, 0.05); }
  const { hand } = mensch(p, -6.6, 0.8, 0.74, 1, { pose: { hv: [2, -10.4], hh: [2.4, -4.4] }, coat: T.BARK, dark: T.BARK_D, hair: T.MORD_D, beard: T.MORD_M, stout: 1.65 }); p.group(); line(p, 0, T.BARK_L, [[hand[0] - 0.5, hand[1] + 0.4], [hand[0] + 1.9, hand[1] - 1.4]], 0.36); shape(p, 1, T.STONE, [[hand[0] + 1.2, hand[1] - 2.7], [hand[0] + 2.5, hand[1] - 2.6], [hand[0] + 2.9, hand[1] - 0.2], [hand[0] + 1.6, hand[1] - 0.2]], 0.12);
  rauch(p, 5, -15.4, 7, 0.7); steine(p, 12.6, 1.6, 4, 7, 1, BLACK); schutt(p, -4, 2, 14, 7, RED);
}

/** Gesprengtes Tor im Eis: ein Rest von Utumno. */
export const utumno = ganz(utumnoArt);
function utumnoArt(p) {
  ground(p, 0, 0.6, 21, 4, T.SNOW);
  p.group(); shape(p, 0, T.TOWER_D, [[-8.6, 0.8], [-9, -10], [-6, -17], [-0.6, -20.4], [5.4, -16.6], [8.4, -10], [8, 0.8]], 0.3); p.add(2, T.INK, [[-6.8, 0.8], [-7, -9.6], [-4.4, -15.2], [-0.6, -17.6], [3.8, -15], [6.4, -9.6], [6.2, 0.8]]);
  for (const [x, y, s] of [[-8, -11.6, -1], [-5.4, -16.8, -1], [4.8, -16.4, 1], [7.6, -11.4, 1], [-0.6, -19.4, 0]]) shape(p, 3, T.MORD_M, [[x - 0.8, y + 0.8], [x + s * 2.2 - 0.1, y - 3], [x + 0.8, y + 0.6]], 0.16); // Eiserne Dornen
  p.group(); shape(p, 0, T.TOWER_M, [[-6.6, 0.8], [-6.4, -7.4], [-4.2, -10.4], [-1.8, -8.2], [-2.8, -4.6], [-1.6, -1], [-2.4, 0.8]], 0.2); for (const y of [-6.2, -2.4]) { line(p, 2, T.TOWER_D, [[-6.3, y], [-2.6, y + 0.4]], 0.7); for (let i = 0; i < 3; i++) p.add(3, T.STONE, oval(-5.8 + i * 1.3, y + i * 0.14, 0.24, 0.24, 7)); } // geborstener Torflügel
  shape(p, 4, T.TOWER_M, [[2, 1.8], [8.6, -1], [12, 0.8], [6, 3]], 0.2); line(p, 6, T.TOWER_D, [[4, 1.8], [9.6, -0.4]], 0.6);
  p.group(); // Eis hängt und wächst über den Stein
  for (const [x, y, h] of [[-5.6, -13.2, 5], [-3.4, -15.8, 3.6], [-1.4, -17, 6], [1.2, -16.6, 3.4], [3, -15.4, 5.4], [5, -12.4, 3.6]]) shape(p, 0, T.SNOW_S, [[x - 0.6, y], [x + 0.6, y - 0.1], [x + 0.1, y + h]], 0.1);
  for (const r of [[[-7.6, -15], [-4.6, -19], [-0.6, -21.6], [4.4, -18.2], [6.6, -14.6], [3.4, -16.6], [-0.6, -19.4], [-4, -17]]]) { shape(p, 1, T.SNOW, smooth(r, 1), 0.14); }
  schutt(p, -11, 0.8, 8, 8, BLACK, 1.5); schutt(p, 12, 1.4, 7, 7, BLACK, 1.3);
  p.group(); shape(p, 0, T.SNOW, smooth([[-20, 3.4], [-14, 1], [-7, 1.6], [0, 0.6], [6, 2.2], [13, 1.4], [20, 3.4]], 2), 0); p.add(2, T.SNOW_S, smooth([[-11, 3.2], [0, 1.8], [12, 2.6], [15, 3.3]], 1), THIN);
}

/** Schimmerndes Licht im Einschnitt der Berge, ein weißer Turm mit einer Lampe. */
export function tirion(p) {
  gleam(p, 0, -14, 15, 13);
  p.group(); shape(p, 0, T.HILL_M, smooth([[-9, 1.2], [-6, -4], [0, -7.4], [6, -4], [9, 1.2]], 2), 0.2); p.add(2, T.HILL_D, smooth([[1.6, 1.2], [1.2, -6.4], [6, -4], [9, 1.2]], 1), THIN); // grüner Hügel Túna
  for (const [x, y, w, h] of [[-5, -2.4, 1.8, 3.4], [-3, -4.2, 1.7, 4.6], [3, -4.2, 1.7, 4], [5, -2.4, 1.7, 3]]) { p.group(); shape(p, 0, T.WHITE, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], 0.16); p.add(2, T.WHITE_D, [[x + w * 0.1, y], [x + w * 0.1, y - h], [x + w / 2, y - h], [x + w / 2, y]]); shape(p, 3, T.STONE_L, smooth([[x - w * 0.6, y - h], [x - w * 0.4, y - h - 1], [x, y - h - 1.8], [x + w * 0.4, y - h - 1], [x + w * 0.6, y - h]], 1), 0.12); p.add(4, T.WINDOW, oval(x - w * 0.1, y - h * 0.55, 0.22, 0.42, 8)); }
  p.group(); shape(p, 0, T.WHITE, [[-1.5, -6], [-0.9, -20], [0.9, -20], [1.5, -6]], 0.2); p.add(2, T.WHITE_D, [[0.3, -6], [0.2, -20], [0.9, -20], [1.5, -6]]); for (const y of [-9, -12.4, -15.8]) p.add(3, T.WINDOW, oval(-0.3, y, 0.22, 0.5, 8)); shape(p, 3, T.WHITE, [[-1.5, -19.8], [-1.3, -20.8], [1.3, -20.8], [1.5, -19.8]], 0.16);
  gleam(p, 0, -22.4, 5, 4.4); p.group(); p.add(0, T.WHITE, oval(0, -22.4, 0.95, 1.2, 12)); shape(p, 1, T.STONE_L, [[-1.1, -23.2], [0, -26], [1.1, -23.2]], 0.14); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; line(p, 0, T.WHITE, [[Math.cos(a) * 1.5, -22.4 + Math.sin(a) * 1.6], [Math.cos(a) * 4.4, -22.4 + Math.sin(a) * 4]], 0.26, 0.05); }
  p.group(); shape(p, 0, T.STONE_L, curveBand([[-1.4, 1.6], [2.4, -0.6], [-1.2, -2.8], [0.6, -5.8]], 1.2, 0.4), 0.1); halme(p, 0, 1.8, 13, 0.7, 12, 1.4, T.LEAF_M);
}
const curveBand = (pts, a, b) => limb(curve(pts, 1).map(([x, y], i, l) => [x, y, lerp(a, b, i / (l.length - 1))]));

/** Landungsstein der Númenórer: Pfeiler mit Schiff und Stern, Ankerstein, Flut im Stein. */
export function landungsstein(p) {
  shade(p, 0.8, 0.8, 8.6, 1.6); schutt(p, 0, 0.4, 11, 7); p = versetzt(p, 0, 2.6); p.group();
  shape(p, 0, T.STONE_L, [[-4.6, -2.6], [-4.2, -4.2], [-3.4, -4.4], [-3, -19.6], [0, -23], [3, -19.6], [3.4, -4.4], [4.2, -4.2], [4.6, -2.6]], 0.24); p.add(2, T.STONE, [[1, -2.6], [0.9, -4.4], [0.7, -22.2], [3, -19.6], [3.4, -4.4], [4.2, -4.2], [4.6, -2.6]]);
  p.group(); p.add(0, T.ROCK_D, smooth([[-2.3, -11], [-1.6, -9.6], [1.4, -9.6], [2.4, -11.6], [1.2, -10.8], [-1.4, -10.8]], 1)); line(p, 0, T.ROCK_D, [[0, -10.8], [0, -15.4]], 0.3); p.add(0, T.ROCK_D, [[-0.3, -15], [-0.3, -11.4], [-2, -11.6]]); p.add(0, T.ROCK_D, [[0.3, -15], [2, -11.8], [0.3, -11.4]]); // Schiff
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; p.add(0, T.ROCK_D, [[Math.cos(a) * 1.5, -18 + Math.sin(a) * 1.5], [Math.cos(a + 0.5) * 0.45, -18 + Math.sin(a + 0.5) * 0.45], [Math.cos(a - 0.5) * 0.45, -18 + Math.sin(a - 0.5) * 0.45]]); } // fünfzackiger Stern
  for (let r = 0; r < 3; r++) line(p, 0, T.HATCH, curve([[-2.8, -8.2 + r * 1.2], [-1.4, -8.6 + r * 1.2], [0, -8 + r * 1.2], [1.4, -8.6 + r * 1.2], [2.9, -8.1 + r * 1.2]], 1), 0.22);
  p.group(); shape(p, 0, T.STONE, oval(8.8, -1.6, 2.6, 2.5, 18), 0.2); p.add(2, T.INK, oval(8.8, -1.8, 0.85, 0.85, 12)); p.add(2, T.ROCK_D, smooth([[9.8, -3.8], [11.2, -2], [10.6, 0.4], [9.4, 0.6], [10, -1.6]], 1), THIN); for (let i = 0; i < 7; i++) shape(p, 3, T.THATCH_D, oval(8.4 - i * 1.5, -0.8 + Math.sin(i) * 0.4 + i * 0.3, 0.9, 0.42, 10), 0.12); // Ankerstein mit altem Tau
  p.group(); for (const [x, y, r] of [[-2.6, -5, 1.1], [2.8, -15.6, 0.8], [-3, -17, 0.7]]) p.add(0, T.MOSS, blob(x, y, r, r * 0.6, 9, p.rng, 0.3)); steine(p, -8, 1, 5, 5, 0.9); halme(p, 0, 1.8, 12, 0.7, 14, 1.8, T.JUNG_M);
}

/** Feuerturm auf der Klippe über Umbar: numenorisches Mauerwerk, darauf der Korb der Korsaren. */
export function feuerturm(p) {
  const boden = p; schutt(boden, 0, 1.2, 9, 8, SANDY, 1); p = versetzt(p, 0, 9.2);
  tower(p, 0, -9.6, 7, 13, { l: T.SAND, d: T.SAND_D }, { taper: 0.74, roof: null, win: 3, door: true });
  p.group(); shape(p, 0, T.SAND, [[-3.6, -21.8], [-3.8, -23.6], [3.8, -23.6], [3.6, -21.8]], 0.2); p.add(2, T.SAND_D, [[0.6, -21.8], [0.6, -23.6], [3.8, -23.6], [3.6, -21.8]]); for (let i = 0; i < 5; i++) shape(p, 2, i > 2 ? T.SAND_D : T.SAND, rect(-3.8 + i * 1.7, -24.8, -2.9 + i * 1.7, -23.5), 0.14);
  p.group(); for (const x of [-1.9, 0, 1.9]) line(p, 0, T.TOWER_D, [[x * 0.5, -23.8], [x, -26.4]], 0.3); shape(p, 1, T.TOWER_M, [[-2.2, -26.2], [-1.5, -25], [1.5, -25], [2.2, -26.2]], 0.14); feuer(p, 0, -26.2, 1.4); rauch(p, 0.6, -30, 6, 0.9);
  p.group(); line(p, 0, T.BARK_D, [[8.8, -7.6], [8.8, -19]], 0.4); shape(p, 1, T.MORD_D, [[8.9, -19], [12, -18.4], [15.4, -19.2], [14.4, -16.6], [15.2, -14.2], [12, -14.6], [8.9, -14]], 0.14); line(p, 3, T.ROOF_R, curve([[10, -17.6], [11.2, -15.6], [12.4, -17.4], [13.8, -15.8]]), 0.5, 0.3); // schwarze Fahne
  mensch(p, -6.6, -9.4, 0.5, -1, { coat: T.ROOF_RD, cloak: T.MORD_M, hair: T.MORD_D, skin: T.BARK_L }); line(p, 9, T.BARK, [[-7.4, -9.2], [-7.2, -15.4]], 0.24);
  halme(boden, -7, 1.8, 6, 0.6, 7, 1.4, T.HILL_D);
}

/** Felsgräber in Harad: Fassaden mit Säulen, hoch in die rote Wand gehauen. */
export const felsgraeber = ganz(felsgraeberArt);
function felsgraeberArt(p) {
  const s = hang(p, SANDY);
  const grab = (x, y, w, h, n) => {
    p.group(); p.add(0, s.d, [[x - w / 2 - 0.8, y + 0.4], [x - w / 2 - 0.5, y - h - 1.4], [x + w / 2 + 1.3, y - h - 1.4], [x + w / 2 + 1.3, y + 0.4]]); shape(p, 1, s.l, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], 0.18); shape(p, 1, s.l, [[x - w / 2 - 0.5, y - h], [x, y - h - w * 0.3], [x + w / 2 + 0.5, y - h]], 0.18); p.add(3, T.ROOF_RD, oval(x, y - h - w * 0.09, w * 0.07, w * 0.07, 10));
    p.add(3, T.INK, rect(x - w * 0.14, y - h * 0.62, x + w * 0.14, y)); p.group(); for (let i = 0; i < n; i++) if (n < 4 || i % (n - 1) === 0 || Math.abs(i - (n - 1) / 2) > 0.8) { const cx = x - w / 2 + 0.7 + (i / (n - 1)) * (w - 1.4); column(p, cx, y, w * 0.09, h * 0.9, { l: s.hi, d: s.d }); }
    line(p, 4, T.ROOF_RD, [[x - w / 2 + 0.2, y - h + 0.4], [x + w / 2 - 0.2, y - h + 0.4]], 0.34);
  };
  grab(-11, -7.6, 8, 8, 4); grab(1.6, -3, 11, 11.6, 4); grab(13, -8.6, 6.6, 7, 4);
  p.group(); for (const [x, y] of [[-16.6, -15.4], [-6, -18.6], [9.8, -18.6], [17, -4.4], [-15.4, -3.6]]) { shape(p, 0, s.d, rect(x - 0.9, y - 1.8, x + 0.9, y), 0.12); p.add(2, T.INK, rect(x - 0.5, y - 1.4, x + 0.5, y)); }
  p.group(); for (let i = 0; i < 6; i++) shape(p, i, i % 2 ? s.l : s.hi, rect(-3.4 - (5 - i) * 0.02 + i * 0.4, -0.6 - i * 0.44, 6.6 - i * 0.4, -0.1 - i * 0.44), 0.1);
  mensch(p, 11, 1.4, 0.42, -1, { coat: T.ROOF_RD, robe: true, hood: T.WHITE_D, skin: T.BARK }); tier(p, 16, 1.4, 0.5, -1, KAMEL(p)); schutt(p, -4, 2, 15, 8, SANDY); ground(p, 0, 2, 18, 1.6, s.l, true);
}
/** Höcker und langer Hals für ein Lasttier der Wüste. */
const KAMEL = (p) => ({ fell: T.THATCH_D, dark: T.SAND_D, legs: 4.6, neck: [3, -2.6], horn: (at, kx, ky, k) => shape(p, 0, T.THATCH_D, at(smooth([[-2.6, -6.6], [-1.6, -8.8], [-0.2, -9.6], [1, -8.6], [1.8, -6.6]], 1)), 0.16 * k), tail: [[-3.9, -6.2], [-4.4, -4.4]] });

/** Schlucht mit Palmen und Wasserbecken, oben glühend, unten kühl. */
export function palmenschlucht(p) {
  p.group(); p.add(0, hang(p, SANDY).d, smooth([[-9, 0.6], [-7, -3], [0, -4.6], [7, -3], [9.4, 0.6]], 2), SOFT); shape(p, 1, T.WATER, smooth([[-8, 1], [-4.6, -1.8], [1, -2.4], [7, -1], [9, 1.4], [4, 3.2], [-5, 3]], 2), 0.2); for (const [x, y] of [[-3, 0], [2, 1.4], [4, -0.4], [-4, 1.8]]) line(p, 3, T.WATER_L, [[x - 1.5, y], [x + 1.4, y - 0.15]], 0.24, 0.06);
  const palme = (x, y, h, l) => {
    stamm(p, [[x, y, 1.3], [x + l * 0.3, y - h * 0.4, 0.9], [x + l, y - h, 0.7]], [], T.BARK_L, T.BARK); p.group(); for (let i = 1; i < 7; i++) line(p, 0, T.BARK_D, [[x + l * (i / 7) ** 1.4 - 0.5, y - (h * i) / 7], [x + l * (i / 7) ** 1.4 + 0.45, y - (h * i) / 7 - 0.12]], 0.2, 0.1);
    const X = x + l, Y = y - h; p.group();
    for (const [a, b] of [[-5.6, 1.6], [-5, -1.4], [-2.6, -3], [0.4, -3.6], [3, -2.8], [5.2, -1.2], [5.6, 1.9], [-3.6, 3.4], [3.8, 3.6]]) { const mid = [X + a * 0.55, Y + b * 0.5 - 1.6], end = [X + a, Y + b]; shape(p, b > 1.5 ? 0 : 2, b > 1 ? T.JUNG_M : T.LEAF_M, limb([[X, Y, 0.3], [mid[0], mid[1], 1.2], [end[0], end[1], 0.15]]), 0.12); line(p, 4, T.JUNG_L, [[X, Y], mid, end], 0.14, 0.05); }
    for (const s of [-0.5, 0.2, 0.7]) p.add(5, T.ROOF_RD, oval(X + s, Y + 0.8 + Math.abs(s) * 0.4, 0.42, 0.5, 8));
  };
  palme(-5.6, -0.8, 12.6, -1.8); palme(6, -0.4, 14.6, 1.4); palme(1, -2.2, 9.6, 0.6);
  tier(p, -10.6, 2.6, 0.56, 1, { fell: T.SAND_D, dark: T.BARK, neck: [2.6, 2.8], horn: (at, kx, ky, k) => { for (const d of [0, 0.5]) line(p, 1, T.BARK_D, at([[kx - 0.2 + d, ky - 0.6], [kx - 1 + d, ky - 3], [kx - 0.4 + d, ky - 4.6]]), 0.36 * k, 0.12 * k); } }); // trinkende Gazelle
  halme(p, -8, 1.4, 4, 1, 10, 2, T.JUNG_M); halme(p, 9, 1.4, 3, 1, 9, 2, T.JUNG_M); steine(p, 2, 3, 9, 5, 0.8, SANDY);
}

/** Passwacht in Khand: Trutzturm aus Lehm und Fels, Reiter mit Lanze. */
export function passwacht(p) {
  const q = versetzt(p, 0, 9.6);
  p.group(); shape(p, 0, T.SAND, [[-4.4, 0.6], [-3.8, -7.4], [8.8, -7.8], [9.4, 0.6]], 0.2); p.add(2, T.SAND_D, [[-4, -1.6], [-3.8, -7.4], [8.8, -7.8], [9, -6.6], [-3.2, -6]], THIN); p.add(3, T.MORD_D, smooth([[0.4, 0.6], [0.6, -3.6], [2.4, -5.4], [4.2, -3.6], [4.4, 0.6]], 1)); for (let i = 0; i < 9; i++) shape(p, 3, T.SAND, [[-3.8 + i * 1.4, -7.4], [-3.3 + i * 1.4, -9], [-2.8 + i * 1.4, -7.5]], 0.12); // Zackenmauer
  tower(q, -7.8, -10.8, 6, 9.4, { l: T.SAND, d: T.SAND_D }, { taper: 0.72, roof: null, win: 2 }); q.group(); for (let i = 0; i < 4; i++) shape(q, 0, i > 1 ? T.SAND_D : T.SAND, [[-10 + i * 1.2, -20], [-9.4 + i * 1.2, -21.8], [-8.8 + i * 1.2, -20]], 0.14); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) line(q, 1, T.BARK_D, [[-7.8 + s * 2.1, -13 - i * 2.2], [-7.8 + s * 3.3, -13.1 - i * 2.2]], 0.4); // Balkenköpfe
  line(q, 0, T.BARK_D, [[-7.8, -20.6], [-7.8, -27]], 0.32); shape(q, 1, T.ROOF_R, [[-7.7, -27], [-2.6, -25.8], [-7.7, -23.8]], 0.14); q.add(3, T.GOLD, oval(-6.4, -25.6, 0.6, 0.6, 10)); // Wimpel mit Sonnenscheibe
  p.card(10.6, 1.6, () => { // Reiter
  tier(p, 10.6, 1.6, 0.76, 1, { fell: T.BARK, dark: T.BARK_D, legs: 4.2, neck: [2, -3], tail: [[-3.9, -5.6], [-5, -4.6], [-5, -1.6]], horn: (at, kx, ky, k) => shape(p, 0, T.BARK_D, at([[kx - 0.7, ky - 0.6], [kx - 1.7, ky + 0.8], [2.4, -6.2], [2.9, -6.6]]), 0.1) });
  const { hand } = mensch(p, 10.2, -1.1, 0.72, 1, { pose: { hip: [0, -4.6], fv: [1.2, -0.8], fh: [0.4, -0.8], hv: [1.9, -5.4] }, coat: T.ROOF_RD, cloak: T.MORD_M, helm: T.GOLD_D, skin: T.BARK_L, legs: T.BARK_D }); p.group(); line(p, 0, T.BARK, [[hand[0] - 0.8, hand[1] + 5], [hand[0] + 1.4, hand[1] - 11]], 0.3); shape(p, 1, T.STONE_L, [[hand[0] + 1, hand[1] - 10.8], [hand[0] + 1.8, hand[1] - 13.4], [hand[0] + 1.9, hand[1] - 10.8]], 0.12);
  });
  schutt(p, -2, 1.6, 15, 8, WARM); halme(p, 0, 2.2, 14, 0.6, 8, 1.2, T.HILL_D);
}

/** Lasttiere der Steppenvölker auf dem Weg über den Pass. */
export function karawane(p) {
  ground(p, 0, 0.6, 22, 2.6, T.EARTH);
  const yak = (x, y, k, tuch) => {
    p.card(x, y, () => {
    tier(p, x, y, k, -1, { fell: T.BARK_D, dark: T.MORD_D, bulk: 1.25, legs: 2.6, shaggy: true, neck: [1.9, 0.6], tail: [[-3.9, -5], [-4.9, -3.8], [-4.7, -1.4]], horn: (at, kx, ky, q) => { for (const d of [0, 0.7]) shape(p, 0, T.WHITE_D, at(limb([[kx - 0.5 + d, ky - 0.5, 0.5], [kx - 0.2 + d, ky - 2.2, 0.36], [kx + 0.9 + d, ky - 2.8, 0.1]])), 0.12 * q); } });
    const at = place(x, y, k, -1); p.group(); shape(p, 0, tuch, at([[-2.6, -6.2], [1.6, -6.3], [2, -3], [-3, -2.8]]), 0.16); for (let i = 0; i < 6; i++) line(p, 2, T.GOLD, at([[-2.7 + i * 0.9, -3.4], [-2.4 + i * 0.9, -2.9]]), 0.2); shape(p, 2, T.THATCH, at(smooth([[-2.8, -6], [-2.9, -8], [-1.2, -8.8], [0.8, -8.6], [1.8, -7.6], [1.6, -6]], 1)), 0.16); shape(p, 2, T.ROOF_BD, at(smooth([[-2, -8.4], [-1.8, -9.7], [0.8, -9.8], [1.2, -8.4]], 1)), 0.14); for (const a of [-1.8, 0.6]) line(p, 4, T.BARK_D, at([[a, -9.6], [a - 0.1, -6]]), 0.2);
    });
  };
  yak(15, -0.6, 1, T.ROOF_RD); yak(2.4, 0.2, 1.06, T.ROOF_BD); yak(-11, 0.8, 1, T.ROOF_RD);
  mensch(p, 8.8, 1.6, 0.7, -1, { pose: "walk", coat: T.THATCH_D, helm: T.ROOF_RD, skin: T.BARK_L, robe: true });
  p.card(-19, 1.2, () => {
  const { hand } = mensch(p, -19, 1.2, 0.84, -1, { pose: "walk", coat: T.ROOF_R, dark: T.ROOF_RD, cloak: T.THATCH_D, helm: T.BARK, skin: T.BARK_L, robe: true }); p.group(); line(p, 0, T.BARK, [[hand[0] - 0.4, 1.2], [hand[0] - 0.2, -10.4]], 0.32); line(p, 0, T.THATCH_D, curve([[-18.6, -3], [-17.6, -1.8], [-16.6, -3.4]]), 0.2);
  });
  steine(p, 0, 2, 20, 9, 0.8, RED);
}

/** Wasserfall in mehreren Stufen, im Nebelwald der Gelben Berge. */
export function nebelfall(p) {
  p.card(0, 1, () => nebelfallArt(p)); // ein Fall ist eine stehende Wand aus Wasser
}
function nebelfallArt(p) {
  waterfall(p, -1, -29.6, -19, 2.2); p.group(); shape(p, 0, T.WATER, smooth([[-4.6, -18.4], [-1, -19.4], [3.4, -18.6], [2, -17.2], [-3, -17]], 2), 0.16); waterfall(p, 0.8, -17.8, -8.4, 3); p.group(); shape(p, 0, T.WATER, smooth([[-5, -7.8], [0, -9], [6.4, -8], [4.4, -6], [-3, -5.8]], 2), 0.16); waterfall(p, -0.8, -6.8, 0, 3.8); p.group(); shape(p, 0, T.WATER, smooth([[-9, 0.8], [-2, -1], [6, -0.8], [10, 1.4], [3, 3], [-6, 2.8]], 2), 0.2);
  for (const [x, y, k, s] of [[-12, -4, 1.1, 1], [12, -3.4, 1, -1], [-10.4, -14, 0.9, 1], [10.4, -13, 0.9, -1], [-7, -23, 0.7, 1], [7.4, -23.6, 0.7, -1], [-13, 1.8, 1.2, 1], [13, 1.8, 1.1, -1]]) { // Baumfarne
    p.group(); if (k > 0.75) shape(p, 0, T.BARK_D, limb([[x, y, 1 * k], [x + 0.3 * s, y - 3.4 * k, 0.7 * k]]), 0.12); const X = x + 0.3 * s, Y = y - 3.4 * k;
    for (const [a, b] of [[-4, 1.2], [-3.2, -1.4], [-1.2, -2.8], [1.2, -2.8], [3.2, -1.4], [4, 1.2]]) { const c = [X + a * 0.55 * k, Y + (b * 0.6 - 1.2) * k], e = [X + a * k, Y + b * k]; shape(p, 1, b > 0 ? T.JUNG_M : T.LEAF_D, limb([[X, Y, 0.3 * k], [c[0], c[1], 1.25 * k], [e[0], e[1], 0.12]]), 0.1); line(p, 3, T.JUNG_L, [[X, Y], c, e], 0.16, 0.05); }
  }
  p.group(); for (const [x, y, r] of [[-9, -10, 7], [9, -17.6, 6], [0, -0.6, 9]]) p.add(0, T.FOAM, blob(x, y, r, 1.6, 14, p.rng, 0.16), VEIL2);
  vogel(p, 8.6, -30, 2.4, -1, T.ROOF_R, T.ROOF_BD); vogel(p, 12.4, -26.4, 1.9, -1, T.ROOF_R, T.ROOF_BD); schutt(p, 0, 2.6, 12, 7);
}
const VEIL2 = SOFT;

/** Kraniche rasten an einem Bergsee. */
export const kraniche = ganz(kranicheArt);
function kranicheArt(p) {
  p.group(); shape(p, 0, T.WATER, smooth([[-17, 0.4], [-9, -2.4], [2, -3], [12, -2], [17, 0.6], [9, 3], [-8, 3]], 2), 0.18); for (let i = 0; i < 9; i++) { const x = -12 + i * 2.9, y = -1.2 + (i % 3) * 1.2; line(p, 2, T.WATER_L, [[x - 1.2, y], [x + 1.2, y - 0.14]], 0.22, 0.06); }
  const kranich = (x, y, k, s, kopf) => {
    p.card(x, y, () => {
    const at = place(x, y, k, s); p.group(); line(p, 0, T.INK, at([[-0.4, -5.6], [-0.2, -2.8], [-0.5, 0]]), 0.3 * k); line(p, 0, T.INK, at([[0.4, -5.6], [0.9, -3], [0.5, 0]]), 0.3 * k);
    shape(p, 1, T.STONE_L, at(smooth([[-3.8, -5.2], [-2.4, -7.4], [0.4, -8.2], [2, -7.4], [1.6, -6], [-0.4, -5.2]], 2)), 0.16); shape(p, 1, T.TOWER_M, at(smooth([[-1.6, -6.2], [-3.4, -6.4], [-5, -4.6], [-4.4, -3.4], [-2.8, -4.4]], 1)), 0.12); line(p, 3, T.STONE, at([[-2.4, -6.2], [0.6, -6.6]]), 0.24, 0.08);
    const n = kopf ? [[1.4, -7.2, 1.1], [2.6, -9.6, 0.7], [2, -12, 0.6], [2.6, -13.6, 0.8]] : [[1.4, -7, 1.1], [3.4, -6.2, 0.7], [4.2, -3.6, 0.55], [4.6, -1.6, 0.75]], e = n[3]; shape(p, 3, T.STONE_L, at(limb(n)), 0.14); p.add(5, T.INK, at(limb([[n[2][0], n[2][1], 0.5], [(n[2][0] + e[0]) / 2, (n[2][1] + e[1]) / 2, 0.6]]))); p.add(5, T.ROOF_R, at(oval(e[0], e[1] - 0.2, 0.36, 0.26, 8))); shape(p, 5, T.BARK_L, at(kopf ? [[e[0] + 0.3, e[1] - 0.2], [e[0] + 2.4, e[1] + 0.3], [e[0] + 0.3, e[1] + 0.3]] : [[e[0] - 0.2, e[1] + 0.3], [e[0] + 0.4, e[1] + 2], [e[0] + 0.4, e[1] + 0.1]]), 0.08);
    });
  };
  kranich(-9.4, 0.4, 1, 1, true); kranich(-1.6, -0.6, 0.9, -1, false); kranich(5.6, 1, 1.06, 1, true); kranich(12.4, -0.2, 0.86, -1, true);
  p.group(); for (const [x, y] of [[-13, 1.6], [15, 1.2], [1.6, 2.6]]) for (let i = 0; i < 6; i++) { const a = x - 1.6 + i * 0.6, h = 3 + p.rng() * 2.6; line(p, 0, T.LEAF_D, [[a, y], [a + 0.2, y - h * 0.6], [a + 0.9, y - h]], 0.24, 0.07); }
  vogel(p, 2, -17.6, 4, -1, T.STONE_L, T.TOWER_M); vogel(p, 9, -15.6, 3, -1, T.STONE_L, T.TOWER_M); steine(p, -4, 3, 10, 5, 0.8);
}

/** Hängebrücke aus Tauen über eine tiefe Kluft im Bergurwald. */
export const haengebruecke = ganz(haengebrueckeArt);
function haengebrueckeArt(p) {
  schutt(p, -12, 0.6, 5, 4); schutt(p, 12, -0.4, 5, 4);
  p = versetzt(p, 0, 14.4); // die Taue spannen sich von Ufer zu Ufer über den Bach
  const y = (t, up) => -14.8 - up + Math.sin(t * Math.PI) * (4.6 + up * 0.18) - t * 1.4, at = (t) => lerp(-11, 11, t);
  p.group(); for (const up of [3.4, 0]) line(p, up ? 2 : 0, T.THATCH_D, Array.from({ length: 13 }, (_, i) => [at(i / 12), y(i / 12, up)]), 0.36);
  for (let i = 0; i < 23; i++) { const t = (i + 0.5) / 23; if (i === 14) continue; shape(p, 1, i % 3 ? T.BARK_L : T.BARK, limb([[at(t) - 0.36, y(t, 0) + 0.35, 0.66], [at(t) + 0.4, y(t, 0) - 0.5, 0.6]]), 0.1); if (i % 2) line(p, 2, T.THATCH_D, [[at(t), y(t, 0)], [at(t) + 0.2, y(t, 3.4)]], 0.18); }
  for (const [x, b] of [[-11.6, -14.6], [11.6, -16]]) for (const d of [0, 1.5]) { shape(p, 3, T.BARK, limb([[x + d - 0.7, b + 0.6, 1], [x + d - 0.7, b - 5, 0.8]]), 0.16); line(p, 5, T.THATCH, [[x + d - 1.2, b - 3.4], [x + d - 0.2, b - 3.2]], 0.5); }
  mensch(p, -2.6, y(0.38, 0) - 0.2, 0.5, 1, { pose: "walk", coat: T.LEAF_D, skin: T.BARK, hair: T.MORD_D, legs: T.THATCH_D }); p.group(); shape(p, 0, T.THATCH, smooth([[-4.4, -14.6], [-4.4, -16.6], [-3.2, -17], [-2.8, -14.8]], 1), 0.12); // Traglast
  for (const [x, yy, r] of [[-17, -15.4, 4], [17, -16.6, 4.2], [-14.6, -14, 2.6]]) { p.group(); for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; shape(p, i % 2, i % 2 ? T.JUNG_M : T.LEAF_D, limb([[x, yy + 1.4, 0.4], [x + Math.cos(a) * r * 0.6, yy + Math.sin(a) * r * 0.8, 1.3], [x + Math.cos(a) * r, yy + Math.sin(a) * r * 0.6 + 0.6, 0.15]]), 0.1); } }
}

/** Kormorane trocknen ihre Flügel auf Klippen am Binnenmeer. */
export const kormorane = ganz(kormoraneArt);
function kormoraneArt(p) {
  wand(p, [[-14, 1.4], [-13, -5], [-9, -11], [-5, -10], [-3, -4], [0, -7], [4, -14], [8, -13], [11, -5], [14, 1.4]], 6, WARM, 0.5);
  p.group(); for (const [x, y, w] of [[-7, -10.8, 1.6], [5.6, -14, 1.6], [0, -7, 1]]) for (let i = 0; i < 4; i++) line(p, 0, T.WHITE, [[x - w + i * w * 0.6, y + 0.4], [x - w + i * w * 0.6 + 0.2, y + 2 + p.rng() * 3]], 0.44, 0.1);
  const vog = (x, y, k, s, offen) => {
    const at = place(x, y, k, s); p.group();
    if (offen) for (const d of [-1, 1]) shape(p, 0, d < 0 ? T.TOWER_M : T.TOWER_D, at([[d * 0.4, -4.6], [d * 2.8, -6], [d * 5.2, -4.8], [d * 5, -3], [d * 4.2, -3.6], [d * 3.8, -2], [d * 3, -2.9], [d * 2.4, -1.5], [d * 1.8, -2.6], [d * 0.6, -1.8]]), 0.14);
    shape(p, 1, T.TOWER_D, at(smooth([[-1.1, -0.2], [-1.2, -3], [-0.4, -5], [0.8, -5], [1.3, -3], [1, -0.4], [0, 0.6]], 1)), 0.14); shape(p, 1, T.TOWER_D, at(limb([[0.2, -4.6, 1.1], [-0.4, -6.4, 0.7], [0.3, -8, 0.7], [0.9, -8.5, 0.9]])), 0.12); shape(p, 3, T.GOLD, at([[1.1, -8.9], [3, -8.4], [2.9, -8], [1.1, -8.1]]), 0.08); p.add(3, T.WHITE, at(smooth([[0.2, -8], [1, -8], [0.7, -7.3]], 1)));
  };
  vog(-7, -10.8, 0.95, 1, true); vog(5.6, -13.8, 1, -1, true); vog(0.2, -6.8, 0.8, 1, false); vog(9.6, -8.4, 0.75, -1, false);
  p.group(); for (let i = 0; i < 9; i++) { const x = -13 + i * 3.2; line(p, 0, i % 2 ? T.FOAM : T.WATER_L, curve([[x - 1.8, 2.2], [x - 0.6, 1.6], [x + 0.6, 2.2], [x + 1.8, 1.8]], 1), 0.36, 0.12); } vogel(p, -14, -17, 3, 1, T.TOWER_M, T.TOWER_D);
}

/** Steinböcke auf den roten Wänden, zwei tragen ihren Kampf aus. */
export function steinboecke(p) {
  const boden = p; p = versetzt(p, 0, 7);
  const horn = (r) => (at, kx, ky, k) => { for (const d of [0, 0.7]) { const q = [[kx - 0.3 + d, ky - 0.5, 0.95], [kx - 0.9 + d, ky - 3.2 * r, 0.8], [kx - 2.8 + d, ky - 4.6 * r, 0.55], [kx - 4.4 + d, ky - 3.8 * r, 0.14]]; shape(p, 0, T.BARK_L, at(limb(q)), 0.14 * k); for (let i = 1; i < 6; i++) { const t = i / 6, a = lerp(q[0][0], q[2][0], t * t), b = lerp(q[0][1], q[2][1], Math.sqrt(t)); line(p, 2, T.BARK_D, at([[a - 0.5, b], [a + 0.4, b - 0.3]]), 0.18 * k); } } };
  const o = (r) => ({ fell: T.BARK, dark: T.BARK_D, legs: 2.9, neck: [1.8, -2], horn: horn(r), tail: [[-3.9, -5], [-4.7, -5.6]] });
  p.card(-3.4, -7, () => { // die Kämpfenden gehören zusammen
  tier(p, -9.4, -7, 0.86, 1, { ...o(1), neck: [2.2, -1], step: 1.1 }); tier(p, 2.6, -7, 0.86, -1, { ...o(1), neck: [2.2, -1], step: 1.1 });
  });
  tier(p, 12.4, -13, 0.72, -1, { ...o(0.5), fell: T.BARK_L, dark: T.BARK }); p.group(); for (let i = 0; i < 5; i++) line(p, 0, T.WHITE_D, [[-3.4 + (p.rng() - 0.5) * 1.4, -13 + (p.rng() - 0.5)], [-3.4 + (i - 2) * 1, -15.4 - p.rng()]], 0.2, 0.05);
  schutt(boden, 0, 1.2, 16, 9, RED); halme(boden, -8, 1.8, 8, 0.7, 9, 1.3, T.HILL_D);
}
