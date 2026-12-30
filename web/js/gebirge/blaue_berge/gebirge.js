/**
 * Blaue Berge (Ered Luin). Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Blaue Berge", shapes: [[2610, 760, 190, 260], [2650, 1190, 200, 220]], style: { form: "old", slim: 1.22, tall: 0.86 },
    // Alter, abgetragener Schiefer: breite Rücken, kaum Zacken, Matten weit hinauf, Schnee nur in Resten
    land: { rock: ["ROCK_M", "ROCK_L", 0.42], shade: ["ROCK_D", "ROCK_M", 0.45], grass: ["HILL_D", "ROCK_M", 0.42], scree: ["ROCK_M", "HILL_M", 0.5],
      rough: 0.85, facet: 0.55, grain: 0.95, meadow: 0.42, forest: 0.45, snow: 1, relief: 0.5, strata: 0.05 } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  // Nordarm am Forochel: vereist, kahl, Frostschutt statt Matten
  { shapes: [[2735, 612, 100, 52], [2805, 580, 50, 40]], land: { snow: 0.6, meadow: 0.12, forest: 0.08, relief: 0.54, rough: 0.9, facet: 0.4, scree: ["ROCK_M", "ROCK_L", 0.5] } },
  // Westzacken über dem langen See: nasse Moore, vom Seewind kahl gehalten
  { shapes: [[2565, 695, 50, 45]], land: { snow: 1, meadow: 0.36, forest: 0.12, grass: ["HILL_D", "MOSS", 0.35], rough: 0.8 } },
  // Westhang über Forlindon: Regenseite, Wald in jedem Tal
  { shapes: [[2568, 880, 42, 170], [2585, 1010, 40, 50]], land: { forest: 0.95, meadow: 0.46, grass: ["HILL_D", "ROCK_M", 0.25] } },
  // Osthang zum Lhûn: trocken, Heide und Schutt
  { shapes: [[2692, 850, 38, 180], [2745, 915, 30, 30]], land: { forest: 0.3, meadow: 0.44, grass: ["HILL_D", "SAND_D", 0.5], scree: ["ROCK_M", "SAND_D", 0.35], relief: 0.52 } },
  // Hoher Kamm: Schieferplatten, eisenfarbene Adern, letzter Schnee
  { shapes: [[2630, 860, 26, 110], [2634, 985, 26, 40]], land: { facet: 0.75, strata: 0.1, rough: 1.25, snow: 0.89, vein: ["ROCK_D", "EARTH", 0.35], veins: 0.08 } },
  // Rerir: grauer Fels, Schnee bis in die Rinnen, Matten am Fuß
  { shapes: [[2624, 664, 34, 34]], land: { rock: ["ROCK_L", "ROCK_M", 0.3], facet: 0.75, snow: 0.72, meadow: 0.3, forest: 0.4 } },
  // Südkamm: höher als der Rest des Südstücks, heller Granit
  { shapes: [[2690, 1215, 34, 80]], land: { rock: ["ROCK_L", "STONE", 0.35], facet: 0.4, grain: 1.35, snow: 0.86, strata: 0 } },
  // Südende: die Berge versinken im Wald von Harlindon
  { shapes: [[2640, 1300, 70, 60], [2745, 1345, 70, 50], [2620, 1225, 34, 60]], land: { forest: 1, meadow: 0.52, relief: 0.46, rough: 0.7, facet: 0.35, snow: 1 } },
  // Niedrige Hügelkette nach Osten: nur noch Wellen im Gras
  { shapes: [[2850, 1225, 110, 60]], land: { relief: 0.36, rough: 0.45, facet: 0.05, meadow: 0.44, forest: 0.12, snow: 1, grass: ["HILL_D", "ROCK_M", 0.25], wood: ["PINE_M", "ROCK_D", 0.45], rock: ["ROCK_M", "HILL_D", 0.5], scree: ["HILL_D", "ROCK_M", 0.35] } },
];

/** Berge mit eigenem Namen. */
export const HEROES = {};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. */
export const TERRAIN = [
  // Berge, in denen Tore, Höhlen und Wasserfälle sitzen. at: Fuß des Motivs
  { kind: "ruecken", at: [2655, 1044], h: 13 }, // Zwergenhallen
  { kind: "ruecken", at: [2648, 1229], h: 13 }, // Wasserfall
  { kind: "ruecken", at: [2721, 1201], h: 11 }, // verschüttetes Zwergentor
  { kind: "ruecken", at: [2657, 904], h: 13 }, // Kohlenstollen
  { kind: "ruecken", at: [2666, 1006], h: 15 }, // Nogrod
  { kind: "ruecken", at: [2654, 843], h: 15 }, // Belegost
  // Gestalt der einzelnen Berge, siehe STIL in tools/web_export/berge.py
  { kind: "gestalt", at: [2610, 760], r: [230, 300], form: "alt" },
  { kind: "gestalt", at: [2650, 1190], r: [240, 260], form: "alt", breit: 1.45 },
  { kind: "gestalt", at: [2608, 1050], r: [14, 12], form: "wand" }, // Bruchkante am Golf: das Gelände selbst ist die Wand
  { kind: "ruecken", at: [2608, 1057], h: 12 },
  // ---- Eigenart: alt, breit und ruhig. Der Norden ist vom Frost zerrissen, der Südkamm aus Granit steiler
  { kind: "art", at: [2640, 900], r: [150, 330], steil: 0.82, dicht: 0.72, rau: 1.25, tal: 1.15 },
  { kind: "art", at: [2715, 610], r: [150, 60], steil: 1.05, dicht: 0.9, rau: 1.5, tal: 1.2 },
  { kind: "art", at: [2700, 1240], r: [120, 160], steil: 0.95, dicht: 0.75, rau: 1.3, tal: 1.15 },
  { kind: "art", at: [2850, 1225], r: [105, 60], steil: 0.6, dicht: 0.7, rau: 1.2, tal: 1.5 },
  // Der gleich hohe Grundrücken tritt zurück, damit die Berge darüber stehen
  { kind: "hoch", at: [2615, 800], r: [110, 260], k: 0.68 },
  { kind: "hoch", at: [2715, 605], r: [140, 48], k: 0.78 },
  { kind: "hoch", at: [2690, 1230], r: [110, 150], k: 0.78 },
  { kind: "hoch", at: [2850, 1225], r: [100, 60], k: 0.95 },
  // Turmberge und die Höhen am Evendim: nur sanfte Wellen um die Quellen
  { kind: "hoch", at: [2803, 1068], r: [28, 44], k: 0.45 },
  { kind: "hoch", at: [2896, 808], r: [24, 24], k: 0.45 },
  { kind: "hoch", at: [2902, 912], r: [22, 24], k: 0.5 },

  // ---- Benannte Berge und Hauptgipfel, von Nord nach Süd
  { kind: "spitze", at: [2750, 600], r: 25, h: 15, e: 1.3 },    // Horn über dem Forochel
  { kind: "spitze", at: [2694, 624], r: 26, h: 16.5, e: 1.05 }, // Eisrücken
  { kind: "spitze", at: [2624, 668], r: 38, h: 22, e: 1.1 },    // Rerir: Knoten der drei Kämme über dem langen See
  { kind: "spitze", at: [2606, 764], r: 25, h: 15, e: 0.9 },    // Seeberg über dem Kar
  { kind: "spitze", at: [2634, 822], r: 20, h: 13, e: 1.1 },
  { kind: "spitze", at: [2644, 866], r: 24, h: 17, e: 1.2 },    // Nordschulter des Dolmed
  { kind: "spitze", at: [2621, 904], r: 38, h: 23.5, e: 1.25 },      // Dolmed: höchster Berg, zwischen Belegost und Nogrod
  { kind: "spitze", at: [2620, 940], r: 17, h: 12, e: 1.2 },
  { kind: "spitze", at: [2637, 960], r: 19, h: 13.5, e: 1.1 },
  { kind: "spitze", at: [2642, 1000], r: 26, h: 17, e: 1.25 },  // über Nogrod
  { kind: "spitze", at: [2604, 1008], r: 18, h: 11, e: 0.95 },
  { kind: "spitze", at: [2722, 1134], r: 22, h: 14, e: 1.05 },  // erster Berg südlich des Golfs
  { kind: "spitze", at: [2682, 1230], r: 32, h: 20, e: 1.35 },  // Granithorn
  { kind: "spitze", at: [2724, 1290], r: 24, h: 15, e: 1.1 },
  { kind: "spitze", at: [2760, 1314], r: 20, h: 12.5, e: 1 },

  // ---- Ausläufer: schräg zur Kette, ungleich lang, zum Ende hin niedrig und schmal
  { kind: "grat", w: 9, pts: [[2606, 764, 3], [2588, 776, 3], [2572, 792, 1.5]] },
  { kind: "grat", w: 9, pts: [[2646, 862, 3], [2664, 844, 4], [2682, 842, 2.5]] },
  { kind: "grat", w: 9, pts: [[2612, 880, 3], [2592, 872, 3.5], [2566, 868, 3]] },
  { kind: "grat", w: 9, pts: [[2632, 892, 4], [2656, 896, 5], [2680, 906, 3.5], [2694, 916, 1.5]] },
  { kind: "grat", w: 9, pts: [[2646, 1000, 3], [2662, 1006, 4], [2674, 1024, 3], [2680, 1036, 1]] },
  { kind: "grat", w: 8, pts: [[2634, 1008, 3], [2636, 1028, 2.5], [2640, 1046, 0.8]] },
  { kind: "grat", w: 9, pts: [[2676, 1222, 3], [2654, 1216, 4], [2630, 1220, 2.5]] },
  { kind: "grat", w: 9, pts: [[2700, 1250, 4], [2706, 1272, 4], [2722, 1286, 3]] },
  { kind: "grat", w: 9, pts: [[2700, 1290, 3], [2682, 1300, 3.5], [2662, 1308, 1.5]] },

  { kind: "grat", w: 9, pts: [[2620, 884, 5], [2624, 868, 6], [2632, 850, 4], [2634, 836, 2]] }, // Sattel hinter dem Dolmed
  { kind: "grat", w: 8, pts: [[2624, 886, 4], [2632, 876, 6], [2642, 868, 4]] },

  { kind: "grat", w: 6, pts: [[2606, 1030, 2], [2604, 1044, 3], [2608, 1054, 5], [2616, 1054, 2]] }, // Bruchkante über dem Golf

  { kind: "grat", w: 10, pts: [[2770, 1230, 1], [2800, 1222, 2.5], [2836, 1230, 3.5], [2868, 1222, 2]] }, // Rückgrat der Hügelkette nach Osten

  // ---- Pässe
  { kind: "tal", w: 6, pts: [[2590, 794, 2], [2612, 793, 7], [2632, 797, 6], [2650, 803, 2]] }, // Zwergenstraße
  { kind: "tal", w: 5, pts: [[2604, 926, 2], [2624, 925, 6], [2642, 931, 4]] },
  { kind: "tal", w: 5, pts: [[2606, 968, 2], [2630, 978, 5], [2650, 976, 3]] },
  { kind: "tal", w: 6, pts: [[2698, 1174, 2], [2712, 1172, 6], [2722, 1172, 2]] },

  // ---- Talschlüsse: Hänge um Quellen, die sonst in der Ebene lägen
  { kind: "grat", w: 7, pts: [[2636, 790, 3], [2652, 792, 3], [2668, 792, 1.5]] },
  { kind: "grat", w: 7, pts: [[2640, 814, 3], [2658, 815, 3], [2674, 814, 1]] },
  { kind: "grat", w: 7, pts: [[2590, 948, 3], [2570, 943, 2.5], [2556, 947, 1]] },
  { kind: "grat", w: 5, pts: [[2592, 950, 3], [2578, 955, 3], [2571, 962, 1.5]] },
  { kind: "grat", w: 7, pts: [[2596, 1006, 3], [2580, 1009, 3], [2566, 1010, 1.5]] },
  { kind: "grat", w: 5, pts: [[2596, 994, 3], [2582, 988, 3], [2570, 987, 1.5]] },
  { kind: "grat", w: 7, pts: [[2694, 1146, 3], [2672, 1138, 3.5], [2654, 1135, 1.5]] },
  { kind: "grat", w: 6, pts: [[2640, 1190, 3], [2632, 1182, 3], [2628, 1175, 1]] },
  { kind: "grat", w: 7, pts: [[2614, 1188, 3], [2602, 1194, 3.5], [2590, 1202, 2], [2580, 1198, 1.5]] },
  { kind: "grat", w: 7, pts: [[2774, 1232, 3], [2762, 1238, 3.5], [2750, 1240, 3], [2745, 1246, 1]] },
  { kind: "grat", w: 7, pts: [[2776, 1318, 3], [2788, 1324, 3.5], [2801, 1325, 3]] },
  { kind: "grat", w: 7, pts: [[2788, 1304, 3], [2802, 1302, 3], [2818, 1304, 1.5]] },
  { kind: "grat", w: 7, pts: [[2882, 800, 1.6], [2895, 802, 2], [2897, 812, 1.8], [2888, 817, 1.4]] },
  { kind: "grat", w: 7, pts: [[2894, 904, 1.4], [2905, 910, 1.8], [2903, 919, 1.7], [2893, 922, 1.4]] },
  { kind: "grat", w: 7, pts: [[2809, 1054, 2], [2816, 1050, 1.8]] },
  { kind: "grat", w: 7, pts: [[2790, 1093, 1.8], [2800, 1089, 2], [2806, 1080, 1.4]] },

  // ---- Kare und Ebene
  { kind: "kar", at: [2598, 784], r: 8, h: 5 },   // Stiller Bergsee, aus ihm kommt der Bach bei 2597/797
  { kind: "kar", at: [2706, 624], r: 11, h: 6 },  // Letzter Gletscher
  { kind: "kar", at: [2668, 1247], r: 8, h: 3 },
  { kind: "frei", at: [2692, 1026], r: [15, 34] }, // Bach östlich von Nogrod: höher gelegt, brach sein Bett als Platte mit glatter Kante ab
  { kind: "frei", at: [2744, 918], r: [30, 26] }, // einzelner Buckel am Lhûn, gehört nicht zur Kette
];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Uralt und abgetragen: lange, weiche Rücken mit Rinnen vom Kamm ins Tal
  old: {
    crests: [
      [[-1, 0], [-0.74, 0.3], [-0.46, 0.62], [-0.2, 0.8], [0.02, 0.84], [0.2, 1], [0.38, 0.92], [0.58, 0.6], [0.8, 0.28], [1, 0]],
      [[-1, 0], [-0.8, 0.36], [-0.6, 0.68], [-0.42, 0.78], [-0.1, 0.74], [0.16, 0.94], [0.32, 1], [0.52, 0.78], [0.76, 0.34], [1, 0]],
      [[-1, 0], [-0.7, 0.42], [-0.4, 0.86], [-0.18, 1], [0.08, 0.9], [0.3, 0.68], [0.52, 0.62], [0.78, 0.3], [1, 0]],
    ],
    smooth: 2, zig: 0.02, meadow: 0.42, snow: { couloir: 4 }, marks: ["ribs", "wood"], side: 0.3, hatch: 0,
  },
};
