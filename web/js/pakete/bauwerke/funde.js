/** Neue Entdeckungen des Pakets Bauwerke in Mordor, Rhûn, Khand und Harad. */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape, tufts } from "../../hires_kit.js";
import { placed, tube } from "../../areas/mordor/wesen.js";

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

const rook = (p, x, y, k, s) => { p.group(); shape(p, 0, T.INK, placed(x, y, k, s)(chaikin([[-2.6, 0.6], [-1, -0.8], [0.4, -1.8], [1, -2.6], [1.8, -2.4], [2.8, -1.9], [1.7, -1.6], [1.2, -0.3], [0, 0.3]], 1)), 0); };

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
