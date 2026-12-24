/** Neue Entdeckungen des Pakets Bauwerke in Mordor, Rhûn, Khand und Harad. */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { between, scene } from "../../areas/mordor/bau.js";
import { placed, prints, thrall, tube } from "../../areas/mordor/wesen.js";

const THIN = fx({ a: 0.6 }), MOUND = fx({ a: 0.5, foot: { y: 4.6, len: 9 } });

/** Pferdehaut auf zwei Pfählen: Schädel und Hufe hängen noch daran, der Bauch ist hohl. Bei k = 1 ist der Widerrist 9 hoch. */
function hideHorse(p, x, y, k, s, o) {
  const at = placed(x, y, k, s), ink = 0.12;
  p.group();
  for (const [a, b] of [[-3.4, -0.4], [3.1, 0.5]]) shape(p, 0, T.BARK_L, at(tube([[a + b, 0.4, 0.7], [a, -8.6, 0.55]], 0)), ink); // Pfähle
  for (const [a, l] of [[3.9, 0.7], [-4.6, -0.6]]) { shape(p, 0, o.hide, at(tube([[a, -7, 1.3], [a + l, -4.2, 0.7], [a + l * 0.6, -2.1, 0.5]])), ink); p.add(2, T.BARK_D, at([[a + l * 0.6 - 0.5, -2.3], [a + l * 0.6 + 0.4, -2.3], [a + l * 0.6 + 0.6, -1.2], [a + l * 0.6 - 0.6, -1.2]])); }
  shape(p, 0, T.BARK_D, at(tube([[-6, -8.6, 0.8], [-7.6, -7.4, 0.9], [-8.6, -4.8, 0.8], [-9.4, -3, 0.1]])), ink * 0.6); // Schweif, vom Wind weggedrückt
  p.group();
  shape(p, 0, o.hide, at(chaikin([[-6.2, -8.4], [-4.4, -9.6], [-3.2, -9.7], [-0.4, -8.7], [2.6, -9.9], [4.4, -11.4], [6.2, -14.2], [7.6, -14.4], [7.4, -12.6], [6, -9.8], [5.3, -6.8], [4.2, -5], [3.4, -6.4], [1.8, -5.2], [0.4, -6.6], [-1.4, -5], [-2.8, -6.2], [-4.6, -4.6], [-5.8, -6.2]], 1)), ink * 1.3);
  p.add(2, T.SHADOW, at([[-5.8, -6.4], [-3, -7.2], [0.6, -7], [4, -7.4], [5.3, -6.8], [4.2, -5], [3.4, -6.4], [1.8, -5.2], [0.4, -6.6], [-1.4, -5], [-2.8, -6.2], [-4.6, -4.6]]));
  for (const a of [4, 5, 5.8, 6.6]) line(p, 2, T.BARK_D, at([[a, -11.2 - (a - 4) * 1.25], [a - 1.5, -10 - (a - 4) * 1.1]]), 0.55 * k, 0.1 * k); // Mähne
  shape(p, 3, T.WHITE_D, at([[6.8, -15], [8.2, -14.7], [9.3, -12.8], [10.6, -10.8], [10.2, -10], [9.2, -10.4], [8, -12], [6.9, -13]]), ink); // Schädel
  p.add(5, T.BARK_D, at([[7.7, -13.9], [8.4, -13.6], [8.2, -12.9]])); line(p, 5, T.BARK_D, at([[8.2, -11.8], [10.2, -10.3]]), 0.16 * k + 0.04);
}

/** Leere Schuppenrüstung am Querholz. lean: Neigung, cloak: Ton des Mantels, helm: false = heruntergefallen */
function emptyRider(p, x, y, k, s, o) {
  const at = (pts) => placed(x, y, k, s)(pts.map(([a, b, ...w]) => [a + (o.lean ?? 0) * Math.pow((-b - 8) / 10, 2) * 2.4, b, ...w])), ink = 0.13;
  p.group();
  if (o.spear) { shape(p, 0, T.BARK_L, at(tube([[2.6, -5, 0.45], [2.9, -26, 0.36]], 0)), ink * 0.6); shape(p, 0, T.STONE_L, at([[2.3, -25.6], [2.9, -28.8], [3.5, -25.6]]), ink * 0.7); }
  if (o.tails) for (let i = 0; i < 4; i++) shape(p, 1, i % 2 ? T.BARK_D : o.cloak, at(tube([[2.8, -25 + i * 0.5, 0.7], [0.4 - i * 0.5, -24.6 + i * 0.9, 0.8], [-2.6 - i * 0.4, -23 + i * 1.3, 0.1]])), ink * 0.6); // Rossschweife am Speer
  if (o.cloak) { shape(p, 2, o.cloak, at(chaikin([[0.6, -17.2], [-1.6, -16.8], [-4.4, -14.6], [-7.4, -13.4], [-10, -13.8], [-8.6, -12], [-9.4, -10.4], [-6.8, -10.6], [-6.4, -8.6], [-4, -9.6], [-1.4, -8.4], [0.6, -10]], 1)), ink); p.add(4, T.SHADOW, at([[-1.4, -15.6], [-5, -12.8], [-8.6, -12], [-9.4, -10.4], [-6.8, -10.6], [-6.4, -8.6], [-4, -9.6], [-1.4, -8.4]])); }
  p.group();
  line(p, 0, T.BARK_L, at([[0, -8], [0, -18.6]]), 0.6 * k); line(p, 0, T.BARK_L, at([[-3, -15.9], [3.2, -16.3]]), 0.6 * k);
  shape(p, 1, T.BARK_L, at([[-1.9, -8], [-1.2, -12.2], [-1.7, -16], [-0.7, -17.2], [0.7, -17.2], [1.7, -16.2], [1.2, -12.2], [2.2, -7.4], [1, -8.6], [0.2, -7.4], [-0.9, -8.4]]), ink * 1.3);
  p.add(3, T.BARK_D, at([[-1.9, -8], [-1.2, -12.2], [-1.7, -16], [-0.7, -17.2], [-0.1, -13], [-0.3, -8]]));
  for (const b of [-10, -11.4, -12.8, -14.2, -15.6]) line(p, 4, T.INK, at([[-1.3, b], [0, b + 0.4], [1.4, b]]), 0.2 * k + 0.03); // Schuppenreihen
  for (const [a, e] of [[-2.3, -0.4], [2.5, 0.5]]) shape(p, 4, T.BARK, at([[a - 0.5, -16.3], [a + 0.5, -16.4], [a + 0.45 + e, -12], [a + e, -11], [a - 0.45 + e, -12.4]]), ink); // leere Ärmel
  if (o.helm === false) { p.add(6, T.BARK_L, at([[-0.35, -17], [0.35, -17], [0.2, -19.4], [-0.3, -19]])); return; }
  p.add(6, T.INK, at([[-1.1, -16.9], [-1.2, -18.8], [1.2, -18.8], [1.1, -16.9]])); // unter dem Helm ist nichts
  shape(p, 7, T.THATCH_D, at([[-1.35, -18], [-1.15, -19.6], [-0.3, -21.6], [0.1, -24], [0.5, -21.6], [1.2, -19.6], [1.35, -18]]), ink * 1.2); p.add(9, T.THATCH, at([[0.3, -21.4], [1, -19.6], [1.1, -18.3], [0.4, -18.4]]));
  shape(p, 7, T.BARK, at([[-1.7, -18.4], [-0.5, -18.4], [-0.9, -16.2], [-2, -16.4]]), ink * 0.7); // Nackenleder
}

export const rook = (p, x, y, k, s) => { p.group(); shape(p, 0, T.INK, placed(x, y, k, s)(chaikin([[-2.6, 0.6], [-1, -0.8], [0.4, -1.8], [1, -2.6], [1.8, -2.4], [2.8, -1.9], [1.7, -1.6], [1.2, -0.3], [0, 0.3]], 1)), 0); };

/** Leere Reiter auf dem Rücken eines alten Langgrabs, den Blick nach Westen. Einer ist schon zusammengefallen. */
export function graveRiders(p) {
  // Kamm mit Kuppe links der Mitte, nach Osten lang auslaufend
  const crest = chaikin([[-23, 1.6], [-19, 0.4], [-14, -2.6], [-8.4, -5.8], [-3.4, -6.2], [2, -4.6], [8, -3.4], [14, -1.4], [19, 0.6], [24, 1.6]], 2, false);
  const ridge = (x) => { const i = Math.max(1, crest.findIndex((q) => q[0] >= x)), [a, b] = [crest[i - 1], crest[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };
  p.group();
  p.add(0, T.HILL_M, [...crest.slice(3, -3), [16, 4], [5, 5], [-8, 5], [-15, 4]], MOUND);
  p.add(1, T.HILL_L, chaikin([[-19, 0.5], [-14, -2.5], [-8.4, -5.6], [-3.6, -6], [-5, -3.4], [-9, -1.4], [-12, 1.4], [-16, 2]], 1), MOUND);
  p.add(1, T.HILL_D, chaikin([[-1.4, -5.4], [2, -4.4], [8, -3.2], [14, -1.2], [19, 0.8], [14, 2.6], [7, 1.4], [3, 2.6], [0, -0.6]], 1), MOUND);
  line(p, 2, T.INK, crest.slice(8, -9), 0.22, 0.05); // Tusche nur am Kamm, der Fuß läuft in die Steppe aus
  for (const [x, y] of [[-12, 0.4], [-7, -3], [-3, -1.6], [1.6, -2.4], [5, 0.2], [9, -1], [12.4, 0.8], [-15, 0.8]]) line(p, 2, T.HATCH, [[x, y], [x + 1.2, y + 0.7], [x + 1.8, y + 1.7]], 0.16, 0.05);
  p.group(); // verschlossene Kammer im Hang, daneben umgesunkene Randsteine
  p.add(0, T.INK, [[-9.4, 3], [-9.2, 0], [-5.4, 0], [-5.1, 3]]); shape(p, 1, T.STONE, [[-10.4, 3.2], [-10, -0.2], [-8.8, -0.4], [-8.6, 3.3]], 0.2); shape(p, 1, T.ROCK_D, [[-5.9, 3.3], [-6.1, -0.2], [-4.9, -0.3], [-4.3, 3.1]], 0.2); shape(p, 1, T.STONE, [[-8.2, 3.2], [-8, 1], [-6.6, 0.8], [-6.3, 3.2]], 0.16);
  shape(p, 3, T.STONE_L, [[-11, 0.2], [-10.7, -1.3], [-7, -1.6], [-4.2, -1.1], [-4, 0.2]], 0.22);
  for (const [x, y, h, t] of [[-14, 3, 1.7, -0.3], [-2.4, 3.6, 2.2, 0.4], [3.4, 3.7, 1.3, 1], [11.6, 3, 1.8, -0.5]]) { shape(p, 1, T.STONE, [[x - 0.6, y], [x - 0.5 + t, y - h], [x + 0.3 + t, y - h * 1.1], [x + 0.7, y]], 0.16); p.add(3, T.ROCK_D, [[x + 0.1, y], [x + 0.2 + t, y - h * 1.05], [x + 0.3 + t, y - h * 1.1], [x + 0.7, y]]); }
  // Der Anführer steht auf der Kuppe, die anderen in ungleichem Abstand am Hang
  const riders = [
    [-14.6, 0.42, { hide: T.EARTH, spear: true, lean: -0.6 }],
    [-6, 0.56, { hide: T.BARK_D, cloak: T.ROOF_RD, spear: true, tails: true, lean: 0.1 }],
    [1.6, 0.42, { hide: T.BARK, cloak: T.BARK_D, helm: false, lean: 0.9 }],
    [12.4, 0.43, { hide: T.STONE, cloak: T.ROOF_RD, spear: true, lean: -1 }],
  ];
  for (const [x, k, o] of riders) { const y = ridge(x) + 0.8; p.group(); p.add(0, T.SHADOW, oval(x + 1.2, y + 0.2, 8 * k, 0.5, 10), THIN); hideHorse(p, x, y, k, -1, o); emptyRider(p, x, y, k, -1, o); }
  p.group(); // zusammengefallen: schräge Pfähle, Schädel und Helm im Gras
  shape(p, 0, T.BARK_L, tube([[6.2, -3, 0.3], [6.9, -6.6, 0.22]], 0), 0.12); shape(p, 0, T.BARK_L, tube([[5.4, -2.2, 0.3], [9.2, -4.4, 0.22]], 0), 0.12);
  shape(p, 1, T.BARK, chaikin([[5, -1.8], [6, -3.4], [7.8, -3.2], [9, -1.9], [7.6, -1.5], [6.4, -1.8]], 1), 0.12); shape(p, 2, T.WHITE_D, [[3.6, -1.5], [4.2, -2.3], [5.4, -2.1], [6, -1.5], [5, -1.1]], 0.12);
  rook(p, 6.9, -6.7, 0.4, -1); rook(p, 3.4, -13.6, 0.36, 1); rook(p, 7.4, -12.4, 0.28, -1);
  tufts(p, 0, 3.4, 19, 2, T.HILL_D);
}

/** Winzer: Hemd, geschürzte Hose, Strohhut. Bei k = 0.3 etwa 3 hoch. */
function vintner(p, x, y, k, s, shirt) {
  const at = placed(x, y, k, s), ink = 0.12;
  p.group(); p.add(0, T.SHADOW, oval(x + 0.3, y, 2.6 * k, 0.6 * k, 9), THIN);
  for (const l of [[[-0.7, -4.4, 1.5], [-1, 0, 0.8]], [[0.7, -4.4, 1.5], [1.2, 0, 0.8]]]) shape(p, 1, T.BARK, at(tube(l, 0)), ink * 0.7);
  shape(p, 2, shirt, at(chaikin([[-1.7, -3.6], [-1.5, -7], [-0.8, -8.4], [0.8, -8.4], [1.6, -7], [1.6, -3.6]], 1)), ink); p.add(4, T.SHADOW, at([[0.4, -3.8], [0.5, -8.2], [1.5, -7], [1.5, -3.8]]));
  for (const q of [[[-1.2, -7.6, 0.9], [-1.8, -5.6, 0.7], [-1.2, -4, 0.5]], [[1.2, -7.6, 0.9], [2.2, -6, 0.7], [3, -5.6, 0.5]]]) shape(p, 4, shirt, at(tube(q)), ink * 0.7);
  p.add(6, T.BARK_L, at(oval(0.1, -9.4, 0.85, 1, 10))); shape(p, 6, T.THATCH, at([[-2, -9.7], [-0.9, -10.2], [-0.6, -11.2], [0.8, -11.2], [1.1, -10.2], [2.3, -9.7]]), ink);
}
/** Liegendes Fass mit Reifen. */
function cask(p, x, y, r, len) {
  p.group(); p.add(0, T.SHADOW, oval(x + len * 0.55, y + 0.1, len * 0.7, 0.35, 10), THIN);
  shape(p, 1, T.BARK, chaikin([[x, y - r * 2], [x + len * 0.5, y - r * 2.16], [x + len, y - r * 2], [x + len + 0.4, y - r], [x + len, y], [x, y]], 1), 0.18); for (const f of [0.3, 0.75]) line(p, 3, T.TOWER_M, [[x + len * f, y - r * 2.05], [x + len * f + 0.3, y - r], [x + len * f, y]], 0.22);
  shape(p, 3, T.BARK_L, oval(x, y - r, r * 0.72, r, 14), 0.18); line(p, 5, T.BARK_D, [[x - r * 0.1, y - r * 1.8], [x - r * 0.1, y - r * 0.2]], 0.12); p.add(6, T.ROOF_RD, oval(x, y - r * 0.6, 0.2, 0.2, 7));
}

/** Baumkelter in Dorwinion: ein ganzer Eichenstamm drückt die Trauben aus. Am freien Ende hängt der Stein. */
export function winePress(p) {
  soil(p, 0, 1.4, 15, 3.4, T.EARTH);
  // Hinten: Schuppen mit Grasdach auf Pfosten
  p.group(); p.add(0, T.INK, [[-9.6, -0.6], [-9.6, -7.4], [3, -7.4], [3, -0.6]], fx({ a: 0.5 }));
  for (const x of [-9.6, -3.4, 3]) shape(p, 1, T.BARK, rect(x - 0.4, -7.6, x + 0.4, -0.2), 0.2);
  shape(p, 3, T.THATCH, [[-11.6, -6.6], [-8.4, -12.6], [1.8, -12.6], [5, -6.6], [3.4, -7.2], [1.6, -6.5], [-1, -7.1], [-3.8, -6.5], [-6.6, -7.1], [-9.4, -6.5]], 0.34); p.add(5, T.THATCH_D, [[-0.4, -12.6], [1.8, -12.6], [5, -6.6], [3.4, -7.2], [1.8, -6.6]]);
  for (const f of [0.28, 0.52, 0.76]) line(p, 6, T.HATCH, [[-8.4 - f * 3, -12.6 + f * 6], [1.8 + f * 3, -12.6 + f * 6]], 0.16); shape(p, 6, T.BARK_L, [[-8.9, -12.3], [-8.6, -13.2], [2, -13.2], [2.3, -12.3]], 0.2);
  // Trittbottich links, zwei treten die Lese
  p.group(); shape(p, 0, T.BARK_D, oval(-10.6, -1.6, 3.4, 1.1, 16), 0.24); p.add(2, T.ROOF_RD, oval(-10.6, -1.7, 3, 0.85, 16));
  vintner(p, -11.8, -1.3, 0.34, 1, T.WHITE_D); vintner(p, -9.4, -1.1, 0.34, -1, T.THATCH_D);
  p.group(); shape(p, 0, T.BARK, [...Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 - i / 10); return [-10.6 + Math.cos(a) * 3.4, -1.6 + Math.sin(a) * 1.1]; }), [-7.5, 1], [-9, 1.8], [-12.2, 1.8], [-13.7, 1]], 0.26); for (let i = 0; i < 6; i++) line(p, 2, T.BARK_D, [[-13 + i * 0.96, -1], [-12.8 + i * 0.9, 1.6]], 0.14); line(p, 3, T.TOWER_M, chaikin([[-13.9, 0], [-10.6, 1.1], [-7.3, 0]], 2, false), 0.28);
  // Kelterbett: Korb mit Trester, darunter der Stein mit Ausguss
  p.group(); shape(p, 0, T.STONE, [[-5.4, 1.8], [-5.6, 0.2], [2.4, 0.2], [2.4, 1.8]], 0.28); p.add(2, T.STONE_L, [[-5.6, 0.2], [-4.6, -0.4], [1.6, -0.4], [2.4, 0.2]]); p.add(2, T.ROCK_D, rect(0.2, 0.6, 2.4, 1.8));
  shape(p, 3, T.BARK_L, rect(-4, -3.4, 0.8, -0.1), 0.24); for (let i = 0; i < 7; i++) line(p, 5, T.BARK_D, [[-3.6 + i * 0.68, -3.3], [-3.6 + i * 0.68, -0.2]], 0.18); for (const y of [-2.7, -0.9]) line(p, 5, T.TOWER_M, [[-4.1, y], [0.9, y]], 0.24);
  shape(p, 6, T.BARK, rect(-3.6, -4.8, 0.4, -3.4), 0.2); for (const x of [-3, -1.2]) p.add(8, T.ROOF_RD, [[x, -3.3], [x + 0.4, -3.3], [x + 0.3, -0.5], [x + 0.1, -0.5]], THIN);
  p.add(6, T.ROOF_RD, [[2.4, 0.5], [3.4, 0.9], [3.5, 2.6], [3, 2.6], [2.8, 1.2], [2.4, 1]]); shape(p, 5, T.BARK, [[2, 2.4], [4.6, 2.4], [4.2, 4], [2.4, 4]], 0.2); p.add(7, T.ROOF_RD, oval(3.3, 2.5, 1, 0.3, 10));
  // Ständerpaar und der Baum
  p.group(); for (const x of [-6.9, -5.3]) shape(p, 0, T.BARK, rect(x - 0.45, -9, x + 0.45, 1.6), 0.24);
  shape(p, 2, T.BARK_L, [[-8, -7.4], [-7.6, -5.2], [5, -4.4], [13.6, -6.4], [13.8, -7.6], [5, -6.4]], 0.38); p.add(4, T.BARK, [[-7.8, -6.2], [-7.6, -5.2], [5, -4.4], [13.6, -6.4], [13.7, -6.9], [5, -5.3]]);
  for (const c of [[[-5, -6.8], [1, -6]], [[3, -5.9], [8, -6.2]], [[-2, -5.6], [4, -5]]]) line(p, 5, T.BARK_D, c, 0.2, 0.06); shape(p, 5, T.BARK_D, rect(-7.5, -8, -4.7, -7.3), 0.2);
  // Spindel mit Gewichtsstein
  p.group(); shape(p, 0, T.BARK_L, rect(11.7, -10.4, 12.7, 0), 0.22); for (let i = 0; i < 9; i++) line(p, 2, T.BARK_D, [[11.7, -9.6 + i * 0.95], [12.7, -10 + i * 0.95]], 0.22); shape(p, 3, T.BARK, rect(9.4, -3.2, 15, -2.5), 0.2);
  shape(p, 3, T.STONE, [[10, 0.8], [9.8, -1.4], [10.8, -2], [13.8, -2], [14.6, -1.2], [14.4, 0.8]], 0.32); p.add(5, T.STONE_L, [[10, 0.4], [9.9, -1.3], [10.9, -1.9], [12, -1.9], [11.4, 0.4]]); p.add(5, T.ROCK_D, [[13, 0.8], [13.2, -2], [13.8, -2], [14.6, -1.2], [14.4, 0.8]]); p.add(0, T.SHADOW, oval(12.4, 1.6, 2.6, 0.5, 12), THIN);
  vintner(p, 8.4, 1.4, 0.36, 1, T.ROOF_B);
  cask(p, 6, 4.6, 1.3, 2.8); cask(p, 10, 5, 1.2, 2.6);
  p.group(); for (const [x, y] of [[-7, 4], [-4.6, 4.6]]) { shape(p, 0, T.THATCH_D, [[x - 1.1, y - 1.3], [x + 1.1, y - 1.3], [x + 0.8, y], [x - 0.8, y]], 0.18); for (let i = 0; i < 8; i++) p.add(2, i % 3 ? T.ROOF_RD : T.TOWER_M, oval(x - 0.8 + (i % 4) * 0.52, y - 1.5 - Math.floor(i / 4) * 0.4, 0.34, 0.32, 7)); p.add(3, T.LEAF_M, [[x + 0.2, y - 2], [x + 1, y - 2.5], [x + 0.9, y - 1.7]]); } // Körbe mit Trauben
  tufts(p, 0, 4.4, 14, 1.4);
}

/** Gräberfeld der Knechte: statt Steinen stehen die Werkzeuge der Toten, in der Mitte ein aufgerichtetes Joch. */
export function thrallGraves(p) {
  soil(p, 0, 0.4, 15, 5, T.EARTH);
  const mound = (x, y, w) => { p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.15, w * 1.05, 0.55, 12), THIN); shape(p, 1, T.EARTH, chaikin([[x - w, y], [x - w * 0.7, y - 0.9], [x, y - 1.3], [x + w * 0.75, y - 0.8], [x + w, y], [x, y + 0.35]], 1), 0.2); p.add(3, T.BARK, chaikin([[x + w * 0.1, y - 1.2], [x + w * 0.75, y - 0.8], [x + w, y], [x, y + 0.3], [x + w * 0.3, y - 0.4]], 1), THIN); };
  const stick = (x, y, h, t) => { p.group(); line(p, 0, T.INK, [[x, y], [x + t, y - h]], 0.54, 0.46); line(p, 1, T.BARK_L, [[x, y], [x + t, y - h]], 0.34, 0.28); return [x + t, y - h]; };
  const marks = {
    hoe: (x, y, t) => { const [a, b] = stick(x, y, 4.4, t); shape(p, 2, T.ROCK_D, [[a - 0.3, b - 0.2], [a + 1.6, b + 0.2], [a + 1.7, b + 1.3], [a + 1.1, b + 0.7], [a - 0.2, b + 0.4]], 0.16); },
    hat: (x, y, t) => { const [a, b] = stick(x, y, 3.2, t); shape(p, 2, T.THATCH, [[a - 1.7, b + 0.7], [a - 0.8, b + 0.2], [a - 0.5, b - 0.9], [a + 0.6, b - 0.9], [a + 0.9, b + 0.2], [a + 1.8, b + 0.6], [a, b + 0.9]], 0.16); p.add(4, T.THATCH_D, [[a + 0.2, b - 0.9], [a + 0.6, b - 0.9], [a + 0.9, b + 0.2], [a + 1.8, b + 0.6], [a + 0.4, b + 0.7]]); },
    fork: (x, y, t) => { const [a, b] = stick(x, y, 3.6, t); for (const d of [-0.8, 0, 0.8]) { line(p, 0, T.INK, [[a, b + 0.3], [a + d, b - 0.7], [a + d, b - 1.9]], 0.38, 0.2); line(p, 1, T.BARK_L, [[a, b + 0.3], [a + d, b - 0.7], [a + d, b - 1.8]], 0.22, 0.1); } },
    fish: (x, y, t) => { const [a, b] = stick(x, y, 3.8, t); shape(p, 2, T.BARK, chaikin([[a - 1.5, b], [a - 0.4, b - 0.75], [a + 0.9, b - 0.1], [a + 1.7, b - 0.7], [a + 1.6, b + 0.6], [a + 0.8, b + 0.15], [a - 0.4, b + 0.65]], 1), 0.16); }, // von Fischern am Meer
    sun: (x, y, t) => { const [a, b] = stick(x, y, 3.4, t); shape(p, 2, T.GOLD_D, oval(a, b, 0.95, 0.95, 12), 0.18); p.add(4, T.BARK_D, oval(a, b, 0.4, 0.4, 8)); }, // aus Harad
    horse: (x, y, t) => { const [a, b] = stick(x, y, 3.4, t); shape(p, 2, T.BARK, [[a - 1.5, b + 0.9], [a - 1.3, b - 0.2], [a + 0.5, b - 0.3], [a + 1, b - 1.3], [a + 1.9, b - 1], [a + 1.3, b - 0.4], [a + 1.2, b + 0.9], [a + 0.8, b + 0.9], [a + 0.6, b + 0.2], [a - 0.8, b + 0.2], [a - 1, b + 0.9]], 0.15); }, // aus der Steppe
  };
  const rows = [[-11.4, -2.6, "hoe", -0.6], [-7.4, -3, "sun", 0.3], [6.6, -3, "hat", 0.4], [10.6, -2.4, "hoe", 0.9], [-13.2, 0.8, "hat", 0.2], [-8.6, 0.6, "horse", -0.2], [-4.6, 1, "fork", 0.4], [4.8, 0.8, "fish", 0.2], [9, 1, "fork", -0.5], [13.2, 0.8, "sun", 0.6], [-10.6, 4.2, "fish", 0.3], [-5.8, 4.4, "hoe", 0.2], [7.4, 4.4, "hoe", -0.4], [11.8, 4, "hat", -0.3]];
  scene([
    ...rows.map(([x, y, kind, t]) => [y, () => { marks[kind](x - 0.2, y - 0.8, t); mound(x, y, between(p, 1.8, 2.2)); }]),
    [0.2, () => { // das Joch
      p.group(); shape(p, 0, T.BARK, tube([[0.2, 0.6, 1.1], [0, -5, 0.95], [0.1, -11.4, 0.8]], 1), 0.3); line(p, 2, T.BARK_L, [[-0.15, 0.2], [-0.3, -10.8]], 0.28, 0.2);
      shape(p, 3, T.BARK_L, chaikin([[-5.6, -9.6], [-4.6, -10.8], [-3, -10.9], [-1.6, -10], [0, -9.7], [1.6, -10], [3, -10.9], [4.6, -10.8], [5.6, -9.6], [4.4, -9.9], [3, -9.8], [1.6, -8.7], [0, -8.4], [-1.6, -8.7], [-3, -9.8], [-4.4, -9.9]], 1), 0.32);
      p.add(5, T.BARK, chaikin([[-3, -9.9], [-1.6, -8.9], [0, -8.7], [1.6, -8.9], [3, -9.9], [1.6, -8.7], [0, -8.4], [-1.6, -8.7]], 1)); for (const s of [-1, 1]) shape(p, 5, T.BARK, tube([[s * 1.8, -8.9, 0.26], [s * 1.9, -6.6, 0.26], [s * 3.1, -5.8, 0.26], [s * 4.3, -6.6, 0.26], [s * 4.4, -9.9, 0.26]], 2), 0.12);
      for (const [x, l, t] of [[-5.2, 4.2, T.WHITE_D], [-0.7, 3.4, T.ROOF_RD], [0.8, 4.4, T.SAND], [5, 3.6, T.ROOF_BD]]) shape(p, 7, t, tube([[x, -9.6, 0.5], [x + 0.7, -9.6 + l * 0.4, 0.75], [x + 0.9, -9.6 + l * 0.75, 0.6], [x + 1.9, -9.6 + l, 0.12]], 1), 0.14); // Stoffstreifen, vom Wind gezogen
      rubble(p, 0.2, 1, 1.8, 7);
    }],
    [3.4, () => { p.group(); p.add(0, T.INK, chaikin([[-1.8, 4], [-1.2, 3], [2, 3], [2.8, 4], [2, 4.9], [-1, 4.9]], 1)); p.add(1, T.BARK_D, chaikin([[-1.3, 4.2], [-0.8, 3.6], [1.8, 3.6], [2.3, 4.2], [1.7, 4.7], [-0.8, 4.7]], 1)); rubble(p, 3.7, 3.8, 1, 7, { l: T.EARTH, d: T.BARK }); }], // offenes Grab
    [4.8, () => { thrall(p, -2.8, 5, 0.32, 1, { tone: T.SAND_D }); }],
  ]);
  prints(p, [[-2.6, 6], [-6, 7], [-12, 6.6]], 1, 0.32, T.BARK_D); tufts(p, 0, 5.6, 14, 1.4, T.THATCH_D);
}
