/** Dunkle Festungen: Dol Guldur, Cirith Ungol, Durthang, Carach Angren. Aufbau eines Eintrags: siehe index.js. */
const ROCKY = [["ROCK_M", 0.68], ["ROCK_D", 0.7]], DEAD = [["ASH", 0.72], ["BARK_D", 0.9]];
const GONDOR = { // Turm: Mauerwerk Gondors, heller und kühler als der Fels ringsum, WALL dasselbe unter Ruß, ROOF altes Holz
  tones: { STONE: [["STONE_L", 0.92], ["STONE", 0.86]], ROOF: DEAD, WALL: [["STONE", 0.66], ["ASH", 0.86]] }, row: 0.3, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.8, 0.8, 0.82], farbe: [0.8, 0.82, 0.89], nacht: [0.98, 1.01, 1.08] },
};
const EPHEL = { // STONE ist hier der Fels im Ton des Schattengebirges, WALL die Stufen, GREEN Erde am Fuß
  tones: { STONE: [["ROCK_M", 0.46], ["ROCK_D", 0.42]], ROOF: DEAD, WALL: [["STONE", 0.72], ["ASH", 0.8]], GREEN: [["MORD_M", 0.98], ["MORD_D", 1.0]] }, row: 0.02, fray: 0, lawn: 0.8, dust: [0, 0, 1],
  tint: { papier: [1.16, 0.99, 0.74], farbe: [1, 1, 1], nacht: [0.95, 0.97, 1.05] },
};

const SPERRE = { // Carach Angren: STONE Mauerwerk aus dem Stein der Aschenberge, WALL abgetretene Gänge, ROOF Eisen und altes Holz
  tones: { STONE: [["STONE", 0.66], ["ASH", 0.7]], ROOF: [["BARK_D", 0.95], ["TOWER_D", 0.85]], WALL: [["STONE", 0.72], ["ASH", 0.95]] }, row: 0.3, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.8, 0.75, 0.7], farbe: [0.97, 0.93, 0.98], nacht: [1.15, 1.12, 1.1] },
};
const ERDWERK = { // STONE ist hier der Fels, ROOF die Fahrbahn, ROCK Erde im Graben, bei Licht wie GREEN, GREEN aufgeworfene Erde
  tones: { STONE: [["ROCK_M", 0.5], ["ROCK_D", 0.46]], ROOF: [["ASH", 0.72], ["MORD_M", 0.95]], ROCK: [["ASH", 0.72], ["MORD_D", 0.8]], GREEN: [["ASH", 0.72], ["MORD_M", 0.72]] }, row: 0.02, fray: 0, lawn: 0.8, dust: [0, 0, 1],
  tint: { papier: [1.16, 0.99, 0.74], farbe: [1, 0.96, 0.92], nacht: [0.95, 0.97, 1.05] },
};

const ALTGONDOR = { // Durthang: STONE verwittertes Mauerwerk, heller als der Fels, WALL Gänge und Gesimse, ROOF Holz der Orks, GREEN Häute
  tones: { STONE: [["STONE", 0.74], ["ASH", 0.84]], ROOF: [["BARK", 0.52], ["BARK_D", 0.82]], WALL: [["STONE", 0.84], ["ASH", 1.05]], GREEN: [["ROOF_RD", 0.5], ["BARK_D", 0.85]] }, row: 0.28, fray: 0, dust: [0, 0, 1],
  tint: { papier: [0.86, 0.84, 0.82], farbe: [0.97, 0.94, 1.02], nacht: [1.2, 1.2, 1.2] },
};
const SPORN = { ...EPHEL, tones: { ...EPHEL.tones, ROOF: [["ASH", 0.8], ["MORD_M", 0.8]], WALL: [["ROCK_D", 0.56], ["ROCK_D", 0.46]], GREEN: [["ASH", 0.72], ["MORD_M", 0.72]] }, lawn: 0.5 }; // ROOF ist Hof und Fahrweg, WALL die Rinnen, kaum dunkler als der Fels

export default {
  "Dol Guldur": { // Der Berg Amon Lanc gehört zum Körper, das Gelände ist hier eben
    site: { at: [4031.6, 1328.7], scale: 1, ring: 7.6, clear: 19, bare: 17, frame: [-7.5, -9, 7.5, 9, 0], finds: {} },
    bodies: [
      { load: () => import("../solid_dolguldur.js"), make: "buildDolGuldur", plainBelow: 5, reach: 9.9, high: 9.4, // ROOF ist hier totes Holz, WALL das neuere Mauerwerk, GREEN der Waldboden am Fuß
        tones: { STONE: ["ASH", "TOWER_M"], ROCK: ROCKY, ROOF: DEAD, WALL: [["ROCK_M", 0.74], ["ROCK_D", 0.74]], GREEN: [["HILL_D", 0.68], ["HILL_D", 0.5]] }, row: 0.15, fray: 0, lawn: 0.8, dust: [0, 0, 1],
        tint: { papier: [0.80, 0.89, 1.02], farbe: [1, 1, 1.02], nacht: [1, 1, 1] } },
      { name: "Dol Guldur, Waldrand", load: () => import("../solid_dolguldur.js"), make: "buildGuldurWood", plainBelow: 4, reach: 19.6, high: 1.6, // wächst in der Ferne nicht mit. STONE ist hier Laub
        tones: { STONE: ["MIRK_M", "MIRK_D"], ROCK: ROCKY, ROOF: DEAD }, row: 60, fray: 0, dust: [0, 0, 1],
        tint: { papier: [0.72, 0.88, 1.02], farbe: [0.95, 0.95, 0.95], nacht: [1, 1, 1] } },
    ],
  },
  "Cirith Ungol": { // Turm am Fuß der Nordwand, der Pass westlich davon. Höhen aus gebirge.bin
    site: { at: [4236.2, 1845.6], scale: 1, ring: 5.6, clear: 9, bare: 6, frame: [-9, -5, 8, 10, 1], finds: { "mordor-nah-zwei-waechter": { x: 4241.1, ground: 1847.6, high: 1.2, solid: true },
      "gebirge-mordor-stiegen": { x: 4221.6, ground: 1854.8, high: 0.3, solid: true }, "gebirge-mordor-kankras-lauer": { x: 4228.2, ground: 1847.7, high: 1.5, solid: true } } }, // Wächter, Stiegen und Stollen zeigt der Körper selbst
    bodies: [
      { load: () => import("../solid_cirithungol.js"), make: "buildCirithUngol", plainBelow: 6, reach: 6, high: 6.3, ...GONDOR },
      { name: "Cirith Ungol, Fels", at: [4232.8, 1848.2], load: () => import("../solid_cirithungol.js"), make: "buildUngolRock", plainBelow: 6, reach: 14.8, high: 6.3, ...EPHEL },
    ],
  },
  "Carach Angren": { // Wall, Tor und Warten, dazu Damm, Graben und Felsschultern. Höhen aus gebirge.bin
    site: { at: [4237.4, 1748.6], scale: 1, ring: 10, clear: 13, bare: 9, frame: [-13, -6, 14, 10, 1], finds: {} },
    bodies: [
      { load: () => import("../solid_carachangren.js"), make: "buildCarachAngren", plainBelow: 6, reach: 14.2, high: 8.2, ...SPERRE },
      { name: "Carach Angren, Erdwerke", at: [4237.4, 1748.6], load: () => import("../solid_carachangren.js"), make: "buildCarachGround", plainBelow: 6, reach: 15.6, high: 4.4, ...ERDWERK },
    ],
  },
  Durthang: { // Burg auf einem Felssporn der Nordwand. Höhen aus gebirge.bin
    site: { at: [4195.2, 1749.4], scale: 1, ring: 6, clear: 11, bare: 9, frame: [-7, -8, 9, 8.5, 1], finds: {} },
    bodies: [
      { load: () => import("../solid_durthang.js"), make: "buildDurthang", plainBelow: 6, reach: 5.9, high: 14.4, ...ALTGONDOR },
      { name: "Durthang, Fels", at: [4195.2, 1749.4], load: () => import("../solid_durthang.js"), make: "buildDurthangRock", plainBelow: 6, reach: 10.4, high: 11.4, ...SPORN },
    ],
  },
};
