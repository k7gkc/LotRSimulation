/** Zeichnungen der Szenen. Figuren in figures.js. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rubble, shape, smoke, soil, tufts } from "../../hires_kit.js";
import { blackRider, limb, man, rim, tracks } from "./figures.js";

const GLOWING = fx({ soft: true, a: 0.75 });
const MOONLIT = fx({ soft: true, a: 0.7 });

/** Zackiger Blitz oder Lichtstrahl: breiter Schein, darin ein weißer Kern. */
function bolt(p, pts, w) {
  line(p, 0, T.GLOW, pts, w * 5, w * 2);
  line(p, 1, T.INK, pts, w * 3.3, w * 1.4); // dunkler Saum, sonst verschwindet der Blitz im Papier
  line(p, 2, T.GOLD, pts, w * 2.1, w * 0.8);
  line(p, 3, T.WHITE, pts, w * 1.1, w * 0.4);
}

/** Gandalf wehrt sich auf einer Felsklippe gegen die Reiter: Stab erhoben, weißes Licht bricht aus. */
export function gandalfWeathertop(p) {
  tracks(p, [[-16, 3.4], [-11, 2.6], [-6, 3]]);
  p.group(); // Licht hinter der Gestalt, zuerst, damit alles davor liegt
  p.add(0, T.GLOW, blob(1.6, -14.6, 5.6, 4.6, 18, p.rng, 0.22), GLOWING);
  p.add(1, T.GLOW, blob(1.8, -14.8, 3.2, 2.8, 14, p.rng, 0.3), GLOWING);
  p.add(2, T.WHITE, blob(1.9, -15.4, 1.8, 1.6, 14, p.rng, 0.3), GLOWING);
  p.group(); // die Klippe
  shape(p, 0, T.ROCK_M, [[-6.6, 1], [-5.6, -2.6], [-4, -3.2], [-3.2, -5.4], [-0.6, -5.9], [2.6, -5.4], [3.6, -3.4], [5.4, -2.8], [6.4, 1]], 0.26);
  p.add(2, T.ROCK_D, [[0.8, -5.6], [2.6, -5.4], [3.6, -3.4], [5.4, -2.8], [6.4, 1], [1.8, 1], [2.2, -2]]);
  p.add(3, T.STONE_L, [[-3.2, -5.4], [-0.6, -5.9], [2.4, -5.4], [0.4, -4.8], [-2.4, -4.6]]);
  for (const c of [[[-4.4, -2.8], [-3.8, -1], [-4.4, 0.6]], [[-1.4, -4.4], [-0.8, -2.2], [-1.6, -0.2]], [[3.4, -3.2], [3, -1], [3.8, 0.4]]]) line(p, 4, T.INK, c, 0.18, 0.06);
  rubble(p, -5, 1.6, 2.4, 7); rubble(p, 4.6, 2, 2.2, 5);
  // Gandalf: breitbeinig, den Stab schräg nach oben, die andere Hand abwehrend
  man(p, -0.6, -5.4, 1.12, {
    feet: [[-1.7, 0], [1.6, 0]], knees: [[-1.3, -1.6], [1.1, -1.7]], hip: [0, -3], neck: [0.1, -5.7], head: [0.25, -6.7],
    arms: [[[-1.8, -5.2], [-2.8, -6]], [[1.6, -5.8], [2, -7.1]]],
  }, { cloak: T.STONE_L, leg: T.TOWER_D, hat: T.TOWER_M, beard: T.WHITE, flare: [3.1, -2.2], rim: T.WHITE });
  line(p, 9, T.INK, [[0.9, -10.4], [2.1, -15.4]], 0.62);
  line(p, 10, T.BARK_L, [[0.9, -10.4], [2.1, -15.4]], 0.34);
  p.group(); p.add(0, T.WHITE, oval(2.15, -15.6, 0.66, 0.66, 10));
  bolt(p, [[2.4, -15.8], [5.2, -15.2], [5, -13.2], [8.6, -11.8], [8.2, -10], [10.6, -8.6]], 0.42);
  bolt(p, [[1.8, -15.9], [-1.6, -16.6], [-1.8, -15], [-5.6, -14.4], [-5.8, -12.4], [-8, -10.4]], 0.36);
  bolt(p, [[2.3, -16], [3.6, -18.4], [3, -19.2], [4.4, -21]], 0.22);
  p.group(); blackRider(p, -10.6, 2.2, 0.92, 1, { sword: [3, -8.6] });
  p.group(); blackRider(p, 11.8, 1.4, 0.95, -1, { rear: true, sword: [2.8, -8.4] });
  p.group(); blackRider(p, -13.8, -2.8, 0.66, 1);
  tufts(p, 0, 3, 14, 1.8);
}

/** Flugtier von unten-seitlich: zwei Schwingen aus Haut, langer Hals, Reiter auf dem Rücken. */
function fellBeast(p, x, y, k) {
  const q = ([a, b]) => [x + a * k, y + b * k];
  const wing = (s, back) => {
    const pts = [[0, -0.4], [s * 2.6, -3], [s * 5, -3.9], [s * 8.8, -2], [s * 7, -1.7], [s * 7.2, 0.3], [s * 5.2, -0.5], [s * 4.8, 1.5], [s * 3, 0.3], [s * 1.6, 1.6], [s * 0.3, 0.8]].map(q);
    p.group();
    shape(p, 0, back ? T.TOWER_M : T.TOWER_D, pts, 0.24);
    for (const end of [[s * 7.2, 0.3], [s * 4.8, 1.5]]) line(p, 2, T.INK, [q([s * 4.9, -3.6]), q(end)], 0.2, 0.06);
    line(p, 3, T.INK, [q([0, -0.4]), q([s * 2.6, -3]), q([s * 5, -3.9]), q([s * 8.8, -2])], 0.62 * k, 0.14 * k);
    rim(p, [q([0.2 * s, -0.7]), q([s * 2.6, -3.3]), q([s * 5, -4.15]), q([s * 8.6, -2.3])], back ? 0.22 : 0.34, T.STONE_L);
  };
  wing(1, true); wing(-1, false);
  p.group();
  limb(p, T.TOWER_D, [q([0.6, 0.6]), q([2, 2]), q([4.2, 1.8]), q([5.4, 3])], 1.1 * k, 0.1 * k); // Schwanz
  shape(p, 2, T.TOWER_D, oval(...q([0, 0.2]), 1.7 * k, 1.15 * k, 12), 0.2);
  limb(p, T.TOWER_D, [q([-1, 0]), q([-2.4, 0.9]), q([-2.6, 2.3]), q([-3.6, 2.8])], 0.9 * k, 0.46 * k); // Hals nach unten
  shape(p, 4, T.TOWER_D, [q([-3.3, 2.4]), q([-3.1, 3.1]), q([-5.1, 3.8]), q([-4.4, 3]), q([-5.3, 3]), q([-4, 2.2])], 0.16);
  p.group(); // Reiter
  shape(p, 0, T.INK, [q([-0.9, -0.7]), q([-0.5, -2.2]), q([0, -2.6]), q([0.5, -2]), q([0.6, -1]), q([2.2, -0.5]), q([0.4, -0.2])], 0.12);
}

/** Legolas schießt aus dem Boot auf den Schatten über den Schnellen. */
export function sarnGebirShot(p) {
  p.group(); // Kielwasser führt ins Bild
  for (const [x, y, w] of [[-9.6, 2.2, 2.6], [-7.4, 0.6, 2.8], [6, 2.8, 2.2], [-3.8, 3.4, 1.8]]) line(p, 0, T.FOAM, [[x - w / 2, y], [x, y - 0.4], [x + w / 2, y]], 0.34, 0.14);
  // Boot: flacher grauer Elbenkahn, Bug aufgezogen
  p.group();
  const slim = (pts) => pts.map(([a, b]) => [a * 0.74, b]); // Kahn schmal halten, der Anduin ist hier eng
  const hull = slim([[-8.6, -2.4], [-7, -0.5], [-3.6, 0.6], [2.6, 0.7], [6.6, -0.4], [9, -3.2], [6.2, -1.7], [2, -1.2], [-3.4, -1.2], [-6.4, -1.6]]);
  shape(p, 0, T.STONE, chaikin(hull, 1), 0.3);
  p.add(2, T.ROCK_D, chaikin(slim([[-7, -0.5], [-3.6, 0.6], [2.6, 0.7], [6.6, -0.4], [2.4, 0], [-3.4, -0.1]]), 1));
  line(p, 3, T.WHITE, slim([[-8.2, -2.2], [-6.4, -1.5], [-3.4, -1.1], [2, -1.1], [6.2, -1.6], [8.8, -3]]), 0.28, 0.2);
  // Ruderer: tief geduckt, die Stange quer
  man(p, -3.1, -0.8, 0.82, {
    feet: [[-1, 0], [1.2, 0]], knees: [[0, -1.6], [2, -1.4]], hip: [-0.4, -1.3], neck: [0.8, -3.4], head: [1.3, -4.2],
    arms: [[[1.8, -2], [2.6, -1.4]], [[0.2, -1.8], [1.6, -0.9]]],
  }, { cloak: T.PINE_D, hair: T.BARK_D, flare: [0.8, -0.2] });
  line(p, 9, T.INK, [[-1.4, -1.8], [-5.8, 2.6]], 0.5);
  line(p, 10, T.BARK_L, [[-1.4, -1.8], [-5.8, 2.6]], 0.26);
  // Legolas: aufrecht, zurückgelehnt, Bogen gespannt nach links oben
  p.group();
  man(p, 2.6, -0.6, 1.18, {
    feet: [[-1.4, 0], [1.3, 0]], knees: [[-1, -1.7], [1, -1.6]], hip: [0.2, -3.1], neck: [0.5, -5.7], head: [0.3, -6.8],
    arms: [[[-1.4, -6.1], [-2.9, -7]], [[2.2, -5.2], [0.5, -5.6]]],
  }, { cloak: T.PINE_M, leg: T.BARK_D, hair: T.GOLD, flare: [2.8, -2.2], rim: T.WHITE });
  const hand = [-0.4, -8.9], nock = [3.6, -7.2];
  const bow = chaikin([[1.3, -12], [-0.9, -10.9], hand, [-1.2, -6.6], [-1.2, -4.4]], 2, false);
  line(p, 9, T.INK, bow, 0.6); line(p, 10, T.BARK_L, bow, 0.3);
  line(p, 10, T.WHITE, [[1.3, -12], nock, [-1.2, -4.4]], 0.1);
  line(p, 11, T.INK, [nock, [-2.6, -10]], 0.3); line(p, 12, T.WHITE, [[-1.9, -9.6], [-3, -10.3]], 0.34, 0.06);
  // das Flugtier, links oben, vor einem bleichen Wolkenfetzen
  p.group(); p.add(0, T.MIST, blob(-10.6, -16.4, 9.6, 4.8, 18, p.rng, 0.3), MOONLIT);
  p.group();
  fellBeast(p, -10.6, -16.4, 1.02);
}

/** Zwei Drúedain vor ihrem bleichen Wachstein, dahinter dunkle Tannen: hell, dunkel, hell. */
export function druedainWatch(p) {
  p.group(); // Tannenwand als dunkler Grund
  for (const [x, h, w] of [[-5.6, 11, 2.6], [-2.8, 14.4, 3.2], [1, 13.6, 3.2], [4.4, 12, 2.8]]) {
    for (let i = 0; i < 3; i++) {
      const y = -1.4 - (h * i) / 4.2, ww = w * (1 - i * 0.24);
      p.add(i, T.PINE_D, [[x - ww, y], [x - ww * 0.2, y - h * 0.34], [x, y - h * 0.5], [x + ww * 0.25, y - h * 0.32], [x + ww, y], [x, y - 0.6]]);
    }
  }
  soil(p, 0, 1.2, 11, 3, T.HILL_L);
  p.group(); // der Wachstein: hockender Mann, bleich gegen die Tannen
  shape(p, 0, T.WHITE_D, [[-3.6, 0.4], [-4, -1.8], [-4.4, -3.4], [-3.2, -4.2], [-3.5, -5.6], [-2.4, -6.6], [-2.1, -8.6], [-1.3, -9.8], [-0.1, -9.5], [0.6, -10], [1.8, -9], [1.7, -7.6], [2.7, -6.7], [3.7, -5.4], [3, -4.6], [4.3, -3.2], [3.9, -1.4], [4.2, 0.4]], 0.34);
  p.add(2, T.STONE, [[0.6, -10], [1.8, -9], [1.7, -7.6], [2.7, -6.7], [3.7, -5.4], [3, -4.6], [4.3, -3.2], [3.9, -1.4], [4.2, 0.4], [1.2, 0.4], [1.8, -2.4], [0.9, -4.6], [1.3, -7.2]]);
  p.add(3, T.WHITE, [[-2.1, -8.6], [-1.3, -9.8], [-0.1, -9.5], [-1, -8.6]]);
  p.add(3, T.TOWER_D, [[-1.8, -8], [1.5, -8.2], [1.2, -7], [0.1, -7.3], [-1.4, -6.9]]); // tiefe Braue
  for (const s of [-1, 1]) line(p, 3, T.ROCK_D, [[s * 3, -5], [s * 3.4, -2.8], [s * 0.6, -2.2]], 0.56, 0.3); // Arme um die Knie
  line(p, 3, T.ROCK_D, [[0.05, -2.2], [-0.1, 0.2]], 0.3);
  p.add(4, T.MOSS, blob(-3, -0.2, 1.5, 0.8, 9, p.rng, 0.4)); p.add(4, T.MOSS, blob(-2.6, -5.2, 1, 0.55, 8, p.rng, 0.4));
  // Drúadan links: steht, Gewicht auf dem Stab, späht hinaus
  const wose = (x, y, s, j) => man(p, x, y, 1.55, {
    ...j, feet: j.feet.map(([a, b]) => [a * s, b]), knees: j.knees.map(([a, b]) => [a * s, b]), hip: [j.hip[0] * s, j.hip[1]],
    neck: [j.neck[0] * s, j.neck[1]], head: [j.head[0] * s, j.head[1]], arms: j.arms.map((a) => a.map(([c, d]) => [c * s, d])),
  }, { cloak: T.BARK_D, leg: T.BARK_D, hair: T.INK, skin: T.SAND, flare: [1.3 * s, -0.8], rim: T.WHITE_D, rimW: 1.7 });
  p.group();
  wose(-9.6, 2.6, 1, { feet: [[-1, 0], [1.1, 0]], knees: [[-1.1, -1], [1, -1]], hip: [0, -1.9], neck: [-0.2, -4], head: [-0.6, -4.6], arms: [[[-2, -2.8], [-1.7, -3.9]], [[1.2, -2.6], [0.8, -1.8]]] });
  line(p, 9, T.INK, [[-12.4, 2.6], [-12.2, -8.4]], 0.76); line(p, 10, T.BARK_L, [[-12.4, 2.6], [-12.2, -8.4]], 0.42);
  // Drúadan rechts: hockt am Feuer und legt nach
  p.group();
  wose(9.6, 2.8, -1, { feet: [[-0.9, 0], [1.1, 0]], knees: [[0.8, -1.9], [1.8, -1.4]], hip: [-0.9, -0.9], neck: [0.1, -2.9], head: [0.6, -3.5], arms: [[[1.2, -1.6], [2.4, -1.3]], [[-0.6, -1.4], [0.6, -0.6]]] });
  p.group(); p.add(0, T.GLOW, blob(2.6, 1.4, 3.4, 2.4, 14, p.rng, 0.2), GLOWING);
  p.group();
  for (const [a, b] of [[1.2, 3], [2.4, 3.3], [3.6, 2.9]]) shape(p, 0, T.STONE_L, oval(a, b, 0.62, 0.4, 8), 0.14);
  limb(p, T.BARK, [[1.4, 2.6], [3.6, 2]], 0.34, 0.24); limb(p, T.BARK, [[3.6, 2.7], [1.6, 1.9]], 0.34, 0.24);
  p.group();
  shape(p, 0, T.LAVA, chaikin([[1.6, 2.4], [1.7, 1], [2.3, 1.4], [2.5, -0.6], [3.2, 1], [3.6, 0.4], [3.5, 2.4]], 1), 0.12);
  p.add(2, T.LAVA_H, chaikin([[2.1, 2.3], [2.4, 0.8], [3, 2.3]], 1));
  smoke(p, 3, -2.4, 0.55);
  tufts(p, 0, 3.4, 10, 1.2);
}
