/**
 * Kleine Orte rund um die großen: Höfe, Gräber, Fähren und Ruinen, die Entdeckungen der Karte sind (solid_weiler.js).
 * Der Name eines Eintrags ist frei, auf der Karte steht der Text der Entdeckung. Aufbau eines Eintrags: siehe index.js.
 */
const HOLZ = {
  load: () => import("../solid_weiler.js"), plainBelow: 8,
  tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.86]], ROCK: [["EARTH", 0.8], ["BARK", 0.88]], ROOF: [["THATCH", 0.72], ["THATCH_D", 0.7]], WALL: [["BARK", 0.98], ["BARK_D", 0.92]], GREEN: [["LEAF_M", 0.8], ["LEAF_D", 0.84]] },
  row: 0.12, fray: 0, lawn: 0.02, dust: [0, 0, 1],
};
/** Helle Wände unter Stroh. */
const PUTZ = { ...HOLZ, tones: { ...HOLZ.tones, WALL: [["WHITE_D", 0.92], ["SAND", 0.84]] } };
/** Weiße Wände unter roten Ziegeln, wie auf dem Pelennor. */
const GONDOR = { ...PUTZ, tones: { ...PUTZ.tones, ROOF: [["ROOF_RD", 0.86], ["ROOF_RD", 0.66]] } };
/** Altes Mauerwerk. */
const RUINE = { ...HOLZ, tones: { ...HOLZ.tones, STONE: [["STONE", 0.94], ["ROCK_D", 0.92]], WALL: [["STONE", 0.82], ["ROCK_D", 0.8]] } };
/** Elbenstein. */
const WEISS = { ...HOLZ, tones: { ...HOLZ.tones, STONE: [["WHITE", 0.95], ["WHITE_D", 0.84]], ROCK: [["STONE", 0.9], ["ROCK_D", 0.9]] } };
/** Hügel, der in die Wiese ausläuft. WALL sind weiße Blumen. */
const HUEGEL = { ...HOLZ, tones: { ...HOLZ.tones, STONE: [["STONE_L", 0.94], ["STONE", 0.88]], WALL: [["WHITE", 1], ["WHITE", 0.92]], GREEN: [["HILL_M", 0.76], ["LEAF_M", 0.72]] }, lawn: 0.4, round: 1 };
const LAUB = { round: 1, floor: true, tones: { ...HOLZ.tones, GREEN: [["LEAF_M", 0.78], ["LEAF_D", 0.8]], ROCK: ["BARK", "BARK_D"] } };
export default {
  "Koppel unter Edoras": { site: { at: [3667, 1677], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "gondor-koppel": { x: 3667, ground: 1677, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildHorseField", reach: 5, high: 1.4 }] },
  "Schneemähnes Hügel": { site: { at: [4124, 1856], scale: 1, clear: 2.8, bare: 2.8, frame: [-3, -2.6, 3, 2.6, 0], finds: { "gondor-schneemaehnes-grab": { x: 4124, ground: 1856, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HUEGEL, make: "buildSnowmane", reach: 2.7, high: 1.2, from: 176 }] },
  "Feldschmiede bei Aldburg": { site: { at: [3754, 1712.6], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "gondor-nah-schmiede": { x: 3754, ground: 1712.6, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildFieldForge", reach: 5.8, high: 1.6 }] },
  "Hof auf dem Pelennor": { site: { at: [4092.5, 1905.5], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "gondor-nah-hof": { x: 4092.5, ground: 1905.5, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...GONDOR, make: "buildPelennorFarm", reach: 4.7, high: 1.6, until: 172 }] },
  "König am Scheideweg": { site: { at: [4169.2, 1874.6], scale: 1, clear: 4.6, bare: 4.6, frame: [-3, -3.4, 3, 2, 0], finds: { "gondor-scheideweg": { x: 4169.2, ground: 1874.6, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...RUINE, make: "buildCrossRoadsKing", reach: 3, high: 2.4 }, { ...RUINE, ...LAUB, name: "König am Scheideweg, Bäume", make: "buildCrossRoadsTrees", reach: 5.6, high: 3.4 }] },
  "Tom Bombadils Haus": { site: { at: [3122, 1068.6], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-tom-bombadils-haus": { x: 3122, ground: 1068.6, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...PUTZ, make: "buildBombadil", reach: 3.4, high: 1.8, tones: { ...PUTZ.tones, GREEN: [["ROOF_BD", 0.95], ["ROOF_BD", 0.72]] } }, { ...PUTZ, ...LAUB, name: "Tom Bombadils Haus, Bäume", make: "buildBombadilTrees", reach: 3.6, high: 3.4 }] },
  "Bockenburger Fähre": { site: { at: [3076.6, 1091.7], scale: 1, clear: 3, bare: 3, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-bockenburger-faehre": { x: 3076.6, ground: 1091.7, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...PUTZ, make: "buildFerry", reach: 5.5, high: 1.4 }] },
  "Verlassenes Wirtshaus": { site: { at: [3283.5, 1057.8], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-nah-verlassenes-wirtshaus": { x: 3283.5, ground: 1057.8, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...PUTZ, make: "buildForsakenInn", reach: 5.8, high: 2 }] },
  "Rhosgobel": { site: { at: [4077, 1146], scale: 1, clear: 4.6, bare: 4.6, frame: [-3, -2.6, 3, 2.6, 0], finds: { "rhovanion-rhosgobel": { x: 4077, ground: 1146, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildRhosgobel", reach: 3.7, high: 1.9 }, { ...HOLZ, ...LAUB, name: "Rhosgobel, Bäume", make: "buildRhosgobelTrees", reach: 3.9, high: 4 }] },
  "Edhellond": { site: { at: [3640.9, 1985.4], scale: 1, clear: 5.4, bare: 5.4, frame: [-4, -3, 5, 3, 0], finds: { "gondor-edhellond": { x: 3640.9, ground: 1985.4, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...WEISS, make: "buildEdhellond", reach: 5.8, high: 2.6 }] },
  "Lond Daer": { site: { at: [3053, 1552.6], scale: 1, clear: 5, bare: 5, frame: [-3.4, -3.4, 3.6, 3, 0], finds: { "eriador-lond-daer": { x: 3053, ground: 1552.6, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...RUINE, make: "buildLondDaer", reach: 4.8, high: 2.4 }] },
  "Gilraens Haus": { site: { at: [3492, 1148], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-nah-gilraens-haus": { x: 3492, ground: 1148, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...PUTZ, make: "buildGilraen", reach: 3.2, high: 1.4 }] },
  "Weiler in Dunland": { site: { at: [3412, 1465], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-dunlaender-weiler": { x: 3412, ground: 1465, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildDunlandHamlet", reach: 4.5, high: 1.4 }] },
  "Halle Vidugavias": { site: { at: [4336, 1236], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "rhovanion-nah-vidugavia": { x: 4336, ground: 1236, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildVidugavia", reach: 4.4, high: 2 }] },
  "Pfahlhütten": { site: { at: [3954.6, 2088.2], scale: 1, clear: 3.4, bare: 3.4, frame: [-3, -2.6, 3, 2.6, 0], finds: { "gondor-pfahlhuetten": { x: 3954.6, ground: 2088.2, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildStiltHuts", reach: 3.7, high: 1.6 }] },
  "Hütte im Mückenwasser": { site: { at: [3264, 1024], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-mueckenwasser-huette": { x: 3264, ground: 1024, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildMidgeHut", reach: 3.2, high: 1.3 }] },
  "Winterhof der Dúnedain": { site: { at: [3065, 800], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-nah-winterhof-duenedain": { x: 3065, ground: 800, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildDunedainSteading", reach: 4, high: 1.9, tones: { ...HOLZ.tones, ROOF: [["MOSS", 0.7], ["LEAF_D", 0.7]], GREEN: [["PINE_D", 0.9], ["PINE_D", 0.66]] } }] },
  "Pestdorf in Cardolan": { site: { at: [3139, 1346], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-nah-pestdorf-cardolan": { x: 3139, ground: 1346, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...RUINE, make: "buildPlagueVillage", reach: 4.2, high: 1.3 }] },
  "Hof nach der Flut": { site: { at: [3190, 1351], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-nah-hof-nach-der-flut": { x: 3190, ground: 1351, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...RUINE, make: "buildFloodFarm", reach: 3.3, high: 1.1 }] },
  "Wache an der Alten Furt": { site: { at: [3984, 1110], scale: 1, clear: 4.2, bare: 4.2, frame: [-3, -2.6, 3, 2.6, 0], finds: { "rhovanion-furtwache": { x: 3984, ground: 1110, high: 1.2, solid: true, box: [-2.6, -2.8, 2.6, 2.2] } } }, bodies: [{ ...HOLZ, make: "buildFordWatch", reach: 3.1, high: 2.3 }] },
};
