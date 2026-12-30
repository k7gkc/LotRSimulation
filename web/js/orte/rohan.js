/** Rohan: Dunharg, Aldburg, Grimslade, Eorls Hügel. Aufbau eines Eintrags: siehe index.js. */
export default {
  Dunharrow: { // Felsstufe und Firienfeld macht das Gelände (weisse_berge/gebirge.js)
    site: { at: [3680, 1733], scale: 1, clear: 9, bare: 8, frame: [-8, -9, 17, 15.5, 3], finds: { "gondor-pukel-maenner": { x: 3672, ground: 1741.4, high: 5, solid: true } } },
    bodies: [
      { load: () => import("../solid_dunharrow.js"), make: "buildDunharrow", plainBelow: 9, reach: 16.5, high: 10.5, // WALL ist Zelttuch, ROOF grünes Tuch, GREEN Tannen
        tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.84]], ROCK: [["STONE", 0.86], ["ROCK_D", 0.92]], ROOF: [["LEAF_M", 0.8], ["LEAF_D", 0.86]], WALL: [["WHITE", 0.96], ["WHITE_D", 0.8]], GREEN: [["PINE_D", 0.84], ["PINE_D", 0.56]] }, row: 0.2, fray: 0, dust: [0, 0, 1] },
    ],
  },
  Aldburg: { // ebener Platz am Fuß der Berge: grund in rand/gebirge.js. Die Straße läuft 2 nördlich des Tors vorbei
    site: { at: [3735, 1711], scale: 1, ring: 5.5, clear: 9.5, bare: 8, frame: [-6.5, -7.5, 6.5, 5.6, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_aldburg.js"), make: "buildAldburg", plainBelow: 8, reach: 9.6, high: 3,
        tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.86]], ROCK: [["EARTH", 0.84], ["BARK", 0.88]], ROOF: [["THATCH", 0.74], ["THATCH_D", 0.74]], WALL: [["BARK", 0.96], ["BARK_D", 0.9]], GREEN: [["HILL_M", 0.78], ["HILL_D", 0.76]] }, row: 0.12, fray: 0, lawn: 0.4, dust: [0, 0, 1] },
    ],
  },
  Grimslade: { // Hof östlich der Straße zur Hornburg, sein Karrenweg nach Südosten beginnt am Tor
    site: { at: [3547.7, 1616.4], scale: 1, clear: 6.4, bare: 5.4, frame: [-4.8, -4, 5.2, 4.6, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_weiler.js"), make: "buildGrimslade", plainBelow: 8, reach: 7, high: 3,
        tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.86]], ROCK: [["EARTH", 0.84], ["BARK", 0.88]], ROOF: [["THATCH", 0.72], ["THATCH_D", 0.72]], WALL: [["BARK", 0.96], ["BARK_D", 0.9]], GREEN: [["HILL_M", 0.76], ["HILL_D", 0.74]] }, row: 0.12, fray: 0, lawn: 0.02, dust: [0, 0, 1] },
    ],
  },
  "Eorl's Hallow": {
    site: { at: [3943.6, 1491.7], scale: 1, clear: 6, bare: 5, frame: [-4, -5, 4, 4, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_weiler.js"), make: "buildEorlMound", plainBelow: 8, reach: 4.4, high: 2.4, round: 1, // WALL sind die weißen Blumen
        tones: { STONE: [["STONE_L", 0.96], ["STONE", 0.9]], ROCK: [["ROCK_M", 0.86], ["ROCK_D", 0.86]], ROOF: ["THATCH", "THATCH_D"], WALL: [["WHITE", 1.02], ["WHITE", 0.94]], GREEN: [["HILL_M", 0.84], ["MOSS", 0.72]] }, row: 0.12, fray: 0, lawn: 0.35, dust: [0, 0, 1] },
    ],
  },
};
