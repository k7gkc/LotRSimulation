/** Nahaufnahmen aus Mordor, den Totensümpfen und Nurn (Stufe 4 bis 6). Texte und Lagen: nah.js. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, shape, soil } from "../../hires_kit.js";
import { hearth, plume } from "./bau.js";
import { HALB, HAUCH, fels, fuss, halme, kies, krug, werkzeug } from "./nah_teile.js";
import { halfling, orc, thrall, tube } from "./wesen.js";

// ---------------------------------------------------------------------------------------------- Totensümpfe und Schwarzes Tor
/** Ein Gefallener unter der Wasserhaut, darüber ein Licht, das niemand trägt. */
export function deadFace(p) {
  soil(p, 0, 0.2, 7.6, 2.8, T.PINE_D);
  p.flat(() => {
  p.group(); shape(p, 0, T.TOWER_D, chaikin([[-6, 0.3], [-4.4, -1.4], [-1, -1.9], [2.8, -1.6], [5.8, -0.4], [5.4, 1.2], [2.2, 2.1], [-2.2, 2.2], [-5.2, 1.5]], 2), 0.16);
  p.add(2, T.PINE_D, chaikin([[-5.2, 0.4], [-3.8, -1], [-0.8, -1.4], [2.6, -1.2], [5, -0.2], [4.6, 1], [1.8, 1.6], [-2, 1.7], [-4.6, 1.2]], 2));
  // Ein Mann in Rüstung auf dem Rücken, Kopf im Profil: Stirn, Nase und Kinn nach oben, das Haar treibt weg
  const kopf = (pts) => pts.map(([a, b]) => [a * 1.3 - 0.2, b * 1.3 + 0.55]);
  p.group(); p.add(0, T.GHOST_D, oval(-1, 0.2, 4.4, 1.5, 16), HAUCH);
  for (let i = 0; i < 9; i++) { const y = -0.4 + i * 0.16, l = 1 + (i % 3) * 0.35; line(p, 1, i % 3 ? T.THATCH_D : T.STONE, kopf(chaikin([[-2.6, y], [-3.4, y + 0.1 - (i % 2) * 0.25], [-3.3 - l * 0.6, y + 0.15 + (i - 4) * 0.05]], 2, false)), 0.2, 0.04); }
  p.add(1, T.STONE, chaikin([[-0.4, 0.2], [0.8, -0.6], [2.6, -0.9], [4.5, -0.3], [4.4, 0.9], [2, 1.4], [-0.4, 1.4]], 1), HALB); for (let i = 0; i < 5; i++) line(p, 2, T.TOWER_M, chaikin([[0.6 + i * 0.7, -0.4 - (i % 3) * 0.1], [0.8 + i * 0.7, 0.4], [0.6 + i * 0.7, 1.2]], 1, false), 0.13, 0.08, HALB); // Brust im Kettenhemd
  shape(p, 3, T.WHITE_D, kopf([[-3.1, 0], [-2.95, -0.5], [-2.55, -0.82], [-2.2, -0.84], [-2, -0.72], [-1.62, -1.2], [-1.45, -0.8], [-1.24, -0.9], [-1.12, -0.76], [-0.98, -0.84], [-0.86, -0.72], [-0.6, -0.8], [-0.38, -0.5], [-0.6, -0.05], [-0.1, 0.1], [-0.1, 0.6], [-1.3, 0.55], [-2.3, 0.62], [-2.9, 0.4]]), 0.08);
  p.add(5, T.STONE, kopf(chaikin([[-2.9, 0.3], [-2.2, 0.25], [-1.3, 0.2], [-0.6, 0], [-0.12, 0.2], [-0.1, 0.6], [-1.3, 0.55], [-2.3, 0.62]], 1)), HALB); for (let i = 0; i < 6; i++) line(p, 6, i % 2 ? T.THATCH_D : T.BARK_L, kopf(chaikin([[-2.7 + i * 0.12, -0.72 + i * 0.05], [-2.95 + i * 0.16, -0.1], [-3.1 + i * 0.3, 0.6], [-3.5 + i * 0.4, 0.75]], 2, false)), 0.24, 0.05); // nasses Haar fällt nach hinten
  p.add(5, T.STONE, kopf(chaikin([[-2.05, -0.6], [-1.85, -0.35], [-2, -0.15], [-2.25, -0.35]], 1))); line(p, 6, T.TOWER_D, kopf([[-2.08, -0.62], [-1.9, -0.42]]), 0.12, 0.08); line(p, 6, T.TOWER_D, kopf([[-1.12, -0.74], [-1.06, -0.52]]), 0.1, 0.06); p.add(6, T.STONE, kopf(chaikin([[-1.5, -0.25], [-1.1, -0.35], [-0.8, -0.1], [-1.2, 0.1]], 1)), HALB); // Lid, Mund, hohle Wange
  shape(p, 6, T.WHITE_D, chaikin([[1.3, -0.2], [2.2, -0.5], [2.9, -0.3], [2.7, 0.1], [1.9, 0.2]], 1), 0.08); for (const u of [0, 0.22]) line(p, 8, T.STONE, [[1.9, -0.2 + u], [2.75, -0.24 + u * 1.2]], 0.08); // Hand auf der Brust
  for (const c of [[[-4.6, 1.1], [-2.6, 1.6], [0, 1.5]], [[1.8, -1.2], [3.2, -1], [4.6, -0.4]]]) line(p, 8, T.GHOST_D, c, 0.14, 0.04);
  });
  // Flämmchen über dem Wasser und sein Spiegel
  p.group(); p.add(0, T.GHOST, oval(3.4, -3, 1.6, 1.9, 14), HAUCH); p.add(1, T.GHOST, chaikin([[3.1, -2.2], [2.9, -3], [3.3, -4.2], [3.8, -3], [3.6, -2.2]], 1)); p.add(2, T.WHITE, chaikin([[3.25, -2.3], [3.2, -2.9], [3.35, -3.4], [3.55, -2.8], [3.5, -2.3]], 1)); p.add(1, T.GHOST, oval(3.35, -0.9, 0.2, 0.42, 8), HALB);
  halme(p, -5.4, 0.9, 7, 2.8, T.THATCH_D, 0.7); halme(p, 5.4, 0.8, 6, 2.2, T.LEAF_D, 0.6); halme(p, -1, 2.3, 5, 1.2, T.LEAF_D, 1);
}
/** Drei Fährten im Schlick: zwei breite Hobbitfüße und eine, die auch die Hände benutzt. */
export function marshTracks(p) {
  soil(p, 0, 0, 7, 2.6, T.EARTH);
  p.group(); p.add(0, T.TOWER_D, chaikin([[2.4, 1.8], [3.4, 0.9], [5.4, 0.8], [6, 1.5], [4.8, 2.2]], 2), HALB); line(p, 1, T.WATER, [[3.4, 1.4], [5, 1.3]], 0.18, 0.05);
  p.group(); for (let i = 0; i < 5; i++) { const x = -5 + i * 2.1, y = 1.1 - i * 0.5; fuss(p, x, y + (i % 2 ? 0.5 : -0.1), -0.24, 0.62); fuss(p, x + 0.9, y - 1.1 + (i % 2 ? 0.45 : 0), -0.3, 0.58); }
  // Lange dünne Finger, dazwischen schmale Zehen
  for (const [x, y] of [[-4.6, -1.7], [-1.8, -2.1], [1, -2.6]]) { p.add(0, T.TOWER_D, oval(x, y, 0.36, 0.24, 8), HALB); for (let k = 0; k < 4; k++) line(p, 0, T.TOWER_D, [[x + 0.2, y - 0.14 + k * 0.1], [x + 0.75, y - 0.3 + k * 0.2], [x + 1.2, y - 0.4 + k * 0.24]], 0.14, 0.06, HALB); fuss(p, x + 1.6, y - 0.1, -0.2, 0.42, T.TOWER_D, HALB, 4); }
  halme(p, -6, 1.6, 6, 1.7, T.THATCH_D); halme(p, 5.6, -0.6, 7, 2, T.LEAF_D); kies(p, 0, 0, 6, 2, 7);
}
/** Drei Kauernde in einer Schlackenmulde, Blick zum Tor. */
export function slagHollow(p) {
  soil(p, 0, 0.2, 8.4, 3, T.MORD_M);
  p.group(); p.add(0, T.TOWER_D, chaikin([[-5.6, 0.6], [-4, -1.4], [0, -2], [4.2, -1.4], [5.6, 0.4], [3, 1.8], [-3, 1.9]], 2), HALB);
  fels(p, -4.8, -0.9, 3.4, 2.6, T.ASH, T.TOWER_M, T.STONE); fels(p, -1.2, -1.6, 3.8, 2.4, T.ROCK_D, T.TOWER_M, T.STONE); fels(p, 2.8, -1.2, 4.2, 3.2, T.ASH, T.TOWER_M, T.STONE); fels(p, 5.6, 0.2, 2.6, 1.9, T.ROCK_D, T.TOWER_D, T.ASH);
  halfling(p, -1.7, 0.7, 0.42, 1, { cloak: T.MOSS, pose: "sit" }); halfling(p, 0.4, 1, 0.42, 1, { cloak: T.STONE, hair: T.THATCH_D });
  // Gollum abseits, flach auf den Fersen, die Arme um die Knie
  p.group(); p.add(0, T.SHADOW, oval(3.4, 1.2, 1.3, 0.2, 9)); shape(p, 0, T.STONE_L, tube([[2.9, -0.4, 0.55], [3.9, -0.5, 0.42], [3.5, 0.9, 0.3], [4, 1.1, 0.32]], 1), 0.09); shape(p, 2, T.STONE_L, chaikin([[2.6, 0.9], [2.4, -0.1], [2.8, -1], [3.4, -1], [3.4, -0.2], [3.1, 0.9]], 1), 0.1); p.add(4, T.STONE, [[2.6, 0.8], [2.5, -0.1], [2.8, -0.7], [2.9, 0.8]]); shape(p, 5, T.STONE_L, oval(3.5, -1.35, 0.56, 0.52, 10), 0.09); for (let i = 0; i < 3; i++) line(p, 7, T.BARK_D, [[3.2 + i * 0.12, -1.8], [2.9 + i * 0.1, -1.1]], 0.1, 0.04); line(p, 7, T.STONE_L, [[2.8, -0.6], [3.7, 0.1], [4.1, 0]], 0.24, 0.16);
  fels(p, -4.2, 1.9, 3, 1.3, T.ASH, T.TOWER_M, T.STONE); fels(p, 4.6, 2, 2.2, 1, T.ROCK_D, T.TOWER_D, T.ASH); kies(p, 0, 1.6, 5.6, 0.8, 12, [T.ROCK_D, T.ASH, T.TOWER_M]);
}

// ---------------------------------------------------------------------------------------------- Cirith Ungol und Morgai
/** Gussformen, aufgereihte Speerspitzen und ein Tiegel, der noch glüht. */
export function castingFloor(p) {
  soil(p, 0, 0.4, 9.6, 3, T.MORD_D);
  for (const [x, y] of [[-6.4, -1.2], [-3.4, -1.5], [-0.4, -1.7]]) { p.group(); p.add(0, T.SHADOW, [[x - 1.2, y + 0.9], [x + 1.4, y + 0.9], [x + 2, y + 0.3], [x - 0.6, y + 0.3]]); shape(p, 1, T.ASH, [[x - 1.3, y + 0.8], [x - 0.9, y - 1.1], [x + 1.3, y - 1.1], [x + 1.5, y + 0.8]], 0.14); p.add(3, T.TOWER_M, [[x - 1.3, y + 0.8], [x + 1.5, y + 0.8], [x + 1.5, y + 1.2], [x - 1.3, y + 1.2]]); const hot = x > -1; for (const u of [-0.45, 0.5]) { p.add(4, hot ? T.LAVA : T.TOWER_D, [[x + u - 0.13, y + 0.6], [x + u - 0.36, y - 0.1], [x + u + 0.04, y - 0.95], [x + u + 0.36, y - 0.1], [x + u + 0.13, y + 0.6]]); if (hot) p.add(5, T.LAVA_H, [[x + u - 0.05, y + 0.5], [x + u - 0.14, y - 0.1], [x + u + 0.04, y - 0.6], [x + u + 0.14, y - 0.1]]); } }
  p.group(); p.add(0, T.GLOW, oval(3.4, -1.6, 3.6, 2.6, 14), HAUCH); p.add(0, T.SHADOW, oval(4, 0.1, 2, 0.4, 10)); // Tiegel im Dreibein
  for (const c of [[[1.6, 0.2], [3.3, -5.4]], [[5.2, 0.2], [3.5, -5.4]], [[3.6, -0.6], [3.4, -5.4]]]) line(p, 1, T.TOWER_M, c, 0.34, 0.26); line(p, 1, T.INK, [[3.4, -5.2], [3.4, -3]], 0.16); hearth(p, 3.4, 0.1, 0.8);
  p.group(); shape(p, 0, T.TOWER_M, chaikin([[2.2, -3], [4.6, -3], [4.3, -1.3], [3.4, -0.9], [2.5, -1.3]], 1), 0.16); p.add(2, T.LAVA, oval(3.4, -3, 1.1, 0.28, 12)); p.add(3, T.LAVA_H, oval(3.3, -3, 0.7, 0.15, 10));
  p.group(); for (let i = 0; i < 8; i++) { const x = -6.8 + i * 0.95 + (i % 3) * 0.1, y = 1.5 + (i % 2) * 0.35; shape(p, 0, i === 5 ? T.EARTH : T.STONE, [[x, y + 0.5], [x - 0.3, y - 0.2], [x + 0.1, y - 1.1], [x + 0.36, y - 0.2], [x + 0.2, y + 0.5]], 0.1); line(p, 2, T.STONE_L, [[x - 0.2, y - 0.2], [x + 0.05, y - 0.9]], 0.12, 0.04); }
  orc(p, 7.2, 1.2, 0.5, -1, { coat: T.BARK_D, edge: T.LAVA }); werkzeug(p, [6, 0.6], [4.9, -0.2], "hammer", 0.2); plume(p, 3.8, -4, 0.8, T.SMOKE); kies(p, 0, 1.9, 8, 0.7, 10, [T.TOWER_M, T.ROCK_D, T.ASH]);
}
/** Ein Mallornblatt, einmal um das Brot der Elben gefaltet, auf Asche. */
export function lembasLeaf(p) {
  soil(p, 0, 0.2, 4.6, 1.5, T.ASH); kies(p, 0, 0.5, 4.4, 1.3, 9, [T.TOWER_M, T.ROCK_D]);
  p.group(); p.add(0, T.SHADOW, chaikin([[-2.6, 0.8], [0, -0.4], [3, 0], [3.2, 0.9], [0.4, 1.4]], 1)); shape(p, 1, T.MALL_M, chaikin([[-3, 0.5], [-2, -0.7], [-0.2, -1.4], [2, -1.2], [3.2, -0.3], [2.2, 0.7], [0.2, 1.1], [-1.8, 0.9]], 2), 0.12);
  p.add(3, T.MALL_L, chaikin([[-2.7, 0.4], [-1.8, -0.6], [-0.2, -1.2], [1.9, -1], [2.9, -0.4], [0.2, -0.3]], 2)); line(p, 4, T.GOLD_D, [[-3.4, 0.7], [-1, -0.1], [2.9, -0.4]], 0.2, 0.06); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) line(p, 4, T.GOLD_D, [[-1.9 + i * 0.95, 0.15 - i * 0.12], [-1.4 + i * 0.95, 0.1 - i * 0.12 + s * 0.6]], 0.1, 0.04);
  for (const u of [-0.9, 0.9]) line(p, 5, T.BARK_L, [[u - 0.15, -1.2], [u + 0.15, 0.9]], 0.11, 0.09, HALB); // alte Knicke
  p.group(); shape(p, 0, T.THATCH, [[-0.3, 0.3], [0.5, -0.5], [1.6, -0.2], [1.3, 0.5], [0.3, 0.7]], 0.09); p.add(2, T.WHITE, [[-0.2, 0.25], [0.5, -0.45], [1.5, -0.2], [0.8, 0.1]]); for (const [x, y] of [[-1, 0.5], [2, 0.3], [-1.5, 0.2]]) p.add(0, T.WHITE, oval(x, y, 0.15, 0.11, 5)); // letzter Bissen
}

// ---------------------------------------------------------------------------------------------- Nurn
/** Schöpfbaum am Graben: Knecht zieht, das Gegengewicht hebt, bitteres Wasser läuft ins Feld. */
export function shadoof(p) {
  soil(p, 0, 0.6, 11, 3, T.BARK);
  p.flat(() => {
  p.group(); shape(p, 0, T.BARK_D, chaikin([[-11, 1.4], [-5, 0.7], [1, 1.1], [1.4, 2], [-5, 1.8], [-11, 2.5]], 2), 0.12); p.add(2, T.WATER, chaikin([[-10.6, 1.7], [-5, 1], [0.6, 1.3], [0.8, 1.8], [-5, 1.5], [-10.6, 2.2]], 2), HALB); // Graben
  });
  for (let i = 0; i < 4; i++) p.flat(() => { p.group(); line(p, 0, T.BARK_D, [[4.4 + i * 0.9, 2.6 - i * 0.9], [9.8 + i * 0.4, 2.4 - i * 0.9]], 0.34, 0.26); for (let k = 0; k < 6; k++) line(p, 1, T.THATCH_D, [[4.9 + i * 0.8 + k * 0.85, 2.5 - i * 0.9], [5 + i * 0.8 + k * 0.85, 1.7 - i * 0.9]], 0.16, 0.05); });
  p.group(); p.add(0, T.SHADOW, oval(3, 0.6, 2, 0.3, 9)); for (const s of [-1, 1]) line(p, 0, T.INK, [[2 + s * 1.1, 0.6], [2, -5.2]], 0.62, 0.5); for (const s of [-1, 1]) line(p, 1, T.BARK, [[2 + s * 1.1, 0.6], [2, -5.2]], 0.42, 0.32);
  p.group(); line(p, 0, T.INK, [[-4.4, -6.8], [6.4, -3.8]], 0.4, 0.62); line(p, 1, T.BARK_L, [[-4.4, -6.8], [6.4, -3.8]], 0.22, 0.42); shape(p, 2, T.STONE, chaikin([[5.3, -4.2], [6.8, -4.4], [7.4, -3.2], [6.6, -2.2], [5.4, -2.6]], 1), 0.14); p.add(4, T.ROCK_D, chaikin([[6.5, -4], [7.2, -3.2], [6.5, -2.4], [6.2, -3]], 1)); line(p, 4, T.THATCH_D, [[5.6, -4.4], [6.8, -2.2]], 0.16);
  line(p, 2, T.THATCH_D, [[-4.3, -6.7], [-4.2, -0.8]], 0.13); krug(p, -4.2, 0.9, 1.5, 1.7, T.BARK, T.BARK_D);
  thrall(p, -5.8, 0.7, 0.56, 1, { tone: T.STONE }); thrall(p, 8.4, 1.6, 0.52, -1, { tone: T.SAND_D });
  p.group(); line(p, 0, T.BARK_L, [[6.9, -0.9], [6.2, 1.9]], 0.17); shape(p, 1, T.STONE, [[5.6, 1.7], [6.6, 1.8], [6.5, 2.4], [5.7, 2.2]], 0.09);
}
/** Aufgegebener Kahn am bitteren Meer, der Boden weiß vom Salz. */
export function bitterBoat(p) {
  soil(p, 0, 0.6, 8.4, 2.4, T.STONE);
  p.group(); p.add(0, T.SHADOW, [[-5.6, 1.2], [5.8, 1.4], [7, 0.4], [-4, 0.2]]); shape(p, 1, T.BARK_D, chaikin([[-6.4, -2.2], [-4.6, 0.4], [-2, 1.2], [2.8, 1.2], [5, 0.2], [6.2, -2.6], [3.6, -1.6], [-3.8, -1.4]], 1), 0.18);
  p.add(3, T.TOWER_D, chaikin([[-5.4, -1.8], [-3.6, -1.1], [3.4, -1.2], [5.4, -2.1], [3, -0.8], [-3.2, -0.6]], 1)); for (const [a, b] of [[-0.35, 0.1], [0.2, 0.6]]) line(p, 3, T.BARK, chaikin([[-4.8, a - 0.2], [-1, b + 0.2], [2.8, b + 0.2], [5, a - 0.4]], 1, false), 0.16, 0.08);
  p.add(4, T.INK, [[0.8, 0.9], [1.1, -0.2], [2.4, -0.3], [2.6, 0.9]]); line(p, 5, T.BARK_L, [[1.6, -0.6], [1.7, 1.1]], 0.22); // Loch, dahinter eine Spante
  p.add(5, T.WHITE_D, chaikin([[-4.4, 0.2], [-2, 0.8], [0.6, 0.9], [0.4, 1.2], [-2.2, 1.15], [-4.2, 0.6]], 1), HALB); p.add(5, T.WHITE_D, chaikin([[2.8, 0.9], [4.6, 0], [4.8, 0.3], [3, 1.2]], 1), HALB); // Salzrand
  p.group(); line(p, 0, T.BARK, [[-2, -1], [-3.4, -5]], 0.26, 0.14); line(p, 0, T.THATCH_D, chaikin([[-3.4, -4.9], [-1, -3], [1.4, -1.4]], 1, false), 0.1); line(p, 0, T.BARK_L, [[-6.6, 1.8], [-1, 2.2]], 0.24, 0.18); shape(p, 1, T.BARK_L, [[-7.4, 1.4], [-6.4, 1.5], [-6.4, 2.1], [-7.4, 2.1]], 0.1);
  // leere Reuse
  p.group(); shape(p, 0, T.THATCH_D, chaikin([[2.6, 2.4], [3, 1.4], [5.4, 1.3], [6.6, 1.9], [5.4, 2.6]], 1), 0.12); for (let i = 0; i < 4; i++) line(p, 2, T.BARK_D, [[3.3 + i * 0.75, 1.45], [3.3 + i * 0.75, 2.45]], 0.1); line(p, 2, T.BARK_D, [[2.8, 1.9], [6.4, 1.95]], 0.09); p.add(3, T.INK, oval(2.95, 1.9, 0.24, 0.42, 8));
  kies(p, 0, 1.8, 7, 0.9, 12, [T.WHITE_D, T.STONE_L, T.STONE]);
}
