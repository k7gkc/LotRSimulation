/** Paket bauwerke. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/bauwerke/. */

import { graveRiders, thrallGraves, winePress } from "./funde.js";
import { crossingsOfPoros, fordOfBruinen, fordsOfIsen, sarnFord } from "./furten.js";
import { durinsStone, durinsTower, morgulFlowers, tarlangNeck } from "./motive.js";
import { carachAngren, durthang, framsburg, tarnost } from "./orte.js";

export const DETAILS = [
  {
    id: "bauwerke-grabreiter", x: 5190, y: 1752, stage: 2, scale: 0.85, up: 21, down: 5, half: 23, clear: true,
    name_de: "Reihe der Grabreiter", name_en: "Riders on the barrow",
    text_de: "Leere Rüstungen auf Pferdehäuten, von Pfählen getragen: So ehrt ein Stamm der Steppe die Reiter, die nach Westen zogen und nicht heimkamen. Wer im Grab darunter liegt, weiß niemand mehr.",
    text_en: "Empty armour on horse hides, held up by stakes: thus a tribe of the steppe honours the riders who went west and never came home. No one remembers who lies in the barrow beneath.",
    canon: "frei", source: "Frei ergänzt: Brauch und Ort. Die Kriegszüge der Ostlinge nach Westen: Der Herr der Ringe, Anhang A", draw: graveRiders,
  },
  {
    id: "bauwerke-kelter", x: 4901, y: 1228, stage: 3, scale: 0.8, up: 14, down: 5.5, half: 17, clear: true,
    name_de: "Baumkelter in Dorwinion", name_en: "Beam press in Dorwinion",
    text_de: "Ein ganzer Eichenstamm drückt die Trauben aus, ein Stein am freien Ende zieht ihn herab. Der starke Wein geht in Fässern den Fluss hinauf, bis in die Keller des Elbenkönigs.",
    text_en: "A whole oak trunk presses the grapes, drawn down by a stone at its free end. The strong wine goes up the river in barrels, as far as the Elvenking's cellars.",
    canon: "buch", source: "Der Hobbit, Kapitel 9: Wein aus Dorwinion. Die Kelter ist frei ergänzt", draw: winePress,
  },
  {
    id: "bauwerke-knechtsgraeber", x: 4584, y: 2122, stage: 3, scale: 0.8, up: 12.5, down: 7.5, half: 16, clear: true,
    name_de: "Gräberfeld der Knechte", name_en: "Graves of the thralls",
    text_de: "Steine bekommen die Knechte von Nurn nicht. Also steckt man ihnen Hacke oder Gabel ans Grab, manchem auch ein geschnitztes Zeichen der Heimat. In der Mitte steht ein Joch, das niemand mehr trägt.",
    text_en: "The thralls of Nurn are given no stones. So a hoe or fork is set at the grave, and for some a carved sign of home. In the middle stands a yoke that no one bears any more.",
    canon: "frei", source: "Frei ergänzt. Die Felder der Knechte am Núrnen-Meer: Der Herr der Ringe, Buch VI, Kapitel 2", draw: thrallGraves,
  },
];
export const SCATTER = [];
/** Neue Fassungen vorhandener Motive: { "rhovanion-erzkarren": { draw, up, half } }. */
export const REDRAW = {
  "rhovanion-durinsturm": { draw: durinsTower, x: 3715, y: 1347, up: 37, down: 3.5, half: 16.5 },
  "rhovanion-durins-stein": { draw: durinsStone, up: 13, down: 3, half: 8.5 },
  "gondor-tarlang": { draw: tarlangNeck, up: 21, down: 9, half: 22.8 },
  "mordor-morgulblumen": { draw: morgulFlowers, y: 1864, up: 7, down: 5.5, half: 9.5 },
};
/** Benannte Orte, wie in areas/<bereich>/places.js. */
export const PLACES = {
  "Carach Angren": { draw: carachAngren, scale: 0.75, up: 25, down: 8, half: 23 },
  Durthang: { draw: durthang, scale: 0.72, up: 29, down: 7, half: 18 },
  Framsburg: { draw: framsburg, scale: 1.15, up: 12.8, down: 4.6, half: 18 },
  "Fords of Isen": { draw: fordsOfIsen, scale: 0.8, up: 16.5, down: 6.5, half: 19 },
  "Ford of Bruinen": { draw: fordOfBruinen, scale: 0.8, up: 15.5, down: 7, half: 26 },
  "Sarn Ford": { draw: sarnFord, scale: 0.8, up: 12.5, down: 7, half: 14 },
  "Crossings of Poros": { draw: crossingsOfPoros, scale: 0.8, up: 20.5, down: 9.8, half: 19 },
  Tarnost: { draw: tarnost, scale: 0.68, up: 26, down: 7, half: 18 },
};
/** Namenlose Dörfer und Ruinen je Bereich: { rhovanion: { village_dwarf: (p, v) => {} } }. */
export const SMALL = {};
