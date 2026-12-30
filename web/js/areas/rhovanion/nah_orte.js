/** Schritt B: Orte und Dörfer des Bereichs für die Nähe verfeinert. Lage und Namen bleiben, der Kasten fast überall auch. */
import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { gableHouse, wallRun } from "../../hires_solids.js";
import { either, line, opening, oval, rect, shape } from "../../hires_kit.js";
import { PLACES as ALT } from "./places.js";
import { axe, basket, beast, bird, blades, bowAt, cask, crate, elb, fire, gleam, ground, hammer, hull, human, lamp, limb, ork, place, reek, rope, shade, shaft, snag, stone, stones, targe, wing, zwerg } from "./nah_kit.js";
import { LAUB, baum, farn, fels, fichte, halle, hang, krone, schilf, stamm, zaun } from "./nah_bau.js";
const HAZE = fx({ soft: true, a: 0.8 });

const heu = (p, x, y, r) => { p.group(); shape(p, 0, T.THATCH_D, chaikin([[x - r, y], [x - r * 0.9, y - r * 0.8], [x, y - r * 1.7], [x + r * 0.9, y - r * 0.8], [x + r, y]], 2), 0.09); p.add(2, T.THATCH, chaikin([[x - r * 0.8, y - r * 0.2], [x - r * 0.6, y - r * 0.9], [x, y - r * 1.5], [x - r * 0.1, y - r * 0.4]], 1)); line(p, 3, T.BARK, [[x, y - r * 1.5], [x, y - r * 2]], 0.12); };
const holzstoss = (p, x, y, w) => { p.group(); for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const a = x + (i + r * 0.5) * w * 0.17, b = y - r * w * 0.15; shape(p, r * 2, i % 2 ? T.BARK_L : T.THATCH_D, oval(a, b - w * 0.08, w * 0.085, w * 0.08, 8), 0.06); } };
const beet = (p, x, y, w) => { p.group(); p.add(0, T.EARTH, [[x - w, y - 0.5], [x + w, y - 0.5], [x + w + 0.4, y + 0.6], [x - w + 0.2, y + 0.6]], fx({ a: 0.85, feather: 0.2 })); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) p.add(1, (i + r) % 3 ? T.LEAF_M : T.LEAF_D, blob(x - w * 0.85 + (i * w * 1.7) / 5 + r * 0.1, y - 0.35 + r * 0.38, 0.24, 0.16, 6, p.rng, 0.3)); };
/** Namenlose Dörfer der Nordmenschen am Anduin und um Thal: Bohlenhäuser mit Schindel- und Grasdach um einen Hof. */
function dorf(p, v) {
  const m = v % 3, s = v % 2 ? 1 : -1; ground(p, 0, 0.6, 11, 2.2, T.EARTH);
  if (m === 0) { halle(p, s * 4.6, -3, 7, { roof: "gras", smoke: true, door: 0.35 }); halle(p, s * -4.4, -1.6, 8.2, { roof: "schindel", moss: true, door: 0.62, win: [0.2] }); halle(p, s * 3.4, 1.8, 6, { roof: "reet", door: 0.4 }); reek(p, s * 4, -6.6, 3, 0.5); holzstoss(p, s * -6 - 1, 1.2, 2); beet(p, s * -3.4, 3.1, 1.9); }
  else if (m === 1) { halle(p, 0.4, -3.4, 9.4, { roof: "schindel", moss: true, door: 0.4, win: [0.14, 0.76], smoke: true }); halle(p, s * 6.4, 0.2, 5.6, { roof: "gras", door: 0.5, win: [] }); halle(p, s * -6.2, 0.6, 6, { roof: "reet", door: 0.3 }); reek(p, -0.6, -7.8, 3, 0.5); heu(p, s * 2.6, 1.8, 1.05); beet(p, s * -1.8, 3.2, 1.8); }
  else { halle(p, -5, -2.6, 6.6, { roof: "reet", door: 0.66, win: [0.2] }); halle(p, 2.6, -3.2, 7.6, { roof: "gras", door: 0.3, smoke: true }); halle(p, 7, 1, 5.2, { roof: "schindel", door: 0.5, win: [] }); reek(p, 1.8, -7, 3, 0.5); heu(p, -7.6, 1.4, 1); heu(p, -5.4, 2.1, 0.85); holzstoss(p, 2, 1.8, 2); }
  p.group(); const bx = m === 1 ? s * -0.8 : 0.4, by = 0.7; shape(p, 0, T.STONE, [[bx - 0.7, by], [bx - 0.7, by - 0.8], [bx + 0.7, by - 0.8], [bx + 0.7, by]], 0.09); shape(p, 2, T.TOWER_D, oval(bx, by - 0.8, 0.7, 0.22, 12), 0.08); for (const e of [-0.6, 0.6]) line(p, 3, T.BARK, [[bx + e, by - 0.8], [bx + e, by - 2.2]], 0.13); line(p, 3, T.BARK_L, [[bx - 0.8, by - 2.2], [bx + 0.8, by - 2.2]], 0.16); line(p, 3, T.THATCH_D, [[bx, by - 2.2], [bx, by - 0.9]], 0.05); // Ziehbrunnen
  human(p, bx + 1.7, by + 0.5, 0.29, -1, { pose: "bow", coat: T.ROOF_BD, hem: 0.5, hood: T.WHITE_D }); const h = human(p, s * -8.4, 2.6, 0.29, s, { coat: T.BARK_L, cloak: T.MOSS, beard: T.THATCH_D, pose: "walk" }); axe(p, h.hv[0], h.hv[1] + 0.3, 1.5, 0.5 * s, s);
  zaun(p, [[-9.4, 3.6], [-3.6, 4.6], [-1, 4.7]], 0.9, 0.8); zaun(p, [[1.6, 4.7], [6, 4.4], [9.6, 3.2]], 0.9, 0.8); if (v % 4 < 2) beast(p, "ox", s * 7.8, 3.1, 0.17, -s, T.BARK_L); blades(p, 0, 3.8, 9, 1, 12, 0.6);
}
/** Thal: Steinstadt am Eiligen Fluss, dunkle Schieferdächer in Stufen, Glockenturm, Markt vor dem Tor. */
function thal(p) {
  const H = (x, y, w, o = {}) => halle(p, x, y, w, { fern: true, wallTone: T.WHITE_D, wallDark: T.STONE, trim: T.STONE_L, h: w * 0.36, rh: w * 0.42, d: w * 0.42, roof: "blei", lit: true, door: null, win: [0.25, 0.7], ...o });
  ground(p, 0, 1.4, 14, 2.6, T.SAND_D, true);
  H(-6.6, -7, 4.4); H(6, -7, 4.6, { roof: "ziegel" }); H(-2.2, -8, 4.4);
  p.group(); shape(p, 0, T.WHITE_D, rect(1.4, -14.4, 4, -6), 0.14); p.add(2, T.STONE, rect(3, -14.4, 4, -6)); shape(p, 2, T.TOWER_D, [[2.1, -11.6], [2.1, -13], [2.6, -13.6], [3.1, -13], [3.1, -11.6]], 0.1); p.add(4, T.GOLD_D, chaikin([[2.2, -11.9], [2.35, -12.7], [2.85, -12.7], [3, -11.9]], 1)); shape(p, 3, T.STONE_L, rect(1.1, -14.7, 4.3, -14.2), 0.1); shape(p, 4, T.TOWER_M, [[1, -14.6], [2.7, -19], [4.4, -14.6]], 0.14); p.add(6, T.TOWER_D, [[2.8, -14.6], [2.7, -19], [4.4, -14.6]]); line(p, 6, T.GOLD_D, [[2.7, -19], [2.7, -20.2]], 0.16); for (const y of [-7.4, -9.4]) p.add(3, T.WINDOW, rect(1.9, y - 0.8, 2.3, y)); // Glockenturm
  H(-9.4, -4, 4.4, { roof: "ziegel" }); H(-4.4, -4.6, 5); H(0.6, -4.8, 4.8, { roof: "ziegel" }); H(5.2, -4.4, 4.8); H(9.8, -3.8, 4.2); H(-7, -1.6, 4.8); H(7.2, -1.5, 5, { roof: "ziegel" });
  p.group(); const wl = (x0, x1, y) => { shape(p, 0, T.STONE_L, rect(x0, y - 2.4, x1, y), 0.14); for (let r = 1; r < 4; r++) for (let x = x0 + (r % 2 ? 0.5 : 1.1); x < x1 - 0.8; x += 1.35) line(p, 2, T.HATCH, [[x, y - r * 0.6], [x + 0.7, y - r * 0.6]], 0.08); for (let x = x0; x < x1 - 0.4; x += 1) shape(p, 0, T.STONE_L, rect(x, y - 3, x + 0.55, y - 2.3), 0.1); };
  either(p, () => { wl(-12, -1.7, 1.3); wl(1.7, 12, 1.3); }, () => wallRun(p, [[-1.7, 1.3], [-12, 1.3], [-14.4, -5], [-9, -12], [9, -12], [14.4, -5], [12, 1.3], [1.7, 1.3]], 2.4, { l: T.STONE_L, d: T.STONE }, { size: 0.8 })); p.group(); for (const x of [-12, -2.4, 2.4, 12]) { shape(p, 0, T.WHITE_D, rect(x - 1, -3.4, x + 1, 1.7), 0.14); p.add(2, T.STONE, rect(x + 0.3, -3.4, x + 1, 1.7)); shape(p, 3, T.TOWER_M, [[x - 1.3, -3.3], [x, -5.5], [x + 1.3, -3.3]], 0.12); p.add(5, T.TOWER_D, [[x + 0.1, -3.3], [x, -5.5], [x + 1.3, -3.3]]); p.add(3, T.WINDOW, rect(x - 0.3, -2.4, x + 0.1, -1.6)); }
  shape(p, 1, T.STONE, rect(-1.5, -2.8, 1.5, 1.5), 0.12); opening(p, 3, 0, 1.5, 2, 3.4, T.BARK_D); p.group(); const K = 0.3;
  for (const [x, y, c] of [[-6.2, 3.6, T.ROOF_R], [-3, 4.4, T.ROOF_B], [4.4, 3.8, T.THATCH]]) { for (const e of [-1, 1]) line(p, 0, T.BARK, [[x + e, y], [x + e, y - 1.7]], 0.12); shape(p, 1, T.BARK_L, rect(x - 1, y - 0.8, x + 1, y - 0.5), 0.08); shape(p, 3, c, [[x - 1.3, y - 1.5], [x - 0.9, y - 2.3], [x + 0.9, y - 2.3], [x + 1.3, y - 1.5]], 0.09); for (const e of [-0.5, 0.1, 0.7]) p.add(3, T.GOLD_D, oval(x + e, y - 0.95, 0.18, 0.14, 7)); } // Marktstände
  for (const [x, y, s, c, o] of [[-4.6, 4.4, -1, T.ROOF_BD, {}], [0.6, 3.6, 1, T.ROOF_RD, { hem: 0.5 }], [2.6, 4.7, 1, T.MOSS, {}], [6.6, 4.4, -1, T.BARK_L, { hem: 0.5 }]]) human(p, x, y, K, s, { coat: c, hair: T.BARK, ...o }); zwerg(p, -1.1, 4.1, K, 1); beast(p, "horse", 9.4, 4.4, 0.24, -1, T.BARK, { pack: T.THATCH_D });
}
/** Seestadt: Pfahlrost im Langen See, Haus des Bürgermeisters, Steg zum Ufer, Kähne. */
function seestadt(p) {
  // Gedreht trägt ein einziges Pfahlwerk die ganze Stadt, von Süden sind es zwei Stufen
  const deck = (draw, solid) => either(p, draw, solid), stufe = (f) => p.on(2, f, 0.2);
  const pfahlwerk = (x0, x1, y0, y1, h) => { p.shelf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0.5, T.BARK_D, T.BARK_L); p.flat(() => { for (let x = x0 + 0.4; x < x1; x += 0.7) line(p, 2, T.BARK, [[x, y0 + 0.05], [x, y1 - 0.05]], 0.09); }); for (const y of [y0, y1]) for (let x = x0 + 0.3; x < x1; x += 1.9) p.on(-h, () => p.card(x, y + h, () => line(p, 0, T.BARK_D, [[x, y + 0.2], [x, y + h]], 0.34), { near: -0.5 })); };
  p.group(); p.add(0, T.SHADOW, oval(0.4, 1.6, 9.6, 1.6, 22), HAZE);
  deck(() => {
  for (let i = 0; i < 13; i++) { const x = -8.2 + i * 1.37; line(p, 1, T.BARK_D, [[x, 0.3], [x + (p.rng() - 0.5) * 0.2, 2 + p.rng() * 0.6]], 0.3); line(p, 2, T.WATER_L, [[x - 0.5, 2.3], [x + 0.6, 2.25]], 0.1, 0.03); } shape(p, 3, T.BARK, rect(-8.8, -0.3, 9, 0.5), 0.12); for (let i = 0; i < 24; i++) line(p, 5, T.HATCH, [[-8.6 + i * 0.75, -0.25], [-8.6 + i * 0.75, 0.45]], 0.06); }, () => { pfahlwerk(-8.8, 9, -2.8, 0.5, 1.9); });
  const H = (x, y, w, o = {}) => halle(p, x, y, w, { fern: true, h: w * 0.34, rh: w * 0.4, d: w * 0.4, roof: "schindel", lit: true, door: null, win: [0.25, 0.7], ...o });
  deck(() => shape(p, 2, T.BARK, rect(-7.4, -4.6, 7.6, -3.9), 0.1), () => p.on(2, () => pfahlwerk(-7.6, 7.8, -6.2, -3.8, 3.9))); stufe(() => { H(-5.4, -4.4, 4.6, { roof: "reet" }); H(5.6, -4.4, 4.4); H(0.2, -4.6, 6.8, { h: 3, rh: 3.1, win: [0.15, 0.4, 0.65, 0.88], moss: true }); reek(p, -6, -7.6, 2.6, 0.4); }); // Haus des Bürgermeisters
  H(-6.6, -0.2, 4.4); H(-1.9, -0.2, 4.4, { roof: "reet" }); H(2.9, -0.2, 4.6); H(7.2, -0.2, 3.6, { roof: "reet" });
  p.group(); for (const x of [-9.8, -12, -14.2]) line(p, 0, T.BARK_D, [[x, 0], [x, 1.7]], 0.26); shape(p, 1, T.BARK, [[-15.2, -0.1], [-8.6, -0.3], [-8.6, 0.25], [-15.2, 0.4]], 0.1); line(p, 3, T.BARK_L, [[-15, -0.9], [-8.8, -1.1]], 0.1); for (const x of [-14, -12, -10]) line(p, 3, T.BARK_L, [[x, 0], [x, -1]], 0.1); lamp(p, -9.2, -1.6, 0.26); lamp(p, 9.2, -1.6, 0.26);
  human(p, -11.4, 0, 0.3, 1, { pose: "walk", coat: T.ROOF_BD }); hull(p, -4, 3.4, 4.6, 1, { inside: () => { cask(p, -4.6, 3.1, 0.7); cask(p, -4, 3.1, 0.7); } }); hull(p, 5, 3.8, 3.8, -1); human(p, 4.8, 3.7, 0.26, -1, { pose: "sit", coat: T.MOSS, afloat: true }); rope(p, [-1.9, 2.6], [-1.2, 0.4], 0.3, 0.07);
}
/** Beorns Halle: langes Holzhaus unter Eichen, Hof mit Dornhecke, Tieren und Holz. */
function beorn(p) {
  ground(p, 0, 1.6, 12, 3, T.EARTH, true); baum(p, -10.6, -3, 9.4, { r: 2.9 }); baum(p, 11, -3.2, 9.8, { r: 3 }); baum(p, 7.6, -5, 8, { r: 2.4, laub: LAUB.hell });
  halle(p, -0.4, -1.4, 15, { roof: "stroh", h: 2.9, rh: 4.2, d: 4.4, door: 0.42, win: [0.14, 0.76], lit: true, smoke: true }); reek(p, -2, -8.8, 3.4, 0.7);
  halle(p, -8.2, 2.2, 6.4, { roof: "gras", h: 1.6, rh: 2, door: 0.6, win: [] }); // Stall
  p.group(); for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(-11.6, 11.8, u); if (Math.abs(x - 1.2) < 1.7) continue; const y = 5.2 - Math.abs(u - 0.5) ** 2 * 5; p.add(i % 2, i % 3 ? T.LEAF_D : T.PINE_D, blob(x, y - 0.55, 0.72, 0.62, 9, p.rng, 0.3)); p.add(3, T.LEAF_M, blob(x - 0.18, y - 0.8, 0.32, 0.2, 7, p.rng, 0.3)); } // hohe Dornhecke
  p.group(); for (const x of [-0.6, 3]) shape(p, 0, T.BARK, [[x - 0.26, 5.5], [x - 0.22, 2.6], [x + 0.22, 2.6], [x + 0.28, 5.5]], 0.1); shape(p, 1, T.BARK_L, [[-0.4, 5.2], [-1.9, 5.8], [-1.9, 3.8], [-0.4, 3.4]], 0.1); line(p, 3, T.HATCH, [[-0.4, 4.7], [-1.9, 5.2]], 0.1); line(p, 3, T.HATCH, [[-0.4, 3.9], [-1.9, 4.4]], 0.1); // offenes Holztor
  holzstoss(p, 5.2, 2.4, 2.6); p.group(); shape(p, 0, T.BARK, limb([[8.4, 3, 1], [11.4, 2.5, 0.8]]), 0.1); shape(p, 2, T.BARK_L, oval(8.4, 3, 0.4, 0.5, 9), 0.08); axe(p, 7.6, 3.3, 2.4, 0.5, 1);
  const h = human(p, 2.6, 2, 0.46, 1, { stout: 1.35, coat: T.BARK_L, beard: T.BARK_D, hair: T.BARK_D, legs: T.BARK }); beast(p, "horse", -3.2, 3, 0.26, 1, T.STONE, { graze: true }); beast(p, "wolf", 4.6, 3.5, 0.19, -1, T.ROCK_D); beast(p, "wolf", -0.6, 2.4, 0.17, 1, T.BARK); void h;
}
/** Rabenberg: Felskopf mit den Resten des Wachpostens der Zwerge, Raben darüber. */
function rabenberg(p) {
  hang(p, [[-14, 3], [-12.4, -1.4], [-9.6, -3.4], [-8, -6.8], [-5, -8], [-3.4, -9.6], [3.6, -9.8], [5, -8.2], [8, -6.6], [9.8, -3], [12.8, -1.2], [14, 3]], 1.6, { l: T.ROCK_M, d: T.ROCK_D, hi: T.STONE });
  p.group(); shape(p, 0, T.STONE_L, [[-3.6, -9], [-3.6, -13.8], [-2.8, -14.6], [-2, -13.6], [-1, -14], [-0.6, -12.6], [1.2, -12.8], [2.2, -15.4], [3.6, -15], [3.6, -9]], 0.18); p.add(2, T.STONE, [[1.2, -9], [1.2, -12.8], [2.2, -15.4], [3.6, -15], [3.6, -9]]); shape(p, 2, T.TOWER_D, [[-2, -9], [-2, -11.2], [-1.4, -12], [-0.6, -11.2], [-0.6, -9]], 0.1); for (const [x, y] of [[-3, -10.4], [0, -10.6], [1.6, -10], [2.2, -12], [-3, -12.4]]) line(p, 3, T.HATCH, [[x, y], [x + 0.9, y]], 0.12); // verfallene Wachstube
  p.group(); for (let i = 0; i < 9; i++) shape(p, i, T.STONE_L, rect(-1.8 - i * 0.62, -8.8 + i * 1.1, -0.2 - i * 0.62, -8.4 + i * 1.1), 0.1); stones(p, 6, -5.6, 2, 5, 0.9); stones(p, -8, 2.4, 3, 6, 1);
  for (const [x, y, k, s] of [[2.8, -15.4, 0.5, 1], [-3, -14.4, 0.45, -1], [5.8, -8.4, 0.45, -1]]) bird(p, x, y, k, s, T.TOWER_D); for (const [x, y, k, t] of [[-8, -14.4, 0.7, 0.2], [7.6, -14, 0.6, -0.2], [9.8, -11.6, 0.45, 0.1], [-5.4, -16, 0.45, -0.1]]) wing(p, x, y, k, t, T.TOWER_D);
}
/** Vorhandene Zeichnung mit einer zusätzlichen Lage für die Nähe. */
const mehr = (key, zutat, more = {}) => ({ ...ALT[key], ...more, draw(p, v, props) { ALT[key].draw(p, v, props); zutat(p, v, props); } });
function lorienZutat(p) { // Strickleitern, Silberlampen, Bewohner auf den Plattformen
  const K = 0.2; for (const [x, y0, y1] of [[1.7, -7.6, 1], [-5.2, -10.4, -0.4]]) { p.group(); for (const e of [-0.22, 0.22]) line(p, 0, T.BARK_L, [[x + e, y0], [x + e * 1.2, y1]], 0.07); for (let y = y0 + 0.4; y < y1; y += 0.62) line(p, 0, T.WHITE_D, [[x - 0.24, y], [x + 0.24, y]], 0.07); }
  for (const [x, y] of [[-8, -9.9], [-4.4, -9.9], [2.6, -13.7], [-1.9, -13.7], [2.7, -7.1], [-2, -7.1], [9.6, -8.8], [6.6, -8.8]]) lamp(p, x, y, 0.2);
  elb(p, -6.9, -10.8, K, 1, { cloak: T.STONE_L }); elb(p, 0.9, -14.7, K, -1, { coat: T.WHITE, cloak: T.WHITE_D, hem: 0.3 }); elb(p, -0.3, -14.7, K, 1, { hair: T.WHITE_D, coat: T.STONE_L, hem: 0.4 }); elb(p, 8.6, -9.8, K, -1, {}); const h = elb(p, -1.1, -8, K, 1, { pose: "stand" }); void h;
  for (const [x, y, s, o] of [[4.6, 2.4, -1, { pose: "walk" }], [3, 2.9, 1, { coat: T.WHITE_D, cloak: T.STONE, hem: 0.4 }], [-3.4, 3.4, -1, { coat: T.WHITE, cloak: undefined, hem: 0.3 }], [-9.6, 1.6, 1, { hood: T.LEAF_D }]]) elb(p, x, y, K, s, o);
  p.group(); for (let i = 0; i < 26; i++) p.add(0, i % 3 ? T.MALL_L : T.WHITE, oval(-9 + p.rng() * 20, 1.6 + p.rng() * 3, 0.13, 0.08, 5));
}
function thranduilZutat(p) { // Wurzeln über dem Tor, Torwachen, Laternen, Hirschzeichen
  p.group(); for (const [a, b, c] of [[[-5.2, -2.6], [-3.4, 1.4], [-3, 6.6]], [[5, -2.8], [3.5, 1.2], [3.2, 6.6]], [[-3, -4.4], [0.2, -5], [3, -4.2]]]) { line(p, 0, T.INK, chaikin([a, b, c], 2, false), 0.66, 0.3); line(p, 1, T.BARK, chaikin([a, b, c], 2, false), 0.46, 0.18); line(p, 2, T.BARK_L, chaikin([a, b, c], 2, false).map(([x, y]) => [x - 0.1, y]), 0.1, 0.04); }
  for (const [x, y] of [[-9.4, 2.4], [-6.2, 2.2], [6, 2.2], [9, 2.4]]) { p.group(); line(p, 0, T.BARK_D, [[x, y - 1.2], [x, y - 0.5]], 0.09); lamp(p, x, y, 0.3); }
  for (const s of [-1, 1]) { const h = elb(p, s * 3.7, 6.7, 0.28, -s, { helm: T.GOLD_D, hair: T.BARK, coat: T.LEAF_D, cloak: T.BARK }); shaft(p, h.hv, 1.9, 1.2, "speer", 0, 0.1); } elb(p, 0.9, 6.9, 0.28, 1, { pose: "walk", coat: T.BARK_L, cloak: T.MOSS }); for (const x of [-12.4, 12.2]) farn(p, x, 6.6, 1.1);
}
function orkZutat(p) { // Wachen und Wurfgerät in der Halle
  const K = 0.3; ork(p, -3.4, -2.2, K, 1, "walk"); ork(p, 2.6, -4.2, K, -1, "run"); ork(p, 4, 2.6, K, -1, "stand"); const h = ork(p, -4.8, 2.8, K, 1, "stand", { hood: T.BARK_D }); shaft(p, h.hv, 1.8, 1.3, "speer", 0.08, 0.1); p.group(); for (const [x, y] of [[-2, 3.1], [5.6, 3.2], [-6.2, 3.3]]) p.add(0, T.WHITE_D, oval(x, y, 0.3, 0.1, 6)); rope(p, [-5.4, -5.4], [0.4, -4], 1.1, 0.12, T.TOWER_D); rope(p, [1, -7], [5.4, -4.6], 1, 0.12, T.TOWER_D);
}
function guldurZutat(p) { // Streife mit Fackeln, Käfige an Ketten, Spieße
  const K = 0.26; for (const [x, y] of [[-10.6, 1.6], [10.6, 1.4]]) { p.group(); line(p, 0, T.BARK_D, [[x, y + 2.6], [x, y - 4]], 0.3); line(p, 0, T.BARK_D, [[x - 0.2, y - 3.8], [x + 2, y - 4]], 0.24); line(p, 1, T.STONE, [[x + 1.8, y - 3.9], [x + 1.8, y - 2.6]], 0.09); for (const e of [-0.6, -0.2, 0.2, 0.6]) line(p, 2, T.STONE, [[x + 1.8 + e, y - 2.4], [x + 1.8 + e, y - 0.6]], 0.09); for (const f of [-2.4, -0.6]) line(p, 3, T.STONE, [[x + 1.1, y + f], [x + 2.5, y + f]], 0.12); }
  for (const [x, y, s] of [[-4, 3.6, 1], [-2, 4, 1], [5.2, 3.8, -1]]) { const h = ork(p, x, y, K, s, "walk", { hood: x === -2 ? T.BARK_D : undefined }); if (x !== -2) { shaft(p, h.hv, 1, 0.5, "stab", 0, 0.09); fire(p, h.hv[0], h.hv[1] - 0.95, 0.24); } else shaft(p, h.hv, 1.7, 1, "speer", 0, 0.09); } beast(p, "wolf", 1.8, 4.2, 0.17, 1, T.TOWER_M, { dark: T.TOWER_D });
}
export const ORTE = {
  landmark_dale: { ...ALT.landmark_dale, draw: thal, scale: 0.46, up: 21, down: 6 }, landmark_laketown: { ...ALT.landmark_laketown, draw: seestadt, up: 13, down: 6, half: 15.4 }, landmark_beorns_house: { ...ALT.landmark_beorns_house, draw: beorn, up: 14.5, down: 6.5 }, Ravenhill: { ...ALT.Ravenhill, draw: rabenberg, up: 18, down: 4 },
  landmark_lothlorien: mehr("landmark_lothlorien", lorienZutat), landmark_elvenking_halls: mehr("landmark_elvenking_halls", thranduilZutat), landmark_goblin_town: mehr("landmark_goblin_town", orkZutat), landmark_dol_guldur: mehr("landmark_dol_guldur", guldurZutat),
};
export const DORF = { village_north: dorf };
