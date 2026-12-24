/** Szenen in Eriador. Je Szene höchstens drei Hauptfiguren mit klarer Haltung. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, smoke, soil } from "../../hires_kit.js";
import { blackRider, hobbit, horse, limb, man, rim, tracks, walk } from "./figures.js";

const GLOWING = fx({ soft: true, a: 0.75 });

/** Zwei Schwarze an der grünen Tür eines niedrigen Hauses, ein Hobbit flieht hinten hinaus. */
export function crickhollow(p) {
  soil(p, 0, 0.6, 12, 2.6, T.HILL_D);
  p.group(); // das Haus: niedrig, tief gezogenes Strohdach
  shape(p, 0, T.WHITE_D, rect(-3.6, -4, 6.4, 0), 0.26);
  p.add(2, T.STONE, rect(3.6, -4, 6.4, 0));
  shape(p, 3, T.THATCH_D, chaikin([[-5, -3.4], [-2.8, -7.2], [5, -7.2], [7.6, -3.4]], 1), 0.26);
  p.add(5, T.THATCH, [[-3.8, -4.2], [-2.4, -6.6], [2, -6.6], [1, -4.2]]);
  shape(p, 6, T.STONE, rect(3.4, -8.6, 4.8, -6.6), 0.18);
  p.group(); // runde grüne Tür, ein Fenster mit Licht
  shape(p, 0, T.DOOR, oval(-1, -1.8, 1.7, 1.8, 12), 0.22);
  shape(p, 1, T.WINDOW, oval(3.4, -2.2, 1, 1, 10), 0.18); line(p, 3, T.BARK_D, [[3.4, -3.2], [3.4, -1.2]], 0.18);
  p.group(); p.add(0, T.GLOW, blob(3.4, -2, 2.6, 2, 12, p.rng, 0.2), GLOWING);
  // zwei Schwarze vor der Tür: einer hämmert mit erhobener Faust, einer steht mit blankem Schwert
  const black = { cloak: T.INK, leg: T.INK, hood: T.INK, rim: T.WHITE, rimW: 3, w: 1.4 };
  p.group(); p.add(0, T.MIST, blob(-7.6, -2.6, 5.2, 3.8, 16, p.rng, 0.25), GLOWING);
  p.group();
  man(p, -5.2, 1.6, 1.04, walk(1, 1.2, 1.4, [[[-0.8, -4.4], [-1.2, -3]], [[2, -6], [3.2, -7.2]]]), { ...black, flare: [-2, -0.8] });
  man(p, -10.2, 2.8, 1, walk(1, 1.1, 0.2, [[[-1.6, -4], [-2, -2.4]], [[2, -4.2], [3, -3.6]]]), { ...black, flare: [-2.2, -0.8] });
  line(p, 9, T.INK, [[-7.2, -0.8], [-4.4, -5.6]], 0.7); line(p, 10, T.WHITE_D, [[-7.2, -0.8], [-4.4, -5.6]], 0.36);
  // Dick Bolger rennt aus der Hintertür, die Arme hochgerissen
  p.group();
  hobbit(p, 11.6, 2.4, { feet: [[-2.4, -1], [2.6, 0]], knees: [[-1.8, -2.6], [2, -1.8]], hip: [-0.2, -3], neck: [1.4, -5.4], head: [2.2, -6.5], arms: [[[-0.8, -4.8], [-2.4, -5]], [[3, -5], [3.8, -7]]] }, { cloak: T.ROOF_R });
}

/** Bauer Maggot mit Forke und Hunden gegen den Reiter auf dem Hofweg. */
export function maggotRider(p) {
  p.group(); p.add(0, T.MIST, blob(-8.4, -3.6, 5.4, 4, 16, p.rng, 0.25), GLOWING); // Dunst, damit der Reiter nachts steht
  p.group(); blackRider(p, -8.6, 1.8, 1, 1, { sword: [1.4, -4], edge: 4.2, tone: T.WHITE });
  // zwei Hunde: geduckt, Zähne nach vorn
  const dog = (x, y, k) => {
    p.group();
    for (const d of [-1.2, -0.5, 0.9, 1.5]) limb(p, T.BARK_D, [[x + d * k * 0.7, y - 1.5 * k], [x + d * k, y]], 0.4 * k, 0.24 * k);
    shape(p, 2, T.BARK, chaikin([[x - 1.8 * k, y - 1.8 * k], [x - 0.6 * k, y - 1.4 * k], [x + 1.2 * k, y - 2.6 * k], [x + 2 * k, y - 1.8 * k], [x + 1.6 * k, y - 0.9 * k], [x - 1.6 * k, y - 1 * k]].map(([a, b]) => [2 * x - a, b]), 1), 0.18);
    shape(p, 3, T.BARK, [[x - 1.2 * k, y - 2.5 * k], [x - 2.2 * k, y - 2.9 * k], [x - 3.3 * k, y - 2 * k], [x - 2 * k, y - 1.7 * k]], 0.14);
    line(p, 5, T.BARK, [[x + 1.7 * k, y - 1.7 * k], [x + 2.7 * k, y - 3 * k]], 0.34 * k, 0.1 * k);
    rim(p, [[x - 1.3 * k, y - 2.6 * k], [x + 0.4 * k, y - 1.8 * k], [x + 1.7 * k, y - 1.9 * k]], 0.2 * k, T.THATCH);
  };
  dog(-0.4, 3.4, 1.35); dog(3, 0.4, 1.1);
  p.group(); // Maggot: breitbeinig, die Forke quer vor sich
  man(p, 6.4, 1.6, 1, walk(-1, 1.3, 0.5, [[[-0.4, -3.6], [1.8, -3.6]], [[2.2, -5], [2.6, -5.6]]]), { cloak: T.ROOF_B, leg: T.BARK_D, hair: T.STONE_L, rimW: 1.6, w: 1.35 });
  line(p, 9, T.INK, [[1.2, 0], [7.6, -7.8]], 0.86); line(p, 10, T.BARK_L, [[1.2, 0], [7.6, -7.8]], 0.5);
  for (const d of [-0.7, 0, 0.7]) line(p, 11, T.INK, [[1.4 + d, d * 0.8], [-0.2 + d, 2 + d * 0.8]], 0.44, 0.14);
}

/** Tom Bombadil tritt an die Weide heran, aus ihrem Spalt ragen zwei Hobbitbeine. Die Weide zeichnet die Karte schon. */
export function tomAtTheWillow(p) {
  p.group(); // zwei Beine, kopfüber im Spalt des vorhandenen Stamms, weit gespreizt
  limb(p, T.THATCH, [[-10.6, -3.6], [-9, -5.4], [-8.4, -8]], 1.5, 0.85); limb(p, T.THATCH, [[-10.6, -3], [-8, -2.4], [-5.8, -3.8]], 1.5, 0.85);
  for (const [x, y] of [[-8.2, -8.8], [-5.2, -4.2]]) shape(p, 2, T.SAND, oval(x, y, 1.15, 0.76, 8), 0.2);
  p.group(); // Tom: dunkelblauer Rock, stumpfbraune Stiefel, Hut mit Feder; die Hand mahnend zum Stamm
  man(p, 1, 1.4, 1.06, walk(-1, 1.2, 0.9, [[[2.2, -4.4], [2.2, -2.8]], [[-2.4, -5.2], [-4, -6.6]]]), { cloak: T.ROOF_BD, leg: T.BARK, hat: T.BARK_D, beard: T.THATCH_D, rimW: 1.6, rim: T.STONE_L, w: 1.35 });
  line(p, 9, T.STONE_L, chaikin([[1.4, -7.6], [2.4, -9], [3.8, -9.6]], 1), 0.56, 0.14);
  for (const x of [-0.4, 2.2]) shape(p, 2, T.THATCH_D, oval(x, 1.15, 0.9, 0.5, 8), 0.16);
}

/** Aufbruch aus Bree: Sam führt das Pony Lutz, Lutz Farning lehnt grinsend an seiner Hecke. */
export function leavingBree(p) {
  p.group(); // lockere Hecke: einzelne Büsche mit Lücken und ein schiefer Zaunpfahl
  for (const [x, r] of [[8.6, 1.7], [12.6, 2.2], [16.8, 1.4], [20, 1.9]]) {
    limb(p, T.BARK_D, [[x, 1.2], [x + 0.2, -r * 0.6]], 0.5, 0.3);
    shape(p, 2, T.PINE_M, blob(x, -r, r, r * 0.95, 11, p.rng, 0.4), 0.18);
    p.add(3, T.LEAF_M, blob(x - r * 0.3, -r * 1.3, r * 0.5, r * 0.4, 8, p.rng, 0.45));
  }
  limb(p, T.BARK_L, [[14.8, 1.4], [15.3, -3.2]], 0.5, 0.38);
  line(p, 2, T.BARK, [[10, -1], [18.6, -1.6]], 0.3);
  p.group(); // Lutz Farning: auf die Ellbogen gelehnt, ein Apfel in der Hand
  man(p, 9.6, 1.6, 1.08, walk(-1, 0.6, 1.4, [[[1.6, -4], [3.2, -4.4]], [[1.2, -5], [2.6, -6.4]]]), { cloak: T.TOWER_M, leg: T.BARK_D, hair: T.INK, rimW: 1.5, w: 1.35 });
  p.add(9, T.ROOF_R, oval(6.6, -5.6, 0.7, 0.7, 8));
  p.group(); horse(p, -7.4, 1.8, 1.16, 1, T.BARK_L, { pack: true, mane: T.BARK_D });
  p.group(); // Sam geht voran, den Zügel in der Hand, den Kopf zurückgedreht
  hobbit(p, 2.2, 3, walk(1, 1.5, 0.5, [[[-1.8, -4], [-2.8, -3.8]], [[1.4, -4], [1.8, -2.6]]]), { cloak: T.THATCH_D });
  line(p, 9, T.INK, [[0.2, 0.6], [-2.8, -4.4]], 0.34); // Zügel
}

/** Sarn-Furt bei Nacht: zwei Reiter brechen durch, ein Waldläufer weicht mit blankem Schwert. */
export function sarnFord(p) {
  p.group(); p.add(0, T.MIST, blob(-6, -3.4, 6.4, 3.6, 16, p.rng, 0.25), GLOWING); // Dunst hinter den Reitern, damit sie nachts stehen
  p.group(); // aufspritzendes Wasser
  for (const [x, y, w] of [[-9, 1.6, 5], [-3, 2.6, 4], [1, 1.2, 3]]) line(p, 0, T.WATER_L, [[x - w / 2, y], [x, y - 0.5], [x + w / 2, y]], 0.6, 0.2);
  rubble(p, 0, 3, 3, 5);
  p.group(); blackRider(p, -10, -1, 0.96, 1, { edge: 4.2, tone: T.WHITE });
  p.group(); blackRider(p, -3.6, 2, 1, 1, { rear: true, sword: [4.4, -7.8], edge: 4.2, tone: T.WHITE });
  p.group();
  for (let i = 0; i < 7; i++) p.add(0, T.FOAM, blob(-6 + p.rng() * 5, 1.4 + p.rng() * 1.4, 0.56, 0.32, 7, p.rng, 0.3));
  p.group(); // der Waldläufer: rücklings, Klinge hoch
  man(p, 7, 2.2, 1.04, walk(-1, 1.5, -1.2, [[[2.4, -5.4], [3.4, -7]], [[-0.6, -4.2], [0.6, -3.4]]]), { cloak: T.PINE_D, leg: T.BARK_D, hood: T.PINE_M, rim: T.STONE_L, rimW: 1.8, w: 1.4, flare: [-1.8, -0.8] });
  line(p, 9, T.INK, [[3.6, -5.2], [0.4, -9.4]], 0.82); line(p, 10, T.WHITE_D, [[3.6, -5.2], [0.4, -9.4]], 0.46);
}

/** Gildors Elben ziehen mit Laternen durch den Wald, ein Hobbit horcht hinter dem Busch. */
export function gildorWalk(p) {
  // Waldrand: zwei Eichen hinter dem Zug, so groß wie die Bäume der Karte
  for (const [x, y, r] of [[-9.5, -0.6, 3.9], [11.5, -1.4, 4.4]]) {
    p.group();
    limb(p, T.BARK_D, [[x, y], [x + 0.3, y - r * 1.3]], 1.6, 1.1);
    shape(p, 2, T.LEAF_D, blob(x, y - r * 2.1, r, r * 0.95, 13, p.rng, 0.22), 0.3);
    p.add(3, T.LEAF_M, blob(x - r * 0.25, y - r * 2.45, r * 0.55, r * 0.45, 10, p.rng, 0.3));
  }
  p.group(); p.add(0, T.GLOW, blob(6, -6.6, 4.4, 3.8, 16, p.rng, 0.2), GLOWING); p.add(0, T.GLOW, blob(-7.4, -2.4, 2.8, 2.2, 12, p.rng, 0.2), GLOWING);
  const lamp = (x, y) => {
    p.group();
    shape(p, 1, T.GOLD, [[x - 0.6, y], [x + 0.6, y], [x + 0.45, y + 1.4], [x - 0.45, y + 1.4]], 0.16); p.add(3, T.WHITE, oval(x, y + 0.7, 0.34, 0.44, 8));
  };
  const elf = { leg: T.BARK_D, rim: T.WHITE, rimW: 1.8, w: 1.3 };
  p.group(); // die erste wendet sich um, die Laterne tief
  man(p, -5.6, 1, 0.98, walk(1, 0.7, -0.7, [[[-1.6, -3.8], [-2.4, -2.6]], [[1.2, -4], [1.2, -2.6]]]), { ...elf, cloak: T.TOWER_M, hair: T.BARK_D, flare: [1.4, -0.8] });
  lamp(-8, -3);
  p.group(); // die zweite singt, das Gesicht erhoben, die Hand offen
  man(p, -0.6, 2.4, 1, { feet: [[-0.8, 0], [1, 0]], knees: [[-0.6, -1.6], [0.8, -1.7]], hip: [0, -3.1], neck: [-0.2, -5.7], head: [-0.5, -6.8], arms: [[[-1.4, -4.2], [-1.6, -2.8]], [[1.8, -4.4], [3, -5.2]]] }, { ...elf, cloak: T.ROCK_D, hair: T.GOLD, flare: [-1.6, -0.6] });
  p.group(); // Gildor schreitet voran und hält die Laterne hoch
  man(p, 3.4, 1.2, 1.06, walk(1, 1.4, 0.9, [[[-1.2, -4], [-1.6, -2.8]], [[1.8, -5.6], [2.4, -7]]]), { ...elf, cloak: T.PINE_D, hair: T.GOLD, flare: [-2.4, -1.4] });
  lamp(6, -7);
  p.group(); // Frodo duckt sich
  hobbit(p, 10.4, 2, { feet: [[-1, 0], [1.4, 0]], knees: [[-2, -1.2], [-0.2, -1.8]], hip: [0.4, -1.4], neck: [-0.4, -3.4], head: [-0.8, -4.3], arms: [[[-1.6, -2.4], [-2.4, -2.8]], [[0.6, -2], [-0.6, -1.4]]] });
  p.group();
  for (const [x, y, r] of [[9, 1.8, 1.7], [11.6, 2.3, 1.5], [10.2, 2.9, 1.3]]) shape(p, 0, T.LEAF_D, blob(x, y, r, r * 0.7, 10, p.rng, 0.35), 0.18);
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

/** Aufbruch aus Bruchtal: die Gefährten im Zug nach Südwesten, Gandalf voran, Sam mit dem Pony in der Mitte. */
export function fellowshipLeaves(p) {
  const go = (lean, arms) => walk(-1, 1.2, -lean, arms);
  const w = 1.35;
  p.group(); // Legolas am Schluss, den Bogen auf dem Rücken
  man(p, 23, -3, 1, go(0.6), { cloak: T.PINE_M, leg: T.BARK_D, hair: T.GOLD, rimW: 1.4, w });
  line(p, 9, T.INK, chaikin([[24.4, -10.8], [26, -7.4], [24.4, -4]], 2, false), 0.56, 0.4);
  p.group(); man(p, 18.4, -2.2, 1.06, go(0.8), { cloak: T.ROOF_R, leg: T.BARK_D, hair: T.BARK_D, rimW: 1.4, w }); // Boromir mit Schild
  shape(p, 8, T.STONE, oval(20, -5.6, 1.7, 1.9, 12), 0.22); p.add(9, T.GOLD, oval(20, -5.6, 0.56, 0.62, 8));
  p.group(); // Gimli: breit, Bart, Axt über der Schulter
  man(p, 14, -1.2, 0.8, go(0.6), { cloak: T.THATCH_D, leg: T.BARK_D, hood: T.STONE, beard: T.ROOF_R, rimW: 1.6, w: 1.6 });
  line(p, 9, T.BARK_D, [[13.4, -4], [16.4, -8.4]], 0.5); shape(p, 10, T.STONE_L, [[15.4, -7.4], [16.4, -9.4], [18, -7.8], [16.4, -7.2]], 0.16);
  p.group(); hobbit(p, 11, 0, go(0.8), { cloak: T.PINE_D });
  p.group(); horse(p, 4.6, 0.6, 1.14, -1, T.BARK_L, { pack: true, mane: T.BARK_D, rim: T.SAND }); // Lutz mit Gepäck
  p.group(); hobbit(p, -2, 2, go(1, [[[1.4, -4], [2.4, -3.8]], [[-1.4, -4], [-1.6, -2.8]]]), { cloak: T.THATCH_D }); // Sam am Zügel
  line(p, 9, T.INK, [[-0.6, 0], [1.2, -3.6]], 0.3);
  p.group(); hobbit(p, -5.6, 2.6, go(1.2), { cloak: T.PINE_M });
  p.group(); hobbit(p, -9, 3, go(0.6), { cloak: T.PINE_D });
  p.group(); // Aragorn
  man(p, -13.6, 3.4, 1.02, go(1), { cloak: T.TOWER_D, leg: T.BARK_D, hair: T.INK, rimW: 1.5, w });
  p.group(); // Gandalf voran, mit Abstand, der Stab in der vorderen Hand
  man(p, -20.4, 4.4, 1.08, go(1.3, [[[1.2, -4], [1, -2.6]], [[-1.8, -4], [-2.8, -4.6]]]), { cloak: T.STONE, leg: T.TOWER_D, hat: T.TOWER_M, beard: T.STONE_L, rimW: 1.5, rim: T.WHITE_D, w });
  line(p, 12, T.INK, [[-23.9, 4.6], [-23.2, -5.6]], 0.84); line(p, 13, T.BARK_L, [[-23.9, 4.6], [-23.2, -5.6]], 0.5);
  p.add(14, T.SAND, oval(-23.5, -0.4, 0.46, 0.46, 7)); // Faust um den Stab
}

/** Auf der Letzten Brücke: Glorfindel kniet und legt einen grünen Stein an die Brüstung, sein Pferd wartet. */
export function glorfindelBridge(p) {
  soil(p, 0, 1, 13, 2.2, T.HILL_D);
  p.group(); horse(p, 7.4, 0.4, 1.3, -1, T.WHITE, { mane: T.WHITE_D, rim: T.WHITE });
  line(p, 9, T.ROOF_B, [[2.2, -4.6], [4.4, -5.6], [8, -5.4]], 0.34); line(p, 10, T.GOLD, [[2.4, -4], [6, -3.4]], 0.3); // Zaumzeug mit Schellen
  p.group(); // der Elb, auf ein Knie gesunken
  man(p, -3.6, 1.8, 1.14, { feet: [[2.4, 0], [-1.6, 0]], knees: [[1.6, -0.3], [-2.2, -1.8]], hip: [0.2, -2.1], neck: [-0.8, -4.5], head: [-1.5, -5.5], arms: [[[-2.4, -3], [-4.2, -2.8]], [[0.2, -2.8], [-0.8, -2]]] }, { cloak: T.STONE_L, leg: T.STONE, hair: T.GOLD, rim: T.WHITE, rimW: 1.6, w: 1.4, flare: [3.6, 0.2] });
  p.group(); // der Brückenstein und der grüne Stein darauf
  shape(p, 0, T.STONE, [[-12, 2.4], [-11.8, -0.6], [-7.4, -1], [-7, 2.4]], 0.24);
  p.add(1, T.GLOW, oval(-9.4, -1.8, 2.2, 1.6, 10), GLOWING);
  shape(p, 2, T.LEAF_M, [[-10.4, -1.4], [-9.6, -2.8], [-8.4, -2.2], [-8.6, -1]], 0.2);
}

/** Vor dem Hügelgrab: Tom Bombadil steht in der aufgebrochenen Tür, drei Hobbits in weißen Laken erwachen im Gras. */
export function barrowRescue(p) {
  p.group(); // der aufgebrochene Grabhügel mit den Steinpfosten
  shape(p, 0, T.HILL_D, chaikin([[-14, 1], [-10, -6.4], [-3, -9.6], [4, -7], [8, 1]], 2), 0.28);
  p.add(2, T.INK, rect(-8.4, -6, -1.6, 0));
  for (const x of [-9.8, -1.6]) shape(p, 3, T.STONE_L, rect(x, -6.6, x + 1.5, 0.4), 0.22);
  shape(p, 4, T.STONE, rect(-10.6, -8, 0.6, -6.4), 0.22);
  shape(p, 5, T.STONE, [[-6.4, 1.6], [-2.4, 0.2], [-0.8, 1.6], [-4.8, 3]], 0.2); // die gestürzte Türplatte
  p.group(); p.add(0, T.GLOW, blob(4, -1, 9, 4.6, 16, p.rng, 0.2), GLOWING);
  p.group(); // Tom vor dem offenen Grab, eine Hand zum Singen erhoben, die andere reicht er hin
  man(p, -3.6, 2.4, 1.24, walk(1, 1.1, 0.6, [[[-1.8, -6], [-2.6, -8]], [[2.4, -4.6], [4.2, -4]]]), { cloak: T.ROOF_B, leg: T.BARK_D, hat: T.BARK_D, beard: T.THATCH_D, rim: T.WHITE_D, rimW: 1.6, w: 1.6 });
  line(p, 12, T.WHITE, [[-4.4, -8.6], [-5.8, -10.8]], 0.5, 0.15); // die Feder am Hut
  const white = { cloak: T.WHITE, leg: T.STONE, rim: T.STONE, rimW: 1.6, w: 2.1 };
  p.group(); // einer steht wankend auf
  man(p, 4.6, 2.6, 0.92, walk(-1, 0.9, 0.8, [[[1.6, -4], [3, -4.6]], [[-0.8, -3.6], [-1.6, -2.4]]]), { ...white, hair: T.INK });
  p.group(); // einer sitzt aufrecht, die Beine ausgestreckt, reibt sich die Augen
  man(p, 11, 4.2, 0.92, { feet: [[-3.8, 0], [-3.2, 0.8]], knees: [[-2, -1.6], [-1.6, -0.4]], hip: [0.2, -0.8], neck: [0.4, -3.8], head: [0.1, -5], arms: [[[-1.8, -2.4], [-0.6, -4.6]], [[1.6, -1.8], [2.2, -0.2]]] }, { ...white, hair: T.BARK_D });
  p.group(); // einer kniet und stützt sich auf
  man(p, 18, 2.8, 0.92, { feet: [[1.8, 0], [2.6, 0.4]], knees: [[-0.6, 0], [0.4, 0.4]], hip: [0.6, -1.8], neck: [-1, -3.8], head: [-1.7, -4.8], arms: [[[-2.2, -1.8], [-2.6, 0]], [[-1, -1.8], [-1.4, 0.2]]] }, { ...white, hair: T.INK });
  p.group(); line(p, 0, T.INK, [[-0.4, 4.4], [6, 5.2]], 0.7); line(p, 1, T.STONE_L, [[-0.4, 4.4], [6, 5.2]], 0.36); // das Schwert aus dem Grab im Gras
}

/** Auf der Straße nach Süden: ein großer Fremder treibt das Pony vor einem Wagen voller Fässer, ein Hobbit sieht ihm nach. */
export function leafWagon(p) {
  soil(p, 0, 1, 15, 2, T.EARTH);
  p.group(); horse(p, -5.4, 0.8, 1.02, -1, T.BARK, { mane: T.BARK_D });
  p.group(); // Wagen mit Fässern
  line(p, 0, T.BARK_D, [[-2.6, -2.6], [2, -2.8]], 0.5);
  shape(p, 1, T.THATCH_D, rect(1.4, -3.8, 10.4, -1.8), 0.24);
  for (const [x, y] of [[3.4, -5], [6, -5.2], [8.6, -5], [4.7, -7.2], [7.3, -7.2]]) {
    shape(p, 2, T.BARK_L, oval(x, y, 1.3, 1.4, 12), 0.22); line(p, 3, T.BARK_D, [[x - 1.2, y], [x + 1.2, y]], 0.24);
  }
  for (const x of [3.2, 8.6]) { shape(p, 4, T.BARK_D, oval(x, -0.6, 1.9, 1.9, 14), 0.24); p.add(5, T.THATCH, oval(x, -0.6, 0.6, 0.6, 8)); }
  p.group(); // der Fuhrmann: groß, die Gerte erhoben
  man(p, -10.6, 2.6, 1.14, walk(-1, 1.3, 0.8, [[[-0.4, -5], [-0.6, -6.8]], [[1.2, -4], [1.8, -2.6]]]), { cloak: T.TOWER_D, leg: T.BARK_D, hat: T.BARK_D, rim: T.STONE_L, rimW: 1.6, w: 1.5 });
  line(p, 9, T.BARK_D, [[-10, -5], [-7, -8.4], [-4.4, -6.4]], 0.3, 0.12);
  p.group(); // der Hobbit am Wegrand, die Pfeife in der Hand
  hobbit(p, 13.6, 3, walk(-1, 0.6, -0.4, [[[1, -3.6], [2.4, -4.6]], [[-1.4, -4], [-1.8, -2.6]]]), { cloak: T.ROOF_R });
}
