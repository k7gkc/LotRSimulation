/** Auenland: Hobbingen, Wasserau, Michelbinge, Tuckbühl, Bockenburg, Wegscheid, Budgefurt, Dachsbauten, Nadelhohl, Langgrund, Haferbarton, Grünfeld, Niemandsflasche. Aufbau eines Eintrags: siehe index.js. */
/** Alle Dörfer und Höfe außer Hobbingen: Grundrisse in solid_smials.js. */
const DORF = {
  load: () => import("../solid_smials.js"), plainBelow: 8, reach: 7.4, high: 3.6,
  tones: { STONE: ["STONE", "ROCK_D"], ROCK: [["EARTH", 0.86], ["BARK", 0.9]], ROOF: [["THATCH", 0.66], ["THATCH_D", 0.66]], WALL: [["WHITE_D", 0.94], ["SAND", 0.86]], GREEN: [["HILL_M", 0.74], ["HILL_D", 0.76]] },
  row: 0.12, fray: 0, lawn: 0.5, dust: [0, 0, 1],
};
/** Felder, Beete und Hecken dazu: ROCK ist Erde, ROOF Hafer, GREEN Blattwerk. */
const FELD = { ...DORF, high: 0.6, lawn: 0.02, tones: { ...DORF.tones, ROCK: [["EARTH", 0.92], ["SAND_D", 0.74]], GREEN: [["LEAF_M", 0.86], ["LEAF_D", 0.9]] } };
export default {
  Hobbiton: {
    site: {
      at: [2985.0, 1024.8], scale: 1, ring: 6.2, clear: 7.4,
      frame: [-6.5, -11.0, 6.5, -1.5, -1.1],
      finds: {},
    },
    bodies: [
      {
        load: () => import("../solid_hobbiton.js"), make: "buildHobbiton",
        plainBelow: 8, reach: 7.2, high: 2.3,
        tones: {
          STONE: ["STONE", "ROCK_D"],
          ROCK: ["BARK", "BARK_D"],
          ROOF: [["THATCH", 0.80], ["THATCH_D", 0.82]],
          WALL: [["WHITE_D", 0.94], ["SAND", 0.86]],
          GREEN: [["HILL_M", 0.66], ["HILL_D", 0.70]],
        },
        row: 0.12, fray: 0, lawn: 0.5, dust: [0, 0, 1],
      },
      {
        at: [2998.0, 1037.4], scale: 1,
        load: () => import("../solid_hobbiton.js"), make: "buildMill",
        plainBelow: 8, reach: 2.4, high: 1.8,
        tones: {
          STONE: ["STONE", "ROCK_D"],
          ROCK: ["BARK", "BARK_D"],
          ROOF: [["THATCH", 0.80], ["THATCH_D", 0.82]],
          WALL: ["SAND", "SAND_D"],
          GREEN: [["HILL_M", 0.82], ["HILL_D", 0.84]],
        },
        row: 0.12, fray: 0, lawn: 0.35, dust: [0, 0, 1],
      },
    ],
  },
  "Michel Delving": { site: { at: [2913.3, 1077.8], scale: 1.12, clear: 8, bare: 6.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildMichelDelving", reach: 8.4 }, { ...FELD, make: "buildMichelDelvingFields", reach: 8.4 }] },
  Tuckborough: { site: { at: [2990.3, 1071.1], scale: 1.12, clear: 8, bare: 6.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildTuckborough", reach: 7.9 }, { ...FELD, make: "buildTuckboroughFields", reach: 7.9 }] },
  Bucklebury: { site: { at: [3073.7, 1067.3], scale: 1.12, clear: 8, bare: 6.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildBucklebury" }, { ...FELD, make: "buildBuckleburyFields" }] },
  Bywater: { site: { at: [3005.0, 1050.6], scale: 1.12, clear: 7.5, bare: 6.0, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildBywater" }, { ...FELD, make: "buildBywaterFields" }] },
  Waymeet: { site: { at: [2953.4, 1049.3], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildWaymeet" }, { ...FELD, make: "buildWaymeetFields" }] },
  Budgeford: { site: { at: [3044.6, 1045.5], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildBudgeford" }, { ...FELD, make: "buildBudgefordFields" }] },
  Brockenborings: { site: { at: [3041.4, 1021.2], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildBrockenborings" }, { ...FELD, make: "buildBrockenboringsFields" }] },
  Needlehole: { site: { at: [2948.2, 1025.1], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildNeedlehole" }, { ...FELD, make: "buildNeedleholeFields" }] },
  Nobottle: { site: { at: [2918.3, 1108.0], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildNobottle" }, { ...FELD, make: "buildNobottleFields" }] },
  Oatbarton: { site: { at: [3001.2, 1010.6], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildOatbarton" }, { ...FELD, make: "buildOatbartonFields" }] },
  Greenfields: { site: { at: [3030.2, 985.4], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildGreenfields" }, { ...FELD, make: "buildGreenfieldsFields" }] },
  Longbottom: { site: { at: [3036.3, 1108.7], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildLongbottom" }, { ...FELD, make: "buildLongbottomFields" }] },
  Pincup: { site: { at: [2980.0, 1086.4], scale: 1.12, clear: 7, bare: 5.5, frame: [-6, -5.6, 6, 5, 0], finds: {} }, bodies: [{ ...DORF, make: "buildPincup" }, { ...FELD, make: "buildPincupFields" }] },
  "Green Dragon": { site: { at: [3013, 1044], scale: 1, clear: 3, bare: 3, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-gruener-drache": { x: 3013, ground: 1044, high: 1.2, solid: true } } }, bodies: [{ ...DORF, make: "buildGreenDragon", reach: 2.8 }, { ...FELD, make: "buildGreenDragonFields", reach: 2.8 }] },
  "Maggot's Farm": { site: { at: [3053, 1088], scale: 1, clear: 5, bare: 5, frame: [-3, -2.6, 3, 2.6, 0], finds: { "eriador-bauernhof-maggot": { x: 3053, ground: 1088, high: 1.2, solid: true } } }, bodies: [{ ...DORF, make: "buildMaggot", reach: 6.0 }, { ...FELD, make: "buildMaggotFields", reach: 6.0 }] },
  "Crickhollow": { site: { at: [3095, 1059.5], scale: 1, clear: 4.4, bare: 4.4, frame: [-3, -2.6, 3, 2.6, 0], finds: { "szenen-krickloch": { x: 3095, ground: 1059.5, high: 1.1, solid: true } } }, bodies: [{ ...DORF, make: "buildCrickhollow", reach: 4.2 }, { ...FELD, make: "buildCrickhollowFields", reach: 4.2 }] },
};
