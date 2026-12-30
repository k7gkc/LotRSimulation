/** Berge von Angmar und Ettenöden: was vom Hexenreich blieb, dazu Trolle und die Orks vom Gram-Berg. */

import { ANGMAR, HAZE, SOFT, T, THIN, any, blob, brocken, bruch, chaikin, fleck, mund, nurVorn, schnee, strich, wand } from "./motive_stift.js";
import { gletscher } from "./motive_grau.js";

/** Straße der Heere: gepflasterter Damm, aufgerissen, gesäumt von stumpfen Pfählen aus Stein. */
function heerstrasse(p) {
  const mitte = chaikin([[-15, 4.5], [-8, 2.6], [-2, 3], [4, 0.4], [9, -2.6], [15, -4]], 2, false);
  strich(p, 0, T.ASH, mitte, 4.4, 2.6, SOFT);
  mitte.forEach(([x, y], i) => { // Platten in Reihen, manche fehlen
    for (let k = -1; k <= 1; k++) if (p.rng() < 0.74) { const s = any(p, 0.42, 0.66) * (1.1 - i / mitte.length * 0.35), a = x + any(p, -0.2, 0.2), b = y + k * 1.05 * (1.1 - (i / mitte.length) * 0.35); p.add(1, p.rng() < 0.5 ? T.STONE_L : T.STONE, [[a - s, b - s * 0.5], [a + s * 0.8, b - s * 0.6], [a + s, b + s * 0.4], [a - s * 0.8, b + s * 0.5]], THIN); }
  });
  for (const [x, y, h, k] of [[-12, 1.2, 3.6, 0.2], [-5.4, 0.2, 4.4, -0.3], [1, -1.2, 2, 1.4], [6.6, -4, 3.8, 0.1], [12.4, -6, 3, 0.4], [-8.4, 5.4, 4, 0.5], [2.4, 3.9, 4.4, -0.2]]) {
    p.group();
    p.add(0, T.SHADOW, [[x, y + 0.2], [x + 2.4, y + 0.5], [x + 2.6, y + 0.1], [x + 0.5, y - 0.3]]);
    p.add(1, T.STONE, [[x - 0.6, y + 0.1], [x - 0.5 + k, y - h * 0.8], [x + k, y - h], [x + 0.5 + k, y - h * 0.7], [x + 0.6, y + 0.1]]);
    p.add(2, T.MORD_D, [[x + 0.1, y + 0.1], [x + k, y - h], [x + 0.5 + k, y - h * 0.7], [x + 0.6, y + 0.1]]);
    strich(p, 3, T.SNOW, [[x - 0.4 + k, y - h * 0.82], [x + 0.3 + k, y - h * 0.9]], 0.3, 0.1);
  }
}

/** Reihe der Toten: Hügelgräber der Bergmenschen im Dienst Angmars, eines ist offen. */
function graeber(p) {
  for (const [x, y, w, h] of [[-7, -2.4, 4.2, 2.4], [1.6, -3, 4.6, 2.8], [8.6, -1.4, 3.6, 2], [-2.4, 1.6, 4.8, 3]]) {
    p.group();
    fleck(p, 0, T.MORD_D, x + 1, y + 0.1, w * 1.15, 0.9);
    p.add(1, T.HILL_D, chaikin([[x - w, y + 0.3], [x - w * 0.6, y - h * 0.7], [x, y - h], [x + w * 0.6, y - h * 0.72], [x + w, y + 0.3], [x, y + 0.7]], 2), SOFT);
    p.add(2, T.ASH, chaikin([[x + w * 0.1, y - h * 0.95], [x + w * 0.6, y - h * 0.7], [x + w * 0.9, y + 0.2], [x + w * 0.3, y + 0.4]], 1), HAZE);
    strich(p, 3, T.SNOW, [[x - w * 0.6, y - h * 0.62], [x - w * 0.15, y - h * 0.95], [x + w * 0.2, y - h * 0.95]], 0.3, 0.12, THIN);
    for (let i = 0; i < 5; i++) { const a = x - w * 0.9 + i * w * 0.42; p.add(4, i % 2 ? T.STONE : T.ASH, [[a - 0.3, y + 0.6], [a - 0.2, y - any(p, 0.2, 0.9)], [a + 0.25, y - 0.1], [a + 0.35, y + 0.6]]); }
  }
  p.add(5, T.STONE, [[-3.9, 1.8], [-3.8, 0.2], [-1.2, 0.1], [-1.1, 1.8]]); p.add(6, T.TOWER_D, [[-3.4, 1.8], [-3.3, 0.7], [-1.7, 0.6], [-1.6, 1.8]]);
  p.add(6, T.STONE_L, [[-0.8, 2.6], [1, 1.6], [1.8, 2.1], [0, 3.1]]); // weggerückte Platte
  fleck(p, 7, T.MIST, -2, 2, 6, 1.4, HAZE);
}

/** Stollen der Grabunholde: Nebel kriecht aus einem Riss, davor kalte Ketten und ein Reif aus Gold. */
function unholde(p) {
  wand(p, [[-10, -1], [-7, -7], [-3, -11], [1, -12], [5, -9], [9, -5], [11, -1]], 0, ANGMAR);
  mund(p, 0, 0.2, 3.6, 7.6, ANGMAR); // Riss, von zwei schiefen Steinen gestützt, der Sturz ist gebrochen
  p.add(0, T.STONE, bruch(p, [[-4.4, 0.4], [-3.9, -5.4], [-2.6, -5.9], [-2.9, 0.4]], 0.2)); p.add(1, T.ROCK_D, [[-3.3, 0.4], [-3, -5.7], [-2.6, -5.9], [-2.9, 0.4]]);
  p.add(0, T.STONE, bruch(p, [[2.3, 0.4], [2.9, -4.2], [4, -4.4], [3.9, 0.4]], 0.2)); p.add(1, T.ROCK_D, [[3.4, 0.4], [3.6, -4.3], [4, -4.4], [3.9, 0.4]]);
  p.add(2, T.STONE, bruch(p, [[-4.9, -5.6], [-4.4, -7], [0.4, -6.8], [0.1, -5.5]], 0.2)); p.add(2, T.STONE, bruch(p, [[0.9, -5.2], [1.2, -6.2], [4.9, -4.9], [4.6, -3.9]], 0.2));
  for (let i = 0; i < 5; i++) p.add(3 + i, T.MIST, blob(-1 + i * 1.7, 0.4 + i * 0.7, 3.4 + i * 0.9, 0.9 + i * 0.15, 12, p.rng, 0.18), HAZE);
  p.add(9, T.GHOST, blob(0.3, -3.2, 0.5, 1.4, 9, p.rng, 0.2), HAZE);
  strich(p, 10, T.GOLD_D, Array.from({ length: 9 }, (_, i) => [-3.2 + Math.cos(i * 0.7) * 0.6, 1.8 + Math.sin(i * 0.7) * 0.26]), 0.2);
  brocken(p, 6, 0.8, 2.6, 0.9, 8, ANGMAR, 0.8); brocken(p, -6.6, 0.6, 2, 0.8, 6, ANGMAR, 0.7);
}

/** Wachturm am Kamm, leer: gegabelte Krone, ein Riss bis zum Grund. */
function wachturm(p) {
  brocken(p, 0, 0.6, 6, 1, 14, ANGMAR, 0.9);
  p.add(0, T.SHADOW, [[1.6, 0.4], [9, 1.4], [9.6, 0.8], [2, -0.8]]);
  p.add(1, T.STONE, [[-2.6, 0.6], [-2.1, -9], [-2.9, -10.4], [-2.5, -14.6], [-1.6, -11.4], [-0.6, -10.8], [0.2, -11.6], [0.9, -10.4], [1.7, -13], [2.2, -10], [1.8, -8.8], [2.5, 0.6]]);
  p.add(2, T.ROCK_D, [[0.4, 0.6], [0.2, -11.6], [0.9, -10.4], [1.7, -13], [2.2, -10], [1.8, -8.8], [2.5, 0.6]]);
  for (let y = -1.4; y > -9; y -= 1.5) strich(p, 3, T.INK, [[-2.3 + any(p, 0, 0.5), y], [-1.1 + any(p, 0, 0.8), y - 0.05]], 0.12, 0.05, THIN);
  strich(p, 4, T.TOWER_D, bruch(p, [[-0.7, -10.8], [-0.2, -7], [-0.9, -4], [-0.3, 0.2]], 0.25), 0.4, 0.14);
  for (const [x, y] of [[-1.5, -7.6], [1.1, -6.2], [-1.4, -3.4]]) p.add(4, T.TOWER_D, [[x - 0.22, y], [x - 0.18, y - 1.1], [x + 0.18, y - 1.1], [x + 0.22, y]]);
  schnee(p, 5, [[-2.7, -10.3], [-1.6, -11.2]], 0.4, 0.2);
  p.group(); for (const [x, y] of [[4.6, -13], [6, -11.6]]) strich(p, 0, T.TOWER_D, [[x - 0.8, y - 0.35], [x, y], [x + 0.9, y - 0.45]], 0.12, 0.2);
}

/** Golfimbuls leerer Sitz: grob gehauener Stuhl aus Fels unter Schädeln, Feldzeichen ohne Tuch. */
function golfimbul(p) {
  fleck(p, 0, T.MORD_M, 0, -0.4, 7.4, 2.6, HAZE);
  p.add(1, T.STONE, bruch(p, [[-3.4, 0.6], [-3.2, -3], [-2.2, -3.2], [-2.4, -8], [-0.6, -9.6], [1.6, -8.4], [1.7, -3.2], [2.9, -3], [3.2, 0.6]], 0.2));
  p.add(2, T.MORD_M, [[-2.2, -2.8], [1.7, -2.8], [1.5, -7.6], [-0.4, -8.7], [-2, -7.6]]);
  p.add(3, T.STONE, [[-2.6, -2.2], [-2.2, -3], [1.7, -3], [2.2, -2.2]]); p.add(3, T.MORD_D, [[1.7, -8.2], [1.7, -3.2], [2.9, -3], [3.2, 0.6], [2, 0.6], [1.2, -3]], THIN);
  p.group();
  for (const [x, h] of [[-5.6, 9], [5.4, 8]]) { strich(p, 0, T.BARK_D, [[x, 0.8], [x + 0.3, -h]], 0.34, 0.22); strich(p, 0, T.BARK_D, [[x - 1, -h + 1.4], [x + 1.5, -h + 1.1]], 0.24); for (const d of [-0.8, 1.2]) { p.add(1, T.WHITE_D, blob(x + d, -h + 2.1, 0.46, 0.5, 9, p.rng, 0.08)); strich(p, 2, T.INK, [[x + d - 0.2, -h + 2.1], [x + d + 0.22, -h + 2.1]], 0.16, 0.12); } }
  brocken(p, 0, 1.6, 6, 0.8, 9, ANGMAR, 0.6);
  strich(p, 1, T.WHITE_D, [[-3.6, 2.2], [-1.8, 1.8]], 0.26); strich(p, 1, T.WHITE_D, [[2.2, 2.4], [3.8, 2.1]], 0.24);
}

/** Trollhöhle: riesiger Türstein, Kochstelle, Schafsknochen. Am Eingang ein Mann aus Stein, der zu spät heimkam. */
function trollhoehle(p) {
  p.panel(0, 0, () => {
    wand(p, [[-8, -1], [-6, -5], [-3, -8], [1, -8.6], [5, -7.4], [8, -4], [10, -1]], 0, { l: T.STONE_L, m: T.STONE, d: T.ASH });
    mund(p, -1.4, 0.3, 3.6, 6, ANGMAR);
    p.add(0, T.STONE, chaikin([[2.4, 0.6], [2, -3.4], [3.6, -6], [6, -5.4], [7, -2], [6.6, 0.7]], 1)); p.add(1, T.MORD_M, chaikin([[4.8, 0.7], [5, -4.4], [6, -5.4], [7, -2], [6.6, 0.7]], 1), THIN);
    strich(p, 2, T.MOSS, [[2.5, -3.2], [3.6, -5.5], [5, -5.7]], 0.4, 0.15, THIN);
  }, { front: true });
  p.group(); // versteinerter Troll, gebückt: nur ein Fels mit Schultern
  p.add(0, T.SHADOW, blob(-10.6, 3, 3, 0.6, 10, p.rng, 0.1));
  p.add(1, T.STONE, [[-13.4, 3], [-13.6, 0.2], [-14, -2.2], [-12.8, -4], [-11.8, -4.2], [-11.2, -5.2], [-10.2, -5], [-10, -4], [-9, -3.2], [-8.8, -0.6], [-9.6, 0.4], [-9.4, 3], [-10.8, 3], [-11.2, 1], [-11.9, 3]]);
  p.add(2, T.MORD_M, [[-11, -4], [-10, -4], [-9, -3.2], [-8.8, -0.6], [-9.6, 0.4], [-9.4, 3], [-10.8, 3], [-11.2, 1], [-10.6, -1]]);
  strich(p, 3, T.MOSS, [[-13.6, -2.3], [-12.6, -3.8], [-11.8, -4]], 0.4, 0.15, THIN);
  p.group(); fleck(p, 0, T.MORD_D, 0.6, 2.6, 2.4, 0.8);
  for (let i = 0; i < 6; i++) strich(p, 1, T.WHITE_D, [[any(p, -2.6, 3.6), any(p, 1.8, 3.2)], [any(p, -2.6, 3.6), any(p, 1.8, 3.2)]].map((q, k, a) => (k ? [a[0][0] + any(p, 0.6, 1.2), a[0][1] + any(p, -0.3, 0.3)] : q)), 0.2, 0.14);
}

export const ANGMAR_FUNDE = [
  {
    id: "gebirge-norden-heerstrasse", x: 3487, y: 712, stage: 2, scale: 0.6, up: 10, down: 7, half: 16, clear: true, on: "any",
    name_de: "Straße der Heere", name_en: "Road of the hosts",
    text_de: "Auf diesem Damm zogen die Heere des Hexenkönigs gegen Arthedain. Die Pfähle stehen noch, die Platten hat der Frost gehoben.",
    text_en: "Along this causeway the hosts of the Witch-king marched on Arthedain. The posts still stand, but frost has heaved the paving.",
    canon: "frei", source: "Frei ergänzt: Heerweg (belegt: Kriege Angmars gegen Arthedain, HdR Anhang A, I.iii)", draw: heerstrasse,
  },
  {
    id: "gebirge-norden-eisbruch", x: 3544, y: 652, stage: 2, scale: 0.55, up: 16.5, down: 5, half: 8, clear: true, flat: true,
    name_de: "Eisbruch über Carn Dûm", name_en: "Icefall above Carn Dûm",
    text_de: "Bei den Lossoth galt der Winter als Waffe des Hexenkönigs. Sein Reich ist lange gefallen, doch an seinem Berg ist das Eis nie gewichen.",
    text_en: "To the Lossoth winter was a weapon of the Witch-king. His realm fell long ago, yet on his mountain the ice has never withdrawn.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: Macht über den Frost; ergänzt: der Eisbruch)", draw: nurVorn(gletscher),
  },
  {
    id: "gebirge-norden-graeber", x: 3602, y: 734, stage: 2, scale: 0.65, up: 7, down: 4, half: 13.5, clear: true,
    name_de: "Gräber der Bergmenschen", name_en: "Graves of the Hillmen",
    text_de: "Menschen aus den Bergen dienten Angmar neben Orks und anderen Wesen. Ihre Hügel liegen vergessen am Rand des Hexenreichs, einer steht offen.",
    text_en: "Men of the hills served Angmar beside Orcs and other creatures. Their mounds lie forgotten at the edge of the witch-realm, and one stands open.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: Menschen im Dienst Angmars; ergänzt: die Gräber)", draw: graeber,
  },
  {
    id: "gebirge-norden-unholde", x: 3562, y: 708, stage: 3, scale: 0.48, up: 12, down: 5.5, half: 14, clear: true,
    name_de: "Stollen der Grabunholde", name_en: "Delving of the Barrow-wights",
    text_de: "Die Unholde der Hügelgräber bei Bree waren eine Waffe aus dem Hexenreich. In diesem Stollen wurden sie gerufen, und noch immer kriecht kalter Nebel aus dem Fels.",
    text_en: "The wights of the barrows near Bree were a weapon of the witch-realm. In this delving they were called, and cold mist still creeps from the rock.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: Herkunft der Unholde; ergänzt: der Stollen)", draw: nurVorn(unholde),
  },
  {
    id: "gebirge-norden-wachturm", x: 3638, y: 728, stage: 2, scale: 0.75, up: 15.5, down: 2, half: 10, clear: true,
    name_de: "Leerer Wachturm", name_en: "Empty watchtower",
    text_de: "Seit der Niederlage bei Fornost hat niemand diese Mauern mehr besetzt. Das Hexenreich war an einem Tag zu Ende, und nur Krähen halten noch Wache.",
    text_en: "No one has manned these walls since the defeat at Fornost. The witch-realm ended in a day, and only crows still keep watch.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iv (belegt: Ende Angmars 1975; ergänzt: der Turm)", draw: wachturm,
  },
  {
    id: "gebirge-norden-golfimbul", x: 3571, y: 834, stage: 3, scale: 0.6, up: 10.5, down: 3.4, half: 10, clear: true,
    name_de: "Golfimbuls leerer Sitz", name_en: "Golfimbul's empty seat",
    text_de: "Golfimbul führte die Orks vom Gram-Berg ins Auenland und kehrte nicht zurück. Bandobras Tuk schlug ihm auf den Grünfeldern den Kopf ab.",
    text_en: "Golfimbul led the Orcs of Mount Gram into the Shire and never came back. Bandobras Took struck off his head at the Greenfields.",
    canon: "buch", source: "Der Hobbit, Kapitel 1 (belegt: Golfimbul und der Gram-Berg; ergänzt: der Sitz)", draw: golfimbul,
  },
  {
    id: "gebirge-norden-trollhoehle", x: 3603, y: 869, stage: 2, scale: 0.5, up: 13, down: 4.5, half: 15, clear: true,
    name_de: "Trollhöhle in den Ettenöden", name_en: "Troll-hole in the Ettenmoors",
    text_de: "Ein Türstein, den kein Mensch bewegt, und alte Knochen. Davor steht ein Troll, der es vor Sonnenaufgang nicht mehr hineingeschafft hat.",
    text_en: "A door-stone no man could shift, and old bones. Before it stands a troll who did not make it inside before sunrise.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 12; Der Hobbit, Kapitel 2 (belegt: Trolle der Ettenöden, Versteinerung; ergänzt: diese Höhle)", draw: trollhoehle,
  },
];
