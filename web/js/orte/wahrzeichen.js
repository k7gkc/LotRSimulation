/** Große Einzelstücke: Argonath, Moria-Westtor und -Osttor, Caras Galadhon, Thranduils Hallen, Höhlen des Goblinkönigs, Pfade der Toten. Aufbau eines Eintrags: siehe index.js. */
const GATE_FALL = 113; // erst wenn die Mondschrift erloschen ist
const GATE = { load: () => import("../solid_westgate.js"), plainBelow: 5, reach: 8, high: 13, // STONE sind hier die Linien aus Ithildin, ROOF der geglättete Fels
  tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROCK_M", 0.92], ["ROCK_D", 0.9]], WALL: ["ROCK_M", "ROCK_D"], GREEN: [["PINE_M", 0.8], ["PINE_D", 0.85]] }, row: 0.6, fray: 0, round: 1, dust: [0, 0, 1],
  pale: { papier: 0.2, farbe: 0.25, nacht: 0.8 } };

const MALLORN = { tones: { STONE: [["WHITE", 0.95], ["WHITE_D", 0.88]], ROCK: [["MALL_M", 1.04], ["MALL_M", 0.62]], ROOF: [["MALL_BARK", 0.9], ["SNOW_S", 0.56]], WALL: [["MALL_BARK", 0.96], ["MALL_BARK", 0.66]], GREEN: [["MALL_L", 0.9], ["MALL_M", 0.74]] }, row: 0.08, fray: 0, round: 1, dust: [0, 0, 1] }; // wie das Laub in field_layer.js
const GALADHON_FRAME = [-8, -17, 8, 1.6, 0]; // zählt vom Namenspunkt südlich der Brücke. Stadt und Spiegel heißen auf der Karte gleich, deshalb derselbe Rahmen

const EAST = { // ROOF ist hier alter dunkler Stein, WALL Platten
  tones: { STONE: [["STONE_L", 0.86], ["STONE", 0.84]], ROCK: [["ROCK_M", 0.84], ["ROCK_D", 0.86]], ROOF: [["STONE", 0.82], ["ROCK_D", 0.86]], WALL: [["STONE", 0.94], ["ROCK_D", 0.96]], GREEN: [["HILL_D", 0.92], ["PINE_M", 0.95]] }, row: 0.24, fray: 0, dust: [0, 0, 1] };
const CLIFF = { tones: { STONE: ["ROCK_M", ["ROCK_D", 0.8]] }, row: 60, fray: 0, round: 1, dust: [0, 0, 1] }; // Fels aus solid_crag.js. Er ist STONE, denn nur STONE nimmt je Stil eine eigene Farbe an (tint)

export default {
  Argonath: {
    // Der Strom läuft zwischen den Sockeln hindurch. Name unter der Schlucht
    site: { at: [4047.0, 1601.6], scale: 1, ring: 7, clear: 14, bare: 14, frame: [-9, -11, 11, 9, 1], finds: {} },
    bodies: [
      { load: () => import("../solid_argonath.js"), make: "buildArgonath", plainBelow: 6, reach: 6.8, high: 10.6, // ROOF ist hier der Stein der Könige
        tones: { STONE: ["STONE", "ROCK_D"], ROCK: ["ROCK_M", "ROCK_D"], ROOF: [["STONE_L", 1.0], ["STONE", 0.86]], WALL: ["STONE_L", "STONE"], GREEN: ["MOSS", "LEAF_D"] }, row: 0.4, fray: 0, round: 1, dust: [0, 0, 1] },
    ],
  },
  "Caras Galadhon": {
    // Hügel zwischen Silberlauf und Anduin. Der Stieg aus Moria kommt von Westen und endet südlich vor der Brücke
    site: { at: [3822.0, 1332.5], scale: 1, ring: 7, clear: 7.6, bare: 7.2, frame: GALADHON_FRAME, finds: {} },
    bodies: [
      { load: () => import("../solid_carasgaladhon.js"), make: "buildGaladhonHill", plainBelow: 9, reach: 8.8, high: 3.2, // ROCK ist hier schattiges Gras, WALL der Weg
        tones: { STONE: [["WHITE", 0.86], ["WHITE_D", 0.84]], ROCK: [["LEAF_M", 0.8], ["LEAF_D", 0.86]], ROOF: ["WHITE_D", "STONE"], WALL: ["STONE_L", "STONE"], GREEN: [["MOSS", 0.92], ["LEAF_M", 0.74]] }, row: 0.08, fray: 0, lawn: 0.34, dust: [0, 0, 1] },
      { load: () => import("../solid_carasgaladhon.js"), make: "buildCarasGaladhon", plainBelow: 9, reach: 7, high: 8.4, // GREEN und ROCK sind Mallornlaub, ROOF Rinde, WALL Holz, STONE Hallen und Dächer
        ...MALLORN },
      { load: () => import("../solid_carasgaladhon.js"), make: "buildGaladhonGrove", plainBelow: 14, reach: 10.4, high: 3.4, ...MALLORN },
      { load: () => import("../solid_carasgaladhon.js"), make: "buildGaladhonLamps", plainBelow: 9, reach: 7, high: 7,
        tones: { STONE: ["SNOW", "WHITE"], ROCK: ["WHITE", "WHITE"], ROOF: ["WHITE", "WHITE"], WALL: ["WHITE", "WHITE"], GREEN: ["WHITE", "WHITE"] }, row: 0.08, fray: 0, dust: [0, 0, 1], pale: { papier: 0, farbe: 0, nacht: 1 } },
    ],
  },
  "Mirror of Galadriel": { // der Spiegel steht jetzt in der Mulde am Südhang der Stadt, seine Zeichnung südlich davon fällt weg
    site: { at: [3824.35, 1335.55], scale: 1, frame: GALADHON_FRAME, finds: {}, hit: [0.35, -8.6] },
    bodies: [],
  },
  "West Gate": {
    site: { at: [3626.0, 1309.5], scale: 1, ring: 6, clear: 13, bare: 13, frame: [-9, -13, 9, 11, 0],
      finds: { "rhovanion-westtor-bruch": { x: 3626.1, ground: 1309.4, high: 4.8, solid: true } },
      signs: { entry: "moria_west_gate", at: [3626.1, 1308.0], face: Math.PI / 2 + 0.12, foot: 4.75, farFoot: 2.4, tall: 4.8, reach: 8, top: 13 } }, // hier leuchtet die Mondschrift auf der Tür
    bodies: [
      { ...GATE, make: "buildWestGate", until: GATE_FALL },
      { ...GATE, make: "buildWestGateBroken", from: GATE_FALL },
      { name: "Westtor, Felswand", load: () => import("../solid_westgate.js"), make: "buildGateCliff", plainBelow: 7, reach: 17, high: 21, // bleibt in der Ferne im wahren Maßstab
        tones: { STONE: ["ROCK_M", "ROCK_D"], ROCK: [["ROCK_M", 0.8], ["ROCK_D", 0.84]], WALL: ["ROCK_M", "ROCK_D"], GREEN: ["PINE_M", "PINE_D"] }, row: 0.3, fray: 0, dust: [0, 0, 1] },
      { name: "Westtor, See", load: () => import("../solid_westgate.js"), make: "buildGateLake", plainBelow: 7, reach: 19, high: 6, // Wasser vom Rand zur Tiefe: STONE, GREEN, ROOF. Halb Hell und halb Dunkel eines Tons ergibt das Helle des nächsten
        tones: { STONE: [["WATER", 0.62], ["WATER", 0.186]], GREEN: [["WATER", 0.44], ["WATER", 0.132]], ROOF: [["WATER", 0.31], ["WATER", 0.093]], ROCK: [["STONE", 0.62], ["BARK_D", 0.95]], WALL: [["ROCK_M", 0.78], ["ROCK_D", 0.76]] }, row: 60, fray: 0, dust: [0, 0, 1] },
    ],
  },
  "East Gate": { // Das Tor sitzt in der Wand am Ende der Mulde, die Treppe endet am Weg der Karte
    site: { at: [3697.6, 1297.5], scale: 1, clear: 7, bare: 5, frame: [-5, -18.5, 5.5, -2.5, 0.3], hit: [0, -9], finds: {} },
    bodies: [
      { load: () => import("../solid_eastgate.js"), make: "buildEastGate", plainBelow: 5, reach: 13, high: 19, ...EAST },
      { name: "Osttor, Fels", load: () => import("../solid_eastgate.js"), make: "buildEastGateRock", plainBelow: 5, reach: 7, high: 20, ...CLIFF, tint: { papier: [0.84, 0.86, 0.9], farbe: [0.79, 0.87, 0.97], nacht: [0.76, 0.84, 0.95] } },,
    ],
  },
  "Paths of the Dead": { // Das Dunkle Tor steckt im Fuß des Dwimorbergs, östlich des Wegs von Dunharg nach Erech
    site: { at: [3677.5, 1760.1], scale: 1, clear: 7, bare: 3, frame: [-5, -17, 11, 4, 3], hit: [3.2, -4], finds: { "gondor-baldor": { x: 3674.4, ground: 1766.4, high: 0.3, solid: true }, "gebirge-weisse_berge-greis": { x: 3676, ground: 1762.4, high: 0.4, solid: true }, "gebirge-weisse_berge-dimholt": { x: 3671, ground: 1764.5, high: 1.5, solid: true } } },
    bodies: [
      { load: () => import("../solid_deadpaths.js"), make: "buildDeadDoor", plainBelow: 6, reach: 5.6, high: 5.6, // ROOF ist hier dunkler Fels, WALL das Schwarz im Eingang
        tones: { STONE: [["STONE", 0.88], ["ROCK_D", 0.86]], ROOF: [["ROCK_D", 0.62], ["TOWER_M", 0.8]], WALL: [["INK", 0.24], ["INK", 0.16]] }, row: 60, fray: 0, dust: [0, 0, 1] },
      { ...CLIFF, name: "Pfade der Toten, Fels", load: () => import("../solid_deadpaths.js"), make: "buildDeadRock", plainBelow: 6, reach: 7.2, high: 9, tint: { papier: [0.8, 0.8, 0.82], farbe: [0.68, 0.64, 0.61], nacht: [0.62, 0.6, 0.62] } },
      { name: "Dimholt", load: () => import("../solid_deadpaths.js"), make: "buildDimholt", plainBelow: 9, reach: 13, high: 5, // STONE sind Tannen
        tones: { STONE: [["PINE_D", 0.8], ["PINE_D", 0.52]] }, row: 60, fray: 0, dust: [0, 0, 1], tint: { papier: [0.86, 0.9, 1], farbe: [1, 1, 1], nacht: [1, 1, 1] } },
      { name: "Pfade der Toten, Schimmer", load: () => import("../solid_deadpaths.js"), make: "buildDeadGleam", plainBelow: 1, reach: 2, high: 2,
        tones: { STONE: [["INK", 0.5], ["INK", 0.5]] }, row: 60, fray: 0, dust: [0, 0, 1], pale: { papier: 0, farbe: 0, nacht: 0.55 } },
    ],
  },
  "Goblin-town": { // im Kessel südlich des Gipfels, gemessen am Gelände: Boden um 11, Wand bis 22
    site: { at: [3805, 988.5], scale: 1, clear: 7, bare: 5, frame: [-6, -27.5, 6, -9.5, 0], hit: [0, -14], finds: {} },
    bodies: [
      { load: () => import("../solid_goblintown.js"), make: "buildGoblinTown", plainBelow: 6, reach: 7, high: 18, // ROCK ist Holz, ROOF rußiger Fels, WALL Geröll
        tones: { STONE: ["ROCK_M", "ROCK_D"], ROCK: [["BARK_L", 0.72], ["BARK_D", 1]], ROOF: [["BARK", 0.7], ["BARK_D", 0.6]], WALL: [["ROCK_M", 0.8], ["ROCK_D", 0.8]] }, row: 60, fray: 0, dust: [0, 0, 1] },
      { ...CLIFF, name: "Goblinhöhlen, Fels", load: () => import("../solid_goblintown.js"), make: "buildGoblinRock", plainBelow: 6, reach: 8, high: 21, tint: { papier: [0.92, 0.92, 0.92], farbe: [0.82, 0.83, 0.82], nacht: [0.72, 0.74, 0.78] } },
    ],
  },
};
