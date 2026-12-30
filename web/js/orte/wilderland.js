/** Wilderland: Erebor, Rabenberg, Seestadt, Thal, Beorns Haus. Aufbau eines Eintrags: siehe index.js. */
const LOOK = { // ROOF ist hier alter, vom Drachen geschwärzter Stein, WALL Pflaster
  tones: { STONE: [["STONE_L", 0.9], ["STONE", 0.88]], ROCK: [["ROCK_M", 0.96], ["ROCK_D", 0.97]], ROOF: [["ASH", 0.9], ["TOWER_M", 0.9]], WALL: ["STONE", "ROCK_D"], GREEN: [["HILL_D", 0.92], ["PINE_M", 0.95]] }, row: 0.2, fray: 0, dust: [0, 0, 1],
};
const DALE = { load: () => import("../solid_dale.js"), plainBelow: 8, row: 0.14, fray: 0, dust: [0, 0, 1] };
const DALE_STONE = [["WHITE_D", 0.98], ["STONE_L", 0.84]];

export default {
  "Lonely Mountain": { // Der Berg selbst steht im Gelände. Der Punkt liegt an der Schwelle des Haustors, dort tritt der Eilend aus
    site: { at: [4337.5, 881.9], scale: 1, ring: 5, clear: 7, bare: 5, frame: [-6, -14, 9, 4, 1.5], finds: { "rhovanion-nah-erebor-tor": { x: 4337.5, ground: 882.4, high: 0.8, solid: true } } },
    bodies: [{ load: () => import("../solid_erebor.js"), make: "buildErebor", plainBelow: 5, reach: 6.2, high: 13.5, ...LOOK },
      { name: "Erebor, Fels", load: () => import("../solid_erebor.js"), make: "buildEreborRock", plainBelow: 5, reach: 5.8, high: 14, ...LOOK, round: 1, tones: { ...LOOK.tones, ROCK: [["ROCK_M", 1.02], ["ROCK_D", 0.84]], GREEN: [["HILL_D", 1.12], ["HILL_D", 0.82]] } }],
  },
  Ravenhill: { // auf dem Kamm der kleinen Kuppe gleich beim Ortspunkt
    site: { at: [4322, 894.45], scale: 1, clear: 2.5, frame: [-4, -9, 3, 1, -0.5], finds: {} },
    bodies: [{ load: () => import("../solid_erebor.js"), make: "buildRavenhill", plainBelow: 5, reach: 2.4, high: 5.2, ...LOOK }],
  },
  Dale: { // südlich des Ortspunkts in der Schleife des Eilend: Zwischen Punkt und Haustor ist kein Platz, die Stadt stünde vor dem Tor
    site: { at: [4342.5, 902.3], scale: 1, ring: 5.2, clear: 8, bare: 5.6, frame: [-3, -6.2, 8.4, 10.8, 2], hit: [2.5, 11],
      finds: { "rhovanion-spielzeug": { x: 4350.6, ground: 907, high: 0 } } },
    bodies: [
      // reach ist bei beiden gleich und größer als nötig: Daraus folgt, wie stark die Stadt in der Übersicht wächst, und der Berg soll größer bleiben
      { ...DALE, make: "buildDaleWalls", reach: 8.5, high: 4.6, lawn: 0.45, // ROOF ist hier Schiefer, WALL Pflaster, ROCK Glockenbronze
        tones: { STONE: DALE_STONE, ROCK: [["GOLD_D", 0.8], ["BARK", 0.9]], ROOF: [["ROCK_D", 0.8], ["TOWER_M", 1.1]], WALL: [["STONE_L", 0.82], ["STONE", 0.84]], GREEN: [["HILL_M", 0.76], ["HILL_D", 0.8]] } },
      { ...DALE, make: "buildDaleHouses", reach: 8.5, high: 1.6, // GREEN ist hier blaues Tuch
        tones: { STONE: DALE_STONE, ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROOF_RD", 0.9], ["BARK", 0.82]], WALL: [["WHITE_D", 0.94], ["SAND", 0.84]], GREEN: [["ROOF_B", 0.8], ["ROOF_BD", 0.85]] } },
      { ...DALE, name: "Thal, Weg zum Haustor", make: "buildDaleRoad", at: [4341, 894.6], reach: 14, high: 1.2, // GREEN ist hier Erde, ROCK die Fahrbahn
        tones: { STONE: DALE_STONE, ROCK: [["STONE_L", 0.8], ["STONE", 0.8]], GREEN: [["EARTH", 0.92], ["SAND_D", 0.86]] } },
    ],
  },
  "Lake-town": { // im See vor der Mündung des Waldflusses, der Steg führt zum Westufer
    site: { at: [4366, 957], scale: 1, ring: 4, clear: 6, frame: [1.4, -15.5, 9.8, -3.6, 5.4], hit: [0, -4.4],
      finds: { "rhovanion-drachenknochen": { x: 4364.4, ground: 946.6, high: -0.5 } } },
    bodies: [
      { load: () => import("../solid_laketown.js"), make: "buildLaketown", plainBelow: 8, reach: 8.8, high: 3.2, // alles Holz: WALL Bretterwände, ROCK verwitterte, helle Bohlen, ROOF dunkle Schindeln, GREEN ergraute Schindeln. STONE sind Rauch und Glocke
        tones: { STONE: [["WHITE_D", 0.8], ["WHITE_D", 0.68]], ROCK: [["STONE_L", 0.9], ["BARK_L", 0.92]], ROOF: [["BARK", 0.7], ["BARK_D", 0.9]], WALL: [["BARK_L", 0.98], ["BARK", 0.98]], GREEN: [["ROCK_M", 0.72], ["BARK", 0.7]] }, row: 60, fray: 0, dust: [0, 0, 1] },
      { name: "Seestadt, alte Pfähle", load: () => import("../solid_laketown.js"), make: "buildOldPiles", at: [4366.2, 966.4], plainBelow: 8, reach: 3.6, high: 1,
        tones: { STONE: ["STONE_L", "STONE"], ROCK: [["TOWER_M", 0.8], ["TOWER_D", 0.9]] }, row: 60, fray: 0, dust: [0, 0, 1] },
    ],
  },
};
