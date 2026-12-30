/** Emyn Muil, Erebor und Düsterwald: Motive an der Handlung. Zeichnungen, Lage und Texte stehen in motive.js. */
import { TONE as T, blob, lerp } from "../../hires_art.js";
import { line, oval, shape, waterfall } from "../../hires_kit.js";
import { BLACK, ganz, GREY, SOFT, THIN, WARM, curve, feuer, ground, halme, limb, mensch, place, polster, rauch, shade, smooth, stamm, steine, vogel, hang, schutt, wand } from "./motive_kit.js";

/** Gollum klettert kopfüber die Wand hinab, die Finger in den Rissen. */
export const gollum = ganz(gollumArt);
function gollumArt(p) {
  p.group(); // Risse im Hang, in denen er sich hält
  for (const c of [[[-6, -16], [-5, -11], [-6, -6], [-4.4, -1]], [[1.4, -18], [0.4, -12], [2.2, -6], [1.2, -1]], [[5.6, -15], [4.8, -9], [6, -4]]]) line(p, 0, hang(p).d, c, 0.6, 0.14);
  const at = place(-1.2, -9.4, 1.12, 1, 0.16), skin = T.STONE_L, dark = T.STONE;
  p.group(); p.add(0, T.SHADOW, at(smooth([[-1.2, -4], [2.6, -4], [3.2, 2.4], [1.6, 5], [-0.6, 4]], 1)), THIN);
  p.group(); // Beine oben, gespreizt wie bei einer Spinne
  for (const l of [[[0.7, -3.4, 1], [3.6, -4.6, 0.75], [3.2, -8, 0.55], [4, -9.2, 0.7]], [[-0.8, -3.4, 1], [-3.7, -4, 0.75], [-3.4, -7.2, 0.55], [-4.3, -8.3, 0.7]]]) shape(p, 0, dark, at(limb(l)), 0.2);
  for (const l of [[[1.1, 1.6, 0.9], [3.7, 2.2, 0.62], [4.1, 5, 0.46], [4.8, 6, 0.6]], [[-1.1, 1.6, 0.9], [-3.6, 3.2, 0.62], [-3.1, 6.4, 0.46], [-3.6, 7.6, 0.6]]]) shape(p, 0, skin, at(limb(l)), 0.2);
  for (const [x, y, s] of [[4.8, 6, 1], [-3.6, 7.6, -1]]) for (const k of [-0.5, 0.1, 0.7]) line(p, 2, skin, at([[x, y], [x + s * (0.4 + k * 0.4), y + 1.3 - Math.abs(k) * 0.4]]), 0.34, 0.14);
  p.group(); shape(p, 0, skin, at(smooth([[-1.1, -4.2], [1.1, -4.2], [1.3, -1.4], [1.5, 1.6], [0.7, 2.7], [-0.7, 2.7], [-1.5, 1.6], [-1.2, -1.4]], 1)), 0.2);
  p.add(2, dark, at([[0.3, -4], [1.1, -4], [1.3, -1.4], [1.5, 1.6], [0.7, 2.6], [0.5, 0]]));
  for (let i = 0; i < 5; i++) line(p, 3, T.HATCH, at([[-0.9, -1.6 + i * 0.72], [0, -1.2 + i * 0.72], [0.9, -1.6 + i * 0.72]]), 0.17, 0.08); // Rippen
  shape(p, 3, T.BARK_D, at([[-1.4, -4.7], [1.4, -4.7], [1.2, -3.2], [0.3, -2.6], [-1.2, -3.3]]), 0.16); // Lendentuch
  p.group(); shape(p, 0, skin, at(oval(0, 4.1, 1.5, 1.7, 14)), 0.2);
  for (const s of [-1, 1]) { p.add(2, T.INK, at(oval(s * 0.62, 4.6, 0.5, 0.42, 9))); p.add(3, T.GLOW, at(oval(s * 0.62, 4.6, 0.36, 0.3, 9))); p.add(4, T.WINDOW, at(oval(s * 0.62, 4.62, 0.17, 0.17, 7))); }
  for (const k of [-0.9, -0.3, 0.4, 1]) line(p, 2, T.BARK_D, at([[k, 3], [k * 1.5, 1.7], [k * 1.9, 0.9]]), 0.14, 0.05);
  schutt(p, 0, 1.4, 9, 6, GREY, 1);
}

/** Smaugs Einöde: verkohlte Stümpfe, dazwischen das erste Grün. */
export function stuempfe(p) {
  ground(p, 0, 0.6, 17, 4.2, T.ASH); ground(p, -5, 1, 8, 2.4, T.MORD_M, true);
  const stumpf = (x, y, h, w, lean, aeste = []) => {
    shade(p, x + 1, y, w * 1.4, 0.7);
    stamm(p, [[x - lean * 0.1, y, w * 1.5], [x, y - h * 0.18, w], [x + lean * 0.5, y - h * 0.6, w * 0.8], [x + lean, y - h, w * 0.66]], aeste, T.MORD_M, T.MORD_D);
    p.group(); const t = x + lean, u = y - h;
    shape(p, 0, T.MORD_M, [[t - w * 0.34, u + 0.4], [t - w * 0.36, u - 1.1], [t - w * 0.12, u - 0.4], [t + w * 0.04, u - 2], [t + w * 0.2, u - 0.5], [t + w * 0.36, u - 1.2], [t + w * 0.33, u + 0.4]], 0.14); // gesplittertes Ende
    for (let i = 0; i < 4; i++) { const yy = y - h * (0.2 + i * 0.18); line(p, 2, T.ASH, [[x - w * 0.36 + lean * (i * 0.2), yy], [x - w * 0.2 + lean * (i * 0.2), yy - h * 0.12]], 0.3, 0.1); }
  };
  stumpf(-9.5, -1.4, 15, 2.2, 1.6, [[[-9, -10.4, 0.9], [-12, -13.6, 0.6], [-12.6, -16.4, 0.2]], [[-8.4, -13, 0.8], [-5.8, -16, 0.5], [-5.6, -18.6, 0.15]]]);
  stumpf(7.6, -2, 8.6, 2.6, -1);
  stumpf(-1.4, 0, 5, 3, 0.4);
  stumpf(13.2, 0.6, 4, 2, 0.5);
  p.group(); shape(p, 0, T.MORD_M, limb([[1.6, 1.9, 1.7], [6, 1.5, 1.6], [10.6, 2.3, 0.8]]), 0.18); line(p, 2, T.ASH, [[2, 1.6], [6, 1.1], [9.6, 1.9]], 0.24, 0.08); // gefallener Stamm
  steine(p, -4, 2.4, 9, 6, 0.8, BLACK);
  halme(p, -3, 1.6, 4, 1.1, 7, 1.5, T.LEAF_M); halme(p, 10, 2.6, 4, 0.8, 5, 1.3, T.LEAF_M);
  p.group(); // ein junger Birkentrieb zwischen den Stümpfen
  line(p, 0, T.MALL_BARK, [[3.6, 0.6], [3.8, -3], [3.5, -6.6]], 0.42, 0.14);
  for (const [x, y] of [[3.1, -4], [4.6, -4.6], [3, -5.8], [4.3, -6.6], [3.5, -7.6], [4.5, -3.2]]) shape(p, 1, T.LEAF_M, blob(x, y, 0.7, 0.5, 8, p.rng, 0.2), 0.08);
}

/** Sitz des Hörens: Stufen, Pfeiler und ein hoher Steinsitz, halb verfallen. */
export function amonlhaw(p) {
  shade(p, 1, 1, 17, 2.6);
  schutt(p, 0, 0.8, 17, 9);
  for (let i = 0; i < 5; i++) { p.group(); const w = 5.4 - i * 0.3, y = 0.6 - i * 1.36; shape(p, 0, T.STONE_L, [[-w, y], [-w + 0.3, y - 1.3], [w - 0.3, y - 1.3], [w - (i === 2 ? 0.9 : 0), y]], 0.16); p.add(2, T.STONE, [[-w, y], [-w + 0.1, y - 0.6], [w - 0.1, y - 0.6], [w - (i === 2 ? 0.9 : 0), y]]); }
  p.group(); // Lehne und Wangen des Sitzes
  shape(p, 0, T.STONE, [[-4.4, -6.2], [-4.2, -16.6], [-3, -18.6], [-1.2, -19.4], [0.4, -18.4], [1.6, -19], [2.4, -16.4], [4, -15.6], [4.4, -6.2]], 0.24);
  p.add(2, T.ROCK_D, [[1.6, -6.2], [1.5, -18.8], [2.4, -16.4], [4, -15.6], [4.4, -6.2]], THIN);
  p.add(2, T.STONE_L, [[-3.7, -9.4], [-3.5, -16.3], [-2.6, -17.8], [-1.3, -18.4], [-1.4, -9.4]], THIN);
  shape(p, 3, T.STONE_L, [[-3.2, -6.2], [-3.1, -9.4], [3.2, -9.4], [3.3, -6.2]], 0.2); p.add(5, T.ROCK_D, [[0.9, -6.2], [0.9, -9.3], [3.2, -9.3], [3.3, -6.2]], THIN);
  for (const s of [-1, 1]) { shape(p, 6, s < 0 ? T.STONE_L : T.STONE, [[s * 3.1, -6.2], [s * 3.1, -11.6], [s * 4.1, -12.2], [s * 5, -11.4], [s * 5.1, -6.2]], 0.2); line(p, 8, T.HATCH, [[s * 4, -11.4], [s * 4.1, -6.6]], 0.2); }
  for (const c of [[[-2.6, -17.6], [-1.8, -15], [-2.4, -12.8]], [[0.4, -18], [0, -14.6], [1, -12]]]) line(p, 8, T.INK, c, 0.26, 0.08);
  p.group(); for (const [x, h] of [[-13.2, 9], [-9.4, 5.4], [9.6, 11.4], [13.6, 4]]) { shape(p, 0, T.STONE_L, [[x - 1.1, -2], [x - 1, -2 - h], [x - 0.3, -2.9 - h], [x + 0.5, -1.7 - h], [x + 1, -2.3 - h], [x + 1.1, -2]], 0.2); p.add(2, T.STONE, [[x + 0.2, -2], [x + 0.2, -2 - h], [x + 1, -2.3 - h], [x + 1.1, -2]]); shape(p, 2, T.STONE_L, [[x - 1.6, -1.6], [x - 1.5, -2.7], [x + 1.5, -2.7], [x + 1.6, -1.6]], 0.16); } // Pfeilerstümpfe
  steine(p, 11, -0.4, 5, 6, 1.1); steine(p, -11, 0.4, 5, 5, 0.9);
  p.group(); for (const [x, y, r] of [[-3.6, -17.4, 1], [-4.2, -8, 0.9], [4.6, -11.6, 0.8], [-13, -10.6, 0.8]]) p.add(0, T.MOSS, blob(x, y, r * 1.2, r * 0.6, 9, p.rng, 0.3));
  halme(p, -6, 0.9, 6, 0.9, 9, 1.6); halme(p, 8, 0.8, 6, 0.8, 8, 1.6);
}

/** Tragstelle: Bootsrutsche aus Rundhölzern, daneben die alte Mauer, ein Boot wird getragen. */
export function tragstelle(p) {
  ground(p, 0, 0, 17, 3.6, T.EARTH);
  p.group(); for (let i = 0; i < 9; i++) { const x = -14 + i * 3.4, y = 1.6 - i * 0.62; shape(p, 0, i % 3 ? T.BARK_L : T.BARK, limb([[x - 0.8, y + 1, 0.9], [x + 1, y - 1.6, 0.8]]), 0.16); } // Rundhölzer
  p.group(); // Mauer der Könige
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const x = 0.4 + i * 2.7 + (r % 2) * 1.2, y = -4.6 - r * 1.7; if (r === 2 && i % 2) continue; shape(p, r, (i + r) % 3 ? T.STONE : T.STONE_L, [[x, y], [x + 0.1, y - 1.6], [x + 2.4, y - 1.7], [x + 2.5, y]], 0.16); }
  p.group(); p.add(0, T.MOSS, blob(7, -8.4, 2.4, 0.6, 10, p.rng, 0.3)); p.add(0, T.MOSS, blob(2, -5, 1.6, 0.5, 10, p.rng, 0.3));
  p.card(0, 0, () => { // Träger und Boot gehören zusammen
  mensch(p, -7, 0, 0.95, 1, { pose: "walk", coat: T.HILL_D, dark: T.LEAF_D, cloak: T.STONE, hair: T.BARK_D });
  mensch(p, 6, -1.6, 0.95, 1, { pose: "walk", coat: T.ROOF_RD, cloak: T.STONE, hair: T.BARK });
  p.group(); // Boot kieloben auf den Schultern
  shape(p, 0, T.STONE_L, smooth([[-14.4, -7.8], [-11, -9.8], [-3, -11.8], [6, -12.8], [12, -12.4], [15.4, -10.8], [10, -9.8], [0, -8.4], [-9, -7.4]], 2), 0.24);
  p.add(2, T.STONE, smooth([[-14, -7.8], [-6, -8.8], [4, -10], [15, -10.8], [10, -9.8], [0, -8.4], [-9, -7.4]], 1)); for (const d of [0.9, 1.9]) line(p, 3, T.HATCH, curve([[-11, -8.6 - d * 0.5], [0, -9.6 - d], [12, -10.8 - d * 0.6]]), 0.2, 0.1);
  });
  steine(p, -12, 2, 4, 5, 0.9); halme(p, 10, 0.8, 6, 1.2, 10, 1.7);
}

/** Erschlagene Orks: Streit im Trupp, Krähen haben sie gefunden. */
export function orks(p) {
  ground(p, 0, 0.4, 16, 3.6, T.EARTH); ground(p, 2, 0.6, 7, 1.6, T.MORD_M, true);
  steine(p, 8, -4, 8, 5, 1.5);
  const ork = (x, y, s, o) => { mensch(p, x, y, 0.96, s, { pose: "lie", stout: 1.15, coat: T.MORD_M, dark: T.MORD_D, legs: T.BARK_D, skin: T.HILL_D, helm: T.TOWER_M, ...o }); };
  ork(5.4, -3.2, -1, { coat: T.BARK }); ork(-6, -1.4, 1, {}); ork(3, 1.8, 1, { coat: T.BARK_D });
  p.group(); // zerbrochene Schilde und Speere
  for (const [x, y, r, a] of [[-10.6, 0.6, 2.4, 0.5], [10.8, 0.4, 2.1, 0.62]]) { shape(p, 0, T.TOWER_M, oval(x, y, r, r * a, 16), 0.24); p.add(2, T.ROOF_RD, oval(x, y, r * 0.72, r * a * 0.72, 14)); p.add(3, T.STONE, oval(x, y - 0.1, r * 0.2, r * a * 0.24, 9)); line(p, 3, T.INK, [[x - r * 0.9, y - 0.2], [x - r * 0.2, y + 0.3], [x + r * 0.2, y - 0.4]], 0.3, 0.1); }
  for (const [a, b] of [[[-4, -2], [-8.6, -13.6]], [[6.6, -3.8], [9.6, -11]]]) { line(p, 0, T.BARK_D, [a, b], 0.42, 0.34); const [x, y] = b, d = Math.sign(b[0] - a[0]); if (y < -12) shape(p, 1, T.STONE, [[x - 0.7, y + 0.6], [x + d * 0.7, y - 2.4], [x + 0.7, y + 0.2]], 0.14); }
  line(p, 0, T.BARK_D, [[-1, 3], [6, 3.6]], 0.36, 0.3);
  for (const [x, y, s] of [[-5.2, -2.8, 1], [6.4, -5, -1], [-10.4, -0.6, 1]]) { p.group(); const at = place(x, y, 0.85, s); shape(p, 0, T.MORD_D, at(smooth([[-2.4, -0.5], [-0.6, -1.9], [0.6, -2.7], [1.5, -2.5], [2.2, -2], [1.3, -1.9], [0.9, -1], [-0.4, -0.5]], 1)), 0.1); line(p, 2, T.TOWER_M, at([[-1.6, -0.8], [0.3, -1.7]]), 0.26, 0.1); line(p, 0, T.INK, at([[0, -0.6], [0.1, 0.3]]), 0.18); } // Krähen
  p.group(); vogel(p, 1.6, -13, 3, 1, T.MORD_M, T.MORD_D); halme(p, -3, 2.6, 9, 0.8, 9, 1.4);
}

/** Der Ostwall fällt nach Rohan ab, hoch darüber kreist ein Adler. */
export const adler = ganz(adlerArt);
function adlerArt(p) {
  shade(p, 4, 0, 7, 1); // sein Schatten zieht über den Hang
  vogel(p, 0.5, -24, 10.5, 1, T.BARK_L, T.BARK);
  p.group(); const at = place(0.5, -24, 10.5); // Handschwingen, heller Kopf, gelber Schnabel
  for (const [x, y, s] of [[1, -0.8, 1], [-1.05, -0.56, -1]]) for (let i = 0; i < 4; i++) line(p, 0, T.BARK_D, at([[x - s * i * 0.09, y + i * 0.05], [x + s * (0.17 - i * 0.05), y - 0.06 + i * 0.09]]), 0.6, 0.12);
  shape(p, 1, T.MALL_BARK, at(smooth([[0.26, -0.07], [0.38, -0.09], [0.47, -0.03], [0.42, 0.03], [0.3, 0.03]], 1)), 0.14); p.add(3, T.GOLD, at([[0.45, -0.05], [0.56, -0.01], [0.5, 0.04], [0.44, 0.01]])); p.add(3, T.INK, at(oval(0.41, -0.035, 0.012, 0.012, 6)));
  for (let i = 0; i < 3; i++) line(p, 2, T.MALL_BARK, at([[-0.44, 0.12 + i * 0.03], [-0.56, 0.13 + i * 0.045]]), 0.4, 0.2);
}

/** Verdrehte Birken in einer Kluft, die meisten tot. */
export function birken(p) {
  schutt(p, 1, 0.8, 11, 6);
  ground(p, 0, 0.6, 7, 2, T.EARTH);
  const birke = (x, y, k, s, green) => {
    const at = (q) => q.map(([a, b, w]) => [x + a * k * s, y + b * k, w * k]);
    stamm(p, at([[0, 0, 1.7], [0.5, -4, 1.2], [-0.9, -8, 1], [0.8, -12, 0.75], [0.1, -16.4, 0.35]]), [at([[0.2, -5, 0.7], [3.2, -8, 0.45], [4.2, -11.6, 0.14]]), at([[-0.8, -8, 0.6], [-3.8, -10.4, 0.4], [-4.4, -13.6, 0.12]]), at([[0.7, -11.6, 0.5], [2.8, -14.4, 0.3], [2.6, -17.4, 0.1]])], T.MALL_BARK, T.STONE);
    p.group(); for (let i = 0; i < 9; i++) { const yy = y - (0.8 + i * 1.35) * k, xx = x + s * k * (Math.sin(i * 0.9) * 0.4); line(p, 0, T.INK, [[xx - 0.45 * k, yy], [xx + 0.12 * k, yy - 0.1]], 0.24 * k, 0.08); }
    if (green) for (const [a, b] of at([[4, -11, 1], [3.4, -9, 1], [-4.2, -13, 1], [2.6, -16.6, 1], [0.3, -16.4, 1], [-3.4, -10.6, 1], [4.6, -12.4, 1]])) for (let i = 0; i < 4; i++) p.add(1, i % 2 ? T.LEAF_Y : T.LEAF_M, blob(a + (p.rng() - 0.5) * 2, b + (p.rng() - 0.5) * 1.6, 0.6, 0.42, 7, p.rng, 0.25));
  };
  birke(-1.6, 0.4, 1.12, 1, false); birke(3, 0.9, 0.78, -1, true);
  p.group(); shape(p, 0, T.MALL_BARK, limb([[-5.4, 1.6, 1.1], [-1, 2.2, 1], [5.6, 1.4, 0.4]]), 0.16); for (let i = 0; i < 5; i++) line(p, 2, T.INK, [[-4.4 + i * 1.8, 1.5], [-4 + i * 1.8, 2.2]], 0.22, 0.1);
  steine(p, 0, 2, 8, 7, 0.9); halme(p, 1, 1.8, 5, 0.8, 6, 1.3, T.HILL_D);
}

/** Frodo und Sam kauern unter einem Überhang, die grauen Mäntel um sich gezogen. */
export const ueberhang = ganz(ueberhangArt);
function ueberhangArt(p) {
  p.group(); p.add(0, T.MORD_D, smooth([[-10, 0.6], [-9.6, -8], [-5, -12.4], [6, -12], [10.6, -6], [10.4, 0.6]], 1)); // Höhlung
  p.add(1, T.MORD_M, smooth([[-9, 0.6], [-7.6, -5], [0, -8], [8, -5], [9.6, 0.6]], 1), THIN);
  mensch(p, -3.4, 0.6, 0.92, 1, { pose: "sit", coat: T.BARK_L, cloak: T.STONE, hood: T.STONE, legs: T.BARK });
  mensch(p, 4.4, 0.6, 0.92, -1, { pose: "sit", coat: T.HILL_D, cloak: T.STONE, hair: T.THATCH_D, stout: 1.15, legs: T.BARK });
  p.group(); shape(p, 0, T.LEAF_M, [[-0.5, -1.8], [0.5, -2.5], [1.6, -2], [0.6, -1.2]], 0.12); p.add(2, T.THATCH, [[0, -1.9], [0.6, -2.2], [1.1, -1.9], [0.5, -1.6]]); // Wegbrot im Blatt
  shape(p, 0, T.BARK, smooth([[7, 0.8], [6.8, -2], [8, -2.8], [9.6, -2.2], [9.8, 0.8]], 1), 0.16); line(p, 2, T.BARK_D, [[7, -1.2], [9.7, -1.2]], 0.3); // Rucksack
  wand(p, [[-15, 1.4], [-15.4, -9], [-12, -17], [-4, -20.6], [5, -19], [12.6, -15.6], [16, -11.6], [14.6, -10], [8, -11.6], [2, -10.4], [-4.6, -11.2], [-9, -7.4], [-9.8, 1.4]], 6, GREY, 0.4);
  p.group(); for (let i = 0; i < 9; i++) { const x = -8 + i * 2.4, y = -8.4 + p.rng() * 4; line(p, 0, T.WATER_L, [[x, y - 1.6], [x - 0.3, y]], 0.16, 0.1); } // Regen tropft von der Kante
  schutt(p, 0, 1.8, 14, 9);
}

/** Thorins Lager am Westhang: Seil und Winde ziehen Vorräte auf ein Felsband. */
export const lager = ganz(lagerArt);
function lagerArt(p) {
  p.group(); p.add(0, hang(p, WARM).d, smooth([[-1.8, -15], [7.6, -14.8], [6, -11.4], [1, -12.4]], 1), SOFT); shape(p, 1, hang(p, WARM).l, [[-1.6, -15.2], [-1, -16.4], [6.4, -16.8], [6.8, -14.6], [2, -13.6]], 0.2); // Felsband
  mensch(p, 2.6, -16.4, 0.62, -1, { pose: "bow", coat: T.ROOF_BD, dark: T.TOWER_M, hood: T.ROOF_B, beard: T.WHITE_D, stout: 1.45 });
  p.group(); line(p, 0, T.THATCH_D, [[0.8, -18.4], [-1.3, -16.2], [-1.6, -7.8]], 0.3, 0.26); shape(p, 1, T.THATCH, smooth([[-3.4, -4], [-3.2, -7], [-1.6, -7.9], [0.1, -7], [0.3, -4], [-1.6, -3.4]], 1), 0.18); line(p, 3, T.THATCH_D, [[-3.4, -5.6], [0.2, -5.6]], 0.3); // Ballen am Seil
  mensch(p, -4.6, 0.4, 0.64, 1, { pose: "lift", coat: T.HILL_D, hood: T.LEAF_D, beard: T.BARK, stout: 1.45 });
  p.group(); shape(p, 0, T.THATCH, [[-15.4, 0.8], [-11.8, -6.6], [-10.8, -6.8], [-6.6, 0.8]], 0.2); p.add(2, T.THATCH_D, [[-11.2, -6.6], [-10.8, -6.8], [-6.6, 0.8], [-9.6, 0.8]]); p.add(3, T.BARK_D, [[-12.6, 0.8], [-11.3, -4.4], [-10.2, 0.8]]); line(p, 3, T.BARK_D, [[-11, -8], [-11.3, -6.4]], 0.3); // Zelt
  feuer(p, 6.6, 1.4, 0.8); rauch(p, 7, -0.8, 9, 0.6); mensch(p, 10.6, 1.4, 0.64, -1, { pose: "sit", coat: T.ROOF_RD, hood: T.ROOF_R, beard: T.GOLD_D, stout: 1.45 });
  schutt(p, 0, 2.2, 14, 7, WARM, 0.8); halme(p, -4, 2, 8, 0.7, 8, 1.3, T.HILL_D);
}

/** Dáins Volk aus den Eisenbergen: Zug mit schweren Hauen, Schilden und Vorräten. */
export function dainzug(p) {
  ground(p, 0, 0.6, 22, 2.8, T.EARTH);
  for (let i = 0; i < 6; i++) {
    const x = 17 - i * 6.8, y = i % 2 ? 1 : -0.8, beard = [T.ROOF_R, T.BARK, T.GOLD_D, T.BARK_D, T.STONE_L, T.ROOF_RD][i];
    p.card(x, y, () => {
    p.group(); shape(p, 0, T.BARK, smooth([[x + 0.9, y - 3.2], [x + 0.8, y - 7], [x + 2.6, y - 7.8], [x + 3.9, y - 6.4], [x + 3.8, y - 3.4]], 1), 0.16); // Rückenlast
    const { hand } = mensch(p, x, y, 0.78, -1, { pose: "walk", coat: T.STONE, dark: T.TOWER_M, legs: T.TOWER_M, helm: T.STONE_L, beard, stout: 1.6 });
    p.group();
    if (i % 3 === 0) { line(p, 0, T.BARK, [[hand[0] + 0.4, y - 0.6], [hand[0] - 0.4, y - 13]], 0.36); shape(p, 1, T.ROOF_BD, [[hand[0] - 0.4, y - 13], [hand[0] + 5, y - 12.6], [hand[0] + 4.4, y - 10.6], [hand[0] + 5, y - 9], [hand[0] - 0.3, y - 9.4]], 0.14); p.add(3, T.STONE_L, [[hand[0] + 1.4, y - 10.2], [hand[0] + 2.2, y - 12], [hand[0] + 3, y - 10.2]]); }
    else { line(p, 0, T.BARK, [[hand[0] - 0.6, y - 3], [hand[0] + 2.2, y - 11.4]], 0.4); shape(p, 1, T.STONE, [[hand[0] - 0.6, y - 11.8], [hand[0] + 2.4, y - 12.4], [hand[0] + 5, y - 10.6], [hand[0] + 2.2, y - 10.9], [hand[0] + 0.2, y - 10.6]], 0.16); } // Haue
    if (i % 2) { shape(p, 2, T.TOWER_M, oval(x + 0.6, y - 3.8, 1.6, 1.8, 14), 0.18); p.add(4, T.STONE_L, oval(x + 0.6, y - 3.8, 0.5, 0.55, 9)); }
    });
  }
  steine(p, 0, 2.8, 19, 7, 0.7); halme(p, 0, 2.4, 20, 0.8, 14, 1.2, T.HILL_D);
}

/** Der verzauberte Fluss tritt schwarz aus dem Berg. */
export const quelle = ganz(quelleArt);
function quelleArt(p) {
  schutt(p, 0, 0.6, 13, 6, BLACK);
  p.group(); p.add(0, T.INK, smooth([[-3.6, -3], [-3, -11], [-0.4, -14.6], [2.6, -11.6], [3.4, -3]], 1)); for (const q of [[[-3.6, -2], [-5, -7], [-3.6, -12], [-0.6, -15.6], [-0.4, -14], [-2.8, -11], [-3.4, -6]], [[3.2, -2], [3.6, -8], [2.6, -12], [-0.2, -15.4], [1.4, -16], [4.8, -11], [5, -5]]]) p.add(2, q[1][0] < 0 ? hang(p, BLACK).hi : hang(p, BLACK).d, smooth(q, 1), SOFT); p.add(1, T.MORD_D, smooth([[-2.8, -3], [-2.2, -10.4], [-0.2, -13.4], [2, -10.8], [2.6, -3]], 1)); // Spalt
  p.group(); shape(p, 0, T.TOWER_D, smooth([[-2.6, -4], [2.4, -4], [3, -1.4], [6.4, 0.2], [9.6, 2.6], [-8.8, 2.8], [-6, 0], [-3, -1.4]], 2), 0.2);
  for (const c of [[[-1.6, -3.6], [-2, -1.6], [-4, 0.4], [-6.4, 2.2]], [[0, -3.6], [0.2, -1.2], [-0.4, 2.2]], [[1.6, -3.6], [2.2, -1.2], [5, 0.8], [7, 2.3]]]) line(p, 2, T.TOWER_M, curve(c), 0.42, 0.12);
  for (const [x, y] of [[-3, 1.4], [2.6, 1], [4.6, 2]]) line(p, 3, T.WATER, [[x - 1, y], [x + 0.8, y - 0.12]], 0.18, 0.06);
  p.group(); for (const [x, y, rx, ry] of [[0, -1, 8, 1.8], [-4, 0.6, 6, 1.4], [6, 0.4, 6, 1.4]]) p.add(0, T.MIST, blob(x, y, rx, ry, 14, p.rng, 0.16), SOFT);
  polster(p, [[-12.6, -5.6, 3.6, 3], [11.6, -5, 3.2, 2.6]], [T.MIRK_D, T.MIRK_M, T.PINE_D]);
  stamm(p, [[11.8, 0.6, 1], [11.3, -2.4, 0.7], [11.6, -5, 0.4]], [], T.BARK_D, T.MORD_D); stamm(p, [[-12.4, 0.4, 1.1], [-13, -3, 0.7], [-12.6, -5.6, 0.4]], [], T.BARK_D, T.MORD_D); steine(p, -10, 1.4, 5, 5, 1.1, BLACK); steine(p, 12, 1.4, 4, 4, 1.1, BLACK);
  halme(p, -11, 2, 4, 0.7, 6, 1.4, T.MIRK_M); halme(p, 12, 2, 3, 0.6, 5, 1.4, T.MIRK_M);
}

/** Orophers verlassene Halle: Säulen wie Bäume in den Hang gehauen, überwachsen. */
export const halle = ganz(halleArt);
function halleArt(p) {
  p.group(); shape(p, 0, T.MORD_D, smooth([[-9.4, 0.6], [-9.2, -8.4], [-6, -13.4], [0, -15.8], [6, -13.4], [9.2, -8.4], [9.4, 0.6]], 1), 0.3);
  p.add(2, T.MORD_M, [[-4, 0.6], [-3.6, -6.4], [0, -9.4], [3.6, -6.4], [4, 0.6]], THIN);
  for (const [x, broken] of [[-9.4, 0], [-3.7, 0], [3.7, 1], [9.4, 0]]) { // Baumsäulen, die sich oben verzweigen
    p.group(); const h = broken ? 6.4 : 10.4;
    if (!broken) for (const l of [[[x, -9, 0.9], [x - 1.6, -12, 0.6], [x - 3.4, -13.8 + Math.abs(x) * 0.26, 0.3]], [[x, -9, 0.9], [x + 1.6, -12, 0.6], [x + 3.4, -13.8 + Math.abs(x) * 0.26, 0.3]], [[x, -9.4, 0.7], [x, -13.4 + Math.abs(x) * 0.12, 0.35]]]) shape(p, 0, T.STONE_L, limb(l), 0.16);
    shape(p, 0, T.STONE_L, limb([[x, 0.8, 2.6], [x, -1, 1.7], [x, -h, 1.35]]), 0.2); p.add(2, T.STONE, limb([[x + 0.55, 0.8, 1.1], [x + 0.42, -1, 0.7], [x + 0.34, -h, 0.6]])); line(p, 3, T.HATCH, curve([[x - 0.5, 0], [x + 0.3, -3], [x - 0.3, -h]]), 0.2, 0.1);
  }
  p.group(); shape(p, 0, T.STONE, limb([[1.6, 1.6, 1.5], [5.4, 1.9, 1.3]]), 0.18); // Trümmer der Säule
  for (const [x, y, n] of [[-6, -13.8, 5], [-1, -16, 4], [6.6, -13.2, 6], [10.6, -10, 5], [-11.4, -9.6, 5]]) { p.group(); line(p, 0, T.MIRK_M, curve([[x, y], [x + 0.5, y + n * 0.5], [x - 0.3, y + n]]), 0.3, 0.12); for (let i = 0; i < n; i++) p.add(1, i % 2 ? T.LEAF_D : T.MIRK_M, blob(x + (i % 2 ? 0.6 : -0.5), y + i * 0.95, 0.75, 0.5, 8, p.rng, 0.25)); } // Efeu
  p.group(); for (const [x, y, r] of [[-6, -14.4, 2], [0.6, -16.4, 2.6], [6.6, -14, 1.8]]) p.add(0, T.MOSS, blob(x, y, r, 0.9, 12, p.rng, 0.3));
  polster(p, [[-13.8, -2, 3.2, 3.4], [13.4, -1.6, 3, 3]], [T.MIRK_D, T.PINE_D, T.PINE_M]); schutt(p, 0, 2, 15, 9); halme(p, 0, 2, 15, 0.8, 16, 1.6, T.MIRK_M);
}

/** Schlucht voller Netze, darin ein eingesponnener Hirsch und wartende Beine. */
export const netze = ganz(netzeArt);
function netzeArt(p) {
  p.group(); p.add(0, T.MORD_D, smooth([[-8, 1], [-7.6, -10], [-3, -16], [4, -16], [8, -10], [8, 1]], 2), SOFT); // Schatten der Schlucht
  stamm(p, [[-10, 1, 2.6], [-9.2, -5, 1.9], [-10.4, -12, 1.4], [-8.8, -20, 0.5]], [[[-9.6, -9, 1.1], [-14, -12.4, 0.7], [-16, -13, 0.2]], [[-10, -13, 0.9], [-5, -17, 0.5], [-2, -17.6, 0.2]]], T.BARK_D, T.MORD_D);
  stamm(p, [[10.6, 1, 2.4], [9.8, -5, 1.8], [11, -13, 1.2], [9.8, -20.6, 0.4]], [[[10.4, -9, 1], [14, -12, 0.6], [16, -14.6, 0.2]], [[10.8, -14, 0.8], [6, -17.4, 0.5], [3, -17.8, 0.2]]], T.BARK_D, T.MORD_D);
  const web = (cx, cy, r, n, a0) => { p.group(); const e = Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * TAU2, k = r * (0.85 + p.rng() * 0.35); return [cx + Math.cos(a) * k, cy + Math.sin(a) * k * 0.9]; }); for (const q of e) line(p, 0, T.FOAM, [[cx, cy], q], 0.16, 0.2, THIN); for (let k = 1; k < 6; k++) for (let i = 0; i < n; i++) { const a = e[i], b = e[(i + 1) % n], t = k / 5.4, u = [lerp(cx, a[0], t), lerp(cy, a[1], t)], v = [lerp(cx, b[0], t), lerp(cy, b[1], t)]; line(p, 0, T.FOAM, [u, [lerp((u[0] + v[0]) / 2, cx, 0.12), lerp((u[1] + v[1]) / 2, cy, 0.12) + 0.2], v], 0.14, 0.14, THIN); } };
  web(0.4, -10.6, 9, 11, 0.2); web(-10.6, -4, 4.4, 8, 0.5); web(11, -5.6, 4.6, 9, 0.1);
  p.group(); line(p, 0, T.FOAM, [[1.8, -17.6], [2, -8]], 0.24, 0.3); shape(p, 1, T.WHITE_D, smooth([[0.4, -7.6], [2, -8.6], [3.8, -7.4], [4.2, -3.4], [2.8, -0.8], [0.8, -1.2], [-0.2, -4]], 2), 0.2); for (let i = 0; i < 6; i++) line(p, 3, i % 2 ? T.FOAM : T.STONE, [[0.1, -6.6 + i], [2, -7.1 + i], [4, -6.4 + i * 0.95]], 0.24, 0.12); // Bündel
  for (const l of [[[1.4, -8, 0.4], [0.2, -10.6, 0.3], [0.6, -12.4, 0.1]], [[0.5, -10, 0.3], [-1, -11.4, 0.1]], [[2.8, -8, 0.4], [4.2, -10.4, 0.3], [4, -12.4, 0.1]], [[4, -10, 0.3], [5.4, -11, 0.1]]]) shape(p, 3, T.WHITE_D, limb(l), 0.1); // Geweih ragt heraus
  p.group(); for (const l of [[[-6, -3, 0.9], [-4.4, -8.4, 0.7], [-1.8, -2.4, 0.2]], [[-6.6, -4.4, 0.9], [-6, -10.8, 0.65], [-2.8, -7.4, 0.2]], [[-6, -2, 0.9], [-5, -5.4, 0.6], [-3.4, 0.4, 0.2]]]) shape(p, 0, T.MORD_D, limb(l), 0.18); for (const [x, y] of [[-6.7, -4], [-6.1, -4.5], [-6.9, -3.2], [-6, -3.5]]) p.add(2, T.WINDOW, oval(x, y, 0.24, 0.24, 7));
  p.group(); for (const [x, y] of [[-2, 1.4], [6, 1.8]]) { shape(p, 0, T.WHITE, blob(x, y - 0.5, 1, 0.75, 9, p.rng, 0.1), 0.12); p.add(2, T.INK, oval(x + 0.3, y - 0.5, 0.24, 0.24, 6)); line(p, 0, T.WHITE, [[x + 1.4, y], [x + 3.6, y + 0.3]], 0.36, 0.3); } // Knochen
  schutt(p, 1, 2, 13, 7, BLACK, 0.8);
}
const TAU2 = Math.PI * 2;

/** Schwarze Eichhörnchen auf einem Wurzelstock. */
export function eichhorn(p) {
  shade(p, 0, 0.6, 11, 1.8);
  stamm(p, [[-1, 0.8, 7], [-0.6, -2.6, 4.4], [0, -8, 3.8]], [[[-2, -0.6, 1.8], [-6, 0.4, 1.2], [-9.6, 1.2, 0.4]], [[1.6, -0.6, 1.8], [5.6, 0.6, 1.1], [9.4, 0.8, 0.4]], [[0.8, -6, 1.4], [5.6, -8.6, 1], [9.6, -9, 0.4]]], T.BARK_D, T.MORD_D);
  p.group(); shape(p, 0, T.BARK_L, oval(0, -8.2, 1.95, 0.7, 16), 0.2); line(p, 2, T.BARK, oval(0, -8.2, 1.1, 0.36, 12), 0.14); p.add(3, T.MOSS, blob(-1.6, -2.4, 1.4, 0.8, 10, p.rng, 0.3)); for (const [x, y, r] of [[-3.4, -0.9, 1], [-4.6, 0, 0.8], [5, 0.4, 0.9]]) { shape(p, 3, T.WHITE_D, [[x - 0.2, y], [x - 0.16, y - r], [x + 0.16, y - r], [x + 0.2, y]], 0.08); shape(p, 5, T.ROCK_L, smooth([[x - 0.8 * r, y - r], [x - 0.4 * r, y - 1.6 * r], [x + 0.4 * r, y - 1.6 * r], [x + 0.8 * r, y - r]], 1), 0.1); } // Pilze
  for (const [x, y, s, k] of [[-0.2, -8.4, 1, 0.92], [7.2, -9.4, -1, 0.72], [-7.6, 0.4, 1, 0.8]]) {
    p.group(); const at = place(x, y, k, s);
    shape(p, 0, T.TOWER_M, at(smooth([[-0.8, -0.2], [-2.6, -0.8], [-3.8, -3.2], [-3.2, -5.8], [-4.4, -7.4], [-2.6, -7.8], [-1.4, -6.2], [-1.8, -3.6], [-0.8, -1.4]], 2)), 0.16); for (let i = 0; i < 4; i++) line(p, 2, T.TOWER_D, at([[-2.4 - i * 0.24, -1.8 - i * 1.4], [-3 - i * 0.2, -2.8 - i * 1.4]]), 0.2, 0.08);
    shape(p, 3, T.TOWER_D, at(smooth([[-1.2, 0], [-1.5, -1.8], [-0.7, -3.6], [0.4, -4.3], [1.1, -3.4], [1, -1.6], [1.5, 0]], 1)), 0.14); shape(p, 3, T.TOWER_D, at(smooth([[0, -4.2], [0.4, -5.6], [1.4, -5.6], [2.4, -4.5], [1.6, -3.8], [0.6, -3.6]], 1)), 0.14); for (const e of [0.45, 1]) shape(p, 5, T.TOWER_D, at([[e - 0.25, -5.4], [e - 0.1, -6.6], [e + 0.3, -5.5]]), 0.08);
    p.add(6, T.STONE_L, at(oval(1.45, -4.8, 0.15, 0.15, 6))); shape(p, 5, T.TOWER_M, at(limb([[0.6, -3, 0.6], [1.7, -2.9, 0.45], [2, -3.4, 0.3]])), 0.1); shape(p, 7, T.BARK_L, at(oval(2.2, -3.6, 0.45, 0.4, 9)), 0.08);
  }
  halme(p, 0, 1.8, 10, 0.7, 10, 1.4, T.MIRK_M);
}
