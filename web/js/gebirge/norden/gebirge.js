/**
 * Angmar, Gundabad und Graue Berge (Ered Mithrin). Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. Angmar: schwarzer Basalt. Graue Berge: heller, zerbrochener Schiefer. */
export const RANGES = [
  { name: "Berge von Angmar", shapes: [[3590, 810, 120, 150], [3600, 700, 130, 60], [3455, 690, 150, 95]], style: { form: "claw", slim: 0.96, tall: 1.06, tones: "grim" },
    land: { rough: 0.95, facet: 0.55, grain: 1.2, snow: 0.8, meadow: 0, forest: 0, relief: 0.85, strata: 0.08, rock: ["ASH", "STONE", 0.45], shade: ["MORD_M", "ASH", 0.6], scree: ["ASH", "STONE", 0.3] } },
  { name: "Graue Berge", shapes: [[4130, 700, 340, 110], [3880, 750, 100, 60]], style: { form: "shatter", slim: 1.04, tall: 0.96 },
    land: { rough: 0.95, facet: 0.75, grain: 1.2, relief: 0.8, snow: 0.66, meadow: 0.05, forest: 0.1, strata: 0.12, rock: ["STONE", "ROCK_L", 0.35], shade: ["ROCK_D", "ASH", 0.4], scree: ["STONE", "ROCK_M", 0.4], veins: 0.2, vein: ["ROCK_D", "ASH", 0.5] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  // Angmar, Hochkamm über Carn Dûm: vereist
  { shapes: [[3440, 650, 62, 20], [3545, 662, 80, 22], [3650, 696, 50, 22]], land: { snow: 0.6, facet: 0.5, grain: 1.1, relief: 0.95 } },
  // Angmar, Südhänge zum Hexenreich: nackter schwarzer Fels und Schutt
  { shapes: [[3430, 694, 48, 20], [3570, 714, 78, 24], [3652, 744, 46, 26]], land: { snow: 1, grain: 1.25, rock: ["ASH", "STONE", 0.15], shade: ["MORD_M", "ASH", 0.3], scree: ["MORD_M", "ASH", 0.8] } },
  // Ettenöden und Gram-Berg: alt, rund, fahles Heidekraut in den Tälern
  { shapes: [[3545, 850, 100, 72], [3620, 820, 60, 40]], land: { snow: 0.93, facet: 0.45, grain: 1.1, rough: 0.9, relief: 0.8, meadow: 0.17, strata: 0.12, grass: ["HILL_D", "ASH", 0.45], rock: ["ASH", "STONE", 0.45], shade: ["MORD_M", "ASH", 0.45] } },
  // Rund um den Gundabad: Die Farben der drei Ketten gehen ineinander über
  { shapes: [[3722, 756, 82, 46]], land: { snow: 0.86, meadow: 0.03, forest: 0.05, rock: ["ASH", "STONE", 0.35], shade: ["MORD_M", "ASH", 0.5], scree: ["ASH", "STONE", 0.2] } },
  // Berg Gundabad: der dunkelste Fels des Nordens, zu steil für Schnee
  { shapes: [[3727, 772, 46, 27]], land: { snow: 0.93, facet: 0.7, grain: 1.3, rough: 0.85, relief: 0.72, meadow: 0, forest: 0, strata: 0, rock: ["ASH", "MORD_M", 0.15], shade: ["MORD_M", "MORD_D", 0.3], scree: ["MORD_M", "ASH", 0.6], veins: 0 } },
  // Graue Berge, Westen über den Quellen des Anduin: noch Gras und Kiefern am Fuß
  { shapes: [[3868, 776, 82, 30], [3990, 780, 50, 28]], land: { snow: 0.7, meadow: 0.2, forest: 0.45, facet: 0.6 } },
  // Graue Berge, Hochkamm der Zwerge: geschichteter heller Fels, viel Schnee
  { shapes: [[4070, 722, 105, 26], [3950, 740, 60, 16]], land: { snow: 0.52, strata: 0.2, relief: 0.9, facet: 0.85 } },
  // Graue Berge, Nordhang zur Forodwaith: Eis und blanker Frost
  { shapes: [[4070, 678, 110, 26], [3880, 712, 100, 22], [4330, 662, 170, 20]], land: { snow: 0.42, meadow: 0, forest: 0, rough: 0.8, facet: 0.5, scree: ["SNOW_S", "STONE", 0.5] } },
  // Kämme um die Dürre Heide: von Drachen verbrannt
  { shapes: [[4350, 768, 140, 46], [4330, 700, 170, 15]], land: { snow: 1, meadow: 0, forest: 0, grain: 1.45, rough: 1, relief: 0.75, strata: 0.1, rock: ["ASH", "SAND_D", 0.35], shade: ["MORD_M", "ROCK_D", 0.3], scree: ["ASH", "EARTH", 0.45], veins: 0.5, vein: ["MORD_D", "MORD_M", 0.5] } },
];

/** Berge mit eigenem Namen. Gundabad steht ganz als Gelände da, siehe TERRAIN. */
export const HEROES = {
  mtn_gundabad: { form: "crown", slim: 1.06, tall: 1.04, tones: "grim", hide: true },
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/**
 * Grate, Gipfel, Täler, Kare, siehe gebirge/README.md. Seit Runde 2 nur die großen Züge: Rippen und Rinnen macht das Wasser.
 * Ausläufer bestehen aus drei schmaler werdenden Stücken, sonst enden sie als runder Klotz.
 */
export const TERRAIN = [
  // Berge, in denen Tore, Höhlen und Wasserfälle sitzen. at: Fuß des Motivs
  { kind: "ruecken", at: [3603, 869], h: 11 }, // Trollhöhle
  { kind: "ruecken", at: [4190, 758], h: 13 }, // grauer Stollen
  { kind: "ruecken", at: [4126, 757], h: 13 }, // Zwergenhalle
  { kind: "ruecken", at: [4306, 762], h: 14 }, // Rückwand über dem Drachenbau
  { kind: "ruecken", at: [3889, 750], h: 13 }, // Quellfall
  { kind: "ruecken", at: [4244, 768], h: 10 }, // geschmolzener Hort
  // Gestalt der einzelnen Berge, siehe STIL in tools/web_export/berge.py
  { kind: "gestalt", at: [3560, 760], r: [260, 190], form: "zahn", neig: 0.45 },
  { kind: "gestalt", at: [3726, 772], r: [70, 60], form: "horn" },
  { kind: "gestalt", at: [4040, 710], r: [460, 150], form: "pult" },
  // Eigenart der Teilstücke
  { kind: "art", at: [3530, 680], r: [190, 80], steil: 1.25, dicht: 0.95, rau: 1.5, tal: 0.9 }, // Angmar: Wände und Klauen
  { kind: "art", at: [3560, 855], r: [120, 75], steil: 0.85, dicht: 1.4, rau: 1.1, tal: 1.15 }, // Ettenöden: altes, zerschnittenes Hochland
  { kind: "hoch", at: [3545, 850], r: [105, 75], k: 0.95 },
  { kind: "art", at: [3890, 760], r: [115, 60], steil: 0.95, dicht: 0.85, rau: 1.1, tal: 1.2 }, // Quellen des Anduin: breite, grüne Täler
  { kind: "art", at: [4090, 725], r: [115, 70], steil: 1.15, dicht: 0.7, rau: 1.5, tal: 1.1 }, // Hochkamm der Zwerge
  { kind: "art", at: [4340, 690], r: [185, 38], steil: 0.95, dicht: 0.45, rau: 2 }, // Nordast: gebrochen
  { kind: "art", at: [4350, 775], r: [130, 50], steil: 1.1, dicht: 0.8, rau: 1.7 }, // Südast: von Drachen zerwühlt
  { kind: "hoch", at: [4110, 722], r: [70, 45], k: 1.15 },

  { kind: "hoch", at: [4304, 692], r: [15, 24], k: 0.35 }, // zwei Scharten im Nordast
  { kind: "hoch", at: [4246, 690], r: [12, 22], k: 0.5 },
  { kind: "hoch", at: [4346, 678], r: [22, 24], k: 1.3 },

  // Berg Gundabad am Knoten dreier Ketten: Die Kämme sinken zu ihm hin ab, er steht allein darüber
  { kind: "art", at: [3726, 766], r: [48, 36], steil: 1.5, dicht: 0.7, rau: 1.5 },
  { kind: "hoch", at: [3722, 758], r: [62, 42], k: 0.55 },
  { kind: "spitze", at: [3697, 780], r: 19, h: 13, e: 1.6 },
  { kind: "spitze", at: [3757, 780], r: 18, h: 12, e: 1.6 },
  { kind: "spitze", at: [3726, 772], r: 37, h: 25, e: 1.3 },
  // Der Kamm von Gundabad zu den Grauen Bergen: Hier treffen sich drei Gebirge. Die Bäche entspringen nördlich und südlich davon
  { kind: "grat", w: 15, pts: [[3738, 757, 15], [3758, 749, 15], [3776, 744, 13], [3790, 748, 13], [3808, 752, 13], [3826, 746, 14], [3842, 742, 12]] },
  { kind: "spitze", at: [3762, 752], r: 15, h: 14.5, e: 1.3 }, { kind: "spitze", at: [3785, 745], r: 14, h: 12.5, e: 1.3 }, { kind: "spitze", at: [3812, 754], r: 14, h: 13.5, e: 1.3 },

  // Angmar: vier Gipfelgruppen mit tiefen Scharten, der höchste Berg steht hinter Carn Dûm
  { kind: "grat", pts: [[3478, 656, 4], [3494, 653, 9], [3512, 656, 6]], w: 11 },
  { kind: "grat", pts: [[3478, 657, 5], [3473, 668, 5]], w: 7 },
  { kind: "grat", pts: [[3473, 668, 5], [3473.9, 674.8, 3.2]], w: 3.9 },
  { kind: "grat", pts: [[3473.7, 673.2, 3.6], [3475, 683, 1]], w: 2 },
  { kind: "grat", pts: [[3512, 658, 4], [3506, 669, 5]], w: 5 },
  { kind: "grat", pts: [[3506, 669, 5], [3503.8, 674, 3.2]], w: 2.8 },
  { kind: "grat", pts: [[3504.2, 672.9, 3.6], [3501, 680, 1]], w: 1.4 },
  { kind: "kar", at: [3491, 674], r: 13, h: 7 }, // Nische der Festung
  { kind: "grat", pts: [[3552, 664, 4], [3560, 672, 8], [3553, 688, 5]], w: 9 },
  { kind: "grat", pts: [[3553, 688, 5], [3547.2, 695.2, 3.2]], w: 5 },
  { kind: "grat", pts: [[3548.4, 693.6, 3.6], [3540, 704, 1]], w: 2.5 },
  { kind: "tal", pts: [[3530, 660, 5], [3534, 672, 4]], w: 6 },
  { kind: "grat", pts: [[3598, 692, 6], [3612, 676, 5], [3628, 668, 3]], w: 9 },
  { kind: "grat", pts: [[3600, 694, 5], [3596, 712, 4]], w: 8 },
  { kind: "grat", pts: [[3596, 712, 4], [3599.6, 721, 2.6]], w: 4.4 },
  { kind: "grat", pts: [[3598.8, 719, 3], [3604, 732, 1]], w: 2.2 },
  { kind: "tal", pts: [[3646, 694, 5], [3650, 706, 5]], w: 6 },

  // Ettenöden: Gram-Berg als höchster Rücken, Riegel über den Quellen von Weißquell und Hoarwell
  { kind: "grat", pts: [[3527, 806, 4], [3546, 818, 5], [3564, 822, 4]], w: 12 },

  // Graue Berge, Westen: kurze Ketten zwischen den Quellbächen
  { kind: "grat", pts: [[3783, 746, 5], [3790, 730, 4]], w: 8 },
  { kind: "grat", pts: [[3790, 730, 4], [3788.2, 721.9, 2.6]], w: 4.4 },
  { kind: "grat", pts: [[3788.6, 723.7, 3], [3786, 712, 1]], w: 2.2 },
  { kind: "grat", pts: [[3842, 744, 6], [3848, 758, 4]], w: 9 },
  { kind: "grat", pts: [[3848, 758, 4], [3851.6, 764.3, 2.6]], w: 5 },
  { kind: "grat", pts: [[3850.8, 762.9, 3], [3856, 772, 1]], w: 2.5 },
  { kind: "grat", pts: [[3884, 790, 2], [3895, 800, 3]], w: 8 }, // Talschluss 3909/814
  { kind: "grat", pts: [[3895, 800, 3], [3902.7, 801.8, 2.1]], w: 4.4 },
  { kind: "grat", pts: [[3900.9, 801.4, 2.3], [3912, 804, 1]], w: 2.2 },
  { kind: "grat", pts: [[3904, 800, 3], [3916, 805, 3]], w: 4 },
  { kind: "grat", pts: [[3916, 805, 3], [3921.4, 809, 1.9]], w: 2.2 },
  { kind: "grat", pts: [[3920.2, 808.1, 2.1], [3928, 814, 0.5]], w: 1.1 },
  { kind: "grat", pts: [[3893, 800, 2], [3892, 811, 2.5]], w: 7 },
  { kind: "grat", pts: [[3892, 811, 2.5], [3895.6, 816.9, 1.6]], w: 3.9 },
  { kind: "grat", pts: [[3894.8, 815.5, 1.8], [3900, 824, 0.5]], w: 2 },

  // Graue Berge, Hochkamm: Knicke, ein hoher Berg im Westen, ein breiter Stock in der Mitte
  { kind: "grat", pts: [[3966, 730, 4], [3978, 722, 6], [3996, 728, 2]], w: 9 },
  { kind: "gipfel", at: [4024, 748], r: 20, h: 8 },
  { kind: "grat", pts: [[4024, 748, 4], [4010, 764, 4], [3992, 776, 2]], w: 9 },
  { kind: "grat", pts: [[3992, 776, 2], [3985.7, 783.2, 1.3]], w: 5 },
  { kind: "grat", pts: [[3987.1, 781.6, 1.5], [3978, 792, 0.5]], w: 2.5 },
  { kind: "tal", pts: [[4042, 716, 4], [4050, 728, 3]], w: 7 },
  { kind: "gipfel", at: [4092, 722], r: 26, h: 9 },
  { kind: "grat", pts: [[4092, 722, 5], [4084, 740, 6], [4090, 752, 3]], w: 9 },
  { kind: "grat", pts: [[4090, 752, 3], [4086.4, 761, 1.9]], w: 5 },
  { kind: "grat", pts: [[4087.2, 759, 2.1], [4082, 772, 0.5]], w: 2.5 },
  { kind: "tal", pts: [[4106, 776, 1], [4110, 758, 5], [4106, 740, 5]], w: 8 },
  { kind: "grat", pts: [[4134, 712, 3], [4142, 730, 6], [4135, 744, 4]], w: 9 },
  { kind: "grat", pts: [[4135, 744, 4], [4139.9, 753, 2.4]], w: 5 },
  { kind: "grat", pts: [[4138.9, 751, 2.8], [4146, 764, 0.5]], w: 2.5 },
  { kind: "tal", pts: [[4164, 770, 1], [4160, 750, 5], [4167, 732, 6]], w: 8 },
  { kind: "grat", pts: [[4186, 712, 4], [4192, 730, 5], [4186, 746, 3]], w: 8 },
  { kind: "grat", pts: [[4186, 746, 3], [4190.5, 754.1, 1.9]], w: 4.4 },
  { kind: "grat", pts: [[4189.5, 752.3, 2.1], [4196, 764, 0.5]], w: 2.2 },
  { kind: "kar", at: [4058, 712], r: 9, h: 5 },

  // Nordast: springt vor und zurück, Kare nach Norden, Täler zur Heide
  { kind: "grat", pts: [[4186, 698, 3], [4204, 688, 5], [4222, 680, 7], [4236, 686, 2]], w: 8 },
  { kind: "grat", pts: [[4220, 681, 5], [4232, 692, 5]], w: 7 },
  { kind: "grat", pts: [[4232, 692, 5], [4233.8, 698.3, 3]], w: 3.9 },
  { kind: "grat", pts: [[4233.4, 696.9, 3.4], [4236, 706, 0.5]], w: 2 },
  { kind: "grat", pts: [[4222, 680, 4], [4216, 668, 3]], w: 5 },
  { kind: "grat", pts: [[4216, 668, 3], [4212.4, 664, 1.9]], w: 2.8 },
  { kind: "grat", pts: [[4213.2, 664.9, 2.1], [4208, 659, 0.5]], w: 1.4 },
  { kind: "tal", pts: [[4242, 672, 6], [4246, 688, 7], [4252, 700, 4]], w: 7 },
  { kind: "grat", pts: [[4252, 694, 3], [4268, 695, 7], [4284, 685, 6], [4296, 684, 2]], w: 8 },
  { kind: "grat", pts: [[4258, 690, 4], [4255, 678, 3.5]], w: 5 }, // Talschluss 4268/667
  { kind: "grat", pts: [[4255, 678, 3.5], [4253.6, 670.8, 2.4]], w: 2.8 },
  { kind: "grat", pts: [[4253.9, 672.4, 2.6], [4252, 662, 1]], w: 1.4 },
  { kind: "grat", pts: [[4284, 685, 5], [4282, 674, 6], [4279, 664, 4]], w: 5 }, // Talschluss 4298/671
  { kind: "grat", pts: [[4279, 664, 4], [4275.9, 659.5, 2.6]], w: 2.8 },
  { kind: "grat", pts: [[4276.6, 660.5, 3], [4272, 654, 1]], w: 1.4 },
  { kind: "grat", pts: [[4266, 694, 5], [4278, 699, 5]], w: 6 },
  { kind: "grat", pts: [[4278, 699, 5], [4285.2, 703, 3]], w: 3.3 },
  { kind: "grat", pts: [[4283.6, 702.1, 3.4], [4294, 708, 0.5]], w: 1.7 },
  { kind: "grat", pts: [[4314, 684, 4], [4306, 672, 5]], w: 4 },
  { kind: "grat", pts: [[4306, 672, 5], [4301.1, 666.6, 3.2]], w: 2.2 },
  { kind: "grat", pts: [[4302.1, 667.8, 3.6], [4295, 660, 1]], w: 1.1 },
  { kind: "grat", pts: [[4316, 684, 3], [4332, 673, 6], [4350, 668, 8], [4366, 674, 4]], w: 9 },
  { kind: "grat", pts: [[4350, 668, 4], [4344, 658, 3]], w: 5 },
  { kind: "grat", pts: [[4344, 658, 3], [4346.7, 654, 1.9]], w: 2.8 },
  { kind: "grat", pts: [[4346.1, 654.9, 2.1], [4350, 649, 0.5]], w: 1.4 },
  { kind: "grat", pts: [[4342, 672, 5], [4336, 684, 5]], w: 7 },
  { kind: "grat", pts: [[4336, 684, 5], [4339.6, 692.5, 3]], w: 3.9 },
  { kind: "grat", pts: [[4338.8, 690.6, 3.4], [4344, 703, 0.5]], w: 2 },
  { kind: "tal", pts: [[4366, 710, 3], [4364, 696, 8], [4360, 684, 7]], w: 8 },
  { kind: "grat", pts: [[4366, 672, 4], [4382, 683, 6]], w: 7 },
  { kind: "grat", pts: [[4382, 683, 6], [4388.3, 689.8, 3.5]], w: 3.9 },
  { kind: "grat", pts: [[4386.9, 688.2, 4.1], [4396, 698, 0.5]], w: 2 },
  { kind: "grat", pts: [[4386, 678, 4], [4398, 668, 4]], w: 5 }, // Talschluss 4410/669
  { kind: "grat", pts: [[4398, 668, 4], [4403.4, 662.6, 2.6]], w: 2.8 },
  { kind: "grat", pts: [[4402.2, 663.8, 3], [4410, 656, 1]], w: 1.4 },
  { kind: "grat", pts: [[4432, 686, 3], [4442, 675, 6], [4456, 668, 7], [4472, 675, 4]], w: 7 },
  { kind: "grat", pts: [[4472, 675, 4], [4482.8, 676.4, 2.4]], w: 3.9 },
  { kind: "grat", pts: [[4480.4, 676, 2.8], [4496, 678, 0.5]], w: 2 },
  { kind: "grat", pts: [[4456, 668, 5], [4466, 680, 6]], w: 7 },
  { kind: "grat", pts: [[4466, 680, 6], [4473.2, 685.4, 3.5]], w: 3.9 },
  { kind: "grat", pts: [[4471.6, 684.2, 4.1], [4482, 692, 0.5]], w: 2 },
  { kind: "tal", pts: [[4448, 698, 2], [4452, 686, 5], [4448, 678, 4]], w: 5 },

  // Scharten im Nordast, zuletzt, damit sie durch alle Kämme schneiden
  { kind: "tal", pts: [[4300, 680, 5], [4303, 690, 8], [4310, 704, 6]], w: 10 },
  { kind: "tal", pts: [[4243, 680, 6], [4248, 696, 6]], w: 7 },

  // Südast: zwei Bergstöcke, dazwischen das Tal der Drachen, im Osten niedrige Ausläufer
  { kind: "tal", pts: [[4246, 746, 3], [4240, 758, 4], [4244, 774, 2]], w: 6 },
  { kind: "gipfel", at: [4292, 750], r: 24, h: 9 },
  { kind: "tal", pts: [[4334, 806, 1], [4330, 786, 3], [4322, 768, 4], [4326, 754, 4]], w: 6 },
  { kind: "grat", pts: [[4366, 756, 4], [4378, 770, 7], [4390, 784, 4]], w: 9 },
  { kind: "grat", pts: [[4390, 784, 4], [4395.4, 790.3, 2.4]], w: 5 },
  { kind: "grat", pts: [[4394.2, 788.9, 2.8], [4402, 798, 0.5]], w: 2.5 },
  { kind: "grat", pts: [[4416, 752, 3], [4432, 744, 4], [4446, 734, 3], [4464, 728, 3]], w: 6 },
  { kind: "grat", pts: [[4464, 728, 3], [4473, 729.8, 1.9]], w: 3.3 },
  { kind: "grat", pts: [[4471, 729.4, 2.1], [4484, 732, 0.5]], w: 1.7 },

  // Freie Stellen, zuletzt, damit kein Grat sie wieder füllt
  { kind: "frei", at: [3366, 610], r: [38, 24] }, // versprengter Fels im Schneewald
  { kind: "frei", at: [3438, 621], r: [15, 13] }, // Kessel des Turms: nach Norden offen
  { kind: "frei", at: [3395, 658], r: [16, 13] }, // Kessel des Bachs: nach Westen offen
  // Diese Bäche liegen am Fuß der Berge im Talboden. Höher gelegt, bräche ihr Bett als Platte mit gerader Kante ab
  { kind: "frei", at: [3501, 848], r: [13, 16] },
  { kind: "frei", at: [3521, 900], r: [10, 12] },
  { kind: "frei", at: [4271, 709], r: [9, 8] },
  { kind: "frei", at: [4441, 764], r: [11, 10] },
  { kind: "frei", at: [4411, 746], r: [9, 8] },
  { kind: "frei", at: [3874, 809], r: [10, 10] },
  { kind: "frei", at: [3902, 719], r: [9, 8] },
  { kind: "frei", at: [3544, 873], r: [10, 9] },
  { kind: "frei", at: [4306, 777], r: [14, 11] }, // Talgrund hinter dem Drachenbau
];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Angmar: gekrümmte Klauen aus dunklem Fels
  claw: {
    crests: [
      [[-1, 0], [-0.6, 0.2], [-0.42, 0.28], [-0.32, 0.6], [-0.2, 0.34], [-0.06, 0.7], [0.06, 1], [0.16, 0.6], [0.3, 0.34], [0.42, 0.52], [0.52, 0.22], [1, 0]],
      [[-1, 0], [-0.54, 0.2], [-0.3, 0.44], [-0.14, 0.82], [-0.08, 1], [0.04, 0.6], [0.16, 0.42], [0.28, 0.74], [0.38, 0.36], [0.66, 0.16], [1, 0]],
    ],
    jag: 0.02, lean: -0.42, zig: 0.05, snow: { couloir: 3 }, marks: ["clefts"], side: 0.3, hatch: 4,
  },
  // Von Drachen verheert: zerborstener Kamm, Schutthalden, Brandspuren
  shatter: {
    crests: [
      [[-1, 0], [-0.74, 0.36], [-0.64, 0.32], [-0.52, 0.66], [-0.42, 0.48], [-0.28, 0.86], [-0.2, 0.66], [-0.04, 1], [0.03, 0.7], [0.18, 0.8], [0.28, 0.46], [0.44, 0.58], [0.56, 0.26], [1, 0]],
      [[-1, 0], [-0.7, 0.3], [-0.56, 0.58], [-0.48, 0.44], [-0.32, 0.62], [-0.24, 0.5], [-0.02, 0.74], [0.12, 1], [0.18, 0.72], [0.3, 0.88], [0.38, 0.5], [0.6, 0.42], [0.72, 0.2], [1, 0]],
    ],
    jag: 0.05, lean: 0.12, zig: 0.08, snow: { ledge: 0.06 }, marks: ["scree", "scree", "burn", "clefts"], side: 0.3, hatch: 2,
  },
  // Gundabad: drei Zinken wie eine zerbrochene Krone
  crown: {
    crests: [[[-1, 0], [-0.72, 0.3], [-0.54, 0.44], [-0.44, 0.84], [-0.3, 0.5], [-0.14, 0.62], [0, 1], [0.14, 0.6], [0.3, 0.48], [0.46, 0.78], [0.56, 0.36], [0.76, 0.24], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.05, snow: { couloir: 5 }, marks: ["clefts", "clefts", "scree"], side: 0, hatch: 4,
  },
};
