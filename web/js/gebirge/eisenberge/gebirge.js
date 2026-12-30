/**
 * Eisenberge. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Eisenberge", shapes: [[4700, 880, 260, 170]], style: { form: "ore", slim: 1.12, tall: 0.72 },
    land: { rock: ["ROCK_M", "STONE_L", 0.32], shade: ["ROCK_M", "ROCK_D", 0.45], grass: ["HILL_D", "THATCH_D", 0.36], scree: ["ROCK_M", "HILL_D", 0.45], wood: ["PINE_M", "HILL_D", 0.3],
      rough: 1.2, facet: 1, snow: 1, meadow: 0.24, forest: 0.34, veins: 0.3, vein: ["ROOF_RD", "ROCK_M", 0.5] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  // Westliche Vorberge zum Erebor hin: Gras bis über die Schultern, nur die Kämme sind Fels. Die Weiden der Zwerge
  { shapes: [[4468, 882, 50, 40]], land: { meadow: 0.38, forest: 0.24, veins: 0.12, rough: 1, facet: 0.8 } },
  // Tal des jungen Carnen: Kiefern an den Hängen, rostige Ränder
  { shapes: [[4546, 896, 30, 50]], land: { meadow: 0.27, forest: 0.52, veins: 0.36, vein: ["ROOF_R", "EARTH", 0.5] } },
  // Erzrevier in der Mitte: aufgerissen, rot, kaum Wald
  { shapes: [[4664, 888, 62, 42]], land: { veins: 0.62, vein: ["ROOF_RD", "ROCK_D", 0.22], forest: 0.08, meadow: 0.1, scree: ["ROOF_RD", "ROCK_D", 0.55], rough: 1.35 } },
  // Nordhang: dunkler Bergwald bis weit hinauf, blauerer Fels
  { shapes: [[4600, 822, 100, 24], [4712, 826, 66, 24]], land: { rock: ["ROCK_M", "STONE", 0.4], forest: 0.85, meadow: 0.32, veins: 0.12, wood: ["PINE_D", "PINE_M", 0.35] } },
  // Hochkamm im Osten: graue Tafeln und Wände, das Eisen nur noch in Bändern
  { shapes: [[4800, 940, 64, 40]], land: { rock: ["ROCK_M", "STONE_L", 0.5], veins: 0.16, meadow: 0.14, forest: 0.18, rough: 1.4 } },
  // Südostkette: warm überzogen wie das Haupt des Zuges
  { shapes: [[4858, 992, 56, 36]], land: { rock: ["ROCK_M", "ROOF_R", 0.13], shade: ["ROCK_D", "ROOF_RD", 0.2], veins: 0.42, vein: ["ROOF_RD", "EARTH", 0.45], meadow: 0.18, forest: 0.24 } },
  // Ostrand: Der Fels taucht unter die Steppe
  { shapes: [[4895, 885, 66, 50], [4945, 965, 46, 44]], land: { rock: ["ROCK_M", "SAND_D", 0.35], grass: ["HILL_D", "THATCH_D", 0.5], meadow: 0.36, forest: 0.03, rough: 1, facet: 0.8, veins: 0.1 } },
];

/** Berge mit eigenem Namen. */
export const HEROES = {};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. */
export const TERRAIN = [
  // Berge, in denen Tore, Höhlen und Wasserfälle sitzen. at: Fuß des Motivs
  { kind: "ruecken", at: [4630, 904], h: 12 }, // großes Tor
  { kind: "ruecken", at: [4667, 848], h: 10 }, // Stollen
  { kind: "ruecken", at: [4527, 877], h: 10 }, // Rostfall
  { kind: "ruecken", at: [4497, 891], h: 10 }, // Grórs Halle
  // Gestalt der einzelnen Berge, siehe STIL in tools/web_export/berge.py
  { kind: "gestalt", at: [4700, 880], r: [320, 220], form: "tafel" },
  // Eigenart: ein altes, abgetragenes Gebirge. Im Westen Weiderücken, in der Mitte zerrissen, im Osten Tafeln mit Wänden, dann Auslaufen in die Steppe
  { kind: "art", at: [4700, 905], r: [260, 150], steil: 0.88, dicht: 0.8, rau: 1.05, tal: 1 },
  { kind: "art", at: [4476, 884], r: [58, 48], steil: 0.85, dicht: 0.85, rau: 1.05, tal: 1.1 },
  { kind: "art", at: [4668, 888], r: [62, 40], steil: 1.12, dicht: 1.1, rau: 1.5 },
  { kind: "art", at: [4802, 948], r: [66, 46], steil: 1.3, dicht: 0.7, rau: 1.15 },
  { kind: "art", at: [4905, 892], r: [72, 60], steil: 0.85, dicht: 0.9, rau: 1, tal: 1.15 },
  // Hauptkamm auf der Wasserscheide
  { kind: "grat", pts: [[4470, 880, 1.6], [4484, 878, 2.4], [4503, 866, 3], [4524, 848, 3.4], [4548, 857, 2.4], [4566, 853, 3], [4586, 860, 3.6], [4606, 872, 4.4], [4630, 880, 2.6], [4652, 889, 3.6], [4676, 893, 2.4]], w: 12 }, // West
  { kind: "grat", pts: [[4712, 896, 2.4], [4730, 893, 3.6], [4752, 910, 3], [4776, 928, 3.6], [4800, 946, 4.4], [4824, 966, 3], [4840, 982, 3.8], [4866, 984, 2.2], [4890, 978, 2.6], [4914, 974, 1.6]], w: 15 }, // Ost
  // Ausläufer und Vorketten, jede anders lang und anders gerichtet
  { kind: "grat", pts: [[4506, 870, 2.4], [4514, 892, 2], [4524, 912, 1.4], [4530, 930, 0.8]], w: 9 }, // Westufer des Carnen
  { kind: "grat", pts: [[4606, 880, 3], [4598, 902, 2.4], [4604, 920, 1.6]], w: 11 }, // Südrücken
  { kind: "grat", pts: [[4660, 842, 1.6], [4686, 846, 2.2], [4716, 846, 3.2], [4738, 850, 1.6]], w: 11 }, // Nordkette
  { kind: "grat", pts: [[4756, 914, 2.4], [4742, 932, 2], [4728, 944, 1]], w: 10 }, // Südsporn über den Öfen
  { kind: "grat", pts: [[4844, 872, 1.4], [4860, 866, 2.6], [4876, 874, 1.4], [4886, 884, 0.6]], w: 9 }, // Ostkette, vorderer Rücken
  { kind: "grat", pts: [[4866, 872, 2], [4862, 890, 1]], w: 7 }, // sein Südsporn
  { kind: "grat", pts: [[4890, 892, 0.8], [4900, 906, 2.2], [4916, 918, 1.4], [4926, 932, 0.6]], w: 8 }, // Ostkette, hinterer Rücken nach einem Sattel
  // Talschlüsse: kurze Sporne, damit jede Quelle in einer Mulde liegt
  { kind: "grat", pts: [[4886, 878, 1.6], [4901, 868, 1.6], [4910, 860, 0.7]], w: 7 }, // Bach nach Norden, 4895/854
  { kind: "grat", pts: [[4468, 880, 1.6], [4454, 868, 1.5], [4451, 858, 0.8]], w: 6 }, // Westbach, 4464/855
  { kind: "grat", pts: [[4890, 980, 2], [4902, 998, 1.5], [4906, 1010, 0.5]], w: 7 }, // Südostbach, 4888/1009
  { kind: "grat", pts: [[4564, 852, 2], [4564, 836, 1.6], [4566, 826, 0.6]], w: 5 }, // zwischen den Nordbächen, 4555/831
  { kind: "grat", pts: [[4540, 852, 1.6], [4547, 838, 1.4], [4546, 828, 0.6]], w: 4.5 },
  { kind: "kar", at: [4829, 947], r: 9, h: 3 }, // Mulde des Eisenauges, daraus läuft der Bach 4834/943
  { kind: "tal", pts: [[4631, 910, 3.4], [4634, 919, 3.6], [4641, 930, 2.4], [4650, 944, 1]], w: 4.5 }, // Torgrund: ein kurzes Tal, an seinem Schluss liegt Dáins Tor
  { kind: "kar", at: [4685, 914], r: 10, h: 2.4 }, // Rund der Roten Grube
  { kind: "frei", at: [4508, 843], r: [12, 11] }, // Austritt des Westbachs am Nordfuß: Sein Bett brach als Platte mit gerader Kante ab
  // Einzelne Berge ohne Namen, jeder mit eigenem Umriss
  { kind: "spitze", at: [4480, 880], r: 19, h: 8.5, e: 0.75 }, // Weidekuppe im Westen
  { kind: "spitze", at: [4606, 873], r: 24, h: 15, e: 1.05 }, // Haupt über Dáins Hallen
  { kind: "spitze", at: [4656, 892], r: 17, h: 11, e: 1.35 }, // Rotes Horn im Erzrevier
  { kind: "spitze", at: [4717, 847], r: 18, h: 11, e: 0.95 }, // Kopf der Nordkette
  { kind: "spitze", at: [4731, 894], r: 17, h: 11.5, e: 0.85 }, // Tafel am Südtal
  { kind: "spitze", at: [4801, 946], r: 30, h: 17.5, e: 1.2 }, // höchster Berg
  { kind: "spitze", at: [4840, 984], r: 22, h: 13.5, e: 0.9 }, // Eckberg im Südosten
  { kind: "spitze", at: [4862, 868], r: 20, h: 9, e: 0.75 }, // Steppenkuppe
  { kind: "spitze", at: [4556, 975], r: 14, h: 5, e: 0.8 }, // Zeugenberg, um den der Carnen biegt
  { kind: "hoch", at: [4552, 818], r: [70, 11], k: 0.7 },
  // Die Bachgassen im Norden: niedrige Rücken statt Stacheln
  { kind: "hoch", at: [4682, 816], r: [48, 16], k: 0.6 },
];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Eisenberge: stumpfe, blockige Kuppen mit Rostfahnen
  ore: {
    crests: [
      [[-1, 0], [-0.8, 0.42], [-0.58, 0.7], [-0.32, 0.74], [-0.24, 0.95], [0.12, 1], [0.24, 0.78], [0.5, 0.72], [0.74, 0.38], [1, 0]],
      [[-1, 0], [-0.78, 0.32], [-0.62, 0.6], [-0.42, 0.62], [-0.3, 0.84], [0, 0.88], [0.1, 1], [0.4, 0.96], [0.56, 0.62], [0.8, 0.34], [1, 0]],
    ],
    jag: 0.015, zig: 0.04, marks: ["rust", "scree"], side: 0.5, hatch: 2,
  },
};
