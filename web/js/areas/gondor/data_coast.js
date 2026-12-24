/** Entdeckungen: Küste und Westen. */

import * as C from "./draw_coast.js";

export const COAST = [
  {
    id: "gondor-schwarze-schiffe", x: 4070, y: 2050, stage: 1, scale: 0.62, up: 16, down: 4, half: 17, on: "water", days: [166, 173],
    name_de: "Die schwarzen Schiffe", name_en: "The Black Ships",
    text_de: "Die Flotte der Korsaren aus Umbar liegt vor Pelargir und bedroht die alte Hafenstadt. Bald wird sie unter anderen Herren den Fluss hinauffahren.",
    text_en: "The fleet of the Corsairs of Umbar lies off Pelargir and threatens the old harbour city. Soon it will sail up the river under new masters.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6 und 9", draw: C.blackShips,
  },
  {
    id: "gondor-edhellond", x: 3641, y: 1985, stage: 1, scale: 0.65, up: 16, down: 6, half: 20, on: "any", clear: true,
    name_de: "Der Elbenhafen Edhellond", name_en: "The Elf-haven of Edhellond",
    text_de: "Weiße Stege und Säulen am Fluss, halb verfallen. Von hier fuhren einst Elben nach Westen. Ein letztes graues Schiff erinnert daran.",
    text_en: "White quays and pillars by the river, half fallen. Elves once sailed west from here. One last grey ship recalls those days.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Galadriel und Celeborn", draw: C.edhellond,
  },
  {
    id: "gondor-boote", x: 4002, y: 1672, stage: 2, scale: 0.65, up: 7, down: 4, half: 12, clear: true, days: [155, 158],
    name_de: "Die Boote aus Lórien", name_en: "The Boats of Lórien",
    text_de: "Auf dem Rasen von Parth Galen liegen drei graue Boote. Hier zerbricht die Gemeinschaft. Wer der Spur der Verschleppten folgen will, sucht in Rohan eine Spange.",
    text_en: "Three grey boats lie on the lawn of Parth Galen. Here the Fellowship breaks. To follow the captives, look for a brooch out on the plains of Rohan.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 10 und Buch III, Kapitel 1", draw: C.lorienBoats,
  },
  {
    id: "gondor-tirith-aear", x: 3580, y: 2045, stage: 2, scale: 0.65, up: 25, down: 4, half: 10, on: "any", clear: true,
    name_de: "Tirith Aear, der Seewärtsturm", name_en: "Tirith Aear, the Sea-ward Tower",
    text_de: "Hoch über der Brandung steht ein schlanker Turm. Seine Glocke läutet für die Seefahrer, die Dol Amroth ansteuern.",
    text_en: "A slender tower stands high above the surf. Its bell rings for the mariners who make for Dol Amroth.",
    canon: "buch", source: "Die Abenteuer des Tom Bombadil, Vorwort", draw: C.seaTower,
  },
  {
    id: "gondor-pfahlhuetten", x: 3955, y: 2095, stage: 2, scale: 0.65, up: 15.5, down: 4, half: 14, on: "any", clear: true,
    name_de: "Hütten der Fischer", name_en: "The Fishers' Huts",
    text_de: "Zwischen den vielen Mündungen des Anduin leben Fischer auf Pfählen. Sie flicken Netze und halten Ausschau nach schwarzen Segeln.",
    text_en: "Among the many mouths of the Anduin fisher-folk live on stilts. They mend their nets and keep watch for black sails.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1 (Fischer am Ethir)", draw: C.stiltHuts,
  },
  {
    id: "gondor-druedain", x: 3300, y: 1845, stage: 3, scale: 0.75, up: 6, down: 3, half: 10, clear: true,
    name_de: "Ein Ganggrab in Andrast", name_en: "A Passage Grave in Andrast",
    text_de: "Unter schweren Platten ruhen Menschen eines alten Volkes. Davor hockt ein Steinwächter, den Púkel-Männern sehr ähnlich.",
    text_en: "Heavy slabs cover the dead of an ancient folk. A stone watcher squats before them, much like the Púkel-men.",
    canon: "frei", source: "Frei ergänzt: Drúedain lebten auch in Andrast", draw: C.druedainBarrow,
  },
  {
    id: "gondor-erech-schatten", x: 3644, y: 1817, stage: 3, scale: 0.7, up: 9, down: 3, half: 13, clear: true, place: "Erech", days: [168, 170],
    name_de: "Die Schar am Stein", name_en: "The Host at the Stone",
    text_de: "Um Mitternacht sammeln sich die Eidbrecher um den schwarzen Stein. Aragorn entrollt ein Banner und fordert ihren Schwur ein.",
    text_en: "At midnight the Oathbreakers gather about the black stone. Aragorn unfurls a standard and calls on them to keep their oath.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 2", draw: C.shadowHost,
  },
  {
    id: "gondor-boromirs-boot", x: 4122, y: 1992, stage: 4, scale: 0.75, up: 4, down: 3, half: 8, on: "water", days: [156, 162],
    name_de: "Ein Boot auf dem Strom", name_en: "A Boat upon the River",
    text_de: "Still treibt ein graues Boot dem Meer entgegen, ein blasses Licht liegt darauf. Darin ruht ein Krieger mit seinem Schwert.",
    text_en: "A grey boat drifts silently towards the sea with a pale light about it. In it a warrior lies with his sword.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 5", draw: C.funeralBoat,
  },
  {
    id: "gondor-horn", x: 4058, y: 1760, stage: 4, scale: 0.8, up: 6, down: 4, half: 8.5, on: "any", clear: true, days: [158, 175],
    name_de: "Das gespaltene Horn", name_en: "The Cloven Horn",
    text_de: "Zwei Stücke eines großen Horns, mit Silber beschlagen, liegen im Schilf. Wer sie zum Truchsess bringt, bringt ihm schlimme Kunde.",
    text_en: "Two halves of a great horn bound with silver lie among the reeds. Whoever carries them to the Steward brings him grim news.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: C.clovenHorn,
  },
  {
    id: "gondor-reiher", x: 4011, y: 1604, stage: 4, scale: 0.75, up: 8, down: 2, half: 5, on: "any", clear: true,
    name_de: "Der Reiher vom Nen Hithoel", name_en: "The Heron of Nen Hithoel",
    text_de: "Auf einem alten Pfahl steht ein Reiher und wartet. Vielleicht trug der Pfahl einmal den Steg der Wächter am Nordtor Gondors.",
    text_en: "A heron waits on an old post. Perhaps the post once held a landing of the watchmen at Gondor's northern gate.",
    canon: "frei", source: "Frei ergänzt: Rest eines alten Stegs", draw: C.heron,
  },
];
