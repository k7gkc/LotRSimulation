/** Szenen in Eriador. Je Szene höchstens drei Hauptfiguren mit klarer Haltung. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, smoke, soil, tufts } from "../../hires_kit.js";
import { blackRider, limb, man, rim, tracks } from "./figures.js";

const GLOWING = fx({ soft: true, a: 0.75 });

/** Gelenkpunkte für eine stehende oder schreitende Gestalt; s spiegelt, step ist die Schrittweite. */
function walk(s = 1, step = 1, lean = 0, arms = [[[-1.4, -4], [-1.6, -2.6]], [[1.4, -4], [1.7, -2.8]]]) {
  const m = ([a, b]) => [a * s, b];
  return {
    feet: [[-1.1 * step, 0], [1.2 * step, 0]].map(m), knees: [[-0.8 * step, -1.6], [0.9 * step, -1.7]].map(m),
    hip: m([lean * 0.2, -3.1]), neck: m([lean * 0.6, -5.7]), head: m([lean * 0.9, -6.7]),
    arms: arms.map((a) => a.map(m)),
  };
}

/** Hobbit: kurz, barfuß, mit Lockenkopf. Größe etwa fünf Einheiten. */
function hobbit(p, x, y, j, o = {}) {
  man(p, x, y, 0.64, j, { cloak: T.PINE_M, leg: T.BARK, hair: T.BARK_D, rimW: 1.5, ...o });
}

/** Pferd oder Pony ohne Reiter, Blick nach s. o: gallop, pack, mane */
function horse(p, x, y, k, s, coat, o = {}) {
  const q = ([a, b]) => [x + a * s * k, y + b * k];
  const g = o.gallop ? 1 : 0, mane = o.mane ?? T.INK;
  p.group();
  limb(p, T.SHADOW, [q([-2.3, -2.9]), q([-2.9 - g, -1.5]), q([-2.4 - g * 2.2, -g * 0.9])], 0.6 * k, 0.28 * k);
  limb(p, T.SHADOW, [q([1.2, -2.8]), q([1.1 + g * 1.4, -1.5 - g * 0.4]), q([1.3 + g * 2.4, -g * 1.2])], 0.56 * k, 0.26 * k);
  limb(p, coat, [q([-1.7, -2.8]), q([-1.6 - g, -1.4]), q([-1.1 - g * 2, -g * 0.3])], 0.62 * k, 0.28 * k);
  limb(p, coat, [q([1.7, -2.8]), q([2 + g * 1.4, -1.6]), q([1.8 + g * 2.6, -g * 0.6])], 0.56 * k, 0.26 * k);
  p.group();
  shape(p, 0, coat, chaikin([[-2.9, -3.8], [-1.2, -4.3], [1, -4], [2.2, -4.3], [2.3, -2.9], [0.6, -2.4], [-1.4, -2.5], [-2.8, -2.8]].map(q), 2), 0.2);
  shape(p, 2, coat, chaikin([[1, -3.9], [2.3, -5.9 + g], [3, -6.4 + g], [4.4, -5 + g], [4.1, -4.4 + g], [3.2, -5 + g], [2.3, -3.2]].map(q), 1), 0.18);
  shape(p, 3, coat, [q([2.9, -6.2 + g]), q([2.9, -7 + g]), q([3.4, -6.3 + g])], 0.12);
  line(p, 4, mane, [q([1.2, -4.1]), q([2.4, -6.1 + g]), q([3, -6.6 + g])], 0.6 * k, 0.22 * k);
  line(p, 4, mane, [q([-2.8, -3.8]), q([-4 - g, -3.2 - g]), q([-4.2 - g * 1.8, -1.2 - g * 2])], 0.85 * k, 0.1 * k);
  rim(p, [q([-2.6, -3.6]), q([-1.1, -4.15]), q([0.8, -3.9])], 0.26 * k, o.rim ?? T.STONE_L);
  if (o.pack) {
    p.group();
    shape(p, 0, T.THATCH, blob(...q([-1, -4.9]), 1.5 * k, 1 * k, 9, p.rng, 0.15), 0.18);
    shape(p, 1, T.SAND, blob(...q([0.6, -4.8]), 1 * k, 0.8 * k, 9, p.rng, 0.15), 0.16);
    line(p, 3, T.BARK_D, [q([-1, -5.9]), q([-0.9, -2.9])], 0.24 * k);
  }
}

/** Drei Gestalten an der grünen Tür, ein Hobbit flieht hinten hinaus. */
export function crickhollow(p) {
  soil(p, 0, 0.6, 16, 3.4, T.HILL_D);
  p.group(); // das Haus: niedrig, Strohdach
  shape(p, 0, T.WHITE_D, rect(-6, -6, 8, 0), 0.28);
  p.add(2, T.STONE, rect(3.6, -6, 8, 0));
  shape(p, 3, T.THATCH_D, chaikin([[-7.4, -5.6], [-4.6, -10.4], [6.2, -10.4], [9.4, -5.6]], 1), 0.28);
  p.add(5, T.THATCH, [[-6, -6.4], [-4.2, -9.6], [1.6, -9.6], [0.4, -6.4]]);
  shape(p, 6, T.STONE, rect(4.6, -12.2, 6.4, -9.4), 0.2);
  p.group(); // grüne Tür, ein Fenster mit Licht
  shape(p, 0, T.DOOR, chaikin([[-2.6, 0], [-2.6, -3.4], [-1.2, -4.4], [0.2, -3.4], [0.2, 0]], 1), 0.22);
  shape(p, 1, T.WINDOW, rect(2.2, -4, 4.4, -2), 0.2); line(p, 3, T.BARK_D, [[3.3, -4], [3.3, -2]], 0.2);
  p.group(); p.add(0, T.GLOW, blob(3.3, -2.6, 3.6, 2.8, 14, p.rng, 0.2), GLOWING);
  // zwei Schwarze vor der Tür: einer pocht, einer wartet mit blankem Schwert
  p.group();
  man(p, -5.6, 1.8, 1.02, walk(1, 1, 1.2, [[[-0.6, -4.2], [-0.2, -3]], [[2.6, -5.6], [3.4, -6.8]]]), { cloak: T.INK, leg: T.INK, hood: T.INK, rim: T.STONE_L, rimW: 1.6, flare: [1.8, -0.6] });
  man(p, -10, 2.8, 0.96, walk(1, 1.1, 0.4, [[[-1.6, -4], [-2, -2.4]], [[1.8, -4], [2.4, -3.4]]]), { cloak: T.INK, leg: T.INK, hood: T.INK, rim: T.STONE_L, rimW: 1.6, flare: [1.8, -0.8] });
  line(p, 9, T.INK, [[-7.6, -0.6], [-5.4, -4.6]], 0.46); line(p, 10, T.STONE_L, [[-7.6, -0.6], [-5.4, -4.6]], 0.24);
  // Dick Bolger rennt aus der Hintertür
  p.group();
  hobbit(p, 12.6, 2.6, { feet: [[-2, -0.8], [2.2, 0]], knees: [[-1.6, -2.4], [1.6, -2]], hip: [-0.2, -3], neck: [1.2, -5.4], head: [1.9, -6.4], arms: [[[-0.8, -4.2], [-2.2, -3.6]], [[2.8, -4.8], [3.8, -6]]] }, { cloak: T.ROOF_R });
  tracks(p, [[9, 1.4], [10.6, 2.4]], 1);
  tufts(p, -2, 2.6, 14, 1.6);
}

/** Bauer Maggot mit Forke und Hunden gegen den Reiter auf dem Hofweg. */
export function maggotRider(p) {
  tracks(p, [[-19, 3.6], [-13, 2.8], [-10, 2.2]]);
  p.group(); // Zaunpfosten am Weg
  for (const x of [8.6, 11.4, 14.2]) limb(p, T.BARK_L, [[x, 1], [x, -3.6]], 0.5, 0.42);
  line(p, 2, T.BARK, [[8.6, -2.6], [14.2, -2.8]], 0.4);
  p.group(); blackRider(p, -8.6, 1.8, 1.12, 1, { sword: [1.4, -4] });
  // zwei Hunde: geduckt, Zähne nach vorn
  const dog = (x, y, k) => {
    p.group();
    for (const d of [-1.2, -0.5, 0.9, 1.5]) limb(p, T.BARK_D, [[x + d * k * 0.7, y - 1.5 * k], [x + d * k, y]], 0.4 * k, 0.24 * k);
    shape(p, 2, T.BARK, chaikin([[x - 1.8 * k, y - 1.8 * k], [x - 0.6 * k, y - 1.4 * k], [x + 1.2 * k, y - 2.6 * k], [x + 2 * k, y - 1.8 * k], [x + 1.6 * k, y - 0.9 * k], [x - 1.6 * k, y - 1 * k]].map(([a, b]) => [2 * x - a, b]), 1), 0.18);
    shape(p, 3, T.BARK, [[x - 1.2 * k, y - 2.5 * k], [x - 2.2 * k, y - 2.9 * k], [x - 3.3 * k, y - 2 * k], [x - 2 * k, y - 1.7 * k]], 0.14);
    line(p, 5, T.BARK, [[x + 1.7 * k, y - 1.7 * k], [x + 2.7 * k, y - 3 * k]], 0.34 * k, 0.1 * k);
    rim(p, [[x - 1.3 * k, y - 2.6 * k], [x + 0.4 * k, y - 1.8 * k], [x + 1.7 * k, y - 1.9 * k]], 0.2 * k, T.THATCH);
  };
  dog(0.2, 3.2, 1.1); dog(2.8, 0.6, 0.95);
  p.group(); // Maggot: breitbeinig, die Forke quer vor sich
  man(p, 6.4, 1.6, 1.1, walk(-1, 1.3, 0.5, [[[-0.4, -3.6], [1.8, -3.6]], [[2.2, -5], [2.6, -5.6]]]), { cloak: T.ROOF_B, leg: T.BARK_D, hair: T.STONE, rimW: 1.5 });
  line(p, 9, T.INK, [[1.4, 0], [7.4, -7.4]], 0.62); line(p, 10, T.BARK_L, [[1.4, 0], [7.4, -7.4]], 0.34);
  for (const d of [-0.7, 0, 0.7]) line(p, 11, T.INK, [[1.6 + d, -0.2 + d * 0.8], [0.4 + d, 1.4 + d * 0.8]], 0.3, 0.1);
  tufts(p, 0, 3.6, 13, 1.4);
}

/** Tom Bombadil stapft singend heran, aus der Weidenwurzel ragen zwei Hobbitbeine. */
export function tomAtTheWillow(p) {
  p.group(); // Wurzelstock der alten Weide mit Spalt
  shape(p, 0, T.BARK, chaikin([[-12, 1.4], [-10.6, -3], [-11.6, -8], [-9, -11.4], [-6, -10.2], [-5, -6], [-4.4, -2.4], [-2, 1.6]], 1), 0.3);
  p.add(2, T.BARK_D, [[-7.4, -10.6], [-6, -10.2], [-5, -6], [-4.4, -2.4], [-2, 1.6], [-6, 1.4], [-7, -4]]);
  shape(p, 3, T.INK, [[-8.6, -1], [-7.6, -5.4], [-6.6, -1]], 0.14);
  p.group(); // Weidenruten hängen über dem Ufer
  for (const [x, y, ex, ey] of [[-9.6, -11, -15, -3], [-8.4, -11.4, -12, -2], [-7, -11, -3.6, -4.4], [-6.4, -10, -1.6, -7]]) line(p, 0, T.LEAF_M, chaikin([[x, y], [(x + ex) / 2, y - 1.6], [ex, ey]], 2, false), 0.55, 0.08);
  p.group(); // Beine eines Hobbits, kopfüber festgeklemmt
  limb(p, T.PINE_M, [[-7.6, -4], [-5.6, -5], [-4.2, -6.8]], 0.9, 0.5); limb(p, T.PINE_M, [[-7.4, -3.4], [-4.8, -3.4], [-3, -4.4]], 0.9, 0.5);
  for (const [x, y] of [[-4, -7.1], [-2.7, -4.6]]) shape(p, 2, T.SAND, oval(x, y, 0.6, 0.4, 8), 0.12);
  p.group(); // Tom: blauer Rock, gelbe Stiefel, hoher Hut mit Feder, ein Arm schwenkt
  man(p, 6, 2, 1.28, walk(-1, 1.5, 1, [[[-2, -4.6], [-2.6, -2.8]], [[2.2, -6.2], [3, -8]]]), { cloak: T.ROOF_B, leg: T.GOLD, hat: T.ROOF_BD, beard: T.THATCH_D, rimW: 1.5, rim: T.WHITE_D });
  line(p, 9, T.WHITE, chaikin([[5, -9.8], [5.8, -11.4], [7.4, -12]], 1), 0.6, 0.1);
  for (const [x, y] of [[3.9, 2], [7.8, 2]]) shape(p, 2, T.GOLD, oval(x, y - 0.3, 1.1, 0.7, 8), 0.14);
  p.group();
  for (const [x, y, w] of [[-9, 3.4, 4], [-2, 4.2, 3.2], [4, 4.4, 4.2]]) line(p, 0, T.WATER, [[x - w / 2, y], [x, y - 0.4], [x + w / 2, y]], 0.55, 0.2);
  tufts(p, -3, 2.2, 10, 1.2);
}

/** Aufbruch aus Bree: Sam führt das Pony Lutz, Lutz Farning lehnt grinsend an seiner Hecke. */
export function leavingBree(p) {
  tracks(p, [[-18, 2.2], [-12, 1.4], [-7, 2]]);
  p.group(); // Hecke und Tor
  for (let i = 0; i < 9; i++) shape(p, 0, i % 2 ? T.LEAF_D : T.PINE_M, blob(9 + (i % 5) * 1.9, -1.4 - (i > 4 ? 1.7 : 0), 1.7, 1.5, 9, p.rng, 0.3), 0.18);
  p.group(); // Lutz Farning: auf die Ellbogen gelehnt, ein Apfel in der Hand
  man(p, 9.6, 1.6, 1.08, walk(-1, 0.6, 1.4, [[[1.6, -4], [3.2, -4.4]], [[1.2, -5], [2.6, -6.4]]]), { cloak: T.TOWER_M, leg: T.BARK_D, hair: T.INK, rimW: 1.4 });
  p.add(9, T.ROOF_R, oval(6.6, -5.6, 0.7, 0.7, 8));
  p.group(); horse(p, -6.4, 1.8, 1.02, 1, T.BARK_L, { pack: true, mane: T.BARK_D });
  p.group(); // Sam geht voran, den Zügel in der Hand, den Kopf zurückgedreht
  hobbit(p, 2.4, 2.8, walk(1, 1.3, 0.5, [[[-1.8, -4], [-2.8, -3.8]], [[1.4, -4], [1.8, -2.6]]]), { cloak: T.THATCH_D });
  line(p, 9, T.INK, [[0.6, 0.4], [-2.6, -3.4]], 0.2);
  tufts(p, -3, 2.8, 14, 1.4);
}

/** Sarn-Furt bei Nacht: zwei Reiter brechen durch das Wasser, ein Waldläufer weicht mit blankem Schwert. */
export function sarnFord(p) {
  p.group(); // das seichte Wasser der Furt
  for (const [x, y, w] of [[-12, 1.6, 6], [-4, 2.6, 5], [-9, -1.4, 4], [2, 1, 4], [-14, -2.6, 3]]) line(p, 0, T.WATER_L, [[x - w / 2, y], [x, y - 0.5], [x + w / 2, y]], 0.6, 0.2);
  rubble(p, 0, 3, 3, 6);
  p.group(); blackRider(p, -13.6, -1.8, 0.82, 1);
  p.group(); blackRider(p, -5.6, 2.2, 1.04, 1, { rear: true, sword: [4.4, -7.8] });
  p.group();
  for (let i = 0; i < 12; i++) p.add(0, T.FOAM, blob(-8 + p.rng() * 6, 1.4 + p.rng() * 1.6, 0.6, 0.34, 7, p.rng, 0.3));
  p.group(); // der Waldläufer: rücklings, Klinge hoch
  man(p, 7, 2.4, 1.16, walk(-1, 1.5, -1.2, [[[2.4, -5.4], [3.4, -7]], [[-0.6, -4.2], [0.6, -3.4]]]), { cloak: T.PINE_D, leg: T.BARK_D, hood: T.PINE_M, rim: T.STONE_L, rimW: 1.6, flare: [-1.8, -0.8] });
  line(p, 9, T.INK, [[3.2, -5.8], [-0.2, -10.2]], 0.62); line(p, 10, T.STONE_L, [[3.2, -5.8], [-0.2, -10.2]], 0.34);
  tufts(p, 7, 3, 6, 1.4);
}

/** Gildors Elben ziehen singend durch den Wald, ein Hobbit horcht hinter dem Busch. */
export function gildorWalk(p) {
  tracks(p, [[-17, 3], [-11, 2.2], [-6, 2.8]]);
  p.group(); p.add(0, T.GLOW, blob(6.4, -6.4, 5, 4.4, 16, p.rng, 0.2), GLOWING);
  const elf = (x, y, k, arms, o) => man(p, x, y, k, walk(1, 1.1, 0.5, arms), { cloak: T.ROCK_D, leg: T.BARK_D, hair: T.GOLD, rim: T.WHITE, rimW: 1.8, flare: [-1.9, -1], ...o });
  p.group();
  elf(-6.4, 1.2, 1.1, [[[-1.2, -4], [-1.2, -2.6]], [[1.4, -4], [1.6, -3]]], { cloak: T.TOWER_M, hair: T.BARK_D });
  elf(-1.2, 2.4, 1.14, [[[-1.2, -4], [-1.2, -2.6]], [[1.4, -4], [1.6, -3]]], {});
  elf(3.8, 1.4, 1.24, [[[-1.2, -4], [-1.2, -2.6]], [[2, -5.4], [2.8, -6.4]]], {}); // Gildor hebt die Laterne
  p.group();
  line(p, 0, T.INK, [[7.2, -6.6], [7.3, -5.4]], 0.2);
  shape(p, 1, T.GOLD, [[6.6, -5.4], [8, -5.4], [7.8, -3.8], [6.8, -3.8]], 0.16); p.add(3, T.WHITE, oval(7.3, -4.6, 0.42, 0.52, 8));
  p.group(); // Frodo duckt sich
  hobbit(p, 13.2, 2, { feet: [[-1, 0], [1.4, 0]], knees: [[-2, -1.2], [-0.2, -1.8]], hip: [0.4, -1.4], neck: [-0.4, -3.4], head: [-0.8, -4.3], arms: [[[-1.6, -2.4], [-2.4, -2.8]], [[0.6, -2], [-0.6, -1.4]]] });
  p.group();
  for (const [x, y, r] of [[11.6, 1.8, 2], [14.4, 2.4, 1.8], [12.8, 3, 1.6]]) shape(p, 0, T.LEAF_D, blob(x, y, r, r * 0.7, 10, p.rng, 0.35), 0.18);
  tufts(p, -2, 3.4, 12, 1.2);
}

/** Arwen jagt auf dem weißen Pferd zur Furt, Frodo im Arm, ein Reiter dicht hinter ihr. */
export function arwenFlight(p) {
  tracks(p, [[-20, 3], [-12, 1.8], [-6, 2.6], [0, 2]], 1.3);
  p.group(); blackRider(p, -11.6, 0.6, 0.98, 1, { sword: [5, -6.4] });
  p.group();
  for (const [x, y, r] of [[-1.4, 1.4, 1.8], [-3.6, 0.2, 1.3]]) p.add(0, T.MIST, blob(x, y, r, r * 0.6, 10, p.rng, 0.35), GLOWING);
  p.group(); horse(p, 6.4, 0.6, 1.28, 1, T.STONE_L, { gallop: true, mane: T.ROCK_D, rim: T.WHITE });
  p.group(); // Arwen weit vorgebeugt, Haar und Mantel wehen zurück
  man(p, 5.6, -3.4, 1.05, {
    feet: [[0.9, 0.2], [1.3, 0.3]], knees: [[1.7, -1.4], [1.9, -1.3]], hip: [-0.2, -1.8], neck: [1.3, -4], head: [2, -4.8],
    arms: [[[2.6, -2.8], [3.8, -2.6]], [[1.8, -2.4], [2.8, -2]]],
  }, { cloak: T.ROOF_B, leg: T.ROOF_BD, hair: T.INK, rim: T.WHITE, rimW: 1.5, flare: [-4.6, -3.4] });
  line(p, 9, T.INK, chaikin([[7.4, -8.8], [4.8, -8.4], [2.4, -9.2]], 2, false), 0.9, 0.1);
  p.group(); // Frodo, eingehüllt, vor ihr im Sattel
  shape(p, 0, T.THATCH_D, chaikin([[7.8, -6.8], [9.2, -7.4], [10, -5.8], [8.8, -4.8], [7.6, -5.4]], 1), 0.18);
  shape(p, 2, T.SAND, oval(9, -8, 0.66, 0.66, 8), 0.14); p.add(4, T.BARK_D, oval(9, -8.4, 0.72, 0.4, 8));
}

/** Aufbruch aus Bruchtal: Gandalf voran, dahinter Sam mit dem Pony, alle nach Süden. */
export function fellowshipLeaves(p) {
  tracks(p, [[19, 1.6], [12, 2.6], [6, 2]]);
  p.group(); // Frodo zuletzt, er blickt zurück
  hobbit(p, 12.6, 2.2, walk(-1, 1, 0.6, [[[1.6, -4], [2.2, -2.8]], [[-1.2, -4], [-1.4, -2.8]]]), { cloak: T.PINE_D });
  p.group(); horse(p, 4.4, 1.6, 0.94, -1, T.BARK_L, { pack: true, mane: T.BARK_D });
  p.group(); hobbit(p, -3, 2.8, walk(-1, 1.3, -0.8), { cloak: T.THATCH_D });
  line(p, 9, T.INK, [[-2.2, 0.2], [1, -3.4]], 0.2);
  p.group(); // Gandalf: gebeugt, der Stab greift weit aus
  man(p, -10, 2, 1.3, walk(-1, 1.4, -1.4, [[[1.4, -4], [1.2, -2.6]], [[-2.2, -4.4], [-3.2, -4.8]]]), { cloak: T.STONE, leg: T.TOWER_D, hat: T.TOWER_M, beard: T.STONE_L, rimW: 1.5, rim: T.WHITE_D });
  line(p, 9, T.INK, [[-15.2, 2], [-13.6, -9.4]], 0.66); line(p, 10, T.BARK_L, [[-15.2, 2], [-13.6, -9.4]], 0.36);
  smoke(p, 15, -9, 0.3);
  tufts(p, 0, 3.2, 15, 1.4);
}
