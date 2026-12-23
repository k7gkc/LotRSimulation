/** Paket szenen. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/szenen/. */

import { druedainWatch, gandalfWeathertop, sarnGebirShot } from "./scenes.js";

export const DETAILS = [
  {
    id: "szenen-gandalf-wetterspitze", x: 3294, y: 1050, stage: 3, scale: 0.86, up: 25, down: 5, half: 20,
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
];
export const SCATTER = [];
/** Neue Fassungen vorhandener Motive: { "rhovanion-erzkarren": { draw, up, half } }. */
export const REDRAW = {
  "gondor-druedain-wache": { draw: druedainWatch, up: 16, down: 5, half: 13, scale: 0.95 },
};
/** Benannte Orte, wie in areas/<bereich>/places.js. */
export const PLACES = {};
/** Namenlose Dörfer und Ruinen je Bereich: { rhovanion: { village_dwarf: (p, v) => {} } }. */
export const SMALL = {};
