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
];
