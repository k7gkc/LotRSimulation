/** Ruinen: Wetterspitze, Fornost, Annúminas, Ost-in-Edhil, Carn Dûm, Framsburg, Amon Hen. Aufbau eines Eintrags: siehe index.js. */
const ANGMAR = { // Carn Dûm: STONE blauschwarzes Mauerwerk, WALL bereifte Kanten, ROOF Eis, GREEN Schnee
  tones: { STONE: [["ROCK_D", 0.74], ["ROCK_D", 0.56]], WALL: [["ROCK_M", 0.92], ["ROCK_D", 0.95]], ROOF: [["SNOW_S", 0.86], ["SNOW_S", 0.68]], GREEN: [["SNOW_S", 0.96], ["SNOW_S", 0.8]] }, row: 0.32, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.72, 0.76, 0.86], farbe: [0.9, 0.95, 1.06], nacht: [1.1, 1.15, 1.25] },
};
const ANGMARFELS = { // STONE ist hier der Fels des Nebelgebirges, WALL dunkle Rinnen
  tones: { STONE: [["ROCK_M", 0.64], ["ROCK_D", 0.62]], WALL: [["ROCK_D", 0.5], ["ROCK_D", 0.4]], ROOF: [["SNOW_S", 0.86], ["SNOW_S", 0.68]], GREEN: [["SNOW_S", 0.96], ["SNOW_S", 0.8]] }, row: 60, fray: 0, dust: [0, 0, 1],
  tint: { papier: [1, 0.95, 0.88], farbe: [1.03, 0.96, 0.88], nacht: [0.95, 0.97, 1.05] },
};

const ARNOR = { // Fornost: STONE grauer Stein, WALL bemooste Bruchkanten und Pflaster, ROOF Königsstraße, ROCK der Grünweg vor dem Tor
  tones: { STONE: ["STONE_L", "ROCK_D"], ROCK: [["SAND", 0.88], ["SAND_D", 0.86]], ROOF: [["STONE_L", 0.86], ["SAND", 0.8]], WALL: [["STONE", 0.8], ["MOSS", 0.8]], GREEN: [["HILL_M", 0.8], ["HILL_D", 0.84]] }, row: 0.4, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.93, 0.91, 0.87], farbe: [0.84, 0.86, 0.88], nacht: [0.90, 0.92, 0.98] },
};

const NENUIAL = { // Annúminas: heller Stein, ROCK Büsche, ROOF Rest der Kuppelschale, WALL Pflaster
  tones: { STONE: [["WHITE_D", 0.98], ["ROCK_D", 1.05]], ROCK: [["HILL_M", 0.72], ["LEAF_D", 0.86]], ROOF: [["WHITE", 0.94], ["STONE", 0.9]], WALL: [["STONE", 0.86], ["STONE", 0.7]], GREEN: [["HILL_M", 0.8], ["HILL_M", 0.7]] }, row: 0.32, fray: 0, lawn: 0.9, dust: [0, 0, 1],
  tint: { papier: [0.98, 0.96, 0.92], farbe: [0.93, 0.95, 1.0], nacht: [0.96, 0.97, 1] },
};

const SEHEN = { // Amon Hen: heller Königsstein, WALL Pflaster, GREEN die Hänge der Emyn Muil, ROCK Tannen
  tones: { STONE: ["STONE_L", "ROCK_D"], ROCK: [["PINE_M", 0.9], ["PINE_D", 0.9]], ROOF: ["STONE", "ROCK_M"], WALL: [["STONE_L", 0.86], ["STONE", 0.8]], GREEN: [["HILL_M", 0.86], ["HILL_D", 0.84]] }, row: 0.3, fray: 0, lawn: 1.1, round: 1, dust: [0, 0, 1],
  tint: { papier: [0.98, 0.95, 0.9], farbe: [0.95, 0.94, 0.92], nacht: [0.94, 0.95, 1] },
};

const EREGION = { // Ost-in-Edhil: fast weißer Stein ohne Quader, ROOF der dunkle Stern, ROCK Laub der Stechpalmen
  tones: { STONE: [["WHITE", 0.96], ["STONE", 0.96]], ROCK: [["PINE_M", 0.82], ["PINE_D", 0.84]], ROOF: [["ROOF_BD", 0.82], ["ROOF_BD", 0.66]], WALL: [["WHITE_D", 0.88], ["STONE_L", 0.84]], GREEN: [["HILL_M", 0.82], ["HILL_M", 0.72]] }, row: 0.02, fray: 0, lawn: 0.9, round: 1, dust: [0, 0, 1],
  tint: { papier: [1, 0.98, 0.95], farbe: [0.95, 0.98, 1.03], nacht: [0.96, 0.99, 1.06] },
};

const EOTHEOD = { // Framsburg: Erde und Holz, WALL altes Holz, ROOF vermoostes Stroh, STONE Feldstein, ROCK Weg
  tones: { STONE: [["ROCK_M", 0.9], ["ROCK_D", 0.8]], ROCK: [["EARTH", 0.72], ["EARTH", 0.62]], ROOF: [["THATCH_D", 0.66], ["MOSS", 0.62]], WALL: [["ROCK_D", 0.98], ["BARK", 0.9]], GREEN: [["HILL_M", 0.72], ["HILL_D", 0.74]] }, row: 0.14, fray: 0.4, lawn: 0.8, round: 1, pale: { nacht: 0.34 }, dust: [0, 0, 1],
  tint: { papier: [0.94, 0.92, 0.88], farbe: [0.86, 0.87, 0.88], nacht: [0.9, 0.92, 0.98] },
};

export default {
  Weathertop: {
    site: {
      at: [3329.5, 1070.5], scale: 1,
      frame: [-12, -12, 12, 18, 0], // Name bleibt unter dem Fuß des Bergs, Klickfläche deckt Kuppe und Hang ab
      finds: { "eriador-gandalfs-zeichen": { x: 3329.65, ground: 1070.55, high: 7.3 } },
    },
    bodies: [{
      load: () => import("../solid_weathertop.js"), make: "buildWeathertop",
      reach: 7.8, high: 9.4, plainBelow: 8,
      tones: {
        STONE: ["WHITE_D", "STONE"], // heller Arnor-Stein, hebt sich vom Fels des Bergs ab
        ROCK: [["ROCK_M", 0.94], ["ROCK_D", 0.92]], // Felsblöcke der Mulde und Hangsteine
        ROOF: [["ROCK_M", 0.84], ["ROCK_D", 0.86]], // ausgetretener graubrauner Bergpfad des Aufgangs
        WALL: [["STONE", 0.98], ["ROCK_D", 0.96]], // Platten, Stufen und Mauerkrone
        GREEN: [["HILL_D", 0.86], ["LEAF_D", 0.90]], // matte Grasbüschel und verkrüppelte Büsche
      },
      tint: { papier: [0.98, 0.95, 0.89], farbe: [0.96, 0.95, 0.93], nacht: [0.90, 0.90, 0.94] },
      row: 0.13, fray: 0, lawn: 0.35, dust: [0, 0, 1],
    }],
  },
  "Carn Dûm": { // Der Ort steht 76/9 neben seinem Punkt in den Kartendaten (shore.js), im Sattel zwischen zwei Schneegipfeln. Höhen aus gebirge.bin
    site: { at: [3492, 666], scale: 1, ring: 9, clear: 16, bare: 10, frame: [68, -12, 85, 23, 76], finds: {} }, // frame zählt vom Punkt der Kartendaten, daher mit 76/9
    bodies: [
      { load: () => import("../solid_carndum.js"), make: "buildCarnDum", plainBelow: 6, reach: 9.6, high: 24, ...ANGMAR },
      { name: "Carn Dûm, Fels", at: [3492, 666], load: () => import("../solid_carndum.js"), make: "buildCarnRock", plainBelow: 6, reach: 18.8, high: 19, ...ANGMARFELS },
    ],
  },
  "Fornost Erain": { // Hang und Ringmauern stehen auf der Wiese vor den Nordhöhen, der Grünweg endet am unteren Tor
    site: { at: [3153.3, 924.5], scale: 1, ring: 8, clear: 11, bare: 8.5, frame: [-7.5, -21, 7.5, 4.5, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_fornost.js"), make: "buildFornost", plainBelow: 7, reach: 10, high: 9.6, ...ARNOR },
      { name: "Fornost, Hang", at: [3153.3, 924.5], load: () => import("../solid_fornost.js"), make: "buildFornostHill", plainBelow: 7, reach: 12.4, high: 4, ...ARNOR, lawn: 1.2, round: 1, floor: false },
    ],
  },
  "Annúminas": { // Punkt der Zeichnung nach shore.js, von dort ans Ufer gerückt; der Kai folgt der Uferlinie
    site: { at: [2999.5, 919], scale: 0.97, ring: 8, clear: 9.5, frame: [-17, -27, -2, -4.5, -9.6], finds: {} },
    bodies: [{ load: () => import("../solid_annuminas.js"), make: "buildAnnuminas", plainBelow: 7, reach: 8.8, high: 7, ...NENUIAL }],
  },
  "Amon Hen": { // Hügel am Westufer über dem Rauros, wächst im Westen in die Emyn Muil hinein
    site: { at: [4010.6, 1645.2], scale: 0.96, ring: 5, tip: 1634, clear: 6, bare: 5, frame: [-5.4, -13, 4.6, 0.8, -0.4], finds: {} },
    bodies: [{ load: () => import("../solid_amonhen.js"), make: "buildAmonHen", plainBelow: 7, reach: 5.6, high: 7.8, ...SEHEN }],
  },
  "Ost-in-Edhil": { // am Nordufer der Glanduin, Punkt nach shore.js
    site: { at: [3470.1, 1326.2], scale: 1, ring: 6, clear: 7.5, frame: [-6, -22, 6, -5.8, 0], finds: {} },
    bodies: [{ load: () => import("../solid_edhil.js"), make: "buildEdhil", plainBelow: 7, reach: 7.4, high: 8, ...EREGION }],
  },
  Framsburg: { // Lichtung zwischen den beiden Bächen
    site: { at: [3916.3, 834.6], scale: 0.88, ring: 5, clear: 6.5, bare: 5, frame: [-5.2, -9, 5.2, 2.4, 0], finds: {} },
    bodies: [{ load: () => import("../solid_framsburg.js"), make: "buildFramsburg", plainBelow: 7, reach: 5.8, high: 5.4, ...EOTHEOD }],
  },
};
