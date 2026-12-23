/** Paket szenen. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/szenen/. */

import { druedainWatch, gandalfWeathertop, sarnGebirShot } from "./scenes.js";
import * as E from "./eriador.js";
import * as R from "./rhovanion.js";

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
    id: "szenen-krickloch", x: 3095, y: 1059.5, stage: 3, scale: 0.6, up: 9, down: 5, half: 17,
    clear: true, days: [6, 8],
    name_de: "Besuch in Krickloch", name_en: "Visitors at Crickhollow",
    text_de: "Im Morgengrauen pochen schwarze Gestalten an die grüne Tür. Dick Bolger, der das Haus hüten sollte, rennt hinten hinaus, um das Bockland zu wecken.",
    text_en: "At dawn black figures knock at the green door. Fatty Bolger, left to keep the house, runs out the back to rouse Buckland.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: E.crickhollow,
  },
  {
    id: "szenen-maggot-reiter", x: 3050, y: 1092, stage: 3, scale: 0.6, up: 10, down: 5, half: 18,
    clear: true, days: [2, 3],
    name_de: "Fragen am Hofweg", name_en: "Questions at the Farm Gate",
    text_de: "Ein Reiter beugt sich vom Pferd und fragt nach Beutlin. Bauer Maggot weist ihn mit der Forke vom Hof, seine Hunde stehen neben ihm.",
    text_en: "A rider stoops from his horse and asks for Baggins. Farmer Maggot sends him off his land with a pitchfork, his dogs beside him.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 4", draw: E.maggotRider,
  },
  {
    id: "szenen-tom-weide", x: 3119, y: 1091, stage: 3, scale: 0.6, up: 10, down: 5, half: 12,
    clear: true, days: [3, 4],
    name_de: "Tom kommt den Weg herab", name_en: "Tom Comes down the Path",
    text_de: "Der Alte Weidenmann hält einen Hobbit im Spalt fest, nur die Beine ragen heraus. Singend stapft Tom Bombadil heran, um dem Baum die Meinung zu sagen.",
    text_en: "Old Man Willow has a hobbit caught in a crack, only the legs stick out. Singing, Tom Bombadil stumps up to give the tree a piece of his mind.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 6", draw: E.tomAtTheWillow,
  },
  {
    id: "szenen-lutz-pony", x: 3255, y: 1067, stage: 3, scale: 0.62, up: 11, down: 5, half: 23,
    clear: true, days: [7, 8],
    name_de: "Mit Lutz aus Bree hinaus", name_en: "Out of Bree with Bill",
    text_de: "Sam führt das magere Pony, das sie teuer bezahlen mussten, und nennt es Lutz. Sein früherer Herr lehnt an der Hecke und spottet ihnen nach.",
    text_en: "Sam leads the thin pony they had to pay dearly for, and names it Bill. Its former master leans on his hedge and jeers after them.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: E.leavingBree,
  },
  {
    id: "szenen-sarn-furt", place: "Sarn Ford", x: 2996, y: 1178, stage: 3, scale: 0.6, up: 11, down: 5, half: 15,
    clear: true, days: [0, 1],
    name_de: "Die Furt wird genommen", name_en: "The Ford Is Forced",
    text_de: "Bei Einbruch der Nacht treiben die Neun an der Sarn-Furt die Wachen der Waldläufer auseinander. Wer kann, weicht zurück, der Weg ins Auenland steht offen.",
    text_en: "At nightfall the Nine scatter the Ranger guard at Sarn Ford. Those who can fall back, and the road into the Shire lies open.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Jagd nach dem Ring", draw: E.sarnFord,
  },
  {
    id: "szenen-gildor-zug", x: 3048, y: 1076, stage: 3, scale: 0.6, up: 16, down: 5, half: 17,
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
    id: "szenen-aufbruch-bruchtal", x: 3639, y: 1098, stage: 3, scale: 0.6, up: 12, down: 5, half: 28,
    clear: true, days: [93, 95],
    name_de: "Nach Süden, in der Dämmerung", name_en: "Southward at Dusk",
    text_de: "Am Abend des 25. Dezember verlassen die Gefährten Bruchtal. Gandalf geht voran, Sam führt Lutz mit dem Gepäck. Keine Hörner, kein Geleit.",
    text_en: "On the evening of 25 December the Company leaves Rivendell. Gandalf leads, Sam walks Bill with the baggage. No horns, no escort.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 3", draw: E.fellowshipLeaves,
  },
  {
    id: "szenen-waelfe-hulsten", x: 3517, y: 1297, stage: 3, scale: 0.6, up: 17, down: 6, half: 18,
    clear: true, days: [111, 112],
    name_de: "Wölfe im Steinkreis", name_en: "Wolves in the Stone Ring",
    text_de: "Auf einem Hügel mit alten Steinen lagern die Gefährten, als die Wölfe kommen. Gandalf reißt einen brennenden Ast hoch, Legolas legt an.",
    text_en: "The Company camps on a hill ringed with old stones when the wolves come. Gandalf catches up a burning branch, Legolas takes aim.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 4", draw: R.wargsInHollin,
  },
  {
    id: "szenen-caradhras-schnee", x: 3632, y: 1181, stage: 3, scale: 0.6, up: 13, down: 6, half: 17,
    clear: true, days: [110, 111],
    name_de: "Ein Weg durch den Schnee", name_en: "A Way through the Snow",
    text_de: "Der Berg hat den Pass zugeschneit. Boromir bricht mit Brust und Armen eine Gasse, Aragorn folgt und trägt einen Hobbit auf dem Rücken.",
    text_en: "The mountain has buried the pass. Boromir breaks a lane with chest and arms, Aragorn follows with a hobbit on his back.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 3", draw: R.snowOnCaradhras,
  },
  {
    id: "szenen-augenbinde", x: 3764, y: 1360, stage: 3, scale: 0.6, up: 9, down: 5, half: 15,
    clear: true, days: [115, 117],
    name_de: "Mit verbundenen Augen", name_en: "Blindfolded",
    text_de: "Weil kein Zwerg Lórien sehen soll, lassen sich alle die Augen verbinden. Haldir führt sie am Seil durch den Wald.",
    text_en: "Since no Dwarf may look on Lórien, all of them agree to be blindfolded. Haldir leads them through the wood by a rope.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: R.blindfolded,
  },
  {
    id: "szenen-gwaihir-gipfel", x: 3702, y: 1366, stage: 3, scale: 0.6, up: 19, down: 8, half: 20,
    clear: true, days: [122, 124],
    name_de: "Vom Gipfel getragen", name_en: "Borne from the Peak",
    text_de: "Nach dem Kampf mit dem Balrog liegt Gandalf auf dem Berg. Gwaihir, der Herr der Winde, findet ihn und trägt ihn nach Lórien.",
    text_en: "After the battle with the Balrog, Gandalf lies on the mountain. Gwaihir the Windlord finds him and bears him to Lórien.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 5", draw: R.gwaihirLifts,
  },
  {
    id: "szenen-galadriel-gimli", x: 3864, y: 1408, stage: 3, scale: 0.6, up: 13, down: 5, half: 12,
    clear: true, days: [146, 147],
    name_de: "Drei goldene Haare", name_en: "Three Golden Hairs",
    text_de: "Beim Abschied wagt Gimli nur eine Bitte: ein einziges Haar der Herrin. Galadriel schenkt ihm drei.",
    text_en: "At the parting Gimli dares to ask one thing only: a single hair of the Lady. Galadriel gives him three.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: R.galadrielGift,
  },
  {
    id: "szenen-gollum-stamm", x: 3993, y: 1454, stage: 3, scale: 0.6, up: 8, down: 4, half: 16,
    on: "water", clear: true, days: [148, 153],
    name_de: "Ein Stamm mit Augen", name_en: "A Log with Eyes",
    text_de: "Hinter den Booten treibt ein Stück Holz den Anduin hinab. Darauf liegt Gollum, paddelt mit der Hand und lässt die Gefährten nicht aus den Augen.",
    text_en: "Behind the boats a piece of wood drifts down the Anduin. Gollum lies on it, paddling with one hand, never losing sight of the Company.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 9", draw: R.gollumOnLog,
  },
  {
    id: "szenen-dain-brand", place: "Dale", x: 4355, y: 890, stage: 3, scale: 0.6, up: 14, down: 6, half: 21,
    clear: true, days: [177, 179],
    name_de: "Über dem gefallenen König", name_en: "Over the Fallen King",
    text_de: "König Brand von Thal fällt vor dem Tor des Erebor. Dáin Eisenfuß stellt sich mit der Axt über ihn und kämpft, bis auch er fällt.",
    text_en: "King Brand of Dale falls before the Gate of Erebor. Dáin Ironfoot stands over him with his axe and fights until he too falls.",
    canon: "buch", source: "Der Herr der Ringe, Anhang B", draw: R.dainOverBrand,
  },
  {
    id: "szenen-galadriel-dol-guldur", x: 4026, y: 1353, stage: 3, scale: 0.6, up: 14, down: 6, half: 19,
    clear: true, days: [188, 190],
    name_de: "Die Mauern fallen", name_en: "The Walls Come Down",
    text_de: "Nach drei abgewehrten Angriffen setzt Lórien über den Anduin. Galadriel wirft die Mauern von Dol Guldur nieder und legt seine Gruben offen.",
    text_en: "After three assaults repelled, Lórien crosses the Anduin. Galadriel throws down the walls of Dol Guldur and lays bare its pits.",
    canon: "buch", source: "Der Herr der Ringe, Anhang B", draw: R.galadrielAtDolGuldur,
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
