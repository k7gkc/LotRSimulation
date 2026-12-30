/**
 * Zweite Fassung der zwölf schwächsten Motive aus der ersten Runde. Was falsch war: helle Platten als Boden, alles
 * gleich groß und gleichmäßig gereiht, bei Nacht ohne Umriss. Hier läuft jeder Fuß weich aus, vorn liegt etwas davor.
 */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape, soil } from "../../hires_kit.js";
import { jars } from "./bau.js";
import { HALB, LASUR, SCHEIN, fels, fuss, halme, kies, krug, r, rad, reif, werkzeug } from "./nah_teile.js";
import { prints, southron, tube } from "./wesen.js";

export const WEICH = fx({ soft: true, a: 0.85 });
/** Weiche Wehe aus Sand, Erde oder Asche, ohne Rand. */
export const wehe = (p, x, y, rx, ry, tone, f = WEICH) => p.add(0, tone, chaikin([[x - rx, y + ry * 0.2], [x - rx * 0.6, y - ry * 0.7], [x - rx * 0.1, y - ry], [x + rx * 0.5, y - ry * 0.6], [x + rx, y + ry * 0.1], [x + rx * 0.4, y + ry * 0.8], [x - rx * 0.5, y + ry]], 2), f);
/** Langer Schlagschatten nach rechts hinten. */
const wurf = (p, x0, x1, y, h) => p.add(0, T.SHADOW, [[x0, y], [x1, y + 0.1], [x1 + h * 0.55, y - h * 0.24], [x0 + h * 0.6, y - h * 0.26]]);

// ---------------------------------------------------------------------------------------------- Mordor
/** Überwachsener Hügel aus Feldsteinen, darauf ein Helm mit Seevogelschwingen, eine geborstene Lanze, ein Schild. */
export function kingCairn(p) {
  soil(p, 0, 0.8, 8.6, 2.6, T.EARTH); p.group(); wurf(p, -5.4, 5.4, 1, 6);
  shape(p, 0, T.EARTH, chaikin([[-7, 1.4], [-5.2, -0.6], [-2.6, -2.4], [0.4, -3], [3.2, -2.2], [5.4, -0.4], [7, 1.4]], 2), 0.1);
  const reihen = [[-2.2, 0.2, 3.4, 7, 0.9], [-1, -0.2, 5.2, 8, 1.15], [0.2, 0.3, 6.2, 8, 1.35], [1.4, -0.4, 6.6, 7, 1.2]];
  for (const [y, x, w, n, k] of reihen) for (let i = 0; i < n; i++) { if (p.rng() < 0.22) continue; const s = k * r(p, 0.55, 1.5), t = [T.STONE, T.ROCK_D, T.STONE, T.CAIRN][Math.floor(p.rng() * 4)]; fels(p, x + lerp(-w, w, (i + 0.5) / n) + r(p, -0.4, 0.4), y + r(p, -0.35, 0.35), s * 1.5, s, t, t === T.STONE ? T.ASH : T.TOWER_M, t === T.STONE ? T.STONE_L : T.STONE, 0.11); }
  p.group(); for (const [x, y, w] of [[-3.8, 0, 1.3], [1.8, -1.4, 1], [4.2, 0.8, 1.2]]) p.add(0, T.MOSS, chaikin([[x - w, y], [x - w * 0.3, y - 0.34], [x + w * 0.8, y - 0.18], [x + w * 0.4, y + 0.2]], 1), HALB);
  // Lanze, das Banner hängt nass herunter
  p.group(); line(p, 0, T.INK, [[2.6, -1], [4.2, -8]], 0.42, 0.34); line(p, 1, T.BARK_L, [[2.6, -1], [4.2, -8]], 0.24, 0.18); shape(p, 1, T.STONE_L, chaikin([[4, -7.6], [4.8, -7.3], [4.9, -5.6], [4.6, -4.2], [4.9, -3.2], [4.2, -3.8], [3.9, -2.9], [3.6, -4.4], [3.7, -6]], 1), 0.12); for (const c of [[[4.1, -7], [4, -5.2], [4.2, -3.8]], [[4.6, -6.8], [4.5, -5]]]) line(p, 3, T.ROCK_D, c, 0.17, 0.05);
  // Hoher Helm der Könige von der Seite, eine Schwinge aufrecht nach hinten
  p.group(); p.add(0, T.SHADOW, oval(-1, -2.5, 1.7, 0.4, 10)); shape(p, 1, T.STONE_L, chaikin([[-2.3, -2.7], [-2.4, -4.2], [-1.8, -5.6], [-0.7, -6], [0.2, -5.2], [0.4, -3.8], [0.2, -2.6], [-0.4, -2.6], [-0.5, -3.7], [-1.2, -3.8], [-1.3, -2.5]], 1), 0.14); p.add(3, T.STONE, [[-0.6, -5.8], [0.1, -5.1], [0.3, -3.8], [0.1, -2.7], [-0.3, -2.7], [-0.4, -4]]); line(p, 4, T.GOLD_D, [[-2.3, -4.2], [-1, -4.4], [0.3, -4.1]], 0.24);
  for (const [a, b, w] of [[3.1, -6.4, 0.6], [2.6, -7.3, 0.66], [1.9, -8, 0.66]]) shape(p, 5, T.WHITE, tube([[-0.7, -4.4, 0.42], [lerp(-0.7, a, 0.5), lerp(-4.4, b, 0.42), w], [a, b, 0.1]], 2), 0.09); // liegt an der Schläfe an und zieht nach hinten
  p.group(); shape(p, 0, T.TOWER_M, chaikin([[-6, 1.7], [-6, -0.4], [-4.6, -1.1], [-3.4, -0.2], [-3.6, 1.7]], 1), 0.13); line(p, 2, T.STONE_L, [[-4.8, 1.5], [-4.7, -0.4]], 0.15); for (const s of [-1, 1]) for (const y of [0.9, 0.2]) line(p, 2, T.STONE_L, [[-4.75, y], [-4.75 + s * 0.6, y - 0.5]], 0.12); // Schild, halb im Boden
  halme(p, -5, 2, 9, 1.6, T.THATCH_D, 1.5); halme(p, 1, 2, 7, 1.2, T.LEAF_D, 2.4); halme(p, 5.6, 1.8, 8, 2, T.THATCH_D, 1.4); kies(p, 0, 2, 7, 0.6, 7);
}
/** Dichtes Dornengestrüpp, in der Mitte aufgerissen: Hier sind zwei hineingesprungen. */
export function thornLeap(p) {
  soil(p, 0, 0.4, 7.4, 2, T.MORD_D); p.group(); p.add(0, T.SHADOW, chaikin([[-7, 0.8], [-3, -0.4], [3, -0.4], [8, 0.4], [4, 1.4], [-4, 1.5]], 2), HALB);
  const ranke = (x, h, w, l, t, hell) => { const c = chaikin([[x, r(p, 0, 0.7)], [x + w * 0.3, -h], [x + w * 0.8, -h * 0.9], [x + w, -h * 0.25]], 2, false); line(p, l, T.INK, c, 0.4, 0.14); line(p, l + 1, t, c, 0.26, 0.07); for (let i = 1; i < c.length - 1; i += 2) line(p, l + 2, hell, [c[i], [c[i][0] + (i % 4 > 1 ? 0.36 : -0.3), c[i][1] - 0.32]], 0.14, 0.03); };
  p.card(0, 0.7, () => {
  p.group(); for (let i = 0; i < 15; i++) { const x = -6 + i * 0.86; if (Math.abs(x) < 1.7) continue; ranke(x, r(p, 2.4, 4), (i % 2 ? 1 : -1) * r(p, 1.2, 2.8), 0, T.BARK_D, T.BARK); }
  p.group(); for (let i = 0; i < 11; i++) { const x = -5.6 + i * 1.15; if (Math.abs(x) < 1.5) { ranke(x, 0.9, (i % 2 ? 1 : -1) * 2, 0, T.BARK, T.THATCH_D); continue; } ranke(x, r(p, 1.4, 2.8), (x < 0 ? 1 : -1) * r(p, -1.6, 2.4), 0, i % 3 ? T.BARK : T.EARTH, T.THATCH_D); }
  p.group(); for (const [x, y, a] of [[-0.9, 0.2, 0.5], [0.4, -0.1, -0.4], [1.1, 0.7, 0.3]]) { line(p, 0, T.BARK, [[x - 1, y + a], [x, y]], 0.24); line(p, 1, T.THATCH, [[x, y], [x + 0.26, y - 0.1]], 0.3, 0.16); } // helle Bruchstellen
  // Streifen vom grauen Mantel, über zwei Ranken gezogen
  p.group(); shape(p, 0, T.STONE_L, chaikin([[1.6, -2.7], [2.5, -2.4], [3.6, -2.9], [4.3, -2.6], [4.2, -1.9], [3.9, -0.7], [3.6, -1.6], [3.2, -1.9], [2.9, -0.4], [2.5, -1.7], [2, -1.9]], 1), 0.11); p.add(2, T.STONE, [[2.5, -2.3], [3.5, -2.7], [3.3, -2], [2.9, -0.7], [2.6, -1.7]]); for (const [x, y] of [[2.9, -0.4], [3.9, -0.7]]) line(p, 2, T.STONE_L, [[x, y], [x + 0.1, y + 0.6]], 0.09, 0.03);
  }, { slim: 0.7 });
  p.flat(() => {
  p.group(); for (let i = 0; i < 4; i++) fuss(p, 0.6 + i * 1.5, 1.7 - (i % 2) * 0.5, -0.05, 0.5, T.INK, LASUR);
  });  kies(p, 0, 1.6, 6.4, 0.6, 9, [T.ROCK_D, T.ASH]);
}
/** In grauer Asche: zwei Fährten nebeneinander, eine Kuhle, dann nur noch eine, doppelt so tief. */
export function oneTrack(p) {
  p.group(); wehe(p, 0, 0, 9.4, 2.9, T.ASH); wehe(p, 0.4, -0.1, 7.4, 1.9, T.STONE, SCHEIN);
  const tritt = (x, y, a, s, tief) => { if (tief) { p.group(); p.add(0, T.STONE_L, chaikin(oval(x - 0.1 * s, y + 0.3 * s, 1.3 * s, 0.46 * s, 12), 1), LASUR); p.group(); } fuss(p, x, y, a, s, tief ? T.INK : T.TOWER_D, null); };
  p.group(); for (let i = 0; i < 4; i++) { tritt(-8 + i * 1.9, 1.2 - i * 0.1 + (i % 2) * 0.95, -0.08, 0.84); }
  for (let i = 0; i < 3; i++) { const x = -7 + i * 1.8, y = -0.8 - i * 0.06; line(p, 3, T.TOWER_D, chaikin([[x - 0.8, y + 0.5], [x, y + 0.36], [x + 0.9, y + 0.5]], 1, false), 0.42, 0.16); p.add(4, T.TOWER_D, oval(x + 0.7, y - 0.1, 0.34, 0.24, 8)); for (let k = 0; k < 4; k++) line(p, 4, T.TOWER_D, [[x + 0.85, y - 0.24 + k * 0.1], [x + 1.45, y - 0.5 + k * 0.24]], 0.16, 0.06); } // Hände und schleifende Knie
  p.add(3, T.STONE_L, chaikin([[-1.4, 1.3], [-0.4, 1.8], [1.4, 1.5], [1.7, 0.6], [0.6, 1.2]], 1), HALB); p.add(4, T.TOWER_M, chaikin([[-1.5, 0.4], [-0.8, -0.8], [0.8, -0.9], [1.5, 0.2], [0.8, 1.1], [-0.6, 1.2]], 2)); p.add(5, T.TOWER_D, chaikin([[-0.8, 0.4], [-0.3, -0.5], [0.8, -0.4], [0.9, 0.4], [0.1, 0.8]], 1), HALB); // Kuhle, in der er lag
  for (let i = 0; i < 3; i++) tritt(3 + i * 2.5, 0.5 - i * 0.5 + (i % 2) * 1.1, -0.2, 1.25, true);
  kies(p, 0, 0.2, 9, 2.3, 14, [T.TOWER_M, T.ROCK_D, T.STONE]);
}
/** Kopf eines Geiers von der Seite, kahl, mit schwerem Haken und Federkrause. */
function geier(p, x, y, k, s, t, hell) {
  const at = (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]);
  for (let i = 0; i < 5; i++) shape(p, 0, i % 2 ? T.ROCK_D : t, at([[-1.5 + i * 0.5, 1.5], [-1.7 + i * 0.62, 2.7], [-0.8 + i * 0.5, 1.7]]), 0.09);
  shape(p, 2, t, at(chaikin([[-1, 2], [-0.95, 0.6], [-1, -0.4], [-0.3, -1.2], [0.7, -1.1], [1.5, -0.5], [2.5, -0.3], [3, 0.5], [2.8, 1.7], [2.3, 0.9], [1.4, 0.7], [0.7, 0.8], [0.7, 2]], 1)), 0.13);
  p.add(4, hell, at(chaikin([[-0.8, -0.3], [-0.2, -1], [0.7, -0.9], [1.4, -0.4], [0.4, -0.4]], 1))); line(p, 4, T.INK, at([[1.3, 0.35], [2.4, 0.3]]), 0.12, 0.05); p.add(5, T.INK, at(oval(0.75, -0.25, 0.36, 0.3, 8))); p.add(6, T.WINDOW, at(oval(0.8, -0.22, 0.2, 0.17, 7)));
}
/** Die beiden Wächter: auf jedem Thron drei verwachsene Leiber mit Geierköpfen, Krallen auf den Knien. */
export function twoWatchers(p) {
  soil(p, 0, 0.6, 9.6, 2, T.MORD_M); p.group(); for (let i = 0; i < 3; i++) shape(p, i * 2, i % 2 ? T.ROCK_D : T.ASH, [[-2.4 - i * 0.4, 0 + i * 0.6], [2.4 + i * 0.4, 0 + i * 0.6], [2.6 + i * 0.4, 0.6 + i * 0.6], [-2.6 - i * 0.4, 0.6 + i * 0.6]], 0.12);
  for (const m of [-1, 1]) {
    const x = m * 5.6; p.group(); wurf(p, x - 2.4, x + 2.6, 0.5, 6);
    shape(p, 1, T.TOWER_M, [[x - 2.6, 0.5], [x - 2.5, -6], [x - 1.4, -7.2], [x + 1.4, -7.2], [x + 2.5, -6], [x + 2.6, 0.5]], 0.17); p.add(3, T.TOWER_D, [[x + 1.2, 0.5], [x + 1.2, -7], [x + 1.4, -7.1], [x + 2.4, -6], [x + 2.5, 0.5]]); line(p, 3, T.STONE, [[x - 2.4, -5.9], [x - 1.4, -7]], 0.2, 0.1); // Lehne
    shape(p, 4, T.ASH, chaikin([[x - 2.2, -1.4], [x - 2.4, -4], [x - 1.2, -5.8], [x + 1.2, -5.8], [x + 2.4, -4], [x + 2.2, -1.4]], 1), 0.16); p.add(6, T.TOWER_M, chaikin([[x + 0.8, -1.5], [x + 0.8, -5.4], [x + 2.2, -4], [x + 2, -1.5]], 1)); for (const u of [-1.4, -0.7, 0, 0.7]) line(p, 7, T.HATCH, [[x + u * 0.8, -5], [x + u * 1.2, -1.8]], 0.15, 0.05);
    p.group(); geier(p, x - 1.5, -6.2, 0.86, -1, T.ASH, T.STONE); geier(p, x + 1.5, -6.2, 0.86, 1, T.TOWER_M, T.ROCK_D); p.group(); // seitliche Köpfe
    shape(p, 0, T.ASH, chaikin([[x - 1.1, -5], [x - 1, -7.2], [x - 0.9, -8.6], [x, -9.2], [x + 0.9, -8.6], [x + 1, -7.2], [x + 1.1, -5], [x, -4.6]], 1), 0.14); p.add(2, T.STONE, chaikin([[x - 0.8, -7.4], [x - 0.75, -8.4], [x, -8.9], [x + 0.1, -8.2], [x - 0.3, -7.2]], 1)); shape(p, 3, T.STONE, chaikin([[x - 0.42, -7.9], [x + 0.42, -7.9], [x + 0.3, -6.8], [x, -6], [x - 0.3, -6.8]], 1), 0.1); for (const u of [-0.55, 0.55]) { p.add(5, T.INK, oval(x + u, -8, 0.3, 0.22, 7)); p.add(6, T.WINDOW, oval(x + u * 0.96, -7.97, 0.17, 0.13, 6)); } // mittlerer Kopf, Blick nach vorn
    p.group(); shape(p, 0, T.ROCK_D, [[x - 2.7, 0.7], [x - 2.6, -1.5], [x + 2.6, -1.5], [x + 2.7, 0.7]], 0.16); p.add(2, T.TOWER_M, [[x + 1, 0.7], [x + 1, -1.5], [x + 2.6, -1.5], [x + 2.7, 0.7]]); line(p, 3, T.STONE, [[x - 2.5, -1.4], [x + 2.4, -1.4]], 0.17, 0.1);
    for (const u of [-1.4, 1.4]) { shape(p, 3, T.ASH, chaikin([[x + u - 0.7, -1.3], [x + u - 0.5, -2.8], [x + u + 0.5, -2.8], [x + u + 0.7, -1.3]], 1), 0.12); for (const v of [-0.45, 0, 0.45]) shape(p, 5, T.STONE, tube([[x + u + v * 0.8, -1.8, 0.3], [x + u + v, -1.2, 0.26], [x + u + v * 1.1, -0.6, 0.06]], 0), 0.07); }
    fels(p, x - 2.6, 1.2, 1.4, 0.8, T.ROCK_D, T.TOWER_M, T.STONE); fels(p, x + 2.5, 1.3, 1.1, 0.6, T.ROCK_D, T.TOWER_M, T.ASH);
  }
  kies(p, 0, 1.7, 8.6, 0.7, 12, [T.ROCK_D, T.TOWER_M, T.ASH]);
}
/** Auf schwarzem Tuch: ein Kettenhemd, der gefaltete Mantel mit Blattspange, ein kurzes Schwert. */
export function hostagePledge(p) {
  soil(p, 0, 0.3, 7.2, 2.4, T.EARTH);
  p.flat(() => {
  p.group(); shape(p, 0, T.TOWER_D, chaikin([[-6.4, 1.4], [-6, -1.6], [-3.4, -2.9], [1.4, -2.7], [5.4, -2.2], [6.2, 0], [5.6, 2], [2.2, 1.9], [0, 2.7], [-3.6, 2.2]], 1), 0.13); for (const c of [[[-5.8, -1.4], [-5.2, 0.4], [-5.8, 1.4]], [[5.6, -1.8], [5, -0.2], [5.5, 1.6]], [[-0.4, 1.4], [0.4, 2], [0, 2.6]]]) line(p, 2, T.ROCK_D, c, 0.2, 0.05);
  // Hemd mit ausgebreiteten Ärmeln, gezackter Saum, Halsausschnitt
  p.group(); const hemd = [[-3.9, -2.4], [-2.9, -2.6], [-2.4, -2.2], [-1.8, -2.6], [-0.8, -2.4], [0.7, -0.9], [0, -0.2], [-0.9, -0.9], [-0.8, 1.4], [-1.3, 1.1], [-1.8, 1.6], [-2.4, 1.2], [-2.9, 1.6], [-3.4, 1.2], [-3.9, 1.5], [-3.8, -0.9], [-4.8, -0.1], [-5.5, -0.8]]; shape(p, 0, T.WHITE, hemd, 0.15); p.add(2, T.STONE_L, [[-1.6, 1.3], [-1.6, -2.2], [-0.9, -2.3], [0.5, -0.9], [0, -0.4], [-1, -1.1], [-1, 1.2]]); p.add(3, T.TOWER_D, chaikin([[-2.9, -2.6], [-2.4, -1.7], [-1.8, -2.6]], 1));
  for (let i = 0; i < 6; i++) line(p, 3, T.ROCK_D, Array.from({ length: 11 }, (_, k) => [-3.7 + k * 0.28, -1.3 + i * 0.46 + (k % 2) * 0.16]), 0.09, 0.09, HALB); for (const [a, b] of [[-4.7, -1.2], [-0.6, -1.4]]) for (let i = 0; i < 2; i++) line(p, 3, T.ROCK_D, [[a, b + i * 0.4], [a + 0.7, b + 0.1 + i * 0.4]], 0.09, 0.09, HALB);
  p.group(); shape(p, 0, T.STONE, chaikin([[1.4, 0.2], [1.5, -1.9], [2.6, -2.2], [4.8, -1.8], [5, -0.4], [4.4, 0.5], [2.6, 0.7]], 1), 0.14); p.add(2, T.ROCK_D, chaikin([[3.4, 0.5], [3.7, -1.9], [4.7, -1.6], [4.8, -0.4], [4.3, 0.4]], 1)); line(p, 3, T.STONE_L, chaikin([[1.7, -1.4], [2.8, -1.6], [3.4, -1.4]], 1, false), 0.24, 0.08); shape(p, 4, T.LEAF_M, [[2, -0.6], [2.5, -1.3], [3.2, -1.1], [3, -0.5], [2.4, -0.2]], 0.1); line(p, 6, T.WHITE, [[2.1, -0.5], [3, -1]], 0.13, 0.05); // Mantel und Lórienblatt
  p.group(); line(p, 0, T.INK, [[-0.8, 2.1], [5.2, 1.1]], 0.62, 0.16); line(p, 1, T.WHITE_D, [[0.4, 1.9], [5, 1.13]], 0.42, 0.1); line(p, 2, T.STONE, [[0.5, 1.98], [4.6, 1.26]], 0.13, 0.05); line(p, 2, T.BARK, [[-0.9, 2.12], [0.2, 1.93]], 0.34); line(p, 3, T.GOLD_D, [[0.1, 1.3], [0.35, 2.55]], 0.3); p.add(3, T.GOLD_D, oval(-1.05, 2.15, 0.24, 0.24, 8));
  });
  prints(p, [[6.8, -1.4], [5, -3.2], [1, -3.8]], 0.9, 0.3, T.INK); kies(p, 0, 0.4, 7, 2.6, 7, [T.ROCK_D, T.STONE]);
}
/** Winde des Tores: Die Glieder hängen durch, liegen im Dreck, laufen auf die Trommel. */
export function gateChain(p) {
  soil(p, -1, 0.8, 11.4, 3, T.MORD_M);
  p.group(); p.add(0, T.INK, chaikin([[-11.4, 1.2], [-6, 0.6], [1, 0.4], [1.4, 1.2], [-5, 1.9], [-11, 2.3]], 2), LASUR);
  const bahn = (u) => { const x = lerp(-11, 5.6, u); return [x, x < 0.4 ? 1.2 + Math.sin(u * 9) * 0.14 : 1.2 - Math.pow((x - 0.4) / 5.2, 1.5) * 4.4]; };
  p.group(); for (let i = 0; i < 15; i++) { const [x, y] = bahn(i / 14), [u, v] = bahn((i + 0.6) / 14), a = Math.atan2(v - y, u - x), c = Math.cos(a), n = Math.sin(a), at = (pts) => pts.map(([q, w]) => [x + q * c - w * n, y + q * n + w * c]); if (i % 2) continue; p.add(0, T.SHADOW, oval(x + 0.3, y + 0.5, 1.1, 0.3, 9), HALB); shape(p, 1, T.STONE, at(oval(0, 0, 1.16, 0.62, 14)), 0.15); p.add(3, T.TOWER_D, at(oval(0, 0, 0.66, 0.24, 11))); line(p, 3, T.STONE_L, at([[-0.7, -0.4], [0, -0.5], [0.6, -0.42]]), 0.14, 0.06); }
  for (let i = 1; i < 14; i += 2) { const [x, y] = bahn(i / 14), [u, v] = bahn((i + 0.6) / 14), a = Math.atan2(v - y, u - x), q = [Math.cos(a) * 0.82, Math.sin(a) * 0.82]; line(p, 4, T.INK, [[x - q[0], y - q[1]], [x + q[0], y + q[1]]], 0.62); line(p, 5, i % 4 === 1 ? T.ROCK_D : T.ASH, [[x - q[0] * 0.92, y - q[1] * 0.92], [x + q[0] * 0.92, y + q[1] * 0.92]], 0.4); line(p, 6, T.STONE_L, [[x - q[0] * 0.7, y - q[1] * 0.7 - 0.1], [x + q[0] * 0.5, y + q[1] * 0.5 - 0.1]], 0.1, 0.04); }
  // Trommel zwischen zwei Böcken, die Kette liegt darauf in Lagen
  p.group(); wurf(p, 3.4, 9.6, 1.6, 5); for (const x of [9, 4]) { if (x === 4) { shape(p, 4, T.BARK, [[4, -5], [9, -5], [9, -2.2], [4, -2.2]], 0.17); p.add(6, T.BARK_D, rect(4, -3, 9, -2.2)); for (let i = 0; i < 4; i++) { shape(p, 7, i % 2 ? T.ASH : T.STONE, chaikin([[4.9 + i, -5.3], [5.6 + i, -5.3], [5.9 + i, -2], [5.2 + i, -2]], 1), 0.13); line(p, 9, T.STONE_L, [[5.1 + i, -5], [5.3 + i, -3.4]], 0.14, 0.05); } } for (const s of [-1, 1]) { line(p, x === 4 ? 10 : 0, T.INK, [[x + s * 1.4, 1.5], [x, -5.6]], 0.78, 0.6); line(p, x === 4 ? 11 : 1, T.TOWER_M, [[x + s * 1.4, 1.5], [x, -5.6]], 0.54, 0.4); } line(p, x === 4 ? 12 : 2, T.ROCK_D, [[x - 1.3, 1.1], [x - 0.1, -5.2]], 0.16, 0.06); }
  p.group(); for (const [a, b] of [[-2.4, -1.4], [1.2, -2.6], [2.4, 1.3], [-1.2, 2.5]]) { line(p, 0, T.INK, [[4, -3.6], [4 + a, -3.6 + b]], 0.44, 0.36); line(p, 1, T.BARK_L, [[4, -3.6], [4 + a, -3.6 + b]], 0.26, 0.2); } shape(p, 2, T.STONE, oval(4, -3.6, 0.66, 0.66, 12), 0.14); p.add(4, T.INK, oval(4, -3.6, 0.22, 0.22, 7)); // Drehkreuz für Trolle
  krug(p, -2.2, -0.7, 1.8, 2, T.TOWER_M, T.TOWER_D); p.group(); for (const [x, y] of [[-9, -1], [-6.4, -1.6], [0.8, -1.4]]) { p.add(0, T.INK, chaikin([[x - 1, y], [x - 0.7, y - 0.6], [x + 0.6, y - 0.6], [x + 0.9, y + 0.1], [x, y + 0.5]], 1), HALB); for (let k = 0; k < 3; k++) p.add(0, T.INK, oval(x + 1.15, y - 0.45 + k * 0.4, 0.26, 0.17, 6), HALB); } // Trolltritte
  fels(p, 9.6, 2.1, 2.2, 1.3, T.ROCK_D, T.TOWER_M, T.STONE); kies(p, -3, 1.9, 8, 0.9, 13, [T.ROCK_D, T.TOWER_M, T.STONE]);
}
/** Eingang einer Knechtsbaracke: am Pfosten die Kerben, auf der Schwelle ein handgroßes Pferd aus Holz. */
export function tallyPost(p) {
  soil(p, 0, 0.6, 7.4, 2.2, T.EARTH); p.group(); wurf(p, -6.2, 5.6, 0.6, 5);
  for (let i = 0; i < 12; i++) { const x = -6.4 + i, h = 4.9 + r(p, -0.5, 0.4) - Math.max(0, i - 8) * 0.35; if (i > 5 && i < 9) continue; shape(p, 1, [T.ROCK_D, T.EARTH, T.BARK][i % 3], [[x, 0.5 + r(p, -0.2, 0.2)], [x + r(p, -0.1, 0.1), -h], [x + 0.9, -h + r(p, -0.3, 0.3)], [x + 0.95, 0.5]], 0.12); line(p, 3, T.HATCH, [[x + 0.4, -h + 0.7], [x + 0.5, -0.5]], 0.1, 0.05); }
  p.add(2, T.INK, [[-0.6, 0.5], [-0.6, -5], [2.8, -5], [2.8, 0.5]]); p.add(3, T.TOWER_M, [[1.5, 0.5], [1.7, -3.6], [2.8, -4], [2.8, 0.5]], HALB); // offen, drinnen Dunkel
  shape(p, 5, T.THATCH_D, chaikin([[-7.6, -4.2], [-6.4, -6.4], [-1, -7.4], [4.6, -6.6], [6.4, -4.2], [5, -4.5], [3.4, -4.1], [1, -4.7], [-1.4, -4.2], [-4, -4.7]], 1), 0.16); for (let i = 0; i < 19; i++) { const x = -6.6 + i * 0.66; line(p, 7, i % 3 ? T.HATCH : T.THATCH, [[lerp(-0.6, x, 0.72), -6.7 + Math.abs(x + 0.6) * 0.08], [x, -4.4 + (i % 2) * 0.25]], 0.13, 0.05); } // Strohdach
  p.group(); shape(p, 0, T.BARK, [[-1.6, 0.8], [-1.5, -5], [-0.3, -5], [-0.3, 0.8]], 0.16); p.add(2, T.BARK_L, [[-1.5, 0.7], [-1.42, -4.9], [-1.1, -4.9], [-1.1, 0.7]]); shape(p, 0, T.BARK_D, [[2.6, 0.7], [2.6, -5], [3.3, -5], [3.3, 0.7]], 0.14);
  for (let g = 0; g < 7; g++) { const y = 0.2 - g * 0.66, t = g > 4 ? T.THATCH : T.INK; for (let k = 0; k < 4; k++) line(p, 3, t, [[-1.4 + k * 0.24, y], [-1.4 + k * 0.24, y - 0.42]], 0.11); if (g < 6) line(p, 4, t, [[-1.46, y - 0.06], [-0.5, y - 0.38]], 0.11); }
  shape(p, 3, T.ROCK_D, chaikin([[-0.9, 0.9], [-0.7, 0.4], [3, 0.4], [3.4, 0.9], [1, 1.3]], 1), 0.12); // Schwelle
  p.group(); p.add(0, T.SHADOW, oval(-3, 1.6, 1.4, 0.25, 9)); shape(p, 1, T.THATCH, chaikin([[-4, 1.6], [-3.9, 0.7], [-4, 0.2], [-3, 0.3], [-2.4, -0.3], [-2.1, -0.9], [-1.6, -0.7], [-1.2, -0.3], [-1.4, 0], [-1.9, 0], [-2.1, 0.6], [-2, 1.6], [-2.4, 1.6], [-2.5, 0.9], [-3.5, 0.9], [-3.6, 1.6]], 1), 0.11); line(p, 3, T.BARK, [[-2.2, -0.8], [-2.8, 0.2]], 0.16, 0.06); line(p, 3, T.BARK, [[-4, 0.3], [-4.3, 1]], 0.16, 0.05); for (let i = 0; i < 6; i++) line(p, 1, T.THATCH, [[-4.6 + i * 0.6, 2 - (i % 2) * 0.2], [-4.2 + i * 0.6, 1.9 - (i % 2) * 0.2]], 0.13, 0.05); // Schnitzpferd, Späne
  p.group(); shape(p, 0, T.BARK_L, chaikin([[3.8, 1.2], [5.4, 1.2], [5.1, 1.9], [4.1, 1.9]], 1), 0.12); p.add(2, T.BARK_D, oval(4.6, 1.25, 0.66, 0.18, 10)); line(p, 2, T.THATCH_D, [[4.9, 1.2], [5.8, 0.6]], 0.17, 0.12); halme(p, -6.4, 1, 6, 1.4); halme(p, 5.8, 0.8, 7, 1.6); kies(p, 0, 1.9, 6.4, 0.5, 8, [T.ROCK_D, T.EARTH]);
}

// ---------------------------------------------------------------------------------------------- Harad
/** Kaimauer der Númenórer: Lagen großer Blöcke, die im Sand verschwinden, ein Eisenring, daran ein Kahn. */
export function numenorRing(p) {
  soil(p, 0, 0.8, 10.4, 2.6, T.SAND_D); p.group(); wurf(p, -7.4, 6.4, 1.2, 5);
  const lagen = [[-0.2, [-8.2, -5.4, -2.2, 1.4, 4.6, 7]], [-2.1, [-6.8, -3.8, -1.2, 2.4, 5.8]], [-4, [-6.2, -2.8, 0.6, 3.4]], [-5.7, [-5.2, -2.4]]];
  for (const [n, [y, xs]] of lagen.entries()) for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + 0.05, b = xs[i + 1] - 0.05, k = r(p, -0.12, 0.12), t = (n + i) % 3 === 0 ? T.STONE_L : T.STONE; shape(p, 1 + n * 3, t, [[a, y + 1.5], [a + r(p, 0, 0.2), y - 0.4 + k], [b - r(p, 0, 0.3), y - 0.4 - k], [b, y + 1.5]], 0.14); p.add(3 + n * 3, T.ASH, [[lerp(a, b, 0.72), y + 1.5], [lerp(a, b, 0.8), y - 0.3], [b - 0.1, y - 0.3], [b, y + 1.5]], HALB); line(p, 3 + n * 3, T.WHITE_D, [[a + 0.3, y - 0.28 + k], [b - 0.7, y - 0.3 - k]], 0.15, 0.05); if (p.rng() < 0.5) line(p, 3 + n * 3, T.HATCH, [[a + 0.8, y - 0.2], [a + 1.2, y + 0.4], [a + 0.9, y + 1.1]], 0.13, 0.04); }
  p.group(); for (let i = 0; i < 7; i++) line(p, 0, T.TOWER_M, chaikin([[-5.4 + i * 0.52, -1.4], [-5.3 + i * 0.52, -2.2], [-5.05 + i * 0.52, -1.9 + (i % 3) * 0.2]], 1, false), 0.13, 0.06); // Schrift, nur Striche
  shape(p, 1, T.TOWER_M, chaikin([[-0.7, -2.7], [-0.6, -4], [1.2, -4], [1.3, -2.7]], 1), 0.14); reif(p, 3, T.INK, 0.3, -1.2, 1.8, 2, 0.74); reif(p, 4, T.EARTH, 0.3, -1.2, 1.8, 2, 0.5); line(p, 5, T.THATCH_D, Array.from({ length: 9 }, (_, i) => [0.3 + Math.cos(2.5 + i * 0.2) * 1.9, -1.2 + Math.sin(2.5 + i * 0.2) * 2.1]), 0.17, 0.05); p.add(5, T.BARK, chaikin([[-0.4, 0.9], [0.4, 1], [0.6, 1.6], [0, 2]], 1), HALB); // Rost läuft herunter
  p.group(); wehe(p, -5.6, 1.2, 4.6, 1, T.SAND); wehe(p, 1.4, 1.4, 4.4, 0.7, T.SAND, SCHEIN); fels(p, 6.8, 1.6, 2, 1.3, T.STONE, T.ASH, T.STONE_L); fels(p, 5, 2, 1.3, 0.8, T.STONE, T.ASH, T.STONE_L);
  // Kahn davor, sein Strick am Ring
  p.group(); p.add(0, T.SHADOW, [[0.8, 3.1], [7.2, 3.2], [8.4, 2.5], [2, 2.4]]); shape(p, 1, T.BARK, chaikin([[0.2, 1.7], [1.4, 3], [5.8, 3.1], [7.6, 1.4], [5.6, 2.1], [1.8, 2.1]], 1), 0.14); p.add(3, T.BARK_D, chaikin([[0.8, 1.9], [2, 2.5], [5.6, 2.5], [6.9, 1.7], [5.4, 2.2], [2, 2.2]], 1)); line(p, 3, T.ROOF_BD, [[1, 2.4], [2, 2.8], [5.8, 2.8], [6.9, 2]], 0.2); line(p, 4, T.THATCH, chaikin([[0.7, 0.8], [0.2, 1.7], [0.7, 2]], 2, false), 0.18);
  jars(p, -4, 2.4, 2); halme(p, -8, 1.6, 6, 1.4, T.LEAF_D); halme(p, 8.4, 1.8, 5, 1.2, T.THATCH_D); kies(p, 0, 2.4, 8.4, 0.6, 9, [T.SAND, T.STONE, T.ROCK_D]);
}
/** Verkohltes Gerippe eines Schiffs, schräg im Strand: gegenüberliegende Spanten, ein Rest Planken, der Steven. */
export function burntRibs(p) {
  soil(p, 0, 0.8, 11.6, 2.8, T.EARTH); p.group(); p.add(0, T.SHADOW, chaikin([[-9, 1.4], [8, 1.6], [12, -0.2], [-4, -0.8]], 1), HALB);
  const kiel = (u) => [lerp(-8.6, 8, u), lerp(1.2, -0.4, u)], hoch = (u) => 1.8 + Math.sin(Math.min(1, u * 1.05) * 3.1) * 3.4;
  const holz = (l, c, breit) => { line(p, l, T.INK, chaikin(c, 2, false), breit + 0.22, breit * 0.6); line(p, l + 1, T.TOWER_M, chaikin(c, 2, false), breit, breit * 0.4); line(p, l + 2, T.STONE, chaikin(c.map(([a, b]) => [a - breit * 0.22, b]), 2, false), breit * 0.36, 0.07); };
  p.group(); for (let i = 0; i < 8; i++) { const u = 0.08 + i * 0.12, [x, y] = kiel(u), h = hoch(u) * [1, 0.7, 1.05, 0.9, 0.5, 0.95, 0.8, 0.6][i]; holz(0, [[x, y - 0.1], [x - 1.1, y - 1], [x - 1.1, y - h * 0.7], [x - 0.6, y - h - 0.6]], 0.44); } // ferne Seite
  p.group(); holz(0, [[-10.6, -2.6], [-9.6, 0.4], [-6, 1.2], [2, 0.3], [7.8, -0.5], [10, -2.4], [10.8, -5.6]], 0.72); // Kiel und Steven
  p.group(); for (let i = 0; i < 7; i++) { const u = 0.1 + i * 0.13, [x, y] = kiel(u), h = hoch(u) * [0.7, 1, 0.55, 1.05, 0.9, 0.45, 0.8][i]; holz(0, [[x, y], [x + 1.2, y + 0.7], [x + 1.9, y - h * 0.3], [x + 1.6, y - h * 0.85]], 0.56); } // nahe Seite
  for (const [v, a, b] of [[0.5, 0, 3], [-0.6, 0, 1.8]]) { const pts = [[-6.6 + a, 1.6 - v * 0], [-3.4, 1.5], [-0.4 + b, 1]].map(([x, y]) => [x + 0.9, y - (v < 0 ? 1.5 : 0.4)]); line(p, 4, T.INK, pts, 0.9, 0.7); line(p, 5, T.TOWER_D, pts, 0.7, 0.5); line(p, 6, T.ROCK_D, pts.map(([x, y]) => [x, y - 0.2]), 0.12, 0.05); } // zwei Plankengänge hängen noch
  p.group(); wehe(p, -4.6, 2, 4.4, 0.8, T.SAND); wehe(p, 4, 1.4, 4.8, 0.7, T.SAND, SCHEIN); for (const [x, y] of [[-1.4, 2.3], [2.6, 2], [7, 1.2]]) p.add(1, T.EARTH, oval(x, y, 0.24, 0.16, 7));
  p.group(); line(p, 0, T.TOWER_M, [[3.4, 2.9], [6.8, 2.3]], 0.44, 0.3); line(p, 0, T.TOWER_M, [[5.6, 3], [7.4, 3.1]], 0.34, 0.2);
  southron(p, -9.4, 2.9, 0.5, 1, { pose: "sit", robe: T.STONE, scarf: T.ROOF_RD }); p.group(); shape(p, 0, T.THATCH_D, chaikin([[-8.2, 3.2], [-7.4, 2.2], [-5.2, 2.7], [-4.6, 3.4]], 1), 0.09); for (let i = 0; i < 5; i++) { line(p, 2, T.BARK_D, [[-7.8 + i * 0.6, 2.5], [-7.4 + i * 0.6, 3.3]], 0.08); line(p, 2, T.BARK_D, [[-7 + i * 0.5, 2.5], [-7.7 + i * 0.6, 3.2]], 0.08); }
  halme(p, 9.6, 1.4, 5, 1.3); kies(p, 0, 2.4, 9.4, 0.7, 9, [T.SAND_D, T.STONE, T.EARTH]);
}
/** Eine Stadt, die der Sand holt: Turmstümpfe und eine Kuppel hinten, die Mauer in Stücken, das Tor bis zum Bogen verschüttet. */
export function buriedCity(p) {
  const stein = (l, pts, licht = T.SAND, dunkel = T.EARTH, k = 0.62) => { shape(p, l, licht, pts, 0.18); const x0 = Math.min(...pts.map((q) => q[0])), x1 = Math.max(...pts.map((q) => q[0])), m = lerp(x0, x1, k); p.add(l + 2, dunkel, [[m, pts.at(-1)[1]], [m, Math.min(...pts.map((q) => q[1])) + 1.2], ...pts.filter((q) => q[0] > m)]); };
  p.group(); wehe(p, 0, 0.4, 20, 4.4, T.SAND_D, SCHEIN); p.add(0, T.SHADOW, chaikin([[-12, -1], [10, -1.4], [17, -3], [-4, -3.4]], 1), HALB);
  // hinten: Kuppel mit Loch, zwei Türme
  p.group(); shape(p, 0, T.SAND_D, chaikin([[-3, -2.4], [-2.8, -4.8], [-1.2, -6.9], [1, -7.6], [3.2, -6.7], [4.6, -4.4], [4.8, -2.4]], 2), 0.17); p.add(2, T.EARTH, chaikin([[2, -2.4], [2.2, -5.4], [1.6, -7.3], [3.2, -6.6], [4.5, -4.4], [4.7, -2.4]], 1)); p.add(3, T.BARK_D, chaikin([[-1.2, -5.4], [-0.2, -6.6], [0.9, -5.9], [0.5, -4.7], [-0.6, -4.5]], 1)); p.add(3, T.SAND, chaikin([[-2.6, -4.6], [-1.3, -6.5], [-0.6, -6.7], [-1.6, -5], [-1.9, -3.4]], 1), HALB);
  stein(4, [[-10.8, -2], [-10.4, -8.6], [-9.8, -9.3], [-9.2, -8.3], [-8.4, -9], [-7.8, -7.2], [-7.4, -2]]); for (const y of [-6.4, -4.4]) p.add(7, T.BARK_D, rect(-9.7, y - 0.9, -9.2, y)); stein(4, [[8.2, -2], [8.5, -6.4], [9.4, -7.4], [10.2, -6], [11.2, -5.2], [11.6, -2]]);
  // Mauer in drei Stücken, jedes anders weit versunken
  p.group(); stein(0, [[-16.4, 1.2], [-15.6, -1.4], [-14.2, -2.6], [-14, -1.9], [-12.6, -2.9], [-12.4, -3.8], [-10.4, -4.2], [-10.2, -3.2], [-8.8, -3.4], [-8, 0.6]], T.SAND, T.SAND_D, 0.7); stein(0, [[5.6, 1], [6, -2.6], [7, -2.9], [7.2, -1.8], [9, -1.6], [9.4, -2.5], [10.8, -2.1], [12.8, -0.4], [14, 1.2]], T.SAND, T.SAND_D, 0.62);
  stein(0, [[-6.8, 1.2], [-6.6, -4.6], [-5.6, -5], [-5.5, -5.9], [-4.2, -6], [-4.1, -5.1], [-1.4, -5.3], [-1.3, -6.2], [0, -6.1], [0.2, -5.2], [2.2, -4.8], [2.8, 1]], T.SAND, T.SAND_D, 0.78); // Torbau
  for (let row = 0; row < 5; row++) for (let i = 0; i < 12; i++) { const x = -15.4 + i * 2.5 + (row % 2) * 1.2 + r(p, -0.3, 0.3), y = -3.9 + row * 0.95; if (p.rng() < 0.42 || (x > -8.6 && x < -6.6) || (x > 2 && x < 6) || (Math.abs(x + 2) > 5 && y < -2.2)) continue; line(p, 3, T.HATCH, [[x, y], [x + 1.6, y]], 0.13, 0.08); line(p, 3, T.HATCH, [[x, y], [x, y + 0.8]], 0.11, 0.07); }
  p.group(); shape(p, 0, T.EARTH, chaikin([[-5, 1], [-4.9, -1.2], [-3.8, -3], [-2, -3.8], [-0.2, -3], [0.9, -1.2], [1, 1]], 1), 0.16); p.add(2, T.BARK_D, chaikin([[-4.2, 1], [-4.1, -1], [-3.3, -2.3], [-2, -2.9], [-0.7, -2.3], [0.1, -1], [0.2, 1]], 1)); for (let i = 0; i < 7; i++) { const a = 3.3 + i * 0.47; line(p, 3, T.HATCH, [[-2 + Math.cos(a) * 2.3, -0.4 + Math.sin(a) * 2.6], [-2 + Math.cos(a) * 2.9, -0.4 + Math.sin(a) * 3.3]], 0.13); }
  for (const s of [-1, 1]) line(p, 4, T.BARK, chaikin([[-2 + s * 3.4, -1.6], [-2 + s * 2.9, -3], [-2 + s * 1.9, -3.7], [-2 + s * 1.2, -4.7], [-2 + s * 0.4, -4.5]], 2, false), 0.24, 0.42); // zwei Schlangen über dem Bogen
  // Sand läuft durch das Tor und über die Mauer, eine Kammlinie zieht nach rechts
  p.group(); wehe(p, -2.4, 1.1, 5.6, 1.7, T.SAND); wehe(p, -13, 1.4, 5.6, 1.3, T.SAND); wehe(p, 9.4, 1.2, 7, 1.4, T.SAND); p.add(1, T.SAND, chaikin([[2, 1.4], [4, -1.4], [5.6, -3.2], [7.6, -1.2], [10, 1], [6, 2]], 2), WEICH); p.add(2, T.SAND_D, chaikin([[5.6, -3.1], [7.6, -1.1], [9.6, 1], [6.8, 1.6], [6, -0.4]], 2), HALB);
  for (const [x, y, l] of [[-14, 2.4, 6], [-6, 2.6, 8], [4, 2.8, 9], [-9, 3.4, 9]]) line(p, 3, T.HATCH, chaikin([[x, y], [x + l * 0.4, y - 0.3], [x + l * 0.7, y + 0.1], [x + l, y - 0.2]], 2, false), 0.14, 0.04);
  p.group(); for (const [x, y, h] of [[-17.6, 1.6, 1.8], [15.6, 0.8, 2.6], [17.4, 1.8, 1.4]]) { shape(p, 0, T.SAND, [[x - 0.6, y], [x - 0.5, y - h], [x, y - h - 0.3], [x + 0.5, y - h + 0.2], [x + 0.6, y]], 0.14); p.add(2, T.EARTH, [[x + 0.1, y], [x + 0.1, y - h], [x + 0.45, y - h + 0.2], [x + 0.55, y]]); } prints(p, [[-12, 4.4], [-4, 3.4], [0, 2.2]], 1.1, 0.24, T.BARK);
}

// ---------------------------------------------------------------------------------------------- Rhûn
/** Umgestürzter Wagen im Gras: Der Kasten liegt auf der Seite, ein Rad steht noch in der Luft, eines liegt flach. */
export function brokenChariot(p) {
  soil(p, 0, 0.8, 11.6, 3, T.EARTH); p.group(); wurf(p, -4.6, 4.8, 1.4, 6);
  line(p, 0, T.INK, chaikin([[2, 0.2], [7, -0.6], [12, 1.8]], 1, false), 0.62, 0.42); line(p, 1, T.BARK, chaikin([[2, 0.2], [7, -0.6], [12, 1.8]], 1, false), 0.42, 0.26); line(p, 1, T.INK, [[11.2, 0.2], [12.4, 3.2]], 0.5, 0.4); line(p, 2, T.BARK_L, [[11.2, 0.2], [12.4, 3.2]], 0.3, 0.24); // Deichsel und Joch
  // Kasten: Bodenrahmen steht senkrecht, das Geländer zeigt nach links
  p.group(); shape(p, 0, T.BARK_D, [[-5.6, 1.6], [-6.6, -0.8], [-5.6, -3.2], [-2.6, -4.2], [0.8, -4], [1.4, 1.4]], 0.18); for (let i = 0; i < 7; i++) line(p, 2, T.THATCH_D, chaikin([[-5.4 + i * 0.9, 1.4], [-5.9 + i * 0.95, -1.2], [-4.6 + i * 0.84, -3.5 - Math.sin(i * 0.5) * 0.4]], 1, false), 0.2, 0.15); for (const y of [0.4, -0.9, -2.2]) line(p, 3, T.BARK, [[-6.1 + Math.abs(y + 0.8) * 0.2, y], [0.9, y - 0.3]], 0.26); // Flechtwerk
  shape(p, 4, T.BARK, [[0.4, 1.7], [0.2, -4.6], [2, -4.9], [2.4, 1.6]], 0.17); p.add(6, T.BARK_L, [[0.5, 1.5], [0.35, -4.4], [0.85, -4.5], [0.95, 1.5]]); for (const y of [-3.4, -1.6, 0.2]) p.add(6, T.GOLD_D, oval(1.5, y, 0.24, 0.3, 8)); line(p, 5, T.ROOF_RD, chaikin([[-5.8, -2.8], [-2.6, -4.1], [0.4, -4]], 1, false), 0.34);
  p.group(); line(p, 0, T.INK, [[1.6, -3.4], [5.2, -4.8]], 0.6); line(p, 1, T.EARTH, [[1.6, -3.4], [5.2, -4.8]], 0.38); rad(p, 4.6, -4.6, 3, 0.62, { spokes: 8, tone: T.BARK_L, rim: T.EARTH }); // Achse und Rad in der Luft
  // Liegendes Rad, Speichen gebrochen, Gras wächst hindurch
  p.group(); p.add(0, T.SHADOW, oval(-8, 1.7, 3, 0.9, 16)); reif(p, 1, T.INK, -8.2, 1.4, 2.7, 1, 0.56); reif(p, 2, T.BARK_L, -8.2, 1.35, 2.7, 1, 0.34); for (let i = 0; i < 6; i++) { if (i === 2) continue; const a = i * 1.047 + 0.3; line(p, 1, T.BARK, [[-8.2, 1.35], [-8.2 + Math.cos(a) * 2.6, 1.35 + Math.sin(a) * 0.94]], 0.26, 0.2); } shape(p, 3, T.BARK, oval(-8.2, 1.2, 0.5, 0.34, 10), 0.12);
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[6.4, 2.6], [6.6, 1.8], [7.6, 1.7], [9.2, 2.5], [9.4, 2.9], [8.2, 2.9]], 1), 0.12); p.add(2, T.INK, oval(7.2, 2.1, 0.22, 0.18, 7)); p.add(2, T.INK, oval(8.9, 2.7, 0.16, 0.1, 6)); // Pferdeschädel
  halme(p, -8.2, 1.7, 9, 1.9, T.THATCH_D, 2); halme(p, -3, 2, 14, 2.2, T.THATCH_D, 2.8); halme(p, 1.8, 2, 7, 1.8, T.LEAF_D, 1.2); halme(p, 6, 1, 6, 1.6); halme(p, 11, 2.8, 6, 1.7); kies(p, 0, 2.2, 9, 0.6, 5);
}
/** Vier Zeichen im Fels, jedes ein kleines Relief: Faust, Bart, Locken, Fuß. Davor liegen Gaben. */
export function fourHouses(p) {
  soil(p, 0, 0.8, 8.6, 2.2, T.ROCK_D); p.group(); wurf(p, -7, 6.8, 0.9, 5);
  shape(p, 1, T.STONE, [[-7.6, 1], [-7.8, -3.8], [-6.8, -5.4], [-4.8, -5.8], [-3.4, -6.9], [-0.2, -6.4], [2.2, -7.1], [4.8, -6.2], [6.8, -5.8], [7.6, -3.4], [7.8, 1]], 0.2); p.add(3, T.STONE_L, [[-7.6, -3.8], [-6.7, -5.3], [-4.8, -5.7], [-3.4, -6.7], [-0.2, -6.2], [2.2, -6.9], [3.6, -6.4], [0.4, -5.6], [-3.2, -5.9], [-6, -4.8], [-7, -3.4]]); p.add(3, T.ASH, [[6.2, 1], [6.4, -5.6], [6.8, -5.7], [7.5, -3.4], [7.7, 1]]);
  const nische = (x) => { shape(p, 4, T.ASH, [[x - 1.5, 0.1], [x - 1.5, -3.8], [x, -5.1], [x + 1.5, -3.8], [x + 1.5, 0.1]], 0.13); p.add(6, T.TOWER_M, [[x - 1.3, -0.05], [x - 1.3, -3.7], [x, -4.8], [x + 1.3, -3.7], [x + 1.3, -0.05]]); }, G = T.STONE_L, D = T.STONE; [-5, -1.65, 1.7, 5.05].forEach(nische); p.group();
  // Faust mit Hammerstiel
  shape(p, 0, G, chaikin([[-5.9, -2.4], [-5.8, -3.4], [-4.3, -3.5], [-4, -2.6], [-4.2, -1.6], [-4.6, -1.4], [-4.6, -0.4], [-5.5, -0.4], [-5.5, -1.5]], 1), 0.1); for (const x of [-5.45, -5.05, -4.65]) line(p, 2, T.BARK_D, [[x, -3.3], [x, -2.3]], 0.12); line(p, 2, T.TOWER_M, [[-5.7, -2.2], [-4.7, -2.1]], 0.12);
  // Bärtiges Gesicht unter dem Helm
  shape(p, 0, G, [[-2.5, -3], [-2.2, -3.9], [-1.65, -4.2], [-1.1, -3.9], [-0.8, -3], [-1, -1.2], [-1.65, -0.3], [-2.3, -1.2]], 0.1); p.add(2, D, [[-2.4, -3.1], [-2.1, -3.8], [-1.65, -4.05], [-1.2, -3.8], [-0.9, -3.1]]); line(p, 3, T.TOWER_M, [[-2.3, -2.75], [-1, -2.75]], 0.22); for (const x of [-5, -1.65, 1.7, 5.05]) line(p, 3, T.GOLD_D, [[x - 0.8, -4], [x, -4.68], [x + 0.5, -4.25]], 0.13, 0.05); for (const u of [-0.5, -0.17, 0.17, 0.5]) line(p, 3, T.BARK_D, [[-1.65 + u, -2.2], [-1.65 + u * 0.4, -0.7]], 0.11, 0.05);
  // Haupt mit Locken
  shape(p, 0, G, chaikin([[1.2, -3.2], [1.7, -3.9], [2.3, -3.3], [2.2, -2.2], [1.7, -1.8], [1.2, -2.2]], 1), 0.1); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { reif(p, 2, T.INK, 1.7 + s * (0.72 - i * 0.02), -3.3 + i * 0.86, 0.34, 0.36, 0.3); reif(p, 3, D, 1.7 + s * (0.72 - i * 0.02), -3.3 + i * 0.86, 0.34, 0.36, 0.17); }
  // Stiefel auf einem Block
  shape(p, 0, G, chaikin([[4.4, -3.8], [5.3, -3.8], [5.3, -2.3], [6.1, -1.9], [6.1, -1.3], [4.4, -1.3]], 1), 0.1); line(p, 2, T.BARK_D, [[4.5, -3.2], [5.2, -3.2]], 0.13); shape(p, 0, D, [[4.1, -1.2], [6.1, -1.2], [6.1, -0.4], [4.1, -0.4]], 0.1);
  werkzeug(p, [-6.6, 2.1], [-4.6, 1.7], "hammer", 0.22); p.group(); for (const [x, h, a] of [[-1.4, 1.7, 0], [-0.8, 1.2, 0.3], [-1.9, 1, -0.3]]) { shape(p, 0, T.WATER_L, [[x - 0.26, 2.1], [x - 0.28 + a, 2.1 - h * 0.7], [x + a, 2.1 - h], [x + 0.28 + a, 2.1 - h * 0.7], [x + 0.24, 2.1]], 0.1); p.add(2, T.WATER, [[x + 0.03, 2.1], [x + a, 2.1 - h], [x + 0.28 + a, 2.1 - h * 0.7], [x + 0.24, 2.1]]); }
  p.group(); for (let i = 0; i < 6; i++) reif(p, i % 2, T.GOLD_D, 1.6 + i * 0.48, 2 + Math.sin(i * 1.6) * 0.18, 0.34, 0.22, 0.13); fels(p, 6.8, 2, 1.8, 1.1); fels(p, -8, 1.8, 1.5, 1); halme(p, -3.6, 1.6, 6, 1.1, T.LEAF_D); halme(p, 5, 1.6, 6, 1.2); kies(p, 0, 2.1, 8, 0.5, 8);
}
