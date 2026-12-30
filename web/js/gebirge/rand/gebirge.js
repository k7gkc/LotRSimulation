/**
 * Alle übrigen Gebirge: Erebor, Düsterwald, Emyn Muil, Berge von Rhûn, Orocarni, der Süden, der Norden und der Rand der Karte. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 *
 * Leitidee: Von vertraut bis unbekannt. Je weiter weg, desto fremder und stiller.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  // Kahle, graue Klippenzüge auf beiden Seiten des Anduin
  { name: "Emyn Muil", shapes: [[4075, 1590, 95, 130]], style: { form: "cuesta", slim: 1.14, tall: 0.7 },
    land: { rough: 1.0, facet: 1, grain: 0.7, snow: 1, meadow: 0.1, forest: 0.05, strata: 0.75, relief: 0.78, rock: ["ROCK_M", "STONE_L", 0.35], shade: ["ROCK_M", "STONE", 0.45], scree: ["ROCK_M", "HILL_M", 0.45] } },
  { name: "Berge des Düsterwalds", shapes: [[4180, 1060, 190, 75]], style: { form: "wooded", slim: 1.16, tall: 0.84, tones: "grim" },
    land: { rough: 0.65, facet: 0.55, strata: 0.5, snow: 1, meadow: 0.5, forest: 1, rock: ["ROCK_D", "STONE", 0.45], shade: ["MORD_M", "ROCK_D", 0.5], wood: ["MIRK_M", "MIRK_D", 0.4], grass: ["MIRK_M", "HILL_D", 0.4], relief: 0.8 } },
  // Ein einzelner Berg über der Ebene, Schnee bis in den Frühling
  { name: "Erebor", shapes: [[4335, 868, 62, 48]], style: { form: "lone", slim: 1, tall: 1 },
    land: { rough: 0.95, facet: 0.75, grain: 1.2, snow: 0.97, meadow: 0.27, forest: 0.06, strata: 0.25, relief: 0.9, grass: ["HILL_M", "SAND_D", 0.5], rock: ["ROCK_M", "ROCK_L", 0.55], scree: ["ROCK_M", "HILL_L", 0.5] } },
  // Einsame Höhen am Binnenmeer, auf Tolkiens Karte nur mit wenigen Strichen
  { name: "Berge am Meer von Rhûn", shapes: [[4700, 1400, 150, 170], [4870, 1235, 85, 45], [4930, 1510, 55, 80], [5030, 1320, 50, 80], [5090, 1420, 70, 40]], style: { form: "old", slim: 1.1, tall: 0.8 },
    land: { rough: 0.85, facet: 0.4, grain: 1.3, snow: 1, meadow: 0.36, forest: 0.5, strata: 0.3, relief: 0.85 } },
  { name: "Orocarni", shapes: [[5350, 640, 330, 240], [5680, 960, 250, 240], [6080, 1270, 330, 260], [6480, 1720, 290, 360], [6370, 2280, 240, 260]], style: { form: "wall", slim: 1.16, tall: 0.96 },
    land: { rough: 1.15, facet: 0.9, grain: 1.3, snow: 0.62, meadow: 0.08, forest: 0.12, strata: 0.65, relief: 1.1, rock: ["STONE", "ROOF_R", 0.4], shade: ["STONE", "ROOF_RD", 0.62], scree: ["STONE", "BARK_L", 0.45] } },
  { name: "Berge von Khand", shapes: [[5380, 2300, 230, 290], [5520, 2680, 260, 170]], style: { form: "wall", slim: 1.16, tall: 0.92 },
    land: { rough: 1.05, facet: 0.8, grain: 1.1, snow: 1, meadow: 0.14, forest: 0.06, strata: 0.5, rock: ["STONE", "ROOF_RD", 0.22], shade: ["STONE", "ASH", 0.75], scree: ["SAND_D", "STONE", 0.4] } },
  { name: "Berge von Ostharad", shapes: [[5900, 2850, 330, 220], [6270, 3220, 300, 430]], style: { form: "wall", slim: 1.16, tall: 0.92 },
    land: { rough: 1.1, facet: 0.6, grain: 1.1, snow: 0.6, meadow: 0.3, forest: 0.7, wood: ["JUNG_M", "PINE_M", 0.5], strata: 0.3 } },
  // Zerschnittene Tafelberge um den großen See der Wüste
  { name: "Tafelland von Harad", shapes: [[5180, 3150, 420, 350]], style: { form: "wall", slim: 1.16, tall: 0.8 },
    land: { rough: 0.9, facet: 1, grain: 1.5, snow: 1, meadow: 0.06, forest: 0.05, strata: 1, relief: 0.95, rock: ["SAND", "ROCK_L", 0.4], shade: ["SAND_D", "ROCK_M", 0.5], scree: ["SAND", "SAND_D", 0.35] } },
  { name: "Küstenberge von Umbar", shapes: [[3750, 2650, 190, 130], [3480, 2960, 220, 130], [3800, 3230, 270, 340], [4170, 3460, 180, 90]], style: { form: "wall", slim: 1.16, tall: 0.84 },
    land: { rough: 1, facet: 0.7, grain: 0.9, snow: 0.99, meadow: 0.26, forest: 0.3, strata: 0.55, rock: ["STONE_L", "BARK_L", 0.3], shade: ["STONE", "ASH", 0.45], scree: ["SAND_D", "HILL_M", 0.4] } },
  // Nach den Karten des Ambarkanta: im Südosten die Gelben, im Südwesten die Grauen Berge
  { name: "Gelbe Berge", shapes: [[5200, 4100, 850, 220], [5880, 4290, 280, 230], [5200, 4550, 700, 380]], style: { form: "wall", slim: 1.16, tall: 0.92 },
    land: { rough: 1, facet: 0.5, grain: 1, snow: 0.64, meadow: 0.34, forest: 1, wood: ["LEAF_D", "HILL_D", 0.35], grass: ["HILL_D", "HILL_M", 0.45], strata: 0.4, rock: ["SAND", "ROCK_L", 0.55], shade: ["SAND_D", "ROCK_M", 0.45] } },
  { name: "Graue Berge des Südens", shapes: [[4250, 4330, 230, 250], [3880, 4780, 280, 230], [3300, 5160, 520, 260]], style: { form: "wall", slim: 1.16, tall: 0.92 },
    land: { rough: 1.15, facet: 0.8, grain: 0.9, snow: 0.58, meadow: 0.24, forest: 0.7, strata: 0.2, rock: ["STONE", "ROCK_L", 0.4], shade: ["ROCK_D", "STONE", 0.3] } },
  // Westrand: eine helle, steile Mauer hinter dem Großen Meer
  { name: "Berge am Westrand", shapes: [[210, 2150, 330, 330], [310, 3000, 200, 720], [170, 4300, 260, 640], [200, 5300, 180, 420]], style: { form: "chalk", slim: 1, tall: 1.1 },
    land: { rough: 1.2, facet: 1, grain: 0.8, snow: 0.52, meadow: 0.2, forest: 0.5, strata: 0.1, relief: 1.2, rock: ["ROCK_L", "WHITE", 0.4], shade: ["ROCK_M", "STONE", 0.4] } },
  { name: "Berge des Fernen Ostens", shapes: [[7060, 2620, 380, 560]], style: { form: "wall", slim: 1.16, tall: 0.92 },
    land: { rough: 0.95, facet: 0.35, grain: 1.2, snow: 0.62, meadow: 0.3, forest: 0.6, strata: 0.35, rock: ["ROCK_M", "STONE", 0.5] } },
  // Kahler Frostfels, der aus dem Eis ragt
  { name: "Berge der Nordöde", shapes: [[4820, 260, 380, 270], [3250, 20, 200, 90], [3150, 560, 380, 60], [300, 250, 480, 400]], style: { form: "horn", tall: 1.04 },
    land: { rough: 1.1, facet: 0.8, grain: 0.8, snow: 0.3, meadow: 0, forest: 0, strata: 0.15, rock: ["ROCK_M", "STONE", 0.5], shade: ["ROCK_D", "MORD_M", 0.25], scree: ["SNOW_S", "ROCK_L", 0.3] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  { shapes: [[3185, 895, 80, 50], [2945, 850, 60, 75], [3010, 790, 40, 22]], land: { meadow: 0.42, forest: 0.45, rough: 0.7, facet: 0.3, snow: 1 } },   // Nordhöhen und Höhen von Evendim: Gras bis zum Rücken
  { shapes: [[3312, 988, 55, 50]], land: { meadow: 0.26, forest: 0.1, rough: 1.1, facet: 0.8, snow: 1 } },                                            // Wetterberge: kahle Kuppen
  { shapes: [[3994, 1625, 40, 62]], land: { meadow: 0.34, forest: 0.35, facet: 0.7, relief: 0.75 } },                                  // Emyn Muil westlich des Flusses: Amon Hen, grüne Hänge
  { shapes: [[4104, 1600, 20, 62]], land: { meadow: 0, forest: 0, rough: 1.3, shade: ["ROCK_M", "ROCK_D", 0.4], relief: 0.9 } },       // Ostabbruch zu den Totensümpfen
  { shapes: [[4335, 836, 54, 16]], land: { meadow: 0.2, forest: 0, shade: ["ROCK_D", "MORD_M", 0.5], scree: ["ASH", "HILL_M", 0.45] } }, // Nordhang des Erebor, Smaugs Einöde
  { shapes: [[4336, 890, 34, 14]], land: { meadow: 0.3, forest: 0.3 } },                                                               // Vorhöhen über Thal, wieder grün
  { shapes: [[4295, 1040, 48, 42]], land: { rough: 0.8, facet: 0.7, meadow: 0.36, rock: ["ROCK_D", "STONE", 0.3], shade: ["MORD_M", "ROCK_D", 0.3], relief: 1.05 } },  // Düsterwald: der höhere Ostteil, nackter schwarzer Fels
  { shapes: [[4785, 1480, 42, 90]], land: { rough: 1.15, facet: 0.8, meadow: 0.2, forest: 0.25, relief: 1 } },                           // Rhûn: Steilküste über dem Meer
  // Orocarni: von Eisgrau im Norden in kleinen Schritten zum Rot, damit nirgends eine Kante steht. Die Töne sind in allen Gegenden gleich
  { shapes: [[5330, 640, 330, 300]], land: { snow: 0.56, rock: ["STONE", "ROOF_R", 0.3], shade: ["STONE", "ROOF_RD", 0.55] } },
  { shapes: [[5270, 590, 270, 260]], land: { snow: 0.51, rock: ["STONE", "ROOF_R", 0.2], shade: ["STONE", "ROOF_RD", 0.48] } },
  { shapes: [[5210, 540, 230, 220]], land: { snow: 0.47, meadow: 0.02, forest: 0.05, rock: ["STONE", "ROOF_R", 0.11], shade: ["STONE", "ASH", 0.75], scree: ["SNOW_S", "ROCK_M", 0.45] } },
  { shapes: [[5140, 470, 200, 190]], land: { snow: 0.43, rock: ["STONE", "ASH", 0.12], shade: ["STONE", "ASH", 0.8] } },
  { shapes: [[6000, 1210, 250, 150]], land: { strata: 0.9, rock: ["STONE", "ROOF_R", 0.47], forest: 0.3, meadow: 0.14 } },               // rote Wände mit Terrassen und Föhren
  { shapes: [[6420, 2180, 260, 290]], land: { snow: 1, meadow: 0.05, forest: 0.03, rock: ["STONE", "ROOF_R", 0.33], shade: ["STONE", "ROOF_RD", 0.56] } },
  { shapes: [[6370, 2280, 200, 200]], land: { snow: 1, meadow: 0.03, forest: 0, facet: 1, rock: ["STONE", "ROOF_R", 0.26], shade: ["STONE", "ROOF_RD", 0.5], scree: ["SAND_D", "STONE", 0.35] } },   // dürrer Süden
  { shapes: [[5160, 4080, 220, 110]], land: { snow: 0.54, rough: 1.2, facet: 0.7 } },                                                  // Dach des Südens
  { shapes: [[4860, 3040, 180, 130]], land: { rock: ["SAND", "ROCK_L", 0.25], strata: 1, facet: 1 } },                                 // Tafelberge im Westen des Sees
];

/** Berge mit eigenem Namen. */
export const HEROES = {
  mtn_erebor: { form: "lone", hide: true }, // statt dreier Kegel: ein Gipfel im Gelände, siehe spitze in gebirge/<ordner>/gebirge.js Das Haustor kommt aus dem Nahbereich Rhovanion
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [
];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. */
export const TERRAIN = [
  // Berge, in denen Tore, Höhlen und Wasserfälle sitzen. at: Fuß des Motivs
  { kind: "ruecken", at: [4166, 1051], h: 12 }, // Halle im Düsterwald
  { kind: "ruecken", at: [5683, 1021], h: 14 }, // Schmiede
  { kind: "ruecken", at: [5421, 4064], h: 15 }, // Nebelfall
  { kind: "ruecken", at: [5874, 1247], h: 14 }, // Zwergenhalle
  // Gestalt der einzelnen Berge, siehe STIL in tools/web_export/berge.py
  // Emyn Muil: lange Klippenzüge. tief nahe 1, sonst werden daraus im Blick nach Osten schmale Zacken
  { kind: "gestalt", at: [4075, 1600], r: [150, 190], form: "pult", max: 9, neig: 0.6, breit: 1.75, tief: 1.05, sattel: 0.85, platt: 0.72, stufe: 2.6, zack: 0.05, rippen: 2, dicht: 0.62, klein: 1, zwilling: 0.1 },
  // Düsterwald: zusammenhängende Waldrücken mit Schultern und Seitengraten statt einzelner Kegel
  { kind: "gestalt", at: [4180, 1060], r: [230, 100], form: "alp", max: 13, breit: 1.75, tief: 0.85, e: 0.9, rund: 0.25, rippen: 3, zack: 0.1, bieg: 0.75, hang: 1.0, zwilling: 0.75, sattel: 0.8, dicht: 0.8 },
  { kind: "gestalt", at: [4335, 868], r: [85, 75], form: "horn", max: 5, klein: 0.1, tief: 0.62 },
  { kind: "gestalt", at: [4850, 1400], r: [420, 300], form: "alt" },
  { kind: "gestalt", at: [5900, 1300], r: [1000, 1300], form: "wand" },
  { kind: "gestalt", at: [5450, 2450], r: [420, 480], form: "zahn", breit: 0.95, max: 18 },
  { kind: "gestalt", at: [6050, 3050], r: [560, 680], form: "horn", breit: 1.1 },
  { kind: "gestalt", at: [5180, 3150], r: [480, 420], form: "tafel", stufe: 3.2 },
  { kind: "gestalt", at: [3850, 3050], r: [620, 650], form: "alp", max: 16 },
  { kind: "gestalt", at: [5250, 4300], r: [1150, 720], form: "alt", breit: 1.4, max: 19 },
  { kind: "gestalt", at: [3800, 4760], r: [1050, 760], form: "horn", breit: 1.05, max: 20 },
  { kind: "gestalt", at: [210, 3700], r: [420, 2150], form: "alp", max: 25 },
  { kind: "gestalt", at: [7060, 2620], r: [450, 640], form: "wand" },
  { kind: "gestalt", at: [4820, 260], r: [460, 340], form: "eis" },
  { kind: "gestalt", at: [3150, 300], r: [560, 420], form: "eis" },
  { kind: "gestalt", at: [300, 250], r: [560, 480], form: "eis" },
  // Eigenart der Ketten: jede hat ihre eigene Form, nicht nur ihre Farbe
  { kind: "art", at: [4770, 1420], r: [130, 170], steil: 0.95, dicht: 0.85, rau: 1.15, tal: 1.15 },   // Rhûn: alt, mit breiten Tälern zum Meer
  { kind: "art", at: [5350, 640], r: [330, 240], steil: 1.4, dicht: 0.85, rau: 1.5 },                 // Orocarni: Wände und wenige, tiefe Täler
  { kind: "art", at: [5740, 990], r: [250, 220], steil: 1.5, dicht: 0.8, rau: 1.5 },
  { kind: "art", at: [6120, 1290], r: [330, 260], steil: 1.45, dicht: 0.85, rau: 1.4 },
  { kind: "art", at: [6480, 1720], r: [290, 360], steil: 1.3, dicht: 0.8, rau: 1.3 },
  { kind: "art", at: [6390, 2270], r: [260, 260], steil: 1.5, dicht: 0.7, rau: 1.1 },
  { kind: "art", at: [5400, 2420], r: [260, 400], steil: 1.1, dicht: 0.75, rau: 1.5 },                // Khand: dürr, geborsten
  { kind: "art", at: [6050, 3000], r: [480, 560], steil: 1, dicht: 1.35, rau: 1.1 },                  // Ostharad: vom Regen eng zerschnitten
  { kind: "art", at: [5180, 3150], r: [420, 380], steil: 1.9, dicht: 0.55, rau: 0.6, tal: 1.3 },      // Tafelland: Blöcke mit steilem Rand
  { kind: "art", at: [3750, 3080], r: [440, 520], steil: 0.75, dicht: 0.8, rau: 0.9, tal: 1.2 },      // Umbar: Küstenberge, sanft
  { kind: "art", at: [5250, 4250], r: [900, 480], steil: 1.15, dicht: 1.45, rau: 1.2 },               // Gelbe Berge: steile, enge Regenwaldtäler
  { kind: "art", at: [3850, 4780], r: [780, 640], steil: 1.35, dicht: 0.9, rau: 1.5 },                // Graue Berge des Südens: kantig
  { kind: "art", at: [220, 3700], r: [330, 2100], steil: 1.6, dicht: 0.75, rau: 1.6 },                // Westrand: die höchste Mauer der Welt
  { kind: "hoch", at: [220, 3700], r: [330, 2100], k: 1.25 },
  { kind: "art", at: [7060, 2620], r: [380, 560], steil: 0.7, dicht: 0.65, rau: 0.8, tal: 1.3 },      // Ferner Osten: abgetragene Rücken
  { kind: "art", at: [4820, 260], r: [380, 270], steil: 1.5, dicht: 0.6, rau: 1.8 },                  // Nordöde: Nadeln aus Frostfels
  // Erebor: ein Gipfel, der alles überragt, davor eine Schulter im Osten. Sechs Ausläufer, jeder zuletzt schmal und niedrig.
  // Zwischen den beiden südlichen liegt das Tal von Thal, dort entspringt der Eilend
  { kind: "art", at: [4335, 872], r: [46, 40], steil: 1.15, dicht: 1.35, rau: 1.7, tal: 0.9 },
  { kind: "spitze", at: [4348, 869], r: 17, h: 14, e: 1.1 },
  { kind: "spitze", at: [4334, 874], r: 34, h: 28, e: 1.3 },
  { kind: "grat", w: 8, pts: [[4330, 872, 20], [4322, 881, 18], [4317, 889, 14]] },                                  // Südwest, endet am Rabenberg
  { kind: "grat", w: 4, pts: [[4317, 889, 11], [4314, 895, 7], [4313, 901, 2]] },
  { kind: "grat", w: 8, pts: [[4342, 872, 20], [4352, 880, 18], [4358, 887, 13]] },                                  // Südost
  { kind: "grat", w: 4, pts: [[4358, 887, 10], [4362, 894, 6], [4364, 901, 1]] },
  { kind: "grat", w: 8, pts: [[4345, 867, 18], [4359, 868, 14], [4369, 872, 8]] },                                   // Ost
  { kind: "grat", w: 3, pts: [[4369, 872, 7], [4377, 874, 4], [4383, 878, 1]] },
  { kind: "grat", w: 7, pts: [[4342, 862, 14], [4352, 858, 9], [4360, 857, 5]] },                                   // Nordost
  { kind: "grat", w: 3, pts: [[4360, 857, 5], [4367, 855, 3], [4373, 854, 1]] },
  { kind: "grat", w: 6, pts: [[4328, 863, 13], [4319, 860, 8], [4311, 859, 3]] },                                    // Nordwest, kurz und steil
  { kind: "grat", w: 8, pts: [[4326, 869, 19], [4313, 872, 16], [4304, 877, 10]] },                                   // West, mit der verborgenen Tür
  { kind: "grat", w: 3, pts: [[4304, 877, 8], [4297, 879, 4], [4291, 883, 1]] },
  { kind: "grat", w: 3, pts: [[4322, 881, 8], [4314, 882, 5], [4308, 887, 1]] },
  { kind: "grat", w: 3, pts: [[4352, 880, 8], [4361, 880, 5], [4368, 885, 1]] },
  { kind: "tal", w: 4, pts: [[4337, 882, 7], [4338, 890, 9], [4341, 900, 8]] },
  { kind: "frei", at: [4341, 903], r: [12, 8] },
  { kind: "frei", at: [5280, 4183], r: [30, 15] },   // Talweitung, sonst stünden die Mûmakil auf den Gipfeln der Gelben Berge

  // Emyn Muil: zwei Ketten, zwischen ihnen der Anduin und Nen Hithoel. Im Osten steil und zerrissen, dort noch einmal
  // geteilt: vorn der niedrige Uferkamm, hinten die hohe Wand über den Sümpfen, dazwischen ein leeres Hochtal
  { kind: "art", at: [4085, 1610], r: [46, 78], steil: 1.7, dicht: 1.35, rau: 1.8, tal: 0.8 },
  { kind: "art", at: [3998, 1636], r: [36, 56], steil: 1.05, dicht: 0.9, rau: 1.1, tal: 0.9 },
  // Argonath: Zu beiden Seiten des Stroms steht ein Berg, zwischen ihnen bleibt nur die Schlucht. Die Könige aus solid_argonath.js stehen vor der Wand
  { kind: "spitze", at: [4028, 1600], r: 17, h: 15.5, e: 1.0 }, { kind: "spitze", at: [4065, 1600], r: 17, h: 17.5, e: 1.0 },
  { kind: "spitze", at: [4031, 1586], r: 11, h: 9.5 }, { kind: "spitze", at: [4062, 1586], r: 11, h: 10.5 },
  { kind: "schlucht", at: [4047.2, 1600], r: 19, pts: [[1581, 0, 0.4], [1586, 6, 0.4], [1591, 9.5, 0.8], [1597, 12, 1.4], [1602, 11, 1.6], [1606, 6.5, 1.4], [1610, 3.6, 1], [1615, 0, 0.6]], frei: [[4043.4, 1601.8, 2], [4051, 1602, 2]] },
  { kind: "insel", at: [4028.4, 1649.6], r: 4.6, h: 13 }, // Tol Brandir
  { kind: "spitze", at: [4011, 1668], r: 9, h: 6.5 }, { kind: "spitze", at: [4047, 1665], r: 9, h: 7.5 }, // Schultern des Rauros
  { kind: "spitze", at: [4020, 1611], r: 11, h: 9 }, { kind: "spitze", at: [4061, 1613], r: 10, h: 8 },
  { kind: "grat", w: 4, pts: [[4058, 1688, 1], [4058, 1677, 7], [4061, 1667, 9]] },                                  // Uferkamm
  { kind: "grat", w: 5, pts: [[4061, 1667, 11], [4060, 1655, 9], [4064, 1643, 14], [4062, 1631, 8]] },
  { kind: "grat", w: 5, pts: [[4062, 1631, 8], [4067, 1621, 12], [4065, 1609, 15], [4071, 1598, 10]] },
  { kind: "grat", w: 4, pts: [[4071, 1598, 10], [4069, 1587, 13], [4075, 1576, 7]] },
  { kind: "grat", w: 3, pts: [[4075, 1576, 7], [4074, 1566, 4], [4078, 1558, 1]] },
  { kind: "grat", w: 3, pts: [[4065, 1609, 8], [4057, 1613, 5], [4054, 1619, 1]] },
  { kind: "grat", w: 4, pts: [[4086, 1684, 2], [4090, 1674, 9], [4089, 1664, 13]] },                                  // Ostwand
  { kind: "grat", w: 6, pts: [[4089, 1664, 13], [4095, 1653, 17], [4093, 1641, 12], [4099, 1629, 19]] },
  { kind: "grat", w: 6, pts: [[4099, 1629, 19], [4098, 1616, 13], [4104, 1604, 21], [4103, 1591, 14]] },
  { kind: "grat", w: 5, pts: [[4103, 1591, 14], [4108, 1579, 16], [4106, 1568, 8]] },
  { kind: "grat", w: 3, pts: [[4106, 1568, 8], [4110, 1558, 4], [4109, 1549, 1]] },
  { kind: "grat", w: 3, pts: [[4095, 1653, 9], [4104, 1658, 6], [4109, 1666, 1]] },
  { kind: "grat", w: 3, pts: [[4099, 1629, 11], [4109, 1632, 7], [4117, 1639, 1]] },
  { kind: "grat", w: 3, pts: [[4104, 1604, 12], [4113, 1603, 7], [4121, 1608, 1]] },
  { kind: "grat", w: 3, pts: [[4108, 1579, 9], [4116, 1577, 5], [4122, 1580, 1]] },
  { kind: "grat", w: 3, pts: [[4071, 1598, 7], [4085, 1594, 6], [4103, 1591, 9]] },                                   // Querriegel, teilt das Hochtal
  { kind: "tal", w: 3, pts: [[4080, 1608, 5], [4080, 1624, 8], [4077, 1642, 9], [4075, 1660, 8], [4074, 1680, 6]] },
  { kind: "tal", w: 2, pts: [[4087, 1586, 4], [4090, 1574, 6], [4092, 1560, 5]] },
  { kind: "tal", w: 1.6, pts: [[4094, 1617, 6], [4104, 1616, 9], [4116, 1620, 5]] },                                  // Schlucht hinab zu den Sümpfen
  { kind: "grat", w: 4, pts: [[3985, 1688, 1], [3989, 1678, 6], [3992, 1668, 9]] },                                   // westlich des Flusses, niedriger und runder
  { kind: "grat", w: 6, pts: [[3992, 1668, 9], [3997, 1656, 11], [3997, 1643, 9], [4003, 1631, 13]] },
  { kind: "grat", w: 5, pts: [[4003, 1631, 13], [4010, 1619, 10], [4016, 1608, 12], [4020, 1597, 6]] },
  { kind: "grat", w: 3, pts: [[4020, 1597, 6], [4026, 1588, 3], [4030, 1581, 1]] },
  { kind: "grat", w: 4, pts: [[3997, 1643, 7], [3986, 1638, 7], [3978, 1642, 3], [3972, 1648, 1]] },
  { kind: "grat", w: 4, pts: [[4003, 1631, 8], [3994, 1622, 7], [3988, 1612, 2]] },
  { kind: "grat", w: 3, pts: [[4016, 1608, 7], [4007, 1602, 4], [4002, 1595, 1]] },
  { kind: "grat", w: 3, pts: [[3997, 1656, 6], [3987, 1660, 4], [3980, 1667, 1]] },
  { kind: "spitze", at: [4004, 1653], r: 11, h: 10, e: 0.95 },   // Amon Hen
  { kind: "spitze", at: [4056, 1655], r: 9, h: 4, e: 1.1 },      // Schulter hinter Amon Lhaw, der Hügel selbst steht in solid_amonlhaw.js
  { kind: "grund", h: 0, saum: 4, rand: [[3047, 1084], [3059, 1084], [3059, 1094], [3047, 1094]] }, // Maggots Hof
  { kind: "grund", h: 0, saum: 4, rand: [[3029, 1103], [3043, 1103], [3043, 1116], [3029, 1116]] }, // Langgrund
  { kind: "grund", h: 0, saum: 3, rand: [[2940, 1021], [2954, 1021], [2954, 1032], [2940, 1032]] }, // Nadelhohl
  { kind: "grund", h: 0, saum: 5, rand: [[3726, 1703], [3744, 1703], [3744, 1717], [3726, 1717]] }, // Aldburg
  { kind: "grund", h: 0, saum: 4, rand: [[3541, 1609], [3555, 1609], [3555, 1623], [3541, 1623]] }, // Grimslade
  { kind: "grund", h: 0, saum: 4, rand: [[4087.5, 1901.5], [4097.5, 1901.5], [4097.5, 1911], [4087.5, 1911]] }, // Hof auf dem Pelennor
  { kind: "grund", h: 0, saum: 5, rand: [[3938, 1486], [3949, 1486], [3949, 1497], [3938, 1497]] }, // Eorls Hügel
  { kind: "grund", h: 1.8, saum: 5, rand: [[4047, 1652], [4052, 1642], [4061, 1641], [4063, 1650], [4060, 1656], [4049, 1656]] }, // sanfter Hang dahinter
  { kind: "grund", h: 0.5, saum: 2, rand: [[4044.5, 1641.5], [4050.5, 1641], [4052, 1645], [4051.5, 1652], [4044.5, 1652]] }, // flaches Ufer davor

  // Düsterwald: ein langer Rücken, im Osten höher, nach Süden und Norden kurze Rippen. Alt und rund, die Bäche haben breite Mulden
  { kind: "art", at: [4215, 1035], r: [130, 60], steil: 0.85, dicht: 0.75, rau: 1, tal: 1.25 },
  { kind: "grat", w: 5, pts: [[4096, 1046, 1], [4110, 1040, 5], [4128, 1036, 8]] },
  { kind: "grat", w: 9, pts: [[4128, 1036, 8], [4152, 1032, 13], [4176, 1037, 9], [4203, 1030, 14], [4228, 1032, 8]] },
  { kind: "grat", w: 10, pts: [[4228, 1032, 8], [4252, 1026, 12], [4277, 1028, 16], [4296, 1036, 20], [4313, 1047, 11]] },
  { kind: "grat", w: 5, pts: [[4313, 1047, 11], [4326, 1053, 6], [4338, 1062, 1]] },
  { kind: "grat", w: 5, pts: [[4152, 1032, 10], [4145, 1046, 7], [4149, 1058, 3], [4145, 1068, 1]] },
  { kind: "grat", w: 5, pts: [[4203, 1030, 9], [4224, 1046, 7], [4221, 1062, 1]] },
  { kind: "grat", w: 4, pts: [[4176, 1037, 7], [4186, 1023, 4], [4183, 1010, 1]] },
  { kind: "grat", w: 5, pts: [[4252, 1026, 8], [4241, 1013, 5], [4244, 1001, 1]] },
  { kind: "grat", w: 5, pts: [[4277, 1028, 12], [4284, 1012, 8], [4279, 998, 1]] },
  { kind: "grat", w: 6, pts: [[4296, 1036, 13], [4289, 1054, 10], [4279, 1070, 2]] },
  { kind: "grat", w: 4, pts: [[4313, 1047, 7], [4322, 1064, 5], [4319, 1079, 1]] },
  { kind: "kar", at: [4262, 1040], r: 7, h: 5 },

  // Eriador: alte Höhen, kaum mehr als große Hügel
  { kind: "frei", at: [3248, 843], r: [26, 28] },    // nur Flecken im Höhenmodell, kein Berg darunter
  { kind: "art", at: [3185, 895], r: [75, 48], steil: 0.75, dicht: 1.05, rau: 1.3, tal: 1.3 },  // Nordhöhen: breit, von Mulden zerteilt
  { kind: "grat", w: 5, pts: [[3132, 925, 1], [3145, 914, 6], [3160, 911, 5]] },
  { kind: "grat", w: 7, pts: [[3160, 911, 5], [3172, 899, 8], [3188, 898, 5], [3199, 886, 7]] },
  { kind: "grat", w: 4, pts: [[3199, 886, 7], [3212, 884, 4], [3222, 876, 1]] },
  { kind: "grat", w: 4, pts: [[3172, 899, 6], [3166, 887, 4], [3170, 876, 1]] },
  { kind: "grat", w: 4, pts: [[3188, 898, 5], [3198, 907, 4], [3209, 908, 1]] },
  { kind: "art", at: [2950, 850], r: [60, 70], steil: 0.6, dicht: 0.9, rau: 1, tal: 1.4 },      // Höhen von Evendim: weiche Rücken über dem See
  { kind: "grat", w: 5, pts: [[2958, 806, 1], [2949, 817, 6], [2941, 831, 8], [2943, 845, 5]] },
  { kind: "grat", w: 6, pts: [[2943, 845, 5], [2932, 857, 9], [2923, 871, 6], [2911, 881, 2]] },
  { kind: "grat", w: 4, pts: [[2941, 831, 6], [2928, 829, 4], [2918, 835, 1]] },
  { kind: "grat", w: 4, pts: [[2996, 792, 1], [3009, 787, 6], [3022, 790, 3], [3031, 797, 1]] },
  { kind: "frei", at: [3344, 1023], r: [17, 13] },   // Ringwall vor der Wetterspitze, sah aus wie ein Krater

  // Berge am Meer von Rhûn: Hauptkamm am Ufer, davor niedrige Vorberge nach Westen
  { kind: "grat", w: 9, pts: [[4712, 1312, 3], [4727, 1345, 7], [4743, 1380, 6], [4752, 1412, 9], [4777, 1450, 8], [4789, 1482, 11], [4776, 1520, 7], [4757, 1552, 0]] },
  { kind: "grat", w: 6, pts: [[4743, 1380, 5], [4718, 1392, 5], [4694, 1410, 3], [4668, 1420, 0]] },
  { kind: "grat", w: 6, pts: [[4777, 1450, 6], [4752, 1462, 5], [4730, 1482, 3], [4712, 1486, 0]] },
  { kind: "grat", w: 5, pts: [[4727, 1345, 5], [4700, 1348, 4], [4676, 1362, 2], [4650, 1360, 0]] },
  { kind: "tal", w: 5, pts: [[4742, 1430, 5], [4722, 1440, 5], [4698, 1452, 3]] },
  { kind: "tal", w: 5, pts: [[4722, 1368, 4], [4702, 1376, 4], [4678, 1390, 2]] },
  { kind: "grat", w: 5, pts: [[4966, 1234, 1], [4980, 1225, 5], [4994, 1220, 6], [5008, 1209, 2]] },
  { kind: "frei", at: [5056, 1412], r: [42, 20] },   // östlich des Meeres nur Flecken im Höhenmodell
  { kind: "frei", at: [5033, 1356], r: [24, 22] },
  { kind: "frei", at: [5142, 1430], r: [30, 70] },
  { kind: "grat", w: 7, pts: [[4944, 1452, 2], [4940, 1480, 6], [4930, 1515, 5], [4918, 1548, 6], [4912, 1575, 0]] },

  // Pässe: Wege der Steppenvölker durch die Orocarni, der Weg nach Khand, der Sattel im Süden
  { kind: "tal", w: 9, pts: [[5520, 1030, 4], [5555, 1012, 13], [5600, 990, 15], [5650, 965, 8]] },
  { kind: "tal", w: 9, pts: [[6085, 1330, 4], [6120, 1300, 14], [6150, 1268, 15], [6195, 1235, 6]] },
  { kind: "tal", w: 10, pts: [[6340, 1625, 4], [6400, 1612, 13], [6440, 1590, 15], [6500, 1562, 7]] },
  { kind: "tal", w: 9, pts: [[6330, 2180, 4], [6385, 2198, 14], [6430, 2190, 14], [6490, 2215, 5]] },
  { kind: "tal", w: 9, pts: [[5290, 2470, 4], [5345, 2462, 13], [5390, 2450, 13], [5450, 2470, 5]] },
  { kind: "tal", w: 9, pts: [[5335, 3950, 3], [5345, 4010, 12], [5352, 4060, 13], [5340, 4130, 5]] },
  { kind: "tal", w: 6, pts: [[262, 2588, 2], [290, 2580, 7], [322, 2572, 11], [344, 2560, 8], [362, 2556, 4], [380, 2546, 1]] },   // Pass des Lichts am Westrand
  // Hohe Gipfel, die aus ihren Ketten ragen
  { kind: "spitze", at: [5790, 1112], r: 40, h: 21, e: 1.4 },
  { kind: "spitze", at: [6386, 1546], r: 36, h: 19, e: 1.2 },
  { kind: "spitze", at: [6503, 2106], r: 42, h: 20, e: 1.5 },
  { kind: "spitze", at: [5442, 2352], r: 34, h: 18, e: 1.2 },
  { kind: "spitze", at: [5130, 4054], r: 44, h: 21, e: 1.15 },
  { kind: "spitze", at: [124, 4150], r: 50, h: 25, e: 1.45 },  // höchster Berg am Westrand
  { kind: "kar", at: [5825, 1135], r: 12, h: 7 },
  { kind: "kar", at: [6478, 2070], r: 11, h: 7 },
  { kind: "kar", at: [5095, 4085], r: 13, h: 8 },
  // Hügel in Eriador sind keine Gebirge
  { kind: "frei", at: [3152, 1072], r: [48, 32] },    // Hügelgräberhöhen
  { kind: "frei", at: [3262, 1100], r: [62, 34] },    // Südhöhen
  // Die fernen Ketten: ein durchgehender Kamm mit Scharten, davon Seitengrate
  // Orocarni, Norden
  { kind: "grat", w: 9, pts: [[5126, 451, 8.4], [5155, 439, 6.6], [5185, 429, 2.6], [5216, 425, 0.0]] },
  { kind: "grat", w: 6, pts: [[5143, 501, 9.3], [5160, 516, 6.1], [5180, 527, 4.4], [5202, 532, 2.9], [5224, 535, 0.0]] },
  { kind: "grat", w: 16, pts: [[5060, 365, 5.9], [5112, 406, 5.4], [5126, 451, 10.5], [5143, 501, 11.6], [5162, 556, 6.9]] },
  { kind: "grat", w: 9, pts: [[5162, 556, 5.5], [5144, 578, 3.2], [5123, 597, 0.0]] },
  { kind: "grat", w: 10, pts: [[5201, 620, 6.6], [5224, 614, 4.1], [5248, 614, 0.0]] },
  { kind: "grat", w: 9, pts: [[5256, 612, 7.0], [5270, 633, 3.7], [5285, 653, 0.0]] },
  { kind: "grat", w: 6, pts: [[5347, 645, 3.8], [5343, 665, 2.6], [5344, 685, 1.4], [5349, 704, 0.0]] },
  { kind: "grat", w: 16, pts: [[5162, 556, 6.9], [5201, 620, 8.2], [5256, 612, 8.8], [5303, 628, 5.4], [5347, 645, 4.8], [5405, 655, 9.3]] },
  { kind: "grat", w: 9, pts: [[5405, 655, 7.4], [5427, 639, 6.1], [5450, 624, 3.0], [5476, 617, 0.0]] },
  { kind: "grat", w: 9, pts: [[5472, 735, 6.7], [5491, 737, 6.1], [5509, 745, 4.7], [5528, 750, 1.8], [5545, 760, 0.0]] },
  { kind: "grat", w: 7, pts: [[5500, 779, 6.6], [5492, 791, 5.3], [5484, 803, 4.6], [5478, 816, 1.9], [5472, 829, 0.0]] },
  { kind: "grat", w: 7, pts: [[5534, 823, 6.2], [5518, 850, 2.7], [5509, 880, 0.0]] },
  { kind: "grat", w: 11, pts: [[5405, 655, 9.3], [5443, 681, 11.0], [5472, 735, 8.3], [5500, 779, 8.2], [5534, 823, 7.8], [5539, 875, 6.0]] },
  { kind: "grat", w: 9, pts: [[5539, 875, 4.8], [5523, 884, 3.8], [5510, 896, 2.9], [5496, 908, 1.8], [5482, 920, 0.0]] },
  { kind: "grat", w: 7, pts: [[5562, 923, 3.4], [5552, 941, 2.2], [5538, 956, 2.0], [5523, 969, 0.0]] },
  { kind: "grat", w: 7, pts: [[5568, 983, 5.8], [5571, 1009, 2.6], [5577, 1035, 0.0]] },
  { kind: "grat", w: 9, pts: [[5666, 1046, 7.3], [5660, 1063, 6.1], [5655, 1080, 3.2], [5648, 1096, 0.0]] },
  { kind: "grat", w: 11, pts: [[5539, 875, 6.0], [5562, 923, 4.2], [5568, 983, 7.2], [5629, 1003, 8.8], [5666, 1046, 9.1], [5724, 1073, 9.4]] },
  { kind: "grat", w: 8, pts: [[5762, 1112, 7.1], [5771, 1140, 4.0], [5784, 1166, 3.0], [5803, 1188, 0.0]] },
  { kind: "grat", w: 7, pts: [[5810, 1123, 5.4], [5810, 1149, 3.1], [5815, 1175, 2.1], [5822, 1200, 0.0]] },
  { kind: "grat", w: 10, pts: [[5919, 1155, 6.5], [5917, 1167, 6.3], [5913, 1179, 4.4], [5906, 1189, 2.6], [5897, 1198, 0.0]] },
  { kind: "grat", w: 16, pts: [[5724, 1073, 9.4], [5762, 1112, 8.8], [5810, 1123, 6.7], [5858, 1150, 4.0], [5919, 1155, 8.2], [5966, 1183, 9.5]] },
  { kind: "grat", w: 10, pts: [[5966, 1183, 7.6], [5984, 1171, 7.7], [6004, 1165, 5.2], [6024, 1159, 2.3], [6044, 1153, 0.0]] },
  { kind: "grat", w: 9, pts: [[6054, 1230, 6.3], [6062, 1270, 3.0], [6061, 1311, 0.0]] },
  { kind: "grat", w: 6, pts: [[6108, 1245, 9.1], [6111, 1276, 3.9], [6123, 1305, 0.0]] },
  { kind: "grat", w: 14, pts: [[5966, 1183, 9.5], [5998, 1222, 8.5], [6054, 1230, 7.9], [6108, 1245, 11.4], [6155, 1278, 6.7]] },
  { kind: "grat", w: 7, pts: [[6155, 1278, 5.4], [6185, 1278, 2.7], [6215, 1277, 0.0]] },
  { kind: "grat", w: 16, pts: [[6155, 1278, 6.7], [6188, 1316, 4.1]] },
  // Orocarni, Mitte und Süden
  { kind: "grat", w: 8, pts: [[6223, 1343, 5.2], [6212, 1360, 4.8], [6205, 1379, 2.1], [6203, 1399, 0.0]] },
  { kind: "grat", w: 5, pts: [[6256, 1389, 8.8], [6243, 1410, 5.4], [6228, 1429, 4.8], [6210, 1445, 2.9], [6196, 1465, 0.0]] },
  { kind: "grat", w: 10, pts: [[6288, 1423, 12.3], [6276, 1444, 8.3], [6264, 1466, 4.0], [6260, 1490, 0.0]] },
  { kind: "grat", w: 18, pts: [[6187, 1313, 8.1], [6223, 1343, 6.4], [6256, 1389, 11.1], [6288, 1423, 15.4], [6325, 1467, 8.9], [6341, 1514, 9.1], [6389, 1545, 11.2]] },
  { kind: "grat", w: 11, pts: [[6431, 1580, 6.3], [6420, 1599, 3.5], [6413, 1620, 2.4], [6413, 1642, 0.0]] },
  { kind: "grat", w: 9, pts: [[6468, 1628, 4.8], [6444, 1655, 3.2], [6429, 1688, 2.2], [6425, 1724, 0.0]] },
  { kind: "grat", w: 15, pts: [[6389, 1545, 11.2], [6431, 1580, 7.9], [6468, 1628, 6.0], [6486, 1671, 9.8], [6504, 1726, 16.2], [6524, 1768, 10.8]] },
  { kind: "grat", w: 7, pts: [[6524, 1768, 8.6], [6571, 1756, 5.5], [6620, 1757, 0.0]] },
  { kind: "grat", w: 11, pts: [[6525, 1805, 6.8], [6535, 1821, 4.4], [6540, 1839, 2.6], [6541, 1857, 0.0]] },
  { kind: "grat", w: 10, pts: [[6509, 1899, 6.3], [6477, 1911, 4.4], [6445, 1922, 0.0]] },
  { kind: "grat", w: 15, pts: [[6524, 1768, 10.8], [6525, 1805, 8.6], [6512, 1850, 10.1], [6509, 1899, 7.9], [6505, 1960, 5.4], [6507, 2015, 9.0]] },
  { kind: "grat", w: 10, pts: [[6507, 2015, 7.2], [6478, 2052, 4.5], [6457, 2094, 0.0]] },
  { kind: "grat", w: 11, pts: [[6511, 2072, 10.8], [6547, 2089, 7.4], [6575, 2116, 5.0], [6597, 2148, 0.0]] },
  { kind: "grat", w: 10, pts: [[6415, 2204, 9.6], [6398, 2198, 8.1], [6383, 2187, 5.9], [6367, 2178, 3.6], [6352, 2167, 0.0]] },
  { kind: "grat", w: 16, pts: [[6507, 2015, 9.0], [6511, 2072, 13.5], [6494, 2116, 10.5], [6483, 2174, 10.4], [6415, 2204, 12.0], [6381, 2243, 9.2]] },
  { kind: "grat", w: 7, pts: [[6387, 2304, 4.0], [6364, 2317, 3.4], [6341, 2330, 2.8], [6324, 2350, 1.4], [6314, 2374, 0.0]] },
  { kind: "grat", w: 8, pts: [[6364, 2355, 7.3], [6376, 2370, 6.5], [6390, 2383, 4.4], [6399, 2400, 2.1], [6411, 2415, 0.0]] },
  { kind: "grat", w: 9, pts: [[6311, 2380, 10.6], [6292, 2375, 9.3], [6273, 2371, 3.7], [6254, 2371, 0.0]] },
  { kind: "grat", w: 16, pts: [[6381, 2243, 9.2], [6387, 2304, 5.0], [6364, 2355, 9.1], [6311, 2380, 13.3], [6276, 2424, 12.0]] },
  // Khand
  { kind: "grat", w: 9, pts: [[5326, 2177, 3.0], [5354, 2157, 2.3], [5386, 2145, 0.0]] },
  { kind: "grat", w: 7, pts: [[5402, 2223, 6.2], [5427, 2220, 4.3], [5452, 2215, 0.0]] },
  { kind: "grat", w: 12, pts: [[5225, 2101, 8.7], [5281, 2125, 3.7], [5326, 2177, 3.7], [5372, 2183, 7.8], [5402, 2223, 7.7], [5434, 2274, 6.1]] },
  { kind: "grat", w: 8, pts: [[5439, 2337, 7.8], [5425, 2336, 8.0], [5411, 2335, 4.2], [5397, 2334, 2.1], [5383, 2331, 0.0]] },
  { kind: "grat", w: 12, pts: [[5434, 2274, 6.1], [5439, 2337, 9.7], [5419, 2391, 8.4], [5383, 2434, 4.7], [5361, 2483, 3.4], [5352, 2566, 6.5]] },
  { kind: "grat", w: 5, pts: [[5352, 2566, 5.2], [5378, 2580, 3.2], [5407, 2587, 0.0]] },
  { kind: "grat", w: 7, pts: [[5381, 2609, 6.0], [5403, 2601, 3.6], [5427, 2599, 2.6], [5450, 2604, 0.0]] },
  { kind: "grat", w: 9, pts: [[5415, 2670, 5.8], [5437, 2667, 4.7], [5457, 2658, 3.8], [5477, 2649, 1.7], [5494, 2634, 0.0]] },
  { kind: "grat", w: 12, pts: [[5352, 2566, 6.5], [5381, 2609, 7.5], [5415, 2670, 7.2], [5467, 2708, 9.8], [5535, 2742, 8.1]] },
  { kind: "grat", w: 9, pts: [[5535, 2742, 6.4], [5550, 2718, 4.6], [5559, 2691, 0.0]] },
  { kind: "grat", w: 6, pts: [[5585, 2764, 4.0], [5584, 2779, 4.3], [5586, 2793, 2.3], [5586, 2808, 1.4], [5587, 2823, 0.0]] },
  { kind: "grat", w: 6, pts: [[5645, 2778, 2.8], [5658, 2812, 1.5], [5679, 2842, 0.0]] },
  { kind: "grat", w: 8, pts: [[5766, 2786, 6.3], [5775, 2755, 3.3], [5783, 2724, 0.0]] },
  { kind: "grat", w: 10, pts: [[5535, 2742, 8.1], [5585, 2764, 5.0], [5645, 2778, 3.5], [5701, 2794, 6.6], [5766, 2786, 7.8], [5823, 2808, 6.7]] },
  { kind: "grat", w: 8, pts: [[5823, 2808, 5.3], [5833, 2835, 2.8], [5835, 2864, 0.0]] },
  { kind: "grat", w: 6, pts: [[5943, 2805, 6.7], [5946, 2794, 4.3], [5952, 2785, 4.8], [5958, 2776, 2.2], [5961, 2765, 0.0]] },
  { kind: "grat", w: 13, pts: [[5823, 2808, 6.7], [5879, 2807, 8.0], [5943, 2805, 8.4], [5996, 2828, 7.0], [6049, 2848, 3.6]] },
  { kind: "grat", w: 6, pts: [[6049, 2848, 2.9], [6065, 2842, 3.2], [6081, 2839, 1.7], [6096, 2831, 1.3], [6108, 2819, 0.0]] },
  { kind: "grat", w: 15, pts: [[6049, 2848, 3.6], [6098, 2894, 6.6]] },
  // Ferner Osten, südliche Kette
  { kind: "grat", w: 6, pts: [[6146, 2915, 4.6], [6145, 2932, 2.9], [6148, 2949, 2.4], [6151, 2966, 0.0]] },
  { kind: "grat", w: 7, pts: [[6224, 2992, 8.5], [6213, 2998, 7.2], [6203, 3005, 3.7], [6191, 3008, 2.0], [6179, 3007, 0.0]] },
  { kind: "grat", w: 6, pts: [[6223, 3048, 6.4], [6190, 3055, 3.3], [6160, 3071, 0.0]] },
  { kind: "grat", w: 14, pts: [[6095, 2893, 6.7], [6146, 2915, 5.7], [6199, 2946, 6.4], [6224, 2992, 10.6], [6223, 3048, 8.0], [6241, 3092, 4.1], [6246, 3152, 4.7]] },
  { kind: "grat", w: 5, pts: [[6271, 3269, 3.8], [6279, 3260, 2.6], [6287, 3251, 1.6], [6293, 3240, 0.0]] },
  { kind: "grat", w: 5, pts: [[6346, 3302, 5.0], [6349, 3321, 4.0], [6348, 3340, 1.7], [6350, 3359, 0.0]] },
  { kind: "grat", w: 9, pts: [[6246, 3152, 4.7], [6251, 3210, 6.1], [6271, 3269, 4.8], [6346, 3302, 6.3], [6386, 3345, 9.8]] },
  { kind: "grat", w: 5, pts: [[6386, 3345, 7.8], [6383, 3364, 3.4], [6383, 3383, 0.0]] },
  { kind: "grat", w: 6, pts: [[6404, 3391, 6.3], [6423, 3402, 4.1], [6444, 3408, 0.0]] },
  { kind: "grat", w: 5, pts: [[6405, 3447, 3.6], [6388, 3453, 3.1], [6371, 3457, 2.7], [6353, 3457, 1.2], [6336, 3454, 0.0]] },
  { kind: "grat", w: 6, pts: [[6412, 3503, 4.0], [6426, 3520, 3.4], [6445, 3533, 1.5], [6462, 3547, 0.0]] },
  { kind: "grat", w: 14, pts: [[6386, 3345, 9.8], [6404, 3391, 7.8], [6405, 3447, 4.5], [6412, 3503, 5.0], [6419, 3563, 6.9]] },
  // Gelbe Berge
  { kind: "grat", w: 7, pts: [[4464, 4127, 2.9], [4464, 4096, 2.0], [4464, 4065, 1.4], [4466, 4034, 0.0]] },
  { kind: "grat", w: 7, pts: [[4597, 4050, 6.2], [4603, 4020, 5.7], [4602, 3989, 2.9], [4606, 3959, 0.0]] },
  { kind: "grat", w: 12, pts: [[4359, 4181, 7.8], [4409, 4162, 4.5], [4464, 4127, 3.6], [4517, 4109, 9.6], [4561, 4081, 10.7], [4597, 4050, 7.7], [4664, 4038, 7.9]] },
  { kind: "grat", w: 7, pts: [[4664, 4038, 6.3], [4673, 4060, 3.2], [4688, 4079, 0.0]] },
  { kind: "grat", w: 6, pts: [[4720, 4032, 6.7], [4733, 4043, 6.8], [4746, 4054, 3.2], [4759, 4064, 2.3], [4768, 4078, 0.0]] },
  { kind: "grat", w: 9, pts: [[4894, 4074, 5.1], [4912, 4047, 3.8], [4926, 4018, 0.0]] },
  { kind: "grat", w: 13, pts: [[4664, 4038, 7.9], [4720, 4032, 8.3], [4781, 4023, 5.6], [4836, 4057, 3.2], [4894, 4074, 6.3], [4955, 4075, 9.0]] },
  { kind: "grat", w: 6, pts: [[4955, 4075, 7.2], [4960, 4058, 5.3], [4965, 4041, 4.9], [4965, 4023, 2.7], [4964, 4005, 0.0]] },
  { kind: "grat", w: 5, pts: [[5020, 4062, 6.9], [5026, 4048, 5.9], [5036, 4036, 4.0], [5049, 4028, 2.1], [5060, 4018, 0.0]] },
  { kind: "grat", w: 6, pts: [[5137, 4050, 9.1], [5157, 4030, 6.5], [5183, 4017, 2.7], [5203, 3996, 0.0]] },
  { kind: "grat", w: 10, pts: [[4955, 4075, 9.0], [5020, 4062, 8.6], [5079, 4055, 9.5], [5137, 4050, 11.4], [5190, 4079, 5.3], [5255, 4048, 3.1]] },
  { kind: "grat", w: 8, pts: [[5255, 4048, 2.5], [5256, 4030, 1.8], [5251, 4013, 1.1], [5252, 3995, 0.0]] },
  { kind: "grat", w: 8, pts: [[5313, 4039, 5.5], [5329, 4015, 2.8], [5350, 3994, 0.0]] },
  { kind: "grat", w: 13, pts: [[5255, 4048, 3.1], [5313, 4039, 6.9], [5374, 4045, 8.6], [5425, 4049, 6.8], [5492, 4024, 7.7], [5558, 4040, 11.7]] },
  { kind: "grat", w: 6, pts: [[5558, 4040, 9.3], [5579, 4028, 7.5], [5599, 4013, 3.8], [5618, 3998, 3.5], [5637, 3982, 0.0]] },
  { kind: "grat", w: 6, pts: [[5736, 4188, 5.9], [5755, 4177, 5.1], [5773, 4165, 2.5], [5793, 4158, 0.0]] },
  { kind: "grat", w: 15, pts: [[5558, 4040, 11.7], [5606, 4057, 7.2], [5653, 4112, 3.4], [5709, 4129, 5.6], [5736, 4188, 7.4], [5795, 4221, 6.0]] },
  { kind: "grat", w: 6, pts: [[5843, 4256, 6.2], [5843, 4279, 6.1], [5838, 4302, 3.7], [5826, 4322, 2.1], [5820, 4344, 0.0]] },
  { kind: "grat", w: 6, pts: [[5903, 4270, 8.9], [5910, 4288, 8.4], [5923, 4303, 6.1], [5938, 4315, 2.4], [5952, 4329, 0.0]] },
  { kind: "grat", w: 13, pts: [[5795, 4221, 6.0], [5843, 4256, 7.8], [5903, 4270, 11.1], [5949, 4310, 7.3], [5984, 4360, 3.8]] },
  { kind: "grat", w: 12, pts: [[5984, 4360, 3.8], [6010, 4419, 5.3], [6046, 4462, 8.1]] },
  // Graue Berge des Südens
  { kind: "grat", w: 14, pts: [[4392, 4140, 4.0], [4376, 4202, 5.8], [4321, 4247, 5.5], [4351, 4324, 5.1], [4311, 4394, 8.9]] },
  { kind: "grat", w: 7, pts: [[4216, 4479, 3.5], [4217, 4487, 2.5]] },
  { kind: "grat", w: 14, pts: [[4311, 4394, 8.9], [4260, 4437, 9.2], [4216, 4479, 4.4], [4148, 4490, 3.7], [4111, 4531, 5.4], [4054, 4550, 5.4]] },
  { kind: "grat", w: 8, pts: [[4054, 4550, 4.3], [4062, 4557, 3.6], [4070, 4564, 3.2], [4078, 4571, 1.8], [4088, 4575, 0.0]] },
  { kind: "grat", w: 6, pts: [[3942, 4766, 4.0], [3935, 4759, 3.8], [3927, 4753, 3.0], [3919, 4747, 1.7], [3913, 4740, 0.0]] },
  { kind: "grat", w: 11, pts: [[4054, 4550, 5.4], [4025, 4596, 4.4], [3998, 4656, 8.5], [3974, 4708, 7.9], [3942, 4766, 4.9], [3881, 4794, 4.6], [3846, 4836, 5.9]] },
  { kind: "grat", w: 7, pts: [[3846, 4836, 4.8], [3831, 4833, 3.1], [3816, 4831, 2.5], [3801, 4834, 0.0]] },
  { kind: "grat", w: 5, pts: [[3710, 4945, 4.8], [3708, 4960, 2.4], [3705, 4975, 0.0]] },
  { kind: "grat", w: 12, pts: [[3846, 4836, 5.9], [3799, 4877, 5.0], [3759, 4922, 4.0], [3710, 4945, 6.0], [3648, 4979, 8.3]] },
  { kind: "grat", w: 5, pts: [[3519, 5102, 5.1], [3507, 5091, 3.5], [3493, 5082, 2.5], [3481, 5071, 2.1], [3468, 5061, 0.0]] },
  { kind: "grat", w: 7, pts: [[3467, 5113, 4.1], [3464, 5124, 2.9], [3459, 5134, 2.4], [3457, 5145, 1.3], [3455, 5156, 0.0]] },
  { kind: "grat", w: 14, pts: [[3648, 4979, 8.3], [3617, 5040, 7.0], [3568, 5069, 5.1], [3519, 5102, 6.4], [3467, 5113, 5.1], [3410, 5139, 3.6]] },
  { kind: "grat", w: 6, pts: [[3410, 5139, 2.9], [3408, 5149, 2.1], [3407, 5159, 1.6], [3407, 5169, 0.0]] },
  { kind: "grat", w: 6, pts: [[3351, 5149, 5.5], [3336, 5177, 3.7], [3324, 5207, 0.0]] },
  { kind: "grat", w: 6, pts: [[3184, 5231, 3.9], [3177, 5220, 3.2], [3171, 5208, 1.8], [3169, 5195, 0.0]] },
  { kind: "grat", w: 6, pts: [[3128, 5249, 5.3], [3127, 5266, 4.2], [3129, 5283, 2.0], [3128, 5300, 0.0]] },
  { kind: "grat", w: 9, pts: [[3410, 5139, 3.6], [3351, 5149, 6.9], [3296, 5174, 8.9], [3241, 5205, 5.9], [3184, 5231, 4.9], [3128, 5249, 6.6], [3081, 5278, 5.2]] },
  { kind: "grat", w: 8, pts: [[3081, 5278, 5.2], [3036, 5311, 3.3], [2992, 5355, 5.3], [2938, 5383, 6.9], [2894, 5417, 7.1]] },
  // Kette hinter Rhûn
  { kind: "grat", w: 6, pts: [[6887, 2273, 2.7], [6894, 2243, 1.6], [6897, 2212, 0.0]] },
  { kind: "grat", w: 7, pts: [[6970, 2264, 3.0], [6975, 2256, 3.3], [6978, 2247, 2.4], [6979, 2238, 1.4], [6978, 2229, 0.0]] },
  { kind: "grat", w: 7, pts: [[6990, 2317, 6.1], [7002, 2322, 4.8], [7014, 2326, 2.8], [7026, 2327, 0.0]] },
  { kind: "grat", w: 6, pts: [[6980, 2389, 5.7], [6974, 2397, 5.2], [6967, 2404, 2.4], [6960, 2412, 0.0]] },
  { kind: "grat", w: 5, pts: [[7041, 2438, 5.1], [7053, 2426, 3.1], [7067, 2416, 0.0]] },
  { kind: "grat", w: 11, pts: [[6838, 2249, 5.7], [6887, 2273, 3.4], [6970, 2264, 3.7], [6990, 2317, 7.6], [6980, 2389, 7.2], [7041, 2438, 6.4], [7118, 2440, 6.9]] },
  { kind: "grat", w: 6, pts: [[7118, 2440, 5.5], [7116, 2453, 4.2], [7115, 2466, 3.4], [7112, 2479, 1.5], [7111, 2492, 0.0]] },
  { kind: "grat", w: 8, pts: [[7118, 2440, 6.9], [7166, 2463, 6.9], [7198, 2491, 3.9], [7205, 2535, 3.4], [7214, 2607, 6.6], [7190, 2659, 5.5], [7186, 2725, 5.9]] },
  { kind: "grat", w: 5, pts: [[7186, 2725, 4.7], [7160, 2731, 3.0], [7136, 2743, 0.0]] },
  { kind: "grat", w: 5, pts: [[7180, 2923, 3.8], [7199, 2950, 2.6], [7215, 2978, 0.0]] },
  { kind: "grat", w: 10, pts: [[7186, 2725, 5.9], [7158, 2779, 8.3], [7192, 2856, 7.1], [7180, 2923, 4.8], [7144, 2971, 3.6]] },
  { kind: "grat", w: 6, pts: [[7144, 2971, 2.8], [7149, 2978, 2.8], [7153, 2986, 1.9], [7156, 2994, 1.3], [7158, 3002, 0.0]] },
  { kind: "grat", w: 6, pts: [[7116, 3035, 5.0], [7126, 3043, 4.2], [7133, 3054, 2.0], [7141, 3065, 0.0]] },
  { kind: "grat", w: 10, pts: [[7144, 2971, 3.6], [7116, 3035, 6.3], [7058, 3078, 6.6], [7006, 3115, 4.8]] },
  // Pelóri am Westrand
  { kind: "grat", w: 7, pts: [[57, 1948, 4.5], [83, 1946, 2.2], [109, 1946, 0.0]] },
  { kind: "grat", w: 14, pts: [[25, 1898, 4.8], [57, 1948, 5.6], [78, 2022, 11.5], [127, 2068, 10.6], [173, 2106, 8.1]] },
  { kind: "grat", w: 7, pts: [[210, 2153, 6.5], [191, 2171, 4.0], [176, 2192, 0.0]] },
  { kind: "grat", w: 8, pts: [[243, 2210, 7.6], [252, 2214, 7.6], [260, 2219, 4.1], [268, 2224, 2.3], [277, 2226, 0.0]] },
  { kind: "grat", w: 7, pts: [[293, 2289, 4.1], [310, 2296, 2.9], [328, 2301, 0.0]] },
  { kind: "grat", w: 9, pts: [[173, 2106, 8.1], [210, 2153, 8.1], [243, 2210, 9.5], [277, 2253, 4.9], [293, 2289, 5.1], [286, 2339, 9.2]] },
  { kind: "grat", w: 7, pts: [[286, 2339, 7.4], [276, 2351, 4.0], [264, 2361, 0.0]] },
  { kind: "grat", w: 6, pts: [[311, 2530, 8.3], [321, 2528, 5.5], [331, 2524, 2.5], [341, 2521, 0.0]] },
  { kind: "grat", w: 6, pts: [[329, 2659, 4.3], [317, 2658, 3.8], [305, 2660, 2.6], [293, 2660, 1.7], [281, 2658, 0.0]] },
  { kind: "grat", w: 14, pts: [[286, 2339, 9.2], [284, 2401, 10.1], [311, 2471, 8.4], [311, 2530, 10.4], [331, 2604, 8.4], [329, 2659, 5.3], [275, 2732, 4.7]] },
  { kind: "grat", w: 8, pts: [[275, 2732, 3.7], [282, 2739, 3.1], [289, 2746, 2.1], [297, 2752, 0.0]] },
  { kind: "grat", w: 6, pts: [[309, 2795, 6.4], [293, 2807, 4.3], [281, 2823, 0.0]] },
  { kind: "grat", w: 11, pts: [[275, 2732, 4.7], [309, 2795, 8.1], [297, 2859, 11.2], [295, 2920, 8.4], [293, 2938, 0]] },
  { kind: "grat", w: 14, pts: [[282, 3058, 12.5], [326, 3111, 5.8]] },
  { kind: "grat", w: 7, pts: [[317, 3178, 3.6], [308, 3181, 3.0], [299, 3184, 2.3], [291, 3188, 1.3], [284, 3194, 0.0]] },
  { kind: "grat", w: 5, pts: [[316, 3308, 7.2], [325, 3314, 5.0], [332, 3322, 2.9], [341, 3328, 0.0]] },
  { kind: "grat", w: 9, pts: [[326, 3111, 5.8], [317, 3178, 4.5], [314, 3246, 7.6], [316, 3308, 9.0], [316, 3369, 8.5], [336, 3441, 10.0]] },
  { kind: "grat", w: 8, pts: [[313, 3566, 5.2], [305, 3570, 3.3], [296, 3572, 3.6], [288, 3575, 1.5], [280, 3579, 0.0]] },
  { kind: "grat", w: 6, pts: [[359, 3656, 3.8], [345, 3660, 3.2], [330, 3660, 1.8], [315, 3661, 0.0]] },
  { kind: "grat", w: 7, pts: [[293, 3701, 6.0], [297, 3707, 6.3], [302, 3713, 3.1], [307, 3719, 1.9], [313, 3724, 0.0]] },
  { kind: "grat", w: 9, pts: [[336, 3441, 10.0], [308, 3500, 13.5], [313, 3566, 6.5], [359, 3656, 4.8], [293, 3701, 7.5], [253, 3741, 8.0]] },
  { kind: "grat", w: 7, pts: [[253, 3741, 6.4], [246, 3733, 4.3], [241, 3723, 3.0], [236, 3713, 1.9], [233, 3702, 0.0]] },
  { kind: "grat", w: 6, pts: [[184, 3774, 6.0], [177, 3777, 4.1], [169, 3777, 2.7], [161, 3776, 1.7], [153, 3775, 0.0]] },
  { kind: "grat", w: 6, pts: [[222, 3866, 8.1], [212, 3872, 7.9], [201, 3876, 5.1], [191, 3881, 2.6], [182, 3888, 0.0]] },
  { kind: "grat", w: 5, pts: [[192, 3918, 8.8], [176, 3923, 7.4], [161, 3930, 4.1], [145, 3937, 0.0]] },
  { kind: "grat", w: 14, pts: [[253, 3741, 8.0], [184, 3774, 7.5], [222, 3866, 10.1], [192, 3918, 11.0], [177, 3984, 9.1]] },
  { kind: "grat", w: 7, pts: [[177, 3984, 7.2], [162, 3976, 5.1], [148, 3965, 0.0]] },
  { kind: "grat", w: 7, pts: [[130, 4086, 5.5], [116, 4088, 4.2], [102, 4086, 2.7], [89, 4080, 1.9], [77, 4072, 0.0]] },
  { kind: "grat", w: 6, pts: [[144, 4182, 5.3], [129, 4185, 3.2], [115, 4190, 0.0]] },
  { kind: "grat", w: 14, pts: [[177, 3984, 9.1], [131, 4037, 4.9], [130, 4086, 6.9], [131, 4134, 7.5], [144, 4182, 6.6], [155, 4249, 8.2]] },
  { kind: "grat", w: 6, pts: [[155, 4249, 6.6], [133, 4256, 4.3], [111, 4265, 0.0]] },
  { kind: "grat", w: 8, pts: [[143, 4454, 5.0], [129, 4464, 3.0], [113, 4472, 0.0]] },
  { kind: "grat", w: 9, pts: [[155, 4249, 8.2], [130, 4320, 12.7], [140, 4387, 9.2], [143, 4454, 6.2], [146, 4513, 7.6]] },
  { kind: "grat", w: 7, pts: [[146, 4513, 6.1], [137, 4519, 3.7], [128, 4525, 2.3], [118, 4530, 0.0]] },
  { kind: "grat", w: 7, pts: [[156, 4713, 6.1], [164, 4718, 4.0], [172, 4723, 2.7], [178, 4730, 1.8], [186, 4734, 0.0]] },
  { kind: "grat", w: 9, pts: [[146, 4513, 7.6], [175, 4580, 8.4], [160, 4649, 6.0], [156, 4713, 7.6], [170, 4777, 10.4]] },
  { kind: "grat", w: 7, pts: [[190, 4901, 5.4], [175, 4904, 4.3], [159, 4904, 2.4], [144, 4908, 0.0]] },
  { kind: "grat", w: 6, pts: [[160, 5036, 5.5], [140, 5050, 2.4], [123, 5067, 0.0]] },
  { kind: "grat", w: 12, pts: [[170, 4777, 10.4], [192, 4846, 8.6], [190, 4901, 6.7], [155, 4963, 7.6], [160, 5036, 6.8], [157, 5096, 4.9]] },
  { kind: "grat", w: 6, pts: [[157, 5096, 3.9], [165, 5108, 3.2], [171, 5121, 2.4], [173, 5135, 1.2], [171, 5149, 0.0]] },
  { kind: "grat", w: 7, pts: [[155, 5160, 6.6], [180, 5155, 3.2], [205, 5153, 0.0]] },
  { kind: "grat", w: 6, pts: [[196, 5283, 9.0], [225, 5287, 4.6], [252, 5298, 0.0]] },
  { kind: "grat", w: 6, pts: [[224, 5356, 6.6], [209, 5373, 4.7], [190, 5385, 0.0]] },
  { kind: "grat", w: 11, pts: [[157, 5096, 4.9], [155, 5160, 8.2], [168, 5227, 11.5], [196, 5283, 11.2], [224, 5356, 8.2], [219, 5423, 7.8]] },
  { kind: "grat", w: 6, pts: [[219, 5423, 6.2], [236, 5429, 5.3], [251, 5438, 2.7], [268, 5443, 0.0]] },
  { kind: "grat", w: 8, pts: [[177, 5542, 3.9], [165, 5545, 2.9], [153, 5550, 1.9], [142, 5557, 1.6], [132, 5565, 0.0]] },
  { kind: "grat", w: 12, pts: [[219, 5423, 7.8], [198, 5485, 7.9], [177, 5542, 4.8], [165, 5606, 5.9]] },
  // Binnengebirge von Harad
  { kind: "grat", w: 5, pts: [[5376, 2869, 1.8], [5405, 2868, 1.3], [5433, 2860, 0.0]] },
  { kind: "grat", w: 6, pts: [[5357, 2958, 3.0], [5351, 2967, 2.3], [5343, 2974, 1.8], [5333, 2978, 1.1], [5322, 2979, 0.0]] },
  { kind: "grat", w: 6, pts: [[5387, 2993, 4.1], [5380, 3009, 3.6], [5376, 3026, 2.1], [5369, 3042, 0.0]] },
  { kind: "grat", w: 10, pts: [[5310, 2851, 5.5], [5376, 2869, 2.3], [5357, 2958, 3.7], [5387, 2993, 5.1], [5404, 3039, 4.7]] },
  { kind: "grat", w: 5, pts: [[5404, 3039, 3.8], [5432, 3046, 1.9], [5458, 3058, 0.0]] },
  { kind: "grat", w: 5, pts: [[5442, 3164, 4.9], [5423, 3164, 4.6], [5404, 3165, 2.5], [5386, 3159, 0.0]] },
  { kind: "grat", w: 5, pts: [[5417, 3226, 4.1], [5443, 3240, 2.3], [5472, 3247, 0.0]] },
  { kind: "grat", w: 7, pts: [[5404, 3039, 4.7], [5424, 3102, 5.2], [5442, 3164, 6.2], [5417, 3226, 5.2], [5386, 3271, 2.5], [5354, 3318, 3.5], [5329, 3362, 5.1]] },
  { kind: "grat", w: 5, pts: [[5251, 3374, 3.0], [5254, 3389, 3.5], [5253, 3404, 2.2], [5251, 3419, 1.1], [5246, 3433, 0.0]] },
  { kind: "grat", w: 5, pts: [[5178, 3445, 5.9], [5162, 3437, 2.8], [5146, 3429, 0.0]] },
  { kind: "grat", w: 11, pts: [[5329, 3362, 5.1], [5251, 3374, 3.8], [5217, 3412, 5.0], [5178, 3445, 7.3], [5130, 3491, 7.7]] },
  // Küste südlich von Umbar
  { kind: "grat", w: 6, pts: [[3810, 3146, 4.4], [3814, 3160, 3.9], [3820, 3173, 2.4], [3823, 3187, 1.8], [3825, 3201, 0.0]] },
  { kind: "grat", w: 9, pts: [[3962, 2995, 2.0], [3925, 3030, 4.9], [3879, 3064, 6.6], [3843, 3110, 5.6], [3810, 3146, 5.5], [3773, 3183, 6.8]] },
  { kind: "grat", w: 5, pts: [[3741, 3217, 3.7], [3746, 3239, 2.0], [3751, 3261, 0.0]] },
  { kind: "grat", w: 10, pts: [[3773, 3183, 6.8], [3741, 3217, 4.6], [3672, 3225, 2.1], [3637, 3266, 4.2], [3620, 3315, 4.8]] },
  { kind: "grat", w: 6, pts: [[3620, 3315, 3.8], [3628, 3320, 3.0], [3634, 3327, 1.8], [3640, 3335, 0.0]] },
  { kind: "grat", w: 5, pts: [[3634, 3372, 3.6], [3644, 3380, 2.8], [3656, 3385, 1.9], [3666, 3393, 1.2], [3677, 3399, 0.0]] },
  { kind: "grat", w: 5, pts: [[3634, 3431, 3.6], [3642, 3430, 3.6], [3650, 3430, 2.7], [3658, 3430, 1.3], [3666, 3431, 0.0]] },
  { kind: "grat", w: 7, pts: [[3747, 3462, 4.4], [3755, 3444, 2.6], [3761, 3426, 0.0]] },
  { kind: "grat", w: 9, pts: [[3620, 3315, 4.8], [3634, 3372, 4.6], [3634, 3431, 4.5], [3695, 3442, 8.1], [3747, 3462, 5.5], [3797, 3458, 2.5], [3843, 3486, 3.3]] },
  // Talschlüsse: Hier kam ein Bach aus glattem Gelände. Ein kleiner Grat schließt die offene Seite, das Wasser kommt aus einer Mulde
  { kind: "grat", w: 4, pts: [[2975, 799, 1.1], [2976, 790, 5.1], [2980, 782, 5.7], [2992, 779, 2.2]] },
  { kind: "grat", w: 4, pts: [[4820, 1504, 1.4], [4813, 1501, 6.5], [4805, 1499, 7.3], [4800, 1492, 2.9]] },
  { kind: "grat", w: 4, pts: [[5332, 2458, 1.9], [5340, 2455, 8.5], [5348, 2454, 9.6], [5353, 2446, 3.8]] },
  { kind: "grat", w: 4, pts: [[7386, 2473, 1.6], [7382, 2467, 7.1], [7377, 2461, 8.0], [7377, 2453, 3.1]] },
  { kind: "grat", w: 4, pts: [[3712, 2593, 1.0], [3705, 2589, 4.7], [3698, 2585, 5.3], [3695, 2577, 2.1]] },
  { kind: "grat", w: 4, pts: [[5714, 2739, 1.9], [5714, 2747, 8.6], [5711, 2756, 9.7], [5700, 2758, 3.8]] },
  { kind: "grat", w: 4, pts: [[367, 2884, 1.1], [362, 2880, 5.1], [356, 2876, 5.8], [353, 2868, 2.3]] },
  { kind: "grat", w: 4, pts: [[7100, 3089, 1.1], [7098, 3096, 5.0], [7097, 3103, 5.6], [7091, 3108, 2.2]] },
  { kind: "grat", w: 4, pts: [[6101, 3211, 1.5], [6108, 3216, 6.6], [6110, 3225, 7.4], [6107, 3235, 2.9]] },
  { kind: "grat", w: 4, pts: [[6122, 3236, 1.3], [6124, 3245, 5.7], [6123, 3255, 6.5], [6113, 3262, 2.5]] },
  { kind: "grat", w: 4, pts: [[3574, 3414, 1.4], [3567, 3422, 6.2], [3559, 3427, 7.0], [3547, 3424, 2.7]] },
  { kind: "grat", w: 4, pts: [[417, 3673, 1.2], [422, 3680, 5.3], [427, 3688, 6.0], [422, 3698, 2.3]] },
  { kind: "grat", w: 4, pts: [[4217, 4322, 1.5], [4210, 4327, 6.7], [4200, 4326, 7.6], [4192, 4320, 3.0]] },
  { kind: "grat", w: 4, pts: [[5472, 4350, 1.9], [5473, 4357, 8.6], [5472, 4364, 9.7], [5477, 4371, 3.8]] },
  { kind: "grat", w: 4, pts: [[6006, 4467, 2.0], [6002, 4459, 9.2], [5999, 4451, 10.4], [6006, 4442, 4.1]] },
  { kind: "grat", w: 4, pts: [[4181, 4530, 1.1], [4175, 4538, 5.1], [4165, 4540, 5.8], [4154, 4535, 2.3]] },
  { kind: "grat", w: 4, pts: [[4984, 4645, 1.1], [4981, 4638, 5.1], [4979, 4630, 5.8], [4972, 4625, 2.3]] },
  { kind: "grat", w: 4, pts: [[5664, 4685, 1.2], [5662, 4693, 5.5], [5660, 4700, 6.2], [5664, 4708, 2.4]] },
  { kind: "grat", w: 4, pts: [[5184, 4737, 1.8], [5177, 4731, 8.3], [5177, 4721, 9.4], [5184, 4712, 3.7]] },
  { kind: "grat", w: 4, pts: [[5251, 4727, 1.0], [5256, 4734, 4.7], [5253, 4743, 5.4], [5245, 4750, 2.1]] },
  { kind: "grat", w: 4, pts: [[4379, 4770, 1.4], [4372, 4774, 6.3], [4362, 4775, 7.1], [4356, 4767, 2.8]] },
  { kind: "grat", w: 4, pts: [[4304, 4760, 1.3], [4312, 4757, 5.8], [4319, 4754, 6.6], [4328, 4756, 2.6]] },
  { kind: "grat", w: 4, pts: [[5101, 4782, 1.4], [5107, 4787, 6.5], [5111, 4792, 7.3], [5120, 4794, 2.9]] },
  { kind: "grat", w: 4, pts: [[3719, 4770, 1.4], [3730, 4779, 6.2], [3723, 4791, 7.1], [3707, 4790, 2.8]] },
  { kind: "grat", w: 4, pts: [[3591, 4837, 2.6], [3583, 4834, 11.6], [3580, 4827, 13.2], [3581, 4817, 5.1]] },
  { kind: "grat", w: 4, pts: [[3648, 4837, 1.2], [3641, 4840, 5.4], [3631, 4841, 6.1], [3627, 4832, 2.4]] },
  { kind: "grat", w: 4, pts: [[4104, 4877, 1.3], [4097, 4879, 5.9], [4090, 4878, 6.6], [4083, 4874, 2.6]] },
  { kind: "grat", w: 4, pts: [[4382, 4927, 1.8], [4375, 4921, 7.9], [4374, 4913, 9.0], [4378, 4904, 3.5]] },
  { kind: "grat", w: 4, pts: [[3791, 4984, 1.4], [3784, 4982, 6.2], [3777, 4978, 7.1], [3777, 4970, 2.8]] },
  { kind: "grat", w: 4, pts: [[3452, 5182, 1.6], [3449, 5175, 7.4], [3447, 5167, 8.4], [3440, 5162, 3.3]] },
  { kind: "grat", w: 4, pts: [[3653, 5181, 1.5], [3661, 5186, 6.8], [3663, 5194, 7.7], [3658, 5204, 3.0]] },
  { kind: "grat", w: 4, pts: [[3125, 5285, 1.6], [3127, 5292, 7.0], [3127, 5300, 7.9], [3119, 5304, 3.1]] },
  { kind: "grat", w: 4, pts: [[2960, 789, 1.2], [2969, 785, 5.4], [2979, 784, 6.1], [2988, 792, 2.4]] },
  { kind: "grat", w: 4, pts: [[3039, 804, 1.5], [3030, 808, 6.9], [3021, 810, 7.8], [3012, 803, 3.1]] },
  { kind: "grat", w: 4, pts: [[2988, 805, 1.4], [2995, 794, 6.2], [3010, 796, 7.0], [3009, 812, 2.7]] },
  { kind: "grat", w: 4, pts: [[3228, 861, 1.1], [3237, 858, 4.8], [3245, 862, 5.5], [3250, 871, 2.1]] },
  { kind: "grat", w: 4, pts: [[3188, 915, 1.7], [3183, 911, 7.9], [3181, 905, 8.9], [3181, 897, 3.5]] },
  { kind: "grat", w: 4, pts: [[3168, 931, 1.6], [3162, 928, 7.2], [3158, 922, 8.2], [3157, 915, 3.2]] },
  { kind: "grat", w: 4, pts: [[3290, 959, 1.4], [3284, 960, 6.3], [3277, 964, 7.1], [3277, 971, 2.8]] },
  { kind: "grat", w: 4, pts: [[3275, 997, 1.3], [3281, 993, 5.8], [3288, 991, 6.6], [3291, 983, 2.6]] },
  { kind: "grat", w: 4, pts: [[3337, 1010, 1.5], [3331, 1015, 7.0], [3323, 1015, 7.9], [3315, 1012, 3.1]] },
  { kind: "grat", w: 4, pts: [[4892, 1233, 1.2], [4897, 1226, 5.2], [4907, 1221, 5.9], [4916, 1228, 2.3]] },
  { kind: "grat", w: 4, pts: [[4828, 1501, 1.8], [4827, 1495, 8.3], [4823, 1488, 9.4], [4815, 1487, 3.7]] },
  { kind: "grat", w: 4, pts: [[4115, 1593, 1.5], [4124, 1591, 6.8], [4134, 1590, 7.7], [4141, 1598, 3.0]] },
  { kind: "grat", w: 4, pts: [[7180, 2392, 1.1], [7176, 2398, 5.0], [7169, 2401, 5.6], [7160, 2402, 2.2]] },
  { kind: "grat", w: 4, pts: [[5457, 2638, 2.0], [5452, 2643, 9.1], [5445, 2647, 10.3], [5437, 2644, 4.0]] },
  { kind: "grat", w: 4, pts: [[7115, 2749, 1.6], [7109, 2743, 7.3], [7106, 2734, 8.2], [7113, 2726, 3.2]] },
  { kind: "grat", w: 4, pts: [[5702, 2757, 1.2], [5700, 2750, 5.5], [5701, 2741, 6.2], [5711, 2738, 2.4]] },
  { kind: "grat", w: 4, pts: [[7256, 2823, 1.1], [7251, 2827, 5.1], [7244, 2830, 5.8], [7237, 2826, 2.3]] },
  { kind: "grat", w: 4, pts: [[3340, 2977, 1.7], [3347, 2980, 7.5], [3354, 2981, 8.5], [3359, 2988, 3.3]] },
  { kind: "grat", w: 4, pts: [[6371, 3171, 1.2], [6370, 3178, 5.2], [6371, 3186, 5.9], [6379, 3190, 2.3]] },
  { kind: "grat", w: 4, pts: [[6118, 3234, 1.2], [6127, 3232, 5.6], [6135, 3236, 6.4], [6141, 3244, 2.5]] },
  { kind: "grat", w: 4, pts: [[3711, 3397, 1.3], [3709, 3390, 5.7], [3707, 3382, 6.5], [3710, 3374, 2.5]] },
  { kind: "grat", w: 4, pts: [[3577, 3426, 1.7], [3582, 3421, 7.5], [3589, 3417, 8.5], [3597, 3420, 3.3]] },
  { kind: "grat", w: 4, pts: [[6355, 3438, 1.1], [6363, 3440, 4.8], [6371, 3440, 5.5], [6377, 3447, 2.1]] },
  { kind: "grat", w: 4, pts: [[3799, 3487, 1.4], [3805, 3485, 6.3], [3811, 3481, 7.1], [3811, 3473, 2.8]] },
  { kind: "grat", w: 4, pts: [[5431, 3472, 1.7], [5426, 3467, 7.8], [5419, 3464, 8.8], [5412, 3468, 3.4]] },
  { kind: "grat", w: 4, pts: [[3714, 3504, 1.3], [3711, 3498, 5.9], [3713, 3491, 6.7], [3717, 3485, 2.6]] },
  { kind: "grat", w: 4, pts: [[4227, 3495, 1.5], [4235, 3494, 6.9], [4245, 3498, 7.8], [4245, 3508, 3.0]] },
  { kind: "grat", w: 4, pts: [[4025, 3524, 1.7], [4032, 3522, 7.5], [4039, 3518, 8.5], [4048, 3520, 3.3]] },
  { kind: "grat", w: 4, pts: [[5347, 4002, 1.3], [5347, 4011, 5.9], [5341, 4017, 6.6], [5331, 4020, 2.6]] },
  { kind: "grat", w: 4, pts: [[5345, 4074, 1.3], [5348, 4067, 5.8], [5355, 4061, 6.6], [5364, 4064, 2.6]] },
  { kind: "grat", w: 4, pts: [[258, 4161, 2.6], [249, 4165, 11.5], [240, 4162, 13.1], [234, 4152, 5.1]] },
  { kind: "grat", w: 4, pts: [[4662, 4167, 1.0], [4668, 4163, 4.7], [4678, 4161, 5.3], [4684, 4169, 2.1]] },
  { kind: "grat", w: 4, pts: [[225, 4165, 2.8], [218, 4168, 12.6], [214, 4174, 14.3], [213, 4182, 5.6]] },
  { kind: "grat", w: 4, pts: [[5474, 4210, 1.2], [5473, 4201, 5.6], [5473, 4192, 6.3], [5481, 4185, 2.5]] },
  { kind: "grat", w: 4, pts: [[4506, 4256, 1.0], [4512, 4258, 4.7], [4519, 4260, 5.3], [4525, 4254, 2.1]] },
  { kind: "grat", w: 4, pts: [[5313, 4278, 1.3], [5316, 4272, 5.8], [5322, 4266, 6.5], [5331, 4267, 2.5]] },
  { kind: "grat", w: 4, pts: [[4197, 4326, 1.5], [4202, 4320, 6.7], [4211, 4316, 7.6], [4219, 4321, 3.0]] },
  { kind: "grat", w: 4, pts: [[5788, 4333, 1.4], [5794, 4329, 6.3], [5801, 4329, 7.2], [5809, 4332, 2.8]] },
  { kind: "grat", w: 4, pts: [[231, 4337, 1.0], [234, 4346, 4.6], [235, 4355, 5.2], [226, 4363, 2.0]] },
  { kind: "grat", w: 4, pts: [[4240, 4401, 1.3], [4245, 4396, 5.7], [4246, 4389, 6.4], [4244, 4381, 2.5]] },
  { kind: "grat", w: 4, pts: [[4226, 4403, 1.5], [4233, 4407, 6.8], [4240, 4410, 7.7], [4244, 4418, 3.0]] },
  { kind: "grat", w: 4, pts: [[4069, 4429, 1.1], [4078, 4425, 4.9], [4087, 4427, 5.5], [4093, 4435, 2.2]] },
  { kind: "grat", w: 4, pts: [[5374, 4444, 1.4], [5369, 4449, 6.3], [5365, 4456, 7.2], [5370, 4464, 2.8]] },
  { kind: "grat", w: 4, pts: [[4163, 4457, 1.6], [4162, 4464, 7.3], [4162, 4472, 8.3], [4157, 4479, 3.2]] },
  { kind: "grat", w: 4, pts: [[5249, 4491, 1.0], [5255, 4496, 4.6], [5260, 4502, 5.2], [5257, 4510, 2.0]] },
  { kind: "grat", w: 4, pts: [[4034, 4532, 1.5], [4042, 4534, 6.6], [4049, 4537, 7.5], [4058, 4534, 2.9]] },
  { kind: "grat", w: 4, pts: [[4309, 4592, 1.3], [4299, 4594, 6.0], [4290, 4595, 6.8], [4283, 4586, 2.6]] },
  { kind: "grat", w: 4, pts: [[4227, 4605, 1.1], [4236, 4607, 5.2], [4240, 4614, 5.8], [4240, 4623, 2.3]] },
  { kind: "grat", w: 4, pts: [[5573, 4626, 1.5], [5566, 4627, 6.6], [5558, 4631, 7.5], [5558, 4640, 2.9]] },
  { kind: "grat", w: 4, pts: [[3915, 4654, 1.1], [3921, 4657, 5.0], [3925, 4664, 5.7], [3926, 4672, 2.2]] },
  { kind: "grat", w: 4, pts: [[4333, 4720, 1.2], [4327, 4720, 5.4], [4319, 4719, 6.1], [4316, 4712, 2.4]] },
  { kind: "grat", w: 4, pts: [[5660, 4764, 1.4], [5657, 4755, 6.4], [5656, 4746, 7.2], [5665, 4738, 2.8]] },
  { kind: "grat", w: 4, pts: [[3728, 4762, 1.2], [3732, 4776, 5.4], [3720, 4783, 6.1], [3707, 4775, 2.4]] },
  { kind: "grat", w: 4, pts: [[5080, 4814, 1.4], [5082, 4821, 6.5], [5086, 4827, 7.4], [5084, 4835, 2.9]] },
  { kind: "grat", w: 4, pts: [[3871, 4893, 2.1], [3864, 4897, 9.4], [3854, 4898, 10.7], [3847, 4890, 4.2]] },
  { kind: "grat", w: 4, pts: [[3823, 4947, 1.5], [3823, 4935, 6.9], [3837, 4929, 7.8], [3845, 4943, 3.1]] },
  { kind: "grat", w: 4, pts: [[3791, 4982, 1.5], [3794, 4976, 6.6], [3796, 4969, 7.4], [3790, 4963, 2.9]] },
  { kind: "grat", w: 4, pts: [[3673, 4982, 2.8], [3676, 4975, 12.6], [3674, 4968, 14.3], [3669, 4961, 5.6]] },
  { kind: "grat", w: 4, pts: [[3572, 5095, 2.0], [3567, 5100, 8.9], [3561, 5104, 10.1], [3558, 5112, 3.9]] },
  { kind: "grat", w: 4, pts: [[3592, 5107, 1.1], [3585, 5104, 5.0], [3577, 5105, 5.6], [3569, 5109, 2.2]] },
  // Vorland des Erebor: breite, grasige Rücken laufen in die Ebene aus, statt eines Kranzes kleiner Kegel. Tor, Eilend und Thal bleiben frei
  { kind: "fuss", at: [4337, 872], r: [74, 54], h: 7, n: 7, frei: [[4337, 886, 2], [4337, 892, 3], [4322, 894.5, 2], [4342, 903, 6]] },
];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Emyn Muil: gekippte Platten, vorn Abbruch, hinten lange Schräge. Die Schichten laufen mit der Platte
  cuesta: {
    crests: [
      [[-1, 0], [-0.9, 0.42], [-0.8, 0.6], [-0.12, 0.3], [-0.06, 0.78], [0.04, 1], [0.86, 0.3], [1, 0]],
      [[-1, 0], [-0.88, 0.66], [-0.74, 1], [-0.1, 0.56], [0, 0.72], [0.1, 0.8], [0.84, 0.24], [1, 0]],
      [[-1, 0], [-0.9, 0.5], [-0.46, 0.26], [-0.4, 0.74], [-0.28, 0.98], [0.3, 0.56], [0.36, 0.7], [0.88, 0.22], [1, 0]],
    ],
    mirror: false, jag: 0.02, zig: 0.03, marks: ["dip", "clefts"], side: 0.25, hatch: 0,
  },
  // Kuppen zwischen den Klippen der Emyn Muil: rund geschliffener Fels, Gras bis zur halben Höhe
  tor: {
    crests: [
      [[-1, 0], [-0.94, 0.4], [-0.76, 0.74], [-0.42, 0.95], [-0.04, 1], [0.36, 0.95], [0.7, 0.74], [0.92, 0.4], [1, 0]],
      [[-1, 0], [-0.92, 0.46], [-0.66, 0.86], [-0.3, 1], [0.06, 0.92], [0.4, 0.8], [0.72, 0.62], [0.92, 0.32], [1, 0]],
      [[-1, 0], [-0.93, 0.34], [-0.72, 0.62], [-0.44, 0.7], [-0.14, 0.92], [0.2, 1], [0.56, 0.86], [0.86, 0.48], [1, 0]],
    ],
    smooth: 2, zig: 0.02, meadow: 0.5, marks: ["ribs", "scree"], side: 0, hatch: 0,
  },
  // Orocarni und die Berge des Südens: breite rote Wände mit schrägem Haupt und senkrechten Rippen
  wall: {
    crests: [
      [[-1, 0], [-0.8, 0.2], [-0.62, 0.36], [-0.54, 0.66], [-0.34, 0.76], [-0.24, 0.72], [-0.08, 1], [0.12, 0.88], [0.24, 0.6], [0.44, 0.66], [0.6, 0.34], [0.8, 0.18], [1, 0]],
      [[-1, 0], [-0.76, 0.24], [-0.58, 0.5], [-0.44, 0.56], [-0.3, 0.92], [-0.12, 1], [0.1, 0.8], [0.3, 0.74], [0.42, 0.42], [0.66, 0.3], [1, 0]],
      [[-1, 0], [-0.74, 0.18], [-0.52, 0.58], [-0.36, 0.7], [-0.22, 0.46], [-0.06, 0.56], [0.08, 0.92], [0.22, 1], [0.44, 0.56], [0.7, 0.26], [1, 0]],
    ],
    jag: 0.03, zig: 0.05, snow: { ledge: 0.05 }, marks: ["flutes", "scree"], side: 0.25, hatch: 0,
  },
  // Berge des Düsterwalds: dunkle Buckel, bis fast oben bewaldet
  wooded: {
    crests: [
      [[-1, 0], [-0.74, 0.42], [-0.44, 0.78], [-0.14, 1], [0.1, 0.92], [0.34, 0.7], [0.62, 0.52], [0.84, 0.24], [1, 0]],
      [[-1, 0], [-0.8, 0.3], [-0.52, 0.64], [-0.3, 0.66], [0, 0.92], [0.2, 1], [0.5, 0.72], [0.8, 0.32], [1, 0]],
    ],
    smooth: 2, zig: 0.03, meadow: 0.62, marks: ["ribs", "wood", "wood", "wood"], woodTo: 0.74, side: 0.4, hatch: 1,
  },
  // Der Einsame Berg: ein hoher Gipfel, die Schultern ungleich, die Flanken laufen weit in die Ausläufer aus
  lone: {
    crests: [[[-1, 0], [-0.86, 0.1], [-0.7, 0.17], [-0.6, 0.29], [-0.47, 0.36], [-0.38, 0.5], [-0.27, 0.6], [-0.2, 0.76], [-0.1, 0.87], [-0.03, 1], [0.04, 0.95], [0.12, 0.79], [0.21, 0.71], [0.29, 0.55], [0.42, 0.47], [0.52, 0.31], [0.66, 0.25], [0.8, 0.11], [1, 0]]],
    mirror: false, jag: 0.02, zig: 0.06, snow: { cap: 0.7, teeth: 0.13 }, marks: ["rockRibs", "clefts", "ribs", "scree"], side: 0, hatch: 3,
  },
  // Vorberge am Fuß des Erebor
  spur: {
    crests: [[[-1, 0], [-0.6, 0.4], [-0.3, 0.7], [0, 1], [0.24, 0.72], [0.5, 0.5], [0.76, 0.2], [1, 0]]],
    jag: 0.03, zig: 0.05, marks: ["ribs"], side: 0, hatch: 1,
  },
};
