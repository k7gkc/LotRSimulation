/** Breeland: Bree, Stadel, Schlucht, Archet. Aufbau eines Eintrags: siehe index.js. */
const VILLAGE = {
  plainBelow: 8, high: 2.6,
  tones: { STONE: ["STONE", "ROCK_D"], ROCK: ["BARK", "BARK_D"], ROOF: [["THATCH_D", 0.78], ["BARK", 0.96]], WALL: [["SAND", 0.74], ["SAND_D", 0.76]], GREEN: [["HILL_M", 0.66], ["HILL_D", 0.70]] },
  row: 0.12, fray: 0, lawn: 0.45, dust: [0, 0, 1],
};
export default {
  Bree: {
    site: {
      at: [3205.2, 1052.8], scale: 1, ring: 5.2, clear: 7.5,
      frame: [-6.5, -10.5, 6.5, 3.0, 0],
      finds: {},
    },
    bodies: [
      {
        load: () => import("../solid_bree.js"), make: "buildBree",
        plainBelow: 8, reach: 6.4, high: 2.5,
        tones: {
          STONE: ["STONE", "ROCK_D"],
          ROCK: ["BARK", "BARK_D"],
          ROOF: [["ROOF_R", 0.72], ["ROOF_RD", 0.76]],
          WALL: ["SAND", "SAND_D"],
          GREEN: [["HILL_M", 0.66], ["HILL_D", 0.70]],
        },
        row: 0.12, fray: 0, lawn: 0.42, dust: [0, 0, 1],
      },
    ],
  },
  Staddle: { // die Oststraße läuft durch die Mitte
    site: { at: [3224.6, 1053.8], scale: 1, clear: 8, bare: 8, frame: [-4.6, -4.4, 4.6, 4.6, 0], finds: {} },
    bodies: [{ load: () => import("../solid_breeland.js"), make: "buildStaddle", reach: 5.3, ...VILLAGE }],
  },
  // Schlucht und Archet haben kein Ortszeichen in den Kartendaten: Ihre Entdeckung steht für sie und ist anklickbar
  Combe: {
    site: { at: [3233.8, 1031.6], scale: 1, clear: 6.5, bare: 5.5, frame: [-5, -5, 5, 5, 0], finds: { "eriador-nah-schlucht-dorf": { x: 3233.8, ground: 1031.9, high: 0.3, solid: true } } },
    bodies: [{ load: () => import("../solid_breeland.js"), make: "buildCombe", reach: 6.7, ...VILLAGE, high: 3.8, tones: { ...VILLAGE.tones, GREEN: [["HILL_M", 0.76], ["HILL_D", 0.80]] }, lawn: 0.6 }],
  },
  Archet: {
    site: { at: [3241.2, 1023.6], scale: 1, clear: 6.5, bare: 5, frame: [-5, -5, 5, 5, 0], finds: { "eriador-nah-archet": { x: 3241.2, ground: 1023.9, high: 0.3, solid: true } } },
    bodies: [{ load: () => import("../solid_breeland.js"), make: "buildArchet", reach: 5.9, ...VILLAGE },
      { name: "Archet, Waldrand", load: () => import("../solid_breeland.js"), make: "buildArchetWood", plainBelow: 6, reach: 6.3, high: 2.2,
        tones: { STONE: [["LEAF_M", 0.84], ["LEAF_D", 0.90]] }, row: 60, fray: 0, dust: [0, 0, 1], tint: { papier: [0.72, 0.88, 1.06], farbe: [1, 1, 1], nacht: [1, 1, 1] } }],
  },
};
