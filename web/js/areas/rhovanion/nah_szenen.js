/** Schritt A, zweiter Teil: Szenen und Gerät neu gezeichnet. Lage und Tage der Szenen bleiben, wie sie waren. */
import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { TAU, line, oval, rect, shape } from "../../hires_kit.js";
import { THIN, VEIL, axe, bird, beast, blades, bowAt, cask, crate, eagle, elb, fire, ground, hammer, hull, human, lamp, limb, ork, place, rope, shade, shaft, skull, snag, stone, stones, sword, targe, wheel, wing, zwerg } from "./nah_kit.js";
import { LAUB, baum, farn, fels, fichte, halle, krone, schilf, stamm, zaun } from "./nah_bau.js";
const HAZE = fx({ soft: true, a: 0.8 });
const GRAU = { coat: T.BARK, cloak: T.MOSS };

// ---------------------------------------------------------------------------------------------- Szenen (scale 0.6)
function augenbinde(p) {
  ground(p, 0, 0.6, 16, 1.5, T.HILL_D, true); const k = 0.44, y = [0.3, 0.8, 0.2, 0.9, 0.4, 0.7, 0.2, 0.8, 0.3, 0.6];
  const who = [[15, { hood: T.LEAF_D, cloak: T.LEAF_D, coat: T.STONE }, 1.04], [11.4, { hair: T.GOLD_D, long: true, cloak: T.MOSS, coat: T.LEAF_D }, 1.02], [7.6, { hair: T.BARK_D, beard: T.BARK_D, cloak: T.MOSS, coat: T.BARK }, 1.04], [3.8, { beard: T.ROOF_RD, cloak: T.ROOF_BD, coat: T.BARK_L, stout: 1.4 }, 0.74], [0.8, { hair: T.BARK, cloak: T.LEAF_D, coat: T.ROOF_R }, 0.6], [-1.8, { hair: T.BARK_L, cloak: T.BARK, coat: T.MOSS }, 0.6], [-4.4, { hair: T.BARK, cloak: T.ROOF_BD, coat: T.BARK_L }, 0.6], [-7, { hair: T.BARK_L, cloak: T.LEAF_D, coat: T.THATCH_D }, 0.6], [-10.6, { hair: T.BARK, cloak: T.ROOF_RD, coat: T.BARK_D }, 1.06], [-14.6, { hood: T.LEAF_D, cloak: T.LEAF_D, coat: T.STONE }, 1.04]];
  const hands = who.map(([x, o, f], i) => { const h = human(p, x, y[i], k * f, 1, { pose: "walk", ...o }); if (i && i < 9) { p.group(); shape(p, 0, T.WHITE_D, place(h.head[0], h.head[1], k * f, 1, 0.1)([[-0.9, -0.42], [0.72, -0.46], [0.74, 0.12], [-0.86, 0.2]]), 0.05); line(p, 1, T.WHITE_D, place(h.head[0], h.head[1], k * f)([[-0.8, 0], [-1.7, 0.7]]), 0.13, 0.05); } return h; });
  for (let i = 0; i < 9; i++) rope(p, hands[i].hh, hands[i + 1].hv, 0.35, 0.1);
  shaft(p, hands[0].hv, 2.4, 2, "stab", 0.05, 0.13); farn(p, -12.4, 1.9, 1); farn(p, 5.6, 2.1, 0.9); farn(p, 13.2, 2, 0.8);
  p.group(); for (let i = 0; i < 20; i++) p.add(0, i % 2 ? T.MALL_M : T.MALL_L, oval((p.rng() - 0.5) * 30, 0.4 + p.rng() * 2, 0.26, 0.12, 6)); // Goldlaub am Boden
}
function gwaihir(p) {
  fels(p, [[-17, 5], [-14, -1], [-12.4, -5], [-9.6, -7.4], [-8.4, -11], [-6, -12.6], [-1.6, -13], [2.6, -12.6], [4.4, -15.4], [6.4, -16], [8, -12], [10.6, -8.8], [12, -4.4], [15, -1.6], [17.4, 5]], 4, { n: 12 });
  p.group(); p.add(0, T.SNOW, chaikin([[-9.4, -8.6], [-8.4, -11.3], [-6, -12.9], [-1.6, -13.3], [2.6, -12.9], [4.4, -15.7], [6.4, -16.3], [8, -12.3], [9.6, -10], [7.4, -10.8], [6, -8.4], [3.6, -10.6], [0.6, -8.2], [-1.6, -10.4], [-4, -7], [-6, -9.8]], 1)); p.add(1, T.SNOW_S, chaikin([[4.8, -15], [6.4, -16.3], [8, -12.3], [9.6, -10], [7.4, -10.8], [6, -8.4], [5, -10.6]], 1)); for (const [x, y] of [[-11.4, -4.6], [11, -5]]) p.add(1, T.SNOW, chaikin([[x - 1.6, y + 1], [x, y - 1], [x + 1.4, y + 0.8], [x, y + 0.4]], 1));
  p.add(2, T.TOWER_D, chaikin(blob(-5.6, -11.3, 1.4, 0.3, 10, p.rng, 0.2), 1), fx({ a: 0.5 })); // wo der Balrog brannte
  human(p, -2.4, -11.4, 0.46, 1, { pose: "fallen", coat: T.WHITE, legs: T.WHITE_D, hair: T.WHITE_D, long: true, beard: T.WHITE_D, belt: null }); sword(p, -5, -10.6, 3, 1.35);
  eagle(p, -3.4, -21, 0.82, 1); wing(p, 11, -20, 0.5); p.group(); for (let i = 0; i < 14; i++) { const x = -14 + p.rng() * 28, y = -17 + p.rng() * 6; line(p, 0, T.SNOW, [[x, y], [x + 1.2, y - 0.2]], 0.1, 0.03, THIN); }
}
function galadrielGimli(p) {
  ground(p, 0, 0.6, 10, 1.4, T.GRASS_L, true);
  const s = [[-8.6, 11], [8.4, 11.6]]; for (const [x, h] of s) { const e = stamm(p, x, 0, 0.9, h, T.MALL_BARK, T.STONE, [[-1, 0.9], [0, 1.05], [1, 0.92]], 2); krone(p, e.map(([a, b]) => [a, b, 1.7, 1]), LAUB.gold); }
  const g = human(p, 1.4, 0.5, 0.58, -1, { coat: T.WHITE, cloak: T.WHITE_D, hair: T.GOLD, long: true, hem: 0.3, belt: T.GOLD_D, stout: 0.9, at: { hv: [2.4, -6.2] } });
  const z = human(p, -2.6, 0.7, 0.45, 1, { pose: "kneel", stout: 1.5, beard: T.ROOF_RD, hair: T.ROOF_RD, coat: T.ROOF_BD, cloak: T.MOSS, at: { hv: [2.7, -5.2], hh: [2.5, -4.8] } });
  p.group(); for (const d of [0, 0.12, 0.24]) line(p, 0, T.GOLD, chaikin([g.hv, [(g.hv[0] + z.hv[0]) / 2 + d, g.hv[1] + 0.9 + d], [z.hv[0] + d, z.hv[1] - 0.1]], 1, false), 0.07, 0.05); // die drei Haare
  axe(p, -4.9, 1.1, 2.9, -1.3, 1, T.STONE_L); human(p, 5.4, 0.2, 0.6, -1, { coat: T.STONE_L, cloak: T.STONE, hair: T.WHITE_D, long: true, hem: 0.4 });
  p.group(); for (let i = 0; i < 16; i++) p.add(0, i % 3 ? T.GOLD : T.WHITE, oval((p.rng() - 0.5) * 18, 1 + p.rng() * 1.6, 0.16, 0.12, 6));
}
function gollumStamm(p) {
  p.group(); p.add(0, T.SHADOW, oval(0.6, 0.9, 10, 0.9, 20), HAZE);
  shape(p, 1, T.BARK, chaikin([[-9.4, -0.6], [-8.6, -1.5], [-2, -1.4], [5, -1.9], [8.4, -1.7], [9.2, -0.9], [8.6, -0.1], [2, 0.2], [-5, 0.5], [-9, 0.2]], 1), 0.14); p.add(3, T.BARK_D, chaikin([[-8.6, 0], [-3, -0.1], [3, -0.5], [9, -0.8], [8.4, -0.1], [2, 0.2], [-5, 0.5]], 1)); shape(p, 3, T.BARK_L, oval(8.7, -0.95, 0.45, 0.78, 10), 0.1); for (const x of [-6, -3, 1, 5]) line(p, 4, T.HATCH, [[x, -1.2], [x + 1.8, -1.35]], 0.09, 0.03); shape(p, 2, T.BARK, limb([[-4.6, -1.2, 0.7], [-5.6, -2.8, 0.4], [-7, -3.4, 0.15]]), 0.1);
  human(p, 0.4, -1.3, 0.5, 1, { afloat: true, hem: null, belt: null, coat: T.ASH, skin: T.ASH, legs: T.ASH, hair: T.BARK_D, stout: 0.66, pose: { hip: [-3.4, -0.7], neck: [0.2, -1.6], head: [1.3, -1.9], hv: [2.6, 1.5], hh: [1.8, -0.3] } });
  p.group(); for (const [a, b] of [[[-1.9, -1.6], [-3.6, -1.9]], [[-3.6, -1.9], [-4.6, -1.2]]]) { line(p, 0, T.INK, [a, b], 0.5, 0.4); line(p, 1, T.ASH, [a, b], 0.36, 0.28); } // angezogene Beine
  p.group(); p.add(0, T.WATER, chaikin([[-9.8, 0.1], [-4, 0.36], [3, 0.05], [9.6, -0.35], [9.8, 1], [-9.8, 1.2]], 1), fx({ a: 0.6, feather: 0.3 })); for (const [x, y, l] of [[-10.6, 0.5, 4], [-3, 0.7, 5], [5, 0.2, 5], [1.4, 1.5, 6]]) line(p, 1, T.FOAM, [[x, y], [x + l * 0.5, y - 0.15], [x + l, y + 0.05]], 0.14, 0.04);
}
const kampfBoden = (p, rx) => { ground(p, 0, 0.8, rx, 1.8, T.EARTH, true); };
function gefallen(p, x, y, k, s, o) { human(p, x, y, k, s, { pose: "fallen", ...o }); }
function dainBrand(p) {
  kampfBoden(p, 19); gefallen(p, 0.6, 1.6, 0.5, -1, { coat: T.ROOF_B, legs: T.BARK, helm: T.GOLD_D, beard: T.BARK }); targe(p, 3.8, 2.4, 1.1, T.ROOF_BD, 0.55, T.GOLD_D); sword(p, -3, 2.8, 2.4, -1.2, { broken: true });
  const z = zwerg(p, 0.4, 0.5, 0.62, -1, { pose: "lift", coat: T.STONE, helm: T.GOLD_D, beard: T.WHITE_D, cloak: T.ROOF_RD }); axe(p, z.hv[0] + 0.7, z.hv[1] + 0.9, 3.6, -0.5, -1, T.STONE_L);
  ork(p, -6, 0.6, 0.52, 1, "run"); ork(p, -9.6, -0.4, 0.5, 1, "run", { hood: T.BARK_D }); const h = human(p, -13.4, 0.6, 0.5, 1, { pose: "walk", coat: T.ROOF_RD, hood: T.THATCH_D, skin: T.SAND_D, beard: T.BARK_D }); shaft(p, h.hv, 2.6, 1.4, "speer", 0.5, 0.15); const o = ork(p, -4.4, 1.9, 0.5, 1, "bow"); sword(p, o.hv[0], o.hv[1], 2, 1.2, { tone: T.TOWER_M, hilt: T.BARK_D });
  const a = zwerg(p, 6.6, 0.2, 0.58, -1, { pose: "walk" }); axe(p, ...a.hv, 2.4, -0.4, -1); const b = human(p, 9.4, 0.8, 0.5, -1, { pose: "walk", coat: T.ROOF_BD, helm: T.STONE_L, cloak: T.BARK }); shaft(p, b.hv, 2.6, 1.3, "speer", -0.4, 0.15); const c = zwerg(p, 12.6, 0.4, 0.58, -1, { pose: "run", coat: T.ROOF_RD, beard: T.BARK_D }); hammer(p, ...c.hv, 2.2, -0.5); gefallen(p, -9, 2.2, 0.46, 1, { coat: T.TOWER_M, helm: T.TOWER_D, skin: T.HILL_D });
  p.group(); line(p, 0, T.INK, [[15.6, 1.6], [14.6, -8.4]], 0.3); line(p, 1, T.BARK_L, [[15.6, 1.6], [14.6, -8.4]], 0.17); shape(p, 2, T.ROOF_B, [[14.6, -8.3], [18.4, -7.8], [17.4, -6.6], [18.6, -5.4], [14.9, -5]], 0.1); line(p, 4, T.GOLD, [[15.3, -6.9], [16, -7.3], [16.7, -6.7]], 0.16); // Banner von Thal
  for (const x of [-15.6, -7.4, 8, 3]) shaft(p, [x, 1.4], 1.6, 0.2, "stab", 0.35, 0.08);
}
function dolGuldurFall(p) {
  ground(p, 0, 0.8, 18, 1.8, T.ASH, true);
  fels(p, [[5, 1.4], [5.4, -5], [6.6, -8.6], [7.6, -7.2], [8.4, -12], [10, -11.6], [10.4, -8.4], [11.6, -9.6], [12.4, -4.4], [15, -5.4], [16.4, -1], [17.6, 1.4]], 10, { tone: T.TOWER_M, dark: T.TOWER_D, lit: T.ASH });
  p.group(); for (const [x, y, r] of [[4, -10, 0.9], [3, -7, 0.7], [6.2, -12.4, 0.8], [2.2, -4.4, 0.6], [4.4, -3, 0.9]]) shape(p, 0, T.TOWER_M, [[x - r, y], [x - r * 0.3, y - r * 0.8], [x + r * 0.8, y - r * 0.5], [x + r, y + r * 0.4], [x, y + r * 0.6]], 0.1); // fallende Quader
  p.group(); p.add(0, T.SMOKE, chaikin(blob(8, -1, 9, 3, 14, p.rng, 0.25), 2), HAZE); p.add(1, T.MIST, chaikin(blob(3, -3, 7, 4, 14, p.rng, 0.25), 2), HAZE); stones(p, 7, 1.8, 6, 14, 1, T.TOWER_M, T.TOWER_D, T.ASH);
  p.group(); p.add(0, T.WHITE, oval(-5.4, -4, 5.4, 6, 20), fx({ soft: true, a: 0.42 }));
  human(p, -5.6, 0.9, 0.62, 1, { coat: T.WHITE, cloak: T.WHITE_D, hair: T.GOLD, long: true, hem: 0.3, belt: T.GOLD_D, stout: 0.9, at: { hv: [3, -9.4], hh: [2.6, -7.6] } });
  human(p, -10, 0.4, 0.62, 1, { coat: T.STONE_L, cloak: T.STONE, hair: T.WHITE_D, long: true, hem: 1 }); for (const [x, y] of [[-13.2, 0.8], [-16, 0.2]]) { const h = elb(p, x, y, 0.54, 1, { hood: T.LEAF_D }); shaft(p, h.hv, 3, 2, "speer", 0.05, 0.14); }
}
function nimrodel(p) {
  ground(p, 0, 0.8, 15, 1.8, T.HILL_D, true);
  for (const [x, h, w] of [[-9, 21, 1.6], [7.6, 22, 1.8]]) { const e = stamm(p, x, 0, w, h, T.MALL_BARK, T.STONE, [[-1.1, 0.82], [-0.5, 0.98], [0.3, 1.02], [1, 0.84]], 4.4); krone(p, [...e.map(([a, b]) => [a, b, 3, 1.7]), [x, -h * 0.92, 3.2, 1.7]], LAUB.gold); }
  const deck = (x, y, w) => { p.group(); shape(p, 0, T.WHITE_D, [[x - w, y], [x - w + 0.6, y - 0.5], [x + w - 0.6, y - 0.5], [x + w, y], [x + w - 0.8, y + 0.4], [x - w + 0.8, y + 0.4]], 0.12); line(p, 2, T.HATCH, [[x - w, y], [x + w, y]], 0.08); };
  deck(-7, -11.4, 4); deck(6, -12.4, 4); const T1 = { cloak: T.STONE, coat: T.LEAF_D };
  for (const [x, y, s, t] of [[-6.2, -11.7, 1, [1, 1]], [-4, -11.6, 1, [1, 1]], [4.2, -12.7, -1, [-1, 1]]]) { const h = elb(p, x, y, 0.46, s, { pose: "shoot", ...T1 }); bowAt(p, h.hh, s, 1.6, h.hv); }
  p.group(); for (const [a, b, c, d] of [[-2, -10, 0.4, -5], [-1, -13, 1.6, -8], [1.6, -11, 0.4, -6.4]]) { line(p, 0, T.BARK_L, [[a, b], [lerp(a, c, 0.34), lerp(b, d, 0.34)]], 0.12); p.add(1, T.WHITE, oval(a, b, 0.16, 0.1, 6)); }
  ork(p, -1.6, 0.6, 0.5, -1, "run"); ork(p, 2, 1.2, 0.5, 1, "bow"); gefallen(p, -4.8, 1.8, 0.46, -1, { coat: T.TOWER_M, helm: T.TOWER_D, skin: T.HILL_D }); ork(p, 11.4, 0.8, 0.5, 1, "run", { hood: T.BARK_D }); shaft(p, [-4.6, 0.9], 1.4, 0.1, "stab", 0.3, 0.09); farn(p, -12.4, 1.6, 1.2); farn(p, 4.6, 2, 1);
}
function duesterwald(p) {
  ground(p, 0, 0.8, 20, 2, T.MIRK_D, true);
  for (const [x, h, w] of [[-17, 12, 1.3], [-5, 13.4, 1.4], [16, 12.6, 1.3]]) { const e = stamm(p, x, -0.8, w, h, T.BARK_D, T.TOWER_D, [[-1, 0.84], [0, 1.02], [1, 0.86]], 2.4); krone(p, e.map(([a, b]) => [a, b, 2, 1.1]), LAUB.nacht); }
  for (const x of [6.4, 9.6]) fichte(p, x, -0.9, 9.4 - (x - 6) * 0.5, { dead: true }); for (const [x, y, r] of [[6.2, -0.2, 1.3], [10, 0.1, 1.5], [8, -5, 0.8]]) fire(p, x, y, r, { glow: y > -1 }); p.group(); for (let i = 0; i < 6; i++) p.add(i, T.SMOKE, oval(8 + i * 0.9, -7 - i * 1.4, 1.8 + i * 0.5, 1.3, 12), HAZE);
  const a = elb(p, -11.6, 0.5, 0.52, 1, { pose: "shoot", cloak: T.BARK }); bowAt(p, a.hh, 1, 1.8, a.hv); const b = elb(p, -8.4, 1.3, 0.52, 1, { pose: "run", cloak: T.MOSS, hair: T.BARK }); sword(p, ...b.hv, 2.2, 1); const c = elb(p, -14.4, 1.3, 0.52, 1, { pose: "walk", hood: T.LEAF_D }); shaft(p, c.hv, 2.6, 1.6, "speer", 0.6, 0.14);
  const o = ork(p, -1.8, 1, 0.52, -1, "run"); sword(p, ...o.hv, 2, -0.9, { tone: T.TOWER_M, hilt: T.BARK_D }); ork(p, 2, 0.5, 0.52, -1, "run", { hood: T.BARK_D }); const t = ork(p, 5, 1.6, 0.52, -1, "walk"); shaft(p, t.hv, 1.6, 1, "stab", 0, 0.14); fire(p, t.hv[0], t.hv[1] - 1.5, 0.5, { glow: false }); gefallen(p, -4.4, 2.3, 0.46, 1, { coat: T.TOWER_M, helm: T.TOWER_D, skin: T.HILL_D }); beast(p, "wolf", 12.2, 1.6, 0.32, -1, T.TOWER_M, { dark: T.TOWER_D });
}
function zoll(p) {
  ground(p, 0, 0.6, 15, 1.4, T.EARTH);
  p.group(); for (const x of [-4.6, 5]) { shape(p, 0, T.BARK, rect(x - 0.3, -3.6, x + 0.3, 0.5), 0.12); } shape(p, 2, T.BARK_L, limb([[-6.4, -2.3, 0.5], [6, -2.7, 0.34]]), 0.12); shape(p, 3, T.STONE, blob(-6.6, -2.2, 0.8, 0.7, 8, p.rng, 0.12), 0.1); // Schlagbaum mit Gegengewicht
  shape(p, 4, T.WHITE_D, chaikin([[-5, -3.5], [-4.8, -4.4], [-4.2, -4.4], [-4, -3.5], [-4.5, -3.2]], 1), 0.08);
  const h = human(p, -2.2, 1, 0.52, 1, { coat: T.BARK_L, cloak: T.BARK_D, hair: T.BARK_D, beard: T.BARK_D, stout: 1.25 }); axe(p, h.hv[0], 1, 4, 0.05, 1); human(p, -8.6, 0.8, 0.5, 1, { coat: T.MOSS, cloak: T.BARK, hair: T.THATCH_D, beard: T.THATCH_D, stout: 1.2 });
  const m = human(p, 1.6, 1.2, 0.48, -1, { coat: T.ROOF_BD, hood: T.ROOF_BD, at: { hv: [2.6, -5.6] } }); p.group(); shape(p, 0, T.THATCH_D, chaikin(blob(m.hv[0] - 0.1, m.hv[1] + 0.4, 0.34, 0.42, 8, p.rng, 0.1), 1), 0.06); // Beutel mit dem Zoll
  beast(p, "horse", 8, 1.2, 0.42, -1, T.BARK_L, { pack: T.THATCH_D }); beast(p, "bear", -12.8, 0.2, 0.44, 1, T.BARK_D); crate(p, 12.8, 1.6, 1.9, 1.2); cask(p, 14.6, 1.4, 1.6); shaft(p, [-10.2, 0.8], 4, 0, "speer", 0.04, 0.14);
}
// ---------------------------------------------------------------------------------------------- Gerät, Knochen, Vögel
function drachenknochen(p) {
  p.group(); p.add(0, T.TOWER_D, chaikin(blob(0, -0.5, 9, 2, 18, p.rng, 0.15), 2), fx({ soft: true, a: 0.45 })); const at = (pts) => pts;
  for (let i = 0; i < 9; i++) { const x = -5.4 + i * 1.15, h = 1.2 + Math.sin((i / 8) * Math.PI) * 2.6; line(p, 1, T.INK, chaikin([[x, -0.4], [x - 0.9, -h * 0.7], [x - 0.2, -h - 0.5]], 2, false), 0.34, 0.12); line(p, 2, T.WHITE_D, chaikin([[x, -0.4], [x - 0.9, -h * 0.7], [x - 0.2, -h - 0.5]], 2, false), 0.2, 0.06); }
  for (let i = 0; i < 13; i++) { const x = -6.4 + i * 0.9, y = -0.55 - Math.sin((i / 12) * Math.PI) * 0.45; shape(p, 3, T.WHITE_D, [[x - 0.34, y + 0.25], [x - 0.12, y - 0.75], [x + 0.1, y - 0.3], [x + 0.36, y + 0.22]], 0.07); } skull(p, 7, -0.1, 2.5, 1);
  for (const [x, h, t] of [[-8.6, 3.4, 0.1], [-7.4, 2.4, -0.06], [8.9, 2.8, 0.12], [3, 1.6, -0.1], [-1.6, 1.4, 0.05]]) { p.group(); shape(p, 0, T.TOWER_D, [[x - 0.22, 0], [x - 0.2 + t * h, -h], [x + t * h, -h * 0.82], [x + 0.18 + t * h, -h * 0.94], [x + 0.24, 0]], 0.08); } // verkohlte Pfähle der alten Stadt
  p.group(); p.add(0, T.WATER, chaikin(blob(0, 0.2, 9.6, 0.85, 20, p.rng, 0.08), 2), fx({ a: 0.72, feather: 0.3 })); for (const [x, y, l] of [[-8, 0, 4], [-2, 0.4, 5], [4, 0.1, 4.6]]) line(p, 1, T.WATER_L, [[x, y], [x + l / 2, y - 0.1], [x + l, y + 0.05]], 0.12, 0.03);
}
function lastkahn(p) {
  hull(p, 0, 0, 9.4, 1, { tone: T.BARK_L, bow: 0.13, deep: 0.13, inside: () => { for (const [x, h] of [[-2.8, 1.2], [-1.9, 1.3], [-1, 1.2]]) cask(p, x, -0.5, h); crate(p, 0.4, -0.5, 1.3, 1); crate(p, 1.8, -0.5, 1.2, 0.8); p.group(); shape(p, 0, T.THATCH, chaikin(blob(2.9, -0.95, 0.6, 0.5, 9, p.rng, 0.1), 1), 0.07); } });
  for (const [x, s] of [[-3.9, 1], [3.6, 1]]) { const h = human(p, x, -0.55, 0.24, s, { afloat: true, pose: "stand", coat: x < 0 ? T.ROOF_BD : T.BARK_L, hair: T.BARK, legs: T.BARK_D, at: { hv: [1.6, -6.4], hh: [1.2, -5] } }); p.group(); line(p, 0, T.BARK, [[h.hv[0] + 0.4, h.hv[1] - 1.6], [h.hv[0] - 1.5, 0.5]], 0.11); }
}
function kette(p) {
  ground(p, 0, 0.1, 4.6, 0.7, T.ASH); p.group(); shape(p, 0, T.TOWER_M, [[-3.6, 0.2], [-3.4, -2.6], [-2.9, -3.2], [-2.1, -3], [-1.8, -1.9], [-1.5, 0.2]], 0.1); p.add(2, T.TOWER_D, [[-2.5, 0.1], [-2.4, -3], [-2.1, -3], [-1.8, -1.9], [-1.5, 0.2]]); shape(p, 3, T.STONE, oval(-2.6, -2.1, 0.32, 0.34, 10), 0.08); p.add(5, T.TOWER_D, oval(-2.6, -2.1, 0.16, 0.18, 8));
  const pts = [[-2.6, -1.8], [-2.2, -1], [-1.5, -0.35], [-0.7, -0.05], [0.1, 0.12], [0.9, 0]]; pts.forEach(([x, y], i) => { const r = i % 2; line(p, 6 + (i % 2), T.INK, [...oval(x, y, r ? 0.2 : 0.4, 0.2, 12), [x + (r ? 0.2 : 0.4), y]], 0.17); line(p, 8, T.STONE, [...oval(x, y, r ? 0.2 : 0.4, 0.2, 12), [x + (r ? 0.2 : 0.4), y]], 0.09); });
  p.group(); line(p, 0, T.INK, chaikin([[2, 0.2], [1.6, -0.5], [2.2, -1], [3, -0.8], [3.2, -0.1]], 2, false), 0.36); line(p, 1, T.STONE, chaikin([[2, 0.2], [1.6, -0.5], [2.2, -1], [3, -0.8], [3.2, -0.1]], 2, false), 0.22); p.add(2, T.LAVA, oval(3.2, -0.05, 0.1, 0.08, 6), fx({ a: 0.5 })); // aufgesprengte Schelle
  stones(p, 3.4, 0.4, 1.2, 4, 0.36, T.TOWER_M, T.TOWER_D, T.ASH); line(p, 3, T.STONE_L, [[-0.2, 0.6], [0.6, 0.5]], 0.1);
}
function rissboden(p) {
  p.group(); p.add(0, T.EARTH, chaikin(blob(0, 0, 16.4, 4.6, 20, p.rng, 0.14), 2), fx({ soft: true, a: 0.75 }));
  const cx = [], N = 9, M = 4; for (let r = 0; r <= M; r++) cx.push(Array.from({ length: N + 1 }, (_, i) => { const w = 15 * (1 - Math.abs(r - M / 2) * 0.13); return [lerp(-w, w, i / N) + (p.rng() - 0.5) * 1.6, lerp(-3.9, 4.6, r / M) + (p.rng() - 0.5) * 1]; }));
  for (let r = 0; r < M; r++) for (let i = 0; i < N; i++) { if ((i < 2 || i > N - 3 || r === 0 || r === M - 1) && p.rng() < 0.42) continue; const q = [cx[r][i], cx[r][i + 1], cx[r + 1][i + 1], cx[r + 1][i]], c = [q.reduce((a, b) => a + b[0], 0) / 4, q.reduce((a, b) => a + b[1], 0) / 4], s = q.map(([a, b]) => [lerp(c[0], a, 0.88), lerp(c[1], b, 0.86)]), f = fx({ a: 0.85 }); p.add(1, T.BARK, chaikin(s.map(([a, b]) => [a + 0.1, b + 0.26]), 1), f); p.add(2, (i + r) % 3 ? T.SAND_D : T.EARTH, chaikin(s, 1), f); line(p, 3, T.SAND, [lerpP(s[3], s[0], 0.3), s[0], lerpP(s[0], s[1], 0.7)], 0.13, 0.04); }
  stones(p, -9, -0.6, 2, 4, 0.6); snag(p, 10, -1.4, 0.9, 2.2, T.ASH, T.TOWER_M, true); p.group(); for (const x of [2, 3, 4.2]) line(p, 0, T.THATCH_D, [[x, 1.6], [x + 0.5, 0.2], [x + 1.2, -0.2]], 0.1, 0.03);
}
const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function terrassen(p) { // aufgegebene Gärten der Entfrauen: verfallene Trockenmauern am Hang, darin verkohlte Stümpfe
  p.group(); p.add(0, T.EARTH, chaikin(blob(0, -1, 18.4, 7, 20, p.rng, 0.1), 2), fx({ soft: true, a: 0.7 }));
  for (const [y, w, off] of [[-6.6, 9, 1], [-3.4, 13.4, -0.6], [0.4, 16.6, 0.4], [4.6, 15, -1]]) {
    p.group(); p.add(0, T.SAND_D, chaikin([[off - w, y], [off - w * 0.6, y - 1.6], [off + w * 0.6, y - 1.7], [off + w, y]], 1), fx({ a: 0.42, feather: 0.6 })); let x = off - w; while (x < off + w) { const l = 0.8 + p.rng() * 0.9; if (p.rng() > 0.17) { const yy = y + Math.abs((x - off) / w) ** 2 * 0.9, h = 0.55 + p.rng() * 0.6; shape(p, 1, p.rng() < 0.5 ? T.STONE : T.CAIRN, [[x, yy], [x + 0.06, yy - h], [x + l * 0.86, yy - h * 0.9], [x + l * 0.95, yy]], 0.09); if (h > 0.8) p.add(3, T.STONE_L, [[x + 0.08, yy - h], [x + l * 0.84, yy - h * 0.9], [x + l * 0.7, yy - h * 0.7], [x + 0.1, yy - h * 0.75]]); } x += l; }
  }
  for (const [x, y, h] of [[-9, -4, 2], [-3.4, -3.8, 1.5], [3, -4.1, 2.4], [8, -3.8, 1.4], [-12, -0.4, 1.7], [-6, -0.2, 2.5], [0.4, -0.2, 1.5], [6.4, -0.4, 2.2], [11.6, 0, 1.6], [-8, 3.8, 1.8], [-1.6, 3.9, 2.2], [5.6, 3.8, 1.3]]) snag(p, x, y, 0.62, h, T.ASH, T.TOWER_M, true); blades(p, 0, 2.4, 13, 3, 8, 0.8, T.THATCH_D);
}
function wildpferde(p) {
  const k = 0.42; beast(p, "horse", -8.6, -1.2, k, 1, T.BARK, { graze: true }); beast(p, "horse", 6.6, -1.6, k, -1, T.THATCH_D, { dark: T.BARK }); beast(p, "horse", 0.6, 0.4, k * 1.04, 1, T.BARK_D, { dark: T.TOWER_D });
  beast(p, "horse", 10.2, 1.4, k, 1, T.BARK_L, { graze: true }); beast(p, "horse", -4.6, 2.2, k * 0.62, 1, T.BARK_L, {}); beast(p, "horse", -10.4, 2.6, k, 1, T.STONE, { dark: T.TOWER_M }); blades(p, 0, 2.4, 13, 1.6, 24, 1, T.HILL_D);
}
function elbenboote(p) {
  p.group(); shape(p, 0, T.WHITE_D, [[-13, -4.2], [-5, -4.2], [-4.4, -3.3], [-13, -3.3]], 0.12); for (const x of [-11.6, -8.6, -5.6]) shape(p, 2, T.MALL_BARK, rect(x - 0.18, -4.9, x + 0.18, -2.2), 0.09); for (let i = 0; i < 9; i++) line(p, 3, T.HATCH, [[-12.6 + i, -4.1], [-12.5 + i, -3.4]], 0.07);
  for (const [x, y, s] of [[2, -1.4, 0], [-3.4, 1.2, 1], [5.4, 3.6, 2]]) hull(p, x, y, 10.4, 1, { tone: T.STONE, rim: T.WHITE_D, bow: 0.15, deep: 0.1, inside: () => { p.group(); if (s < 2) { shape(p, 0, T.LEAF_D, chaikin(blob(x - 1, y - 1.1, 1.1, 0.5, 9, p.rng, 0.15), 1), 0.08); shape(p, 1, T.THATCH_D, chaikin(blob(x + 0.9, y - 1.1, 0.7, 0.5, 9, p.rng, 0.12), 1), 0.08); } line(p, 2, T.BARK_L, [[x - 2.4, y - 0.9], [x + 2.6, y - 1.5]], 0.14); } });
  rope(p, [-2.8, -2.6], [-5.6, -4.4], 0.5, 0.1); rope(p, [-8.4, 0.2], [-8.6, -4.4], 0.4, 0.1);
}
function schildpfahl(p) {
  ground(p, 0, 0.3, 5.6, 0.9, T.EARTH); stones(p, 0, 0.3, 3.4, 9, 0.8); p.group(); shape(p, 0, T.BARK, limb([[0.1, 0.2, 0.7], [-0.1, -5, 0.56], [0.1, -9, 0.4]]), 0.12); for (const y of [-2, -4.4, -7]) line(p, 2, T.HATCH, [[-0.15, y], [-0.1, y - 1.3]], 0.08);
  targe(p, -1.7, -3.6, 1.7, T.ROOF_RD, 1); targe(p, 1.5, -5.7, 1.5, T.ROOF_BD, 1, T.TOWER_M); p.group(); line(p, 0, T.INK, [[1, -6.7], [2.1, -5.2]], 0.16, 0.05); line(p, 0, T.INK, [[-2.6, -2.8], [-1.5, -4]], 0.14, 0.05); // Hiebe
  p.group(); shape(p, 0, T.STONE, chaikin([[-0.75, -8.9], [-0.7, -9.7], [0.1, -10.3], [0.85, -9.7], [0.9, -8.9]], 1), 0.1); p.add(2, T.ROOF_RD, [[0.2, -10.1], [0.8, -9.7], [0.85, -9], [0.4, -9.1]]); shaft(p, [3.6, 0], 4.4, 0, "speer", -0.12, 0.16); axe(p, -4, 0.7, 3, -0.8, -1, T.STONE); blades(p, 0, 0.6, 4.6, 0.4, 8, 0.8);
}
function drossel(p) {
  shade(p, 0, 0.1, 3.4, 0.4); stone(p, 0, 0, 3.2, 0.42, T.STONE); bird(p, 0.5, -1.3, 0.62, -1, T.BARK, { breast: T.SAND }); p.group(); for (const [x, y] of [[-0.3, -2.9], [-0.1, -2.5], [0.1, -2.7]]) p.add(0, T.BARK_D, oval(x, y, 0.07, 0.09, 5));
  p.group(); shape(p, 0, T.THATCH_D, oval(-1.7, -1.5, 0.36, 0.3, 10), 0.06); line(p, 2, T.BARK, chaikin([[-1.9, -1.5], [-1.7, -1.7], [-1.55, -1.5], [-1.7, -1.4]], 1, false), 0.07); for (const [x, y] of [[-1.2, -0.9], [-2.2, -0.4], [0.3, -0.7]]) p.add(3, T.THATCH, [[x, y], [x + 0.2, y - 0.14], [x + 0.32, y + 0.08]]); blades(p, 0, 0.3, 3, 0.2, 5, 0.7);
}
function raben(p) {
  stones(p, 0, 0.4, 4.4, 5, 0.9); stone(p, -1, 0, 2, 0.9, T.STONE); stone(p, 2.4, 0.2, 1.3, 0.8, T.STONE); bird(p, -1, -1.75, 0.5, 1, T.TOWER_D); bird(p, 2.6, -0.9, 0.44, -1, T.TOWER_D, { peck: true }); bird(p, 0.7, 0.8, 0.44, 1, T.TOWER_M); wing(p, 3.4, -4.4, 0.5, -0.2, T.TOWER_D); wing(p, -3.4, -3.6, 0.36, 0.25, T.TOWER_D);
}
export const TEIL_B = {
  "szenen-augenbinde": augenbinde, "szenen-gwaihir-gipfel": gwaihir, "szenen-galadriel-gimli": galadrielGimli, "szenen-gollum-stamm": gollumStamm, "szenen-dain-brand": dainBrand, "szenen-galadriel-dol-guldur": dolGuldurFall, "szenen-nimrodel-pfeile": nimrodel, "szenen-duesterwald-schlacht": duesterwald, "szenen-beorninger-zoll": zoll,
  "rhovanion-drachenknochen": drachenknochen, "rhovanion-lastkahn": lastkahn, "rhovanion-kette": kette, "landschaft-braune-lande-rissboden": rissboden, "landschaft-braune-lande-terrassen": terrassen, "landschaft-ostebene-wildpferde": wildpferde, "rhovanion-elbenboote": elbenboote, "rhovanion-schildpfahl": schildpfahl, "rhovanion-drossel": drossel, "rhovanion-rabe": raben,
};
