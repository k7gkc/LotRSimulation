/** Brücken und Furten: Brandyweinbrücke, Letzte Brücke, Tharbad, Bruinen-Furt, Sarn-Furt, Alte Furt, Furten des Isen, Poros-Furten. Aufbau eines Eintrags: siehe index.js. */
/** Alter Stein Arnors und Gondors: grau, an Kanten heller. GREEN ist beim Boden Kies oder Moor und läuft mit lawn weich in die Karte aus. */
const ALT = { plainBelow: 9, row: 0.13, fray: 0, dust: [0, 0, 1], tint: { papier: [0.92, 0.89, 0.84], farbe: [0.86, 0.86, 0.85], nacht: [0.9, 0.92, 0.97] } };
const THARBAD = { ...ALT, load: () => import("../solid_tharbad.js"), reach: 10.4 };
/** Boden einer Furt: GREEN ist Kies, STONE Stein, dazu das flache Wasser des Körpers. */
const KIES = { ...ALT, high: 0.4, tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK", "BARK_D"], WALL: [["SAND_D", 0.72], ["MOSS", 0.7]], GREEN: [["SAND", 0.8], ["SAND_D", 0.84]] }, tint: { ...ALT.tint, nacht: [0.5, 0.53, 0.6] }, lawn: 0.05, floor: false };
/** Was an einer Furt steht: STONE Stein, ROCK Holz, GREEN Gras. */
const UFER = { ...ALT, tint: { ...ALT.tint, nacht: [0.68, 0.72, 0.8] }, tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK", "BARK_D"], ROOF: [["LEAF_D", 0.9], ["LEAF_D", 0.8]], WALL: [["STONE", 0.9], ["ROCK_D", 0.9]], GREEN: [["HILL_M", 0.74], ["HILL_D", 0.8]] }, lawn: 0.26 };
const ISEN = { load: () => import("../solid_isenfords.js"), reach: 6 };
/** Am Isen sind ROOF und WALL zwei Töne für Gebüsch, GREEN ist trockenes Gras auf den Erdwällen. */
const ISEN_TON = { ...UFER.tones, ROOF: [["LEAF_D", 0.86], ["LEAF_D", 0.7]], WALL: [["MOSS", 0.82], ["MOSS", 0.62]], GREEN: [["HILL_M", 0.77], ["HILL_D", 0.74]] };
const OSTEN = { load: () => import("../solid_eastroad.js"), reach: 7.5 };
const NADELN = [["PINE_M", 0.86], ["PINE_D", 0.9]];
const KLEIN = { load: () => import("../solid_smallfords.js"), reach: 5.8 };

export default {
  "Brandywine Bridge": {
    site: {
      at: [3068.84, 1039.8], scale: 1,
      frame: [-7.4, -3.8, 4.4, 3.8, -1.4],
      finds: {}, clear: 8.5,
      gap: [[3065.04, 1039.39], [3072.64, 1040.21]], // hier übernimmt die 3D-Brücke samt Auffahrten (7,8 lang) die Große Oststraße
    },
    bodies: [{
      load: () => import("../solid_brandywine.js"), make: "buildBrandywine",
      reach: 7.4, high: 1.6, plainBelow: 9,
      tones: {
        STONE: ["STONE_L", "ROCK_D"], // graue Quader für Brücke, Pfeiler, Eisbrecher, Brüstung
        ROCK: [["STONE_L", 0.90], ["STONE", 0.86]], // helleres, abgetretenes Steinpflaster auf der Brücke (nicht kreidig)
        ROOF: [["BARK", 0.88], ["BARK_D", 0.84]], // gedämpfte braune Dächer (nicht gelb)
        WALL: [["SAND", 0.78], ["EARTH", 0.86]], // Straßenfarbe für Auffahrten-Übergang und Hausputz
        GREEN: [["HILL_M", 0.90], ["LEAF_D", 0.92]],
      },
      tint: { papier: [0.88, 0.86, 0.84], farbe: [0.80, 0.83, 0.88], nacht: [0.88, 0.91, 0.97] },
      row: 0.13, fray: 0, lawn: 0.25, dust: [0, 0, 1],
    }],
  },
  Tharbad: {
    // Wo die Alte Südstraße die Gwathló kreuzt, südlich vom Punkt des Orts. Der Damm des Körpers trägt sie von einem Ende zum anderen
    site: { at: [3299, 1329.7], scale: 1, ring: 8, clear: 12, bare: 9, frame: [-8, 11, 9, 23, 0.5], finds: { "eriador-zerbrochene-bruecke-tharbad": { x: 3299, ground: 1330, high: 0, solid: true } }, gap: [[3295.7, 1324.34], [3302.3, 1335.06]] },
    bodies: [
      { ...THARBAD, make: "buildTharbad", high: 3.4, tones: { STONE: ["STONE_L", "ROCK_D"], ROCK: ["BARK", "BARK_D"], ROOF: ["STONE", "ROCK_D"], WALL: [["STONE", 0.84], ["ROCK_D", 0.86]], GREEN: ["MOSS", "LEAF_D"] } },
      { ...THARBAD, make: "buildTharbadMoor", high: 1.4, tones: { STONE: ["STONE_L", "STONE"], ROOF: [["STONE", 0.78], ["ROCK_D", 0.8]], ROCK: [["THATCH_D", 0.78], ["MOSS", 0.7]], WALL: [["MOSS", 0.78], ["LEAF_D", 0.86]], GREEN: [["MOSS", 0.62], ["LEAF_D", 0.72]] }, lawn: 0.07, floor: false },
    ],
  },
  "Fords of Isen": {
    // Mitte des Flusses auf der Straße. Zwischen den Erdwällen führt der Kies des Körpers durch das Wasser
    site: { at: [3524.4, 1598], scale: 1, ring: 5, clear: 8, bare: 5, frame: [-6.2, -5, 5, 8, -1], finds: { "gondor-furten-grab": { x: 3522.1, ground: 1602.5, high: 0.7, solid: true, box: [-1.4, -1.6, 1.4, 1] } }, gap: [[3522.5, 1598.5], [3526.2, 1598.4]] },
    bodies: [
      { ...KIES, ...ISEN, make: "buildIsenBed", tones: { ...KIES.tones, WALL: [["STONE", 0.9], ["ROCK_D", 0.9]], GREEN: [["EARTH", 1.07], ["EARTH", 0.98]] } },
      { ...UFER, ...ISEN, make: "buildIsenFords", high: 1.4, tones: ISEN_TON, lawn: 0.5 },
      { ...UFER, ...ISEN, make: "buildIsenGraves", high: 1.6, from: 163, tones: { ...UFER.tones, GREEN: ISEN_TON.GREEN } }, // seit der zweiten Schlacht an den Furten
    ],
  },
  "Last Bridge": {
    site: { at: [3494.5, 1047.6], scale: 1, ring: 5, clear: 7, bare: 4.6, frame: [-4.6, -5, 5, 6.5, 0], finds: {}, gap: [[3491.1, 1047.18], [3497.9, 1047.9]] },
    bodies: [
      { ...KIES, ...OSTEN, make: "buildLastBed" },
      { ...UFER, ...OSTEN, make: "buildLastBridge", high: 1.8, tones: { ...UFER.tones, ROCK: [["ROCK_M", 0.86], ["ROCK_D", 0.86]], WALL: [["SAND", 0.8], ["EARTH", 0.86]], ROOF: NADELN, GREEN: [["HILL_M", 0.86], ["HILL_D", 0.84]] }, lawn: 1.3 },
    ],
  },
  "Ford of Bruinen": {
    // Die Flut (Tage 26 bis 29) kommt von Norden über das flache Westufer, der Fels steht deshalb nur im Osten
    site: { at: [3610.6, 1079.4], scale: 1, ring: 5, clear: 8, bare: 5, frame: [-5, -5, 6, 6.5, 0], finds: {}, gap: [[3608.6, 1078.77], [3612.6, 1079.8]] },
    bodies: [
      { ...KIES, ...OSTEN, make: "buildBruinenBed" },
      { ...UFER, ...OSTEN, make: "buildBruinen", high: 2.4, tones: { ...UFER.tones, STONE: ["WHITE_D", "STONE_L"], ROCK: [["BARK_L", 0.76], ["ROOF_RD", 0.56]], WALL: ["STONE_L", "STONE"], ROOF: NADELN, GREEN: [["HILL_M", 0.9], ["THATCH_D", 0.8]] }, lawn: 1.5, floor: false },
    ],
  },
  "Old Ford": {
    site: { at: [3955.4, 1088.1], scale: 1, ring: 5, clear: 7, bare: 4.6, frame: [-4.5, -4.5, 5, 4.5, 0], finds: {}, gap: [[3954.0, 1087.93], [3957.7, 1088.35]] },
    bodies: [
      { ...KIES, ...KLEIN, make: "buildOldFordBed" },
      { ...UFER, ...KLEIN, make: "buildOldFord", high: 1.3 },
    ],
  },
  "Sarn Ford": {
    site: { at: [3022, 1250.3], scale: 1, ring: 5, clear: 7, bare: 4.6, frame: [3.9, 65.3, 13.4, 74.8, 8.4], finds: {}, gap: [[3021.95, 1248.9], [3023.0, 1251.5]] },
    bodies: [
      { ...KIES, ...KLEIN, make: "buildSarnBed" },
      { ...UFER, ...KLEIN, make: "buildSarnFord", high: 1.5 },
    ],
  },
  "Crossings of Poros": {
    site: { at: [4124, 2135.2], scale: 1, ring: 5, clear: 7, bare: 4.6, frame: [-4.5, -5.5, 5, 4.5, 0], finds: {}, gap: [[4124.3, 2133.7], [4123.7, 2136.2]] },
    bodies: [
      { ...KIES, ...KLEIN, make: "buildPorosBed" },
      { ...UFER, ...KLEIN, make: "buildPoros", high: 2.9, tones: { ...UFER.tones, STONE: ["WHITE_D", "STONE_L"], ROOF: [["ROOF_RD", 0.96], ["ROOF_RD", 0.8]], GREEN: [["HILL_D", 0.86], ["HILL_D", 0.68]] } },
    ],
  },
};
