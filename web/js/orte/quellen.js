/** Öffnungen am Südfuß der Weißen Berge: Ausgang der Pfade der Toten und Quelle des Morthond. Aufbau eines Eintrags: siehe index.js. */

/** Der Bach aus der Höhle zum Lauf des Morthond auf der Karte. */
export const SPRING_BROOK = [[3599.5, 1808.8], [3600.2, 1809.5], [3601.2, 1810.0], [3602.7, 1810.2], [3604.4, 1810.6], [3606.2, 1811.6], [3608.2, 1812.4]];

const QUELLE = { load: () => import("../solid_quellen.js"), plainBelow: 6, row: 60, fray: 0, dust: [0, 0, 1] };
const FELS = { tones: { STONE: ["ROCK_M", ["ROCK_D", 0.8]] }, round: 1 }; // läuft ohne Naht in die Wand des Geländes
const SCHLUND = { tones: { STONE: [["STONE", 0.86], ["ROCK_D", 0.86]], ROOF: [["ROCK_D", 0.62], ["TOWER_M", 0.8]], WALL: [["INK", 0.24], ["INK", 0.16]] } };

export default {
  "Paths of the Dead, exit": {
    site: { at: [3668.2, 1776.4], scale: 1, clear: 4, bare: 3, frame: [-4, -8, 4, 3, 0], finds: {} },
    bodies: [
      { ...QUELLE, ...SCHLUND, name: "Ausgang der Pfade der Toten", make: "buildExit", reach: 5.4, high: 7 },
      { ...QUELLE, ...FELS, name: "Ausgang der Pfade, Fels", make: "buildExitRock", reach: 7.4, high: 11, tint: { papier: [0.86, 0.86, 0.86], farbe: [0.80, 0.78, 0.74], nacht: [0.68, 0.68, 0.70] } },
    ],
  },
  "Springs of the Morthond": {
    site: { at: [3598.6, 1806.2], scale: 1, clear: 5, bare: 4, frame: [-5, -8, 5, 4, 0], finds: { "gondor-morthond-quelle": { x: 3599, ground: 1807.8, high: 1.6, solid: true } } },
    bodies: [
      { ...QUELLE, ...SCHLUND, name: "Quelle des Morthond", make: "buildSpringMouth", reach: 6.4, high: 5 },
      { ...QUELLE, ...FELS, name: "Quelle des Morthond, Fels", make: "buildSpringRock", reach: 8.4, high: 11, tint: { papier: [1.02, 1.02, 1.02], farbe: [1.12, 1.12, 1.14], nacht: [0.9, 0.92, 0.98] } },
    ],
  },
};
