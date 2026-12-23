/** Szenen im Nebelgebirge, in Lórien, am Anduin, im Düsterwald und am Erebor. Maßstab wie in eriador.js. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { hobbit, horse, limb, man, rim, walk } from "./figures.js";

const GLOWING = fx({ soft: true, a: 0.75 });
const W = 1.35; // kräftiger Umriss

/** Warg, Blick nach s. leap: im Sprung, sonst geduckt. */
function warg(p, x, y, k, s, leap = false) {
  const q = ([a, b]) => [x + a * s * k, y + (b - (leap ? (a + 3) * 0.55 : 0)) * k];
  p.group();
  const legs = leap
    ? [[[-2.6, -2.6], [-4, -1.4], [-4.4, 0.2]], [[-1.6, -2.4], [-2.8, -0.8], [-2.6, 0.4]], [[2, -2.6], [3.6, -2], [4.8, -2.8]], [[2.4, -2.4], [4, -1.2], [5.4, -1.4]]]
    : [[[-2.4, -2.4], [-3.2, -1.2], [-2.6, 0]], [[-1.4, -2.2], [-1.8, -1], [-1.2, 0]], [[2, -2.2], [2.2, -1], [3, 0]], [[2.8, -2.2], [3.6, -1], [4.6, 0]]];
  for (const l of legs) limb(p, T.TOWER_D, l.map(q), 0.9 * k, 0.45 * k);
  p.group();
  shape(p, 0, T.TOWER_D, chaikin([[-3.2, -3.6], [-1, -4.2], [1.4, -4.8], [3, -3.8], [2.6, -2.2], [0, -2], [-2.8, -2.2]].map(q), 1), 0.22);
  shape(p, 2, T.TOWER_D, [[1.8, -4.4], [3.2, -5.6], [3.4, -4.8], [4.2, -5.4], [4.2, -4.4], [6, -3.4], [5.8, -2.8], [3.4, -2.8]].map(q), 0.2);
  line(p, 3, T.TOWER_D, [[-3, -3.4], [-4.6, -4.4], [-6, -3.6]].map(q), 1.2 * k, 0.2 * k);
  rim(p, [[-3, -3.6], [-0.8, -4.3], [1.4, -4.9], [3.2, -5.4]].map(q), 0.45 * k, T.STONE_L);
  p.add(7, T.LAVA_H, oval(...q([4.2, -3.9]), 0.34 * k, 0.26 * k, 7));
  p.add(7, T.WHITE, [[4.8, -3.1], [5.8, -3], [5.1, -2.4]].map(q));
}

/** Nacht vor dem Westtor: Gandalf hebt den brennenden Ast, Legolas spannt den Bogen, zwei Wölfe. */
export function wargsInHollin(p) {
  p.group(); // Steine des alten Rings
  for (const [x, y, h] of [[-4, -3.4, 6], [1.6, -4.4, 5], [8.4, -3, 4.4]]) shape(p, 0, T.STONE, [[x - 1, y + 1], [x - 0.8, y - h], [x + 0.5, y - h - 0.7], [x + 1.1, y + 1]], 0.24);
  p.group(); p.add(0, T.GLOW, blob(-1.6, -10.4, 6.4, 5.4, 16, p.rng, 0.25), GLOWING);
  p.group(); // Gandalf, den brennenden Ast hoch erhoben
  man(p, -3.6, 1.4, 1.08, walk(1, 1.3, 0.3, [[[1.6, -6.4], [2.6, -8.2]], [[-1.8, -4], [-2.4, -3]]]), { cloak: T.STONE, leg: T.TOWER_D, hat: T.TOWER_M, beard: T.STONE_L, rim: T.GOLD, rimW: 1.8, w: W });
  line(p, 9, T.BARK_D, [[-1.6, -6.6], [0, -9.4]], 0.7, 0.5);
  for (const [dx, dy, r, t] of [[0.2, -10.4, 1.5, T.LAVA], [0.5, -11, 1, T.LAVA_H], [-0.4, -11.6, 0.6, T.GOLD]]) p.add(10, t, blob(dx, dy, r, r * 1.2, 9, p.rng, 0.4));
  p.group(); // Legolas kniet und zielt
  man(p, -10.4, 2.4, 1, { feet: [[-2, 0], [1.4, 0]], knees: [[-1.4, -0.4], [2, -2]], hip: [-0.2, -2], neck: [0.2, -4.6], head: [0.5, -5.6], arms: [[[2, -3.8], [3.6, -4]], [[-0.6, -3.2], [0.8, -4]]] }, { cloak: T.PINE_M, leg: T.BARK_D, hair: T.GOLD, rim: T.STONE_L, rimW: 1.6, w: W });
  line(p, 9, T.BARK_L, chaikin([[-6.6, -5.4], [-5.2, -1.6], [-6.6, 2]], 2, false), 0.6, 0.4);
  line(p, 10, T.WHITE, [[-9.6, -1.6], [-4.4, -1.6]], 0.3);
  p.group(); warg(p, 9.6, -0.2, 1.05, -1, true);
  p.group(); warg(p, 12, 3.4, 0.95, -1);
}

/** Caradhras: Boromir bahnt brusttief den Weg durch den Schnee, Aragorn folgt mit einem Hobbit auf dem Rücken. */
export function snowOnCaradhras(p) {
  const drift = (pts) => { p.group(); shape(p, 0, T.SNOW, chaikin(pts, 2), 0.2); };
  p.group(); // Felsboden unter dem Schnee, damit keine Wehe im Gras liegt
  shape(p, 0, T.ROCK_M, [[-18, 3], [-15, -1], [-11, -3], [-7, -8.6], [-4, -6.4], [1, -10], [5, -6], [10, -9], [21, 1], [17, 4.4], [9, 3.6], [3, 5.8], [-5, 4.4], [-11, 5.4]], 0.3);
  p.add(1, T.ROCK_D, [[-18, 3], [-11, 1.6], [-4, 3], [3, 2.4], [11, 1.8], [21, 1], [17, 4.4], [9, 3.6], [3, 5.8], [-5, 4.4], [-11, 5.4]]);
  p.group(); // der Hang: Fels, aus dem die Wehe herabkommt
  shape(p, 0, T.ROCK_D, [[-2, 1], [3, -8], [6, -7], [10, -14.6], [13, -11], [16, -13], [22, 1.4]], 0.3);
  p.add(1, T.ROCK_M, [[10, -14.6], [13, -11], [16, -13], [22, 1.4], [12, 1]]);
  p.add(2, T.SNOW, [[7.6, -10.4], [10, -14.6], [13, -11], [16, -13], [18, -8], [15, -9.4], [13.4, -7], [11, -9.6], [9.4, -8]]);
  drift([[-14, 1.6], [-10, -5.6], [-3, -6.4], [2, -4.2], [7, -8.6], [12, -8], [15, -4], [19, 1.6]]);
  p.group(); // Aragorn mit Hobbit auf dem Rücken
  man(p, 6.4, 0.2, 1.02, walk(-1, 1.2, 1, [[[1.6, -4], [0.6, -5]], [[-1.4, -4], [-2.6, -3.4]]]), { cloak: T.TOWER_D, leg: T.BARK_D, hair: T.INK, rimW: 1.5, w: W });
  hobbit(p, 8.6, -3.4, { feet: [[-0.6, 0], [0.8, 0.2]], knees: [[-1.2, -1], [0.2, -0.8]], hip: [0.2, -2], neck: [-0.6, -4.2], head: [-1.2, -5.1], arms: [[[-1.8, -3.2], [-3, -3]], [[-1, -2.8], [-2.4, -2.2]]] }, { cloak: T.ROOF_R });
  p.group(); // Boromir wirft sich mit beiden Armen in die Wehe
  man(p, -3.8, 1.4, 1.14, walk(-1, 1.4, 1.8, [[[2.6, -5], [4.4, -4.6]], [[1.8, -3.6], [3.6, -2.6]]]), { cloak: T.ROOF_R, leg: T.BARK_D, hair: T.BARK_D, rimW: 1.6, w: W });
  drift([[-14.6, 3], [-12.6, -2.2], [-9, -3.4], [-5, -0.2], [-1, 0], [1, 2], [-4, 3.6]]);
  drift([[0, 3.2], [3, -0.2], [8, -0.8], [11, 0.4], [15.6, 3]]);
  p.group(); // aufgewirbelter Schnee
  for (let i = 0; i < 9; i++) p.add(0, T.SNOW, blob(-11.6 + p.rng() * 5, -5 + p.rng() * 3, 0.5, 0.45, 7, p.rng, 0.3));
  for (let i = 0; i < 14; i++) p.add(0, T.FOAM, oval(-12 + p.rng() * 26, -12 + p.rng() * 8, 0.24, 0.24, 6));
}

/** An der Grenze Lóriens: Haldir führt am Seil, hinter ihm gehen Gimli, Legolas und Aragorn mit verbundenen Augen. */
export function blindfolded(p) {
  const band = (x, y, k, head) => { // Binde über den Augen, mit flatternden Enden
    const [hx, hy] = [x + head[0] * k, y + head[1] * k];
    line(p, 11, T.INK, [[hx - 0.9 * k, hy], [hx + 0.9 * k, hy - 0.1]], 0.9 * k);
    line(p, 12, T.WHITE, [[hx - 0.85 * k, hy], [hx + 0.85 * k, hy - 0.1]], 0.6 * k);
    line(p, 12, T.WHITE, [[hx + 0.8 * k, hy - 0.1], [hx + 2 * k, hy + 0.9 * k]], 0.34, 0.12);
  };
  // Jeder tastet anders; wer nicht am Seil geht, hält den Vordermann an der Schulter.
  const step = (lean, s, arms) => walk(-1, s, lean, arms); // Blick nach links, Arme in ungespiegelten Werten
  const gimli = step(1.2, 0.8, [[[2.2, -4], [3.8, -3.4]], [[1.4, -3.4], [3, -2.4]]]); // beide Hände am Seil
  const legolas = step(0.5, 1.1, [[[1.8, -4.4], [3.9, -3.7]], [[-1.4, -4], [-1.8, -2.6]]]);
  const aragorn = step(1.5, 1.5, [[[2.4, -4.6], [4.8, -4.4]], [[0.6, -3.4], [2.4, -2]]]);
  p.group(); man(p, 11.6, -0.2, 1.06, aragorn, { cloak: T.TOWER_D, leg: T.BARK_D, hair: T.INK, rimW: 1.5, w: W }); band(11.6, -0.2, 1.06, aragorn.head);
  p.group(); man(p, 3.4, 1.6, 1, legolas, { cloak: T.PINE_D, leg: T.BARK_D, hair: T.GOLD, rimW: 1.5, w: W }); band(3.4, 1.6, 1, legolas.head);
  p.group(); man(p, -0.8, 2.6, 0.82, gimli, { cloak: T.THATCH_D, leg: T.BARK_D, hood: T.STONE, beard: T.ROOF_R, rimW: 1.7, w: 1.7 }); band(-0.8, 2.6, 0.82, gimli.head);
  p.group(); // Haldir geht voran und blickt zurück, der Bogen auf dem Rücken
  man(p, -9.4, 1, 1.08, walk(-1, 1.3, -0.6, [[[1.4, -4], [2.6, -3.4]], [[-1.4, -4], [-2.4, -2.8]]]), { cloak: T.STONE_L, leg: T.STONE, hair: T.GOLD, rim: T.WHITE, rimW: 1.6, w: W });
  line(p, 9, T.BARK_D, chaikin([[-11.4, -8.6], [-12.8, -5.2], [-11.2, -2]], 2, false), 0.5, 0.35);
  line(p, 13, T.BARK_L, chaikin([[-6.8, -2.4], [-5.4, -0.4], [-3.8, -0.2]], 1, false), 0.34); // Seil zu Gimli
}

/** Gwaihir hebt Gandalf vom Silbergipfel: weite Schwingen, der Magier hängt schlaff in den Fängen. */
export function gwaihirLifts(p) {
  p.group(); p.add(0, T.SHADOW, oval(1, 6.4, 7, 1.4, 14)); // Schatten auf dem Fels
  const wing = (s) => {
    p.group();
    shape(p, 0, T.BARK, chaikin([[s * 1.4, -10], [s * 6, -15.6], [s * 11.6, -18], [s * 18, -17], [s * 14.6, -15.2], [s * 17, -13.6], [s * 13, -12.4], [s * 14.6, -10.4], [s * 10, -10], [s * 10.6, -8], [s * 4, -7.6], [s * 1.2, -7.4]], 1), 0.24);
    rim(p, [[s * 1.8, -10.4], [s * 6.2, -15.2], [s * 11.6, -17.4], [s * 16.6, -16.8]], 0.55, T.GOLD);
  };
  wing(-1); wing(1);
  p.group(); // Gandalf, barhäuptig, Arme und Beine hängen
  man(p, 0.4, 1.2, 0.92, { feet: [[-1.4, 0.4], [0.6, 1]], knees: [[-1, -1.4], [0.6, -1.2]], hip: [-0.2, -3], neck: [0.8, -5.2], head: [2.2, -5.4], arms: [[[1.6, -3.6], [2, -1.8]], [[-0.8, -4], [-1.6, -2.2]]] }, { cloak: T.STONE_L, leg: T.STONE, hair: T.WHITE, beard: T.WHITE_D, rim: T.WHITE, rimW: 1.6, w: W });
  p.group(); // Rumpf, Kopf mit Schnabel, Fänge
  shape(p, 0, T.BARK_D, blob(0, -8.8, 2.4, 3, 14, p.rng, 0.08), 0.24);
  shape(p, 2, T.THATCH, oval(1.4, -12.4, 1.7, 1.5, 12), 0.2);
  shape(p, 3, T.GOLD, [[2.6, -13], [4.8, -12.4], [4.2, -10.8], [3.6, -11.6], [2.7, -11.4]], 0.18);
  p.add(5, T.INK, oval(1.9, -12.7, 0.34, 0.34, 7));
  for (const x of [-0.8, 1.6]) { limb(p, T.GOLD_D, [[x * 0.7, -6.8], [x, -4.4]], 0.7, 0.4); line(p, 2, T.INK, [[x - 0.8, -3.4], [x, -4.6], [x + 0.8, -3.4]], 0.44); }
}

/** Abschied in Lórien: Gimli kniet vor Galadriel, sie hält ihm drei goldene Haare hin. */
export function galadrielGift(p) {
  p.group(); p.add(0, T.GLOW, blob(5, -6.4, 6.6, 6.4, 18, p.rng, 0.15), GLOWING);
  p.group(); // Galadriel, hoch und weiß, die Hand gesenkt
  man(p, 5.4, 2, 1.28, { feet: [[-0.6, 0], [0.8, 0]], knees: [[-0.5, -1.6], [0.6, -1.6]], hip: [0.2, -3.2], neck: [0, -5.8], head: [-0.3, -6.9], arms: [[[-1.8, -4.4], [-3.4, -4.4]], [[1.2, -4], [1.4, -2.6]]] }, { cloak: T.WHITE, leg: T.WHITE_D, hair: T.GOLD, rim: T.WHITE, rimW: 1.6, w: 1.5, flare: [2.6, 0] });
  line(p, 9, T.GOLD, chaikin([[5.6, -7.6], [7.2, -5.6], [6.8, -2.6], [8, -0.6]], 2, false), 1, 0.3); // das Haar
  for (const d of [-0.5, 0, 0.5]) line(p, 13, T.GOLD, [[0.9, -3.6], [0.4 + d, -1.6]], 0.26, 0.14);
  p.group(); // Gimli auf einem Knie, die Kapuze abgenommen, den Kopf geneigt
  man(p, -4.6, 2.8, 1.06, { feet: [[-2.4, 0], [1.6, 0]], knees: [[-1.4, -0.3], [2.2, -1.8]], hip: [-0.2, -2], neck: [0.8, -4.4], head: [1.6, -5.1], arms: [[[1.8, -2.8], [3.6, -3.4]], [[-0.4, -2.6], [0.6, -1.8]]] }, { cloak: T.THATCH_D, leg: T.BARK_D, hair: T.ROOF_R, beard: T.ROOF_R, rimW: 1.7, w: 1.8 });
  line(p, 9, T.BARK_D, [[-9.6, 2.8], [-8.4, -1.2]], 0.56); shape(p, 10, T.STONE_L, [[-9.4, -0.6], [-8.6, -2.4], [-6.8, -0.8], [-8.2, -0.4]], 0.16); // die Axt am Boden
}

/** Gollum auf einem treibenden Stamm, bäuchlings, mit der Hand paddelnd, die Augen bleich. */
export function gollumOnLog(p) {
  p.group(); // Kielwasser
  for (const [x, y, w] of [[10, 0.4, 5], [13, -1.2, 4], [13.4, 2, 4.4], [-10, 1.4, 3]]) line(p, 0, T.FOAM, [[x - w / 2, y + 0.6], [x, y], [x + w / 2, y + 0.4]], 0.5, 0.16);
  p.group(); // der Stamm mit Aststummel
  shape(p, 0, T.BARK_D, chaikin([[-9, -1], [-7.6, -2.4], [7, -2.2], [9, -0.8], [7.4, 1.2], [-7.6, 1]], 1), 0.26);
  shape(p, 2, T.THATCH_D, oval(-8.4, -0.7, 0.8, 1.4, 10), 0.18);
  limb(p, T.BARK_D, [[4.6, -1.8], [6.6, -4.6]], 0.8, 0.4);
  rim(p, [[-7.4, -2.3], [0, -2.5], [6.6, -2.2]], 0.45, T.THATCH);
  p.group(); // Gollum: flach und dürr, großer Kopf
  limb(p, T.STONE_L, [[1.6, -3], [4.4, -4.6], [4, -2.2], [6, -2]], 0.85, 0.4);
  limb(p, T.STONE_L, [[2.2, -2.8], [-0.6, -3.6], [-2.6, -3.2]], 1.5, 1);
  limb(p, T.STONE_L, [[-1.6, -3.4], [-3, -1.4], [-4.8, 1.4]], 0.7, 0.34);
  limb(p, T.STONE, [[-2.2, -3.4], [-4.6, -4], [-5.6, -2.2]], 0.66, 0.32);
  shape(p, 2, T.STONE_L, oval(-4, -4.8, 1.7, 1.5, 12), 0.22);
  line(p, 3, T.TOWER_D, [[-3.2, -6.1], [-1.8, -5.6]], 0.3, 0.1);
  for (const x of [-4.8, -3.4]) { p.add(4, T.INK, oval(x, -4.9, 0.56, 0.5, 8)); p.add(5, T.GLOW, oval(x, -4.9, 0.95, 0.8, 8), GLOWING); p.add(5, T.WINDOW, oval(x, -4.9, 0.36, 0.32, 7)); }
}

/** Vor dem Tor des Erebor: Dáin steht mit der Axt über dem gefallenen König Brand, zwei Orks dringen ein. */
export function dainOverBrand(p) {
  p.group(); // Brand liegt, Schild und Krone neben ihm
  shape(p, 0, T.ROOF_B, chaikin([[-4.4, 1], [-2.6, -0.6], [2.8, -0.4], [5, 1.8], [2, 2.8], [-3, 2.6]], 1), 0.22);
  shape(p, 2, T.SAND, oval(-5.4, 1.4, 1, 0.9, 10), 0.18); line(p, 3, T.STONE_L, [[-5.8, 2], [-4.4, 2.3]], 0.5, 0.2);
  limb(p, T.BARK_D, [[4.4, 1.8], [7.4, 2.6]], 1, 0.6);
  shape(p, 4, T.ROOF_B, oval(0.4, 3.4, 2.1, 1.5, 12), 0.22); p.add(6, T.GOLD, oval(0.4, 3.4, 0.6, 0.45, 8));
  shape(p, 7, T.GOLD, [[-8.6, 3], [-8.6, 1.6], [-8, 2.2], [-7.4, 1.4], [-6.8, 2.2], [-6.2, 1.6], [-6.2, 3]], 0.14);
  p.group(); // Dáin breitbeinig darüber, die Axt über dem Kopf
  man(p, 0.6, 0.4, 1.08, { feet: [[-3.2, 0.2], [3, 0.6]], knees: [[-2.6, -1.8], [2.4, -1.6]], hip: [0, -3], neck: [-0.4, -5.4], head: [-0.8, -6.4], arms: [[[1.6, -6.6], [2.2, -8.4]], [[-2, -5.8], [-0.4, -8]]] }, { cloak: T.ROCK_D, leg: T.BARK_D, hair: T.STONE_L, beard: T.STONE_L, rim: T.GOLD, rimW: 1.8, w: 1.8 });
  line(p, 9, T.INK, [[-1.8, -8], [6, -10.6]], 0.8); line(p, 10, T.BARK_L, [[-1.8, -8], [6, -10.6]], 0.44);
  shape(p, 11, T.STONE_L, [[4.4, -12.8], [6.6, -12], [7.8, -9.6], [6.4, -8.4], [5.6, -10.2], [4, -10.6]], 0.22);
  for (const [x, y, s] of [[-11.4, 1.4, 1], [11.6, 2.2, -1]]) { // die Angreifer: krumm, der Speer voran
    p.group();
    man(p, x, y, 0.94, walk(s, 1.3, 2, [[[1.8, -4], [3.2, -4.2]], [[0.2, -3.2], [1.6, -3.4]]]), { cloak: T.MORD_M, leg: T.INK, hood: T.MORD_D, skin: T.MOSS, rim: T.STONE_L, rimW: 1.8, w: W });
    line(p, 9, T.INK, [[x - s * 2, y - 2.6], [x + s * 6.6, y - 4]], 0.5); shape(p, 10, T.STONE_L, [[x + s * 6, y - 4.6], [x + s * 8.2, y - 4.3], [x + s * 6.2, y - 3.2]], 0.16);
  }
}

/** Galadriel vor Dol Guldur: die erhobene Hand, weißes Licht, die Mauer stürzt. */
export function galadrielAtDolGuldur(p) {
  p.group(); // die berstende Mauer: kippende Blöcke
  for (const [x, y, w, h, a] of [[7, 1, 4, 5, 0.12], [11.6, 1.4, 3.6, 7.4, 0.34], [12.6, -8.4, 2.4, 2.2, 0.8], [8.8, -7, 2, 1.8, -0.5], [15.6, 2, 2.4, 2, -0.2]]) {
    const c = Math.cos(a), d = Math.sin(a);
    const turn = ([u, v]) => [x + u * c - v * d, y + u * d + v * c];
    shape(p, 0, T.TOWER_M, [[-w / 2, 0], [-w / 2, -h], [0, -h - 0.8], [w / 2, -h], [w / 2, 0]].map(turn), 0.26);
    rim(p, [[-w / 2, 0], [-w / 2, -h], [0, -h - 0.8]].map(turn), 0.34, T.STONE_L); // helle Kante, sonst nachts schwarz
  }
  for (let i = 0; i < 6; i++) p.add(1, T.SMOKE, blob(7 + i * 2, 1.6 - p.rng() * 2, 2, 1.3, 9, p.rng, 0.35));
  p.group(); // das Licht geht von der Hand zur Mauer
  p.add(0, T.GLOW, blob(-1, -7, 9, 7.4, 20, p.rng, 0.18), GLOWING);
  for (const [x, y] of [[9, -10.4], [11, -6], [8.6, -2]]) { line(p, 1, T.GLOW, [[-1.6, -8.4], [x, y]], 0.7, 2.6, GLOWING); line(p, 2, T.WHITE, [[-1.6, -8.4], [x, y]], 0.55, 0.12); }
  p.group(); // Galadriel, aufrecht, den Arm ausgestreckt
  man(p, -5.6, 2, 1.26, { feet: [[-1, 0], [1.2, 0]], knees: [[-0.7, -1.6], [0.9, -1.6]], hip: [0, -3.2], neck: [0.2, -5.8], head: [0.4, -6.9], arms: [[[1.8, -6], [3.4, -7.2]], [[-1.4, -4], [-2.2, -2.8]]] }, { cloak: T.WHITE, leg: T.WHITE_D, hair: T.GOLD, rim: T.WHITE, rimW: 1.8, w: 1.5, flare: [-3.6, -0.8] });
  line(p, 9, T.GOLD, chaikin([[-5.4, -7.6], [-7.6, -6], [-9.6, -6.4]], 2, false), 1.1, 0.2);
  p.add(14, T.WHITE, oval(-1.2, -7.2, 0.8, 0.8, 8));
}

/** Nachts am Nimrodel: ein Elb schießt aus der Baumkrone, zwei Orks waten durch den Bach. */
export function lorienAmbush(p) {
  p.group(); // der Bach
  line(p, 0, T.WATER_L, [[-14, 4.4], [-8, 2.6], [-1, 3.4], [6, 1.8]], 2.4, 1.2);
  p.group(); // Mallorn mit Fläz
  shape(p, 0, T.STONE_L, [[5.6, 2], [7, -12], [9, -12], [10.4, 2]], 0.26);
  shape(p, 1, T.BARK_D, rect(3.4, -10.4, 12.6, -9.2), 0.2);
  for (const [x, y, rx] of [[6, -18.6, 4.6], [11.4, -18, 4], [8.6, -21, 4.4]]) shape(p, 2, T.GOLD_D, blob(x, y, rx, 2.8, 12, p.rng, 0.18), 0.24);
  p.group(); // der Schütze kniet auf den Brettern
  man(p, 7.6, -10.4, 0.92, { feet: [[2, 0], [-1.4, 0]], knees: [[1.2, -0.4], [-2.2, -1.8]], hip: [0.2, -2], neck: [-0.4, -4.4], head: [-0.8, -5.4], arms: [[[-2.2, -3.4], [-4, -3]], [[0.4, -3], [-1.2, -3.4]]] }, { cloak: T.STONE, leg: T.STONE_L, hair: T.GOLD, rim: T.WHITE, rimW: 1.6, w: W });
  line(p, 9, T.BARK_L, chaikin([[2.8, -16], [2, -13.2], [4.4, -10.8]], 2, false), 0.6, 0.4);
  line(p, 10, T.WHITE, [[6.4, -13.6], [0, -10.2]], 0.3); line(p, 11, T.WHITE, [[-2, -8.8], [-5.4, -5.4]], 0.32, 0.08); // Pfeil im Flug
  for (const [x, y, k] of [[-6.4, 3, 1], [-12.4, 4.4, 0.92]]) {
    p.group();
    man(p, x, y, k, walk(1, 1.2, 2.2, [[[1.8, -4], [3.2, -4]], [[0.2, -3], [1.8, -2.8]]]), { cloak: T.MORD_M, leg: T.INK, hood: T.MORD_D, skin: T.MOSS, rim: T.STONE_L, rimW: 2, w: 1.5 });
    line(p, 9, T.STONE_L, [[x + 2.4, y - 3.2], [x + 5.6, y - 5.4]], 0.6, 0.2);
    line(p, 10, T.FOAM, [[x - 2.6, y + 0.4], [x, y - 0.3], [x + 2.6, y + 0.4]], 0.6, 0.2);
  }
}

/** Kampf unter den Bäumen: Thranduils Elben halten stand, hinter den Orks brennt der Wald. */
export function battleInMirkwood(p) {
  p.group(); p.add(0, T.GLOW, blob(12, -6, 7, 7, 16, p.rng, 0.25), GLOWING);
  p.group(); // zwei brennende Stämme
  for (const [x, h] of [[11, 11], [15.6, 8]]) {
    line(p, 0, T.INK, [[x, 1], [x + 0.4, -h]], 1.4, 0.6);
    for (const [dy, r, t] of [[0, 1.9, T.LAVA], [-1, 1.2, T.LAVA_H], [-2, 0.7, T.GOLD]]) p.add(2, t, blob(x + 0.4, -h + dy, r, r * 1.4, 9, p.rng, 0.4));
  }
  p.group(); // Elbenkönig mit Schwert, weiter vorn
  man(p, -3, 1.8, 1.18, walk(1, 1.5, 0.8, [[[2.2, -5.6], [3.6, -6.6]], [[-1.6, -4], [-2.6, -3.2]]]), { cloak: T.PINE_M, leg: T.BARK_D, hair: T.GOLD, rim: T.WHITE, rimW: 1.6, w: 1.4, flare: [-3.4, -1.2] });
  line(p, 9, T.INK, [[1.2, -6], [6, -11]], 0.8, 0.4); line(p, 10, T.WHITE, [[1.2, -6], [6, -11]], 0.44, 0.14);
  p.group(); // Bogenschütze kniet dahinter
  man(p, -11.4, 2.6, 1, { feet: [[-2, 0], [1.4, 0]], knees: [[-1.4, -0.4], [2, -2]], hip: [-0.2, -2], neck: [0.2, -4.6], head: [0.5, -5.6], arms: [[[2, -3.8], [3.6, -4]], [[-0.6, -3.2], [0.8, -4]]] }, { cloak: T.PINE_D, leg: T.BARK_D, hair: T.BARK_L, rim: T.STONE_L, rimW: 1.7, w: W });
  line(p, 9, T.BARK_L, chaikin([[-7.6, -5.2], [-6.2, -1.4], [-7.6, 2.2]], 2, false), 0.6, 0.4); line(p, 10, T.WHITE, [[-10.6, -1.4], [-5.4, -1.4]], 0.3);
  p.group(); // der Ork weicht zurück, den Schild hoch
  man(p, 8, 2.6, 1, walk(-1, 1.3, -1, [[[1.8, -4.6], [3, -5]], [[-0.2, -3], [-1.4, -3.4]]]), { cloak: T.MORD_M, leg: T.INK, hood: T.MORD_D, skin: T.MOSS, rim: T.STONE_L, rimW: 2, w: 1.5 });
  shape(p, 11, T.TOWER_M, oval(5, -2.6, 1.6, 2, 10), 0.22);
}

/** An der Furt beim Carrock: ein Beorninger mit der Axt hält die Hand auf, ein Zwerg zählt den Zoll ab. */
export function beornToll(p) {
  p.group(); // der Bär liegt am Ufer
  shape(p, 0, T.BARK_D, chaikin([[-15.4, 1.6], [-14, -3.4], [-10, -4.4], [-7.4, -2.4], [-7, 0.2], [-8.6, 1.8]], 1), 0.24);
  shape(p, 2, T.BARK_D, oval(-6.8, -1.8, 1.9, 1.7, 12), 0.22);
  for (const x of [-7.8, -5.6]) p.add(3, T.BARK_D, oval(x, -3.5, 0.6, 0.65, 8));
  p.add(4, T.THATCH_D, oval(-5.6, -1.2, 0.9, 0.7, 8)); p.add(5, T.INK, oval(-4.9, -1.4, 0.32, 0.3, 6));
  rim(p, [[-14.2, -2.8], [-10, -4.2], [-7.8, -3]], 0.5, T.THATCH);
  p.group(); // der Beorninger: groß, schwarzbärtig, die Axt aufgestützt
  man(p, -1.4, 1.8, 1.3, walk(1, 1.2, 0, [[[2, -4.4], [3.6, -4.6]], [[-2, -4.4], [-3, -4]]]), { cloak: T.THATCH_D, leg: T.BARK_D, hair: T.INK, beard: T.INK, rim: T.WHITE_D, rimW: 1.6, w: 1.7 });
  line(p, 9, T.BARK_D, [[-5.2, 1.8], [-5.2, -8.4]], 0.6); shape(p, 10, T.STONE_L, [[-5.2, -8.8], [-7.8, -9.4], [-8.2, -6.4], [-5.2, -7]], 0.2);
  p.group(); // der Zwerg reicht Münzen
  man(p, 6.8, 2.2, 0.86, walk(-1, 0.9, 0.6, [[[1.8, -4], [3.4, -4.6]], [[0.4, -3], [1.6, -3]]]), { cloak: T.ROOF_B, leg: T.BARK_D, hood: T.ROOF_BD, beard: T.STONE_L, rim: T.WHITE_D, rimW: 1.7, w: 1.7 });
  for (const [x, y] of [[3.6, -2.6], [4.3, -2.1]]) p.add(13, T.GOLD, oval(x, y, 0.45, 0.4, 7));
  p.group(); horse(p, 12.6, 0.8, 0.86, -1, T.BARK, { pack: true });
}
