/**
 * Funde in Eriador, im Nebelgebirge, im Norden und in den Blauen Bergen (solid_funde_nord.js). Jeder Eintrag steht für eine
 * Entdeckung der Karte, deren Zeichnung dafür wegfällt. Höhen aus solid_funde_nord_land.js. Aufbau eines Eintrags: siehe index.js.
 */
const FUND = { load: () => import("../solid_funde_nord.js"), plainBelow: 8, row: 0.2, fray: 0, dust: [0, 0, 1] };
/** Tor oder Höhle: STONE Fels des Gebirges, ROOF behauener Stein, WALL Schwarz im Schlund, ROCK Holz oder Eisen. */
const TOR = { ...FUND, round: 1, tones: { STONE: ["ROCK_M", ["ROCK_D", 0.8]], ROOF: [["STONE", 0.96], ["ROCK_D", 0.86]], WALL: [["INK", 0.24], ["INK", 0.16]], ROCK: [["BARK", 0.86], ["BARK_D", 0.8]], GREEN: [["LEAF_M", 0.72], ["LEAF_D", 0.74]] } };
const GRAU = { papier: [0.9, 0.88, 0.85], farbe: [0.90, 0.87, 0.80], nacht: [0.72, 0.73, 0.77] };
const WARM = { papier: [0.94, 0.9, 0.84], farbe: [0.98, 0.90, 0.76], nacht: [0.76, 0.75, 0.76] }; // Graues Gebirge
const ANGMAR = { papier: [0.72, 0.70, 0.70], farbe: [0.62, 0.60, 0.62], nacht: [0.66, 0.66, 0.72] };
const BLAU = { papier: [0.88, 0.87, 0.86], farbe: [0.62, 0.74, 0.80], nacht: [0.52, 0.60, 0.74] };
const RUINE = { ...FUND, tones: { STONE: [["STONE", 0.94], ["ROCK_D", 0.9]], ROCK: [["LEAF_D", 0.92], ["LEAF_D", 0.72]], ROOF: [["ROCK_D", 0.9], ["ROCK_D", 0.7]], WALL: [["STONE", 0.8], ["ROCK_D", 0.8]], GREEN: [["HILL_D", 0.78], ["LEAF_D", 0.8]] } };
/** Ein Fund, ein Ort. at Lage, z Höhe des Bodens dort, tall Höhe des Körpers darüber, half halbe Breite der Klickfläche. */
const site = (id, at, z, tall, half, clear, bodies, more = {}) => ({ site: { at, scale: 1, clear, bare: clear, frame: [-half, -z - tall, half, 1.6 - z, 0], finds: { [id]: { x: at[0], ground: at[1], high: z + tall * 0.45, solid: true, box: [-half, -tall * 0.55, half, tall * 0.45 + 1] } }, ...more }, bodies });

export default {
  "Cerin Amroth": site("rhovanion-cerin-amroth", [3800, 1302], 4.6, 6.2, 4.2, 5.6, [{ ...FUND, make: "buildCerinAmroth", reach: 6.6, high: 12.5, round: 1, // ROOF Mallornlaub wie im Wald ringsum, etwas heller, WALL weiße Rinde, ROCK das Flett
    tones: { STONE: ["STONE_L", "STONE"], ROCK: [["WHITE", 0.92], ["WHITE_D", 0.8]], ROOF: [["MALL_M", 1.12], ["MALL_M", 0.7]], WALL: [["WHITE", 1], ["WHITE_D", 0.88]] } }]),
  "Gundabad, Tor": site("gebirge-norden-orktor", [3735.5, 780], 3.4, 6, 3.4, 5.5, [{ ...TOR, make: "buildGundabad", reach: 9, high: 16, tint: ANGMAR, tones: { ...TOR.tones, ROOF: [["ROCK_M", 0.86], ["ROCK_D", 0.66]], ROCK: [["BARK_D", 0.86], ["BARK_D", 0.55]] } }]),
  "Adlerhorst": site("gebirge-nebelgebirge-adlerhorst", [3847, 981], 12.6, 2.2, 2.2, 3, [{ ...TOR, make: "buildEyrie", reach: 3.6, high: 16, tint: GRAU, tones: { ...TOR.tones, ROCK: [["BARK", 0.95], ["BARK_D", 0.9]], ROOF: [["SAND_D", 0.86], ["BARK", 0.8]], WALL: [["BARK_D", 0.7], ["BARK_D", 0.5]] } }]),
  "Turm von Rhudaur": site("gebirge-nebelgebirge-rhudaurturm", [3651.5, 993], 8.6, 4.2, 2.6, 4, [{ ...RUINE, make: "buildRhudaurTower", reach: 4.6, high: 14, tint: { papier: [0.9, 0.88, 0.84], farbe: [0.84, 0.84, 0.86], nacht: [0.86, 0.88, 0.94] } }]),
  "Verlassener Stollen": site("rhovanion-grauer-stollen", [4190.5, 757.5], 0.5, 2.6, 2, 4, [{ ...TOR, make: "buildAdit", reach: 5.6, high: 9, tint: WARM }]),
  "Höhle am Pass": site("rhovanion-passhoehle", [3875, 1032.5], 0.3, 2.4, 2, 4, [{ ...TOR, make: "buildPassCave", reach: 5.6, high: 9, tint: GRAU }]),
  "Leerer Wachturm": site("gebirge-norden-wachturm", [3640.5, 726.5], 15.6, 5, 1.8, 3.5, [{ ...RUINE, make: "buildAngmarWatch", reach: 3.4, high: 22, row: 0.24, tint: ANGMAR }]),
  "Gräber der Bergmenschen": site("gebirge-norden-graeber", [3606, 744], 0, 1.4, 3.6, 4.6, [{ ...RUINE, make: "buildHillGraves", reach: 4.6, high: 1.6, lawn: 0.5, tones: { ...RUINE.tones, STONE: [["STONE", 0.72], ["ROCK_D", 0.7]], GREEN: [["HILL_D", 0.62], ["HILL_D", 0.54]] } }]),
  "Halle des Grauen Volkes": site("gebirge-norden-zwergenhalle", [4123.5, 755.5], 0.5, 3.6, 2.8, 5, [{ ...TOR, make: "buildGreyHall", reach: 7, high: 10, tint: WARM, tones: { ...TOR.tones, ROOF: [["STONE", 0.98], ["ROCK_D", 0.9]] } }]),
  "Trollhöhle in den Ettenöden": site("gebirge-norden-trollhoehle", [3603, 869.5], 0.6, 2.8, 2.4, 4, [{ ...TOR, make: "buildEttenCave", reach: 5.8, high: 9, tint: ANGMAR, tones: { ...TOR.tones, ROOF: [["ROCK_M", 0.8], ["ROCK_D", 0.62]], GREEN: [["WHITE_D", 0.9], ["STONE", 0.8]] } }]),
  "Trollhöhle": site("eriador-trollhoehle", [3558, 1020], 0.9, 2.6, 2.2, 4, [{ ...TOR, make: "buildTrollHoard", reach: 5.6, high: 9, tint: GRAU }]),
  "Hallen der Blauen Berge": site("eriador-zwergenhallen-blaue-berge", [2655, 1044.5], 0.5, 3.6, 2.8, 5, [{ ...TOR, make: "buildBlueHalls", reach: 6.6, high: 10, tint: BLAU, tones: { ...TOR.tones, ROOF: [["STONE", 0.86], ["ROCK_D", 0.86]] } }]),
  "Schmiederuine in Eregion": site("eriador-elbenschmiede-eregion", [3443.5, 1265], 0, 2.6, 2.6, 4, [{ ...RUINE, make: "buildEregionForge", reach: 3.6, high: 2.9, row: 0.02, tones: { STONE: [["WHITE", 0.96], ["STONE", 0.96]], ROCK: [["PINE_M", 0.82], ["PINE_D", 0.84]], ROOF: [["ROCK_D", 0.8], ["ROCK_D", 0.6]], WALL: [["WHITE_D", 0.86], ["STONE", 0.86]] } }]),
  "Schmiede in Bruchtal": site("eriador-elbenschmiede-anduril", [3658, 1077.3], 3.2, 2.4, 1.6, 2.6, [{ ...FUND, make: "buildAndurilForge", reach: 2.8, high: 8.6, from: 80, until: 96, tones: { STONE: ["WHITE", "WHITE_D"], ROCK: [["ROCK_D", 0.7], ["ROCK_D", 0.5]], ROOF: ["BARK", "BARK_D"], WALL: ["STONE_L", "STONE"], GREEN: [["LEAF_M", 0.84], ["LEAF_D", 0.84]] } }]),
  "Wachturm der Wetterberge": site("eriador-wachturm-amon-sul-vorposten", [3296, 998.5], 7.2, 3, 2, 3.5, [{ ...RUINE, make: "buildWeatherPost", reach: 3.4, high: 11, tint: { papier: [0.98, 0.95, 0.89], farbe: [0.96, 0.95, 0.93], nacht: [0.9, 0.9, 0.94] } }]),
  "Königsgruft bei Fornost": site("eriador-koenigsgruft-fornost", [3172.5, 918.5], 0.2, 2.2, 1.8, 3, [{ ...RUINE, make: "buildKingsTomb", reach: 2.8, high: 2.9, tones: { ...RUINE.tones, STONE: [["WHITE_D", 0.96], ["STONE", 0.9]] } }]),
  "Lager der Lossoth": site("eriador-lossoth-lager", [3037, 584], 0.3, 1.2, 3.4, 4.6, [{ ...FUND, make: "buildLossothCamp", reach: 4.4, high: 1.6, round: 1, tones: { STONE: ["SNOW", ["SNOW_S", 0.98]], ROCK: ["BARK", "BARK_D"], ROOF: [["BARK_L", 0.9], ["BARK", 0.9]], WALL: [["SNOW_S", 0.86], ["SNOW_S", 0.74]] } }]),
  "Trümmer von Nogrod": site("gebirge-blaue_berge-nogrod", [2668.5, 1006.5], 1.6, 3.2, 2.6, 4.6, [{ ...TOR, make: "buildNogrod", reach: 6.4, high: 11, tint: BLAU, tones: { ...TOR.tones, ROOF: [["STONE", 0.8], ["ROCK_D", 0.8]] } }]),
  "Stufen von Belegost": site("gebirge-blaue_berge-belegost", [2651.5, 843.5], 0.7, 3.6, 2.8, 4.6, [{ ...TOR, make: "buildBelegost", reach: 6.4, high: 11, tint: BLAU, tones: { ...TOR.tones, ROOF: [["STONE", 0.82], ["ROCK_D", 0.82]] } }]),
  "Durins Turm": site("rhovanion-durinsturm", [3709, 1331], 13.6, 3.2, 1.8, 2.8, [{ ...RUINE, make: "buildDurinsTower", reach: 3.4, high: 18, from: 124, until: 400, tint: { papier: [0.9, 0.9, 0.92], farbe: [0.84, 0.86, 0.92], nacht: [0.8, 0.84, 0.94] }, tones: { ...RUINE.tones, ROCK: ["SNOW", "SNOW_S"] } }]), // wie die Zeichnung, der Berg wird hier noch umgebaut
  "Schattenbachtreppe": site("gebirge-nebelgebirge-schattenbachtreppe", [3714, 1285.5], 1.2, 2.2, 2.2, 2.4, [{ ...RUINE, make: "buildDimrillStair", reach: 4.2, high: 6 }]),
};
