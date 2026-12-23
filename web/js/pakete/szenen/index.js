/** Paket szenen. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/szenen/. */

import { druedainWatch, gandalfWeathertop, sarnGebirShot } from "./scenes.js";
import * as E from "./eriador.js";

export const DETAILS = [
  {
    id: "szenen-gandalf-wetterspitze", x: 3362, y: 1077, stage: 3, scale: 0.86, up: 25, down: 5, half: 20,
    clear: true, days: [10, 11],
    name_de: "Licht an der Wetterspitze", name_en: "Lights near Weathertop",
    text_de: "In der Nacht zum 4. Oktober hält Gandalf den Reitern stand. Blitze zucken über die Wetterberge, meilenweit zu sehen. Am Morgen flieht er nach Norden.",
    text_en: "On the night of 3 October Gandalf holds out against the Riders. Lightning leaps over the Weather Hills, seen for miles. At sunrise he escapes northward.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 2", draw: gandalfWeathertop,
  },
  {
    id: "szenen-schuss-sarn-gebir", x: 4046, y: 1580, stage: 3, scale: 0.85, up: 25, down: 5, half: 23,
    on: "water", clear: true, days: [153, 154],
    name_de: "Ein Pfeil gegen den Schatten", name_en: "An Arrow against the Shadow",
    text_de: "Vor den Schnellen, unter Beschuss vom Ostufer, verdunkelt etwas Geflügeltes die Sterne. Legolas spannt den Bogen aus Lórien und schießt. Mit einem Schrei stürzt es ab.",
    text_en: "Above the rapids, under arrows from the east bank, something winged blots out the stars. Legolas bends the bow of Lórien and shoots. With a shriek it falls away.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 9", draw: sarnGebirShot,
  },
  {
    id: "szenen-krickloch", x: 3093, y: 1058, stage: 3, scale: 0.4, up: 10, down: 5, half: 14,
    clear: true, days: [6, 8],
    name_de: "Besuch in Krickloch", name_en: "Visitors at Crickhollow",
    text_de: "Im Morgengrauen pochen schwarze Gestalten an die grüne Tür. Dick Bolger, der das Haus hüten sollte, rennt hinten hinaus, um das Bockland zu wecken.",
    text_en: "At dawn black figures knock at the green door. Fatty Bolger, left to keep the house, runs out the back to rouse Buckland.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: E.crickhollow,
  },
  {
    id: "szenen-maggot-reiter", x: 3050, y: 1090.5, stage: 3, scale: 0.4, up: 12, down: 5, half: 20,
    clear: true, days: [2, 3],
    name_de: "Fragen am Hofweg", name_en: "Questions at the Farm Gate",
    text_de: "Ein Reiter beugt sich vom Pferd und fragt nach Beutlin. Bauer Maggot weist ihn mit der Forke vom Hof, seine Hunde stehen neben ihm.",
    text_en: "A rider stoops from his horse and asks for Baggins. Farmer Maggot sends him off his land with a pitchfork, his dogs beside him.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 4", draw: E.maggotRider,
  },
  {
    id: "szenen-tom-weide", x: 3117, y: 1091, stage: 3, scale: 0.4, up: 10, down: 5, half: 13,
    clear: true, days: [3, 4],
    name_de: "Tom kommt den Weg herab", name_en: "Tom Comes down the Path",
    text_de: "Der Alte Weidenmann hält einen Hobbit im Spalt fest, nur die Beine ragen heraus. Singend stapft Tom Bombadil heran, um dem Baum die Meinung zu sagen.",
    text_en: "Old Man Willow has a hobbit caught in a crack, only the legs stick out. Singing, Tom Bombadil stumps up to give the tree a piece of his mind.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 6", draw: E.tomAtTheWillow,
  },
  {
    id: "szenen-lutz-pony", x: 3253, y: 1058, stage: 3, scale: 0.44, up: 10, down: 5, half: 18,
    clear: true, days: [7, 8],
    name_de: "Mit Lutz aus Bree hinaus", name_en: "Out of Bree with Bill",
    text_de: "Sam führt das magere Pony, das sie teuer bezahlen mussten, und nennt es Lutz. Sein früherer Herr lehnt an der Hecke und spottet ihnen nach.",
    text_en: "Sam leads the thin pony they had to pay dearly for, and names it Bill. Its former master leans on his hedge and jeers after them.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: E.leavingBree,
  },
  {
    id: "szenen-sarn-furt", place: "Sarn Ford", x: 3014, y: 1175, stage: 3, scale: 0.4, up: 12, down: 5, half: 15,
    clear: true, days: [0, 1],
    name_de: "Die Furt wird genommen", name_en: "The Ford Is Forced",
    text_de: "Bei Einbruch der Nacht treiben die Neun an der Sarn-Furt die Wachen der Waldläufer auseinander. Wer kann, weicht zurück, der Weg ins Auenland steht offen.",
    text_en: "At nightfall the Nine scatter the Ranger guard at Sarn Ford. Those who can fall back, and the road into the Shire lies open.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Jagd nach dem Ring", draw: E.sarnFord,
  },
  {
    id: "szenen-gildor-zug", x: 3043, y: 1074, stage: 3, scale: 0.4, up: 21, down: 5, half: 18,
    clear: true, days: [1, 2],
    name_de: "Lieder im Waldende", name_en: "Songs in the Woody End",
    text_de: "Elben aus dem Hause Finrods ziehen mit Laternen durch das Waldende. Ein Hobbit duckt sich ins Gebüsch und horcht, bis sie ihn beim Namen grüßen.",
    text_en: "Elves of the house of Finrod pass through the Woody End with lamps. A hobbit crouches in the bushes and listens, until they greet him by name.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 3", draw: E.gildorWalk,
  },
  {
    id: "szenen-arwen-ritt", x: 3577, y: 1074, stage: 3, scale: 0.86, up: 12, down: 5, half: 21,
    clear: true, days: [25, 27],
    name_de: "Ritt zur Furt", name_en: "Ride for the Ford",
    text_de: "Arwen treibt das weiße Pferd nach Osten, den verwundeten Frodo im Arm. Hinter ihr holen die schwarzen Reiter auf. Nur das Wasser des Bruinen kann sie noch trennen.",
    text_en: "Arwen drives the white horse eastward with the wounded Frodo in her arm. Behind her the Black Riders gain. Only the waters of the Bruinen can still part them.",
    canon: "film", source: "Film: Die Gefährten", draw: E.arwenFlight,
  },
  {
    id: "szenen-aufbruch-bruchtal", x: 3639, y: 1098, stage: 3, scale: 0.4, up: 10, down: 5, half: 15,
    clear: true, days: [93, 95],
    name_de: "Nach Süden, in der Dämmerung", name_en: "Southward at Dusk",
    text_de: "Am Abend des 25. Dezember verlassen die Gefährten Bruchtal. Gandalf geht voran, Sam führt Lutz mit dem Gepäck. Keine Hörner, kein Geleit.",
    text_en: "On the evening of 25 December the Company leaves Rivendell. Gandalf leads, Sam walks Bill with the baggage. No horns, no escort.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 3", draw: E.fellowshipLeaves,
  },
];
export const SCATTER = [];
/** Neue Fassungen vorhandener Motive: { "rhovanion-erzkarren": { draw, up, half } }. */
export const REDRAW = {
  "gondor-druedain-wache": { draw: druedainWatch, up: 16, down: 5, half: 15, scale: 0.95 },
};
/** Benannte Orte, wie in areas/<bereich>/places.js. */
export const PLACES = {};
/** Namenlose Dörfer und Ruinen je Bereich: { rhovanion: { village_dwarf: (p, v) => {} } }. */
export const SMALL = {};
