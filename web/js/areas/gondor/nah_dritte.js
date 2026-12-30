/** Dritte Runde: ältere Motive neu gezeichnet und Entdeckungen im Flachland, an Flüssen, Wegen, Wäldern und Küsten. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, shape, smoke } from "../../hires_kit.js";
import { cart, folk, steed, sub } from "./figures.js";
import { arrow, basket, bedroll, boulder, bow, coil, dryWall, ferns, fire, grass, helm, herb, pack, quiver, r, rail, rod, sack, saddle, shadow, shield, spears, worn } from "./nah_bausteine.js";
import { filtered } from "./nah_korrekturen.js";
import { ent, deathDown, fordMound } from "./draw_rohan.js";
import { shadowHost } from "./draw_coast.js";

const DIM = fx({ a: 0.5, soft: true }), WET = fx({ a: 0.8, feather: 0.25 });
const DRY = [T.THATCH_D, T.MOSS, T.HILL_D], GREEN = [T.MOSS, T.LEAF_D, T.HILL_D];

/** Durchhängendes oder liegendes Seil mit aufgefasertem Ende. */
function cord(p, l, pts, w = 0.2, frayed = false) {
  const c = chaikin(pts, 2, false); rod(p, l, T.THATCH, c, w, w, 0.1);
  if (frayed) { const [x, y] = c[c.length - 1], [a, b] = c[c.length - 3], d = Math.atan2(y - b, x - a); for (const s of [-0.6, -0.2, 0.2, 0.6]) line(p, l + 1, T.THATCH_D, [[x, y], [x + Math.cos(d + s) * 0.45, y + Math.sin(d + s) * 0.35]], 0.07, 0.03); }
}
/** Weißes Pferd im Lauf, wie auf den Bannern der Mark. */
function whiteHorse(p, l, x, y, k) {
  const q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
  p.add(l, T.WHITE, q(chaikin([[-1.1, -0.5], [-0.9, -0.95], [-0.2, -0.8], [0.4, -1], [0.85, -1.65], [1.45, -1.35], [1.35, -1.12], [1, -1.15], [0.75, -0.4], [0.1, -0.35], [-0.6, -0.3]], 1)));
  for (const [a, b, c, d] of [[-0.9, -0.5, -1.4, 0.2], [-0.7, -0.4, -0.75, 0.35], [0.5, -0.45, 0.85, 0.15], [0.65, -0.5, 1.4, -0.1], [-1, -0.8, -1.7, -0.7]]) line(p, l, T.WHITE, q([[a, b], [c, d]]), 0.26 * k, 0.12 * k);
}

// ---------------------------------------------------------------------------------------------- Neu gezeichnet
/** Olifant: Säulenbeine mit Knien, faltige Haut, Kriegsturm aus Stangen und Flechtwerk, das Fußvolk zieht nebenher. */
function mumak(p) {
  worn(p, 1, 0.6, 12, 1.6, T.EARTH, 6); p.group(); p.add(0, T.SHADOW, oval(2.4, 0.5, 10.4, 1.5));
  const leg = (x, top, tone, dark, s) => {
    p.group(); shape(p, 0, tone, chaikin([[x - 1.9, top], [x - 1.45, top * 0.62], [x - 1.5 + s, top * 0.42], [x - 1.1 + s, top * 0.2], [x - 1.5, -0.5], [x - 1.4, 0.2], [x + 1.4, 0.2], [x + 1.45, -0.5], [x + 1 + s, top * 0.24], [x + 1.3 + s, top * 0.45], [x + 1.6, top * 0.65], [x + 1.8, top]], 1), 0.2);
    p.add(2, dark, chaikin([[x + 0.5, top * 0.9], [x + 0.35 + s, top * 0.4], [x + 0.5, 0.15], [x + 1.4, 0.2], [x + 1.45, -0.5], [x + 1 + s, top * 0.24], [x + 1.3 + s, top * 0.45], [x + 1.7, top * 0.9]], 1));
    for (const f of [0.36, 0.42, 0.5]) line(p, 3, T.INK, [[x - 1.1 + s, top * f], [x + s * 0.6, top * (f - 0.025)], [x + 0.8 + s, top * f]], 0.09, 0.04);
    for (const a of [-0.9, -0.2, 0.5]) p.add(4, T.STONE_L, oval(x + a, -0.05, 0.26, 0.24, 8));
  };
  p.card(0, 0.2, () => { // das Tier samt Turm ist ein Stück und dreht sich als Ganzes
  leg(-2.4, -8.6, T.ROCK_D, T.TOWER_M, 0.3); leg(7.6, -8.2, T.ROCK_D, T.TOWER_M, -0.35);
  p.group(); line(p, 0, T.INK, chaikin([[9.8, -13], [11, -10.4], [10.6, -6.6]], 2, false), 0.52, 0.2); line(p, 1, T.ROCK_D, chaikin([[9.8, -13], [11, -10.4], [10.6, -6.6]], 2, false), 0.36, 0.1); for (const a of [-0.3, 0, 0.3]) line(p, 0, T.INK, [[10.6, -6.8], [10.6 + a, -5.6]], 0.09, 0.03);
  const body = chaikin([[-6.4, -9.4], [-6.6, -12.8], [-4.8, -15.4], [-1.2, -16.4], [2.6, -15.7], [6, -15.9], [9, -14.2], [10.2, -11.2], [9.9, -8.2], [8, -6.8], [4.4, -6], [0.4, -5.6], [-3.6, -6.4]], 2);
  p.group(); shape(p, 0, T.ROCK_M, body, 0.24);
  p.add(2, T.ROCK_D, chaikin([[-5.4, -8.2], [-1, -7.8], [4, -8.2], [7.6, -9.6], [9.4, -12.6], [10.2, -11.2], [9.9, -8.2], [8, -6.8], [4.4, -6], [0.4, -5.6], [-3.6, -6.4]], 2)); p.add(2, T.STONE, chaikin([[-5.6, -13], [-4.4, -14.8], [-1.2, -15.9], [-2.6, -14.4], [-4.6, -12.6]], 1), DIM);
  for (const pts of [[[6.4, -13.6], [5.6, -10.8], [6.2, -8]], [[7.6, -12.8], [7, -10.4], [7.6, -8.4]], [[-3.4, -9.8], [-3.8, -8.2], [-3.2, -6.8]], [[1.4, -8.8], [1, -7.4], [1.4, -6.2]], [[3.4, -9], [3.2, -7.4], [3.8, -6.4]]]) line(p, 3, T.INK, chaikin(pts, 1, false), 0.12, 0.03);
  leg(-4.6, -9, T.ROCK_M, T.ROCK_D, 0.25); leg(5, -8.4, T.ROCK_M, T.ROCK_D, -0.3);
  p.group(); // Decke und Turm liegen vor dem Kopf in der Zeichenfolge, das Ohr deckt den Rand
  shape(p, 0, T.ROOF_RD, chaikin([[-3, -15.4], [5.4, -15.4], [6, -11.6], [5.4, -9.4], [-2.2, -9.2], [-3.2, -12]], 1), 0.16); p.add(2, T.ROOF_R, chaikin([[-2.8, -15.2], [2.4, -15.3], [2.6, -9.6], [-2.1, -9.5], [-3, -12]], 1));
  line(p, 3, T.GOLD_D, [[-2.8, -10.5], [1.6, -10.3], [5.6, -10.7]], 0.3); line(p, 3, T.GOLD, [[-2.9, -11.2], [1.6, -11], [5.7, -11.4]], 0.12); for (let i = 0; i < 12; i++) line(p, 1, T.GOLD_D, [[-2 + i * 0.64, -9.4], [-2 + i * 0.64, -8.7]], 0.14, 0.05);
  for (const a of [-0.8, 1.6, 4]) { shape(p, 3, T.GOLD_D, oval(a, -12.7, 0.6, 0.6, 12), 0.08); p.add(5, T.INK, oval(a, -12.7, 0.26, 0.26, 8)); }
  for (const x of [-1.6, 4]) line(p, 4, T.BARK_D, [[x, -16], [x + (x < 0 ? -0.4 : 0.4), -6.2]], 0.24); // Bauchgurte
  p.group(); for (const [x, t] of [[-2, -0.3], [0.9, 0], [3.9, 0.3]]) rod(p, 0, T.BARK, [[x, -15.6], [x + t, -21.6]], 0.3, 0.24);
  shape(p, 2, T.THATCH_D, [[-2.4, -15.5], [-2.7, -18.4], [4.6, -18.4], [4.3, -15.5]], 0.14); for (let i = 0; i < 5; i++) line(p, 4, i % 2 ? T.BARK : T.THATCH, [[-2.4, -15.9 - i * 0.55], [4.4, -15.9 - i * 0.55]], 0.16); for (let i = 0; i < 9; i++) line(p, 4, T.BARK_D, [[-2.2 + i * 0.78, -15.6], [-2.4 + i * 0.82, -18.3]], 0.1);
  p.group(); shape(p, 0, T.ROOF_R, chaikin([[-3.4, -21], [-1.4, -21.8], [0.9, -23.2], [3.4, -21.8], [5.4, -21], [4.6, -20.4], [2.6, -20.9], [0.9, -20.4], [-0.8, -20.9], [-2.6, -20.4]], 1), 0.14); p.add(2, T.ROOF_RD, chaikin([[1.2, -23], [3.4, -21.8], [5.4, -21], [4.6, -20.4], [2.6, -20.9], [1.4, -20.6]], 1)); line(p, 3, T.GOLD, [[0.9, -23.2], [0.9, -24.6]], 0.16, 0.06);
  for (const x of [-1.2, 1.1, 3.1]) folk(p, x, -16.6, 0.62, T.ROOF_RD, { spear: 4.8, hood: x > 0 && x < 2 ? T.GOLD_D : T.TOWER_M, skin: T.BARK_L });
  p.group(); // Kopf mit Rüssel, gesenkt im Schritt
  const trunk = chaikin([[-9.8, -11], [-11.4, -8.6], [-11.6, -5.6], [-10.6, -3], [-11, -1.4], [-12.4, -1.2]], 2, false);
  line(p, 0, T.INK, trunk, 2.3, 0.8); line(p, 1, T.ROCK_M, trunk, 1.9, 0.5); line(p, 2, T.ROCK_D, trunk.map(([a, b]) => [a + 0.45, b + 0.1]), 0.7, 0.2); for (let i = 3; i < trunk.length - 3; i += 2) line(p, 3, T.INK, [[trunk[i][0] - 0.65, trunk[i][1]], [trunk[i][0] + 0.55, trunk[i][1] + 0.2]], 0.08, 0.04);
  shape(p, 4, T.ROCK_M, chaikin([[-4.4, -13.4], [-6.2, -15.8], [-8.4, -16], [-10.2, -14], [-11, -11.4], [-10.4, -9.4], [-8.8, -8.6], [-7, -7.6], [-5, -8.8]], 2), 0.2); p.add(6, T.ROCK_D, chaikin([[-9.8, -9.6], [-7.6, -10.4], [-5, -10], [-5, -8.8], [-7, -7.6], [-8.8, -8.6]], 1));
  line(p, 7, T.INK, chaikin([[-9.3, -12.3], [-8.9, -12.6], [-8.4, -12.3]], 1, false), 0.2, 0.08); line(p, 7, T.HATCH, chaikin([[-9.6, -11.8], [-8.9, -11.6], [-8.2, -11.9]], 1, false), 0.1, 0.04); line(p, 7, T.ROOF_R, [[-9.6, -14.4], [-7, -14], [-5, -14.6]], 0.36); line(p, 7, T.GOLD, [[-9.6, -14], [-7, -13.6], [-5.2, -14.1]], 0.12);
  p.group(); shape(p, 0, T.ROCK_D, chaikin([[-6.6, -14.6], [-4, -14.8], [-2.4, -12.6], [-2.4, -9.6], [-3.6, -7.4], [-4.8, -8.4], [-6, -10.4], [-6.8, -12.6]], 2), 0.18); p.add(2, T.ROCK_M, chaikin([[-6.2, -14.2], [-4.2, -14.3], [-3.2, -12.4], [-3.6, -9.8], [-4.8, -10.2], [-6.2, -12.4]], 1)); for (const pts of [[[-5.4, -13.4], [-4.2, -11.4], [-3.8, -8.4]], [[-4.6, -13.8], [-3.2, -11.8], [-3, -9.6]]]) line(p, 3, T.HATCH, chaikin(pts, 1, false), 0.1, 0.03);
  p.group(); for (const [d, l] of [[1.2, 0], [0, 3]]) { const c = chaikin([[-8.8 + d, -9.2], [-10.4 + d, -6.2], [-13 + d, -5.2], [-15.2 + d, -6.6], [-15.8 + d, -9]], 2, false); line(p, l, T.INK, c, 1, 0.2); line(p, l + 1, d ? T.WHITE_D : T.WHITE, c, 0.78, 0.08); } line(p, 6, T.GOLD, [[-10.1, -7.4], [-9.4, -6.8]], 0.34);
  }, { slim: 0.6 });
  [[-10.6, 2.2, 0], [-6.8, 1.6, 1], [-1.6, 2.4, 0], [1.8, 1.7, 1], [9.8, 1.9, 0], [12.8, 1.4, 1]].forEach(([x, y, k]) => { shadow(p, x, y, 0.7); folk(p, x, y, 0.62, k ? T.ROOF_RD : T.GOLD_D, { spear: 5.2, hood: k ? T.TOWER_M : T.ROOF_R, shield: k ? undefined : T.GOLD_D, skin: T.BARK_L }); });
  grass(p, 1, 2.4, 14, 0.7, 40, 0.8, GREEN);
}

/** Faramirs Männer im Farn: einer steht am Stamm, einer kniet mit dem Pfeil auf der Sehne, vom dritten sieht man nur die Kapuze. */
function hiddenRangers(p) {
  worn(p, 0, 0.4, 7, 1.2, T.EARTH, 6);
  p.group(); shape(p, 0, T.BARK, chaikin([[-6.4, 0.2], [-5.4, -0.6], [-5.1, -3.4], [-5.3, -6.8], [-3.7, -6.6], [-3.6, -3.4], [-3.3, -0.8], [-2.2, 0.2], [-4.2, 0.4]], 1), 0.13); p.add(2, T.BARK_D, chaikin([[-4.3, 0.2], [-4.2, -6.6], [-3.7, -6.6], [-3.6, -3.4], [-3.3, -0.8], [-2.2, 0.2]], 1)); for (const x of [-5, -4.6]) line(p, 3, T.INK, [[x, -5.8], [x + 0.1, -3.6], [x - 0.1, -1]], 0.09, 0.03);
shape(p, 4, T.THATCH_D, [[-5.3, -6.6], [-5, -7.9], [-4.6, -7.1], [-4.2, -8.6], [-3.8, -7.2], [-3.6, -6.5], [-4.4, -6.2]], 0.1); // oben abgebrochen
  for (let i = 0; i < 26; i++) p.add(6, i % 3 ? T.LEAF_D : T.LEAF_M, blob(-4.9 + Math.sin(i * 0.5) * 0.7 + r(p, -0.3, 0.3), -0.4 - i * 0.24, 0.34, 0.24, 7, p.rng, 0.3)); // Efeu
  boulder(p, 3.9, 0, 3.4, 1.9, undefined, 1);
  shadow(p, -2, 0.1, 0.9); folk(p, -2, 0, 1.08, T.LEAF_D, { hood: T.MOSS }); bow(p, -2.9, 0, 1.15); p.group(); line(p, 0, T.LEAF_L, [[-2.25, -3.5], [-1.75, -3.45]], 0.14); // Tuch vor dem Gesicht
  const k = sub(p, 1.1, 0.3, 1.05).group(); // der Kniende
  rod(k, 0, T.BARK_D, [[-0.3, -1.3], [0.7, -1.2], [0.75, 0]], 0.26, 0.2, 0.08); rod(k, 0, T.BARK_D, [[-0.3, -1.2], [-0.5, -0.1], [-1.3, 0]], 0.26, 0.2, 0.08);
  shape(k, 2, T.MOSS, chaikin([[-0.5, -3], [0.3, -3.05], [0.5, -2], [0.45, -0.9], [-0.6, -0.4], [-1.2, -0.3], [-0.7, -1.6]], 1), 0.1); k.add(4, T.LEAF_D, chaikin([[0, -3], [0.3, -3.05], [0.5, -2], [0.45, -0.9], [0, -0.7]], 1));
  shape(k, 5, T.SAND, oval(0.02, -3.4, 0.3, 0.34, 10), 0.08); shape(k, 6, T.LEAF_D, chaikin([[-0.5, -2.95], [-0.42, -3.65], [0.05, -4], [0.4, -3.75], [0.1, -3.6], [-0.05, -3]], 1), 0.09);
  rod(k, 7, T.MOSS, [[-0.1, -2.7], [0.7, -2.55], [1.35, -2.6]], 0.24, 0.17, 0.07); const b = sub(p, 2.6, -1, 0.95, -1); bow(b, 0, 0, 1); arrow(p.group() ?? p, 0, [0.9, -2.6], [3.5, -2.72]);
  folk(p, 5.6, 1.2, 0.98, T.LEAF_D, { hood: T.MOSS, sit: true }); quiver(p, -0.6, 0.5, 0.6);
  for (const [x, y, s, n] of [[-6.4, 0.9, 1, 6], [-0.4, 1.3, 0.8, 5], [2.7, 1.3, 0.95, 6], [5.5, 1.7, 1.05, 7], [7.4, 0.8, 0.8, 5]]) ferns(p, x, y, s, n);
  grass(p, 0, 1.4, 7.4, 0.5, 30, 0.8, GREEN);
}

/** Am Weg vor dem Tor: der Halbling in Schwarz und Silber und der Junge auf dem Mäuerchen, daneben Leute mit Zweigen. */
function roadsideWatch(p) {
  worn(p, 0.6, 1, 7, 0.8, T.SAND_D, 6); shadow(p, -1.2, 0.1, 4.4);
  dryWall(p, [[-5.6, 0], [-2, -0.2], [2.6, 0]], 1.7);
  p.group(); for (let i = 0; i < 6; i++) shape(p, i % 2 ? 2 : 0, T.STONE_L, [[-5.6 + i * 1.38, -1.55], [-5.5 + i * 1.38, -1.95], [-4.3 + i * 1.38, -1.98], [-4.25 + i * 1.38, -1.55]], 0.09);
  folk(p, -2.4, -1.75, 0.76, T.TOWER_D, { sit: true, helm: T.STONE_L, hair: T.THATCH_D }); p.group(); for (const [x, y] of [[-2.62, -3], [-2.42, -3.35], [-2.2, -3]]) p.add(0, T.WHITE, oval(x, y, 0.08, 0.1, 6)); line(p, 0, T.WHITE, [[-2.42, -3.2], [-2.42, -2.7]], 0.08); // Baum und Sterne auf dem Rock
  folk(p, -0.6, -1.75, 0.84, T.LEAF_M, { sit: true, hair: T.BARK_D, lean: -1 }); basket(p, 1, -1.75, 0.55, T.ROOF_R);
  for (const [x, y, k, t, h] of [[4.4, 0.4, 1, T.ROOF_BD, T.WHITE_D], [5.8, 0.1, 0.95, T.BARK_L, undefined], [6.7, 0.8, 0.62, T.ROOF_R, undefined], [-6.6, 0.5, 0.98, T.THATCH_D, T.BARK]]) { shadow(p, x, y, 0.7); folk(p, x, y, k, t, { hood: h, hair: h === undefined ? T.BARK_D : undefined }); }
  for (const [x, y] of [[4.9, -2.4], [-6.1, -2.4]]) { p.group(); line(p, 0, T.BARK, [[x, y + 0.6], [x + 0.35, y - 1.3]], 0.1, 0.05); for (let i = 0; i < 7; i++) p.add(1, i % 2 ? T.LEAF_M : T.LEAF_L, oval(x + 0.05 + i * 0.05 + (i % 2 ? 0.2 : -0.2), y - i * 0.2, 0.2, 0.09, 7)); }
  p.group(); for (let i = 0; i < 14; i++) p.add(0, [T.WHITE, T.GOLD, T.ROOF_R][i % 3], oval(r(p, -5, 6), r(p, 1, 1.7), 0.1, 0.07, 6)); // gestreute Blumen
  grass(p, -1.6, 0.4, 4.6, 0.2, 20, 0.6, GREEN);
}

/** Durchschnittene Stricke, Krumen von Lembas auf einem Mallornblatt, Spuren kleiner bloßer Füße. */
function cutRopes(p) {
  worn(p, 0, 0.3, 5, 1.2, T.EARTH, 6); p.group();
  cord(p, 0, [[-4, -0.3], [-3.2, -1], [-2.3, -0.5], [-2.8, 0.3], [-3.6, 0.1], [-3.2, -0.5], [-1.8, -0.1]], 0.2, true); cord(p, 3, [[-1.1, 0], [-0.4, 0.5], [0.4, 0.2]], 0.2, true);
  cord(p, 0, [[3.8, 1], [2.9, 1.5], [2.1, 1.1], [2.7, 0.6], [3.3, 1], [2.5, 1.7], [1.5, 1.6]], 0.2, true);
  p.group(); const leaf = chaikin([[0.3, -0.6], [1, -1.5], [2.3, -1.9], [3.6, -1.5], [2.9, -0.7], [1.6, -0.3]], 2); shape(p, 0, T.GOLD, leaf, 0.1); p.add(2, T.GOLD_D, chaikin([[0.3, -0.6], [3.6, -1.5], [2.9, -0.7], [1.6, -0.3]], 1)); line(p, 3, T.STONE_L, [[-0.1, -0.45], [1.8, -1.1], [3.5, -1.5]], 0.1, 0.04);
  p.group(); shape(p, 0, T.THATCH, [[1.3, -1], [1.9, -1.5], [2.5, -1.2], [2, -0.8]], 0.08); for (let i = 0; i < 9; i++) p.add(1, i % 2 ? T.SAND : T.THATCH, oval(r(p, 0.8, 3.4), r(p, -1.2, -0.1), 0.1, 0.07, 6));
  p.group(); shape(p, 0, T.STONE, [[-0.6, 1.8], [1.2, 1.55], [1.75, 1.68], [1.1, 1.85], [-0.6, 2.02]], 0.08); rod(p, 2, T.BARK_D, [[-1.5, 2], [-0.6, 1.92]], 0.2); // Orkmesser
  p.group(); for (let i = 0; i < 9; i++) { const x = -2 - i * 0.62, y = -1.2 - i * 0.24 + (i % 2) * 0.42; p.add(0, T.BARK, chaikin([[x + 0.3, y - 0.1], [x - 0.24, y - 0.17], [x - 0.28, y + 0.1], [x + 0.28, y + 0.1]], 1), WET); for (const d of [-0.12, 0, 0.11]) p.add(0, T.BARK, oval(x - 0.4, y + d - 0.03, 0.06, 0.05, 5), WET); }
  p.group(); for (let i = 0; i < 12; i++) p.add(0, [T.LEAF_Y, T.BARK_L, T.THATCH_D][i % 3], blob(r(p, -5.4, 5.4), r(p, -0.6, 2.2), 0.24, 0.12, 7, p.rng, 0.3));
  grass(p, 0, 1.6, 5.6, 0.7, 28, 0.75, GREEN);
}

/** Der gestaute Isen: Felsblöcke und ganze Stämme, dahinter steht das Wasser im Gras, ein Rinnsal sucht sich den Weg. */
function dam(p) {
  p.group(); const lake = [[-11, -3.6], [-10.6, -5.4], [-8.2, -5.9], [-8.6, -7.6], [-5.4, -7.8], [-2.6, -9.2], [-0.4, -11.6], [1.6, -11.8], [2.2, -9.6], [5.6, -8.8], [6.2, -7.2], [9.8, -6.2], [9.4, -3], [4, -1.8], [-3, -1.6], [-8.6, -2.6]];
  p.add(0, T.EARTH, chaikin(lake, 2).map(([a, b]) => [a * 1.05, -5.4 + (b + 5.4) * 1.1]), DIM); p.add(1, T.WATER, chaikin(lake, 2), fx({ a: 0.92, feather: 0.7 })); p.add(3, T.WATER, chaikin([[-8, -3.4], [-3, -4.6], [4, -4.6], [8.6, -3.8], [4, -2], [-3, -1.8]], 2), DIM);
  for (const [x, y, w] of [[-6, -6, 2], [0.6, -7.8, 2.6], [5, -6.4, 1.8], [-1.6, -5, 1.6]]) line(p, 4, T.WATER_L, chaikin([[x - w / 2, y], [x, y - 0.12], [x + w / 2, y + 0.04]], 1, false), 0.16, 0.04);
  p.group(); for (const [x, y] of [[-8.4, -5.8], [-7.2, -7], [6.8, -7]]) { line(p, 0, T.BARK_D, [[x, y], [x + 0.2, y - 2.2]], 0.3, 0.12); line(p, 0, T.BARK_D, [[x + 0.1, y - 1.1], [x + 0.9, y - 1.9]], 0.16, 0.05); line(p, 0, T.WATER_L, [[x - 0.5, y + 0.05], [x + 0.6, y + 0.05]], 0.12, 0.04); } // ertrunkene Büsche
  for (const [x, y, len, a, w] of [[-10.6, -1.6, 8.4, 0.05, 0.95], [-1, -1.9, 9.6, -0.09, 0.85]]) { p.group(); const e = [x + Math.cos(a) * len, y + Math.sin(a) * len]; rod(p, 0, T.BARK, [[x, y], e], w, w * 0.7, 0.2); line(p, 2, T.BARK_L, [[x, y - w * 0.24], [e[0], e[1] - w * 0.16]], w * 0.22, 0.08); for (let i = 0; i < 5; i++) line(p, 0, T.BARK_D, [[x, y], [x - r(p, 0.7, 1.4), y + r(p, -1, 0.8)]], 0.2, 0.05); }
  for (const [x, y, w, h] of [[-8.6, 0.6, 3.2, 2.1], [-5.8, 0.2, 2.6, 2.6], [-3.2, 0.9, 3.4, 2.2], [0.2, 0.3, 2.8, 2.9], [3, 0.9, 3.2, 2], [5.8, 0.4, 2.8, 2.4], [7.8, 0.8, 2, 1.4], [-1.4, -1, 2, 1.6], [4.4, -1, 2.2, 1.7]].sort((a, b) => a[1] - b[1])) boulder(p, x, y, w, h, undefined, p.rng() < 0.3);
  p.group(); p.add(0, T.WATER, chaikin([[-1.9, 0.2], [-1.5, 0.2], [-1.4, 1.6], [-0.4, 3], [-0.9, 4.6], [-1.7, 4.6], [-1.3, 3.1], [-2.1, 1.7]], 2)); line(p, 1, T.FOAM, [[-1.7, 0.3], [-1.7, 1.5], [-0.9, 3]], 0.16, 0.04);
  ent(p, 9.6, 3.4, 0.62, true); ent(p, 13, 2.2, 0.55); for (const [x, y] of [[-5, 2.4], [2.4, 2.6], [-8, 2.2]]) boulder(p, x, y, 0.9, 0.5);
  grass(p, -2, 3, 9, 0.9, 40, 0.9, GREEN); grass(p, 0, -9.4, 7, 0.5, 18, 0.8, GREEN);
}

const mound = (p) => { filtered(p, fordMound, (t) => (t === T.WHITE ? false : undefined)); p.group(); whiteHorse(p, 5, 2.2, -8.9, 0.85); };
const down = (p) => filtered(p, deathDown, (t) => (t === T.WHITE ? false : undefined)); // Schilde ohne aufgemaltes Zeichen
const host = (p) => { filtered(p, shadowHost, (t) => (t === T.TOWER_M || t === T.ASH ? false : undefined)); grass(p, 0, 2.6, 10, 0.8, 24, 0.7, GREEN); }; // den Stein zeichnet der Ort

export const REDRAW = {
  "gondor-mumak": { draw: mumak, up: 25, down: 4, half: 17 },
  "gondor-waldlaeufer": { draw: hiddenRangers, scale: 0.6, up: 8.8, down: 2.6, half: 9.8 },
  "gondor-wache-bergil": {
    draw: roadsideWatch, x: 4126, y: 1867, days: [169, 171], scale: 0.42, up: 5.6, down: 2, half: 7.8, stage: 5,
    name_de: "Zwei am Straßenrand", name_en: "Two by the Roadside",
    text_de: "Ein Hobbit in Schwarz und Silber und der zehnjährige Sohn eines Wächters warten vor der Stadt. Die Hauptleute der Außenlande ziehen ein, mit weniger Männern, als alle gehofft hatten.",
    text_en: "A hobbit in black and silver and a guardsman's ten-year-old son wait outside the City. The captains of the Outlands are marching in, with fewer men than all had hoped.",
  },
  "gondor-fesseln": { draw: cutRopes, scale: 0.42, stage: 5, up: 3, down: 2.6, half: 7.6 },
  "gondor-staudamm": { draw: dam, scale: 0.7, up: 15, down: 5, half: 16 },
  "gondor-furten-grab": { draw: mound }, "gondor-totenhuegel": { draw: down },
  "gondor-erech-schatten": { draw: host, x: 3664, y: 1801, scale: 0.6 },
  "gondor-horn": { scale: 0.4, stage: 5 },
  "gondor-botenreiter": { x: 4105, y: 1844, scale: 0.55 },
};

// ---------------------------------------------------------------------------------------------- Entdeckungen
/** Zertretenes Weideland: ein niedergerissener Seilpferch, ein zerbissenes Halfter, schwere Tritte nach Osten. */
function stolenHorses(p) {
  worn(p, 0, 0.3, 7, 1.4, T.EARTH, 7);
  p.group(); for (const [x, y, a] of [[-5.4, -0.8, 0.1], [-3, -1.5, -0.5], [2.4, -1.4, 0.9], [4.6, -0.6, 1.3]]) rod(p, 0, T.BARK_L, [[x, y], [x + a, y - 2.4 + Math.abs(a)]], 0.24, 0.18);
  cord(p, 3, [[-5.3, -2.8], [-4.4, -2.4], [-3.4, -3]], 0.13); cord(p, 3, [[-3.4, -3], [-2.4, -1.2], [-1.4, -0.6], [-0.6, -0.9]], 0.13, true); cord(p, 3, [[3.4, -2.6], [2.6, -0.6], [1.4, -0.2]], 0.13, true);
  p.group(); const h = chaikin([[-0.8, 0.8], [-0.4, 0.1], [0.5, 0], [0.9, 0.5], [0.4, 1.1], [-0.4, 1.2]], 2); line(p, 0, T.INK, [...h, h[0]], 0.3); line(p, 1, T.BARK_L, [...h, h[0]], 0.18); line(p, 1, T.BARK_L, [[-0.4, 0.15], [0.2, 1.1]], 0.16); shape(p, 3, T.STONE, oval(0.55, 0.95, 0.17, 0.17, 8), 0.05); cord(p, 2, [[0.8, 0.6], [1.8, 1.1], [2.6, 0.8]], 0.14, true); // Halfter
  p.group(); for (let i = 0; i < 26; i++) { const x = r(p, -5, 7), y = r(p, -0.7, 1.7), e = oval(x, y, 0.2, 0.15, 9); line(p, 0, T.BARK_D, e.slice(1, 8), 0.09, 0.07); } // Hufe
  p.group(); for (let i = 0; i < 8; i++) { const x = -1 + i * 1.05, y = 1.9 - i * 0.28 + (i % 2) * 0.5; p.add(0, T.BARK_D, chaikin([[x - 0.42, y - 0.12], [x + 0.3, y - 0.22], [x + 0.46, y], [x + 0.3, y + 0.2], [x - 0.42, y + 0.14]], 1), WET); }
  p.group(); for (const d of [0, 0.14, -0.12, 0.28]) line(p, 0, T.INK, chaikin([[-3.4, -2.4], [-3.9, -1.7 + d], [-3.6 + d, -0.9]], 1, false), 0.09, 0.03); // schwarzes Mähnenhaar am Pfahl
  arrow(p, 0, [5.9, -1.5], [6.4, 0.5], T.TOWER_D); grass(p, 0, 1.4, 7, 0.7, 40, 0.85, DRY);
}

/** Lagerplatz am Waldrand, am Morgen danach: zwei Pflöcke, abgerissene Leinen, ein Feuer am Verlöschen, Sättel im Gras. */
function lostHorses(p) {
  worn(p, -0.4, 0.3, 5.6, 1.1, T.EARTH, 6); fire(p, -0.6, 0.3, 0.9, false); p.group(); for (const [x, y] of [[-0.9, 0.1], [-0.3, 0.25], [-0.6, -0.05]]) p.add(0, T.LAVA, oval(x, y, 0.12, 0.06, 6)); smoke(p, -0.4, -1, 0.42);
  saddle(p, -4.2, 0.2, 0.75); saddle(p, -5.6, 1.1, 0.75, -1);
  p.group(); for (const [x, y] of [[3.2, -0.9], [5, -0.2]]) rod(p, 0, T.BARK, [[x, y], [x + 0.12, y - 1.2]], 0.26, 0.2);
  cord(p, 3, [[3.3, -1.7], [3.9, -1.2], [4.5, -1.5], [5.2, -1.7]], 0.12, true); cord(p, 3, [[5.1, -1], [5.8, -0.4], [6.6, -0.6], [7.2, -0.9]], 0.12, true);
  p.group(); for (let i = 0; i < 13; i++) for (const s of [0, 1]) line(p, 0, T.BARK_D, oval(3.8 + i * 0.36, 0.8 - i * 0.12 + s * 0.4 + (i % 2) * 0.1, 0.16, 0.12, 9).slice(1, 8), 0.08, 0.06);
  bedroll(p, -2.6, 1.6, 0.8, T.MOSS); bedroll(p, 1.6, 1.5, 0.75, T.STONE, -1); pack(p, 1, -0.6, 0.65);
  p.group(); shape(p, 0, T.STONE, [[2.1, 0.55], [2.4, -0.05], [2.95, 0.05], [2.9, 0.62], [2.6, 0.5]], 0.08); rod(p, 0, T.BARK, [[2.5, 0.3], [0.9, 0.75]], 0.17, 0.17, 0.07); // Axt des Zwergs
  grass(p, 0, 1.4, 6, 0.6, 32, 0.85, GREEN);
}

/** Heuschober der Westfold: einer schwelt, einer ist niedergebrannt, Gabel und Leiter liegen, wo sie fielen. */
function burningRicks(p) {
  worn(p, 0, 0.3, 7, 1.3, T.ASH, 7); shadow(p, -3, 0.2, 2.6);
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[-5.6, 0.2], [-5.7, -2], [-4.6, -4], [-3.2, -4.9], [-1.6, -3.4], [-1, -1.6], [-1.1, 0.2]], 1), 0.13); p.add(2, T.THATCH, chaikin([[-5.4, 0], [-5.4, -2], [-4.5, -3.8], [-3.7, -4], [-3.9, -1.6], [-4, 0.1]], 1));
  p.add(3, T.TOWER_D, chaikin([[-3.4, -4.8], [-1.6, -3.4], [-1, -1.6], [-1.1, 0.2], [-2.6, 0.2], [-2.2, -1.4], [-3, -2.6], [-2.7, -3.6]], 1)); line(p, 4, T.LAVA, chaikin([[-3.2, -4.4], [-2.7, -3.6], [-3, -2.6], [-2.2, -1.4], [-2.6, 0]], 1, false), 0.2, 0.09); for (let i = 0; i < 14; i++) { const x = r(p, -5.2, -3), y = r(p, -3, 0); line(p, 4, T.THATCH_D, [[x, y], [x + r(p, -0.2, 0.2), y + 0.55]], 0.07, 0.03); }
  for (const [x, y, k] of [[-2, -2.4, 0.75], [-2.8, -4.2, 0.55]]) { p.group(); p.add(0, T.LAVA, chaikin([[x - 0.5 * k, y], [x - 0.6 * k, y - 0.9 * k], [x, y - 2.4 * k], [x + 0.3 * k, y - 1.2 * k], [x + 0.7 * k, y - 0.7 * k], [x + 0.5 * k, y]], 1)); p.add(1, T.LAVA_H, chaikin([[x - 0.2 * k, y], [x - 0.2 * k, y - 0.7 * k], [x + 0.05 * k, y - 1.4 * k], [x + 0.3 * k, y]], 1)); }
  smoke(p, -2.6, -5.8, 0.8); smoke(p, 3.4, -1.8, 0.5);
  p.group(); p.add(0, T.TOWER_D, blob(3.2, -0.2, 2.3, 0.9, 16, p.rng, 0.2)); p.add(1, T.ASH, blob(2.9, -0.45, 1.5, 0.5, 13, p.rng, 0.25)); for (let i = 0; i < 7; i++) p.add(2, i % 2 ? T.LAVA : T.TOWER_D, oval(r(p, 1.7, 4.7), r(p, -0.7, 0.2), 0.14, 0.08, 6)); rod(p, 2, T.TOWER_M, [[3.3, 0], [3.5, -3.4]], 0.24, 0.14); // Schoberstange
  p.group(); rod(p, 0, T.BARK_L, [[-0.4, 1.6], [2.6, 1.1]], 0.12, 0.12, 0.07); for (const d of [-0.22, 0, 0.22]) line(p, 0, T.TOWER_M, [[2.6, 1.1], [2.9, 1.05 + d], [3.5, 0.98 + d]], 0.09, 0.05);
  for (const y of [1.5, 2]) { p.group(); rod(p, 0, T.BARK, [[-6, y], [-2, y + 0.3]], 0.14); } p.group(); for (let i = 0; i < 7; i++) line(p, 0, T.BARK, [[-5.6 + i * 0.55, 1.55 + i * 0.04], [-5.6 + i * 0.55, 2.04 + i * 0.04]], 0.12);
  shield(p, 6, 1, 0.7, T.LEAF_D, { flat: 0.45, broken: true }); arrow(p, 0, [5.1, -1.2], [5.5, 0.4], T.TOWER_D); grass(p, 0, 1.5, 7.2, 0.4, 28, 0.8, DRY);
}


/** Die Furt der Entwasser: Pfähle mit Strohwischen weisen durch das flache Wasser, am Ufer ein Unterstand und nasse Hufspuren. */
function wadeMarks(p) {
  worn(p, 0, 0.8, 7, 0.9, T.SAND_D, 7);
  p.group(); for (const x of [-5.4, -2]) rod(p, 0, T.BARK, [[x, 0.2], [x, x < -4 ? -3 : -2.6]], 0.26); shape(p, 2, T.THATCH_D, [[-6.4, -2.6], [-4.6, -4.4], [-1.4, -4], [-1, -2.3]], 0.12); p.add(4, T.THATCH, [[-6.1, -2.75], [-4.6, -4.3], [-3.2, -4.1], [-4.2, -2.6]]); for (let i = 0; i < 7; i++) line(p, 5, T.BARK_D, [[-4.4 + i * 0.45, -4.25 + i * 0.04], [-5.6 + i * 0.65, -2.65]], 0.06, 0.03);
  rod(p.group(), 0, T.BARK_L, [[-5, -1], [-2.4, -1]], 0.24); coil(p, -4.4, 0.2, 0.55); pack(p, -3, 0.2, 0.6);
  for (const [x, y, h] of [[0.6, -0.2, 4], [4.6, -0.9, 3.4], [7.2, 0.6, 3.6]]) { p.group(); rod(p, 0, T.BARK_L, [[x, y], [x + 0.1, y - h]], 0.2, 0.15); shape(p, 2, T.THATCH, chaikin([[x - 0.42, y - h - 0.6], [x + 0.55, y - h - 0.7], [x + 0.25, y - h + 0.3], [x + 0.55, y - h + 1.2], [x - 0.35, y - h + 1.2], [x - 0.08, y - h + 0.3]], 1), 0.09); line(p, 4, T.BARK_D, [[x - 0.12, y - h + 0.25], [x + 0.28, y - h + 0.3]], 0.14); }
  p.group(); for (let i = 0; i < 24; i++) line(p, 0, T.BARK, oval(-1 + i * 0.34, 1 + (i % 3) * 0.34 - i * 0.02, 0.16, 0.12, 9).slice(1, 8), 0.08, 0.06);
  for (const [x, y, w] of [[2.6, 0, 0.9], [5.8, 1.6, 1.1], [-6.6, 1, 0.8]]) boulder(p, x, y, w, w * 0.5);
  p.group(); for (let i = 0; i < 12; i++) { const x = 6.2 + r(p, -0.6, 1.6), y = 1.6 + r(p, -0.3, 0.3); line(p, 0, i % 2 ? T.MOSS : T.LEAF_D, [[x, y], [x + r(p, -0.1, 0.3), y - r(p, 1.4, 2.6)]], 0.13, 0.04); } grass(p, -2, 1.6, 5.4, 0.4, 24, 0.8, DRY);
}

/** Die Heerstraße in Anórien, vom Feind gesperrt: gefällte Bäume, Spitzpfähle, ein ausgehobener Graben, ein Wachfeuer. */
function roadBlock(p) {
  worn(p, 0, 0.5, 7.4, 1.5, T.EARTH, 7);
  p.group(); shape(p, 0, T.BARK_D, chaikin([[-6.8, 0.6], [-3, 0.1], [2, 0.2], [6.6, 0.5], [6.2, 1.2], [1.6, 1], [-3, 0.95], [-6.4, 1.3]], 1), 0.1); p.add(2, T.INK, chaikin([[-6.2, 0.7], [-3, 0.3], [2, 0.4], [6, 0.65], [1.6, 0.75], [-3, 0.7]], 1), DIM);
  for (const [x, y, len, a] of [[-6.4, -0.9, 8.2, 0.02], [-1.2, -1.6, 7.4, 0.07]]) { p.group(); const e = [x + Math.cos(a) * len, y + Math.sin(a) * len]; rod(p, 0, T.BARK, [[x, y], e], 0.95, 0.45, 0.14); line(p, 2, T.BARK_L, [[x, y - 0.25], [e[0], e[1] - 0.12]], 0.18, 0.06); shape(p, 3, T.THATCH, oval(x, y, 0.26, 0.46, 10), 0.08); for (let i = 1; i < 7; i++) { const f = i / 7, bx = x + (e[0] - x) * f, by = y + (e[1] - y) * f; rod(p, 0, T.BARK, [[bx, by], [bx + r(p, 0.6, 1.4), by - r(p, 1, 2.2)]], 0.19, 0.05, 0.07); } }
  p.group(); for (let i = 0; i < 10; i++) { const x = -6.2 + i * 1.32, y = 1.5 + (i % 2) * 0.18; shape(p, 0, i % 3 ? T.BARK_L : T.BARK, [[x + 0.5, y + 0.1], [x - 0.8, y - 1.75], [x - 1, y - 2.2], [x - 0.5, y - 1.9], [x + 0.82, y]], 0.08); p.add(2, T.THATCH, [[x - 0.8, y - 1.75], [x - 1, y - 2.2], [x - 0.5, y - 1.9]]); }
  for (const [x, y, k, o] of [[-3.4, -2, 0.9, { spear: 5, shield: T.ROOF_RD, helm: T.TOWER_M }], [3.2, -2.6, 0.95, { spear: 5, helm: T.TOWER_M }], [4.8, -2.3, 0.9, { hood: T.BARK, shield: T.GOLD_D }]]) { shadow(p, x, y, 0.7); folk(p, x, y, k, T.BARK_D, o); }
  fire(p, 0.4, -2.7, 0.75); p.group(); rod(p, 0, T.BARK_D, [[6.6, -0.8], [6.7, -6]], 0.2, 0.14); shape(p, 2, T.TOWER_D, [[6.7, -5.9], [9, -5.6], [8.3, -4.9], [9, -4.1], [6.7, -4]], 0.1); shape(p, 4, T.ROOF_R, oval(7.6, -4.95, 0.42, 0.24, 12), 0.05); p.add(6, T.INK, oval(7.6, -4.95, 0.08, 0.22, 7));
  grass(p, 0, 2, 7, 0.4, 26, 0.75, GREEN);
}

/** Vom Damm zurück zur Stadt: zwei Karren mit Verwundeten, ein Reiter in Weiß hält neben ihnen. */
function woundedCarts(p) {
  worn(p, 0, 0.5, 8.6, 0.8, T.SAND_D, 7);
  for (const [x, y] of [[-3.4, 0.2], [4.6, 0]]) {
    shadow(p, x, y, 3.2); steed(p, x - 5.1, y, 0.82, -1, x < 0 ? T.BARK : T.STONE, { leg: undefined }); cart(p, x, y, 0.82, -1, T.SAND);
    p.group(); shape(p, 0, T.WHITE_D, chaikin([[x - 1.6, y - 1.8], [x - 1.4, y - 2.3], [x + 0.8, y - 2.4], [x + 1.6, y - 1.9]], 1), 0.09); p.add(2, T.ROOF_R, oval(x + 0.2, y - 2.15, 0.24, 0.12, 8)); shape(p, 2, T.SAND, oval(x + 1.5, y - 2.25, 0.26, 0.28, 9), 0.07); line(p, 4, T.WHITE, [[x + 1.28, y - 2.36], [x + 1.74, y - 2.36]], 0.14);
  }
  steed(p, 0.2, -1.7, 0.95, -1, T.STONE_L, { mane: T.WHITE }); folk(p, 0.3, -4.6, 0.92, T.WHITE, { sit: true, hair: T.WHITE_D }); p.group(); line(p, 0, T.WHITE_D, [[-0.5, -3.4], [-0.9, -8.4]], 0.14);
  folk(p, -5.4, 1.2, 0.85, T.TOWER_D, { helm: T.STONE_L, lean: 1 }); folk(p, 7.9, 0.8, 0.85, T.LEAF_D, { hood: T.MOSS, lean: 1 }); p.group(); rod(p, 0, T.BARK_L, [[7.1, 0.9], [7.3, -1.9]], 0.13); // Speerschaft als Krücke
  helm(p, 1.4, 1.6, 0.55, 1, true); arrow(p, 0, [-1.4, 0.6], [-0.7, 1.6], T.ROOF_R); grass(p, 0, 1.7, 8.4, 0.4, 28, 0.7, GREEN);
}

/** Brandring im Farn, den Sam fand: verkohltes Holz, zerschlagene Knochen. Junge Dornen wachsen schon darüber. */
function orcFeast(p) {
  p.group(); p.add(0, T.TOWER_M, blob(0, 0.3, 4.6, 1.4, 20, p.rng, 0.12), DIM); p.add(0, T.ASH, blob(0.2, 0.3, 3.2, 0.9, 16, p.rng, 0.18), DIM);
  p.group(); for (const [a, b] of [[[-2.6, 0.3], [0.4, -0.6]], [[2.4, 0.8], [-0.6, -0.1]], [[-0.8, 1.2], [0.9, -0.4]]]) rod(p, 0, T.TOWER_D, [a, b], 0.42, 0.26, 0.1);
  p.group(); for (let i = 0; i < 16; i++) { const x = r(p, -2.4, 2.6), y = r(p, -0.4, 1.1), a = r(p, 0, 3.1), c = Math.cos(a) * 0.5, d = Math.sin(a) * 0.2; line(p, 0, T.INK, [[x - c, y - d], [x + c, y + d]], 0.24); line(p, 1, i % 3 ? T.WHITE_D : T.SAND, [[x - c, y - d], [x + c, y + d]], 0.14, 0.1); }
  for (const [x, y, s] of [[-1.5, 0.5, 1], [1.3, 0.2, -1], [0.2, 1, 1]]) { const q = sub(p, x, y, 0.62, s).group(); shape(q, 0, T.WHITE_D, chaikin([[-0.55, 0], [-0.75, -0.6], [-0.4, -1.15], [0.35, -1.15], [0.75, -0.55], [0.55, 0], [0.2, 0.12], [-0.2, 0.12]], 1), 0.12); for (const a of [-0.28, 0.24]) q.add(2, T.INK, oval(a, -0.45, 0.17, 0.2, 8)); q.add(2, T.INK, [[-0.06, -0.2], [0.02, -0.34], [0.1, -0.2]]); line(q, 3, T.HATCH, [[0.2, -1.05], [0.05, -0.8], [0.25, -0.65]], 0.06, 0.03); }
  for (const [x, y] of [[-4.6, 0.6], [4.4, 0.9], [2.8, -0.9]]) { const q = sub(p, x, y, 0.8).group(); for (const a of [-1.4, -0.5, 0.5, 1.3]) { const c = chaikin([[0, 0], [a * 0.6, -1.4], [a * 1.4, -1.3], [a * 1.9, -0.4]], 2, false); line(q, 0, T.BARK, c, 0.13, 0.05); for (let i = 1; i < c.length; i += 2) q.add(1, i % 4 === 1 ? T.LEAF_M : T.LEAF_D, oval(c[i][0], c[i][1] - 0.12, 0.2, 0.12, 7)); } }
  ferns(p, -5.8, 1.1, 0.95, 6); ferns(p, 5.8, 0.5, 0.95, 6); grass(p, 0, 1.6, 5.4, 0.3, 24, 0.75, GREEN);
}

/** Wiese am Gilrain: goldene Glocken an gebogenen Stielen, dazwischen Gras und ein flacher Stein. */
function goldenBells(p) {
  grass(p, 0, 0.6, 6.4, 1.6, 54, 1, [T.LEAF_M, T.MOSS, T.LEAF_D]); boulder(p, 3.3, 0.4, 2, 0.6, undefined, 1);
  const bell = (q, l, x, y, k, tone, dark) => { shape(q, l, tone, chaikin([[x - 0.14 * k, y], [x - 0.3 * k, y + 0.4 * k], [x - 0.52 * k, y + 0.78 * k], [x - 0.2 * k, y + 0.7 * k], [x, y + 0.86 * k], [x + 0.2 * k, y + 0.7 * k], [x + 0.52 * k, y + 0.78 * k], [x + 0.3 * k, y + 0.4 * k], [x + 0.14 * k, y]], 1), 0.06); q.add(l + 2, dark, [[x + 0.05 * k, y + 0.05 * k], [x + 0.14 * k, y], [x + 0.3 * k, y + 0.4 * k], [x + 0.5 * k, y + 0.76 * k], [x + 0.2 * k, y + 0.7 * k]]); };
  for (const [x, y, k, s] of [[-5, 0.4, 0.9, 1], [-3.4, 0.9, 1.15, 1], [-2.4, 0, 0.85, -1], [-0.9, 1.3, 1.25, 1], [0.6, 0.3, 1, -1], [1.7, 1.5, 1.1, 1], [4.4, 1.5, 1.1, -1], [5.4, 0.6, 0.85, 1]]) {
    const q = sub(p, x, y, k, s).group(); line(q, 0, T.LEAF_D, chaikin([[0, 0], [-0.1, -1.6], [0.2, -2.7], [0.9, -2.8], [1.2, -2.3]], 2, false), 0.13, 0.07);
    for (const [a, b] of [[-0.8, -1.3], [0.7, -1.1]]) q.add(1, T.LEAF_M, chaikin([[0, 0], [a * 0.5, b * 0.9], [a, b], [a * 0.75, b * 0.45]], 1)); for (const [a, b, c] of [[1.2, -2.35, 1], [0.55, -2.55, 0.8], [0.05, -2.1, 0.65]]) bell(q, 2, a, b, c, T.GOLD, T.GOLD_D);
  }
  p.group(); for (let i = 0; i < 16; i++) { const x = r(p, -6, 6), y = r(p, -0.7, 2); line(p, 0, T.LEAF_D, [[x, y], [x + 0.05, y - 0.7]], 0.06, 0.04); p.add(1, T.WHITE, oval(x + 0.05, y - 0.78, 0.13, 0.11, 7)); p.add(2, T.GOLD, oval(x + 0.05, y - 0.78, 0.05, 0.05, 5)); }
}

/** Angbor sammelt die Reiter von Lamedon: der Herr zu Pferd, sein Banner, Männer, die sich wieder herantrauen. */
function angborsMuster(p) {
  worn(p, 0, 0.6, 8, 1.1, T.EARTH, 7);
  for (const [x, y, k, s, c] of [[-6.4, -0.8, 0.9, 1, T.BARK], [-3.6, -1.2, 0.88, 1, T.BARK_D]]) { shadow(p, x, y, 2); steed(p, x, y, k, s, c, {}); p.group(); shape(p, 0, T.ROOF_BD, [[x - 1, y - 2.9 * k], [x + 0.7, y - 2.9 * k], [x + 0.8, y - 1.7 * k], [x - 1.1, y - 1.7 * k]], 0.08); }
  shadow(p, 1, 0.4, 2.4); steed(p, 1, 0.4, 1.08, 1, T.STONE_L, { mane: T.STONE }); folk(p, 0.9, -2.9, 1.05, T.ROOF_BD, { sit: true, helm: T.STONE_L, shield: T.STONE }); 
  folk(p, -1.6, 1, 0.98, T.BARK_L, { helm: T.STONE_L }); p.group(); rod(p, 0, T.BARK_D, [[-0.95, 1.1], [-0.95, -7.2]], 0.17, 0.13); shape(p, 2, T.ROOF_BD, chaikin([[-1.05, -7.1], [-3.2, -6.8], [-5, -7.2], [-4.4, -6], [-5, -4.9], [-3, -4.7], [-1.05, -4.8]], 1), 0.1);
  for (const pts of [[[-4, -5.2], [-3.3, -6.4], [-2.8, -5.7], [-2.3, -6.6], [-1.6, -5.2]]]) line(p, 4, T.WHITE, pts, 0.16, 0.12);
  for (const [x, y, t, o] of [[4.4, 0.3, T.THATCH_D, { spear: 5 }], [5.6, 0.9, T.BARK_L, { hair: T.BARK_D }], [6.8, 0.2, T.MOSS, { hood: T.BARK, spear: 4.8 }], [8, 0.9, T.ROOF_BD, { helm: T.STONE, shield: T.STONE_L }]]) { shadow(p, x, y, 0.7); folk(p, x, y, 0.95, t, { ...o, lean: 1 }); }
  spears(p, 3.2, -1.4, 0.75, 4); sack(p, -5, 1.2, 0.7); shield(p, -4, 1.4, 0.6, T.STONE, { flat: 0.45 }); grass(p, 0, 1.6, 8, 0.4, 28, 0.75, GREEN);
}

/** Mithrellas ging bei Nacht: Haus am Waldrand, offene Tür, eine Wiege, ein grauer Mantel am Zaun, Fußspuren im Tau. */
function mithrellas(p) {
  worn(p, 0, 0.7, 5.4, 0.8, T.EARTH, 6);
  p.group(); for (const x of [-4.4, 1]) { shape(p, 0, T.STONE_L, [[x - 0.5, 0], [x - 0.42, -5.2], [x + 0.42, -5.2], [x + 0.5, 0]], 0.11); p.add(2, T.STONE, [[x + 0.12, 0], [x + 0.1, -5.2], [x + 0.42, -5.2], [x + 0.5, 0]]); } // Torlaube aus Stein
  shape(p, 3, T.STONE_L, [[-5.1, -5.1], [-5, -5.9], [1.6, -5.9], [1.7, -5.1]], 0.11); p.add(5, T.STONE, [[-0.6, -5.1], [-0.6, -5.9], [1.6, -5.9], [1.7, -5.1]]); for (const pts of [[[-4.7, 0], [-5.1, -2.6], [-4.4, -4.6], [-3, -5.7], [-1.4, -6.2]], [[1.4, 0], [1.6, -3], [0.9, -5], [-0.6, -6.1]]]) { const c = chaikin(pts, 2, false); line(p, 6, T.BARK, c, 0.16, 0.06); for (let i = 0; i < c.length; i++) for (const s of [-1, 1]) p.add(7, s > 0 ? T.LEAF_M : T.LEAF_D, oval(c[i][0] + s * 0.24, c[i][1] - 0.1, 0.22, 0.14, 7)); }
  shadow(p, -2, 0.1, 1.3); p.group(); shape(p, 0, T.BARK_L, chaikin([[-3.2, -1.5], [-0.8, -1.5], [-1.1, -0.35], [-2.9, -0.35]], 1), 0.1); shape(p, 0, T.BARK, chaikin([[-3.3, -0.1], [-2.7, -0.4], [-1.3, -0.4], [-0.7, -0.1], [-1.3, 0.05], [-2.7, 0.05]], 1), 0.08); shape(p, 2, T.BARK, chaikin([[-3.3, -1.4], [-3.4, -2.5], [-2.7, -2.7], [-2.4, -1.5]], 1), 0.09); shape(p, 3, T.WHITE, chaikin([[-3, -1.45], [-2.4, -1.85], [-1.2, -1.8], [-0.9, -1.45]], 1), 0.08); for (const a of [-2.4, -2, -1.6]) line(p, 2, T.BARK_D, [[a, -1.35], [a, -0.45]], 0.08); // Wiege
  p.group(); rail(p, [[2.2, 0], [4, 0.2], [5.8, 0]], 1.5); p.group(); shape(p, 0, T.STONE, chaikin([[3, -1.75], [4.6, -1.7], [4.9, 0.1], [4.3, -0.1], [3.8, 0.35], [3.3, 0], [2.9, 0.2]], 1), 0.1); p.add(2, T.STONE_L, chaikin([[3.1, -1.65], [3.7, -1.65], [3.6, 0], [3, 0]], 1)); shape(p, 3, T.LEAF_L, oval(3.9, -1.55, 0.2, 0.13, 9), 0.05); // grauer Mantel mit Blattspange
  p.group(); for (let i = 0; i < 8; i++) p.add(0, T.HILL_D, oval(0.4 + i * 0.75, 1.2 + (i % 2) * 0.3 - i * 0.03, 0.26, 0.11, 8), WET);
  herb(p, -5.6, 0.7, 0.75, T.WHITE, { n: 5 }); herb(p, 6.4, 0.5, 0.65, T.WHITE, { n: 5 }); grass(p, 0, 1.4, 6.4, 0.4, 26, 0.75, GREEN);
}

/** Robben auf der Sandbank. */
function seals(p) {
  p.group(); p.add(0, T.SAND, blob(0, 0.3, 6.6, 1.3, 22, p.rng, 0.12), fx({ a: 0.85, soft: true }));
  for (const [x, y, k, s, t, up] of [[-3.8, -0.1, 1, 1, T.STONE, 1], [0.4, -0.5, 0.9, -1, T.ROCK_M, 0], [3.8, 0.2, 1.05, -1, T.TOWER_M, 1], [-1, 1, 0.62, 1, T.WHITE_D, 0]]) {
    shadow(p, x, y + 0.1, 2 * k); const q = sub(p, x, y, k, s).group();
    shape(q, 0, t, up ? chaikin([[-2.3, 0], [-2, -0.5], [-0.8, -0.9], [0.4, -1.2], [0.9, -2], [1.3, -2.5], [1.9, -2.4], [2.2, -2], [1.7, -1.7], [1.5, -0.9], [1.2, 0], [-0.6, 0.12]], 2) : chaikin([[-2.3, 0], [-1.9, -0.55], [-0.6, -0.95], [0.8, -0.85], [1.6, -0.95], [2.3, -0.6], [2.2, -0.25], [1.5, 0], [-0.6, 0.12]], 2), 0.1);
    q.add(2, T.SHADOW, chaikin([[-1.9, -0.1], [-0.4, -0.35], [1, -0.4], [1.2, 0], [-0.6, 0.12]], 1)); for (const d of [-0.28, 0.16]) shape(q, 0, t, chaikin([[-2.1, -0.1], [-2.9, -0.3 + d], [-3, 0.05 + d], [-2.2, 0.08]], 1), 0.07); shape(q, 3, t, chaikin([[0.6, -0.4], [0.9, 0.1], [0.4, 0.3], [0.2, 0]], 1), 0.07);
    const [hx, hy] = up ? [1.75, -2.12] : [1.85, -0.62]; q.add(4, T.INK, oval(hx, hy, 0.09, 0.08, 7)); for (const d of [0, 0.12, 0.24]) line(q, 4, T.INK, [[hx + 0.25, hy + 0.16], [hx + 0.65, hy + 0.12 + d]], 0.03, 0.02); for (let i = 0; i < 5; i++) q.add(2, T.INK, oval(r(p, -1.4, 0.6), r(p, -0.75, -0.4), 0.09, 0.06, 6), DIM);
  }
  p.group(); for (let i = 0; i < 9; i++) p.add(0, i % 2 ? T.WHITE : T.SAND_D, oval(r(p, -5.4, 5.4), r(p, 0.7, 1.5), 0.13, 0.08, 7)); line(p, 0, T.FOAM, chaikin([[-6.6, 1.5], [-3, 1.75], [1, 1.6], [6.4, 1.8]], 2, false), 0.18, 0.06); line(p, 1, T.MOSS, chaikin([[4.4, 1.2], [5, 1], [5.6, 1.3], [6.2, 1.1]], 1, false), 0.16, 0.05);
}

/** Knüppeldamm im Mündungsland: Hölzer quer im Schlick, ein Stocherkahn, Schilfgarben zum Trocknen. */
function logCauseway(p) {
  worn(p, 0, 0.4, 7.4, 1.2, T.BARK, 7); p.group(); for (const [x, y, w] of [[-4.6, 1.3, 1.6], [3.8, -0.9, 1.8], [6, 1.2, 1.2]]) { p.add(0, T.WATER, blob(x, y, w, 0.34, 14, p.rng, 0.2), WET); line(p, 1, T.WATER_L, [[x - w * 0.4, y - 0.05], [x + w * 0.3, y - 0.1]], 0.1, 0.03); }
  p.group(); for (let i = 0; i < 17; i++) { if (i === 6 || i === 12) continue; const x = -6.6 + i * 0.72, y = 0.8 - i * 0.07 + r(p, -0.07, 0.07); rod(p, 0, i % 3 ? T.BARK_L : T.THATCH_D, [[x, y], [x + 0.75, y - 1.4]], 0.44, 0.38, 0.1); p.add(2, T.THATCH, oval(x, y, 0.19, 0.16, 8)); }
  for (const x of [1.8, 4.2]) { const y = -1.5; shadow(p, x, y, 1); p.group(); for (let i = 0; i < 15; i++) { const f = i / 14 - 0.5; line(p, i % 3, [T.THATCH, T.THATCH_D, T.MOSS][i % 3], [[x + f * 2.3, y + (Math.abs(f) < 0.3 ? 0.12 : 0)], [x + f * 0.5, y - 1.7], [x + f * 1.2 + r(p, -0.1, 0.1), y - r(p, 2.6, 3.2)]], 0.24, 0.07); } line(p, 4, T.BARK_D, [[x - 0.32, y - 1.72], [x + 0.32, y - 1.68]], 0.15); } // Schilf zum Trocknen gegeneinandergestellt
  p.group(); shape(p, 0, T.BARK, chaikin([[-7.2, 2.2], [-6.2, 1.7], [-1.6, 1.7], [-0.4, 2.1], [-1.6, 2.7], [-6, 2.75]], 1), 0.12); p.add(2, T.BARK_D, chaikin([[-6.5, 2.12], [-5.8, 1.9], [-1.9, 1.9], [-1.1, 2.12], [-2, 2.34], [-5.8, 2.38]], 1)); for (const x of [-4.8, -2.8]) line(p, 3, T.BARK_L, [[x, 1.88], [x, 2.36]], 0.24); rod(p, 4, T.THATCH_D, [[-6.4, 1.2], [0.8, 2.4]], 0.12, 0.1, 0.06);
  p.group(); for (let i = 0; i < 30; i++) { const x = i % 2 ? r(p, 5.4, 7.8) : r(p, -8, -5.6), y = r(p, -0.8, 1), h = r(p, 1.6, 3); line(p, 0, i % 3 ? T.MOSS : T.THATCH_D, [[x, y], [x + 0.1, y - h * 0.6], [x + r(p, 0.1, 0.5), y - h]], 0.12, 0.04); if (i % 4 === 0) p.add(1, T.BARK, oval(x + 0.12, y - h * 0.8, 0.12, 0.42, 8)); }
  folk(p, -2.4, -0.7, 0.92, T.THATCH_D, { hood: T.MOSS }); grass(p, 0, 1.4, 7.4, 0.4, 20, 0.8, DRY);
}

export const DETAILS = [
  {
    id: "gondor-nah-rappen", x: 3945, y: 1668, stage: 4, scale: 0.55, up: 4, down: 2.8, half: 8, clear: true,
    name_de: "Die gestohlenen Rappen", name_en: "The Stolen Black Horses",
    text_de: "Ein niedergerissener Seilpferch und Tritte, die nach Osten führen. Orks aus Mordor holen sich hier die schwarzen Pferde der Mark. Verkauft hat Rohan dem Dunklen Herrn keines.",
    text_en: "A torn-down rope pen and tracks leading east. Orcs out of Mordor come here for the black horses of the Mark. Rohan has sold the Dark Lord none.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2, der Pferch ist ergänzt", draw: stolenHorses,
  },
  {
    id: "gondor-nah-pferdefort", x: 3694, y: 1604, stage: 5, scale: 0.52, up: 4.4, down: 2.6, half: 8, clear: true, days: [159, 162],
    name_de: "Die Pferde sind fort", name_en: "The Horses Are Gone",
    text_de: "In der Nacht stand ein alter Mann am Feuer, dann war er weg, und die beiden Pferde auch. Die Leinen sind losgerissen. Drei Jäger müssen zu Fuß in den Wald.",
    text_en: "In the night an old man stood by the fire, then he was gone, and so were both horses. The tethers are torn loose. Three hunters must enter the forest on foot.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2", draw: lostHorses,
  },
  {
    id: "gondor-nah-schober", x: 3598, y: 1632, stage: 4, scale: 0.55, up: 11, down: 2.6, half: 8.1, clear: true, days: [161, 164],
    name_de: "Die Westfold brennt", name_en: "The Westfold Burns",
    text_de: "Heuschober schwelen, die Gabel liegt, wo sie fiel. Sarumans Heer zündet auf dem Weg nach Helms Klamm an, was ihm unter die Fackeln kommt.",
    text_en: "Hayricks smoulder and the fork lies where it fell. On its way to Helm's Deep, Saruman's army burns whatever comes within reach of its torches.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 7", draw: burningRicks,
  },
  {
    id: "gondor-nah-entfurt", x: 3747, y: 1650, stage: 5, on: "any", scale: 0.55, up: 5.4, down: 2.4, half: 8.4, clear: true,
    name_de: "Die Entfurt", name_en: "The Entwade",
    text_de: "Hier reitet man durch die Entwasser. Strohwische an Pfählen zeigen, wo der Grund trägt. Zu dieser Furt war Éomer unterwegs, als er im Ostemnet auf drei Fremde traf.",
    text_en: "Here riders cross the Entwash. Wisps of straw on stakes show where the bottom is firm. Éomer was making for this ford when he met three strangers in the Eastemnet.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2, die Wegzeichen sind ergänzt", draw: (p) => wadeMarks(sub(p, 0, 0, 1, -1)),
  },
  {
    id: "gondor-nah-sperre", x: 4034, y: 1775, stage: 4, on: "any", scale: 0.55, up: 7.4, down: 2.6, half: 9.2, clear: true, days: [171, 174],
    name_de: "Die gesperrte Straße", name_en: "The Road Is Held",
    text_de: "Der Feind liegt quer über der Heerstraße nach Minas Tirith. Hier kommt kein Reiter aus Rohan durch. Wer zur Stadt will, braucht jemanden, der einen vergessenen Weg kennt.",
    text_en: "The enemy lies across the great road to Minas Tirith. No Rider of Rohan will get through here. Whoever would reach the City needs someone who knows a forgotten way.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 5, Verhau und Graben sind ergänzt", draw: roadBlock,
  },
  {
    id: "gondor-nah-verwundete", x: 4121, y: 1872, stage: 5, scale: 0.52, up: 9, down: 2.4, half: 12, clear: true, place: "Minas Tirith", days: [172, 172.9],
    name_de: "Karren vom Damm", name_en: "Wains from the Causeway",
    text_de: "Die Dammfesten sind verloren. Karren bringen die Verwundeten zur Stadt, und Gandalf reitet neben ihnen her. Faramir ist nicht dabei, er deckt noch den Rückzug.",
    text_en: "The Causeway Forts are lost. Wains carry the wounded to the City, and Gandalf rides beside them. Faramir is not with them: he is still covering the retreat.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 4", draw: woundedCarts,
  },
  {
    id: "gondor-nah-brandring", x: 4134, y: 1973, stage: 5, scale: 0.52, up: 3.2, down: 2.4, half: 8.9, clear: true,
    name_de: "Ein Brandring im Farn", name_en: "A Burnt Ring in the Fern",
    text_de: "Orks haben hier gelagert und gegessen. Übrig sind verkohltes Holz, Knochen und Schädel. Sam fand solch einen Platz beim Kräutersuchen und sagte Frodo nichts davon.",
    text_en: "Orcs camped and ate here. What is left is charred wood, bones and skulls. Sam came upon such a place while foraging, and told Frodo nothing of it.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4, diese Stelle ist frei gewählt", draw: orcFeast,
  },
  {
    id: "gondor-nah-mallos", x: 3903, y: 1996, stage: 6, scale: 0.42, up: 4, down: 2.6, half: 7.4, clear: true,
    name_de: "Goldglocken in Lebennin", name_en: "Golden Bells in Lebennin",
    text_de: "Mallos heißt die Blume mit den goldenen Glocken. Sie wächst auf den grünen Wiesen Lebennins, neben der kleinen Alfirin. Legolas sang von beiden, als er an das Meer dachte.",
    text_en: "Mallos is the name of the flower with the golden bells. It grows in the green meadows of Lebennin beside the small alfirin. Legolas sang of both when his thoughts were on the Sea.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 9, das Aussehen der Alfirin ist ergänzt", draw: goldenBells,
  },
  {
    id: "gondor-nah-angbor", x: 3920, y: 2051, stage: 4, scale: 0.55, up: 8.4, down: 2.4, half: 9.4, clear: true, days: [171, 177],
    name_de: "Angbor sammelt seine Männer", name_en: "Angbor Gathers His Men",
    text_de: "Als die Schatten nach Linhir kamen, liefen alle davon, nur der Herr von Lamedon nicht. Nun ruft er die Geflohenen zusammen und führt sie Aragorn nach, erst nach Pelargir, dann nach Norden.",
    text_en: "When the shadows came to Linhir all fled but the lord of Lamedon. Now he calls the runaways together and leads them after Aragorn, first to Pelargir, then north.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 9, das Banner ist ergänzt", draw: angborsMuster,
  },
  {
    id: "gondor-nah-mithrellas", x: 3662, y: 2090, stage: 5, scale: 0.52, up: 7, down: 2.2, half: 7.4, clear: true,
    name_de: "Mithrellas ging bei Nacht", name_en: "Mithrellas Left by Night",
    text_de: "Man erzählt in Belfalas, Imrazôr habe eine Elbin aus Nimrodels Gefolge geheiratet. Sie gebar ihm Kinder und verschwand eines Nachts. Ihr Sohn Galador wurde der erste Fürst von Dol Amroth.",
    text_en: "They say in Belfalas that Imrazôr wed an Elf of Nimrodel's company. She bore him children and vanished one night. Their son Galador became the first Lord of Dol Amroth.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Geschichte von Galadriel und Celeborn, das Haus ist ergänzt", draw: mithrellas,
  },
  {
    id: "gondor-nah-robben", x: 3392, y: 2050, stage: 5, scale: 0.5, up: 3.2, down: 2.2, half: 7.2, on: "any", clear: true,
    name_de: "Robben auf der Sandbank", name_en: "Seals on the Sandbar",
    text_de: "Die lange Küste von Anfalas ist dünn besiedelt. Wo keine Boote liegen, sonnen sich Robben. Sie sehen auf, wenn ein Segel kommt, und bleiben liegen, wenn es ein Fischer ist.",
    text_en: "The long shore of Anfalas is thinly peopled. Where no boats lie, seals bask in the sun. They look up at a sail, and stay where they are if it is only a fisherman.",
    canon: "frei", source: "Frei ergänzt: Tierleben an der Langstrand-Küste", draw: seals,
  },
  {
    id: "gondor-nah-knueppeldamm", x: 4005, y: 1712, stage: 5, scale: 0.52, up: 5.4, down: 3, half: 8.6, on: "any", clear: true,
    name_de: "Der Knüppeldamm", name_en: "The Log Path",
    text_de: "Wo die Entwasser sich in viele Arme teilt, trägt der Boden keinen Karren. Schilfschneider haben Hölzer in den Schlick gelegt. Jedes Frühjahr fehlen ein paar.",
    text_en: "Where the Entwash splits into many channels the ground will bear no cart. Reed-cutters have laid logs across the mud. Every spring a few of them are missing.",
    canon: "frei", source: "Frei ergänzt: Leben im Mündungsland der Entwasser", draw: logCauseway,
  },
];
