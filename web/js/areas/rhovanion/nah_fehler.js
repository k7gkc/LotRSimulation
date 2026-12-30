/**
 * Schritt A: Motive des Bereichs, die aus der Nähe nicht hielten, neu gezeichnet. Name, Text und Quelle bleiben, wie sie
 * waren, geändert sind Zeichnung, Kasten und in wenigen Fällen Maßstab oder Fußpunkt. Die Liste steht im Protokoll.
 */
import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { TAU, line, oval, rect, shape } from "../../hires_kit.js";
import { THIN, VEIL, axe, basket, beast, bird, blades, bowAt, cask, crate, fire, gleam, ground, hammer, hull, human, lamp, limb, place, reek, rope, shade, shaft, skull, snag, stone, stones, sword, targe, wheel, wing } from "./nah_kit.js";
import { LAUB, baum, farn, fels, fichte, halle, iris, kahl, krone, schilf, schlund, stamm, zaun } from "./nah_bau.js";

const HAZE = fx({ soft: true, a: 0.8 });

// ---------------------------------------------------------------------------------------------- Wald und Wiese
function weisserHirsch(p) {
  ground(p, 0.3, 0.1, 6.4, 1.1, T.HILL_D, true);
  farn(p, -5, -0.3, 1.7); farn(p, 4.8, -0.4, 1.5);
  beast(p, "deer", -0.2, 0, 0.42, -1, T.WHITE, { dark: T.WHITE_D, antlers: true });
  farn(p, 3.3, 0.7, 1.3); farn(p, -3.8, 0.8, 1.2); blades(p, 0.5, 0.7, 4.5, 0.4, 9, 0.8);
}
function schwertel(p) {
  p.group(); p.add(0, T.WATER, chaikin(blob(0.4, -0.5, 7, 1.5, 18, p.rng, 0.14), 1), HAZE);
  for (const [x, y, r] of [[-3.4, -0.9, 1.6], [1.6, -0.2, 2], [4.6, -1, 1.2]]) { p.add(1, T.WATER, chaikin(blob(x, y, r, r * 0.26, 12, p.rng, 0.12), 1)); line(p, 2, T.WATER_L, [[x - r * 0.6, y - 0.1], [x + r * 0.4, y - 0.14]], 0.12, 0.04); }
  schilf(p, -4.6, -1.6, 2.4, 14, 4.4); schilf(p, 3.6, -1.8, 2.8, 15, 4.8);
  for (const [x, y, h] of [[-1.6, -1.4, 3.2], [0.6, -1.5, 3.5], [2, -1.3, 2.9], [-5.8, -0.7, 2.8], [-3, -0.5, 3], [-0.6, -0.3, 3.3], [3.4, -0.3, 3], [5.6, -0.6, 2.7], [1.2, 0.4, 2.8], [-2, 0.5, 2.6]]) iris(p, x, y, h * (0.92 + p.rng() * 0.16));
  p.group(); line(p, 0, T.BARK_D, [[3.4, -4.4], [4.2, -4.1]], 0.1); blades(p, 0, 0.6, 6.4, 0.4, 10, 0.9);
}
function cerinAmroth(p) {
  p.group(); p.add(0, T.SHADOW, oval(1.4, 0.1, 8.4, 1.4, 22), HAZE);
  p.add(1, T.HILL_M, chaikin([[-8.6, 0.6], [-6.4, -0.9], [-3.6, -2.4], [0, -3], [3.6, -2.4], [6.4, -0.9], [8.6, 0.6], [4, 1.3], [-4, 1.3]], 2), HAZE);
  p.add(2, T.GRASS_L, chaikin([[-6.6, -0.5], [-3.6, -2.3], [-0.2, -2.9], [1.4, -2.4], [-1.6, -0.9], [-4.6, 0.2]], 2), HAZE); p.add(2, T.HILL_D, chaikin([[2.6, -2.2], [5.2, -1.3], [7.4, 0.3], [3.4, 0.9]], 2), HAZE);
  for (const [x, y, h] of [[-3.4, -2.4, 4.2], [3.6, -2.3, 4.2], [-1.6, -2.8, 4.6], [1.9, -2.7, 4.6]]) baum(p, x, y, h, { laub: LAUB.gold, bark: T.MALL_BARK, dark: T.STONE, r: h * 0.24, thin: true });
  baum(p, 0.1, -2.5, 8, { laub: LAUB.gold, bark: T.MALL_BARK, dark: T.STONE, w: 0.62, r: 2 });
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[-1.3, -5.9], [1.4, -5.9], [1.2, -5.5], [-1.1, -5.5]], 1), 0.09); for (let i = -2; i < 3; i++) line(p, 2, T.WHITE, [[i * 0.5, -5.9], [i * 0.5, -6.35]], 0.09); line(p, 2, T.WHITE, [[-1.1, -6.35], [1.2, -6.35]], 0.08); line(p, 2, T.STONE_L, [[0.5, -5.5], [0.44, -2.7]], 0.07); // weiße Plattform der alten Zeit
  for (const [x, y, h] of [[-6.2, -0.7, 4.3], [-4.6, 0.3, 4.6], [6, -0.6, 4.3], [4.7, 0.4, 4.5], [-2.2, 0.8, 4.1], [2.4, 0.9, 4]]) kahl(p, x, y, h);
  p.group(); for (let i = 0; i < 30; i++) { const a = (p.rng() - 0.5) * 13, b = -2.3 + (Math.abs(a) / 6.5) ** 1.6 * 1.9 + p.rng() * 1.7, t = i % 3 ? T.GOLD : T.WHITE; p.add(1, t, oval(a, b, 0.11, 0.09, 6)); }
}
function rhosgobel(p) {
  ground(p, -0.5, 0.3, 11, 1.7, T.EARTH, true);
  baum(p, 8.6, -1.6, 9.6, { r: 3 }); baum(p, -10.6, -1.5, 8.6, { r: 2.7, laub: LAUB.hell });
  halle(p, -1.6, 0, 13.4, { roof: "gras", h: 2.5, rh: 3.3, door: 0.32, win: [0.12, 0.72], lit: true, smoke: true });
  const e = stamm(p, 3.6, 0.35, 1.15, 9.4, T.BARK, T.BARK_D, [[-1.1, 0.92], [-0.4, 1.12], [0.4, 1.14], [1.05, 0.9]], 3.4); // Die Eiche ist durch das Haus gewachsen
  p.group(); krone(p, [...e.map(([a, b]) => [a, b, 2.1, 1.35]), [3.5, -10.6, 2.4, 1.5]], LAUB.wald);
  reek(p, -3.8, -7.4, 3.6, 0.6);
  p.group(); for (let i = 0; i < 7; i++) { const x = -7 + i * 0.6, y = 1.2 + (i % 2) * 0.5; p.add(0, i % 2 ? T.LEAF_M : T.LEAF_D, blob(x, y, 0.38, 0.3, 8, p.rng, 0.3)); if (i % 3 === 0) p.add(1, T.WHITE, oval(x, y - 0.2, 0.1, 0.1, 6)); } // Kräuterbeet
  zaun(p, [[-9.4, 1], [-8, 2.1], [-2.4, 2.4]], 0.95, 0.75); p.group(); for (let i = 0; i < 5; i++) { const x = -6.9 + i * 0.34; line(p, 0, T.BARK_D, [[x, -2.4], [x, -2]], 0.06); p.add(1, i % 2 ? T.THATCH : T.MOSS, oval(x, -1.8, 0.13, 0.26, 7)); } // Kräuter unter der Traufe
  bird(p, -5.4, -6.35, 0.17, 1, T.BARK, { breast: T.SAND }); bird(p, -4.6, -6.4, 0.16, -1, T.TOWER_M); bird(p, 0.4, 1.7, 0.16, 1, T.BARK, { peck: true });
  stones(p, 5.8, 0.9, 1.6, 4, 0.5);
}
function furtwache(p) {
  ground(p, 0, 0.3, 7.6, 1.2, T.EARTH);
  halle(p, 1.4, -0.4, 9, { roof: "schindel", h: 1.9, rh: 2.5, door: 0.28, win: [0.7], moss: true });
  p.group(); for (const x of [-6.4, -4]) line(p, 0, T.INK, [[x, 0.4], [x + (x < -5 ? 0.35 : -0.35), -7.2]], 0.42); for (const x of [-6.4, -4]) line(p, 1, T.BARK_L, [[x, 0.4], [x + (x < -5 ? 0.35 : -0.35), -7.2]], 0.26);
  for (const y of [-1.2, -2.6, -4, -5.4]) line(p, 2, T.BARK, [[-6.3, y], [-4.1, y]], 0.16); shape(p, 3, T.BARK_L, rect(-6.9, -7.3, -3.5, -6.9), 0.12); shape(p, 3, T.BARK, rect(-6.8, -8.2, -3.6, -8), 0.08); for (const x of [-6.7, -5.6, -4.5, -3.7]) line(p, 3, T.BARK, [[x, -8.2], [x, -7.2]], 0.13);
  human(p, -5.4, -7.3, 0.24, 1, { coat: T.ROOF_BD, cloak: T.BARK, helm: T.STONE });
  shape(p, 6, T.THATCH_D, [[-7.4, -10.2], [-5.2, -11.6], [-3, -10.2]], 0.12); for (const x of [-6.8, -3.6]) line(p, 5, T.BARK, [[x, -10.2], [x, -7.3]], 0.16);
  const h = human(p, -1.8, 1.4, 0.26, -1, { coat: T.BARK_L, cloak: T.MOSS, beard: T.THATCH_D }); shaft(p, h.hv, 2, 1.1, "speer", 0, 0.12); targe(p, 6.6, -0.2, 0.75, T.ROOF_BD, 0.95);
  zaun(p, [[-7.6, 1], [-3.2, 1.6]], 1, 0.8); crate(p, 5, 0.7, 1, 0.7); cask(p, 3.8, 0.9, 1.1);
}
function spinne(p) {
  const web = (cx, cy, r, n, turns) => { p.group(); const e = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + 0.2, d = r * (0.85 + p.rng() * 0.3); return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9]; }); for (const q of e) line(p, 0, T.WHITE_D, [[cx, cy], q], 0.055, 0.04, THIN); for (let t = 1; t <= turns; t++) for (let i = 0; i < n; i++) { const a = e[i], b = e[(i + 1) % n], f = t / (turns + 0.4), u = [lerp(cx, a[0], f), lerp(cy, a[1], f)], v = [lerp(cx, b[0], f), lerp(cy, b[1], f)]; line(p, 0, T.WHITE_D, [u, [(u[0] + v[0]) / 2 * 0.94 + cx * 0.06, (u[1] + v[1]) / 2 * 0.94 + cy * 0.06], v], 0.05, 0.05, THIN); } };
  ground(p, 0, 0, 7.6, 1.1, T.MIRK_D, true);
  for (const [x, h, w] of [[-6, 12, 1], [5.8, 13, 1.2]]) { const e = stamm(p, x, 0, w, h, T.BARK_D, T.TOWER_D, [[-1, 0.86], [-0.3, 1.02], [0.5, 1], [1, 0.8]], 3); p.group(); krone(p, e.map(([a, b]) => [a, b, 1.9, 1.05]), LAUB.nacht); }
  web(-0.3, -6, 4.8, 11, 6);
  const at = place(0.5, -5.1, 0.62, 1, 0.5); // Hinterleib oben, Vorderleib unten, acht geknickte Beine
  p.group(); for (const s of [-1, 1]) for (const [a, b, c, d] of [[1.9, -2.7, 4.6, -4.4], [2.4, -1, 5.2, -1.6], [2.4, 0.8, 5, 2], [1.7, 2.1, 3.2, 4.6]]) { const q = at([[s * 0.4, 1 + b * 0.12], [s * a, b + 0.4], [s * c, d]]); line(p, 0, T.INK, q, 0.34, 0.1); line(p, 1, T.TOWER_M, q, 0.2, 0.05); }
  shape(p, 2, T.TOWER_D, at(chaikin(blob(0, -1.4, 1.5, 1.9, 12, p.rng, 0.05), 1)), 0.1); shape(p, 4, T.TOWER_M, at(chaikin(blob(0, 1.1, 0.9, 1, 10, p.rng, 0.05), 1)), 0.08);
  p.add(6, T.ASH, at(chaikin([[-0.9, -2.4], [-0.2, -2.9], [-0.1, -1.4], [-0.6, -0.8]], 1))); for (const y of [-2.2, -1.6, -1]) line(p, 7, T.BARK, at([[-0.5, y], [0, y + 0.25], [0.5, y]]), 0.1); for (const s of [-1, 1]) line(p, 7, T.INK, at([[s * 0.3, 1.9], [s * 0.45, 2.7]]), 0.16, 0.05);
  p.group(); for (const [x, y, l] of [[-3.4, -2.6, 1.7], [3.2, -3, 1.4]]) { line(p, 0, T.WHITE_D, [[x, y - 4], [x, y - l / 2]], 0.07); shape(p, 1, T.WHITE_D, chaikin(blob(x, y, 0.42, l / 2, 11, p.rng, 0.08), 1), 0.08); for (let i = -2; i < 3; i++) line(p, 3, T.STONE, [[x - 0.36, y + i * 0.28], [x + 0.36, y + i * 0.28 + 0.16]], 0.07); }
  farn(p, -3, 0.5, 1, T.MIRK_M, T.MIRK_D); farn(p, 2.6, 0.6, 1.1, T.MIRK_M, T.MIRK_D);
}
function waldboot(p) {
  hull(p, 0, 0, 5.4, 1, { tone: T.TOWER_M, rim: T.ASH, r: -0.06 }); rope(p, [-2.6, -0.7], [-4.4, -0.7], 0.5, 0.1);
  p.group(); line(p, 0, T.BARK_L, [[-1.2, -0.62], [1.7, -0.95]], 0.12); p.add(1, T.BARK_L, oval(1.9, -0.98, 0.42, 0.14, 9)); snag(p, -4.5, -0.4, 0.5, 0.9);
}
function kahnfass(p) {
  for (const [x, y, h, t] of [[-3, -0.9, 1.5, 0.1], [0.2, 0, 1.7, -0.16], [2.9, -0.9, 1.45, 0.2]]) { p.group(); p.add(0, T.SHADOW, oval(x + 0.1, y + 0.05, h * 0.62, 0.22, 14), HAZE); cask(p, x, y, h, { lie: true, tilt: t }); p.group(); p.add(0, T.WATER, chaikin([[x - h * 0.66, y - h * 0.16], [x - h * 0.2, y - h * 0.08], [x + h * 0.3, y - h * 0.14], [x + h * 0.66, y - h * 0.18], [x + h * 0.6, y + 0.2], [x - h * 0.6, y + 0.2]], 1), fx({ a: 0.75, feather: 0.2 })); line(p, 1, T.FOAM, [[x - h * 0.72, y - h * 0.1], [x - h * 0.2, y + 0.02], [x + h * 0.3, y - 0.06], [x + h * 0.74, y - h * 0.12]], 0.1, 0.03); }
}
function honig(p) {
  p.group(); shape(p, 0, T.BARK_L, [[-3, -1.1], [3, -1.1], [3.4, -0.75], [-3.4, -0.75]], 0.1); for (const x of [-2.6, 2.6]) shape(p, 0, T.BARK, rect(x - 0.24, -0.8, x + 0.24, 0.3), 0.08); line(p, 2, T.HATCH, [[-3.1, -0.95], [3.1, -0.95]], 0.06);
  p.group(); for (const [x, y] of [[-2, -1.05], [-0.9, -1.05], [-1.45, -1.42], [0.2, -1.05]]) { shape(p, 0, T.THATCH_D, chaikin([[x - 0.52, y], [x - 0.5, y - 0.26], [x, y - 0.4], [x + 0.5, y - 0.26], [x + 0.52, y]], 1), 0.07); p.add(2, T.THATCH, chaikin([[x - 0.42, y - 0.2], [x, y - 0.36], [x + 0.2, y - 0.26], [x - 0.1, y - 0.16]], 1)); } // flache, doppelt gebackene Kuchen
  shape(p, 4, T.EARTH, chaikin([[1.3, -1.05], [1.2, -1.6], [1.4, -1.85], [2.1, -1.85], [2.3, -1.6], [2.2, -1.05]], 1), 0.08); p.add(6, T.GOLD_D, oval(1.75, -1.86, 0.34, 0.1, 10)); line(p, 7, T.BARK, [[1.8, -1.85], [2.3, -2.5]], 0.1);
  shape(p, 7, T.WHITE_D, [[-3.1, -1.08], [-2.9, -1.12], [-2.75, -0.4], [-3.15, -0.45]], 0.05); blades(p, 0, 0.3, 3.4, 0.2, 7, 0.5);
}
function bienen(p) {
  p.group(); shape(p, 0, T.BARK, rect(-4.6, -1.2, 4.6, -0.86), 0.1); for (const x of [-3.9, 0, 3.9]) shape(p, 0, T.BARK_D, rect(x - 0.16, -0.9, x + 0.16, 0.2), 0.08);
  for (const x of [-3.3, -1.1, 1.1, 3.3]) { p.group(); const r = 0.86; shape(p, 0, T.THATCH_D, chaikin([[x - r, -1.2], [x - r, -2.1], [x - r * 0.62, -2.9], [x, -3.25], [x + r * 0.62, -2.9], [x + r, -2.1], [x + r, -1.2]], 2), 0.09); p.add(2, T.SHADOW, chaikin([[x + 0.1, -1.2], [x + 0.3, -3], [x + r * 0.7, -2.7], [x + r, -2], [x + r, -1.2]], 1)); for (let i = 1; i < 6; i++) { const y = -1.2 - i * 0.33, w = r * Math.sqrt(1 - (i / 6.4) ** 2.4); line(p, 3, T.THATCH, [[x - w, y], [x, y + 0.1], [x + w * 0.4, y + 0.07]], 0.09, 0.04); } p.add(4, T.BARK_D, oval(x - 0.1, -1.38, 0.2, 0.14, 9)); }
  p.group(); shape(p, 0, T.BARK_L, [[-5.1, -3.9], [5.1, -3.9], [5.6, -3.2], [-5.6, -3.2]], 0.1); for (const x of [-4.8, 4.8]) line(p, 0, T.BARK, [[x, 0.1], [x, -3.3]], 0.2); for (let i = -4; i < 5; i++) line(p, 2, T.HATCH, [[i * 1.08, -3.88], [i * 1.18, -3.22]], 0.06);
  p.group(); for (let i = 0; i < 16; i++) { const x = (p.rng() - 0.5) * 11, y = -0.6 - p.rng() * 4; p.add(0, T.GOLD_D, oval(x, y, 0.13, 0.09, 6)); p.add(1, T.INK, oval(x + 0.06, y, 0.04, 0.09, 5)); } // Beorns Bienen sind auffallend groß
  for (let i = 0; i < 12; i++) { const x = (p.rng() - 0.5) * 10.4, y = 0.5 + p.rng() * 0.8; line(p, 2, T.LEAF_D, [[x, y + 0.2], [x, y - 0.4]], 0.06); p.add(3, i % 3 ? T.WHITE : T.GOLD, oval(x, y - 0.5, 0.15, 0.12, 6)); }
}
// ---------------------------------------------------------------------------------------------- Gebirge
function passhoehle(p) {
  ground(p, 0, 0.2, 9.6, 1.2, T.ROCK_M, true);
  fels(p, [[-7, 0.4], [-6.4, -3.4], [-5.4, -6.4], [-3.6, -8.2], [-1.4, -8.8], [0.8, -7.8], [2.4, -5], [3.6, -2.4], [5, 0.5]], 0.2); // schmaler Überhang
  schlund(p, -1.8, 0.4, 4.4, 5.6); stone(p, -4.9, 0.8, 1.2, 0.8, T.ROCK_M); stone(p, 1.6, 0.9, 1, 0.7, T.ROCK_M); stones(p, 5, 1, 3, 6, 0.6, T.ROCK_M);
  beast(p, "horse", 4.2, 1.6, 0.2, -1, T.BARK, { pack: T.THATCH_D }); const h = human(p, 1.8, 1.8, 0.24, -1, { pose: "walk", hood: T.ROOF_BD, coat: T.BARK, cloak: T.ROOF_BD, stout: 1.3, beard: T.WHITE_D }); rope(p, h.hh, [3, -0.7], 0.3, 0.07);
  human(p, 0, 1.4, 0.23, -1, { hood: T.LEAF_D, coat: T.BARK, cloak: T.LEAF_D, stout: 1.3 }); gleam(p, -1.6, -1, 1, 1.4);
}
/** Steinriese: ein Stück Grat, das sich aufrichtet. Er löst sich nach unten im Berg auf. */
function riese(p, x, y, k, s, wirft) {
  const S = { l: T.ROCK_M, d: p.stone?.d ?? T.ROCK_D, hi: T.ROCK_L }, at = place(x, y, k, s), f = fx({ foot: { y, len: 9 * k } }), g = fx({ a: 0.5, foot: { y, len: 10 * k } }), h = fx({ a: 0.78, foot: { y, len: 10 * k } }), teil = (pts, split) => { const q = at(pts); p.group(); p.add(0, T.INK, q.map(([a, b]) => [a + 0.05, b - 0.12]), g); p.add(1, S.l, q, h); p.add(2, S.d, at(split), h); };
  if (wirft) teil([[2.4, -9], [4.2, -10.4], [4.8, -12.6], [4.3, -14.8], [5.2, -16.4], [6.8, -16.2], [7.2, -14.6], [6.6, -12], [5.9, -9.2], [3.6, -6.4]], [[4.8, -12.6], [5.4, -16], [6.8, -16.2], [7.2, -14.6], [6.6, -12], [5.9, -9.2], [3.6, -6.4], [4.6, -10]]);
  else teil([[2.4, -9.2], [5, -9.8], [7.4, -11.4], [9.4, -11.6], [9.6, -10], [8, -8.8], [5.4, -7], [2.6, -6]], [[3, -8], [6.4, -9], [9.6, -10], [8, -8.8], [5.4, -7], [2.6, -6]]);
  teil([[-6.4, 0], [-5.4, -3.6], [-5.8, -6.2], [-4.6, -9.4], [-2.6, -10.8], [-1.7, -11.2], [-1.9, -12.8], [-1, -14.2], [0.5, -14.6], [1.5, -13.4], [1.4, -11.6], [2.6, -10.8], [4, -9.6], [4.4, -6.8], [3.6, -4.4], [4.8, -2.2], [6.2, 0]], [[0.3, -14.5], [1.5, -13.4], [1.4, -11.6], [2.6, -10.8], [4, -9.6], [4.4, -6.8], [3.6, -4.4], [4.8, -2.2], [6.2, 0], [0.6, 0], [1.4, -4], [0.2, -7], [0.9, -10.4], [0, -12]]);
  for (const q of [[[-4.4, -9], [-3, -9.8], [-2.6, -7.6], [-3.8, -6.4]], [[-5, -5.6], [-3.9, -5.2], [-3.6, -2.4], [-4.8, -2.6]], [[-1.5, -12.9], [-0.8, -13.8], [-0.4, -12.7], [-1.2, -11.8]], [[-1.4, -7.4], [-0.6, -7], [-0.8, -4.2], [-1.6, -4.6]]]) p.add(3, S.hi, at(q), f);
  for (const q of [[[-3.2, -10], [-1.8, -8.4], [-2.2, -6.2], [-1, -3.8]], [[1.9, -10], [2.5, -7.4], [1.8, -5], [2.8, -2.6]], [[-4.8, -6.2], [-3.4, -4.8], [-3.2, -3]], [[-1.7, -11.2], [0, -10.7], [1.4, -11.4]]]) line(p, 4, T.INK, at(q), 0.2 * k, 0.06 * k, f);
}
function steinriesen(p) {
  p.group(); p.add(0, T.SMOKE, chaikin(blob(0, -14, 11, 4, 14, p.rng, 0.2), 2), HAZE); p.add(1, T.SMOKE, chaikin(blob(3, -16.5, 8, 2.6, 12, p.rng, 0.2), 2), HAZE);
  p.card(-6, 0.2, () => riese(p, -6, 0.2, 0.84, 1, true), { fix: true }); p.card(6.4, 0.2, () => riese(p, 6.4, 0.2, 0.74, -1, false), { fix: true }); stones(p, 0, 0.3, 4, 9, 0.8, T.ROCK_M);
  p.group(); shape(p, 0, T.ROCK_M, [[0.6, -14.4], [1.4, -15.6], [2.7, -15.3], [3, -14], [2, -13.2], [0.9, -13.5]], 0.12); p.add(2, T.ROCK_D, [[2, -15.5], [2.7, -15.3], [3, -14], [2, -13.2], [2.2, -14.2]]);
  p.group(); line(p, 0, T.WHITE, [[6.4, -20], [5.5, -18], [6.3, -17.6], [4.9, -15]], 0.24, 0.05); line(p, 0, T.WHITE, [[5.9, -17.7], [7.2, -16.4]], 0.12, 0.03);
  p.group(); for (let i = 0; i < 40; i++) { const x = -11 + p.rng() * 22, y = -14 + p.rng() * 14; line(p, 0, T.WATER_L, [[x, y], [x - 0.6, y + 1.7]], 0.07, 0.02, THIN); }
}
function schneewall(p) { // ein zugewehtes Joch: Schneefeld, Wechte, dahinter die gebahnte Rinne
  p.group(); p.add(0, T.SNOW, chaikin(blob(0, -0.6, 11.4, 4, 22, p.rng, 0.16), 2), fx({ soft: true, a: 0.95 }));
  const wehe = (x0, x1, y, hs) => { p.group(); const n = hs.length, top = hs.map((h, i) => [lerp(x0, x1, i / (n - 1)) + (p.rng() - 0.5) * 0.5, y - h]), f = fx({ foot: { y: y + 0.5, len: 1.3 } });
    p.add(0, T.SNOW_S, chaikin([[x0, y + 0.5], ...top, [x1, y + 0.5]], 2), f); p.add(1, T.SNOW, chaikin([[x0, y + 0.3], ...top.map(([a, b], i) => [a, b + 0.03]), [x1 - 0.4, y - hs[n - 1] * 0.7], ...top.slice(1, -1).reverse().map(([a, b], i) => [a + 0.5, lerp(b, y, 0.42 + (i % 2) * 0.22)]), [x0 + 1, y + 0.2]], 2), f);
    for (let i = 1; i < n - 1; i++) line(p, 2, T.STONE, [[top[i][0] + 0.2, lerp(top[i][1], y, 0.5)], [top[i][0] + 1, lerp(top[i][1], y, 0.8)]], 0.09, 0.02, THIN); };
  stone(p, -8, -2.6, 1.2, 1.1, T.ROCK_M); stone(p, 7.4, -3, 1.6, 1.2, T.ROCK_M); stone(p, 2.6, -3.2, 0.9, 1, T.ROCK_M);
  wehe(-11, 10.8, -1.6, [0.4, 1.6, 2.3, 1.7, 2.6, 3.3, 2.5, 2.9, 2, 2.4, 0.5]); wehe(-9.8, -0.4, 0.2, [0.3, 1.1, 1.7, 1.3, 1.6, 1.1]); wehe(1.4, 10, 0.3, [1.2, 1.9, 1.4, 1.8, 0.9, 0.3]);
  p.group(); p.add(0, T.SNOW_S, chaikin([[-0.3, -3.6], [0.8, -3.7], [1.7, -1.4], [1.5, 0.8], [-0.7, 0.9], [-0.3, -1.4]], 1)); p.add(1, T.STONE, chaikin([[0.9, -3.6], [1.7, -1.4], [1.5, 0.8], [1, 0.8], [1.1, -1.4], [0.6, -3.4]], 1), fx({ a: 0.6 })); for (let i = 0; i < 7; i++) p.add(1, T.ROCK_D, oval((i % 2 ? 0.55 : 0.05) + i * 0.02, -3 + i * 0.52, 0.17, 0.1, 7), fx({ a: 0.6 }));
  human(p, 0.4, -1.6, 0.17, 1, { pose: "bow", coat: T.ROOF_RD, cloak: T.BARK_D, hair: T.BARK_D }); human(p, 0.2, -0.3, 0.17, 1, { pose: "walk", hood: T.MOSS, cloak: T.MOSS, coat: T.BARK }); // Boromir und Aragorn bahnen den Weg
  p.group(); for (let i = 0; i < 26; i++) p.add(0, T.SNOW, oval((p.rng() - 0.5) * 20, -6 + p.rng() * 6, 0.09, 0.09, 6));
}
function grauerStollen(p) {
  ground(p, 0, 0.6, 10, 1.6, T.ROCK_M, true);
  fels(p, [[-11, 0.4], [-9.8, -3.4], [-7.6, -5.8], [-6.4, -9], [-3.6, -10.6], [-1.6, -13], [1.4, -12.6], [3, -10.8], [5.6, -10.2], [7.2, -6.6], [9.4, -4.6], [11, 0.5]], 2.2, { tone: T.STONE, dark: T.ROCK_D, lit: T.STONE_L });
  p.group(); shape(p, 0, T.STONE_L, [[-4.2, 0.4], [-4.2, -5], [-2.6, -7], [2.2, -7], [3.8, -5], [3.8, 0.4]], 0.16); shape(p, 2, T.TOWER_D, [[-2.7, 0.4], [-2.7, -4.3], [-1.6, -5.6], [1.2, -5.6], [2.3, -4.3], [2.3, 0.4]], 0.12); // behauener Zwergenbogen
  for (let i = 0; i < 9; i++) line(p, 4, T.GOLD_D, [[-2.2 + i * 0.48, -6.5], [-1.96 + i * 0.48, -6.1], [-1.72 + i * 0.48, -6.5]], 0.09); line(p, 4, T.HATCH, [[-3.5, 0.3], [-3.5, -4.9]], 0.1); line(p, 4, T.HATCH, [[3.1, 0.3], [3.1, -4.9]], 0.1);
  for (const x of [-1, 0.6]) line(p, 5, T.BARK_L, [[x * 0.6, -0.8], [x * 2.4, 3]], 0.16); for (let i = 0; i < 4; i++) line(p, 4, T.BARK, [[-1 - i * 0.4, -0.2 + i * 0.85], [1 + i * 0.32, -0.2 + i * 0.85]], 0.24); shape(p, 6, T.BARK, [[-0.2, -5.6], [0.5, -5.6], [2.2, 0.2], [1.6, 0.4]], 0.1); // gestürzter Balken
  stones(p, -5.6, 1.4, 3, 8, 0.8); stones(p, 6, 1.5, 3, 7, 0.7); axe(p, 3.4, 2, 1.7, -0.5, 1, T.TOWER_M); targe(p, -3.8, 2.1, 0.8, T.ROOF_BD, 0.5); fichte(p, 9.4, 0.8, 5.6); fichte(p, -9.6, 0.9, 4.8);
}
function gletscherspalte(p) {
  p.group(); p.add(0, T.SNOW, chaikin(blob(0, 0.4, 18, 5, 20, p.rng, 0.14), 2), HAZE);
  const crack = (x0, x1, y, w, seed) => { p.group(); const a = [], b = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(x0, x1, u), yy = y + Math.sin(u * 5 + seed) * 0.8 + (p.rng() - 0.5) * 0.5, t = w * Math.sin(u * Math.PI) ** 0.6; a.push([x, yy - t * 0.45]); b.push([x + (p.rng() - 0.5) * 0.4, yy + t * 0.55]); } p.add(0, T.SNOW_S, [...a.map(([q, r]) => [q, r - 0.28]), ...b.slice().reverse()]); p.add(1, T.WATER, [...a, ...b.slice().reverse()]); p.add(2, T.ROOF_BD, [...a.map(([q, r], i) => [q, lerp(r, b[i][1], 0.34)]), ...b.slice().reverse()]); p.add(3, T.TOWER_D, [...a.slice(2, 11).map(([q, r], i) => [q, lerp(r, b[i + 2][1], 0.66)]), ...b.slice(2, 11).reverse()]); a.forEach(([q, r], i) => { if (i && i < 12) line(p, 4, T.WATER_L, [[q, r + 0.05], [q + 0.1, lerp(r, b[i][1], 0.5)]], 0.12, 0.03); }); line(p, 5, T.WHITE, b.map(([q, r]) => [q, r + 0.08]), 0.16); };
  crack(-17, 15, 0.6, 3.6, 0.4); crack(-10, 6, -2.8, 1.3, 2); crack(2, 18, 3.6, 1.5, 3.4);
  p.group(); for (const [x, y] of [[-6, 4.2], [8, -2.6], [-13, -1.6]]) { shape(p, 0, T.SNOW, [[x - 1, y], [x - 0.6, y - 1.3], [x + 0.2, y - 1.7], [x + 1, y - 0.6], [x + 1.1, y + 0.1]], 0.08); p.add(2, T.SNOW_S, [[x + 0.2, y - 1.7], [x + 1, y - 0.6], [x + 1.1, y + 0.1], [x + 0.2, y]]); }
}
function gundabadSpur(p) {
  p.group(); p.add(0, T.SNOW, chaikin(blob(0, 0, 11, 3, 18, p.rng, 0.2), 2), HAZE);
  const paw = (x, y, k) => { const o = fx({ a: 0.7 }); p.add(1, T.ROCK_D, chaikin([[x - 0.42 * k, y + 0.2 * k], [x - 0.3 * k, y - 0.12 * k], [x + 0.1 * k, y - 0.16 * k], [x + 0.3 * k, y + 0.14 * k], [x, y + 0.26 * k]], 1), o); for (const [a, b] of [[-0.4, -0.3], [-0.12, -0.46], [0.2, -0.44], [0.44, -0.2]]) { p.add(1, T.ROCK_D, oval(x + a * k, y + b * k, 0.12 * k, 0.09 * k, 6), o); line(p, 2, T.ROCK_D, [[x + a * 1.15 * k, y + (b - 0.1) * k], [x + a * 1.4 * k, y + (b - 0.26) * k]], 0.07 * k, 0.02); } };
  for (let i = 0; i < 9; i++) paw(-9 + i * 2.1 + (i % 2) * 0.5, 1.5 - i * 0.38 + (i % 2 ? 0.7 : 0), 1.1); // schwere Wargfährte
  p.group(); for (let i = 0; i < 10; i++) { const x = -8.6 + i * 1.9, y = 2.6 - i * 0.36 + (i % 2) * 0.5; p.add(0, T.ROCK_D, chaikin([[x - 0.34, y + 0.1], [x - 0.3, y - 0.12], [x + 0.2, y - 0.16], [x + 0.4, y], [x + 0.2, y + 0.12]], 1), fx({ a: 0.6 })); } // Eisenschuhe daneben
  const at = place(3.6, -1.5, 0.34, 1, 0.06); shade(p, 3.6, -1.4, 3, 0.4); p.group(); shape(p, 0, T.WHITE_D, at(limb([[-7, -1.6, 0.7], [-2, -2.6, 0.9], [4, -1.8, 0.7]])), 0.08); for (let i = 0; i < 6; i++) line(p, 2, T.WHITE_D, at([[-5 + i * 1.4, -2.2], [-5.4 + i * 1.4, -4.6], [-4.2 + i * 1.4, -6]]), 0.16, 0.05); skull(p, 6, -1.5, 1.6, 1); // gerissenes Bergschaf
  line(p, 3, T.WHITE_D, chaikin([[6.1, -2.7], [5.1, -3.2], [4.7, -2.4], [5.3, -2]], 1, false), 0.3, 0.1); wing(p, -4, -6.4, 0.5); wing(p, -1.4, -7.4, 0.42, 0.2); stone(p, -7.8, -1, 0.9); stone(p, 9.4, 0.5, 0.7);
}
function westtorBruch(p) { // zerschlagene Torflügel, gestürzte Stechpalmen und Blöcke versperren den Eingang
  ground(p, 0, 0.2, 7, 1.2, T.ROCK_D, true); stones(p, 0.6, -1.2, 5, 12, 1.1, T.ROCK_M); stone(p, -2.8, -0.6, 1.6, 1, T.ROCK_M); stone(p, 3, -0.8, 1.9, 1.05, T.ROCK_M);
  const slab = (q, tone, e = 0.3) => { p.group(); shape(p, 0, T.ROCK_D, q.map(([a, b]) => [a + 0.05, b + e]), 0.1); shape(p, 2, tone, q, 0.1); };
  slab([[-3.4, 0.2], [-2.5, -3.6], [-1.2, -4], [-0.9, -2.9], [-0.2, -2.6], [-0.7, 0.3]], T.STONE); for (const q of [chaikin([[-2.7, -1.2], [-2.3, -2.7], [-1.5, -3.2]], 1, false), [[-1.9, 0], [-1.5, -1.9]], chaikin([[-1.6, -2.2], [-1.1, -1.9], [-1.1, -1.2]], 1, false)]) line(p, 4, T.GHOST, q, 0.11, 0.05);
  slab([[0.4, 0.8], [1.5, -0.5], [3.3, -0.4], [3, 0.1], [4.2, 0.2], [3.6, 1]], T.STONE_L); line(p, 4, T.GHOST, chaikin([[1.4, 0.5], [2, -0.1], [2.8, -0.1]], 1, false), 0.11, 0.05);
  p.group(); for (const [a, b, c] of [[[-6.6, 0.6], [-1.4, 1.2], T.BARK], [[6.8, 0.5], [1.4, 1.5], T.BARK]]) { shape(p, 0, c, limb([[...a, 0.8], [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) - 0.2, 0.55], [...b, 0.2]]), 0.1); const s = Math.sign(a[0]); for (const [u, v] of [[0.9, -1.1], [1.2, -0.2], [0.7, 0.7]]) line(p, 1, T.BARK_D, [a, [a[0] + s * u, a[1] + v]], 0.2, 0.05); krone(p, [[lerp(a[0], b[0], 0.72), lerp(a[1], b[1], 0.72) - 0.3, 1, 0.55], [b[0], b[1], 0.9, 0.5]], LAUB.wald); }
  stones(p, 0, 1.2, 1.6, 4, 0.5, T.ROCK_M);
}
export const TEIL_A = {
  "rhovanion-weisser-hirsch": weisserHirsch, "rhovanion-schwertel": schwertel, "rhovanion-cerin-amroth": cerinAmroth, "rhovanion-rhosgobel": rhosgobel, "rhovanion-furtwache": furtwache, "rhovanion-spinne": spinne, "rhovanion-waldboot": waldboot, "rhovanion-fass": kahnfass,
  "rhovanion-honigkuchen": honig, "rhovanion-biene": bienen, "rhovanion-passhoehle": passhoehle, "rhovanion-steinriesen": steinriesen, "rhovanion-schneewall": schneewall, "rhovanion-grauer-stollen": grauerStollen, "landschaft-forodwaith-gletscherspalte": gletscherspalte, "rhovanion-gundabad-spur": gundabadSpur, "rhovanion-westtor-bruch": westtorBruch,
};
